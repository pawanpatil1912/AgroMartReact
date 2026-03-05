import { useState, useEffect } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { Users, LayoutDashboard, Activity, Trash2 } from 'lucide-react';
import api from '../utils/api';

const AdminOverview = () => {
    const [stats, setStats] = useState({ users: 0, equipments: 0, requests: 0 });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const { data } = await api.get('/admin/stats');
                setStats(data);
            } catch (err) {
                console.error('Failed to fetch stats');
            }
        };
        fetchStats();
    }, []);

    return (
        <div>
            <h2 style={{ fontSize: '1.8rem', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Platform Overview</h2>
            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
                <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: 'var(--primary)', padding: '1rem', borderRadius: '50%' }}>
                        <Users size={28} />
                    </div>
                    <div>
                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Total Users</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats.users}</div>
                    </div>
                </div>
                <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', padding: '1rem', borderRadius: '50%' }}>
                        <LayoutDashboard size={28} />
                    </div>
                    <div>
                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Equipment Listed</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats.equipments}</div>
                    </div>
                </div>
                <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '1rem', borderRadius: '50%' }}>
                        <Activity size={28} />
                    </div>
                    <div>
                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Total Requests</div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats.requests}</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const AdminUsers = () => {
    const [users, setUsers] = useState([]);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const { data } = await api.get('/admin/users');
            setUsers(data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                await api.delete(`/admin/users/${id}`);
                fetchUsers();
            } catch (err) {
                console.error(err);
            }
        }
    };

    return (
        <div>
            <h2 style={{ fontSize: '1.8rem', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Manage Users</h2>
            <div className="glass-panel" style={{ overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead style={{ background: 'rgba(0,0,0,0.05)', borderBottom: '1px solid var(--glass-border)' }}>
                        <tr>
                            <th style={{ padding: '1rem' }}>Name</th>
                            <th style={{ padding: '1rem' }}>Email</th>
                            <th style={{ padding: '1rem' }}>Role</th>
                            <th style={{ padding: '1rem' }}>Joined</th>
                            <th style={{ padding: '1rem' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(u => (
                            <tr key={u._id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                                <td style={{ padding: '1rem' }}>{u.name}</td>
                                <td style={{ padding: '1rem' }}>{u.email}</td>
                                <td style={{ padding: '1rem' }}>
                                    <span style={{
                                        padding: '0.25rem 0.5rem',
                                        borderRadius: '1rem',
                                        fontSize: '0.75rem',
                                        fontWeight: '500',
                                        background: u.role === 'Admin' ? '#fee2e2' : u.role === 'Vendor' ? '#dbeafe' : '#d1fae5',
                                        color: u.role === 'Admin' ? '#991b1b' : u.role === 'Vendor' ? '#1e40af' : '#065f46'
                                    }}>
                                        {u.role}
                                    </span>
                                </td>
                                <td style={{ padding: '1rem', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                                    {new Date(u.createdAt).toLocaleDateString()}
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    {u.role !== 'Admin' && (
                                        <button onClick={() => handleDelete(u._id)} style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer' }} title="Delete User">
                                            <Trash2 size={18} />
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const AdminDashboard = () => {
    return (
        <div className="container" style={{ display: 'flex', gap: '2rem', marginTop: '2rem' }}>
            {/* Sidebar */}
            <div className="glass-panel" style={{ width: '250px', padding: '1.5rem', height: 'fit-content' }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--glass-border)' }}>Admin Menu</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <Link to="/admin" className="btn btn-outline" style={{ justifyContent: 'flex-start', border: 'none', textAlign: 'left' }}>
                        <LayoutDashboard size={18} /> Overview
                    </Link>
                    <Link to="/admin/users" className="btn btn-outline" style={{ justifyContent: 'flex-start', border: 'none', textAlign: 'left' }}>
                        <Users size={18} /> Manage Users
                    </Link>
                </div>
            </div>

            {/* Main Content */}
            <div style={{ flex: 1 }}>
                <Routes>
                    <Route path="/" element={<AdminOverview />} />
                    <Route path="/users" element={<AdminUsers />} />
                </Routes>
            </div>
        </div>
    );
};

export default AdminDashboard;
