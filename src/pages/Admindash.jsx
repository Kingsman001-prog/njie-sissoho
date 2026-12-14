import "../style/admindash.css";
import { useState, useEffect } from "react";
import { supabase } from "../database/supabase";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard({ user, onLogout }) {
  const [page, setPage] = useState("dashboard");
  const [search, setSearch] = useState("");

  // ✅ SUPABASE - Load all data from cloud, CEO in US + Employee in Gambia see same
  const [products, setProducts] = useState([]);
  const [movements, setMovements] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [payables, setPayables] = useState([]);
  const [employees, setEmployees] = useState([]);

  const loadAll = async () => {
    const [p, m, c, pa, e] = await Promise.all([
      supabase.from('products').select('*').order('id'),
      supabase.from('movements').select('*').order('id'),
      supabase.from('customers').select('*').order('id'),
      supabase.from('payables').select('*').order('id'),
      supabase.from('users').select('*').eq('role', 'employee').order('id'),
    ]);
    if (p.data) setProducts(p.data.map(x => ({ ...x, productId: x.id })));
    if (m.data) setMovements(m.data.map(x => ({
      id: x.id, productId: x.product_id, type: x.type,
      quantity: x.quantity, date: x.date,
      user: x.user_name, createdBy: x.user_name, note: x.note
    })));
    if (c.data) setCustomers(c.data.map(x => ({
      id: x.id, code: x.code, firstName: x.first_name, lastName: x.last_name,
      phone: x.phone, address: x.address, balance: x.balance
    })));
    if (pa.data) setPayables(pa.data.map(x => ({
      id: x.id, code: x.code, amount: x.amount, date: x.date, paidBy: x.paid_by
    })));
    if (e.data) setEmployees(e.data.map(x => ({
      id: x.id, name: x.name, phone: x.phone, email: x.email,
      role: x.role, loginCode: x.login_code, createdAt: x.created_at
    })));
  };

  useEffect(() => { loadAll(); }, [page]);

  const getBalance = (productId) => {
    let inn = 0, out = 0;
    movements.forEach(m => { if (m.productId === productId) { if (m.type === 'IN') inn += m.quantity; if (m.type === 'OUT') out += m.quantity; } });
    return inn - out;
  };
  const productsWithBalance = products.map(p => ({ ...p, balance: getBalance(p.id), amount: getBalance(p.id) * (p.wholesale || 0) }));
  const totalStockValue = productsWithBalance.reduce((s, p) => s + p.amount, 0);
  const totalIn = movements.filter(m => m.type === 'IN').reduce((s, m) => s + m.quantity, 0);
  const totalOut = movements.filter(m => m.type === 'OUT').reduce((s, m) => s + m.quantity, 0);

  const monthlyData = [
    { month: 'Sep', revenue: 3469500 },
    { month: 'Oct', revenue: 3598000 },
    { month: 'Nov', revenue: 3378500 },
    { month: 'Dec', revenue: totalStockValue },
  ];
  const regionData = productsWithBalance.filter(p => p.balance > 0).map(p => ({ name: `${p.code}`, sales: p.balance }));
  const pieData = productsWithBalance.filter(p => p.balance > 0).map(p => ({ name: `${p.code} ${p.size}`, value: p.amount }));
  const COLORS = ['#0f766e', '#2563eb', '#f59e0b'];

  function DashboardHome() {
    return (
      <div className="main-content">
        <div className="cards">
          <div className="card"><h4>Total Stock Value</h4><h1>D {totalStockValue.toLocaleString()}</h1><span className="trend up">▲ 12.5% vs last month</span></div>
          <div className="card"><h4>Customers</h4><h1>{customers.length}</h1><span className="trend up">▲ 8.2%</span></div>
          <div className="card"><h4>Total In / Out</h4><h1>{totalIn} / {totalOut}</h1><span className="trend down">▼ Out: {totalOut} pcs</span></div>
          <div className="card"><h4>Employees</h4><h1>{employees.length}</h1><span className="trend up">▲ Active</span></div>
        </div>
        <div className="charts-grid">
          <div className="panel chart-large">
            <div className="panel-head"><h3>Monthly Stock Value</h3><span className="badge success">Live</span></div>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={monthlyData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="month" /><YAxis /><Tooltip formatter={(v) => [`D ${v.toLocaleString()}`]} /><Line type="monotone" dataKey="revenue" stroke="#0f766e" strokeWidth={3} /></LineChart>
            </ResponsiveContainer>
          </div>
          <div className="panel">
            <h3>Sales by Product</h3>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={regionData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis /><Tooltip /><Bar dataKey="sales" fill="#2563eb" radius={[6,6,0,0]} /></BarChart>
            </ResponsiveContainer>
          </div>
          <div className="panel">
            <h3>Stock Value Share</h3>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart><Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label>{pieData.map((e,i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip formatter={(v) => [`D ${v.toLocaleString()}`]} /></PieChart>
            </ResponsiveContainer>
            <div className="legend">{pieData.map((d,i) => <span key={i}><i style={{background: COLORS[i % COLORS.length]}}></i>{d.name}</span>)}</div>
          </div>
        </div>
        <div className="panel">
          <div className="panel-head"><h3>Recent Activity</h3><button className="link-btn">View All →</button></div>
          <div className="table-wrapper">
            <table className="datatable">
              <thead><tr><th>Product</th><th>Employee</th><th>Date</th><th>Qty</th><th>Status</th></tr></thead>
              <tbody>
                {movements.length === 0 ? <tr><td colSpan="5">No activity yet</td></tr> :
                [...movements].slice(-5).reverse().map(m => {
                  const prod = products.find(p => p.id === m.productId);
                  return <tr key={m.id}><td>{prod ? `${prod.code} (${prod.size})` : '-'}</td><td>{m.user || m.createdBy || 'Employee'}</td><td>{m.date}</td><td>{m.quantity}</td><td><span className={m.type === 'IN' ? "badge success" : "badge danger"}>{m.type === 'IN' ? 'Completed' : 'Sold'}</span></td></tr>
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  function Stock() {
    const filtered = productsWithBalance.filter(p => (p.code + p.size).toLowerCase().includes(search.toLowerCase()));
    return (
      <div className="page-container"><div className="page-header"><h2>Stock Management</h2><span>View Only</span></div>
        <div className="table-wrapper"><table className="datatable">
          <thead><tr><th>Product</th><th>Size</th><th>Wholesale</th><th>Retail</th><th>Balance</th><th>Amount</th><th>Status</th></tr></thead>
          <tbody>{filtered.map(item => <tr key={item.id}><td>{item.code} - {item.name}</td><td>{item.size}</td><td>D {item.wholesale}</td><td>D {item.retail}</td><td>{item.balance}</td><td>D {item.amount.toLocaleString()}</td><td><span className={item.balance === 0 ? "badge danger" : "badge success"}>{item.balance === 0 ? "Out of Stock" : "Available"}</span></td></tr>)}</tbody>
        </table></div></div>
    );
  }

  function Movement() {
    return (
      <div className="page-container"><div className="page-header"><h2>Stock Movement</h2></div>
        <div className="table-wrapper"><table className="datatable">
          <thead><tr><th>Date</th><th>Product</th><th>Quantity</th><th>Type</th><th>Entered By</th></tr></thead>
          <tbody>{movements.map(item => { const prod = products.find(p => p.id === item.productId); return <tr key={item.id}><td>{item.date}</td><td>{prod ? `${prod.code} (${prod.size})` : '-'}</td><td>{item.quantity}</td><td><span className={item.type === 'IN' ? "badge success" : "badge danger"}>{item.type}</span></td><td>{item.user || '-'}</td></tr> })}</tbody>
        </table></div></div>
    );
  }

  function Customers() {
    return (
      <div className="page-container"><div className="page-header"><h2>Customers</h2></div>
        <div className="table-wrapper"><table className="datatable">
          <thead><tr><th>Code</th><th>Name</th><th>Phone</th><th>Balance</th><th>Status</th></tr></thead>
          <tbody>{customers.map(c => <tr key={c.id}><td>{c.code}</td><td>{c.firstName} {c.lastName}</td><td>{c.phone || '-'}</td><td>D {c.balance || 0}</td><td><span className={c.balance > 0 ? "badge warning" : "badge success"}>{c.balance > 0 ? "Owing" : "Paid"}</span></td></tr>)}</tbody>
        </table></div></div>
    );
  }

  function Payables() {
    return (
      <div className="page-container"><div className="page-header"><h2>Accounts Payable</h2></div>
        <div className="table-wrapper"><table className="datatable">
          <thead><tr><th>Date</th><th>Code</th><th>Paid</th><th>Entered By</th></tr></thead>
          <tbody>{payables.length === 0 ? <tr><td colSpan="4">No payables yet</td></tr> : payables.map(item => <tr key={item.id}><td>{item.date}</td><td>{item.code}</td><td>D {item.amount}</td><td>{item.paidBy || '-'}</td></tr>)}</tbody>
        </table></div></div>
    );
  }

  // ===== EMPLOYEES - ✅ FIXED TO SUPABASE =====
  function Employees() {
    const [empTab, setEmpTab] = useState("register");
    const [name, setName] = useState(""); const [phone, setPhone] = useState(""); const [msg, setMsg] = useState(""); const [lastCode, setLastCode] = useState("");

    const registerEmployee = async (e) => {
      e.preventDefault(); setMsg(""); setLastCode("");
      if (!name || !phone) return setMsg("Fill name and phone");

      // ✅ Generate code and check in Supabase, not Dexie
      let code = "";
      let exists = true;
      while (exists) {
        code = `EMP-${Math.floor(1000 + Math.random() * 9000)}`;
        const { data } = await supabase.from('users').select('id').eq('login_code', code).single();
        exists = !!data;
      }

      // ✅ Save to Supabase - Login will find it
      const { data, error } = await supabase.from('users').insert([{
        name: name.trim(), phone: phone.trim(),
        email: '', password: '', role: 'employee', login_code: code,
      }]).select().single();

      if (error) return setMsg("Failed: " + error.message);

      setLastCode(code);
      setMsg(`Employee ${name} registered! Code: ${code}`);
      setName(""); setPhone("");
      loadAll(); // Refresh list
    };

    const removeEmployee = async (id, empName) => {
      if (window.confirm(`Remove ${empName}?`)) {
        await supabase.from('users').delete().eq('id', id);
        loadAll();
      }
    };
    const copyCode = (code) => { navigator.clipboard.writeText(code); alert(`Copied ${code}`); };

    return (
      <div className="page-container">
        <div className="page-header"><h2>Employees</h2><span>{employees.length} total</span></div>
        <div className="tabs">
          <button className={empTab === 'register' ? 'tab active' : 'tab'} onClick={() => setEmpTab('register')}>＋ Register Employee</button>
          <button className={empTab === 'list' ? 'tab active' : 'tab'} onClick={() => setEmpTab('list')}>👥 Employee List ({employees.length})</button>
        </div>
        {empTab === 'register' && (
          <div className="form-page">
            <div className="form-card">
              <div className="form-icon">👤</div>
              <h3>Register New Employee</h3><p className="form-sub">CEO creates account, system generates login code</p>
              {lastCode && (
                <div className="success-box">
                  <h4>✅ SEND THIS CODE TO EMPLOYEE</h4><h1>{lastCode}</h1>
                  <button onClick={() => copyCode(lastCode)}>📋 Copy Code - Send on WhatsApp</button>
                  <p>Employee will use this code to login on his laptop</p>
                </div>
              )}
              <form onSubmit={registerEmployee}>
                <label>Full Name *</label><input value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Lamin Jallow" required />
                <label>Phone Number *</label><input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+220 ..." required />
                <label>Position</label><select><option>Sales Employee</option><option>Store Keeper</option><option>Cashier</option></select>
                <button className="primary-btn">Generate Code for Employee →</button>
                <div className="form-msg">{msg}</div>
              </form>
              <p className="form-note">Tip: After generating, click <b>Employee List</b> tab to see all employees.</p>
            </div>
          </div>
        )}
        {empTab === 'list' && (
          <div>
            <div className="list-head"><input placeholder="🔍 Search employee..." onChange={e=>setSearch(e.target.value)} /><span>{employees.length} employees found</span></div>
            <div className="table-wrapper"><table className="datatable">
              <thead><tr><th>Employee</th><th>Phone</th><th>Login Code</th><th>Created</th><th>Action</th></tr></thead>
              <tbody>
                {employees.length === 0 ? <tr><td colSpan="5">No employees yet. Go to Register tab.</td></tr> :
                employees.filter(emp => emp.name.toLowerCase().includes(search.toLowerCase())).map(emp => (
                  <tr key={emp.id}>
                    <td><div className="emp-cell"><div className="avatar">{emp.name.charAt(0)}</div><div><b>{emp.name}</b><br/><small>{emp.role}</small></div></div></td>
                    <td>{emp.phone}</td>
                    <td><b className="code-badge">{emp.loginCode}</b> <button onClick={()=>copyCode(emp.loginCode)} className="small-btn">Copy</button></td>
                    <td>{emp.createdAt?.slice(0,10) || '-'}</td>
                    <td><button onClick={()=>removeEmployee(emp.id, emp.name)} className="danger-btn">Remove</button></td>
                  </tr>
                ))}
              </tbody>
            </table></div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="dashcontainer">
      <div className="sidebar">
        <div className="logo">⬢ NJIE & SISSOHO</div>
        <div className="profile"><div className="img">{user?.name?.charAt(0) || 'A'}</div><div><h3>{user?.name || 'Admin'}</h3><p>{user?.email}</p></div></div>
        <p className="menu-label">MAIN MENU</p>
        <ul className="menu">
          <li className={page==='dashboard'?'active':''} onClick={() => setPage("dashboard")}>📊 Dashboard</li>
          <li className={page==='stock'?'active':''} onClick={() => setPage("stock")}>📦 Stock</li>
          <li className={page==='movement'?'active':''} onClick={() => setPage("movement")}>🔄 Movement</li>
          <li className={page==='customers'?'active':''} onClick={() => setPage("customers")}>👥 Customers</li>
          <li className={page==='payables'?'active':''} onClick={() => setPage("payables")}>💳 Payables</li>
          <li className={page==='employees'?'active':''} onClick={() => setPage("employees")}>👤 Employees</li>
        </ul>
        <p className="menu-label">SYSTEM</p>
        <ul className="menu"><li onClick={onLogout}>🚪 Logout</li></ul>
      </div>
      <div className="rightbar">
        <div className="topbar">
          <input className="search-input" placeholder="🔍 Search products, customers..." value={search} onChange={e=>setSearch(e.target.value)} />
          <div className="top-actions"><span>🔔</span><div className="top-profile"><div className="img">A</div><div><b>{user?.name}</b><br/><small>CEO / Admin</small></div></div></div>
        </div>
        {page === "dashboard" && <DashboardHome />}
        {page === "stock" && <Stock />}
        {page === "movement" && <Movement />}
        {page === "customers" && <Customers />}
        {page === "payables" && <Payables />}
        {page === "employees" && <Employees />}
      </div>
    </div>
  );
}