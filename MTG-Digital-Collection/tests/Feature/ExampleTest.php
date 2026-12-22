<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_home_address_opens_the_dashboard()
    {
        $response = $this->get(route('home'));

        $response->assertRedirect(route('dashboard'));
    }
}
