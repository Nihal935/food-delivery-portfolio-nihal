import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '../api';
import './Admin.css';

export default function Admin() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('products');
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [error, setError] = useState('');

  const fetchAll = useCallback(async () => {
    const [prods, cats, ords] = await Promise.all([
      api.getProducts(), api.getCategories(), api.getOrders(),
    ]);
    setProducts(prods);
    setCategories(cats);
    setOrders(ords);
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const openModal = (type, item = null) => {
    setError('');
    if (type === 'product') {
      setForm(item || { title: '', description: '', price: '', image: '', category_id: categories[0]?.id || '' });
    } else if (type === 'category') {
      setForm(item || { name: '', icon: '🍽️', sort_order: 0 });
    }
    setModal({ type, item });
  };

  const handleSave = async () => {
    setError('');
    try {
      if (modal.type === 'product') {
        const body = { ...form, price: parseFloat(form.price) };
        if (modal.item) await api.updateProduct(modal.item.id, body);
        else await api.createProduct(body);
      } else if (modal.type === 'category') {
        const body = { ...form, sort_order: parseInt(form.sort_order) || 0 };
        if (modal.item) await api.updateCategory(modal.item.id, body);
        else await api.createCategory(body);
      }
      setModal(null);
      fetchAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (type, id) => {
    if (!confirm('Are you sure? This will permanently delete this item.')) return;
    if (type === 'product') await api.deleteProduct(id);
    else if (type === 'category') await api.deleteCategory(id);
    else if (type === 'order') await api.deleteOrder(id);
    fetchAll();
  };

  const updateOrderStatus = async (id, status) => {
    await api.updateOrderStatus(id, status);
    fetchAll();
  };

  return (
    <div className="admin-page">
      <header className="admin-header">
        <button className="back-btn" onClick={() => navigate('/home')}>←</button>
        <h1>Admin Dashboard</h1>
      </header>

      <div className="admin-tabs">
        {['products', 'categories', 'orders'].map(t => (
          <button key={t} className={`admin-tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      <div className="admin-content">
        {tab === 'products' && (
          <>
            <div className="admin-toolbar">
              <span>{products.length} products</span>
              <button className="btn btn-primary" onClick={() => openModal('product')}>+ Add Product</button>
            </div>
            <div className="admin-table">
              {products.map(p => (
                <motion.div key={p.id} className="admin-row" layout initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <img src={p.image} alt={p.title} />
                  <div className="row-info">
                    <strong>{p.title}</strong>
                    <span>${p.price.toFixed(2)} · {p.category_name}</span>
                  </div>
                  <div className="row-actions">
                    <button onClick={() => openModal('product', p)}>Edit</button>
                    <button className="delete" onClick={() => handleDelete('product', p.id)}>Delete</button>
                  </div>
                </motion.div>
              ))}
            </div>
          </>
        )}

        {tab === 'categories' && (
          <>
            <div className="admin-toolbar">
              <span>{categories.length} categories</span>
              <button className="btn btn-primary" onClick={() => openModal('category')}>+ Add Category</button>
            </div>
            <div className="admin-table">
              {categories.map(c => (
                <motion.div key={c.id} className="admin-row" layout initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <span className="cat-icon">{c.icon}</span>
                  <div className="row-info">
                    <strong>{c.name}</strong>
                    <span>Order: {c.sort_order}</span>
                  </div>
                  <div className="row-actions">
                    <button onClick={() => openModal('category', c)}>Edit</button>
                    <button className="delete" onClick={() => handleDelete('category', c.id)}>Delete</button>
                  </div>
                </motion.div>
              ))}
            </div>
          </>
        )}

        {tab === 'orders' && (
          <>
            <div className="admin-toolbar">
              <span>{orders.length} orders</span>
            </div>
            <div className="admin-table">
              {orders.map(o => (
                <motion.div key={o.id} className="admin-row order-row" layout initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <div className="row-info">
                    <strong>{o.customer_name}</strong>
                    <span>{o.items.length} items · ${o.total.toFixed(2)} · {o.payment_method.toUpperCase()}</span>
                    <span className="order-address">{o.address}</span>
                  </div>
                  <select value={o.status} onChange={e => updateOrderStatus(o.id, e.target.value)} className="status-select">
                    <option value="pending">Pending</option>
                    <option value="preparing">Preparing</option>
                    <option value="delivering">Delivering</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                  <button className="delete" onClick={() => handleDelete('order', o.id)}>Delete</button>
                </motion.div>
              ))}
              {orders.length === 0 && <p className="empty-admin">No orders yet</p>}
            </div>
          </>
        )}
      </div>

      <AnimatePresence>
        {modal && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setModal(null)}>
            <motion.div className="modal-card" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} onClick={e => e.stopPropagation()}>
              <h2>{modal.item ? 'Edit' : 'Add'} {modal.type}</h2>
              {modal.type === 'product' && (
                <>
                  <input className="input-field" placeholder="Title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
                  <input className="input-field" placeholder="Description" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={{ marginTop: 8 }} />
                  <input className="input-field" placeholder="Price" type="number" step="0.01" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} style={{ marginTop: 8 }} />
                  <input className="input-field" placeholder="Image URL" value={form.image} onChange={e => setForm({ ...form, image: e.target.value })} style={{ marginTop: 8 }} />
                  <select className="input-field" value={form.category_id} onChange={e => setForm({ ...form, category_id: e.target.value })} style={{ marginTop: 8 }}>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </>
              )}
              {modal.type === 'category' && (
                <>
                  <input className="input-field" placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                  <input className="input-field" placeholder="Icon (emoji)" value={form.icon} onChange={e => setForm({ ...form, icon: e.target.value })} style={{ marginTop: 8 }} />
                  <input className="input-field" placeholder="Sort order" type="number" value={form.sort_order} onChange={e => setForm({ ...form, sort_order: e.target.value })} style={{ marginTop: 8 }} />
                </>
              )}
              {error && <p className="error-msg">{error}</p>}
              <div className="modal-actions">
                <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
                <button className="btn btn-primary" onClick={handleSave}>Save</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
