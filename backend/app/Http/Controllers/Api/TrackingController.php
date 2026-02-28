<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderStatus;
use Illuminate\Http\JsonResponse;

class TrackingController extends Controller
{
    /**
     * GET /api/track/{trackingCode}
     * Public tracking page — no auth required
     */
    public function track(string $trackingCode): JsonResponse
    {
        $order = Order::with([
            'status',
            'items',
            'statusHistory' => function ($q) {
            $q->orderBy('created_at', 'asc');
        },
            'statusHistory.fromStatus',
            'statusHistory.toStatus',
        ])
            ->where('tracking_code', $trackingCode)
            ->first();

        if (!$order) {
            return response()->json([
                'message' => 'Commande introuvable. Vérifiez le code de suivi.',
            ], 404);
        }

        // Return only public info (no internal notes, no customer_id)
        return response()->json([
            'tracking_code' => $order->tracking_code,
            'reference' => $order->reference,
            'status' => [
                'name' => $order->status->name,
                'label' => $order->status->label,
                'color' => $order->status->color,
                'icon' => $order->status->icon,
            ],
            'customer_name' => $order->customer_name,
            'shipping_city' => $order->shipping_city,
            'shipping_country' => $order->shipping_country,
            'total_amount' => $order->total_amount,
            'currency' => $order->currency,
            'is_express' => $order->is_express,
            'carrier' => $order->carrier,
            'estimated_delivery_at' => $order->estimated_delivery_at,
            'delivered_at' => $order->delivered_at,
            'created_at' => $order->created_at,
            'items' => $order->items->map(fn($item) => [
        'product_name' => $item->product_name,
        'quantity' => $item->quantity,
        'unit_price' => $item->unit_price,
        'total_price' => $item->total_price,
        ]),
            'timeline' => $order->statusHistory->map(fn($h) => [
        'from' => $h->fromStatus ? [
        'name' => $h->fromStatus->name,
        'label' => $h->fromStatus->label,
        'color' => $h->fromStatus->color,
        'icon' => $h->fromStatus->icon,
        ] : null,
        'to' => [
        'name' => $h->toStatus->name,
        'label' => $h->toStatus->label,
        'color' => $h->toStatus->color,
        'icon' => $h->toStatus->icon,
        ],
        'date' => $h->created_at,
        ]),
            'all_statuses' => OrderStatus::orderBy('sort_order')->get()->map(fn($s) => [
        'name' => $s->name,
        'label' => $s->label,
        'color' => $s->color,
        'icon' => $s->icon,
        'sort_order' => $s->sort_order,
        ]),
        ]);
    }
}
