<?php

declare(strict_types=1);

namespace App\Feed\SourceType\BrugByen;

use App\Entity\Tenant\FeedSource;
use App\Feed\OutputModel\ConfigOption;
use App\Feed\OutputModel\Event\EventItem;
use App\Feed\SourceType\KkCommon\EventHostPolicy;
use App\Feed\SourceType\KkCommon\EventTimezone;
use App\Feed\SourceType\KkCommon\HttpFetcher;
use App\Feed\SourceType\KkCommon\HttpFetcherFactory;
use App\Feed\SourceType\KkCommon\Normalize;
use App\Feed\SourceType\KkCommon\PriceFormatter;
use Psr\Log\LoggerInterface;
use Symfony\Contracts\HttpClient\HttpClientInterface;

/**
 * BrugByen (https://brugbyen.kk.dk) Drupal JSON:API client.
 */
class ApiClient
{
    /** Hard cap on the event picker's option list. */
    private const int EVENT_OPTIONS_CAP = 500;

    /** How far ahead the event picker offers events, and so how far a picked event is shown. */
    private const int PICKER_HORIZON_DAYS = 365;

    final public const string DEFAULT_HOST = 'https://brugbyen.kk.dk';
    final public const string DEFAULT_API_PATH = '/api/event';
    private const string DEFAULT_SOURCE_LABEL = 'BrugByen';

    private const array MONTHS = ['jan.', 'feb.', 'mar.', 'apr.', 'maj', 'jun.', 'jul.', 'aug.', 'sep.', 'okt.', 'nov.', 'dec.'];

    private readonly HttpFetcher $fetcher;
    private readonly QueryBuilder $queryBuilder;
    private readonly EventMapper $mapper;

    public function __construct(
        HttpClientInterface $client,
        private readonly LoggerInterface $feedLogger,
        private readonly EventHostPolicy $hostPolicy,
        int|float|string|null $timeout = null,
        int|float|string|null $maxDuration = null,
        ?QueryBuilder $queryBuilder = null,
        ?EventMapper $mapper = null,
        ?HttpFetcherFactory $fetcherFactory = null,
    ) {
        // Null builds the defaults from the arguments above, so a test can construct the client by hand.
        $fetcherFactory ??= new HttpFetcherFactory($client, $feedLogger, $hostPolicy, $timeout, $maxDuration);
        $this->fetcher = $fetcherFactory->create(BrugByenException::class, 'BrugByen');
        $this->queryBuilder = $queryBuilder ?? new QueryBuilder();
        $this->mapper = $mapper ?? new EventMapper(new OccurrenceExpander($feedLogger), new PriceFormatter($feedLogger), $feedLogger);
    }

