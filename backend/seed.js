const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/collab-pm';

const USERS = [
  { name: 'Alice',   email: 'alice@test.com',   password: 'password123' },
  { name: 'Bob',     email: 'bob@test.com',     password: 'password123' },
  { name: 'Charlie', email: 'charlie@test.com', password: 'password123' },
];

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  for (const u of USERS) {
    const exists = await User.findOne({ email: u.email });
    if (exists) {
      console.log(`  skip  ${u.email} (already exists)`);
      continue;
    }
    const hashed = await bcrypt.hash(u.password, 12);
    await User.create({ name: u.name, email: u.email, password: hashed });
    console.log(`  created  ${u.name} <${u.email}>`);
  }

  await mongoose.disconnect();
  console.log('Done.');
}

seed().catch(err => { console.error(err); process.exit(1); });
