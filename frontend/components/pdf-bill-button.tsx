"use client";

import { useRef, useState } from "react";
import { Download, LoaderCircle } from "lucide-react";
import BillDocument from "@/frontend/components/bill-document";
import {
  billElementToPdf,
  downloadBillPdf,
  type BillOrder,
} from "@/lib/bill-pdf";

export default function PdfBillButton({ order }: { order: BillOrder }) {
  const billRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  async function downloadPdf() {
    if (!billRef.current || downloading) return;
    setDownloading(true);
    try {
      const blob = await billElementToPdf(billRef.current);
      downloadBillPdf(blob, order.id);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <>
      <button
        className="print-link"
        type="button"
        onClick={downloadPdf}
        disabled={downloading}
      >
        {downloading ? <LoaderCircle className="pdf-spinner" /> : <Download />}
        {downloading ? "PDF తయారవుతోంది…" : "PDF డౌన్‌లోడ్"}
      </button>
      <BillDocument order={order} billRef={billRef} />
    </>
  );
}
