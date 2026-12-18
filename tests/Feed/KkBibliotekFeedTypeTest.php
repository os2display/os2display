<?php

declare(strict_types=1);

namespace App\Tests\Feed;

use App\Entity\Tenant\Feed;
use App\Entity\Tenant\FeedSource;
use App\Feed\KkBibliotekFeedType;
use App\Feed\OutputModel\ConfigOption;
use App\Feed\OutputModel\Event\EventItem;
use App\Feed\SourceType\KkBibliotek\ApiClient;
use App\Feed\SourceType\KkBibliotek\KkBibliotekException;
use App\Feed\SourceType\KkCommon\EventHostPolicy;
use App\Feed\SourceType\KkCommon\HttpFetcherFactory;
use App\Feed\SourceType\KkCommon\KkEventSwitch;
use App\Feed\SourceType\KkCommon\LastKnownGoodCache;
use App\Service\FeedService;
use App\Tests\Feed\Support\FeedCacheStub;
use App\Tests\Feed\Support\UpstreamStub;
use PHPUnit\Framework\TestCase;
use Psr\Cache\CacheItemPoolInterface;
use Psr\Log\LoggerInterface;
use Symfony\Component\Cache\Adapter\ArrayAdapter;
use Symfony\Component\Clock\MockClock;
use Symfony\Component\HttpClient\MockHttpClient;
use Symfony\Component\HttpClient\Response\MockResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Uid\Ulid;
use Symfony\Contracts\Cache\CacheInterface;

/**
 * Unit tests for the Københavns Biblioteker feed type and its ApiClient mapper.
 *
 * The mapper is pure and runs on a trimmed capture of the live API with a
 * fixed "now"; the feed type is exercised with a mock HTTP client and an
 * in-memory cache.
 */
class KkBibliotekFeedTypeTest extends TestCase
{
    private \DateTimeImmutable $now;

    protected function setUp(): void
    {
        $this->now = new \DateTimeImmutable(KkBibliotekFeedTypeData::NOW);
    }

    public function testMapsTheFixtureToEventItemsSortedByStart(): void
    {
        $items = $this->map([]);

        // Occurred (7268dc5f) and the far-future 579beb48 are not in the window.
        $this->assertSame(
            ['3d291d97', '7df0666e', '36653d51', '35f8027b', 'c015722d', '304f8873', 'f06c4d9f', '5099fd74'],
            $this->prefixes($items),
        );
        $this->assertContainsOnlyInstancesOf(EventItem::class, $items);
    }

    public function testMapsEveryEventItemField(): void
    {
        $item = $this->itemByPrefix('36653d51');

        $this->assertStringStartsWith('bibliotek-36653d51-', $item->id);
        $this->assertStringStartsWith('Babyrytmik', $item->title);
        $this->assertNotNull($item->description);
        $this->assertStringContainsString('<', (string) $item->descriptionHtml);
        $this->assertSame('2026-10-01T11:30:00+02:00', $item->startDate);
        $this->assertNotNull($item->endDate);
        $this->assertFalse($item->allDay);
        $place = $item->place;
        $this->assertNotNull($place);
        $this->assertSame('Bibliotekshuset', $place->name);
        $this->assertNotNull($place->streetAddress);
        $this->assertMatchesRegularExpression('/^\d{4}$/', (string) $place->postalCode);
        $this->assertNotNull($place->city);
        $this->assertNull($place->phone);
        $this->assertStringStartsWith('https://bibliotek.kk.dk/', (string) $item->url);
        $this->assertNotNull($item->image);
        $this->assertSame('Børn og unge', $item->category);
        $this->assertSame('Bibliotekshuset', $item->district);
        $this->assertNull($item->targetGroup, 'empty audiences map to null');
        $this->assertSame('KK Bibliotek', $item->source);
    }

    public function testFreePrice(): void
    {
        $price = $this->itemByPrefix('3d291d97')->price;

        $this->assertNotNull($price);
        $this->assertTrue($price->free);
        $this->assertSame('Gratis', $price->text);
        $this->assertNull($price->url, 'empty external_data gives no url');
    }

    public function testSinglePrice(): void
    {
        $price = $this->itemByPrefix('36653d51')->price;

        $this->assertNotNull($price);
        $this->assertFalse($price->free);
        $this->assertSame('60 kr.', $price->text);
        $this->assertStringStartsWith('https://billetto.dk/', (string) $price->url);
    }

    public function testPriceRangeUsesAnEnDash(): void
    {
        $price = $this->itemByPrefix('35f8027b')->price;

        $this->assertNotNull($price);
        $this->assertFalse($price->free);
        $this->assertSame("35\u{2013}75 kr.", $price->text);
    }

