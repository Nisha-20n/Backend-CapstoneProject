import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { money } from '../services/api';
import Loader, { Empty } from '../components/Loader';

export default function MyOrders() {
  const [orders, setOrders] = useState(null);

  useEffect(() => {
    api.get('/orders/mine').then((r) => setOrders(r.data)).catch(() => setOrders([]));
  }, []);

  if (!orders) return <Loader />;
  return (
    <div className="container">
      <h2>My orders</h2>
      {orders.length === 0 ? (
        <Empty title="No orders yet">
          <Link to="/products" className="btn">
            Start shopping
          </Link>
        </Empty>
      ) : (
        orders.map((o) => (
          <Link to={`/orders/${o._id}`} key={o._id} className="card pad order-row">
            <div>
              <strong>{o.orderNumber}</strong>
              <p className="muted small">{new Date(o.createdAt).toLocaleString()}</p>
              <p className="small">{o.items.map((i) => i.name).join(', ')}</p>
            </div>
            <div className="right">
              <strong>{money(o.total)}</strong>
              <br />
              <span className={`badge ${o.orderStatus}`}>{o.orderStatus}</span>
            </div>
          </Link>
        ))
      )}
    </div>
  );
}
