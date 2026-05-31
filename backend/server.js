import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import db from './database.js';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

function generateOTP() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

// ─── Auth ───────────────────────────────────────────────────────────────────

app.post('/api/auth/register', (req, res) => {
  const { name, email, phone, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) return res.status(409).json({ error: 'Email already registered' });

  const id = uuidv4();
  const hash = bcrypt.hashSync(password, 10);
  db.prepare(
    'INSERT INTO users (id, name, email, phone, password_hash) VALUES (?, ?, ?, ?, ?)'
  ).run(id, name, email, phone || '', hash);

  const user = db.prepare('SELECT id, name, email, phone, profile_picture, default_location, payment_methods FROM users WHERE id = ?').get(id);
  res.status(201).json({ user: { ...user, payment_methods: JSON.parse(user.payment_methods || '[]') }, isAdmin: false });
});

app.post('/api/auth/login', (req, res) => {
  const { email, phone, password } = req.body;
  if (!password || (!email && !phone)) {
    return res.status(400).json({ error: 'Email/phone and password required' });
  }

  let user;
  if (email) {
    user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  } else {
    user = db.prepare('SELECT * FROM users WHERE phone = ?').get(phone);
  }

  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const { password_hash, ...safe } = user;
  res.json({
    user: { ...safe, payment_methods: JSON.parse(safe.payment_methods || '[]') },
    isAdmin: user.email === 'admin@coldbite.com',
  });
});

app.post('/api/auth/forgot-password', (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email required' });

  const user = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (!user) return res.status(404).json({ error: 'No account found with this email' });

  const code = generateOTP();
  const expires = new Date(Date.now() + 10 * 60 * 1000).toISOString();
  db.prepare('INSERT OR REPLACE INTO otp_codes (email, code, expires_at) VALUES (?, ?, ?)').run(email, code, expires);

  console.log(`[OTP] Password reset code for ${email}: ${code}`);
  res.json({ message: 'OTP sent to your email', demoCode: code });
});

app.post('/api/auth/verify-otp', (req, res) => {
  const { email, code } = req.body;
  const record = db.prepare('SELECT * FROM otp_codes WHERE email = ?').get(email);
  if (!record) return res.status(400).json({ error: 'No OTP requested' });
  if (new Date(record.expires_at) < new Date()) {
    db.prepare('DELETE FROM otp_codes WHERE email = ?').run(email);
    return res.status(400).json({ error: 'OTP expired' });
  }
  if (record.code !== code) return res.status(400).json({ error: 'Invalid OTP' });
  res.json({ verified: true });
});

app.post('/api/auth/reset-password', (req, res) => {
  const { email, code, newPassword } = req.body;
  const record = db.prepare('SELECT * FROM otp_codes WHERE email = ?').get(email);
  if (!record || record.code !== code) return res.status(400).json({ error: 'Invalid or expired OTP' });

  const hash = bcrypt.hashSync(newPassword, 10);
  db.prepare('UPDATE users SET password_hash = ? WHERE email = ?').run(hash, email);
  db.prepare('DELETE FROM otp_codes WHERE email = ?').run(email);
  res.json({ message: 'Password reset successfully' });
});

// ─── User Profile ───────────────────────────────────────────────────────────