    public function testNoTicketCategoriesGivesNoPrice(): void
    {
        $this->assertNull($this->itemByPrefix('7df0666e')->price);
    }

    public function testFractionalAmountsKeepTheirDecimals(): void
    {
        $events = [$this->event(['ticket_categories' => [
            ['price' => ['value' => 12.5]],
            ['price' => ['value' => 80.0]],
        ]])];

        $items = $this->apiClient()->mapEvents($events, [], 'x', $this->now);

        $this->assertSame("12,50\u{2013}80 kr.", $items[0]->price?->text);
    }

    public function testThousandsGetADotSeparator(): void
    {
        $events = [$this->event(['ticket_categories' => [['price' => ['value' => 1000]]]])];

        $items = $this->apiClient()->mapEvents($events, [], 'x', $this->now);

        $this->assertSame('1.000 kr.', $items[0]->price?->text);
    }

    public function testAllDayEvent(): void
    {
        $this->assertTrue($this->itemByPrefix('f06c4d9f')->allDay);
    }

    public function testEventWithoutExternalDataKeyMaps(): void
    {
        $item = $this->itemByPrefix('304f8873');

        $this->assertNull($item->price);
        $this->assertNotNull($item->place);
    }

    public function testEmptyStringsBecomeNull(): void
    {
        $events = [$this->event([
            'description' => '',
            'body' => '  ',
            'url' => '',
            'image' => ['url' => ''],
            'address' => ['street' => '', 'zip_code' => 2200, 'city' => ''],
            'categories' => [''],
            'audiences' => [''],
        ])];

        $item = $this->apiClient()->mapEvents($events, [], '', $this->now)[0];

        $this->assertNull($item->description);
        $this->assertNull($item->descriptionHtml);
        $this->assertNull($item->url);
        $this->assertNull($item->image);
        $this->assertNull($item->place?->streetAddress);
        $this->assertSame('2200', $item->place?->postalCode);
        $this->assertNull($item->place?->city);
        $this->assertNull($item->category);
        $this->assertNull($item->targetGroup);
        $this->assertNull($item->source);
    }

    public function testOccurredRowsAreDroppedEvenWhenInTheFuture(): void
    {
        $this->assertNotContains('7268dc5f', $this->prefixes($this->map(['daysAhead' => 365])));
    }

    public function testEventsThatEndedAreDropped(): void
    {
        $events = KkBibliotekFeedTypeData::events();
        $events[1]['date_time'] = ['start' => '2026-10-01T07:00:00+02:00', 'end' => '2026-10-01T08:59:00+02:00'];
        $removed = substr((string) $events[1]['uuid'], 0, 8);

        $items = $this->apiClient()->mapEvents($events, [], 'x', $this->now);

        $this->assertNotContains($removed, $this->prefixes($items));
    }

    public function testAnEventInProgressIsKept(): void
    {
        $events = [$this->event(['date_time' => ['start' => '2026-10-01T08:00:00+02:00', 'end' => '2026-10-01T10:00:00+02:00']])];

        $this->assertCount(1, $this->apiClient()->mapEvents($events, [], 'x', $this->now));
    }

    public function testBranchFilter(): void
    {
        $this->assertSame(['35f8027b', '304f8873', 'f06c4d9f'], $this->prefixes($this->map(['branch' => ['BIBLIOTEKET Rentemestervej']])));
        $this->assertSame(['3d291d97', '7df0666e', '35f8027b'], $this->prefixes($this->map(['branch' => ['Husum Bibliotek', 'Nørrebro Bibliotek', 'BIBLIOTEKET Rentemestervej'], 'maxItems' => 3])));
    }

    public function testCategoryFilter(): void
    {
        $this->assertSame(['3d291d97', '7df0666e', '35f8027b'], $this->prefixes($this->map(['category' => ['Fællesskaber']])));
    }

    public function testAudienceFilter(): void
    {
        $this->assertSame(['3d291d97', 'c015722d'], $this->prefixes($this->map(['audience' => ['Voksne']])));
    }

    public function testScreenNameFilterIsMultiSelect(): void
    {
        $this->assertSame(['3d291d97'], $this->prefixes($this->map(['screenName' => ['husumbib_screen01']])));
        $this->assertSame(['3d291d97', 'c015722d', '5099fd74'], $this->prefixes($this->map(['screenName' => ['husumbib_screen01', 'oerestadbib_screen02', 'solvangbib_screen01']])));
    }

    public function testSearchTermMatchesTitleCaseInsensitively(): void
    {
        $items = $this->map(['searchTerm' => 'BABYRYTMIK']);

        $this->assertSame(['36653d51'], $this->prefixes($items));
    }

