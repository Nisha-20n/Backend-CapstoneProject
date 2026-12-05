import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { money } from '../services/api';
import Loader from '../components/Loader';

export default function OrderSuccess() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    api.get(`/orders/${id}`).then((r) => setOrder(r.data));
  }, [id]);

  if (!order) return <Loader />;
  return (
    <div className="container">
      <div className="center-box card pad">
        <div className="tick">✓</div>
        <h2>Order confirmed!</h2>
        <p>
          Order number: <strong>{order.orderNumber}</strong>
        </p>
        <p>
          Total paid: <strong>{money(order.total)}</strong> · Payment: {order.paymentStatus}
        </p>
        <div className="row">
          <Link to={`/orders/${order._id}`} className="btn">
            Track order
          </Link>
          <Link to="/products" className="btn btn-outline">
            Continue shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
