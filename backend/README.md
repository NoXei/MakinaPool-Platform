# Backend README

## Development

```bash
# Install dependencies
npm install

# Create .env file and configure
cp .env.example .env

# Run database schema
psql pool_platform < schema.sql

# Start development server
npm run dev
```

The backend API will be available at http://localhost:3001

## Build

```bash
npm run build
npm start
```

## Configuration

Edit `.env` file with your:
- Database credentials
- 42 OAuth credentials (CLIENT_ID, CLIENT_SECRET)
- JWT secret
- Frontend URL for CORS
