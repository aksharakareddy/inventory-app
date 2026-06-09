import React, { useEffect, useState } from "react";
import { getCustomers, createCustomer, updateCustomer, deleteCustomer } from "../api";

const PURPLE = "#7c6af7";
const card = { background: "#fff", borderRadius: 16, padding: 20, boxShadow: "0 2px 12px rgba(0,0,0,0.06)" };

function Toast({ msg, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, []);
  return (
    <div style={{
      position: "fixed", bottom: 24, right: 24, zIndex: 999,
      background: type === "error" ? "#fee2e2" : "#f0fdf4",
      color: type === "error" ? "#dc2626" : "#16a34a",
      border: `1px solid ${type === "error" ? "#fca5a5" : "#86efac"}`,
      borderRadius: 12, padding: "12px 20px", fontSize: 13, fontWeight: 500,
      boxShadow: "0 4px 20px rgba(0,0,0,0.1)"
    }}>{msg}</div>
  );
}

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState({ name: "", email: "" });
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => { fetch(); }, []);

  const showToast = (msg, type = "success") => setToast({ msg, type });

  const fetch = async () => {
    setLoading(true);
    try { const r = await getCustomers(); setCustomers(r.data); }
    catch { showToast("Failed to load", "error"); }
    finally { setLoading(false); }
  };

  const handleSubmit = async () => {
    if (!form.name.trim()) return showToast("Name required", "error");
    if (!/\S+@\S+\.\S+/.test(form.email)) return showToast("Valid email required", "error");
    try {
      if (editId) { await updateCustomer(editId, form); setEditId(null); showToast("Customer updated"); }
      else { await createCustomer(form); showToast("Customer added"); }
      setForm({ name: "", email: "" });
      fetch();
    } catch (e) { showToast(e.response?.data?.detail || "Failed", "error"); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete customer?")) return;
    try { await deleteCustomer(id); fetch(); showToast("Deleted"); }
    catch { showToast("Delete failed", "error"); }
  };

  const filtered = customers.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase())
  );

  const initials = (name) => name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
  const avatarColor = (id) => ["#7c6af7","#4ade80","#f87171","#fbbf24","#22d3ee"][id % 5];

  return (
    <div>
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      <div style={{ marginBottom: 24 }}>
        <h2 style={{ margin: 0, fontWeight: 700, fontSize: 22 }}>Customer Management</h2>
        <p style={{ margin: 0, color: "#888", fontSize: 13 }}>Manage registered customers</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16, marginBottom: 24 }}>
        {[
          { label: "Total Customers", value: customers.length, color: PURPLE },
          { label: "Active", value: customers.length, color: "#4ade80" },
        ].map((s, i) => (
          <div key={i} style={{ ...card, borderTop: `3px solid ${s.color}` }}>
            <p style={{ margin: 0, fontSize: 12, color: "#888" }}>{s.label}</p>
            <h3 style={{ margin: "4px 0 0", color: s.color, fontWeight: 700 }}>{s.value}</h3>
          </div>
        ))}
      </div>

      <div style={{ ...card, marginBottom: 20 }}>
        <h6 style={{ margin: "0 0 14px", fontWeight: 600 }}>{editId ? "Edit Customer" : "Add New Customer"}</h6>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 10 }}>
          <input placeholder="Full Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
            style={{ border: "1px solid #e5e7eb", borderRadius: 10, padding: "10px 14px", fontSize: 13, outline: "none" }} />
          <input placeholder="Email Address" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
            style={{ border: "1px solid #e5e7eb", borderRadius: 10, padding: "10px 14px", fontSize: 13, outline: "none" }} />
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={handleSubmit} style={{ background: PURPLE, color: "#fff", border: "none", borderRadius: 10, padding: "10px 18px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
              {editId ? "Update" : "Add"}
            </button>
            {editId && <button onClick={() => { setEditId(null); setForm({ name: "", email: "" }); }}
              style={{ background: "#f3f4f6", border: "none", borderRadius: 10, padding: "10px 14px", fontSize: 13, cursor: "pointer" }}>✕</button>}
          </div>
        </div>
      </div>

      <div style={card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h6 style={{ margin: 0, fontWeight: 600 }}>Customer List</h6>
          <input placeholder="Search…" value={search} onChange={e => setSearch(e.target.value)}
            style={{ border: "1px solid #e5e7eb", borderRadius: 10, padding: "8px 14px", fontSize: 13, width: 220, outline: "none" }} />
        </div>
        {loading ? <p style={{ color: "#aaa", textAlign: "center" }}>Loading…</p> : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #f0f0f0" }}>
                {["Customer", "Email", "Actions"].map(h => (
                  <th key={h} style={{ padding: "8px 12px", textAlign: "left", color: "#888", fontWeight: 500 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => (
                <tr key={c.id} style={{ borderBottom: "1px solid #f5f5f5" }}>
                  <td style={{ padding: "12px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 36, height: 36, borderRadius: "50%", background: avatarColor(c.id), display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 13 }}>
                        {initials(c.name)}
                      </div>
                      <span style={{ fontWeight: 500 }}>{c.name}</span>
                    </div>
                  </td>
                  <td style={{ padding: "12px", color: "#555" }}>{c.email}</td>
                  <td style={{ padding: "12px" }}>
                    <button onClick={() => { setForm({ name: c.name, email: c.email }); setEditId(c.id); }}
                      style={{ background: "#f0eeff", color: PURPLE, border: "none", borderRadius: 8, padding: "6px 12px", fontSize: 12, cursor: "pointer", marginRight: 6 }}>Edit</button>
                    <button onClick={() => handleDelete(c.id)}
                      style={{ background: "#fee2e2", color: "#dc2626", border: "none", borderRadius: 8, padding: "6px 12px", fontSize: 12, cursor: "pointer" }}>Delete</button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={3} style={{ textAlign: "center", padding: 24, color: "#aaa" }}>No customers found</td></tr>}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
