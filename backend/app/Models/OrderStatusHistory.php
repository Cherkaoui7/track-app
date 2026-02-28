<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class OrderStatusHistory extends Model
{
    use HasFactory;

    protected $table = 'order_status_history';

    protected $fillable = [
        'order_id',
        'from_status_id',
        'to_status_id',
        'user_id',
        'notes',
        'source',
    ];

    public function order()
    {
        return $this->belongsTo(Order::class);
    }

    public function fromStatus()
    {
        return $this->belongsTo(OrderStatus::class , 'from_status_id');
    }

    public function toStatus()
    {
        return $this->belongsTo(OrderStatus::class , 'to_status_id');
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
