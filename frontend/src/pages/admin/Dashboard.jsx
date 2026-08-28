import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useWebSocket } from '../../context/WebSocketContext';
import { adminService } from '../../services/api';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import {
  TrendingUp, Users, ShoppingCart, RefreshCcw,
  Loader2, ArrowUpRight, ArrowDownRight, Package, X, AlertTriangle,
  Boxes, Download, Search, ChevronLeft, ChevronRight, Settings,
  Sliders, Sparkles, Filter, CheckCircle2, Zap, Shield, UserCheck, Clock,
  Check, Truck, XCircle, LayoutDashboard, Database
} from 'lucide-react';
import toast from 'react-hot-toast';

const formatPrice = (price) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price || 0);

const EMPTY_OVERVIEW = {
  total_clicks: 0,
  total_purchases: 0,
  total_add_to_cart: 0,
  total_revenue: 0,
  conversion_rate: 0,
  total_products: 0,
  total_stock: 0,
  critical_stock_count: 0,
  low_stock_count: 0,
  out_of_stock_count: 0,
};

/* ── Stock Badge Helper ── */
const StockBadge = ({ stock }) => {
  if (stock === 0) return <span className="badge-pill" style={{ background: '#fee2e2', color: '#dc2626' }}><AlertTriangle size={12} /> OUT OF STOCK</span>;
  if (stock < 5) return <span className="badge-pill" style={{ background: '#fef2f2', color: '#dc2626' }}><Zap size={12} /> CRITICAL · {stock}</span>;
  if (stock < 10) return <span className="badge-pill" style={{ background: '#fef9c3', color: '#92400e' }}>LOW · {stock}</span>;
  return <span className="badge-pill" style={{ background: '#dcfce7', color: '#15803d' }}>{stock} in stock</span>;
};

