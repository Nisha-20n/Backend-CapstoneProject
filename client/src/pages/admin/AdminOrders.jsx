import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errMsg, money } from '../../services/api';
import AdminNav from '../../components/AdminNav';
import Loader from '../../components/Loader';

const STATUSES = ['Placed', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState(null);
  const [filter, setFilter] = useState('');

  const load = () => api.get('/orders', { params: { status: filter } }).then((r) => setOrders(r.data));
  useEffect(() => {
    setOrders(null);
    load();
    // eslint-disable-next-line
  }, [filter]);

  const change = async (id, status) => {
    if (status === 'Cancelled' && !window.confirm('Cancel this order and restock items?')) return;
    try {
      await api.put(`/orders/${id}/status`, { status });
      toast.success(`Order marked ${status}`);
      load();
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  return (
    <div className="container">
      <AdminNav />
      <div className="row between wrap">
        <h2>Orders</h2>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>

      {!orders ? (
        <Loader />
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Update</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => {
                const locked = ['Delivered', 'Cancelled'].includes(o.orderStatus);
                return (
                  <tr key={o._id}>
                    <td>
                      <Link to={`/orders/${o._id}`}>{o.orderNumber}</Link>
                    </td>
                    <td>{o.user?.name}</td>
                    <td>{new Date(o.createdAt).toLocaleDateString()}</td>
                    <td>{money(o.total)}</td>
                    <td>{o.paymentStatus}</td>
                    <td>
                      <span className={`badge ${o.orderStatus}`}>{o.orderStatus}</span>
                    </td>
                    <td>
                      <select disabled={locked} value={o.orderStatus} onChange={(e) => change(o._id, e.target.value)}>
                        {STATUSES.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
              {orders.length === 0 && (
                <tr>
                  <td colSpan="7" className="muted">
                    No orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
