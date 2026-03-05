import { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { Package, Inbox, Plus, Edit, Trash2, CheckCircle, XCircle, Heart, MessageCircle } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const VendorEquipment = () => {
    const { user } = useAuth();
    const [equipments, setEquipments] = useState([]);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [price, setPrice] = useState('');
    const [type, setType] = useState('rent');
    const [imageFile, setImageFile] = useState(null);

    useEffect(() => {
        fetchEquipment();
    }, []);

    const fetchEquipment = async () => {
        try {
            const { data } = await api.get('/vendor/equipment');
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
        try {
            await api.post(`/equipment/${id}/comment`, { text });
            fetchEquipment(); // Refresh comments
            const inputField = document.getElementById(`vendor-comment-input-${id}`);
            if (inputField) inputField.value = '';
        } catch (error) {
            console.error('Error adding comment', error);
        }
    };

    const handleAdd = async (e) => {
        e.preventDefault();
        try {
            const formData = new FormData();
            formData.append('name', name);
            formData.append('description', description);
            formData.append('price', price);
            formData.append('type', type);
            if (imageFile) {
                formData.append('image', imageFile);
            }

            await api.post('/vendor/equipment', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            setName(''); setDescription(''); setPrice(''); setType('rent'); setImageFile(null);

            // Reset the file input visually
            const fileInput = document.getElementById('equipment-image');
            if (fileInput) fileInput.value = '';

            fetchEquipment();
        } catch (error) {
            console.error(error);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Delete this equipment?')) {
            try {
                await api.delete(`/vendor/equipment/${id}`);
                fetchEquipment();
            } catch (error) {
                console.error(error);
            }
        }
    };

    return (
        <div>
            <h2 style={{ fontSize: '1.8rem', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>My Equipment Inventory</h2>

            <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
                <h3 style={{ marginBottom: '1rem', fontSize: '1.25rem' }}>Add New Equipment</h3>
                <form onSubmit={handleAdd} className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <input className="input-field" placeholder="Name" value={name} onChange={e => setName(e.target.value)} required />
                    <input className="input-field" placeholder="Price (Daily if rent)" type="number" value={price} onChange={e => setPrice(e.target.value)} required />
                    <input id="equipment-image" className="input-field" type="file" accept="image/*" onChange={e => setImageFile(e.target.files[0])} style={{ gridColumn: 'span 2' }} />
                    <textarea className="input-field" placeholder="Description" value={description} onChange={e => setDescription(e.target.value)} required style={{ gridColumn: 'span 2', minHeight: '80px', fontFamily: 'inherit' }} />

                    <select className="input-field" value={type} onChange={e => setType(e.target.value)}>
                        <option value="rent">For Rent (per day)</option>
                        <option value="buy">For Sale (Fixed price)</option>
                    </select>

                    <button type="submit" className="btn btn-primary"><Plus size={18} /> Add Equipment</button>
                </form>
            </div>

            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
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

                                <div className="flex justify-between items-center" style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--glass-border)' }}>
                                    <span style={{ fontSize: '0.875rem', color: eq.status === 'available' ? '#10b981' : '#ef4444', fontWeight: '500' }}>
                                        ● {eq.status.charAt(0).toUpperCase() + eq.status.slice(1)}
                                    </span>
                                    <div className="flex gap-2">
                                        <button onClick={() => handleDelete(eq._id)} className="btn btn-outline" style={{ padding: '0.4rem', border: 'none', color: '#ef4444' }}>
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>

                                {/* Comments Section */}
                                <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '1rem', marginTop: '1rem' }}>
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
                                            id={`vendor-comment-input-${eq._id}`}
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
                                                const input = document.getElementById(`vendor-comment-input-${eq._id}`);
                                                handleComment(eq._id, input?.value || '');
                                            }}
                                            className="btn btn-primary"
                                            style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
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

const VendorRequests = () => {
    const [requests, setRequests] = useState([]);

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            const { data } = await api.get('/vendor/requests');
            setRequests(data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleUpdateStatus = async (id, status) => {
        try {
            await api.put(`/vendor/requests/${id}`, { status });
            fetchRequests();
        } catch (error) {
            console.error(error);
        }
    };

    return (
        <div>
            <h2 style={{ fontSize: '1.8rem', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Incoming Requests</h2>
            <div className="glass-panel" style={{ overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead style={{ background: 'rgba(0,0,0,0.05)', borderBottom: '1px solid var(--glass-border)' }}>
                        <tr>
                            <th style={{ padding: '1rem' }}>Equipment</th>
                            <th style={{ padding: '1rem' }}>Farmer</th>
                            <th style={{ padding: '1rem' }}>Type</th>
                            <th style={{ padding: '1rem' }}>Status</th>
                            <th style={{ padding: '1rem' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {requests.length === 0 && (
                            <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>No requests found.</td></tr>
                        )}
                        {requests.map(req => (
                            <tr key={req._id} style={{ borderBottom: '1px solid var(--glass-border)' }}>
                                <td style={{ padding: '1rem', fontWeight: '500' }}>{req.equipmentId?.name || 'Deleted'}</td>
                                <td style={{ padding: '1rem' }}>{req.farmerId?.name} <br /><span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{req.farmerId?.email}</span></td>
                                <td style={{ padding: '1rem' }}>
                                    <div style={{ textTransform: 'capitalize', fontWeight: '500' }}>{req.type}</div>
                                    {req.type === 'rent' && req.startDate && req.endDate && (
                                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                                            {new Date(req.startDate).toLocaleDateString()} <br />to {new Date(req.endDate).toLocaleDateString()}
                                        </div>
                                    )}
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    <span style={{
                                        padding: '0.25rem 0.5rem',
                                        borderRadius: '1rem',
                                        fontSize: '0.75rem',
                                        fontWeight: '500',
                                        background: req.status === 'pending' ? '#fef3c7' : req.status === 'accepted' ? '#d1fae5' : '#fee2e2',
                                        color: req.status === 'pending' ? '#b45309' : req.status === 'accepted' ? '#065f46' : '#991b1b'
                                    }}>
                                        {req.status.toUpperCase()}
                                    </span>
                                </td>
                                <td style={{ padding: '1rem' }}>
                                    {req.status === 'pending' && (
                                        <div className="flex gap-2">
                                            <button onClick={() => handleUpdateStatus(req._id, 'accepted')} style={{ background: '#10b981', color: 'white', border: 'none', padding: '0.4rem', borderRadius: '0.25rem', cursor: 'pointer' }} title="Accept">
                                                <CheckCircle size={18} />
                                            </button>
                                            <button onClick={() => handleUpdateStatus(req._id, 'rejected')} style={{ background: '#ef4444', color: 'white', border: 'none', padding: '0.4rem', borderRadius: '0.25rem', cursor: 'pointer' }} title="Reject">
                                                <XCircle size={18} />
                                            </button>
                                        </div>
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

const VendorDashboard = () => {
    return (
        <div className="container" style={{ display: 'flex', gap: '2rem', marginTop: '2rem' }}>
            {/* Sidebar */}
            <div className="glass-panel" style={{ width: '250px', padding: '1.5rem', height: 'fit-content' }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--glass-border)' }}>Vendor Hub</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <Link to="/vendor" className="btn btn-outline" style={{ justifyContent: 'flex-start', border: 'none', textAlign: 'left' }}>
                        <Package size={18} /> My Equipment
                    </Link>
                    <Link to="/vendor/requests" className="btn btn-outline" style={{ justifyContent: 'flex-start', border: 'none', textAlign: 'left' }}>
                        <Inbox size={18} /> Incoming Requests
                    </Link>
                </div>
            </div>

            {/* Main Content */}
            <div style={{ flex: 1 }}>
                <Routes>
                    <Route path="/" element={<VendorEquipment />} />
                    <Route path="/requests" element={<VendorRequests />} />
                </Routes>
            </div>
        </div>
    );
};

export default VendorDashboard;
