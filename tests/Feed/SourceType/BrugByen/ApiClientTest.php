<?php

declare(strict_types=1);

namespace App\Tests\Feed\SourceType\BrugByen;

use App\Feed\SourceType\BrugByen\ApiClient;
use App\Feed\SourceType\BrugByen\BrugByenException;
use App\Feed\SourceType\KkCommon\EventHostPolicy;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;
use Symfony\Component\HttpClient\Exception\TransportException;
use Symfony\Component\HttpClient\MockHttpClient;
use Symfony\Component\HttpClient\Response\MockResponse;

class ApiClientTest extends TestCase
{
    use BrugByenTestHelpers;

    public function testWarnsOnceWhenRowsAreWithheld(): void
    {
        $urls = [];
        $httpClient = $this->createRecordingClient($urls, [$this->data()->eventsDocumentObjectShaped]);

        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects($this->once())
            ->method('warning')
            ->with(
                'BrugByen withheld {withheld} of {count} events — check API access',
                $this->callback(static fn (array $context): bool => 44 === $context['withheld'] && 1047 === $context['count']),
            );

        $apiClient = new ApiClient($httpClient, $logger, new EventHostPolicy());
        $items = $apiClient->getEvents($this->createBrugByenFeedSource(), $this->data()->feedConfiguration, $this->data()->now);

        $this->assertCount(5, $items);
    }

    public function testNoWarningWhenAPageIsFullyReturned(): void
    {
        $urls = [];
        $httpClient = $this->createRecordingClient($urls, [$this->data()->eventsDocument]);

        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects($this->never())->method('warning');

        $apiClient = new ApiClient($httpClient, $logger, new EventHostPolicy());
        $apiClient->getEvents($this->createBrugByenFeedSource(), $this->data()->feedConfiguration, $this->data()->now);
    }

    public function testPaginatesUntilMaxItems(): void
    {
        $urls = [];
        $httpClient = $this->createRecordingClient($urls, [
            $this->documentWithNextLink('https://brugbyen.kk.dk/api/event?filter%5Bstatus%5D=1&page%5Boffset%5D=50'),
            $this->data()->eventsDocument,
        ]);

        $apiClient = new ApiClient($httpClient, $this->createMock(LoggerInterface::class), new EventHostPolicy());

        // The fixture yields five current events per page, so six items needs two.
        $items = $apiClient->getEvents(
            $this->createBrugByenFeedSource(),
            array_merge($this->data()->feedConfiguration, ['maxItems' => 6]),
            $this->data()->now,
        );

        $this->assertCount(6, $items);
        $this->assertCount(2, $urls);
        $this->assertSame('https://brugbyen.kk.dk/api/event', $this->pathOf($urls[1]));
    }

