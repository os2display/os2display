<?php

declare(strict_types=1);

namespace App\Feed\SourceType\BrugByen;

use App\Feed\OutputModel\Event\EventItem;
use App\Feed\OutputModel\Event\Place;
use App\Feed\OutputModel\Event\Price;
use App\Feed\SourceType\KkCommon\Normalize;
use App\Feed\SourceType\KkCommon\PriceFormatter;
use Psr\Log\LoggerInterface;

/**
 * Maps a decoded BrugByen JSON:API document to EventItem rows, without I/O.
 */
class EventMapper
{
    /** Slide configuration is clamped to these bounds, never rejected. */
    private const int MIN_MAX_ITEMS = 1;
    private const int MAX_MAX_ITEMS = 100;
    private const int MIN_DAYS_AHEAD = 0;
    private const int MAX_DAYS_AHEAD = 365;
    private const int MIN_MAX_OCCURRENCES = 1;
    private const int MAX_MAX_OCCURRENCES = 20;

    public function __construct(
        private readonly OccurrenceExpander $expander,
        private readonly PriceFormatter $priceFormatter,
        private readonly LoggerInterface $feedLogger,
    ) {}

    /**
     * @param array<string, mixed> $document
     * @param array<string, mixed> $feedConfiguration
     *
     * @return EventItem[]
     */
    public function mapEvents(array $document, string $host, array $feedConfiguration, string $source, ?\DateTimeImmutable $now = null): array
    {
        $included = $this->indexIncluded(is_array($document['included'] ?? null) ? $document['included'] : []);
        $maxOccurrences = self::maxOccurrences($feedConfiguration);
        $onlyWithImage = (bool) ($feedConfiguration['onlyWithImage'] ?? false);
        $maxItems = self::maxItems($feedConfiguration);

        $window = OccurrenceExpander::window(self::daysAhead($feedConfiguration), $now);

        $items = [];

        // Drupal withholding rows leaves `data` an object with gapped keys.
        $data = $document['data'] ?? [];
        $pickedIds = self::eventIds($feedConfiguration);
        foreach (is_array($data) ? array_values($data) : [] as $event) {
            $malformed = $this->malformedField($event);
            if (null !== $malformed) {
                $this->feedLogger->warning('BrugByen ApiClient: skipping event {nid}: {field} is not a list', [
                    'nid' => $this->eventNidForLog($event),
                    'field' => $malformed,
                ]);

                continue;
            }
            // Safety net for a source that ignores the IN filter.
            if ([] !== $pickedIds && !in_array((int) ($event['attributes']['drupal_internal__nid'] ?? 0), $pickedIds, true)) {
                continue;
            }
            $eventItems = $this->mapEvent($event, $included, $host, $source, $maxOccurrences, $window);
            foreach ($eventItems as $item) {
                if ($onlyWithImage && null === $item->image) {
                    continue;
                }
                $items[] = $item;
            }
        }

        if ([] !== $pickedIds) {
            return self::orderByPicked($items, $pickedIds);
        }

        return self::sortAndCap($items, $maxItems);
    }

    private function malformedField(mixed $event): ?string
    {
        if (!is_array($event)) {
            return 'data';
        }

        $attributes = $event['attributes'] ?? [];
        if (!is_array($attributes)) {
            return 'attributes';
        }
        if (array_key_exists('scheduled_dates', $attributes) && !is_array($attributes['scheduled_dates'])) {
            return 'scheduled_dates';
        }
        if (array_key_exists('relationships', $event) && !is_array($event['relationships'])) {
            return 'relationships';
        }

        return null;
    }

    private function eventNidForLog(mixed $event): string
    {
        $nid = is_array($event) && is_array($event['attributes'] ?? null) ? ($event['attributes']['drupal_internal__nid'] ?? null) : null;

        return is_int($nid) || is_string($nid) ? (string) $nid : 'unknown';
    }

    /**
     * @param array<string, mixed> $configuration
     */
    public static function maxItems(array $configuration): int
    {
        return Normalize::intConfig($configuration, 'maxItems', 10, self::MIN_MAX_ITEMS, self::MAX_MAX_ITEMS);
    }

