<?php

declare(strict_types=1);

namespace App\Tests\Feed\SourceType\KkCommon;

use App\Feed\FeedException;
use App\Feed\SourceType\KkCommon\EventHostPolicy;
use App\Feed\SourceType\KkCommon\HttpFetcher;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;
use Symfony\Component\HttpClient\MockHttpClient;
use Symfony\Component\HttpClient\Response\MockResponse;

class HttpFetcherTest extends TestCase
{
    /**
     * @return array<string, array{0: mixed, 1: mixed, 2: float, 3: float}>
     */
    public static function provideHttpLimits(): array
    {
        return [
            'configured' => ['4', '12', 4.0, 12.0],
            'fractional' => [2.5, '7.5', 2.5, 7.5],
            'unset' => [null, null, 10.0, 30.0],
            'empty' => ['', '', 10.0, 30.0],
            'zero' => ['0', 0, 10.0, 30.0],
            'negative' => ['-5', '-1', 10.0, 30.0],
            'not a number' => ['soon', 'never', 10.0, 30.0],
        ];
    }

    /**
     * @dataProvider provideHttpLimits
     */
    public function testRequestCarriesTheConfiguredHttpLimits(mixed $timeout, mixed $maxDuration, float $expectedTimeout, float $expectedMaxDuration): void
    {
        $sent = [];
        $httpClient = new MockHttpClient(static function (string $method, string $url, array $options) use (&$sent): MockResponse {
            $sent[] = $options;

            return new MockResponse('[]');
        });
        $fetcher = new HttpFetcher($httpClient, $this->createMock(LoggerInterface::class), new EventHostPolicy(), FeedException::class, 'Test', $timeout, $maxDuration);

        $fetcher->fetchJson('https://example.com/api/events');

        $this->assertCount(1, $sent);
        $this->assertSame($expectedTimeout, $sent[0]['timeout']);
        $this->assertSame($expectedMaxDuration, $sent[0]['max_duration']);
    }
}
