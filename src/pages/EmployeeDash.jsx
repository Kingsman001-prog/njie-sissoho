import { useState, useEffect, useMemo, useCallback } from "react";
import { supabase } from "../database/supabase";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend
} from "recharts";
import "../style/employee.css";

const COLORS = ["#0f2043", "#c9a227", "#16a34a", "#2563eb", "#dc2626", "#9333ea"];
const money = (n) => "D " + Number(n || 0).toLocaleString();
const todayStr = () => new Date().toISOString().slice(0, 10);

function FormCard({ icon, title, sub, children, onSubmit, buttonText, saving }) {
  return (
    <div className="form-page">
      <div className="form-card emp-form-card">
        <div className="form-icon">{icon}</div>
        <h3>{title}</h3>
        <p className="form-sub">{sub}</p>
        <form onSubmit={onSubmit}>
          {children}
          <button className="primary-btn emp-btn" disabled={saving}>
            {saving ? "Saving..." : buttonText}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function EmployeeDash({ user, onLogout }) {
  const [page, setPage] = useState("dashboard");
  const [products, setProducts] = useState([]);
  const [movements, setMovements] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  const [prod, setProd] = useState({ code: "", size: "", wholesale: "", retail: "" });
  const [mov, setMov] = useState({ productId: "", type: "OUT", quantity: "", date: todayStr() });
  const [cust, setCust] = useState({ firstName: "", lastName: "", phone: "", address: "" });
  const [pay, setPay] = useState({ code: "", amount: "", date: todayStr() });

  const loadAll = useCallback(async () => {
    setLoading(true);
    const [p, m, c] = await Promise.all([
      supabase.from("products").select("*").order("id"),
      supabase.from("movements").select("*").order("id", { ascending: false }),
      supabase.from("customers").select("*").order("id"),
    ]);
    if (p.error) console.error(p.error);
    if (m.error) console.error(m.error);
    if (c.error) console.error(c.error);

    if (p.data) setProducts(p.data);
    if (m.data) setMovements(m.data.map(x => ({
      id: x.id, productId: x.product_id, type: x.type,
      quantity: Number(x.quantity) || 0, date: x.date, user: x.user_name
    })));
    if (c.data) setCustomers(c.data.map(x => ({
      id: x.id, code: x.code, firstName: x.first_name, lastName: x.last_name,
      phone: x.phone, address: x.address, balance: Number(x.balance) || 0
    })));
    setLoading(false);
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  // Stock balance per product
  const stock = useMemo(() => products.map(p => {
    const list = movements.filter(m => m.productId === p.id);
    const received = list.filter(m => m.type === "IN").reduce((s, m) => s + m.quantity, 0);
    const sold = list.filter(m => m.type === "OUT").reduce((s, m) => s + m.quantity, 0);
    return { ...p, received, sold, balance: received - sold };
  }), [products, movements]);

  const now = new Date();
  const startOfWeek = new Date(now); startOfWeek.setDate(now.getDate() - now.getDay());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const mySales = movements.filter(m => m.user === user?.name && m.type === "OUT");
  const soldToday = mySales.filter(m => m.date === todayStr()).reduce((s, m) => s + m.quantity, 0);
  const soldWeek = mySales.filter(m => new Date(m.date) >= startOfWeek).reduce((s, m) => s + m.quantity, 0);
  const soldMonth = mySales.filter(m => new Date(m.date) >= startOfMonth).reduce((s, m) => s + m.quantity, 0);
  const soldTotal = mySales.reduce((s, m) => s + m.quantity, 0);

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().slice(0, 10);
    return {
      day: d.toLocaleDateString("en", { weekday: "short" }),
      sold: mySales.filter(m => m.date === dateStr).reduce((s, m) => s + m.quantity, 0),
      received: movements.filter(m => m.date === dateStr && m.type === "IN")
        .reduce((s, m) => s + m.quantity, 0),
    };
  });

  const barData = [
    { name: "Today", sold: soldToday },
    { name: "Week", sold: soldWeek },
    { name: "Month", sold: soldMonth },
    { name: "Total", sold: soldTotal },
  ];

  const stockChart = stock.map(p => ({
    name: `${p.code}`,
    received: p.received, sold: p.sold, balance: p.balance,
  }));

  const pieData = stock.filter(p => p.balance > 0).map(p => ({
    name: `${p.code} (${p.size})`, value: p.balance
  }));

  const lowStock = stock.filter(p => p.balance <= 10);
  const totalStock = stock.reduce((s, p) => s + p.balance, 0);
  const customerBalance = customers.reduce((s, c) => s + c.balance, 0);

  const filteredMovements = movements.filter(m => {
    const product = products.find(p => p.id === m.productId);
    const text = `${product?.code || ""} ${product?.size || ""} ${m.type} ${m.user || ""} ${m.date}`;
    return !search || text.toLowerCase().includes(search.toLowerCase());
  });

  const saveProduct = async (e) => {
    e.preventDefault(); setSaving(true);
    const { error } = await supabase.from("products").insert([{
      code: prod.code.trim(), size: prod.size.trim(),
      name: `Hybrid Mattress ${prod.code.trim()}`,
      wholesale: Number(prod.wholesale), retail: Number(prod.retail)
    }]);
    setSaving(false);
    if (error) return alert("Failed: " + error.message);
    alert("✅ Product added! Admin can now see it.");
    setProd({ code: "", size: "", wholesale: "", retail: "" });
    loadAll(); setPage("dashboard");
  };

  const saveMovement = async (e) => {
    e.preventDefault();
    const product = stock.find(p => p.id === Number(mov.productId));
    if (!product) return alert("Select product");
    if (mov.type === "OUT" && Number(mov.quantity) > product.balance)
      return alert(`⚠ Only ${product.balance} pcs left for ${product.code} (${product.size})`);

    setSaving(true);
    const { error } = await supabase.from("movements").insert([{
      product_id: Number(mov.productId), type: mov.type,
      quantity: Number(mov.quantity), date: mov.date, user_name: user.name
    }]);
    setSaving(false);
    if (error) return alert("Failed: " + error.message);
    alert("✅ Movement saved! Chart updated.");
    setMov({ productId: "", type: "OUT", quantity: "", date: todayStr() });
    loadAll(); setPage("dashboard");
  };

  const saveCustomer = async (e) => {
    e.preventDefault(); setSaving(true);
    const { count } = await supabase.from("customers")
      .select("*", { count: "exact", head: true });
    const code = `A${String((count || 0) + 1).padStart(4, "0")}`;
    const { error } = await supabase.from("customers").insert([{
      code, first_name: cust.firstName.trim(), last_name: cust.lastName.trim(),
      phone: cust.phone.trim(), address: cust.address.trim(), balance: 0
    }]);
    setSaving(false);
    if (error) return alert("Failed: " + error.message);
    alert(`✅ Customer ${code} added!`);
    setCust({ firstName: "", lastName: "", phone: "", address: "" });
    loadAll(); setPage("dashboard");
  };

  const savePayable = async (e) => {
    e.preventDefault(); setSaving(true);
    const { error } = await supabase.from("payables").insert([{
      code: pay.code, amount: Number(pay.amount),
      date: pay.date, paid_by: user.name
    }]);
    setSaving(false);
    if (error) return alert("Failed: " + error.message);
    alert("✅ Payable recorded!");
    setPay({ code: "", amount: "", date: todayStr() });
    loadAll(); setPage("dashboard");
  };

  const menu = [
    ["dashboard", "📊 My Dashboard"],
    ["add-product", "📦 Add Product"],
    ["add-movement", "🔄 Add Movement"],
    ["add-customer", "👥 Add Customer"],
    ["add-payable", "💳 Add Payable"],
  ];

  return (
    <div className="dashcontainer">
      <div className="sidebar">
        <div className="logo">⬢ NJIE & SISSOHO</div>
        <div className="profile">
          <div className="img">{user?.name?.charAt(0) || "E"}</div>
          <div><h3>{user.name}</h3><p>Employee • {user.loginCode}</p></div>
        </div>

        <p className="menu-label">MAIN MENU</p>
        <ul className="menu">
          {menu.map(([key, label]) => (
            <li key={key} className={page === key ? "active" : ""}
              onClick={() => setPage(key)}>{label}</li>
          ))}
        </ul>

        <p className="menu-label">SYSTEM</p>
        <ul className="menu">
          <li onClick={loadAll}>↻ Refresh Data</li>
          <li onClick={onLogout}>🚪 Logout</li>
        </ul>

        <div className="emp-side-info">
          <p>📍 Abuko Highway</p>
          <span>+220 87 799 6485</span>
        </div>
      </div>

      <div className="rightbar">
        <div className="topbar">
          <h2>Employee Dashboard - {user.name}</h2>
          <span>Today: {soldToday} sold • Week: {soldWeek} • Month: {soldMonth}</span>
        </div>

        {loading && <div className="emp-loading">Loading data from Supabase...</div>}

        {page === "dashboard" && (
          <div className="main-content">
            <div className="cards">
              <div className="card"><h4>📅 Sold Today</h4><h1>{soldToday} pcs</h1><span className="trend up">You today</span></div>
              <div className="card"><h4>📆 Sold This Week</h4><h1>{soldWeek} pcs</h1><span className="trend up">This week</span></div>
              <div className="card"><h4>🗓️ Sold This Month</h4><h1>{soldMonth} pcs</h1>
                <span className="trend up">{now.toLocaleString("en", { month: "long" })}</span></div>
              <div className="card"><h4>🏆 Total Sold</h4><h1>{soldTotal} pcs</h1><span className="trend up">All time</span></div>
            </div>

            <div className="cards" style={{ marginTop: 18 }}>
              <div className="card"><h4>🛏️ Stock Balance</h4><h1>{totalStock} pcs</h1><span className="trend up">{products.length} products</span></div>
              <div className="card"><h4>👥 Customers</h4><h1>{customers.length}</h1><span className="trend up">Registered</span></div>
              <div className="card"><h4>💳 Customer Balance</h4><h1>{money(customerBalance)}</h1><span className="trend up">Owing</span></div>
              <div className="card"><h4>⚠ Low Stock</h4><h1>{lowStock.length}</h1>
                <span className="trend up">{lowStock.map(p => p.code).join(", ") || "All good"}</span></div>
            </div>

            <div className="charts-grid">
              <div className="panel chart-large">
                <div className="panel-head"><h3>📈 My Sales - Last 7 Days</h3><span className="badge success">Live</span></div>
                <ResponsiveContainer width="100%" height={240}>
                  <AreaChart data={last7Days}>
                    <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="day" /><YAxis allowDecimals={false} />
                    <Tooltip /><Legend />
                    <Area type="monotone" dataKey="sold" name="Sold" stroke="#0f2043" fill="#c9a227" strokeWidth={3} />
                    <Area type="monotone" dataKey="received" name="Received" stroke="#16a34a" fill="#dcfce7" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="panel">
                <h3>📊 Today / Week / Month</h3>
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={barData}>
                    <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="sold" name="Sold pcs" radius={[6, 6, 0, 0]}>
                      {barData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="charts-grid">
              <div className="panel chart-large">
                <div className="panel-head"><h3>📦 Tracking Stock</h3><span className="badge success">Receive vs Sale</span></div>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={stockChart}>
                    <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis allowDecimals={false} />
                    <Tooltip /><Legend />
                    <Bar dataKey="received" name="Receive" fill="#0f2043" radius={[5, 5, 0, 0]} />
                    <Bar dataKey="sold" name="Sale" fill="#c9a227" radius={[5, 5, 0, 0]} />
                    <Bar dataKey="balance" name="Balance" fill="#16a34a" radius={[5, 5, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="panel">
                <h3>🥧 Stock Share</h3>
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={90} label>
                      {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="panel emp-table-panel">
              <div className="panel-head">
                <h3>🛏️ Product Stock</h3>
                <button className="emp-small-btn" onClick={() => setPage("add-movement")}>+ Movement</button>
              </div>
              <div className="emp-table-wrap">
                <table className="emp-table">
                  <thead><tr>
                    <th>Code</th><th>Size</th><th>Wholesale</th><th>Retail</th>
                    <th>Receive</th><th>Sale</th><th>Balance</th><th>Status</th>
                  </tr></thead>
                  <tbody>
                    {stock.length === 0
                      ? <tr><td colSpan="8">No products yet</td></tr>
                      : stock.map(p => (
                        <tr key={p.id}>
                          <td><strong>{p.code}</strong></td><td>{p.size}</td>
                          <td>{money(p.wholesale)}</td><td>{money(p.retail)}</td>
                          <td>{p.received}</td><td>{p.sold}</td><td><strong>{p.balance}</strong></td>
                          <td>{p.balance <= 10 ? "⚠ Low Stock" : "✓ In Stock"}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="panel emp-table-panel">
              <div className="panel-head">
                <h3>🔄 Recent Movements</h3>
                <input className="emp-search" placeholder="🔍 Search product, IN, OUT, user..."
                  value={search} onChange={e => setSearch(e.target.value)} />
              </div>
              <div className="emp-table-wrap">
                <table className="emp-table">
                  <thead><tr><th>Date</th><th>Product</th><th>Type</th><th>Quantity</th><th>By</th></tr></thead>
                  <tbody>
                    {filteredMovements.slice(0, 15).length === 0
                      ? <tr><td colSpan="5">No movements yet</td></tr>
                      : filteredMovements.slice(0, 15).map(m => {
                        const p = products.find(x => x.id === m.productId);
                        return (
                          <tr key={m.id}>
                            <td>{m.date}</td>
                            <td>{p ? `${p.code} (${p.size})` : m.productId}</td>
                            <td><span className={m.type === "IN" ? "emp-in" : "emp-out"}>
                              {m.type === "IN" ? "📥 IN" : "📤 OUT"}</span></td>
                            <td><strong>{m.quantity} pcs</strong></td>
                            <td>{m.user || "-"}</td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {page === "add-product" && (
          <FormCard icon="📦" title="Add New Product" sub="Add a new mattress model to stock"
            onSubmit={saveProduct} buttonText="Save Product →" saving={saving}>
            <div className="form-grid">
              <div><label>Model Code *</label>
                <input value={prod.code} onChange={e => setProd({ ...prod, code: e.target.value })}
                  placeholder="e.g. 005 / 068 / 032" required /></div>
              <div><label>Size *</label>
                <input value={prod.size} onChange={e => setProd({ ...prod, size: e.target.value })}
                  placeholder="e.g. 180*200*30" required /></div>
              <div><label>Wholesale Price (D) *</label>
                <input type="number" value={prod.wholesale}
                  onChange={e => setProd({ ...prod, wholesale: e.target.value })} placeholder="e.g. 13500" required /></div>
              <div><label>Retail Price (D) *</label>
                <input type="number" value={prod.retail}
                  onChange={e => setProd({ ...prod, retail: e.target.value })} placeholder="e.g. 15500" required /></div>
            </div>
            <p className="form-note">💡 This product will appear in CEO Dashboard instantly.</p>
          </FormCard>
        )}

        {page === "add-movement" && (
          <FormCard icon="🔄" title="Stock Movement" sub="Record stock received (IN) or sold (OUT)"
            onSubmit={saveMovement} buttonText="Save Movement →" saving={saving}>
            <div className="form-grid">
              <div><label>Product *</label>
                <select value={mov.productId} onChange={e => setMov({ ...mov, productId: e.target.value })} required>
                  <option value="">Select Product</option>
                  {stock.map(p => (
                    <option key={p.id} value={p.id}>{p.code} ({p.size}) - Balance {p.balance}</option>
                  ))}
                </select></div>
              <div><label>Type *</label>
                <select value={mov.type} onChange={e => setMov({ ...mov, type: e.target.value })}>
                  <option value="OUT">📤 OUT - Sold</option>
                  <option value="IN">📥 IN - Received</option>
                </select></div>
              <div><label>Quantity *</label>
                <input type="number" min="1" value={mov.quantity}
                  onChange={e => setMov({ ...mov, quantity: e.target.value })} placeholder="e.g. 10" required /></div>
              <div><label>Date *</label>
                <input type="date" value={mov.date} onChange={e => setMov({ ...mov, date: e.target.value })} /></div>
            </div>
            <p className="form-note">💡 OUT will reduce stock and update your chart. You cannot sell more than balance.</p>
          </FormCard>
        )}

        {page === "add-customer" && (
          <FormCard icon="👥" title="Add New Customer" sub="Customer code is generated automatically (A0001, A0002...)"
            onSubmit={saveCustomer} buttonText="Save Customer →" saving={saving}>
            <div className="form-grid">
              <div><label>First Name *</label>
                <input value={cust.firstName} onChange={e => setCust({ ...cust, firstName: e.target.value })}
                  placeholder="e.g. Lamin" required /></div>
              <div><label>Last Name</label>
                <input value={cust.lastName} onChange={e => setCust({ ...cust, lastName: e.target.value })}
                  placeholder="e.g. Jallow" /></div>
              <div><label>Phone Number</label>
                <input value={cust.phone} onChange={e => setCust({ ...cust, phone: e.target.value })}
                  placeholder="+220 ..." /></div>
              <div><label>Address</label>
                <input value={cust.address} onChange={e => setCust({ ...cust, address: e.target.value })}
                  placeholder="e.g. Sukuta" /></div>
            </div>
            <p className="form-note">💡 Customer will appear in CEO Dashboard with balance D 0.</p>
          </FormCard>
        )}

        {page === "add-payable" && (
          <FormCard icon="💳" title="Add Payable" sub="Record payment received from a customer"
            onSubmit={savePayable} buttonText="Record Payment →" saving={saving}>
            <div className="form-grid">
              <div><label>Customer Code *</label>
                <select value={pay.code} onChange={e => setPay({ ...pay, code: e.target.value })} required>
                  <option value="">Select Customer</option>
                  {customers.map(c => (
                    <option key={c.id} value={c.code}>
                      {c.code} - {c.firstName} {c.lastName} (Balance {money(c.balance)})
                    </option>
                  ))}
                </select></div>
              <div><label>Amount Paid (D) *</label>
                <input type="number" value={pay.amount}
                  onChange={e => setPay({ ...pay, amount: e.target.value })} placeholder="e.g. 5000" required /></div>
              <div><label>Date *</label>
                <input type="date" value={pay.date} onChange={e => setPay({ ...pay, date: e.target.value })} /></div>
              <div><label>Recorded By</label>
                <input value={user.name} disabled style={{ background: "#f1f5f9" }} /></div>
            </div>
            <p className="form-note">💡 This payment will show in CEO Payables instantly.</p>
          </FormCard>
        )}
      </div>
    </div>
  );
}