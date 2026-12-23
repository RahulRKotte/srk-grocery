import { eq } from "drizzle-orm";
import { notFound, redirect } from "next/navigation";
import PrintControls from "@/frontend/components/print-controls";
import { getDb } from "@/backend/db";
import { orderItems, orders } from "@/backend/db/schema";
import { isAdmin } from "@/backend/auth/admin-auth";

export const dynamic = "force-dynamic";

export default async function BillPrintPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!(await isAdmin())) redirect("/admin/login");
  const { id } = await params;
  const db = getDb();
  const [order] = await db
    .select()
    .from(orders)
    .where(eq(orders.id, id))
    .limit(1);
  if (!order) notFound();
  const items = await db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, order.id));
  const date = new Date(order.createdAt).toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
  });

  const referenceRows = Array.from(
    { length: Math.max(26, items.length) },
    (_, index) => items[index] ?? null,
  );
  const totalQuantity = items.reduce((total, item) => total + item.quantity, 0);

  return (
    <main className="bill-page">
      <PrintControls />
      <article
        className="bill-sheet"
        aria-label={`Bill for ${order.customerName}`}
      >
        <header className="bill-head">
          <time dateTime={order.createdAt}>{date}</time>
          <h1>{order.customerName}</h1>
          <span aria-hidden="true" />
        </header>
        <table className="bill-table">
          <tbody>
            {referenceRows.map((item, index) => (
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
      </article>
    </main>
  );
}
