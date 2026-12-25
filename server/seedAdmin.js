import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import connectDB from './config/db.js';
import User from './models/User.js';

const seed = async () => {
  try {
    const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
    if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 8) {
      throw new Error('Renseignez ADMIN_NAME, ADMIN_EMAIL et ADMIN_PASSWORD (8 caractères min.)');
    }

    await connectDB();
    const email = ADMIN_EMAIL.trim().toLowerCase();
    const existing = await User.findOne({ email });

    if (existing) {
      console.log(`Compte déjà existant (rôle : ${existing.role})`);
    } else {
      const password = await bcrypt.hash(ADMIN_PASSWORD, 10);
      await User.create({ name: ADMIN_NAME, email, password, role: 'admin' });
      console.log('Admin créé');
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seed();
