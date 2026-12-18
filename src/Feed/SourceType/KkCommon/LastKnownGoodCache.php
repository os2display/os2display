<?php

declare(strict_types=1);

namespace App\Feed\SourceType\KkCommon;

use Psr\Cache\CacheItemPoolInterface;
use Psr\Log\LoggerInterface;

/**
 * The last known good payload of a KK feed. Its key has no TTL and no modifiedAt
 * suffix, so it outlives both; the pool applies its own 24 h lifetime.
 */
class LastKnownGoodCache
{
    public function __construct(
        private readonly CacheItemPoolInterface $pool,
        private readonly LoggerInterface $feedLogger,
    ) {}

    /**
     * Only warns on failure: the caller already has the payload.
     *
     * @param array<mixed> $payload
     */
    public function store(string $key, array $payload): void
    {
        try {
            $item = $this->pool->getItem($key);
            $item->set($payload);
            $this->pool->save($item);
        } catch (\Throwable $throwable) {
            $this->feedLogger->warning('LastKnownGoodCache: could not store last known good payload for {cache_key}: {message}', [
                'cache_key' => $key,
                'message' => $throwable->getMessage(),
                'exception' => $throwable,
            ]);
        }
    }

    /**
     * @return array<mixed> empty when nothing is stored
     */
    public function fetch(string $key): array
    {
        try {
            $item = $this->pool->getItem($key);
            if ($item->isHit()) {
                /** @var mixed $cached */
                $cached = $item->get();
                if (is_array($cached)) {
                    return $cached;
                }
            }
        } catch (\Throwable $throwable) {
            $this->feedLogger->error('LastKnownGoodCache: could not read last cached payload for {cache_key}: {message}', [
                'cache_key' => $key,
                'message' => $throwable->getMessage(),
                'exception' => $throwable,
            ]);
        }

        return [];
    }
}
