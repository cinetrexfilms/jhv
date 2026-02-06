
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';
import { initDB } from './config/db.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import { globalLimiter, authLimiter } from './middleware/rateLimiters.js';

import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

dotenv.config();

// Initialize SQLite
initDB();

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Security
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));

app.set('trust proxy', 1);
app.use(cors());
app.use(express.json({ limit: '10kb' }));

// Logging for production debugging
app.use((req, res, next) => {
    if (process.env.NODE_ENV !== 'production' || req.path.startsWith('/api')) {
        console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} | IP: ${req.ip}`);
    }
    next();
});

// API Routes
app.use('/api', globalLimiter);
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/admin', adminRoutes);

// Health Check
app.get('/health', (req, res) => res.status(200).send('OK'));

// --- Production Deployment Logic ---
const distPath = path.resolve(__dirname, '../dist');

// Serve static files from the build folder
app.use(express.static(distPath));

// API Error Handlers
app.use('/api', notFound);
app.use('/api', errorHandler);

// Catch-all route to serve the frontend (React Single Page App)
app.get('*', (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'), (err) => {
    if (err) {
      res.status(500).send('Front-end build not found. Run "npm run build" first.');
    }
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`[Production] Server cluster online at port ${PORT}`);
  console.log(`[Production] Serving static files from: ${distPath}`);
});
