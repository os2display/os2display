<?php

declare(strict_types=1);

namespace App\Tests\Feed;

use App\Entity\Tenant;
use App\Entity\Tenant\Feed;
use App\Feed\CalendarApiFeedType;
use App\Service\FeedService;
use App\Tests\AbstractBaseApiTestCase;
use Psr\Log\NullLogger;
use Symfony\Component\Cache\Adapter\FilesystemAdapter;
use Symfony\Component\Filesystem\Filesystem;
use Symfony\Component\HttpClient\MockHttpClient;
use Symfony\Component\HttpClient\Response\JsonMockResponse;

class CalendarApiFeedTypeTest extends AbstractBaseApiTestCase
{
    /**
     * Resource IDs are often e-mail addresses. The "@" is a reserved character in cache keys, and
     * symfony/cache 6.4.52 rejects such keys also when assertions are disabled (#668).
     */
    public function testGetDataForResourceIdWithReservedCharacters(): void
    {
        $resourceId = 'Room-1@aarhus.dk';
        $cacheDir = sys_get_temp_dir().'/calendar-api-feed-type-test-'.bin2hex(random_bytes(4));

        $client = new MockHttpClient(fn (string $method, string $url) => match ($url) {
            'https://calendar.example/resources' => new JsonMockResponse([
                ['id' => $resourceId, 'name' => 'Room 1', 'locationId' => 'Location-1@aarhus.dk', 'displayName' => 'Room 1'],
            ]),
            'https://calendar.example/events' => new JsonMockResponse([
                ['title' => 'Meeting', 'startTime' => '2026-12-01T10:00:00+00:00', 'endTime' => '2026-12-01T11:00:00+00:00', 'resourceId' => $resourceId, 'displayName' => 'Room 1'],
            ]),
            default => throw new \LogicException('Unexpected request: '.$method.' '.$url),
        });

        $feedType = new CalendarApiFeedType(
            $this->createMock(FeedService::class),
            $client,
            new NullLogger(),
            // FilesystemAdapter checks keys also when assertions are disabled, as the production cache pool does.
            new FilesystemAdapter('', 0, $cacheDir),
            'https://calendar.example/locations',
            'https://calendar.example/resources',
            'https://calendar.example/events',
            [],
            [],
            '',
            '',
            300,
        );

        $feed = (new Feed())->setConfiguration(['resources' => [$resourceId]]);
        $feed->setTenant((new Tenant())->setTenantKey('Test'));

        try {
            $result = $feedType->getData($feed);
        } finally {
            (new Filesystem())->remove($cacheDir);
        }

        $this->assertCount(1, $result);
        $this->assertSame('Meeting', $result[0]['title']);
        $this->assertSame($resourceId, $result[0]['resourceId']);
    }

    public function testApplyModifiersToEvents(): void
    {
        $data = new CalendarApiFeedTypeData();

        $result = CalendarApiFeedType::applyModifiersToEvents($data->events, $data->modifiers, ['excludeIfNotContainsListe']);

        $this->assertEquals(2, count($result));
        $this->assertEquals('title3', $result[0]->title);
        $this->assertEquals('Optaget', $result[1]->title);

        $data = new CalendarApiFeedTypeData();

        $result = CalendarApiFeedType::applyModifiersToEvents($data->events, $data->modifiers, ['onlyShowAsOptaget']);

        $this->assertEquals(4, count($result));
        $this->assertEquals('Optaget', $result[0]->title);
        $this->assertEquals('Optaget', $result[1]->title);
        $this->assertEquals('Optaget', $result[2]->title);
        $this->assertEquals('Optaget', $result[3]->title);

        $data = new CalendarApiFeedTypeData();

        $result = CalendarApiFeedType::applyModifiersToEvents($data->events, $data->modifiers, ['excludeIfNotContainsListe', 'onlyShowAsOptaget']);

        $this->assertEquals(2, count($result));
        $this->assertEquals('Optaget', $result[0]->title);
        $this->assertEquals('Optaget', $result[1]->title);
    }
}