    /**
     * @param array<string, mixed> $configuration
     */
    public static function daysAhead(array $configuration): int
    {
        return Normalize::intConfig($configuration, 'daysAhead', 30, self::MIN_DAYS_AHEAD, self::MAX_DAYS_AHEAD);
    }

    /**
     * @param array<string, mixed> $configuration
     */
    private static function maxOccurrences(array $configuration): int
    {
        return Normalize::intConfig($configuration, 'maxOccurrencesPerEvent', 1, self::MIN_MAX_OCCURRENCES, self::MAX_MAX_OCCURRENCES);
    }

    /**
     * @param array<string, mixed> $feedConfiguration
     *
     * @return int[]
     */
    public static function eventIds(array $feedConfiguration): array
    {
        $raw = $feedConfiguration['eventIds'] ?? null;
        if (!is_array($raw)) {
            return [];
        }

        $ids = [];
        foreach ($raw as $value) {
            if (is_array($value)) {
                $value = $value['value'] ?? $value['id'] ?? null;
            }
            if (is_int($value)) {
                $id = $value;
            } elseif (is_string($value) && 1 === preg_match('/^\s*\d+\s*$/', $value)) {
                $id = (int) trim($value);
            } else {
                continue;
            }
            if ($id > 0 && !in_array($id, $ids, true)) {
                $ids[] = $id;
            }
        }

        return $ids;
    }

    /**
     * @param EventItem[] $items
     * @param int[]       $eventIds
     *
     * @return EventItem[]
     */
    public static function orderByPicked(array $items, array $eventIds): array
    {
        $position = array_flip($eventIds);
        $rank = static function (EventItem $item) use ($position): int {
            if (1 === preg_match('/^brugbyen-(\d+)/', $item->id, $matches)) {
                return $position[(int) $matches[1]] ?? PHP_INT_MAX;
            }

            return PHP_INT_MAX;
        };

        usort($items, static fn (EventItem $a, EventItem $b): int => [$rank($a), self::startTimestamp($a)] <=> [$rank($b), self::startTimestamp($b)]);

        return $items;
    }

    /**
     * @param EventItem[] $items
     *
     * @return EventItem[]
     */
    public static function sortAndCap(array $items, int $maxItems): array
    {
        usort($items, static fn (EventItem $a, EventItem $b): int => self::startTimestamp($a) <=> self::startTimestamp($b));

        if (count($items) > $maxItems) {
            return array_slice($items, 0, $maxItems);
        }

        return $items;
    }

    private static function startTimestamp(EventItem $item): int
    {
        return new \DateTimeImmutable((string) $item->startDate)->getTimestamp();
    }