app.get('/api/users/:id', (req, res) => {
  const user = db.prepare('SELECT id, name, email, phone, profile_picture, default_location, payment_methods FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ ...user, payment_methods: JSON.parse(user.payment_methods || '[]') });
});

app.put('/api/users/:id', (req, res) => {
  const { name, email, phone, profile_picture, default_location, payment_methods } = req.body;
  db.prepare(`
    UPDATE users SET name = ?, email = ?, phone = ?, profile_picture = ?,
    default_location = ?, payment_methods = ? WHERE id = ?
  `).run(
    name, email, phone || '', profile_picture || '',
    default_location || '', JSON.stringify(payment_methods || []),
    req.params.id
  );
  const user = db.prepare('SELECT id, name, email, phone, profile_picture, default_location, payment_methods FROM users WHERE id = ?').get(req.params.id);
  res.json({ ...user, payment_methods: JSON.parse(user.payment_methods || '[]') });
});

// ─── Categories ─────────────────────────────────────────────────────────────

app.get('/api/categories', (_req, res) => {
  const cats = db.prepare('SELECT * FROM categories ORDER BY sort_order').all();
  res.json(cats);
});

app.post('/api/categories', (req, res) => {
  const { name, icon, sort_order } = req.body;
  const id = uuidv4();
  db.prepare('INSERT INTO categories (id, name, icon, sort_order) VALUES (?, ?, ?, ?)').run(id, name, icon || '🍽️', sort_order || 0);
  res.status(201).json(db.prepare('SELECT * FROM categories WHERE id = ?').get(id));
});

app.put('/api/categories/:id', (req, res) => {
  const { name, icon, sort_order } = req.body;
  db.prepare('UPDATE categories SET name = ?, icon = ?, sort_order = ? WHERE id = ?').run(name, icon, sort_order, req.params.id);
  res.json(db.prepare('SELECT * FROM categories WHERE id = ?').get(req.params.id));
});

app.delete('/api/categories/:id', (req, res) => {
  db.prepare('DELETE FROM categories WHERE id = ?').run(req.params.id);
  res.json({ deleted: true });
});

// ─── Products ───────────────────────────────────────────────────────────────

app.get('/api/products', (req, res) => {
  const { category_id, search } = req.query;
  let sql = 'SELECT p.*, c.name as category_name FROM products p JOIN categories c ON p.category_id = c.id';
  const params = [];

  if (category_id) {
    sql += ' WHERE p.category_id = ?';
    params.push(category_id);
  } else if (search) {
    sql += ' WHERE p.title LIKE ? OR p.description LIKE ?';
    params.push(`%${search}%`, `%${search}%`);
  }

  sql += ' ORDER BY p.created_at DESC';
  res.json(db.prepare(sql).all(...params));
});

app.post('/api/products', (req, res) => {
  const { category_id, title, description, price, image } = req.body;
  const id = uuidv4();
  db.prepare('INSERT INTO products (id, category_id, title, description, price, image) VALUES (?, ?, ?, ?, ?, ?)').run(
    id, category_id, title, description || '', price, image
  );
  res.status(201).json(db.prepare('SELECT * FROM products WHERE id = ?').get(id));
});

app.put('/api/products/:id', (req, res) => {
  const { category_id, title, description, price, image } = req.body;
  db.prepare('UPDATE products SET category_id = ?, title = ?, description = ?, price = ?, image = ? WHERE id = ?').run(
    category_id, title, description, price, image, req.params.id
  );
  res.json(db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id));
});

app.delete('/api/products/:id', (req, res) => {
  db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  res.json({ deleted: true });
});

// ─── Orders ─────────────────────────────────────────────────────────────────

app.get('/api/orders', (_req, res) => {
  const orders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();
  res.json(orders.map(o => ({ ...o, items: JSON.parse(o.items) })));
});

app.post('/api/orders', (req, res) => {
  const { user_id, customer_name, items, total, address, payment_method } = req.body;
  const id = uuidv4();
  db.prepare(
    'INSERT INTO orders (id, user_id, customer_name, items, total, address, payment_method) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(id, user_id || null, customer_name, JSON.stringify(items), total, address, payment_method);
  res.status(201).json({ id, status: 'pending' });
});

app.patch('/api/orders/:id/status', (req, res) => {
  const { status } = req.body;
  db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, req.params.id);
  res.json({ updated: true });
});

app.delete('/api/orders/:id', (req, res) => {
  db.prepare('DELETE FROM orders WHERE id = ?').run(req.params.id);
  res.json({ deleted: true });
});

app.listen(PORT, () => {
  console.log(`ColdBite API running on http://localhost:${PORT}`);
});
