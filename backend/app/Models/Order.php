<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Order extends Model
{
    use HasFactory;

    protected $fillable = [
        'reference',
        'tracking_code',
        'customer_id',
        'status_id',
        'customer_name',
        'customer_email',
        'customer_phone',
        'shipping_address',
        'shipping_city',
        'shipping_postal_code',
        'shipping_country',
        'billing_address',
        'total_amount',
        'currency',
        'is_express',
        'carrier',
        'carrier_tracking_number',
        'estimated_delivery_at',
        'delivered_at',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'total_amount' => 'decimal:2',
            'is_express' => 'boolean',
            'estimated_delivery_at' => 'datetime',
            'delivered_at' => 'datetime',
        ];
    }

    // Auto-generate tracking code and reference
    protected static function booted(): void
    {
        static::creating(function (Order $order) {
            if (empty($order->tracking_code)) {
                $order->tracking_code = 'ORD-' . strtoupper(Str::random(8));
            }
            if (empty($order->reference)) {
                $order->reference = 'REF-' . date('Ymd') . '-' . strtoupper(Str::random(5));
            }
        });
    }

    // Relationships
    public function customer()
    {
        return $this->belongsTo(User::class , 'customer_id');
    }

    public function status()
    {
        return $this->belongsTo(OrderStatus::class , 'status_id');
    }

    public function items()
    {
        return $this->hasMany(OrderItem::class);
    }

    public function statusHistory()
    {
        return $this->hasMany(OrderStatusHistory::class)->orderBy('created_at', 'desc');
    }

    public function notifications()
    {
        return $this->hasMany(Notification::class);
    }

    // Helpers
    public function isDelivered(): bool
    {
        return $this->status && $this->status->name === OrderStatus::DELIVERED;
    }

    public function isLate(): bool
    {
        if (!$this->estimated_delivery_at || $this->isDelivered()) {
            return false;
        }
        return now()->greaterThan($this->estimated_delivery_at);
    }

    public function getFormattedAmountAttribute(): string
    {
        return number_format($this->total_amount, 2) . ' ' . $this->currency;
    }
}
