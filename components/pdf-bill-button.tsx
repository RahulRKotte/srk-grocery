"use client";

import { useRef, useState } from "react";
import { Download, LoaderCircle } from "lucide-react";

type BillOrder = {
  id: string;
  customerName: string;
  createdAt: string;
  items: Array<{
    id: number;
    nameEn: string;
    nameTe: string;
    quantity: number;
    unit: string;
  }>;
};

export default function PdfBillButton({ order }: { order: BillOrder }) {
  const billRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  async function downloadPdf() {
    if (!billRef.current || downloading) return;
    setDownloading(true);
    try {
      await document.fonts.ready;
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import("html2canvas"),
        import("jspdf"),
      ]);
      const canvas = await html2canvas(billRef.current, {
        backgroundColor: "#ffffff",
        scale: 2,
        useCORS: true,
      });
      const pageWidth = 80;
      const imageWidth = 70;
      const imageHeight = (canvas.height * imageWidth) / canvas.width;
      const pageHeight = Math.max(110, imageHeight + 10);
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: [pageWidth, pageHeight],
      });
      pdf.addImage(canvas.toDataURL("image/png"), "PNG", 5, 5, imageWidth, imageHeight);
      pdf.save(`${order.id}-bill.pdf`);
    } finally {
      setDownloading(false);
    }
  }

  const date = new Date(order.createdAt).toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
  });

  return (
    <>
      <button className="print-link" type="button" onClick={downloadPdf} disabled={downloading}>
        {downloading ? <LoaderCircle className="pdf-spinner" /> : <Download />}
        {downloading ? "PDF తయారవుతోంది…" : "PDF డౌన్‌లోడ్"}
      </button>
      <div className="pdf-capture-wrap" aria-hidden="true">
        <div className="pdf-bill" ref={billRef}>
          <header className="bill-head">
            <span /><h1>{order.customerName}</h1><time>{date}</time>
          </header>
          <table className="bill-table">
            <thead><tr><th>ధర</th><th>పరిమాణం</th><th>వస్తువు</th></tr></thead>
            <tbody>{order.items.map((item) => (
              <tr key={item.id}>
                <td>&nbsp;</td>
                <td>{item.quantity} {item.unit}</td>
                <td><strong>{item.nameTe}</strong><small>{item.nameEn}</small></td>
              </tr>
            ))}</tbody>
          </table>
          <footer className="bill-total"><strong>మొత్తం / Total</strong><span>₹ __________</span></footer>
        </div>
      </div>
    </>
  );
}
