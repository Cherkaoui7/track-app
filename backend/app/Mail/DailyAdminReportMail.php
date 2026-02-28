<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class DailyAdminReportMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    /**
     * @param array{new_orders:int,revenue:float|int,delivered:int,cancelled:int,delayed:int} $stats
     */
    public function __construct(public array $stats)
    {
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Rapport quotidien des commandes'
        );
    }

    public function content(): Content
    {
        $baseUrl = rtrim((string) config('app.frontend_url', config('app.url')), '/');

        return new Content(
            view: 'emails.daily_admin_report',
            with: [
                'stats' => $this->stats,
                'dashboardUrl' => "{$baseUrl}/dashboard",
            ]
        );
    }
}
