import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Authentication - Invoice System",
  description: "Sign in or register to manage your invoices",
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex w-full relative bg-slate-50 overflow-hidden">
      <div className="absolute inset-0 z-0">
        {/* Soft abstract blobs */}
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-400/20 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-5%] w-[60%] h-[60%] rounded-full bg-purple-400/20 blur-[120px]" />
      </div>
      
      <div className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8 z-10 relative">
        <div className="w-full max-w-md animate-in fade-in slide-in-from-bottom-8 duration-700 ease-out">
          {children}
        </div>
      </div>
    </div>
  );
}
