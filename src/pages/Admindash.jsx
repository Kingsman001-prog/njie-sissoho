import "../style/admindash.css";
import { useState, useEffect, useCallback } from "react";
import { supabase } from "../database/supabase";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";

const COLORS = ["#0f2043", "#c9a227", "#16a34a", "#2563eb", "#dc2626", "#9333ea"];
const money = (n) => "D " + Number(n || 0).toLocaleString();

export default function Dashboard({ user, onLogout }) {
  const [page, setPage] = useState("dashboard");
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState([]);
  const [movements, setMovements] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [payables, setPayables] = useState([]);
  const [employees, setEmployees] = useState([]);

  const loadAll = useCallback(async () => {
    const [p, m, c, pa, e] = await Promise.all([
      supabase.from("products").select("*").order("id"),
      supabase.from("movements").select("*").order("id"),
      supabase.from("customers").select("*").order("id"),
      supabase.from("payables").select("*").order("id"),
      supabase.from("users").select("*").eq("role", "employee").order("id"),
    ]);

    if (p.error) console.error(p.error);
    if (m.error) console.error(m.error);
    if (c.error) console.error(c.error);
    if (pa.error) console.error(pa.error);
    if (e.error) console.error(e.error);

    if (p.data) setProducts(p.data);
    if (m.data) setMovements(m.data.map(x => ({
      id: x.id, productId: x.product_id, type: x.type,
      quantity: Number(x.quantity) || 0, date: x.date,
      user: x.user_name, note: x.note
    })));
    if (c.data) setCustomers(c.data.map(x => ({
      id: x.id, code: x.code, firstName: x.first_name, lastName: x.last_name,
      phone: x.phone, address: x.address, balance: Number(x.balance) || 0
    })));
    if (pa.data) setPayables(pa.data.map(x => ({
      id: x.id, code: x.code, amount: Number(x.amount) || 0,
      date: x.date, paidBy: x.paid_by
    })));
    if (e.data) setEmployees(e.data.map(x => ({
      id: x.id, name: x.name, phone: x.phone, email: x.email,
      role: x.role, position: x.position || "Sales Employee",
      loginCode: x.login_code, createdAt: x.created_at
    })));
  }, []);

  useEffect(() => { loadAll(); }, [loadAll, page]);

  const getStock = (productId) => {
    const list = movements.filter(m => m.productId === productId);
    const received = list.filter(m => m.type === "IN").reduce((s, m) => s + m.quantity, 0);
    const sold = list.filter(m => m.type === "OUT").reduce((s, m) => s + m.quantity, 0);
    return { received, sold, balance: received - sold };
  };

  const productsWithBalance = products.map(p => {
    const stock = getStock(p.id);
    return { ...p, ...stock, amount: stock.balance * (Number(p.wholesale) || 0) };
  });

  const totalStockValue = productsWithBalance.reduce((s, p) => s + p.amount, 0);
  const totalIn = movements.filter(m => m.type === "IN").reduce((s, m) => s + m.quantity, 0);
  const totalOut = movements.filter(m => m.type === "OUT").reduce((s, m) => s + m.quantity, 0);
  const totalBalance = productsWithBalance.reduce((s, p) => s + p.balance, 0);

  const monthlyData = [
    { month: "Sep", revenue: 3469500 },
    { month: "Oct", revenue: 3598000 },
    { month: "Nov", revenue: 3378500 },
    { month: "Dec", revenue: totalStockValue },
  ];
  const regionData = productsWithBalance.map(p => ({
    name: p.code, received: p.received, sold: p.sold, balance: p.balance
  }));
  const pieData = productsWithBalance.filter(p => p.balance > 0)
    .map(p => ({ name: `${p.code} ${p.size}`, value: p.amount }));

  const menu = [
    ["dashboard", "📊 Dashboard"],
    ["stock", "📦 Stock"],
    ["movement", "🔄 Movement"],
    ["customers", "👥 Customers"],
    ["payables", "💳 Payables"],
    ["employees", "👤 Employees"],
  ];

  return (
    <div className="dashcontainer">
      <div className="sidebar">
        <div className="logo">⬢ NJIE & SISSOHO</div>
        <div className="profile">
          <div className="img">{user?.name?.charAt(0) || "A"}</div>
          <div><h3>{user?.name || "Admin"}</h3><p>{user?.email || "CEO / Admin"}</p></div>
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
      </div>

      <div className="rightbar">
        <div className="topbar">
          <input className="search-input" placeholder="🔍 Search products, customers, employees..."
            value={search} onChange={e => setSearch(e.target.value)} />
          <div className="top-actions">
            <span>🔔</span>
            <div className="top-profile">
              <div className="img">{user?.name?.charAt(0) || "A"}</div>
              <div><b>{user?.name || "Admin"}</b><br /><small>CEO / Admin</small></div>
            </div>
          </div>
        </div>

        {page === "dashboard" && (
          <div className="main-content">
            <div className="cards">
              <div className="card"><h4>Total Stock Value</h4><h1>{money(totalStockValue)}</h1>
                <span className="trend up">▲ Live from Supabase</span></div>
              <div className="card"><h4>Customers</h4><h1>{customers.length}</h1>
                <span className="trend up">▲ Registered</span></div>
              <div className="card"><h4>Total In / Out</h4><h1>{totalIn} / {totalOut}</h1>
                <span className="trend down">Balance: {totalBalance} pcs</span></div>
              <div className="card"><h4>Employees</h4><h1>{employees.length}</h1>
                <span className="trend up">▲ Active</span></div>
            </div>

            <div className="charts-grid">
              <div className="panel chart-large">
                <div className="panel-head"><h3>Monthly Stock Value</h3>
                  <span className="badge success">Live</span></div>
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="month" /><YAxis />
                    <Tooltip formatter={(v) => [money(v), "Stock Value"]} />
                    <Line type="monotone" dataKey="revenue" stroke="#0f2043" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="panel">
                <h3>Tracking Stock</h3>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={regionData}>
                    <CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis />
                    <Tooltip />
                    <Bar dataKey="received" name="Receive" fill="#0f2043" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="sold" name="Sale" fill="#c9a227" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="balance" name="Balance" fill="#16a34a" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="panel">
                <h3>Stock Value Share</h3>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={pieData} dataKey="value" nameKey="name" outerRadius={70} label>
                      {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(v) => [money(v), "Value"]} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="legend">
                  {pieData.map((d, i) => (
                    <span key={i}><i style={{ background: COLORS[i % COLORS.length] }}></i>{d.name}</span>
                  ))}
                </div>
              </div>
            </div>

            <div className="panel">
              <div className="panel-head"><h3>Recent Activity</h3>
                <button className="link-btn" onClick={() => setPage("movement")}>View All →</button></div>
              <div className="table-wrapper">
                <table className="datatable">
                  <thead><tr><th>Product</th><th>Employee</th><th>Date</th><th>Qty</th><th>Status</th></tr></thead>
                  <tbody>
                    {movements.length === 0
                      ? <tr><td colSpan="5">No activity yet</td></tr>
                      : [...movements].slice(-5).reverse().map(m => {
                        const prod = products.find(p => p.id === m.productId);
                        return (
                          <tr key={m.id}>
                            <td>{prod ? `${prod.code} (${prod.size})` : "-"}</td>
                            <td>{m.user || "Employee"}</td><td>{m.date}</td><td>{m.quantity}</td>
                            <td><span className={m.type === "IN" ? "badge success" : "badge danger"}>
                              {m.type === "IN" ? "Received" : "Sold"}</span></td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {page === "stock" && (
          <Page title="Stock Management" sub="View Only">
            <Table headers={["Product", "Size", "Wholesale", "Retail", "Receive", "Sale", "Balance", "Amount", "Status"]}>
              {productsWithBalance
                .filter(p => `${p.code} ${p.size} ${p.name}`.toLowerCase().includes(search.toLowerCase()))
                .map(p => (
                  <tr key={p.id}>
                    <td>{p.code} - {p.name}</td><td>{p.size}</td>
                    <td>{money(p.wholesale)}</td><td>{money(p.retail)}</td>
                    <td>{p.received}</td><td>{p.sold}</td><td><b>{p.balance}</b></td>
                    <td>{money(p.amount)}</td>
                    <td><span className={p.balance <= 0 ? "badge danger" : "badge success"}>
                      {p.balance <= 0 ? "Out of Stock" : "Available"}</span></td>
                  </tr>
                ))}
            </Table>
          </Page>
        )}

        {page === "movement" && (
          <Page title="Stock Movement">
            <Table headers={["Date", "Product", "Quantity", "Type", "Entered By"]}>
              {movements.map(m => {
                const prod = products.find(p => p.id === m.productId);
                return (
                  <tr key={m.id}>
                    <td>{m.date}</td>
                    <td>{prod ? `${prod.code} (${prod.size})` : "-"}</td>
                    <td>{m.quantity}</td>
                    <td><span className={m.type === "IN" ? "badge success" : "badge danger"}>{m.type}</span></td>
                    <td>{m.user || "-"}</td>
                  </tr>
                );
              })}
            </Table>
          </Page>
        )}

        {page === "customers" && (
          <Page title="Customers">
            <Table headers={["Code", "Name", "Phone", "Address", "Balance", "Status"]}>
              {customers
                .filter(c => `${c.code} ${c.firstName} ${c.lastName} ${c.phone}`
                  .toLowerCase().includes(search.toLowerCase()))
                .map(c => (
                  <tr key={c.id}>
                    <td>{c.code}</td><td>{c.firstName} {c.lastName}</td>
                    <td>{c.phone || "-"}</td><td>{c.address || "-"}</td>
                    <td>{money(c.balance)}</td>
                    <td><span className={c.balance > 0 ? "badge warning" : "badge success"}>
                      {c.balance > 0 ? "Owing" : "Paid"}</span></td>
                  </tr>
                ))}
            </Table>
          </Page>
        )}

        {page === "payables" && (
          <Page title="Accounts Payable">
            <Table headers={["Date", "Code", "Paid", "Entered By"]}>
              {payables.length === 0
                ? <tr><td colSpan="4">No payables yet</td></tr>
                : payables.map(p => (
                  <tr key={p.id}><td>{p.date}</td><td>{p.code}</td>
                    <td>{money(p.amount)}</td><td>{p.paidBy || "-"}</td></tr>
                ))}
            </Table>
          </Page>
        )}

        {page === "employees" && (
          <Employees employees={employees} loadAll={loadAll} />
        )}
      </div>
    </div>
  );
}

function Page({ title, sub, children }) {
  return (
    <div className="page-container">
      <div className="page-header"><h2>{title}</h2>{sub && <span>{sub}</span>}</div>
      {children}
    </div>
  );
}

function Table({ headers, children }) {
  return (
    <div className="table-wrapper">
      <table className="datatable">
        <thead><tr>{headers.map(h => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

function Employees({ employees, loadAll }) {
  const [empTab, setEmpTab] = useState("register");
  const [search, setSearch] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [position, setPosition] = useState("Sales Employee");
  const [msg, setMsg] = useState("");
  const [lastCode, setLastCode] = useState("");
  const [saving, setSaving] = useState(false);

  const registerEmployee = async (e) => {
    e.preventDefault();
    setMsg(""); setLastCode("");
    if (!name.trim() || !phone.trim()) return setMsg("Fill name and phone");
    if (!position) return setMsg("Select position");

    setSaving(true);
    let code = "";
    let exists = true;
    while (exists) {
      code = `EMP-${Math.floor(1000 + Math.random() * 9000)}`;
      const { data } = await supabase.from("users")
        .select("id").eq("login_code", code).maybeSingle();
      exists = !!data;
    }

    const { error } = await supabase.from("users").insert([{
      name: name.trim(),
      phone: phone.trim(),
      email: "",
      password: "",
      role: "employee",
      position: position,
      login_code: code,
    }]);

    setSaving(false);
    if (error) return setMsg("Failed: " + error.message);

    setLastCode(code);
    setMsg(`Employee ${name} registered as ${position}! Code: ${code}`);
    setName(""); setPhone(""); setPosition("Sales Employee");
    loadAll();
  };

  const removeEmployee = async (id, empName) => {
    if (!window.confirm(`Remove ${empName}?`)) return;
    const { error } = await supabase.from("users").delete().eq("id", id);
    if (error) return alert("Failed: " + error.message);
    loadAll();
  };

  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
    alert(`Copied ${code}`);
  };

  const filtered = employees.filter(emp =>
    `${emp.name} ${emp.phone} ${emp.position} ${emp.loginCode}`
      .toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page-container">
      <div className="page-header"><h2>Employees</h2><span>{employees.length} total</span></div>

      <div className="tabs">
        <button className={empTab === "register" ? "tab active" : "tab"}
          onClick={() => setEmpTab("register")}>＋ Register Employee</button>
        <button className={empTab === "list" ? "tab active" : "tab"}
          onClick={() => setEmpTab("list")}>👥 Employee List ({employees.length})</button>
      </div>

      {empTab === "register" && (
        <div className="form-page">
          <div className="form-card">
            <div className="form-icon">👤</div>
            <h3>Register New Employee</h3>
            <p className="form-sub">CEO creates account, system generates login code</p>

            {lastCode && (
              <div className="success-box">
                <h4>✅ SEND THIS CODE TO EMPLOYEE</h4>
                <h1>{lastCode}</h1>
                <button onClick={() => copyCode(lastCode)}>📋 Copy Code - Send on WhatsApp</button>
                <p>Employee will use this code to login on his laptop</p>
              </div>
            )}

            <form onSubmit={registerEmployee}>
              <label>Full Name *</label>
              <input value={name} onChange={e => setName(e.target.value)}
                placeholder="e.g. Lamin Jallow" required />

              <label>Phone Number *</label>
              <input value={phone} onChange={e => setPhone(e.target.value)}
                placeholder="+220 ..." required />

              <label>Position *</label>
              <select value={position} onChange={e => setPosition(e.target.value)} required>
                <option value="Sales Employee">Sales Employee</option>
                <option value="Store Keeper">Store Keeper</option>
                <option value="Cashier">Cashier</option>
                <option value="Expenses">Expenses</option>
              </select>

              <button className="primary-btn" disabled={saving}>
                {saving ? "Generating..." : "Generate Code for Employee →"}
              </button>
              {msg && <div className="form-msg">{msg}</div>}
            </form>

            <p className="form-note">
              Tip: After generating, click <b>Employee List</b> tab to see position.
            </p>
          </div>
        </div>
      )}

      {empTab === "list" && (
        <div>
          <div className="list-head">
            <input placeholder="🔍 Search name, phone, position, code..."
              value={search} onChange={e => setSearch(e.target.value)} />
            <span>{filtered.length} employees found</span>
          </div>

          <Table headers={["Employee", "Position", "Phone", "Login Code", "Created", "Action"]}>
            {filtered.length === 0
              ? <tr><td colSpan="6">No employees yet. Go to Register tab.</td></tr>
              : filtered.map(emp => (
                <tr key={emp.id}>
                  <td>
                    <div className="emp-cell">
                      <div className="avatar">{emp.name?.charAt(0)}</div>
                      <div><b>{emp.name}</b><br /><small>{emp.role}</small></div>
                    </div>
                  </td>
                  <td><span className="badge success">{emp.position}</span></td>
                  <td>{emp.phone}</td>
                  <td>
                    <b className="code-badge">{emp.loginCode}</b>{" "}
                    <button onClick={() => copyCode(emp.loginCode)} className="small-btn">Copy</button>
                  </td>
                  <td>{emp.createdAt?.slice(0, 10) || "-"}</td>
                  <td>
                    <button onClick={() => removeEmployee(emp.id, emp.name)}
                      className="danger-btn">Remove</button>
                  </td>
                </tr>
              ))}
          </Table>
        </div>
      )}
    </div>
  );
}