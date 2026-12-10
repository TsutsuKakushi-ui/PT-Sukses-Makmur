<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        // Test tidak boleh memanggil provider AI sungguhan. Test khusus AI
        // akan mengaktifkan config ini sendiri dan memakai Http::fake().
        config(['ai.enabled' => false]);
    }
}
