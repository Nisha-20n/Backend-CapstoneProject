import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errMsg, money } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';

const STEPS = ['Placed', 'Confirmed', 'Shipped', 'Delivered'];

export default function OrderDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  const load = () =>
    api
      .get(`/orders/${id}`)
      .then((r) => setOrder(r.data))
      .catch((e) => setError(errMsg(e)));

  useEffect(() => {
    load();
    // eslint-disable-next-line
  }, [id]);

  const cancel = async () => {
    if (!window.confirm('Cancel this order?')) return;
    try {
      await api.put(`/orders/${id}/cancel`);
      toast.success('Order cancelled');
      load();
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  if (error) return <div className="container"><p className="error">{error}</p></div>;
  if (!order) return <Loader />;

  const idx = STEPS.indexOf(order.orderStatus);
  const a = order.addressSnapshot;

  return (
    <div className="container">
      <h2>Order {order.orderNumber}</h2>

      {order.orderStatus === 'Cancelled' ? (
        <p className="error">This order was cancelled.</p>
      ) : (
        <div className="tracker">
          {STEPS.map((s, i) => (
            <div key={s} className={`step ${i <= idx ? 'done' : ''}`}>
              <span>{i + 1}</span>
              {s}
            </div>
          ))}
        </div>
      )}

      <div className="cart-layout">
        <div>
          {order.items.map((i, k) => (
            <div key={k} className="card pad cart-item">
              <img src={i.image} alt={i.name} />
              <div className="grow">
                <Link to={`/products/${i.product}`}>
                  <strong>{i.name}</strong>
                </Link>
                {i.variant && <p className="muted small">Option: {i.variant}</p>}
                <p>
                  {money(i.price)} × {i.quantity}
                </p>
              </div>
              <strong>{money(i.price * i.quantity)}</strong>
            </div>
          ))}
        </div>
        <aside className="card pad summary">
          <h3>Details</h3>
          <p className="small">
            <strong>Deliver to:</strong>
            <br />
            {a.fullName}, {a.phone}
            <br />
            {a.line1}, {a.city}, {a.state} - {a.pincode}
          </p>
          <div className="row between">
            <span>Items</span>
            <span>{money(order.itemsTotal)}</span>
          </div>
          <div className="row between">
            <span>Shipping</span>
            <span>{order.shipping === 0 ? 'FREE' : money(order.shipping)}</span>
          </div>
          <div className="row between">
            <span>Tax</span>
            <span>{money(order.tax)}</span>
          </div>
          <div className="row between total">
            <strong>Total</strong>
            <strong>{money(order.total)}</strong>
          </div>
          <p className="small">
            Payment: {order.paymentMethod} · <strong>{order.paymentStatus}</strong>
          </p>
          <span className={`badge ${order.orderStatus}`}>{order.orderStatus}</span>
          {user.role === 'customer' && ['Placed', 'Confirmed'].includes(order.orderStatus) && (
            <button className="btn btn-danger btn-block" onClick={cancel}>
              Cancel order
            </button>
          )}
        </aside>
      </div>
    </div>
  );
}
