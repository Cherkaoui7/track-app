<?php

namespace App\Console\Commands;

use App\Mail\DailyAdminReportMail;
use App\Models\Order;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Mail;
use Carbon\Carbon;

class SendDailyAdminReport extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'app:send-daily-admin-report';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Send a daily summary report of orders to all administrators';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $yesterday = Carbon::yesterday();

        $stats = [
            'new_orders' => Order::whereDate('created_at', $yesterday)->count(),
            'revenue' => Order::whereDate('created_at', $yesterday)
            ->whereNotIn('status_id', function ($query) {
            $query->select('id')->from('order_statuses')->where('name', 'CANCELLED');
        })->sum('total_amount'),
            'delivered' => Order::whereDate('updated_at', $yesterday)
            ->whereHas('status', fn($q) => $q->where('name', 'DELIVERED'))->count(),
            'cancelled' => Order::whereDate('updated_at', $yesterday)
            ->whereHas('status', fn($q) => $q->where('name', 'CANCELLED'))->count(),
            'delayed' => Order::whereDate('created_at', $yesterday)
                ->whereNotNull('estimated_delivery_at')
                ->where('estimated_delivery_at', '<', now())
                ->whereHas('status', fn($q) => $q->whereNotIn('name', ['DELIVERED', 'CANCELLED', 'RETURNED']))
                ->count(),
        ];

        $admins = User::where('role', 'admin')->get();

        if ($admins->isEmpty()) {
            $this->warn('No administrators found to send the report.');
            return self::SUCCESS;
        }

        foreach ($admins as $admin) {
            Mail::to($admin->email)->queue(new DailyAdminReportMail($stats));
        }

        $this->info('Daily admin report dispatched successfully to ' . $admins->count() . ' admins.');
        return self::SUCCESS;
    }
}
