import 'dotenv/config';
import * as bcrypt from 'bcryptjs';
import { connect, connection, model } from 'mongoose';
import { User, UserSchema } from '../auth/schemas/user.schema';

async function main() {
  const MONGODB_URI = process.env.MONGODB_URI!;
  const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@jobfindr.local';
  const ADMIN_PASS  = process.env.ADMIN_PASSWORD || 'Admin123!';
  const ADMIN_NAME  = process.env.ADMIN_NAME || 'Admin';

  if (!MONGODB_URI) throw new Error('MONGODB_URI manquant');

  await connect(MONGODB_URI);
  const UserModel = model<User>('User', UserSchema);

  const exists = await UserModel.findOne({ email: ADMIN_EMAIL.toLowerCase() });
  if (exists) {
    console.log('Admin existe déjà:', ADMIN_EMAIL);
    await connection.close(); return;
  }

  const hash = await bcrypt.hash(ADMIN_PASS, 10);
  await UserModel.create({
    name: ADMIN_NAME,
    email: ADMIN_EMAIL.toLowerCase(),
    password: hash,
    role: 'admin',
  });

  console.log('Admin créé:', ADMIN_EMAIL);
  await connection.close();
}

main().catch(e => { console.error(e); process.exit(1); });
