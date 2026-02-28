<?php

namespace Database\Seeders;

use App\Models\OrderStatus;
use Illuminate\Database\Seeder;

class OrderStatusSeeder extends Seeder
{
    public function run(): void
    {
        $statuses = [
            [
                'name' => 'PLACED',
                'label' => 'Commande passée',
                'color' => '#6B7280',
                'icon' => 'shopping-cart',
                'description' => 'La commande a été passée et est en attente de confirmation.',
                'sort_order' => 1,
            ],
            [
                'name' => 'CONFIRMED',
                'label' => 'Confirmée',
                'color' => '#3B82F6',
                'icon' => 'check-circle',
                'description' => 'La commande a été confirmée.',
                'sort_order' => 2,
            ],
            [
                'name' => 'PROCESSING',
                'label' => 'En préparation',
                'color' => '#F59E0B',
                'icon' => 'cog',
                'description' => 'La commande est en cours de préparation.',
                'sort_order' => 3,
            ],
            [
                'name' => 'SHIPPED',
                'label' => 'Expédiée',
                'color' => '#8B5CF6',
                'icon' => 'truck',
                'description' => 'La commande a été expédiée.',
                'sort_order' => 4,
            ],
            [
                'name' => 'IN_TRANSIT',
                'label' => 'En livraison',
                'color' => '#6366F1',
                'icon' => 'map-pin',
                'description' => 'La commande est en cours de livraison.',
                'sort_order' => 5,
            ],
            [
                'name' => 'DELIVERED',
                'label' => 'Livrée',
                'color' => '#10B981',
                'icon' => 'package',
                'description' => 'La commande a été livrée avec succès.',
                'sort_order' => 6,
            ],
            [
                'name' => 'CANCELLED',
                'label' => 'Annulée',
                'color' => '#EF4444',
                'icon' => 'x-circle',
                'description' => 'La commande a été annulée.',
                'sort_order' => 7,
            ],
            [
                'name' => 'RETURNED',
                'label' => 'Retournée',
                'color' => '#F97316',
                'icon' => 'rotate-ccw',
                'description' => 'La commande a été retournée par le client.',
                'sort_order' => 8,
            ],
            [
                'name' => 'FAILED',
                'label' => 'Échec',
                'color' => '#DC2626',
                'icon' => 'alert-triangle',
                'description' => 'La livraison a échoué.',
                'sort_order' => 9,
            ],
        ];

        foreach ($statuses as $status) {
            OrderStatus::updateOrCreate(
            ['name' => $status['name']],
                $status
            );
        }
    }
}
