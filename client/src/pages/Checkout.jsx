import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errMsg, money } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { Empty } from '../components/Loader';

const emptyAddr = { fullName: '', phone: '', line1: '', city: '', state: '', pincode: '' };

export default function Checkout() {
  const { user, refreshUser } = useAuth();
  const { cart, subtotal, reload } = useCart();
  const navigate = useNavigate();
  const [addressId, setAddressId] = useState('');
  const [adding, setAdding] = useState(false);
  const [addr, setAddr] = useState(emptyAddr);
  const [method, setMethod] = useState('mock-card');
  const [simulateFailure, setFail] = useState(false);
  const [busy, setBusy] = useState(false);

  const items = (cart.items || []).filter((i) => i.product);
  const shipping = subtotal >= 999 ? 0 : 49;
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + shipping + tax;

  useEffect(() => {
    if (!addressId && user?.addresses?.length) setAddressId(user.addresses[0]._id);
  }, [user, addressId]);

  if (items.length === 0)
    return (
      <div className="container">
        <Empty title="Your cart is empty">
          <Link to="/products" className="btn">
            Shop now
          </Link>
        </Empty>
      </div>
    );

  const saveAddress = async (e) => {
    e.preventDefault();
    if (Object.values(addr).some((v) => !v.trim())) return toast.error('Please fill all address fields');
    if (!/^\d{10}$/.test(addr.phone)) return toast.error('Phone must be 10 digits');
    if (!/^\d{6}$/.test(addr.pincode)) return toast.error('Pincode must be 6 digits');
    try {
      const { data } = await api.post('/auth/addresses', addr);
      await refreshUser();
      setAddressId(data.addresses[data.addresses.length - 1]._id);
      setAddr(emptyAddr);
      setAdding(false);
      toast.success('Address saved');
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  const placeOrder = async () => {
    if (!addressId) return toast.error('Please select or add a delivery address');
    setBusy(true);
    try {
      const { data } = await api.post('/orders', { addressId, paymentMethod: method, simulateFailure });
      await reload();
      toast.success('Order placed!');
      navigate(`/order-success/${data._id}`);
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container">
      <h2>Checkout</h2>
      <div className="cart-layout">
        <div>
          <div className="card pad">
            <h3>1. Delivery address</h3>
            {user.addresses.map((a) => (
              <label key={a._id} className="radio-card">
                <input type="radio" name="addr" checked={addressId === a._id} onChange={() => setAddressId(a._id)} />
                <span>
                  <strong>{a.fullName}</strong> · {a.phone}
                  <br />
                  {a.line1}, {a.city}, {a.state} - {a.pincode}
                </span>
              </label>
            ))}
            {!adding && (
              <button className="btn btn-outline btn-sm" onClick={() => setAdding(true)}>
                + Add new address
              </button>
            )}
            {adding && (
              <form onSubmit={saveAddress} className="form">
                {[
                  ['fullName', 'Full name'],
                  ['phone', 'Phone (10 digits)'],
                  ['line1', 'Address'],
                  ['city', 'City'],
                  ['state', 'State'],
                  ['pincode', 'Pincode (6 digits)'],
                ].map(([k, label]) => (
                  <input key={k} placeholder={label} value={addr[k]} onChange={(e) => setAddr({ ...addr, [k]: e.target.value })} />
                ))}
                <div className="row">
                  <button className="btn btn-sm">Save address</button>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setAdding(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>

          <div className="card pad">
            <h3>2. Payment (simulated)</h3>
            <p className="notice">This is a demo. No real payment is taken. Never enter real card details.</p>
            <label className="radio-card">
              <input type="radio" checked={method === 'mock-card'} onChange={() => setMethod('mock-card')} /> Mock card payment
            </label>
            <label className="radio-card">
              <input type="radio" checked={method === 'mock-upi'} onChange={() => setMethod('mock-upi')} /> Mock UPI payment
            </label>
            <label className="radio-card">
              <input type="radio" checked={method === 'cod'} onChange={() => setMethod('cod')} /> Cash on delivery
            </label>
            {method !== 'cod' && (
              <label className="check">
                <input type="checkbox" checked={simulateFailure} onChange={(e) => setFail(e.target.checked)} />
                Simulate a failed payment (for demo)
              </label>
            )}
          </div>
        </div>

        <aside className="card pad summary">
          <h3>Order summary</h3>
          {items.map((i) => (
            <div key={i._id} className="row between small">
              <span>
                {i.product.name} × {i.quantity}
              </span>
              <span>{money(i.product.price * i.quantity)}</span>
            </div>
          ))}
          <hr />
          <div className="row between">
            <span>Subtotal</span>
            <span>{money(subtotal)}</span>
          </div>
          <div className="row between">
            <span>Shipping</span>
            <span>{shipping === 0 ? 'FREE' : money(shipping)}</span>
          </div>
          <div className="row between">
            <span>Tax (5%)</span>
            <span>{money(tax)}</span>
          </div>
          <div className="row between total">
            <strong>Total</strong>
            <strong>{money(total)}</strong>
          </div>
          <button className="btn btn-block" disabled={busy} onClick={placeOrder}>
            {busy ? 'Processing...' : method === 'cod' ? 'Place order' : 'Pay & place order'}
          </button>
        </aside>
      </div>
    </div>
  );
}
