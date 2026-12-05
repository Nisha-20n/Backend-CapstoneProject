import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../services/api';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Enter a valid email address');
    if (!form.password) return setError('Password is required');
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name}`);
      navigate(user.role === 'admin' ? '/admin' : location.state?.from || '/');
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  const fill = (email, password) => setForm({ email, password });

  return (
    <div className="auth-wrap">
      <form onSubmit={submit} className="card pad form auth">
        <h2>Login</h2>
        {error && <p className="error">{error}</p>}
        <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <button className="btn btn-block" disabled={loading}>
          {loading ? 'Signing in...' : 'Login'}
        </button>
        <p className="small">
          New here? <Link to="/register">Create an account</Link>
        </p>
        <hr />
        <p className="muted small">Demo accounts (click to fill):</p>
        <div className="row">
          <button type="button" className="btn btn-outline btn-sm" onClick={() => fill('customer@shopease.com', 'Customer@123')}>
            Customer
          </button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => fill('admin@shopease.com', 'Admin@123')}>
            Admin
          </button>
        </div>
      </form>
    </div>
  );
}
