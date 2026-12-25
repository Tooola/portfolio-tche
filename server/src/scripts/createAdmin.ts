import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { env } from '../config/env.js';
import { Admin } from '../models/Admin.js';

async function run() {
  await connectDatabase(env.MONGODB_URI);

  let name = process.env.ADMIN_NAME;
  let email = process.env.ADMIN_EMAIL;
  let password = process.env.ADMIN_PASSWORD;

  const rl = readline.createInterface({ input, output });
  try {
    if (!name) name = (await rl.question('Nom complet de l’administrateur : ')).trim();
    if (!email) email = (await rl.question('Adresse e-mail administrateur : ')).trim().toLowerCase();
    if (!password) password = (await rl.question('Mot de passe (min 10 caractères) : ')).trim();
  } finally {
    rl.close();
  }

  if (!name || !email || !password || password.length < 10) {
    console.error('❌ Nom, e-mail et mot de passe (min 10 caractères) sont requis.');
    await disconnectDatabase();
    process.exit(1);
  }

  const existing = await Admin.findOne({ email: email.toLowerCase() });
  const passwordHash = await bcrypt.hash(password, 12);

  if (existing) {
    existing.name = name;
    existing.passwordHash = passwordHash;
    existing.isActive = true;
    await existing.save();
    console.log(`✅ Compte administrateur mis à jour : ${existing.email}`);
  } else {
    const admin = await Admin.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      role: 'superadmin',
      isActive: true,
    });
    console.log(`✅ Compte administrateur créé : ${admin.email}`);
  }

  await disconnectDatabase();
}

run().catch((err) => {
  console.error('❌ Erreur create-admin:', err);
  process.exit(1);
});
