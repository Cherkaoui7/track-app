<?php

namespace App\Events;

use App\Models\Order;
use App\Models\OrderStatusHistory;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class OrderStatusUpdated implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public Order $order;
    public ?OrderStatusHistory $statusHistory;

    public function __construct(Order $order, ?OrderStatusHistory $statusHistory = null)
    {
        $order->loadMissing(['status']);

        $this->order = $order;
        $this->statusHistory = $statusHistory;
    }

    public function broadcastOn(): array
    {
        return [
            new Channel('order.' . $this->order->tracking_code),
            new PrivateChannel('dashboard.orders'),
        ];
    }

    public function broadcastAs(): string
    {
        return 'OrderStatusUpdated';
    }

    public function broadcastWith(): array
    {
        return [
            'order' => [
                'id' => $this->order->id,
                'reference' => $this->order->reference,
                'tracking_code' => $this->order->tracking_code,
                'status' => [
                    'name' => $this->order->status->name,
                    'label' => $this->order->status->label,
                    'color' => $this->order->status->color,
                    'icon' => $this->order->status->icon,
                ],
                'delivered_at' => $this->order->delivered_at?->toIso8601String(),
            ],
            'statusHistory' => $this->statusHistory ? [
                'id' => $this->statusHistory->id,
                'fromStatus' => $this->statusHistory->fromStatus ? [
                    'name' => $this->statusHistory->fromStatus->name,
                    'label' => $this->statusHistory->fromStatus->label,
                    'color' => $this->statusHistory->fromStatus->color,
                    'icon' => $this->statusHistory->fromStatus->icon,
                ] : null,
                'toStatus' => $this->statusHistory->toStatus ? [
                    'name' => $this->statusHistory->toStatus->name,
                    'label' => $this->statusHistory->toStatus->label,
                    'color' => $this->statusHistory->toStatus->color,
                    'icon' => $this->statusHistory->toStatus->icon,
                ] : null,
                'notes' => $this->statusHistory->notes,
                'source' => $this->statusHistory->source,
                'created_at' => $this->statusHistory->created_at?->toIso8601String(),
            ] : null,
            'updated_at' => now()->toIso8601String(),
            'timestamp' => now()->timestamp,
        ];
    }
}
