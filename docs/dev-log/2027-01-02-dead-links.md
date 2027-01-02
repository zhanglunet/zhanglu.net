# 2027-01-02 · 检查全站链接，替换过期域名

## 目标
检查网站上的所有链接，失效的换成目前能打开的地址。

## 结果
- 站内链接：`check-links` 全部通过
- 站外链接约 70 个：12 个因域名过期打不开（10 个域名），2 个指向私有 GitHub 仓库（访客看到 404），其余有效

| 原地址 | 现地址 |
|---|---|
| aip.cab | mind.zhanglu-net.workers.dev |
| anp.asia | dbg.cash（浏览器内分析在 /try/） |
| openasf.club | enterprise-agent-studio.zhanglu-net.workers.dev |
| openasf.space | feishu-move.zhanglu-net.workers.dev |
| oaf.asia（含 /stories/free-model-port/） | open-free-router.zhanglu-net.workers.dev（子路径相同） |
| oaf.world | invesresearch.pages.dev |
| oaf.world/slides.html | invesresearch.pages.dev/slides |
| openagent.ltd | zhifang-a6m.pages.dev |
| radar.openagent.hk | radar.offer.gripe |
| oaosf.cn | openworker-cn-site.zhanglu-net.workers.dev |
| openagent.world | 先去掉链接，新地址是否公开待用户决定 |

## 改动
- 中英文的项目、展示、文章、长文、首页、about、llms.txt 按上表替换；正文里当名字用的旧域名改成产品名
- 去掉两个私有仓库的链接：enterprise-agent-studio、hackathon-infra
- `api.oaf.world` 随域名停用，OAF 项目页已注明
- 2026-w29 周报里的 `oaf.world` 是当时的记录，不是链接，保留

## 验证
- 新地址在用户 Mac 上逐个实测：免登录返回 200，标题和内容对得上；没有测试登录、表单、上传
- `pnpm run build` 通过，无站内死链；构建产物里不再有链接指向过期域名

## 踩坑
- 云端容器连不上多数外站，连接失败不代表链接失效，要换一个网络再核实
- 自有站点的自定义域名会过期；`*.workers.dev` / `*.pages.dev` 地址不受影响，可作后备
