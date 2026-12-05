import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { money } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { user } = useAuth();
  const { addToCart, wishlist, toggleWish } = useCart();
  const navigate = useNavigate();
  const liked = wishlist.includes(product._id);

  const needLogin = () => {
    toast('Please login as a customer first');
    navigate('/login');
  };

  const add = () => {
    if (!user) return needLogin();
    if (user.role !== 'customer') return toast.error('Admins cannot shop');
    addToCart(product._id, 1, product.variants?.[0] || '');
  };

  const wish = () => {
    if (!user) return needLogin();
    if (user.role !== 'customer') return;
    toggleWish(product._id);
  };

  return (
    <div className="card product-card">
      <button className={`heart ${liked ? 'on' : ''}`} onClick={wish} aria-label="Wishlist">
        {liked ? '♥' : '♡'}
      </button>
      <Link to={`/products/${product._id}`}>
        <img src={product.images?.[0] || 'https://placehold.co/600x600?text=No+Image'} alt={product.name} loading="lazy" />
      </Link>
      <div className="card-body">
        <p className="muted small">{product.category?.name}</p>
        <Link to={`/products/${product._id}`} className="p-title">
          {product.name}
        </Link>
        <div className="row between">
          <strong>{money(product.price)}</strong>
          {product.ratingCount > 0 && <span className="small">★ {product.ratingAvg}</span>}
        </div>
        {product.stock > 0 ? (
          <button className="btn btn-block" onClick={add}>
            Add to cart
          </button>
        ) : (
          <button className="btn btn-block" disabled>
            Out of stock
          </button>
        )}
      </div>
    </div>
  );
}
