import React, { useState, useEffect, useMemo } from 'react'
import '../style/expense.css'

const money = (n) => 'D ' + Number(n || 0).toLocaleString()
const usd = (n) => '$ ' + Number(n || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })
const today = () => new Date().toISOString().slice(0, 10)
const thisMonth = () => new Date().toISOString().slice(0, 7)
const COLORS = ['#0f2043','#c9a227','#16a34a','#2563eb','#dc2626','#9333ea','#ea580c','#0891b2','#65a30d','#db2777']

const CATEGORIES = [
  'Office Supplies','Software','Marketing','Travel','Equipment','Utilities',
  'Professional Service','Rent','Administration & compliance','Payroll',
  'Transportation','Meals','Other'
]

const SEED_EXPENSES = [
  { id: 1, date: '2026-12-01', vendor: '', description: 'shop', category: 'Rent', payment: 'Cash', amount: 325000, paid: 250000, balance: 75000, month: '2026-12', notes: '' },
  { id: 2, date: '2026-12-09', vendor: '', description: 'small corner office', category: 'Equipment', payment: 'Cash', amount: 66000, paid: 35000, balance: 31000, month: '2026-12', notes: '' },
  { id: 3, date: '2026-12-09', vendor: '', description: 'laptop', category: 'Equipment', payment: 'Cash', amount: 20000, paid: 20000, balance: 0, month: '2026-12', notes: '' },
  { id: 4, date: '2026-12-09', vendor: '', description: 'Banner', category: 'Marketing', payment: 'Cash', amount: 7500, paid: 5000, balance: 2500, month: '2026-12', notes: '' },
  { id: 5, date: '2026-12-12', vendor: 'Muhammed Sankoh', description: 'computer software', category: 'Software', payment: 'Cash', amount: 29000, paid: 29000, balance: 0, month: '2026-12', notes: '' },
  { id: 6, date: '2026-12-12', vendor: '', description: 'Taxi', category: 'Transportation', payment: 'Cash', amount: 500, paid: 500, balance: 0, month: '2026-12', notes: '' },
  { id: 7, date: '2026-12-12', vendor: '', description: 'phone', category: 'Equipment', payment: 'Cash', amount: 600, paid: 600, balance: 0, month: '2026-12', notes: '' },
  { id: 8, date: '2026-12-12', vendor: 'Sarjo Njie', description: 'Paint shop', category: 'Rent', payment: 'Cash', amount: 4500, paid: 4500, balance: 0, month: '2026-12', notes: '' },
]

const SEED_PRODUCTS = [
  { id: 1, name: '005 (180*200*30)', wholesale: 13500, retail: 15500, receive: 257, openingSale: 10 },
  { id: 2, name: '068 (180*200*30)', wholesale: 14000, retail: 16000, receive: 257, openingSale: 0 },
  { id: 3, name: '032 (180*200*30)', wholesale: 14500, retail: 16500, receive: 233, openingSale: 0 },
  { id: 4, name: '005 (190*200*30)', wholesale: 0, retail: 0, receive: 7, openingSale: 0 },
  { id: 5, name: '068 (190*200*30)', wholesale: 0, retail: 0, receive: 7, openingSale: 0 },
  { id: 6, name: '032 (190*200*30)', wholesale: 0, retail: 0, receive: 8, openingSale: 0 },
  { id: 7, name: '005 (200*200*30)', wholesale: 0, retail: 0, receive: 7, openingSale: 0 },
  { id: 8, name: '068 (200*200*30)', wholesale: 0, retail: 0, receive: 7, openingSale: 0 },
  { id: 9, name: '032 (200*200*30)', wholesale: 0, retail: 0, receive: 8, openingSale: 0 },
]

