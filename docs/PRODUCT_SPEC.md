# Golden Eggs 产品规格文档

## 1. 产品概述

Golden Eggs 是一个开源个人资产管理网站，允许用户注册、登录，并录入自己的多币种资产数据。系统会自动将资产结构可视化，帮助用户理解资产分布，并根据用户设定的财务自由目标，估算达成目标所需年数与预计年龄。

产品核心目标：

- 帮助用户清晰了解当前资产结构。
- 支持多币种资产录入与统一折算。
- 自动生成资产占比图表。
- 根据目标金额、当前资产、储蓄能力和预期收益率，计算财务自由进度。
- 使用简洁、现代的玻璃拟态 UI 呈现。

## 2. 技术方案

### 2.1 前端

- React
- Tailwind CSS
- React Router 或 Next.js App Router 中的前端页面
- 图表库推荐：
  - Recharts：简单，适合资产饼图、环形图和折线图。
  - ECharts：图表能力更强，适合后续扩展复杂统计。 ✓ 

### 2.2 后端

- Next.js API Routes / Route Handlers
- REST API 优先，后续可扩展 GraphQL
- JWT 或 Session Cookie 认证 （二选一：前者用户登录后怎么保持登录状态，后者在服务端通过 Cookie 记录登录状态，浏览器自动携带 Cookie）

### 2.3 数据库

推荐使用：

```txt
PostgreSQL + Prisma ORM
```

选择原因：

- PostgreSQL 稳定、开源，适合结构化财务数据。
- Prisma 对 TypeScript / Next.js 生态友好。
- 后续支持统计、聚合、历史记录和报表比较方便。
- 可本地 Docker 部署，也可部署到 Supabase、Neon、Railway 等平台。

### 2.4 可选缓存

```txt
Redis
```

用途：

- 缓存汇率数据。
- 缓存用户资产统计结果。
- 限制登录尝试频率。

MVP 阶段可以先不用 Redis，直接在数据库中缓存每日汇率。

## 3. 系统架构

采用前后端分离思路：

```txt
React 前端应用
    ↓ HTTP / JSON API
Next.js 后端 API 服务
    ↓ Prisma ORM
PostgreSQL 数据库
```

推荐项目结构：

```txt
260611-golden-eggs/
  apps/
    web/              # React + Tailwind 前端
    api/              # Next.js 后端 API
  packages/
    shared/           # 公共类型、校验 schema、工具函数
  prisma/
    schema.prisma
  docker-compose.yml
  README.md
```

如果希望部署更简单，也可以先使用单个 Next.js 项目，将前端页面和 API 放在同一仓库内，但逻辑上保持前后端分离。

## 4. 核心用户流程

### 4.1 注册与登录

用户流程：

1. 用户访问网站。
2. 点击注册。
3. 输入邮箱、用户名、密码。
4. 注册成功后进入资产仪表盘。
5. 已注册用户可通过邮箱和密码登录。

基础要求：

- 密码必须加密存储。
- 登录状态使用 HttpOnly Cookie 或 JWT。
- 支持退出登录。
- 后续可增加 OAuth 登录，例如 GitHub / Google。

### 4.2 录入资产

用户可以添加多个资产项目。

每个资产包含：

| 字段 | 说明 |
| --- | --- |
| 资产名称 | 例如：现金、股票、基金、加密货币、房产 |
| 资产类型 | 现金、股票、基金、债券、房产、数字资产、其他 |
| 金额 | 用户输入的资金数量 |
| 币种 | CNY、USD、HKD、EUR、JPY 等 |
| 备注 | 可选 |
| 创建时间 | 系统生成 |
| 更新时间 | 系统生成 |

示例：

```txt
资产名称：港股账户
资产类型：股票
金额：120000
币种：HKD
```

系统会根据用户的默认展示币种进行折算，例如统一折算为 CNY 或 USD。

### 4.3 资产可视化

用户录入资产后，系统自动生成图表。

建议图表：

- 资产类型占比环形图
- 币种占比环形图
- 资产列表
- 总资产数值卡片
- 财务自由进度条

