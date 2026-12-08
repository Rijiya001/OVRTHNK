import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const { user, login } = useAppContext();
  const navigate = useNavigate();

  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/profile'} />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    
    try {
      const res = await fetch(`http://localhost:3000${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      
      if (res.ok) {
        login(data.user);
        if (data.user.role === 'admin') navigate('/admin');
        else navigate('/profile');
      } else {
        setError(data.error || 'Authentication failed');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    }
  };

  return (
    <div className="auth-wrap">
      <h1 style={{ fontSize: '32px', marginBottom: '10px' }}>{isLogin ? 'Welcome back' : 'Create account'}</h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '30px' }}>
        {isLogin ? 'Enter your details to access your account.' : 'Join OVRTHNK to track orders.'}
      </p>
      
      {error && <div style={{ color: '#a33131', marginBottom: '20px', fontSize: '12px' }}>{error}</div>}

      <form onSubmit={handleSubmit}>
        {!isLogin && (
          <input 
            type="text" 
            placeholder="Full Name"
            required 
            value={formData.name}
            onChange={e => setFormData({...formData, name: e.target.value})}
          />
        )}
        <input 
          type="email" 
          placeholder="Email Address"
          required 
          value={formData.email}
          onChange={e => setFormData({...formData, email: e.target.value})}
        />
        <input 
          type="password" 
          placeholder="Password"
          required 
          value={formData.password}
          onChange={e => setFormData({...formData, password: e.target.value})}
        />
        <button type="submit">
          {isLogin ? 'Sign In' : 'Create Account'}
        </button>
      </form>

      <p style={{ marginTop: '30px', fontSize: '12px' }}>
        {isLogin ? "Don't have an account? " : "Already have an account? "}
        <button type="button" onClick={() => setIsLogin(!isLogin)} style={{ background: 'transparent', border: 'none', color: 'var(--ink)', textDecoration: 'underline', padding: 0, width: 'auto', display: 'inline', fontWeight: 600, cursor: 'pointer' }}>
          {isLogin ? 'Sign up' : 'Log in'}
        </button>
      </p>
    </div>
  );
}