    public function testDaysAheadWindow(): void
    {
        $this->assertNotContains('5099fd74', $this->prefixes($this->map(['daysAhead' => 10])));
        $this->assertContains('5099fd74', $this->prefixes($this->map(['daysAhead' => 30])));
        $this->assertContains('579beb48', $this->prefixes($this->map(['daysAhead' => 365, 'maxItems' => 50])));
    }

    public function testDaysAheadDefaultsToThirty(): void
    {
        $this->assertNotContains('579beb48', $this->prefixes($this->map(['maxItems' => 50])));
        $this->assertContains('5099fd74', $this->prefixes($this->map(['maxItems' => 50])));
    }

    public function testOnlyWithImage(): void
    {
        $events = KkBibliotekFeedTypeData::events();
        $events[0]['image'] = null;
        $without = substr((string) $events[0]['uuid'], 0, 8);

        $all = $this->apiClient()->mapEvents($events, [], 'x', $this->now);
        $filtered = $this->apiClient()->mapEvents($events, ['onlyWithImage' => true], 'x', $this->now);

        $this->assertContains($without, $this->prefixes($all));
        $this->assertNotContains($without, $this->prefixes($filtered));
        $this->assertCount(count($all) - 1, $filtered);
    }

    public function testMaxItemsCapsAfterSorting(): void
    {
        $this->assertSame(['3d291d97', '7df0666e', '36653d51'], $this->prefixes($this->map(['maxItems' => 3])));
        $this->assertCount(8, $this->map([]));
        $this->assertCount(8, $this->map(['maxItems' => '20']));
    }

    public function testNegativeMaxItemsKeepsTheFirstItemAndDoesNotDropTheTail(): void
    {
        $this->assertSame(['3d291d97'], $this->prefixes($this->map(['maxItems' => -5])));
    }

    public function testHugeMaxItemsIsCappedAtOneHundred(): void
    {
        $events = [];
        for ($i = 0; $i < 150; ++$i) {
            $events[] = $this->event(['uuid' => sprintf('u-%03d', $i)]);
        }

        $items = $this->apiClient()->mapEvents($events, ['maxItems' => 10000, 'daysAhead' => 365], 'x', $this->now);

        $this->assertCount(100, $items);
    }

    public function testNonNumericMaxItemsUsesTheDefault(): void
    {
        $this->assertCount(8, $this->map(['maxItems' => 'lots']));
        $this->assertSame(['3d291d97', '7df0666e', '36653d51'], array_slice($this->prefixes($this->map(['maxItems' => 'lots'])), 0, 3));
    }

    public function testHugeDaysAheadIsCappedAtOneYear(): void
    {
        $far = $this->event(['uuid' => 'far-away', 'date_time' => [
            'start' => $this->now->modify('+400 days')->format('c'),
            'end' => $this->now->modify('+400 days +1 hour')->format('c'),
        ]]);
        $near = $this->event(['uuid' => 'near-by', 'date_time' => [
            'start' => $this->now->modify('+300 days')->format('c'),
            'end' => $this->now->modify('+300 days +1 hour')->format('c'),
        ]]);

        $items = $this->apiClient()->mapEvents([$far, $near], ['daysAhead' => 100000], 'x', $this->now);

        $this->assertSame(['bibliotek-near-by'], array_map(static fn (EventItem $item): string => $item->id, $items));
    }

    public function testNegativeDaysAheadMeansToday(): void
    {
        $tomorrow = $this->event(['uuid' => 'tomorrow', 'date_time' => [
            'start' => $this->now->modify('+2 days')->format('c'),
            'end' => $this->now->modify('+2 days +1 hour')->format('c'),
        ]]);

        $this->assertSame([], $this->apiClient()->mapEvents([$tomorrow], ['daysAhead' => -5], 'x', $this->now));
    }

    public function testOptionListsAreDerivedFromThePayload(): void
    {
        $client = $this->apiClient();
        $events = KkBibliotekFeedTypeData::events();

        $branches = $client->buildOptions($events, 'branch');
        $this->assertContainsOnlyInstancesOf(ConfigOption::class, $branches);
        $titles = array_map(static fn (ConfigOption $o): string => $o->title, $branches);
        $this->assertContains('Husum Bibliotek', $titles);
        $this->assertNotContains('Christianshavns Bibliotek', $titles, 'Occurred rows contribute no options');
        $this->assertSame($titles, array_values(array_unique($titles)));

        $screens = array_map(static fn (ConfigOption $o): string => $o->value, $client->buildOptions($events, 'screenName'));
        $this->assertSame(['husumbib_screen01', 'oerestadbib_screen01', 'oerestadbib_screen02', 'solvangbib_screen01'], $screens);

        $this->assertSame(['Voksne'], array_map(static fn (ConfigOption $o): string => $o->title, $client->buildOptions($events, 'audience')));
        $this->assertContains('Musik', array_map(static fn (ConfigOption $o): string => $o->title, $client->buildOptions($events, 'category')));
    }

