import mongoose from 'mongoose';
import dotenv from 'dotenv';
import user_coll from './model/user.db.js';

dotenv.config();

async function checkUser() {
  await mongoose.connect(process.env.mongo_URL);
  const user = await user_coll.findOne({ email: 'shahmeer@gmail.com' });
  console.log('User found:', JSON.stringify(user, null, 2));
  await mongoose.disconnect();
}

checkUser().catch(console.error);
