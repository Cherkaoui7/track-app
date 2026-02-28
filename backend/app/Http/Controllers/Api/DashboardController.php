<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Models\OrderStatus;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    /**
     * GET /api/dashboard/stats
     * KPIs and statistics
     */
    public function stats(Request $request): JsonResponse
    {
        $dateFrom = $request->get('date_from', now()->subMonth()->toDateString());
        $dateTo = $request->get('date_to', now()->toDateString());

        // Total orders
        $totalOrders = Order::whereBetween('created_at', [$dateFrom, $dateTo . ' 23:59:59'])->count();

        // Orders by status
        $ordersByStatus = Order::select('order_statuses.name', 'order_statuses.label', 'order_statuses.color', DB::raw('COUNT(orders.id) as count'))
            ->join('order_statuses', 'orders.status_id', '=', 'order_statuses.id')
            ->whereBetween('orders.created_at', [$dateFrom, $dateTo . ' 23:59:59'])
            ->groupBy('order_statuses.name', 'order_statuses.label', 'order_statuses.color')
            ->orderBy('count', 'desc')
            ->get();

        // Delivered / delayed / returned counts
        $delivered = Order::whereHas('status', fn($q) => $q->where('name', 'DELIVERED'))
            ->whereBetween('created_at', [$dateFrom, $dateTo . ' 23:59:59'])
            ->count();

        $delayed = Order::whereNotNull('estimated_delivery_at')
            ->where('estimated_delivery_at', '<', now())
            ->whereBetween('created_at', [$dateFrom, $dateTo . ' 23:59:59'])
            ->whereHas('status', fn($q) => $q->whereNotIn('name', ['DELIVERED', 'CANCELLED', 'RETURNED']))
            ->count();

        $returned = Order::whereHas('status', fn($q) => $q->where('name', 'RETURNED'))
            ->whereBetween('created_at', [$dateFrom, $dateTo . ' 23:59:59'])
            ->count();

        $cancelled = Order::whereHas('status', fn($q) => $q->where('name', 'CANCELLED'))
            ->whereBetween('created_at', [$dateFrom, $dateTo . ' 23:59:59'])
            ->count();

        // Revenue
        $totalRevenue = Order::whereHas('status', fn($q) => $q->whereNotIn('name', ['CANCELLED', 'RETURNED']))
            ->whereBetween('created_at', [$dateFrom, $dateTo . ' 23:59:59'])
            ->sum('total_amount');

        // Orders per day (for chart)
        $ordersPerDay = Order::select(DB::raw('DATE(created_at) as date'), DB::raw('COUNT(*) as count'))
            ->whereBetween('created_at', [$dateFrom, $dateTo . ' 23:59:59'])
            ->groupBy(DB::raw('DATE(created_at)'))
            ->orderBy('date')
            ->get();

        // Recent orders
        $recentOrders = Order::with(['status', 'customer'])
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get();

        // User counts
        $totalClients = User::where('role', 'client')->count();

        return response()->json([
            'summary' => [
                'total_orders' => $totalOrders,
                'delivered' => $delivered,
                'delayed' => $delayed,
                'returned' => $returned,
                'cancelled' => $cancelled,
                'total_revenue' => round($totalRevenue, 2),
                'total_clients' => $totalClients,
                'delivery_rate' => $totalOrders > 0 ? round(($delivered / $totalOrders) * 100, 1) : 0,
            ],
            'orders_by_status' => $ordersByStatus,
            'orders_per_day' => $ordersPerDay,
            'recent_orders' => $recentOrders,
        ]);
    }

    /**
     * GET /api/dashboard/statuses
     * All available statuses
     */
    public function statuses(): JsonResponse
    {
        $statuses = OrderStatus::orderBy('sort_order')->get();
        return response()->json($statuses);
    }
}
