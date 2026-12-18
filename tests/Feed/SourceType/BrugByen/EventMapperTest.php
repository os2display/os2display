<?php

declare(strict_types=1);

namespace App\Tests\Feed\SourceType\BrugByen;

use App\Feed\OutputModel\ConfigOption;
use App\Feed\OutputModel\Event\EventItem;
use App\Feed\SourceType\BrugByen\ApiClient;
use App\Feed\SourceType\BrugByen\EventMapper;
use App\Feed\SourceType\BrugByen\OccurrenceExpander;
use App\Feed\SourceType\KkCommon\EventHostPolicy;
use App\Feed\SourceType\KkCommon\PriceFormatter;
use App\Tests\Feed\BrugByenFeedTypeData;
use PHPUnit\Framework\TestCase;
use Psr\Log\AbstractLogger;
use Psr\Log\LoggerInterface;
use Symfony\Contracts\HttpClient\HttpClientInterface;

class EventMapperTest extends TestCase
{
    use BrugByenTestHelpers;

    public function testUtcAllDayEntryIsAllDayInCopenhagen(): void
    {
        [$logger, $records] = $this->recordingLogger();

        $items = $this->map($logger, [
            $this->event(1, [['value' => '2026-10-09T22:00:00Z', 'end_value' => '2026-10-10T21:59:00Z']]),
        ]);

        self::assertCount(1, $items);
        self::assertTrue($items[0]->allDay);
        self::assertSame('2026-10-10T00:00:00+02:00', $items[0]->startDate);
        self::assertSame('2026-10-10T23:59:00+02:00', $items[0]->endDate);
    }

    public function testRecurringEntryWithUnknownZoneIsKeptWithOneWarning(): void
    {
        [$logger, $records] = $this->recordingLogger();

        $items = $this->map($logger, [
            $this->event(2, [[
                'value' => '2026-10-09T10:00:00+02:00',
                'end_value' => '2026-10-09T11:00:00+02:00',
                'rrule' => 'RRULE:FREQ=WEEKLY;COUNT=5',
                'timezone' => 'Not/AZone',
            ]]),
        ]);

        self::assertCount(1, $items);
        self::assertSame('2026-10-09T10:00:00+02:00', $items[0]->startDate);
        self::assertCount(1, $this->warningsContaining($records, 'unknown timezone'));
    }

    public function testEventWithNonArrayScheduledDatesIsSkippedWithOneWarning(): void
    {
        [$logger, $records] = $this->recordingLogger();

        $bad = $this->event(3, []);
        $bad['attributes']['scheduled_dates'] = 'oops';

        $items = $this->map($logger, [
            $bad,
            $this->event(4, [['value' => '2026-10-09T10:00:00+02:00']]),
        ]);

        self::assertCount(1, $items);
        self::assertSame('brugbyen-4', $items[0]->id);
        $skips = $this->warningsContaining($records, 'skipping event');
        self::assertCount(1, $skips);
        self::assertStringContainsString('skipping event {nid}: {field} is not a list', $skips[0]['message']);
        self::assertSame('3', $skips[0]['context']['nid']);
        self::assertSame('scheduled_dates', $skips[0]['context']['field']);
    }