    public function testConfigOptionsAreCachedForTheFeedSourceAndUnknownNamesGiveNull(): void
    {
        $calls = 0;
        $feedType = $this->feedType($this->httpClient($calls), new ArrayAdapter());
        $feedSource = $this->feedSource();

        $first = $feedType->getConfigOptions(new Request(), $feedSource, 'audience');
        $second = $feedType->getConfigOptions(new Request(), $feedSource, 'category');
        $feedType->getConfigOptions(new Request(), $feedSource, 'audience');

        $this->assertCount(1, $first ?? []);
        $this->assertNotEmpty($second);
        $this->assertSame(1, $calls, 'one upstream fetch serves every option list');
        $this->assertNull($feedType->getConfigOptions(new Request(), $feedSource, 'genre'));
    }

    public function testEditingTheFeedSourceChangesTheKeys(): void
    {
        $calls = 0;
        $cache = new ArrayAdapter();
        $feedType = $this->feedType($this->httpClient($calls), $cache);
        $modified = new \DateTimeImmutable('2025-06-01T00:00:00+00:00');
        $feedSource = $this->createMock(FeedSource::class);
        $feedSource->method('getSecrets')->willReturn(['host' => KkBibliotekFeedTypeData::HOST, 'apiPath' => '/api/v1/events']);
        $feedSource->method('getTitle')->willReturn('');
        $feedSource->method('getId')->willReturn(new Ulid());
        $feedSource->method('getModifiedAt')->willReturnOnConsecutiveCalls($modified, $modified, $modified->modify('+1 hour'), $modified->modify('+1 hour'));

        $feedType->getData($this->feed($feedSource, []));
        $feedType->getConfigOptions(new Request(), $feedSource, 'audience');

        $this->assertSame(2, $calls, 'an edited feed source is fetched afresh');
        $keys = array_keys($cache->getValues());
        $this->assertCount(2, array_filter($keys, static fn (string $k): bool => str_starts_with($k, 'kkbibliotek-payload-') && !str_contains($k, '-last-')));
        $this->assertCount(1, array_filter($keys, static fn (string $k): bool => str_starts_with($k, 'kkbibliotek-options-')));
    }

    public function testConfigOptionsFailureAfterSuccessReturnsTheFirstList(): void
    {
        $upstream = new UpstreamStub();
        $httpClient = new MockHttpClient(static function () use ($upstream): MockResponse {
            if ($upstream->down) {
                throw new \RuntimeException('upstream down');
            }

            return new MockResponse(json_encode(KkBibliotekFeedTypeData::events(), JSON_THROW_ON_ERROR));
        });
        $cache = new ArrayAdapter();
        $feedType = $this->feedType($httpClient, $cache);
        $feedSource = $this->feedSource();

        $first = $feedType->getConfigOptions(new Request(), $feedSource, 'category');
        $this->assertNotEmpty($first);

        $upstream->down = true;
        foreach (array_keys($cache->getValues()) as $key) {
            if (!str_contains($key, '-last-')) {
                $cache->delete($key);
            }
        }

        $this->assertEquals($first, $feedType->getConfigOptions(new Request(), $feedSource, 'category'));
    }

    public function testDisabledReturnsNoDataWithoutRequest(): void
    {
        $calls = 0;
        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects($this->once())
            ->method('info')
            ->with('KK Event is disabled (KK_EVENT_ENABLED=false), feed {feed_id} returns no data', $this->anything());
        $feedSource = $this->feedSource();
        $feedType = new KkBibliotekFeedType(
            $this->createMock(FeedService::class),
            new ApiClient($this->httpClient($calls), $this->createMock(LoggerInterface::class), new EventHostPolicy()),
            $logger,
            $cache = new ArrayAdapter(),
            new MockClock($this->now),
            new LastKnownGoodCache($cache, $this->createMock(LoggerInterface::class)),
            new KkEventSwitch(false),
        );

        $this->assertSame([], $feedType->getData($this->feed($feedSource, [])));
        $this->assertSame([], $feedType->getAdminFormOptions($feedSource));
        $this->assertNull($feedType->getConfigOptions(new Request(), $feedSource, 'branch'));
        $this->assertSame(0, $calls);
    }

