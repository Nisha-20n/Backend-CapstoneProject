import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg, money } from '../../services/api';
import AdminNav from '../../components/AdminNav';
import Loader from '../../components/Loader';

const empty = { name: '', description: '', price: '', stock: '', category: '', images: '', variants: '', status: 'active' };

export default function AdminProducts() {
  const [products, setProducts] = useState(null);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [show, setShow] = useState(false);
  const [search, setSearch] = useState('');

  const load = () =>
    api.get('/products', { params: { limit: 50, search } }).then((r) => setProducts(r.data.products));

  useEffect(() => {
    api.get('/categories').then((r) => setCategories(r.data));
  }, []);
  useEffect(() => {
    load();
    // eslint-disable-next-line
  }, [search]);

  const edit = (p) => {
    setEditId(p._id);
    setForm({
      name: p.name,
      description: p.description,
      price: p.price,
      stock: p.stock,
      category: p.category?._id || '',
      images: (p.images || []).join(', '),
      variants: (p.variants || []).join(', '),
      status: p.status,
    });
    setShow(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const reset = () => {
    setForm(empty);
    setEditId(null);
    setShow(false);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.description.trim() || !form.category) return toast.error('Name, description and category are required');
    if (Number(form.price) < 0 || form.price === '') return toast.error('Enter a valid price');
    if (Number(form.stock) < 0 || form.stock === '') return toast.error('Enter a valid stock');
    try {
      if (editId) await api.put(`/products/${editId}`, form);
      else await api.post('/products', form);
      toast.success(editId ? 'Product updated' : 'Product created');
      reset();
      load();
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/products/${p._id}`);
      toast.success('Product deleted');
      load();
    } catch (err) {
      toast.error(errMsg(err));
    }
  };

  return (
    <div className="container">
      <AdminNav />
      <div className="row between wrap">
        <h2>Products</h2>
        <div className="row">
          <input placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <button className="btn" onClick={() => (show ? reset() : setShow(true))}>
            {show ? 'Close form' : '+ Add product'}
          </button>
        </div>
      </div>

      {show && (
        <form onSubmit={submit} className="card pad form">
          <h3>{editId ? 'Edit product' : 'New product'}</h3>
          <input placeholder="Product name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <textarea rows="3" placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="row">
            <input type="number" min="0" placeholder="Price (₹)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
            <input type="number" min="0" placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
          </div>
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            <option value="">Select category</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </select>
          <input placeholder="Image URLs (comma separated)" value={form.images} onChange={(e) => setForm({ ...form, images: e.target.value })} />
          <input placeholder="Variants e.g. S, M, L (comma separated, optional)" value={form.variants} onChange={(e) => setForm({ ...form, variants: e.target.value })} />
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option value="active">Active</option>
            <option value="inactive">Inactive (hidden)</option>
          </select>
          <button className="btn">{editId ? 'Update product' : 'Create product'}</button>
        </form>
      )}

      {!products ? (
        <Loader />
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Image</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id}>
                  <td>
                    <img src={p.images?.[0]} alt="" className="thumb" />
                  </td>
                  <td>{p.name}</td>
                  <td>{p.category?.name}</td>
                  <td>{money(p.price)}</td>
                  <td className={p.stock <= 5 ? 'error' : ''}>{p.stock}</td>
                  <td>{p.status}</td>
                  <td>
                    <div className="row">
                      <button className="btn btn-outline btn-sm" onClick={() => edit(p)}>
                        Edit
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => remove(p)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan="7" className="muted">
                    No products found.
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
