import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { api } from '../api';
import { useAuth } from '../context/AppContext';
import './Profile.css';

export default function Profile() {
  const { session, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: '', email: '', phone: '', profile_picture: '',
    default_location: '', payment_methods: [],
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [newPayment, setNewPayment] = useState('');

  useEffect(() => {
    if (session?.user) {
      setForm({
        name: session.user.name || '',
        email: session.user.email || '',
        phone: session.user.phone || '',
        profile_picture: session.user.profile_picture || '',
        default_location: session.user.default_location || '',
        payment_methods: session.user.payment_methods || [],
      });
    }
  }, [session]);

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setSaved(false);
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm(prev => ({ ...prev, profile_picture: reader.result }));
      setSaved(false);
    };
    reader.readAsDataURL(file);
  };

  const addPayment = () => {
    if (!newPayment.trim()) return;
    setForm(prev => ({
      ...prev,
      payment_methods: [...prev.payment_methods, newPayment.trim()],
    }));
    setNewPayment('');
    setSaved(false);
  };

  const removePayment = (idx) => {
    setForm(prev => ({
      ...prev,
      payment_methods: prev.payment_methods.filter((_, i) => i !== idx),
    }));
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const updated = await api.updateUser(session.user.id, form);
      updateUser(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <motion.div
      className="page-container profile-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <header className="profile-header">
        <h1>Profile</h1>
      </header>

      <div className="profile-avatar-section">
        <div className="avatar-wrapper">
          {form.profile_picture ? (
            <img src={form.profile_picture} alt="Profile" className="avatar" />
          ) : (
            <div className="avatar placeholder">{form.name?.[0]?.toUpperCase() || '?'}</div>
          )}
          <label className="avatar-upload">
            📷
            <input type="file" accept="image/*" onChange={handleImageUpload} hidden />
          </label>
        </div>
      </div>

      <div className="profile-form">
        <div className="form-group">
          <label>Full Name</label>
          <input className="input-field" name="name" value={form.name} onChange={handleChange} />
        </div>
        <div className="form-group">
          <label>Email</label>
          <input className="input-field" name="email" type="email" value={form.email} onChange={handleChange} />
        </div>
        <div className="form-group">
          <label>Phone Number</label>
          <input className="input-field" name="phone" type="tel" value={form.phone} onChange={handleChange} />
        </div>
        <div className="form-group">
          <label>Default Location</label>
          <input className="input-field" name="default_location" value={form.default_location} onChange={handleChange} placeholder="Your default delivery address" />
        </div>

        <div className="form-group">
          <label>Saved Payment Methods</label>
          <div className="payment-list">
            {form.payment_methods.map((pm, i) => (
              <div key={i} className="payment-tag">
                {pm}
                <button type="button" onClick={() => removePayment(i)}>×</button>
              </div>
            ))}
          </div>
          <div className="add-payment">
            <input className="input-field" placeholder="Add payment method..." value={newPayment} onChange={e => setNewPayment(e.target.value)} />
            <button type="button" className="btn btn-outline" onClick={addPayment}>Add</button>
          </div>
        </div>

        <motion.button
          className="btn btn-primary save-btn"
          onClick={handleSave}
          disabled={saving}
          whileTap={{ scale: 0.98 }}
        >
          {saving ? 'Saving...' : saved ? '✓ Saved!' : 'Save Changes'}
        </motion.button>
      </div>
    </motion.div>
  );
}
