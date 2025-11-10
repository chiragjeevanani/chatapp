import mongoose from 'mongoose';

export async function connectDatabase() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI environment variable is not set');
    }
    
    await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log('✓ MongoDB connected successfully');
  } catch (error: any) {
    console.error('✗ MongoDB connection error:', error.message);
    console.error('\nPlease ensure:');
    console.error('1. MONGO_URI is correctly set in your environment variables');
    console.error('2. Your MongoDB Atlas cluster allows connections from this IP address');
    console.error('   Go to: Network Access → Add IP Address → Allow Access from Anywhere (0.0.0.0/0)');
    console.error('3. Your MongoDB Atlas cluster is running and accessible\n');
    process.exit(1);
  }
}
