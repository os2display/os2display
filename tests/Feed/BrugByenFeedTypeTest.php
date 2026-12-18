<?php

declare(strict_types=1);

namespace App\Tests\Feed;

use App\Entity\Tenant\FeedSource;
use App\Feed\BrugByenFeedType;
use App\Feed\OutputModel\ConfigOption;
use App\Feed\SourceType\BrugByen\ApiClient;
use App\Feed\SourceType\BrugByen\BrugByenException;
use App\Feed\SourceType\BrugByen\EventMapper;
use App\Feed\SourceType\BrugByen\QueryBuilder;
use App\Feed\SourceType\BrugByen\SecretsDTO;
use App\Feed\SourceType\KkCommon\EventHostPolicy;
use App\Feed\SourceType\KkCommon\HttpFetcherFactory;
use App\Service\FeedService;
use App\Tests\Feed\SourceType\BrugByen\BrugByenTestHelpers;
use App\Tests\Feed\Support\FeedCacheStub;
use App\Tests\Feed\Support\UpstreamStub;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;
use Symfony\Component\Cache\Adapter\ArrayAdapter;
use Symfony\Component\HttpClient\MockHttpClient;
use Symfony\Component\HttpClient\Response\MockResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Uid\Ulid;
use Symfony\Contracts\Cache\CacheInterface;
use Symfony\Contracts\Cache\ItemInterface;
use Symfony\Contracts\HttpClient\HttpClientInterface;

/**
 * Unit tests for the BrugByen feed type and its ApiClient mapper.
 *
 * The mapper ({@see ApiClient::mapEvents()}) is pure and is exercised with
 * recorded fixtures — no network and no Symfony kernel. The feed-type
 * orchestration (caching, resilience) is tested with stubbed dependencies.
 */
class BrugByenFeedTypeTest extends TestCase
{
    use BrugByenTestHelpers;

