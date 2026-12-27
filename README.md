# MESSI-10 交易手册

[日常交易手册](https://travelstocks.github.io/MESSI-10-Trading-System/) · [独立资料站](https://travelstocks.github.io/MESSI-10-Trading-Library/)

## 内容层级

主站依次为：人生战略摘要、35项学习清单（本周重点训练5项置顶、15项基础、13项往期训练、2项长期学习）、当前龙头执行体系、决策十三步与地利四点、买前风险与四问、资料入口。卷首先核对：天时 → 地利 → 人和 → 题材 → 阶段 → 个股 → 地位 → 模式 → 失效条件 → 最大风险 → 仓位 → 买点 → 卖点。首页只保留当前核心判断；完整战略、来源、周期案例和历史推演迁至资料站。

资料站 `handbook/` 保留原目录与全文，旧版参数属于历史演进，不能覆盖主站现行精华版及战略风险章。

## 维护

- `index.html`：正式首页；`assets/css/dashboard.css`、`assets/js/dashboard.js`：样式、导航及图片查看。
- `assets/js/leader-study.js`：学习进度按条目自动计数，延用原本地存储键；本周训练单独显示进度，并计入总数，不清空已有勾选。
- `assets/js/preorder-check.js`：当次四问，刷新或重新进入清空，不持久化。
- `assets/js/legacy-routes.js`：旧首页深链接转至对应资料，不改变原锚点语义。
- 其他旧 HTML 路径只负责兼容跳转，保留查询参数和片段。
- `docs/library-migration.json`：来源提交、页面映射与原文件校验值。
- `scripts/migrate-handbook.py`：一次性迁移构建工具，以原资料和新首页草稿生成兼容路由；日常编辑不运行此脚本。

过去的完整内容测试与生成工具随正文移至 `MESSI-10-Trading-Library/handbook/tests/` 和 `handbook/scripts/`，迁移后81项测试通过。旧首页章节同步工具不再作用于精简首页。

主站回归检查：`node --test tests/*.test.cjs`。发布时先发布资料站，确认所有目标可达后再发布主站。两站均为无构建步骤的静态站点。

## 备份与恢复

改版前版本：`57a1b4160add9f776dd790328ca000ef61e7fac7`。
远端标记：`backup/pre-simplify-2026-11-28`。
完整源码 ZIP 与 Git bundle 在本机 `../backups/MESSI-10-before-simplify-2026-11-28/`，均已校验。先在新目录恢复审查，再以新提交发布，避免覆盖后续修改。

本项目记录个人研究与执行纪律，不构成投资建议或收益保证。
