<?php

namespace App\Http\Controllers\Api;

use App\Events\OrderStatusUpdated;
use App\Http\Controllers\Controller;
use App\Mail\OrderStatusChangedMail;
use App\Models\Notification as NotificationModel;
use App\Models\Order;
use App\Models\OrderStatus;
use App\Models\OrderStatusHistory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\Rule;

class OrderController extends Controller
{
    /**
     * GET /api/orders
     * List orders (filtered by role)
     */
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['nullable', 'string', 'exists:order_statuses,name'],
            'carrier' => ['nullable', 'string', 'max:100'],
            'city' => ['nullable', 'string', 'max:100'],
            'date_from' => ['nullable', 'date'],
            'date_to' => ['nullable', 'date', 'after_or_equal:date_from'],
            'is_express' => ['nullable', 'boolean'],
            'search' => ['nullable', 'string', 'max:150'],
            'sort_by' => ['nullable', Rule::in(['created_at', 'reference', 'tracking_code', 'total_amount'])],
            'sort_dir' => ['nullable', Rule::in(['asc', 'desc'])],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $user = $request->user();
        $query = Order::with(['status', 'customer', 'items']);

        if ($user->isClient()) {
            $query->where('customer_id', $user->id);
        }

        if (!empty($validated['status'])) {
            $query->whereHas('status', fn($q) => $q->where('name', $validated['status']));
        }

        if (!empty($validated['carrier'])) {
            $query->where('carrier', $validated['carrier']);
        }

        if (!empty($validated['city'])) {
            $query->where('shipping_city', 'ILIKE', '%' . $validated['city'] . '%');
        }

        if (!empty($validated['date_from'])) {
            $query->whereDate('created_at', '>=', $validated['date_from']);
        }

        if (!empty($validated['date_to'])) {
            $query->whereDate('created_at', '<=', $validated['date_to']);
        }

        if (array_key_exists('is_express', $validated)) {
            $query->where('is_express', (bool) $validated['is_express']);
        }

        if (!empty($validated['search'])) {
            $search = $validated['search'];
            $query->where(function ($q) use ($search) {
                $q->where('reference', 'ILIKE', "%{$search}%")
                    ->orWhere('tracking_code', 'ILIKE', "%{$search}%")
                    ->orWhere('customer_name', 'ILIKE', "%{$search}%")
                    ->orWhere('shipping_address', 'ILIKE', "%{$search}%")
                    ->orWhere('shipping_city', 'ILIKE', "%{$search}%");
            });
        }

        $sortBy = $validated['sort_by'] ?? 'created_at';
        $sortDir = $validated['sort_dir'] ?? 'desc';

        $orders = $query
            ->orderBy($sortBy, $sortDir)
            ->paginate($validated['per_page'] ?? 15);

