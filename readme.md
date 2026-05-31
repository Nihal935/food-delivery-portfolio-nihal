# ColdBite — Premium Food Delivery App

A minimalistic white & red food delivery web application with cinematic login animations, omni-directional product browsing, admin CRUD panel, and SQLite persistence.

## Quick Start

### 1. Install Backend
```bash
cd backend
npm install
npm start
```
Backend runs on **http://localhost:3001**

### 2. Install Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on **http://localhost:5173**

## Features

- **Splash Screen** — Fade-in logo with floating food micro-animations
- **Login** — Cinematic black background, spotlight effect, walking character animation, login card reveal
- **Auth** — Register, login via email/phone, forgot password with OTP, localStorage credential memory
- **Home** — Search bar, category filters, product grid with horizontal & vertical scrolling
- **Checkout** — Delivery address, PayPal & COD payment options
- **Profile** — Edit name, email, phone, profile picture, payment methods, default location
- **Settings** — Light/dark theme toggle, notification preferences
- **About** — Brand story, contact info, Google Maps integration
- **Admin Panel** — Full CRUD for products, categories, and order management

## Default Admin Account

- **Email:** admin@coldbite.com
- **Password:** admin123

## Tech Stack

- **Frontend:** React, Vite, Framer Motion, React Router
- **Backend:** Node.js, Express
- **Database:** SQLite (persistent, hard delete/add)
