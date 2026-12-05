import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import AdminNav from '../../components/AdminNav';
import Loader from '../../components/Loader';

export default function AdminCategories() {
  const [cats, setCats] = useState(null);
  const [name, setName] = useState('');
  const [editId, setEditId] = useState(null);

  const load = () => api.get('/categories').then((r) => setCats(r.data));
  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return toast.error('Category name is required');
    try {
      if (editId) await api.put(`/categories/${editId}`, { name });
      else await api.post('/categories', { name });
      toast.success(editId ? 'Category updated' : 'Category added');
      setName('');
      setEditId(null);
      load();
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  const remove = async (c) => {
    if (!window.confirm(`Delete category "${c.name}"?`)) return;
    try {
      await api.delete(`/categories/${c._id}`);
      toast.success('Category deleted');
      load();
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  return (
    <div className="container">
      <AdminNav />
      <h2>Categories</h2>
      <form onSubmit={submit} className="row card pad">
        <input placeholder="Category name" value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn">{editId ? 'Update' : 'Add category'}</button>
        {editId && (
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => {
              setEditId(null);
              setName('');
            }}
          >
            Cancel
          </button>
        )}
      </form>

      {!cats ? (
        <Loader />
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Slug</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {cats.map((c) => (
                <tr key={c._id}>
                  <td>{c.name}</td>
                  <td>{c.slug}</td>
                  <td>
                    <div className="row">
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => {
                          setEditId(c._id);
                          setName(c.name);
                        }}
                      >
                        Edit
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => remove(c)}>
                        Delete
                      </button>
                    </div>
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
