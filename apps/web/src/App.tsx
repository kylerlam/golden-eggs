import {
  ArrowDown,
  ArrowDownUp,
  ArrowUp,
  BarChart3,
  BookOpen,
  Check,
  ChevronDown,
  CircleDollarSign,
  Coins,
  DoorOpen,
  Eye,
  EyeOff,
  Goal,
  LayoutDashboard,
  LogIn,
  Pencil,
  Plus,
  Save,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Tag,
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
  currencies,
  currencyMeta,
  defaultAssetCategories,
  demoAssets,
  demoGoal
} from "./data";
import type { Asset, AssetCategory, AssetType, Currency, FinancialGoal } from "./types";
import {
  calculateProjection,
  convertCurrency,
  formatMoney,
  formatPercent,
  getCurrencyBreakdown,
  getTotalAssets,
  getTypeBreakdown,
  makeAssetCategoryId,
  makeAssetId
} from "./utils";

function makeEmptyAsset(categories: AssetCategory[]): Omit<Asset, "id" | "updatedAt"> {
  return {
    name: "",
    type: categories.find((category) => category.enabled)?.id ?? categories[0]?.id ?? "other",
    amount: 0,
    currency: "CNY",
    note: ""
  };
}

export default function App() {
  const [authenticated, setAuthenticated] = useState(true);
  const [assets, setAssets] = useState<Asset[]>(demoAssets);
  const [assetCategories, setAssetCategories] = useState<AssetCategory[]>(() =>
    defaultAssetCategories.map((category) => ({ ...category }))
  );
  const [goal, setGoal] = useState<FinancialGoal>(demoGoal);
  const [displayCurrency, setDisplayCurrency] = useState<Currency>("CNY");

  const totalAssets = useMemo(() => getTotalAssets(assets, displayCurrency), [assets, displayCurrency]);
  const projection = useMemo(() => calculateProjection(totalAssets, goal), [goal, totalAssets]);

  const context = {
    assets,
    setAssets,
    assetCategories,
    setAssetCategories,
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
  assetCategories: AssetCategory[];
  setAssetCategories: (categories: AssetCategory[]) => void;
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
          <NavLink aria-label="仪表盘" to="/dashboard" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
            <LayoutDashboard size={18} />
            <span>仪表盘</span>
          </NavLink>
          <NavLink aria-label="资产管理" to="/assets" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
            <WalletCards size={18} />
            <span>资产管理</span>
          </NavLink>
          <NavLink aria-label="自由目标" to="/goal" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
            <Goal size={18} />
            <span>自由目标</span>
          </NavLink>
          <NavLink aria-label="资产占比设置" to="/allocation" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
            <SlidersHorizontal size={18} />
            <span>资产占比设置</span>
          </NavLink>
          <NavLink aria-label="明星组合（资讯科普）" to="/featured-portfolios" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
            <BookOpen size={18} />
            <span>明星组合（资讯科普）</span>
          </NavLink>
        </nav>

        <div className="sidebar-summary">
          <span>默认展示币种</span>
          <CurrencySelect value={props.displayCurrency} onChange={props.setDisplayCurrency} />
          <NavLink aria-label="设置中心" to="/settings" className={({ isActive }) => `nav-item settings-entry ${isActive ? "active" : ""}`}>
            <Settings2 size={18} />
            <span>设置中心</span>
          </NavLink>
        </div>
      </aside>

      <main className="workspace">
        <header className="topbar glass-panel">
          <div>
            <p className="eyebrow">Golden Eggs · Desktop</p>
            <h1>资产总览与目标进度</h1>
          </div>
          <div className="topbar-actions">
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
          <Route path="/settings" element={<SettingsPage {...props} />} />
          <Route
            path="/allocation"
            element={
              <PlannedFeaturePage
                icon={<SlidersHorizontal size={18} />}
                title="资产占比设置"
                description="设置目标资产比例与再平衡范围的功能将在这里提供。"
              />
            }
          />
          <Route
            path="/featured-portfolios"
            element={
              <PlannedFeaturePage
                icon={<BookOpen size={18} />}
                title="明星组合（资讯科普）"
                description="用于展示公开组合案例与资产配置科普，不构成投资建议。"
              />
            }
          />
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
    () => getTypeBreakdown(props.assets, props.displayCurrency, props.assetCategories),
    [props.assetCategories, props.assets, props.displayCurrency]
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
        <AssetRows
          assets={recentAssets}
          categories={props.assetCategories}
          displayCurrency={props.displayCurrency}
          compact
        />
      </section>
    </div>
  );
}

