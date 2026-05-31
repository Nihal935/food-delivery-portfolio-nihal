import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../api';
import { useCart, useAuth } from '../context/AppContext';
import ProductCard from '../components/ProductCard';
import './Home.css';

export default function Home() {
  const navigate = useNavigate();
  const { addItem, count } = useCart();
  const { session } = useAuth();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [activeCategory, setActiveCategory] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      const [cats, prods] = await Promise.all([
        api.getCategories(),
        api.getProducts(activeCategory ? { category_id: activeCategory } : search ? { search } : {}),
      ]);
      setCategories(cats);
      setProducts(prods);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [activeCategory, search]);

  useEffect(() => { fetchData(); }, [fetchData]);

  useEffect(() => {
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const handleAddToCart = (product) => {
    addItem(product);
    setToast(`${product.title} added to cart`);
    setTimeout(() => setToast(null), 2000);
  };

  const handleBuyNow = (product) => {
    addItem(product);
    navigate('/checkout', { state: { directBuy: product } });
  };

  const grouped = categories.map(cat => ({
    ...cat,
    items: products.filter(p => p.category_id === cat.id),
  })).filter(g => g.items.length > 0);

  return (
    <div className="page-container home-page">
      <header className="home-header">
        <div className="header-top">
          <div>
            <p className="greeting">Hello, {session?.user?.name?.split(' ')[0] || 'Guest'}</p>
            <h1 className="header-title">Discover</h1>
          </div>
          <div className="header-actions">
            {session?.isAdmin && (
              <button className="btn btn-ghost admin-link" onClick={() => navigate('/admin')}>Admin</button>
            )}
            {count > 0 && (
              <motion.button
                className="cart-badge"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                onClick={() => navigate('/checkout')}
              >
                🛒 {count}
              </motion.button>
            )}
          </div>
        </div>

        <div className="search-bar">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2">
            <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            placeholder="Search food..."
            value={search}
            onChange={e => { setSearch(e.target.value); setActiveCategory(null); }}
          />
        </div>

        <div className="category-scroll">
          <button
            className={`category-chip ${!activeCategory ? 'active' : ''}`}
            onClick={() => { setActiveCategory(null); setSearch(''); }}
          >
            All
          </button>
          {categories.map(cat => (
            <button
              key={cat.id}
              className={`category-chip ${activeCategory === cat.id ? 'active' : ''}`}
              onClick={() => { setActiveCategory(cat.id); setSearch(''); }}
            >
              <span>{cat.icon}</span> {cat.name}
            </button>
          ))}
        </div>
      </header>

      <div className="omni-scroll-container">
        {loading ? (
          <div className="loading-grid">
            {[...Array(4)].map((_, i) => <div key={i} className="skeleton-card" />)}
          </div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <span>🍽️</span>
            <p>No items found</p>
          </div>
        ) : activeCategory || search ? (
          <div className="product-grid">
            {products.map((product, i) => (
              <ProductCard
                key={product.id}
                product={product}
                index={i}
                onAddToCart={handleAddToCart}
                onBuyNow={handleBuyNow}
              />
            ))}
          </div>
        ) : (
          <div className="omni-scroll-area">
            {grouped.map(group => (
              <section key={group.id} className="category-section">
                <h2 className="section-title">{group.icon} {group.name}</h2>
                <div className="horizontal-scroll">
                  {group.items.map((product, i) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      index={i}
                      onAddToCart={handleAddToCart}
                      onBuyNow={handleBuyNow}
                      horizontal
                    />
                  ))}
                </div>
              </section>
            ))}
            <section className="category-section">
              <h2 className="section-title">All Items</h2>
              <div className="product-grid wide-grid">
                {products.map((product, i) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    index={i}
                    onAddToCart={handleAddToCart}
                    onBuyNow={handleBuyNow}
                  />
                ))}
              </div>
            </section>
          </div>
        )}
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div
            className="toast"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
          >
            ✓ {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
