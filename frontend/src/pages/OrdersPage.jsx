import { useEffect, useMemo, useState } from 'react';
import { dashboardAPI, ordersAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Eye, Plus, Search, Trash2, X } from 'lucide-react';

export default function OrdersPage() {
    const { hasRole } = useAuth();
    const navigate = useNavigate();

    const [orders, setOrders] = useState([]);
    const [statuses, setStatuses] = useState([]);
    const [pagination, setPagination] = useState({});
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);

    const [searchInput, setSearchInput] = useState('');
    const [filters, setFilters] = useState({
        search: '',
        status: '',
        page: 1,
        per_page: 10,
    });

    const queryParams = useMemo(() => ({ ...filters }), [filters]);

    useEffect(() => {
        loadStatuses();
    }, []);

    useEffect(() => {
        loadOrders();
    }, [queryParams]);

    const loadStatuses = async () => {
        try {
            const res = await dashboardAPI.getStatuses();
            setStatuses(res.data || []);
        } catch {
            // ignore
        }
    };

    const loadOrders = async () => {
        setLoading(true);
        try {
            const res = await ordersAPI.list(queryParams);
            setOrders(res.data.data || []);
            setPagination({
                current_page: res.data.current_page,
                last_page: res.data.last_page,
                total: res.data.total,
            });
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        setFilters((prev) => ({
            ...prev,
            search: searchInput.trim(),
            page: 1,
        }));
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Supprimer cette commande ?')) return;

        try {
            await ordersAPI.delete(id);
            await loadOrders();
        } catch (err) {
            alert(err.response?.data?.message || 'Erreur');
        }
    };

    const formatDate = (value) => {
        return value
            ? new Date(value).toLocaleDateString('fr-FR', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            })
            : '—';
    };

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Commandes</h1>
                    <p className="page-subtitle">{pagination.total || 0} commandes au total</p>
                </div>
                {hasRole('admin', 'logistics', 'client') && (
                    <button className="btn btn-primary" onClick={() => setShowCreateModal(true)}>
                        <Plus size={18} /> Nouvelle commande
                    </button>
                )}
            </div>

            <div className="card" style={{ marginBottom: 24 }}>
                <form onSubmit={handleSearch} style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
                    <div className="form-group" style={{ flex: '1 1 250px' }}>
                        <label className="form-label">Recherche</label>
                        <input
                            type="text"
                            className="form-input"
                            placeholder="Reference, code suivi, client..."
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                        />
                    </div>
                    <div className="form-group" style={{ flex: '0 0 180px' }}>
                        <label className="form-label">Statut</label>
                        <select
                            className="form-select"
                            value={filters.status}
                            onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value, page: 1 }))}
                        >
                            <option value="">Tous</option>
                            {statuses.map((status) => (
                                <option key={status.id} value={status.name}>{status.label}</option>
                            ))}
                        </select>
                    </div>
                    <button type="submit" className="btn btn-primary">
                        <Search size={16} /> Filtrer
                    </button>
                </form>
            </div>

            <div className="card" style={{ padding: 0 }}>
                {loading ? (
                    <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}>
                        <div className="spinner" />
                    </div>
                ) : orders.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>
                        <p>Aucune commande trouvee</p>
                    </div>
                ) : (
                    <div className="table-container" style={{ border: 'none' }}>
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Reference</th>
                                    <th>Code suivi</th>
                                    <th>Client</th>
                                    <th>Ville</th>
                                    <th>Statut</th>
                                    <th>Montant</th>
                                    <th>Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody className="fade-in">
                                {orders.map((order, index) => (
                                    <tr
                                        key={order.id}
                                        className="table-row-hover fade-in-up"
                                        style={{ animationDelay: `${index * 0.05}s`, animationFillMode: 'both' }}
                                    >
                                        <td style={{ fontWeight: 600 }}>{order.reference}</td>
                                        <td style={{ color: 'var(--primary-400)', fontWeight: 500 }}>{order.tracking_code}</td>
                                        <td>{order.customer_name}</td>
                                        <td>{order.shipping_city}</td>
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
                                        <td style={{ fontWeight: 600 }}>{order.total_amount} {order.currency}</td>
                                        <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{formatDate(order.created_at)}</td>
                                        <td>
                                            <div style={{ display: 'flex', gap: 6 }}>
                                                <button
                                                    className="btn btn-secondary btn-sm"
                                                    onClick={() => navigate(`/dashboard/orders/${order.id}`)}
                                                    title="Voir"
                                                >
                                                    <Eye size={14} />
                                                </button>
                                                {hasRole('admin') && (
                                                    <button
                                                        className="btn btn-danger btn-sm"
                                                        onClick={() => handleDelete(order.id)}
                                                        title="Supprimer"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {pagination.last_page > 1 && (
                    <div className="pagination" style={{ padding: 16 }}>
                        <button
                            className="pagination-btn"
                            disabled={pagination.current_page <= 1}
                            onClick={() => setFilters((prev) => ({ ...prev, page: prev.page - 1 }))}
                        >
                            <ChevronLeft size={16} />
                        </button>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                            Page {pagination.current_page} / {pagination.last_page}
                        </span>
                        <button
                            className="pagination-btn"
                            disabled={pagination.current_page >= pagination.last_page}
                            onClick={() => setFilters((prev) => ({ ...prev, page: prev.page + 1 }))}
                        >
                            <ChevronRight size={16} />
                        </button>
                    </div>
                )}
            </div>

            {showCreateModal && (
                <CreateOrderModal
                    onClose={() => setShowCreateModal(false)}
                    onCreated={async () => {
                        setShowCreateModal(false);
                        await loadOrders();
                    }}
                />
            )}
        </div>
    );
}

function CreateOrderModal({ onClose, onCreated }) {
    const [form, setForm] = useState({
        customer_name: '',
        customer_email: '',
        customer_phone: '',
        shipping_address: '',
        shipping_city: '',
        shipping_postal_code: '',
        carrier: '',
        is_express: false,
        estimated_delivery_at: '',
        notes: '',
        items: [{ product_name: '', quantity: 1, unit_price: 0 }],
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleItemChange = (index, field, value) => {
        setForm((prev) => {
            const nextItems = [...prev.items];
            nextItems[index] = {
                ...nextItems[index],
                [field]: value,
            };

            return {
                ...prev,
                items: nextItems,
            };
        });
    };

    const addItem = () => {
        setForm((prev) => ({
            ...prev,
            items: [...prev.items, { product_name: '', quantity: 1, unit_price: 0 }],
        }));
    };

    const removeItem = (index) => {
        setForm((prev) => ({
            ...prev,
            items: prev.items.filter((_, current) => current !== index),
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await ordersAPI.create(form);
            onCreated();
        } catch (err) {
            const validationErrors = err.response?.data?.errors;
            if (validationErrors) {
                setError(Object.values(validationErrors).flat().join(' '));
            } else {
                setError(err.response?.data?.message || 'Erreur lors de la creation.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 700 }}>
                <div className="modal-header">
                    <h3 className="modal-title">Nouvelle commande</h3>
                    <button className="modal-close" onClick={onClose}><X size={20} /></button>
                </div>

                {error && <div className="alert alert-error">{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <div className="grid-2">
                            <div className="form-group">
                                <label className="form-label">Nom client *</label>
                                <input name="customer_name" className="form-input" value={form.customer_name} onChange={handleChange} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Email client *</label>
                                <input name="customer_email" type="email" className="form-input" value={form.customer_email} onChange={handleChange} required />
                            </div>
                        </div>

                        <div className="grid-2">
                            <div className="form-group">
                                <label className="form-label">Telephone</label>
                                <input name="customer_phone" className="form-input" value={form.customer_phone} onChange={handleChange} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Transporteur</label>
                                <input name="carrier" className="form-input" placeholder="DHL, Amana Express..." value={form.carrier} onChange={handleChange} />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Adresse de livraison *</label>
                            <input name="shipping_address" className="form-input" value={form.shipping_address} onChange={handleChange} required />
                        </div>

                        <div className="grid-2">
                            <div className="form-group">
                                <label className="form-label">Ville *</label>
                                <input name="shipping_city" className="form-input" value={form.shipping_city} onChange={handleChange} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Code postal *</label>
                                <input name="shipping_postal_code" className="form-input" value={form.shipping_postal_code} onChange={handleChange} required />
                            </div>
                        </div>

                        <div className="grid-2">
                            <div className="form-group">
                                <label className="form-label">Livraison estimee</label>
                                <input name="estimated_delivery_at" type="date" className="form-input" value={form.estimated_delivery_at} onChange={handleChange} />
                            </div>
                            <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: 8, paddingTop: 24 }}>
                                <input
                                    type="checkbox"
                                    id="is_express"
                                    checked={form.is_express}
                                    onChange={(e) => setForm((prev) => ({ ...prev, is_express: e.target.checked }))}
                                />
                                <label htmlFor="is_express" style={{ fontSize: '0.9rem' }}>Livraison express</label>
                            </div>
                        </div>

                        <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                <label className="form-label" style={{ fontSize: '1rem', fontWeight: 600 }}>Articles</label>
                                <button type="button" className="btn btn-secondary btn-sm" onClick={addItem}>
                                    <Plus size={14} /> Ajouter
                                </button>
                            </div>
                            {form.items.map((item, index) => (
                                <div key={index} style={{ display: 'flex', gap: 8, marginBottom: 8, alignItems: 'flex-end' }}>
                                    <div className="form-group" style={{ flex: 2 }}>
                                        <input
                                            className="form-input"
                                            placeholder="Nom du produit"
                                            value={item.product_name}
                                            onChange={(e) => handleItemChange(index, 'product_name', e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="form-group" style={{ flex: '0 0 80px' }}>
                                        <input
                                            type="number"
                                            className="form-input"
                                            value={item.quantity}
                                            min="1"
                                            onChange={(e) => handleItemChange(index, 'quantity', Number.parseInt(e.target.value || '1', 10))}
                                            required
                                        />
                                    </div>
                                    <div className="form-group" style={{ flex: '0 0 120px' }}>
                                        <input
                                            type="number"
                                            className="form-input"
                                            placeholder="Prix"
                                            step="0.01"
                                            value={item.unit_price}
                                            onChange={(e) => handleItemChange(index, 'unit_price', Number.parseFloat(e.target.value || '0'))}
                                            required
                                        />
                                    </div>
                                    {form.items.length > 1 && (
                                        <button type="button" className="btn btn-danger btn-sm" onClick={() => removeItem(index)} style={{ marginBottom: 1 }}>
                                            <X size={14} />
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>

                        <div className="form-group">
                            <label className="form-label">Notes</label>
                            <textarea name="notes" className="form-textarea" value={form.notes} onChange={handleChange} />
                        </div>

                        <button type="submit" className="btn btn-primary btn-lg w-full" disabled={loading}>
                            {loading ? <div className="spinner" style={{ width: 20, height: 20 }} /> : <Plus size={18} />}
                            {loading ? 'Creation...' : 'Creer la commande'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
