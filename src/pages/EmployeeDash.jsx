import { useState, useEffect } from "react";
import { supabase } from "../database/supabase";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import "../style/employee.css";

export default function EmployeeDash({ user, onLogout }) {
  const [page, setPage] = useState("dashboard");
  const [products, setProducts] = useState([]);
  const [movements, setMovements] = useState([]);
  const [customers, setCustomers] = useState([]);

  const loadAll = async () => {
    const [p, m, c] = await Promise.all([
      supabase.from('products').select('*').order('id'),
      supabase.from('movements').select('*').order('id'),
      supabase.from('customers').select('*').order('id'),
    ]);
    if (p.data) setProducts(p.data);
    if (m.data) setMovements(m.data.map(x => ({ id: x.id, productId: x.product_id, type: x.type, quantity: x.quantity, date: x.date, user: x.user_name })));
    if (c.data) setCustomers(c.data.map(x => ({ id: x.id, code: x.code, firstName: x.first_name, lastName: x.last_name, phone: x.phone, address: x.address, balance: x.balance })));
  };
  useEffect(() => { loadAll(); }, [page]);

  const todayStr = new Date().toISOString().slice(0, 10);
  const now = new Date();
  const startOfWeek = new Date(now); startOfWeek.setDate(now.getDate() - now.getDay());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const mySales = movements.filter(m => m.user === user?.name && m.type === 'OUT');
  const soldToday = mySales.filter(m => m.date === todayStr).reduce((s, m) => s + m.quantity, 0);
  const soldWeek = mySales.filter(m => new Date(m.date) >= startOfWeek).reduce((s, m) => s + m.quantity, 0);
  const soldMonth = mySales.filter(m => new Date(m.date) >= startOfMonth).reduce((s, m) => s + m.quantity, 0);
  const soldTotal = mySales.reduce((s, m) => s + m.quantity, 0);

  const last7Days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().slice(0, 10);
    last7Days.push({ day: d.toLocaleDateString('en', { weekday: 'short' }), sold: mySales.filter(m => m.date === dateStr).reduce((s, m) => s + m.quantity, 0) });
  }
  const barData = [{ name: 'Today', sold: soldToday }, { name: 'Week', sold: soldWeek }, { name: 'Month', sold: soldMonth }, { name: 'Total', sold: soldTotal }];

  // ===== PROFESSIONAL FORM WRAPPER - Reuse for all 4 forms =====
  function FormCard({ icon, title, sub, children, onSubmit, buttonText }) {
    return (
      <div className="form-page">
        <div className="form-card emp-form-card">
          <div className="form-icon">{icon}</div>
          <h3>{title}</h3>
          <p className="form-sub">{sub}</p>
          <form onSubmit={onSubmit}>{children}<button className="primary-btn emp-btn">{buttonText}</button></form>
        </div>
      </div>
    );
  }

  const [prod, setProd] = useState({ code: "", size: "", wholesale: "", retail: "" });
  const saveProduct = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from('products').insert([{ code: prod.code, size: prod.size, name: `Hybrid Mattress ${prod.code}`, wholesale: Number(prod.wholesale), retail: Number(prod.retail) }]);
    if (error) return alert("Failed: " + error.message);
    alert("✅ Product added! Admin can now see it."); setProd({ code: "", size: "", wholesale: "", retail: "" }); loadAll();
  };

  const [mov, setMov] = useState({ productId: "", type: "IN", quantity: "", date: todayStr });
  const saveMovement = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from('movements').insert([{ product_id: Number(mov.productId), type: mov.type, quantity: Number(mov.quantity), date: mov.date, user_name: user.name }]);
    if (error) return alert("Failed: " + error.message);
    alert("✅ Movement saved! Chart updated."); loadAll();
  };

  const [cust, setCust] = useState({ firstName: "", lastName: "", phone: "", address: "" });
  const saveCustomer = async (e) => {
    e.preventDefault();
    const { count } = await supabase.from('customers').select('*', { count: 'exact', head: true });
    const code = `A${String((count || 0) + 1).padStart(4, '0')}`;
    const { error } = await supabase.from('customers').insert([{ code, first_name: cust.firstName, last_name: cust.lastName, phone: cust.phone, address: cust.address, balance: 0 }]);
    if (error) return alert("Failed: " + error.message);
    alert(`✅ Customer ${code} added!`); setCust({ firstName: "", lastName: "", phone: "", address: "" }); loadAll();
  };

  const [pay, setPay] = useState({ code: "", amount: "", date: todayStr });
  const savePayable = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from('payables').insert([{ code: pay.code, amount: Number(pay.amount), date: pay.date, paid_by: user.name }]);
    if (error) return alert("Failed: " + error.message);
    alert("✅ Payable recorded!"); loadAll();
  };

  return (
    <div className="dashcontainer">
      <div className="sidebar">
        <div className="logo">⬢ NJIE & SISSOHO</div>
        <div className="profile"><div className="img">E</div><div><h3>{user.name}</h3><p>Employee • {user.loginCode}</p></div></div>
        <p className="menu-label">MAIN MENU</p>
        <ul className="menu">
          <li className={page === "dashboard" ? 'active' : ''} onClick={() => setPage("dashboard")}>📊 My Dashboard</li>
          <li className={page === "add-product" ? 'active' : ''} onClick={() => setPage("add-product")}>📦 Add Product</li>
          <li className={page === "add-movement" ? 'active' : ''} onClick={() => setPage("add-movement")}>🔄 Add Movement</li>
          <li className={page === "add-customer" ? 'active' : ''} onClick={() => setPage("add-customer")}>👥 Add Customer</li>
          <li className={page === "add-payable" ? 'active' : ''} onClick={() => setPage("add-payable")}>💳 Add Payable</li>
        </ul>
        <p className="menu-label">SYSTEM</p>
        <ul className="menu"><li onClick={onLogout}>🚪 Logout</li></ul>
      </div>

      <div className="rightbar">
        <div className="topbar"><h2>Employee Dashboard - {user.name}</h2><span>Today: {soldToday} sold • Week: {soldWeek} • Month: {soldMonth}</span></div>

        {page === "dashboard" && (
          <div className="main-content">
            <div className="cards">
              <div className="card"><h4>📅 Sold Today</h4><h1>{soldToday} pcs</h1><span className="trend up">You today</span></div>
              <div className="card"><h4>📆 Sold This Week</h4><h1>{soldWeek} pcs</h1><span className="trend up">Mon - Sun</span></div>
              <div className="card"><h4>🗓️ Sold This Month</h4><h1>{soldMonth} pcs</h1><span className="trend up">{now.toLocaleString('en', { month: 'long' })}</span></div>
              <div className="card"><h4>🏆 Total Sold</h4><h1>{soldTotal} pcs</h1><span className="trend up">All time</span></div>
            </div>
            <div className="charts-grid">
              <div className="panel chart-large"><div className="panel-head"><h3>📈 My Sales - Last 7 Days</h3><span className="badge success">Live</span></div>
                <ResponsiveContainer width="100%" height={220}><LineChart data={last7Days}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="day" /><YAxis /><Tooltip /><Line type="monotone" dataKey="sold" stroke="#0f766e" strokeWidth={3} /></LineChart></ResponsiveContainer>
              </div>
              <div className="panel"><h3>📊 Today / Week / Month</h3>
                <ResponsiveContainer width="100%" height={220}><BarChart data={barData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis /><Tooltip /><Bar dataKey="sold" fill="#2563eb" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* ===== 1. ADD PRODUCT - PROFESSIONAL ===== */}
        {page === "add-product" && (
          <FormCard icon="📦" title="Add New Product" sub="Add a new mattress model to stock" onSubmit={saveProduct} buttonText="Save Product →">
            <div className="form-grid">
              <div><label>Model Code *</label><input value={prod.code} onChange={e => setProd({ ...prod, code: e.target.value })} placeholder="e.g. 005 / 068 / 032" required /></div>
              <div><label>Size *</label><input value={prod.size} onChange={e => setProd({ ...prod, size: e.target.value })} placeholder="e.g. 180*200*30" required /></div>
              <div><label>Wholesale Price (D) *</label><input type="number" value={prod.wholesale} onChange={e => setProd({ ...prod, wholesale: e.target.value })} placeholder="e.g. 15000" required /></div>
              <div><label>Retail Price (D) *</label><input type="number" value={prod.retail} onChange={e => setProd({ ...prod, retail: e.target.value })} placeholder="e.g. 18000" required /></div>
            </div>
            <p className="form-note">💡 This product will appear in CEO Dashboard in USA instantly.</p>
          </FormCard>
        )}

        {/* ===== 2. ADD MOVEMENT - PROFESSIONAL ===== */}
        {page === "add-movement" && (
          <FormCard icon="🔄" title="Stock Movement" sub="Record stock received (IN) or sold (OUT)" onSubmit={saveMovement} buttonText="Save Movement →">
            <div className="form-grid">
              <div><label>Product *</label><select value={mov.productId} onChange={e => setMov({ ...mov, productId: e.target.value })} required><option value="">Select Product</option>{products.map(p => <option key={p.id} value={p.id}>{p.code} ({p.size})</option>)}</select></div>
              <div><label>Type *</label><select value={mov.type} onChange={e => setMov({ ...mov, type: e.target.value })}><option value="IN">📥 IN - Received</option><option value="OUT">📤 OUT - Sold</option></select></div>
              <div><label>Quantity *</label><input type="number" value={mov.quantity} onChange={e => setMov({ ...mov, quantity: e.target.value })} placeholder="e.g. 10" required /></div>
              <div><label>Date *</label><input type="date" value={mov.date} onChange={e => setMov({ ...mov, date: e.target.value })} /></div>
            </div>
            <p className="form-note">💡 OUT will reduce stock and update your chart. IN will increase stock.</p>
          </FormCard>
        )}

        {/* ===== 3. ADD CUSTOMER - PROFESSIONAL ===== */}
        {page === "add-customer" && (
          <FormCard icon="👥" title="Add New Customer" sub="Customer code is generated automatically (A0001, A0002...)" onSubmit={saveCustomer} buttonText="Save Customer →">
            <div className="form-grid">
              <div><label>First Name *</label><input value={cust.firstName} onChange={e => setCust({ ...cust, firstName: e.target.value })} placeholder="e.g. Lamin" required /></div>
              <div><label>Last Name</label><input value={cust.lastName} onChange={e => setCust({ ...cust, lastName: e.target.value })} placeholder="e.g. Jallow" /></div>
              <div><label>Phone Number</label><input value={cust.phone} onChange={e => setCust({ ...cust, phone: e.target.value })} placeholder="+220 ..." /></div>
              <div><label>Address</label><input value={cust.address} onChange={e => setCust({ ...cust, address: e.target.value })} placeholder="e.g. Sukuta" /></div>
            </div>
            <p className="form-note">💡 Customer will appear in CEO Dashboard with balance D 0.</p>
          </FormCard>
        )}

        {/* ===== 4. ADD PAYABLE - PROFESSIONAL ===== */}
        {page === "add-payable" && (
          <FormCard icon="💳" title="Add Payable" sub="Record payment received from a customer" onSubmit={savePayable} buttonText="Record Payment →">
            <div className="form-grid">
              <div><label>Customer Code *</label><select value={pay.code} onChange={e => setPay({ ...pay, code: e.target.value })} required><option value="">Select Customer</option>{customers.map(c => <option key={c.id} value={c.code}>{c.code} - {c.firstName} {c.lastName}</option>)}</select></div>
              <div><label>Amount Paid (D) *</label><input type="number" value={pay.amount} onChange={e => setPay({ ...pay, amount: e.target.value })} placeholder="e.g. 5000" required /></div>
              <div><label>Date *</label><input type="date" value={pay.date} onChange={e => setPay({ ...pay, date: e.target.value })} /></div>
              <div><label>Recorded By</label><input value={user.name} disabled style={{ background: '#f1f5f9' }} /></div>
            </div>
            <p className="form-note">💡 This payment will show in CEO Payables instantly.</p>
          </FormCard>
        )}
      </div>
    </div>
  );
}