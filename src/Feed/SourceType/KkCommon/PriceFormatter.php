<?php

declare(strict_types=1);

namespace App\Feed\SourceType\KkCommon;

use Psr\Log\LoggerInterface;

/**
 * The display text of a price: a BrugByen `paragraph--price`, or a KK
 * Bibliotek ticket price range.
 */
class PriceFormatter
{
    /** Appended to a bare amount; BrugByen stores prices as numbers, not display text. */
    private const string CURRENCY_SUFFIX = ' kr.';

    public function __construct(
        private readonly LoggerInterface $feedLogger,
    ) {}

    /**
     * The display text for a `paragraph--price`, as recorded live 2026-09-01:
     *
     *   price_type "free"              → "Gratis"
     *   price_type "payment_unique"    → unique_price "200"                          → "200 kr."
     *   price_type "payment_multiple"  → prices [{price_title, price_value}, …]      → "Alm. 65 kr., Pens./Stud./Barn 45 kr."
     *
     * plus " — tilmelding påkrævet" when `registration` is set. A shape none of
     * this recognises is logged with its keys, never guessed at: a wrong price
     * on every screen is worse than no price.
     *
     * @param array<string, mixed> $attributes
     */
    public function text(array $attributes, bool $free, bool $registration): ?string
    {
        if ($free) {
            $text = 'Gratis';
        } else {
            $parts = [];
            $prices = $attributes['prices'] ?? null;
            if (is_array($prices)) {
                foreach ($prices as $price) {
                    $label = $this->priceLabel($price);
                    if (null !== $label) {
                        $parts[] = $label;
                    }
                }
            }

            if ([] === $parts) {
                $label = $this->amount($attributes['unique_price'] ?? null);
                if (null !== $label) {
                    $parts[] = $label;
                }
            }

            $text = [] === $parts ? null : implode(', ', $parts);
        }

        if (null !== $text && $registration) {
            $text .= ' — tilmelding påkrævet';
        }

        return Normalize::nullableString($text);
    }

    /**
     * The display text of an amount, or of the range between two: "60 kr.",
     * "35–75 kr.", "1.000 kr.".
     */
    public static function range(float $min, float $max): string
    {
        $text = $min === $max
            ? self::number($min)
            : self::number($min).'–'.self::number($max);

        return $text.self::CURRENCY_SUFFIX;
    }

    /**
     * One entry of `prices[]`: `{price_title, price_value}` live; a bare string
     * or number is accepted as an amount on its own.
     */
    private function priceLabel(mixed $price): ?string
    {
        if (!is_array($price)) {
            return $this->amount($price);
        }

        $title = Normalize::nullableString($price['price_title'] ?? null);
        $value = $this->amount($price['price_value'] ?? null);

        if (null === $title && null === $value) {
            if ([] !== $price) {
                $this->feedLogger->warning('KK PriceFormatter: price entry carries neither price_title nor price_value (keys: {keys})', [
                    'keys' => implode(', ', array_keys($price)),
                ]);
            }

            return null;
        }

        return trim(($title ?? '').' '.($value ?? ''));
    }

    /**
     * A price value as display text: a number gets the currency ("65" → "65 kr.",
     * "65.5" → "65,50 kr."); text that is not a number is already display text.
     */
    private function amount(mixed $value): ?string
    {
        if (is_int($value) || is_float($value)) {
            $value = (string) $value;
        }
        $value = Normalize::nullableString($value);
        if (null === $value) {
            return null;
        }

        if (!is_numeric($value)) {
            return $value;
        }

        return self::range((float) $value, (float) $value);
    }

    private static function number(float $number): string
    {
        return floor($number) === $number
            ? number_format($number, 0, ',', '.')
            : number_format($number, 2, ',', '.');
    }
}
