'use client';

import { getInvoice, updateInvoiceStatus, sendInvoiceEmail, deleteInvoice } from "@/lib/actions";
import { InvoiceRenderer } from "@/components/invoice/InvoiceRenderer";
import { Button } from "@/components/ui/button";
import { useEffect, useState, useRef } from "react";
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { ArrowLeft, Download, Send, CheckCircle, Loader2, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from 'next/navigation';
import { Skeleton } from "@/components/ui/skeleton";

export default function InvoicePage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const [invoice, setInvoice] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [sendingEmail, setSendingEmail] = useState(false);
  const invoiceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getInvoice(id).then(data => {
      setInvoice(data);
      setLoading(false);
    });
  }, [id]);

  if (loading) return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-10 w-48" />
        <div className="flex gap-2">
          <Skeleton className="h-10 w-32" />
          <Skeleton className="h-10 w-32" />
        </div>
      </div>
      <Skeleton className="h-[800px] w-full rounded-lg" />
    </div>
  );
  if (!invoice) return <div>Invoice not found.</div>;

  const createPdfInstance = async () => {
    const element = invoiceRef.current;
    if (!element) return null;

    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        onclone: (document) => {
          // html2canvas clones the DOM into an iframe to capture it.
          // Because Tailwind CSS v4 bases its variables and resets on oklch(),
          // we must neutralize all global color values inside the cloned document.
          // Since we migrated InvoiceRenderer strictly to inline styles above, those explicit Hex lines will be completely preserved!
          const style = document.createElement('style');
          style.innerHTML = `
            * {
              border-color: transparent !important;
              outline-color: transparent !important;
              background-color: transparent !important;
              text-decoration-color: transparent !important;
              box-shadow: none !important;
            }
          `;
          document.body.appendChild(style);
        }
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      return pdf;
    } catch (error) {
      console.error("Could not generate PDF", error);
      return null;
    }
  };

  const downloadPDF = async () => {
    const pdf = await createPdfInstance();
    if (pdf) {
      pdf.save(`invoice-${invoice.id.slice(-6)}.pdf`);
    }
  };

  const markAsPaid = async () => {
    await updateInvoiceStatus(id, 'PAID');
    setInvoice({ ...invoice, status: 'PAID' });
  };

  const handleEmailInvoice = async () => {
    setSendingEmail(true);
    try {
      const pdf = await createPdfInstance();
      if (!pdf) throw new Error("Could not generate PDF");
      const pdfDataUri = pdf.output('datauristring');

      await sendInvoiceEmail(id, pdfDataUri);
      setInvoice({ ...invoice, status: 'PENDING' });
      alert("Invoice emailed successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to send email");
    } finally {
      setSendingEmail(false);
    }
  };

  const handleDeleteInvoice = async () => {
    if (window.confirm("Are you sure you want to delete this invoice? This action cannot be undone.")) {
      try {
        await deleteInvoice(id);
        router.push("/invoices");
      } catch (err) {
        console.error(err);
        alert("Failed to delete invoice");
      }
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/invoices">
            <Button variant="outline" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
          </Link>
          <h1 className="text-3xl font-bold tracking-tight">Invoice Details</h1>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={downloadPDF}>
            <Download className="mr-2 h-4 w-4" /> Download PDF
          </Button>
          <Button variant="outline" onClick={handleEmailInvoice} disabled={sendingEmail}>
            {sendingEmail ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
            {sendingEmail ? "Sending..." : "Email Invoice"}
          </Button>
          {invoice.status !== 'PAID' && (
            <Button onClick={markAsPaid} className="bg-green-600 hover:bg-green-700">
              <CheckCircle className="mr-2 h-4 w-4" /> Mark as Paid
            </Button>
          )}
          <Button variant="destructive" onClick={handleDeleteInvoice}>
            <Trash2 className="mr-2 h-4 w-4" /> Delete
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto p-4 bg-slate-200 rounded-lg flex justify-center shadow-inner">
        <div ref={invoiceRef}>
          <InvoiceRenderer invoice={invoice} />
        </div>
      </div>
    </div>
  );
}
