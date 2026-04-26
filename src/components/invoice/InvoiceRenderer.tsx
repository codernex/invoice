'use client';

import { Prisma } from '@/generated/prisma';

type InvoiceWithRelations = Prisma.InvoiceGetPayload<{
  include: {
    client: true;
    user: { include: { globalProfile: true } };
  };
}>;

export function InvoiceRenderer({ invoice }: { invoice: InvoiceWithRelations }) {
  const { client, user, contractType, status } = invoice;
  const globalProfile = user.globalProfile;

  // Resolve "From" info: Prefer client overrides, then global profile
  const fromName = client.fromName || globalProfile?.name || user.name;
  const fromRole = client.fromRole || globalProfile?.role;
  const fromContact = client.fromContact || globalProfile?.contact;
  const fromAddress = client.fromAddress || globalProfile?.address;
  const fromEmail = client.fromEmail || globalProfile?.email;
  
  const currencyCode = invoice.currency || 'USD';
  const currencyFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: currencyCode });

  return (
    <div id="pdf-invoice-wrapper" className="w-[210mm] min-h-[297mm] p-12 mx-auto relative print:w-full print:h-full" style={{ backgroundColor: '#ffffff', color: '#000000' }}>
      {/* Header */}
      <div className="flex justify-between items-start pb-8" style={{ borderBottomWidth: '1px', borderBottomStyle: 'solid', borderColor: '#e2e8f0' }}>
        <div>
          <h1 className="text-4xl font-bold tracking-tight" style={{ color: '#0f172a' }}>INVOICE</h1>
          <p className="text-sm mt-2 font-medium" style={{ color: '#64748b' }}>
            INV-{invoice.id.slice(-6).toUpperCase()}
          </p>
        </div>
        <div className="text-right">
          <h2 className="text-xl font-semibold" style={{ color: '#1e293b' }}>{fromName}</h2>
          {fromRole && <p className="text-sm" style={{ color: '#475569' }}>{fromRole}</p>}
          {fromContact && <p className="text-sm" style={{ color: '#475569' }}>{fromContact}</p>}
          {fromEmail && <p className="text-sm" style={{ color: '#475569' }}>{fromEmail}</p>}
          {fromAddress && <p className="text-sm whitespace-pre-wrap" style={{ color: '#475569' }}>{fromAddress}</p>}
        </div>
      </div>

      {/* Bill To */}
      <div className="mt-8 flex justify-between">
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider mb-2" style={{ color: '#94a3b8' }}>Bill To</h3>
          <p className="font-medium text-lg" style={{ color: '#1e293b' }}>{client.companyName || client.name}</p>
          {client.contactPerson && <p className="text-sm mt-1 font-medium" style={{ color: '#475569' }}>Attn: {client.contactPerson}</p>}
          {client.contactPosition && <p className="text-sm" style={{ color: '#64748b' }}>{client.contactPosition}</p>}
          {client.address && <p className="text-sm mt-1 whitespace-pre-wrap" style={{ color: '#475569' }}>{client.address}</p>}
          {client.email && <p className="text-sm" style={{ color: '#475569' }}>{client.email}</p>}
          {client.mobile && <p className="text-sm" style={{ color: '#475569' }}>{client.mobile}</p>}
        </div>
        <div className="text-right flex flex-col gap-1 items-end">
          <h3 className="text-sm font-semibold uppercase tracking-wider mb-2" style={{ color: '#94a3b8' }}>Details</h3>
          <p className="text-sm" style={{ color: '#000000' }}><span className="font-semibold px-2">Date:</span> {new Date(invoice.createdAt).toLocaleDateString()}</p>
          {invoice.startDate && invoice.endDate && (
             <p className="text-sm" style={{ color: '#000000' }}><span className="font-semibold px-2">Period:</span> 
               {new Date(invoice.startDate).toLocaleDateString()} - {new Date(invoice.endDate).toLocaleDateString()}
             </p>
          )}
          <div className="text-sm flex items-center mt-1" style={{ color: '#000000' }}><span className="font-semibold px-2">Status:</span> 
            <span className="px-2 py-0.5 rounded-full text-xs font-medium uppercase"
              style={{
                backgroundColor: status === 'PAID' ? '#dcfce7' : status === 'OVERDUE' ? '#fee2e2' : '#f1f5f9',
                color: status === 'PAID' ? '#15803d' : status === 'OVERDUE' ? '#b91c1c' : '#334155'
              }}>
              {status}
            </span>
          </div>
        </div>
      </div>

      {/* Line Items */}
      <div className="mt-12">
        <table className="w-full">
          <thead>
            <tr>
              <th className="py-3 text-left text-sm font-semibold uppercase" style={{ color: '#475569', borderBottomWidth: '2px', borderBottomStyle: 'solid', borderColor: '#e2e8f0' }}>Description</th>
              <th className="py-3 text-right text-sm font-semibold uppercase" style={{ color: '#475569', borderBottomWidth: '2px', borderBottomStyle: 'solid', borderColor: '#e2e8f0' }}>Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="py-4" style={{ borderBottomWidth: '1px', borderBottomStyle: 'solid', borderColor: '#f1f5f9' }}>
                <p className="font-medium" style={{ color: '#1e293b' }}>
                  {contractType === 'HOURLY' ? 'Hourly Services Rendered' : 'Fixed Contract Payment'}
                </p>
                {contractType === 'HOURLY' && (
                  <p className="text-sm mt-1" style={{ color: '#64748b' }}>
                    {invoice.hoursWorked} hours @ {currencyFormatter.format(invoice.hourlyRate || 0)}/hr
                  </p>
                )}
              </td>
              <td className="py-4 text-right font-medium" style={{ color: '#1e293b', borderBottomWidth: '1px', borderBottomStyle: 'solid', borderColor: '#f1f5f9' }}>
                {currencyFormatter.format(invoice.totalAmount)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="mt-8 flex justify-end">
        <div className="w-1/2 rounded-lg p-6" style={{ backgroundColor: '#f8fafc' }}>
          <div className="flex justify-between font-bold text-xl pt-4" style={{ color: '#0f172a', borderTopWidth: '2px', borderTopStyle: 'solid', borderColor: '#e2e8f0' }}>
            <span>Total Due</span>
            <span>{currencyFormatter.format(invoice.totalAmount)}</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="absolute bottom-12 left-12 right-12 text-center text-sm font-medium pt-8" style={{ color: '#94a3b8', borderTopWidth: '1px', borderTopStyle: 'solid', borderColor: '#e2e8f0' }}>
        Thank you for your business.
      </div>
    </div>
  );
}
