<?php

namespace Database\Seeders;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderStatus;
use App\Models\OrderStatusHistory;
use App\Models\User;
use Illuminate\Database\Seeder;

class OrderSeeder extends Seeder
{
    public function run(): void
    {
        $clients = User::where('role', 'client')->get();
        $statuses = OrderStatus::all()->keyBy('name');
        $admin = User::where('role', 'admin')->first();

        $orders = [
            [
                'customer_id' => $clients[0]->id,
                'customer_name' => $clients[0]->name,
                'customer_email' => $clients[0]->email,
                'customer_phone' => $clients[0]->phone,
                'shipping_address' => '45 Rue Mohammed V',
                'shipping_city' => 'Casablanca',
                'shipping_postal_code' => '20000',
                'shipping_country' => 'MA',
                'total_amount' => 1250.00,
                'currency' => 'MAD',
                'is_express' => false,
                'carrier' => 'Amana Express',
                'estimated_delivery_at' => now()->addDays(3),
                'status' => 'IN_TRANSIT',
                'items' => [
                    ['product_name' => 'iPhone 15 Case', 'product_sku' => 'ACC-001', 'quantity' => 2, 'unit_price' => 150.00],
                    ['product_name' => 'USB-C Cable', 'product_sku' => 'ACC-002', 'quantity' => 3, 'unit_price' => 50.00],
                    ['product_name' => 'Wireless Charger', 'product_sku' => 'ACC-003', 'quantity' => 1, 'unit_price' => 400.00],
                ],
            ],
            [
                'customer_id' => $clients[1]->id,
                'customer_name' => $clients[1]->name,
                'customer_email' => $clients[1]->email,
                'customer_phone' => $clients[1]->phone,
                'shipping_address' => '12 Avenue Hassan II',
                'shipping_city' => 'Rabat',
                'shipping_postal_code' => '10000',
                'shipping_country' => 'MA',
                'total_amount' => 3500.00,
                'currency' => 'MAD',
                'is_express' => true,
                'carrier' => 'DHL',
                'estimated_delivery_at' => now()->addDays(1),
                'status' => 'DELIVERED',
                'items' => [
                    ['product_name' => 'Samsung Galaxy S24', 'product_sku' => 'PHONE-001', 'quantity' => 1, 'unit_price' => 3500.00],
                ],
            ],
            [
                'customer_id' => $clients[2]->id,
                'customer_name' => $clients[2]->name,
                'customer_email' => $clients[2]->email,
                'customer_phone' => $clients[2]->phone,
                'shipping_address' => '8 Boulevard Zerktouni',
                'shipping_city' => 'Marrakech',
                'shipping_postal_code' => '40000',
                'shipping_country' => 'MA',
                'total_amount' => 850.00,
                'currency' => 'MAD',
                'is_express' => false,
                'carrier' => 'Chronopost',
                'estimated_delivery_at' => now()->addDays(5),
                'status' => 'PROCESSING',
                'items' => [
                    ['product_name' => 'Nike Air Max 90', 'product_sku' => 'SHOE-001', 'quantity' => 1, 'unit_price' => 850.00],
                ],
            ],
            [
                'customer_id' => $clients[0]->id,
                'customer_name' => $clients[0]->name,
                'customer_email' => $clients[0]->email,
                'customer_phone' => $clients[0]->phone,
                'shipping_address' => '45 Rue Mohammed V',
                'shipping_city' => 'Casablanca',
                'shipping_postal_code' => '20000',
                'shipping_country' => 'MA',
                'total_amount' => 200.00,
                'currency' => 'MAD',
                'is_express' => false,
                'carrier' => 'Amana Express',
                'estimated_delivery_at' => now()->subDays(2),
                'status' => 'PLACED',
                'items' => [
                    ['product_name' => 'Programming Book: Laravel 11', 'product_sku' => 'BOOK-001', 'quantity' => 1, 'unit_price' => 200.00],
                ],
            ],
            [
                'customer_id' => $clients[1]->id,
                'customer_name' => $clients[1]->name,
                'customer_email' => $clients[1]->email,
                'customer_phone' => $clients[1]->phone,
                'shipping_address' => '12 Avenue Hassan II',
                'shipping_city' => 'Rabat',
                'shipping_postal_code' => '10000',
                'shipping_country' => 'MA',
                'total_amount' => 1600.00,
                'currency' => 'MAD',
                'is_express' => true,
                'carrier' => 'FedEx',
                'estimated_delivery_at' => now()->addDays(2),
                'status' => 'SHIPPED',
                'items' => [
                    ['product_name' => 'Apple AirPods Pro', 'product_sku' => 'AUDIO-001', 'quantity' => 1, 'unit_price' => 1600.00],
                ],
            ],
            [
                'customer_id' => $clients[2]->id,
                'customer_name' => $clients[2]->name,
                'customer_email' => $clients[2]->email,
                'customer_phone' => $clients[2]->phone,
                'shipping_address' => '8 Boulevard Zerktouni',
                'shipping_city' => 'Marrakech',
                'shipping_postal_code' => '40000',
                'shipping_country' => 'MA',
                'total_amount' => 450.00,
                'currency' => 'MAD',
                'is_express' => false,
                'carrier' => 'Amana Express',
                'estimated_delivery_at' => now()->subDays(1),
                'status' => 'CANCELLED',
                'items' => [
                    ['product_name' => 'Backpack Travel Pro', 'product_sku' => 'BAG-001', 'quantity' => 1, 'unit_price' => 450.00],
                ],
            ],
        ];

        // Build status workflow for each order
        $statusWorkflow = [
            'PLACED' => ['PLACED'],
            'CONFIRMED' => ['PLACED', 'CONFIRMED'],
            'PROCESSING' => ['PLACED', 'CONFIRMED', 'PROCESSING'],
            'SHIPPED' => ['PLACED', 'CONFIRMED', 'PROCESSING', 'SHIPPED'],
            'IN_TRANSIT' => ['PLACED', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'IN_TRANSIT'],
            'DELIVERED' => ['PLACED', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'IN_TRANSIT', 'DELIVERED'],
            'CANCELLED' => ['PLACED', 'CANCELLED'],
        ];

        foreach ($orders as $orderData) {
            $targetStatus = $orderData['status'];
            $items = $orderData['items'];
            unset($orderData['status'], $orderData['items']);

            $orderData['status_id'] = $statuses[$targetStatus]->id;

            $order = Order::create($orderData);

            // Create items
            foreach ($items as $item) {
                $item['total_price'] = $item['unit_price'] * $item['quantity'];
                $order->items()->create($item);
            }

            // Create status history
            $workflow = $statusWorkflow[$targetStatus] ?? ['PLACED'];
            $prevStatus = null;
            foreach ($workflow as $i => $statusName) {
                OrderStatusHistory::create([
                    'order_id' => $order->id,
                    'from_status_id' => $prevStatus ? $statuses[$prevStatus]->id : null,
                    'to_status_id' => $statuses[$statusName]->id,
                    'user_id' => $admin->id,
                    'notes' => $i === 0 ? 'Commande créée' : null,
                    'source' => 'system',
                    'created_at' => now()->subDays(count($workflow) - $i),
                ]);
                $prevStatus = $statusName;
            }

            // Mark delivered_at if delivered
            if ($targetStatus === 'DELIVERED') {
                $order->update(['delivered_at' => now()->subDay()]);
            }
        }
    }
}
