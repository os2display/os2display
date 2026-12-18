<?php

declare(strict_types=1);

namespace App\Tests\Feed\SourceType\KkCommon;

use App\Feed\SourceType\KkCommon\LastKnownGoodCache;
use App\Tests\Feed\Support\FeedCacheStub;
use PHPUnit\Framework\TestCase;
use Psr\Cache\CacheItemPoolInterface;
use Psr\Log\LoggerInterface;

class LastKnownGoodCacheTest extends TestCase
{
    public function testFetchReturnsWhatWasStored(): void
    {
        $cache = new LastKnownGoodCache(new FeedCacheStub(), $this->createMock(LoggerInterface::class));
        $cache->store('k', [['id' => 'a']]);

        $this->assertSame([['id' => 'a']], $cache->fetch('k'));
    }

    public function testFetchReturnsEmptyArrayWhenNothingIsStored(): void
    {
        $cache = new LastKnownGoodCache(new FeedCacheStub(), $this->createMock(LoggerInterface::class));

        $this->assertSame([], $cache->fetch('missing'));
    }

    public function testAFailingPoolOnStoreOnlyWarns(): void
    {
        $pool = $this->createMock(CacheItemPoolInterface::class);
        $pool->method('getItem')->willThrowException(new \RuntimeException('down'));
        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects($this->once())->method('warning')->with(
            $this->stringContains('{cache_key}'),
            $this->callback(static fn (array $context): bool => 'k' === $context['cache_key']),
        );

        new LastKnownGoodCache($pool, $logger)->store('k', []);
    }

    public function testAFailingPoolOnFetchLogsAnErrorAndReturnsEmpty(): void
    {
        $pool = $this->createMock(CacheItemPoolInterface::class);
        $pool->method('getItem')->willThrowException(new \RuntimeException('down'));
        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects($this->once())->method('error')->with(
            $this->stringContains('{cache_key}'),
            $this->callback(static fn (array $context): bool => 'k' === $context['cache_key']),
        );

        $this->assertSame([], new LastKnownGoodCache($pool, $logger)->fetch('k'));
    }
}