const SEED_PURCHASES = [
  { id: 1, date: '2026-10-19', vendor: '', invoice: 'XZX260930J', product: '005 (180*200*30)', payment: 'Bank Transfer', perUnit: 49.44, qty: 257, amount: 12706, paid: 12706, month: '2026-10', shipment: 2300, loading: 0, offloading: 0, clearing: 2223 },
  { id: 2, date: '2026-10-19', vendor: '', invoice: 'XZX260930J', product: '068 (180*200*30)', payment: 'Bank Transfer', perUnit: 50.44, qty: 257, amount: 12963, paid: 12963, month: '2026-10', shipment: 2300, loading: 0, offloading: 0, clearing: 2222 },
  { id: 3, date: '2026-10-19', vendor: '', invoice: 'XZX260930J', product: '032 (180*200*30)', payment: 'Bank Transfer', perUnit: 51.44, qty: 258, amount: 13272, paid: 13272, month: '2026-10', shipment: 2300, loading: 0, offloading: 27, clearing: 2222 },
  { id: 4, date: '2026-10-19', vendor: '', invoice: 'XZX260930J', product: '005 (190*200*30)', payment: 'Bank Transfer', perUnit: 50.44, qty: 7, amount: 353, paid: 353, month: '2026-10', shipment: 0, loading: 0, offloading: 8, clearing: 0 },
  { id: 5, date: '2026-10-19', vendor: '', invoice: 'XZX260930J', product: '068 (190*200*30)', payment: 'Bank Transfer', perUnit: 52.72, qty: 7, amount: 369, paid: 369, month: '2026-10', shipment: 0, loading: 0, offloading: 8, clearing: 0 },
  { id: 6, date: '2026-10-19', vendor: '', invoice: 'XZX260930J', product: '032 (190*200*30)', payment: 'Bank Transfer', perUnit: 53.72, qty: 8, amount: 430, paid: 430, month: '2026-10', shipment: 0, loading: 0, offloading: 8, clearing: 0 },
  { id: 7, date: '2026-10-19', vendor: '', invoice: 'XZX260930J', product: '005 (200*200*30)', payment: 'Bank Transfer', perUnit: 54.46, qty: 7, amount: 381, paid: 381, month: '2026-10', shipment: 0, loading: 0, offloading: 8, clearing: 0 },
  { id: 8, date: '2026-10-19', vendor: '', invoice: 'XZX260930J', product: '068 (200*200*30)', payment: 'Bank Transfer', perUnit: 55.46, qty: 7, amount: 388, paid: 388, month: '2026-10', shipment: 0, loading: 0, offloading: 8, clearing: 0 },
  { id: 9, date: '2026-10-19', vendor: '', invoice: 'XZX260930J', product: '032 (200*200*30)', payment: 'Bank Transfer', perUnit: 56.46, qty: 8, amount: 452, paid: 452, month: '2026-10', shipment: 0, loading: 0, offloading: 8, clearing: 0 },
]

function load(key, seed) {
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    return saved && saved.length ? saved : seed
  } catch { return seed }
}

