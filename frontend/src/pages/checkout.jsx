import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api } from '../api';
import { useCart, useAuth } from '../context/AppContext';
import './Checkout.css';

export default function Checkout() {
  const navigate = useNavigate();
  const { items, total, clearCart } = useCart();
  const { session } = useAuth();
  const [address, setAddress] = useState(session?.user?.default_location || '');
  const [payment, setPayment] = useState('cod');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  if (items.length === 0 && !success) {
    return (
      <div className="checkout-page empty-checkout">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <span>🛒</span>
          <h2>Your cart is empty</h2>
          <button className="btn btn-primary" onClick={() => navigate('/home')}>Browse Menu</button>
        </motion.div>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!address.trim()) { setError('Please enter a delivery address'); return; }
    setSubmitting(true);
    setError('');
    try {
      await api.createOrder({
        user_id: session?.user?.id,
        customer_name: session?.user?.name || 'Guest',
        items: items.map(i => ({ id: i.id, title: i.title, price: i.price, qty: i.qty })),
        total,
        address,
        payment_method: payment,
      });
      setSuccess(true);
      clearCart();
      setTimeout(() => navigate('/home'), 3000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="checkout-page success-checkout">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
        >
          <div className="success-icon">✓</div>
          <h2>Order Placed!</h2>
          <p>Your order is being prepared. Redirecting...</p>
        </motion.div>
      </div>
    );
  }

  return (
    <motion.div
      className="checkout-page"
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 100 }}
      transition={{ duration: 0.4 }}
    >
      <header className="checkout-header">
        <button className="back-btn" onClick={() => navigate(-1)}>←</button>
        <h1>Checkout</h1>
      </header>

      <div className="checkout-body">
        <section className="checkout-section">
          <h2>Order Summary</h2>
          <div className="order-items">
            {items.map(item => (
              <div key={item.id} className="order-item">
                <img src={item.image} alt={item.title} />
                <div className="order-item-info">
                  <span>{item.title}</span>
                  <span className="qty">×{item.qty}</span>
                </div>
                <span className="item-price">${(item.price * item.qty).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="order-total">
            <span>Total</span>
            <span>${total.toFixed(2)}</span>
          </div>
        </section>

        <form onSubmit={handleSubmit}>
          <section className="checkout-section">
            <h2>Delivery Address</h2>
            <textarea
              className="input-field address-field"
              placeholder="Enter your full delivery address..."
              value={address}
              onChange={e => setAddress(e.target.value)}
              rows={3}
              required
            />
          </section>

          <section className="checkout-section">
            <h2>Payment Method</h2>
            <div className="payment-options">
              <label className={`payment-option ${payment === 'paypal' ? 'selected' : ''}`}>
                <input type="radio" name="payment" value="paypal" checked={payment === 'paypal'} onChange={() => setPayment('paypal')} />
                <span className="payment-icon">💳</span>
                <span>PayPal</span>
              </label>
              <label className={`payment-option ${payment === 'cod' ? 'selected' : ''}`}>
                <input type="radio" name="payment" value="cod" checked={payment === 'cod'} onChange={() => setPayment('cod')} />
                <span className="payment-icon">💵</span>
                <span>Cash on Delivery</span>
              </label>
            </div>
          </section>

          {error && <p className="error-msg">{error}</p>}
          <button type="submit" className="btn btn-primary checkout-submit" disabled={submitting}>
            {submitting ? 'Processing...' : `Place Order — $${total.toFixed(2)}`}
          </button>
        </form>
      </div>
    </motion.div>
  );
}
