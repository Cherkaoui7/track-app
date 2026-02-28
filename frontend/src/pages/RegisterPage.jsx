import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserPlus, Mail, Lock, User, Phone } from 'lucide-react';

export default function RegisterPage() {
    const [form, setForm] = useState({ name: '', email: '', password: '', password_confirmation: '', phone: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await register(form);
            navigate('/dashboard');
        } catch (err) {
            const msg = err.response?.data?.message || 'Erreur d\'inscription.';
            const errors = err.response?.data?.errors;
            if (errors) {
                setError(Object.values(errors).flat().join(' '));
            } else {
                setError(msg);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div style={{ textAlign: 'center', marginBottom: 24 }}>
                    <div className="sidebar-logo-icon" style={{ width: 56, height: 56, fontSize: '1.3rem', margin: '0 auto 16px' }}>
                        TO
                    </div>
                </div>
                <h1 className="auth-title">Créer un compte</h1>
                <p className="auth-subtitle">Inscrivez-vous pour suivre vos commandes</p>

                {error && <div className="alert alert-error">{error}</div>}

                <form className="auth-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label" htmlFor="name">Nom complet</label>
                        <div style={{ position: 'relative' }}>
                            <User size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                            <input id="name" name="name" type="text" className="form-input" style={{ paddingLeft: 40 }} placeholder="Votre nom" value={form.name} onChange={handleChange} required />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="reg-email">Email</label>
                        <div style={{ position: 'relative' }}>
                            <Mail size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                            <input id="reg-email" name="email" type="email" className="form-input" style={{ paddingLeft: 40 }} placeholder="votre@email.com" value={form.email} onChange={handleChange} required />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="reg-phone">Téléphone</label>
                        <div style={{ position: 'relative' }}>
                            <Phone size={18} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                            <input id="reg-phone" name="phone" type="text" className="form-input" style={{ paddingLeft: 40 }} placeholder="+212 6XX XXX XXX" value={form.phone} onChange={handleChange} />
                        </div>
                    </div>

                    <div className="grid-2">
                        <div className="form-group">
                            <label className="form-label" htmlFor="reg-password">Mot de passe</label>
                            <input id="reg-password" name="password" type="password" className="form-input" placeholder="Min. 8 caractères" value={form.password} onChange={handleChange} required />
                        </div>
                        <div className="form-group">
                            <label className="form-label" htmlFor="reg-confirm">Confirmer</label>
                            <input id="reg-confirm" name="password_confirmation" type="password" className="form-input" placeholder="Confirmer" value={form.password_confirmation} onChange={handleChange} required />
                        </div>
                    </div>

                    <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                        {loading ? <div className="spinner" style={{ width: 20, height: 20 }} /> : <UserPlus size={18} />}
                        {loading ? 'Inscription...' : 'S\'inscrire'}
                    </button>
                </form>

                <p className="auth-link">
                    Déjà un compte ?{' '}
                    <Link to="/login">Se connecter</Link>
                </p>
            </div>
        </div>
    );
}
