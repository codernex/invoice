"use client";

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Check, X, Loader2 } from "lucide-react";
import { useState } from "react";

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function UpgradeModal({ isOpen, onClose }: UpgradeModalProps) {
  const [loading, setLoading] = useState(false);

  const onUpgrade = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/stripe/checkout", { method: "POST" });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Upgrade to Pro</DialogTitle>
          <DialogDescription>
            You have reached the limit of your free plan. Upgrade to unlock unlimited potential.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="flex flex-col space-y-3">
            <h3 className="font-semibold text-lg">Pro Plan</h3>
            <ul className="space-y-2">
              <li className="flex items-center gap-2"><Check className="h-5 w-5 text-green-500" /> Unlimited Clients</li>
              <li className="flex items-center gap-2"><Check className="h-5 w-5 text-green-500" /> Unlimited Invoices</li>
              <li className="flex items-center gap-2"><Check className="h-5 w-5 text-green-500" /> Priority Support</li>
              <li className="flex items-center gap-2"><Check className="h-5 w-5 text-green-500" /> Custom branding</li>
            </ul>
            <p className="mt-2 text-sm text-slate-500">
              Start with a <strong>7-day free trial</strong>. Then $9.99/month. Cancel anytime.
            </p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={loading}>Cancel</Button>
          <Button onClick={onUpgrade} disabled={loading}>
            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Start 7-Day Free Trial
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
