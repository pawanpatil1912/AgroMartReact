import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
    const { user } = useAuth();

    return (
        <div className="container" style={{ paddingTop: '5rem' }}>
            <div className="glass-panel" style={{ padding: '4rem 2rem', textAlign: 'center', maxWidth: '800px', margin: '0 auto' }}>
                <h1 style={{ fontSize: '3.5rem', fontWeight: '800', marginBottom: '1.5rem', color: 'var(--primary)' }}>
                    Smart Farming Equipment Marketplace
                </h1>
                <p style={{ fontSize: '1.25rem', color: 'var(--text-secondary)', marginBottom: '3rem', lineHeight: '1.8' }}>
                    AgroMart connects local farmers with equipment vendors. Rent or buy high-quality agricultural machinery with ease, transparency, and trust.
                </p>
                <div className="flex justify-center gap-4">
                    {!user ? (
                        <>
                            <Link to="/register" className="btn btn-primary" style={{ padding: '0.75rem 2rem', fontSize: '1.125rem' }}>Get Started</Link>
                            <Link to="/login" className="btn btn-outline" style={{ padding: '0.75rem 2rem', fontSize: '1.125rem' }}>Login</Link>
                        </>
                    ) : (
                        <Link to={`/${user.role.toLowerCase()}`} className="btn btn-primary" style={{ padding: '0.75rem 2rem', fontSize: '1.125rem' }}>
                            Go to Dashboard
                        </Link>
                    )}
                </div>
            </div>

            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginTop: '4rem' }}>
                <div className="glass-panel" style={{ padding: '2rem' }}>
                    <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--primary)' }}>For Farmers</h3>
                    <p style={{ color: 'var(--text-secondary)' }}>Access a massive fleet of modern agricultural equipment for rent or purchase directly from vendors without middlemen.</p>
                </div>
                <div className="glass-panel" style={{ padding: '2rem' }}>
                    <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--primary)' }}>For Vendors</h3>
                    <p style={{ color: 'var(--text-secondary)' }}>Maximize your equipment ROI by renting out idle machinery. Manage your listings and requests effortlessly.</p>
                </div>
                <div className="glass-panel" style={{ padding: '2rem' }}>
                    <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--primary)' }}>Platform Admin</h3>
                    <p style={{ color: 'var(--text-secondary)' }}>Ensure quality communication, moderate vendors, and review platform statistics across all participants.</p>
                </div>
            </div>
        </div>
    );
};

export default Home;
