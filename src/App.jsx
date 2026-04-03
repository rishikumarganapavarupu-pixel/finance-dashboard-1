import { useState, useMemo } from "react";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

const CATEGORY_COLORS = ["#2563eb", "#7c3aed", "#16a34a", "#dc2626", "#ea580c", "#0891b2", "#c026d3"];

const initialTransactions = [
  { id: 1, date: "2026-03-01", description: "Salary", amount: 85000, category: "Salary", type: "income" },
  { id: 2, date: "2026-03-02", description: "Amazon Shopping", amount: -3200, category: "Shopping", type: "expense" },
  { id: 3, date: "2026-03-04", description: "Swiggy Order", amount: -850, category: "Food", type: "expense" },
  { id: 4, date: "2026-03-05", description: "Netflix Subscription", amount: -649, category: "Entertainment", type: "expense" },
  { id: 5, date: "2026-03-06", description: "Freelance Project", amount: 22000, category: "Freelance", type: "income" },
  { id: 6, date: "2026-03-08", description: "Electricity Bill", amount: -2100, category: "Utilities", type: "expense" },
  { id: 7, date: "2026-03-10", description: "Zomato Delivery", amount: -620, category: "Food", type: "expense" },
  { id: 8, date: "2026-03-12", description: "Gym Membership", amount: -1500, category: "Health", type: "expense" },
  { id: 9, date: "2026-03-14", description: "Investment Return", amount: 15000, category: "Investment", type: "income" },
  { id: 10, date: "2026-03-15", description: "Metro Card Recharge", amount: -500, category: "Transport", type: "expense" },
  { id: 11, date: "2026-03-18", description: "Reliance Jio Bill", amount: -799, category: "Utilities", type: "expense" },
  { id: 12, date: "2026-03-20", description: "Book Purchase", amount: -1200, category: "Shopping", type: "expense" },
  { id: 13, date: "2026-03-22", description: "Consulting Fee", amount: 18000, category: "Freelance", type: "income" },
  { id: 14, date: "2026-03-24", description: "Restaurant Dinner", amount: -2800, category: "Food", type: "expense" },
  { id: 15, date: "2026-03-26", description: "Petrol Filling", amount: -3500, category: "Transport", type: "expense" },
  { id: 16, date: "2026-03-28", description: "Online Course", amount: -4999, category: "Education", type: "expense" },
  { id: 17, date: "2026-03-29", description: "Dividend Received", amount: 8500, category: "Investment", type: "income" },
  { id: 18, date: "2026-03-30", description: "House Rent", amount: -18000, category: "Housing", type: "expense" },
  { id: 19, date: "2026-04-01", description: "April Salary", amount: 85000, category: "Salary", type: "income" },
  { id: 20, date: "2026-04-02", description: "Grocery Shopping", amount: -4200, category: "Food", type: "expense" },
  { id: 21, date: "2026-04-02", description: "Ola Ride", amount: -350, category: "Transport", type: "expense" },
  { id: 22, date: "2026-04-03", description: "Airtel Broadband", amount: -1199, category: "Utilities", type: "expense" },
];

const monthlyData = [
  { month: "Oct", income: 95000, expense: 38000 },
  { month: "Nov", income: 102000, expense: 42000 },
  { month: "Dec", income: 145000, expense: 68000 },
  { month: "Jan", income: 98000, expense: 39000 },
  { month: "Feb", income: 107000, expense: 45000 },
  { month: "Mar", income: 148500, expense: 40717 },
];

const balanceTrend = [
  { month: "Oct", balance: 820000 },
  { month: "Nov", balance: 880000 },
  { month: "Dec", balance: 957000 },
  { month: "Jan", balance: 1016000 },
  { month: "Feb", balance: 1078000 },
  { month: "Mar", balance: 1185783 },
];