展示内容示例：

```txt
总资产：¥ 520,000
现金：¥ 80,000，占比 15.38%
股票：¥ 220,000，占比 42.31%
基金：¥ 120,000，占比 23.08%
数字资产：¥ 100,000，占比 19.23%
```

## 5. 财务自由计算模块

### 5.1 用户输入项

| 字段 | 说明 |
| --- | --- |
| 当前年龄 | 例如 28 |
| 财务自由目标金额 | 例如 5,000,000 |
| 每月新增投资金额 | 例如 10,000 |
| 预期年化收益率 | 例如 6% |
| 默认展示币种 | CNY / USD / HKD |
| 是否考虑通胀 | MVP 可选 |

### 5.2 计算逻辑

基础公式：

```txt
未来资产 = 当前资产 × (1 + 年化收益率)^年数
        + 每年投资金额 × [((1 + 年化收益率)^年数 - 1) / 年化收益率]
```

系统需要求出最小的年数，使得：

```txt
未来资产 >= 财务自由目标金额
```

如果用户没有填写预期收益率，则可使用简单计算：

```txt
所需年数 = (目标金额 - 当前资产) / 每年新增投资金额
```

如果当前资产已经大于等于目标金额：

```txt
所需年数 = 0
预计达成年龄 = 当前年龄
状态 = 已达到财务自由目标
```

输出示例：

```txt
当前总资产：¥ 800,000
目标金额：¥ 5,000,000
每月投资：¥ 10,000
预期年化收益：6%

预计还需：16 年
预计达成年龄：44 岁
当前进度：16%
```

## 6. 数据模型设计

### 6.1 User

```ts
User {
  id: string
  email: string
  name: string
  passwordHash: string
  defaultCurrency: string
  age: number | null
  createdAt: Date
  updatedAt: Date
}
```

### 6.2 Asset

```ts
Asset {
  id: string
  userId: string
  name: string
  type: AssetType
  amount: Decimal
  currency: string
  note: string | null
  createdAt: Date
  updatedAt: Date
}
```

### 6.3 FinancialGoal

```ts
FinancialGoal {
  id: string
  userId: string
  targetAmount: Decimal
  targetCurrency: string
  monthlyContribution: Decimal
  expectedAnnualReturn: Decimal
  currentAge: number
  includeInflation: boolean
  inflationRate: Decimal | null
  createdAt: Date
  updatedAt: Date
}
```

### 6.4 ExchangeRate

```ts
ExchangeRate {
  id: string
  baseCurrency: string
  targetCurrency: string
  rate: Decimal
  date: Date
  createdAt: Date
}
```

## 7. API 设计

### 7.1 认证接口

```txt
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me
```

### 7.2 资产接口

```txt
GET    /api/assets
POST   /api/assets
PATCH  /api/assets/:id
DELETE /api/assets/:id
```

### 7.3 资产统计接口

```txt
GET /api/assets/summary
```

返回示例：

```json
{
  "total": 520000,
  "currency": "CNY",
  "byType": [
    { "type": "cash", "amount": 80000, "percentage": 15.38 },
    { "type": "stock", "amount": 220000, "percentage": 42.31 }
  ],
  "byCurrency": [
    { "currency": "CNY", "amount": 300000, "percentage": 57.69 },
    { "currency": "HKD", "amount": 220000, "percentage": 42.31 }
  ]
}
```

### 7.4 财务自由目标接口

```txt
GET   /api/goals/financial-freedom
POST  /api/goals/financial-freedom
PATCH /api/goals/financial-freedom
GET   /api/goals/financial-freedom/projection
```

## 8. 页面规划

### 8.1 登录页

功能：

- 邮箱登录
- 密码登录
- 注册入口
- 忘记密码入口可后续开发

视觉：

- 居中玻璃卡片
- 模糊背景
- 明亮渐变背景
- 表单简洁

### 8.2 注册页

字段：

- 用户名
- 邮箱
- 密码
- 确认密码

校验：

- 邮箱格式
- 密码长度不少于 8 位
- 两次密码一致
- 邮箱不可重复