    public function testGetDataFetchesFiltersAndCachesThePayload(): void
    {
        $calls = 0;
        $feedType = $this->feedType($this->httpClient($calls), new ArrayAdapter());
        $feedSource = $this->feedSource();

        $data = $feedType->getData($this->feed($feedSource, ['maxItems' => 2]));
        $other = $feedType->getData($this->feed($feedSource, ['audience' => ['Voksne']]));

        $this->assertCount(2, $data);
        $this->assertSame('KK Bibliotek', $data[0]['source']);
        $this->assertStringStartsWith('bibliotek-3d291d97', $data[0]['id']);
        $this->assertCount(2, $other);
        $this->assertSame(1, $calls, 'the payload is cached across feeds of one source');
    }

    public function testCacheExpireSetsThePayloadTtlWithoutNotice(): void
    {
        $calls = 0;
        $cache = new FeedCacheStub();
        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects($this->never())->method('notice');
        $feedType = $this->feedType($this->httpClient($calls), $cache, $logger, '120');

        $feedType->getData($this->feed($this->feedSource(), []));

        $this->assertSame([120], array_values($cache->ttls));
    }

    public function testUnsetCacheExpireUses900WithoutNotice(): void
    {
        $calls = 0;
        $cache = new FeedCacheStub();
        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects($this->never())->method('notice');
        $feedType = $this->feedType($this->httpClient($calls), $cache, $logger);

        $feedType->getData($this->feed($this->feedSource(), []));

        $this->assertSame([900], array_values($cache->ttls));
    }

    public static function invalidTtls(): iterable
    {
        yield 'text' => ['abc'];
        yield 'zero' => ['0'];
        yield 'negative' => ['-5'];
    }

    /**
     * @dataProvider invalidTtls
     */
    public function testInvalidCacheExpireFallsBackTo900WithOneNotice(string $value): void
    {
        $calls = 0;
        $cache = new FeedCacheStub();
        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects($this->once())->method('notice')->with('config fallback applied', $this->callback(
            static fn (array $context): bool => 'KK_BIBLIOTEK_CACHE_EXPIRE_SECONDS' === $context['variable'] && 900 === $context['default'],
        ));
        $feedType = $this->feedType($this->httpClient($calls), $cache, $logger, $value);

        $feedType->getData($this->feed($this->feedSource(), []));

        $this->assertSame([900], array_values($cache->ttls));
    }

    public function testUpstreamFailureReturnsTheLastCachedPayload(): void
    {
        $upstream = new UpstreamStub();
        $httpClient = new MockHttpClient(static function () use ($upstream): MockResponse {
            if ($upstream->down) {
                throw new \RuntimeException('upstream down');
            }

            return new MockResponse(json_encode(KkBibliotekFeedTypeData::events(), JSON_THROW_ON_ERROR));
        });
        $cache = new ArrayAdapter();
        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects($this->once())->method('error');
        $feedType = $this->feedType($httpClient, $cache, $logger);
        $feedSource = $this->feedSource();
        $feed = $this->feed($feedSource, []);

        $good = $feedType->getData($feed);
        $this->assertNotSame([], $good);

        $upstream->down = true;
        foreach (array_keys($cache->getValues()) as $key) {
            if (!str_contains($key, '-last-')) {
                $cache->delete($key);
            }
        }

        $this->assertSame($good, $feedType->getData($feed));
    }

    public function testFailureWithNothingCachedRethrowsAndLogsError(): void
    {
        $httpClient = new MockHttpClient(static fn (): MockResponse => new MockResponse('', ['http_code' => 503]));
        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects($this->once())->method('error')->with($this->stringContains('KkBibliotekFeedType'));

        $feedType = $this->feedType($httpClient, new ArrayAdapter(), $logger);

        $this->expectException(KkBibliotekException::class);

        $feedType->getData($this->feed($this->feedSource(), []));
    }

    public function testFeedWithoutSourceReturnsEmptyAndLogsOnceWithoutRequest(): void
    {
        $calls = 0;
        $feedId = new Ulid();
        $feed = $this->createMock(Feed::class);
        $feed->method('getFeedSource')->willReturn(null);
        $feed->method('getConfiguration')->willReturn([]);
        $feed->method('getId')->willReturn($feedId);
        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects($this->once())
            ->method('error')
            ->with($this->stringContains('KkBibliotekFeedType'), $this->identicalTo(['feed_id' => (string) $feedId]));

        $feedType = $this->feedType($this->httpClient($calls), new ArrayAdapter(), $logger);

        $this->assertSame([], $feedType->getData($feed));
        $this->assertSame(0, $calls);
    }

