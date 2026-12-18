<?php

declare(strict_types=1);

namespace App\Feed;

use App\Entity\Tenant\Feed;
use App\Entity\Tenant\FeedSource;
use App\Feed\OutputModel\Event\EventItem;
use App\Feed\OutputModel\Event\EventOutput;
use App\Feed\SourceType\KkBibliotek\ApiClient;
use App\Feed\SourceType\KkCommon\EventSourceSecrets;
use App\Feed\SourceType\KkCommon\KkEventSwitch;
use App\Feed\SourceType\KkCommon\LastKnownGoodCache;
use App\Feed\SourceType\KkCommon\Normalize;
use App\Service\FeedService;
use Psr\Log\LoggerInterface;
use Symfony\Component\Clock\ClockInterface;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Contracts\Cache\CacheInterface;
use Symfony\Contracts\Cache\ItemInterface;

/** Københavns Biblioteker (https://bibliotek.kk.dk/api/v1/events) feed type. */
class KkBibliotekFeedType implements FeedTypeInterface
{
    final public const string SUPPORTED_FEED_TYPE = EventItem::OUTPUT_TYPE;

    private const int CACHE_TTL = 900;

    private const int CACHE_OPTIONS_TTL = 60 * 60;

    private const string CACHE_PAYLOAD_PREFIX = 'kkbibliotek-payload-';

    private const string CACHE_LAST_GOOD_PREFIX = 'kkbibliotek-payload-last-';

    private const string CACHE_OPTIONS_PREFIX = 'kkbibliotek-options-';

    private readonly int $cacheExpire;

