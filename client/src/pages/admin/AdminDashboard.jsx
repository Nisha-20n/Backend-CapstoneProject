import { useEffect, useState } from 'react';
import api, { money } from '../../services/api';
import AdminNav from '../../components/AdminNav';
import Loader from '../../components/Loader';

export default function AdminDashboard() {
  const [s, setS] = useState(null);

  useEffect(() => {
    api.get('/orders/stats/summary').then((r) => setS(r.data));
  }, []);

  return (
    <div className="container">
      <AdminNav />
      <h2>Sales dashboard</h2>
      {!s ? (
        <Loader />
      ) : (
        <>
          <div className="stats">
            <div className="card pad stat">
              <p className="muted">Total revenue</p>
              <h2>{money(s.revenue)}</h2>
            </div>
            <div className="card pad stat">
              <p className="muted">Orders</p>
              <h2>{s.totalOrders}</h2>
            </div>
            <div className="card pad stat">
              <p className="muted">Products</p>
              <h2>{s.products}</h2>
            </div>
            <div className="card pad stat">
              <p className="muted">Customers</p>
              <h2>{s.customers}</h2>
            </div>
          </div>

          <div className="two-col">
            <div className="card pad">
              <h3>Orders by status</h3>
              {Object.keys(s.byStatus).length === 0 && <p className="muted">No orders yet.</p>}
              {Object.entries(s.byStatus).map(([k, v]) => (
                <div key={k} className="row between">
                  <span className={`badge ${k}`}>{k}</span>
                  <strong>{v}</strong>
                </div>
              ))}
            </div>
            <div className="card pad">
              <h3>Low stock (5 or fewer)</h3>
              {s.lowStock.length === 0 && <p className="muted">All products are well stocked.</p>}
              {s.lowStock.map((p) => (
                <div key={p._id} className="row between">
                  <span>{p.name}</span>
                  <strong className={p.stock === 0 ? 'error' : ''}>{p.stock}</strong>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
