<?php

declare(strict_types=1);

namespace App\Feed\OutputModel\Event;

readonly class EventOutput
{
    /**
     * @param EventItem[] $events
     */
    public function __construct(
        public array $events,
    ) {}

    /**
     * @return list<array<string, mixed>>
     */
    public function toArray(): array
    {
        return array_map(static fn (EventItem $event): array => $event->toArray(), $this->events);
    }
}
