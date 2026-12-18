<?php

declare(strict_types=1);

namespace App\Feed\OutputModel\Event;

/**
 * Structured price breakdown for an EventItem.
 *
 * `free` is always present (the price paragraph always carries a `price_type`).
 * `text` and `url` are nullable.
 */
readonly class Price
{
    public function __construct(
        public bool $free,
        public ?string $text,
        public ?string $url,
    ) {}

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'free' => $this->free,
            'text' => $this->text,
            'url' => $this->url,
        ];
    }
}
