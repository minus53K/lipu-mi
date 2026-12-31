# lipu mi

[打开博客](https://minus53k.github.io/lipu-mi/) · [全部文章](https://minus53k.github.io/lipu-mi/ale/) · [RSS](https://minus53k.github.io/lipu-mi/rss.xml)

一份道本语 Markdown 原稿，读者可在 sitelen Lasina 和 sitelen pona 间切换。页面右上角选择书写方式，页脚的 kon nimi 开关控制查词。两个偏好分别保存在浏览器中。插画动效跟随系统的减少动态效果设置。字体未加载时保留拉丁文。

## 查词

在两种书写模式下，将鼠标停在单词上可查看常见英文释义，移开或按 Esc 收起。手机上轻点正文单词，再点一次或点空白处收起。手机上的链接仍直接跳转。

查词默认开启。合字分行列出各词，长 pi 按所指字位查词。两种模式下的专名均显示拉丁拼写和 “a proper name”。代码和 `{{保留的原文}}` 不查词。释义来自站内 [glosses.json](src/lib/glosses.json)，列出常见含义，不根据上下文自动翻译。部分扩展词的含义参考了 [Linku](https://linku.la/)。

## 写文章

在 `src/content/blog/` 添加一个 Markdown 文件，文件名会成为网址的一部分。例如 `suno.md` 可以这样写。

```md
---
title: suno sin
date: 2026-12-30
---

tenpo suno li open. mi lukin e lipu pi(toki pona).

mi toki tawa jan Sonja.
```

- 首页按日期倒序展示最新三篇。其他文章在 lipu ale 和 RSS 中可见。
- 现有六篇是原创演示短文，带有 `sample: true` 和文章页标记 “lipu musi”。可删除对应 Markdown，或把 `draft` 设为 true。草稿仍在公开仓库中，勿提交私密内容。
- 只需填写 `title` 和 `date`。在 [GitHub 上新建文章](https://github.com/minus53K/lipu-mi/new/main/src/content/blog)，保存为 .md 并提交到 main 即可自动发布。
- 修改首页问候语请编辑 src/pages/index.astro。介绍页在 src/pages/mi.astro。

## 摘要和配图

省略或留空 `description` 时，系统取正文第一个有文字的段落，跳过标题、图片、代码，保留链接文字和道本语排版。长段落在约 96 个字符内按完整词组截断，避免切断名字框或长 pi。没有可提取的正文时用标题。卡片、网页描述和 RSS 共用摘要。想自己写时可加 `description: mi kute e kalama waso.`。

| 写法 | 效果 |
| --- | --- |
| 省略 art | 按文章路径和文件名稳定选择一张内置插画。修改正文不影响选择，改文件名可能改变插画 |
| `art: tea` | 指定 tea、cat、night、rain、plant 或 letter |
| `art: none` | 列表使用横线信纸卡片，文章直接从日期和标题开始 |
| `art: /images/ma.webp` | 使用自选图片，搭配手绘褐色相框、纸边和角贴 |

先把自选图片上传至 [public/images](https://github.com/minus53K/lipu-mi/tree/main/public/images)，再将以下字段放在文章开头的两条 `---` 之间。

```yaml
art: /images/ma.webp
artAlt: nena suli lon poka telo
```

路径区分大小写，不要添加 public 或 /lipu-mi 前缀。支持 JPG、PNG、WebP、AVIF、GIF 和 SVG，也可使用子目录。文件缺失时构建会提示并使用无图布局。可选的 `artAlt` 为文章页图片提供文字说明。首页和归档卡片居中裁切，文章页保留完整画面。相框只用于封面，不改变正文插图。上传前请确认图片可公开。

## 排版

行首输入 `> ` 可以写引用或译者说明。与下一段正文之间留一个空行。英文说明里的斜体和链接可以这样组合。

```md
> {{A translation of }}[*{{Book Title}}*](https://example.org){{ by Author.}}

mi open e lipu.
```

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
