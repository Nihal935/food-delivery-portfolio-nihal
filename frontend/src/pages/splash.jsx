import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AppContext';
import './Splash.css';

export default function Splash() {
  const navigate = useNavigate();
  const { session } = useAuth();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate(session ? '/home' : '/login', { replace: true });
    }, 3200);
    return () => clearTimeout(timer);
  }, [navigate, session]);

  return (
    <div className="splash">
      <motion.div
        className="splash-content"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
      >
        <motion.div
          className="splash-logo"
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1, delay: 0.3, ease: [0.4, 0, 0.2, 1] }}
        >
          <span className="logo-cold">Cold</span>
          <span className="logo-bite">Bite</span>
        </motion.div>

        <motion.p
          className="splash-tagline"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.8 }}
        >
          Premium food, delivered cold & fresh
        </motion.p>

        <motion.div
          className="floating-food"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.8 }}
        >
          <motion.span
            className="food-emoji food-1"
            animate={{ y: [-8, 8, -8] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >🍔</motion.span>
          <motion.span
            className="food-emoji food-2"
            animate={{ y: [6, -10, 6] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
          >🍕</motion.span>
          <motion.span
            className="food-emoji food-3"
            animate={{ y: [-6, 10, -6] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
          >🥤</motion.span>
        </motion.div>
      </motion.div>

      <motion.div
        className="splash-loader"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 2.8, ease: 'easeInOut' }}
      />
    </div>
  );
}
