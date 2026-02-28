<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $users = [
            [
                'name' => 'Admin TrackOrder',
                'email' => 'admin@trackorder.com',
                'password' => Hash::make('password'),
                'role' => 'admin',
                'phone' => '+212600000001',
                'is_active' => true,
            ],
            [
                'name' => 'Logistique Manager',
                'email' => 'logistics@trackorder.com',
                'password' => Hash::make('password'),
                'role' => 'logistics',
                'phone' => '+212600000002',
                'is_active' => true,
            ],
            [
                'name' => 'Support Agent',
                'email' => 'support@trackorder.com',
                'password' => Hash::make('password'),
                'role' => 'support',
                'phone' => '+212600000003',
                'is_active' => true,
            ],
            [
                'name' => 'Ahmed Client',
                'email' => 'ahmed@example.com',
                'password' => Hash::make('password'),
                'role' => 'client',
                'phone' => '+212600000004',
                'address' => '45 Rue Mohammed V, Casablanca',
                'is_active' => true,
            ],
            [
                'name' => 'Fatima Client',
                'email' => 'fatima@example.com',
                'password' => Hash::make('password'),
                'role' => 'client',
                'phone' => '+212600000005',
                'address' => '12 Avenue Hassan II, Rabat',
                'is_active' => true,
            ],
            [
                'name' => 'Youssef Client',
                'email' => 'youssef@example.com',
                'password' => Hash::make('password'),
                'role' => 'client',
                'phone' => '+212600000006',
                'address' => '8 Boulevard Zerktouni, Marrakech',
                'is_active' => true,
            ],
        ];

        foreach ($users as $user) {
            User::updateOrCreate(
            ['email' => $user['email']],
                $user
            );
        }
    }
}
