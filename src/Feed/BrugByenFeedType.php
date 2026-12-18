<?php

declare(strict_types=1);

namespace App\Feed;

use App\Entity\Tenant\Feed;
use App\Entity\Tenant\FeedSource;
use App\Feed\OutputModel\Event\EventItem;
use App\Feed\OutputModel\Event\EventOutput;
use App\Feed\SourceType\BrugByen\ApiClient;
use App\Feed\SourceType\KkCommon\EventSourceSecrets;
use App\Feed\SourceType\KkCommon\KkEventSwitch;
use App\Feed\SourceType\KkCommon\LastKnownGoodCache;
use App\Feed\SourceType\KkCommon\Normalize;
use App\Service\FeedService;
use Psr\Log\LoggerInterface;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Contracts\Cache\CacheInterface;
use Symfony\Contracts\Cache\ItemInterface;

/** BrugByen (https://brugbyen.kk.dk) feed type. */
class BrugByenFeedType implements FeedTypeInterface
{
    final public const string SUPPORTED_FEED_TYPE = EventItem::OUTPUT_TYPE;

    private const int CACHE_TTL = 900;

    private const int CACHE_OPTIONS_TTL = 60 * 60;

    private const int CACHE_EVENT_OPTIONS_TTL = 5 * 60;

    // Last-good keys carry neither TTL nor modifiedAt, so they outlive both.
    private const string CACHE_LAST_GOOD_PREFIX = 'brugbyen-last-';

    private const string CACHE_LAST_GOOD_OPTIONS_PREFIX = 'brugbyen-options-last-';

    private readonly int $cacheExpire;

    public function __construct(
        private readonly FeedService $feedService,
        private readonly ApiClient $apiClient,
        private readonly LoggerInterface $feedLogger,
        private readonly CacheInterface $feedWithoutExpireCache,
        private readonly LastKnownGoodCache $lastKnownGood,
        private readonly KkEventSwitch $kkEventSwitch,
        int|string|null $cacheExpire = null,
    ) {
        $this->cacheExpire = Normalize::cacheTtl($cacheExpire, self::CACHE_TTL, 'BRUGBYEN_CACHE_EXPIRE_SECONDS', $this->feedLogger);
    }

    /** Changes when the feed source is edited, so a host change cannot serve the old payload. */
    private function sourceStamp(?FeedSource $feedSource): string
    {
        return '-'.($feedSource?->getModifiedAt()?->getTimestamp() ?? 0);
    }

    /**
     * {@inheritDoc}
     *
     * @return array<mixed>
     */
    public function getData(Feed $feed): array
    {
        if (!$this->kkEventSwitch->isEnabled()) {
            $this->feedLogger->info('KK Event is disabled (KK_EVENT_ENABLED=false), feed {feed_id} returns no data', [
                'feed_id' => (string) $feed->getId(),
            ]);

            return [];
        }

        // Include modifiedAt in the cache key so editing the feed invalidates it.
        $modifiedAt = $feed->getModifiedAt()?->getTimestamp() ?? 0;
        $cacheKey = 'brugbyen-'.$feed->getId().'-'.$modifiedAt.$this->sourceStamp($feed->getFeedSource());
        $lastGoodKey = self::CACHE_LAST_GOOD_PREFIX.$feed->getId();

        try {
            return $this->feedWithoutExpireCache->get($cacheKey, function (ItemInterface $item) use ($feed, $lastGoodKey): array {
                $item->expiresAfter($this->cacheExpire);

                $feedSource = $feed->getFeedSource();
                if (null === $feedSource) {
                    throw new \RuntimeException('BrugByenFeedType: feed source is null');
                }

                $configuration = $feed->getConfiguration();
                if (!is_array($configuration)) {
                    $configuration = [];
                }

                $items = $this->apiClient->getEvents($feedSource, $configuration);

                $payload = new EventOutput($items)->toArray();
                $this->lastKnownGood->store($lastGoodKey, $payload);

                return $payload;
            });
        } catch (\Throwable $throwable) {
            $this->feedLogger->error('BrugByenFeedType: failed for feed {feed_id}: {message}', [
                'feed_id' => (string) $feed->getId(),
                'message' => $throwable->getMessage(),
                'exception' => $throwable,
            ]);

            // With no last-good payload, rethrow so FeedService caches the failure only briefly.
            $lastGood = $this->lastKnownGood->fetch($lastGoodKey);
            if ([] === $lastGood) {
                throw $throwable;
            }

            return $lastGood;
        }
    }

