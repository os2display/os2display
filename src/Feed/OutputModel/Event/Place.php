<?php

declare(strict_types=1);

namespace App\Feed\OutputModel\Event;

/**
 * Venue / contact information for an EventItem.
 *
 * Every field is nullable: BrugByen uses `""` and `null` interchangeably, and
 * the mapper normalizes both to `null` so the template only has one empty
 * representation to test.
 */
readonly class Place
{
    public function __construct(
        public ?string $name,
        public ?string $streetAddress,
        public ?string $postalCode,
        public ?string $city,
        public ?string $phone,
    ) {}

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'name' => $this->name,
            'streetAddress' => $this->streetAddress,
            'postalCode' => $this->postalCode,
            'city' => $this->city,
            'phone' => $this->phone,
        ];
    }
}
