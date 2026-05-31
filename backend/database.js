import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const db = new Database(join(__dirname, 'fooddelivery.db'));

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    password_hash TEXT NOT NULL,
    profile_picture TEXT DEFAULT '',
    default_location TEXT DEFAULT '',
    payment_methods TEXT DEFAULT '[]',
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    icon TEXT DEFAULT '🍽️',
    sort_order INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    category_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    price REAL NOT NULL,
    image TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    customer_name TEXT NOT NULL,
    items TEXT NOT NULL,
    total REAL NOT NULL,
    address TEXT NOT NULL,
    payment_method TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS otp_codes (
    email TEXT PRIMARY KEY,
    code TEXT NOT NULL,
    expires_at TEXT NOT NULL
  );
`);

const categoryCount = db.prepare('SELECT COUNT(*) as c FROM categories').get();
if (categoryCount.c === 0) {
  const insertCat = db.prepare('INSERT INTO categories (id, name, icon, sort_order) VALUES (?, ?, ?, ?)');
  const cats = [
    ['cat-burgers', 'Burgers', '🍔', 1],
    ['cat-pizzas', 'Pizzas', '🍕', 2],
    ['cat-desserts', 'Desserts', '🍰', 3],
    ['cat-drinks', 'Drinks', '🥤', 4],
  ];
  cats.forEach(c => insertCat.run(...c));

  const insertProd = db.prepare(
    'INSERT INTO products (id, category_id, title, description, price, image) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const products = [
    ['prod-1', 'cat-burgers', 'Classic Smash Burger', 'Angus beef, cheddar, secret sauce', 12.99, 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop'],
    ['prod-2', 'cat-burgers', 'Truffle Wagyu Burger', 'Premium wagyu, truffle aioli', 18.50, 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=400&h=300&fit=crop'],
    ['prod-3', 'cat-pizzas', 'Margherita Artisan', 'San Marzano, fresh basil', 14.99, 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400&h=300&fit=crop'],
    ['prod-4', 'cat-pizzas', 'Pepperoni Supreme', 'Double pepperoni, mozzarella', 16.99, 'https://images.unsplash.com/photo-1628840042765-356cda07504e?w=400&h=300&fit=crop'],
    ['prod-5', 'cat-desserts', 'Dark Chocolate Lava', 'Warm molten center', 8.99, 'https://images.unsplash.com/photo-1624353365286-3f8cbb62e052?w=400&h=300&fit=crop'],
    ['prod-6', 'cat-desserts', 'Vanilla Crème Brûlée', 'Caramelized sugar crust', 7.50, 'https://images.unsplash.com/photo-1470309864663-68328b2c8a20?w=400&h=300&fit=crop'],
    ['prod-7', 'cat-drinks', 'Cold Brew Nitro', 'Smooth, nitrogen-infused', 5.99, 'https://images.unsplash.com/photo-1517701603779-8c692db1a3a6?w=400&h=300&fit=crop'],
    ['prod-8', 'cat-drinks', 'Berry Sparkling', 'Mixed berries, sparkling water', 4.99, 'https://images.unsplash.com/photo-1546173159-315724a3167b?w=400&h=300&fit=crop'],
  ];
  products.forEach(p => insertProd.run(...p));
}

const adminExists = db.prepare("SELECT id FROM users WHERE email = 'admin@coldbite.com'").get();
if (!adminExists) {
  const hash = bcrypt.hashSync('admin123', 10);
  db.prepare(
    'INSERT INTO users (id, name, email, phone, password_hash, profile_picture) VALUES (?, ?, ?, ?, ?, ?)'
  ).run('admin-user', 'Admin', 'admin@coldbite.com', '+1 555 0100', hash, '');
}

export default db;
