<?php

declare(strict_types=1);

namespace App\Feed\SourceType\KkCommon;

/** The one allow-list of hosts the KK Event feeds and the culture-house command may talk to. */
final readonly class EventHostPolicy
{
    public const string DEFAULT_SUFFIXES = '.kk.dk';

    /** @var list<string> */
    private array $suffixes;

    public function __construct(
        ?string $allowedHostSuffixes = null,
    ) {
        $suffixes = [];
        foreach (explode(',', strtolower($allowedHostSuffixes ?? '')) as $entry) {
            $entry = trim($entry);
            if (str_starts_with($entry, '.')) {
                $suffixes[] = $entry;
            }
        }

        $this->suffixes = [] === $suffixes ? [self::DEFAULT_SUFFIXES] : $suffixes;
    }

    /** Only https hosts (https://<dns name>[/]) under an allowed suffix: no userinfo, port, path, query or fragment. */
    public function isAllowedHost(string $host): bool
    {
        $label = '[a-z0-9]([a-z0-9-]*[a-z0-9])?';
        if (1 !== preg_match('#^https://('.$label.'(\.'.$label.')*)/?$#Di', $host, $matches)) {
            return false;
        }

        $name = strtolower($matches[1]);

        return array_any($this->suffixes, fn ($suffix) => str_ends_with($name, $suffix) && strlen($name) > strlen($suffix));
    }

    /** Only https URLs on an allowed host: no userinfo, port or fragment. A path and a query are allowed. */
    public function isAllowedUrl(string $url): bool
    {
        $parts = parse_url($url);
        if (false === $parts || str_contains($url, '#')) {
            return false;
        }
        if ('https' !== strtolower($parts['scheme'] ?? '') || !isset($parts['host'])) {
            return false;
        }
        if (isset($parts['user']) || isset($parts['pass']) || isset($parts['port'])) {
            return false;
        }

        return $this->isAllowedHost('https://'.$parts['host']);
    }

    public function isSameOrigin(string $baseUrl, string $url): bool
    {
        $base = self::origin($baseUrl);
        $other = self::origin($url);

        return null !== $base && $base === $other;
    }

    private static function origin(string $url): ?string
    {
        $parts = parse_url($url);
        if (false === $parts || !isset($parts['scheme'], $parts['host'])) {
            return null;
        }

        $scheme = strtolower($parts['scheme']);
        $port = $parts['port'] ?? ('https' === $scheme ? 443 : ('http' === $scheme ? 80 : null));

        return $scheme.'://'.strtolower($parts['host']).':'.($port ?? '');
    }
}
