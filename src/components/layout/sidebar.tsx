"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Users, FileText, Settings, LogOut, Shield, Zap } from 'lucide-react';
import { useSession, signOut } from '@/lib/auth-client';
import { useState } from 'react';
import { UpgradeModal } from '../ui/upgrade-modal';
import { Button } from '../ui/button';

export function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  const links = [
    { href: '/', label: 'Dashboard', icon: Home },
    { href: '/clients', label: 'Clients', icon: Users },
    { href: '/invoices', label: 'Invoices', icon: FileText },
    { href: '/settings', label: 'Settings', icon: Settings },
  ];

  const isAdmin = session?.user?.role === 'admin';

  return (
    <div className="flex h-full w-64 flex-col border-r bg-slate-50">
      <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <FileText className="h-6 w-6" />
          <span className="">Invoice System</span>
        </Link>
      </div>
      <div className="flex-1 overflow-auto py-2">
        <nav className="grid items-start px-2 text-sm font-medium lg:px-4 gap-1">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:bg-slate-200 ${
                  isActive
                    ? 'bg-slate-200 text-slate-900 font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}

          {isAdmin && (
            <>
              <div className="my-2 border-t" />
              <Link
                href="/admin"
                className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:bg-slate-200 ${
                  pathname.startsWith('/admin')
                    ? 'bg-slate-200 text-slate-900 font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Shield className="h-4 w-4" />
                Admin Panel
              </Link>
            </>
          )}
        </nav>
      </div>

      {!isAdmin && (
        <div className="px-4 py-4">
          <Button 
            variant="outline" 
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-amber-200 to-yellow-400 hover:from-amber-300 hover:to-yellow-500 text-yellow-900 border-none font-semibold transition-all shadow-sm"
            onClick={() => setShowUpgradeModal(true)}
          >
            <Zap className="h-4 w-4 fill-current" />
            Upgrade to Pro
          </Button>
        </div>
      )}

      {/* User info + Logout */}
      <div className="border-t p-4">
        {session?.user && (
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-xs font-bold uppercase text-slate-700">
              {session.user.name?.charAt(0) || "U"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{session.user.name}</p>
              <p className="text-xs text-slate-500 truncate">{session.user.email}</p>
            </div>
            <button
              onClick={() => signOut({ fetchOptions: { onSuccess: () => { window.location.href = "/auth/login"; } } })}
              className="text-slate-400 hover:text-slate-600 transition-colors"
              title="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
      <UpgradeModal 
        isOpen={showUpgradeModal} 
        onClose={() => setShowUpgradeModal(false)} 
      />
    </div>
  );
}
