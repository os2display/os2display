<?php

declare(strict_types=1);

namespace App\Feed\SourceType\BrugByen;

use App\Entity\Tenant\FeedSource;
use App\Feed\SourceType\KkCommon\EventHostPolicy;
use App\Feed\SourceType\KkCommon\EventSourceSecrets;

readonly class SecretsDTO extends EventSourceSecrets
{
    /**
     * @throws BrugByenException when the host or the API path is not allowed
     */
    public function __construct(FeedSource $feedSource, EventHostPolicy $hostPolicy)
    {
        parent::__construct($feedSource, $hostPolicy, ApiClient::DEFAULT_HOST, ApiClient::DEFAULT_API_PATH, BrugByenException::class);
    }
}
