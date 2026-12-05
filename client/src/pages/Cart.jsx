import { Link, useNavigate } from 'react-router-dom';
import { money } from '../services/api';
import { useCart } from '../context/CartContext';
import { Empty } from '../components/Loader';

export default function Cart() {
  const { cart, subtotal, updateItem, removeItem } = useCart();
  const navigate = useNavigate();
  const items = (cart.items || []).filter((i) => i.product);

  if (items.length === 0)
    return (
      <div className="container">
        <Empty title="Your cart is empty">
          <Link to="/products" className="btn">
            Continue shopping
          </Link>
        </Empty>
      </div>
    );

  return (
    <div className="container">
      <h2>Shopping cart</h2>
      <div className="cart-layout">
        <div>
          {items.map((i) => (
            <div key={i._id} className="card pad cart-item">
              <img src={i.product.images?.[0]} alt={i.product.name} />
              <div className="grow">
                <Link to={`/products/${i.product._id}`}>
                  <strong>{i.product.name}</strong>
                </Link>
                {i.variant && <p className="muted small">Option: {i.variant}</p>}
                <p>{money(i.product.price)}</p>
                <div className="row">
                  <button className="btn btn-outline btn-sm" onClick={() => i.quantity > 1 && updateItem(i._id, i.quantity - 1)}>
                    −
                  </button>
                  <span>{i.quantity}</span>
                  <button className="btn btn-outline btn-sm" onClick={() => updateItem(i._id, i.quantity + 1)}>
                    +
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => window.confirm('Remove this item?') && removeItem(i._id)}>
                    Remove
                  </button>
                </div>
              </div>
              <strong>{money(i.product.price * i.quantity)}</strong>
            </div>
          ))}
        </div>

        <aside className="card pad summary">
          <h3>Order summary</h3>
          <div className="row between">
            <span>Subtotal</span>
            <strong>{money(subtotal)}</strong>
          </div>
          <p className="muted small">Shipping and tax are calculated at checkout.</p>
          <button className="btn btn-block" onClick={() => navigate('/checkout')}>
            Proceed to checkout
          </button>
        </aside>
      </div>
    </div>
  );
}
