# Frontend README

## Development

```bash
# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Start development server
npm run dev
```

The frontend will be available at http://localhost:5173

## Build

```bash
npm run build
npm run preview
```

## Configuration

Edit `.env` file:
- `VITE_API_URL` - Backend API URL (default: http://localhost:3001/api)
