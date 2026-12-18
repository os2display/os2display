<?php

declare(strict_types=1);

namespace App\Tests\Feed;

/**
 * Loads recorded BrugByen JSON:API responses and exposes the fixed "now" /
 * feed configuration used by BrugByenFeedTypeTest.
 *
 * The recorded fixtures live in tests/fixtures/kk-event/ and are real captures,
 * pinned by nid and trimmed by a capture script.
 * The test passes a fixed "now" — the capture date — so the past-drop and
 * occurrence-expansion behaviour is deterministic regardless of when the
 * suite actually runs.
 */
class BrugByenFeedTypeData
{
    public const string HOST = 'https://brugbyen.kk.dk';
    public const string SOURCE = 'BrugByen';

    /** Fixed "now" for deterministic mapping: the capture date, 2026-09-01 00:00 CEST. */
    public const string NOW = '2026-09-01T00:00:00+02:00';

    /** @var array<string, mixed> recorded /api/event response */
    public array $eventsDocument;

    /** @var array<string, mixed> the same events as eventsDocument, but `data` an object with gapped keys, as Drupal answers when it withholds rows */
    public array $eventsDocumentObjectShaped;

    /** A culture house's own kkevent_site: same API, `event` data type, site-relative image urls. */
    public const string HOUSE_HOST = 'https://huset.kk.dk';

    /** Fixed "now" for the house page: its capture date, 2026-10-01 00:00 CEST. */
    public const string HOUSE_NOW = '2026-10-01T00:00:00+02:00';

    /** @var array<string, mixed> recorded https://huset.kk.dk/api/event page (3 events) */
    public array $houseEventsDocument;

    /** @var array<string, mixed> empty /api/event response (no future events) */
    public array $emptyDocument;

    /** @var array<string, mixed> district taxonomy response */
    public array $districtOptions;

    /** @var array<string, mixed> events_category taxonomy response */
    public array $categoryOptions;

    /** @var array<string, mixed> events_targetgroup taxonomy response */
    public array $targetGroupOptions;

    public \DateTimeImmutable $now;

    /** @var array<string, mixed> default feed (slide) configuration */
    public array $feedConfiguration = [
        'daysAhead' => 30,
        'maxItems' => 10,
        'maxOccurrencesPerEvent' => 1,
        'onlyWithImage' => false,
    ];

    public function __construct()
    {
        $this->eventsDocument = $this->loadJson('brugbyen-events.json');
        $this->eventsDocumentObjectShaped = $this->eventsDocument;
        $gappedKeys = [0, 1, 3, 11, 15, 21];
        $this->eventsDocumentObjectShaped['data'] = array_combine(
            array_slice($gappedKeys, 0, count($this->eventsDocument['data'])),
            $this->eventsDocument['data'],
        );
        $this->eventsDocumentObjectShaped['meta'] = ['count' => 1047];

        $this->houseEventsDocument = $this->loadJson('house-events.json');
        $this->emptyDocument = $this->loadJson('brugbyen-events-empty.json');
        $this->districtOptions = $this->loadJson('brugbyen-taxonomy-district.json');
        $this->categoryOptions = $this->loadJson('brugbyen-taxonomy-category.json');
        $this->targetGroupOptions = $this->loadJson('brugbyen-taxonomy-targetgroup.json');

        $this->now = new \DateTimeImmutable(self::NOW, new \DateTimeZone('Europe/Copenhagen'));
    }

    /**
     * A synthetic JSON:API page of $count single-date events, nids from $firstNid,
     * each starting one hour after the previous (the first one hour after "now").
     *
     * @return array<string, mixed>
     */
    public function syntheticEventsPage(int $firstNid, int $count, ?string $nextHref = null): array
    {
        $data = [];
        for ($i = 0; $i < $count; ++$i) {
            $nid = $firstNid + $i;
            $start = $this->now->add(new \DateInterval(sprintf('PT%dH', $nid)));
            $data[] = [
                'type' => 'node--event',
                'id' => sprintf('00000000-0000-0000-0000-%012d', $nid),
                'attributes' => [
                    'drupal_internal__nid' => $nid,
                    'title' => 'Event '.$nid,
                    'scheduled_dates' => [[
                        'value' => $start->format(\DateTimeInterface::ATOM),
                        'end_value' => $start->add(new \DateInterval('PT1H'))->format(\DateTimeInterface::ATOM),
                        'timezone' => 'Europe/Copenhagen',
                    ]],
                ],
                'relationships' => [],
            ];
        }

        $document = ['data' => $data, 'included' => []];
        if (null !== $nextHref) {
            $document['links']['next'] = ['href' => $nextHref];
        }

        return $document;
    }

    /**
     * @return array<string, mixed>
     */
    private function loadJson(string $filename): array
    {
        $path = __DIR__.'/../fixtures/kk-event/'.$filename;
        $contents = file_get_contents($path);
        if (false === $contents) {
            throw new \RuntimeException(sprintf('Could not load fixture %s', $path));
        }

        /** @var array<string, mixed> $decoded */
        $decoded = json_decode($contents, true, 512, JSON_THROW_ON_ERROR);

        return $decoded;
    }
}
