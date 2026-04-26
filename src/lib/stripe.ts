import Stripe from "stripe";

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

export const stripe = stripeSecretKey 
  ? new Stripe(stripeSecretKey, {
      // @ts-ignore
      apiVersion: "2024-04-10",
      appInfo: {
        name: "Invoice System",
        version: "0.1.0",
      },
    })
  : null;

