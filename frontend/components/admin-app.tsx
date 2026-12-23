"use client";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Boxes,
  LogOut,
  PackageCheck,
  RefreshCw,
  Users,
} from "lucide-react";
import PdfBillButton from "@/frontend/components/pdf-bill-button";
type Item = {
  id: number;
  nameEn: string;
  nameTe: string;
  quantity: number;
  unit: string;
  price: number | null;
};
type Order = {
  id: string;
  customerName: string;
  phone: string;
  village: string;
  mode: string;
  notes: string;
  status: string;
  createdAt: string;
  items: Item[];
};
const statuses = ["new", "confirmed", "packed", "completed", "cancelled"];
export default function AdminApp() {
  const [orders, setOrders] = useState<Order[]>([]),
    [loading, setLoading] = useState(true);
  async function load() {
    setLoading(true);
    const response = await fetch("/api/orders", { cache: "no-store" });
    if (response.status === 401) {
      window.location.href = "/admin/login";
      return;
    }
    setOrders(response.ok ? await response.json() : []);
    setLoading(false);
  }
  useEffect(() => {
    load();
  }, []);
  async function save(order: Order) {
    await fetch(`/api/orders/${order.id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        status: order.status,
        prices: order.items.map((item) => ({ id: item.id, price: item.price })),
      }),
    });
    load();
  }
  return (
    <main className="admin">
      <header>
        <a href="/">
          <ArrowLeft />
          కేటలాగ్
        </a>
        <div>
          <p className="eyebrow">SRK యజమాని డెస్క్</p>
          <h1>ఆర్డర్లు / Bills</h1>
        </div>
        <div className="admin-session-actions">
          <a href="/admin/products">
            <Boxes />
            సరుకులు / Products
          </a>
          <a href="/admin/admins">
            <Users />
            అడ్మిన్లు / Admins
          </a>
          <button onClick={load}>
            <RefreshCw />
            రిఫ్రెష్
          </button>
          <form method="post" action="/api/admin/logout">
            <button type="submit">
              <LogOut />
              లాగ్ అవుట్
            </button>
          </form>
        </div>
      </header>
      {loading ? (
        <div className="empty">ఆర్డర్లు లోడ్ అవుతున్నాయి…</div>
      ) : orders.length === 0 ? (
        <div className="empty">
          <PackageCheck />
          <h2>ఆర్డర్లు లేవు</h2>
          <p>కొత్త ఆర్డర్లు ఇక్కడ కనిపిస్తాయి.</p>
        </div>
      ) : (
        <div className="orders">
          {orders.map((order, orderIndex) => (
            <article className="order" key={order.id}>
              <div className="order-head">
                <div>
                  <b>{order.id}</b>
                  <small>
                    {new Date(order.createdAt).toLocaleString("en-IN")}
                  </small>
                </div>
                <select
                  value={order.status}
                  onChange={(event) =>
                    setOrders((value) =>
                      value.map((item, index) =>
                        index === orderIndex
                          ? { ...item, status: event.target.value }
                          : item,
                      ),
                    )
                  }
                >
                  {statuses.map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>
              </div>
              <div className="customer">
                <h2>{order.customerName}</h2>
                <a href={`tel:${order.phone}`}>{order.phone}</a>
                <span>{order.village}</span>
                <em>హోల్‌సేల్</em>
              </div>
              <table>
                <thead>
                  <tr>
                    <th>వస్తువు</th>
                    <th>పరిమాణం</th>
                    <th>ధర ₹</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item, itemIndex) => (
                    <tr key={item.id}>
                      <td>
                        <b>{item.nameTe}</b>
                        <small>{item.nameEn}</small>
                      </td>
                      <td>
                        {item.quantity} {item.unit}
                      </td>
                      <td>
                        <input
                          aria-label={`${item.nameEn} ధర`}
                          type="number"
                          min="0"
                          value={item.price ?? ""}
                          onChange={(event) =>
                            setOrders((value) =>
                              value.map((entry, index) =>
                                index === orderIndex
                                  ? {
                                      ...entry,
                                      items: entry.items.map((row, rowIndex) =>
                                        rowIndex === itemIndex
                                          ? {
                                              ...row,
                                              price:
                                                event.target.value === ""
                                                  ? null
                                                  : Number(event.target.value),
                                            }
                                          : row,
                                      ),
                                    }
                                  : entry,
                              ),
                            )
                          }
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {order.notes && (
                <p className="notes">
                  <b>సూచనలు:</b> {order.notes}
                </p>
              )}
              <div className="order-actions">
                <PdfBillButton order={order} />
                <button className="primary" onClick={() => save(order)}>
                  మార్పులు సేవ్ చేయండి
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
