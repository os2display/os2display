<?php

declare(strict_types=1);

namespace App\Feed\SourceType\KkCommon;

use App\Entity\Tenant\FeedSource;
use App\Feed\FeedException;

/**
 * The validated host and API path of an event feed source.
 *
 * The one place the saved secrets are read: a host outside the allow-list or
 * a malformed path throws, so no request is ever built from them.
 */
readonly class EventSourceSecrets
{
    final public const string API_PATH_PATTERN = '^/[A-Za-z0-9/_.-]*$';

    public string $host;
    public string $apiPath;

    /**
     * @param class-string<FeedException> $exceptionClass
     *
     * @throws FeedException when the host or the API path is not allowed
     */
    public function __construct(FeedSource $feedSource, EventHostPolicy $hostPolicy, string $defaultHost, string $defaultApiPath, string $exceptionClass)
    {
        $secrets = $feedSource->getSecrets();
        $secrets = is_array($secrets) ? $secrets : [];

        // A cleared field is saved as "": treat it like an absent one.
        $host = Normalize::nullableString($secrets['host'] ?? null) ?? $defaultHost;
        if (!$hostPolicy->isAllowedHost($host)) {
            throw new $exceptionClass(sprintf('Host "%s" is not an allowed host.', $host));
        }

        // Sources saved before the api_path rename still carry apiPath.
        $apiPath = Normalize::nullableString($secrets['api_path'] ?? $secrets['apiPath'] ?? null) ?? $defaultApiPath;
        if (1 !== preg_match('#'.self::API_PATH_PATTERN.'#D', $apiPath) || str_contains($apiPath, '..')) {
            throw new $exceptionClass(sprintf('API path "%s" is not valid.', $apiPath));
        }

        $this->host = rtrim($host, '/');
        $this->apiPath = $apiPath;
    }
}
