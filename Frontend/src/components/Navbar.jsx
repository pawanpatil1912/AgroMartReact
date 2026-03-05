import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Tractor, LogOut, LayoutDashboard, User } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const getDashboardLink = () => {
        if (!user) return '/';
        switch (user.role) {
            case 'Admin': return '/admin';
            case 'Vendor': return '/vendor';
            case 'Farmer': return '/farmer';
            default: return '/';
        }
    };

    return (
        <nav style={{
            background: 'var(--card-bg)',
            backdropFilter: 'blur(10px)',
            borderBottom: '1px solid var(--glass-border)',
            position: 'sticky',
            top: 0,
            zIndex: 50,
        }}>
            <div className="container flex justify-between items-center" style={{ height: '70px' }}>
                <Link to="/" className="flex items-center gap-2" style={{ textDecoration: 'none', color: 'var(--primary)', fontSize: '1.5rem', fontWeight: 'bold' }}>
                    <Tractor size={32} />
                    <span>AgroMart</span>
                </Link>

                <div className="flex items-center gap-4">
                    {!user ? (
                        <>
                            <Link to="/login" className="btn btn-outline" style={{ textDecoration: 'none' }}>Login</Link>
                            <Link to="/register" className="btn btn-primary" style={{ textDecoration: 'none' }}>Register</Link>
                        </>
                    ) : (
                        <>
                            <div className="flex items-center gap-2" style={{ marginRight: '1rem', color: 'var(--text-secondary)' }}>
                                <User size={20} />
                                <span style={{ fontWeight: '500' }}>{user.name} ({user.role})</span>
                            </div>
                            <Link to={getDashboardLink()} className="btn btn-outline" style={{ textDecoration: 'none' }}>
                                <LayoutDashboard size={18} /> Dashboard
                            </Link>
                            <button onClick={handleLogout} className="btn" style={{ background: '#fee2e2', color: '#dc2626' }}>
                                <LogOut size={18} /> Logout
                            </button>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
