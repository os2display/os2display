<?php

declare(strict_types=1);

namespace App\Feed\SourceType\KkBibliotek;

use App\Entity\Tenant\FeedSource;
use App\Feed\OutputModel\ConfigOption;
use App\Feed\OutputModel\Event\EventItem;
use App\Feed\OutputModel\Event\Place;
use App\Feed\OutputModel\Event\Price;
use App\Feed\SourceType\KkCommon\EventHostPolicy;
use App\Feed\SourceType\KkCommon\EventTimezone;
use App\Feed\SourceType\KkCommon\HttpFetcher;
use App\Feed\SourceType\KkCommon\HttpFetcherFactory;
use App\Feed\SourceType\KkCommon\Normalize;
use App\Feed\SourceType\KkCommon\PriceFormatter;
use Psr\Log\LoggerInterface;
use Symfony\Contracts\HttpClient\HttpClientInterface;

/**
 * Københavns Biblioteker (https://bibliotek.kk.dk/api/v1/events) client. The open API
 * returns every event in one array with no filtering or pagination, so filtering is done here.
 */
class ApiClient
{
    final public const string DEFAULT_HOST = 'https://bibliotek.kk.dk';
    final public const string DEFAULT_API_PATH = '/api/v1/events';
    private const string DEFAULT_SOURCE_LABEL = 'KK Bibliotek';
    final public const string ID_PREFIX = 'bibliotek-';

    /** Option lists derivable from the payload, name => payload field. */
    final public const array OPTION_FIELDS = [
        'branch' => 'branches',
        'category' => 'categories',
        'audience' => 'audiences',
        'screenName' => 'screen_names',
    ];

    private const string STATE_OCCURRED = 'Occurred';

    /** Slide configuration is clamped to these bounds, never rejected. */
    private const int MIN_MAX_ITEMS = 1;
    private const int MAX_MAX_ITEMS = 100;
    private const int MIN_DAYS_AHEAD = 0;
    private const int MAX_DAYS_AHEAD = 365;

    /** The only fields read; trimming the ~3 MB payload keeps the cached copy small. */
    private const array KEEP_FIELDS = [
        'uuid', 'title', 'description', 'body', 'url', 'image', 'state', 'all_day',
        'date_time', 'branches', 'address', 'categories', 'audiences',
        'ticket_categories', 'external_data', 'screen_names',
    ];

    private readonly HttpFetcher $fetcher;

    public function __construct(
        HttpClientInterface $client,
        LoggerInterface $feedLogger,
        private readonly EventHostPolicy $hostPolicy,
        int|float|string|null $timeout = null,
        int|float|string|null $maxDuration = null,
        ?HttpFetcherFactory $fetcherFactory = null,
    ) {
        // Null builds the factory from the arguments above, so a test can construct the client by hand.
        $fetcherFactory ??= new HttpFetcherFactory($client, $feedLogger, $hostPolicy, $timeout, $maxDuration);
        $this->fetcher = $fetcherFactory->create(KkBibliotekException::class, 'KK Bibliotek');
    }

    /**
     * @return list<array<string, mixed>>
     *
     * @throws KkBibliotekException on any transport, HTTP or decoding failure
     */
    public function fetchEvents(FeedSource $feedSource): array
    {
        $secrets = new SecretsDTO($feedSource, $this->hostPolicy);
        $url = $secrets->host.$secrets->apiPath;

        try {
            $decoded = $this->fetcher->fetchJson($url);
        } catch (\Throwable $throwable) {
            throw new KkBibliotekException(sprintf('Could not fetch %s: %s', $url, $throwable->getMessage()), 0, $throwable);
        }

        if (!is_array($decoded) || !array_is_list($decoded)) {
            throw new KkBibliotekException(sprintf('Expected a JSON array from %s, got %s', $url, get_debug_type($decoded)));
        }

        $events = [];
        foreach ($decoded as $row) {
            if (is_array($row)) {
                $events[] = array_intersect_key($row, array_flip(self::KEEP_FIELDS));
            }
        }

        return $events;
    }

    /** The feed source title, used as {@see EventItem::$source}. */
    public static function sourceLabel(?FeedSource $feedSource): string
    {
        return Normalize::nullableString($feedSource?->getTitle()) ?? self::DEFAULT_SOURCE_LABEL;
    }

