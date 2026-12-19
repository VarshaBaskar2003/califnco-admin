import { useEffect, useRef, useState } from "react";
import { collection, doc, onSnapshot, orderBy, query, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import Icon from "../components/Icon.jsx";

const STATUSES = ["placed", "confirmed", "shipped", "delivered", "cancelled"];

const formatDate = (ts) =>
  ts?.toDate
    ? ts.toDate().toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })
    : "Just now";

export default function Orders() {
  const [orders, setOrders] = useState(null);
  const [fresh, setFresh] = useState(new Set());
  const firstLoad = useRef(true);

  useEffect(() => {
    const q = query(collection(db, "orders"), orderBy("createdAt", "desc"));
    return onSnapshot(q, (snap) => {
      setOrders(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      if (firstLoad.current) {
        firstLoad.current = false;
        return;
      }
      // Highlight rows that arrived while the page was open.
      const added = snap.docChanges().filter((c) => c.type === "added").map((c) => c.doc.id);
      if (added.length) {
        setFresh((prev) => new Set([...prev, ...added]));
        setTimeout(() => setFresh((prev) => new Set([...prev].filter((id) => !added.includes(id)))), 6000);
      }
    });
  }, []);

  const setStatus = (id, status) => updateDoc(doc(db, "orders", id), { status });

  if (!orders) return <p className="muted">Loading orders...</p>;

  const revenue = orders.filter((o) => o.status !== "cancelled").reduce((sum, o) => sum + (o.total || 0), 0);
  const open = orders.filter((o) => o.status === "placed").length;

  return (
    <>
      <header className="page-head">
        <div>
          <h2>Orders</h2>
          <p className="muted">New orders appear here as soon as they are placed.</p>
        </div>
        <span className="live"><i /> Live</span>
      </header>

      <div className="stats">
        <article className="stat-card">
          <div className="stat-card-head"><span className="stat-icon orders"><Icon name="orders" /></span><span className="stat-label">ALL ORDERS</span></div>
          <strong className="stat-value">{orders.length}</strong>
          <p>Total orders received</p>
        </article>
        <article className="stat-card">
          <div className="stat-card-head"><span className="stat-icon waiting"><Icon name="clock" /></span><span className="stat-label">NEEDS ATTENTION</span></div>
          <strong className="stat-value">{open}</strong>
          <p>Waiting for confirmation</p>
        </article>
        <article className="stat-card">
          <div className="stat-card-head"><span className="stat-icon revenue"><Icon name="revenue" /></span><span className="stat-label">TOTAL REVENUE</span></div>
          <strong className="stat-value">₹{revenue.toLocaleString("en-IN")}</strong>
          <p>Excluding cancelled orders</p>
        </article>
      </div>

      {orders.length === 0 ? (
        <p className="empty">No orders yet. Place one from the mobile app and it will show up here.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th>Placed</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className={fresh.has(o.id) ? "flash" : ""}>
                  <td className="strong">{o.orderNo || o.id}{o.role === "dealer" && <span className="tag">Dealer</span>}</td>
                  <td>
                    {o.customerName}
                    <div className="muted small">{o.customerPhone}</div>
                    <div className="muted small addr">{o.address?.line}</div>
                  </td>
                  <td>
                    {o.items?.map((i, idx) => (
                      <div key={idx} className="small">{i.qty} x {i.name}</div>
                    ))}
                  </td>
                  <td className="strong">₹{o.total?.toLocaleString("en-IN")}</td>
                  <td className="small">{o.payment?.method === "cod" ? "Pay on delivery" : "Paid online"}</td>
                  <td>
                    <select className={`status ${o.status}`} value={o.status} onChange={(e) => setStatus(o.id, e.target.value)}>
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>
                      ))}
                    </select>
                  </td>
                  <td className="small">{formatDate(o.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
