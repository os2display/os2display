<?php

declare(strict_types=1);

namespace App\Tests\Feed\SourceType\BrugByen;

use App\Entity\Tenant\Feed;
use App\Entity\Tenant\FeedSource;
use App\Feed\OutputModel\ConfigOption;
use App\Feed\OutputModel\Event\EventItem;
use App\Feed\OutputModel\Event\Place;
use App\Feed\SourceType\BrugByen\ApiClient;
use App\Feed\SourceType\KkCommon\EventHostPolicy;
use App\Feed\SourceType\KkCommon\KkEventSwitch;
use App\Feed\SourceType\KkCommon\LastKnownGoodCache;
use App\Tests\Feed\BrugByenFeedTypeData;
use Psr\Cache\CacheItemPoolInterface;
use Psr\Log\LoggerInterface;
use Symfony\Component\Cache\Adapter\ArrayAdapter;
use Symfony\Component\HttpClient\MockHttpClient;
use Symfony\Component\HttpClient\Response\MockResponse;
use Symfony\Component\Uid\Ulid;
use Symfony\Contracts\HttpClient\HttpClientInterface;

/**
 * Fixtures and builders shared by the BrugByen tests.
 */
trait BrugByenTestHelpers
{
    private ?BrugByenFeedTypeData $data = null;

    /**
     * The recorded fixtures, loaded once per test.
     */
    protected function data(): BrugByenFeedTypeData
    {
        return $this->data ??= new BrugByenFeedTypeData();
    }

    /**
     * @param list<array{0: string, 1?: string}> $dates `[start, end]` pairs, one scheduled date each
     *
     * @return array<string, mixed>
     */
    protected function singleEventDocument(int $nid, array $dates): array
    {
        $scheduled = [];
        foreach ($dates as $pair) {
            $scheduled[] = ['value' => $pair[0], 'end_value' => $pair[1] ?? null, 'timezone' => 'Europe/Copenhagen'];
        }

        return ['data' => [[
            'type' => 'node--event',
            'id' => sprintf('00000000-0000-0000-0000-%012d', $nid),
            'attributes' => ['drupal_internal__nid' => $nid, 'title' => 'Event '.$nid, 'scheduled_dates' => $scheduled],
            'relationships' => [],
        ]], 'included' => []];
    }

    /**
     * @param list<int> $dayOffsets days after the fixture's "now", one event each, starting at noon
     *
     * @return array<string, mixed>
     */
    protected function eventsAtDayOffsets(array $dayOffsets): array
    {
        $data = [];
        foreach ($dayOffsets as $index => $offset) {
            $start = $this->data()->now->setTime(12, 0)->modify(sprintf('+%d days', $offset))->format('c');
            $data[] = $this->singleEventDocument(8000 + $index, [[$start]])['data'][0];
        }

        return ['data' => $data, 'included' => []];
    }

