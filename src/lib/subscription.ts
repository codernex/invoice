import prisma from "./prisma";
import { requireAuth } from "./session";

const DAY_IN_MS = 86_400_000;

export const MAX_FREE_CLIENTS = 2;
export const MAX_FREE_INVOICES = 3;

export async function checkSubscription(userId?: string) {
  if (!userId) {
    const session = await requireAuth();
    userId = session.user.id;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { stripeCurrentPeriodEnd: true, stripePriceId: true, role: true }
  });

  if (!user) return false;
  if (user.role === 'admin') return true;

  const isPro = !!user.stripeCurrentPeriodEnd && 
    user.stripeCurrentPeriodEnd.getTime() + DAY_IN_MS > Date.now();

  return isPro;
}

export async function checkApiLimit(userId: string, type: 'client' | 'invoice') {
  const isPro = await checkSubscription(userId);
  if (isPro) return true; // Pro users have unlimited

  if (type === 'client') {
    const clientsCount = await prisma.client.count({ where: { userId } });
    return clientsCount < MAX_FREE_CLIENTS;
  } else {
    const invoicesCount = await prisma.invoice.count({ where: { userId } });
    return invoicesCount < MAX_FREE_INVOICES;
  }
}
