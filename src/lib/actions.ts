"use server";

import { revalidatePath } from "next/cache";
import prisma from "./prisma";
import { Prisma, InvoiceStatus } from "@/generated/prisma";
import { requireAuth } from "./session";
import { checkApiLimit } from "./subscription";

async function getCurrentUserId() {
  const session = await requireAuth();
  return session.user.id;
}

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
  const userId = await getCurrentUserId();

  const canCreate = await checkApiLimit(userId, 'client');
  if (!canCreate) {
    throw new Error("FREE_LIMIT_REACHED");
  }

  const client = await prisma.client.create({
    data: {
      ...data,
      userId,
    },
  });

  revalidatePath("/clients");
  return client;
}

export async function getClients() {
  const userId = await getCurrentUserId();
  return prisma.client.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
}

export async function getClient(id: string) {
  const userId = await getCurrentUserId();
  return prisma.client.findFirst({
    where: { id, userId },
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
  const userId = await getCurrentUserId();
  const updated = await prisma.$transaction(async (tx) => {
    const existing = await tx.client.findFirst({ where: { id, userId } });
    if (!existing) throw new Error("Client not found");

    return await tx.client.update({
      where: { id },
      data,
    });
  });
  revalidatePath("/clients");
  revalidatePath(`/clients/${id}`);
  return updated;
}

export async function getGlobalProfile() {
  const userId = await getCurrentUserId();

  const profile = await prisma.globalProfile.findUnique({
    where: { userId },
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
  const userId = await getCurrentUserId();

  const profile = await prisma.globalProfile.upsert({
    where: { userId },
    update: data,
    create: {
      ...data,
      userId,
    },
  });

  revalidatePath("/settings");
  return profile;
}

export async function createInvoice(data: Omit<Prisma.InvoiceUncheckedCreateInput, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) {
  const userId = await getCurrentUserId();

  const canCreate = await checkApiLimit(userId, 'invoice');
  if (!canCreate) {
    throw new Error("FREE_LIMIT_REACHED");
  }

  const { clientId, ...rest } = data;

  const invoice = await prisma.$transaction(async (tx) => {
    // Verify client belongs to user
    const client = await tx.client.findFirst({ where: { id: clientId, userId } });
    if (!client) throw new Error("Client not found");

    return await tx.invoice.create({
      data: {
        ...rest,
        clientId,
        userId,
      },
    });
  });

  revalidatePath("/invoices");
  revalidatePath("/");
  return invoice;
}

export async function getInvoices() {
  const userId = await getCurrentUserId();
  return prisma.invoice.findMany({
    where: { userId },
    include: { client: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getInvoice(id: string) {
  const userId = await getCurrentUserId();
  return prisma.invoice.findFirst({
    where: { id, userId },
    include: { client: true, user: { include: { globalProfile: true } } },
  });
}

export async function updateInvoiceStatus(id: string, status: InvoiceStatus) {
  const userId = await getCurrentUserId();
  const updated = await prisma.$transaction(async (tx) => {
    const existing = await tx.invoice.findFirst({ where: { id, userId } });
    if (!existing) throw new Error("Invoice not found");

    return await tx.invoice.update({
      where: { id },
      data: { status },
    });
  });
  revalidatePath(`/invoices/${id}`);
  revalidatePath("/invoices");
  revalidatePath("/");
  return updated;
}

import { sendInvoiceEmail as sendEmailHelper } from "./email";

export async function sendInvoiceEmail(id: string, pdfDataUri: string) {
  const userId = await getCurrentUserId();
  const invoice = await prisma.invoice.findFirst({
    where: { id, userId },
    include: { client: true },
  });
  if (!invoice || !invoice.client.email) {
    throw new Error("Invoice or client email not found");
  }

  await sendEmailHelper(invoice.id, invoice.client.email, pdfDataUri);
  return await updateInvoiceStatus(id, "PENDING");
}

export async function deleteInvoice(id: string) {
  const userId = await getCurrentUserId();
  await prisma.$transaction(async (tx) => {
    const existing = await tx.invoice.findFirst({ where: { id, userId } });
    if (!existing) throw new Error("Invoice not found");

    await tx.invoice.delete({
      where: { id },
    });
  });
  revalidatePath("/invoices");
  revalidatePath("/");
}
