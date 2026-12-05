import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import Loader, { Empty } from '../components/Loader';

export default function Wishlist() {
  const { wishlist } = useCart();
  const [products, setProducts] = useState(null);

  useEffect(() => {
    api.get('/wishlist').then((r) => setProducts(r.data.products)).catch(() => setProducts([]));
  }, [wishlist]);

  if (!products) return <Loader />;
  return (
    <div className="container">
      <h2>My wishlist</h2>
      {products.length === 0 ? (
        <Empty title="Nothing saved yet">
          <Link to="/products" className="btn">
            Browse products
          </Link>
        </Empty>
      ) : (
        <div className="grid">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
