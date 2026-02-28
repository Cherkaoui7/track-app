<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class OrderStatus extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'label',
        'color',
        'icon',
        'description',
        'sort_order',
    ];

    // Status constants
    const PLACED = 'PLACED';
    const CONFIRMED = 'CONFIRMED';
    const PROCESSING = 'PROCESSING';
    const SHIPPED = 'SHIPPED';
    const IN_TRANSIT = 'IN_TRANSIT';
    const DELIVERED = 'DELIVERED';
    const CANCELLED = 'CANCELLED';
    const RETURNED = 'RETURNED';
    const FAILED = 'FAILED';

    // Allowed transitions
    public static function allowedTransitions(): array
    {
        return [
            self::PLACED => [self::CONFIRMED, self::CANCELLED],
            self::CONFIRMED => [self::PROCESSING, self::CANCELLED],
            self::PROCESSING => [self::SHIPPED, self::CANCELLED],
            self::SHIPPED => [self::IN_TRANSIT, self::CANCELLED],
            self::IN_TRANSIT => [self::DELIVERED, self::FAILED, self::RETURNED],
            self::DELIVERED => [self::RETURNED],
            self::CANCELLED => [],
            self::RETURNED => [],
            self::FAILED => [self::PROCESSING],
        ];
    }

    public function canTransitionTo(string $toStatusName): bool
    {
        $transitions = self::allowedTransitions();
        return isset($transitions[$this->name]) && in_array($toStatusName, $transitions[$this->name]);
    }

    // Relationships
    public function orders()
    {
        return $this->hasMany(Order::class , 'status_id');
    }
}
