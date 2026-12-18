<?php

declare(strict_types=1);

namespace App\Tests\Feed\SourceType\KkCommon;

use App\Feed\SourceType\KkCommon\EventHostPolicy;
use PHPUnit\Framework\TestCase;

class EventHostPolicyTest extends TestCase
{
    /**
     * @return iterable<string, array{string}>
     */
    public static function provideRejectedHosts(): iterable
    {
        foreach ([
            'http://x.kk.dk',
            'https://127.0.0.1',
            'https://169.254.169.254',
            'https://evilkk.dk',
            'https://user@x.kk.dk',
            'https://x.kk.dk:8443',
            'https://x.kk.dk/path',
            'https://x.kk.dk?q=1',
            'https://x.kk.dk#f',
            'https://-x.kk.dk',
            'https://kk.dk',
            '',
        ] as $host) {
            yield $host => [$host];
        }
    }

    /**
     * @dataProvider provideRejectedHosts
     */
    public function testRejectsHost(string $host): void
    {
        $this->assertFalse(new EventHostPolicy()->isAllowedHost($host));
    }

    public function testAcceptsKkHosts(): void
    {
        $policy = new EventHostPolicy();

        $this->assertTrue($policy->isAllowedHost('https://brugbyen.kk.dk'));
        $this->assertTrue($policy->isAllowedHost('https://BrugByen.KK.dk/'));
    }

    public function testCustomListIsUsed(): void
    {
        $policy = new EventHostPolicy(' .kk.dk, .Example.org ,nodot.com');

        $this->assertTrue($policy->isAllowedHost('https://a.example.org'));
        $this->assertTrue($policy->isAllowedHost('https://b.kk.dk'));
        $this->assertFalse($policy->isAllowedHost('https://a.nodot.com'));
    }

    public function testEmptyOrInvalidListFallsBackToDefault(): void
    {
        foreach ([null, '', 'nodot.com'] as $value) {
            $policy = new EventHostPolicy($value);
            $this->assertTrue($policy->isAllowedHost('https://x.kk.dk'));
            $this->assertFalse($policy->isAllowedHost('https://x.example.org'));
        }
    }

    public function testAcceptsAllowedUrls(): void
    {
        $this->assertTrue(new EventHostPolicy()->isAllowedUrl('https://brugbyen.kk.dk/api/x?page[limit]=50'));
        $this->assertTrue(new EventHostPolicy()->isAllowedUrl('https://brugbyen.kk.dk'));
    }

    /**
     * @return iterable<string, array{string}>
     */
    public static function provideRejectedUrls(): iterable
    {
        foreach ([
            'http://brugbyen.kk.dk/x',
            'https://127.0.0.1/x',
            'https://user@x.kk.dk/x',
            'https://x.kk.dk:8443/x',
            'https://evil.example/x',
            'https://x.kk.dk/x#f',
            'not a url',
            '',
        ] as $url) {
            yield $url => [$url];
        }
    }

    /**
     * @dataProvider provideRejectedUrls
     */
    public function testRejectsUrl(string $url): void
    {
        $this->assertFalse(new EventHostPolicy()->isAllowedUrl($url));
    }

    public function testIsSameOrigin(): void
    {
        $policy = new EventHostPolicy();

        $this->assertTrue($policy->isSameOrigin('https://a.kk.dk', 'https://A.kk.dk/path?x=1'));
        $this->assertTrue($policy->isSameOrigin('https://a.kk.dk:8443', 'HTTPS://a.kk.dk:8443/x'));
        $this->assertFalse($policy->isSameOrigin('https://a.kk.dk', 'http://a.kk.dk'));
        $this->assertFalse($policy->isSameOrigin('https://a.kk.dk', 'https://b.kk.dk'));
        $this->assertFalse($policy->isSameOrigin('https://a.kk.dk', 'https://a.kk.dk:8443'));
        $this->assertFalse($policy->isSameOrigin('https://a.kk.dk', 'not a url'));
    }
}
