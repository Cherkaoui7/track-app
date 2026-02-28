import { useState, useEffect } from 'react';
import { dashboardAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
    Package, TrendingUp, AlertTriangle, CheckCircle, XCircle, RotateCcw,
    DollarSign, Users as UsersIcon, Clock,
} from 'lucide-react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, LineChart, Line,
} from 'recharts';

const CHART_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#6366f1', '#ec4899', '#14b8a6', '#dc2626'];

export default function DashboardPage() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (user?.role === 'client') {
            navigate('/dashboard/orders');
            return;
        }
        loadStats();
    }, []);

    const loadStats = async () => {
        try {
            const res = await dashboardAPI.getStats();
            setStats(res.data);
        } catch (err) {
            console.error('Dashboard error:', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="loading-page" style={{ minHeight: '60vh' }}>
                <div className="spinner" />
                <p>Chargement du dashboard...</p>
            </div>
        );
    }

    if (!stats) return null;

    const kpiCards = [
        { label: 'Total commandes', value: stats.summary.total_orders, icon: Package, color: '#3b82f6', bg: 'rgba(59,130,246,0.12)' },
        { label: 'Livrées', value: stats.summary.delivered, icon: CheckCircle, color: '#10b981', bg: 'rgba(16,185,129,0.12)' },
        { label: 'En retard', value: stats.summary.delayed, icon: AlertTriangle, color: '#f59e0b', bg: 'rgba(245,158,11,0.12)' },
        { label: 'Annulées', value: stats.summary.cancelled, icon: XCircle, color: '#ef4444', bg: 'rgba(239,68,68,0.12)' },
        { label: 'Retournées', value: stats.summary.returned, icon: RotateCcw, color: '#8b5cf6', bg: 'rgba(139,92,246,0.12)' },
        { label: 'Revenu total', value: `${(stats.summary.total_revenue || 0).toLocaleString()} MAD`, icon: DollarSign, color: '#14b8a6', bg: 'rgba(20,184,166,0.12)' },
        { label: 'Taux de livraison', value: `${stats.summary.delivery_rate}%`, icon: TrendingUp, color: '#6366f1', bg: 'rgba(99,102,241,0.12)' },
        { label: 'Clients', value: stats.summary.total_clients, icon: UsersIcon, color: '#ec4899', bg: 'rgba(236,72,153,0.12)' },
    ];

    return (
        <div>
            <div className="page-header">
                <div className="fade-in-up">
                    <h1 className="page-title">Dashboard</h1>
                    <p className="page-subtitle">Bienvenue, {user?.name} 👋</p>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="kpi-grid">
                {kpiCards.map((kpi, i) => (
                    <div
                        className="kpi-card scale-in kpi-hover"
                        key={i}
                        style={{ animationDelay: `${i * 0.1}s`, animationFillMode: 'both' }}
                    >
                        <div className="kpi-icon" style={{ background: kpi.bg }}>
                            <kpi.icon size={22} style={{ color: kpi.color }} />
                        </div>
                        <div className="kpi-value" style={{ color: kpi.color }}>{kpi.value}</div>
                        <div className="kpi-label">{kpi.label}</div>
                    </div>
                ))}
            </div>

            {/* Charts */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: 20, marginBottom: 24 }}>
                {/* Orders by status (Pie) */}
                <div className="card">
                    <div className="card-header">
                        <h4 className="card-title">Répartition par statut</h4>
                    </div>
                    <div style={{ width: '100%', height: 280 }}>
                        <ResponsiveContainer>
                            <PieChart>
                                <Pie
                                    data={stats.orders_by_status}
                                    dataKey="count"
                                    nameKey="label"
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={100}
                                    label={({ label, count }) => `${label} (${count})`}
                                    labelLine={false}
                                >
                                    {stats.orders_by_status.map((entry, i) => (
                                        <Cell key={i} fill={entry.color || CHART_COLORS[i % CHART_COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{ background: '#1f2937', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#f9fafb' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Orders per day (Line) */}
                <div className="card">
                    <div className="card-header">
                        <h4 className="card-title">Commandes par jour</h4>
                    </div>
                    <div style={{ width: '100%', height: 280 }}>
                        <ResponsiveContainer>
                            <LineChart data={stats.orders_per_day}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                <XAxis
                                    dataKey="date"
                                    tick={{ fill: '#6b7280', fontSize: 12 }}
                                    axisLine={{ stroke: 'rgba(255,255,255,0.1)' }}
                                    tickFormatter={(v) => new Date(v).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}
                                />
                                <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} />
                                <Tooltip
                                    contentStyle={{ background: '#1f2937', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#f9fafb' }}
                                    labelFormatter={(v) => new Date(v).toLocaleDateString('fr-FR')}
                                />
                                <Line type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6', r: 4 }} name="Commandes" />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Recent Orders */}
            <div className="card">
                <div className="card-header">
                    <h4 className="card-title">Commandes récentes</h4>
                    <button className="btn btn-secondary btn-sm" onClick={() => navigate('/dashboard/orders')}>
                        Voir tout
                    </button>
                </div>
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Référence</th>
                                <th>Client</th>
                                <th>Statut</th>
                                <th>Montant</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stats.recent_orders?.map((order) => (
                                <tr
                                    key={order.id}
                                    style={{ cursor: 'pointer' }}
                                    onClick={() => navigate(`/dashboard/orders/${order.id}`)}
                                >
                                    <td style={{ fontWeight: 600, color: 'var(--primary-400)' }}>{order.reference}</td>
                                    <td>{order.customer?.name || '—'}</td>
                                    <td>
                                        <span
                                            className="badge"
                                            style={{
                                                backgroundColor: `${order.status?.color}20`,
                                                color: order.status?.color,
                                            }}
                                        >
                                            {order.status?.label || order.status?.name}
                                        </span>
                                    </td>
                                    <td>{order.total_amount} MAD</td>
                                    <td style={{ color: 'var(--text-muted)' }}>
                                        {new Date(order.created_at).toLocaleDateString('fr-FR')}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
