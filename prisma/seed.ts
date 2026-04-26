import { PrismaClient } from '../src/generated/prisma/index.js';
import { PrismaPg } from '@prisma/adapter-pg';
import { config } from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

config();

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  const seedFile = path.join(__dirname, 'seedData.json');
  if (!fs.existsSync(seedFile)) {
    console.error(`Seed file not found at ${seedFile}. Please run export.ts first.`);
    process.exit(1);
  }

  const data = JSON.parse(fs.readFileSync(seedFile, 'utf-8'));

  console.log('Seeding Users...');
  for (const user of data.users || []) {
    await prisma.user.upsert({
      where: { id: user.id },
      update: {
        ...user,
        createdAt: new Date(user.createdAt),
        updatedAt: new Date(user.updatedAt),
      },
      create: {
        ...user,
        createdAt: new Date(user.createdAt),
        updatedAt: new Date(user.updatedAt),
      },
    });
  }

  console.log('Seeding GlobalProfiles...');
  for (const profile of data.globalProfiles || []) {
    await prisma.globalProfile.upsert({
      where: { id: profile.id },
      update: {
        ...profile,
        createdAt: new Date(profile.createdAt),
        updatedAt: new Date(profile.updatedAt),
      },
      create: {
        ...profile,
        createdAt: new Date(profile.createdAt),
        updatedAt: new Date(profile.updatedAt),
      },
    });
  }

  console.log('Seeding Clients...');
  for (const client of data.clients || []) {
    await prisma.client.upsert({
      where: { id: client.id },
      update: {
        ...client,
        createdAt: new Date(client.createdAt),
        updatedAt: new Date(client.updatedAt),
      },
      create: {
        ...client,
        createdAt: new Date(client.createdAt),
        updatedAt: new Date(client.updatedAt),
      },
    });
  }

  console.log('Seeding Invoices...');
  for (const invoice of data.invoices || []) {
    await prisma.invoice.upsert({
      where: { id: invoice.id },
      update: {
        ...invoice,
        startDate: invoice.startDate ? new Date(invoice.startDate) : null,
        endDate: invoice.endDate ? new Date(invoice.endDate) : null,
        createdAt: new Date(invoice.createdAt),
        updatedAt: new Date(invoice.updatedAt),
      },
      create: {
        ...invoice,
        startDate: invoice.startDate ? new Date(invoice.startDate) : null,
        endDate: invoice.endDate ? new Date(invoice.endDate) : null,
        createdAt: new Date(invoice.createdAt),
        updatedAt: new Date(invoice.updatedAt),
      },
    });
  }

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