    /**
     * @param array<string, mixed> $feedConfiguration
     *
     * @return EventItem[]
     */
    public function getEvents(FeedSource $feedSource, array $feedConfiguration, ?\DateTimeImmutable $now = null): array
    {
        $secrets = new SecretsDTO($feedSource, $this->hostPolicy);
        $host = $secrets->host;
        $source = $this->sourceLabel($feedSource);
        $eventIds = EventMapper::eventIds($feedConfiguration);
        $picked = [] !== $eventIds;
        // A hand-picked list is exactly that list: maxItems does not cut it.
        $maxItems = $picked ? PHP_INT_MAX : EventMapper::maxItems($feedConfiguration);
        if ($picked) {
            // Picked events ignore daysAhead: they follow the picker's horizon.
            $feedConfiguration['daysAhead'] = self::PICKER_HORIZON_DAYS;
        }

        // One "now", so the server-side filter and the client-side window agree.
        $now ??= new \DateTimeImmutable('now', new \DateTimeZone(EventTimezone::NAME));
        $window = OccurrenceExpander::window(EventMapper::daysAhead($feedConfiguration), $now);

        $query = $picked ? $this->queryBuilder->buildEventIdsQuery($eventIds) : $this->queryBuilder->buildQuery($feedConfiguration, $window, $host);

        $items = [];
        $returnedNids = [];
        $withheld = 0;
        $count = null;

        try {
            foreach ($this->fetcher->paginate($host.$secrets->apiPath, $query, $host) as $page => $document) {
                $metaCount = $document['meta']['count'] ?? null;
                if (is_int($metaCount) && null === $count) {
                    $count = $metaCount;
                }
                $withheld += $this->withheldOnPage($document, $page);
                if ($picked) {
                    foreach ($this->returnedNids($document) as $returnedNid) {
                        $returnedNids[$returnedNid] = true;
                    }
                }

                foreach ($this->mapEvents($document, $host, $feedConfiguration, $source, $now) as $item) {
                    $items[] = $item;
                    if (count($items) >= $maxItems) {
                        break;
                    }
                }

                if (count($items) >= $maxItems) {
                    break;
                }
            }
        } catch (BrugByenException $exception) {
            // Re-wrapping would bury the first attempt the fetcher chained.
            throw $exception;
        } catch (\Throwable $throwable) {
            throw new BrugByenException($throwable->getMessage(), (int) $throwable->getCode(), $throwable);
        }

        if ($withheld > 0) {
            $this->feedLogger->warning('BrugByen withheld {withheld} of {count} events — check API access', [
                'withheld' => $withheld,
                'count' => $count,
            ]);
        }

        if ($picked) {
            $this->logPickedEvents($eventIds, $returnedNids, $items);

            return EventMapper::orderByPicked($items, $eventIds);
        }

        return EventMapper::sortAndCap($items, $maxItems);
    }

    /**
     * Upcoming events as picker options; the title carries date and venue because titles repeat.
     *
     * @return ConfigOption[]
     */
    public function getEventOptions(FeedSource $feedSource, ?\DateTimeImmutable $now = null): array
    {
        $secrets = new SecretsDTO($feedSource, $this->hostPolicy);
        $host = $secrets->host;
        $source = $this->sourceLabel($feedSource);

        $now ??= new \DateTimeImmutable('now', new \DateTimeZone(EventTimezone::NAME));
        $configuration = [
            'daysAhead' => self::PICKER_HORIZON_DAYS,
            'maxItems' => self::EVENT_OPTIONS_CAP,
            'maxOccurrencesPerEvent' => 1,
        ];
        $window = OccurrenceExpander::window(self::PICKER_HORIZON_DAYS, $now);
        $query = $this->queryBuilder->buildQuery($configuration, $window, $host);

        $items = [];
        foreach ($this->fetcher->paginate($host.$secrets->apiPath, $query, $host) as $document) {
            foreach ($this->mapEvents($document, $host, $configuration, $source, $now) as $item) {
                $items[] = $item;
            }
            if (count($items) >= self::EVENT_OPTIONS_CAP) {
                break;
            }
        }

        $options = [];
        foreach (EventMapper::sortAndCap($items, self::EVENT_OPTIONS_CAP) as $item) {
            if (1 !== preg_match('/^brugbyen-(\d+)/', $item->id, $matches)) {
                continue;
            }
            $options[] = new ConfigOption($matches[1], $this->eventOptionLabel($item), $matches[1]);
        }

        return $options;
    }

    /**
     * @return ConfigOption[]
     */
    public function getTaxonomyOptions(FeedSource $feedSource, string $taxonomyPath): array
    {
        $host = new SecretsDTO($feedSource, $this->hostPolicy)->host;
        $url = $host.'/'.ltrim($taxonomyPath, '/');

        $options = [];

        try {
            foreach ($this->fetcher->paginate($url, ['page[limit]' => QueryBuilder::PAGE_LIMIT], $host) as $document) {
                foreach ($document['data'] ?? [] as $term) {
                    $id = $term['id'] ?? null;
                    $name = $term['attributes']['name'] ?? null;
                    if (is_string($id) && is_string($name) && '' !== trim($name)) {
                        $options[] = new ConfigOption($id, $name, $id);
                    }
                }
            }
        } catch (BrugByenException $exception) {
            throw $exception;
        } catch (\Throwable $throwable) {
            throw new BrugByenException($throwable->getMessage(), (int) $throwable->getCode(), $throwable);
        }

        return $options;
    }