    /**
     * @param array<string, mixed>     $event
     * @param array<string, array<string, mixed>> $included
     * @param array{begin: \DateTimeImmutable, end: \DateTimeImmutable, beginTimestamp: int, endTimestamp: int} $window
     *
     * @return EventItem[]
     */
    private function mapEvent(array $event, array $included, string $host, string $source, int $maxOccurrences, array $window): array
    {
        $attributes = $event['attributes'] ?? [];
        $relationships = $event['relationships'] ?? [];

        $nid = $attributes['drupal_internal__nid'] ?? null;
        if (null === $nid) {
            return [];
        }
        $eventNid = (string) $nid;

        $title = Normalize::nullableString($attributes['title'] ?? null);
        if (null === $title) {
            return [];
        }

        // A cancelled event is not shown anywhere: filtered, picked or in the picker.
        $status = $this->resolveTaxonomyName($relationships, 'content_status', $included, false);
        if (null !== $status && 0 === strcasecmp($status, 'Aflyst')) {
            return [];
        }

        $occurrences = $this->expander->expand($attributes['scheduled_dates'] ?? [], $maxOccurrences, $window, $eventNid);
        if ([] === $occurrences) {
            return [];
        }

        $teaser = Normalize::nullableString($attributes['teaser'] ?? null);
        $bodyHtml = $this->bodyHtml($attributes);
        $description = $teaser ?? (null !== $bodyHtml ? $this->plainText($bodyHtml) : null);

        // `path` is a URL string; `external_url` is a Drupal link field.
        $url = Normalize::nullableString($attributes['path'] ?? null) ?? $this->linkUri($attributes['external_url'] ?? null);
        $image = $this->resolveImage($relationships, $included, $host);
        $place = $this->resolvePlace($relationships, $included);
        $price = $this->resolvePrice($relationships, $included);
        $category = $this->resolveTaxonomyName($relationships, 'categories', $included, true);
        $district = $this->resolveTaxonomyName($relationships, 'district', $included, false);
        $targetGroup = $this->resolveTaxonomyName($relationships, 'group', $included, true);

        $idBase = 'brugbyen-'.$nid;
        $items = [];
        $index = 0;

        foreach ($occurrences as $occurrence) {
            ++$index;
            $id = 1 === $index ? $idBase : $idBase.'-'.$index;

            $items[] = new EventItem(
                id: $id,
                title: $title,
                description: $description,
                descriptionHtml: $bodyHtml,
                startDate: OccurrenceExpander::formatIso($occurrence['start']),
                endDate: null === $occurrence['end'] ? null : OccurrenceExpander::formatIso($occurrence['end']),
                allDay: $occurrence['allDay'],
                place: $place,
                price: $price,
                url: $url,
                image: $image,
                category: $category,
                district: $district,
                targetGroup: $targetGroup,
                source: $source,
                status: $status,
            );
        }

        return $items;
    }

    /**
     * @param array<string, mixed> $relationships
     * @param array<string, array<string, mixed>> $included
     */
    private function resolveImage(array $relationships, array $included, string $host): ?string
    {
        $media = $this->resolveOne($relationships, 'image', $included);
        if (null === $media) {
            return null;
        }

        $file = $this->resolveOne($media['relationships'] ?? [], 'file', $included);
        if (null === $file) {
            return null;
        }

        $url = $file['attributes']['uri']['url'] ?? null;
        $url = Normalize::nullableString(is_string($url) ? $url : null);
        if (null === $url) {
            return null;
        }

        return rtrim($host, '/').$url;
    }

    /**
     * @param array<string, mixed> $relationships
     * @param array<string, array<string, mixed>> $included
     */
    private function resolvePlace(array $relationships, array $included): ?Place
    {
        $contactBoxes = $this->resolveMany($relationships, 'contact_list', $included);
        $contactBox = $contactBoxes[0] ?? null;
        if (null === $contactBox) {
            return null;
        }

        // contact_box -> contact_list[] -> contact_information
        $contactList = $contactBox['attributes']['contact_list'] ?? null;
        if (!is_array($contactList) || [] === $contactList) {
            $contactListRefs = $this->resolveMany($contactBox['relationships'] ?? [], 'contact_list', $included);
            $firstContact = $contactListRefs[0] ?? null;
        } else {
            $firstRef = $contactList[0] ?? null;
            $firstContact = null;
            if (is_array($firstRef) && isset($firstRef['type'], $firstRef['id'])) {
                $firstContact = $included[$firstRef['type'].':'.$firstRef['id']] ?? null;
            }
        }

        if (null === $firstContact) {
            return null;
        }

        $contact = $firstContact['attributes']['contact'] ?? null;
        if (!is_array($contact)) {
            return null;
        }

        // Shown as "name, specific_place", as brugbyen.kk.dk does.
        $name = Normalize::nullableString($contact['name'] ?? null);
        $specificPlace = Normalize::nullableString($contact['specific_place'] ?? null);
        if (null !== $specificPlace && (null === $name || 0 !== strcasecmp($name, $specificPlace))) {
            $name = null === $name ? $specificPlace : $name.', '.$specificPlace;
        }

        return new Place(
            name: $name,
            streetAddress: Normalize::nullableString($contact['address_line1'] ?? null),
            postalCode: Normalize::nullableString($contact['postal_code'] ?? null),
            city: Normalize::nullableString($contact['city'] ?? null),
            phone: Normalize::nullableString($contact['phone'] ?? null),
        );
    }

