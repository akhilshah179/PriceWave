import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { LogIn, UserPlus, ShieldCheck, UserCheck, AlertCircle, Info, Sparkles } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import toast from 'react-hot-toast';

const LoginPage = () => {
  const [mode, setMode] = useState('login'); // 'login' or 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { user, login, register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Extract redirect target from query parameter
  const searchParams = new URLSearchParams(location.search);
  const redirectTarget = searchParams.get('redirect') || (user?.role === 'admin' ? '/admin' : '/');
  const sessionExpired = searchParams.get('expired') === 'true';

  useEffect(() => {
    if (user) {
      if (user.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate(redirectTarget, { replace: true });
      }
    }
  }, [user, navigate, redirectTarget]);

  useEffect(() => {
    if (sessionExpired) {
      setError('Your session has expired. Please sign in again.');
    }
  }, [sessionExpired]);

  const handleLoginSubmit = async (emailVal, passVal) => {
    setIsSubmitting(true);
    setError('');
    try {
      const loggedUser = await login({ email: emailVal, password: passVal });
      toast.success(`Welcome back, ${loggedUser.name || loggedUser.email.split('@')[0]}!`);
      if (loggedUser.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate(redirectTarget, { replace: true });
      }
    } catch (err) {
      const msg = err.response?.data?.detail || 'Invalid email or password. Please try again.';
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    try {
      await register({
        email: email.trim().lower ? email.trim().toLowerCase() : email.trim(),
        password,
        role: 'user',
      });
      toast.success('Account created successfully! Signing in...');
      // Automatically log in newly created user
      const loggedUser = await login({ email, password });
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      const msg = err.response?.data?.detail || 'Registration failed. This email may already be registered.';
      setError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (mode === 'login') {
      handleLoginSubmit(email, password);
    } else {
      handleRegisterSubmit(e);
    }
  };

  const handleQuickLogin = (emailVal, passVal) => {
    setEmail(emailVal);
    setPassword(passVal);
    handleLoginSubmit(emailVal, passVal);
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setIsSubmitting(true);
    setError('');
    try {
      const loggedUser = await loginWithGoogle(credentialResponse.credential);
      toast.success(`Signed in as ${loggedUser.email}!`);
      if (loggedUser.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate(redirectTarget, { replace: true });
      }
    } catch (err) {
      setError('Google Sign-In failed. Please verify your connection or use One-Click Login.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '85vh', padding: '2.5rem 1rem', background: '#f8fafc' }}>
      <div className="card" style={{ width: '100%', maxWidth: '460px', padding: '2.4rem', borderRadius: '20px', boxShadow: '0 12px 40px rgba(0,0,0,0.07)', background: '#ffffff', border: '1px solid #e2e8f0' }}>
        
        {/* Brand Header */}
        <div style={{ textAlign: 'center', marginBottom: '1.8rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '0.6rem' }}>
            <span style={{ fontSize: '1.75rem', fontWeight: 900, color: '#0f172a', letterSpacing: '-0.5px' }}>
              Flux<span style={{ color: '#ff9900' }}>Cart</span>
            </span>
          </div>
          <h2 style={{ color: '#0f172a', margin: '0 0 0.3rem', fontSize: '1.45rem', fontWeight: 800 }}>
            {mode === 'login' ? 'Sign in to your account' : 'Create your FluxCart account'}
          </h2>
          <p style={{ color: '#64748b', fontSize: '0.88rem', margin: 0 }}>
            {mode === 'login'
              ? 'Access real-time dynamic deals, orders, and AI dashboard'
              : 'Join thousands enjoying algorithmic live price optimization'}
          </p>
        </div>

        {/* Tab Switcher */}
        <div style={{ display: 'flex', background: '#f1f5f9', padding: '4px', borderRadius: '12px', marginBottom: '1.5rem' }}>
          <button
            type="button"
            onClick={() => { setMode('login'); setError(''); }}
            style={{
              flex: 1, padding: '0.6rem', border: 'none', borderRadius: '9px',
              fontWeight: 800, fontSize: '0.88rem', cursor: 'pointer',
              background: mode === 'login' ? '#ffffff' : 'transparent',
              color: mode === 'login' ? '#0f172a' : '#64748b',
              boxShadow: mode === 'login' ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
              transition: 'all 0.2s ease'
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setError(''); }}
            style={{
              flex: 1, padding: '0.6rem', border: 'none', borderRadius: '9px',
              fontWeight: 800, fontSize: '0.88rem', cursor: 'pointer',
              background: mode === 'register' ? '#ffffff' : 'transparent',
              color: mode === 'register' ? '#0f172a' : '#64748b',
              boxShadow: mode === 'register' ? '0 2px 8px rgba(0,0,0,0.06)' : 'none',
              transition: 'all 0.2s ease'
            }}
          >
            New Customer?
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#dc2626', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px', padding: '0.85rem 1rem', marginBottom: '1.25rem', fontSize: '0.86rem', fontWeight: 700 }}>
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {/* Instant One-Click Demo Logins */}
        {mode === 'login' && (
          <div style={{ marginBottom: '1.5rem', background: '#f8fafc', padding: '1rem', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.78rem', fontWeight: 800, color: '#475569', marginBottom: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              <Sparkles size={14} color="#f59e0b" /> Instant One-Click Demo Access
            </div>
            <div style={{ display: 'flex', gap: '0.6rem' }}>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleQuickLogin('admin@fluxcart.com', 'admin123')}
                style={{
                  flex: 1, background: '#4f46e5', color: 'white', border: 'none', padding: '0.65rem', borderRadius: '10px',
                  fontWeight: 800, fontSize: '0.82rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                  boxShadow: '0 2px 10px rgba(79, 70, 229, 0.25)'
                }}
              >
                <ShieldCheck size={16} /> Admin (Full Access)
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleQuickLogin('user0@example.com', 'password123')}
                style={{
                  flex: 1, background: '#0f172a', color: 'white', border: 'none', padding: '0.65rem', borderRadius: '10px',
                  fontWeight: 800, fontSize: '0.82rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                  boxShadow: '0 2px 10px rgba(15, 23, 42, 0.2)'
                }}
              >
                <UserCheck size={16} /> Standard User
              </button>
            </div>
          </div>
        )}

        {/* Credentials Form */}
        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 700, fontSize: '0.85rem', color: '#334155' }}>Your Name</label>
              <input 
                type="text" 
                className="input" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                placeholder="John Doe"
                style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.92rem' }}
              />
            </div>
          )}

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 700, fontSize: '0.85rem', color: '#334155' }}>Email Address</label>
            <input 
              type="email" 
              className="input" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
              placeholder={mode === 'login' ? 'admin@fluxcart.com' : 'you@example.com'}
              style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.92rem' }}
            />
          </div>

          <div style={{ marginBottom: '1.3rem' }}>
            <label style={{ display: 'block', marginBottom: '0.4rem', fontWeight: 700, fontSize: '0.85rem', color: '#334155' }}>Password</label>
            <input 
              type="password" 
              className="input" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
              placeholder="••••••••"
              style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '10px', border: '1px solid #cbd5e1', fontSize: '0.92rem' }}
            />
          </div>

          <button 
            type="submit" 
            disabled={isSubmitting}
            style={{
              width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem',
              background: '#f59e0b', color: '#0f172a', padding: '0.85rem', borderRadius: '12px', fontWeight: 900, fontSize: '1rem', border: 'none', cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(245, 158, 11, 0.35)', transition: 'all 0.2s ease', opacity: isSubmitting ? 0.7 : 1
            }}
          >
            {mode === 'login' ? (
              <><LogIn size={18} /> {isSubmitting ? 'Signing in...' : 'Sign In'}</>
            ) : (
              <><UserPlus size={18} /> {isSubmitting ? 'Creating account...' : 'Create FluxCart Account'}</>
            )}
          </button>
        </form>
        
        {/* Divider */}
        <div style={{ margin: '1.5rem 0', textAlign: 'center', color: '#94a3b8' }}>
          <hr style={{ display: 'inline-block', width: '38%', verticalAlign: 'middle', border: 'none', borderTop: '1px solid #e2e8f0' }} />
          <span style={{ padding: '0 0.5rem', verticalAlign: 'middle', fontSize: '0.78rem', fontWeight: 800 }}>OR</span>
          <hr style={{ display: 'inline-block', width: '38%', verticalAlign: 'middle', border: 'none', borderTop: '1px solid #e2e8f0' }} />
        </div>

        {/* Google OAuth Component */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.2rem' }}>
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => {
              setError('Google Sign-In failed due to local origin authorization.');
            }}
            useOneTap={false}
            theme="filled_blue"
            shape="pill"
            text="signin_with"
          />
        </div>

        <div style={{ background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '0.75rem', fontSize: '0.75rem', color: '#475569', display: 'flex', gap: '6px', alignItems: 'flex-start' }}>
          <Info size={16} style={{ flexShrink: 0, marginTop: '1px', color: '#64748b' }} />
          <span>
            By signing in, you agree to FluxCart's Terms of Use and Dynamic Pricing Conditions.
          </span>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
