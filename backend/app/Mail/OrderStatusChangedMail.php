<?php

namespace App\Mail;

use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class OrderStatusChangedMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(
        public Order $order,
        public string $messageText
    ) {
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Mise a jour commande {$this->order->tracking_code}"
        );
    }

    public function content(): Content
    {
        $baseUrl = rtrim((string) config('app.frontend_url', config('app.url')), '/');

        return new Content(
            view: 'emails.order_status',
            with: [
                'order' => $this->order,
                'messageText' => $this->messageText,
                'trackingUrl' => "{$baseUrl}/track/{$this->order->tracking_code}",
            ]
        );
    }
}
