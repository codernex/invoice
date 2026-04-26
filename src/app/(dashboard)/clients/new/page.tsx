'use client';

import { createClient } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter } from 'next/navigation';
import { useState } from "react";
import { UpgradeModal } from "@/components/ui/upgrade-modal";
import { CurrencySelect } from "@/components/ui/currency-select";

export default function NewClientPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);

    const defaultAmountVal = formData.get('defaultAmount') as string;

    try {
      await createClient({
        name: formData.get('name') as string,
        companyName: formData.get('companyName') as string,
        contactPerson: formData.get('contactPerson') as string,
        contactPosition: formData.get('contactPosition') as string,
        currency: (formData.get('currency') as string) || 'USD',
        defaultAmount: defaultAmountVal ? parseFloat(defaultAmountVal) : undefined,
        email: formData.get('email') as string,
        mobile: formData.get('mobile') as string,
        address: formData.get('address') as string,
        fromName: formData.get('fromName') as string,
        fromRole: formData.get('fromRole') as string,
      });
      router.push('/clients');
    } catch (err: any) {
      if (err.message && err.message.includes("FREE_LIMIT_REACHED")) {
        setShowUpgradeModal(true);
      } else {
        console.error(err);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">New Client</h1>

      <Card>
        <CardHeader>
          <CardTitle>Client / Organization Information</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="name">System Label / ID *</Label>
                <Input id="name" name="name" required placeholder="Acme Project" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="companyName">Organization Name</Label>
                <Input id="companyName" name="companyName" placeholder="Acme Corp" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="contactPerson">Contact Person (Attn)</Label>
                <Input id="contactPerson" name="contactPerson" placeholder="Jane Doe" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="contactPosition">Contact Position</Label>
                <Input id="contactPosition" name="contactPosition" placeholder="Chief Technology Officer" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" placeholder="contact@acme.com" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="mobile">Mobile</Label>
                <Input id="mobile" name="mobile" placeholder="+1 234 567 890" />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="currency">Currency Code</Label>
              <CurrencySelect name="currency" defaultValue="USD" />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="defaultAmount">Default Contract Amount ($ / Monthly)</Label>
              <Input id="defaultAmount" name="defaultAmount" type="number" step="0.01" placeholder="e.g. 2000.00" />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="address">Address</Label>
              <Input id="address" name="address" placeholder="123 Main St, City, Country" />
            </div>

            <div className="pt-4 border-t mt-4">
              <h3 className="text-sm font-medium mb-4 text-slate-500">Invoice "From" Override (Optional)</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="fromName">Sender Name Override</Label>
                  <Input id="fromName" name="fromName" placeholder="Leave blank to use Global Setting" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="fromRole">Sender Role</Label>
                  <Input id="fromRole" name="fromRole" />
                </div>
              </div>
            </div>

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Creating...' : 'Save Client'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <UpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
      />
    </div>
  );
}