    public function testObjectShapedDataMapsToTheSameItemsAsAList(): void
    {
        $apiClient = new ApiClient($this->createMock(HttpClientInterface::class), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $map = fn (array $document): array => $apiClient->mapEvents(
            $document,
            BrugByenFeedTypeData::HOST,
            $this->data()->feedConfiguration,
            BrugByenFeedTypeData::SOURCE,
            $this->data()->now,
        );

        $fromList = $map($this->data()->eventsDocument);
        $this->assertNotSame([], $fromList);
        $this->assertEquals($fromList, $map($this->data()->eventsDocumentObjectShaped));
    }

    public function testHouseSitePageMapsToEventItemsWithHouseHostImageUrls(): void
    {
        $apiClient = new ApiClient($this->createMock(HttpClientInterface::class), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $items = $apiClient->mapEvents(
            $this->data()->houseEventsDocument,
            BrugByenFeedTypeData::HOUSE_HOST,
            ['daysAhead' => 90, 'maxItems' => 10, 'maxOccurrencesPerEvent' => 1, 'onlyWithImage' => false],
            'Huset',
            new \DateTimeImmutable(BrugByenFeedTypeData::HOUSE_NOW),
        );

        $this->assertCount(3, $items);
        foreach ($items as $item) {
            $this->assertInstanceOf(EventItem::class, $item);
            $this->assertNotNull($item->image);
            $this->assertStringStartsWith('https://huset.kk.dk/sites/default/files/', $item->image);
        }
    }

    public function testNegativeMaxItemsKeepsTheFirstItemAndDoesNotDropTheTail(): void
    {
        $items = $this->mapWith($this->eventsAtDayOffsets([1, 2, 3]), ['maxItems' => -5, 'daysAhead' => 30]);

        $this->assertSame(['brugbyen-8000'], array_map(static fn (EventItem $item): string => $item->id, $items));
    }

    public function testHugeMaxItemsIsCappedAtOneHundred(): void
    {
        $items = $this->mapWith($this->eventsAtDayOffsets(array_fill(0, 150, 1)), ['maxItems' => 10000, 'daysAhead' => 30]);

        $this->assertCount(100, $items);
    }

    public function testNonNumericMaxItemsUsesTheDefault(): void
    {
        $items = $this->mapWith($this->eventsAtDayOffsets(array_fill(0, 30, 1)), ['maxItems' => 'lots', 'daysAhead' => 30]);

        $this->assertCount(10, $items);
    }

    public function testHugeMaxOccurrencesPerEventIsCappedAtTwenty(): void
    {
        $document = $this->singleEventDocument(8500, [[$this->data()->now->setTime(12, 0)->modify('+1 day')->format('c')]]);
        $document['data'][0]['attributes']['scheduled_dates'][0]['rrule'] = 'FREQ=DAILY';

        $items = $this->mapWith($document, ['maxOccurrencesPerEvent' => 500, 'daysAhead' => 365, 'maxItems' => 100]);

        $this->assertCount(20, $items);
    }

    public function testHugeDaysAheadIsCappedAtOneYear(): void
    {
        $items = $this->mapWith($this->eventsAtDayOffsets([300, 400]), ['daysAhead' => 100000]);

        $this->assertSame(['brugbyen-8000'], array_map(static fn (EventItem $item): string => $item->id, $items));
    }

    public function testNegativeDaysAheadMeansToday(): void
    {
        $items = $this->mapWith($this->eventsAtDayOffsets([2]), ['daysAhead' => -5]);

        $this->assertSame([], $items);
    }

    /**
     * nid 17981 "LYDBAD MED OLE TESTESEN": a paid single-price concert with a
     * ticket link, an image, a venue with only a name and a street, and eight
     * scheduled dates of which the first falls on the capture date.
     */
    public function testMapNormalEvent(): void
    {
        $client = $this->createMock(HttpClientInterface::class);
        $apiClient = new ApiClient($client, $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $items = $apiClient->mapEvents(
            $this->data()->eventsDocument,
            BrugByenFeedTypeData::HOST,
            $this->data()->feedConfiguration,
            BrugByenFeedTypeData::SOURCE,
            $this->data()->now,
        );

        $lydbad = $this->find($items, 'brugbyen-17981');

        $this->assertNotNull($lydbad);
        $this->assertSame('LYDBAD MED OLE TESTESEN', $lydbad->title);
        $this->assertStringStartsWith('Vi inviterer til fordybelse i kunsten', (string) $lydbad->description, 'The teaser is the description');
        $this->assertStringStartsWith('<p>Blide klange skaber', (string) $lydbad->descriptionHtml, 'The body is the HTML description');
        $this->assertSame('2026-09-01T17:30:00+02:00', $lydbad->startDate, 'The next occurrence on or after "now" — the +02:00 offset survives with no UTC drift');
        $this->assertSame('2026-09-01T18:30:00+02:00', $lydbad->endDate);
        $this->assertFalse($lydbad->allDay);
        $this->assertSame('https://brugbyen.kk.dk/det-sker/lydbad-med-ole-testesen-0', $lydbad->url, '`path` is a full URL on BrugByen');
        $this->assertSame('https://brugbyen.kk.dk/sites/default/files/2025-10/Unavngivet%20%2830%29.png', $lydbad->image, 'The site-relative uri.url gets the host in front');
        $this->assertSame('Musik', $lydbad->category);
        $this->assertSame('Indre by', $lydbad->district);
        $this->assertSame('Voksne', $lydbad->targetGroup);
        $this->assertSame('BrugByen', $lydbad->source);

        $this->assertNotNull($lydbad->place, 'The two-hop contact_list.contact_list include resolves the venue');
        $this->assertSame('Thorvaldsens Museum', $lydbad->place->name, 'Trailing whitespace in the recorded name is trimmed');
        $this->assertSame('Bertel Thorvaldsens Plads 2', $lydbad->place->streetAddress);
        $this->assertNull($lydbad->place->postalCode, 'Empty-string postal code normalized to null');
        $this->assertNull($lydbad->place->city);
        $this->assertNull($lydbad->place->phone);

        $this->assertNotNull($lydbad->price);
        $this->assertFalse($lydbad->price->free);
        $this->assertSame('180 kr.', $lydbad->price->text, 'payment_unique: unique_price "180" gets the currency');
        $this->assertStringStartsWith('https://billetto.dk/e/lydbad-med-ole-testesen', (string) $lydbad->price->url, 'link.uri is the price url');
    }

    /**
     * nid 28611 "International Citizen Days 2026 (fredag)": free, but with
     * registration and a sign-up link.
     */
    public function testFreeEventWithRegistration(): void
    {
        $apiClient = new ApiClient($this->createMock(HttpClientInterface::class), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $items = $apiClient->mapEvents(
            $this->data()->eventsDocument,
            BrugByenFeedTypeData::HOST,
            $this->data()->feedConfiguration,
            BrugByenFeedTypeData::SOURCE,
            $this->data()->now,
        );

        $icd = $this->find($items, 'brugbyen-28611');

        $this->assertNotNull($icd);
        $this->assertNotNull($icd->price);
        $this->assertTrue($icd->price->free);
        $this->assertSame('Gratis — tilmelding påkrævet', $icd->price->text);
        $this->assertSame('https://icdays.kk.dk/', $icd->price->url);
        $this->assertSame('2026-09-25T12:00:00+02:00', $icd->startDate);
        $this->assertSame('2026-09-25T16:00:00+02:00', $icd->endDate);
        $this->assertSame('Debat og foredrag', $icd->category, 'The first of two categories');
        $this->assertSame('Vesterbro / Kgs. Enghave', $icd->district);
        $this->assertNotNull($icd->place);
        $this->assertSame('Øksnehallen', $icd->place->name);
        $this->assertSame('Halmtorvet 11', $icd->place->streetAddress);
        $this->assertSame('1700', $icd->place->postalCode);
        $this->assertSame('København', $icd->place->city);
    }

    /**
     * nid 25841 "One Bowl": payment_multiple with two titled prices, an
     * external_url link field next to the path, and four target groups.
     */
    public function testMultiplePricesRenderTitleAndAmount(): void
    {
        $apiClient = new ApiClient($this->createMock(HttpClientInterface::class), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $items = $apiClient->mapEvents(
            $this->data()->eventsDocument,
            BrugByenFeedTypeData::HOST,
            $this->data()->feedConfiguration,
            BrugByenFeedTypeData::SOURCE,
            $this->data()->now,
        );

        $oneBowl = $this->find($items, 'brugbyen-25841');

        $this->assertNotNull($oneBowl);
        $this->assertNotNull($oneBowl->price);
        $this->assertFalse($oneBowl->price->free);
        $this->assertSame('Pay what you can 0 kr., suggested donation 50 kr.', $oneBowl->price->text);
        $this->assertNull($oneBowl->price->url, 'No link on the price paragraph');
        $this->assertSame('https://brugbyen.kk.dk/det-sker/one-bowl', $oneBowl->url, 'path wins over external_url when both are set');
        $this->assertSame('Børn', $oneBowl->targetGroup, 'The first of four target groups');
        $this->assertSame('Mad', $oneBowl->category);
        $this->assertNotNull($oneBowl->place);
        $this->assertSame('KraftWerket', $oneBowl->place->name);
        $this->assertSame('2500', $oneBowl->place->postalCode);
        $this->assertSame('Valby', $oneBowl->place->city);
    }

    public function testUrlFallsBackToTheExternalUrlLinkField(): void
    {
        $document = $this->withEvent($this->data()->eventsDocument, 25841, static function (array $event): array {
            $event['attributes']['path'] = null;

            return $event;
        });

        $apiClient = new ApiClient($this->createMock(HttpClientInterface::class), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $items = $apiClient->mapEvents(
            $document,
            BrugByenFeedTypeData::HOST,
            $this->data()->feedConfiguration,
            BrugByenFeedTypeData::SOURCE,
            $this->data()->now,
        );

        $oneBowl = $this->find($items, 'brugbyen-25841');

        $this->assertNotNull($oneBowl);
        $this->assertSame('https://kraftwerket.kk.dk/events/one-bowl-0', $oneBowl->url, 'external_url is a Drupal link field: its uri, not the object, is the url');
    }

    public function testMissingImagePriceAndContactMapToNull(): void
    {
        $document = $this->withEvent($this->data()->eventsDocument, 28611, static function (array $event): array {
            $event['relationships']['image']['data'] = null;
            $event['relationships']['price']['data'] = null;
            $event['relationships']['contact_list']['data'] = [];

            return $event;
        });

        $apiClient = new ApiClient($this->createMock(HttpClientInterface::class), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $items = $apiClient->mapEvents(
            $document,
            BrugByenFeedTypeData::HOST,
            $this->data()->feedConfiguration,
            BrugByenFeedTypeData::SOURCE,
            $this->data()->now,
        );

        $icd = $this->find($items, 'brugbyen-28611');

        $this->assertNotNull($icd, 'An event without image, price or venue is still an event');
        $this->assertNull($icd->image, 'No image relationship → null');
        $this->assertNull($icd->price, 'No price relationship → null');
        $this->assertNull($icd->place, 'Empty contact_list → null place');
    }

    /**
     * Built from the recording: nid 17981's venue is "Thorvaldsens Museum";
     * brugbyen.kk.dk shows "Sted" as `name, specific_place`.
     */
    public function testAppendsSpecificPlaceToVenueName(): void
    {
        $place = $this->placeWithContact(['specific_place' => 'Koncertsalen']);

        $this->assertSame('Thorvaldsens Museum, Koncertsalen', $place->name);
    }

    /**
     * Built from the recording, with the venue name emptied.
     */
    public function testSpecificPlaceAloneWhenVenueNameIsEmpty(): void
    {
        $place = $this->placeWithContact(['name' => '  ', 'specific_place' => 'Stairway']);

        $this->assertSame('Stairway', $place->name);
    }

    /**
     * Built from the recording: an empty or same-as-name specific_place leaves the name alone.
     */
    public function testVenueNameAloneWhenSpecificPlaceIsEmptyOrSame(): void
    {
        $this->assertSame('Thorvaldsens Museum', $this->placeWithContact(['specific_place' => ' '])->name);
        $this->assertSame('Thorvaldsens Museum', $this->placeWithContact(['specific_place' => ' thorvaldsens MUSEUM '])->name);
    }

    public function testUnrecognisedPriceEntryIsLoggedNotGuessed(): void
    {
        $document = $this->data()->eventsDocument;
        foreach ($document['included'] as $index => $entry) {
            if ('paragraph--price' === $entry['type'] && 'payment_multiple' === ($entry['attributes']['price_type'] ?? null)) {
                $document['included'][$index]['attributes']['prices'] = [['amount' => '50 kr.']];
            }
        }

        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects($this->once())
            ->method('warning')
            ->with(
                $this->stringContains('{keys}'),
                $this->callback(static fn (array $context): bool => 'amount' === $context['keys']),
            );

        $apiClient = new ApiClient($this->createMock(HttpClientInterface::class), $logger, new EventHostPolicy());

        $items = $apiClient->mapEvents(
            $document,
            BrugByenFeedTypeData::HOST,
            $this->data()->feedConfiguration,
            BrugByenFeedTypeData::SOURCE,
            $this->data()->now,
        );

        $oneBowl = $this->find($items, 'brugbyen-25841');

        $this->assertNotNull($oneBowl);
        $this->assertNotNull($oneBowl->price);
        $this->assertNull($oneBowl->price->text, 'A shape the mapper does not know renders no price rather than a wrong one — and says so in the log');
    }

    public function testDescriptionFallbackIsReadablePlainText(): void
    {
        $document = $this->withEvent($this->data()->eventsDocument, 34951, static function (array $event): array {
            $event['attributes']['teaser'] = null;
            $event['attributes']['body'] = "<p>Kaffe &amp; kage</p>\n<p>i&nbsp;haven.<br>Alle er velkomne</p>";

            return $event;
        });

        $apiClient = new ApiClient($this->createMock(HttpClientInterface::class), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $items = $apiClient->mapEvents(
            $document,
            BrugByenFeedTypeData::HOST,
            $this->data()->feedConfiguration,
            BrugByenFeedTypeData::SOURCE,
            $this->data()->now,
        );

        $installation = $this->find($items, 'brugbyen-34951');

        $this->assertNotNull($installation);
        $this->assertSame(
            'Kaffe & kage i haven. Alle er velkomne',
            $installation->description,
            'Without a teaser the body is the description: entities decoded, paragraph breaks kept as spaces, whitespace collapsed — strip_tags alone gave "Kaffe &amp; kagei&nbsp;haven."',
        );
    }

    public function testPrefersTheProcessedBodyOverTheRawValue(): void
    {
        $document = $this->withEvent($this->data()->eventsDocument, 34951, static function (array $event): array {
            $event['attributes']['body'] = [
                'value' => '<p>Rå</p><script>alert(1)</script>',
                'processed' => '<p>Rå</p>',
                'format' => 'basic_html',
            ];

            return $event;
        });

        $apiClient = new ApiClient($this->createMock(HttpClientInterface::class), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $items = $apiClient->mapEvents(
            $document,
            BrugByenFeedTypeData::HOST,
            $this->data()->feedConfiguration,
            BrugByenFeedTypeData::SOURCE,
            $this->data()->now,
        );

        $installation = $this->find($items, 'brugbyen-34951');

        $this->assertNotNull($installation);
        $this->assertSame('<p>Rå</p>', $installation->descriptionHtml, 'Drupal has already run its filter format over `processed`; `value` is whatever the editor typed');
    }

    /**
     * nid 9536 "Ratha Yatra 2025" is still published a year on; its one
     * occurrence ended in July 2025.
     */
    public function testPastEventIsDropped(): void
    {
        $apiClient = new ApiClient($this->createMock(HttpClientInterface::class), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $items = $apiClient->mapEvents(
            $this->data()->eventsDocument,
            BrugByenFeedTypeData::HOST,
            $this->data()->feedConfiguration,
            BrugByenFeedTypeData::SOURCE,
            $this->data()->now,
        );

        $this->assertNull($this->find($items, 'brugbyen-9536'), 'Event whose only occurrence has ended is dropped');
    }

    public function testResultIsSortedByStartDateAscending(): void
    {
        $apiClient = new ApiClient($this->createMock(HttpClientInterface::class), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $items = $apiClient->mapEvents(
            $this->data()->eventsDocument,
            BrugByenFeedTypeData::HOST,
            $this->data()->feedConfiguration,
            BrugByenFeedTypeData::SOURCE,
            $this->data()->now,
        );

        $this->assertSame(
            [
                'brugbyen-34951', // 12 Aug 00:00 — the running installation
                'brugbyen-17981', // 1 Sep 17:30
                'brugbyen-25686', // 6 Sep 10:00 — first Sunday, from the rule
                'brugbyen-25841', // 6 Sep 17:00 — the next Sunday, from the rule
                'brugbyen-28611', // 25 Sep 12:00
            ],
            array_map(static fn (EventItem $item): string => $item->id, $items),
            'Five of the six recorded events are current; the 2025 one is gone',
        );
    }

    public function testOnlyWithImageFilter(): void
    {
        $document = $this->withEvent($this->data()->eventsDocument, 17981, static function (array $event): array {
            $event['relationships']['image']['data'] = null;

            return $event;
        });

        $apiClient = new ApiClient($this->createMock(HttpClientInterface::class), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $config = array_merge($this->data()->feedConfiguration, ['onlyWithImage' => true]);

        $items = $apiClient->mapEvents(
            $document,
            BrugByenFeedTypeData::HOST,
            $config,
            BrugByenFeedTypeData::SOURCE,
            $this->data()->now,
        );

        $this->assertCount(4, $items);
        $this->assertNull($this->find($items, 'brugbyen-17981'), 'The one event without an image is the one that is dropped');
    }

    public function testEmptyDocumentReturnsEmptyArray(): void
    {
        $apiClient = new ApiClient($this->createMock(HttpClientInterface::class), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $items = $apiClient->mapEvents(
            $this->data()->emptyDocument,
            BrugByenFeedTypeData::HOST,
            $this->data()->feedConfiguration,
            BrugByenFeedTypeData::SOURCE,
            $this->data()->now,
        );

        $this->assertSame([], $items);
    }

    public function testMaxItemsCap(): void
    {
        $apiClient = new ApiClient($this->createMock(HttpClientInterface::class), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $config = array_merge($this->data()->feedConfiguration, ['maxItems' => 2]);

        $items = $apiClient->mapEvents(
            $this->data()->eventsDocument,
            BrugByenFeedTypeData::HOST,
            $config,
            BrugByenFeedTypeData::SOURCE,
            $this->data()->now,
        );

        $this->assertCount(2, $items);
    }

    public function testEventIdsReturnRowsInPickedOrderNotDateOrder(): void
    {
        $urls = [];
        $apiClient = new ApiClient($this->createRecordingClient($urls, [$this->data()->eventsDocument]), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $items = $apiClient->getEvents($this->createBrugByenFeedSource(), array_merge($this->data()->feedConfiguration, [
            'eventIds' => [28611, 17981, 25841],
        ]), $this->data()->now);

        $this->assertSame(['brugbyen-28611', 'brugbyen-17981', 'brugbyen-25841'], array_map(static fn (EventItem $item): string => $item->id, $items));
    }

    public function testEventIdsKeepEachEventsOccurrencesTogetherAtItsPickedPosition(): void
    {
        $urls = [];
        $apiClient = new ApiClient($this->createRecordingClient($urls, [$this->data()->eventsDocument]), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $items = $apiClient->getEvents($this->createBrugByenFeedSource(), array_merge($this->data()->feedConfiguration, [
            'eventIds' => [25841, 28611],
            'maxOccurrencesPerEvent' => 3,
        ]), $this->data()->now);

        $this->assertSame(
            ['brugbyen-25841', 'brugbyen-25841-2', 'brugbyen-25841-3', 'brugbyen-28611'],
            array_map(static fn (EventItem $item): string => $item->id, $items),
        );
        $this->assertSame('2026-09-06T17:00:00+02:00', $items[0]->startDate);
        $this->assertSame('2026-09-13T17:00:00+02:00', $items[1]->startDate);
    }

    public function testEventIdsDropAnEndedPickedEventAndAllEndedGivesAnEmptyArray(): void
    {
        $urls = [];
        $apiClient = new ApiClient($this->createRecordingClient($urls, [$this->data()->eventsDocument]), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $items = $apiClient->getEvents($this->createBrugByenFeedSource(), array_merge($this->data()->feedConfiguration, [
            'eventIds' => [9536, 28611],
        ]), $this->data()->now);
        $this->assertSame(['brugbyen-28611'], array_map(static fn (EventItem $item): string => $item->id, $items));

        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects($this->never())->method('warning');
        $apiClient = new ApiClient($this->createRecordingClient($urls, [$this->data()->eventsDocument]), $logger, new EventHostPolicy());
        $this->assertSame([], $apiClient->getEvents($this->createBrugByenFeedSource(), array_merge($this->data()->feedConfiguration, [
            'eventIds' => [9536],
        ]), $this->data()->now), 'An ended event is returned by the API but dropped here, without a missing-event warning');
    }

    public function testEventIdsLogOneWarningNamingAMissingNid(): void
    {
        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects($this->once())
            ->method('warning')
            ->with(
                $this->stringContains('{nid}'),
                $this->callback(static fn (array $context): bool => 99999 === (int) $context['nid']),
            );

        $urls = [];
        $apiClient = new ApiClient($this->createRecordingClient($urls, [$this->data()->eventsDocument]), $logger, new EventHostPolicy());

        $items = $apiClient->getEvents($this->createBrugByenFeedSource(), array_merge($this->data()->feedConfiguration, [
            'eventIds' => [28611, 99999],
        ]), $this->data()->now);

        $this->assertSame(['brugbyen-28611'], array_map(static fn (EventItem $item): string => $item->id, $items));
    }

    public function testPickedEventBeyondDaysAheadIsShown(): void
    {
        $document = $this->withEvent($this->data()->eventsDocument, 28611, static function (array $event): array {
            $event['attributes']['scheduled_dates'] = [[
                'value' => '2026-10-31T12:00:00+01:00',
                'end_value' => '2026-10-31T13:00:00+01:00',
                'timezone' => 'Europe/Copenhagen',
            ]];

            return $event;
        });
        $urls = [];
        $apiClient = new ApiClient($this->createRecordingClient($urls, [$document]), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $items = $apiClient->getEvents($this->createBrugByenFeedSource(), array_merge($this->data()->feedConfiguration, [
            'eventIds' => [28611],
            'daysAhead' => 30,
        ]), $this->data()->now);

        $this->assertSame(['brugbyen-28611'], array_map(static fn (EventItem $item): string => $item->id, $items), 'About 60 days ahead, daysAhead 30: still shown');
    }

    public function testPickedEventBeyondPickerHorizonIsSkipped(): void
    {
        $document = $this->withEvent($this->data()->eventsDocument, 28611, static function (array $event): array {
            $event['attributes']['scheduled_dates'] = [[
                'value' => '2027-10-06T12:00:00+02:00',
                'end_value' => '2027-10-06T13:00:00+02:00',
                'timezone' => 'Europe/Copenhagen',
            ]];

            return $event;
        });
        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects($this->once())
            ->method('info')
            ->with(
                'BrugByen picked event {nid} has no upcoming occurrence within {days} days, skipped',
                $this->callback(static fn (array $context): bool => 28611 === (int) $context['nid'] && 365 === (int) $context['days']),
            );
        $urls = [];
        $apiClient = new ApiClient($this->createRecordingClient($urls, [$document]), $logger, new EventHostPolicy());

        $items = $apiClient->getEvents($this->createBrugByenFeedSource(), array_merge($this->data()->feedConfiguration, [
            'eventIds' => [28611],
            'daysAhead' => 30,
        ]), $this->data()->now);

        $this->assertSame([], $items);
    }

    public function testHidesCancelledEvent(): void
    {
        // Recorded event 28611 with an Aflyst status term attached via withEvent().
        $document = $this->withStatus($this->data()->eventsDocument, 28611, ' aflyst ');
        $urls = [];
        $apiClient = new ApiClient($this->createRecordingClient($urls, [$document]), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $items = $apiClient->getEvents($this->createBrugByenFeedSource(), $this->data()->feedConfiguration, $this->data()->now);
        $ids = array_map(static fn (EventItem $item): string => $item->id, $items);
        $this->assertNotContains('brugbyen-28611', $ids);
        $this->assertNotSame([], $ids);

        $options = $apiClient->getEventOptions($this->createBrugByenFeedSource(), $this->data()->now);
        $values = array_map(static fn (ConfigOption $option): string => $option->value, $options);
        $this->assertNotContains('28611', $values, 'A cancelled event also leaves the picker');
    }

    public function testHidesCancelledPickedEvent(): void
    {
        // Recorded event 28611 with an Aflyst status term attached via withEvent().
        $document = $this->withStatus($this->data()->eventsDocument, 28611, 'Aflyst');
        $urls = [];
        $apiClient = new ApiClient($this->createRecordingClient($urls, [$document]), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $items = $apiClient->getEvents($this->createBrugByenFeedSource(), array_merge($this->data()->feedConfiguration, [
            'eventIds' => [28611, 17981],
        ]), $this->data()->now);

        $this->assertSame(['brugbyen-17981'], array_map(static fn (EventItem $item): string => $item->id, $items));
    }

    public function testCarriesSoldOutStatus(): void
    {
        // Recorded event 28611 with an Udsolgt status term attached via withEvent().
        $document = $this->withStatus($this->data()->eventsDocument, 28611, 'Udsolgt');
        $apiClient = new ApiClient($this->createMock(HttpClientInterface::class), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $items = $apiClient->mapEvents($document, BrugByenFeedTypeData::HOST, $this->data()->feedConfiguration, BrugByenFeedTypeData::SOURCE, $this->data()->now);

        $byId = [];
        foreach ($items as $item) {
            $byId[$item->id] = $item;
        }
        $this->assertSame('Udsolgt', $byId['brugbyen-28611']->status);
        $this->assertSame('Udsolgt', $byId['brugbyen-28611']->toArray()['status']);
    }

    public function testStatusIsNullWithoutContentStatus(): void
    {
        $apiClient = new ApiClient($this->createMock(HttpClientInterface::class), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $items = $apiClient->mapEvents($this->data()->eventsDocument, BrugByenFeedTypeData::HOST, $this->data()->feedConfiguration, BrugByenFeedTypeData::SOURCE, $this->data()->now);

        $this->assertNotSame([], $items);
        foreach ($items as $item) {
            $this->assertNull($item->status);
        }
    }

    /**
     * @param array<int, mixed> $events
     *
     * @return EventItem[]
     */
    private function map(LoggerInterface $logger, array $events): array
    {
        $mapper = new EventMapper(new OccurrenceExpander($logger), new PriceFormatter($logger), $logger);

        return $mapper->mapEvents(
            ['data' => $events],
            'https://x.kk.dk',
            ['daysAhead' => 60, 'maxItems' => 10],
            'S',
            new \DateTimeImmutable('2026-10-01T09:00:00+02:00'),
        );
    }

    /**
     * @param array<int, array<string, mixed>> $scheduledDates
     *
     * @return array<string, mixed>
     */
    private function event(int $nid, array $scheduledDates): array
    {
        return [
            'type' => 'node--event',
            'id' => 'uuid-'.$nid,
            'attributes' => [
                'drupal_internal__nid' => $nid,
                'title' => 'Event '.$nid,
                'scheduled_dates' => $scheduledDates,
            ],
            'relationships' => [],
        ];
    }

    /**
     * @param \ArrayObject<int, array{level: string, message: string, context: array<string, mixed>}> $records
     *
     * @return list<array{level: string, message: string, context: array<string, mixed>}>
     */
    private function warningsContaining(\ArrayObject $records, string $needle): array
    {
        return array_values(array_filter(
            $records->getArrayCopy(),
            static fn (array $record): bool => 'warning' === $record['level'] && str_contains($record['message'], $needle),
        ));
    }

    /**
     * @return array{LoggerInterface, \ArrayObject<int, array{level: string, message: string, context: array<string, mixed>}>}
     */
    private function recordingLogger(): array
    {
        /** @var \ArrayObject<int, array{level: string, message: string, context: array<string, mixed>}> $records */
        $records = new \ArrayObject();
        $logger = new class($records) extends AbstractLogger {
            /** @param \ArrayObject<int, array{level: string, message: string, context: array<string, mixed>}> $records */
            public function __construct(
                private readonly \ArrayObject $records,
            ) {}

            public function log($level, string|\Stringable $message, array $context = []): void
            {
                $this->records[] = ['level' => (string) $level, 'message' => (string) $message, 'context' => $context];
            }
        };

        return [$logger, $records];
    }
}
