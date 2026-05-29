import { PrismaClient, UserRole } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash('Admin123!', 12);

  await prisma.user.upsert({
    where: { email: 'admin@depostok.com' },
    update: {
      name: 'DepoStok Admin',
      role: UserRole.ADMIN,
    },
    create: {
      id: 'seed-admin',
      name: 'DepoStok Admin',
      email: 'admin@depostok.com',
      password: adminPassword,
      role: UserRole.ADMIN,
    },
  });

  await prisma.category.upsert({
    where: { id: 'seed-category-split' },
    update: { name: 'Split Klima' },
    create: { id: 'seed-category-split', name: 'Split Klima' },
  });

  await prisma.warehouseLocation.upsert({
    where: { id: 'seed-location-main-a1' },
    update: {
      name: 'Ana Depo',
      shelfCode: 'A-01',
      description: 'Varsayilan depo lokasyonu',
    },
    create: {
      id: 'seed-location-main-a1',
      name: 'Ana Depo',
      shelfCode: 'A-01',
      description: 'Varsayilan depo lokasyonu',
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
