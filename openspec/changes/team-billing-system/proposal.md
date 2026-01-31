## Why

团队日常采购由一人垫付，需要统一记录开销并按人数分摊费用，月底结算时计算每人应付金额。目前缺少一个便捷的共享记账工具，需要搭建一个支持多账本、多币种、移动端优先的团队记账系统。

## What Changes

- 新增完整的团队记账 Web 应用（Next.js + MySQL）
- 支持无限创建账本，每个账本可独立设置密码或设为公开
- 支持多币种记账（人民币、美元、越南盾等主流货币）
- 记账描述支持从历史记录中选择，币种默认使用上次记账的币种
- 每笔账单可设置参与人数，系统自动按人头计算分摊金额
- 支持清账操作：清账后金额归零，但历史记录完整保留
- 所有记录支持编辑和删除
- 响应式布局，移动端优先

## Capabilities

### New Capabilities

- `ledger-management`: 账本的创建、列表、密码保护与公开设置
- `expense-recording`: 记账条目的增删改查，包括金额、描述、币种、参与人数
- `multi-currency`: 多币种支持，币种列表维护，默认币种记忆
- `cost-splitting`: 按参与人数自动分摊费用，计算每人应付金额
- `settlement`: 清账结算功能，金额归零但保留完整历史记录
- `description-autocomplete`: 记账描述历史记录自动补全
- `responsive-ui`: 移动端优先的响应式前端界面

### Modified Capabilities

（无，这是全新项目）

## Impact

- **前端**：Next.js App Router，需要构建完整的页面和组件体系
- **后端 API**：Next.js API Routes，提供账本、记账条目、结算等接口
- **数据库**：MySQL，通过 Prisma ORM 管理数据模型（账本、条目、结算记录）
- **依赖**：Next.js、Prisma、MySQL、Tailwind CSS（响应式样式）
- **安全**：账本密码校验机制（无需用户注册登录，按账本维度鉴权）
