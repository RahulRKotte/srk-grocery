import type { RefObject } from "react";
import type { BillOrder } from "@/lib/bill-pdf";

export default function BillDocument({
  order,
  billRef,
}: {
  order: BillOrder;
  billRef: RefObject<HTMLDivElement | null>;
}) {
  const date = new Date(order.createdAt).toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
  });
  const rows = Array.from(
    { length: Math.max(26, order.items.length) },
    (_, index) => order.items[index] ?? null,
  );
  const totalItems = order.items.length;

  return (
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
              <td>{totalItems}</td>
              <td>Total</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
