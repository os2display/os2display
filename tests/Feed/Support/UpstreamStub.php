<?php

declare(strict_types=1);

namespace App\Tests\Feed\Support;

/**
 * Whether the stubbed upstream is currently failing. An object rather than a
 * by-reference closure variable, so the flip is visible to static analysis as
 * well as to the closure.
 */
class UpstreamStub
{
    public bool $down = false;
}
