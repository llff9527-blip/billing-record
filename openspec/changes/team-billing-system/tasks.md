## 1. 数据库与基础设施

- [x] 1.1 配置 Prisma 连接并执行 `prisma db push` 将 schema 同步到 MySQL
- [x] 1.2 创建 Prisma Client 单例（`lib/prisma.ts`）
- [x]1.3 创建币种常量列表（`lib/currencies.ts`），包含 ISO 4217 代码和中文名称

## 2. API 路由 — 账本管理

- [x]2.1 实现 `POST /api/ledgers` — 创建账本（名称、可选密码 bcrypt 哈希、默认币种）
- [x]2.2 实现 `GET /api/ledgers` — 获取账本列表（名称、是否有密码、创建时间）
- [x]2.3 实现 `GET /api/ledgers/[id]` — 获取账本详情
- [x]2.4 实现 `PUT /api/ledgers/[id]` — 更新账本（名称、密码、默认币种）
- [x]2.5 实现 `DELETE /api/ledgers/[id]` — 删除账本（级联删除）
- [x]2.6 实现 `POST /api/ledgers/[id]/verify` — 验证账本密码，返回访问 token

## 3. API 路由 — 记账条目

- [x]3.1 实现 `POST /api/ledgers/[id]/entries` — 新增记账条目
- [x]3.2 实现 `GET /api/ledgers/[id]/entries` — 获取记账条目列表（支持 settled 过滤参数）
- [x]3.3 实现 `PUT /api/ledgers/[id]/entries/[eid]` — 更新记账条目（拒绝已结算条目）
- [x]3.4 实现 `DELETE /api/ledgers/[id]/entries/[eid]` — 删除记账条目（拒绝已结算条目）
- [x]3.5 实现 `GET /api/ledgers/[id]/descriptions` — 获取历史描述列表（去重、按频率排序、上限 50）

## 4. API 路由 — 清账结算

- [x]4.1 实现 `POST /api/ledgers/[id]/settle` — 执行清账（标记 settledAt、创建 Settlement 含币种汇总和条目快照）
- [x]4.2 实现 `GET /api/ledgers/[id]/settlements` — 获取结算历史列表

## 5. API 鉴权中间件

- [x]5.1 创建账本密码鉴权工具函数（`lib/auth.ts`）— 验证 X-Ledger-Token 头、生成/校验 token
- [x]5.2 在需要鉴权的 API 路由中集成密码验证逻辑

## 6. 前端页面 — 首页与账本

- [x]6.1 实现首页（`/`）— 账本列表，显示名称、锁图标、创建时间，点击进入账本
- [x]6.2 实现创建账本页面（`/ledger/new`）— 表单：名称、密码（可选）、默认币种选择
- [x]6.3 实现账本密码验证弹窗组件 — 输入密码、验证、存 sessionStorage

## 7. 前端页面 — 记账操作

- [x]7.1 实现账本详情页（`/ledger/[id]`）— 显示未结算条目列表、按币种分组的汇总统计、清账按钮
- [x]7.2 实现新增记账页面（`/ledger/[id]/entry/new`）— 表单：金额（decimal 键盘）、币种选择（默认上次币种）、描述（带自动补全）、参与人数
- [x]7.3 实现编辑记账页面（`/ledger/[id]/entry/[entryId]/edit`）— 预填现有数据，提交更新
- [x]7.4 实现删除记账功能 — 确认对话框后调用删除 API

## 8. 前端页面 — 结算历史

- [x]8.1 实现结算历史页面（`/ledger/[id]/history`）— 结算记录列表，显示时间和各币种汇总
- [x]8.2 实现结算详情展开/弹窗 — 显示该次结算的条目快照

## 9. 前端组件与交互

- [x]9.1 实现描述自动补全组件 — 调用 descriptions API，展示下拉补全列表
- [x]9.2 实现清账确认对话框 — 显示待结算条目数和金额汇总，确认后执行
- [x]9.3 实现删除确认对话框组件 — 通用确认弹窗

## 10. 响应式布局与样式

- [x]10.1 配置全局布局（`app/layout.tsx`）— 移动端优先，内容区最大宽度限制
- [x]10.2 确保所有表单输入触摸友好 — 按钮最小 44px、金额输入 inputmode="decimal"、原生 select
- [x]10.3 全局样式优化 — 统一间距、字体、颜色方案
