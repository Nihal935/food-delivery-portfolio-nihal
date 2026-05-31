import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTheme, useAuth } from '../context/AppContext';
import { loadSettings, saveSettings } from '../api';
import './Settings.css';

export default function Settings() {
  const { theme, toggleTheme } = useTheme();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [settings, setSettings] = useState(() => ({
    pushNotifications: true,
    emailNotifications: true,
    orderUpdates: true,
    promotions: false,
    ...loadSettings(),
  }));

  useEffect(() => {
    saveSettings({ ...settings, theme });
  }, [settings, theme]);

  const toggle = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <motion.div
      className="page-container settings-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <header className="settings-header">
        <h1>Settings</h1>
      </header>

      <section className="settings-section">
        <h2>Appearance</h2>
        <div className="setting-row">
          <div>
            <span className="setting-label">App Theme</span>
            <span className="setting-desc">{theme === 'light' ? 'Light mode' : 'Dark mode'}</span>
          </div>
          <div className="theme-toggle" onClick={toggleTheme}>
            <span className={theme === 'light' ? 'active' : ''}>☀️</span>
            <div className={`toggle ${theme === 'dark' ? 'active' : ''}`} />
            <span className={theme === 'dark' ? 'active' : ''}>🌙</span>
          </div>
        </div>
      </section>

      <section className="settings-section">
        <h2>Notifications</h2>
        {[
          { key: 'pushNotifications', label: 'Push Notifications', desc: 'Receive push alerts on your device' },
          { key: 'emailNotifications', label: 'Email Notifications', desc: 'Get updates via email' },
          { key: 'orderUpdates', label: 'Order Updates', desc: 'Track your order status in real-time' },
          { key: 'promotions', label: 'Promotions & Offers', desc: 'Exclusive deals and discounts' },
        ].map(item => (
          <div key={item.key} className="setting-row">
            <div>
              <span className="setting-label">{item.label}</span>
              <span className="setting-desc">{item.desc}</span>
            </div>
            <div className={`toggle ${settings[item.key] ? 'active' : ''}`} onClick={() => toggle(item.key)} />
          </div>
        ))}
      </section>

      <section className="settings-section">
        <h2>Account</h2>
        <button className="setting-action danger" onClick={handleLogout}>
          Sign Out
        </button>
      </section>
    </motion.div>
  );
}
