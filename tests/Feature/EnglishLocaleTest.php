<?php

namespace Tests\Feature;

use Tests\TestCase;

class EnglishLocaleTest extends TestCase
{
    public function test_the_application_uses_english_for_translated_messages(): void
    {
        $this->assertSame('en', app()->getLocale());
        $this->assertSame('These credentials do not match our records.', __('auth.failed'));
        $this->assertSame('Your password has been reset.', __('passwords.reset'));
    }
}
