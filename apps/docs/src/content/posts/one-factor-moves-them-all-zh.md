---
title: 一个系数，带动全部
subtitle: 圆角刻度还是四个独立数字的时候，出了什么问题
date: 2026-09-06
author: Henry Chen
role: 设计系统
category: 基础
tags: [圆角, Tokens, 主题]
summary: 圆角套圆角，只有两者保持比例才对。四个手写的数字保证不了这一点，这篇讲它让我们付出了什么。
---

圆角刻度以前是手写的四个数字，想要直角的主题就再写四个。在有人检查过的那个设置下看着没问题，
换成别的设置就全错了。这篇算一算为什么会这样，以及后来换成了什么。

## 嵌套法则

两条圆角边隔着 $p$ 的间距，只有内圆角等于外圆角减去间距时才是**同心**的：

$$
r_{\text{inner}} = \max\left(0,\; r_{\text{outer}} - p\right)
$$

不满足就会在转角处收窄。直边上的间距是 $p$，拐弯时却越来越窄，还没等人说出哪里不对，
眼睛已经看出来了。所以外框圆角是 $r$，往里缩 16px 的面板就该是 $r - 16$；
面板圆角是 $r$，外面隔 16px 的框就该是 $r + 16$。

> 层次靠细线和底色变化，从不靠模糊。
>
> <cite>The White Reset，第 2 条</cite>

### 四个数字为什么守不住

一个主题把每一级都重写一遍，各级之间就可能失去比例。比例一乱，就没有哪个间距能同时适合两种设置。
旧的 `round` 主题是这样的：

| 级别            |  默认 | `round` | 比例 |
| --------------- | ----: | ------: | ---: |
| `--radius-sm`   |   6px |    10px | 1.67 |
| `--radius`      |   8px |    14px | 1.75 |
| `--radius-lg`   |  14px |    22px | 1.57 |
| `--radius-pill` | 999px |   999px | 1.00 |

三种不同的比例，外加一个例外。胶囊当时不参与，理由是它是一种形状，不是圆角。
这话没错，可"直角"主题也就这样带着满屏的胶囊按钮上线了。[^pill]

[^pill]: 真正的*圆形*又是另一回事，它一直是圆的：头像、状态点、加载环、单选按钮。
    这些是几何形状，不是圆角。单选按钮要是不圆，就和复选框分不开了。

## 换成了什么

一个系数，整架梯子都从它算出来：

```css
:root,
[data-radius] {
  --radius-factor: 1;
  --radius-xs: calc(4px * var(--radius-factor));
  --radius-sm: calc(6px * var(--radius-factor));
  --radius: calc(8px * var(--radius-factor));
  --radius-lg: calc(12px * var(--radius-factor));
  --radius-pill: calc(999px * var(--radius-factor));
}
```

现在一个主题只设一个数。`sharp` 设成 `0`，所有东西一起变直角，胶囊也不例外；
`round` 设成 `2`，每一级都翻倍，比例不变。

这些数字本身也不是新发明，这是有意的：控件 8px、面板 12px，Tailwind 的刻度、
shadcn 的 `--radius` ± 2 和 ± 4、Radix Themes 的第 3 和第 4 级、
Material 的 `xs`/`sm`/`md`，彼此相差都不到一个像素。
一套设计系统在每个决定上只该有一个主张，而这个决定不值得把主张花在上面。

嵌套法则的两个方向都有名字，哪个面都不用猜：

1. `--radius-row` 往里减，用于内边距 6px 的面板里的一行。
2. `--radius-frame` 往外加，用于 `--radius-lg` 面板外隔 16px 的框。

- [x] 整架梯子由一个系数算出
- [x] 嵌套的两个方向都有名字
- [ ] 一个能量出圆角的视觉回归测试

### 哪些地方在读这些 token

```diagram
{
  "caption": "一个数字，以及所有读它的地方。",
  "direction": "column",
  "edges": [{ "from": "factor", "to": "ladder", "label": "calc()" }],
  "nodes": [
    { "id": "factor", "label": "--radius-factor", "note": "主题只设这一个数", "accent": true },
    {
      "id": "ladder",
      "label": "梯子",
      "note": "tokens.css",
      "children": [
        { "label": "--radius-xs", "note": "标记" },
        { "label": "--radius-sm", "note": "标签" },
        { "label": "--radius", "note": "控件" },
        { "label": "--radius-lg", "note": "面板" },
        { "label": "--radius-pill", "note": "胶囊" }
      ]
    },
    {
      "label": "推算出来的",
      "note": "嵌套法则",
      "children": [
        { "label": "--radius-row", "note": "外圆角 − 6px", "footnote": "菜单行" },
        { "label": "--radius-frame", "note": "外圆角 + 16px", "footnote": "预览框" }
      ]
    }
  ]
}
```

### 一个圆角怎么得到它的数

```steps
{
  "label": "从一个系数到画出来的圆角",
  "steps": [
    { "title": "主题设定系数", "note": "data-radius=\"sharp\" · --radius-factor: 0" },
    { "title": "梯子重新计算", "note": "calc(<n>px * factor)，五级，同一个比例" },
    { "title": "嵌套法则再推出两个", "note": "--radius-row 减 · --radius-frame 加" },
    { "title": "组件读其中一级", "note": "rounded-(--radius-lg)，从不写死数字" },
    { "title": "圆角画出来", "note": "和装着它的东西同心", "current": true }
  ]
}
```

声明同时写在 `:root` **和** `[data-radius]` 上，这不是为了整齐，而是必须。
自定义属性在*声明*的地方就把 `var()` 换掉了。只写在根上，梯子就固定用了根的系数，
页面深处换了主题的那一块永远拿不到新值。主题页恰好就是这种情况：一个文档里五个容器，五种圆角。

---

## 做错的代价

设一屏上嵌套的面有 $n$ 个，主题提供的圆角设置有 $k$ 种。手写各级，
需要人检查的组合是 $n \times k$ 种；由系数推算，就只剩 $n$ 种，
因为比例属于梯子，不属于某个设置。在这套系统里，是 $12 \times 3$ 对 $12$。
没人检查的那二十四种，就是所有不同心圆角藏身的地方。

按 <kbd>⌘</kbd> <kbd>K</kbd>，输入 `radius`，就能看到这些 token 本身。
