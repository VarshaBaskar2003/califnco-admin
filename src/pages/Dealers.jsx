import { useEffect, useState } from "react";
import { collection, doc, onSnapshot, query, updateDoc, where } from "firebase/firestore";
import { db } from "../firebase";

const ORDER = { pending: 0, approved: 1, rejected: 2 };

export default function Dealers() {
  const [dealers, setDealers] = useState(null);

  useEffect(() => {
    const q = query(collection(db, "users"), where("role", "==", "dealer"));
    return onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => (ORDER[a.dealerStatus] ?? 9) - (ORDER[b.dealerStatus] ?? 9));
      setDealers(list);
    });
  }, []);

  const setStatus = (id, dealerStatus) => updateDoc(doc(db, "users", id), { dealerStatus });

  if (!dealers) return <p className="muted">Loading dealers...</p>;

  return (
    <>
      <header className="page-head">
        <div>
          <h2>Dealers</h2>
          <p className="muted">Approved dealers can log in and see wholesale prices.</p>
        </div>
      </header>

      {dealers.length === 0 ? (
        <p className="empty">No dealer requests yet. Sign up as a dealer in the mobile app to test this.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {dealers.map((d) => (
                <tr key={d.id}>
                  <td className="strong">{d.name}</td>
                  <td>{d.email}</td>
                  <td><span className={`pill ${d.dealerStatus}`}>{d.dealerStatus}</span></td>
                  <td className="actions">
                    {d.dealerStatus !== "approved" && (
                      <button className="btn primary" onClick={() => setStatus(d.id, "approved")}>Approve</button>
                    )}
                    {d.dealerStatus !== "rejected" && (
                      <button className="btn danger" onClick={() => setStatus(d.id, "rejected")}>Reject</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
