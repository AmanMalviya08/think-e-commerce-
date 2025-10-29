require('dotenv').config();
const express = require('express');
const http = require('http');
const morgan = require('morgan');
const cors = require('cors');
const connectDB = require('./config/db');
const { initSocket } = require('./config/socket');

const app = express();
app.use(express.json());
app.use(cors());
app.use(morgan('dev'));

// Health check
app.get('/', (req, res) => {
  res.json({ 
    status: 'Server running',
    database: app.locals.dbConnected ? 'Connected' : 'Disconnected'
  });
});

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

// Swagger docs
require('./swagger')(app);

const PORT = process.env.PORT || 5001;

async function start() {
  // Connect to MongoDB
  const dbConnected = await connectDB();
  app.locals.dbConnected = dbConnected;

  if (!dbConnected) {
    console.warn('\n⚠️  MongoDB not connected. Server running in limited mode.\n');
  } else {
    console.log('✓ MongoDB connected');
    
    // Create admin user if needed
    if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASS) {
      await require('./utils/ensureAdmin')(
        process.env.ADMIN_EMAIL, 
        process.env.ADMIN_PASS
      );
    }
    
    // Start cron jobs
    require('./cron/jobs').scheduleJobs();
  }

  // Start server
  const server = http.createServer(app);
  initSocket(server);

  server.listen(PORT, () => {
    console.log(`\n🚀 Server running on http://localhost:${PORT}`);
    console.log(`📚 API Docs: http://localhost:${PORT}/api-docs\n`);
  });

  // Graceful shutdown
  process.on('SIGINT', async () => {
    console.log('\nShutting down...');
    server.close();
    if (dbConnected) {
      await require('mongoose').connection.close();
    }
    process.exit(0);
  });
}

start().catch(err => {
  console.error('❌ Startup failed:', err.message);
  process.exit(1);
});