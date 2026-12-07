<?php

namespace Tests\Feature;

use App\Models\Role;
use App\Models\User;

trait ActsAsAdmin
{
    protected function adminUser(): User
    {
        $user = User::factory()->withoutTwoFactor()->create();
        $user->roles()->attach(Role::where('name', 'Admin')->first());
        return $user;
    }

    protected function viewerUser(): User
    {
        $user = User::factory()->withoutTwoFactor()->create();
        $user->roles()->attach(Role::where('name', 'Viewer')->first());
        return $user;
    }

    protected function plainUser(): User
    {
        return User::factory()->withoutTwoFactor()->create();
    }
}
