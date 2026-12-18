<?php

declare(strict_types=1);

namespace App\Tests\Feed\SourceType\BrugByen;

use App\Feed\OutputModel\Event\EventItem;
use App\Feed\SourceType\BrugByen\ApiClient;
use App\Feed\SourceType\KkCommon\EventHostPolicy;
use App\Tests\Feed\BrugByenFeedTypeData;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;
use Symfony\Contracts\HttpClient\HttpClientInterface;

class OccurrenceExpanderTest extends TestCase
{
    use BrugByenTestHelpers;

    public function testUtcSourceDatesAreConvertedToCopenhagen(): void
    {
        $apiClient = new ApiClient($this->createMock(HttpClientInterface::class), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $items = $apiClient->mapEvents(
            $this->singleEventDocument(7001, [['2026-10-10T10:00:00Z', '2026-10-10T11:30:00Z']]),
            BrugByenFeedTypeData::HOST,
            array_merge($this->data()->feedConfiguration, ['daysAhead' => 90]),
            BrugByenFeedTypeData::SOURCE,
            $this->data()->now,
        );

        $this->assertCount(1, $items);
        $this->assertSame('2026-10-10T12:00:00+02:00', $items[0]->startDate);
        $this->assertSame('2026-10-10T13:30:00+02:00', $items[0]->endDate);
    }

    public function testMixedOffsetEventsSortByInstant(): void
    {
        $apiClient = new ApiClient($this->createMock(HttpClientInterface::class), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $first = $this->singleEventDocument(7002, [['2026-10-25T00:30:00Z']]);
        $second = $this->singleEventDocument(7003, [['2026-10-25T01:30:00+00:00']]);
        // The autumn DST hour: both start at 02:30 on the wall clock, +02:00 then +01:00.
        $document = ['data' => array_merge($second['data'], $first['data']), 'included' => []];

        $items = $apiClient->mapEvents(
            $document,
            BrugByenFeedTypeData::HOST,
            array_merge($this->data()->feedConfiguration, ['daysAhead' => 90]),
            BrugByenFeedTypeData::SOURCE,
            $this->data()->now,
        );

        $this->assertSame(['brugbyen-7002', 'brugbyen-7003'], array_map(static fn (EventItem $item): string => $item->id, $items));
        $this->assertSame(['2026-10-25T02:30:00+02:00', '2026-10-25T02:30:00+01:00'], array_map(static fn (EventItem $item): ?string => $item->startDate, $items));
    }

    public function testPickedEventOccurrencesSortByInstantAcrossTheAutumnDstHour(): void
    {
        $urls = [];
        $document = $this->singleEventDocument(7004, [['2026-10-25T01:30:00Z'], ['2026-10-25T00:30:00Z']]);
        $apiClient = new ApiClient($this->createRecordingClient($urls, [$document]), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $items = $apiClient->getEvents($this->createBrugByenFeedSource(), array_merge($this->data()->feedConfiguration, [
            'eventIds' => [7004],
            'maxOccurrencesPerEvent' => 2,
        ]), $this->data()->now);

        $this->assertSame(['2026-10-25T02:30:00+02:00', '2026-10-25T02:30:00+01:00'], array_map(static fn (EventItem $item): ?string => $item->startDate, $items));
    }

    /**
     * nid 34951 "The Good Channel pop-up kunstinstallation": a `prolonged`
     * event from 12 August to 2 October at 00:00 — it began before "now" and
     * has not ended, so it is current; and it is not all-day, because the end
     * is not the next midnight.
     */
    public function testProlongedEventThatStartedBeforeNowIsCurrent(): void
    {
        $apiClient = new ApiClient($this->createMock(HttpClientInterface::class), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $items = $apiClient->mapEvents(
            $this->data()->eventsDocument,
            BrugByenFeedTypeData::HOST,
            $this->data()->feedConfiguration,
            BrugByenFeedTypeData::SOURCE,
            $this->data()->now,
        );

        $installation = $this->find($items, 'brugbyen-34951');

        $this->assertNotNull($installation, 'An occurrence that is still running is current even though it started before now');
        $this->assertSame('2026-08-12T00:00:00+02:00', $installation->startDate);
        $this->assertSame('2026-10-02T00:00:00+02:00', $installation->endDate);
        $this->assertFalse($installation->allDay, 'Midnight to a midnight seven weeks later is a span, not an all-day event');
        $this->assertStringStartsWith('Oplev The Good Channel på Træbryggen.', (string) $installation->description);
        $this->assertNotNull($installation->place);
        $this->assertSame('Træbryggen foran Dansk Arkitektur Center i BLOX', $installation->place->name);
        $this->assertSame('1473', $installation->place->postalCode);
    }

    /**
     * No captured event is all-day in BrugByen's own terms (00:00 to the next
     * 00:00, or to 23:59), so the shape is built from the recording.
     */
    public function testAllDayEvent(): void
    {
        $document = $this->withEvent($this->data()->eventsDocument, 34951, static function (array $event): array {
            $event['attributes']['scheduled_dates'][0]['end_value'] = '2026-09-13T00:00:00+02:00';
            $event['attributes']['scheduled_dates'][0]['value'] = '2026-09-12T00:00:00+02:00';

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
        $this->assertTrue($installation->allDay, 'Start 00:00 + next-day 00:00 end → allDay');
    }

    /**
     * nid 25841 "One Bowl" is stored as ONE entry (January, +01:00) whose rrule
     * carries every Sunday until December. The next Sunday on or after "now"
     * is what the screen shows — at 17:00 local, i.e. +02:00 in September.
     */
    public function testOccurrenceExpansionDefaultIsNextOccurrenceOnly(): void
    {
        $apiClient = new ApiClient($this->createMock(HttpClientInterface::class), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $items = $apiClient->mapEvents(
            $this->data()->eventsDocument,
            BrugByenFeedTypeData::HOST,
            $this->data()->feedConfiguration,
            BrugByenFeedTypeData::SOURCE,
            $this->data()->now,
        );

        $oneBowl = $this->occurrencesOf($items, 'brugbyen-25841');

        $this->assertCount(1, $oneBowl);
        $this->assertSame('brugbyen-25841', $oneBowl[0]->id);
        $this->assertSame('2026-09-06T17:00:00+02:00', $oneBowl[0]->startDate, 'Wall-clock 17:00 in the entry\'s zone, not the January +01:00 carried into September');
        $this->assertSame('2026-09-06T19:00:00+02:00', $oneBowl[0]->endDate, 'The recorded two-hour duration carries over to every instance');
    }

    public function testOccurrenceExpansionWithMaxOccurrences(): void
    {
        $apiClient = new ApiClient($this->createMock(HttpClientInterface::class), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $config = array_merge($this->data()->feedConfiguration, ['maxOccurrencesPerEvent' => 3]);

        $items = $apiClient->mapEvents(
            $this->data()->eventsDocument,
            BrugByenFeedTypeData::HOST,
            $config,
            BrugByenFeedTypeData::SOURCE,
            $this->data()->now,
        );

        $oneBowl = $this->occurrencesOf($items, 'brugbyen-25841');

        $this->assertCount(3, $oneBowl);
        $this->assertSame('brugbyen-25841', $oneBowl[0]->id);
        $this->assertSame('2026-09-06T17:00:00+02:00', $oneBowl[0]->startDate);
        $this->assertSame('brugbyen-25841-2', $oneBowl[1]->id);
        $this->assertSame('2026-09-13T17:00:00+02:00', $oneBowl[1]->startDate);
        $this->assertSame('brugbyen-25841-3', $oneBowl[2]->id);
        $this->assertSame('2026-09-20T17:00:00+02:00', $oneBowl[2]->startDate);
    }

    /**
     * nid 25686 "Det Grønne Loppemarked" is recorded the other way BrugByen
     * stores a series: a first entry carrying the rule — first Sunday of the
     * month, with three EXDATEs on a second line — followed by hand-placed
     * instances without a rule. Inside the 30-day window the rule yields
     * 6 September and the instances contribute 20 September; nothing may
     * appear twice, and the EXDATE line must not make the rule unparseable.
     */
    public function testRecurringSeriesWithExdatesAndPlacedInstances(): void
    {
        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects($this->never())->method('warning');

        $apiClient = new ApiClient($this->createMock(HttpClientInterface::class), $logger, new EventHostPolicy());

        $items = $apiClient->mapEvents(
            $this->data()->eventsDocument,
            BrugByenFeedTypeData::HOST,
            array_merge($this->data()->feedConfiguration, ['maxOccurrencesPerEvent' => 5]),
            BrugByenFeedTypeData::SOURCE,
            $this->data()->now,
        );

        $starts = array_map(static fn (EventItem $item): ?string => $item->startDate, $this->occurrencesOf($items, 'brugbyen-25686'));

        $this->assertSame(['2026-09-06T10:00:00+02:00', '2026-09-20T10:00:00+02:00'], $starts);
    }

    /**
     * The same series stored as one entry per generated instance, every entry
     * carrying the rule (BrugByen does this too, up to eight entries on one
     * event). Expanding the rule from every entry must not list a date twice.
     */
    public function testRecurringInstancesExpandWithoutDuplicates(): void
    {
        $document = $this->withEvent($this->data()->eventsDocument, 25841, static function (array $event): array {
            $weekly = $event['attributes']['scheduled_dates'][0];
            $event['attributes']['scheduled_dates'] = [
                $weekly,
                array_merge($weekly, ['value' => '2026-09-06T17:00:00+02:00', 'end_value' => '2026-09-06T19:00:00+02:00']),
                array_merge($weekly, ['value' => '2026-09-13T17:00:00+02:00', 'end_value' => '2026-09-13T19:00:00+02:00']),
            ];

            return $event;
        });

        $apiClient = new ApiClient($this->createMock(HttpClientInterface::class), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $items = $apiClient->mapEvents(
            $document,
            BrugByenFeedTypeData::HOST,
            array_merge($this->data()->feedConfiguration, ['maxOccurrencesPerEvent' => 3]),
            BrugByenFeedTypeData::SOURCE,
            $this->data()->now,
        );

        $starts = array_map(static fn (EventItem $item): ?string => $item->startDate, $this->occurrencesOf($items, 'brugbyen-25841'));

        $this->assertSame(['2026-09-06T17:00:00+02:00', '2026-09-13T17:00:00+02:00', '2026-09-20T17:00:00+02:00'], $starts);
    }

    public function testLogsUnknownTimezone(): void
    {
        $document = $this->withEvent($this->data()->eventsDocument, 28611, static function (array $event): array {
            $event['attributes']['scheduled_dates'] = [
                ['value' => '2026-09-06T17:00:00+02:00', 'end_value' => null, 'timezone' => 'Not/AZone'],
            ];

            return $event;
        });

        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects($this->once())
            ->method('warning')
            ->with(
                $this->stringContains('{timezone}'),
                $this->callback(static fn (array $context): bool => 'Not/AZone' === $context['timezone'] && $context['exception'] instanceof \Throwable),
            );

        $apiClient = new ApiClient($this->createMock(HttpClientInterface::class), $logger, new EventHostPolicy());

        $items = $apiClient->mapEvents(
            $document,
            BrugByenFeedTypeData::HOST,
            $this->data()->feedConfiguration,
            BrugByenFeedTypeData::SOURCE,
            $this->data()->now,
        );

        $this->assertNotNull($this->find($items, 'brugbyen-28611'), 'The event still maps, using the offset in the date');
    }

    public function testUnparseableStartDateIsLogged(): void
    {
        $document = $this->withEvent($this->data()->eventsDocument, 28611, static function (array $event): array {
            $event['attributes']['scheduled_dates'] = [
                ['value' => 'ikke en dato', 'end_value' => null, 'timezone' => 'Europe/Copenhagen'],
            ];

            return $event;
        });

        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects($this->once())
            ->method('warning')
            ->with(
                $this->logicalAnd($this->stringContains('{value}'), $this->stringContains('{nid}')),
                $this->callback(static fn (array $context): bool => 'ikke en dato' === $context['value'] && '28611' === $context['nid']),
            );

        $apiClient = new ApiClient($this->createMock(HttpClientInterface::class), $logger, new EventHostPolicy());

        $items = $apiClient->mapEvents(
            $document,
            BrugByenFeedTypeData::HOST,
            $this->data()->feedConfiguration,
            BrugByenFeedTypeData::SOURCE,
            $this->data()->now,
        );

        $this->assertNull($this->find($items, 'brugbyen-28611'), 'The event still drops out — but no longer without a trace');
    }
}
