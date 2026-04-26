'use client';

import { createInvoice } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useRouter } from 'next/navigation';
import { useState, useEffect } from "react";
import { getClients } from "@/lib/actions";
import type { ContractType, InvoiceStatus } from "@/generated/prisma";
import { UpgradeModal } from "@/components/ui/upgrade-modal";
import { CurrencySelect } from "@/components/ui/currency-select";

export default function NewInvoicePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [clients, setClients] = useState<any[]>([]);
  const [contractType, setContractType] = useState("HOURLY");
  const [selectedClient, setSelectedClient] = useState<any>(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);

  // Load clients
  useEffect(() => {
    getClients().then(data => {
      setClients(data);
    });
  }, []);

  const handleClientChange = (clientId: string | null) => {
    if (!clientId) return;
    const client = clients.find(c => c.id === clientId);
    setSelectedClient(client);
  };

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);

    const clientId = selectedClient?.id as string;
    const contractType = formData.get('contractType') as string;
    const status = formData.get('status') as string;
    const currency = formData.get('currency') as string;

    // Custom Dates
    const startDateStr = formData.get('startDate') as string;
    const endDateStr = formData.get('endDate') as string;
    const startDate = startDateStr ? new Date(startDateStr) : null;
    const endDate = endDateStr ? new Date(endDateStr) : null;

    const hoursWorked = formData.get('hoursWorked') ? parseFloat(formData.get('hoursWorked') as string) : 0;
    const hourlyRate = formData.get('hourlyRate') ? parseFloat(formData.get('hourlyRate') as string) : 0;
    const fixedAmount = formData.get('fixedAmount') ? parseFloat(formData.get('fixedAmount') as string) : 0;

    let totalAmount = 0;
    if (contractType === 'HOURLY') {
      totalAmount = hoursWorked * hourlyRate;
    } else {
      totalAmount = fixedAmount;
    }

    try {
      const invoice = await createInvoice({
        clientId,
        contractType: contractType as ContractType,
        status: status as InvoiceStatus,
        currency,
        startDate,
        endDate,
        hoursWorked: contractType === 'HOURLY' ? hoursWorked : null,
        hourlyRate: contractType === 'HOURLY' ? hourlyRate : null,
        fixedAmount: contractType !== 'HOURLY' ? fixedAmount : null,
        totalAmount,
      });
      router.push(`/invoices/${invoice.id}`);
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
      <h1 className="text-3xl font-bold tracking-tight">Create Invoice</h1>

      <Card>
        <CardHeader>
          <CardTitle>Invoice Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-2">
              <Label>Client *</Label>
              <Select value={selectedClient?.id || ""} onValueChange={handleClientChange} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select a client" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map(client => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.companyName ? `${client.companyName} (${client.name})` : client.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Contract Type *</Label>
                <Select name="contractType" value={contractType} onValueChange={(val: string | null) => setContractType(val || 'HOURLY')} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Contract Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="HOURLY">Hourly</SelectItem>
                    <SelectItem value="FIXED_WEEKLY">Fixed Weekly</SelectItem>
                    <SelectItem value="FIXED_BIWEEKLY">Fixed Bi-weekly</SelectItem>
                    <SelectItem value="FIXED_MONTHLY">Fixed Monthly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>Initial Status *</Label>
                <Select name="status" defaultValue="DRAFT" required>
                  <SelectTrigger>
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DRAFT">Draft</SelectItem>
                    <SelectItem value="PENDING">Pending (Sent)</SelectItem>
                    <SelectItem value="PAID">Paid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="startDate">Start Date</Label>
                <Input id="startDate" name="startDate" type="date" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="endDate">End Date</Label>
                <Input id="endDate" name="endDate" type="date" />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="currency">Currency Code</Label>
              <CurrencySelect name="currency" defaultValue="USD" />
            </div>

            {contractType === 'HOURLY' ? (
              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 border rounded-md">
                <div className="grid gap-2">
                  <Label htmlFor="hoursWorked">Custom Work Hours *</Label>
                  <Input id="hoursWorked" name="hoursWorked" type="number" step="0.5" required placeholder="40" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="hourlyRate">Hourly Rate *</Label>
                  <Input id="hourlyRate" name="hourlyRate" type="number" step="0.01" required placeholder="50.00" />
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 p-4 border rounded-md grid gap-2">
                <Label htmlFor="fixedAmount">Contract Amount *</Label>
                <Input
                  id="fixedAmount"
                  name="fixedAmount"
                  type="number"
                  step="0.01"
                  defaultValue={selectedClient?.defaultAmount || ''}
                  required
                  placeholder="2000.00"
                />
              </div>
            )}

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Creating...' : 'Create Invoice'}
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
