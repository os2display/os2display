<?php

declare(strict_types=1);

namespace App\Tests\Feed\SourceType\BrugByen;

use App\Feed\SourceType\BrugByen\ApiClient;
use App\Feed\SourceType\BrugByen\BrugByenException;
use App\Feed\SourceType\BrugByen\SecretsDTO;
use App\Feed\SourceType\KkCommon\EventHostPolicy;
use App\Tests\Feed\BrugByenFeedTypeData;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;

class SecretsDTOTest extends TestCase
{
    use BrugByenTestHelpers;

    public function testBlankHostAndApiPathFallBackToTheDefaults(): void
    {
        $urls = [];
        $apiClient = new ApiClient($this->createRecordingClient($urls, [$this->data()->eventsDocument]), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $apiClient->getEvents($this->createFeedSource(['host' => '', 'apiPath' => '']), $this->data()->feedConfiguration, $this->data()->now);

        $this->assertSame('https://brugbyen.kk.dk/api/event', $this->pathOf($urls[0]));
    }

    /**
     * @return iterable<string, array{string}>
     */
    public static function provideBadApiPaths(): iterable
    {
        yield 'no leading slash' => ['api/event'];
        yield 'parent segment' => ['/api/../admin'];
        yield 'query' => ['/api/event?x=1'];
    }

    /**
     * @dataProvider provideBadApiPaths
     */
    public function testBadApiPathIsRejected(string $apiPath): void
    {
        $this->expectException(BrugByenException::class);

        new SecretsDTO($this->createFeedSource(['host' => BrugByenFeedTypeData::HOST, 'apiPath' => $apiPath]), new EventHostPolicy());
    }

    public function testSecretsDtoExposesHostWithoutTrailingSlashAndApiPath(): void
    {
        $dto = new SecretsDTO($this->createFeedSource(['host' => 'https://huset.kk.dk/', 'apiPath' => '/api/event']), new EventHostPolicy());

        $this->assertSame('https://huset.kk.dk', $dto->host);
        $this->assertSame('/api/event', $dto->apiPath);
    }

    public function testApiPathIsReadFromTheApiPathSecret(): void
    {
        $dto = new SecretsDTO($this->createFeedSource(['host' => BrugByenFeedTypeData::HOST, 'api_path' => '/api/v2/event']), new EventHostPolicy());

        $this->assertSame('/api/v2/event', $dto->apiPath);
    }

    public function testSourceSavedWithTheOldApiPathKeyStillResolves(): void
    {
        $dto = new SecretsDTO($this->createFeedSource(['host' => BrugByenFeedTypeData::HOST, 'apiPath' => '/api/v2/event']), new EventHostPolicy());

        $this->assertSame('/api/v2/event', $dto->apiPath);
    }

    public function testTheNewKeyWinsOverTheOldOne(): void
    {
        $dto = new SecretsDTO($this->createFeedSource(['host' => BrugByenFeedTypeData::HOST, 'api_path' => '/api/new', 'apiPath' => '/api/old']), new EventHostPolicy());

        $this->assertSame('/api/new', $dto->apiPath);
    }
}
