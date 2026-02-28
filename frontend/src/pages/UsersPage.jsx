import { useEffect, useMemo, useState } from 'react';
import { usersAPI } from '../services/api';
import { Edit3, Search, Shield, Trash2, UserPlus, X } from 'lucide-react';

export default function UsersPage() {
    const [users, setUsers] = useState([]);
    const [pagination, setPagination] = useState({});
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editUser, setEditUser] = useState(null);

    const [searchInput, setSearchInput] = useState('');
    const [filters, setFilters] = useState({
        search: '',
        role: '',
        page: 1,
        per_page: 10,
    });

    const queryParams = useMemo(() => ({ ...filters }), [filters]);

    useEffect(() => {
        loadUsers();
    }, [queryParams]);

    const loadUsers = async () => {
        setLoading(true);
        try {
            const res = await usersAPI.list(queryParams);
            setUsers(res.data.data || []);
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
        setFilters((prev) => ({ ...prev, search: searchInput.trim(), page: 1 }));
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Supprimer cet utilisateur ?')) return;

        try {
            await usersAPI.delete(id);
            await loadUsers();
        } catch (err) {
            alert(err.response?.data?.message || 'Erreur');
        }
    };

    const getRoleBadge = (role) => {
        const roleMap = {
            admin: { label: 'Admin', color: '#ef4444' },
            logistics: { label: 'Logistique', color: '#8b5cf6' },
            support: { label: 'Support', color: '#3b82f6' },
            client: { label: 'Client', color: '#10b981' },
        };

        const currentRole = roleMap[role] || { label: role, color: '#6b7280' };

        return (
            <span className="badge" style={{ backgroundColor: `${currentRole.color}20`, color: currentRole.color }}>
                {currentRole.label}
            </span>
        );
    };

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Utilisateurs</h1>
                    <p className="page-subtitle">{pagination.total || 0} utilisateurs</p>
                </div>
                <button
                    className="btn btn-primary"
                    onClick={() => {
                        setEditUser(null);
                        setShowModal(true);
                    }}
                >
                    <UserPlus size={18} /> Nouvel utilisateur
                </button>
            </div>

            <div className="card" style={{ marginBottom: 24 }}>
                <form onSubmit={handleSearch} style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
                    <div className="form-group" style={{ flex: '1 1 200px' }}>
                        <label className="form-label">Recherche</label>
                        <input
                            className="form-input"
                            placeholder="Nom ou email..."
                            value={searchInput}
                            onChange={(e) => setSearchInput(e.target.value)}
                        />
                    </div>
                    <div className="form-group" style={{ flex: '0 0 150px' }}>
                        <label className="form-label">Role</label>
                        <select
                            className="form-select"
                            value={filters.role}
                            onChange={(e) => setFilters((prev) => ({ ...prev, role: e.target.value, page: 1 }))}
                        >
                            <option value="">Tous</option>
                            <option value="admin">Admin</option>
                            <option value="logistics">Logistique</option>
                            <option value="support">Support</option>
                            <option value="client">Client</option>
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
                ) : (
                    <div className="table-container" style={{ border: 'none' }}>
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Nom</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Telephone</th>
                                    <th>Statut</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((user) => (
                                    <tr key={user.id}>
                                        <td style={{ fontWeight: 600 }}>{user.name}</td>
                                        <td style={{ color: 'var(--text-secondary)' }}>{user.email}</td>
                                        <td>{getRoleBadge(user.role)}</td>
                                        <td style={{ color: 'var(--text-muted)' }}>{user.phone || '—'}</td>
                                        <td>
                                            <span
                                                className="badge"
                                                style={{
                                                    backgroundColor: user.is_active ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
                                                    color: user.is_active ? '#10b981' : '#ef4444',
                                                }}
                                            >
                                                {user.is_active ? 'Actif' : 'Inactif'}
                                            </span>
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', gap: 6 }}>
                                                <button
                                                    className="btn btn-secondary btn-sm"
                                                    onClick={() => {
                                                        setEditUser(user);
                                                        setShowModal(true);
                                                    }}
                                                >
                                                    <Edit3 size={14} />
                                                </button>
                                                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(user.id)}>
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {showModal && (
                <UserModal
                    user={editUser}
                    onClose={() => setShowModal(false)}
                    onSaved={async () => {
                        setShowModal(false);
                        await loadUsers();
                    }}
                />
            )}
        </div>
    );
}

function UserModal({ user, onClose, onSaved }) {
    const [form, setForm] = useState({
        name: user?.name || '',
        email: user?.email || '',
        password: '',
        password_confirmation: '',
        role: user?.role || 'client',
        phone: user?.phone || '',
        is_active: user?.is_active ?? true,
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setForm((prev) => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            if (user) {
                const payload = { ...form };
                if (!payload.password) {
                    delete payload.password;
                    delete payload.password_confirmation;
                }
                await usersAPI.update(user.id, payload);
            } else {
                await usersAPI.create(form);
            }

            onSaved();
        } catch (err) {
            const validationErrors = err.response?.data?.errors;
            if (validationErrors) {
                setError(Object.values(validationErrors).flat().join(' '));
            } else {
                setError(err.response?.data?.message || 'Erreur');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3 className="modal-title">{user ? 'Modifier utilisateur' : 'Nouvel utilisateur'}</h3>
                    <button className="modal-close" onClick={onClose}><X size={20} /></button>
                </div>

                {error && <div className="alert alert-error">{error}</div>}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                    <div className="grid-2">
                        <div className="form-group">
                            <label className="form-label">Nom *</label>
                            <input name="name" className="form-input" value={form.name} onChange={handleChange} required />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Email *</label>
                            <input name="email" type="email" className="form-input" value={form.email} onChange={handleChange} required />
                        </div>
                    </div>

                    <div className="grid-2">
                        <div className="form-group">
                            <label className="form-label">{user ? 'Nouveau mot de passe' : 'Mot de passe *'}</label>
                            <input
                                name="password"
                                type="password"
                                className="form-input"
                                value={form.password}
                                onChange={handleChange}
                                required={!user}
                                placeholder={user ? 'Laisser vide pour conserver' : ''}
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Confirmer</label>
                            <input
                                name="password_confirmation"
                                type="password"
                                className="form-input"
                                value={form.password_confirmation}
                                onChange={handleChange}
                                required={!user || !!form.password}
                            />
                        </div>
                    </div>

                    <div className="grid-2">
                        <div className="form-group">
                            <label className="form-label">Role</label>
                            <select name="role" className="form-select" value={form.role} onChange={handleChange}>
                                <option value="client">Client</option>
                                <option value="logistics">Logistique</option>
                                <option value="support">Support</option>
                                <option value="admin">Admin</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Telephone</label>
                            <input name="phone" className="form-input" value={form.phone} onChange={handleChange} />
                        </div>
                    </div>

                    <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <input
                            type="checkbox"
                            id="is_active"
                            checked={!!form.is_active}
                            onChange={(e) => setForm((prev) => ({ ...prev, is_active: e.target.checked }))}
                        />
                        <label htmlFor="is_active">Compte actif</label>
                    </div>

                    <button type="submit" className="btn btn-primary btn-lg w-full" disabled={loading}>
                        {loading ? <div className="spinner" style={{ width: 20, height: 20 }} /> : <Shield size={18} />}
                        {user ? 'Mettre a jour' : 'Creer utilisateur'}
                    </button>
                </form>
            </div>
        </div>
    );
}
