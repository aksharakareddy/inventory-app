import React, { useState } from "react";
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Customers from "./pages/Customers";
import Orders from "./pages/Orders";

const NAV = [
  { path: "/", label: "Dashboard", svg: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg> },
  { path: "/products", label: "Products", svg: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg> },
  { path: "/customers", label: "Customers", svg: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg> },
  { path: "/orders", label: "Orders", svg: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg> },
];

const PURPLE = "#7c6af7";
const iStyle = { width: "100%", border: "1px solid #e5e7eb", borderRadius: 8, padding: "8px 12px", fontSize: 13, outline: "none", boxSizing: "border-box" };

function SettingsModal({ onClose }) {
  const [s, setS] = useState({ appName: "Inventory App", currency: "₹ INR", threshold: "10" });
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div onClick={e => e.stopPropagation()} style={{ background: "#fff", borderRadius: 20, padding: 28, width: 360, boxShadow: "0 20px 60px rgba(0,0,0,0.2)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h3 style={{ margin: 0, fontWeight: 700 }}>Settings</h3>
          <span onClick={onClose} style={{ cursor: "pointer", fontSize: 20, color: "#888" }}>✕</span>
        </div>
        <div style={{ marginBottom: 14 }}>
          <p style={{ margin: "0 0 4px", fontSize: 12, color: "#888" }}>App Name</p>
          <input style={iStyle} value={s.appName} onChange={e => setS({ ...s, appName: e.target.value })} />
        </div>
        <div style={{ marginBottom: 14 }}>
          <p style={{ margin: "0 0 4px", fontSize: 12, color: "#888" }}>Currency</p>
          <select style={iStyle} value={s.currency} onChange={e => setS({ ...s, currency: e.target.value })}>
            {["₹ INR", "$ USD", "€ EUR", "£ GBP"].map(o => <option key={o}>{o}</option>)}
          </select>
        </div>
        <div style={{ marginBottom: 14 }}>
          <p style={{ margin: "0 0 4px", fontSize: 12, color: "#888" }}>Low Stock Threshold (units)</p>
          <input style={iStyle} type="number" value={s.threshold} onChange={e => setS({ ...s, threshold: e.target.value })} />
        </div>
        <p style={{ margin: "12px 0", fontSize: 12, color: "#aaa" }}>Version 1.0.0</p>
        <button onClick={onClose} style={{ width: "100%", background: PURPLE, color: "#fff", border: "none", borderRadius: 12, padding: 12, fontSize: 14, fontWeight: 600, cursor: "pointer" }}>Save & Close</button>
      </div>
    </div>
  );
}

function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [showSettings, setShowSettings] = useState(false);

  return (
    <>
      <div style={{ width: 72, background: "#1a1a2e", display: "flex", flexDirection: "column", alignItems: "center", paddingTop: 20, gap: 6, minHeight: "100vh", position: "fixed", left: 0, top: 0, zIndex: 100 }}>
        <div style={{ width: 40, height: 40, background: PURPLE, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20 }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="white"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
        </div>
        {NAV.map(n => {
          const active = location.pathname === n.path;
          return (
            <div key={n.path} onClick={() => navigate(n.path)} title={n.label}
              style={{ width: 46, height: 46, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: active ? "#fff" : "#6b7280", background: active ? PURPLE : "transparent", transition: "all 0.2s" }}
              onMouseEnter={e => { if (!active) { e.currentTarget.style.background = "#2a2a4e"; e.currentTarget.style.color = "#fff"; }}}
              onMouseLeave={e => { if (!active) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#6b7280"; }}}>
              {n.svg}
            </div>
          );
        })}
        <div style={{ flex: 1 }} />
        <div onClick={() => setShowSettings(true)} title="Settings"
          style={{ width: 46, height: 46, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#6b7280", marginBottom: 16 }}
          onMouseEnter={e => { e.currentTarget.style.background = "#2a2a4e"; e.currentTarget.style.color = "#fff"; }}
          onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "#6b7280"; }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
        </div>
      </div>
      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div style={{ display: "flex", fontFamily: "'DM Sans', sans-serif", background: "#f4f5f9", minHeight: "100vh" }}>
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
        <Sidebar />
        <div style={{ marginLeft: 72, flex: 1, padding: 28 }}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/products" element={<Products />} />
            <Route path="/customers" element={<Customers />} />
            <Route path="/orders" element={<Orders />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}