### 8.3 仪表盘首页

核心模块：

- 总资产卡片
- 财务自由进度卡片
- 资产类型环形图
- 币种分布环形图
- 最近更新资产列表
- 添加资产按钮

布局建议：

```txt
顶部导航
  - Logo
  - 默认币种切换
  - 用户菜单

主区域
  - 总资产
  - 财务自由进度
  - 资产结构图
  - 资产列表
```

### 8.4 资产管理页

功能：

- 新增资产
- 编辑资产
- 删除资产
- 按资产类型筛选
- 按币种筛选
- 按金额排序

### 8.5 财务自由目标页

功能：

- 设置当前年龄
- 设置目标金额
- 设置每月投资金额
- 设置预期年化收益率
- 查看预计达成年数
- 查看预计达成年龄
- 查看资产增长曲线

建议图表：

- 折线图：资产随年份变化
- 进度条：当前资产 / 目标资产

## 9. UI 风格：玻璃拟态

### 9.1 设计关键词

```txt
透明
模糊
柔和光感
层次感
细边框
低饱和背景
高对比文字
```

### 9.2 Tailwind CSS 示例风格

```txt
bg-white/20
backdrop-blur-xl
border border-white/30
shadow-xl
rounded-2xl
```

### 9.3 色彩建议

背景：

- 深色渐变：#0f172a、#1e293b、#334155
- 点缀色：青色、绿色、金色
- 避免整个网站只有一种蓝紫渐变

卡片：

```txt
background: rgba(255, 255, 255, 0.12)
border: 1px solid rgba(255, 255, 255, 0.24)
backdrop-filter: blur(20px)
```

文字：

- 主标题：白色或接近白色
- 次级信息：slate-300
- 金额数字：可以使用亮绿色或金色突出

## 10. MVP 范围

第一阶段建议只做这些：

- 用户注册
- 用户登录
- 添加、编辑、删除资产
- 支持多币种字段
- 设置默认展示币种
- 手动维护基础汇率，或使用固定汇率表
- 资产总额统计
- 资产类型环形图
- 财务自由目标计算
- 玻璃拟态仪表盘 UI

暂不做：

- 银行账户自动同步
- 股票实时价格同步
- 加密货币实时价格
- AI 投资建议
- 社交功能
- 复杂税务计算

## 11. 后续路线图

### V1.1

- 汇率自动更新
- 资产历史快照
- 总资产趋势图
- 深色/浅色主题切换

### V1.2

- 多个财务目标
- 退休目标
- 买房目标
- 教育基金目标

### V1.3

- 导入 CSV
- 导出资产报表
- 数据备份
- Docker 一键部署

### V2.0

- 股票/基金价格同步
- 加密货币价格同步
- 资产再平衡建议
- 多用户家庭资产视图

## 12. 开源项目建议

推荐 License：

```txt
MIT License
```

推荐 README 内容：

- 项目介绍
- 功能截图
- 技术栈
- 本地启动方式
- 环境变量说明
- 数据库迁移说明
- 贡献指南
- Roadmap
- License

推荐环境变量：

```env
DATABASE_URL=
JWT_SECRET=
NEXT_PUBLIC_API_BASE_URL=
EXCHANGE_RATE_API_KEY=
```

## 13. 推荐优先实现顺序

1. 搭建 monorepo 项目结构。
2. 配置 React + Tailwind CSS。
3. 配置 Next.js API 服务。
4. 配置 PostgreSQL + Prisma。
5. 实现用户注册/登录。
6. 实现资产 CRUD。
7. 实现资产统计接口。
8. 实现环形图展示。
9. 实现财务自由计算。
10. 打磨玻璃拟态 UI。
11. 补充 README 和 Docker 部署文档。

## 14. 产品定位总结

这个项目的核心不应一开始做得过于金融平台化，而是先把它做成一个漂亮、可信、好用的个人资产镜子：用户一打开，就能马上知道“我现在有什么、比例如何、离目标还有多远”。这会是一个很适合作为开源项目持续迭代的起点。
