const mongoose = require('mongoose');

async function connectDB(retries = 3) {
  const uri = (process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ecommerce')
    .replace('mongodb://localhost', 'mongodb://127.0.0.1');

  for (let i = 1; i <= retries; i++) {
    try {
      console.log(`Connecting to MongoDB (attempt ${i}/${retries})...`);
      
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 5000
      });
      
      console.log('✓ MongoDB connected successfully');
      return true;
    } catch (err) {
      console.error(`❌ Connection failed: ${err.message}`);
      
      if (i === retries) {
        console.error('⚠️  Max retry attempts reached');
        return false;
      }
      
      console.log(`⏳ Retrying in 2 seconds...`);
      await new Promise(r => setTimeout(r, 2000));
    }
  }
  
  return false;
}

module.exports = connectDB;