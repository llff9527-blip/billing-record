## Context

项目已初始化 Next.js 16（App Router + Turbopack）、Prisma 6 + MySQL、Tailwind CSS 4、bcryptjs。Prisma schema 已定义三个模型：Ledger（账本）、Entry（记账条目）、Settlement（结算记录）。前端目前只有默认骨架页面，尚无业务代码。

系统无用户注册/登录，鉴权维度为账本级别（每个账本可独立设密码或公开）。主要使用场景为手机端浏览器。

## Goals / Non-Goals

**Goals:**

- 提供完整的账本 CRUD 与密码保护机制
- 支持记账条目的增删改查，包含多币种、参与人数、描述
- 实现清账结算功能，保留完整历史
- 描述自动补全（基于历史记录）与币种默认记忆
- 移动端优先的响应式界面
- API 路由全部通过 Next.js Route Handlers 实现

**Non-Goals:**

- 不做用户注册/登录系统（仅账本密码）
- 不做实时汇率转换或币种间换算
- 不做多人协同编辑（无 WebSocket）
- 不做数据导出（Excel/PDF 等）
- 不做国际化（界面固定中文）

## Decisions

### 1. 前端路由结构

采用 Next.js App Router，路由设计如下：

```
/                       → 首页：账本列表
/ledger/new             → 创建账本
/ledger/[id]            → 账本详情（记账条目列表 + 操作）
/ledger/[id]/entry/new  → 新增记账
/ledger/[id]/entry/[entryId]/edit → 编辑记账
/ledger/[id]/history    → 历史结算记录
```

**理由**：路由扁平直观，每个页面职责单一，适合移动端导航。

### 2. API 路由设计

使用 Next.js Route Handlers（`app/api/`），RESTful 风格：

```
POST   /api/ledgers                    → 创建账本
GET    /api/ledgers                    → 账本列表
GET    /api/ledgers/[id]               → 账本详情
PUT    /api/ledgers/[id]               → 更新账本
DELETE /api/ledgers/[id]               → 删除账本
POST   /api/ledgers/[id]/verify        → 验证账本密码

POST   /api/ledgers/[id]/entries       → 新增记账
GET    /api/ledgers/[id]/entries       → 记账列表（支持分页）
PUT    /api/ledgers/[id]/entries/[eid] → 更新记账
DELETE /api/ledgers/[id]/entries/[eid] → 删除记账

POST   /api/ledgers/[id]/settle        → 清账结算
GET    /api/ledgers/[id]/settlements   → 结算历史

GET    /api/ledgers/[id]/descriptions  → 历史描述列表（自动补全用）
```

**理由**：Next.js Route Handlers 即可满足需求，无需额外后端框架。RESTful 设计清晰易维护。

### 3. 账本密码鉴权方案

- 创建账本时可选设密码，使用 bcryptjs 哈希存储
- 访问受密码保护的账本时，前端弹出密码输入框
- 密码验证通过后，将 `ledgerId:token` 存入 `sessionStorage`
- 后续对该账本的 API 请求通过请求头 `X-Ledger-Token` 携带 token
- 服务端通过比对 token 验证权限
- Token 为随机字符串，验证通过时由服务端生成并返回

**替代方案**：Cookie 方案——但多账本场景下管理复杂，且 sessionStorage 更适合"单次会话访问"语义。

### 4. 多币种实现

- 币种使用 ISO 4217 三字母代码（CNY、USD、VND 等）
- 前端维护常用币种列表（硬编码约 15-20 种主流货币）
- 每个账本有 `defaultCurrency`，记账时默认使用上次该账本的币种
- 清账结算时按币种分组汇总，不做跨币种换算
- 金额使用 `Decimal(19,4)` 存储，避免浮点精度问题

**理由**：不做汇率转换大幅降低复杂度。按币种分组汇总即可满足实际需求。

### 5. 清账结算逻辑

- 清账时：将当前所有未结算条目标记为已结算（`settledAt = now()`）
- 同时创建 Settlement 记录，包含按币种汇总的金额和条目快照
- 清账后，账本主页只显示未结算条目（金额看起来"归零"）
- 历史结算记录可在独立页面查看

**理由**：软标记而非删除，保留完整数据追溯能力。

### 6. 描述自动补全

- 前端输入描述时，调用 `/api/ledgers/[id]/descriptions` 获取该账本的历史描述去重列表
- 按使用频率排序，返回最近使用的前 50 条
- 前端使用 datalist 或自定义下拉实现补全

**理由**：方案简单，无需引入搜索引擎。50 条上限够用且响应快。

### 7. 前端技术选型

- 样式：Tailwind CSS 4，移动端优先（`min-width` 断点向上适配）
- 状态管理：无全局状态库，使用 React Server Components + 客户端组件按需 fetch
- 表单：原生 HTML 表单 + React state，不引入表单库
- HTTP 请求：原生 fetch API

**理由**：项目规模不大，避免过度引入依赖。Next.js 16 的 RSC 模式已能很好地处理数据获取。

## Risks / Trade-offs

- **sessionStorage 鉴权安全性有限** → 本系统面向团队内部使用，非高安全场景，可接受。如未来需要更强安全性，可升级为 JWT + httpOnly Cookie。
- **无汇率转换** → 同一账本混合币种时，汇总金额按币种分开显示，用户需自行换算。这是有意的简化。
- **无离线支持** → 手机端网络中断时无法记账。当前不做 PWA/离线缓存，保持简单。
- **大量历史数据性能** → Entry 表按 `ledgerId + createdAt` 和 `ledgerId + settledAt` 建索引，短期内不会有性能问题。如未来数据量大，可加分页。
