<?php

declare(strict_types=1);

namespace App\Feed\SourceType\BrugByen;

use App\Feed\SourceType\KkCommon\Normalize;

class QueryBuilder
{
    public const int PAGE_LIMIT = 50;

    // The venue sits one hop past the contact box, and Drupal includes only the paths it is given.
    private const string INCLUDE = 'image.file,price,contact_list.contact_list,district,categories,group,content_status';

    private const string SORT = 'scheduled_dates.value';

    /**
     * @param int[] $eventIds
     *
     * @return array<string, mixed>
     */
    public function buildEventIdsQuery(array $eventIds): array
    {
        return [
            'filter[status]' => '1',
            'include' => self::INCLUDE,
            'page[limit]' => (string) self::PAGE_LIMIT,
            'filter[ids][condition][path]' => 'drupal_internal__nid',
            'filter[ids][condition][operator]' => 'IN',
            'filter[ids][condition][value]' => array_map(strval(...), $eventIds),
        ];
    }

    /**
     * @param array<string, mixed>                                                                              $feedConfiguration
     * @param array{begin: \DateTimeImmutable, end: \DateTimeImmutable, beginTimestamp: int, endTimestamp: int} $window
     *
     * @return array<string, mixed>
     */
    public function buildQuery(array $feedConfiguration, array $window, string $host): array
    {
        // A recurring event keeps the end of its first instance, so a rule counts as current too.
        $query = [
            'filter[status]' => '1',
            'include' => self::INCLUDE,
            'page[limit]' => (string) self::PAGE_LIMIT,
            'sort' => self::SORT,
            'filter[current][group][conjunction]' => 'OR',
            'filter[upcoming][condition][path]' => 'scheduled_dates.end_value',
            'filter[upcoming][condition][operator]' => '>=',
            'filter[upcoming][condition][value]' => OccurrenceExpander::formatIso($window['begin']),
            'filter[upcoming][condition][memberOf]' => 'current',
            'filter[recurring][condition][path]' => 'scheduled_dates.rrule',
            'filter[recurring][condition][operator]' => 'IS NOT NULL',
            'filter[recurring][condition][memberOf]' => 'current',
            'filter[within][condition][path]' => 'scheduled_dates.value',
            'filter[within][condition][operator]' => '<=',
            'filter[within][condition][value]' => OccurrenceExpander::formatIso($window['end']),
        ];

        // brugbyen.kk.dk hides imported events from anonymous calls; culture-house hosts do not.
        if (0 === strcasecmp($host, ApiClient::DEFAULT_HOST)) {
            $query['filter[own][condition][path]'] = 'external_entity_source';
            $query['filter[own][condition][operator]'] = 'IS NULL';
        }

        $searchTerm = Normalize::nullableString($feedConfiguration['searchTerm'] ?? null);
        if (null !== $searchTerm) {
            $query['filter[title][condition][path]'] = 'title';
            $query['filter[title][condition][operator]'] = 'CONTAINS';
            $query['filter[title][condition][value]'] = $searchTerm;
        }

        $this->addTaxonomyFilter($query, 'district', $feedConfiguration['district'] ?? []);
        $this->addTaxonomyFilter($query, 'category', $feedConfiguration['category'] ?? []);
        $this->addTaxonomyFilter($query, 'targetGroup', $feedConfiguration['targetGroup'] ?? []);

        return $query;
    }

    /**
     * @param array<string, mixed> $query
     */
    private function addTaxonomyFilter(array &$query, string $key, mixed $values): void
    {
        if (!is_array($values) || [] === $values) {
            return;
        }

        $relPath = match ($key) {
            'district' => 'district.id',
            'category' => 'categories.id',
            'targetGroup' => 'group.id',
            default => $key.'.id',
        };

        $query[sprintf('filter[%s][group][conjunction]', $key)] = 'OR';

        $index = 0;
        foreach ($values as $value) {
            $id = is_array($value) ? ($value['value'] ?? $value['id'] ?? null) : $value;
            if (null === $id || '' === (string) $id) {
                continue;
            }
            $memberKey = sprintf('filter[%s-%d][condition]', $key, $index);
            $query[$memberKey.'[path]'] = $relPath;
            $query[$memberKey.'[operator]'] = '=';
            $query[$memberKey.'[value]'] = (string) $id;
            $query[$memberKey.'[memberOf]'] = $key;
            ++$index;
        }
    }
}
