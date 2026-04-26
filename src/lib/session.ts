import { headers } from "next/headers";
import { auth } from "./auth";
import { redirect } from "next/navigation";

/**
 * Get the current authenticated session on the server side.
 * Returns the session object or null if not authenticated.
 */
export async function getSession() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  return session;
}

/**
 * Require authentication. Redirects to login if not authenticated.
 * Returns the session (guaranteed non-null).
 */
export async function requireAuth() {
  const session = await getSession();
  if (!session) {
    redirect("/auth/login");
  }
  return session;
}

/**
 * Require admin role. Redirects to dashboard if not admin.
 */
export async function requireAdmin() {
  const session = await requireAuth();
  if (session.user.role !== "admin") {
    redirect("/");
  }
  return session;
}
