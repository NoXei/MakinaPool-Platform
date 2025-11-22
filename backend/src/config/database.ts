import { Pool } from 'pg';

// Note: dotenv is loaded in index.ts for development mode
// In production (Docker), environment variables are set directly by docker-compose

const poolConfig: any = {
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT || '5432'),
  database: process.env.DATABASE_NAME || 'pool_platform',
  user: process.env.DATABASE_USER || 'postgres',
};

// Only add password if it's explicitly set
if (process.env.DATABASE_PASSWORD !== undefined && process.env.DATABASE_PASSWORD !== '') {
  poolConfig.password = process.env.DATABASE_PASSWORD;
}

const pool = new Pool(poolConfig);

pool.on('connect', () => {
  console.log('✅ Connected to PostgreSQL database');
});

pool.on('error', (err) => {
  console.error('❌ Unexpected error on idle client', err);
  process.exit(-1);
});

export default pool;
