import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import pool from './config/database';
import { loadProjectDefinitions } from './services/projects.loader';
import { loadModules } from './services/modules.loader';

// Import routes
import authRoutes from './routes/auth.routes';
import projectsRoutes from './routes/projects.routes';
import submissionsRoutes from './routes/submissions.routes';
import usersRoutes from './routes/users.routes';
import adminRoutes from './routes/admin.routes';
import modulesRoutes from './routes/modules.routes';

// Only load .env file in development (Docker sets environment variables directly)
if (process.env.NODE_ENV !== 'production') {
  dotenv.config();
}

const app: Application = express();
const PORT = process.env.PORT || 3001;

// Middleware
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:3000',
  'http://localhost',
  'http://127.0.0.1',
  'http://localhost:5173', // Vite dev server
  'http://localhost:80',
  'http://127.0.0.1:80',
];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps, curl, Postman)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(null, false);
    }
  },
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'ok', message: '42 Pool Platform API is running' });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api', modulesRoutes);
app.use('/api/projects', projectsRoutes);
app.use('/api/submissions', submissionsRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/admin', adminRoutes);

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use((err: Error, req: Request, res: Response, next: any) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, async () => {
  try {
    // Test database connection
    await pool.query('SELECT NOW()');
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
    console.log(`📊 Database connected successfully`);
    
    // Load project definitions from configuration
    await loadProjectDefinitions();
    
    // Load modules from projects.json
    await loadModules();
  } catch (error) {
    console.error('❌ Failed to connect to database:', error);
    process.exit(1);
  }
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, closing server...');
  await pool.end();
  process.exit(0);
});
