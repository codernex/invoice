"use server";

import { revalidatePath } from "next/cache";
import prisma from "./prisma";
import { Prisma, InvoiceStatus } from "@/generated/prisma";

const MOCK_USER_ID = "test-user-id"; // Use a mock ID since auth is not implemented

export async function createClient(data: {
  name: string;
  companyName?: string;
  contactPerson?: string;
  contactPosition?: string;
  currency?: string;
  defaultAmount?: number;
  email?: string;
  mobile?: string;
  address?: string;
  fromName?: string;
  fromRole?: string;
  fromContact?: string;
  fromAddress?: string;
  fromEmail?: string;
}) {
  const user = await prisma.user.upsert({
    where: { id: MOCK_USER_ID },
    update: {},
    create: {
      id: MOCK_USER_ID,
      email: "test@example.com",
      name: "Test User",
    },
  });

  const client = await prisma.client.create({
    data: {
      ...data,
      userId: user.id,
    },
  });

  revalidatePath("/clients");
  return client;
}

export async function getClients() {
  return prisma.client.findMany({
    where: { userId: MOCK_USER_ID },
    orderBy: { createdAt: "desc" },
  });
}

export async function getClient(id: string) {
  return prisma.client.findUnique({
    where: { id },
  });
}

export async function updateClient(
  id: string,
  data: {
    name: string;
    companyName?: string;
    contactPerson?: string;
    contactPosition?: string;
    currency?: string;
    defaultAmount?: number;
    email?: string;
    mobile?: string;
    address?: string;
    fromName?: string;
    fromRole?: string;
    fromContact?: string;
    fromAddress?: string;
    fromEmail?: string;
  }
) {
  const updated = await prisma.client.update({
    where: { id },
    data,
  });
  revalidatePath("/clients");
  revalidatePath(`/clients/${id}`);
  return updated;
}
export async function getGlobalProfile() {
  const user = await prisma.user.upsert({
    where: { id: MOCK_USER_ID },
    update: {},
    create: {
      id: MOCK_USER_ID,
      email: "test@example.com",
      name: "Test User",
    },
  });

  const profile = await prisma.globalProfile.findUnique({
    where: { userId: user.id },
  });
  return profile;
}

export async function upsertGlobalProfile(data: {
  name: string;
  role?: string;
  contact?: string;
  github?: string;
  website?: string;
  address?: string;
  email?: string;
}) {
  const user = await prisma.user.upsert({
    where: { id: MOCK_USER_ID },
    update: {},
    create: {
      id: MOCK_USER_ID,
      email: "test@example.com",
      name: "Test User",
    },
  });

  const profile = await prisma.globalProfile.upsert({
    where: { userId: user.id },
    update: data,
    create: {
      ...data,
      userId: user.id,
    },
  });

  revalidatePath("/settings");
  return profile;
}

export async function createInvoice(data: Omit<Prisma.InvoiceUncheckedCreateInput, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) {
  const { clientId, ...rest } = data;

  const user = await prisma.user.upsert({
    where: { id: MOCK_USER_ID },
    update: {},
    create: { id: MOCK_USER_ID, email: "test@example.com", name: "Test User" },
  });

  const invoice = await prisma.invoice.create({
    data: {
      ...rest,
      clientId,
      userId: user.id,
    },
  });

  revalidatePath("/invoices");
  revalidatePath("/");
  return invoice;
}

export async function getInvoices() {
  return prisma.invoice.findMany({
    where: { userId: MOCK_USER_ID },
    include: { client: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getInvoice(id: string) {
  return prisma.invoice.findUnique({
    where: { id },
    include: { client: true, user: { include: { globalProfile: true } } },
  });
}

export async function updateInvoiceStatus(id: string, status: InvoiceStatus) {
  const updated = await prisma.invoice.update({
    where: { id },
    data: { status },
  });
  revalidatePath(`/invoices/${id}`);
  revalidatePath("/invoices");
  revalidatePath("/");
  return updated;
}

import { sendInvoiceEmail as sendEmailHelper } from "./email";

export async function sendInvoiceEmail(id: string, pdfDataUri: string) {
  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: { client: true },
  });
  if (!invoice || !invoice.client.email) {
    throw new Error("Invoice or client email not found");
  }

  await sendEmailHelper(invoice.id, invoice.client.email, pdfDataUri);
  return await updateInvoiceStatus(id, "PENDING");
}

export async function deleteInvoice(id: string) {
  await prisma.invoice.delete({
    where: { id },
  });
  revalidatePath("/invoices");
  revalidatePath("/");
}
