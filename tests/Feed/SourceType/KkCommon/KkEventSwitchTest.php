<?php

declare(strict_types=1);

namespace App\Tests\Feed\SourceType\KkCommon;

use App\Feed\SourceType\KkCommon\KkEventSwitch;
use PHPUnit\Framework\TestCase;
use Psr\Log\LoggerInterface;

class KkEventSwitchTest extends TestCase
{
    /**
     * @return iterable<string, array{bool|string|null, bool}>
     */
    public static function provideValid(): iterable
    {
        yield 'unset' => [null, true];
        yield 'empty' => ['', true];
        yield 'true' => ['true', true];
        yield 'one' => ['1', true];
        yield 'false' => ['false', false];
        yield 'zero' => ['0', false];
        yield 'off' => ['off', false];
        yield 'bool false' => [false, false];
    }

    /**
     * @dataProvider provideValid
     */
    public function testParsesTheSetting(bool|string|null $value, bool $expected): void
    {
        $this->assertSame($expected, new KkEventSwitch($value)->isEnabled());
    }

    public function testNoArgumentMeansEnabled(): void
    {
        $this->assertTrue(new KkEventSwitch()->isEnabled());
    }

    /**
     * @return iterable<string, array{string}>
     */
    public static function provideInvalid(): iterable
    {
        yield 'typo' => ['ture'];
        yield 'words' => ['yes please'];
        yield 'number' => ['2'];
    }

    /**
     * @dataProvider provideInvalid
     */
    public function testAnInvalidValueSwitchesOffAndLogsAWarning(string $value): void
    {
        $logger = $this->createMock(LoggerInterface::class);
        $logger->expects($this->once())
            ->method('warning')
            ->with('KK_EVENT_ENABLED has an invalid value {value}; KK Event is switched off.', ['value' => $value]);

        $this->assertFalse(new KkEventSwitch($value, $logger)->isEnabled());
    }

    public function testAnInvalidValueWithoutALoggerDoesNotThrow(): void
    {
        $this->assertFalse(new KkEventSwitch('ture')->isEnabled());
    }
}
