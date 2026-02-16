import prisma from '../src/lib/prisma.js';
import { hashPassword } from '../src/services/auth.js';

async function main() {
  console.log('Seeding database...');
  
  // Create admin user
  const adminPassword = await hashPassword('admin123');
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      passwordHash: adminPassword,
      fullName: 'Admin User',
      emailVerified: true,
      metadata: { role: 'admin' },
    },
  });
  
  console.log('Created admin user:', admin.email);
  
  // Add more seed data here as needed
  
  console.log('Seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
