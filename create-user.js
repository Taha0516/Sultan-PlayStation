const { connect, disconnect, model, Schema } = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGODB_URI = "mongodb+srv://taha01516_db_user:iYkLRzMQdkL2mSDJ@sultan.psdwnyi.mongodb.net/test?retryWrites=true&w=majority";

const userSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'customer' },
});

const User = model('User', userSchema);

async function main() {
  console.log('Connecting to MongoDB...');
  await connect(MONGODB_URI);
  console.log('Connected.');

  // Delete ALL existing admin/superadmin users
  console.log('Deleting all existing admin and superadmin users...');
  const deleteResult = await User.deleteMany({ role: { $in: ['admin', 'superadmin'] } });
  console.log(`Deleted ${deleteResult.deletedCount} user(s).`);

  const email = 'sultan@cafeteria.admin';
  const plainPassword = 'S@lt4n#Qr!2025$Secure';

  console.log('Hashing password...');
  const password = await bcrypt.hash(plainPassword, 12);

  console.log('Creating Sultan admin user...');
  await User.create({
    name: 'Sultan',
    email,
    password,
    role: 'admin'
  });

  console.log('');
  console.log('========================================');
  console.log('  User Created Successfully!');
  console.log('========================================');
  console.log(`  Name     : Sultan`);
  console.log(`  Email    : ${email}`);
  console.log(`  Password : ${plainPassword}`);
  console.log(`  Role     : admin`);
  console.log(`  Login at : /dashboard/login`);
  console.log('========================================');
  console.log('  Keep this password safe and private!');
  console.log('========================================');

  await disconnect();
}


main().catch(console.error);
