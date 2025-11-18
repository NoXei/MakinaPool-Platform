import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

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
