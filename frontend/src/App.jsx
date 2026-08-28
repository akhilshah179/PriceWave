import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, Link } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider, useCart } from './context/CartContext';
import { WebSocketProvider, useWebSocket } from './context/WebSocketContext';
import Header from './components/Header';
import SecondaryNav from './components/SecondaryNav';
import Footer from './components/Footer';
import LoginPage from './pages/LoginPage';
import ProductListing from './pages/user/ProductListing';
import ProductDetail from './pages/user/ProductDetail';
import CartPage from './pages/user/CartPage';
import ProfilePage from './pages/user/ProfilePage';
import OrderDetailPage from './pages/user/OrderDetailPage';
import DealsPage from './pages/user/DealsPage';
import SellerPage from './pages/user/SellerPage';
import CustomerServicePage from './pages/user/CustomerServicePage';
import BuyAgainPage from './pages/user/BuyAgainPage';
import BestSellersPage from './pages/user/BestSellersPage';
import NewReleasesPage from './pages/user/NewReleasesPage';
import Dashboard from './pages/admin/Dashboard';
import { productService } from './services/api';

const CartInitializer = () => {
  const { user } = useAuth();
  const { refreshCartCount, setCartCount, setLastWsMessage } = useCart();
  const { lastMessage } = useWebSocket();

  useEffect(() => {
    if (user) refreshCartCount();
    else setCartCount(0);
  }, [user]);

  useEffect(() => {
    if (lastMessage) setLastWsMessage(lastMessage);
  }, [lastMessage, setLastWsMessage]);

  return null;
};

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '1rem' }}>
        <div className="animate-spin" style={{ width: '36px', height: '36px', border: '3px solid #e2e8f0', borderTopColor: '#f59e0b', borderRadius: '50%' }} />
        <span style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: 600 }}>Verifying session...</span>
      </div>
    );
  }

  if (!user) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  }

  return children;
};

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: '1rem' }}>
        <div className="animate-spin" style={{ width: '36px', height: '36px', border: '3px solid #e2e8f0', borderTopColor: '#4f46e5', borderRadius: '50%' }} />
        <span style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: 600 }}>Authenticating administrator...</span>
      </div>
    );
  }

  if (!user) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  }

  if (user.role !== 'admin') {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '70vh', padding: '2rem' }}>
        <div className="card" style={{ maxWidth: '480px', textAlign: 'center', padding: '2.5rem', borderRadius: '20px', boxShadow: '0 12px 36px rgba(0,0,0,0.08)', background: '#fff', border: '1px solid #fecdd3' }}>
          <div style={{ background: '#ffe4e6', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem', color: '#e11d48' }}>
            <span style={{ fontSize: '1.8rem', fontWeight: 900 }}>🛡️</span>
          </div>
          <h2 style={{ fontSize: '1.45rem', fontWeight: 900, color: '#0f172a', margin: '0 0 0.5rem' }}>
            403 — Access Denied
          </h2>
          <p style={{ color: '#64748b', fontSize: '0.9rem', lineHeight: 1.5, marginBottom: '1.8rem' }}>
            You are signed in as <strong>{user.email}</strong> (Role: <span style={{ textTransform: 'uppercase', fontWeight: 800, color: '#0f172a' }}>{user.role}</span>), which does not have administrator privileges to access the AI Control Center.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
            <Link to="/" style={{ background: '#0f172a', color: 'white', padding: '0.65rem 1.25rem', borderRadius: '10px', fontWeight: 800, textDecoration: 'none', fontSize: '0.88rem' }}>
              Return to Store
            </Link>
            <Link to="/login" style={{ background: '#4f46e5', color: 'white', padding: '0.65rem 1.25rem', borderRadius: '10px', fontWeight: 800, textDecoration: 'none', fontSize: '0.88rem' }}>
              Sign in as Admin
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
};

const AppLayout = () => {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    productService.getCategories()
      .then(setCategories)
      .catch(() => {});
  }, []);

  return (
    <div className="app-shell">
      <Header categories={categories} />
      <SecondaryNav categories={categories} />

      <main className="main-content">
        <Routes>
          {/* Authentication */}
          <Route path="/login" element={<LoginPage />} />

          {/* Public Catalog Routes (Browsing open to all) */}
          <Route path="/" element={<ProductListing />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/deals" element={<DealsPage />} />
          <Route path="/sell" element={<SellerPage />} />
          <Route path="/help" element={<CustomerServicePage />} />
          <Route path="/best-sellers" element={<BestSellersPage />} />
          <Route path="/new-releases" element={<NewReleasesPage />} />
          <Route path="/gift-cards" element={<DealsPage />} />

          {/* Protected User Routes (Require sign in) */}
          <Route path="/cart" element={<PrivateRoute><CartPage /></PrivateRoute>} />
          <Route path="/profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
          <Route path="/account" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
          <Route path="/orders" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
          <Route path="/order/:id" element={<PrivateRoute><OrderDetailPage /></PrivateRoute>} />
          <Route path="/buy-again" element={<PrivateRoute><BuyAgainPage /></PrivateRoute>} />
          <Route path="/recently-viewed" element={<PrivateRoute><BuyAgainPage /></PrivateRoute>} />

          {/* Protected Admin Routes (Require admin role) */}
          <Route path="/admin" element={<AdminRoute><Dashboard /></AdminRoute>} />
          <Route path="/admin/*" element={<AdminRoute><Dashboard /></AdminRoute>} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <WebSocketProvider>
          <Router>
            <CartInitializer />
            <Toaster
              position="bottom-right"
              toastOptions={{
                duration: 2500,
                style: {
                  borderRadius: '10px',
                  background: '#0f172a',
                  color: '#f8fafc',
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  padding: '12px 16px',
                },
                success: {
                  iconTheme: { primary: '#10b981', secondary: '#fff' },
                },
                error: {
                  iconTheme: { primary: '#ef4444', secondary: '#fff' },
                },
              }}
            />
            <AppLayout />
          </Router>
        </WebSocketProvider>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