    public function testRetriesOnceOnA503(): void
    {
        $attempts = 0;
        $httpClient = new MockHttpClient(static function () use (&$attempts): MockResponse {
            ++$attempts;

            return 1 === $attempts
                ? new MockResponse('', ['http_code' => 503])
                : new MockResponse(json_encode(KkBibliotekFeedTypeData::events(), JSON_THROW_ON_ERROR));
        });

        $events = new ApiClient($httpClient, $this->createMock(LoggerInterface::class), new EventHostPolicy())->fetchEvents($this->feedSource());

        $this->assertSame(2, $attempts);
        $this->assertNotSame([], $events);
    }

    public function testGivesUpAfterTheRetryAlsoFails(): void
    {
        $attempts = 0;
        $httpClient = new MockHttpClient(static function () use (&$attempts): MockResponse {
            ++$attempts;

            return new MockResponse('', ['http_code' => 503]);
        });

        try {
            new ApiClient($httpClient, $this->createMock(LoggerInterface::class), new EventHostPolicy())->fetchEvents($this->feedSource());
            $this->fail('Expected a KkBibliotekException');
        } catch (KkBibliotekException) {
            $this->assertSame(2, $attempts, 'Two attempts, then give up');
        }
    }

    public function testDoesNotRetryAClientError(): void
    {
        $attempts = 0;
        $httpClient = new MockHttpClient(static function () use (&$attempts): MockResponse {
            ++$attempts;

            return new MockResponse('', ['http_code' => 404]);
        });

        try {
            new ApiClient($httpClient, $this->createMock(LoggerInterface::class), new EventHostPolicy())->fetchEvents($this->feedSource());
            $this->fail('Expected a KkBibliotekException');
        } catch (KkBibliotekException) {
            $this->assertSame(1, $attempts);
        }
    }