    /**
     * @param array<string, mixed> $document
     * @param array<string, mixed> $feedConfiguration
     *
     * @return EventItem[]
     */
    public function mapEvents(array $document, string $host, array $feedConfiguration, string $source, ?\DateTimeImmutable $now = null): array
    {
        return $this->mapper->mapEvents($document, $host, $feedConfiguration, $source, $now);
    }

    private function eventOptionLabel(EventItem $item): string
    {
        $label = $item->title;

        if (null !== $item->startDate && '' !== $item->startDate) {
            $start = new \DateTimeImmutable($item->startDate)->setTimezone(new \DateTimeZone(EventTimezone::NAME));
            $label .= ' — '.$start->format('j').'. '.self::MONTHS[(int) $start->format('n') - 1];
            if (!$item->allDay) {
                $label .= ' kl. '.$start->format('H:i');
            }
        }

        $venue = $item->place?->name;
        if (null !== $venue && '' !== $venue) {
            $label .= ' · '.$venue;
        }

        return $label;
    }

    /**
     * @param int[]            $eventIds
     * @param array<int, true> $returnedNids
     * @param EventItem[]      $items
     */
    private function logPickedEvents(array $eventIds, array $returnedNids, array $items): void
    {
        foreach ($eventIds as $eventId) {
            if (!isset($returnedNids[$eventId])) {
                $this->feedLogger->warning('BrugByen picked event {nid} was not returned by the API — skipped', [
                    'nid' => $eventId,
                ]);
            }
        }

        $shown = [];
        foreach ($items as $item) {
            if (1 === preg_match('/^brugbyen-(\d+)/', $item->id, $matches)) {
                $shown[(int) $matches[1]] = true;
            }
        }
        foreach ($eventIds as $eventId) {
            if (isset($returnedNids[$eventId]) && !isset($shown[$eventId])) {
                $this->feedLogger->info('BrugByen picked event {nid} has no upcoming occurrence within {days} days, skipped', [
                    'nid' => $eventId,
                    'days' => self::PICKER_HORIZON_DAYS,
                ]);
            }
        }
    }

    /**
     * @param array<string, mixed> $document
     *
     * @return int[]
     */
    private function returnedNids(array $document): array
    {
        $data = $document['data'] ?? [];
        $nids = [];
        foreach (is_array($data) ? $data : [] as $event) {
            $nid = $event['attributes']['drupal_internal__nid'] ?? null;
            if (is_int($nid) || (is_string($nid) && ctype_digit($nid))) {
                $nids[] = (int) $nid;
            }
        }

        return $nids;
    }

    /**
     * Rows Drupal silently left out of a page; without `meta.count` only a page with `links.next` is known to be full.
     *
     * @param array<string, mixed> $document
     */
    private function withheldOnPage(array $document, int $page): int
    {
        $data = $document['data'] ?? [];
        $returned = is_array($data) ? count($data) : 0;
        $count = $document['meta']['count'] ?? null;

        if (is_int($count)) {
            $expected = min(QueryBuilder::PAGE_LIMIT, $count - ($page - 1) * QueryBuilder::PAGE_LIMIT);
        } else {
            if (!HttpFetcher::hasNext($document)) {
                return 0;
            }
            $expected = QueryBuilder::PAGE_LIMIT;
        }

        return max(0, $expected - $returned);
    }

    private function sourceLabel(FeedSource $feedSource): string
    {
        return Normalize::nullableString($feedSource->getTitle()) ?? self::DEFAULT_SOURCE_LABEL;
    }
}
