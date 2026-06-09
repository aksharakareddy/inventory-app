import React, { useEffect, useState } from "react";
import { getOrders, createOrder, deleteOrder, getProducts, getCustomers } from "../api";

const PURPLE = "#7c6af7";
const card = { background: "#fff", borderRadius: 16, padding: 20, boxShadow: "0 2px 12px rgba(0,0,0,0.06)" };

function Toast({ msg, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, []);
  return (
    <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 999, background: type === "error" ? "#fee2e2" : "#f0fdf4", color: type === "error" ? "#dc2626" : "#16a34a", border: `1px solid ${type === "error" ? "#fca5a5" : "#86efac"}`, borderRadius: 12, padding: "12px 20px", fontSize: 13, fontWeight: 500, boxShadow: "0 4px 20px rgba(0,0,0,0.1)" }}>{msg}</div>
  );
}

// Searchable product selector
function ProductSearch({ products, value, onChange }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const selected = products.find(p => p.id === parseInt(value));

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(q.toLowerCase()) ||
    p.sku?.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div style={{ position: "relative" }}>
      <input
        placeholder={selected ? `${selected.name} (Stock: ${selected.stock})` : "Search product…"}
        value={open ? q : selected ? `${selected.name} (Stock: ${selected.stock})` : ""}
        onChange={e => { setQ(e.target.value); setOpen(true); onChange(""); }}
        onFocus={() => { setQ(""); setOpen(true); }}
        onBlur={() => setTimeout(() => setOpen(false), 200)}
        style={{ width: "100%", border: "1px solid #e5e7eb", borderRadius: 10, padding: "10px 14px", fontSize: 13, outline: "none", boxSizing: "border-box", background: selected && !open ? "#f0eeff" : "#fff" }}
      />
      {open && (
        <div style={{ position: "absolute", zIndex: 999, background: "#fff", border: "1px solid #e5e7eb", width: "100%", maxHeight: 200, overflowY: "auto", borderRadius: 10, boxShadow: "0 4px 20px rgba(0,0,0,0.1)", top: "calc(100% + 4px)" }}>
          {filtered.length === 0 && <div style={{ padding: "10px 14px", fontSize: 13, color: "#aaa" }}>No products found</div>}
          {filtered.map(p => (
            <div key={p.id} onMouseDown={() => { onChange(p.id); setQ(""); setOpen(false); }}
              style={{ padding: "10px 14px", cursor: "pointer", fontSize: 13, display: "flex", justifyContent: "space-between" }}
              onMouseEnter={e => e.currentTarget.style.background = "#f0eeff"}
              onMouseLeave={e => e.currentTarget.style.background = "#fff"}>
              <span>{p.stock < 10 ? "⚠ " : ""}{p.name} <span style={{ color: "#aaa", fontSize: 11 }}>({p.sku})</span></span>
              <span style={{ color: p.stock < 10 ? "#dc2626" : "#16a34a", fontWeight: 600, fontSize: 12 }}>Stock: {p.stock} · ₹{p.price}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [customerId, setCustomerId] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");
  const [showDrop, setShowDrop] = useState(false);
  const [items, setItems] = useState([{ product_id: "", quantity: "" }]);
  const [search, setSearch] = useState("");
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => { loadData(); }, []);
  const showToast = (msg, type = "success") => setToast({ msg, type });

  const loadData = async () => {
    setLoading(true);
    try {
      const [o, p, c] = await Promise.all([getOrders(), getProducts(), getCustomers()]);
      setOrders(o.data); setProducts(p.data); setCustomers(c.data);
    } catch { showToast("Failed to load", "error"); }
    finally { setLoading(false); }
  };

  const calcTotal = () => items.reduce((sum, item) => {
    const p = products.find(p => p.id === parseInt(item.product_id));
    return sum + (p ? p.price * Number(item.quantity || 0) : 0);
  }, 0);

  const handleSubmit = async () => {
    if (!customerId) return showToast("Select a customer", "error");
    for (let item of items) {
      if (!item.product_id || !item.quantity) return showToast("Complete all item fields", "error");
      const p = products.find(p => p.id === parseInt(item.product_id));
      if (p && Number(item.quantity) > p.stock) return showToast(`Only ${p.stock} units available for ${p.name}`, "error");
    }
    try {
      await createOrder({ customer_id: parseInt(customerId), items: items.map(i => ({ product_id: parseInt(i.product_id), quantity: parseInt(i.quantity) })) });
      showToast("Order placed!");
      setCustomerId(""); setCustomerSearch(""); setItems([{ product_id: "", quantity: "" }]);
      loadData();
    } catch (e) { showToast(e.response?.data?.detail || "Failed", "error"); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete order? Stock will be restored.")) return;
    try { await deleteOrder(id); loadData(); showToast("Order deleted"); }
    catch { showToast("Delete failed", "error"); }
  };

  const getName = (id) => customers.find(c => c.id === id)?.name || "Unknown";
  const getProduct = (id) => products.find(p => p.id === id);
  const filtered = orders.filter(o => o.id.toString().includes(search));
  const filteredCusts = customers.filter(c => c.name.toLowerCase().includes(customerSearch.toLowerCase()) || c.email.toLowerCase().includes(customerSearch.toLowerCase()));
  const totalRevenue = orders.reduce((s, o) => s + o.total_amount, 0);

  return (
    <div>
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      <div style={{ marginBottom: 24 }}>
        <h2 style={{ margin: 0, fontWeight: 700, fontSize: 22 }}>Order Management</h2>
        <p style={{ margin: 0, color: "#888", fontSize: 13 }}>Place and track customer orders</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 16, marginBottom: 24 }}>
        {[{ label: "Total Orders", value: orders.length, color: PURPLE }, { label: "Total Revenue", value: `₹${totalRevenue.toFixed(0)}`, color: "#fbbf24" }].map((s, i) => (
          <div key={i} style={{ ...card, borderTop: `3px solid ${s.color}` }}>
            <p style={{ margin: 0, fontSize: 12, color: "#888" }}>{s.label}</p>
            <h3 style={{ margin: "4px 0 0", color: s.color, fontWeight: 700 }}>{s.value}</h3>
          </div>
        ))}
      </div>

      {/* Create Order */}
      <div style={{ ...card, marginBottom: 20 }}>
        <h6 style={{ margin: "0 0 14px", fontWeight: 600 }}>Create New Order</h6>

        {/* Customer search */}
        <div style={{ position: "relative", marginBottom: 12 }}>
          <input placeholder="Search customer by name or email…" value={customerSearch}
            onChange={e => { setCustomerSearch(e.target.value); setCustomerId(""); setShowDrop(true); }}
            onFocus={() => setShowDrop(true)} onBlur={() => setTimeout(() => setShowDrop(false), 200)}
            style={{ width: "100%", border: "1px solid #e5e7eb", borderRadius: 10, padding: "10px 14px", fontSize: 13, outline: "none", boxSizing: "border-box", background: customerId ? "#f0eeff" : "#fff" }} />
          {showDrop && filteredCusts.length > 0 && (
            <div style={{ position: "absolute", zIndex: 999, background: "#fff", border: "1px solid #e5e7eb", width: "100%", maxHeight: 180, overflowY: "auto", borderRadius: 10, boxShadow: "0 4px 20px rgba(0,0,0,0.1)", top: "calc(100% + 4px)" }}>
              {filteredCusts.map(c => (
                <div key={c.id} onMouseDown={() => { setCustomerId(c.id); setCustomerSearch(`${c.name} — ${c.email}`); setShowDrop(false); }}
                  style={{ padding: "10px 14px", cursor: "pointer", fontSize: 13 }}
                  onMouseEnter={e => e.currentTarget.style.background = "#f0eeff"}
                  onMouseLeave={e => e.currentTarget.style.background = "#fff"}>
                  {c.name} — {c.email}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Items with searchable product */}
        {items.map((item, i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "2fr 1fr auto", gap: 10, marginBottom: 8, alignItems: "center" }}>
            <ProductSearch products={products} value={item.product_id} onChange={val => { const u = [...items]; u[i].product_id = val; setItems(u); }} />
            <input type="number" placeholder="Qty" value={item.quantity} min="1"
              onChange={e => { const u = [...items]; u[i].quantity = e.target.value; setItems(u); }}
              style={{ border: "1px solid #e5e7eb", borderRadius: 10, padding: "10px 14px", fontSize: 13, outline: "none" }} />
            {i > 0
              ? <button onClick={() => setItems(items.filter((_, j) => j !== i))} style={{ background: "#fee2e2", color: "#dc2626", border: "none", borderRadius: 10, padding: "10px 14px", cursor: "pointer" }}>✕</button>
              : <div style={{ width: 44 }} />}
          </div>
        ))}

        <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 12 }}>
          <button onClick={() => setItems([...items, { product_id: "", quantity: "" }])} style={{ background: "#f3f4f6", border: "none", borderRadius: 10, padding: "10px 16px", fontSize: 13, cursor: "pointer" }}>+ Add Item</button>
          <button onClick={handleSubmit} style={{ background: PURPLE, color: "#fff", border: "none", borderRadius: 10, padding: "10px 20px", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>Place Order</button>
          <span style={{ marginLeft: "auto", fontWeight: 700, fontSize: 15 }}>Total: <span style={{ color: "#fbbf24" }}>₹{calcTotal().toFixed(2)}</span></span>
        </div>
      </div>

      {/* Orders Table */}
      <div style={card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h6 style={{ margin: 0, fontWeight: 600 }}>Order List</h6>
          <input placeholder="Search by Order ID…" value={search} onChange={e => setSearch(e.target.value)}
            style={{ border: "1px solid #e5e7eb", borderRadius: 10, padding: "8px 14px", fontSize: 13, width: 200, outline: "none" }} />
        </div>
        {loading ? <p style={{ textAlign: "center", color: "#aaa" }}>Loading…</p> : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #f0f0f0" }}>
                {["Order ID", "Customer", "Items", "Total", "Status", "Date", ""].map(h => (
                  <th key={h} style={{ padding: "8px 12px", textAlign: "left", color: "#888", fontWeight: 500 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(o => (
                <React.Fragment key={o.id}>
                  <tr style={{ borderBottom: expandedOrder === o.id ? "none" : "1px solid #f5f5f5" }}>
                    <td style={{ padding: "12px", fontWeight: 600, color: PURPLE }}>#{o.id}</td>
                    <td style={{ padding: "12px" }}>{getName(o.customer_id)}</td>
                    {/* FIX: clickable items count to expand */}
                    <td style={{ padding: "12px" }}>
                      <button onClick={() => setExpandedOrder(expandedOrder === o.id ? null : o.id)}
                        style={{ background: "#f0eeff", color: PURPLE, border: "none", borderRadius: 8, padding: "4px 10px", fontSize: 12, cursor: "pointer" }}>
                        {o.items.length} item(s) {expandedOrder === o.id ? "▲" : "▼"}
                      </button>
                    </td>
                    <td style={{ padding: "12px", fontWeight: 600 }}>₹{o.total_amount.toFixed(2)}</td>
                    <td style={{ padding: "12px" }}>
                      <span style={{ background: "#fef9c3", color: "#ca8a04", borderRadius: 20, padding: "4px 12px", fontSize: 11, fontWeight: 600 }}>{o.status}</span>
                    </td>
                    <td style={{ padding: "12px", color: "#888" }}>{new Date(o.created_at).toLocaleDateString()}</td>
                    <td style={{ padding: "12px" }}>
                      <button onClick={() => handleDelete(o.id)} style={{ background: "#fee2e2", color: "#dc2626", border: "none", borderRadius: 8, padding: "6px 12px", fontSize: 12, cursor: "pointer" }}>Delete</button>
                    </td>
                  </tr>
                  {/* Expanded items */}
                  {expandedOrder === o.id && (
                    <tr>
                      <td colSpan={7} style={{ padding: "0 12px 12px 12px", background: "#fafafa" }}>
                        <div style={{ borderRadius: 10, overflow: "hidden", border: "1px solid #f0eeff" }}>
                          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                            <thead>
                              <tr style={{ background: "#f0eeff" }}>
                                <th style={{ padding: "8px 12px", textAlign: "left", color: PURPLE }}>Product</th>
                                <th style={{ padding: "8px 12px", textAlign: "left", color: PURPLE }}>SKU</th>
                                <th style={{ padding: "8px 12px", textAlign: "left", color: PURPLE }}>Qty</th>
                                <th style={{ padding: "8px 12px", textAlign: "left", color: PURPLE }}>Unit Price</th>
                                <th style={{ padding: "8px 12px", textAlign: "left", color: PURPLE }}>Subtotal</th>
                              </tr>
                            </thead>
                            <tbody>
                              {o.items.map(item => {
                                const prod = getProduct(item.product_id);
                                return (
                                  <tr key={item.id} style={{ borderTop: "1px solid #f0eeff" }}>
                                    <td style={{ padding: "8px 12px", fontWeight: 500 }}>{prod?.name || `Product #${item.product_id}`}</td>
                                    <td style={{ padding: "8px 12px", color: "#888" }}>{prod?.sku || "—"}</td>
                                    <td style={{ padding: "8px 12px" }}>{item.quantity}</td>
                                    <td style={{ padding: "8px 12px" }}>₹{item.price.toFixed(2)}</td>
                                    <td style={{ padding: "8px 12px", fontWeight: 600 }}>₹{(item.price * item.quantity).toFixed(2)}</td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
              {filtered.length === 0 && <tr><td colSpan={7} style={{ textAlign: "center", padding: 24, color: "#aaa" }}>No orders found</td></tr>}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
