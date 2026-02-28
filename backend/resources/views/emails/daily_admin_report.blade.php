<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Rapport quotidien des commandes</title>
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f9fafb; }
        .container { max-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); }
        .header { background: #111827; padding: 24px; text-align: center; color: #ffffff; }
        .header h2 { margin: 0; font-size: 20px; font-weight: 600; }
        .content { padding: 32px; }
        .stat-box { background: #f3f4f6; padding: 16px; border-radius: 6px; text-align: center; }
        .stat-box.primary { background: #eff6ff; border: 1px solid #bfdbfe; }
        .stat-value { font-size: 24px; font-weight: 700; color: #111827; margin-top: 8px; }
        .stat-label { font-size: 13px; color: #6b7280; text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600; }
        .footer { background: #f9fafb; padding: 24px; text-align: center; font-size: 13px; color: #6b7280; border-top: 1px solid #e5e7eb; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h2>TrackOrder - Rapport quotidien</h2>
        </div>

        <div class="content">
            <h3 style="margin-top: 0; color: #111827;">Resume du {{ now()->subDay()->format('d/m/Y') }}</h3>

            <p>Bonjour l'equipe admin,</p>
            <p>Voici le recapitulatif de l'activite des commandes pour la journee d'hier.</p>

            <table width="100%" cellpadding="0" cellspacing="16" border="0" style="margin: 24px 0;">
                <tr>
                    <td class="stat-box primary" width="50%">
                        <div class="stat-label">Nouvelles commandes</div>
                        <div class="stat-value" style="color: #3b82f6;">{{ $stats['new_orders'] }}</div>
                    </td>
                    <td class="stat-box primary" width="50%">
                        <div class="stat-label">Revenu genere</div>
                        <div class="stat-value" style="color: #10b981;">{{ number_format($stats['revenue'], 2) }} MAD</div>
                    </td>
                </tr>
                <tr>
                    <td class="stat-box" width="50%">
                        <div class="stat-label">Commandes livrees</div>
                        <div class="stat-value">{{ $stats['delivered'] }}</div>
                    </td>
                    <td class="stat-box" width="50%">
                        <div class="stat-label">Nouvelles annulations</div>
                        <div class="stat-value" style="color: #ef4444;">{{ $stats['cancelled'] }}</div>
                    </td>
                </tr>
            </table>

            @if($stats['delayed'] > 0)
                <div style="background: #fef2f2; border-left: 4px solid #ef4444; padding: 16px; margin-top: 24px;">
                    <strong style="color: #b91c1c;">Attention:</strong>
                    {{ $stats['delayed'] }} commande(s) depassent leur date de livraison estimee.
                </div>
            @endif

            <div style="text-align: center; margin-top: 32px;">
                <a href="{{ $dashboardUrl }}" style="display: inline-block; padding: 12px 24px; background-color: #111827; color: #ffffff !important; text-decoration: none; border-radius: 6px; font-weight: 600;">
                    Acceder au dashboard
                </a>
            </div>
        </div>

        <div class="footer">
            Cet email a ete envoye automatiquement par le planificateur systeme.<br>
            &copy; {{ date('Y') }} TrackOrder.
        </div>
    </div>
</body>
</html>
