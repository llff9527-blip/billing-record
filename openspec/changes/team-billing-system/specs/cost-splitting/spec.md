## ADDED Requirements

### Requirement: 按人数分摊费用
系统 SHALL 根据每笔记账条目的参与人数，计算每人应分摊的金额。

#### Scenario: 均摊计算
- **WHEN** 一笔 300 CNY 的记账条目，参与人数为 3
- **THEN** 系统计算人均金额为 100 CNY

#### Scenario: 除不尽的情况
- **WHEN** 一笔 100 CNY 的记账条目，参与人数为 3
- **THEN** 系统显示人均 33.33 CNY（前端显示保留两位小数）

### Requirement: 账本汇总统计
系统 SHALL 在账本详情页显示当前未结算条目的汇总信息，按币种分组。

#### Scenario: 单币种汇总
- **WHEN** 账本中所有未结算条目都是 CNY
- **THEN** 系统显示总金额和按各条目参与人数加权计算的人均总额

#### Scenario: 多币种汇总
- **WHEN** 账本中未结算条目包含 CNY 和 USD 两种币种
- **THEN** 系统分别显示 CNY 总计和 USD 总计，不做跨币种换算

### Requirement: 修改参与人数
系统 SHALL 允许修改每笔记账条目的参与人数，修改后自动重新计算人均金额。

#### Scenario: 更新参与人数
- **WHEN** 用户将某条目参与人数从 3 改为 5
- **THEN** 系统更新条目，前端重新计算并显示新的人均金额
