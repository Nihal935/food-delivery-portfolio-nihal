import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AppContext';
import Splash from './pages/Splash';
import Login from './pages/Login';
import Home from './pages/Home';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import About from './pages/About';
import Checkout from './pages/Checkout';
import Admin from './pages/Admin';
import Layout from './components/Layout';

function ProtectedRoute({ children }) {
  const { session } = useAuth();
  if (!session) return <Navigate to="/login" replace />;
  return children;
}

function AdminRoute({ children }) {
  const { session } = useAuth();
  if (!session?.isAdmin) return <Navigate to="/home" replace />;
  return children;
}

export default function App() {
  const { session } = useAuth();

  return (
    <Routes>
      <Route path="/" element={<Splash />} />
      <Route path="/login" element={session ? <Navigate to="/home" replace /> : <Login />} />
      <Route path="/checkout" element={
        <ProtectedRoute><Checkout /></ProtectedRoute>
      } />
      <Route path="/admin" element={
        <ProtectedRoute><AdminRoute><Admin /></AdminRoute></ProtectedRoute>
      } />
      <Route element={
        <ProtectedRoute><Layout /></ProtectedRoute>
      }>
        <Route path="/home" element={<Home />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/about" element={<About />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
