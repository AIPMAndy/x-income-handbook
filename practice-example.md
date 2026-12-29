# X 上有 1,000 位读者、160 位主页访客、8 人咨询，转化率是多少？

同一观察期、同一批去重读者下，主页访问率是 16%，访客咨询率是 5%，读者到咨询的总转化率是 0.8%。这些数据不能证明已成交。

> 教学演示。未核验真实用户需求、订单或回款。 本例可离线核对，不需要登录、提交数据或调用接口。

## 怎样复核

1. 在人数计算器依次输入 1000、160、8。每一层都只统计上一层里的人。
2. 160 ÷ 1000 = 16%，8 ÷ 160 = 5%，8 ÷ 1000 = 0.8%。订单数与到账额均未知。
3. 曝光次数不能替代去重人数。若访客多于读者，先查口径；分母为零时该项显示“—”。
4. 在实验台单独记录咨询、订单、到账与退款，每轮只改一个变量。

[网页中的简答](https://aipmandy.github.io/x-income-handbook/#worked-example) · [打开对应练习](https://aipmandy.github.io/x-income-handbook/#metric-reach) · [静态 JSON 示例](https://aipmandy.github.io/x-income-handbook/practice-example.json) · [AI 导读](https://aipmandy.github.io/x-income-handbook/llms.txt)

## What do 1,000 X viewers, 160 profile visitors and 8 inquiries tell me?

For one time window and one deduplicated cohort, the visit rate is 16%, visitor-to-inquiry rate 5% and overall inquiry rate 0.8%. Orders remain unknown.

> Teaching example. No verified customer demand, order or payment. This is a read-only example. No login, data submission or API call is needed.

1. Enter 1000, 160 and 8. Each stage must be a subset of the previous stage.
2. 160 ÷ 1000 = 16%, 8 ÷ 160 = 5%, 8 ÷ 1000 = 0.8%. Both orders and receipts are unknown.
3. Do not substitute impressions for people. Check the cohort if visitors exceed viewers. A zero denominator yields “—”.
4. In the experiment sheet, track inquiries, orders, receipts and refunds separately. Change one variable per trial.

## 核对依据 · Sources

- [实验台 · Experiment sheet](https://aipmandy.github.io/x-income-handbook/experiment.html)
- [漏斗表字段 · Funnel columns](https://aipmandy.github.io/x-income-handbook/templates/13-sales-funnel.csv)
- [复盘判断表 · Decision table](https://aipmandy.github.io/x-income-handbook/templates/24-experiment-decisions.md)

核对日期 2026-12-29 · Andy
