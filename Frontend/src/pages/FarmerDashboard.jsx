import { useState, useEffect } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { ShoppingCart, ClipboardList, Clock, CheckCircle, XCircle, Heart, MessageCircle } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const Marketplace = () => {
    const { user } = useAuth();
    const [equipments, setEquipments] = useState([]);
    const [loadingMap, setLoadingMap] = useState({});
    const [dates, setDates] = useState({});

    useEffect(() => {
        fetchEquipment();
    }, []);

    const fetchEquipment = async () => {
        try {
            const { data } = await api.get('/farmer/equipment');
            setEquipments(data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleLike = async (id) => {
        try {
            await api.post(`/equipment/${id}/like`);
            fetchEquipment(); // Refresh likes
        } catch (error) {
            console.error('Error liking equipment', error);
        }
    };

    const handleComment = async (id, text) => {
        if (!text.trim()) return;
        setLoadingMap(prev => ({ ...prev, [`comment-${id}`]: true }));
        try {
            await api.post(`/equipment/${id}/comment`, { text });
            fetchEquipment(); // Refresh comments
            const inputField = document.getElementById(`comment-input-${id}`);
            if (inputField) inputField.value = '';
        } catch (error) {
            console.error('Error adding comment', error);
        }
        setLoadingMap(prev => ({ ...prev, [`comment-${id}`]: false }));
    };

    const handleRequest = async (id, vendorId, type) => {
        if (type === 'rent') {
            const eqDates = dates[id];
            if (!eqDates || !eqDates.startDate || !eqDates.endDate) {
                alert('Please select BOTH start and end dates to rent.');
                return;
            }
            if (new Date(eqDates.startDate) > new Date(eqDates.endDate)) {
                alert('End date cannot be before start date.');
                return;
            }
        }

        setLoadingMap(prev => ({ ...prev, [id]: true }));
        try {
            await api.post('/farmer/requests', {
                equipmentId: id,
                vendorId: vendorId,
                type: type,
                ...(type === 'rent' ? dates[id] : {})
            });
            alert('Request sent successfully!');
            setDates(prev => ({ ...prev, [id]: { startDate: '', endDate: '' } }));
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to send request');
        }
        setLoadingMap(prev => ({ ...prev, [id]: false }));
    };

    return (
        <div>
            <h2 style={{ fontSize: '1.8rem', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Marketplace</h2>

            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
                {equipments.length === 0 && <p style={{ color: 'var(--text-secondary)' }}>No equipment available right now.</p>}

                {equipments.map(eq => {
                    const imageUrl = eq.image.startsWith('http')
                        ? eq.image
                        : `${import.meta.env.VITE_API_URL.replace('/api', '')}${eq.image}`;

                    return (
                        <div key={eq._id} className="glass-panel" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                            <img src={imageUrl} alt={eq.name} style={{ width: '100%', height: '180px', objectFit: 'cover' }} />
                            <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                <div className="flex justify-between items-center" style={{ marginBottom: '0.5rem' }}>
                                    <h4 style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{eq.name}</h4>
                                    <div className="flex items-center gap-3">
                                        <button
                                            onClick={() => handleLike(eq._id)}
                                            style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem', color: eq.likes?.includes(user?._id) ? '#ef4444' : 'var(--text-secondary)' }}
                                            className="hover:text-red-500 transition-colors"
                                        >
                                            <Heart size={18} fill={eq.likes?.includes(user?._id) ? '#ef4444' : 'none'} color={eq.likes?.includes(user?._id) ? '#ef4444' : 'currentColor'} />
                                            <span style={{ fontSize: '0.875rem' }}>{eq.likes?.length || 0}</span>
                                        </button>
                                        <span style={{ background: 'var(--primary)', color: 'white', padding: '0.25rem 0.5rem', borderRadius: '1rem', fontSize: '0.75rem', fontWeight: 'bold' }}>
                                            ${eq.price}{eq.type === 'rent' ? '/day' : ''}
                                        </span>
                                    </div>
                                </div>

                                <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', marginBottom: '1rem', flex: 1 }}>{eq.description}</p>
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                                    Vendor: {eq.vendorId?.name}
                                </p>

                                <div style={{ marginTop: 'auto' }}>
                                    {eq.type === 'rent' && (
                                        <div className="flex gap-2" style={{ marginBottom: '1rem' }}>
                                            <div style={{ flex: 1 }}>
                                                <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Start Date</label>
                                                <input
                                                    type="date"
                                                    className="input-field"
                                                    style={{ padding: '0.5rem', fontSize: '0.875rem', marginBottom: 0 }}
                                                    value={dates[eq._id]?.startDate || ''}
                                                    onChange={e => setDates(prev => ({ ...prev, [eq._id]: { ...prev[eq._id], startDate: e.target.value } }))}
                                                    min={new Date().toISOString().split('T')[0]}
                                                />
                                            </div>
                                            <div style={{ flex: 1 }}>
                                                <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>End Date</label>
                                                <input
                                                    type="date"
                                                    className="input-field"
                                                    style={{ padding: '0.5rem', fontSize: '0.875rem', marginBottom: 0 }}
                                                    value={dates[eq._id]?.endDate || ''}
                                                    onChange={e => setDates(prev => ({ ...prev, [eq._id]: { ...prev[eq._id], endDate: e.target.value } }))}
                                                    min={dates[eq._id]?.startDate || new Date().toISOString().split('T')[0]}
                                                />
                                            </div>
                                        </div>
                                    )}
                                    <button
                                        onClick={() => handleRequest(eq._id, eq.vendorId._id, eq.type)}
                                        className="btn btn-primary"
                                        style={{ width: '100%', justifyContent: 'center', marginBottom: '1rem' }}
                                        disabled={loadingMap[eq._id]}
                                    >
                                        {loadingMap[eq._id] ? 'Requesting...' : eq.type === 'rent' ? 'Request to Rent' : 'Request to Buy'}
                                    </button>
                                </div>

                                {/* Comments Section */}
                                <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '1rem' }}>
                                    <h5 className="flex items-center gap-2" style={{ fontSize: '0.875rem', fontWeight: 'bold', marginBottom: '0.75rem', color: 'var(--text-primary)' }}>
                                        <MessageCircle size={14} /> Comments ({eq.comments?.length || 0})
                                    </h5>

                                    <div style={{ maxHeight: '120px', overflowY: 'auto', marginBottom: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                        {eq.comments?.length === 0 && <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>No comments yet.</p>}
                                        {eq.comments?.map((comment, idx) => (
                                            <div key={idx} style={{ background: 'rgba(0,0,0,0.02)', padding: '0.5rem', borderRadius: '0.5rem' }}>
                                                <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--primary)' }}>{comment.name}</div>
                                                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{comment.text}</div>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="flex gap-2">
                                        <input
                                            id={`comment-input-${eq._id}`}
                                            type="text"
                                            placeholder="Write a comment..."
                                            className="input-field"
                                            style={{ padding: '0.5rem', fontSize: '0.875rem', marginBottom: 0 }}
                                            onKeyDown={(e) => {
                                                if (e.key === 'Enter') handleComment(eq._id, e.target.value);
                                            }}
                                        />
                                        <button
                                            onClick={() => {
                                                const input = document.getElementById(`comment-input-${eq._id}`);
                                                handleComment(eq._id, input?.value || '');
                                            }}
                                            className="btn btn-primary"
                                            style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                                            disabled={loadingMap[`comment-${eq._id}`]}
                                        >
                                            Post
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const MyRequests = () => {
    const [requests, setRequests] = useState([]);

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            const { data } = await api.get('/farmer/requests');
            setRequests(data);
        } catch (error) {
            console.error(error);
        }
    };

    const StatusIcon = ({ status }) => {
        if (status === 'pending') return <Clock size={18} color="#b45309" />;
        if (status === 'accepted') return <CheckCircle size={18} color="#10b981" />;
        if (status === 'rejected') return <XCircle size={18} color="#ef4444" />;
        return null;
    };

    return (
        <div>
            <h2 style={{ fontSize: '1.8rem', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>My Requests</h2>

            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
                {requests.length === 0 && <p style={{ color: 'var(--text-secondary)' }}>You haven't made any requests yet.</p>}

                {requests.map(req => {
                    const eqImage = req.equipmentId?.image || 'https://via.placeholder.com/80';
                    const imageUrl = eqImage.startsWith('http')
                        ? eqImage
                        : `${import.meta.env.VITE_API_URL.replace('/api', '')}${eqImage}`;

                    return (
                        <div key={req._id} className="glass-panel flex" style={{ padding: '1rem', gap: '1rem', alignItems: 'center' }}>
                            <img
                                src={imageUrl}
                                alt="equipment"
                                style={{ width: '80px', height: '80px', borderRadius: '0.5rem', objectFit: 'cover' }}
                            />
                            <div style={{ flex: 1 }}>
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h4 style={{ fontWeight: 'bold' }}>{req.equipmentId?.name || 'Deleted Equipment'}</h4>
                                        <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Vendor: {req.vendorId?.name}</div>
                                    </div>
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '0.25rem',
                                        background: req.status === 'pending' ? '#fef3c7' : req.status === 'accepted' ? '#d1fae5' : '#fee2e2',
                                        color: req.status === 'pending' ? '#b45309' : req.status === 'accepted' ? '#065f46' : '#991b1b',
                                        padding: '0.25rem 0.5rem',
                                        borderRadius: '1rem',
                                        fontSize: '0.75rem',
                                        fontWeight: '500',
                                        textTransform: 'capitalize'
                                    }}>
                                        <StatusIcon status={req.status} />
                                        {req.status}
                                    </div>
                                </div>
                                <div style={{ marginTop: '0.5rem', fontSize: '0.875rem' }}>
                                    <span style={{ fontWeight: '600' }}>Type:</span> <span style={{ textTransform: 'capitalize' }}>{req.type}</span>
                                    {req.type === 'rent' && req.startDate && req.endDate && (
                                        <div style={{ marginTop: '0.25rem', color: 'var(--text-secondary)' }}>
                                            <span style={{ fontWeight: '600' }}>Dates:</span> {new Date(req.startDate).toLocaleDateString()} to {new Date(req.endDate).toLocaleDateString()}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const FarmerDashboard = () => {
    return (
        <div className="container" style={{ display: 'flex', gap: '2rem', marginTop: '2rem' }}>
            {/* Sidebar */}
            <div className="glass-panel" style={{ width: '250px', padding: '1.5rem', height: 'fit-content' }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--glass-border)' }}>Farmer Hub</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <Link to="/farmer" className="btn btn-outline" style={{ justifyContent: 'flex-start', border: 'none', textAlign: 'left' }}>
                        <ShoppingCart size={18} /> Marketplace
                    </Link>
                    <Link to="/farmer/requests" className="btn btn-outline" style={{ justifyContent: 'flex-start', border: 'none', textAlign: 'left' }}>
                        <ClipboardList size={18} /> My Requests
                    </Link>
                </div>
            </div>

            {/* Main Content */}
            <div style={{ flex: 1 }}>
                <Routes>
                    <Route path="/" element={<Marketplace />} />
                    <Route path="/requests" element={<MyRequests />} />
                </Routes>
            </div>
        </div>
    );
};

export default FarmerDashboard;
