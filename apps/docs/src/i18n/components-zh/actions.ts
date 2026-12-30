/**
 * The Actions group of the Chinese catalogue — 动作 — and nothing else.
 *
 * `content.ts` is still the module every consumer imports. It keeps
 * `ComponentCopyZh`, the foundations, the page copy and the lookups, and
 * assembles `COMPONENTS_ZH` by spreading these ten files in `GROUPS_ZH`
 * order. Nothing imports this one directly.
 *
 * A group is the unit for the same reason it is in the package's own
 * `agent/catalog/actions.mjs`, which this file mirrors slug for slug and in the
 * same order: an entry is prose — an anatomy row and a practice line per part —
 * and ninety-two of them in one file is a file only one hand can be writing at
 * a time. `content.test.ts` fails if the assembly loses a slug or if two of
 * these files claim the same one.
 *
 * Every line here carries a fingerprint of the English it was written from —
 * the `['a1b2c3d4', '……']` in front of the prose, and `hash` on an anatomy row.
 * It is what makes a REWRITTEN English line fail the build rather than leave a
 * Chinese sentence saying what the English no longer says; `content.ts` has the
 * reasoning. Never write one by hand: fix the prose, then regenerate the hash
 * beside it from `agent/catalog/`.
 */

import type { ComponentCopyZh } from '../content'

