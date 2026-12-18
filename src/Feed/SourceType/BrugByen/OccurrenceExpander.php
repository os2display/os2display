<?php

declare(strict_types=1);

namespace App\Feed\SourceType\BrugByen;

use App\Feed\SourceType\KkCommon\EventTimezone;
use App\Feed\SourceType\KkCommon\Normalize;
use Psr\Log\LoggerInterface;
use RRule\RRule;
use RRule\RSet;

/**
 * Expands `scheduled_dates[]` (with rrule and EXDATE) to future occurrences.
 */
class OccurrenceExpander
{
    public function __construct(
        private readonly LoggerInterface $feedLogger,
    ) {}

    /**
     * @return array{begin: \DateTimeImmutable, end: \DateTimeImmutable, beginTimestamp: int, endTimestamp: int}
     */
    public static function window(int $daysAhead, ?\DateTimeImmutable $now = null): array
    {
        $begin = $now ?? new \DateTimeImmutable('now', new \DateTimeZone(EventTimezone::NAME));
        $end = $begin->add(new \DateInterval(sprintf('P%dD', max(0, $daysAhead))));

        return [
            'begin' => $begin,
            'end' => $end,
            'beginTimestamp' => $begin->getTimestamp(),
            'endTimestamp' => $end->getTimestamp(),
        ];
    }

    public static function formatIso(\DateTimeInterface $date): string
    {
        return \DateTimeImmutable::createFromInterface($date)
            ->setTimezone(new \DateTimeZone(EventTimezone::NAME))
            ->format('Y-m-d\TH:i:sP');
    }

    /**
     * The occurrences inside the window, soonest first, at most $maxOccurrences.
     *
     * @param array<string, mixed> $scheduledDates
     * @param array{begin: \DateTimeImmutable, end: \DateTimeImmutable, beginTimestamp: int, endTimestamp: int} $window
     *
     * @return array<int, array{start: \DateTimeImmutable, end: ?\DateTimeImmutable, allDay: bool}>
     */
    public function expand(array $scheduledDates, int $maxOccurrences, array $window, string $eventNid): array
    {
        if ([] === $scheduledDates || $maxOccurrences < 1) {
            return [];
        }

        $occurrences = [];

        foreach ($scheduledDates as $entry) {
            if (count($occurrences) >= $maxOccurrences) {
                break;
            }

            $value = $entry['value'] ?? null;
            if (!is_string($value) || '' === trim($value)) {
                continue;
            }

            $endValue = $entry['end_value'] ?? null;
            $endValueStr = (is_string($endValue) && '' !== trim($endValue)) ? $endValue : null;
            $rrule = $entry['rrule'] ?? null;
            $zone = $this->entryZone($entry['timezone'] ?? null, $eventNid);

            try {
                $start = $this->parseDateTime($value, $zone);
            } catch (\Throwable $throwable) {
                // An unparseable start hides the event everywhere, so say so.
                $this->feedLogger->warning('BrugByen ApiClient: could not parse start date {value} for event {nid}: {message}', [
                    'value' => $value,
                    'nid' => $eventNid,
                    'message' => $throwable->getMessage(),
                    'exception' => $throwable,
                ]);

                continue;
            }

            $durationSeconds = null;
            if (null !== $endValueStr) {
                try {
                    $end = $this->parseDateTime($endValueStr, $zone);
                    $durationSeconds = $end->getTimestamp() - $start->getTimestamp();
                } catch (\Throwable $throwable) {
                    $this->feedLogger->warning('BrugByen ApiClient: could not parse end date {value} for event {nid}: {message}', [
                        'value' => $endValueStr,
                        'nid' => $eventNid,
                        'message' => $throwable->getMessage(),
                        'exception' => $throwable,
                    ]);

                    $durationSeconds = null;
                }
            }

            if (is_string($rrule) && '' !== trim($rrule)) {
                $this->expandRrule($rrule, $start, $zone, $durationSeconds, $window, $maxOccurrences, $eventNid, $occurrences);
            } else {
                $occurrence = $this->buildOccurrence($start, $endValueStr, $zone, $durationSeconds, $eventNid);
                $this->appendOccurrence($occurrences, $occurrence, $window);
            }
        }

        usort($occurrences, static fn (array $a, array $b): int => $a['start']->getTimestamp() <=> $b['start']->getTimestamp());

        return array_slice($occurrences, 0, $maxOccurrences);
    }

    /**
     * @param array{begin: \DateTimeImmutable, end: \DateTimeImmutable, beginTimestamp: int, endTimestamp: int} $window
     * @param array<int, array{start: \DateTimeImmutable, end: ?\DateTimeImmutable, allDay: bool}> $occurrences
     */
    private function expandRrule(
        string $rruleStr,
        \DateTimeImmutable $dtstart,
        \DateTimeZone $zone,
        ?int $durationSeconds,
        array $window,
        int $maxOccurrences,
        string $eventNid,
        array &$occurrences,
    ): void {
        try {
            // A fixed offset would carry through every instance; the named zone follows DST.
            $dtstart = $dtstart->setTimezone($zone);

            // `rrule` may hold an EXDATE line after the RRULE line, which only RSet parses.
            $rule = str_contains($rruleStr, "\n")
                ? new RSet($rruleStr, $dtstart)
                : new RRule($rruleStr, $dtstart);
        } catch (\Throwable $throwable) {
            $this->feedLogger->warning('BrugByen ApiClient: could not parse rrule {rrule} for event {nid}: {message}', [
                'rrule' => $rruleStr,
                'nid' => $eventNid,
                'message' => $throwable->getMessage(),
                'exception' => $throwable,
            ]);

            return;
        }

        $candidates = $rule->getOccurrencesBetween($window['begin'], $window['end'], $maxOccurrences);

        foreach ($candidates as $candidate) {
            if (count($occurrences) >= $maxOccurrences) {
                break;
            }

            $occurrence = $this->buildOccurrence($candidate, null, $zone, $durationSeconds, $eventNid);
            $this->appendOccurrence($occurrences, $occurrence, $window);
        }
    }

