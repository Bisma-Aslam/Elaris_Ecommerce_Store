const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');

dotenv.config();

const connectDB = require('./config/db');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const app = express();

connectDB();

const defaultAllowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5174',
  'http://localhost:3000',
  'http://localhost:4173',
  'http://localhost:8080',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:8080',
  'http://127.0.0.1:3000',
];

const configuredOrigins = (process.env.CLIENT_URLS || process.env.CLIENT_URL || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const allowedOrigins = Array.from(new Set([...defaultAllowedOrigins, ...configuredOrigins]));

const uploadsDir = path.join(__dirname, 'uploads');
const legacyUploadsDir = path.join(__dirname, '..', 'uploads');
app.use('/uploads', express.static(uploadsDir));
app.use('/uploads', express.static(legacyUploadsDir));

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);

      if (process.env.NODE_ENV !== 'production') {
        console.warn(`[CORS] Allowing unconfigured origin ${origin} (development fallback)`);
        return callback(null, true);
      }

      console.warn(`[CORS] Blocked origin ${origin}`);
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  })
);
app.use(express.json());

// API
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/analytics', analyticsRoutes);

const customersBuildDir = path.resolve(__dirname, '../../customers/build');
if (fs.existsSync(customersBuildDir)) {
  const assetDir = path.join(customersBuildDir, 'assets');
  const isProd = process.env.NODE_ENV === 'production';

  if (fs.existsSync(assetDir)) {
    app.use(
      '/assets',
      express.static(assetDir, {
        immutable: isProd,
        maxAge: isProd ? '365d' : 0,
      })
    );
  }

  app.use(
    express.static(customersBuildDir, {
      index: ['index.html'],
      maxAge: isProd ? '1h' : 0,
    })
  );

  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }

    const method = req.method || 'GET';
    if (method !== 'GET' && method !== 'HEAD') {
      return next();
    }

    res.sendFile(path.join(customersBuildDir, 'index.html'), (err) => {
      if (err) {
        next(err);
      }
    });
  });
} else {
  console.warn('[server] Customers build directory not found; static pages will not be served.');
}

// basic error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));