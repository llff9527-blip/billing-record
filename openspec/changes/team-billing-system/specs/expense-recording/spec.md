## ADDED Requirements

### Requirement: 新增记账条目
系统 SHALL 允许用户在账本中新增记账条目，包含金额、币种、描述和参与人数。

#### Scenario: 新增一笔记账
- **WHEN** 用户提交金额、币种、描述和参与人数
- **THEN** 系统创建记账条目，金额以 Decimal(19,4) 精度存储

#### Scenario: 参与人数默认值
- **WHEN** 用户未指定参与人数
- **THEN** 系统默认参与人数为 1

### Requirement: 查看记账条目列表
系统 SHALL 在账本详情页展示当前未结算的记账条目列表，按创建时间倒序排列。

#### Scenario: 查看未结算条目
- **WHEN** 用户打开账本详情页
- **THEN** 系统显示所有 settledAt 为空的记账条目，最新的在上方

#### Scenario: 显示分摊金额
- **WHEN** 条目列表展示时
- **THEN** 每条记录显示总金额和按参与人数计算的人均金额

### Requirement: 编辑记账条目
系统 SHALL 允许修改已有记账条目的金额、币种、描述和参与人数。

#### Scenario: 修改记账信息
- **WHEN** 用户提交修改后的记账信息
- **THEN** 系统更新条目并记录 updatedAt 时间

#### Scenario: 已结算条目不可编辑
- **WHEN** 用户尝试编辑已结算（settledAt 非空）的条目
- **THEN** 系统拒绝修改并提示该条目已结算

### Requirement: 删除记账条目
系统 SHALL 允许删除未结算的记账条目。

#### Scenario: 删除未结算条目
- **WHEN** 用户确认删除
- **THEN** 系统永久删除该条目

#### Scenario: 已结算条目不可删除
- **WHEN** 用户尝试删除已结算的条目
- **THEN** 系统拒绝删除并提示该条目已结算
