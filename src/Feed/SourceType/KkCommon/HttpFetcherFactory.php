<?php

declare(strict_types=1);

namespace App\Feed\SourceType\KkCommon;

use App\Feed\FeedException;
use Psr\Log\LoggerInterface;
use Symfony\Contracts\HttpClient\HttpClientInterface;

/**
 * Builds the {@see HttpFetcher} of a KK event client. The fetcher takes the
 * client's exception class and label, so the container cannot autowire it;
 * this factory holds the shared, injectable part.
 */
final readonly class HttpFetcherFactory
{
    public function __construct(
        private HttpClientInterface $client,
        private LoggerInterface $feedLogger,
        private EventHostPolicy $hostPolicy,
        private int|float|string|null $timeout = null,
        private int|float|string|null $maxDuration = null,
    ) {}

    /**
     * @param class-string<FeedException> $exceptionClass
     */
    public function create(string $exceptionClass, string $label): HttpFetcher
    {
        return new HttpFetcher($this->client, $this->feedLogger, $this->hostPolicy, $exceptionClass, $label, $this->timeout, $this->maxDuration);
    }
}
