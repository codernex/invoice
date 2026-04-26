import { requireAdmin } from "@/lib/session";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // This will redirect non-admin users to the dashboard
  await requireAdmin();

  return <>{children}</>;
}
