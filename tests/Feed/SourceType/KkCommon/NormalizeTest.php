<?php

declare(strict_types=1);

namespace App\Tests\Feed\SourceType\KkCommon;

use App\Feed\SourceType\KkCommon\Normalize;
use PHPUnit\Framework\TestCase;

class NormalizeTest extends TestCase
{
    /**
     * @return iterable<string, array{mixed, ?string}>
     */
    public static function provideStrings(): iterable
    {
        yield 'text' => ['Biblioteket', 'Biblioteket'];
        yield 'trimmed' => ["  Thorvaldsens Museum \n", 'Thorvaldsens Museum'];
        yield 'empty' => ['', null];
        yield 'blank' => ['   ', null];
        yield 'null' => [null, null];
        yield 'int' => [5, null];
        yield 'array' => [['a'], null];
    }

    /**
     * @dataProvider provideStrings
     */
    public function testNullableString(mixed $value, ?string $expected): void
    {
        $this->assertSame($expected, Normalize::nullableString($value));
    }

    /**
     * @return iterable<string, array{array<string, mixed>, int}>
     */
    public static function provideInts(): iterable
    {
        yield 'unset' => [[], 10];
        yield 'not numeric' => [['n' => 'abc'], 10];
        yield 'in range' => [['n' => 7], 7];
        yield 'numeric string' => [['n' => '7'], 7];
        yield 'below min' => [['n' => -5], 1];
        yield 'above max' => [['n' => 500], 100];
        yield 'huge string clamps' => [['n' => '99999999999999999999999'], 100];
    }

    /**
     * @dataProvider provideInts
     *
     * @param array<string, mixed> $config
     */
    public function testIntConfig(array $config, int $expected): void
    {
        $this->assertSame($expected, Normalize::intConfig($config, 'n', 10, 1, 100));
    }

    /**
     * @return iterable<string, array{mixed, int|float}>
     */
    public static function provideSeconds(): iterable
    {
        yield 'unset' => [null, 10];
        yield 'empty' => ['', 10];
        yield 'zero' => [0, 10];
        yield 'negative' => ['-3', 10];
        yield 'not a number' => ['soon', 10];
        yield 'infinite' => [INF, 10];
        yield 'integer string' => ['5', 5];
        yield 'fraction' => [2.5, 2.5];
    }

    /**
     * @dataProvider provideSeconds
     */
    public function testPositiveSeconds(mixed $value, int|float $expected): void
    {
        $this->assertEquals($expected, Normalize::positiveSeconds($value, 10));
    }
}