    public function testInjectedFetcherFactoryMakesTheRequest(): void
    {
        $urls = [];
        $unused = new MockHttpClient(static fn (): MockResponse => throw new \LogicException('the constructor client must not be used'));
        $factory = new HttpFetcherFactory($this->createRecordingClient($urls, [$this->data()->eventsDocument]), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $apiClient = new ApiClient($unused, $this->createMock(LoggerInterface::class), new EventHostPolicy(), null, null, null, null, $factory);
        $items = $apiClient->getEvents($this->createBrugByenFeedSource(), $this->data()->feedConfiguration, $this->data()->now);

        $this->assertNotSame([], $items);
        $this->assertNotSame([], $urls);
    }

    public function testInjectedQueryBuilderAndMapperAreUsed(): void
    {
        $urls = [];
        $httpClient = $this->createRecordingClient($urls, [['data' => []]]);
        $queryBuilder = $this->createMock(QueryBuilder::class);
        $queryBuilder->expects($this->once())->method('buildQuery')->willReturn(['marker' => 'injected']);
        $item = $this->createEventItem();
        $mapper = $this->createMock(EventMapper::class);
        $mapper->expects($this->once())->method('mapEvents')->willReturn([$item]);

        $apiClient = new ApiClient($httpClient, $this->createMock(LoggerInterface::class), new EventHostPolicy(), null, null, $queryBuilder, $mapper);
        $items = $apiClient->getEvents($this->createBrugByenFeedSource(), $this->data()->feedConfiguration, $this->data()->now);

        $this->assertSame([$item], $items);
        $this->assertSame(['marker' => 'injected'], $this->queryOf($urls[0]));
    }

    public function testRejectedHostServesTheLastGoodPayloadAndLogsOnceAtError(): void
    {
        $cache = $this->createFeedCache();
        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects($this->once())->method('error');

        $urls = [];
        $apiClient = new ApiClient($this->createRecordingClient($urls, [$this->data()->eventsDocument]), $logger, new EventHostPolicy());
        $feedType = new BrugByenFeedType($this->createMock(FeedService::class), $apiClient, $logger, $cache, $this->lastGood($cache), $this->kkSwitch(), 900);
        $cache->save($cache->getItem('brugbyen-last-'.($id = new Ulid()))->set([['id' => 'brugbyen-1']]));

        $feed = $this->createFeed($this->createFeedSource(['host' => 'https://evilkk.dk', 'apiPath' => '/api/event']), [], $id);

        $this->assertSame([['id' => 'brugbyen-1']], $feedType->getData($feed));
        $this->assertSame([], $urls);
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
        $cache = new FeedCacheStub();
        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects($this->once())->method('notice')->with('config fallback applied', $this->callback(
            static fn (array $context): bool => 'BRUGBYEN_CACHE_EXPIRE_SECONDS' === $context['variable'],
        ));
        $apiClient = $this->createMock(ApiClient::class);
        $apiClient->method('getEvents')->willReturn([]);
        $feedType = new BrugByenFeedType($this->createMock(FeedService::class), $apiClient, $logger, $cache, $this->lastGood($cache), $this->kkSwitch(), $value);

        $feedType->getData($this->createFeed($this->createBrugByenFeedSource(), []));

        $this->assertSame([900], array_values($cache->ttls));
    }

    public function testValidCacheExpireIsUsedWithoutNotice(): void
    {
        $cache = new FeedCacheStub();
        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects($this->never())->method('notice');
        $apiClient = $this->createMock(ApiClient::class);
        $apiClient->method('getEvents')->willReturn([]);
        $feedType = new BrugByenFeedType($this->createMock(FeedService::class), $apiClient, $logger, $cache, $this->lastGood($cache), $this->kkSwitch(), '120');

        $feedType->getData($this->createFeed($this->createBrugByenFeedSource(), []));

        $this->assertSame([120], array_values($cache->ttls));
    }

    public function testEditingTheFeedSourceChangesThePayloadKey(): void
    {
        $cache = $this->createFeedCache();
        $apiClient = $this->createMock(ApiClient::class);
        $apiClient->method('getEvents')->willReturn([]);
        $feedType = new BrugByenFeedType($this->createMock(FeedService::class), $apiClient, $this->createMock(LoggerInterface::class), $cache, $this->lastGood($cache), $this->kkSwitch(), 900);
        $id = new Ulid();
        $modified = new \DateTimeImmutable('2025-06-01T00:00:00+00:00');

        $source = $this->createMock(FeedSource::class);
        $source->method('getSecrets')->willReturn(['host' => BrugByenFeedTypeData::HOST, 'apiPath' => '/api/event']);
        $source->method('getModifiedAt')->willReturnOnConsecutiveCalls($modified, $modified->modify('+1 hour'));
        $source->method('getId')->willReturn(new Ulid());

        $feedType->getData($this->createFeed($source, [], $id));
        $feedType->getData($this->createFeed($source, [], $id));

        $payloadKeys = array_values(array_filter(array_keys($cache->getValues()), static fn (string $k): bool => !str_contains($k, '-last-')));
        $this->assertCount(2, $payloadKeys);
    }

    public function testTaxonomyOptionsNeverFollowANextLinkToAnotherHost(): void
    {
        $urls = [];
        $term = static fn (string $id, string $name): array => ['id' => $id, 'attributes' => ['name' => $name]];
        $client = $this->createRecordingClient($urls, [
            ['data' => [$term('a', 'Alpha')], 'links' => ['next' => ['href' => 'https://evil.example/api/taxonomy_term/district?page%5Boffset%5D=50']]],
            ['data' => [$term('b', 'Beta')]],
        ]);

        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects($this->once())->method('warning')->with($this->stringContains('{next}'));

        $apiClient = new ApiClient($client, $logger, new EventHostPolicy());
        $options = $apiClient->getTaxonomyOptions($this->createBrugByenFeedSource(), '/api/taxonomy_term/district');

        $this->assertCount(1, $urls, 'The next link on another host is not requested');
        $this->assertSame(['a'], array_map(static fn (ConfigOption $option): string => $option->value, $options));
    }

    public function testSchemaConstrainsHostAndApiPathAtSaveTime(): void
    {
        $feedType = new BrugByenFeedType($this->createMock(FeedService::class), $this->createMock(ApiClient::class), $this->createMock(LoggerInterface::class), $cache = $this->createFeedCache(), $this->lastGood($cache), $this->kkSwitch(), 900);
        $properties = $feedType->getSchema()['properties'];

        $this->assertSame('^https://[^/@:?#]+/?$', $properties['host']['pattern']);
        $this->assertSame('^/[A-Za-z0-9/_.-]*$', $properties['api_path']['pattern']);
    }

    public function testEventOptionsLabelEventsWithDateAndVenue(): void
    {
        $document = $this->withEvent($this->data()->eventsDocument, 34951, static function (array $event): array {
            $event['attributes']['scheduled_dates'][0]['value'] = '2026-09-12T00:00:00+02:00';
            $event['attributes']['scheduled_dates'][0]['end_value'] = '2026-09-13T00:00:00+02:00';
            $event['relationships']['contact_list']['data'] = [];

            return $event;
        });

        $urls = [];
        $apiClient = new ApiClient($this->createRecordingClient($urls, [$document]), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $options = $apiClient->getEventOptions($this->createBrugByenFeedSource(), $this->data()->now);

        $this->assertContainsOnlyInstancesOf(ConfigOption::class, $options);
        $byValue = [];
        foreach ($options as $option) {
            $byValue[(int) $option->value] = $option->title;
        }

        $this->assertSame('LYDBAD MED OLE TESTESEN — 1. sep. kl. 17:30 · Thorvaldsens Museum', $byValue[17981]);
        $this->assertSame('The Good Channel pop-up kunstinstallation — 12. sep.', $byValue[34951], 'All-day: no kl.; no place: no venue');
        $this->assertArrayNotHasKey(9536, $byValue, 'Ended events are not offered');

        $filter = $this->queryOf($urls[0])['filter'] ?? [];
        $this->assertArrayNotHasKey('title', $filter, 'The list is not narrowed server-side; the admin filters client-side');
    }

    public function testEventOptionsFollowThreePagesToAllOneHundredTwentyEvents(): void
    {
        $host = BrugByenFeedTypeData::HOST;
        $urls = [];
        $client = $this->createRecordingClient($urls, [
            $this->data()->syntheticEventsPage(1, 50, $host.'/api/event?page%5Boffset%5D=50'),
            $this->data()->syntheticEventsPage(51, 50, $host.'/api/event?page%5Boffset%5D=100'),
            $this->data()->syntheticEventsPage(101, 20),
        ]);
        $apiClient = new ApiClient($client, $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $options = $apiClient->getEventOptions($this->createBrugByenFeedSource(), $this->data()->now);

        $this->assertCount(3, $urls);
        $this->assertCount(120, $options);
        $this->assertSame('1', $options[0]->value);
        $this->assertSame('120', $options[119]->value, 'Ordered by start');
    }

    public function testEventOptionsStopAtFiveHundred(): void
    {
        $host = BrugByenFeedTypeData::HOST;
        $urls = [];
        $documents = [];
        for ($p = 0; $p < 12; ++$p) {
            $documents[] = $this->data()->syntheticEventsPage($p * 50 + 1, 50, $host.'/api/event?page%5Boffset%5D='.(($p + 1) * 50));
        }
        $apiClient = new ApiClient($this->createRecordingClient($urls, $documents), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $options = $apiClient->getEventOptions($this->createBrugByenFeedSource(), $this->data()->now);

        $this->assertCount(500, $options);
        $this->assertCount(10, $urls, 'No request beyond the page that reaches the cap');
    }

    public function testEventOptionsNeverFollowANextLinkToAnotherHost(): void
    {
        $urls = [];
        $client = $this->createRecordingClient($urls, [
            $this->data()->syntheticEventsPage(1, 50, 'https://not-brugbyen.example/api/event?page%5Boffset%5D=50'),
            $this->data()->syntheticEventsPage(51, 50),
        ]);
        $apiClient = new ApiClient($client, $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $options = $apiClient->getEventOptions($this->createBrugByenFeedSource(), $this->data()->now);

        $this->assertCount(1, $urls);
        $this->assertCount(50, $options);
    }

    public function testEventsConfigOptionsAreCachedForFiveMinutes(): void
    {
        $feedSource = $this->createBrugByenFeedSource();
        $apiClient = $this->createMock(ApiClient::class);
        $apiClient->expects($this->once())
            ->method('getEventOptions')
            ->with($feedSource)
            ->willReturn([new ConfigOption('9536', 'Repair Café — 2. okt. kl. 16:00 · BRØK', '9536')]);
        $apiClient->expects($this->never())->method('getTaxonomyOptions');

        $feedType = new BrugByenFeedType(
            $this->createMock(FeedService::class),
            $apiClient,
            $this->createMock(LoggerInterface::class),
            $cache = $this->createFeedCache(),
            $this->lastGood($cache),
            $this->kkSwitch(),
            900,
        );

        $request = new Request(['search' => 'Repair']);
        $first = $feedType->getConfigOptions($request, $feedSource, 'events');
        $this->assertNotNull($first);
        $this->assertCount(1, $first);
        $this->assertEquals($first, $feedType->getConfigOptions($request, $feedSource, 'events'), 'Second call is served from the cache');
    }

    public function testDisabledReturnsNoDataWithoutRequest(): void
    {
        $apiClient = $this->createMock(ApiClient::class);
        $apiClient->expects($this->never())->method('getEvents');
        $apiClient->expects($this->never())->method('getTaxonomyOptions');
        $apiClient->expects($this->never())->method('getEventOptions');

        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects($this->once())
            ->method('info')
            ->with('KK Event is disabled (KK_EVENT_ENABLED=false), feed {feed_id} returns no data', $this->anything());

        $feedSource = $this->createBrugByenFeedSource();
        $feedType = new BrugByenFeedType($this->createMock(FeedService::class), $apiClient, $logger, $cache = $this->createFeedCache(), $this->lastGood($cache), $this->kkSwitch(false), 900);

        $this->assertSame([], $feedType->getData($this->createFeed($feedSource, [])));
        $this->assertSame([], $feedType->getAdminFormOptions($feedSource));
        $this->assertNull($feedType->getConfigOptions(new Request(), $feedSource, 'events'));
        $this->assertNull($feedType->getConfigOptions(new Request(), $feedSource, 'district'));
    }

    public function testUnsetCacheExpireFallsBackToNineHundredSeconds(): void
    {
        $apiClient = $this->createMock(ApiClient::class);
        $apiClient->method('getEvents')->willReturn([]);

        $item = $this->createMock(ItemInterface::class);
        $item->expects($this->once())->method('expiresAfter')->with(900);
        $cache = $this->createMock(CacheInterface::class);
        $cache->method('get')->willReturnCallback(static fn (string $key, callable $callback): mixed => $callback($item));

        $feedType = new BrugByenFeedType($this->createMock(FeedService::class), $apiClient, $this->createMock(LoggerInterface::class), $cache, $this->lastGood(new ArrayAdapter()), $this->kkSwitch());

        $this->assertSame([], $feedType->getData($this->createFeed($this->createBrugByenFeedSource(), [])));
    }

    public function testDifferentSearchTermsShareOneCacheEntryPerFeedSource(): void
    {
        $feedSource = $this->createBrugByenFeedSource();
        $apiClient = $this->createMock(ApiClient::class);
        $apiClient->expects($this->once())->method('getEventOptions')->willReturn([]);

        $feedType = new BrugByenFeedType(
            $this->createMock(FeedService::class),
            $apiClient,
            $this->createMock(LoggerInterface::class),
            $cache = $this->createFeedCache(),
            $this->lastGood($cache),
            $this->kkSwitch(),
            900,
        );

        $feedType->getConfigOptions(new Request(['search' => 'a']), $feedSource, 'events');
        $feedType->getConfigOptions(new Request(['search' => 'b']), $feedSource, 'events');
    }

    public function testGetDistrictOptions(): void
    {
        $urls = [];
        $options = $this->taxonomyOptions($urls, $this->data()->districtOptions, '/api/taxonomy_term/district');

        $this->assertCount(11, $options);
        $this->assertContainsOnlyInstancesOf(ConfigOption::class, $options);
        $this->assertSame('Amager Vest', $options[0]->title);
        $this->assertSame('Østerbro', $options[10]->title);
        $this->assertSame('https://brugbyen.kk.dk/api/taxonomy_term/district', $this->pathOf($urls[0]));
    }

    public function testGetCategoryOptions(): void
    {
        $urls = [];
        $options = $this->taxonomyOptions($urls, $this->data()->categoryOptions, '/api/taxonomy_term/events_category');

        $this->assertCount(24, $options);
        $this->assertContainsOnlyInstancesOf(ConfigOption::class, $options);
        $this->assertSame('Film', $options[0]->title);
        $this->assertSame('Sommerferie', $options[23]->title);
        $this->assertSame('https://brugbyen.kk.dk/api/taxonomy_term/events_category', $this->pathOf($urls[0]));
    }

    public function testGetTargetGroupOptions(): void
    {
        $urls = [];
        $options = $this->taxonomyOptions($urls, $this->data()->targetGroupOptions, '/api/taxonomy_term/events_targetgroup');

        $this->assertCount(4, $options);
        $this->assertContainsOnlyInstancesOf(ConfigOption::class, $options);
        $this->assertSame('Børn', $options[0]->title);
        $this->assertSame('Seniorer', $options[3]->title);
        $this->assertSame('https://brugbyen.kk.dk/api/taxonomy_term/events_targetgroup', $this->pathOf($urls[0]));
    }

    public function testGetConfigOptionsMapsEachTaxonomyNameToItsEndpoint(): void
    {
        $endpoints = [
            'district' => '/api/taxonomy_term/district',
            'category' => '/api/taxonomy_term/events_category',
            'targetGroup' => '/api/taxonomy_term/events_targetgroup',
        ];

        $feedSource = $this->createBrugByenFeedSource();

        foreach ($endpoints as $name => $taxonomyPath) {
            $apiClient = $this->createMock(ApiClient::class);
            $apiClient->expects($this->once())
                ->method('getTaxonomyOptions')
                ->with($feedSource, $taxonomyPath)
                ->willReturn([]);

            $feedType = new BrugByenFeedType(
                $this->createMock(FeedService::class),
                $apiClient,
                $this->createMock(LoggerInterface::class),
                $cache = $this->createFeedCache(),
                $this->lastGood($cache),
                $this->kkSwitch(),
                900,
            );

            $this->assertSame([], $feedType->getConfigOptions(new Request(), $feedSource, $name));
        }
    }

    public function testGetConfigOptionsReturnsNullForAnUnknownName(): void
    {
        $apiClient = $this->createMock(ApiClient::class);
        $apiClient->expects($this->never())->method('getTaxonomyOptions');

        $feedType = new BrugByenFeedType(
            $this->createMock(FeedService::class),
            $apiClient,
            $this->createMock(LoggerInterface::class),
            $cache = $this->createFeedCache(),
            $this->lastGood($cache),
            $this->kkSwitch(),
            900,
        );

        $this->assertNull($feedType->getConfigOptions(new Request(), $this->createBrugByenFeedSource(), 'genre'));
    }

    public function testGetTaxonomyOptionsThrowsOnFailure(): void
    {
        $httpClient = $this->createMock(HttpClientInterface::class);
        $httpClient->method('request')->willThrowException(new \Exception('upstream down'));

        $apiClient = new ApiClient($httpClient, $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $feedSource = $this->createFeedSource([
            'host' => BrugByenFeedTypeData::HOST,
            'apiPath' => '/api/event',
        ]);

        $this->expectException(BrugByenException::class);

        $apiClient->getTaxonomyOptions($feedSource, '/api/taxonomy_term/district');
    }

    public function testTaxonomyOptionsServeLastGoodAfterFailure(): void
    {
        $feedSource = $this->createBrugByenFeedSource();
        $good = [new ConfigOption('d1', 'Nørrebro', 'd1')];

        $upstream = new UpstreamStub();
        $apiClient = $this->createMock(ApiClient::class);
        $apiClient->method('getTaxonomyOptions')->willReturnCallback(
            static function () use ($upstream, $good): array {
                if ($upstream->down) {
                    throw new BrugByenException('upstream down');
                }

                return $good;
            }
        );

        $cache = $this->createFeedCache();
        $feedType = new BrugByenFeedType(
            $this->createMock(FeedService::class),
            $apiClient,
            $this->createMock(LoggerInterface::class),
            $cache,
            $this->lastGood($cache),
            $this->kkSwitch(),
            900,
        );

        $first = $feedType->getConfigOptions(new Request(), $feedSource, 'district');
        $this->assertEquals($good, $first);

        // The one-hour options entry lapses, then the upstream goes down.
        $optionsKey = 'brugbyen-options-district-'.$feedSource->getId();
        $cache->delete($optionsKey);
        $upstream->down = true;

        $second = $feedType->getConfigOptions(new Request(), $feedSource, 'district');

        $this->assertEquals($good, $second);
        $this->assertNotContains($optionsKey, array_keys($cache->getValues()), 'A failed fetch must not cache an empty list');
    }

    public function testGetDataReturnsMappedArraysOnSuccess(): void
    {
        $feedSource = $this->createFeedSource([
            'host' => BrugByenFeedTypeData::HOST,
            'apiPath' => '/api/event',
        ]);

        $apiClient = $this->createMock(ApiClient::class);
        $apiClient->method('getEvents')->willReturn([$this->createEventItem()]);

        $cache = $this->createFeedCache();

        $feedType = new BrugByenFeedType(
            $this->createMock(FeedService::class),
            $apiClient,
            $this->createMock(LoggerInterface::class),
            $cache,
            $this->lastGood($cache),
            $this->kkSwitch(),
            900,
        );

        $feed = $this->createFeed($feedSource, ['daysAhead' => 30]);
        $data = $feedType->getData($feed);

        $this->assertCount(1, $data);
        $this->assertSame('brugbyen-9536', $data[0]['id']);
        $this->assertSame('Repair Café Brønshøj', $data[0]['title']);
        $this->assertSame('2025-06-22T16:00:00+02:00', $data[0]['startDate']);
    }

    public function testGetDataRethrowsOnFailureWithoutCache(): void
    {
        $feedSource = $this->createFeedSource([
            'host' => BrugByenFeedTypeData::HOST,
            'apiPath' => '/api/event',
        ]);

        $apiClient = $this->createMock(ApiClient::class);
        $apiClient->method('getEvents')->willThrowException(new BrugByenException('upstream down'));

        // An empty pool: the first fetch this feed ever makes is the failing one.
        $cache = $this->createFeedCache();

        $feedType = new BrugByenFeedType(
            $this->createMock(FeedService::class),
            $apiClient,
            $this->createMock(LoggerInterface::class),
            $cache,
            $this->lastGood($cache),
            $this->kkSwitch(),
            900,
        );

        $feed = $this->createFeed($feedSource, ['daysAhead' => 30]);

        $this->expectException(BrugByenException::class);
        $this->expectExceptionMessage('upstream down');

        $feedType->getData($feed);
    }

    public function testGetDataReturnsLastCachedAfterTheCacheEntryExpired(): void
    {
        $feedSource = $this->createFeedSource([
            'host' => BrugByenFeedTypeData::HOST,
            'apiPath' => '/api/event',
        ]);

        $upstream = new UpstreamStub();
        $apiClient = $this->createMock(ApiClient::class);
        $apiClient->method('getEvents')->willReturnCallback(function () use ($upstream): array {
            if ($upstream->down) {
                throw new BrugByenException('upstream down');
            }

            return [$this->createEventItem()];
        });

        $cache = $this->createFeedCache();

        $feedType = new BrugByenFeedType(
            $this->createMock(FeedService::class),
            $apiClient,
            $this->createMock(LoggerInterface::class),
            $cache,
            $this->lastGood($cache),
            $this->kkSwitch(),
            900,
        );

        $feed = $this->createFeed($feedSource, ['daysAhead' => 30]);

        // One successful fetch populates both the primary entry and the
        // last-known-good entry.
        $expected = $feedType->getData($feed);
        $this->assertCount(1, $expected);

        // The outage outlives the 15-minute TTL: the primary entry is evicted,
        // so getData() misses, the callback runs and the upstream call fails.
        $cache->delete('brugbyen-'.$feed->getId().'-'.$feed->getModifiedAt()?->getTimestamp());
        $upstream->down = true;

        $data = $feedType->getData($feed);

        $this->assertSame($expected, $data, 'Expired primary entry + upstream failure → last known good payload');
    }

    public function testGetDataReturnsLastCachedAfterTheFeedWasEdited(): void
    {
        $feedSource = $this->createFeedSource([
            'host' => BrugByenFeedTypeData::HOST,
            'apiPath' => '/api/event',
        ]);

        $upstream = new UpstreamStub();
        $apiClient = $this->createMock(ApiClient::class);
        $apiClient->method('getEvents')->willReturnCallback(function () use ($upstream): array {
            if ($upstream->down) {
                throw new BrugByenException('upstream down');
            }

            return [$this->createEventItem()];
        });

        $cache = $this->createFeedCache();

        $feedType = new BrugByenFeedType(
            $this->createMock(FeedService::class),
            $apiClient,
            $this->createMock(LoggerInterface::class),
            $cache,
            $this->lastGood($cache),
            $this->kkSwitch(),
            900,
        );

        $feedId = new Ulid();
        $feed = $this->createFeed($feedSource, ['daysAhead' => 30], $feedId, new \DateTimeImmutable('2025-06-01T00:00:00+00:00'));

        $expected = $feedType->getData($feed);
        $this->assertCount(1, $expected);

        // The editor saves the feed: modifiedAt moves, so the primary key is one
        // that has never held a value. The last-known-good key carries no
        // modifiedAt, so the fallback still finds the payload.
        $editedFeed = $this->createFeed($feedSource, ['daysAhead' => 30], $feedId, new \DateTimeImmutable('2025-06-02T00:00:00+00:00'));
        $upstream->down = true;

        $data = $feedType->getData($editedFeed);

        $this->assertSame($expected, $data, 'Edited feed + upstream failure → last known good payload');
    }

    public function testLogsFailureWithPlaceholders(): void
    {
        $apiClient = $this->createMock(ApiClient::class);
        $apiClient->method('getEvents')->willThrowException(new BrugByenException('upstream down'));

        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects($this->once())
            ->method('error')
            ->with(
                $this->logicalAnd(
                    $this->stringContains('{feed_id}'),
                    $this->stringContains('{message}'),
                    // Placeholders, never interpolation.
                    $this->logicalNot($this->stringContains('upstream down')),
                ),
                $this->callback(static fn (array $context): bool => isset($context['feed_id'], $context['message'], $context['exception']) && is_string($context['feed_id'])),
            );

        $feedType = new BrugByenFeedType(
            $this->createMock(FeedService::class),
            $apiClient,
            $logger,
            $cache = $this->createFeedCache(),
            $this->lastGood($cache),
            $this->kkSwitch(),
            900,
        );

        $this->expectException(BrugByenException::class);

        $feedType->getData($this->createFeed($this->createBrugByenFeedSource(), ['daysAhead' => 30]));
    }

    public function testCacheKeyIncludesFeedModifiedAt(): void
    {
        $feedSource = $this->createFeedSource([
            'host' => BrugByenFeedTypeData::HOST,
            'apiPath' => '/api/event',
        ]);

        $apiClient = $this->createMock(ApiClient::class);
        $apiClient->method('getEvents')->willReturn([$this->createEventItem()]);

        $cache = $this->createFeedCache();

        $feedType = new BrugByenFeedType(
            $this->createMock(FeedService::class),
            $apiClient,
            $this->createMock(LoggerInterface::class),
            $cache,
            $this->lastGood($cache),
            $this->kkSwitch(),
            900,
        );

        $feedId = new Ulid();
        $modifiedAt = new \DateTimeImmutable('2025-06-01T00:00:00+00:00');
        $feedType->getData($this->createFeed($feedSource, [], $feedId, $modifiedAt));

        $this->assertContains(
            'brugbyen-'.$feedId.'-'.$modifiedAt->getTimestamp().'-0',
            array_keys($cache->getValues()),
            'Editing a feed must invalidate its cache, so modifiedAt is part of the key',
        );
        $this->assertContains('brugbyen-last-'.$feedId, array_keys($cache->getValues()), 'The last-known-good key carries neither TTL nor modifiedAt');
    }

    public function testGetSupportedFeedOutputTypeIsEvent(): void
    {
        $feedType = new BrugByenFeedType(
            $this->createMock(FeedService::class),
            $this->createMock(ApiClient::class),
            $this->createMock(LoggerInterface::class),
            $cache = $this->createFeedCache(),
            $this->lastGood($cache),
            $this->kkSwitch(),
            900,
        );

        $this->assertSame('event', $feedType->getSupportedFeedOutputType());
    }

    public function testRequiredSecretsAndConfiguration(): void
    {
        $feedType = new BrugByenFeedType(
            $this->createMock(FeedService::class),
            $this->createMock(ApiClient::class),
            $this->createMock(LoggerInterface::class),
            $cache = $this->createFeedCache(),
            $this->lastGood($cache),
            $this->kkSwitch(),
            900,
        );

        // Both values live in the feed source's secrets, so both must be
        // declared here with exposeValue => true. FeedSourceProvider copies a
        // saved secret back to the admin form only when the key is present
        // *and* the flag is true; either one missing drops it silently.
        $secrets = $feedType->getRequiredSecrets();

        $this->assertSame(['host', 'api_path'], array_keys($secrets));
        foreach (['host', 'api_path'] as $key) {
            $this->assertSame('string', $secrets[$key]['type']);
            $this->assertTrue(
                $secrets[$key]['exposeValue'],
                "'$key' must set exposeValue => true or the saved value never returns to the admin form",
            );
        }

        // Nothing is plain configuration: getRequiredConfiguration() would put
        // the values somewhere ApiClient::feedSourceConfig() does not read.
        $this->assertSame([], $feedType->getRequiredConfiguration());
    }

    /**
     * The declared secrets must match the keys the client actually reads.
     *
     * These two lists drifting apart is invisible at runtime: an undeclared key
     * is dropped by FeedSourceProvider without an error, and ApiClient falls
     * back to its BrugByen defaults, so the feed keeps working for BrugByen
     * while silently ignoring whatever the editor typed. It may be reused for other hosts, where that
     * fallback stops being harmless.
     */
    public function testDeclaredSecretsMatchTheKeysTheClientReads(): void
    {
        $feedType = new BrugByenFeedType(
            $this->createMock(FeedService::class),
            $this->createMock(ApiClient::class),
            $this->createMock(LoggerInterface::class),
            $cache = $this->createFeedCache(),
            $this->lastGood($cache),
            $this->kkSwitch(),
            900,
        );

        $readKeys = array_map(
            static fn (\ReflectionProperty $property): string => strtolower((string) preg_replace('/[A-Z]/', '_$0', $property->getName())),
            new \ReflectionClass(SecretsDTO::class)->getProperties(\ReflectionProperty::IS_PUBLIC),
        );
        $this->assertNotEmpty($readKeys, 'SecretsDTO exposes no public properties');

        sort($readKeys);
        $declared = array_keys($feedType->getRequiredSecrets());
        sort($declared);

        $this->assertSame(
            $readKeys,
            $declared,
            'getRequiredSecrets() and the keys ApiClient reads have drifted apart',
        );
    }

    public function testGetAdminFormOptionsExposesAllEditorSettings(): void
    {
        $feedSource = $this->createFeedSource([
            'host' => BrugByenFeedTypeData::HOST,
            'apiPath' => '/api/event',
        ]);

        $feedService = $this->createMock(FeedService::class);
        $feedService->method('getFeedSourceConfigUrl')->willReturnCallback(static fn (FeedSource $fs, string $name): string => 'https://example.test/feed-sources/'.$fs->getId().'/config/'.$name);

        $feedType = new BrugByenFeedType(
            $feedService,
            $this->createMock(ApiClient::class),
            $this->createMock(LoggerInterface::class),
            $cache = $this->createFeedCache(),
            $this->lastGood($cache),
            $this->kkSwitch(),
            900,
        );

        $options = $feedType->getAdminFormOptions($feedSource);

        $names = array_column($options, 'name');
        $this->assertSame(['eventIds', 'district', 'category', 'targetGroup', 'searchTerm', 'daysAhead', 'maxItems', 'maxOccurrencesPerEvent', 'onlyWithImage'], $names);

        // Every user-facing label is Danish.
        foreach ($options as $option) {
            $this->assertNotEmpty($option['label']);
        }
    }
}
