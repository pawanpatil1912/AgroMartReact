import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';

import AdminDashboard from './pages/AdminDashboard';
import VendorDashboard from './pages/VendorDashboard';
import FarmerDashboard from './pages/FarmerDashboard';

function App() {
  return (
    <div className="app-container flex flex-col" style={{ minHeight: '100vh' }}>
      <Navbar />
      <main className="flex-1" style={{ flex: 1, paddingBottom: '3rem' }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/admin/*" element={<AdminDashboard />} />
          <Route path="/vendor/*" element={<VendorDashboard />} />
          <Route path="/farmer/*" element={<FarmerDashboard />} />
        </Routes>
      </main>
      <footer style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-secondary)', borderTop: '1px solid var(--glass-border)' }}>
        &copy; {new Date().getFullYear()} AgroMart. All rights reserved.
      </footer>
    </div>
  );
}

export default App;
