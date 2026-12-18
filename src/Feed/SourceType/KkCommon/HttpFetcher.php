<?php

declare(strict_types=1);

namespace App\Feed\SourceType\KkCommon;

use App\Feed\FeedException;
use Psr\Log\LoggerInterface;
use Symfony\Contracts\HttpClient\Exception\ServerExceptionInterface;
use Symfony\Contracts\HttpClient\Exception\TransportExceptionInterface;
use Symfony\Contracts\HttpClient\HttpClientInterface;

/** HTTP for the KK event clients; failures are thrown as $exceptionClass. */
class HttpFetcher
{
    private const int HTTP_TIMEOUT = 10;

    // `timeout` is an idle timeout; this caps a server that trickles bytes.
    private const int HTTP_MAX_DURATION = 30;

    private const int MAX_PAGES = 100;

    private readonly int|float $timeout;
    private readonly int|float $maxDuration;

    public function __construct(
        private readonly HttpClientInterface $client,
        private readonly LoggerInterface $feedLogger,
        private readonly EventHostPolicy $hostPolicy,
        /** @var class-string<FeedException> */
        private readonly string $exceptionClass,
        private readonly string $label,
        int|float|string|null $timeout = null,
        int|float|string|null $maxDuration = null,
    ) {
        $this->timeout = Normalize::positiveSeconds($timeout, self::HTTP_TIMEOUT);
        $this->maxDuration = Normalize::positiveSeconds($maxDuration, self::HTTP_MAX_DURATION);
    }

    /** @throws FeedException as $exceptionClass on a failed fetch or a body that is not JSON */
    public function fetchJson(string $url, string $accept = 'application/json'): mixed
    {
        $content = $this->fetchWithRetry($url, $this->options($accept));

        try {
            return json_decode($content, true, 512, JSON_THROW_ON_ERROR);
        } catch (\JsonException $jsonException) {
            throw new ($this->exceptionClass)(sprintf('Invalid JSON from %s: %s', $url, $jsonException->getMessage()), 0, $jsonException);
        }
    }

    /** @return array<string, mixed> */
    private function options(string $accept): array
    {
        return [
            'timeout' => $this->timeout,
            'max_duration' => $this->maxDuration,
            'max_redirects' => 0,
            'headers' => [
                'Accept' => $accept,
            ],
        ];
    }

    /**
     * JSON:API pages keyed from 1; `links.next` is followed only back to $origin.
     *
     * @param array<string, mixed> $query
     *
     * @return \Generator<int, array<string, mixed>>
     */
    public function paginate(string $url, array $query, string $origin): \Generator
    {
        for ($page = 1; $page <= self::MAX_PAGES; ++$page) {
            $document = $this->requestDocument($url, $query);
            $next = $this->nextUrl($document, $origin);

            yield $page => $document;

            if (null === $next) {
                return;
            }
            $url = $next;
            $query = [];
        }
    }

    /** @param array<string, mixed> $document */
    public static function hasNext(array $document): bool
    {
        $next = $document['links']['next']['href'] ?? null;

        return is_string($next) && '' !== trim($next);
    }

    /** @param array<string, mixed> $document */
    private function nextUrl(array $document, string $origin): ?string
    {
        if (!self::hasNext($document)) {
            return null;
        }
        $next = $document['links']['next']['href'];
        if (!$this->hostPolicy->isSameOrigin($origin, $next)) {
            $this->feedLogger->warning(sprintf('%s ApiClient: ignoring links.next on another origin than {host}: {next}', $this->label), [
                'host' => $origin,
                'next' => $next,
            ]);

            return null;
        }

        return $next;
    }

    /**
     * @param array<string, mixed> $query
     *
     * @return array<string, mixed>
     */
    private function requestDocument(string $url, array $query): array
    {
        $options = $this->options('application/vnd.api+json');

        if ([] !== $query) {
            $options['query'] = $query;
        }

        $content = $this->fetchWithRetry($url, $options);

        $decoded = json_decode($content, true, 512, JSON_THROW_ON_ERROR);
        if (!is_array($decoded)) {
            throw new ($this->exceptionClass)(sprintf('Expected a JSON:API document from %s, got %s', $url, get_debug_type($decoded)));
        }

        return $decoded;
    }

    /** @param array<string, mixed> $options */
    private function fetchWithRetry(string $url, array $options): string
    {
        // Read the body here: the client is lazy, so a timeout or 5xx surfaces from getContent(). 4xx is not retried.
        try {
            return $this->client->request('GET', $url, $options)->getContent();
        } catch (TransportExceptionInterface|ServerExceptionInterface $first) {
            $this->feedLogger->warning(sprintf('%s API request failed once, retrying: {message}', $this->label), [
                'url' => $url,
                'message' => $first->getMessage(),
                'exception' => $first,
            ]);

            try {
                return $this->client->request('GET', $url, $options)->getContent();
            } catch (\Throwable $second) {
                throw new ($this->exceptionClass)($second->getMessage(), (int) $second->getCode(), $first);
            }
        }
    }
}