    /**
     * {@inheritDoc}
     *
     * @return array<mixed>
     */
    public function getAdminFormOptions(FeedSource $feedSource): array
    {
        if (!$this->kkEventSwitch->isEnabled()) {
            return [];
        }

        $eventsEndpoint = $this->feedService->getFeedSourceConfigUrl($feedSource, 'events');
        $districtEndpoint = $this->feedService->getFeedSourceConfigUrl($feedSource, 'district');
        $categoryEndpoint = $this->feedService->getFeedSourceConfigUrl($feedSource, 'category');
        $targetGroupEndpoint = $this->feedService->getFeedSourceConfigUrl($feedSource, 'targetGroup');

        return [
            [
                'key' => 'brugbyen-event-ids',
                'input' => 'multiselect-from-endpoint',
                'endpoint' => $eventsEndpoint,
                'name' => 'eventIds',
                'label' => 'Udvalgte begivenheder',
                'helpText' => 'Vælg en eller flere bestemte begivenheder, i den rækkefølge de skal vises. Når der er valgt begivenheder, ignoreres distrikt, kategori, målgruppe og søgeord.',
                'formGroupClasses' => 'mb-3',
            ],
            [
                'key' => 'brugbyen-district',
                'input' => 'multiselect-from-endpoint',
                'endpoint' => $districtEndpoint,
                'name' => 'district',
                'label' => 'Distrikt',
                'helpText' => 'Vælg hvilke distrikter der skal vises begivenheder fra.',
                'formGroupClasses' => 'mb-3',
            ],
            [
                'key' => 'brugbyen-category',
                'input' => 'multiselect-from-endpoint',
                'endpoint' => $categoryEndpoint,
                'name' => 'category',
                'label' => 'Kategori',
                'helpText' => 'Vælg hvilke begivenhedskategorier der skal vises.',
                'formGroupClasses' => 'mb-3',
            ],
            [
                'key' => 'brugbyen-target-group',
                'input' => 'multiselect-from-endpoint',
                'endpoint' => $targetGroupEndpoint,
                'name' => 'targetGroup',
                'label' => 'Målgruppe',
                'helpText' => 'Vælg hvilke målgrupper der skal vises begivenheder for.',
                'formGroupClasses' => 'mb-3',
            ],
            [
                'key' => 'brugbyen-search-term',
                'input' => 'input',
                'type' => 'text',
                'name' => 'searchTerm',
                'label' => 'Søgeord',
                'helpText' => 'Begræns til begivenheder hvis titel indeholder teksten.',
                'formGroupClasses' => 'mb-3',
            ],
            [
                'key' => 'brugbyen-days-ahead',
                'input' => 'input',
                'type' => 'number',
                'name' => 'daysAhead',
                'label' => 'Dage frem',
                'helpText' => 'Hvor mange dage frem i tiden der skal hentes begivenheder. Gælder ikke for Udvalgte begivenheder.',
                'defaultValue' => 30,
                'formGroupClasses' => 'mb-3',
            ],
            [
                'key' => 'brugbyen-max-items',
                'input' => 'input',
                'type' => 'number',
                'name' => 'maxItems',
                'label' => 'Maks. antal begivenheder',
                'helpText' => 'Det maksimale antal begivenheder der vises.',
                'defaultValue' => 10,
                'formGroupClasses' => 'mb-3',
            ],
            [
                'key' => 'brugbyen-max-occurrences',
                'input' => 'input',
                'type' => 'number',
                'name' => 'maxOccurrencesPerEvent',
                'label' => 'Maks. forekomster pr. begivenhed',
                'helpText' => 'Hvor mange gange en tilbagevendende begivenhed må vises.',
                'defaultValue' => 1,
                'formGroupClasses' => 'mb-3',
            ],
            [
                'key' => 'brugbyen-only-with-image',
                'input' => 'checkbox',
                'name' => 'onlyWithImage',
                'label' => 'Kun begivenheder med billede',
                'helpText' => 'Skjul begivenheder uden et tilknyttet billede.',
                'formGroupClasses' => 'mb-3',
            ],
        ];
    }