function exportCSV(filename, rows) {
  if (!rows.length) return alert('No data to export')
  const headers = Object.keys(rows[0])
  const csv = [headers.join(','),
    ...rows.map(r => headers.map(h => `"${String(r[h] ?? '').replaceAll('"', '""')}"`).join(','))
  ].join('\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
  a.download = filename
  a.click()
}

const purchaseTotalCost = (p) =>
  +p.amount + (+p.shipment || 0) + (+p.loading || 0) + (+p.offloading || 0) + (+p.clearing || 0)

export default function Expense() {
  const [page, setPage] = useState('dashboard')
  const [search, setSearch] = useState('')
  const [filterMonth, setFilterMonth] = useState('')
  const [filterPayment, setFilterPayment] = useState('')

  const [expenses, setExpenses] = useState(() => load('ns-expenses-v4', SEED_EXPENSES))
  const [products] = useState(() => load('ns-products-v1', SEED_PRODUCTS))
  const [sales] = useState(() => load('ns-sales-v1', []))
  const [purchases, setPurchases] = useState(() => load('ns-purchases-v2', SEED_PURCHASES))

  useEffect(() => localStorage.setItem('ns-expenses-v4', JSON.stringify(expenses)), [expenses])
  useEffect(() => localStorage.setItem('ns-purchases-v2', JSON.stringify(purchases)), [purchases])

  const stock = products.map(p => {
    const sold = p.openingSale + sales.filter(s => s.product === p.name)
      .reduce((sum, s) => sum + +s.qty, 0)
    const balance = p.receive - sold
    return { ...p, sold, balance, stockValue: balance * p.wholesale }
  })

  const totals = useMemo(() => {
    const expAmount = expenses.reduce((s, e) => s + +e.amount, 0)
    const expPaid = expenses.reduce((s, e) => s + +e.paid, 0)
    const salesAmount = sales.reduce((s, e) => s + +e.amount, 0)
    const salesPaid = sales.reduce((s, e) => s + +e.paid, 0)
    const purchaseCost = purchases.reduce((s, p) => s + purchaseTotalCost(p), 0)
    const cash = expenses.filter(e => e.payment === 'Cash').reduce((s, e) => s + +e.paid, 0)
    const bank = expenses.filter(e => e.payment === 'Bank Transfer').reduce((s, e) => s + +e.paid, 0)
    return {
      expAmount, expPaid, expBalance: expAmount - expPaid,
      salesAmount, salesPaid, salesBalance: salesAmount - salesPaid,
      purchaseCost, cash, bank,
      percent: expAmount ? Math.round(expPaid / expAmount * 100) : 0,
      profit: salesPaid - expPaid
    }
  }, [expenses, sales, purchases])

  const chartCategories = [...new Map(
    [...CATEGORIES, ...expenses.map(e => e.category).filter(Boolean)]
      .map(c => [c.toLowerCase(), c])
  ).values()]

  const chart = chartCategories.map(cat => ({
    cat,
    total: expenses.filter(e => e.category?.toLowerCase() === cat.toLowerCase())
      .reduce((s, e) => s + +e.paid, 0)
  }))

  const filteredExpenses = expenses.filter(e =>
    (!search || JSON.stringify(e).toLowerCase().includes(search.toLowerCase())) &&
    (!filterMonth || e.month === filterMonth) &&
    (!filterPayment || e.payment === filterPayment)
  )

  const menu = [
    ['dashboard', '▦ Dashboard'],
    ['entry', '🧾 Entry Expenses'],
    ['purchase', '🏭 Purchase'],
    ['reports', '📊 Profit Report'],
  ]

  return (
    <div className="expencontainer">
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-icon">N&S</div>
          <div><h3>NJIE & SISSOHO</h3><p>ENTERPRISE</p></div>
        </div>
        <div className="profile">
          <div className="avatar">MS</div>
          <div><h4>Muhammed Sankoh</h4><p>Expenses • EMP-8472</p></div>
        </div>
        <nav className="menu">
          {menu.map(([key, label]) => (
            <button key={key} className={page === key ? 'active' : ''}
              onClick={() => setPage(key)}>{label}</button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <p>📍 Abuko Highway</p><span>+220 87 799 6485</span>
          <button className="logbtn">Logout</button>
        </div>
      </aside>

      <main className="right">
        <header className="r-top">
          <div>
            <p className="greet">Good morning, Muhammed Sankoh</p>
            <p className="work">{new Date().toDateString()}</p>
          </div>
          <div className="exp-handler">
            <span>MS</span>
            <div><p className="n">Muhammed Sankoh</p><p>Handling Expenses</p></div>
          </div>
        </header>

        {page === 'dashboard' && (
          <DashboardPage
            expenses={expenses} filteredExpenses={filteredExpenses}
            setExpenses={setExpenses} purchases={purchases} stock={stock}
            totals={totals} chart={chart}
            search={search} setSearch={setSearch}
            filterMonth={filterMonth} setFilterMonth={setFilterMonth}
            filterPayment={filterPayment} setFilterPayment={setFilterPayment}
            goEntry={() => setPage('entry')} goPurchase={() => setPage('purchase')}
          />
        )}

        {page === 'entry' && (
          <EntryPage expenses={filteredExpenses} setExpenses={setExpenses}
            search={search} setSearch={setSearch}
            filterMonth={filterMonth} setFilterMonth={setFilterMonth}
            filterPayment={filterPayment} setFilterPayment={setFilterPayment} />
        )}

        {page === 'purchase' && (
          <PurchasePage purchases={purchases} setPurchases={setPurchases} />
        )}

        {page === 'reports' && (
          <ReportsPage totals={totals} stock={stock} chart={chart} />
        )}
      </main>
    </div>
  )
}

function DashboardPage({
  expenses, filteredExpenses, setExpenses, purchases, stock, totals, chart,
  search, setSearch, filterMonth, setFilterMonth,
  filterPayment, setFilterPayment, goEntry, goPurchase
}) {
  const maxChart = Math.max(...chart.map(c => c.total), 1)
  const topCategories = chart.filter(c => c.total > 0).sort((a, b) => b.total - a.total)
  const maxTop = Math.max(...topCategories.map(c => c.total), 1)

  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  const monthly = monthNames.map((m, i) => ({
    m,
    expense: expenses.filter(e => +e.month?.slice(5, 7) === i + 1).reduce((s, e) => s + +e.paid, 0),
    purchase: purchases.filter(p => +p.month?.slice(5, 7) === i + 1).reduce((s, p) => s + +p.amount * 75, 0),
  }))
  const maxMonthly = Math.max(...monthly.map(x => Math.max(x.expense, x.purchase)), 1)
  const linePoints = (key) => monthly.map((x, i) =>
    `${(i / 11) * 560 + 20},${220 - (x[key] / maxMonthly) * 190}`).join(' ')

  const purchaseProducts = [...new Set(purchases.map(p => p.product))].map(product => ({
    product,
    qty: purchases.filter(p => p.product === product).reduce((s, p) => s + +p.qty, 0),
    amount: purchases.filter(p => p.product === product).reduce((s, p) => s + +p.amount, 0),
  })).sort((a, b) => b.qty - a.qty)
  const maxPurchaseQty = Math.max(...purchaseProducts.map(p => p.qty), 1)
  const maxStock = Math.max(...stock.map(p => p.receive), 1)

  let pieStart = 0
  const pieGradient = topCategories.length
    ? topCategories.map((c, i) => {
        const percent = totals.expPaid ? c.total / totals.expPaid * 100 : 0
        const part = `${COLORS[i % COLORS.length]} ${pieStart}% ${pieStart + percent}%`
        pieStart += percent
        return part
      }).join(', ')
    : '#e2e8f0 0 100%'

  const purchaseQty = purchases.reduce((s, p) => s + +p.qty, 0)
  const purchaseAmount = purchases.reduce((s, p) => s + +p.amount, 0)
  const stockBalance = stock.reduce((s, p) => s + p.balance, 0)
  const stockValue = stock.reduce((s, p) => s + p.stockValue, 0)
  const biggest = topCategories[0]

  return (
    <section className="dashboard">
      <div className="dash-title">
        <div><h2>Business Overview</h2><p>Njie & Sissoho Enterprise • Abuko Highway</p></div>
        <div className="dash-actions">
          <button onClick={goEntry}>+ Add Expense</button>
          <button className="gold-btn" onClick={goPurchase}>+ Add Purchase</button>
        </div>
      </div>

      <div className="cards">
        <Card icon="💰" color="blue" label="Total Expenses" value={money(totals.expAmount)} />
        <Card icon="✓" color="green" label="Total Paid" value={money(totals.expPaid)} />
        <Card icon="!" color="red" label="Balance Remaining" value={money(totals.expBalance)} />
        <Card icon="🧾" color="gold" label="Expense Records" value={expenses.length} />
      </div>

      <div className="cards" style={{ marginTop: 18 }}>
        <Card icon="🏭" color="blue" label="Purchase Amount" value={usd(purchaseAmount)} />
        <Card icon="📦" color="gold" label="Purchase QTY" value={purchaseQty} />
        <Card icon="🛏️" color="green" label="Stock Balance" value={stockBalance} />
        <Card icon="🏆" color="red" label="Biggest Expense" value={biggest ? biggest.cat : '-'} />
      </div>

      <div className="dash-grid">
        <div className="panel">
          <div className="panel-header"><h3>Expense by Category</h3>
            <span className="chart-total">{money(totals.expPaid)}</span></div>
          <div className="barchart category-chart">
            {chart.map((c, i) => (
              <div className="bar-item" key={c.cat} title={`${c.cat}: ${money(c.total)}`}>
                <span className="bar-value">{c.total ? Math.round(c.total / 1000) + 'k' : ''}</span>
                <div className="bars">
                  <div className="bar" style={{ height: (c.total / maxChart * 100) + '%', background: COLORS[i % COLORS.length] }}></div>
                </div>
                <span className="bar-label category-label">{c.cat}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-header"><h3>Payment Summary</h3></div>
          <div className="donut-wrap">
            <div className="donut" style={{ background: `conic-gradient(#16a34a 0 ${totals.percent}%, #e2e8f0 ${totals.percent}% 100%)` }}>
              <div><h3>{totals.percent}%</h3><p>Paid</p></div>
            </div>
          </div>
          <div className="summary">
            <div><span><i className="dot cash"></i>Cash</span><strong>{money(totals.cash)}</strong></div>
            <div><span><i className="dot bank"></i>Bank Transfer</span><strong>{money(totals.bank)}</strong></div>
            <div><span><i className="dot red-dot"></i>Balance</span><strong>{money(totals.expBalance)}</strong></div>
          </div>
          <div className="progress"><div style={{ width: totals.percent + '%' }}></div></div>
          <p className="small-text">{totals.percent}% of expenses already paid</p>
        </div>
      </div>

      <div className="dash-grid">
        <div className="panel">
          <div className="panel-header"><h3>Monthly Trend</h3>
            <div className="legend">
              <span><i className="dot navy"></i>Expenses</span>
              <span><i className="dot gold-dot"></i>Purchase (Dalasis)</span>
            </div>
          </div>
          <svg className="line-chart" viewBox="0 0 600 250" preserveAspectRatio="none">
            {[40, 90, 140, 190, 220].map(y => (
              <line key={y} x1="20" x2="580" y1={y} y2={y} stroke="#e2e8f0" strokeWidth="1" />
            ))}
            <polyline points={linePoints('purchase')} fill="none" stroke="#c9a227" strokeWidth="4" strokeLinejoin="round" />
            <polyline points={linePoints('expense')} fill="none" stroke="#0f2043" strokeWidth="4" strokeLinejoin="round" />
            {monthly.map((x, i) => (
              <g key={x.m}>
                <circle cx={(i / 11) * 560 + 20} cy={220 - (x.expense / maxMonthly) * 190} r="5" fill="#0f2043" />
                <circle cx={(i / 11) * 560 + 20} cy={220 - (x.purchase / maxMonthly) * 190} r="5" fill="#c9a227" />
              </g>
            ))}
          </svg>
          <div className="month-labels">{monthNames.map(m => <span key={m}>{m}</span>)}</div>
        </div>

        <div className="panel">
          <div className="panel-header"><h3>Category Share</h3></div>
          <div className="donut-wrap">
            <div className="pie" style={{ background: `conic-gradient(${pieGradient})` }}></div>
          </div>
          <div className="summary">
            {topCategories.map((c, i) => (
              <div key={c.cat}>
                <span><i className="dot" style={{ background: COLORS[i % COLORS.length] }}></i>{c.cat}</span>
                <strong>{totals.expPaid ? Math.round(c.total / totals.expPaid * 100) : 0}%</strong>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="dash-grid equal">
        <div className="panel">
          <div className="panel-header"><h3>Top Categories</h3></div>
          <div className="h-bars">
            {topCategories.map((c, i) => (
              <div className="h-row" key={c.cat}>
                <div className="h-top"><span>{c.cat}</span><strong>{money(c.total)}</strong></div>
                <div className="h-track">
                  <div style={{ width: (c.total / maxTop * 100) + '%', background: COLORS[i % COLORS.length] }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-header"><h3>Tracking Stock</h3>
            <div className="legend">
              <span><i className="dot navy"></i>Receive</span>
              <span><i className="dot gold-dot"></i>Sale</span>
            </div>
          </div>
          <div className="barchart small-chart">
            {stock.map(p => (
              <div className="bar-item" key={p.id} title={`${p.name}: Balance ${p.balance}`}>
                <span className="bar-value">{p.balance}</span>
                <div className="bars">
                  <div className="bar" style={{ height: (p.receive / maxStock * 100) + '%' }}></div>
                  <div className="bar gold-bar" style={{ height: (p.sold / maxStock * 100) + '%' }}></div>
                </div>
                <span className="bar-label category-label">{p.name}</span>
              </div>
            ))}
          </div>
          <p className="small-text">Stock value: <strong>{money(stockValue)}</strong></p>
        </div>
      </div>

      <div className="dash-grid equal">
        <div className="panel">
          <div className="panel-header"><h3>Purchase QTY by Product</h3>
            <span className="chart-total">{purchaseQty} pcs</span></div>
          <div className="h-bars">
            {purchaseProducts.map((p, i) => (
              <div className="h-row" key={p.product}>
                <div className="h-top"><span>{p.product}</span><strong>{p.qty} • {usd(p.amount)}</strong></div>
                <div className="h-track">
                  <div style={{ width: (p.qty / maxPurchaseQty * 100) + '%', background: COLORS[i % COLORS.length] }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-header"><h3>Paid vs Balance</h3></div>
          <div className="stacked">
            <div className="stack-paid" style={{ width: totals.percent + '%' }}>Paid {totals.percent}%</div>
            <div className="stack-balance" style={{ width: (100 - totals.percent) + '%' }}>Balance {100 - totals.percent}%</div>
          </div>
          <div className="summary" style={{ marginTop: 22 }}>
            <div><span>Total Amount</span><strong>{money(totals.expAmount)}</strong></div>
            <div><span>Paid</span><strong className="paid">{money(totals.expPaid)}</strong></div>
            <div><span>Balance</span><strong className="balance">{money(totals.expBalance)}</strong></div>
            <div><span>Purchase Total Cost</span><strong>{usd(totals.purchaseCost)}</strong></div>
            <div><span>Purchase Dalasis</span><strong>{money(purchaseAmount * 75)}</strong></div>
          </div>
        </div>
      </div>

      <Toolbar search={search} setSearch={setSearch}
        filterMonth={filterMonth} setFilterMonth={setFilterMonth}
        filterPayment={filterPayment} setFilterPayment={setFilterPayment}
        onExport={() => exportCSV('expenses.csv', filteredExpenses)} />

      <ExpenseTable expenses={filteredExpenses}
        remove={(id) => confirm('Delete?') && setExpenses(expenses.filter(e => e.id !== id))}
        title="Recent Expenses" />
    </section>
  )
}

function Card({ icon, color, label, value }) {
  return (
    <div className="card"><span className={`icon ${color}`}>{icon}</span>
      <div><p>{label}</p><h3>{value}</h3></div></div>
  )
}

function Toolbar({ search, setSearch, filterMonth, setFilterMonth, filterPayment, setFilterPayment, onExport }) {
  return (
    <div className="toolbar">
      <input placeholder="🔍 Search vendor, description, category..."
        value={search} onChange={e => setSearch(e.target.value)} />
      <input type="month" value={filterMonth} onChange={e => setFilterMonth(e.target.value)} />
      <select value={filterPayment} onChange={e => setFilterPayment(e.target.value)}>
        <option value="">All Payments</option><option>Cash</option><option>Bank Transfer</option>
      </select>
      <button onClick={onExport}>⬇ Export Excel</button>
    </div>
  )
}

function EntryPage({ expenses, setExpenses, ...toolbar }) {
  const empty = { vendor: '', description: '', category: '', payment: 'Cash',
    amount: '', paid: '', date: today(), month: thisMonth(), notes: '' }
  const [form, setForm] = useState(empty)
  const handle = e => setForm({ ...form, [e.target.name]: e.target.value })

  const save = () => {
    if (!form.category.trim()) return alert('Enter Category')
    if (!form.amount) return alert('Enter Amount')
    setExpenses(prev => [{ ...form, category: form.category.trim(),
      id: Date.now(), balance: +form.amount - +form.paid }, ...prev])
    setForm(empty)
  }

  return (
    <section className="entry">
      <div className="inputs">
        <div className="header">
          <div><h2>Add New Expenses</h2><p>Njie & Sissoho Enterprise</p></div>
          <span className="badge">💰 Expenses</span>
        </div>
        <div className="inner-input">
          <Field label="Vendor"><input name="vendor" value={form.vendor} onChange={handle} placeholder="Vendor name" /></Field>
          <Field label="Description"><input name="description" value={form.description} onChange={handle} placeholder="Description" /></Field>
          <Field label="Category"><input name="category" value={form.category} onChange={handle} placeholder="Type category e.g. Rent" /></Field>
          <Field label="Payment Method">
            <select name="payment" value={form.payment} onChange={handle}>
              <option>Cash</option><option>Bank Transfer</option>
            </select>
          </Field>
          <Field label="Amount (D)"><input type="number" name="amount" value={form.amount} onChange={handle} placeholder="0" /></Field>
          <Field label="Paid (D)"><input type="number" name="paid" value={form.paid} onChange={handle} placeholder="0" /></Field>
          <Field label="Balance (D)"><input readOnly value={(+form.amount || 0) - (+form.paid || 0)} /></Field>
          <Field label="Date"><input type="date" name="date" value={form.date} onChange={handle} /></Field>
          <Field label="Month"><input type="month" name="month" value={form.month} onChange={handle} /></Field>
          <Field label="Notes"><input name="notes" value={form.notes} onChange={handle} placeholder="Notes" /></Field>
        </div>
        <div className="btnsave">
          <button className="cancel" onClick={() => setForm(empty)}>Clear</button>
          <button onClick={save}>✓ Save Expense</button>
        </div>
      </div>

      <Toolbar {...toolbar} onExport={() => exportCSV('expenses.csv', expenses)} />
      <ExpenseTable expenses={expenses} title="Expenses List"
        remove={(id) => confirm('Delete?') && setExpenses(prev => prev.filter(e => e.id !== id))} />
    </section>
  )
}

function Field({ label, children }) {
  return <div className="l-in"><label>{label}</label>{children}</div>
}

function PurchasePage({ purchases, setPurchases }) {
  const RATE = 75
  const empty = {
    date: today(), vendor: '', invoice: '', product: '',
    payment: 'Bank Transfer', perUnit: '', qty: '', paid: '',
    month: thisMonth(), shipment: '', loading: '', offloading: '', clearing: ''
  }
  const [form, setForm] = useState(empty)
  const [search, setSearch] = useState('')
  const handle = e => setForm({ ...form, [e.target.name]: e.target.value })

  const amount = (+form.perUnit || 0) * (+form.qty || 0)
  const balance = amount - (+form.paid || 0)
  const totalCost = amount + (+form.shipment || 0) + (+form.loading || 0)
    + (+form.offloading || 0) + (+form.clearing || 0)

  const withTotals = purchases.map(p => ({
    ...p, balance: +p.amount - +p.paid,
    dalasis: +p.amount * RATE, totalCost: purchaseTotalCost(p)
  }))

  const totals = {
    cash: withTotals.filter(p => p.payment === 'Cash').reduce((s, p) => s + +p.paid, 0),
    bank: withTotals.filter(p => p.payment === 'Bank Transfer').reduce((s, p) => s + +p.paid, 0),
    amount: withTotals.reduce((s, p) => s + +p.amount, 0),
    qty: withTotals.reduce((s, p) => s + +p.qty, 0),
    totalCost: withTotals.reduce((s, p) => s + p.totalCost, 0),
  }
  totals.dalasis = totals.amount * RATE

  const productSummary = [...new Set(withTotals.map(p => p.product))].map(product => {
    const list = withTotals.filter(p => p.product === product)
    return {
      product,
      amount: list.reduce((s, p) => s + +p.amount, 0),
      dalasis: list.reduce((s, p) => s + p.dalasis, 0),
      qty: list.reduce((s, p) => s + +p.qty, 0),
      totalCost: list.reduce((s, p) => s + p.totalCost, 0),
    }
  })

  const filtered = withTotals.filter(p =>
    !search || JSON.stringify(p).toLowerCase().includes(search.toLowerCase())
  )

  const save = () => {
    if (!form.product.trim()) return alert('Enter Production / Product')
    if (!form.qty || !form.perUnit) return alert('Enter Per Unit and QTY')
    setPurchases([{ ...form, id: Date.now(), amount: Math.round(amount) }, ...purchases])
    setForm(empty)
    alert('Purchase saved')
  }

  const remove = (id) => {
    if (confirm('Delete this purchase?'))
      setPurchases(purchases.filter(p => p.id !== id))
  }

  return (
    <section className="dashboard">
      <div className="cards">
        <Card icon="💵" color="green" label="Cash" value={usd(totals.cash)} />
        <Card icon="🏦" color="blue" label="Bank Transfer" value={usd(totals.bank)} />
        <Card icon="📦" color="gold" label="Total QTY" value={totals.qty} />
        <Card icon="🧾" color="red" label="Total Cost" value={usd(totals.totalCost)} />
      </div>

      <div className="dash-grid">
        <div className="panel">
          <div className="panel-header"><h3>Purchase Summary</h3>
            <span className="chart-total">{usd(totals.amount)}</span></div>
          <div className="summary">
            <div><span>Total Amount</span><strong>{usd(totals.amount)}</strong></div>
            <div><span>Dalasis (Rate {RATE})</span><strong>{money(totals.dalasis)}</strong></div>
            <div><span>Total QTY</span><strong>{totals.qty}</strong></div>
            <div><span>Total Cost</span><strong>{usd(totals.totalCost)}</strong></div>
            <div><span>Extra Cost</span><strong>{usd(totals.totalCost - totals.amount)}</strong></div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header"><h3>Payment Method</h3></div>
          <div className="summary">
            <div><span><i className="dot cash"></i>Cash</span><strong>{usd(totals.cash)}</strong></div>
            <div><span><i className="dot bank"></i>Bank Transfer</span><strong>{usd(totals.bank)}</strong></div>
            <div><span>Total</span><strong>{usd(totals.cash + totals.bank)}</strong></div>
          </div>
        </div>
      </div>

      <SimpleTable title="Product Summary"
        headers={['Product', 'Amount $', 'Dalasis', 'QTY', 'Total Cost $']}
        rows={productSummary.map(p => [p.product, usd(p.amount), money(p.dalasis), p.qty, usd(p.totalCost)])}
        onExport={() => exportCSV('purchase-summary.csv', productSummary)} />

      <FormPanel title="Add Purchase" onSave={save} saveText="✓ Save Purchase">
        <Field label="Date"><input type="date" name="date" value={form.date} onChange={handle} /></Field>
        <Field label="Vendor"><input name="vendor" value={form.vendor} onChange={handle} placeholder="Vendor name" /></Field>
        <Field label="Invoice No"><input name="invoice" value={form.invoice} onChange={handle} placeholder="XZX260930J" /></Field>
        <Field label="Production"><input name="product" value={form.product} onChange={handle} placeholder="Type product e.g. 005 (180*200*30)" /></Field>
        <Field label="Payment Method">
          <select name="payment" value={form.payment} onChange={handle}>
            <option>Bank Transfer</option><option>Cash</option>
          </select>
        </Field>
        <Field label="Per Unit $"><input type="number" step="0.01" name="perUnit" value={form.perUnit} onChange={handle} placeholder="49.44" /></Field>
        <Field label="QTY"><input type="number" name="qty" value={form.qty} onChange={handle} placeholder="257" /></Field>
        <Field label="Amount $"><input readOnly value={amount.toFixed(2)} /></Field>
        <Field label="Dalasis"><input readOnly value={(amount * RATE).toLocaleString()} /></Field>
        <Field label="Paid $"><input type="number" name="paid" value={form.paid} onChange={handle} placeholder="0" /></Field>
        <Field label="Balance $"><input readOnly value={balance.toFixed(2)} /></Field>
        <Field label="Month"><input type="month" name="month" value={form.month} onChange={handle} /></Field>
        <Field label="Shipment $"><input type="number" name="shipment" value={form.shipment} onChange={handle} placeholder="2300" /></Field>
        <Field label="Loading $"><input type="number" name="loading" value={form.loading} onChange={handle} placeholder="0" /></Field>
        <Field label="Offloading $"><input type="number" name="offloading" value={form.offloading} onChange={handle} placeholder="0" /></Field>
        <Field label="Clearing Tax $"><input type="number" name="clearing" value={form.clearing} onChange={handle} placeholder="2223" /></Field>
        <Field label="Total Cost $"><input readOnly value={totalCost.toFixed(2)} /></Field>
      </FormPanel>

      <div className="toolbar">
        <input placeholder="🔍 Search invoice, product, vendor..."
          value={search} onChange={e => setSearch(e.target.value)} />
        <button onClick={() => exportCSV('purchases.csv', filtered)}>⬇ Export Excel</button>
      </div>

      <SimpleTable title="Purchase List"
        headers={['Date','Vendor','Invoice No','Production','Payment Method','Per Unit','QTY',
          'Amount','Paid','Balance','Month','Shipment','Loading','Offloading','Clearing Tax','Total Cost','Action']}
        rows={filtered.map(p => [
          p.date, p.vendor || '-', p.invoice, p.product, p.payment,
          usd(p.perUnit), p.qty, usd(p.amount), usd(p.paid), usd(p.balance),
          p.month, usd(p.shipment), usd(p.loading), usd(p.offloading),
          usd(p.clearing), usd(p.totalCost),
          <button className="delete" onClick={() => remove(p.id)}>Delete</button>
        ])}
        onExport={() => exportCSV('purchases.csv', filtered)} />
    </section>
  )
}

function ReportsPage({ totals, stock, chart }) {
  const best = [...stock].sort((a, b) => b.sold - a.sold)[0]
  return (
    <section className="dashboard">
      <div className="cards">
        <Card icon="🛒" color="green" label="Sales Collected" value={money(totals.salesPaid)} />
        <Card icon="🧾" color="red" label="Expenses Paid" value={money(totals.expPaid)} />
        <Card icon="💰" color="gold" label="Profit (Sales - Expenses)" value={money(totals.profit)} />
        <Card icon="🏆" color="blue" label="Best Selling" value={best ? `${best.name} (${best.sold})` : '-'} />
      </div>

      <div className="dash-grid">
        <div className="panel">
          <div className="panel-header"><h3>Business Summary</h3></div>
          <div className="summary">
            <div><span>Total Sales Amount</span><strong>{money(totals.salesAmount)}</strong></div>
            <div><span>Customer Balance Owing</span><strong>{money(totals.salesBalance)}</strong></div>
            <div><span>Total Expenses Amount</span><strong>{money(totals.expAmount)}</strong></div>
            <div><span>Expense Balance Owing</span><strong>{money(totals.expBalance)}</strong></div>
            <div><span>Purchase Total Cost</span><strong>{usd(totals.purchaseCost)}</strong></div>
            <div><span>Stock Balance Qty</span><strong>{stock.reduce((s, p) => s + p.balance, 0)}</strong></div>
            <div><span>Stock Value</span><strong>{money(stock.reduce((s, p) => s + p.stockValue, 0))}</strong></div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-header"><h3>Top Expense Categories</h3></div>
          <div className="category-list" style={{ marginTop: 0, paddingTop: 0, borderTop: 0 }}>
            {chart.filter(c => c.total > 0).sort((a, b) => b.total - a.total)
              .map(c => <div key={c.cat}><span>{c.cat}</span><strong>{money(c.total)}</strong></div>)}
          </div>
        </div>
      </div>

      <SimpleTable title="Stock Performance"
        headers={['Product','Receive','Sale','Balance','Retail','Stock Value']}
        rows={stock.map(p => [p.name, p.receive, p.sold, p.balance, money(p.retail), money(p.stockValue)])}
        onExport={() => exportCSV('report.csv', stock)} />
    </section>
  )
}

function FormPanel({ title, children, onSave, saveText }) {
  return (
    <div className="inputs" style={{ marginTop: 20 }}>
      <div className="header">
        <div><h2>{title}</h2><p>Njie & Sissoho Enterprise</p></div>
        <span className="badge">N&S</span>
      </div>
      <div className="inner-input">{children}</div>
      <div className="btnsave"><button onClick={onSave}>{saveText}</button></div>
    </div>
  )
}

function SimpleTable({ title, headers, rows, onExport }) {
  return (
    <div className="table">
      <div className="table-header"><h3>{title}</h3>
        <button className="export-btn" onClick={onExport}>⬇ Export Excel</button></div>
      <div className="table-wrap">
        <table>
          <thead><tr>{headers.map(h => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {rows.length === 0
              ? <tr><td colSpan={headers.length} className="empty-row">No records yet</td></tr>
              : rows.map((row, i) => (
                <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function ExpenseTable({ expenses, remove, title }) {
  return (
    <div className="table">
      <div className="table-header"><h3>{title}</h3><span>{expenses.length} Records</span></div>
      <div className="table-wrap">
        <table>
          <thead><tr>
            <th>Date</th><th>Vendor</th><th>Description</th><th>Category</th>
            <th>Payment Method</th><th>Amount</th><th>Paid</th><th>Balance</th>
            <th>Month</th><th>Notes</th><th>Action</th>
          </tr></thead>
          <tbody>
            {expenses.length === 0
              ? <tr><td colSpan="11" className="empty-row">No expenses found</td></tr>
              : expenses.map(e => (
                <tr key={e.id}>
                  <td>{e.date}</td><td className="vendor">{e.vendor || '-'}</td>
                  <td>{e.description}</td><td>{e.category}</td>
                  <td><span className={e.payment === 'Cash' ? 'pay cash' : 'pay bank'}>{e.payment}</span></td>
                  <td>{money(e.amount)}</td><td className="paid">{money(e.paid)}</td>
                  <td className={+e.balance === 0 ? 'balance zero' : 'balance'}>{money(e.balance)}</td>
                  <td>{e.month}</td><td>{e.notes || '-'}</td>
                  <td><button className="delete" onClick={() => remove(e.id)}>Delete</button></td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}