        return response()->json($orders);
    }

    /**
     * GET /api/orders/{id}
     * Show single order with full history
     */
    public function show(Request $request, int $id): JsonResponse
    {
        $user = $request->user();

        $query = Order::with([
            'status',
            'customer',
            'items',
            'statusHistory.fromStatus',
            'statusHistory.toStatus',
            'statusHistory.user',
        ]);

        if ($user->isClient()) {
            $query->where('customer_id', $user->id);
        }

        $order = $query->findOrFail($id);

        return response()->json($order);
    }

    /**
     * POST /api/orders
     * Create a new order
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'customer_id' => ['nullable', 'integer', 'exists:users,id'],
            'customer_name' => ['required', 'string', 'max:255'],
            'customer_email' => ['required', 'email'],
            'customer_phone' => ['nullable', 'string', 'max:20'],
            'shipping_address' => ['required', 'string'],
            'shipping_city' => ['required', 'string', 'max:100'],
            'shipping_postal_code' => ['required', 'string', 'max:20'],
            'shipping_country' => ['nullable', 'string', 'max:5'],
            'billing_address' => ['nullable', 'string'],
            'is_express' => ['nullable', 'boolean'],
            'carrier' => ['nullable', 'string', 'max:100'],
            'estimated_delivery_at' => ['nullable', 'date'],
            'notes' => ['nullable', 'string'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_name' => ['required', 'string', 'max:255'],
            'items.*.product_sku' => ['nullable', 'string', 'max:100'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
            'items.*.unit_price' => ['required', 'numeric', 'min:0'],
        ]);

        $placedStatus = OrderStatus::where('name', OrderStatus::PLACED)->firstOrFail();

        $customerId = $request->user()->isClient()
            ? $request->user()->id
            : ($validated['customer_id'] ?? $request->user()->id);

        $order = DB::transaction(function () use ($validated, $customerId, $placedStatus, $request) {
            $totalAmount = collect($validated['items'])
                ->sum(fn(array $item) => (float) $item['unit_price'] * (int) $item['quantity']);

            $order = Order::create([
                'customer_id' => $customerId,
                'status_id' => $placedStatus->id,
                'customer_name' => $validated['customer_name'],
                'customer_email' => $validated['customer_email'],
                'customer_phone' => $validated['customer_phone'] ?? null,
                'shipping_address' => $validated['shipping_address'],
                'shipping_city' => $validated['shipping_city'],
                'shipping_postal_code' => $validated['shipping_postal_code'],
                'shipping_country' => $validated['shipping_country'] ?? 'MA',
                'billing_address' => $validated['billing_address'] ?? null,
                'total_amount' => $totalAmount,
                'currency' => 'MAD',
                'is_express' => (bool) ($validated['is_express'] ?? false),
                'carrier' => $validated['carrier'] ?? null,
                'estimated_delivery_at' => $validated['estimated_delivery_at'] ?? null,
                'notes' => $validated['notes'] ?? null,
            ]);

            foreach ($validated['items'] as $item) {
                $order->items()->create([
                    'product_name' => $item['product_name'],
                    'product_sku' => $item['product_sku'] ?? null,
                    'quantity' => $item['quantity'],
                    'unit_price' => $item['unit_price'],
                    'total_price' => $item['unit_price'] * $item['quantity'],
                ]);
            }

            OrderStatusHistory::create([
                'order_id' => $order->id,
                'from_status_id' => null,
                'to_status_id' => $placedStatus->id,
                'user_id' => $request->user()->id,
                'notes' => 'Commande creee',
                'source' => 'manual',
            ]);

            return $order;
        });

        $order->load(['status', 'items', 'customer']);

        return response()->json([
            'message' => 'Commande creee avec succes.',
            'order' => $order,
        ], 201);
    }

    /**
     * PUT /api/orders/{id}
     * Update order (non-status fields)
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $order = Order::findOrFail($id);

        $validated = $request->validate([
            'customer_name' => ['nullable', 'string', 'max:255'],
            'customer_email' => ['nullable', 'email'],
            'customer_phone' => ['nullable', 'string', 'max:20'],
            'shipping_address' => ['nullable', 'string'],
            'shipping_city' => ['nullable', 'string', 'max:100'],
            'shipping_postal_code' => ['nullable', 'string', 'max:20'],
            'carrier' => ['nullable', 'string', 'max:100'],
            'carrier_tracking_number' => ['nullable', 'string', 'max:100'],
            'estimated_delivery_at' => ['nullable', 'date'],
            'notes' => ['nullable', 'string'],
        ]);

        $order->update($validated);

        $order->load(['status', 'items', 'customer']);

        return response()->json([
            'message' => 'Commande mise a jour.',
            'order' => $order,
        ]);
    }

    /**
     * PUT /api/orders/{id}/status
     * Update order status (with workflow validation)
     */
    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'string', 'exists:order_statuses,name'],
            'notes' => ['nullable', 'string'],
        ]);

        $order = Order::with('status')->findOrFail($id);
        $newStatus = OrderStatus::where('name', $validated['status'])->firstOrFail();

        if (! $order->status->canTransitionTo($newStatus->name)) {
            return response()->json([
                'message' => "Transition non autorisee : {$order->status->label} -> {$newStatus->label}",
                'allowed_transitions' => OrderStatus::allowedTransitions()[$order->status->name] ?? [],
            ], 422);
        }

        [$updatedOrder, $fromStatus, $history] = DB::transaction(function () use ($order, $newStatus, $request, $validated) {
            $fromStatus = $order->status;

            $order->update([
                'status_id' => $newStatus->id,
                'delivered_at' => $newStatus->name === OrderStatus::DELIVERED ? now() : $order->delivered_at,
            ]);

            $history = OrderStatusHistory::create([
                'order_id' => $order->id,
                'from_status_id' => $fromStatus->id,
                'to_status_id' => $newStatus->id,
                'user_id' => $request->user()->id,
                'notes' => $validated['notes'] ?? null,
                'source' => 'manual',
            ])->load(['fromStatus', 'toStatus', 'user']);

            NotificationModel::create([
                'order_id' => $order->id,
                'recipient_id' => $order->customer_id,
                'recipient_email' => $order->customer_email,
                'type' => 'internal',
                'channel' => 'internal',
                'subject' => "Commande {$order->tracking_code} - {$newStatus->label}",
                'message' => "Votre commande {$order->tracking_code} est maintenant : {$newStatus->label}",
                'is_sent' => true,
                'sent_at' => now(),
            ]);

            $order->refresh()->load([
                'status',
                'items',
                'customer',
                'statusHistory.fromStatus',
                'statusHistory.toStatus',
                'statusHistory.user',
            ]);

            return [$order, $fromStatus, $history];
        });

        event(new OrderStatusUpdated($updatedOrder, $history));

        try {
            Mail::to($updatedOrder->customer_email)->queue(
                new OrderStatusChangedMail(
                    $updatedOrder,
                    "Votre commande {$updatedOrder->tracking_code} est passee a l'etat : {$updatedOrder->status->label}"
                )
            );
        } catch (\Throwable $e) {
            logger()->error('Mail queue failed', [
                'order_id' => $updatedOrder->id,
                'error' => $e->getMessage(),
            ]);
        }

        return response()->json([
            'message' => "Statut mis a jour : {$fromStatus->label} -> {$updatedOrder->status->label}",
            'order' => $updatedOrder,
        ]);
    }

    /**
     * DELETE /api/orders/{id}
     * Delete order (admin only)
     */
    public function destroy(int $id): JsonResponse
    {
        $order = Order::findOrFail($id);
        $order->delete();

        return response()->json([
            'message' => 'Commande supprimee.',
        ]);
    }
}
