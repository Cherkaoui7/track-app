<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Commande {{ $order->tracking_code }}</title>
    <style>
        body { font-family: sans-serif; font-size: 14px; color: #333; }
        .header { border-bottom: 2px solid #3b82f6; padding-bottom: 10px; margin-bottom: 30px; }
        .title { color: #111827; font-size: 24px; font-weight: bold; margin: 0; }
        .details-table { width: 100%; margin-bottom: 30px; }
        .details-table td { padding: 5px 0; }
        .label { font-weight: bold; color: #6b7280; width: 150px; }
        .items-table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
        .items-table th { background-color: #f3f4f6; text-align: left; padding: 10px; border-bottom: 2px solid #d1d5db; }
        .items-table td { padding: 10px; border-bottom: 1px solid #e5e7eb; }
        .total-row { font-weight: bold; background-color: #f9fafb; }
        .footer { text-align: center; color: #9ca3af; font-size: 12px; margin-top: 50px; border-top: 1px solid #e5e7eb; padding-top: 10px; }
        .badge { display: inline-block; padding: 3px 8px; border-radius: 4px; font-size: 12px; font-weight: bold; }
    </style>
</head>
<body>
    <div class="header">
        <h1 class="title">Détail de la commande</h1>
        <p style="margin: 5px 0; color: #6b7280;">Document généré le {{ now()->format('d/m/Y H:i') }}</p>
    </div>

    <table class="details-table">
        <tr>
            <td class="label">Code de suivi :</td>
            <td style="font-weight: bold; color: #3b82f6;">{{ $order->tracking_code }}</td>
            <td class="label">Statut :</td>
            <td>
                <span style="color: {{ $order->status->color }}">{{ $order->status->label }}</span>
            </td>
        </tr>
        <tr>
            <td class="label">Référence :</td>
            <td>{{ $order->reference }}</td>
            <td class="label">Date :</td>
            <td>{{ $order->created_at->format('d/m/Y H:i') }}</td>
        </tr>
        <tr>
            <td class="label">Client :</td>
            <td>{{ $order->customer_name }}</td>
            <td class="label">Transporteur :</td>
            <td>{{ $order->carrier ?? 'Non spécifié' }}</td>
        </tr>
        <tr>
            <td class="label">Adresse :</td>
            <td colspan="3">
                {{ $order->shipping_address }}<br>
                {{ $order->shipping_postal_code }} {{ $order->shipping_city }}, {{ $order->shipping_country }}
            </td>
        </tr>
    </table>

    <h2 style="font-size: 18px; margin-bottom: 10px;">Articles</h2>
    <table class="items-table">
        <thead>
            <tr>
                <th>Produit</th>
                <th style="text-align: center;">Qté</th>
                <th style="text-align: right;">Prix unitaire</th>
                <th style="text-align: right;">Total</th>
            </tr>
        </thead>
        <tbody>
            @foreach($order->items as $item)
            <tr>
                <td>{{ $item->product_name }}</td>
                <td style="text-align: center;">{{ $item->quantity }}</td>
                <td style="text-align: right;">{{ number_format($item->unit_price, 2) }} {{ $order->currency }}</td>
                <td style="text-align: right; font-weight: bold;">{{ number_format($item->total_price, 2) }} {{ $order->currency }}</td>
            </tr>
            @endforeach
            <tr class="total-row">
                <td colspan="3" style="text-align: right; padding: 15px 10px;">Montant Total :</td>
                <td style="text-align: right; font-size: 16px; color: #3b82f6; padding: 15px 10px;">{{ number_format($order->total_amount, 2) }} {{ $order->currency }}</td>
            </tr>
        </tbody>
    </table>

    <div class="footer">
        Merci de votre confiance. Pour suivre votre commande en direct, rendez-vous sur {{ config('app.url') }}:5173/track/{{ $order->tracking_code }}
    </div>
</body>
</html>