    /**
     * {@inheritDoc}
     *
     * @return array<mixed>
     */
    public function getConfigOptions(Request $request, FeedSource $feedSource, string $name): ?array
    {
        if (!$this->kkEventSwitch->isEnabled()) {
            return null;
        }

        if ('events' === $name) {
            return $this->getEventOptions($feedSource);
        }

        $taxonomyPath = match ($name) {
            'district' => '/api/taxonomy_term/district',
            'category' => '/api/taxonomy_term/events_category',
            'targetGroup' => '/api/taxonomy_term/events_targetgroup',
            default => null,
        };

        if (null === $taxonomyPath) {
            return null;
        }

        $cacheKey = 'brugbyen-options-'.$name.'-'.$feedSource->getId().$this->sourceStamp($feedSource);
        $lastGoodKey = self::CACHE_LAST_GOOD_OPTIONS_PREFIX.$name.'-'.$feedSource->getId();

        try {
            return $this->feedWithoutExpireCache->get($cacheKey, function (ItemInterface $item) use ($feedSource, $taxonomyPath, $lastGoodKey): array {
                $item->expiresAfter(self::CACHE_OPTIONS_TTL);

                $options = $this->apiClient->getTaxonomyOptions($feedSource, $taxonomyPath);
                $this->lastKnownGood->store($lastGoodKey, $options);

                return $options;
            });
        } catch (\Throwable $throwable) {
            $this->feedLogger->error('BrugByenFeedType: failed to get config "{name}" for feed source {feed_source_id}: {message}', [
                'name' => $name,
                'feed_source_id' => (string) $feedSource->getId(),
                'message' => $throwable->getMessage(),
                'exception' => $throwable,
            ]);

            return $this->lastKnownGood->fetch($lastGoodKey);
        }
    }

    /** @return array<mixed> */
    private function getEventOptions(FeedSource $feedSource): array
    {
        $cacheKey = 'brugbyen-options-events-'.$feedSource->getId().$this->sourceStamp($feedSource);
        $lastGoodKey = self::CACHE_LAST_GOOD_OPTIONS_PREFIX.'events-'.$feedSource->getId();

        try {
            return $this->feedWithoutExpireCache->get($cacheKey, function (ItemInterface $item) use ($feedSource, $lastGoodKey): array {
                $item->expiresAfter(self::CACHE_EVENT_OPTIONS_TTL);

                $options = $this->apiClient->getEventOptions($feedSource);
                $this->lastKnownGood->store($lastGoodKey, $options);

                return $options;
            });
        } catch (\Throwable $throwable) {
            $this->feedLogger->error('BrugByenFeedType: failed to get config "events" for feed source {feed_source_id}: {message}', [
                'feed_source_id' => (string) $feedSource->getId(),
                'message' => $throwable->getMessage(),
                'exception' => $throwable,
            ]);

            return $this->lastKnownGood->fetch($lastGoodKey);
        }
    }

    /**
     * {@inheritDoc}
     *
     * @return array<mixed>
     */
    public function getRequiredSecrets(): array
    {
        // exposeValue: the saved host and api_path return to the admin form (FeedSourceProvider::toOutput).
        return [
            'host' => [
                'type' => 'string',
                'exposeValue' => true,
            ],
            'api_path' => [
                'type' => 'string',
                'exposeValue' => true,
            ],
        ];
    }

    /**
     * {@inheritDoc}
     *
     * @return array<mixed>
     */
    public function getRequiredConfiguration(): array
    {
        return [];
    }

    /**
     * {@inheritDoc}
     */
    public function getSupportedFeedOutputType(): string
    {
        return self::SUPPORTED_FEED_TYPE;
    }

    /**
     * {@inheritDoc}
     *
     * @return array<mixed>
     */
    public function getSchema(): array
    {
        return [
            '$schema' => 'http://json-schema.org/draft-04/schema#',
            'type' => 'object',
            'properties' => [
                'host' => [
                    'type' => 'string',
                    'format' => 'uri',
                    'pattern' => '^https://[^/@:?#]+/?$',
                    'default' => ApiClient::DEFAULT_HOST,
                ],
                'api_path' => [
                    'type' => 'string',
                    'pattern' => EventSourceSecrets::API_PATH_PATTERN,
                    'default' => ApiClient::DEFAULT_API_PATH,
                ],
            ],
            'required' => ['host'],
        ];
    }
}
