<?php

declare(strict_types=1);

namespace App\Utils;

class CacheKey
{
    /**
     * Make a cache key from a prefix and an ID that comes from outside the application.
     *
     * The ID is hashed, because it can contain characters that are reserved in cache keys ("{}()/\@:"). For example,
     * resource IDs are often e-mail addresses.
     */
    public static function create(string $prefix, string $id): string
    {
        return $prefix.hash('xxh128', $id);
    }
}
