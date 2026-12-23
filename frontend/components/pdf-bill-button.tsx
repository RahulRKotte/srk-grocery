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
      const pageWidth = 216;
      const imageWidth = 216;
      const imageHeight = (canvas.height * imageWidth) / canvas.width;
      const pageHeight = Math.max(279, imageHeight);
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: [pageWidth, pageHeight],
      });
      pdf.addImage(
        canvas.toDataURL("image/png"),
        "PNG",
        0,
        0,
        imageWidth,
        imageHeight,
      );
      pdf.save(`${order.id}-bill.pdf`);
    } finally {
      setDownloading(false);
    }
  }

  const date = new Date(order.createdAt).toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
  });
  const rows = Array.from(
    { length: Math.max(26, order.items.length) },
    (_, index) => order.items[index] ?? null,
  );
  const totalQuantity = order.items.reduce(
    (total, item) => total + item.quantity,
    0,
  );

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
      <div className="pdf-capture-wrap" aria-hidden="true">
        <div className="pdf-bill" ref={billRef}>
          <header className="bill-head">
            <time>{date}</time>
            <h1>{order.customerName}</h1>
            <span />
          </header>
          <table className="bill-table">
            <tbody>
              {rows.map((item, index) => (
                <tr key={item?.id ?? `blank-${index}`}>
                  <td>{item ? `${item.quantity} ${item.unit}` : "\u00a0"}</td>
                  <td>
                    {item && (
                      <>
                        <strong>{item.nameTe}</strong>
                        <small>{item.nameEn}</small>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td>{totalQuantity}</td>
                <td>Total</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </>
  );
}
