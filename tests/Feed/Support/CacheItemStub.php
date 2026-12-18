<?php

declare(strict_types=1);

namespace App\Tests\Feed\Support;

use Symfony\Contracts\Cache\ItemInterface;

/**
 * Minimal Symfony CacheItemInterface (which extends PSR-6) stub used by
 * FeedCacheStub. The feed-type cache callback only calls expiresAfter(), but it
 * type-hints the Symfony ItemInterface so the stub implements that contract.
 */
class CacheItemStub implements ItemInterface
{
    public ?int $ttl = null;

    public function __construct(
        private readonly string $key,
        private readonly bool $hit,
        private mixed $value = null,
    ) {}

    public function getKey(): string
    {
        return $this->key;
    }

    public function get(): mixed
    {
        return $this->value;
    }

    public function isHit(): bool
    {
        return $this->hit;
    }

    public function set(mixed $value): static
    {
        $this->value = $value;

        return $this;
    }

    public function expiresAt(?\DateTimeInterface $expiration): static
    {
        return $this;
    }

    public function expiresAfter(\DateInterval|int|null $time): static
    {
        $this->ttl = is_int($time) ? $time : null;

        return $this;
    }

    public function tag(string|iterable $tags): static
    {
        return $this;
    }

    public function getMetadata(): array
    {
        return [];
    }
}