export const ACTIONS_ZH: Record<string, ComponentCopyZh> = {
  button: {
    name: '按钮',
    summary: ['5a6fcbe6', '系统的动作，和它旁边那个输入框用同一个圆角。'],
    when: ['54912a55', '任何“会做点什么”的东西。如果它是跳转、而且长得像文字，那它是链接，不是幽灵按钮。'],
    accessibility: [
      ['6ed18202', '默认渲染原生 <button>，所以 Enter 和 Space 都能触发。'],
      ['76bb1de9', 'loading 会设置 aria-busy 并禁用控件；标签保持不变，按钮不会在刚被点下时缩掉、把页面往上抽。'],
      ['3215c13d', '链接无法被 disabled，所以 href 配上 loading 或 aria-disabled 时，会去掉 href、保留链接角色：Enter 没有地方可去；只写 aria-disabled 的话，它照样会跳过去。'],
      ['d85775e9', 'iconOnly 没有文字，因此必须给 aria-label——这是设计系统交付一个不可用控件最常见的方式。'],
    ],
    keyboard: [['28e064e4', '激活按钮。'], ['c60cfe0e', '激活按钮。原生 <button> 两个键都认；套了样式的 <div> 一个都不认。']],
    anatomy: [
      { hash: 'bd418b9f', element: '控件盒子', description: '那个 <button>；给了 href 就是 <a>；用了 asChild 就是塞进来的那个元素。variant、size，以及和旁边输入框同一个 --radius 圆角，都长在它身上。' },
      { hash: '3ef57167', element: '标签', description: 'children，也是文字按钮的无障碍名称。loading 期间它留在原地，所以宽度不会在指针底下变。' },
      { hash: '4a57fe59', element: '图标', description: 'startIcon 和 endIcon，分列标签两边，尺寸和对辅助技术的隐藏都替你做好了。iconOnly 按钮上，图形就是 children：盒子变成正方形，读屏软件那边不剩任何文字形状的东西。' },
      { hash: 'bc721730', element: '快捷键帽', description: 'keycap，跟在标签后面——一个带边框的小号等宽字符。它是真的文字，不是对辅助技术隐藏的装饰。' },
      { hash: '42a54e0f', element: '加载环', description: 'loading 时出现，占的是 startIcon 的位置，iconOnly 时占的是图形的位置——一个按所处底色取色的 Spinner，并且传了 label={null}，所以它是 aria-hidden 的，状态改由控件上的 aria-busy 承担。' },
    ],
    practices: [
      ['3ad11c94', '表单的提交控件要把 type="submit" 写出来：这里的默认值是 type="button"，所以表单底部那个按钮看着没问题，但什么都不会提交。'],
      ['deb04199', '一个视图里只留一个 primary。variant 默认就是 primary，所以一排按钮全都不写这个属性，就是一排都在宣称自己是这屏唯一该做的事。'],
      ['52dbbe53', '用 loading，不要自己去换标签：它一步就把标签留住、设上 aria-busy 并禁用控件，盒子不会在刚点下去的指针底下塌掉。图标用 startIcon 传进来，宽度就一点都不会动。'],
      ['e511138b', '会跳转就用 href，跳转由路由器接管就用 asChild——onClick 里调 router.push 的 <button> 没法在新标签页打开，读屏播报出来也是一个哪儿都不去的按钮。'],
      ['223571f9', 'asChild 只把样式交给子元素，别的什么都不给：图标插槽、keycap 和 loading 根本到不了那里，所以这样写出来的加载态既没有转圈，也拦不住点击。'],
      ['9a8554b7', '不要把 sm 按钮一个紧贴一个地叠起来。sm 画出来是 36px，在触屏上靠向盒子外溢出 4px 来凑够 44，所以两行之间不留空，就会共用那一条，按下去归后面那个。'],
      ['11e5abbe', 'danger 是一种状态，不是强调；通向它的入口用 danger-soft。把它花在只是「重要」的动作上，等真有破坏性操作时，就没有任何东西还读得出破坏性了。'],
      ['63a78c56', '键帽没有对辅助技术隐藏，所以那个字符会并进无障碍名称——控件被念成「Save S」；而给一个根本没有绑定的快捷键做键帽，是在播报一个页面从不兑现的承诺。'],
    ],
  },
  'button-group': {
    name: '按钮组',
    summary: ['5339e24a', '几个按钮拼成一个形状，共用彼此的边。'],
    when: ['ead92f63', '同一件事的几种变体：上一页和下一页，或者一个拆分按钮。如果其中一个会保持按下，那是 ToggleGroup；如果只是碰巧排在一行，就让它们分开。'],
    accessibility: [
      ['06888cca', 'label 必填：「拼在一起」只有看得见的人知道，读屏用户要靠这个名字才知道这些按钮是一伙的。'],
      ['f8f34df3', '获得焦点的按钮会抬到相邻按钮之上，所以焦点环不会被盖住一半。'],
      ['57668df3', '每个按钮都是独立的 Tab 停靠点。这一组不是 toolbar，也不承诺方向键。'],
    ],
    keyboard: [['2179213d', '依次走到每一个按钮。'], ['adc1bfc5', '激活当前聚焦的按钮。']],
    anatomy: [
      { hash: '73741fd2', element: '组', description: '一个由 label 命名的 <div role="group">。它自己什么都不画：只把朝内的角变成直角，所以一行的两端仍是主题给按钮的那个圆角。' },
      { hash: '430d9ec6', element: '按钮', description: 'Button 子元素，variant、size 和 disabled 都从组上取，除非自己另设。包在菜单触发器或 tooltip 里的也算成员。' },
      { hash: '0d24cd73', element: '接缝', description: '由组来画，按 variant 选：柔和填充之间一条短线，实心之间露出一丝页面，描边之间共用一条边。' },
    ],
    practices: [
      ['aeb8ea7e', '把 variant 和 size 设在组上，按钮上什么都不写。组默认是 secondary，因为一排 primary 就是好几个按钮都在宣称自己是这屏唯一该做的事。'],
      ['d90e1c8d', '拆分按钮小的那一半，用菜单里装的东西来命名：「其他合并方式」，而不是「更多」。'],
      ['a5ca00b8', '不要把「取消」和「保存」拼在一起。共用一条边是在说这些动作是同一类，还会让破坏性的那一下离安全的那一下只差一个像素。'],
      ['f3a506d2', '不要指望这一组能伸进你自己写的组件里。那个组件里的 Button 是后来才渲染的，从这里看不见，所以请自己把 variant 和 size 传给那个组件。'],
    ],
  },
  'toggle-button': {
    name: '切换按钮',
    summary: ['986cf756', '一个会保持按下的按钮。'],
    when: ['18b46e96', '一个是或否，作用在眼前这个东西上：置顶、静音、自动换行。同一个名字下的一组选项是 ToggleGroup；表单里的一项设置是 Switch。'],
    accessibility: [
      ['920115e1', '状态由 aria-pressed 承担，开和关时都在，所以还没按过，它就会被播报成切换按钮。'],
      ['be0b3c20', 'iconOnly 必须给 aria-label；没给的话，开发环境下会有警告。'],
    ],
    keyboard: [['948f079e', '按下它，或者让它弹起来。']],
    anatomy: [
      { hash: '9376dc17', element: '控件盒子', description: '一个带 aria-pressed 的 Button。没按下时穿的是 variant 那一身；按下后变成实心填充，和被选中的那一段一样。' },
      { hash: '8936146a', element: '标签', description: 'children；iconOnly 时是 aria-label。它说的是按下时成立的那件事，两种状态下都不变。' },
      { hash: 'cc7ae8c6', element: '图标', description: 'startIcon，在标签前面，尺寸已定好，并对辅助技术隐藏。' },
    ],
    practices: [
      ['a2352ea1', '需要服务器点头时，用 pressed 加 onPressedChange。按钮只是开口要新的状态，你不给，它就不显示。'],
      ['41c3a5b0', '不要让标签随状态改变。aria-pressed 已经说了开还是关，所以「取消静音，已按下」念出来，正好和事实相反。'],
      ['65025f1b', '不要把按下的切换按钮放在主要动作旁边。两者是同样的实心填充，屏幕上就再也没有东西能说清哪个是状态、哪个是该按的。'],
    ],
  },
  'close-button': {
    name: '关闭按钮',
    summary: ['2754f8af', '那个 X，画得小，按起来是 44px。'],
    when: ['2cb247dd', '收起它所在的那个东西：一条通知、一块面板、一个预览。从列表里去掉一项，用 Tag 的 onRemove，或者一个写着「移除」的 Button。'],
    accessibility: [
      ['b556e60b', 'label 必填，也是这个控件唯一的名字。'],
      ['28aeed10', '不管画多大，目标都是 44px（WCAG 2.5.5）。'],
    ],
    keyboard: [['cb93834b', '关闭，通过处理函数，或者通过它被塞进去的那个原语。']],
    anatomy: [
      { hash: '3ce4fe18', element: '画出来的盒子', description: '一个真正的 <button type="button">，28px 或 36px 见方。ghost 在被指到之前没有底色；soft 一直留着。' },
      { hash: 'df519bc7', element: '目标', description: '一块不绘制的区域，在两种尺寸、两种密度下都把指针目标扩到 44px。它不占布局空间。' },
      { hash: 'ade9e2f9', element: '图形', description: '那个 X，对辅助技术隐藏。没有子元素：换成别的图形的按钮，就是 Button iconOnly。' },
    ],
    practices: [
      ['3210be3f', '说清楚关掉的是什么：「关闭筛选」。两块开着的面板都只说「关闭」，读屏用户就只能猜。'],
      ['abfc2f14', '它把自己所在的东西拿掉时，要把焦点挪走。按钮带着焦点一起离开页面，下一次 Tab 就得从文档开头重新走。DialogClose 和 SheetClose 会替你做这件事。'],
      ['317cd1db', '小号的四周 8px 以内，不要放别的控件。两个目标会在那里重叠，排在后面的元素会抢走本来要按前一个的那一下。'],
    ],
  },
  'floating-icon-button': {
    name: '浮动图标按钮',
    summary: ['d9248d23', '钉在屏幕角落的圆形动作。'],
    when: ['f8fd6e3b', '需要在滚动时始终够得到的页面级操作——回到顶部、移动端目录。'],
    accessibility: [['63dfcd13', 'label 是这个控件唯一的名字，所以它是必填而不是可选。'], ['b780ee00', '任何密度下都是 44px 见方，是指针目标的下限（WCAG 2.5.5）。']],
    anatomy: [
      { hash: '9cbde446', element: '控件盒子', description: '一个真正的 <button type="button">，44px 见方、胶囊圆角，以 --z-drawer 的层级 position: fixed 在底部某个角。这里没有 asChild 也没有 href：它变不成链接。' },
      { hash: '73936513', element: '图标', description: 'children，也是盒子里唯一的东西。不渲染任何文字形状的内容，所以控件就是那个正方形的宽度，不会再宽。' },
      { hash: '9d93b705', element: '底色', description: '90% 的 --raised 铺在一层背景模糊上，外面一圈 --control-edge 边框。White Reset 没有阴影梯度，所以把它从页面上托起来的是这层模糊和这圈边，不是阴影。' },
      { hash: '81e3b0f9', element: '名称', description: 'label，作为 aria-label 设上去。它从不渲染，所以读屏用户拿到的是名字，看得见的读者只拿到那个图形。' },
    ],
    practices: [
      ['691afe29', 'position 要写出来——它是必填、没有默认值，取值是按阅读顺序的 start 和 end。left 和 right 不在取值里，类型也过不了。'],
      ['8a81fca7', '图形不是人人都认得时，用 Tooltip 包住它：label 只是 aria-label，它只为读屏用户命名这个控件，别人拿不到——而 tooltip 在触屏上不会打开，偏偏浮动控件最常出现的地方就是触屏，也常常是屏幕上唯一的入口。'],
      ['50395595', '最多两个。start 被特意抬到 5rem、end 停在 1.5rem，这点余量刚好够放一对；第三个已经无处可去，何况这几个角还要和 cookie 条、客服入口抢位置。'],
      ['2ee2f6fa', '页面有固定页脚时，用 className 把它挪开——类名会过一遍 tailwind-merge，所以 className="bottom-24" 是替换掉那个角偏移，而不是被它压过去。'],
      ['30303411', '它是 position: fixed，所以任何带 transform、filter 或 backdrop-filter 的祖先都会变成它的包含块——把它放进用 translate 居中的 DialogContent 里，它就钉在面板的角上，而不是屏幕的角上。'],
      ['7530c6ec', '它待在 --z-drawer，也就是 100，而每一个可能出现在它上面的层级都比它高：遮罩 200，模态 210，锚定面板 220——--z-dropdown 现在解析到 --z-anchored，不再是这一档。所以一个开进同一个角的菜单会把这个按钮整个盖住，而不是和它并列，对话框同样盖得住它。这里没有任何东西是靠文档顺序分先后的；如果它必须和别的东西并存又要够得着，就用 className 把它挪开。'],
    ],
  },
}
