import { useEffect, useState } from "react";
import { collection, doc, onSnapshot, orderBy, query, updateDoc } from "firebase/firestore";
import { db } from "../firebase";

const STATUSES = ["requested", "scheduled", "completed", "cancelled"];

const formatDate = (ts) =>
  ts?.toDate
    ? ts.toDate().toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })
    : "Just now";

export default function Service() {
  const [bookings, setBookings] = useState(null);

  useEffect(() => {
    const q = query(collection(db, "serviceBookings"), orderBy("createdAt", "desc"));
    return onSnapshot(q, (snap) => setBookings(snap.docs.map((d) => ({ id: d.id, ...d.data() }))));
  }, []);

  const setStatus = (id, status) => updateDoc(doc(db, "serviceBookings", id), { status });

  if (!bookings) return <p className="muted">Loading service requests...</p>;

  return (
    <>
      <header className="page-head">
        <div>
          <h2>Service desk</h2>
          <p className="muted">Installation and repair requests from customers.</p>
        </div>
        <span className="live"><i /> Live</span>
      </header>

      {bookings.length === 0 ? (
        <p className="empty">No service requests yet.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Service</th>
                <th>Preferred date</th>
                <th>Address</th>
                <th>Status</th>
                <th>Requested</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td className="strong">
                    {b.customerName}
                    <div className="muted small">{b.customerPhone}</div>
                  </td>
                  <td>
                    {b.serviceType}
                    {b.notes && <div className="muted small">{b.notes}</div>}
                  </td>
                  <td className="small">{b.preferredDate}</td>
                  <td className="small addr">{b.address}</td>
                  <td>
                    <select className={`status ${b.status}`} value={b.status} onChange={(e) => setStatus(b.id, e.target.value)}>
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>
                      ))}
                    </select>
                  </td>
                  <td className="small">{formatDate(b.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