    /**
     * @param array<string, mixed> $relationships
     * @param array<string, array<string, mixed>> $included
     */
    private function resolvePrice(array $relationships, array $included): ?Price
    {
        $priceParagraph = $this->resolveOne($relationships, 'price', $included);
        if (null === $priceParagraph) {
            return null;
        }

        $attributes = $priceParagraph['attributes'] ?? [];
        $priceType = $attributes['price_type'] ?? null;
        $free = 'free' === $priceType;
        $registration = (bool) ($attributes['registration'] ?? false);

        return new Price(
            free: $free,
            text: $this->priceFormatter->text($attributes, $free, $registration),
            url: $this->linkUri($attributes['link'] ?? null),
        );
    }

    private function linkUri(mixed $link): ?string
    {
        if (is_array($link)) {
            $link = $link['uri'] ?? null;
        }

        return Normalize::nullableString($link);
    }

    /**
     * @param array<string, mixed> $relationships
     * @param array<string, array<string, mixed>> $included
     */
    private function resolveTaxonomyName(array $relationships, string $relName, array $included, bool $many): ?string
    {
        if ($many) {
            $terms = $this->resolveMany($relationships, $relName, $included);
            $first = $terms[0] ?? null;
        } else {
            $first = $this->resolveOne($relationships, $relName, $included);
        }

        if (null === $first) {
            return null;
        }

        return Normalize::nullableString($first['attributes']['name'] ?? null);
    }

    /**
     * @param array<string, mixed> $relationships
     * @param array<string, array<string, mixed>> $included
     *
     * @return array<int, array<string, mixed>>
     */
    private function resolveMany(array $relationships, string $relName, array $included): array
    {
        $data = $relationships[$relName]['data'] ?? null;
        if (!is_array($data)) {
            return [];
        }

        if (isset($data['type'], $data['id'])) {
            $resolved = $included[$data['type'].':'.$data['id']] ?? null;

            return null === $resolved ? [] : [$resolved];
        }

        $result = [];
        foreach ($data as $ref) {
            if (is_array($ref) && isset($ref['type'], $ref['id'])) {
                $resolved = $included[$ref['type'].':'.$ref['id']] ?? null;
                if (null !== $resolved) {
                    $result[] = $resolved;
                }
            }
        }

        return $result;
    }

    /**
     * @param array<string, mixed> $relationships
     * @param array<string, array<string, mixed>> $included
     *
     * @return array<string, mixed>|null
     */
    private function resolveOne(array $relationships, string $relName, array $included): ?array
    {
        $data = $relationships[$relName]['data'] ?? null;
        if (!is_array($data) || !isset($data['type'], $data['id'])) {
            return null;
        }

        return $included[$data['type'].':'.$data['id']] ?? null;
    }

    /**
     * @param array<string, mixed> $attributes
     */
    private function bodyHtml(array $attributes): ?string
    {
        $body = $attributes['body'] ?? null;

        if (is_string($body)) {
            return Normalize::nullableString($body);
        }

        if (is_array($body)) {
            // `processed` has run through Drupal's text format; `value` is raw.
            return Normalize::nullableString($body['processed'] ?? $body['value'] ?? null);
        }

        return null;
    }

    private function plainText(string $html): ?string
    {
        $text = preg_replace('~<br\s*/?>|</(?:p|div|li|h[1-6])>~i', ' ', $html) ?? $html;
        $text = html_entity_decode(strip_tags($text), ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $text = str_replace("\u{00A0}", ' ', $text);
        $text = preg_replace('/\s+/u', ' ', $text) ?? $text;

        return Normalize::nullableString(trim($text));
    }

    /**
     * @param array<int, array<string, mixed>> $included
     *
     * @return array<string, array<string, mixed>>
     */
    private function indexIncluded(array $included): array
    {
        $index = [];
        foreach ($included as $entry) {
            if (isset($entry['type'], $entry['id'])) {
                $index[$entry['type'].':'.$entry['id']] = $entry;
            }
        }

        return $index;
    }
}
