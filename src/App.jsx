import { useEffect, useState } from "react";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { collection, doc, getDoc, onSnapshot, query, where } from "firebase/firestore";
import { auth, db } from "./firebase";
import Orders from "./pages/Orders.jsx";
import Dealers from "./pages/Dealers.jsx";
import Service from "./pages/Service.jsx";

const TABS = [
  { id: "orders", label: "Orders" },
  { id: "dealers", label: "Dealers" },
  { id: "service", label: "Service desk" },
];

function Login({ error }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setLocalError("");
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch {
      setLocalError("Incorrect email or password.");
    }
    setBusy(false);
  };

  return (
    <div className="login-wrap">
      <form className="login" onSubmit={submit}>
        <h1>Califnco Admin</h1>
        <p className="muted">Sign in with your admin account.</p>
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {(localError || error) && <p className="error">{localError || error}</p>}
        <button className="btn primary" disabled={busy}>{busy ? "Signing in..." : "Sign in"}</button>
      </form>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(undefined);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("orders");
  const [pendingDealers, setPendingDealers] = useState(0);

  useEffect(
    () =>
      onAuthStateChanged(auth, async (u) => {
        if (!u) return setUser(null);
        const snap = await getDoc(doc(db, "users", u.uid));
        if (snap.data()?.role === "admin") {
          setError("");
          setUser(u);
        } else {
          setError("This account does not have admin access.");
          await signOut(auth);
          setUser(null);
        }
      }),
    []
  );

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, "users"), where("role", "==", "dealer"));
    return onSnapshot(q, (snap) =>
      setPendingDealers(snap.docs.filter((d) => d.data().dealerStatus === "pending").length)
    );
  }, [user]);

  if (user === undefined) return <div className="center muted">Loading...</div>;
  if (!user) return <Login error={error} />;

  return (
    <div className="shell">
      <aside className="side">
        <div className="brand">
          <span className="logo">C</span>
          <span>Califnco</span>
        </div>
        <nav>
          {TABS.map((t) => (
            <button key={t.id} className={`nav ${tab === t.id ? "active" : ""}`} onClick={() => setTab(t.id)}>
              {t.label}
              {t.id === "dealers" && pendingDealers > 0 && <span className="badge">{pendingDealers}</span>}
            </button>
          ))}
        </nav>
        <div className="side-foot">
          <p className="muted small">{user.email}</p>
          <button className="btn" onClick={() => signOut(auth)}>Log out</button>
        </div>
      </aside>
      <main className="main">
        {tab === "orders" && <Orders />}
        {tab === "dealers" && <Dealers />}
        {tab === "service" && <Service />}
      </main>
    </div>
  );
}
