const { connect, disconnect, model, Schema } = require('mongoose');

const MONGODB_URI = "mongodb+srv://taha01516_db_user:iYkLRzMQdkL2mSDJ@sultan.psdwnyi.mongodb.net/test?retryWrites=true&w=majority";

const userSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, default: 'customer' },
  cafeteriaId: { type: Schema.Types.ObjectId, ref: 'Cafeteria' },
});

const cafeteriaSchema = new Schema({
  name: { type: String, required: true },
  adminId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  canteenCode: { type: String, unique: true, required: true },
});

const User = model('User', userSchema);
const Cafeteria = model('Cafeteria', cafeteriaSchema);

async function main() {
  console.log('Connecting to MongoDB...');
  await connect(MONGODB_URI);
  console.log('Connected.');
  
  const email = 'admin@example.com';
  
  const user = await User.findOne({ email });
  if (!user) {
    console.log('User not found!');
    await disconnect();
    return;
  }
  
  let cafeteria = await Cafeteria.findOne({ adminId: user._id });
  if (!cafeteria) {
    console.log('Creating cafeteria...');
    cafeteria = await Cafeteria.create({
      name: 'Main Cafeteria',
      adminId: user._id,
      canteenCode: 'MAIN01'
    });
  }
  
  console.log('Updating user role to admin...');
  user.role = 'admin';
  user.cafeteriaId = cafeteria._id;
  await user.save();
  
  console.log('User updated successfully!');
  await disconnect();
}

main().catch(console.error);
