<?php

declare(strict_types=1);

namespace App\Feed\OutputModel\Event;

use App\Feed\FeedOutputModels;

/**
 * One row in the `EVENT_OUTPUT` feed model.
 *
 * `id` and `title` are always present; every other field is nullable, and the
 * mapper normalizes empty strings to `null`. Dates are ISO-8601 with offset in
 * Europe/Copenhagen. When a recurring event is expanded to several rows, each
 * occurrence becomes its own EventItem, ordered by `startDate` ascending.
 */
readonly class EventItem
{
    final public const string OUTPUT_TYPE = FeedOutputModels::EVENT_OUTPUT;

    public function __construct(
        public string $id,
        public string $title,
        public ?string $description,
        public ?string $descriptionHtml,
        public ?string $startDate,
        public ?string $endDate,
        public ?bool $allDay,
        public ?Place $place,
        public ?Price $price,
        public ?string $url,
        public ?string $image,
        public ?string $category,
        public ?string $district,
        public ?string $targetGroup,
        public ?string $source,
        public ?string $status = null,
    ) {}

    /**
     * Serialize to the plain array the feed endpoint returns.
     *
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'description' => $this->description,
            'descriptionHtml' => $this->descriptionHtml,
            'startDate' => $this->startDate,
            'endDate' => $this->endDate,
            'allDay' => $this->allDay,
            'place' => $this->place?->toArray(),
            'price' => $this->price?->toArray(),
            'url' => $this->url,
            'image' => $this->image,
            'category' => $this->category,
            'district' => $this->district,
            'targetGroup' => $this->targetGroup,
            'source' => $this->source,
            'status' => $this->status,
        ];
    }
}
