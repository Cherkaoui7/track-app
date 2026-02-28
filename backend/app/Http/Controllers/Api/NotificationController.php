<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    /**
     * GET /api/notifications
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $query = Notification::with('order.status')
            ->where('recipient_id', $user->id)
            ->orderBy('created_at', 'desc');

        if ($request->filled('unread_only') && $request->boolean('unread_only')) {
            $query->where('is_read', false);
        }

        $notifications = $query->paginate($request->get('per_page', 20));

        return response()->json($notifications);
    }

    /**
     * GET /api/notifications/count
     */
    public function unreadCount(Request $request): JsonResponse
    {
        $count = Notification::where('recipient_id', $request->user()->id)
            ->where('is_read', false)
            ->count();

        return response()->json(['unread_count' => $count]);
    }

    /**
     * PUT /api/notifications/{id}/read
     */
    public function markAsRead(Request $request, int $id): JsonResponse
    {
        $notification = Notification::where('id', $id)
            ->where('recipient_id', $request->user()->id)
            ->firstOrFail();

        $notification->markAsRead();

        return response()->json(['message' => 'Notification lue.']);
    }

    /**
     * PUT /api/notifications/read-all
     */
    public function markAllAsRead(Request $request): JsonResponse
    {
        Notification::where('recipient_id', $request->user()->id)
            ->where('is_read', false)
            ->update([
            'is_read' => true,
            'read_at' => now(),
        ]);

        return response()->json(['message' => 'Toutes les notifications ont été marquées comme lues.']);
    }
}
