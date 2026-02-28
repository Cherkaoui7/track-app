<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Mise Ã  jour de votre commande</title>
    <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f9fafb; }
        .container { max-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1); }
        .header { background: #111827; padding: 24px; text-align: center; color: #ffffff; }
        .header h2 { margin: 0; font-size: 20px; font-weight: 600; }
        .content { padding: 32px; }
        .status-box { background: #f3f4f6; border-left: 4px solid #3b82f6; padding: 16px; margin: 24px 0; border-radius: 4px; }
        .button { display: inline-block; padding: 12px 24px; background-color: #3b82f6; color: #ffffff !important; text-decoration: none; border-radius: 6px; font-weight: 600; margin-top: 16px; }
        .footer { background: #f9fafb; padding: 24px; text-align: center; font-size: 13px; color: #6b7280; border-top: 1px solid #e5e7eb; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h2>TrackOrder</h2>
        </div>
        
        <div class="content">
            <h3 style="margin-top: 0; color: #111827;">Mise Ã  jour de votre commande</h3>
            
            <p>Bonjour <strong>{{ $order->customer_name }}</strong>,</p>
            
            <p>{{ $messageText }}</p>
            
            <div class="status-box">
                <div style="font-size: 14px; color: #6b7280; margin-bottom: 4px;">Nouveau statut</div>
                <div style="font-size: 18px; font-weight: 600; color: #111827;">{{ $order->status->label }}</div>
                
                <div style="margin-top: 12px; font-size: 14px; color: #6b7280; margin-bottom: 4px;">RÃ©fÃ©rence</div>
                <div style="font-weight: 500; color: #111827;">{{ $order->reference }}</div>
            </div>
            
            <div style="text-align: center; margin: 32px 0;">
                <a href="{{ $trackingUrl }}" class="button">
                    Suivre ma commande en direct
                </a>
            </div>
        </div>
        
        <div class="footer">
            Cet email a Ã©tÃ© envoyÃ© automatiquement, merci de ne pas y rÃ©pondre.<br>
            Â© {{ date('Y') }} TrackOrder. Tous droits rÃ©servÃ©s.
        </div>
    </div>
</body>
</html>
