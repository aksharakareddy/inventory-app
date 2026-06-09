import React, { useEffect, useState } from "react";
import { getProducts, createProduct, updateProduct, deleteProduct } from "../api";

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

export default function Products() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ name: "", sku: "", price: "", stock: "" });
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => { fetchProducts(); }, []);

  const showToast = (msg, type = "success") => setToast({ msg, type });

  const fetchProducts = async () => {
    setLoading(true);
    try { const r = await getProducts(); setProducts(r.data); }
    catch { showToast("Failed to load products", "error"); }
    finally { setLoading(false); }
  };

  const handleSubmit = async () => {
    if (!form.name || !form.sku || !form.price || !form.stock) return showToast("All fields required", "error");
    try {
      if (editId) { await updateProduct(editId, form); setEditId(null); showToast("Product updated"); }
      else { await createProduct(form); showToast("Product added"); }
      setForm({ name: "", sku: "", price: "", stock: "" });
      fetchProducts();
    } catch (e) { showToast(e.response?.data?.detail || "Operation failed", "error"); }
  };

  const handleEdit = (p) => { setForm({ name: p.name, sku: p.sku, price: p.price, stock: p.stock }); setEditId(p.id); };
  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try { await deleteProduct(id); fetchProducts(); showToast("Product deleted"); }
    catch { showToast("Delete failed", "error"); }
  };

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sku.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      <div style={{ marginBottom: 24 }}>
        <h2 style={{ margin: 0, fontWeight: 700, fontSize: 22 }}>Inventory Management</h2>
        <p style={{ margin: 0, color: "#888", fontSize: 13 }}>Manage your product catalog and stock levels</p>
      </div>

      {/* Stat Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 24 }}>
        {[
          { label: "Total Products", value: products.length, color: PURPLE },
          { label: "Low Stock", value: products.filter(p => p.stock < 10).length, color: "#f87171" },
          { label: "In Stock", value: products.filter(p => p.stock >= 10).length, color: "#4ade80" },
        ].map((s, i) => (
          <div key={i} style={{ ...card, borderTop: `3px solid ${s.color}` }}>
            <p style={{ margin: 0, fontSize: 12, color: "#888" }}>{s.label}</p>
            <h3 style={{ margin: "4px 0 0", color: s.color, fontWeight: 700 }}>{s.value}</h3>
          </div>
        ))}
      </div>

      {/* Form */}
      <div style={{ ...card, marginBottom: 20 }}>
        <h6 style={{ margin: "0 0 14px", fontWeight: 600 }}>{editId ? "Edit Product" : "Add New Product"}</h6>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr auto", gap: 10 }}>
          {[
            { ph: "Product Name", key: "name" },
            { ph: "SKU", key: "sku" },
            { ph: "Price (₹)", key: "price", type: "number" },
            { ph: "Stock", key: "stock", type: "number" },
          ].map(f => (
            <input key={f.key} type={f.type || "text"} placeholder={f.ph} value={form[f.key]}
              onChange={e => setForm({ ...form, [f.key]: e.target.value })}
              style={{ border: "1px solid #e5e7eb", borderRadius: 10, padding: "10px 14px", fontSize: 13, outline: "none" }} />
          ))}
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={handleSubmit} style={{ background: PURPLE, color: "#fff", border: "none", borderRadius: 10, padding: "10px 18px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
              {editId ? "Update" : "Add"}
            </button>
            {editId && (
              <button onClick={() => { setEditId(null); setForm({ name: "", sku: "", price: "", stock: "" }); }}
                style={{ background: "#f3f4f6", border: "none", borderRadius: 10, padding: "10px 14px", fontSize: 13, cursor: "pointer" }}>✕</button>
            )}
          </div>
        </div>
      </div>

      {/* Table */}
      <div style={card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h6 style={{ margin: 0, fontWeight: 600 }}>Product List</h6>
          <input placeholder="Search name or SKU…" value={search} onChange={e => setSearch(e.target.value)}
            style={{ border: "1px solid #e5e7eb", borderRadius: 10, padding: "8px 14px", fontSize: 13, width: 220, outline: "none" }} />
        </div>
        {loading ? <p style={{ color: "#aaa", textAlign: "center" }}>Loading…</p> : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #f0f0f0" }}>
                {["Item", "SKU", "Price", "Stock", "Status", "Actions"].map(h => (
                  <th key={h} style={{ padding: "8px 12px", textAlign: "left", color: "#888", fontWeight: 500 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(p => (
                <tr key={p.id} style={{ borderBottom: "1px solid #f5f5f5" }}>
                  <td style={{ padding: "12px", fontWeight: 500 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 36, height: 36, background: "#f0eeff", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>📦</div>
                      {p.name}
                    </div>
                  </td>
                  <td style={{ padding: "12px" }}><span style={{ background: "#f3f4f6", borderRadius: 6, padding: "3px 8px", fontSize: 12 }}>{p.sku}</span></td>
                  <td style={{ padding: "12px", fontWeight: 600 }}>₹{parseFloat(p.price).toFixed(2)}</td>
                  <td style={{ padding: "12px" }}>{p.stock}</td>
                  <td style={{ padding: "12px" }}>
                    <span style={{
                      background: p.stock < 10 ? "#fee2e2" : "#f0fdf4",
                      color: p.stock < 10 ? "#dc2626" : "#16a34a",
                      borderRadius: 20, padding: "4px 12px", fontSize: 11, fontWeight: 600
                    }}>{p.stock < 10 ? "Low Stock" : "In Stock"}</span>
                  </td>
                  <td style={{ padding: "12px" }}>
                    <button onClick={() => handleEdit(p)} style={{ background: "#f0eeff", color: PURPLE, border: "none", borderRadius: 8, padding: "6px 12px", fontSize: 12, cursor: "pointer", marginRight: 6 }}>Edit</button>
                    <button onClick={() => handleDelete(p.id)} style={{ background: "#fee2e2", color: "#dc2626", border: "none", borderRadius: 8, padding: "6px 12px", fontSize: 12, cursor: "pointer" }}>Delete</button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && <tr><td colSpan={6} style={{ textAlign: "center", padding: 24, color: "#aaa" }}>No products found</td></tr>}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
