import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errMsg, money } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import Loader from '../components/Loader';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart, wishlist, toggleWish } = useCart();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [img, setImg] = useState(0);
  const [variant, setVariant] = useState('');
  const [qty, setQty] = useState(1);
  const [review, setReview] = useState({ rating: 5, comment: '' });

  const load = () =>
    api
      .get(`/products/${id}`)
      .then((r) => {
        setData(r.data);
        setVariant(r.data.product.variants?.[0] || '');
      })
      .catch(() => setError('Product not found'));

  useEffect(() => {
    setData(null);
    setImg(0);
    load();
    // eslint-disable-next-line
  }, [id]);

  if (error) return <div className="container"><p className="error">{error}</p></div>;
  if (!data) return <Loader />;
  const { product, reviews } = data;
  const isCustomer = user?.role === 'customer';

  const guard = () => {
    if (!user) {
      toast('Please login first');
      navigate('/login', { state: { from: `/products/${id}` } });
      return false;
    }
    if (!isCustomer) {
      toast.error('Only customers can shop');
      return false;
    }
    return true;
  };

  const submitReview = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/products/${id}/reviews`, review);
      toast.success('Review saved');
      setReview({ rating: 5, comment: '' });
      load();
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  return (
    <div className="container">
      <div className="detail">
        <div>
          <img className="main-img" src={product.images?.[img] || 'https://placehold.co/600x600?text=No+Image'} alt={product.name} />
          <div className="thumbs">
            {product.images?.map((src, i) => (
              <img key={i} src={src} alt="" className={i === img ? 'active' : ''} onClick={() => setImg(i)} />
            ))}
          </div>
        </div>

        <div>
          <p className="muted">{product.category?.name}</p>
          <h1>{product.name}</h1>
          {product.ratingCount > 0 && (
            <p>
              ★ {product.ratingAvg} <span className="muted small">({product.ratingCount} reviews)</span>
            </p>
          )}
          <h2 className="price">{money(product.price)}</h2>
          <p>{product.description}</p>

          <p className={product.stock > 0 ? 'ok' : 'error'}>
            {product.stock > 5 ? 'In stock' : product.stock > 0 ? `Only ${product.stock} left!` : 'Out of stock'}
          </p>

          {product.variants?.length > 0 && (
            <div className="field">
              <label>Option</label>
              <div className="chips">
                {product.variants.map((v) => (
                  <button key={v} type="button" className={`chip ${variant === v ? 'active' : ''}`} onClick={() => setVariant(v)}>
                    {v}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.stock > 0 && (
            <div className="row">
              <input
                type="number"
                min="1"
                max={product.stock}
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
                style={{ width: 80 }}
              />
              <button className="btn" onClick={() => guard() && addToCart(product._id, qty, variant)}>
                Add to cart
              </button>
              <button
                className="btn"
                onClick={async () => {
                  if (guard() && (await addToCart(product._id, qty, variant))) navigate('/cart');
                }}
              >
                Buy now
              </button>
              <button className="btn btn-outline" onClick={() => guard() && toggleWish(product._id)}>
                {wishlist.includes(product._id) ? '♥ Wishlisted' : '♡ Wishlist'}
              </button>
            </div>
          )}
        </div>
      </div>

      <section className="reviews">
        <h2>Customer reviews</h2>
        {reviews.length === 0 && <p className="muted">No reviews yet.</p>}
        {reviews.map((r) => (
          <div key={r._id} className="card pad">
            <strong>{r.user?.name || 'Customer'}</strong> <span>{'★'.repeat(r.rating)}</span>
            <p>{r.comment}</p>
          </div>
        ))}

        {isCustomer && (
          <form onSubmit={submitReview} className="card pad form">
            <h3>Write a review</h3>
            <p className="muted small">You can review a product after it has been delivered to you.</p>
            <select value={review.rating} onChange={(e) => setReview({ ...review, rating: e.target.value })}>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} stars
                </option>
              ))}
            </select>
            <textarea rows="3" placeholder="Your comment" value={review.comment} onChange={(e) => setReview({ ...review, comment: e.target.value })} />
            <button className="btn">Submit review</button>
          </form>
        )}
      </section>
    </div>
  );
}
