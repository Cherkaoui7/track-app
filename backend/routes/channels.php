<?php

use App\Models\User;
use Illuminate\Support\Facades\Broadcast;

Broadcast::routes(['middleware' => ['auth:sanctum']]);

Broadcast::channel('dashboard.orders', function (User $user): bool {
    return $user->hasRole('admin', 'logistics', 'support');
});
