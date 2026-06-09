import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, CartesianGrid
} from "recharts";

const API = process.env.REACT_APP_API_URL || "http://localhost:8000";
const PURPLE = "#7c6af7";
const LIGHT_PURPLE = "#c4bffc";
const card = (s = {}) => ({ background: "#fff", borderRadius: 16, padding: 20, boxShadow: "0 2px 12px rgba(0,0,0,0.06)", ...s });

function StatCard({ title, value, sub, dark, children }) {
  return (
    <div style={{ ...card(), background: dark ? "#1a1a2e" : "#fff", color: dark ? "#fff" : "#1a1a2e" }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <div>
          <p style={{ margin: 0, fontSize: 13, color: dark ? "#aaa" : "#888" }}>{title}</p>
          <h2 style={{ margin: "6px 0 2px", fontSize: 28, fontWeight: 700, color: dark ? "#fff" : "#1a1a2e" }}>{value}</h2>
          {sub && <p style={{ margin: 0, fontSize: 12, color: dark ? "#666" : "#aaa" }}>{sub}</p>}
        </div>
        <span style={{ color: "#444" }}>···</span>
      </div>
      {children}
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    axios.get(`${API}/dashboard`).then(r => setStats(r.data));
    axios.get(`${API}/products`).then(r => setProducts(r.data));
  }, []);

  const [chartPage, setChartPage] = useState(0);
  const [year, setYear] = useState(new Date().getFullYear());

  if (!stats) return <div style={{ padding: 40, color: "#888" }}>Loading dashboard…</div>;

  const PAGE_SIZE = 8;
  const allStockData = products.map(p => ({ name: p.name.length > 8 ? p.name.slice(0, 8) + "…" : p.name, stock: p.stock }));
  const totalPages = Math.ceil(allStockData.length / PAGE_SIZE);
  const stockData = allStockData.slice(chartPage * PAGE_SIZE, (chartPage + 1) * PAGE_SIZE);
  const revenueData = stats.recent_orders.map((o, i) => ({ name: `#${o.id}`, revenue: o.total_amount }));
  const pieData = [
    { name: "Products", value: stats.total_products || 1 },
    { name: "Orders", value: stats.total_orders || 1 },
    { name: "Low Stock", value: stats.low_stock_products || 1 },
  ];
  const COLORS = [PURPLE, LIGHT_PURPLE, "#f87171"];

  // FIX 2: Working Export CSV
  const exportCSV = () => {
    const rows = [
      ["Type", "Detail", "Value"],
      ["Summary", "Total Products", stats.total_products],
      ["Summary", "Total Customers", stats.total_customers],
      ["Summary", "Total Orders", stats.total_orders],
      ["Summary", "Total Revenue", stats.total_revenue.toFixed(2)],
      ["Summary", "Low Stock Items", stats.low_stock_products],
      [],
      ["Products", "Name", "SKU", "Stock", "Price"],
      ...products.map(p => ["Product", p.name, p.sku, p.stock, p.price]),
      [],
      ["Recent Orders", "ID", "Amount", "Status"],
      ...stats.recent_orders.map(o => ["Order", `#${o.id}`, o.total_amount.toFixed(2), o.status]),
    ];
    const csv = rows.map(r => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "inventory-stats.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h2 style={{ margin: 0, fontWeight: 700, fontSize: 22 }}>Dashboard</h2>
          <p style={{ margin: 0, color: "#888", fontSize: 13 }}>Detailed information about your store</p>
        </div>
        <select value={year} onChange={e => setYear(Number(e.target.value))}
          style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 10, padding: "8px 16px", fontSize: 13, outline: "none", cursor: "pointer" }}>
          {[2023,2024,2025,2026].map(y => <option key={y}>{y}</option>)}
        </select>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 20 }}>

        {/* LEFT */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

          {/* Sales Analytics — ALL products, scrollable */}
          <div style={card()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div>
                <h6 style={{ margin: 0, fontWeight: 600 }}>Sales Analytics</h6>
                <div style={{ display: "flex", gap: 12, marginTop: 4 }}>
                  <span style={{ fontSize: 12, color: PURPLE }}>● Stock Levels</span>
                  <span style={{ fontSize: 12, color: "#f87171" }}>● Low Stock</span>
                </div>
              </div>
              <span style={{ fontSize: 12, color: "#888" }}>{products.length} products</span>
            </div>
            {/* Scrollable chart wrapper */}
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={stockData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#aaa" }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#aaa" }} />
                <Tooltip cursor={{ fill: "rgba(124,106,247,0.06)" }} contentStyle={{ borderRadius: 10, border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)", fontSize: 12 }} />
                <Bar dataKey="stock" radius={[6, 6, 0, 0]}>
                  {stockData.map((e, i) => <Cell key={i} fill={e.stock < 10 ? "#f87171" : i % 2 === 0 ? PURPLE : LIGHT_PURPLE} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            {totalPages > 1 && (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, marginTop: 12 }}>
                <button onClick={() => setChartPage(p => Math.max(0, p - 1))} disabled={chartPage === 0}
                  style={{ background: chartPage === 0 ? "#f3f4f6" : PURPLE, color: chartPage === 0 ? "#aaa" : "#fff", border: "none", borderRadius: 8, padding: "6px 14px", cursor: chartPage === 0 ? "default" : "pointer", fontSize: 13 }}>← Prev</button>
                <span style={{ fontSize: 12, color: "#888" }}>{chartPage + 1} / {totalPages}</span>
                <button onClick={() => setChartPage(p => Math.min(totalPages - 1, p + 1))} disabled={chartPage === totalPages - 1}
                  style={{ background: chartPage === totalPages - 1 ? "#f3f4f6" : PURPLE, color: chartPage === totalPages - 1 ? "#aaa" : "#fff", border: "none", borderRadius: 8, padding: "6px 14px", cursor: chartPage === totalPages - 1 ? "default" : "pointer", fontSize: 13 }}>Next →</button>
              </div>
            )}
          </div>

          {/* Pie + Recent Activity */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
            <div style={card()}>
              <h6 style={{ margin: "0 0 12px", fontWeight: 600 }}>Breakdown</h6>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} dataKey="value" paddingAngle={3}>
                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: "flex", justifyContent: "center", gap: 12, flexWrap: "wrap" }}>
                {pieData.map((p, i) => <span key={i} style={{ fontSize: 11, color: "#888" }}><span style={{ color: COLORS[i] }}>●</span> {p.name}</span>)}
              </div>
            </div>

            <div style={card()}>
              <h6 style={{ margin: "0 0 12px", fontWeight: 600 }}>Last Activity</h6>
              {stats.recent_orders.length === 0 && <p style={{ color: "#aaa", fontSize: 13 }}>No orders yet</p>}
              {stats.recent_orders.map(o => (
                <div key={o.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid #f5f5f5" }}>
                  <div style={{ width: 32, height: 32, borderRadius: 10, background: "#f0eeff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>🛍</div>
                  <div style={{ flex: 1, marginLeft: 10 }}>
                    <p style={{ margin: 0, fontSize: 13, fontWeight: 500 }}>Order #{o.id}</p>
                    <p style={{ margin: 0, fontSize: 11, color: o.status === "pending" ? "#ca8a04" : "#16a34a" }}>{o.status}</p>
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>₹{o.total_amount.toFixed(0)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <StatCard title="Total Customers" value={stats.total_customers} sub={`${stats.total_orders} orders placed`} dark>
            <div style={{ marginTop: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#666", marginBottom: 4 }}>
                <span>Products</span><span>Orders</span>
              </div>
              <div style={{ height: 6, background: "#2a2a4e", borderRadius: 3, overflow: "hidden" }}>
                <div style={{ width: `${Math.min((stats.total_products / (stats.total_products + stats.total_orders + 1)) * 100, 100)}%`, height: "100%", background: PURPLE, borderRadius: 3 }} />
              </div>
            </div>
          </StatCard>

          <div style={{ ...card(), background: "linear-gradient(135deg, #c4bffc 0%, #a78bfa 100%)" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <div>
                <p style={{ margin: 0, fontSize: 13, color: "#5b21b6" }}>Total Revenue</p>
                <h2 style={{ margin: "6px 0 2px", fontWeight: 700, fontSize: 26 }}>₹{stats.total_revenue.toFixed(0)}</h2>
                <p style={{ margin: 0, fontSize: 12, color: "#5b21b6" }}>from {stats.total_orders} orders</p>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={60}>
              <BarChart data={revenueData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                <Bar dataKey="revenue" fill="rgba(255,255,255,0.6)" radius={[4, 4, 0, 0]} />
                <Tooltip contentStyle={{ borderRadius: 8, border: "none", fontSize: 11 }} formatter={v => `₹${v}`} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <StatCard title="Total Orders" value={stats.total_orders} sub="All time" dark>
            <ResponsiveContainer width="100%" height={60} style={{ marginTop: 12 }}>
              <LineChart data={revenueData}>
                <Line type="monotone" dataKey="revenue" stroke={PURPLE} strokeWidth={2} dot={false} />
                <Tooltip contentStyle={{ borderRadius: 8, border: "none", fontSize: 11 }} formatter={v => `₹${v}`} />
              </LineChart>
            </ResponsiveContainer>
          </StatCard>

          {stats.low_stock_items.length > 0 && (
            <div style={card({ border: "1px solid #fee2e2" })}>
              <p style={{ margin: "0 0 10px", fontSize: 13, fontWeight: 600, color: "#dc2626" }}>⚠ Low Stock</p>
              {stats.low_stock_items.map((item, i) => (
                <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "5px 0", fontSize: 12 }}>
                  <span style={{ color: "#555" }}>{item.name}</span>
                  <span style={{ color: "#dc2626", fontWeight: 600 }}>{item.stock} left</span>
                </div>
              ))}
            </div>
          )}

          {/* FIX: Working Export button */}
          <button onClick={exportCSV} style={{ background: "#1a1a2e", border: "none", borderRadius: 14, padding: "14px", cursor: "pointer", color: "#fff", fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Export Statistics
          </button>
        </div>
      </div>
    </div>
  );
}