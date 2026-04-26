import { getInvoices } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import Link from 'next/link';
import { DeleteButton } from "./DeleteButton";

export default async function InvoicesPage() {
  const invoices = await getInvoices();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Invoices</h1>
        <Link href="/invoices/new">
          <Button>Create Invoice</Button>
        </Link>
      </div>

      <div className="rounded-md border bg-white">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="px-4 py-3 font-medium">Invoice ID</th>
              <th className="px-4 py-3 font-medium">Client</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Total</th>
              <th className="px-4 py-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((inv) => (
              <tr key={inv.id} className="border-b last:border-0 hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3 font-medium">INV-{inv.id.slice(-6).toUpperCase()}</td>
                <td className="px-4 py-3 text-slate-700">{inv.client.name}</td>
                <td className="px-4 py-3 text-slate-500">{inv.contractType}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    inv.status === 'PAID' ? 'bg-green-100 text-green-700' :
                    inv.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' :
                    inv.status === 'OVERDUE' ? 'bg-red-100 text-red-700' :
                    'bg-slate-100 text-slate-700'
                  }`}>
                    {inv.status}
                  </span>
                </td>
                <td className="px-4 py-3 font-medium">${inv.totalAmount.toFixed(2)}</td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Link href={`/invoices/${inv.id}`}>
                      <Button variant="outline" size="sm">View</Button>
                    </Link>
                    <DeleteButton id={inv.id} />
                  </div>
                </td>
              </tr>
            ))}
            {invoices.length === 0 && (
              <tr>
                <td colSpan={6} className="h-24 text-center text-slate-500">
                  No invoices found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
