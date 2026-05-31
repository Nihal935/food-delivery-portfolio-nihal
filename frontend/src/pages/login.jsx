import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AppContext';
import { api, saveCredentials, loadCredentials } from '../api';
import './Login.css';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const saved = loadCredentials();

  const [phase, setPhase] = useState('walk');
  const [mode, setMode] = useState('login');
  const [loginMethod, setLoginMethod] = useState('email');
  const [form, setForm] = useState({
    name: '', email: saved?.email || '', phone: saved?.phone || '',
    password: saved?.password || '', remember: !!saved,
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [forgotStep, setForgotStep] = useState(0);
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('drop'), 2200);
    const t2 = setTimeout(() => setPhase('reveal'), 3000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    setError('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const payload = loginMethod === 'email'
        ? { email: form.email, password: form.password }
        : { phone: form.phone, password: form.password };
      const data = await api.login(payload);
      if (form.remember) {
        saveCredentials({
          email: form.email, phone: form.phone,
          password: form.password, remember: true,
        });
      }
      login(data.user, data.isAdmin);
      navigate(data.isAdmin ? '/admin' : '/home');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const data = await api.register({
        name: form.name, email: form.email,
        phone: form.phone, password: form.password,
      });
      if (form.remember) saveCredentials({ email: form.email, phone: form.phone, password: form.password, remember: true });
      login(data.user, data.isAdmin);
      navigate('/home');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSend = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const data = await api.forgotPassword(form.email);
      setSuccess(`OTP sent! Demo code: ${data.demoCode}`);
      setForgotStep(1);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await api.verifyOTP(form.email, otp);
      setForgotStep(2);
      setSuccess('OTP verified! Set your new password.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await api.resetPassword({ email: form.email, code: otp, newPassword });
      setSuccess('Password reset! You can now login.');
      setTimeout(() => { setMode('login'); setForgotStep(0); setSuccess(''); }, 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="spotlight" />
      <div className="spotlight-glow" />

      <div className="login-scene">
        <motion.div
          className="character"
          initial={{ x: '-120%', opacity: 0 }}
          animate={phase === 'walk' ? { x: '-50%', opacity: 1 } : { x: '-50%', opacity: 1 }}
          transition={{ duration: 2, ease: [0.4, 0, 0.2, 1] }}
        >
          <div className="char-body">
            <div className="char-head" />
            <div className="char-torso" />
            <div className="char-legs">
              <motion.div className="leg left" animate={phase === 'walk' ? { rotate: [0, 20, 0, -20, 0] } : {}} transition={{ duration: 0.6, repeat: phase === 'walk' ? Infinity : 0 }} />
              <motion.div className="leg right" animate={phase === 'walk' ? { rotate: [0, -20, 0, 20, 0] } : {}} transition={{ duration: 0.6, repeat: phase === 'walk' ? Infinity : 0 }} />
            </div>
          </div>
          <motion.div
            className="office-bag"
            animate={phase === 'drop' ? { y: 30, rotate: 15, opacity: 0.6 } : phase === 'reveal' ? { y: 40, opacity: 0 } : { y: -10 }}
            transition={{ duration: 0.6 }}
          >
            💼
          </motion.div>
        </motion.div>
      </div>

      <AnimatePresence>
        {phase === 'reveal' && (
          <motion.div
            className="login-card-wrapper"
            initial={{ opacity: 0, y: 60, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
          >
            <div className="login-card">
              <div className="login-header">
                <h1><span className="logo-cold">Cold</span><span className="logo-bite">Bite</span></h1>
                <p>{mode === 'login' ? 'Welcome back' : mode === 'register' ? 'Create your account' : 'Reset password'}</p>
              </div>

              {mode === 'login' && (
                <form onSubmit={handleLogin}>
                  <div className="method-toggle">
                    <button type="button" className={loginMethod === 'email' ? 'active' : ''} onClick={() => setLoginMethod('email')}>Email</button>
                    <button type="button" className={loginMethod === 'phone' ? 'active' : ''} onClick={() => setLoginMethod('phone')}>Phone</button>
                  </div>
                  {loginMethod === 'email' ? (
                    <input className="input-field" name="email" type="email" placeholder="Email address" value={form.email} onChange={handleChange} required />
                  ) : (
                    <input className="input-field" name="phone" type="tel" placeholder="Phone number" value={form.phone} onChange={handleChange} required />
                  )}
                  <input className="input-field" name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} required style={{ marginTop: 12 }} />
                  <div className="login-options">
                    <label className="remember-label">
                      <input type="checkbox" name="remember" checked={form.remember} onChange={handleChange} />
                      Remember me
                    </label>
                    <button type="button" className="forgot-link" onClick={() => { setMode('forgot'); setForgotStep(0); setError(''); }}>Forgot Password?</button>
                  </div>
                  {error && <p className="error-msg">{error}</p>}
                  <button type="submit" className="btn btn-primary login-btn" disabled={submitting}>{submitting ? 'Signing in...' : 'Sign In'}</button>
                  <p className="switch-mode">Don't have an account? <button type="button" onClick={() => { setMode('register'); setError(''); }}>Create New Account</button></p>
                </form>
              )}

              {mode === 'register' && (
                <form onSubmit={handleRegister}>
                  <input className="input-field" name="name" placeholder="Full name" value={form.name} onChange={handleChange} required />
                  <input className="input-field" name="email" type="email" placeholder="Email address" value={form.email} onChange={handleChange} required style={{ marginTop: 12 }} />
                  <input className="input-field" name="phone" type="tel" placeholder="Phone number" value={form.phone} onChange={handleChange} style={{ marginTop: 12 }} />
                  <input className="input-field" name="password" type="password" placeholder="Password" value={form.password} onChange={handleChange} required style={{ marginTop: 12 }} />
                  <label className="remember-label" style={{ marginTop: 12 }}>
                    <input type="checkbox" name="remember" checked={form.remember} onChange={handleChange} />
                    Remember me
                  </label>
                  {error && <p className="error-msg">{error}</p>}
                  <button type="submit" className="btn btn-primary login-btn" disabled={submitting}>{submitting ? 'Creating...' : 'Create Account'}</button>
                  <p className="switch-mode">Already have an account? <button type="button" onClick={() => { setMode('login'); setError(''); }}>Sign In</button></p>
                </form>
              )}

              {mode === 'forgot' && (
                <>
                  {forgotStep === 0 && (
                    <form onSubmit={handleForgotSend}>
                      <input className="input-field" name="email" type="email" placeholder="Registered email" value={form.email} onChange={handleChange} required />
                      {error && <p className="error-msg">{error}</p>}
                      {success && <p className="success-msg">{success}</p>}
                      <button type="submit" className="btn btn-primary login-btn" disabled={submitting}>Send OTP</button>
                    </form>
                  )}
                  {forgotStep === 1 && (
                    <form onSubmit={handleVerifyOTP}>
                      <input className="input-field" placeholder="Enter 6-digit OTP" value={otp} onChange={e => setOtp(e.target.value)} maxLength={6} required />
                      {error && <p className="error-msg">{error}</p>}
                      {success && <p className="success-msg">{success}</p>}
                      <button type="submit" className="btn btn-primary login-btn" disabled={submitting}>Verify OTP</button>
                    </form>
                  )}
                  {forgotStep === 2 && (
                    <form onSubmit={handleResetPassword}>
                      <input className="input-field" type="password" placeholder="New password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required />
                      {error && <p className="error-msg">{error}</p>}
                      {success && <p className="success-msg">{success}</p>}
                      <button type="submit" className="btn btn-primary login-btn" disabled={submitting}>Reset Password</button>
                    </form>
                  )}
                  <p className="switch-mode"><button type="button" onClick={() => { setMode('login'); setForgotStep(0); setError(''); setSuccess(''); }}>Back to Sign In</button></p>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
