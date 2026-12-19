import { useEffect, useState } from "react";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { collection, doc, getDoc, onSnapshot, query, where } from "firebase/firestore";
import { auth, db } from "./firebase";
import Orders from "./pages/Orders.jsx";
import Dealers from "./pages/Dealers.jsx";
import Service from "./pages/Service.jsx";
import Icon from "./components/Icon.jsx";

const TABS = [
  { id: "orders", label: "Orders", icon: "orders" },
  { id: "dealers", label: "Dealers", icon: "dealers" },
  { id: "service", label: "Service desk", icon: "service" },
];

// Demo admin account (demo only). Change here if the password changes in Firebase.
const DEMO_EMAIL = "admin@test.com";
const DEMO_PASSWORD = "123456";

function Login({ error }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState("");

  const fillAdminCredentials = () => {
    setLocalError("");
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
  };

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
    <main className="login-screen">
      <section className="login-showcase">
        <div className="showcase-brand">
          <span className="logo">C</span>
          <span>califnco</span>
        </div>
        <div className="showcase-copy">
          <span className="eyebrow">THE OPERATIONS HUB</span>
          <h1>Your business,<br />beautifully in sync.</h1>
          <p>One calm place to manage orders, dealer requests, and customer service.</p>
        </div>
        <div className="showcase-preview" aria-hidden="true">
          <div className="preview-heading">
            <span className="preview-mark"><Icon name="orders" /></span>
            <div><span>Workspace</span><strong>Today at a glance</strong></div>
            <span className="preview-dot" />
          </div>
          <div className="preview-bars"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>
          <div className="preview-legend"><span>Orders</span><span><i /> Live activity</span></div>
        </div>
        <p className="showcase-foot">A little more clarity in every day.</p>
      </section>
      <section className="login-panel">
        <div className="login">
          <div className="login-mobile-brand"><span className="logo">C</span><span>califnco</span></div>
          <div className="login-heading">
            <span className="eyebrow">ADMIN ACCESS</span>
            <h2>Welcome back</h2>
            <p>Sign in to pick up where you left off.</p>
          </div>
          <form className="login-form" onSubmit={submit}>
            <label htmlFor="admin-email">Email address</label>
            <div className="input-wrap">
              <Icon name="email" className="field-icon" />
              <input id="admin-email" type="email" autoComplete="username" placeholder="you@company.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <label htmlFor="admin-password">Password</label>
            <div className="input-wrap">
              <Icon name="lock" className="field-icon" />
              <input id="admin-password" type="password" autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            {(localError || error) && <p className="error">{localError || error}</p>}
            <button className="btn primary login-submit" disabled={busy}>
              {busy ? "Signing in..." : "Sign in to dashboard"}
              {!busy && <Icon name="arrow" />}
            </button>
            <button className="btn demo-login-submit" type="button" onClick={fillAdminCredentials} disabled={busy}>
              <span>Admin access · fill login details</span>
              <Icon name="arrow" />
            </button>
            <p className="demo-disclaimer">Fills the demo admin login. Click Sign in to continue.</p>
          </form>
          <p className="login-security"><Icon name="lock" /> Secure access for Califnco administrators</p>
        </div>
      </section>
    </main>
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
          <span>califnco<small>ADMIN CONSOLE</small></span>
        </div>
        <p className="nav-caption">WORKSPACE</p>
        <nav>
          {TABS.map((t) => (
            <button key={t.id} className={`nav ${tab === t.id ? "active" : ""}`} onClick={() => setTab(t.id)} aria-current={tab === t.id ? "page" : undefined}>
              <span className="nav-label"><Icon name={t.icon} className="nav-icon" />{t.label}</span>
              {t.id === "dealers" && pendingDealers > 0 && <span className="badge">{pendingDealers}</span>}
            </button>
          ))}
        </nav>
        <div className="side-foot">
          <div className="account-card">
            <span className="avatar">{user.email?.[0]?.toUpperCase() || "A"}</span>
            <div className="account-copy"><strong>Administrator</strong><span>{user.email}</span></div>
          </div>
          <button className="logout-btn" onClick={() => signOut(auth)}><Icon name="logout" />Log out</button>
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
          <div><span className="topbar-label">CALIFNCO / OPERATIONS</span><strong>Admin workspace</strong></div>
          <span className="secure-badge"><i /> Secure workspace</span>
        </header>
        {tab === "orders" && <Orders />}
        {tab === "dealers" && <Dealers />}
        {tab === "service" && <Service />}
      </main>
    </div>
  );
}