    public function testStopsPaginatingWhenMaxItemsIsSatisfied(): void
    {
        $urls = [];
        $httpClient = $this->createRecordingClient($urls, [
            $this->documentWithNextLink('https://brugbyen.kk.dk/api/event?filter%5Bstatus%5D=1&page%5Boffset%5D=50'),
            $this->data()->eventsDocument,
        ]);

        $apiClient = new ApiClient($httpClient, $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $items = $apiClient->getEvents(
            $this->createBrugByenFeedSource(),
            array_merge($this->data()->feedConfiguration, ['maxItems' => 4]),
            $this->data()->now,
        );

        $this->assertCount(4, $items);
        $this->assertCount(1, $urls, 'The first page already satisfies maxItems, so links.next is not followed');
    }

    public function testRetriesOnceOnTimeout(): void
    {
        $attempts = 0;
        $document = $this->data()->eventsDocument;

        $httpClient = new MockHttpClient(static function () use (&$attempts, $document): MockResponse {
            ++$attempts;
            if (1 === $attempts) {
                // Symfony's client is lazy: a timeout surfaces when the body is
                // read, not when the request is made. Fail the way production
                // fails, or the retry is only proven for a path it never takes.
                return new MockResponse('', ['error' => 'idle timeout']);
            }

            return new MockResponse(json_encode($document, JSON_THROW_ON_ERROR));
        });

        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects($this->once())
            ->method('warning')
            ->with(
                'BrugByen API request failed once, retrying: {message}',
                $this->callback(static fn (array $context): bool => isset($context['url'], $context['message'], $context['exception'])),
            );

        $apiClient = new ApiClient($httpClient, $logger, new EventHostPolicy());

        $items = $apiClient->getEvents($this->createBrugByenFeedSource(), $this->data()->feedConfiguration, $this->data()->now);

        $this->assertSame(2, $attempts, 'One transient failure is retried exactly once');
        $this->assertCount(5, $items);
    }

    public function testGivesUpAfterTheRetryAlsoFails(): void
    {
        $attempts = 0;

        $httpClient = new MockHttpClient(static function () use (&$attempts): MockResponse {
            ++$attempts;

            return new MockResponse('', ['error' => 'idle timeout']);
        });

        $apiClient = new ApiClient($httpClient, $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $this->expectException(BrugByenException::class);

        try {
            $apiClient->getEvents($this->createBrugByenFeedSource(), $this->data()->feedConfiguration, $this->data()->now);
        } finally {
            $this->assertSame(2, $attempts, 'Two attempts, then give up — no retry storm against a down upstream');
        }
    }

    public function testDoesNotDoubleWrapTheRetryException(): void
    {
        $httpClient = new MockHttpClient(static fn (): MockResponse => new MockResponse('', ['error' => 'idle timeout']));

        $apiClient = new ApiClient($httpClient, $this->createMock(LoggerInterface::class), new EventHostPolicy());

        try {
            $apiClient->getEvents($this->createBrugByenFeedSource(), $this->data()->feedConfiguration, $this->data()->now);
            $this->fail('Expected a BrugByenException');
        } catch (BrugByenException $exception) {
            $this->assertInstanceOf(
                TransportException::class,
                $exception->getPrevious(),
                'The retry chain survives to the caller: previous is the first attempt, not a second BrugByenException',
            );
        }
    }

    public function testDoesNotRetryAClientError(): void
    {
        $attempts = 0;

        $httpClient = new MockHttpClient(static function () use (&$attempts): MockResponse {
            ++$attempts;

            return new MockResponse('{"errors":[{"status":"400"}]}', ['http_code' => 400]);
        });

        $apiClient = new ApiClient($httpClient, $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $this->expectException(BrugByenException::class);

        try {
            $apiClient->getEvents($this->createBrugByenFeedSource(), $this->data()->feedConfiguration, $this->data()->now);
        } finally {
            $this->assertSame(1, $attempts, 'A rejected request is rejected again; only transport and 5xx failures are retried');
        }
    }

    public function testIgnoresANextLinkOnAnotherOrigin(): void
    {
        $urls = [];
        $httpClient = $this->createRecordingClient($urls, [
            $this->documentWithNextLink('https://not-brugbyen.example/api/event?page%5Boffset%5D=50'),
            $this->data()->eventsDocument,
        ]);

        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects($this->once())
            ->method('warning')
            ->with(
                $this->stringContains('{next}'),
                $this->callback(static fn (array $context): bool => 'https://not-brugbyen.example/api/event?page%5Boffset%5D=50' === $context['next']),
            );

        $apiClient = new ApiClient($httpClient, $logger, new EventHostPolicy());

        // maxItems 8 would otherwise follow the link (the fixture yields five per page).
        $items = $apiClient->getEvents(
            $this->createBrugByenFeedSource(),
            array_merge($this->data()->feedConfiguration, ['maxItems' => 8]),
            $this->data()->now,
        );

        $this->assertCount(1, $urls, 'links.next is response data, not configuration: it is only followed back to the configured host');
        $this->assertCount(5, $items);
    }

    /**
     * @return iterable<string, array{string}>
     */
    public static function provideDisallowedHosts(): iterable
    {
        yield 'plain http' => ['http://x.kk.dk'];
        yield 'ip address' => ['https://127.0.0.1'];
        yield 'suffix lookalike' => ['https://evilkk.dk'];
        yield 'userinfo' => ['https://user@x.kk.dk'];
    }

    /**
     * @dataProvider provideDisallowedHosts
     */
    public function testHostOutsideAllowListIsNeverRequested(string $host): void
    {
        $urls = [];
        $apiClient = new ApiClient($this->createRecordingClient($urls, [$this->data()->eventsDocument]), $this->createMock(LoggerInterface::class), new EventHostPolicy());
        $feedSource = $this->createFeedSource(['host' => $host, 'apiPath' => '/api/event']);

        foreach ([
            fn () => $apiClient->getEvents($feedSource, $this->data()->feedConfiguration, $this->data()->now),
            fn () => $apiClient->getEventOptions($feedSource, $this->data()->now),
            fn () => $apiClient->getTaxonomyOptions($feedSource, '/api/taxonomy_term/district'),
        ] as $call) {
            try {
                $call();
                $this->fail('Expected a BrugByenException for host '.$host);
            } catch (BrugByenException) {
                // expected
            }
        }

        $this->assertSame([], $urls, 'A rejected host makes no request');
    }

    public function testRedirectIsNotFollowed(): void
    {
        $urls = [];
        $client = new MockHttpClient(static function (string $method, string $url) use (&$urls): MockResponse {
            $urls[] = $url;

            return new MockResponse('', ['http_code' => 302, 'response_headers' => ['Location: https://evil.example/api/event']]);
        });
        $apiClient = new ApiClient($client, $this->createMock(LoggerInterface::class), new EventHostPolicy());

        try {
            $apiClient->getEvents($this->createBrugByenFeedSource(), $this->data()->feedConfiguration, $this->data()->now);
            $this->fail('Expected a BrugByenException');
        } catch (BrugByenException) {
            $this->assertCount(1, $urls, 'The 302 is an error, not a hop to another host');
            $this->assertStringStartsWith('https://brugbyen.kk.dk/', $urls[0]);
        }
    }

    public function testEveryRequestSetsMaxRedirectsToZero(): void
    {
        $seen = [];
        $document = $this->data()->eventsDocument;
        $client = new MockHttpClient(static function (string $method, string $url, array $options) use (&$seen, $document): MockResponse {
            $seen[] = $options['max_redirects'] ?? null;

            return new MockResponse(json_encode($document, JSON_THROW_ON_ERROR));
        });
        $apiClient = new ApiClient($client, $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $apiClient->getEvents($this->createBrugByenFeedSource(), $this->data()->feedConfiguration, $this->data()->now);
        $apiClient->getEventOptions($this->createBrugByenFeedSource(), $this->data()->now);
        $apiClient->getTaxonomyOptions($this->createBrugByenFeedSource(), '/api/taxonomy_term/district');

        $this->assertCount(3, $seen);
        $this->assertSame([0, 0, 0], $seen);
    }
}