    protected function mapWith(array $document, array $config): array
    {
        $apiClient = new ApiClient($this->createMock(HttpClientInterface::class), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        return $apiClient->mapEvents(
            $document,
            BrugByenFeedTypeData::HOST,
            array_merge($this->data()->feedConfiguration, $config),
            BrugByenFeedTypeData::SOURCE,
            $this->data()->now,
        );
    }

    /**
     * @param array<string, mixed> $contactOverrides
     */
    protected function placeWithContact(array $contactOverrides): Place
    {
        $document = $this->data()->eventsDocument;
        foreach ($document['included'] as $key => $resource) {
            if ('paragraph--contact_information' === ($resource['type'] ?? null)) {
                $document['included'][$key]['attributes']['contact'] = array_merge(
                    $resource['attributes']['contact'] ?? [],
                    $contactOverrides,
                );
            }
        }

        $apiClient = new ApiClient($this->createMock(HttpClientInterface::class), $this->createMock(LoggerInterface::class), new EventHostPolicy());
        $items = $apiClient->mapEvents(
            $document,
            BrugByenFeedTypeData::HOST,
            $this->data()->feedConfiguration,
            BrugByenFeedTypeData::SOURCE,
            $this->data()->now,
        );

        $item = $this->find($items, 'brugbyen-17981');
        $this->assertNotNull($item);
        $place = $item->place;
        $this->assertNotNull($place);

        return $place;
    }

    /**
     * The document with a `taxonomy_term--events_status` named $name attached to event $nid.
     *
     * @param array<string, mixed> $document
     *
     * @return array<string, mixed>
     */
    protected function withStatus(array $document, int $nid, string $name): array
    {
        $document = $this->withEvent($document, $nid, static function (array $event): array {
            $event['relationships']['content_status']['data'] = ['type' => 'taxonomy_term--events_status', 'id' => 'status-term-1'];

            return $event;
        });
        $document['included'][] = [
            'type' => 'taxonomy_term--events_status',
            'id' => 'status-term-1',
            'attributes' => ['name' => $name],
        ];

        return $document;
    }

    /**
     * @param EventItem[] $items
     */
    protected function find(array $items, string $id): ?EventItem
    {
        foreach ($items as $item) {
            if ($item->id === $id) {
                return $item;
            }
        }

        return null;
    }

    /**
     * The rows of one recorded event: the row keyed by its id, then `-2`, `-3`….
     *
     * @param EventItem[] $items
     *
     * @return EventItem[]
     */
    protected function occurrencesOf(array $items, string $id): array
    {
        return array_values(array_filter($items, static fn (EventItem $item): bool => $item->id === $id || str_starts_with($item->id, $id.'-')));
    }

    /**
     * The recorded document with one event changed. The capture is used as
     * recorded, so `data` may be a list or — when the API withheld rows — an
     * object keyed by row index; the nid is the stable handle either way.
     *
     * @param array<string, mixed>                                     $document
     * @param callable(array<string, mixed>): array<string, mixed> $mutate
     *
     * @return array<string, mixed>
     */
    protected function withEvent(array $document, int $nid, callable $mutate): array
    {
        foreach ($document['data'] as $key => $event) {
            if (($event['attributes']['drupal_internal__nid'] ?? null) === $nid) {
                $document['data'][$key] = $mutate($event);

                return $document;
            }
        }

        throw new \LogicException(sprintf('nid %d is not in the recorded fixture', $nid));
    }

    /**
     * A MockHttpClient that records every outgoing URL — with the query string
     * merged in, exactly as it goes on the wire — and replies with the given
     * documents in order, repeating the last one.
     *
     * @param string[]                         $urls      filled with the recorded URLs, in call order
     * @param array<int, array<string, mixed>> $documents JSON:API documents to reply with
     */
    protected function createRecordingClient(array &$urls, array $documents): MockHttpClient
    {
        return new MockHttpClient(static function (string $method, string $url) use (&$urls, $documents): MockResponse {
            $document = $documents[count($urls)] ?? $documents[array_key_last($documents) ?? 0];
            $urls[] = $url;

            return new MockResponse(json_encode($document, JSON_THROW_ON_ERROR));
        });
    }

    /**
     * Fetch one taxonomy option list from a recorded fixture, recording the URL
     * it was fetched from.
     *
     * @param string[]             $urls     filled with the recorded URLs
     * @param array<string, mixed> $document the recorded taxonomy response
     *
     * @return ConfigOption[]
     */
    protected function taxonomyOptions(array &$urls, array $document, string $taxonomyPath): array
    {
        $apiClient = new ApiClient($this->createRecordingClient($urls, [$document]), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        return $apiClient->getTaxonomyOptions($this->createBrugByenFeedSource(), $taxonomyPath);
    }

    /** The scheme, host and path of an outgoing URL, without its query string. */
    protected function pathOf(string $url): string
    {
        return parse_url($url, PHP_URL_SCHEME).'://'.parse_url($url, PHP_URL_HOST).parse_url($url, PHP_URL_PATH);
    }

    /**
     * The query parameters of an outgoing URL, decoded the way the server reads
     * them — so `filter[status]=1` comes back as `['filter' => ['status' => '1']]`.
     *
     * @return array<string, mixed>
     */
    protected function queryOf(string $url): array
    {
        parse_str((string) parse_url($url, PHP_URL_QUERY), $query);

        return $query;
    }

    /**
     * The recorded events document with a `links.next` added, so pagination can
     * be exercised without a second recording.
     *
     * @return array<string, mixed>
     */
    protected function documentWithNextLink(string $href): array
    {
        $document = $this->data()->eventsDocument;
        $document['links']['next'] = ['href' => $href];

        return $document;
    }

    protected function createBrugByenFeedSource(): FeedSource
    {
        return $this->createFeedSource([
            'host' => BrugByenFeedTypeData::HOST,
            'apiPath' => '/api/event',
        ]);
    }

    /**
     * @param array<string, mixed> $secrets
     */
    protected function createFeedSource(array $secrets): FeedSource
    {
        $feedSource = $this->createMock(FeedSource::class);
        $feedSource->method('getSecrets')->willReturn($secrets);
        $feedSource->method('getTitle')->willReturn('BrugByen');
        $ulid = new Ulid();
        $feedSource->method('getId')->willReturn($ulid);

        return $feedSource;
    }

    /**
     * @param array<string, mixed> $configuration feed (slide) configuration
     */
    protected function createFeed(FeedSource $feedSource, array $configuration, ?Ulid $id = null, ?\DateTimeImmutable $modifiedAt = null): Feed
    {
        $feed = $this->createMock(Feed::class);
        $feed->method('getFeedSource')->willReturn($feedSource);
        $feed->method('getConfiguration')->willReturn($configuration);
        $feed->method('getModifiedAt')->willReturn($modifiedAt ?? new \DateTimeImmutable('2025-06-01T00:00:00+00:00'));
        $feed->method('getId')->willReturn($id ?? new Ulid());

        return $feed;
    }

    /**
     * A single mapped event, standing in for whatever the ApiClient returns.
     */
    protected function createEventItem(): EventItem
    {
        return new EventItem(
            id: 'brugbyen-9536',
            title: 'Repair Café Brønshøj',
            description: null,
            descriptionHtml: null,
            startDate: '2025-06-22T16:00:00+02:00',
            endDate: '2025-06-22T19:00:00+02:00',
            allDay: false,
            place: null,
            price: null,
            url: null,
            image: null,
            category: null,
            district: null,
            targetGroup: null,
            source: 'BrugByen',
        );
    }

    protected function lastGood(CacheItemPoolInterface $pool): LastKnownGoodCache
    {
        return new LastKnownGoodCache($pool, $this->createMock(LoggerInterface::class));
    }

    protected function kkSwitch(bool $enabled = true): KkEventSwitch
    {
        return new KkEventSwitch($enabled);
    }

    protected function createFeedCache(): ArrayAdapter
    {
        return new ArrayAdapter();
    }
}
