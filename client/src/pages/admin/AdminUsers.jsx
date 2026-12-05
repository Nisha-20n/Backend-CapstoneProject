import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import AdminNav from '../../components/AdminNav';
import Loader from '../../components/Loader';

export default function AdminUsers() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState(null);

  const load = () => api.get('/users').then((r) => setUsers(r.data));
  useEffect(() => {
    load();
  }, []);

  const toggle = async (u) => {
    if (!window.confirm(`${u.isActive ? 'Deactivate' : 'Activate'} ${u.name}?`)) return;
    try {
      await api.put(`/users/${u._id}/toggle`);
      toast.success('User updated');
      load();
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  return (
    <div className="container">
      <AdminNav />
      <h2>Users</h2>
      {!users ? (
        <Loader />
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                  <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                  <td>{u.isActive ? 'Active' : 'Deactivated'}</td>
                  <td>
                    {u._id !== me._id && (
                      <button className={`btn btn-sm ${u.isActive ? 'btn-danger' : ''}`} onClick={() => toggle(u)}>
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
