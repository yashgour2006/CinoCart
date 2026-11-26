import mongoose from 'mongoose';

let isConnected = false;

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/meesho_dropship';
    
    // Set connection options with sensible timeouts
    mongoose.set('strictQuery', false);
    
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000, // 5s timeout instead of hanging 30s
    });

    isConnected = true;
    console.log(`✅ MongoDB Connected successfully to host: ${conn.connection.host}`);

    // Ensure dedicated admin user exists with requested credentials
    try {
      const User = (await import('../models/User.js')).default;
      const adminEmail = 'cinocart@gmail.com';
      const adminUser = await User.findOne({ email: adminEmail });
      if (!adminUser) {
        await User.create({
          name: 'CinoCart Admin',
          email: adminEmail,
          password: 'Q123abc@cinocart',
          phone: '9876543210',
          role: 'admin'
        });
        console.log(`👑 Admin account created: ${adminEmail}`);
      } else {
        adminUser.role = 'admin';
        adminUser.password = 'Q123abc@cinocart';
        await adminUser.save();
        console.log(`👑 Admin account updated: ${adminEmail}`);
      }
    } catch (adminErr) {
      console.warn('Admin user setup note:', adminErr.message);
    }
  } catch (error) {
    isConnected = false;
    console.warn(`⚠️ MongoDB connection warning: ${error.message}`);
    console.log(`ℹ️ [Database Setup Note]: To connect your free MongoDB Atlas M0 cluster, add your connection string to backend/.env:`);
    console.log(`   MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/meesho_dropship?retryWrites=true&w=majority`);
    console.log(`   (Server will continue running so you can test API endpoints and frontend UI)`);
  }
};

export const getDbStatus = () => isConnected;
export default connectDB;