    public function __construct(
        private readonly FeedService $feedService,
        private readonly ApiClient $apiClient,
        private readonly LoggerInterface $feedLogger,
        private readonly CacheInterface $feedWithoutExpireCache,
        private readonly ClockInterface $clock,
        private readonly LastKnownGoodCache $lastKnownGood,
        private readonly KkEventSwitch $kkEventSwitch,
        int|string|null $cacheExpire = null,
    ) {
        $this->cacheExpire = Normalize::cacheTtl($cacheExpire, self::CACHE_TTL, 'KK_BIBLIOTEK_CACHE_EXPIRE_SECONDS', $this->feedLogger);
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

        $feedSource = $feed->getFeedSource();
        if (null === $feedSource) {
            $this->feedLogger->error('KkBibliotekFeedType: feed {feed_id} has no feed source', [
                'feed_id' => (string) $feed->getId(),
            ]);

            return [];
        }

        $configuration = $feed->getConfiguration();
        $configuration = is_array($configuration) ? $configuration : [];

        try {
            $events = $this->loadPayload($feedSource);
        } catch (\Throwable $throwable) {
            $this->feedLogger->error('KkBibliotekFeedType: failed for feed {feed_id}: {message}', [
                'feed_id' => (string) $feed->getId(),
                'message' => $throwable->getMessage(),
                'exception' => $throwable,
            ]);

            $events = $this->lastKnownGood->fetch($this->lastGoodKey($feedSource));
            if ([] === $events) {
                throw $throwable;
            }
        }

        $source = ApiClient::sourceLabel($feedSource);
        $items = $this->apiClient->mapEvents($events, $configuration, $source, $this->clock->now());

        return new EventOutput($items)->toArray();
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

        return [
            [
                'key' => 'kkbibliotek-branch',
                'input' => 'multiselect-from-endpoint',
                'endpoint' => $this->feedService->getFeedSourceConfigUrl($feedSource, 'branch'),
                'name' => 'branch',
                'label' => 'Bibliotek',
                'helpText' => 'Vælg hvilke biblioteker der skal vises begivenheder fra.',
                'formGroupClasses' => 'mb-3',
            ],
            [
                'key' => 'kkbibliotek-category',
                'input' => 'multiselect-from-endpoint',
                'endpoint' => $this->feedService->getFeedSourceConfigUrl($feedSource, 'category'),
                'name' => 'category',
                'label' => 'Kategori',
                'helpText' => 'Vælg hvilke begivenhedskategorier der skal vises.',
                'formGroupClasses' => 'mb-3',
            ],
            [
                'key' => 'kkbibliotek-audience',
                'input' => 'multiselect-from-endpoint',
                'endpoint' => $this->feedService->getFeedSourceConfigUrl($feedSource, 'audience'),
                'name' => 'audience',
                'label' => 'Målgruppe',
                'helpText' => 'Vælg hvilke målgrupper der skal vises begivenheder for.',
                'formGroupClasses' => 'mb-3',
            ],
            [
                'key' => 'kkbibliotek-screen-name',
                'input' => 'multiselect-from-endpoint',
                'endpoint' => $this->feedService->getFeedSourceConfigUrl($feedSource, 'screenName'),
                'name' => 'screenName',
                'label' => 'Skærmnavn',
                'helpText' => 'Vis kun begivenheder der er markeret til de valgte skærme.',
                'formGroupClasses' => 'mb-3',
            ],
            [
                'key' => 'kkbibliotek-search-term',
                'input' => 'input',
                'type' => 'text',
                'name' => 'searchTerm',
                'label' => 'Søgeord',
                'helpText' => 'Begræns til begivenheder hvis titel indeholder teksten.',
                'formGroupClasses' => 'mb-3',
            ],
            [
                'key' => 'kkbibliotek-days-ahead',
                'input' => 'input',
                'type' => 'number',
                'name' => 'daysAhead',
                'label' => 'Dage frem',
                'helpText' => 'Hvor mange dage frem i tiden der skal vises begivenheder.',
                'defaultValue' => 30,
                'formGroupClasses' => 'mb-3',
            ],
            [
                'key' => 'kkbibliotek-max-items',
                'input' => 'input',
                'type' => 'number',
                'name' => 'maxItems',
                'label' => 'Maks. antal begivenheder',
                'helpText' => 'Det maksimale antal begivenheder der vises.',
                'defaultValue' => 10,
                'formGroupClasses' => 'mb-3',
            ],
            [
                'key' => 'kkbibliotek-only-with-image',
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

        if (!array_key_exists($name, ApiClient::OPTION_FIELDS)) {
            return null;
        }

        $cacheKey = self::CACHE_OPTIONS_PREFIX.$name.'-'.$feedSource->getId().$this->sourceStamp($feedSource);

        try {
            return $this->feedWithoutExpireCache->get($cacheKey, function (ItemInterface $item) use ($feedSource, $name): array {
                $item->expiresAfter(self::CACHE_OPTIONS_TTL);

                return $this->apiClient->buildOptions($this->loadPayload($feedSource), $name);
            });
        } catch (\Throwable $throwable) {
            $this->feedLogger->error('KkBibliotekFeedType: failed to get config "{name}" for feed source {feed_source_id}: {message}', [
                'name' => $name,
                'feed_source_id' => (string) $feedSource->getId(),
                'message' => $throwable->getMessage(),
                'exception' => $throwable,
            ]);

            return $this->apiClient->buildOptions($this->lastKnownGood->fetch($this->lastGoodKey($feedSource)), $name);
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

    /** @return list<array<string, mixed>> */
    private function loadPayload(FeedSource $feedSource): array
    {
        $lastGoodKey = $this->lastGoodKey($feedSource);

        return $this->feedWithoutExpireCache->get(self::CACHE_PAYLOAD_PREFIX.$feedSource->getId().$this->sourceStamp($feedSource), function (ItemInterface $item) use ($feedSource, $lastGoodKey): array {
            $item->expiresAfter($this->cacheExpire);

            $events = $this->apiClient->fetchEvents($feedSource);
            $this->lastKnownGood->store($lastGoodKey, $events);

            return $events;
        });
    }

    /** Changes when the feed source is edited, so a host change cannot serve the old payload. */
    private function sourceStamp(FeedSource $feedSource): string
    {
        return '-'.($feedSource->getModifiedAt()?->getTimestamp() ?? 0);
    }

    private function lastGoodKey(FeedSource $feedSource): string
    {
        return self::CACHE_LAST_GOOD_PREFIX.$feedSource->getId();
    }
}
