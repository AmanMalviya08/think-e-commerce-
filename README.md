# think-e-commerce

An e-commerce backend API built with Node.js, Express, and MongoDB.

## Features

- User authentication and authorization
- Product management
- Category management
- Order processing
- Admin dashboard
- Real-time updates using WebSocket

## Setup

### Prerequisites

- Node.js
- MongoDB
- Docker (optional)

### Running locally

1. Install dependencies:
```bash
npm install
```

2. Create .env file with required environment variables:
```env
PORT=5001
MONGO_URI=mongodb://mongo:27017/ecommerce
JWT_SECRET=supersecretkey
JWT_EXPIRES_IN=7d
ADMIN_EMAIL=admin@gmail.com
ADMIN_PASS=Admin@123
```

3. Start the server:
```bash
npm run dev
```

### Using Docker

1. Build and start containers:
```bash
docker-compose up -d
```

2. View logs:
```bash
docker-compose logs -f api
```

3. Stop containers:
```bash
docker-compose down
```