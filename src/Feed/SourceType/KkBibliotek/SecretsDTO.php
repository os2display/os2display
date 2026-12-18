<?php

declare(strict_types=1);

namespace App\Feed\SourceType\KkBibliotek;

use App\Entity\Tenant\FeedSource;
use App\Feed\SourceType\KkCommon\EventHostPolicy;
use App\Feed\SourceType\KkCommon\EventSourceSecrets;

readonly class SecretsDTO extends EventSourceSecrets
{
    /**
     * @throws KkBibliotekException when the host or the API path is not allowed
     */
    public function __construct(FeedSource $feedSource, EventHostPolicy $hostPolicy)
    {
        parent::__construct($feedSource, $hostPolicy, ApiClient::DEFAULT_HOST, ApiClient::DEFAULT_API_PATH, KkBibliotekException::class);
    }
}
