import {
  ArrowDownUp,
  BarChart3,
  Check,
  ChevronDown,
  CircleDollarSign,
  Coins,
  DoorOpen,
  Goal,
  LayoutDashboard,
  LogIn,
  Pencil,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  UserPlus,
  WalletCards,
  X
} from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import { Link, Navigate, NavLink, Route, Routes, useNavigate } from "react-router-dom";
import {
  Area,
  AreaChart,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import {
  assetTypeMeta,
  assetTypes,
  currencies,
  currencyMeta,
  demoAssets,
  demoGoal
} from "./data";
import type { Asset, AssetType, Currency, FinancialGoal } from "./types";
import {
  calculateProjection,
  convertCurrency,
  formatMoney,
  formatPercent,
  getCurrencyBreakdown,
  getTotalAssets,
  getTypeBreakdown,
  makeAssetId
} from "./utils";

const emptyAsset: Omit<Asset, "id" | "updatedAt"> = {
  name: "",
  type: "cash",
  amount: 0,
  currency: "CNY",
  note: ""
};

export default function App() {
  const [authenticated, setAuthenticated] = useState(true);
  const [assets, setAssets] = useState<Asset[]>(demoAssets);
  const [goal, setGoal] = useState<FinancialGoal>(demoGoal);
  const [displayCurrency, setDisplayCurrency] = useState<Currency>("CNY");

  const totalAssets = useMemo(() => getTotalAssets(assets, displayCurrency), [assets, displayCurrency]);
  const projection = useMemo(() => calculateProjection(totalAssets, goal), [goal, totalAssets]);

  const context = {
    assets,
    setAssets,
    goal,
    setGoal,
    displayCurrency,
    setDisplayCurrency,
    totalAssets,
    projection,
    authenticated,
    setAuthenticated
  };

  return (
    <Routes>
      <Route path="/login" element={<AuthPage mode="login" onAuth={() => setAuthenticated(true)} />} />
      <Route path="/register" element={<AuthPage mode="register" onAuth={() => setAuthenticated(true)} />} />
      <Route
        path="/*"
        element={
          authenticated ? (
            <Shell {...context} />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
    </Routes>
  );
}

interface AppContext {
  assets: Asset[];
  setAssets: (assets: Asset[]) => void;
  goal: FinancialGoal;
  setGoal: (goal: FinancialGoal) => void;
  displayCurrency: Currency;
  setDisplayCurrency: (currency: Currency) => void;
  totalAssets: number;
  projection: ReturnType<typeof calculateProjection>;
  authenticated: boolean;
  setAuthenticated: (value: boolean) => void;
}

function Shell(props: AppContext) {
  const navigate = useNavigate();

  return (
    <div className="app-shell">
      <aside className="sidebar glass-panel">
        <Link className="brand" to="/dashboard">
          <span className="brand-mark">
            <CircleDollarSign size={22} />
          </span>
          <span>
            <strong>Golden Eggs</strong>
            <small>个人资产视图</small>
          </span>
        </Link>

        <nav className="nav-list" aria-label="主导航">
          <NavLink to="/dashboard" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
            <LayoutDashboard size={18} />
            仪表盘
          </NavLink>
          <NavLink to="/assets" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
            <WalletCards size={18} />
            资产管理
          </NavLink>
          <NavLink to="/goal" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
            <Goal size={18} />
            自由目标
          </NavLink>
        </nav>

        <div className="sidebar-summary">
          <span>默认展示币种</span>
          <CurrencySelect value={props.displayCurrency} onChange={props.setDisplayCurrency} />
        </div>
      </aside>

      <main className="workspace">
        <header className="topbar glass-panel">
          <div>
            <p className="eyebrow">Portfolio cockpit</p>
            <h1>资产总览与目标进度</h1>
          </div>
          <div className="topbar-actions">
            <button className="icon-button" title="新增资产" onClick={() => navigate("/assets?new=1")}>
              <Plus size={18} />
            </button>
            <div className="user-chip">
              <ShieldCheck size={16} />
              Demo User
            </div>
            <button className="ghost-button" onClick={() => props.setAuthenticated(false)}>
              <DoorOpen size={16} />
              退出
            </button>
          </div>
        </header>

        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard {...props} />} />
          <Route path="/assets" element={<AssetsPage {...props} />} />
          <Route path="/goal" element={<GoalPage {...props} />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
    </div>
  );
}

function AuthPage({ mode, onAuth }: { mode: "login" | "register"; onAuth: () => void }) {
  const isRegister = mode === "register";
  const navigate = useNavigate();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onAuth();
    navigate("/dashboard");
  }

  return (
    <main className="auth-screen">
      <section className="auth-card glass-panel">
        <Link className="auth-brand" to="/dashboard">
          <CircleDollarSign size={28} />
          <span>Golden Eggs</span>
        </Link>
        <div className="auth-copy">
          <p className="eyebrow">{isRegister ? "Create account" : "Welcome back"}</p>
          <h1>{isRegister ? "建立你的资产驾驶舱" : "登录资产仪表盘"}</h1>
        </div>
        <form className="form-stack" onSubmit={handleSubmit}>
          {isRegister && (
            <label>
              用户名
              <input type="text" placeholder="Kwan" required />
            </label>
          )}
          <label>
            邮箱
            <input type="email" placeholder="you@example.com" required />
          </label>
          <label>
            密码
            <input type="password" minLength={8} placeholder="至少 8 位" required />
          </label>
          {isRegister && (
            <label>
              确认密码
              <input type="password" minLength={8} placeholder="再次输入密码" required />
            </label>
          )}
          <button className="primary-button" type="submit">
            {isRegister ? <UserPlus size={18} /> : <LogIn size={18} />}
            {isRegister ? "注册并进入" : "登录"}
          </button>
        </form>
        <div className="auth-switch">
          {isRegister ? "已有账号？" : "还没有账号？"}
          <Link to={isRegister ? "/login" : "/register"}>{isRegister ? "去登录" : "去注册"}</Link>
        </div>
      </section>
    </main>
  );
}

function Dashboard(props: AppContext) {
  const typeData = useMemo(
    () => getTypeBreakdown(props.assets, props.displayCurrency),
    [props.assets, props.displayCurrency]
  );
  const currencyData = useMemo(
    () => getCurrencyBreakdown(props.assets, props.displayCurrency),
    [props.assets, props.displayCurrency]
  );
  const recentAssets = [...props.assets].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5);

  return (
    <div className="page-grid">
      <section className="metric-band">
        <MetricCard
          icon={<Coins size={22} />}
          label="总资产"
          value={formatMoney(props.totalAssets, props.displayCurrency)}
          hint={`${props.assets.length} 个资产项目`}
        />
        <MetricCard
          icon={<Goal size={22} />}
          label="财务自由进度"
          value={formatPercent(props.projection.progress)}
          hint={props.projection.targetAge ? `${props.projection.yearsNeeded} 年后达成` : "60 年内未达成"}
        />
        <MetricCard
          icon={<ArrowDownUp size={22} />}
          label="月新增投资"
          value={formatMoney(props.goal.monthlyContribution, props.goal.targetCurrency)}
          hint={`年化 ${formatPercent(props.goal.expectedAnnualReturn)}`}
        />
      </section>

      <section className="dashboard-columns">
        <div className="panel glass-panel chart-panel">
          <SectionTitle icon={<BarChart3 size={18} />} title="资产类型占比" />
          <DonutChart data={typeData} currency={props.displayCurrency} />
        </div>
        <div className="panel glass-panel chart-panel">
          <SectionTitle icon={<CircleDollarSign size={18} />} title="币种分布" />
          <DonutChart data={currencyData} currency={props.displayCurrency} />
        </div>
      </section>

      <section className="wide-panel glass-panel">
        <SectionTitle icon={<Goal size={18} />} title="目标路径" />
        <div className="goal-strip">
          <div>
            <span>目标金额</span>
            <strong>{formatMoney(props.goal.targetAmount, props.goal.targetCurrency)}</strong>
          </div>
          <div>
            <span>预计年龄</span>
            <strong>{props.projection.targetAge ? `${props.projection.targetAge} 岁` : "未达成"}</strong>
          </div>
          <div className="progress-cell">
            <span>当前进度</span>
            <ProgressBar value={props.projection.progress} />
          </div>
        </div>
        <ProjectionChart points={props.projection.points} currency={props.displayCurrency} />
      </section>

      <section className="wide-panel glass-panel">
        <SectionTitle icon={<WalletCards size={18} />} title="最近更新资产" />
        <AssetRows assets={recentAssets} displayCurrency={props.displayCurrency} compact />
      </section>
    </div>
  );
}

function AssetsPage(props: AppContext) {
  const [editing, setEditing] = useState<Asset | null>(null);
  const [draft, setDraft] = useState<Omit<Asset, "id" | "updatedAt">>(emptyAsset);
  const [typeFilter, setTypeFilter] = useState<AssetType | "all">("all");
  const [currencyFilter, setCurrencyFilter] = useState<Currency | "all">("all");
  const [sort, setSort] = useState<"updated" | "amount">("updated");

  const filteredAssets = useMemo(() => {
    return props.assets
      .filter((asset) => (typeFilter === "all" ? true : asset.type === typeFilter))
      .filter((asset) => (currencyFilter === "all" ? true : asset.currency === currencyFilter))
      .sort((a, b) => {
        if (sort === "amount") {
          return (
            convertCurrency(b.amount, b.currency, props.displayCurrency) -
            convertCurrency(a.amount, a.currency, props.displayCurrency)
          );
        }
        return b.updatedAt.localeCompare(a.updatedAt);
      });
  }, [currencyFilter, props.assets, props.displayCurrency, sort, typeFilter]);

  function resetForm() {
    setDraft(emptyAsset);
    setEditing(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!draft.name.trim() || draft.amount <= 0) return;

    const nextAsset: Asset = {
      id: editing?.id ?? makeAssetId(),
      updatedAt: new Date().toISOString().slice(0, 10),
      ...draft,
      name: draft.name.trim(),
      note: draft.note?.trim()
    };

    props.setAssets(
      editing
        ? props.assets.map((asset) => (asset.id === editing.id ? nextAsset : asset))
        : [nextAsset, ...props.assets]
    );
    resetForm();
  }

  function handleEdit(asset: Asset) {
    setEditing(asset);
    setDraft({
      name: asset.name,
      type: asset.type,
      amount: asset.amount,
      currency: asset.currency,
      note: asset.note ?? ""
    });
  }

  function handleDelete(id: string) {
    props.setAssets(props.assets.filter((asset) => asset.id !== id));
    if (editing?.id === id) resetForm();
  }

  return (
    <div className="asset-layout">
      <section className="wide-panel glass-panel">
        <div className="section-header with-actions">
          <SectionTitle icon={<WalletCards size={18} />} title="资产列表" />
          <div className="filter-row">
            <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value as AssetType | "all")}>
              <option value="all">全部类型</option>
              {assetTypes.map((type) => (
                <option key={type} value={type}>
                  {assetTypeMeta[type].label}
                </option>
              ))}
            </select>
            <select
              value={currencyFilter}
              onChange={(event) => setCurrencyFilter(event.target.value as Currency | "all")}
            >
              <option value="all">全部币种</option>
              {currencies.map((currency) => (
                <option key={currency} value={currency}>
                  {currency}
                </option>
              ))}
            </select>
            <select value={sort} onChange={(event) => setSort(event.target.value as "updated" | "amount")}>
              <option value="updated">最近更新</option>
              <option value="amount">金额排序</option>
            </select>
          </div>
        </div>
        <AssetRows
          assets={filteredAssets}
          displayCurrency={props.displayCurrency}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </section>

      <section className="panel glass-panel asset-form-panel">
        <SectionTitle icon={editing ? <Pencil size={18} /> : <Plus size={18} />} title={editing ? "编辑资产" : "新增资产"} />
        <form className="form-stack" onSubmit={handleSubmit}>
          <label>
            资产名称
            <input
              value={draft.name}
              onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              placeholder="例如：港股账户"
              required
            />
          </label>
          <label>
            资产类型
            <select value={draft.type} onChange={(event) => setDraft({ ...draft, type: event.target.value as AssetType })}>
              {assetTypes.map((type) => (
                <option key={type} value={type}>
                  {assetTypeMeta[type].label}
                </option>
              ))}
            </select>
          </label>
          <div className="input-grid">
            <label>
              金额
              <input
                type="number"
                min="0"
                step="0.01"
                value={draft.amount || ""}
                onChange={(event) => setDraft({ ...draft, amount: Number(event.target.value) })}
                required
              />
            </label>
            <label>
              币种
              <select value={draft.currency} onChange={(event) => setDraft({ ...draft, currency: event.target.value as Currency })}>
                {currencies.map((currency) => (
                  <option key={currency} value={currency}>
                    {currency}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label>
            备注
            <textarea
              value={draft.note}
              onChange={(event) => setDraft({ ...draft, note: event.target.value })}
              placeholder="可选"
              rows={3}
            />
          </label>
          <div className="button-row">
            <button className="primary-button" type="submit">
              <Save size={18} />
              保存
            </button>
            {editing && (
              <button className="ghost-button" type="button" onClick={resetForm}>
                <X size={16} />
                取消
              </button>
            )}
          </div>
        </form>
      </section>
    </div>
  );
}

function GoalPage(props: AppContext) {
  const [draft, setDraft] = useState(props.goal);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    props.setGoal(draft);
    props.setDisplayCurrency(draft.targetCurrency);
  }

  return (
    <div className="goal-layout">
      <section className="panel glass-panel">
        <SectionTitle icon={<Goal size={18} />} title="目标设置" />
        <form className="form-stack" onSubmit={handleSubmit}>
          <label>
            当前年龄
            <input
              type="number"
              min="1"
              max="100"
              value={draft.currentAge}
              onChange={(event) => setDraft({ ...draft, currentAge: Number(event.target.value) })}
            />
          </label>
          <div className="input-grid">
            <label>
              目标金额
              <input
                type="number"
                min="0"
                step="1000"
                value={draft.targetAmount}
                onChange={(event) => setDraft({ ...draft, targetAmount: Number(event.target.value) })}
              />
            </label>
            <label>
              目标币种
              <select
                value={draft.targetCurrency}
                onChange={(event) => setDraft({ ...draft, targetCurrency: event.target.value as Currency })}
              >
                {currencies.map((currency) => (
                  <option key={currency} value={currency}>
                    {currency}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label>
            每月新增投资
            <input
              type="number"
              min="0"
              step="500"
              value={draft.monthlyContribution}
              onChange={(event) => setDraft({ ...draft, monthlyContribution: Number(event.target.value) })}
            />
          </label>
          <label>
            预期年化收益率
            <input
              type="range"
              min="-5"
              max="20"
              step="0.5"
              value={draft.expectedAnnualReturn}
              onChange={(event) => setDraft({ ...draft, expectedAnnualReturn: Number(event.target.value) })}
            />
            <span className="range-value">{formatPercent(draft.expectedAnnualReturn)}</span>
          </label>
          <label className="check-label">
            <input
              type="checkbox"
              checked={draft.includeInflation}
              onChange={(event) => setDraft({ ...draft, includeInflation: event.target.checked })}
            />
            考虑通胀
          </label>
          {draft.includeInflation && (
            <label>
              通胀率
              <input
                type="number"
                min="0"
                max="15"
                step="0.1"
                value={draft.inflationRate}
                onChange={(event) => setDraft({ ...draft, inflationRate: Number(event.target.value) })}
              />
            </label>
          )}
          <button className="primary-button" type="submit">
            <Check size={18} />
            更新目标
          </button>
        </form>
      </section>

      <section className="wide-panel glass-panel">
        <SectionTitle icon={<BarChart3 size={18} />} title="资产增长曲线" />
        <div className="goal-strip">
          <div>
            <span>当前资产</span>
            <strong>{formatMoney(props.totalAssets, props.displayCurrency)}</strong>
          </div>
          <div>
            <span>还需时间</span>
            <strong>{props.projection.targetAge ? `${props.projection.yearsNeeded} 年` : "未达成"}</strong>
          </div>
          <div>
            <span>预计达成年龄</span>
            <strong>{props.projection.targetAge ? `${props.projection.targetAge} 岁` : "未达成"}</strong>
          </div>
        </div>
        <ProjectionChart points={props.projection.points} currency={props.displayCurrency} tall />
      </section>
    </div>
  );
}

function MetricCard({ icon, label, value, hint }: { icon: JSX.Element; label: string; value: string; hint: string }) {
  return (
    <article className="metric-card glass-panel">
      <div className="metric-icon">{icon}</div>
      <div>
        <span>{label}</span>
        <strong>{value}</strong>
        <small>{hint}</small>
      </div>
    </article>
  );
}

function SectionTitle({ icon, title }: { icon: JSX.Element; title: string }) {
  return (
    <div className="section-title">
      <span>{icon}</span>
      <h2>{title}</h2>
    </div>
  );
}

function CurrencySelect({ value, onChange }: { value: Currency; onChange: (currency: Currency) => void }) {
  return (
    <label className="select-shell">
      <select value={value} onChange={(event) => onChange(event.target.value as Currency)}>
        {currencies.map((currency) => (
          <option key={currency} value={currency}>
            {currency} · {currencyMeta[currency].label}
          </option>
        ))}
      </select>
      <ChevronDown size={16} />
    </label>
  );
}

function DonutChart({ data, currency }: { data: Array<{ label: string; amount: number; percentage: number; color: string }>; currency: Currency }) {
  return (
    <div className="donut-layout">
      <div className="donut-box">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="amount"
              nameKey="label"
              innerRadius="62%"
              outerRadius="84%"
              paddingAngle={3}
              isAnimationActive={false}
            >
              {data.map((item) => (
                <Cell key={item.label} fill={item.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value: number) => formatMoney(value, currency)}
              contentStyle={{
                background: "rgba(9, 16, 29, 0.92)",
                border: "1px solid rgba(255,255,255,0.16)",
                borderRadius: 8,
                color: "#fff"
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="legend-list">
        {data.map((item) => (
          <div className="legend-row" key={item.label}>
            <span style={{ background: item.color }} />
            <strong>{item.label}</strong>
            <small>{formatPercent(item.percentage)}</small>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProjectionChart({
  points,
  currency,
  tall = false
}: {
  points: Array<{ year: number; age: number; amount: number; target: number }>;
  currency: Currency;
  tall?: boolean;
}) {
  return (
    <div className={tall ? "projection-chart tall" : "projection-chart"}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={points} margin={{ left: 4, right: 12, top: 12, bottom: 0 }}>
          <XAxis dataKey="age" tickLine={false} axisLine={false} tick={{ fill: "#cbd5e1", fontSize: 12 }} />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#cbd5e1", fontSize: 12 }}
            tickFormatter={(value) => formatMoney(Number(value), currency, true)}
          />
          <Tooltip
            formatter={(value: number, name: string) => [formatMoney(value, currency), name === "amount" ? "资产" : "目标"]}
            labelFormatter={(label) => `${label} 岁`}
            contentStyle={{
              background: "rgba(9, 16, 29, 0.92)",
              border: "1px solid rgba(255,255,255,0.16)",
              borderRadius: 8,
              color: "#fff"
            }}
          />
          <Area type="monotone" dataKey="amount" stroke="none" fill="rgba(52,211,153,0.16)" isAnimationActive={false} />
          <Line type="monotone" dataKey="amount" stroke="#34d399" strokeWidth={3} dot={false} isAnimationActive={false} />
          <Line
            type="monotone"
            dataKey="target"
            stroke="#fbbf24"
            strokeWidth={2}
            strokeDasharray="6 6"
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function AssetRows({
  assets,
  displayCurrency,
  onEdit,
  onDelete,
  compact = false
}: {
  assets: Asset[];
  displayCurrency: Currency;
  onEdit?: (asset: Asset) => void;
  onDelete?: (id: string) => void;
  compact?: boolean;
}) {
  if (assets.length === 0) {
    return <div className="empty-state">暂无资产</div>;
  }

  return (
    <div className="asset-table">
      {assets.map((asset) => {
        const converted = convertCurrency(asset.amount, asset.currency, displayCurrency);
        return (
          <div className="asset-row" key={asset.id}>
            <div className="asset-name">
              <span style={{ background: assetTypeMeta[asset.type].color }} />
              <div>
                <strong>{asset.name}</strong>
                <small>{asset.note || assetTypeMeta[asset.type].label}</small>
              </div>
            </div>
            {!compact && <div className="asset-type">{assetTypeMeta[asset.type].label}</div>}
            <div className="asset-amount">
              <strong>{formatMoney(converted, displayCurrency)}</strong>
              <small>
                {currencyMeta[asset.currency].symbol}
                {asset.amount.toLocaleString("zh-CN")} · {asset.currency}
              </small>
            </div>
            <div className="asset-date">{asset.updatedAt}</div>
            {(onEdit || onDelete) && (
              <div className="row-actions">
                {onEdit && (
                  <button className="icon-button small" title="编辑" onClick={() => onEdit(asset)}>
                    <Pencil size={15} />
                  </button>
                )}
                {onDelete && (
                  <button className="icon-button small danger" title="删除" onClick={() => onDelete(asset.id)}>
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function ProgressBar({ value }: { value: number }) {
  return (
    <div className="progress-track" aria-label={`进度 ${formatPercent(value)}`}>
      <span style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}
