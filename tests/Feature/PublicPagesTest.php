<?php

namespace Tests\Feature;

use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PublicPagesTest extends TestCase
{
    public function test_home_page_is_public_and_renders_the_landing_page(): void
    {
        $this->withoutMiddleware()->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Landing'));
    }

    public function test_about_page_is_public_and_renders_the_about_page(): void
    {
        $this->withoutMiddleware()->get('/about')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('About'));
    }

    public function test_contact_page_is_public_and_renders_the_contact_page(): void
    {
        $this->withoutMiddleware()->get('/contact')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('Contact'));
    }

    public function test_legal_pages_are_public(): void
    {
        foreach ([
            '/privacy-policy' => 'PrivacyPolicy',
            '/terms-of-service' => 'TermsOfService',
            '/refund-policy' => 'RefundPolicy',
        ] as $uri => $component) {
            $this->withoutMiddleware()->get($uri)
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page->component($component));
        }
    }
}
