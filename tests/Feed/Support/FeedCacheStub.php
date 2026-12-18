<?php

declare(strict_types=1);

namespace App\Tests\Feed\Support;

use Psr\Cache\CacheItemInterface;
use Psr\Cache\CacheItemPoolInterface;
use Symfony\Contracts\Cache\CacheInterface;

/**
 * In-memory stub implementing both the Symfony CacheInterface and the PSR-6
 * CacheItemPoolInterface, so the feed type's resilience path (which falls back
 * to the pool when the live fetch fails) can be exercised in tests.
 *
 * It models the semantics of the real Redis adapter: a single key/value store,
 * `get()` running the callback **only** on a miss and storing what it returns,
 * and `getItem()` reporting a hit only for keys the store actually holds. It
 * therefore cannot represent "`get()` misses while `getItem()` on the same key
 * hits" — a state the production adapter has no way to be in, and the state the
 * old stub used to green-light a fallback that did not work.
 *
 * TTLs are not simulated: a test that needs an expired entry calls
 * {@see expire()}, which is what the adapter's eviction amounts to.
 */
class FeedCacheStub implements CacheInterface, CacheItemPoolInterface
{
    /** @var array<string, mixed> the stored entries, keyed exactly as production keys them */
    private array $values = [];

    /** @var array<string, int|null> the TTL each callback asked for, by key */
    public array $ttls = [];

    public function get(string $key, callable $callback, ?float $beta = null, ?array &$metadata = null): mixed
    {
        // "The callable will only be executed on a cache miss" — Symfony cache
        // contracts. On a hit the callback (and any upstream failure inside it)
        // is never reached.
        if (array_key_exists($key, $this->values)) {
            return $this->values[$key];
        }

        $save = true;
        $item = new CacheItemStub($key, false);
        $value = $callback($item, $save);

        $this->values[$key] = $value;
        $this->ttls[$key] = $item->ttl;

        return $value;
    }

    public function delete(string $key): bool
    {
        unset($this->values[$key]);

        return true;
    }

    /** Drop an entry the way the adapter drops one whose TTL has passed. */
    public function expire(string $key): void
    {
        unset($this->values[$key]);
    }

    /** @return string[] the keys the store currently holds */
    public function storedKeys(): array
    {
        return array_keys($this->values);
    }

    public function getItem(string $key): CacheItemInterface
    {
        $hit = array_key_exists($key, $this->values);

        return new CacheItemStub($key, $hit, $hit ? $this->values[$key] : null);
    }

    /**
     * @return array<string, CacheItemInterface>
     */
    public function getItems(array $keys = []): array
    {
        $items = [];
        foreach ($keys as $key) {
            $items[$key] = $this->getItem($key);
        }

        return $items;
    }

    public function hasItem(string $key): bool
    {
        return array_key_exists($key, $this->values);
    }

    public function clear(): bool
    {
        $this->values = [];

        return true;
    }

    public function deleteItem(string $key): bool
    {
        unset($this->values[$key]);

        return true;
    }

    public function deleteItems(array $keys): bool
    {
        foreach ($keys as $key) {
            unset($this->values[$key]);
        }

        return true;
    }

    public function save(CacheItemInterface $item): bool
    {
        $this->values[$item->getKey()] = $item->get();

        return true;
    }

    public function saveDeferred(CacheItemInterface $item): bool
    {
        return $this->save($item);
    }

    public function commit(): bool
    {
        return true;
    }
}
