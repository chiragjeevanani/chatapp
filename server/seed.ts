import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import { User } from './models/User';
import { connectDatabase } from './config/database';

const demoUsers = [
  {
    username: 'demo1',
    email: 'demo1@example.com',
    password: 'Password123',
  },
  {
    username: 'demo2',
    email: 'demo2@example.com',
    password: 'Password123',
  },
  {
    username: 'demo3',
    email: 'demo3@example.com',
    password: 'Password123',
  },
];

async function seed() {
  try {
    await connectDatabase();

    console.log('Seeding database with demo users...');

    for (const userData of demoUsers) {
      const existingUser = await User.findOne({ email: userData.email });
      if (existingUser) {
        console.log(`User ${userData.email} already exists, skipping...`);
        continue;
      }

      const hashedPassword = await bcrypt.hash(userData.password, 10);
      await User.create({
        ...userData,
        password: hashedPassword,
      });

      console.log(`Created user: ${userData.email}`);
    }

    console.log('\n✓ Seed completed successfully!');
    console.log('\nDemo credentials:');
    demoUsers.forEach((user) => {
      console.log(`  ${user.email} / ${user.password}`);
    });

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
}

seed();
