import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    LayoutDashboard,
    Package,
    Users,
    LogOut,
    Menu,
    X,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { notificationsAPI } from '../services/api';

export default function DashboardLayout() {
    const { user, logout, hasRole } = useAuth();
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        loadUnreadCount();
        const interval = setInterval(loadUnreadCount, 30000);
        return () => clearInterval(interval);
    }, []);

    const loadUnreadCount = async () => {
        try {
            const res = await notificationsAPI.unreadCount();
            setUnreadCount(res.data.unread_count);
        } catch {
            // ignore
        }
    };

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const navItems = [
        { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ['admin', 'logistics', 'support'] },
        { path: '/dashboard/orders', icon: Package, label: 'Commandes', roles: ['admin', 'logistics', 'support', 'client'] },
        { path: '/dashboard/users', icon: Users, label: 'Utilisateurs', roles: ['admin'] },
    ];

    const getRoleLabel = (role) => {
        const labels = {
            admin: 'Administrateur',
            logistics: 'Logistique',
            support: 'Support',
            client: 'Client',
        };
        return labels[role] || role;
    };

    const getRoleBadgeColor = (role) => {
        const colors = {
            admin: '#ef4444',
            logistics: '#8b5cf6',
            support: '#3b82f6',
            client: '#10b981',
        };
        return colors[role] || '#6b7280';
    };

    return (
        <div className="layout">
            {/* Mobile menu button */}
            <button
                className="btn btn-secondary"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                style={{
                    position: 'fixed',
                    top: 16,
                    left: 16,
                    zIndex: 60,
                    display: 'none',
                    padding: 8,
                }}
                id="mobile-menu-btn"
            >
                {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>

            {/* Sidebar */}
            <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-logo">
                    <div className="sidebar-logo-icon">TO</div>
                    <span className="sidebar-logo-text">TrackOrder</span>
                </div>

                <nav className="sidebar-nav">
                    {navItems
                        .filter((item) => hasRole(...item.roles))
                        .map((item) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.path === '/dashboard'}
                                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                                onClick={() => setSidebarOpen(false)}
                            >
                                <item.icon size={20} />
                                {item.label}
                            </NavLink>
                        ))}
                </nav>

                <div className="sidebar-divider" />

                {/* User info */}
                <div style={{ padding: '12px 14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                        <div
                            style={{
                                width: 36,
                                height: 36,
                                borderRadius: '50%',
                                background: `linear-gradient(135deg, ${getRoleBadgeColor(user?.role)}, var(--primary-500))`,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '0.85rem',
                                fontWeight: 700,
                                color: 'white',
                            }}
                        >
                            {user?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{user?.name}</div>
                            <div
                                className="badge"
                                style={{
                                    backgroundColor: `${getRoleBadgeColor(user?.role)}20`,
                                    color: getRoleBadgeColor(user?.role),
                                    fontSize: '0.65rem',
                                    padding: '2px 8px',
                                }}
                            >
                                {getRoleLabel(user?.role)}
                            </div>
                        </div>
                    </div>
                    <button className="btn btn-secondary btn-sm w-full" onClick={handleLogout}>
                        <LogOut size={16} />
                        Déconnexion
                    </button>
                </div>
            </aside>

            {/* Main content */}
            <main className="main-content">
                <Outlet />
            </main>

            <style>{`
        @media (max-width: 768px) {
          #mobile-menu-btn { display: flex !important; }
        }
      `}</style>
        </div>
    );
}
