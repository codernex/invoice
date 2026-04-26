'use client';

import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { deleteInvoice } from "@/lib/actions";
import { useState } from "react";

export function DeleteButton({ id }: { id: string }) {
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this invoice? This action cannot be undone.")) {
      setLoading(true);
      try {
        await deleteInvoice(id);
      } catch (err) {
        console.error(err);
        alert("Failed to delete invoice");
        setLoading(false);
      }
    }
  };

  return (
    <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-700 hover:bg-red-50 px-2" onClick={handleDelete} disabled={loading} title="Delete Invoice">
      <Trash2 className="h-4 w-4" />
    </Button>
  );
}
