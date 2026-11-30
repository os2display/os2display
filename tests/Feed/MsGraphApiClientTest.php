<?php

declare(strict_types=1);

namespace App\Tests\Feed;

use App\Entity\Tenant\FeedSource;
use App\Feed\MsGraphFeedType;
use App\Feed\SourceType\MsGraph\ApiClient;
use App\Feed\SourceType\MsGraph\MsGraphException;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Cache\Adapter\ArrayAdapter;
use Symfony\Component\HttpClient\MockHttpClient;
use Symfony\Component\HttpClient\Response\MockResponse;

class MsGraphApiClientTest extends TestCase
{
    private const string ROOM_1 = 'room1@example.com';
    private const string ROOM_2 = 'room2@example.com';

    public function testGroupMembershipIsPagedFilteredAndCachedByGroup(): void
    {
        $groupRequests = [];
        $directoryRequests = 0;
        $firstGroup = '5391f5f7-111d-4452-a1b8-393b85399721';
        $secondGroup = '5391f5f7-111d-4452-a1b8-393b85399722';
        $next = ApiClient::GRAPH_ENDPOINT.'/groups/'.$firstGroup.'/members?$skiptoken=next';
        $http = new MockHttpClient(static function (string $method, string $url) use (&$groupRequests, &$directoryRequests, $firstGroup, $next): MockResponse {
            if ('POST' === $method) {
                return new MockResponse('{"access_token":"test-token","expires_in":3600}');
            }
            if (str_contains($url, '/places/')) {
                ++$directoryRequests;

                return new MockResponse('{"value":[{"emailAddress":"room1@example.com","displayName":"Room 1"},{"emailAddress":"room2@example.com","displayName":"Room 2"},{"emailAddress":"outside@example.com"}]}');
            }
            $groupRequests[] = $url;
            if ($url === $next) {
                return new MockResponse('{"value":[{"@odata.type":"#microsoft.graph.user","mail":"room2@example.com"}]}');
            }
            if (str_contains($url, $firstGroup)) {
                parse_str((string) parse_url($url, PHP_URL_QUERY), $query);
                self::assertSame('id,displayName,mail', $query['$select']);

                return new MockResponse(json_encode([
                    'value' => [
                        ['@odata.type' => '#microsoft.graph.user', 'mail' => 'ROOM1@example.com'],
                        ['@odata.type' => '#microsoft.graph.user', 'mail' => 'person@example.com'],
                        ['@odata.type' => '#microsoft.graph.group', 'mail' => 'outside@example.com'],
                    ],
                    '@odata.nextLink' => $next,
                ], JSON_THROW_ON_ERROR));
            }

            return new MockResponse('{"value":[]}');
        });
        $client = new ApiClient($http, new ArrayAdapter());
        $source = $this->createFeedSource();
        $this->assertSame([self::ROOM_1, self::ROOM_2], array_keys($client->getRooms($source)));
        $this->assertCount(2, $client->getRooms($source));
        $source->setSecrets(array_merge($source->getSecrets(), ['group_id' => $secondGroup]));
        $this->assertSame([], $client->getRooms($source));
        $this->assertCount(3, $groupRequests);
        $this->assertSame(1, $directoryRequests);
    }

    public function testGroupMembersWithoutVisibleMailFailExplicitly(): void
    {
        $http = new MockHttpClient(static fn (string $method, string $url): MockResponse => new MockResponse(
            'POST' === $method ? '{"access_token":"test-token","expires_in":3600}' :
                (str_contains($url, '/groups/') ? '{"value":[{"@odata.type":"#microsoft.graph.user","id":"member","mail":null}]}' : '{"value":[]}'),
        ));
        $this->expectException(MsGraphException::class);
        $this->expectExceptionMessage('member mail is unavailable');
        new ApiClient($http, new ArrayAdapter())->getRooms($this->createFeedSource());
    }

    public function testPrivateSensitivityAndPrivateSubjectReplaceTheEventTitle(): void
    {
        $calendarQuery = [];
        $events = [
            [
                'subject' => 'Planning',
                'sensitivity' => 'private',
                'start' => ['dateTime' => '2026-10-25T10:00:00', 'timeZone' => 'UTC'],
                'end' => ['dateTime' => '2026-10-25T11:00:00', 'timeZone' => 'UTC'],
            ],
            [
                'subject' => 'Privat aftale',
                'sensitivity' => 'normal',
                'start' => ['dateTime' => '2026-10-25T11:00:00', 'timeZone' => 'UTC'],
                'end' => ['dateTime' => '2026-10-25T12:00:00', 'timeZone' => 'UTC'],
            ],
            [
                'subject' => 'privat appointment',
                'sensitivity' => 'normal',
                'start' => ['dateTime' => '2026-10-25T12:00:00', 'timeZone' => 'UTC'],
                'end' => ['dateTime' => '2026-10-25T13:00:00', 'timeZone' => 'UTC'],
            ],
            [
                'subject' => 'Planning',
                'sensitivity' => 'normal',
                'start' => ['dateTime' => '2026-10-25T13:00:00', 'timeZone' => 'UTC'],
                'end' => ['dateTime' => '2026-10-25T14:00:00', 'timeZone' => 'UTC'],
            ],
        ];
        $http = new MockHttpClient(static function (string $method, string $url) use (&$calendarQuery, $events): MockResponse {
            if ('POST' === $method) {
                return new MockResponse('{"access_token":"test-token","expires_in":3600}');
            }

            parse_str((string) parse_url($url, PHP_URL_QUERY), $calendarQuery);

            return new MockResponse(json_encode(['value' => $events], JSON_THROW_ON_ERROR));
        });

        $result = (new ApiClient($http, new ArrayAdapter()))->getEvents(
            $this->createFeedSource(),
            self::ROOM_1,
            new \DateTimeImmutable('2026-10-25T00:00:00Z'),
            new \DateTimeImmutable('2026-11-01T00:00:00Z'),
            300,
            MsGraphFeedType::DEFAULT_EVENT_TITLE,
        );

        $this->assertSame([
            MsGraphFeedType::DEFAULT_EVENT_TITLE,
            MsGraphFeedType::DEFAULT_EVENT_TITLE,
            MsGraphFeedType::DEFAULT_EVENT_TITLE,
            'Planning',
        ], array_column($result, 'title'));
        $this->assertStringContainsString('sensitivity', $calendarQuery['$select']);
    }