function AssetsPage(props: AppContext) {
  const [editing, setEditing] = useState<Asset | null>(null);
  const [draft, setDraft] = useState<Omit<Asset, "id" | "updatedAt">>(() =>
    makeEmptyAsset(props.assetCategories)
  );
  const [typeFilter, setTypeFilter] = useState<AssetType | "all">("all");
  const [currencyFilter, setCurrencyFilter] = useState<Currency | "all">("all");
  const [sort, setSort] = useState<"updated" | "amount">("updated");
  const selectableCategories = props.assetCategories.filter(
    (category) => category.enabled || editing?.type === category.id
  );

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
    setDraft(makeEmptyAsset(props.assetCategories));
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
              {props.assetCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}{category.enabled ? "" : "（已停用）"}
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
          categories={props.assetCategories}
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
              {selectableCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}{category.enabled ? "" : "（已停用）"}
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

function SettingsPage(props: AppContext) {
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryColor, setNewCategoryColor] = useState("#22c55e");
  const [editingCategoryId, setEditingCategoryId] = useState<AssetType | null>(null);
  const [editingCategoryName, setEditingCategoryName] = useState("");
  const [categoryError, setCategoryError] = useState("");

  const usageCounts = useMemo(() => {
    return props.assets.reduce<Record<AssetType, number>>((counts, asset) => {
      counts[asset.type] = (counts[asset.type] || 0) + 1;
      return counts;
    }, {});
  }, [props.assets]);
  const enabledCount = props.assetCategories.filter((category) => category.enabled).length;

  function hasDuplicateName(name: string, excludedId?: AssetType) {
    const normalizedName = name.trim().toLocaleLowerCase("zh-CN");
    return props.assetCategories.some(
      (category) => category.id !== excludedId && category.name.toLocaleLowerCase("zh-CN") === normalizedName
    );
  }

  function updateCategory(id: AssetType, updates: Partial<AssetCategory>) {
    props.setAssetCategories(
      props.assetCategories.map((category) => (category.id === id ? { ...category, ...updates } : category))
    );
  }

  function handleAddCategory(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = newCategoryName.trim();

    if (!name) {
      setCategoryError("请输入类别名称。");
      return;
    }

    if (hasDuplicateName(name)) {
      setCategoryError("已经存在同名资产类别。");
      return;
    }

    props.setAssetCategories([
      ...props.assetCategories,
      {
        id: makeAssetCategoryId(),
        name,
        color: newCategoryColor,
        enabled: true,
        isSystem: false
      }
    ]);
    setNewCategoryName("");
    setCategoryError("");
  }

  function startRenaming(category: AssetCategory) {
    setEditingCategoryId(category.id);
    setEditingCategoryName(category.name);
    setCategoryError("");
  }

  function saveCategoryName(category: AssetCategory) {
    const name = editingCategoryName.trim();

    if (!name) {
      setCategoryError("类别名称不能为空。");
      return;
    }

    if (hasDuplicateName(name, category.id)) {
      setCategoryError("已经存在同名资产类别。");
      return;
    }

    updateCategory(category.id, { name });
    setEditingCategoryId(null);
    setEditingCategoryName("");
    setCategoryError("");
  }

  function moveCategory(id: AssetType, direction: -1 | 1) {
    const currentIndex = props.assetCategories.findIndex((category) => category.id === id);
    const targetIndex = currentIndex + direction;
    if (currentIndex < 0 || targetIndex < 0 || targetIndex >= props.assetCategories.length) return;

    const categories = [...props.assetCategories];
    [categories[currentIndex], categories[targetIndex]] = [categories[targetIndex], categories[currentIndex]];
    props.setAssetCategories(categories);
  }

  function removeCategory(category: AssetCategory) {
    if (category.isSystem || usageCounts[category.id]) return;
    props.setAssetCategories(props.assetCategories.filter((item) => item.id !== category.id));
    if (editingCategoryId === category.id) setEditingCategoryId(null);
  }

  return (
    <div className="settings-layout">
      <aside className="panel glass-panel settings-panel">
        <SectionTitle icon={<Settings2 size={18} />} title="设置中心" />
        <div className="settings-menu" aria-label="设置导航">
          <button className="settings-menu-item active" type="button">
            <Tag size={17} />
            <span>资产类别</span>
          </button>
          <button className="settings-menu-item" type="button" disabled>
            <CircleDollarSign size={17} />
            <span>币种与汇率</span>
            <small>稍后</small>
          </button>
          <button className="settings-menu-item" type="button" disabled>
            <ShieldCheck size={17} />
            <span>账户与安全</span>
            <small>稍后</small>
          </button>
        </div>
      </aside>

      <section className="wide-panel glass-panel category-settings">
        <div className="settings-section-header">
          <div>
            <SectionTitle icon={<Tag size={18} />} title="资产类别" />
            <p>自定义名称、颜色、顺序和可用状态。停用类别不会影响已有资产。</p>
          </div>
          <span>{enabledCount} 个启用</span>
        </div>

        <form className="category-add-form" onSubmit={handleAddCategory}>
          <label>
            新类别名称
            <input
              value={newCategoryName}
              onChange={(event) => setNewCategoryName(event.target.value)}
              placeholder="例如：黄金与贵金属"
              maxLength={24}
            />
          </label>
          <label>
            识别颜色
            <input
              className="color-input"
              type="color"
              aria-label="新类别颜色"
              value={newCategoryColor}
              onChange={(event) => setNewCategoryColor(event.target.value)}
            />
          </label>
          <button className="primary-button category-add-button" type="submit">
            <Plus size={18} />
            新增类别
          </button>
        </form>

        {categoryError && <p className="form-error" role="alert">{categoryError}</p>}

        <div className="category-list">
          {props.assetCategories.map((category, index) => {
            const usageCount = usageCounts[category.id] || 0;
            const isEditing = editingCategoryId === category.id;
            const canDelete = !category.isSystem && usageCount === 0;
            const isLastEnabled = category.enabled && enabledCount === 1;

            return (
              <div className={`category-row ${category.enabled ? "" : "disabled"}`} key={category.id}>
                <div className="category-identity">
                  <input
                    className="color-input"
                    type="color"
                    aria-label={`${category.name}颜色`}
                    value={category.color}
                    onChange={(event) => updateCategory(category.id, { color: event.target.value })}
                  />
                  <div>
                    {isEditing ? (
                      <div className="category-rename">
                        <input
                          aria-label="编辑类别名称"
                          value={editingCategoryName}
                          onChange={(event) => setEditingCategoryName(event.target.value)}
                          maxLength={24}
                        />
                        <button
                          className="icon-button small"
                          type="button"
                          title="保存名称"
                          onClick={() => saveCategoryName(category)}
                        >
                          <Save size={15} />
                        </button>
                        <button
                          className="icon-button small"
                          type="button"
                          title="取消改名"
                          onClick={() => setEditingCategoryId(null)}
                        >
                          <X size={15} />
                        </button>
                      </div>
                    ) : (
                      <strong>{category.name}</strong>
                    )}
                    <small>{category.isSystem ? "系统类别" : "自定义类别"} · {usageCount} 项资产</small>
                  </div>
                </div>

                <span className={`status-badge ${category.enabled ? "enabled" : ""}`}>
                  {category.enabled ? "启用" : "已停用"}
                </span>

                <div className="category-actions">
                  <button
                    className="icon-button small"
                    type="button"
                    title="上移"
                    disabled={index === 0}
                    onClick={() => moveCategory(category.id, -1)}
                  >
                    <ArrowUp size={15} />
                  </button>
                  <button
                    className="icon-button small"
                    type="button"
                    title="下移"
                    disabled={index === props.assetCategories.length - 1}
                    onClick={() => moveCategory(category.id, 1)}
                  >
                    <ArrowDown size={15} />
                  </button>
                  <button
                    className="icon-button small"
                    type="button"
                    title="修改名称"
                    onClick={() => startRenaming(category)}
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    className="icon-button small"
                    type="button"
                    title={isLastEnabled ? "至少保留一个启用类别" : category.enabled ? "停用类别" : "启用类别"}
                    disabled={isLastEnabled}
                    onClick={() => updateCategory(category.id, { enabled: !category.enabled })}
                  >
                    {category.enabled ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                  <button
                    className="icon-button small danger"
                    type="button"
                    title={category.isSystem ? "系统类别不能删除，可选择停用" : usageCount ? "类别正在使用，不能删除" : "删除类别"}
                    disabled={!canDelete}
                    onClick={() => removeCategory(category)}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function PlannedFeaturePage({
  icon,
  title,
  description
}: {
  icon: JSX.Element;
  title: string;
  description: string;
}) {
  return (
    <section className="wide-panel glass-panel">
      <SectionTitle icon={icon} title={title} />
      <div className="empty-state">{description}</div>
    </section>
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
                background: "rgba(8, 19, 31, 0.96)",
                border: "1px solid rgba(255,255,255,0.18)",
                borderRadius: 14,
                boxShadow: "0 18px 50px rgba(0,0,0,0.24)",
                color: "#f7fafc"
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
          <XAxis dataKey="age" tickLine={false} axisLine={false} tick={{ fill: "#9fb0be", fontSize: 12 }} />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#9fb0be", fontSize: 12 }}
            tickFormatter={(value) => formatMoney(Number(value), currency, true)}
          />
          <Tooltip
            formatter={(value: number, name: string) => [formatMoney(value, currency), name === "amount" ? "资产" : "目标"]}
            labelFormatter={(label) => `${label} 岁`}
            contentStyle={{
              background: "rgba(8, 19, 31, 0.96)",
              border: "1px solid rgba(255,255,255,0.18)",
              borderRadius: 14,
              boxShadow: "0 18px 50px rgba(0,0,0,0.24)",
              color: "#f7fafc"
            }}
          />
          <Area type="monotone" dataKey="amount" stroke="none" fill="rgba(102,227,255,0.13)" isAnimationActive={false} />
          <Line type="monotone" dataKey="amount" stroke="#66e3ff" strokeWidth={3} dot={false} isAnimationActive={false} />
          <Line
            type="monotone"
            dataKey="target"
            stroke="#f5cb42"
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
  categories,
  displayCurrency,
  onEdit,
  onDelete,
  compact = false
}: {
  assets: Asset[];
  categories: AssetCategory[];
  displayCurrency: Currency;
  onEdit?: (asset: Asset) => void;
  onDelete?: (id: string) => void;
  compact?: boolean;
}) {
  if (assets.length === 0) {
    return <div className="empty-state">暂无资产</div>;
  }

  return (
    <div className={`asset-table ${compact ? "compact" : ""}`}>
      {assets.map((asset) => {
        const converted = convertCurrency(asset.amount, asset.currency, displayCurrency);
        const category = categories.find((item) => item.id === asset.type);
        const categoryName = category?.name ?? "未分类";
        const categoryColor = category?.color ?? "#94a3b8";
        return (
          <div className="asset-row" key={asset.id}>
            <div className="asset-name">
              <span style={{ background: categoryColor }} />
              <div>
                <strong>{asset.name}</strong>
                <small>{asset.note || categoryName}</small>
              </div>
            </div>
            {!compact && <div className="asset-type">{categoryName}</div>}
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