    public function testInjectedFetcherFactoryMakesTheRequest(): void
    {
        $calls = 0;
        $unused = new MockHttpClient(static fn (): MockResponse => throw new \LogicException('the constructor client must not be used'));
        $factory = new HttpFetcherFactory($this->httpClient($calls), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $events = new ApiClient($unused, $this->createMock(LoggerInterface::class), new EventHostPolicy(), null, null, $factory)->fetchEvents($this->feedSource());

        $this->assertNotSame([], $events);
        $this->assertSame(1, $calls);
    }

    public function testFetchEventsThrowsOnNonListJson(): void
    {
        $client = new ApiClient(new MockHttpClient(new MockResponse('{"error":"nope"}')), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $this->expectException(KkBibliotekException::class);
        $client->fetchEvents($this->feedSource());
    }

    public function testFetchEventsUsesDefaultHostAndPathAndTrimsTheRows(): void
    {
        $urls = [];
        $httpClient = new MockHttpClient(static function (string $method, string $url) use (&$urls): MockResponse {
            $urls[] = $url;

            return new MockResponse(json_encode([['uuid' => 'a', 'title' => 't', 'originalImage' => ['url' => 'x']]], JSON_THROW_ON_ERROR));
        });
        $feedSource = $this->createMock(FeedSource::class);
        $feedSource->method('getSecrets')->willReturn(['host' => '', 'apiPath' => '']);

        $events = new ApiClient($httpClient, $this->createMock(LoggerInterface::class), new EventHostPolicy())->fetchEvents($feedSource);

        $this->assertSame(['https://bibliotek.kk.dk/api/v1/events'], $urls);
        $this->assertSame([['uuid' => 'a', 'title' => 't']], $events);
    }

    /**
     * @return array<string, array{0: string}>
     */
    public static function provideRejectedHosts(): array
    {
        return [
            'http' => ['http://x.kk.dk'],
            'ip' => ['https://127.0.0.1'],
            'lookalike' => ['https://evilkk.dk'],
            'userinfo' => ['https://user@x.kk.dk'],
        ];
    }

    /**
     * @dataProvider provideRejectedHosts
     */
    public function testRejectedHostMakesNoRequest(string $host): void
    {
        $calls = 0;
        $feedSource = $this->createMock(FeedSource::class);
        $feedSource->method('getSecrets')->willReturn(['host' => $host, 'apiPath' => '/api/v1/events']);

        try {
            new ApiClient($this->httpClient($calls), $this->createMock(LoggerInterface::class), new EventHostPolicy())->fetchEvents($feedSource);
            $this->fail('A rejected host must throw');
        } catch (KkBibliotekException) {
            $this->assertSame(0, $calls);
        }
    }

    public function testRejectedApiPathMakesNoRequest(): void
    {
        foreach (['/api/../x', '/a?b=1', 'https://evil.example/x'] as $path) {
            $calls = 0;
            $feedSource = $this->createMock(FeedSource::class);
            $feedSource->method('getSecrets')->willReturn(['host' => KkBibliotekFeedTypeData::HOST, 'apiPath' => $path]);

            try {
                new ApiClient($this->httpClient($calls), $this->createMock(LoggerInterface::class), new EventHostPolicy())->fetchEvents($feedSource);
                $this->fail('A rejected apiPath must throw: '.$path);
            } catch (KkBibliotekException) {
                $this->assertSame(0, $calls, $path);
            }
        }
    }

    public function testRedirectIsNotFollowed(): void
    {
        $requests = [];
        $httpClient = new MockHttpClient(static function (string $method, string $url, array $options) use (&$requests): MockResponse {
            $requests[] = $url;

            return new MockResponse('', ['http_code' => 302, 'response_headers' => ['Location: https://evil.example/events']]);
        });

        try {
            new ApiClient($httpClient, $this->createMock(LoggerInterface::class), new EventHostPolicy())->fetchEvents($this->feedSource());
            $this->fail('A 302 must surface as an error');
        } catch (KkBibliotekException) {
            $this->assertSame(['https://bibliotek.kk.dk/api/v1/events'], $requests);
        }
    }

    public function testEveryRequestSetsMaxRedirectsToZero(): void
    {
        $maxRedirects = null;
        $httpClient = new MockHttpClient(static function (string $method, string $url, array $options) use (&$maxRedirects): MockResponse {
            $maxRedirects = $options['max_redirects'] ?? null;

            return new MockResponse('[]');
        });

        new ApiClient($httpClient, $this->createMock(LoggerInterface::class), new EventHostPolicy())->fetchEvents($this->feedSource());

        $this->assertSame(0, $maxRedirects);
    }

    public function testRejectedHostServesLastGoodPayloadAndLogsOnce(): void
    {
        $calls = 0;
        $id = new Ulid();
        $secrets = ['host' => KkBibliotekFeedTypeData::HOST, 'apiPath' => '/api/v1/events'];
        $feedSource = $this->createMock(FeedSource::class);
        $feedSource->method('getSecrets')->willReturnCallback(static function () use (&$secrets): array {
            return $secrets;
        });
        $feedSource->method('getTitle')->willReturn('');
        $feedSource->method('getId')->willReturn($id);
        $cache = new ArrayAdapter();
        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects($this->once())->method('error');
        $feedType = $this->feedType($this->httpClient($calls), $cache, $logger);
        $feed = $this->feed($feedSource, []);
        $good = $feedType->getData($feed);
        $this->assertNotSame([], $good);
        $this->assertSame(1, $calls);

        foreach (array_keys($cache->getValues()) as $key) {
            if (!str_contains($key, '-last-')) {
                $cache->delete($key);
            }
        }
        $secrets['host'] = 'https://evilkk.dk';

        $this->assertSame($good, $feedType->getData($feed));
        $this->assertSame(1, $calls, 'no request for the rejected host');
    }

    public function testSchemaPatternsRejectBadHostAndApiPath(): void
    {
        $properties = $this->feedType(new MockHttpClient(), new ArrayAdapter())->getSchema()['properties'];

        $host = '#'.str_replace('#', '\#', $properties['host']['pattern']).'#';
        $this->assertMatchesRegularExpression($host, 'https://bibliotek.kk.dk');
        $this->assertMatchesRegularExpression($host, 'https://bibliotek.kk.dk/');
        foreach (['http://x.kk.dk', 'https://user@x.kk.dk', 'https://x.kk.dk:8080', 'https://x.kk.dk/a', 'https://x.kk.dk?q'] as $bad) {
            $this->assertDoesNotMatchRegularExpression($host, $bad, $bad);
        }

        $path = '#'.$properties['api_path']['pattern'].'#';
        $this->assertMatchesRegularExpression($path, '/api/v1/events');
        foreach (['api', '/a?b', '/a b', 'https://x/'] as $bad) {
            $this->assertDoesNotMatchRegularExpression($path, $bad, $bad);
        }
    }

    public function testSecretsAreExposedAndOutputModelIsEvents(): void
    {
        $feedType = $this->feedType(new MockHttpClient(), new ArrayAdapter());

        $secrets = $feedType->getRequiredSecrets();
        $this->assertTrue($secrets['host']['exposeValue']);
        $this->assertTrue($secrets['api_path']['exposeValue']);
        $this->assertSame(EventItem::OUTPUT_TYPE, $feedType->getSupportedFeedOutputType());
        $this->assertSame([], $feedType->getRequiredConfiguration());
    }

    public function testAdminFormListsTheDocumentedFields(): void
    {
        $feedService = $this->createMock(FeedService::class);
        $feedService->method('getFeedSourceConfigUrl')->willReturnCallback(static fn (FeedSource $s, string $name): string => 'https://x/'.$name);
        $feedType = new KkBibliotekFeedType($feedService, new ApiClient(new MockHttpClient(), $this->createMock(LoggerInterface::class), new EventHostPolicy()), $this->createMock(LoggerInterface::class), $cache = new ArrayAdapter(), new MockClock($this->now), new LastKnownGoodCache($cache, $this->createMock(LoggerInterface::class)), new KkEventSwitch(true));

        $form = $feedType->getAdminFormOptions($this->feedSource());

        $this->assertSame(
            ['branch', 'category', 'audience', 'screenName', 'searchTerm', 'daysAhead', 'maxItems', 'onlyWithImage'],
            array_column($form, 'name'),
        );
        $byName = array_column($form, null, 'name');
        $this->assertSame(30, $byName['daysAhead']['defaultValue']);
        $this->assertSame(10, $byName['maxItems']['defaultValue']);
        $this->assertSame('https://x/screenName', $byName['screenName']['endpoint']);
    }

    /**
     * @param array<string, mixed> $config
     *
     * @return EventItem[]
     */
    private function map(array $config): array
    {
        return $this->apiClient()->mapEvents(KkBibliotekFeedTypeData::events(), $config, KkBibliotekFeedTypeData::SOURCE, $this->now);
    }

    private function itemByPrefix(string $prefix): EventItem
    {
        $events = KkBibliotekFeedTypeData::events();
        $items = $this->apiClient()->mapEvents($events, ['maxItems' => 50], KkBibliotekFeedTypeData::SOURCE, $this->now);
        foreach ($items as $item) {
            if (str_starts_with($item->id, 'bibliotek-'.$prefix)) {
                return $item;
            }
        }

        $this->fail('No item for '.$prefix);
    }

    /**
     * @param EventItem[] $items
     *
     * @return string[]
     */
    private function prefixes(array $items): array
    {
        return array_map(static fn (EventItem $item): string => substr($item->id, strlen('bibliotek-'), 8), $items);
    }

    /**
     * @param array<string, mixed> $overrides
     *
     * @return array<string, mixed>
     */
    private function event(array $overrides): array
    {
        return array_merge([
            'uuid' => 'u-1',
            'title' => 'Test',
            'state' => 'Active',
            'all_day' => false,
            'date_time' => ['start' => '2026-10-02T10:00:00+02:00', 'end' => '2026-10-02T11:00:00+02:00'],
            'branches' => ['Testbiblioteket'],
            'image' => ['url' => 'https://example.test/i.jpg'],
        ], $overrides);
    }

    private function apiClient(): ApiClient
    {
        return new ApiClient(new MockHttpClient(), $this->createMock(LoggerInterface::class), new EventHostPolicy());
    }

    private function httpClient(int &$calls): MockHttpClient
    {
        return new MockHttpClient(static function () use (&$calls): MockResponse {
            ++$calls;

            return new MockResponse(json_encode(KkBibliotekFeedTypeData::events(), JSON_THROW_ON_ERROR));
        });
    }

    private function feedType(MockHttpClient $httpClient, CacheInterface&CacheItemPoolInterface $cache, ?LoggerInterface $logger = null, int|string|null $cacheExpire = null): KkBibliotekFeedType
    {
        return new KkBibliotekFeedType(
            $this->createMock(FeedService::class),
            new ApiClient($httpClient, $this->createMock(LoggerInterface::class), new EventHostPolicy()),
            $logger ?? $this->createMock(LoggerInterface::class),
            $cache,
            new MockClock($this->now),
            new LastKnownGoodCache($cache, $this->createMock(LoggerInterface::class)),
            new KkEventSwitch(true),
            $cacheExpire,
        );
    }

    private function feedSource(): FeedSource
    {
        $feedSource = $this->createMock(FeedSource::class);
        $feedSource->method('getSecrets')->willReturn(['host' => KkBibliotekFeedTypeData::HOST, 'apiPath' => '/api/v1/events']);
        $feedSource->method('getTitle')->willReturn('');
        $feedSource->method('getId')->willReturn(new Ulid());

        return $feedSource;
    }

    /**
     * @param array<string, mixed> $configuration
     */
    private function feed(FeedSource $feedSource, array $configuration): Feed
    {
        $feed = $this->createMock(Feed::class);
        $feed->method('getFeedSource')->willReturn($feedSource);
        $feed->method('getConfiguration')->willReturn($configuration);
        $feed->method('getId')->willReturn(new Ulid());

        return $feed;
    }
}
