import { eq } from "drizzle-orm";
import { notFound, redirect } from "next/navigation";
import PrintControls from "@/components/print-controls";
import { getDb } from "@/db";
import { orderItems, orders } from "@/db/schema";
import { isAdmin } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function BillPrintPage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) redirect("/admin/login");
  const { id } = await params;
  const db = getDb();
  const [order] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  if (!order) notFound();
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
  const date = new Date(order.createdAt).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" });

  return (
    <main className="bill-page">
      <PrintControls />
      <article className="bill-sheet" aria-label={`Bill for ${order.customerName}`}>
        <header className="bill-head">
          <span aria-hidden="true" /><h1>{order.customerName}</h1><time dateTime={order.createdAt}>{date}</time>
        </header>
        <table className="bill-table">
          <thead><tr><th>ధర</th><th>పరిమాణం</th><th>వస్తువు</th></tr></thead>
          <tbody>{items.map((item) => (
            <tr key={item.id}>
              <td className="bill-price" aria-label="Price left blank">&nbsp;</td>
              <td>{item.quantity} {item.unit}</td>
              <td><strong>{item.nameTe}</strong><small>{item.nameEn}</small></td>
            </tr>
          ))}</tbody>
        </table>
        <footer className="bill-total"><strong>మొత్తం / Total</strong><span>₹ __________</span></footer>
      </article>
    </main>
  );
}