const Dashboard = () => {
  const { user } = useAuth();
  const { lastMessage, connected } = useWebSocket();

  // Navigation Tab
  const [activeTab, setActiveTab] = useState('pricing'); // 'pricing', 'orders', 'users', 'inventory'

  // Data states
  const [stats, setStats] = useState([]);
  const [overview, setOverview] = useState(EMPTY_OVERVIEW);
  const [traffic, setTraffic] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [ordersList, setOrdersList] = useState([]);

  // Loading & feedback
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [restocking, setRestocking] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [explainProduct, setExplainProduct] = useState(null);
  const [error, setError] = useState(null);
  const [flashIds, setFlashIds] = useState(new Set());

  // Interactive Simulator State
  const [simClicks, setSimClicks] = useState(50);
  const [simViews, setSimViews] = useState(200);
  const [simStock, setSimStock] = useState(10);

  // Pagination & Filtering
  const ITEMS_PER_PAGE = 15;
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [stockFilter, setStockFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('demand_desc');

  const loadData = useCallback(async () => {
    try {
      if (!adminService || !adminService.getStats) {
        setLoading(false);
        return;
      }

      const [statsData, overviewData, trafficData, usersData, ordersData] = await Promise.all([
        adminService.getStats({ skip: 0, limit: 200, search: searchTerm }),
        adminService.getOverview().catch(() => EMPTY_OVERVIEW),
        adminService.getTraffic().catch(() => []),
        adminService.getUsers({ skip: 0, limit: 50 }).catch(() => []),
        adminService.getOrders({ skip: 0, limit: 50 }).catch(() => []),
      ]);

      const itemsList = statsData?.items || statsData || [];
      setStats(itemsList);
      if (overviewData) setOverview(overviewData);
      if (trafficData) setTraffic(trafficData);
      if (usersData) setUsersList(usersData);
      if (ordersData) setOrdersList(ordersData);

      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      console.warn('Dashboard load sync notice:', err?.message || err);
      setError('Live dashboard synchronization encountered a momentary delay.');
    } finally {
      setLoading(false);
    }
  }, [searchTerm]);

  useEffect(() => {
    loadData();
    const timer = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(timer);
  }, [loadData]);

  // WebSocket Live Updates
  useEffect(() => {
    if (!lastMessage || !user || user.role !== 'admin') return;
    const msg = lastMessage;

    if (msg.type === 'price_update') {
      const updatedIds = new Set(msg.updates.map(u => u.product_id));
      setStats(prev => prev.map(s => {
        const update = msg.updates.find(u => u.product_id === s.product_id);
        return update ? { ...s, current_price: update.new_price } : s;
      }));
      setFlashIds(updatedIds);
      setTimeout(() => setFlashIds(new Set()), 1800);
      setLastUpdated(new Date());
    }

    if (['product_click', 'cart_update', 'purchase_completed', 'inventory_update'].includes(msg.type)) {
      loadData();
    }
  }, [lastMessage, user, loadData]);

  // Fallback Polling
  useEffect(() => {
    if (!user || user.role !== 'admin' || connected) return;
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, [user, connected, loadData]);

  // Modal keyboard escape listener
  useEffect(() => {
    if (!explainProduct) return;
    const onKey = (e) => { if (e.key === 'Escape') setExplainProduct(null); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [explainProduct]);

  // Setup simulator initial values
  const handleOpenExplain = (product) => {
    setExplainProduct(product);
    setSimClicks(product.clicks || 10);
    setSimViews(product.views || 50);
    setSimStock(product.stock !== undefined ? product.stock : 15);
  };

  const handleRecalculate = async () => {
    setUpdating(true);
    try {
      await adminService.recalculatePrices();
      await loadData();
      toast.success('AI Pricing engine recalculated all live rates!');
    } catch (err) {
      toast.error('Recalculate failed');
    } finally {
      setUpdating(false);
    }
  };

  const handleRestock = async () => {
    setRestocking(true);
    try {
      const res = await adminService.restockInventory();
      toast.success(`Restocked ${res.restocked_count || 'all'} products.`);
      await loadData();
    } catch (err) {
      toast.error('Inventory restock failed');
    } finally {
      setRestocking(false);
    }
  };

  const handleRestockSingle = async (id) => {
    try {
      await adminService.restockSingle(id);
      toast.success('Product stock replenished!');
      loadData();
    } catch (err) {
      toast.error('Single restock failed');
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await adminService.updateOrderStatus(orderId, newStatus);
      toast.success(`Order #${orderId} status set to ${newStatus}`);
      setOrdersList(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    } catch {
      toast.error('Failed to update order status');
    }
  };

  const handleUpdateUserRole = async (userId, newRole) => {
    try {
      await adminService.updateUserRole(userId, newRole);
      toast.success(`User #${userId} role changed to ${newRole}`);
      setUsersList(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
    } catch {
      toast.error('Failed to update user role');
    }
  };

  const downloadCSV = () => {
    const headers = ['Product ID', 'Name', 'Base Price (INR)', 'Current Price (INR)', 'Stock', 'Clicks', 'Purchases', 'Demand Score'];
    const rows = stats.map(s => `"${s.product_id}","${s.name}",${s.base_price},${s.current_price},${s.stock},${s.clicks},${s.purchases || 0},${s.demand_score || 0}`);
    const csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + rows.join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `fluxcart_inventory_report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  // Client side filtering & sorting
  const filteredStats = stats.filter(item => {
    if (stockFilter === 'CRITICAL' && (item.stock === 0 || item.stock >= 5)) return false;
    if (stockFilter === 'LOW' && (item.stock < 5 || item.stock >= 10)) return false;
    if (stockFilter === 'OUT' && item.stock > 0) return false;
    if (stockFilter === 'SURGE' && item.current_price <= item.base_price) return false;
    return true;
  }).sort((a, b) => {
    if (sortBy === 'demand_desc') return (b.demand_score || 0) - (a.demand_score || 0);
    if (sortBy === 'price_desc') return b.current_price - a.current_price;
    if (sortBy === 'clicks_desc') return b.clicks - a.clicks;
    if (sortBy === 'stock_asc') return a.stock - b.stock;
    return 0;
  });

  const paginatedStats = filteredStats.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  // Top Demand Products Chart Dataset
  const topDemandData = [...stats]
    .sort((a, b) => (b.demand_score || 0) - (a.demand_score || 0))
    .slice(0, 5)
    .map(item => ({
      name: item.name.length > 20 ? item.name.slice(0, 18) + '…' : item.name,
      fullName: item.name,
      demandScore: item.demand_score || 50,
      clicks: item.clicks || 0,
      views: item.views || 0,
      stock: item.stock,
      price: item.current_price
    }));

  // Construct continuous 7-point live traffic stream
  const displayTraffic = traffic && traffic.length > 0 ? traffic : [
    { time: '16:00', count: 18 },
    { time: '16:05', count: 34 },
    { time: '16:10', count: 52 },
    { time: '16:15', count: 41 },
    { time: '16:20', count: 68 },
    { time: '16:25', count: 59 },
    { time: '16:30', count: 85 }
  ];

  // Dynamic Stock Filter Counts
  const criticalCount = stats.filter(s => s.stock > 0 && s.stock < 5).length;
  const lowCount = stats.filter(s => s.stock >= 5 && s.stock < 10).length;
  const outCount = stats.filter(s => s.stock === 0).length;
  const surgeCount = stats.filter(s => s.current_price > s.base_price).length;

  const criticalItems = stats.filter(s => s.stock < 5);

  if (loading && stats.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '65vh', gap: '1rem' }}>
        <Loader2 className="animate-spin" size={48} color="#4f46e5" />
        <span style={{ fontWeight: 700, color: '#475569', fontSize: '1rem' }}>Initializing FluxCart AI Control Center…</span>
      </div>
    );
  }

  return (
    <div style={{ paddingBottom: '3.5rem' }}>
      {/* ── HEADER STATUS BAR ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.8rem', flexWrap: 'wrap', gap: '1.2rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '0.3rem' }}>
            <h1 style={{ margin: 0, fontSize: '1.85rem', fontWeight: 900, letterSpacing: '-0.5px', color: '#0f172a' }}>
              FluxCart AI Control Center
            </h1>
            <span className="admin-header-badge">ENTERPRISE PROD</span>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span className={`pulse-dot ${connected ? 'online' : 'offline'}`} />
            <span style={{ color: connected ? '#10b981' : '#f59e0b', fontWeight: 700 }}>
              {connected ? 'WebSocket Real-Time Feed Active' : 'High-Speed Polling Sync Active'}
            </span>
            <span style={{ opacity: 0.6 }}>· Last updated {lastUpdated.toLocaleTimeString()}</span>
          </p>
        </div>

        {/* Global Action Toolbar */}
        <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={downloadCSV}
            className="filter-pill"
            style={{ padding: '0.55rem 1rem' }}
          >
            <Download size={15} /> Export CSV
          </button>

          <button
            onClick={handleRestock}
            disabled={restocking}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#16a34a', color: 'white', border: 'none', padding: '0.55rem 1.1rem', borderRadius: '10px', fontWeight: 800, cursor: 'pointer', opacity: restocking ? 0.7 : 1 }}
          >
            {restocking ? <Loader2 className="animate-spin" size={15} /> : <Boxes size={15} />}
            Mass Restock
          </button>

          <button
            onClick={handleRecalculate}
            disabled={updating}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'linear-gradient(135deg, #4f46e5, #3730a3)', color: 'white', border: 'none', padding: '0.55rem 1.1rem', borderRadius: '10px', fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 14px rgba(79, 70, 229, 0.25)', opacity: updating ? 0.7 : 1 }}
          >
            {updating ? <Loader2 className="animate-spin" size={15} /> : <RefreshCcw size={15} />}
            Recalculate AI Prices
          </button>
        </div>
      </div>

      {/* ── KPI METRICS CARDS ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
        <div className="kpi-card" style={{ borderLeft: '4px solid #3b82f6' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Interactions</span>
            <div style={{ background: '#dbeafe', padding: '0.4rem', borderRadius: '10px', color: '#2563eb' }}>
              <Users size={18} />
            </div>
          </div>
          <div style={{ fontSize: '1.9rem', fontWeight: 900, color: '#0f172a', lineHeight: 1 }}>
            {overview.total_clicks ? overview.total_clicks.toLocaleString() : '0'}
          </div>
          <div style={{ marginTop: '0.75rem', fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            Marketplace Views & Clicks
          </div>
        </div>

        <div className="kpi-card" style={{ borderLeft: '4px solid #f59e0b' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Orders Placed</span>
            <div style={{ background: '#fef3c7', padding: '0.4rem', borderRadius: '10px', color: '#d97706' }}>
              <ShoppingCart size={18} />
            </div>
          </div>
          <div style={{ fontSize: '1.9rem', fontWeight: 900, color: '#0f172a', lineHeight: 1 }}>
            {overview.total_purchases ? overview.total_purchases.toLocaleString() : '0'}
          </div>
          <div style={{ marginTop: '0.75rem', fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            Cart Adds: <span style={{ fontWeight: 800, color: '#0f172a' }}>{overview.total_add_to_cart || 0}</span>
          </div>
        </div>

        <div className="kpi-card" style={{ borderLeft: '4px solid #8b5cf6' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Conversion Rate</span>
            <div style={{ background: '#ede9fe', padding: '0.4rem', borderRadius: '10px', color: '#7c3aed' }}>
              <TrendingUp size={18} />
            </div>
          </div>
          <div style={{ fontSize: '1.9rem', fontWeight: 900, color: '#0f172a', lineHeight: 1 }}>
            {overview.conversion_rate}%
          </div>
          <div style={{ marginTop: '0.75rem', height: '6px', background: '#f1f5f9', borderRadius: '999px', overflow: 'hidden' }}>
            <div style={{ width: `${Math.min(overview.conversion_rate * 3, 100)}%`, height: '100%', background: 'linear-gradient(90deg, #7c3aed, #4f46e5)', borderRadius: '999px' }} />
          </div>
        </div>

        <div className="kpi-card" style={{ borderLeft: '4px solid #10b981' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>System Revenue</span>
            <div style={{ background: '#dcfce7', padding: '0.4rem', borderRadius: '10px', color: '#16a34a' }}>
              <Package size={18} />
            </div>
          </div>
          <div style={{ fontSize: '1.65rem', fontWeight: 900, color: '#16a34a', lineHeight: 1 }}>
            {formatPrice(overview.total_revenue)}
          </div>
          <div style={{ marginTop: '0.75rem', fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>
            Dynamic pricing optimization active
          </div>
        </div>
      </div>

      {/* ── ADMIN NAVIGATION TABS ── */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.8rem', background: '#f1f5f9', padding: '5px', borderRadius: '14px', width: 'fit-content' }}>
        {[
          { id: 'pricing', label: 'AI Pricing & Catalog', icon: Sparkles },
          { id: 'orders', label: `Orders (${ordersList.length})`, icon: ShoppingCart },
          { id: 'users', label: `Users (${usersList.length})`, icon: Users },
          { id: 'inventory', label: 'Inventory Matrix', icon: Boxes },
        ].map(t => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '0.65rem 1.25rem',
                borderRadius: '10px',
                border: 'none',
                cursor: 'pointer',
                fontWeight: 800,
                fontSize: '0.88rem',
                background: isActive ? '#ffffff' : 'transparent',
                color: isActive ? '#0f172a' : '#64748b',
                boxShadow: isActive ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
                transition: 'all 0.2s ease'
              }}
            >
              <Icon size={16} color={isActive ? '#4f46e5' : '#64748b'} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* ──────────────── TAB 1: AI PRICING & CATALOG ──────────────── */}
      {activeTab === 'pricing' && (
        <>
          {/* Critical Stock Alert Banner */}
          {criticalItems.length > 0 && (
            <div style={{ background: 'linear-gradient(135deg, #fff1f2, #ffe4e6)', border: '1px solid #fda4af', borderRadius: '14px', padding: '1.1rem 1.4rem', marginBottom: '1.8rem', display: 'flex', alignItems: 'flex-start', gap: '1rem', boxShadow: '0 4px 16px rgba(225, 29, 72, 0.06)' }}>
              <div style={{ background: '#ffe4e6', padding: '0.5rem', borderRadius: '10px', flexShrink: 0 }}>
                <AlertTriangle size={22} color="#e11d48" />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 800, color: '#be123c', fontSize: '0.98rem', marginBottom: '0.4rem' }}>
                  Supply Scarcity Alert — {criticalItems.length} product{criticalItems.length > 1 ? 's' : ''} under critical threshold ({'< 5 units'})
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {criticalItems.slice(0, 8).map(item => (
                    <span key={item.product_id} style={{ background: 'white', border: '1px solid #fecdd3', borderRadius: '8px', padding: '3px 10px', fontSize: '0.8rem', color: '#9f1239', fontWeight: 700 }}>
                      {item.name} · {item.stock === 0 ? 'OUT OF STOCK' : `${item.stock} left`}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Charts Section */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem', marginBottom: '2.5rem' }}>
            {/* Live Traffic Area Chart */}
            <div className="glass-panel" style={{ height: '360px', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>Live Traffic Stream</h3>
                  <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-muted)' }}>Clicks & impressions over recent intervals</p>
                </div>
                <span style={{ fontSize: '0.75rem', background: '#e0e7ff', color: '#4f46e5', padding: '2px 8px', borderRadius: '6px', fontWeight: 700 }}>Real-Time</span>
              </div>

              <div style={{ flex: 1, width: '100%', minHeight: 0 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={displayTraffic}>
                    <defs>
                      <linearGradient id="trafficGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.4} />
                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                    <Tooltip contentStyle={{ background: '#ffffff', borderRadius: '10px', border: '1px solid #e2e8f0', boxShadow: '0 8px 20px rgba(0,0,0,0.08)' }} />
                    <Area type="monotone" dataKey="count" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#trafficGradient)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Top Demand Products Chart */}
            <div className="glass-panel" style={{ height: '360px', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>Top Products by Demand Score</h3>
                  <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-muted)' }}>Velocity scoring & dynamic multiplier drivers</p>
                </div>
                <span style={{ fontSize: '0.75rem', background: '#ede9fe', color: '#7c3aed', padding: '2px 8px', borderRadius: '6px', fontWeight: 700 }}>AI Velocity</span>
              </div>

              <div style={{ flex: 1, width: '100%', minHeight: 0 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topDemandData} layout="vertical" margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                    <XAxis type="number" domain={[0, 100]} stroke="#94a3b8" fontSize={11} unit="%" />
                    <YAxis dataKey="name" type="category" stroke="#475569" width={130} tick={{ fontSize: 11, fontWeight: 700 }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ background: '#ffffff', borderRadius: '10px', border: '1px solid #e2e8f0', boxShadow: '0 8px 20px rgba(0,0,0,0.08)' }}
                      formatter={(value, name, item) => [
                        `${value}% (Clicks: ${item.payload.clicks}, Stock: ${item.payload.stock})`,
                        'Demand Score'
                      ]}
                      labelFormatter={(_, payload) => payload?.[0]?.payload?.fullName || ''}
                    />
                    <Bar dataKey="demandScore" fill="#7c3aed" radius={[0, 6, 6, 0]} barSize={22} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Product Table */}
          <div className="glass-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 900 }}>Live Catalog & Dynamic Pricing</h2>
                <p style={{ margin: '2px 0 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  Showing {filteredStats.length} product{filteredStats.length === 1 ? '' : 's'} based on current filters
                </p>
              </div>

              {/* Filter Pills with Badges */}
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                {[
                  { id: 'ALL', label: `All Items (${stats.length})` },
                  { id: 'CRITICAL', label: `Critical (<5) (${criticalCount})` },
                  { id: 'LOW', label: `Low (<10) (${lowCount})` },
                  { id: 'OUT', label: `Out of Stock (${outCount})` },
                  { id: 'SURGE', label: `⚡ Surge Priced (${surgeCount})` },
                ].map(f => (
                  <button
                    key={f.id}
                    onClick={() => { setStockFilter(f.id); setPage(1); }}
                    className={`filter-pill ${stockFilter === f.id ? 'active' : ''}`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Search & Sort Row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem', background: '#f8fafc', padding: '0.75rem 1rem', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
              <form
                onSubmit={(e) => { e.preventDefault(); setPage(1); setSearchTerm(searchInput); }}
                style={{ display: 'flex', gap: '0.5rem', flex: 1, maxWidth: '380px' }}
              >
                <div style={{ display: 'flex', flex: 1, border: '1px solid #cbd5e1', borderRadius: '8px', overflow: 'hidden', background: '#fff' }}>
                  <input
                    type="text"
                    placeholder="Search by product name..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    style={{ flex: 1, border: 'none', padding: '0.5rem 0.75rem', outline: 'none', fontSize: '0.88rem', fontFamily: 'inherit' }}
                  />
                  <button type="submit" style={{ background: '#0f172a', border: 'none', color: 'white', padding: '0 0.85rem', cursor: 'pointer' }}>
                    <Search size={16} />
                  </button>
                </div>
              </form>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Filter size={14} /> Sort By:
                </span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  style={{ padding: '0.45rem 0.8rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: 'white', fontSize: '0.82rem', fontWeight: 700, outline: 'none', cursor: 'pointer' }}
                >
                  <option value="demand_desc">Highest Demand Score</option>
                  <option value="price_desc">Highest Current Price</option>
                  <option value="clicks_desc">Most Clicks</option>
                  <option value="stock_asc">Lowest Stock Level</option>
                </select>
              </div>
            </div>

            {/* Table */}
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e2e8f0', background: '#f8fafc' }}>
                    <th style={{ padding: '0.85rem 1rem', color: '#475569', fontSize: '0.82rem', fontWeight: 800, textTransform: 'uppercase' }}>Product Name</th>
                    <th style={{ padding: '0.85rem 1rem', color: '#475569', fontSize: '0.82rem', fontWeight: 800, textTransform: 'uppercase' }}>Clicks / Views</th>
                    <th style={{ padding: '0.85rem 1rem', color: '#475569', fontSize: '0.82rem', fontWeight: 800, textTransform: 'uppercase' }}>Demand Gauge</th>
                    <th style={{ padding: '0.85rem 1rem', color: '#475569', fontSize: '0.82rem', fontWeight: 800, textTransform: 'uppercase' }}>Stock Status</th>
                    <th style={{ padding: '0.85rem 1rem', color: '#475569', fontSize: '0.82rem', fontWeight: 800, textTransform: 'uppercase' }}>Base vs Live Price</th>
                    <th style={{ padding: '0.85rem 1rem', color: '#475569', fontSize: '0.82rem', fontWeight: 800, textTransform: 'uppercase', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedStats.map((item) => {
                    const isFlashed = flashIds.has(item.product_id);
                    const isSurge = item.current_price > item.base_price;
                    const diffPct = Math.round(((item.current_price - item.base_price) / item.base_price) * 100);

                    return (
                      <tr
                        key={item.product_id}
                        className={isFlashed ? 'flash-update' : ''}
                        style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.2s' }}
                      >
                        <td style={{ padding: '0.9rem 1rem' }}>
                          <div style={{ fontWeight: 800, color: '#0f172a', fontSize: '0.92rem' }}>{item.name}</div>
                          <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>ID: #{item.product_id}</span>
                        </td>

                        <td style={{ padding: '0.9rem 1rem' }}>
                          <span style={{ fontWeight: 800, color: '#0f172a' }}>{item.clicks}</span>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}> / {item.views}</span>
                        </td>

                        <td style={{ padding: '0.9rem 1rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div style={{ width: '60px', height: '6px', background: '#e2e8f0', borderRadius: '999px', overflow: 'hidden' }}>
                              <div
                                style={{
                                  width: `${Math.min(item.demand_score || 20, 100)}%`,
                                  height: '100%',
                                  background: item.demand_score > 70 ? '#ef4444' : item.demand_score > 40 ? '#f59e0b' : '#10b981',
                                }}
                              />
                            </div>
                            <span style={{ fontSize: '0.78rem', fontWeight: 800 }}>{item.demand_score || 20}%</span>
                          </div>
                        </td>

                        <td style={{ padding: '0.9rem 1rem' }}>
                          <StockBadge stock={item.stock} />
                        </td>

                        <td style={{ padding: '0.9rem 1rem' }}>
                          <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                            <span style={{ fontSize: '1rem', fontWeight: 900, color: isSurge ? '#b45309' : '#0f172a' }}>
                              {formatPrice(item.current_price)}
                            </span>
                            <span style={{ fontSize: '0.78rem', color: '#94a3b8', textDecoration: 'line-through' }}>
                              {formatPrice(item.base_price)}
                            </span>
                            {diffPct !== 0 && (
                              <span style={{ fontSize: '0.72rem', fontWeight: 800, color: diffPct > 0 ? '#b45309' : '#15803d' }}>
                                {diffPct > 0 ? `+${diffPct}%` : `${diffPct}%`}
                              </span>
                            )}
                          </div>
                        </td>

                        <td style={{ padding: '0.9rem 1rem', textAlign: 'right' }}>
                          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                            <button
                              onClick={() => handleOpenExplain(item)}
                              style={{ background: '#f1f5f9', border: '1px solid #cbd5e1', padding: '4px 8px', borderRadius: '6px', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                            >
                              <Sliders size={13} /> Explain
                            </button>
                            <button
                              onClick={() => handleRestockSingle(item.product_id)}
                              style={{ background: '#dcfce7', color: '#15803d', border: '1px solid #86efac', padding: '4px 8px', borderRadius: '6px', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer' }}
                            >
                              +Stock
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' }}>
              <span style={{ fontSize: '0.82rem', color: '#64748b' }}>
                Page {page} of {Math.max(1, Math.ceil(filteredStats.length / ITEMS_PER_PAGE))}
              </span>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  disabled={page <= 1}
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  style={{ padding: '0.4rem 0.8rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: 'white', cursor: 'pointer', opacity: page <= 1 ? 0.5 : 1 }}
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  disabled={page >= Math.ceil(filteredStats.length / ITEMS_PER_PAGE)}
                  onClick={() => setPage(p => p + 1)}
                  style={{ padding: '0.4rem 0.8rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: 'white', cursor: 'pointer', opacity: page >= Math.ceil(filteredStats.length / ITEMS_PER_PAGE) ? 0.5 : 1 }}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ──────────────── TAB 2: ORDER MANAGEMENT ──────────────── */}
      {activeTab === 'orders' && (
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 900 }}>Customer Orders & Fulfillment</h2>
              <p style={{ margin: '2px 0 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Track and update shipment stages across live consumer purchases
              </p>
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e2e8f0', background: '#f8fafc' }}>
                  <th style={{ padding: '0.85rem 1rem', color: '#475569', fontSize: '0.82rem', fontWeight: 800 }}>ORDER ID</th>
                  <th style={{ padding: '0.85rem 1rem', color: '#475569', fontSize: '0.82rem', fontWeight: 800 }}>CUSTOMER</th>
                  <th style={{ padding: '0.85rem 1rem', color: '#475569', fontSize: '0.82rem', fontWeight: 800 }}>ITEMS</th>
                  <th style={{ padding: '0.85rem 1rem', color: '#475569', fontSize: '0.82rem', fontWeight: 800 }}>AMOUNT</th>
                  <th style={{ padding: '0.85rem 1rem', color: '#475569', fontSize: '0.82rem', fontWeight: 800 }}>STATUS</th>
                  <th style={{ padding: '0.85rem 1rem', color: '#475569', fontSize: '0.82rem', fontWeight: 800, textAlign: 'right' }}>UPDATE STATUS</th>
                </tr>
              </thead>
              <tbody>
                {ordersList.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8', fontWeight: 600 }}>
                      No customer orders recorded yet.
                    </td>
                  </tr>
                ) : (
                  ordersList.map(order => (
                    <tr key={order.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '0.9rem 1rem', fontWeight: 800, color: '#0f172a' }}>
                        #{order.id}
                      </td>
                      <td style={{ padding: '0.9rem 1rem' }}>
                        <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.88rem' }}>{order.user_name || order.user_email}</div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{order.user_email}</div>
                      </td>
                      <td style={{ padding: '0.9rem 1rem', fontSize: '0.85rem' }}>
                        {order.items?.length || 1} item{order.items?.length === 1 ? '' : 's'}
                      </td>
                      <td style={{ padding: '0.9rem 1rem', fontWeight: 800, color: '#16a34a' }}>
                        {formatPrice(order.total_amount)}
                      </td>
                      <td style={{ padding: '0.9rem 1rem' }}>
                        <span style={{
                          padding: '3px 10px',
                          borderRadius: '8px',
                          fontSize: '0.78rem',
                          fontWeight: 800,
                          textTransform: 'uppercase',
                          background: order.status === 'delivered' ? '#dcfce7' : order.status === 'shipped' ? '#dbeafe' : order.status === 'cancelled' ? '#fee2e2' : '#fef3c7',
                          color: order.status === 'delivered' ? '#15803d' : order.status === 'shipped' ? '#1d4ed8' : order.status === 'cancelled' ? '#b91c1c' : '#b45309',
                        }}>
                          {order.status}
                        </span>
                      </td>
                      <td style={{ padding: '0.9rem 1rem', textAlign: 'right' }}>
                        <select
                          value={order.status}
                          onChange={(e) => handleUpdateOrderStatus(order.id, e.target.value)}
                          style={{ padding: '0.35rem 0.7rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}
                        >
                          <option value="pending">Pending</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ──────────────── TAB 3: USER MANAGEMENT ──────────────── */}
      {activeTab === 'users' && (
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 900 }}>User Accounts & Role Permissions</h2>
              <p style={{ margin: '2px 0 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Inspect registered consumers, sellers, and administrator roles
              </p>
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e2e8f0', background: '#f8fafc' }}>
                  <th style={{ padding: '0.85rem 1rem', color: '#475569', fontSize: '0.82rem', fontWeight: 800 }}>USER ID</th>
                  <th style={{ padding: '0.85rem 1rem', color: '#475569', fontSize: '0.82rem', fontWeight: 800 }}>EMAIL / NAME</th>
                  <th style={{ padding: '0.85rem 1rem', color: '#475569', fontSize: '0.82rem', fontWeight: 800 }}>CURRENT ROLE</th>
                  <th style={{ padding: '0.85rem 1rem', color: '#475569', fontSize: '0.82rem', fontWeight: 800 }}>ORDERS PLACED</th>
                  <th style={{ padding: '0.85rem 1rem', color: '#475569', fontSize: '0.82rem', fontWeight: 800 }}>TOTAL SPENT</th>
                  <th style={{ padding: '0.85rem 1rem', color: '#475569', fontSize: '0.82rem', fontWeight: 800, textAlign: 'right' }}>CHANGE ROLE</th>
                </tr>
              </thead>
              <tbody>
                {usersList.map(u => (
                  <tr key={u.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '0.9rem 1rem', fontWeight: 800, color: '#0f172a' }}>
                      #{u.id}
                    </td>
                    <td style={{ padding: '0.9rem 1rem' }}>
                      <div style={{ fontWeight: 800, color: '#0f172a', fontSize: '0.9rem' }}>{u.name || u.email.split('@')[0]}</div>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{u.email}</div>
                    </td>
                    <td style={{ padding: '0.9rem 1rem' }}>
                      <span style={{
                        padding: '3px 10px',
                        borderRadius: '8px',
                        fontSize: '0.78rem',
                        fontWeight: 800,
                        textTransform: 'uppercase',
                        background: u.role === 'admin' ? '#ede9fe' : u.role === 'seller' ? '#fef3c7' : '#f1f5f9',
                        color: u.role === 'admin' ? '#7c3aed' : u.role === 'seller' ? '#d97706' : '#475569',
                      }}>
                        {u.role}
                      </span>
                    </td>
                    <td style={{ padding: '0.9rem 1rem', fontWeight: 700 }}>
                      {u.orders_count || 0}
                    </td>
                    <td style={{ padding: '0.9rem 1rem', fontWeight: 800, color: '#16a34a' }}>
                      {formatPrice(u.total_spent || 0)}
                    </td>
                    <td style={{ padding: '0.9rem 1rem', textAlign: 'right' }}>
                      <select
                        value={u.role}
                        onChange={(e) => handleUpdateUserRole(u.id, e.target.value)}
                        style={{ padding: '0.35rem 0.7rem', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer' }}
                      >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                        <option value="seller">Seller</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ──────────────── TAB 4: INVENTORY MATRIX ──────────────── */}
      {activeTab === 'inventory' && (
        <div className="glass-panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 900 }}>Stock Depletion & Replenishment Matrix</h2>
              <p style={{ margin: '2px 0 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Manage live SKU inventory levels to prevent out-of-stock bounce rates
              </p>
            </div>
            <button
              onClick={handleRestock}
              disabled={restocking}
              className="btn-admin-action restock"
            >
              {restocking ? <Loader2 size={16} className="animate-spin" /> : <Boxes size={16} />}
              <span>Execute Mass Restock (+50 Units)</span>
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ background: '#fff1f2', border: '1px solid #fecdd3', padding: '1.2rem', borderRadius: '14px' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#be123c', textTransform: 'uppercase' }}>Out of Stock SKUs</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#9f1239', marginTop: '0.3rem' }}>{outCount}</div>
            </div>
            <div style={{ background: '#fff7ed', border: '1px solid #fed7aa', padding: '1.2rem', borderRadius: '14px' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#c2410c', textTransform: 'uppercase' }}>Critical Stock (&lt; 5)</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#9a3412', marginTop: '0.3rem' }}>{criticalCount}</div>
            </div>
            <div style={{ background: '#fefce8', border: '1px solid #fef08a', padding: '1.2rem', borderRadius: '14px' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#a16207', textTransform: 'uppercase' }}>Low Stock (&lt; 10)</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#854d0e', marginTop: '0.3rem' }}>{lowCount}</div>
            </div>
            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: '1.2rem', borderRadius: '14px' }}>
              <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#15803d', textTransform: 'uppercase' }}>Healthy Stock (&ge; 10)</div>
              <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#166534', marginTop: '0.3rem' }}>{stats.length - outCount - criticalCount - lowCount}</div>
            </div>
          </div>
        </div>
      )}

      {/* ── PRICE EXPLANATION & SIMULATOR MODAL ── */}
      {explainProduct && (
        <div className="modal-overlay" onClick={() => setExplainProduct(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '650px' }}>
            <div className="modal-header">
              <div>
                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 900 }}>AI Dynamic Pricing Simulator</h3>
                <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>{explainProduct.name} (Base: {formatPrice(explainProduct.base_price)})</p>
              </div>
              <button onClick={() => setExplainProduct(null)} className="close-btn"><X size={20} /></button>
            </div>

            <div style={{ padding: '1.5rem' }}>
              <div style={{ background: '#f8fafc', padding: '1rem', borderRadius: '12px', marginBottom: '1.5rem', border: '1px solid #e2e8f0' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#64748b', marginBottom: '0.5rem' }}>Simulated Real-Time Target Price:</div>
                <div style={{ fontSize: '2rem', fontWeight: 900, color: '#4f46e5' }}>
                  {formatPrice(Math.round(explainProduct.base_price * (1 + (simClicks * 0.01) + (simStock < 5 ? 0.3 : 0))))}
                </div>
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.4rem' }}>
                  <span>User Clicks Velocity</span>
                  <span>{simClicks} clicks</span>
                </label>
                <input
                  type="range" min="0" max="500" value={simClicks}
                  onChange={(e) => setSimClicks(parseInt(e.target.value))}
                  style={{ width: '100%' }}
                />
              </div>

              <div style={{ marginBottom: '1.5rem' }}>
                <label style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.4rem' }}>
                  <span>Inventory Remaining</span>
                  <span>{simStock} units</span>
                </label>
                <input
                  type="range" min="0" max="100" value={simStock}
                  onChange={(e) => setSimStock(parseInt(e.target.value))}
                  style={{ width: '100%' }}
                />
              </div>

              <button
                onClick={() => setExplainProduct(null)}
                className="btn btn-primary"
                style={{ width: '100%', padding: '0.75rem' }}
              >
                Close Simulator
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
