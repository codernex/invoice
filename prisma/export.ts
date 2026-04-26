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
  console.log('Exporting data from local database...');
  
  const users = await prisma.user.findMany();
  const globalProfiles = await prisma.globalProfile.findMany();
  const clients = await prisma.client.findMany();
  const invoices = await prisma.invoice.findMany();

  const data = {
    users,
    globalProfiles,
    clients,
    invoices,
  };

  const outputPath = path.join(__dirname, 'seedData.json');
  fs.writeFileSync(outputPath, JSON.stringify(data, null, 2));
  console.log(`Data exported successfully to ${outputPath}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