function formatINR(amount) {
  const abs = Math.abs(amount);
  if (abs >= 100000) return `₹${(abs / 100000).toFixed(1)}L`;
  if (abs >= 1000) return `₹${(abs / 1000).toFixed(1)}K`;
  return `₹${abs.toLocaleString("en-IN")}`;
}

function formatINRFull(amount) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
}

export default function App() {
  const [role, setRole] = useState("Viewer");
  const [activeTab, setActiveTab] = useState("overview");
  const [transactions, setTransactions] = useState(initialTransactions);
  const [filterType, setFilterType] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("date");
  const [sortDir, setSortDir] = useState("desc");
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTxn, setNewTxn] = useState({ date: "", description: "", amount: "", category: "Food", type: "expense" });

  const isAdmin = role === "Admin";

  const totalIncome = transactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const totalExpense = Math.abs(transactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0));
  const balance = totalIncome - totalExpense;

  const categorySpend = useMemo(() => {
    const map = {};
    transactions.filter(t => t.type === "expense").forEach(t => {
      map[t.category] = (map[t.category] || 0) + Math.abs(t.amount);
    });
    return Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [transactions]);

  const topCategory = categorySpend[0];
  const monthlyComparison = ((148500 - 107000) / 107000 * 100).toFixed(1);
  const categories = [...new Set(transactions.map(t => t.category))];

  const filtered = useMemo(() => {
    return transactions
      .filter(t => filterType === "all" || t.type === filterType)
      .filter(t => filterCategory === "all" || t.category === filterCategory)
      .filter(t => t.description.toLowerCase().includes(searchQuery.toLowerCase()) || t.category.toLowerCase().includes(searchQuery.toLowerCase()))
      .sort((a, b) => {
        let valA = sortBy === "date" ? new Date(a.date) : sortBy === "amount" ? Math.abs(a.amount) : a.description;
        let valB = sortBy === "date" ? new Date(b.date) : sortBy === "amount" ? Math.abs(b.amount) : b.description;
        return sortDir === "asc" ? (valA > valB ? 1 : -1) : (valA < valB ? 1 : -1);
      });
  }, [transactions, filterType, filterCategory, searchQuery, sortBy, sortDir]);

  const handleAddTransaction = () => {
    if (!newTxn.date || !newTxn.description || !newTxn.amount) return;
    const amt = newTxn.type === "expense" ? -Math.abs(parseFloat(newTxn.amount)) : Math.abs(parseFloat(newTxn.amount));
    setTransactions(prev => [{ id: Date.now(), ...newTxn, amount: amt }, ...prev]);
    setNewTxn({ date: "", description: "", category: "Food", type: "expense", amount: "" });
    setShowAddModal(false);
  };

  const handleDeleteTransaction = (id) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", fontFamily: "'DM Sans', 'Segoe UI', sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
      <header style={{ background: "#0f172a", color: "#fff", padding: "0 2rem", display: "flex", alignItems: "center", justifyContent: "space-between", height: 60, position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 32, height: 32, background: "linear-gradient(135deg, #3b82f6, #7c3aed)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 700 }}>Z</div>
          <span style={{ fontWeight: 700, fontSize: 18 }}>Zorvyn Finance</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ fontSize: 13, color: "#94a3b8" }}>Role:</span>
          <select value={role} onChange={e => setRole(e.target.value)} style={{ background: "#1e293b", color: "#e2e8f0", border: "1px solid #334155", borderRadius: 6, padding: "4px 10px", fontSize: 13 }}>
            <option>Viewer</option>
            <option>Admin</option>
          </select>
          <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg, #3b82f6, #7c3aed)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 600 }}>R</div>
        </div>
      </header>

      <div style={{ background: isAdmin ? "#fef3c7" : "#eff6ff", borderBottom: `2px solid ${isAdmin ? "#fbbf24" : "#bfdbfe"}`, padding: "6px 2rem", fontSize: 12, color: isAdmin ? "#92400e" : "#1d4ed8", fontWeight: 500 }}>
        {isAdmin ? "Admin mode — you can add and delete transactions" : "Viewer mode — read only. Switch to Admin to edit data"}
      </div>

      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "1.5rem 2rem" }}>
        <div style={{ display: "flex", gap: 4, marginBottom: 24, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: 4, width: "fit-content" }}>
          {["overview", "transactions", "insights"].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{ padding: "7px 20px", borderRadius: 7, border: "none", background: activeTab === tab ? "#0f172a" : "transparent", color: activeTab === tab ? "#fff" : "#64748b", fontWeight: 500, fontSize: 14, cursor: "pointer", textTransform: "capitalize" }}>
              {tab}
            </button>
          ))}
        </div>

        {activeTab === "overview" && (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 24 }}>
              {[
                { label: "Total Balance", value: formatINR(balance), icon: "💰", color: "#2563eb" },
                { label: "Total Income", value: formatINR(totalIncome), icon: "📈", color: "#16a34a" },
                { label: "Total Expenses", value: formatINR(totalExpense), icon: "📉", color: "#dc2626" },
                { label: "Savings Rate", value: `${Math.round((balance / totalIncome) * 100)}%`, icon: "🎯", color: "#7c3aed" },
              ].map(card => (
                <div key={card.label} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: "1.25rem", position: "relative", overflow: "hidden" }}>
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: card.color }} />
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                    <span style={{ fontSize: 12, color: "#64748b", fontWeight: 500, textTransform: "uppercase" }}>{card.label}</span>
                    <span style={{ fontSize: 20 }}>{card.icon}</span>
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 700, color: "#0f172a" }}>{card.value}</div>
                </div>
              ))}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
              <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: "1.25rem" }}>
                <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 600, color: "#0f172a" }}>Monthly Overview</h3>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v/1000}K`} />
                    <Tooltip formatter={v => formatINRFull(v)} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                    <Bar dataKey="income" fill="#22c55e" radius={[4,4,0,0]} name="Income" />
                    <Bar dataKey="expense" fill="#f87171" radius={[4,4,0,0]} name="Expense" />
                    <Legend iconType="square" iconSize={10} wrapperStyle={{ fontSize: 12 }} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: "1.25rem" }}>
                <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 600, color: "#0f172a" }}>Balance Trend</h3>
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={balanceTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/100000).toFixed(1)}L`} />
                    <Tooltip formatter={v => formatINRFull(v)} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                    <Line type="monotone" dataKey="balance" stroke="#2563eb" strokeWidth={2.5} dot={{ fill: "#2563eb", r: 4 }} name="Balance" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: "1.25rem" }}>
                <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 600, color: "#0f172a" }}>Spending Breakdown</h3>
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  <ResponsiveContainer width={180} height={180}>
                    <PieChart>
                      <Pie data={categorySpend} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={2}>
                        {categorySpend.map((_, i) => <Cell key={i} fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />)}
                      </Pie>
                      <Tooltip formatter={v => formatINRFull(v)} contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
                    {categorySpend.slice(0, 6).map((c, i) => (
                      <div key={c.name} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ width: 10, height: 10, borderRadius: 2, background: CATEGORY_COLORS[i % CATEGORY_COLORS.length] }} />
                        <span style={{ fontSize: 12, color: "#374151", flex: 1 }}>{c.name}</span>
                        <span style={{ fontSize: 12, fontWeight: 600, color: "#0f172a" }}>{formatINR(c.value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: "1.25rem" }}>
                <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 600, color: "#0f172a" }}>Recent Activity</h3>
                {transactions.slice(-5).reverse().map(t => (
                  <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: "1px solid #f8fafc" }}>
                    <div style={{ width: 36, height: 36, borderRadius: 9, background: t.type === "income" ? "#f0fdf4" : "#fef2f2", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>
                      {t.type === "income" ? "↑" : "↓"}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 500, color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.description}</div>
                      <div style={{ fontSize: 11, color: "#94a3b8" }}>{t.date} · {t.category}</div>
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: t.type === "income" ? "#16a34a" : "#dc2626" }}>
                      {t.type === "income" ? "+" : "-"}{formatINR(Math.abs(t.amount))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {activeTab === "transactions" && (
          <>
            <div style={{ display: "flex", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
              <input placeholder="Search transactions..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} style={{ flex: 1, minWidth: 200, padding: "8px 12px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 13 }} />
              <select value={filterType} onChange={e => setFilterType(e.target.value)} style={{ padding: "8px 12px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 13 }}>
                <option value="all">All Types</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
              <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} style={{ padding: "8px 12px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 13 }}>
                <option value="all">All Categories</option>
                {categories.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <select value={`${sortBy}-${sortDir}`} onChange={e => { const [s,d] = e.target.value.split("-"); setSortBy(s); setSortDir(d); }} style={{ padding: "8px 12px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 13 }}>
                <option value="date-desc">Newest First</option>
                <option value="date-asc">Oldest First</option>
                <option value="amount-desc">Highest Amount</option>
                <option value="amount-asc">Lowest Amount</option>
              </select>
              {isAdmin && <button onClick={() => setShowAddModal(true)} style={{ padding: "8px 16px", background: "#0f172a", color: "#fff", border: "none", borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>+ Add Transaction</button>}
            </div>
            <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, overflow: "hidden" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                    <th style={{ padding: "10px 16px", textAlign: "left", fontWeight: 600, color: "#374151" }}>Date</th>
                    <th style={{ padding: "10px 16px", textAlign: "left", fontWeight: 600, color: "#374151" }}>Description</th>
                    <th style={{ padding: "10px 16px", textAlign: "left", fontWeight: 600, color: "#374151" }}>Category</th>
                    <th style={{ padding: "10px 16px", textAlign: "left", fontWeight: 600, color: "#374151" }}>Type</th>
                    <th style={{ padding: "10px 16px", textAlign: "right", fontWeight: 600, color: "#374151" }}>Amount</th>
                    {isAdmin && <th style={{ padding: "10px 16px", textAlign: "center", fontWeight: 600, color: "#374151" }}>Action</th>}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((t, i) => (
                    <tr key={t.id} style={{ borderBottom: "1px solid #f1f5f9", background: i % 2 === 0 ? "#fff" : "#fafafa" }}>
                      <td style={{ padding: "10px 16px", color: "#64748b" }}>{t.date}</td>
                      <td style={{ padding: "10px 16px", fontWeight: 500, color: "#0f172a" }}>{t.description}</td>
                      <td style={{ padding: "10px 16px" }}><span style={{ background: "#f1f5f9", color: "#475569", padding: "2px 8px", borderRadius: 4, fontSize: 12 }}>{t.category}</span></td>
                      <td style={{ padding: "10px 16px" }}><span style={{ background: t.type === "income" ? "#f0fdf4" : "#fef2f2", color: t.type === "income" ? "#16a34a" : "#dc2626", padding: "2px 8px", borderRadius: 4, fontSize: 12, fontWeight: 600 }}>{t.type}</span></td>
                      <td style={{ padding: "10px 16px", textAlign: "right", fontWeight: 700, color: t.type === "income" ? "#16a34a" : "#dc2626" }}>
                        {t.type === "income" ? "+" : "-"}{formatINRFull(Math.abs(t.amount))}
                      </td>
                      {isAdmin && <td style={{ padding: "10px 16px", textAlign: "center" }}><button onClick={() => handleDeleteTransaction(t.id)} style={{ background: "#fef2f2", color: "#dc2626", border: "none", borderRadius: 6, padding: "4px 10px", fontSize: 12, cursor: "pointer" }}>Delete</button></td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {activeTab === "insights" && (
          <>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginBottom: 24 }}>
              {[
                { label: "Highest Spending Category", value: topCategory?.name || "—", sub: formatINR(topCategory?.value || 0), color: "#dc2626" },
                { label: "Monthly Growth", value: `+${monthlyComparison}%`, sub: "Income vs last month", color: "#16a34a" },
                { label: "Avg Monthly Expense", value: formatINR(monthlyData.reduce((s,m) => s+m.expense,0)/monthlyData.length), sub: "Last 6 months", color: "#ea580c" },
                { label: "Total Transactions", value: transactions.length.toString(), sub: "All records", color: "#7c3aed" },
              ].map(card => (
                <div key={card.label} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: "1.25rem", borderLeft: `4px solid ${card.color}` }}>
                  <div style={{ fontSize: 12, color: "#64748b", marginBottom: 6 }}>{card.label}</div>
                  <div style={{ fontSize: 26, fontWeight: 700, color: card.color }}>{card.value}</div>
                  <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>{card.sub}</div>
                </div>
              ))}
            </div>
            <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: "1.25rem" }}>
              <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 600, color: "#0f172a" }}>Top Spending Categories</h3>
              {categorySpend.slice(0, 6).map((c, i) => (
                <div key={c.name} style={{ marginBottom: 12 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontSize: 13, color: "#374151" }}>{c.name}</span>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>{formatINRFull(c.value)}</span>
                  </div>
                  <div style={{ background: "#f1f5f9", borderRadius: 4, height: 6 }}>
                    <div style={{ height: "100%", background: CATEGORY_COLORS[i % CATEGORY_COLORS.length], borderRadius: 4, width: `${Math.round((c.value / categorySpend[0].value) * 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {showAddModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200 }}>
          <div style={{ background: "#fff", borderRadius: 16, padding: "1.75rem", width: 420 }}>
            <h2 style={{ margin: "0 0 20px", fontSize: 18, fontWeight: 700, color: "#0f172a" }}>Add Transaction</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <input type="date" value={newTxn.date} onChange={e => setNewTxn(p => ({...p, date: e.target.value}))} style={{ padding: "9px 12px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 13 }} />
              <input placeholder="Description" value={newTxn.description} onChange={e => setNewTxn(p => ({...p, description: e.target.value}))} style={{ padding: "9px 12px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 13 }} />
              <input type="number" placeholder="Amount (₹)" value={newTxn.amount} onChange={e => setNewTxn(p => ({...p, amount: e.target.value}))} style={{ padding: "9px 12px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 13 }} />
              <select value={newTxn.category} onChange={e => setNewTxn(p => ({...p, category: e.target.value}))} style={{ padding: "9px 12px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 13 }}>
                {["Food","Shopping","Utilities","Transport","Health","Education","Entertainment","Housing","Salary","Freelance","Investment"].map(c => <option key={c}>{c}</option>)}
              </select>
              <div style={{ display: "flex", gap: 8 }}>
                {["income","expense"].map(t => (
                  <button key={t} onClick={() => setNewTxn(p => ({...p, type: t}))} style={{ flex: 1, padding: 9, border: `2px solid ${newTxn.type === t ? (t==="income"?"#16a34a":"#dc2626") : "#e2e8f0"}`, borderRadius: 8, background: newTxn.type === t ? (t==="income"?"#f0fdf4":"#fef2f2") : "#fff", color: newTxn.type === t ? (t==="income"?"#16a34a":"#dc2626") : "#64748b", fontWeight: 600, fontSize: 13, cursor: "pointer", textTransform: "capitalize" }}>{t}</button>
                ))}
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
              <button onClick={() => setShowAddModal(false)} style={{ flex: 1, padding: 10, border: "1px solid #e2e8f0", borderRadius: 8, background: "#fff", cursor: "pointer", fontSize: 14 }}>Cancel</button>
              <button onClick={handleAddTransaction} style={{ flex: 1, padding: 10, border: "none", borderRadius: 8, background: "#0f172a", color: "#fff", fontWeight: 600, cursor: "pointer", fontSize: 14 }}>Add Transaction</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}