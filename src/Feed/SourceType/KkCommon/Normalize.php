<?php

declare(strict_types=1);

namespace App\Feed\SourceType\KkCommon;

use Psr\Log\LoggerInterface;

/**
 * Value normalisation both KK event clients share.
 */
final class Normalize
{
    /**
     * The one place `""` becomes `null`, and where
     * surrounding whitespace goes: editors leave trailing spaces in venue names
     * ("Thorvaldsens Museum "), which a screen would faithfully render.
     */
    public static function nullableString(mixed $value): ?string
    {
        if (!is_string($value)) {
            return null;
        }

        $value = trim($value);

        return '' === $value ? null : $value;
    }

    /**
     * An integer slide setting clamped to [$min, $max], else $default when the
     * key is unset or not numeric.
     *
     * @param array<string, mixed> $config
     */
    public static function intConfig(array $config, string $key, int $default, int $min, int $max): int
    {
        $value = $config[$key] ?? null;
        if (!is_numeric($value)) {
            return $default;
        }

        // Clamp in float space: a huge numeric string would overflow an int cast.
        return (int) max($min, min($max, (float) $value));
    }

    /**
     * A positive finite number of seconds, else $default (unset, empty, zero,
     * negative or not a number).
     */
    public static function positiveSeconds(mixed $value, int|float $default): int|float
    {
        if (!is_numeric($value) || !is_finite((float) $value) || (float) $value <= 0) {
            return $default;
        }

        return 0 + $value;
    }

    /**
     * A positive whole number of seconds, else $default (unset or blank
     * silently, anything else with a notice naming the variable).
     */
    public static function cacheTtl(int|string|null $value, int $default, string $variable, LoggerInterface $logger): int
    {
        if (null === $value || '' === $value) {
            return $default;
        }

        $valid = filter_var($value, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
        if (false === $valid) {
            $logger->notice('config fallback applied', [
                'variable' => $variable,
                'default' => $default,
            ]);

            return $default;
        }

        return $valid;
    }
}
