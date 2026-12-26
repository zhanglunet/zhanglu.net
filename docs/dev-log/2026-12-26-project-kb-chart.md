# 2026-12-26 · 改正知识库长文中文图的出处标注

## 目标
`/posts/project-kb` 的 `fig-02-evidence.png` 把 −28.6% 归在「ETH Zurich 对照实验」名下，正文写的是 Lulla 等人。按正文改图。

## 改动
- `public/posts/project-kb/fig-02-evidence.png`：右图标题改为「人工精选 vs 自动生成（%）」，三根柱子下各标出处（Lulla 等人 / ETH Zurich / ETH Zurich）。数据、坐标和左图未动。

## 验证
- 看过成图；`pnpm run build` 通过。

## 踩坑
- 容器没有思源黑体，用 npm 包 `@fontsource-variable/noto-sans-sc` 在仓库外渲染，未加进依赖。

## 结论与交付物
中文图、英文图与正文的出处一致。
