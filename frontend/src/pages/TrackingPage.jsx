import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { trackingAPI } from '../services/api';
import echo from '../services/echo';
import {
    Search, Package, CheckCircle, Cog, Truck, MapPin, XCircle, RotateCcw, AlertTriangle,
    ShoppingCart,
} from 'lucide-react';

const ICONS = {
    'shopping-cart': ShoppingCart,
    'check-circle': CheckCircle,
    'cog': Cog,
    'truck': Truck,
    'map-pin': MapPin,
    'package': Package,
    'x-circle': XCircle,
    'rotate-ccw': RotateCcw,
    'alert-triangle': AlertTriangle,
};

export default function TrackingPage() {
    const { trackingCode: urlCode } = useParams();
    const navigate = useNavigate();
    const [code, setCode] = useState(urlCode || '');
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (urlCode) {
            setCode(urlCode);
            fetchTracking(urlCode);
        }
    }, [urlCode]);

    // WebSocket listener
    useEffect(() => {
        if (!order || !order.tracking_code) return;

        const channel = echo.channel(`order.${order.tracking_code}`);

        channel.listen('.OrderStatusUpdated', (e) => {
            if (!e?.order?.status) return;

            setOrder(prevOrder => {
                if (!prevOrder) return prevOrder;

                const newTimelineEntry = e.statusHistory ? {
                    from: e.statusHistory.fromStatus ? {
                        name: e.statusHistory.fromStatus.name,
                        label: e.statusHistory.fromStatus.label,
                        color: e.statusHistory.fromStatus.color,
                        icon: e.statusHistory.fromStatus.icon,
                    } : null,
                    to: e.statusHistory.toStatus ? {
                        name: e.statusHistory.toStatus.name,
                        label: e.statusHistory.toStatus.label,
                        color: e.statusHistory.toStatus.color,
                        icon: e.statusHistory.toStatus.icon,
                    } : {
                        name: e.order.status.name,
                        label: e.order.status.label,
                        color: e.order.status.color,
                        icon: e.order.status.icon,
                    },
                    date: e.statusHistory.created_at || e.updated_at || processDateEvent(e.timestamp),
                } : {
                    from: null,
                    to: {
                        name: e.order.status.name,
                        label: e.order.status.label,
                        color: e.order.status.color,
                        icon: e.order.status.icon,
                    },
                    date: e.updated_at || processDateEvent(e.timestamp),
                };

                const updatedTimeline = [...(prevOrder.timeline || []), newTimelineEntry];

                return {
                    ...prevOrder,
                    status: {
                        name: e.order.status.name,
                        label: e.order.status.label,
                        color: e.order.status.color,
                        icon: e.order.status.icon,
                    },
                    delivered_at: e.order.delivered_at,
                    timeline: updatedTimeline,
                };
            });
        });

        return () => {
            echo.leaveChannel(`order.${order.tracking_code}`);
        };
    }, [order?.tracking_code]);

    const processDateEvent = (ts) => new Date(ts * 1000).toISOString();

    const fetchTracking = async (trackCode) => {
        setLoading(true);
        setError('');
        setOrder(null);
        try {
            const res = await trackingAPI.track(trackCode);
            setOrder(res.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Commande introuvable.');
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        if (code.trim()) {
            navigate(`/track/${code.trim()}`);
        }
    };

    const formatDate = (date) => {
        if (!date) return '—';
        return new Date(date).toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    // Determine which steps are completed
    const getStatusProgress = () => {
        if (!order) return {};
        const completedSteps = order.timeline?.map((t) => t.to.name) || [];
        return { completedSteps };
    };

    const { completedSteps } = getStatusProgress();

    return (
        <div className="tracking-page">
            {/* Nav bar */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', maxWidth: 800, margin: '0 auto 40px' }}>
                <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
                    <div className="sidebar-logo-icon" style={{ width: 36, height: 36, fontSize: '0.9rem' }}>TO</div>
                    <span className="sidebar-logo-text" style={{ fontSize: '1.1rem' }}>TrackOrder</span>
                </Link>
                <Link to="/login" className="btn btn-secondary btn-sm">
                    Connexion
                </Link>
            </div>

            <div className="tracking-container">
                {/* Hero */}
                <div className="tracking-hero">
                    <h1>📦 Suivez votre commande</h1>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: 24, fontSize: '1.05rem' }}>
                        Entrez votre code de suivi pour voir l'état de votre commande en temps réel
                    </p>

                    <form className="tracking-search" onSubmit={handleSearch}>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="Entrez votre code (ex: ORD-XXXXXXXX)"
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            id="tracking-input"
                        />
                        <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                            {loading ? <div className="spinner" style={{ width: 20, height: 20 }} /> : <Search size={20} />}
                            Suivre
                        </button>
                    </form>
                </div>

                {/* Error */}
                {error && <div className="alert alert-error" style={{ maxWidth: 500, margin: '0 auto' }}>{error}</div>}

                {/* Order result */}
                {order && (
                    <div style={{ animation: 'slideUp 0.5s ease' }}>
                        {/* Status progress bar */}
                        {!['CANCELLED', 'RETURNED', 'FAILED'].includes(order.status.name) && (
                            <div className="card" style={{ marginBottom: 24, padding: 32 }}>
                                <div className="tracking-status-bar">
                                    {order.all_statuses
                                        ?.filter((s) => ['PLACED', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'IN_TRANSIT', 'DELIVERED'].includes(s.name))
                                        .map((status, i) => {
                                            const isCompleted = completedSteps?.includes(status.name);
                                            const isCurrent = order.status.name === status.name;
                                            const Icon = ICONS[status.icon] || Package;
                                            return (
                                                <div className="tracking-step" key={status.name}>
                                                    <div className={`tracking-step-dot ${isCompleted ? 'completed' : ''} ${isCurrent ? 'current' : ''}`}>
                                                        <Icon size={18} />
                                                    </div>
                                                    <span className={`tracking-step-label ${isCurrent ? 'active' : ''}`}>
                                                        {status.label}
                                                    </span>
                                                </div>
                                            );
                                        })}
                                </div>
                            </div>
                        )}

                        {/* Status banner for cancelled/returned/failed */}
                        {['CANCELLED', 'RETURNED', 'FAILED'].includes(order.status.name) && (
                            <div className="card" style={{ marginBottom: 24, textAlign: 'center', padding: 32 }}>
                                <div style={{
                                    width: 64, height: 64, borderRadius: '50%', margin: '0 auto 16px',
                                    background: `${order.status.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center'
                                }}>
                                    {order.status.name === 'CANCELLED' ? <XCircle size={32} color={order.status.color} /> :
                                        order.status.name === 'RETURNED' ? <RotateCcw size={32} color={order.status.color} /> :
                                            <AlertTriangle size={32} color={order.status.color} />}
                                </div>
                                <h3 style={{ color: order.status.color, marginBottom: 8 }}>{order.status.label}</h3>
                            </div>
                        )}

                        {/* Order info */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: 20, marginBottom: 24 }}>
                            <div className="card">
                                <h4 style={{ marginBottom: 16 }}>📋 Détails de la commande</h4>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                    <div className="flex justify-between">
                                        <span style={{ color: 'var(--text-secondary)' }}>Code de suivi</span>
                                        <span style={{ fontWeight: 600, color: 'var(--primary-400)' }}>{order.tracking_code}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span style={{ color: 'var(--text-secondary)' }}>Référence</span>
                                        <span>{order.reference}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span style={{ color: 'var(--text-secondary)' }}>Client</span>
                                        <span>{order.customer_name}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span style={{ color: 'var(--text-secondary)' }}>Ville</span>
                                        <span>{order.shipping_city}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span style={{ color: 'var(--text-secondary)' }}>Transporteur</span>
                                        <span>{order.carrier || '—'}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span style={{ color: 'var(--text-secondary)' }}>Express</span>
                                        <span className="badge" style={{
                                            backgroundColor: order.is_express ? 'rgba(245,158,11,0.15)' : 'rgba(107,114,128,0.15)',
                                            color: order.is_express ? '#f59e0b' : '#6b7280',
                                        }}>
                                            {order.is_express ? '⚡ Oui' : 'Standard'}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span style={{ color: 'var(--text-secondary)' }}>Montant total</span>
                                        <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>{order.total_amount} {order.currency}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span style={{ color: 'var(--text-secondary)' }}>Livraison estimée</span>
                                        <span>{formatDate(order.estimated_delivery_at)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span style={{ color: 'var(--text-secondary)' }}>Date de commande</span>
                                        <span>{formatDate(order.created_at)}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Articles */}
                            <div className="card">
                                <h4 style={{ marginBottom: 16 }}>🛒 Articles</h4>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                                    {order.items?.map((item, i) => (
                                        <div key={i} style={{
                                            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                            padding: 12, background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)',
                                            border: '1px solid var(--border-color)',
                                        }}>
                                            <div>
                                                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{item.product_name}</div>
                                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Qté: {item.quantity}</div>
                                            </div>
                                            <div style={{ fontWeight: 600, color: 'var(--primary-400)' }}>{item.total_price} MAD</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Timeline */}
                        <div className="card">
                            <h4 style={{ marginBottom: 24 }}>📍 Historique de suivi</h4>
                            <div className="timeline">
                                {order.timeline?.slice().reverse().map((entry, i) => {
                                    const Icon = ICONS[entry.to.icon] || Package;
                                    const isFirst = i === 0;
                                    return (
                                        <div className="timeline-item" key={i}>
                                            <div
                                                className={`timeline-dot ${isFirst ? 'active' : ''}`}
                                                style={{ borderColor: entry.to.color, color: entry.to.color }}
                                            />
                                            <div className="timeline-content">
                                                <div className="flex items-center gap-8">
                                                    <Icon size={16} style={{ color: entry.to.color }} />
                                                    <span className="timeline-title" style={{ color: entry.to.color }}>
                                                        {entry.to.label}
                                                    </span>
                                                </div>
                                                <div className="timeline-date">{formatDate(entry.date)}</div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                )}

                {/* No result info */}
                {!order && !loading && !error && (
                    <div style={{ textAlign: 'center', marginTop: 60, color: 'var(--text-muted)' }}>
                        <Package size={64} style={{ margin: '0 auto 16px', opacity: 0.3 }} />
                        <p>Entrez votre code de suivi pour commencer</p>
                    </div>
                )}
            </div>
        </div>
    );
}