    /**
     * Each instance of a series is also stored as an entry with the same rrule, so the start is the identity.
     *
     * @param array<int, array{start: \DateTimeImmutable, end: ?\DateTimeImmutable, allDay: bool}> $occurrences
     * @param array{start: \DateTimeImmutable, end: ?\DateTimeImmutable, allDay: bool}             $occurrence
     * @param array{begin: \DateTimeImmutable, end: \DateTimeImmutable, beginTimestamp: int, endTimestamp: int} $window
     */
    private function appendOccurrence(array &$occurrences, array $occurrence, array $window): void
    {
        if (!$this->isOccurrenceRelevant($occurrence, $window)) {
            return;
        }

        $start = $occurrence['start']->getTimestamp();
        foreach ($occurrences as $existing) {
            if ($existing['start']->getTimestamp() === $start) {
                return;
            }
        }

        $occurrences[] = $occurrence;
    }

    /**
     * @return array{start: \DateTimeImmutable, end: ?\DateTimeImmutable, allDay: bool}
     */
    private function buildOccurrence(\DateTimeInterface $start, ?string $endValueStr, \DateTimeZone $zone, ?int $durationSeconds, string $eventNid): array
    {
        if (!$start instanceof \DateTimeImmutable) {
            $start = \DateTimeImmutable::createFromInterface($start);
        }

        if (null !== $endValueStr) {
            try {
                $end = $this->parseDateTime($endValueStr, $zone);
            } catch (\Throwable $throwable) {
                $this->feedLogger->warning('BrugByen ApiClient: could not parse end date {value} for event {nid}: {message}', [
                    'value' => $endValueStr,
                    'nid' => $eventNid,
                    'message' => $throwable->getMessage(),
                    'exception' => $throwable,
                ]);

                $end = null;
            }
        } elseif (null !== $durationSeconds) {
            $end = $start->modify(sprintf('+%d seconds', max(0, $durationSeconds)));
        } else {
            $end = null;
        }

        return ['start' => $start, 'end' => $end, 'allDay' => $this->isAllDay($start, $end)];
    }

    /**
     * @param array{start: \DateTimeImmutable, end: ?\DateTimeImmutable, allDay: bool} $occurrence
     * @param array{begin: \DateTimeImmutable, end: \DateTimeImmutable, beginTimestamp: int, endTimestamp: int} $window
     */
    private function isOccurrenceRelevant(array $occurrence, array $window): bool
    {
        $startTimestamp = $occurrence['start']->getTimestamp();

        $effectiveEnd = $occurrence['end']?->getTimestamp() ?? $startTimestamp;

        return $effectiveEnd > $window['beginTimestamp']
            && $startTimestamp <= $window['endTimestamp'];
    }

    /**
     * allDay: start is 00:00 AND end is 23:59 or next-day 00:00, read in the entry's zone.
     */
    private function isAllDay(\DateTimeImmutable $start, ?\DateTimeImmutable $end): bool
    {
        $startIsMidnight = '00:00:00' === $start->format('H:i:s');
        if (!$startIsMidnight || null === $end) {
            return false;
        }

        $endTime = $end->format('H:i:s');
        if ('23:59:00' === $endTime) {
            return true;
        }

        if ('00:00:00' === $endTime) {
            return $start->modify('+1 day')->format('Y-m-d') === $end->format('Y-m-d');
        }

        return false;
    }

    private function entryZone(mixed $timezone, string $eventNid): \DateTimeZone
    {
        $name = Normalize::nullableString($timezone);
        if (null === $name) {
            return new \DateTimeZone(EventTimezone::NAME);
        }

        try {
            return new \DateTimeZone($name);
        } catch (\Throwable $throwable) {
            $this->feedLogger->warning('BrugByen ApiClient: unknown timezone {timezone} for event {nid}; using Europe/Copenhagen', [
                'timezone' => $name,
                'nid' => $eventNid,
                'exception' => $throwable,
            ]);

            return new \DateTimeZone(EventTimezone::NAME);
        }
    }

    private function parseDateTime(string $value, \DateTimeZone $zone): \DateTimeImmutable
    {
        // The value's own offset wins; the entry zone applies when there is none.
        $date = \DateTimeImmutable::createFromFormat(\DateTimeInterface::ATOM, $value, $zone);
        if (false === $date) {
            $date = \DateTimeImmutable::createFromFormat('Y-m-d\TH:i:sP', $value, $zone);
        }
        if (false === $date) {
            $date = \DateTimeImmutable::createFromFormat('Y-m-d H:i:s', $value, $zone);
        }
        if (false === $date) {
            // Last resort: let PHP infer the offset.
            $date = new \DateTimeImmutable($value, $zone);
        }

        return $date->setTimezone($zone);
    }
}