    /**
     * Map, filter, sort and cap a payload; "Occurred" and ended rows are dropped.
     *
     * @param array<int, mixed>    $events
     * @param array<string, mixed> $config
     *
     * @return EventItem[]
     */
    public function mapEvents(array $events, array $config, string $source, \DateTimeImmutable $now): array
    {
        $zone = new \DateTimeZone(EventTimezone::NAME);
        $now = $now->setTimezone($zone);
        $daysAhead = Normalize::intConfig($config, 'daysAhead', 30, self::MIN_DAYS_AHEAD, self::MAX_DAYS_AHEAD);
        $maxItems = Normalize::intConfig($config, 'maxItems', 10, self::MIN_MAX_ITEMS, self::MAX_MAX_ITEMS);
        $horizon = $now->modify(sprintf('+%d days', $daysAhead));
        $searchTerm = Normalize::nullableString($config['searchTerm'] ?? null);
        $onlyWithImage = filter_var($config['onlyWithImage'] ?? false, FILTER_VALIDATE_BOOLEAN);

        $matched = [];
        foreach ($events as $event) {
            if (!is_array($event)) {
                continue;
            }

            $uuid = Normalize::nullableString($event['uuid'] ?? null);
            $title = Normalize::nullableString($event['title'] ?? null);
            $start = self::parseDate($event['date_time']['start'] ?? null, $zone);
            if (null === $uuid || null === $title || null === $start) {
                continue;
            }
            $end = self::parseDate($event['date_time']['end'] ?? null, $zone);

            if (self::STATE_OCCURRED === ($event['state'] ?? null)) {
                continue;
            }
            if (($end ?? $start) < $now || $start > $horizon) {
                continue;
            }

            foreach (self::OPTION_FIELDS as $key => $field) {
                $wanted = self::stringList($config[$key] ?? null);
                if ([] !== $wanted && [] === array_intersect($wanted, self::stringList($event[$field] ?? null))) {
                    continue 2;
                }
            }

            if (null !== $searchTerm && false === mb_stripos($title, $searchTerm)) {
                continue;
            }

            $image = Normalize::nullableString($event['image']['url'] ?? null);
            if ($onlyWithImage && null === $image) {
                continue;
            }

            $branch = Normalize::nullableString($event['branches'][0] ?? null);
            $matched[] = [
                'start' => $start,
                'item' => new EventItem(
                    id: self::ID_PREFIX.$uuid,
                    title: $title,
                    description: Normalize::nullableString($event['description'] ?? null),
                    descriptionHtml: Normalize::nullableString($event['body'] ?? null),
                    startDate: $start->format('c'),
                    endDate: $end?->format('c'),
                    allDay: isset($event['all_day']) ? (bool) $event['all_day'] : null,
                    place: self::mapPlace($branch, $event['address'] ?? null),
                    price: self::mapPrice($event['ticket_categories'] ?? null, Normalize::nullableString($event['external_data']['url'] ?? null)),
                    url: Normalize::nullableString($event['url'] ?? null),
                    image: $image,
                    category: Normalize::nullableString($event['categories'][0] ?? null),
                    district: $branch,
                    targetGroup: Normalize::nullableString($event['audiences'][0] ?? null),
                    source: Normalize::nullableString($source),
                ),
            ];
        }

        usort($matched, static fn (array $a, array $b): int => [$a['start']->getTimestamp(), $a['item']->id] <=> [$b['start']->getTimestamp(), $b['item']->id]);

        return array_slice(array_column($matched, 'item'), 0, $maxItems);
    }

    /**
     * @param array<int, mixed> $events
     *
     * @return ConfigOption[] sorted alphabetically, ignoring "Occurred" rows; empty for an unknown name
     */
    public function buildOptions(array $events, string $name): array
    {
        $field = self::OPTION_FIELDS[$name] ?? null;
        if (null === $field) {
            return [];
        }

        $values = [];
        foreach ($events as $event) {
            if (!is_array($event) || self::STATE_OCCURRED === ($event['state'] ?? null)) {
                continue;
            }
            foreach (self::stringList($event[$field] ?? null) as $value) {
                $values[$value] = true;
            }
        }

        $values = array_map(strval(...), array_keys($values));
        sort($values, SORT_NATURAL | SORT_FLAG_CASE);

        return array_map(static fn (string $value): ConfigOption => new ConfigOption($value, $value, $value), $values);
    }

    private static function mapPlace(?string $name, mixed $address): ?Place
    {
        $address = is_array($address) ? $address : [];
        $zip = $address['zip_code'] ?? null;

        $place = new Place(
            name: $name,
            streetAddress: Normalize::nullableString($address['street'] ?? null),
            postalCode: is_int($zip) || is_string($zip) ? Normalize::nullableString((string) $zip) : null,
            city: Normalize::nullableString($address['city'] ?? null),
            phone: null,
        );

        return null === $place->name && null === $place->streetAddress && null === $place->postalCode && null === $place->city ? null : $place;
    }

    private static function mapPrice(mixed $ticketCategories, ?string $url): ?Price
    {
        if (!is_array($ticketCategories)) {
            return null;
        }

        $values = [];
        foreach ($ticketCategories as $category) {
            $value = is_array($category) ? ($category['price']['value'] ?? null) : null;
            if (is_int($value) || is_float($value) || (is_string($value) && is_numeric($value))) {
                $values[] = (float) $value;
            }
        }
        if ([] === $values) {
            return null;
        }

        $min = min($values);
        $max = max($values);
        if (0.0 === $max) {
            return new Price(true, 'Gratis', $url);
        }

        return new Price(false, PriceFormatter::range($min, $max), $url);
    }

    private static function parseDate(mixed $value, \DateTimeZone $zone): ?\DateTimeImmutable
    {
        if (!is_string($value) || '' === trim($value)) {
            return null;
        }

        try {
            return new \DateTimeImmutable($value)->setTimezone($zone);
        } catch (\Throwable) { // @phpstan-ignore logging.silentCatch (an unparsable date is treated as no date; the caller drops the row)
            return null;
        }
    }

    /**
     * @return list<string>
     */
    private static function stringList(mixed $value): array
    {
        $value = is_array($value) ? $value : [$value];
        $list = [];
        foreach ($value as $entry) {
            $entry = Normalize::nullableString($entry);
            if (null !== $entry) {
                $list[] = $entry;
            }
        }

        return $list;
    }
}
