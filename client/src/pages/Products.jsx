import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import Loader, { Empty } from '../components/Loader';

export default function Products() {
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');

  const search = params.get('search') || '';
  const category = params.get('category') || '';
  const sort = params.get('sort') || 'newest';
  const minPrice = params.get('minPrice') || '';
  const maxPrice = params.get('maxPrice') || '';
  const inStock = params.get('inStock') || '';
  const page = params.get('page') || '1';

  useEffect(() => {
    api.get('/categories').then((r) => setCategories(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setData(null);
    setError('');
    api
      .get('/products', { params: { search, category, sort, minPrice, maxPrice, inStock, page, limit: 12 } })
      .then((r) => setData(r.data))
      .catch(() => setError('Could not load products. Is the server running?'));
  }, [search, category, sort, minPrice, maxPrice, inStock, page]);

  const set = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setParams(next);
  };

  return (
    <div className="container layout">
      <aside className="filters card">
        <h3>Filters</h3>
        <label>Category</label>
        <select value={category} onChange={(e) => set('category', e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>

        <label>Price range (₹)</label>
        <div className="row">
          <input type="number" min="0" placeholder="Min" value={minPrice} onChange={(e) => set('minPrice', e.target.value)} />
          <input type="number" min="0" placeholder="Max" value={maxPrice} onChange={(e) => set('maxPrice', e.target.value)} />
        </div>

        <label className="check">
          <input type="checkbox" checked={inStock === 'true'} onChange={(e) => set('inStock', e.target.checked ? 'true' : '')} />
          In stock only
        </label>

        <button className="btn btn-outline btn-block" onClick={() => setParams({})}>
          Clear filters
        </button>
      </aside>

      <section>
        <div className="row between wrap">
          <h2>{search ? `Results for "${search}"` : 'All products'}</h2>
          <select value={sort} onChange={(e) => set('sort', e.target.value)} className="sort">
            <option value="newest">Newest</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="rating">Top rated</option>
          </select>
        </div>

        {error && <p className="error">{error}</p>}
        {!data && !error && <Loader />}
        {data && data.products.length === 0 && <Empty title="No products found">Try changing your search or filters.</Empty>}
        {data && data.products.length > 0 && (
          <>
            <p className="muted small">{data.total} product(s)</p>
            <div className="grid">
              {data.products.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
            {data.pages > 1 && (
              <div className="pagination">
                <button className="btn btn-outline btn-sm" disabled={data.page <= 1} onClick={() => set('page', String(data.page - 1))}>
                  Previous
                </button>
                <span>
                  Page {data.page} of {data.pages}
                </span>
                <button className="btn btn-outline btn-sm" disabled={data.page >= data.pages} onClick={() => set('page', String(data.page + 1))}>
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
