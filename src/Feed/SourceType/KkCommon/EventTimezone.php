<?php

declare(strict_types=1);

namespace App\Feed\SourceType\KkCommon;

/**
 * The zone both KK event clients map times into: EVENT_OUTPUT dates are
 * expressed in it, and it is the fallback for a BrugByen entry without one.
 */
final class EventTimezone
{
    final public const string NAME = 'Europe/Copenhagen';
}
