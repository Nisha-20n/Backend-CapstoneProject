import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count, wishlist } = useCart();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);

  const search = (e) => {
    e.preventDefault();
    navigate(`/products?search=${encodeURIComponent(q)}`);
    setOpen(false);
  };

  const close = () => setOpen(false);

  return (
    <header className="nav">
      <div className="nav-inner">
        <Link to="/" className="logo" onClick={close}>
          Shop<span>Ease</span>
        </Link>

        <button className="burger" onClick={() => setOpen(!open)} aria-label="Menu">
          ☰
        </button>

        <div className={`nav-links ${open ? 'open' : ''}`}>
          <form onSubmit={search} className="nav-search">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products..." />
            <button className="btn btn-sm">Search</button>
          </form>

          <NavLink to="/products" onClick={close}>
            Shop
          </NavLink>

          {user?.role === 'admin' && (
            <NavLink to="/admin" onClick={close}>
              Admin Panel
            </NavLink>
          )}

          {user?.role === 'customer' && (
            <>
              <NavLink to="/wishlist" onClick={close}>
                Wishlist ({wishlist.length})
              </NavLink>
              <NavLink to="/cart" onClick={close}>
                Cart ({count})
              </NavLink>
              <NavLink to="/orders" onClick={close}>
                My Orders
              </NavLink>
            </>
          )}

          {user ? (
            <>
              <NavLink to="/profile" onClick={close}>
                Hi, {user.name.split(' ')[0]}
              </NavLink>
              <button
                className="btn btn-outline btn-sm"
                onClick={() => {
                  logout();
                  close();
                  navigate('/');
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" onClick={close}>
                Login
              </NavLink>
              <Link to="/register" className="btn btn-sm" onClick={close}>
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
