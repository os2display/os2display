<?php

declare(strict_types=1);

namespace App\Feed\SourceType\KkCommon;

use Psr\Log\LoggerInterface;
use Psr\Log\NullLogger;

/**
 * KK_EVENT_ENABLED, unset or empty meaning enabled. Parsed here, not with the `bool:`
 * env processor (unset would be false); an invalid value warns instead of throwing,
 * because OS2 builds this service while it walks all feed types.
 */
class KkEventSwitch
{
    private readonly bool $enabled;

    public function __construct(
        bool|string|null $enabled = null,
        ?LoggerInterface $feedLogger = null,
    ) {
        if (null === $enabled || '' === $enabled) {
            $this->enabled = true;

            return;
        }

        $parsed = filter_var($enabled, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
        if (null === $parsed) {
            ($feedLogger ?? new NullLogger())->warning('KK_EVENT_ENABLED has an invalid value {value}; KK Event is switched off.', ['value' => $enabled]);
            $this->enabled = false;

            return;
        }

        $this->enabled = $parsed;
    }

    public function isEnabled(): bool
    {
        return $this->enabled;
    }
}
