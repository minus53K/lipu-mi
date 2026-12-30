# lipu mi

[打开博客](https://minus53k.github.io/lipu-mi/) · [全部文章](https://minus53k.github.io/lipu-mi/ale/) · [RSS](https://minus53k.github.io/lipu-mi/rss.xml)

一份道本语 Markdown 原稿，读者可在 sitelen Lasina 和 sitelen pona 间切换。页面右上角选择书写方式，页脚的 tawa 按钮开关插画的轻微抖动。偏好保存在本机。初次访问时尊重系统的减少动态效果设置。字体未加载时保留拉丁文。

## 写文章

在 `src/content/blog/` 添加一个 Markdown 文件，文件名会成为网址的一部分。例如 `suno.md` 可以这样写。

```md
---
title: suno sin
description: mi kute e kalama waso.
date: 2026-12-30
art: tea
draft: false
---

tenpo suno li open. mi lukin e lipu pi(toki pona).

mi toki tawa jan Sonja.
```

- 首页按日期倒序展示最新三篇。其他文章在 lipu ale 和 RSS 中可见。
- 现有六篇是原创演示短文，带有 `sample: true` 和文章页标记 “lipu musi”。可删除对应 Markdown，或把 `draft` 设为 true。草稿仍在公开仓库中，勿提交私密内容。
- 插画选择 tea、cat、night、rain、plant 或 letter。省略时用 letter。可在 public/art 新增 SVG 并在 src/content.config.ts 登记名称。
- 修改首页问候语请编辑 src/pages/index.astro。介绍页在 src/pages/mi.astro。

## 排版

| 原稿 | 作用 |
| --- | --- |
| jan pona | 按 src/lib/compounds.yaml 的组合词典排版 |
| jan&pona、jan+pona、jan-pona、jan!pona | 分别为自动、内嵌、上下堆叠、分开。手动标记优先于词典 |
| pi(sona mute) | 只有显式括号才延长，括号后可以接标点 |
| pi(toki+pona mute) | 长字形内支持双词组合 |
| Sonja | 查 src/lib/names.yaml。未知名字保留原拼写，构建时警告 |
| Sonja{sona olin nasa jaki a} | 临时指定框内字词。这里不会自动组合 |
| {{lipu-mi}} | 保留拉丁原文，适合仓库名等带连字符的字串 |
| ni→、ni↖、sewi:1 | 指向和已登记的第一变体 |

只在同一 Markdown 文本节点内解析，请把整段组合放进同一段强调或链接文字。代码及链接地址不转换。正文原始 HTML 默认忽略。名字用大写词或花括号拼写，单独方括号留给 Markdown 链接。原稿中的普通 pi 保持原样。自动组合只在同行相邻的词间从左到右匹配。导出的 RSS 保留拉丁标题和摘要。

当前选用 [nasin nanpa 4.0.2 UCSUR](https://github.com/etbcor/nasin-nanpa/releases/tag/n4.0.2)。部分强制内嵌会重叠，建议先预览。三字连续组合退回独立字形。标点、名字框或嵌套延长导致长线不可靠时，外层退回普通字形。过宽长字形退回普通排列，过宽名字框显示拉丁拼写。暂不支持反向延长。

## 本地预览与发布

使用 Node.js 24。在仓库根目录执行 `npm ci` 和 `npm run dev`，打开终端给出的 /lipu-mi/ 地址。修改 YAML 后重新启动开发服务。运行 `npm test` 检查解析规则，`npm run build` 生成 dist，`npm run preview` 预览产物。

推送至 main 后，[GitHub Actions](https://github.com/minus53K/lipu-mi/actions) 运行测试、构建并发布 GitHub Pages。站点地址和子路径在 astro.config.mjs 设置。

字体授权见 [public/fonts](public/fonts)。正文插画均为本项目绘制的 SVG。
