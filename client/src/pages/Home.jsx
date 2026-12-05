import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import Loader from '../components/Loader';

export default function Home() {
  const [products, setProducts] = useState(null);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    api.get('/products?limit=8&sort=newest').then((r) => setProducts(r.data.products)).catch(() => setProducts([]));
    api.get('/categories').then((r) => setCategories(r.data)).catch(() => {});
  }, []);

  return (
    <div>
      <section className="hero">
        <div>
          <h1>Everything you need, delivered.</h1>
          <p>Discover electronics, fashion, home essentials, books and sports gear at friendly prices.</p>
          <Link to="/products" className="btn btn-light">
            Shop now
          </Link>
        </div>
      </section>

      <section className="container">
        <h2>Shop by category</h2>
        <div className="chips">
          {categories.map((c) => (
            <Link key={c._id} to={`/products?category=${c.slug}`} className="chip">
              {c.name}
            </Link>
          ))}
        </div>

        <h2>New arrivals</h2>
        {!products ? (
          <Loader />
        ) : (
          <div className="grid">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
