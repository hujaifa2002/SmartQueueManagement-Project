import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Service from './models/Service.js';
await connectDB();
const accounts = [
  { name: 'Hospital Admin', email: 'admin@hospital.com', password: 'Admin123!', role: 'admin' },
  { name: 'Front Desk Staff', email: 'staff@hospital.com', password: 'Staff123!', role: 'staff' }
];
for (const account of accounts) {
  const password = await bcrypt.hash(account.password, 12);
  await User.updateOne({ email: account.email }, { $setOnInsert: { ...account, password } }, { upsert: true });
}
const services = [
  { name: 'General Medicine', department: 'Outpatient', prefix: 'G', averageMinutes: 10 },
  { name: 'Dental Care', department: 'Dental', prefix: 'D', averageMinutes: 15 },
  { name: 'Eye Care', department: 'Ophthalmology', prefix: 'E', averageMinutes: 12 },
  { name: 'Orthopaedics', department: 'Orthopaedics', prefix: 'O', averageMinutes: 15 }
];
for (const service of services) await Service.updateOne({ name: service.name }, { $setOnInsert: service }, { upsert: true });
console.log('Seed complete. Demo admin: admin@hospital.com / Admin123!; staff: staff@hospital.com / Staff123!');
await mongoose.disconnect();