    public function testRoomDiscoveryContinuesWithoutNextLink(): void
    {
        $rooms = array_map(static fn (int $number): array => [
            'emailAddress' => 'room'.$number.'@example.com',
            'displayName' => 'Room '.$number,
        ], range(1, 100));
        $requests = [];
        $http = new MockHttpClient(static function (string $method, string $url) use (&$requests, $rooms): MockResponse {
            $requests[] = $url;
            if ('POST' === $method) {
                return new MockResponse('{"access_token":"test-token","expires_in":3600}');
            }
            if (str_contains($url, '/groups/')) {
                return new MockResponse(json_encode(['value' => array_map(static fn (array $room): array => [
                    '@odata.type' => '#microsoft.graph.user', 'mail' => $room['emailAddress'],
                ], array_merge($rooms, [['emailAddress' => 'last@example.com']]))], JSON_THROW_ON_ERROR));
            }

            parse_str((string) parse_url($url, PHP_URL_QUERY), $query);
            self::assertSame('100', $query['$top']);

            return new MockResponse(json_encode(['value' => isset($query['$skip']) ? [
                ['emailAddress' => 'last@example.com', 'displayName' => 'Last room'],
            ] : $rooms], JSON_THROW_ON_ERROR));
        });

        $client = new ApiClient($http, new ArrayAdapter());
        $result = $client->getRooms($this->createFeedSource());

        $this->assertCount(101, $result);
        $this->assertArrayHasKey('last@example.com', $result);
        parse_str((string) parse_url($requests[3], PHP_URL_QUERY), $lastQuery);
        $this->assertSame('100', $lastQuery['$skip']);
    }

    public function testRoomDiscoveryFollowsNextLinkWithoutReplacingItsQuery(): void
    {
        $next = ApiClient::GRAPH_ENDPOINT.'/places/microsoft.graph.room?$skiptoken=cursor';
        $requests = [];
        $http = new MockHttpClient(static function (string $method, string $url) use (&$requests, $next): MockResponse {
            $requests[] = $url;
            if ('POST' === $method) {
                return new MockResponse('{"access_token":"test-token","expires_in":3600}');
            }
            if (str_contains($url, '/groups/')) {
                return new MockResponse('{"value":[{"@odata.type":"#microsoft.graph.user","mail":"first@example.com"},{"@odata.type":"#microsoft.graph.user","mail":"second@example.com"}]}');
            }

            return new MockResponse(json_encode([
                'value' => [['emailAddress' => $url === $next ? 'second@example.com' : 'first@example.com']],
                '@odata.nextLink' => $url === $next ? null : $next,
            ], JSON_THROW_ON_ERROR));
        });

        $rooms = (new ApiClient($http, new ArrayAdapter()))->getRooms($this->createFeedSource());

        $this->assertCount(2, $rooms);
        $this->assertSame($next, $requests[3]);
    }

    public function testRoomDiscoveryFailsRatherThanReturningTruncatedResults(): void
    {
        $http = new MockHttpClient(static fn (string $method, string $url): MockResponse => new MockResponse(
            'POST' === $method ? '{"access_token":"test-token","expires_in":3600}' : (str_contains($url, '/groups/') ? '{"value":[]}' : json_encode([
                'value' => array_fill(0, 100, ['emailAddress' => 'room@example.com']),
            ], JSON_THROW_ON_ERROR)),
        ));

        $this->expectException(MsGraphException::class);
        $this->expectExceptionMessage('refusing to return an incomplete result');

        (new ApiClient($http, new ArrayAdapter()))->getRooms($this->createFeedSource());
    }

    private function createFeedSource(): FeedSource
    {
        $feedSource = new FeedSource();
        $feedSource->setSecrets([
            'tenant_id' => 'contoso.onmicrosoft.com',
            'client_id' => '11111111-2222-3333-4444-555555555555',
            'client_secret' => 'secret',
            'group_id' => '5391f5f7-111d-4452-a1b8-393b85399721',
        ]);

        return $feedSource;
    }
}
