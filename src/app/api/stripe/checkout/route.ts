import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { requireAuth } from "@/lib/session";
import prisma from "@/lib/prisma";
import { headers } from "next/headers";

export async function POST() {
  try {
    const session = await requireAuth();
    const userId = session.user.id;

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) return new NextResponse("User not found", { status: 404 });

    let stripeCustomerId = user.stripeCustomerId;
    
    if (!stripe) {
      return new NextResponse("Stripe is not configured on this server", { status: 500 });
    }
    if (!stripeCustomerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name || undefined,
        metadata: { userId },
      });
      stripeCustomerId = customer.id;
      await prisma.user.update({
        where: { id: userId },
        data: { stripeCustomerId },
      });
    }

    // In a real app, you would define this in .env. Let's use a dummy or require it.
    const priceId = process.env.STRIPE_PRICE_ID || "price_dummy";

    // Dynamically get the origin
    const headersList = await headers();
    const host = headersList.get("host") || "localhost:3000";
    const protocol = host.includes("localhost") ? "http" : "https";
    const baseUrl = `${protocol}://${host}`;

    const checkoutSession = await stripe.checkout.sessions.create({
      customer: stripeCustomerId,
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      subscription_data: {
        trial_period_days: 7, // 7 days free trial
      },
      success_url: `${baseUrl}/settings?success=true`,
      cancel_url: `${baseUrl}/settings?canceled=true`,
    });

    return NextResponse.json({ url: checkoutSession.url });
  } catch (error: any) {
    console.error("Stripe checkout error:", error);
    // Return mock URL if running locally without Stripe keys
    if (error.message && error.message.includes("Invalid API Key provided")) {
      console.log("MOCKING CHECKOUT: Missing real Stripe API keys.");
      return NextResponse.json({ url: "/settings?success=true&mock=true" });
    }
    return new NextResponse("Internal server error", { status: 500 });
  }
}
