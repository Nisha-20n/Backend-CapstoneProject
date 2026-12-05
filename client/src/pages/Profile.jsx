import { useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState(user.name);
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });

  const save = async (e) => {
    e.preventDefault();
    if (name.trim().length < 2) return toast.error('Name is too short');
    const body = { name };
    if (pw.newPassword) Object.assign(body, pw);
    try {
      await api.put('/auth/profile', body);
      await refreshUser();
      setPw({ currentPassword: '', newPassword: '' });
      toast.success('Profile updated');
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  const removeAddr = async (id) => {
    if (!window.confirm('Delete this address?')) return;
    try {
      await api.delete(`/auth/addresses/${id}`);
      await refreshUser();
      toast.success('Address deleted');
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  return (
    <div className="container narrow">
      <h2>My profile</h2>
      <form onSubmit={save} className="card pad form">
        <label>Email (cannot be changed)</label>
        <input value={user.email} disabled />
        <label>Role</label>
        <input value={user.role} disabled />
        <label>Name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} />
        <h3>Change password</h3>
        <input type="password" placeholder="Current password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} />
        <input type="password" placeholder="New password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} />
        <button className="btn">Save changes</button>
      </form>

      {user.role === 'customer' && (
        <div className="card pad">
          <h3>Saved addresses</h3>
          {user.addresses.length === 0 && <p className="muted">No saved addresses. Add one during checkout.</p>}
          {user.addresses.map((a) => (
            <div key={a._id} className="row between radio-card">
              <span>
                <strong>{a.fullName}</strong> · {a.phone}
                <br />
                {a.line1}, {a.city}, {a.state} - {a.pincode}
              </span>
              <button className="btn btn-danger btn-sm" onClick={() => removeAddr(a._id)}>
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
