import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ordersAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
    AlertTriangle,
    ArrowLeft,
    CheckCircle,
    Cog,
    MapPin,
    Package,
    RotateCcw,
    ShoppingCart,
    Truck,
    XCircle,
} from 'lucide-react';

const ICONS = {
    'shopping-cart': ShoppingCart,
    'check-circle': CheckCircle,
    cog: Cog,
    truck: Truck,
    'map-pin': MapPin,
    package: Package,
    'x-circle': XCircle,
    'rotate-ccw': RotateCcw,
    'alert-triangle': AlertTriangle,
};

const STATUS_TRANSITIONS = {
    PLACED: ['CONFIRMED', 'CANCELLED'],
    CONFIRMED: ['PROCESSING', 'CANCELLED'],
    PROCESSING: ['SHIPPED', 'CANCELLED'],
    SHIPPED: ['IN_TRANSIT', 'CANCELLED'],
    IN_TRANSIT: ['DELIVERED', 'FAILED', 'RETURNED'],
    DELIVERED: ['RETURNED'],
    CANCELLED: [],
    RETURNED: [],
    FAILED: ['PROCESSING'],
};

export default function OrderDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { hasRole } = useAuth();

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [statusLoading, setStatusLoading] = useState(false);
    const [statusNote, setStatusNote] = useState('');

    useEffect(() => {
        loadOrder();
    }, [id]);

    const loadOrder = async () => {
        try {
            const res = await ordersAPI.get(id);
            setOrder(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (newStatus) => {
        setStatusLoading(true);
        try {
            await ordersAPI.updateStatus(id, { status: newStatus, notes: statusNote });
            setStatusNote('');
            await loadOrder();
        } catch (err) {
            alert(err.response?.data?.message || 'Erreur');
        } finally {
            setStatusLoading(false);
        }
    };

    const formatDate = (value) => {
        if (!value) return '—';

        return new Date(value).toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    if (loading) {
        return (
            <div className="loading-page" style={{ minHeight: '60vh' }}>
                <div className="spinner" />
                <p>Chargement...</p>
            </div>
        );
    }

    if (!order) {
        return <div style={{ textAlign: 'center', padding: 60 }}><p>Commande introuvable</p></div>;
    }

    const allowedTransitions = STATUS_TRANSITIONS[order.status?.name] || [];

    return (
        <div className="fade-in">
            <div className="page-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => navigate('/dashboard/orders')}>
                        <ArrowLeft size={16} />
                    </button>
                    <div>
                        <h1 className="page-title">Commande {order.reference}</h1>
                        <p className="page-subtitle">
                            Code de suivi:{' '}
                            <span style={{ color: 'var(--primary-400)', fontWeight: 600 }}>{order.tracking_code}</span>
                        </p>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <span
                        className="badge"
                        style={{
                            backgroundColor: `${order.status?.color}20`,
                            color: order.status?.color,
                            fontSize: '0.9rem',
                            padding: '8px 16px',
                        }}
                    >
                        {order.status?.label}
                    </span>
                </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: 20, marginBottom: 24 }}>
                <div className="card">
                    <h4 style={{ marginBottom: 16 }}>Informations</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {[
                            ['Client', order.customer_name],
                            ['Email', order.customer_email],
                            ['Telephone', order.customer_phone || '—'],
                            ['Adresse', order.shipping_address],
                            ['Ville', `${order.shipping_city} ${order.shipping_postal_code}`],
                            ['Transporteur', order.carrier || '—'],
                            ['Express', order.is_express ? 'Oui' : 'Standard'],
                            ['Montant', `${order.total_amount} ${order.currency}`],
                            ['Livraison estimee', formatDate(order.estimated_delivery_at)],
                            ['Creee le', formatDate(order.created_at)],
                        ].map(([label, value]) => (
                            <div key={label} className="flex justify-between" style={{ fontSize: '0.9rem' }}>
                                <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
                                <span style={{ fontWeight: 500, textAlign: 'right', maxWidth: '60%' }}>{value}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="card">
                    <h4 style={{ marginBottom: 16 }}>Articles ({order.items?.length || 0})</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                        {order.items?.map((item, index) => (
                            <div
                                key={index}
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    padding: 12,
                                    background: 'var(--bg-glass)',
                                    borderRadius: 'var(--radius-md)',
                                    border: '1px solid var(--border-color)',
                                }}
                            >
                                <div>
                                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{item.product_name}</div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                        {item.product_sku ? `SKU: ${item.product_sku} • ` : ''}
                                        Qte: {item.quantity} × {item.unit_price} MAD
                                    </div>
                                </div>
                                <div style={{ fontWeight: 700, color: 'var(--primary-400)' }}>{item.total_price} MAD</div>
                            </div>
                        ))}
                        <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '8px 0', fontWeight: 700, fontSize: '1.1rem' }}>
                            Total: {order.total_amount} {order.currency}
                        </div>
                    </div>
                </div>
            </div>

            {hasRole('admin', 'logistics') && allowedTransitions.length > 0 && (
                <div className="card" style={{ marginBottom: 24 }}>
                    <h4 style={{ marginBottom: 16 }}>Changer le statut</h4>
                    <div className="form-group" style={{ marginBottom: 16 }}>
                        <label className="form-label">Note (optionnel)</label>
                        <input
                            className="form-input"
                            value={statusNote}
                            onChange={(e) => setStatusNote(e.target.value)}
                            placeholder="Ajouter une note au changement de statut..."
                        />
                    </div>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        {allowedTransitions.map((statusName) => (
                            <button
                                key={statusName}
                                className={`btn ${statusName === 'CANCELLED' ? 'btn-danger' : 'btn-primary'} btn-sm`}
                                onClick={() => updateStatus(statusName)}
                                disabled={statusLoading}
                            >
                                {statusLoading ? <div className="spinner" style={{ width: 14, height: 14 }} /> : null}
                                {'-> '} {statusName.replaceAll('_', ' ')}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            <div className="card">
                <h4 style={{ marginBottom: 24 }}>Historique des statuts</h4>
                <div className="timeline">
                    {order.status_history?.map((entry, index) => {
                        const Icon = ICONS[entry.to_status?.icon] || Package;
                        const isFirst = index === 0;

                        return (
                            <div className="timeline-item" key={entry.id || index}>
                                <div
                                    className={`timeline-dot ${isFirst ? 'active' : ''}`}
                                    style={{ borderColor: entry.to_status?.color, color: entry.to_status?.color }}
                                />
                                <div className="timeline-content">
                                    <div className="flex items-center gap-8">
                                        <Icon size={16} style={{ color: entry.to_status?.color }} />
                                        <span className="timeline-title">
                                            {entry.from_status ? (
                                                <>
                                                    {entry.from_status?.label} {'-> '}
                                                    <span style={{ color: entry.to_status?.color }}>{entry.to_status?.label}</span>
                                                </>
                                            ) : (
                                                <span style={{ color: entry.to_status?.color }}>{entry.to_status?.label}</span>
                                            )}
                                        </span>
                                    </div>
                                    {entry.notes && (
                                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                                            {entry.notes}
                                        </p>
                                    )}
                                    <div className="timeline-date">
                                        {formatDate(entry.created_at)}
                                        {entry.user && <span> — par {entry.user.name}</span>}
                                        <span style={{ marginLeft: 8, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                            ({entry.source})
                                        </span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
