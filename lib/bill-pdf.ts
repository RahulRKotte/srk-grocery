export type BillItem = {
  id: string | number;
  nameEn: string;
  nameTe: string;
  quantity: number;
  unit: string;
};

export type BillOrder = {
  id: string;
  customerName: string;
  createdAt: string;
  items: BillItem[];
};

export async function billElementToPdf(element: HTMLElement): Promise<Blob> {
  await document.fonts.ready;
  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import("html2canvas"),
    import("jspdf"),
  ]);
  const canvas = await html2canvas(element, {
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
  return pdf.output("blob");
}

export function downloadBillPdf(blob: Blob, orderId: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${orderId}-bill.pdf`;
  link.click();
  URL.revokeObjectURL(url);
}

export async function shareBillPdf(blob: Blob, orderId: string) {
  const file = new File([blob], `${orderId}-bill.pdf`, {
    type: "application/pdf",
  });
  const payload = {
    files: [file],
    title: `${orderId} bill`,
    text: `శ్రీ రామ కిరాణం ఆర్డర్ బిల్లు ${orderId}`,
  };
  if (navigator.canShare?.(payload)) {
    await navigator.share(payload);
    return "shared" as const;
  }
  downloadBillPdf(blob, orderId);
  return "downloaded" as const;
}
