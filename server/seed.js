require('dotenv').config();
const connectDB = require('./config/db');
const User = require('./models/User');
const Issue = require('./models/Issues');
const bcrypt = require('bcryptjs');

const run = async () => {
  await connectDB(process.env.MONGO_URI || 'mongodb://localhost:27017/ruthi_issue_tracker');
  console.log('Seeding...');
  await User.deleteMany({});
  await Issue.deleteMany({});

  const salt = await bcrypt.genSalt(10);
  const adminPass = await bcrypt.hash('admin123', salt);
  const devPass = await bcrypt.hash('dev12345', salt);
  const userPass = await bcrypt.hash('user12345', salt);

  const admin = await User.create({ name: 'Admin One', email: 'admin@example.com', password: adminPass, role: 'Admin' });
  const dev = await User.create({ name: 'Dev One', email: 'dev@example.com', password: devPass, role: 'Developer' });
  const user = await User.create({ name: 'User One', email: 'user@example.com', password: userPass, role: 'User' });

  await Issue.create({
    title: 'Sample bug: login failing',
    description: 'Login fails with 500 when password missing field.',
    reporter: user._id,
    assignee: dev._id,
    priority: 'High',
    status: 'Open'
  });

  console.log('Seed complete. Credentials:');
  console.log('admin@example.com / admin123');
  console.log('dev@example.com / dev12345');
  console.log('user@example.com / user12345');
  process.exit(0);
};

run().catch(e => { console.error(e); process.exit(1); });
