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
