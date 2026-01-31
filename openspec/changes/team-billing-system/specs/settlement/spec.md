## ADDED Requirements

### Requirement: 清账结算
系统 SHALL 提供清账功能，将当前所有未结算条目标记为已结算，并创建结算记录。

#### Scenario: 执行清账
- **WHEN** 用户点击清账按钮并确认
- **THEN** 系统将所有 settledAt 为空的条目设置 settledAt 为当前时间，创建 Settlement 记录包含按币种汇总的金额和条目快照

#### Scenario: 清账后账本视图
- **WHEN** 清账完成后
- **THEN** 账本详情页未结算条目列表为空，汇总金额显示为 0

#### Scenario: 无未结算条目时清账
- **WHEN** 用户在没有未结算条目时点击清账
- **THEN** 系统提示没有需要结算的条目

### Requirement: 查看结算历史
系统 SHALL 提供独立页面查看账本的所有历史结算记录。

#### Scenario: 结算历史列表
- **WHEN** 用户访问结算历史页面
- **THEN** 系统显示所有 Settlement 记录，按结算时间倒序，每条显示结算时间和各币种汇总金额

#### Scenario: 查看结算详情
- **WHEN** 用户点击某条结算记录
- **THEN** 系统展示该次结算包含的所有条目快照（从 entriesSnapshot JSON 中读取）

### Requirement: 结算数据完整性
系统 SHALL 在结算时保存条目快照，确保即使后续数据变更，历史结算记录依然完整。

#### Scenario: 条目快照包含完整信息
- **WHEN** 系统创建结算记录
- **THEN** entriesSnapshot 包含每条被结算条目的金额、币种、描述、参与人数、创建时间
