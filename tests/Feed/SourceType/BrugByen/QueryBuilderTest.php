<?php

declare(strict_types=1);

namespace App\Tests\Feed\SourceType\BrugByen;

use App\Feed\SourceType\BrugByen\ApiClient;
use App\Feed\SourceType\KkCommon\EventHostPolicy;
use App\Tests\Feed\BrugByenFeedTypeData;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;

class QueryBuilderTest extends TestCase
{
    use BrugByenTestHelpers;

    public function testAlwaysSendsStatusFilter(): void
    {
        $urls = [];
        $httpClient = $this->createRecordingClient($urls, [
            // Drupal carries the active filters into its own next link.
            $this->documentWithNextLink('https://brugbyen.kk.dk/api/event?filter%5Bstatus%5D=1&include=image.file%2Cprice%2Ccontact_list.contact_list%2Cdistrict%2Ccategories%2Cgroup&page%5Blimit%5D=50&page%5Boffset%5D=50'),
            $this->data()->eventsDocument,
        ]);

        $apiClient = new ApiClient($httpClient, $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $apiClient->getEvents(
            $this->createBrugByenFeedSource(),
            array_merge($this->data()->feedConfiguration, ['maxItems' => 8]),
            $this->data()->now,
        );

        $this->assertCount(2, $urls, 'The next link is followed, so there is more than one outgoing request');

        foreach ($urls as $url) {
            $query = $this->queryOf($url);
            $this->assertSame(
                '1',
                $query['filter']['status'] ?? null,
                'Without filter[status]=1 BrugByen answers data: [] and the feed is silently empty',
            );
        }
    }

    public function testUsesImageFileIncludePath(): void
    {
        $urls = [];
        $httpClient = $this->createRecordingClient($urls, [$this->data()->eventsDocument]);

        $apiClient = new ApiClient($httpClient, $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $apiClient->getEvents($this->createBrugByenFeedSource(), $this->data()->feedConfiguration, $this->data()->now);

        $include = $this->queryOf($urls[0])['include'] ?? null;

        $this->assertIsString($include);
        $this->assertSame('image.file,price,contact_list.contact_list,district,categories,group,content_status', $include);
        $this->assertStringNotContainsString('field_media_image', $include, 'The image url is resolved through image.file, never the media field');
        $this->assertStringContainsString('contact_list.contact_list', $include, 'The venue is two hops away; a single-hop include never fetches paragraph--contact_information (live 2026-09-01)');
    }

    /**
     * The window is asked of the server, so the first page is already the next
     * events. Recurring events must survive the "not ended" condition: BrugByen
     * stores many of them as one entry whose end_value is the first instance,
     * long past, with the rrule carrying the future.
     */
    public function testAsksTheServerForTheWindowSoonestFirst(): void
    {
        $urls = [];
        $httpClient = $this->createRecordingClient($urls, [$this->data()->eventsDocument]);

        $apiClient = new ApiClient($httpClient, $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $apiClient->getEvents(
            $this->createBrugByenFeedSource(),
            array_merge($this->data()->feedConfiguration, ['daysAhead' => 30]),
            $this->data()->now,
        );

        $query = $this->queryOf($urls[0]);
        $filter = $query['filter'] ?? [];

        $this->assertSame('scheduled_dates.value', $query['sort'] ?? null, 'Soonest first, or "the next N events" is "N events from whatever pages came first"');

        $this->assertSame('OR', $filter['current']['group']['conjunction'] ?? null);
        $this->assertSame('scheduled_dates.end_value', $filter['upcoming']['condition']['path'] ?? null);
        $this->assertSame('>=', $filter['upcoming']['condition']['operator'] ?? null);
        $this->assertSame('2026-09-01T00:00:00+02:00', $filter['upcoming']['condition']['value'] ?? null, 'The window begins at the fixed "now"');
        $this->assertSame('current', $filter['upcoming']['condition']['memberOf'] ?? null);
        $this->assertSame('scheduled_dates.rrule', $filter['recurring']['condition']['path'] ?? null);
        $this->assertSame('IS NOT NULL', $filter['recurring']['condition']['operator'] ?? null);
        $this->assertSame('current', $filter['recurring']['condition']['memberOf'] ?? null, 'A recurrence rule keeps an event current whatever its first end_value says');

        $this->assertSame('scheduled_dates.value', $filter['within']['condition']['path'] ?? null);
        $this->assertSame('<=', $filter['within']['condition']['operator'] ?? null);
        $this->assertSame('2026-10-01T00:00:00+02:00', $filter['within']['condition']['value'] ?? null, 'daysAhead bounds the window, and with it the pagination');
    }

    public function testAppliesEditorFilters(): void
    {
        $urls = [];
        $httpClient = $this->createRecordingClient($urls, [$this->data()->eventsDocument]);

        $apiClient = new ApiClient($httpClient, $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $configuration = array_merge($this->data()->feedConfiguration, [
            'searchTerm' => 'Repair',
            'district' => ['dddddddd-dddd-dddd-dddd-ddddddddddd1'],
            'category' => ['cccccccc-cccc-cccc-cccc-ccccccccccc1'],
            'targetGroup' => ['gggggggg-gggg-gggg-gggg-ggggggggggg1'],
        ]);

        $apiClient->getEvents($this->createBrugByenFeedSource(), $configuration, $this->data()->now);

        $filter = $this->queryOf($urls[0])['filter'] ?? [];

        $this->assertSame('title', $filter['title']['condition']['path'] ?? null);
        $this->assertSame('CONTAINS', $filter['title']['condition']['operator'] ?? null);
        $this->assertSame('Repair', $filter['title']['condition']['value'] ?? null);

        foreach (['district' => 'district.id', 'category' => 'categories.id', 'targetGroup' => 'group.id'] as $name => $relationshipPath) {
            $this->assertSame('OR', $filter[$name]['group']['conjunction'] ?? null, sprintf('%s is an OR group', $name));
            $this->assertSame($relationshipPath, $filter[$name.'-0']['condition']['path'] ?? null);
            $this->assertSame($name, $filter[$name.'-0']['condition']['memberOf'] ?? null);
            $this->assertSame($configuration[$name][0], $filter[$name.'-0']['condition']['value'] ?? null);
        }
    }

    public function testEventIdsBuildsTheInQueryAndDropsTheOtherFilters(): void
    {
        $urls = [];
        $httpClient = $this->createRecordingClient($urls, [$this->data()->eventsDocument]);
        $apiClient = new ApiClient($httpClient, $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $apiClient->getEvents($this->createBrugByenFeedSource(), array_merge($this->data()->feedConfiguration, [
            'eventIds' => ['28611', 17981, 'abc', 0, -4, '17981', 2.5],
            'searchTerm' => 'Repair',
            'district' => ['dddddddd-dddd-dddd-dddd-ddddddddddd1'],
            'category' => ['cccccccc-cccc-cccc-cccc-ccccccccccc1'],
            'targetGroup' => ['gggggggg-gggg-gggg-gggg-ggggggggggg1'],
        ]), $this->data()->now);

        $filter = $this->queryOf($urls[0])['filter'] ?? [];

        $this->assertSame('1', $filter['status'] ?? null);
        $this->assertSame('drupal_internal__nid', $filter['ids']['condition']['path'] ?? null);
        $this->assertSame('IN', $filter['ids']['condition']['operator'] ?? null);
        $this->assertSame(['28611', '17981'], array_values($filter['ids']['condition']['value'] ?? []), 'Normalised to positive ints, de-duplicated, order kept');
        $this->assertSame(['status', 'ids'], array_keys($filter), 'No title, taxonomy or window filter survives');
    }

    public function testBrugByenQueryAsksForOwnEventsOnly(): void
    {
        $urls = [];
        $apiClient = new ApiClient($this->createRecordingClient($urls, [$this->data()->eventsDocument]), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $apiClient->getEvents($this->createBrugByenFeedSource(), $this->data()->feedConfiguration, $this->data()->now);

        $own = $this->queryOf($urls[0])['filter']['own']['condition'] ?? [];
        $this->assertSame('external_entity_source', $own['path'] ?? null);
        $this->assertSame('IS NULL', $own['operator'] ?? null);
    }

    public function testCultureHouseQueryHasNoOwnEventsFilter(): void
    {
        $urls = [];
        $apiClient = new ApiClient($this->createRecordingClient($urls, [$this->data()->eventsDocument]), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $apiClient->getEvents($this->createFeedSource([
            'host' => BrugByenFeedTypeData::HOUSE_HOST,
            'apiPath' => '/api/event',
        ]), $this->data()->feedConfiguration, $this->data()->now);

        $this->assertArrayNotHasKey('own', $this->queryOf($urls[0])['filter'] ?? []);
    }

    public function testPickerQueryOnBrugByenAsksForOwnEventsOnly(): void
    {
        $urls = [];
        $apiClient = new ApiClient($this->createRecordingClient($urls, [$this->data()->eventsDocument]), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $apiClient->getEventOptions($this->createBrugByenFeedSource(), $this->data()->now);

        $own = $this->queryOf($urls[0])['filter']['own']['condition'] ?? [];
        $this->assertSame('external_entity_source', $own['path'] ?? null);
        $this->assertSame('IS NULL', $own['operator'] ?? null);
    }

    public function testPickedQueryHasNoOwnEventsFilter(): void
    {
        $urls = [];
        $apiClient = new ApiClient($this->createRecordingClient($urls, [$this->data()->eventsDocument]), $this->createMock(LoggerInterface::class), new EventHostPolicy());

        $apiClient->getEvents($this->createBrugByenFeedSource(), array_merge($this->data()->feedConfiguration, [
            'eventIds' => ['28611'],
        ]), $this->data()->now);

        $this->assertArrayNotHasKey('own', $this->queryOf($urls[0])['filter'] ?? []);
    }
}
