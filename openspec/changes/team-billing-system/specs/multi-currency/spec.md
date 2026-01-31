## ADDED Requirements

### Requirement: 支持多币种
系统 SHALL 支持使用 ISO 4217 标准的多种主流货币进行记账。

#### Scenario: 可用币种列表
- **WHEN** 用户在记账时选择币种
- **THEN** 系统展示包含 CNY、USD、VND、EUR、GBP、JPY、KRW、HKD、TWD、SGD、THB、MYR、PHP、IDR、AUD、CAD 等主流货币的选择列表

#### Scenario: 币种代码格式
- **WHEN** 记账条目存储币种信息
- **THEN** 使用 ISO 4217 三字母代码（如 CNY、USD、VND），存储为 VARCHAR(3)

### Requirement: 默认币种记忆
系统 SHALL 在记账时默认使用该账本上次记账所用的币种。

#### Scenario: 首次记账使用账本默认币种
- **WHEN** 账本没有历史记账记录
- **THEN** 新记账默认使用账本创建时设置的 defaultCurrency

#### Scenario: 后续记账使用上次币种
- **WHEN** 账本已有历史记账记录
- **THEN** 新记账默认使用该账本最近一条记账的币种

#### Scenario: 用户可切换币种
- **WHEN** 用户手动选择其他币种
- **THEN** 系统使用用户选择的币种，下次记账默认使用此币种

### Requirement: 金额精度
系统 SHALL 使用 Decimal(19,4) 精度存储所有金额，避免浮点误差。

#### Scenario: 大额越南盾记账
- **WHEN** 用户记账 1,500,000 VND
- **THEN** 系统精确存储为 1500000.0000，无精度损失

#### Scenario: 小额美元记账
- **WHEN** 用户记账 9.99 USD
- **THEN** 系统精确存储为 9.9900
