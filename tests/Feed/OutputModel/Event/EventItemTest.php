<?php

declare(strict_types=1);

namespace App\Tests\Feed\OutputModel\Event;

use App\Feed\OutputModel\Event\EventItem;
use App\Feed\OutputModel\Event\EventOutput;
use App\Feed\OutputModel\Event\Place;
use App\Feed\OutputModel\Event\Price;
use PHPUnit\Framework\TestCase;

class EventItemTest extends TestCase
{
    public function testOutputTypeIsEvent(): void
    {
        $this->assertSame('event', EventItem::OUTPUT_TYPE);
    }

    public function testSerialisesEveryField(): void
    {
        $item = new EventItem(
            id: 'e1',
            title: 'Concert',
            description: 'Plain',
            descriptionHtml: '<p>Plain</p>',
            startDate: '2026-01-02T19:00:00+01:00',
            endDate: '2026-01-02T21:00:00+01:00',
            allDay: false,
            place: new Place('Hall', 'Main St 1', '8000', 'Aarhus', '12345678'),
            price: new Price(false, '100 kr', 'https://example.com/tickets'),
            url: 'https://example.com/e1',
            image: 'https://example.com/e1.jpg',
            category: 'Music',
            district: 'Midt',
            targetGroup: 'Adults',
            source: 'brugbyen',
            status: 'active',
        );

        $data = json_decode(json_encode($item->toArray(), JSON_THROW_ON_ERROR), true, 512, JSON_THROW_ON_ERROR);

        $this->assertSame(
            ['id', 'title', 'description', 'descriptionHtml', 'startDate', 'endDate', 'allDay', 'place', 'price', 'url', 'image', 'category', 'district', 'targetGroup', 'source', 'status'],
            array_keys($data),
        );
        $this->assertSame('active', $data['status']);
        $this->assertSame(['name', 'streetAddress', 'postalCode', 'city', 'phone'], array_keys($data['place']));
        $this->assertSame(['free', 'text', 'url'], array_keys($data['price']));
    }

    public function testEventOutputMapsEveryItemInOrder(): void
    {
        $first = new EventItem('e1', 'First', null, null, null, null, null, null, null, null, null, null, null, null, null);
        $second = new EventItem('e2', 'Second', null, null, null, null, null, null, null, null, null, null, null, null, null);

        $output = new EventOutput([$first, $second]);

        $this->assertSame([$first->toArray(), $second->toArray()], $output->toArray());
        $this->assertSame(['e1', 'e2'], array_column($output->toArray(), 'id'));
    }

    public function testEmptyEventOutputIsAnEmptyList(): void
    {
        $this->assertSame([], new EventOutput([])->toArray());
    }
}
