# lucas.shao / 卢卡斯少 个人博客 MVP — Design System 与交互视觉规范 v1.0

依据 [PRD v1.0](prd-v1.0.md)。站点资料配置、上下篇、预计阅读时间与最后更新均为本版验收项。

## 一、品牌气质与命名

真实、克制、专业、独立创造、技术感、长期主义。浅色单主题，唯一品牌色 accent。以实拍头像、产品截图、时间和代码体现实践。禁止大面积装饰、重动画、过度渐变、霓虹 AI 渐变和遮挡阅读的悬浮组件。

|场景|执行规则|
|---|---|
|标准名|lucas.shao / 卢卡斯少。英文全小写，半角点，斜杠两侧各一半角空格。禁用 Lucas Shao、卢卡斯·少、LUCAS.SHAO|
|导航与署名|导航仅 lucas.shao，h3 字标 text，无换行，回首页。页脚 © 当年 lucas.shao / 卢卡斯少。首页、关于 H1 和作者卡使用全称|
|文档标题|首页「lucas.shao / 卢卡斯少 · 一句话定位」，文章「文章标题 &#124; lucas.shao」，其余「页面名 &#124; lucas.shao」。定位取 tagline。配置中 siteName 对应英文，displayName 对应中文，统一拼接，编辑时展示组合预览|
|OG|1200×630，surface 底，四边 64，左上 h3 全称，垂直居中 hero 标题最多三行，底部 meta 定位。可用文章封面替换整张图，禁止在照片上直接排字|
|头像|首页 80、关于 96、作者卡 48，移动依次 64、80、48，正方形 cover 居中，pill 圆角。缺图或失败用 accent-tint 底、accent 色 h3 小写 l 居中。紧邻姓名时 alt 为空|

## 二、完整 Design Tokens

[JSON](tokens.json) 与 [CSS](tokens.css) 同值。JSON 路径为组名和键名，CSS 变量以双连字符开头，组名和键名之间用单连字符连接。typography 前缀为 font，zIndex 为 z。字号等变量按 --font-角色-列名 取用。下文几何数值均为 CSS px，间距 n 对应 --space-(n/4)，含边框采用 border-box。平板默认使用桌面字阶和手机交互，另列规则优先。

- 默认 sans，code 与源码 mono。字号按根字号 16 等比换算 rem，行高无单位，系统放大时允许增高。中文与英文、数字之间编辑时加一个半角空格，标点、URL、代码、品牌词内部保留原样，不在渲染层改写文本。
- 默认 text/bg，说明 secondary、辅助 muted。surface 承载卡片，subtle 分区，border 描边，divider 分隔，strong 标识输入边界。实线默认 1，平面 shadow-none，浮层 shadow-float。选区 selection-text/selection。
- 4 为间距基准。0–8 用于图文，12–20 用于字段和段落，24–40 用于组件，48–80 用于大区块。颜色与边框过渡 fast，面板显隐 normal，统一 ease。层级取 zIndex，遮罩属于对应层且先绘制，弹层内下拉在本层内定位。

### color

|CSS 变量|值|
|---|---|
|--color-bg|`#FFFFFF`|
|--color-surface|`#FFFFFF`|
|--color-subtle|`#F5F7FA`|
|--color-text|`#172233`|
|--color-secondary|`#38485D`|
|--color-muted|`#506078`|
|--color-disabled|`#586579`|
|--color-inverse|`#FFFFFF`|
|--color-border|`#D4DCE6`|
|--color-strong|`#748197`|
|--color-divider|`#E4E9F0`|
|--color-accent|`#174BC0`|
|--color-accent-hover|`#123C9E`|
|--color-accent-active|`#102E7A`|
|--color-accent-tint|`#EBF1FF`|
|--color-on-accent|`#FFFFFF`|
|--color-focus|`#174BC0`|
|--color-selection|`#C9DCFF`|
|--color-selection-text|`#172233`|
|--color-skeleton|`#E4E9F0`|
|--color-skeleton-shine|`#F5F7FA`|
|--color-code-bg|`#F5F7FA`|
|--color-code-text|`#172233`|
|--color-scrim|`rgba(15, 23, 42, 0.64)`|
|--color-success|`#116342`|
|--color-success-tint|`#EAF8F0`|
|--color-success-border|`#438360`|
|--color-warning|`#794400`|
|--color-warning-tint|`#FFF5DE`|
|--color-warning-border|`#A56B15`|
|--color-danger|`#A32030`|
|--color-danger-tint|`#FFF0F1`|
|--color-danger-border|`#C04453`|
|--color-info|`#174BC0`|
|--color-info-tint|`#EBF1FF`|
|--color-info-border|`#486DB9`|
|--color-neutral|`#38485D`|
|--color-neutral-tint|`#F5F7FA`|
|--color-neutral-border|`#748197`|
|--color-danger-hover|`#85192A`|
|--color-danger-active|`#691220`|
|--color-badge-draft|`#38485D`|
|--color-badge-draft-tint|`#F5F7FA`|
|--color-badge-draft-border|`#748197`|
|--color-badge-published|`#116342`|
|--color-badge-published-tint|`#EAF8F0`|
|--color-badge-published-border|`#438360`|
|--color-badge-offline|`#794400`|
|--color-badge-offline-tint|`#FFF5DE`|
|--color-badge-offline-border|`#A56B15`|
|--color-badge-idea|`#38485D`|
|--color-badge-idea-tint|`#F5F7FA`|
|--color-badge-idea-border|`#748197`|
|--color-badge-building|`#174BC0`|
|--color-badge-building-tint|`#EBF1FF`|
|--color-badge-building-border|`#486DB9`|
|--color-badge-launched|`#116342`|
|--color-badge-launched-tint|`#EAF8F0`|
|--color-badge-launched-border|`#438360`|
|--color-badge-archived|`#38485D`|
|--color-badge-archived-tint|`#F5F7FA`|
|--color-badge-archived-border|`#748197`|
|--color-syntax-keyword|`#7231A1`|
|--color-syntax-string|`#116342`|
|--color-syntax-number|`#913709`|
|--color-syntax-comment|`#506078`|
|--color-syntax-function|`#174BC0`|
|--color-syntax-variable|`#38485D`|
|--color-syntax-punctuation|`#506078`|
|--color-syntax-tag|`#A32030`|
|--color-syntax-attr|`#794400`|

### typography

|字体变量|系统栈|
|---|---|
|--font-sans|system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif|
|--font-mono|ui-monospace, "SFMono-Regular", Consolas, "Liberation Mono", monospace|


|角色|desktop|mobile|line|weight|tracking|
|---|---|---|---|---|---|
|hero|40px|32px|1.3|700|-0.02em|
|h1|36px|28px|1.35|700|-0.02em|
|h2|28px|24px|1.4|700|-0.01em|
|h3|22px|20px|1.5|600|0em|
|h4|18px|17px|1.5|600|0em|
|body|18px|17px|1.8|400|0em|
|ui|16px|16px|1.5|400|0em|
|action|16px|16px|1.5|600|0em|
|meta|14px|13px|1.5|400|0em|
|badge|13px|13px|1.5|600|0em|
|code|15px|14px|1.7|400|0em|

### space

|CSS 变量|值|
|---|---|
|--space-0|`0px`|
|--space-1|`4px`|
|--space-2|`8px`|
|--space-3|`12px`|
|--space-4|`16px`|
|--space-5|`20px`|
|--space-6|`24px`|
|--space-7|`28px`|
|--space-8|`32px`|
|--space-9|`36px`|
|--space-10|`40px`|
|--space-11|`44px`|
|--space-12|`48px`|
|--space-13|`52px`|
|--space-14|`56px`|
|--space-15|`60px`|
|--space-16|`64px`|
|--space-17|`68px`|
|--space-18|`72px`|
|--space-19|`76px`|
|--space-20|`80px`|

### radius

|CSS 变量|值|
|---|---|
|--radius-none|`0px`|
|--radius-sm|`4px`|
|--radius-md|`8px`|
|--radius-lg|`12px`|
|--radius-pill|`9999px`|

### shadow

|CSS 变量|值|
|---|---|
|--shadow-none|`none`|
|--shadow-float|`0 8px 24px rgba(15, 23, 42, 0.12)`|

### container

|CSS 变量|值|
|---|---|
|--container-page|`1120px`|
|--container-reading|`720px`|
|--container-admin|`1440px`|
|--container-toc|`224px`|
|--container-form|`640px`|
|--container-login|`400px`|
|--container-dialog|`440px`|
|--container-drawer|`480px`|
|--container-menu|`288px`|
|--container-toast|`360px`|

### breakpoint

|CSS 变量|值|
|---|---|
|--breakpoint-min|`320px`|
|--breakpoint-compact|`375px`|
|--breakpoint-phone|`390px`|
|--breakpoint-tablet|`768px`|
|--breakpoint-desktop|`1200px`|
|--breakpoint-wide|`1440px`|

### motion

|CSS 变量|值|
|---|---|
|--motion-fast|`120ms`|
|--motion-normal|`200ms`|
|--motion-highlight|`1600ms`|
|--motion-toast|`2400ms`|
|--motion-error|`4800ms`|
|--motion-ease|`cubic-bezier(0.2, 0, 0, 1)`|
|--motion-reduce|`0ms`|

### zIndex

|CSS 变量|值|
|---|---|
|--z-base|`0`|
|--z-toc|`10`|
|--z-nav|`20`|
|--z-dropdown|`30`|
|--z-drawer|`40`|
|--z-dialog|`50`|
|--z-lightbox|`60`|
|--z-toast|`70`|
|--z-skip|`80`|

### size

|CSS 变量|值|
|---|---|
|--size-hair|`1px`|
|--size-stroke|`2px`|
|--size-rule|`3px`|
|--size-touch|`44px`|
|--size-control|`48px`|
|--size-large|`52px`|
|--size-icon|`20px`|
|--size-compact|`16px`|
|--size-nav|`64px`|
|--size-mast|`52px`|
|--size-avatar|`80px`|
|--size-portrait|`96px`|
|--size-thumb|`160px`|
|--size-media|`180px`|
|--size-sidebar|`224px`|
|--size-editor|`480px`|
|--size-field|`120px`|
|--size-ogw|`1200px`|
|--size-ogh|`630px`|
|--size-row|`64px`|
|--size-logo|`48px`|
|--size-cover|`240px`|

### safe

|CSS 变量|值|
|---|---|
|--safe-top|`env(safe-area-inset-top, 0px)`|
|--safe-right|`env(safe-area-inset-right, 0px)`|
|--safe-bottom|`env(safe-area-inset-bottom, 0px)`|
|--safe-left|`env(safe-area-inset-left, 0px)`|

### grid

|CSS 变量|值|
|---|---|
|--grid-phone|`4`|
|--grid-tablet|`8`|
|--grid-desktop|`12`|

### WCAG 普通文字对比度白名单

脚本按 sRGB 通道归一化，≤0.04045 除以 12.92，否则取 ((通道 + 0.055)/1.055)^2.4。亮度按 RGB 权重 0.2126、0.7152、0.0722 求和。亮暗亮度各加 0.05 后相除，原值 ≥7 为 AAA，≥4.5 为 AA。表中单位为 :1，含禁用态。相同色值共用结果。仅允许下列组合，浮层文字均落在不透明表面。

|前景|bg / surface|subtle / code-bg|accent-tint / info-tint|
|---|---|---|---|
|text|15.99 AAA|14.90 AAA|14.13 AAA|
|secondary|9.32 AAA|8.68 AAA|8.24 AAA|
|muted|6.39 AA|5.96 AA|5.65 AA|
|disabled|5.91 AA|5.51 AA|5.22 AA|
|accent|7.49 AAA|6.98 AA|6.62 AA|
|accent-hover|9.70 AAA|9.03 AAA|8.57 AAA|
|accent-active|12.40 AAA|11.55 AAA|10.96 AAA|
|danger|7.48 AAA|6.97 AA|6.61 AA|
|danger-hover|9.68 AAA|9.02 AAA|8.55 AAA|
|danger-active|12.29 AAA|11.46 AAA|10.87 AAA|
|success|7.27 AAA|6.78 AA|6.43 AA|
|warning|7.96 AAA|7.41 AAA|7.03 AAA|
|info|7.49 AAA|6.98 AA|6.62 AA|


|前景|背景|对比度与等级|
|---|---|---|
|on-accent|accent|7.49 AAA|
|on-accent|accent-hover|9.70 AAA|
|on-accent|accent-active|12.40 AAA|
|inverse|danger|7.48 AAA|
|inverse|danger-hover|9.68 AAA|
|inverse|danger-active|12.29 AAA|
|success|success-tint|6.64 AA|
|warning|warning-tint|7.34 AAA|
|danger|danger-tint|6.76 AA|
|info|info-tint|6.62 AA|
|neutral|neutral-tint|8.68 AAA|
|badge-draft|badge-draft-tint|8.68 AAA|
|badge-published|badge-published-tint|6.64 AA|
|badge-offline|badge-offline-tint|7.34 AAA|
|badge-idea|badge-idea-tint|8.68 AAA|
|badge-building|badge-building-tint|6.62 AA|
|badge-launched|badge-launched-tint|6.64 AA|
|badge-archived|badge-archived-tint|8.68 AAA|
|code-text|code-bg|14.90 AAA|
|syntax-keyword|code-bg|7.33 AAA|
|syntax-string|code-bg|6.78 AA|
|syntax-number|code-bg|7.10 AAA|
|syntax-comment|code-bg|5.96 AA|
|syntax-function|code-bg|6.98 AA|
|syntax-variable|code-bg|8.68 AAA|
|syntax-punctuation|code-bg|5.96 AA|
|syntax-tag|code-bg|6.97 AA|
|syntax-attr|code-bg|7.41 AAA|
|selection-text|selection|11.55 AAA|

### 栅格与视口

|宽度条件|列数 / gutter|最小左右留白|布局|
|---|---|---|---|
|320 至 375 含两端|4 / 12|16|紧凑单栏，筛选折叠，按钮换行|
|大于 375 且小于 768，含 390|4 / 16|20|单栏，卡片满宽|
|768 至小于 1200|8 / 20|32|平板，卡片双列，目录折叠，后台收起侧栏|
|1200 起，含 1440|12 / 24|40|桌面，作品三列，详情右目录，后台常驻侧栏|

页面居中，宽取 page 与扣除双边留白后的较小值。列宽为可用宽减全部 gutter 后均分。正文另限 reading。1440 下页面两边各 160。小于 320 继续流式收缩。设置 viewport-fit=cover，顶部另加 safe-top，左右取留白与相应安全值较大者，底部另加 safe-bottom。禁用整页横向滚动补丁，所有弹性子项 min-width:0，长词 overflow-wrap:anywhere。

> 断点 Token 仅作记录。CSS 自定义属性不能用于 `@media` 条件，查询中必须直接写入对应的像素值。默认样式覆盖紧凑手机，超过 375px 才切换留白。320px、390px 和 1440px 用于验收，不额外切换布局。

```css
.grid {
  display: grid;
  grid-template-columns: repeat(var(--grid-phone), minmax(0, 1fr));
  gap: var(--space-3);
  --page-margin: var(--space-4);
}
@media (width > 375px) {
  .grid { gap: var(--space-4); --page-margin: var(--space-5); }
}
@media (min-width: 768px) {
  .grid {
    grid-template-columns: repeat(var(--grid-tablet), minmax(0, 1fr));
    gap: var(--space-5);
    --page-margin: var(--space-8);
  }
}
@media (min-width: 1200px) {
  .grid {
    grid-template-columns: repeat(var(--grid-desktop), minmax(0, 1fr));
    gap: var(--space-6);
    --page-margin: var(--space-10);
  }
}
```

## 三、公共组件

### 3.1 默认样式与交互状态

下文按名称引用 Token，例如 `color-text` 对应 `var(--color-text)`。字阶名对应第二节的整行排版属性，例如 `font-body` 使用该设备的字号以及同组行高、字重和字距。除非单独说明，组件使用 font-ui 字阶、color-text 文字、color-surface 底色、radius-none 直角和 shadow-none，元素间距为 8。边框默认使用 1 像素实线。

独立操作的点击区域至少为 44×44。小图标用透明内边距扩大点击区域，相邻区域不得重叠。正文行内链接随行盒排版。仅精确指针启用悬停样式。静态容器、只读徽标和骨架本身不响应点击。

|组件|默认状态|悬停和按下时的变化|
|---|---|---|
|主按钮|文字用 color-on-accent，底色用 color-accent。|悬停时底色改为 color-accent-hover，按下时改为 color-accent-active。|
|次按钮|使用默认文字和底色，边框用 color-strong。|悬停时文字用 color-accent，底色用 color-subtle。按下时文字用 color-accent-active，底色用 color-accent-tint。|
|幽灵按钮、导航和行内操作|文字用 color-secondary，背景透明。|悬停和按下时使用次按钮对应的文字和底色。|
|危险按钮|文字用 color-inverse，底色用 color-danger。|悬停时底色改为 color-danger-hover，按下时改为 color-danger-active。|
|链接|文字用 color-accent，始终显示偏移 4 的下划线。|悬停时文字用 color-accent-hover，按下时用 color-accent-active。两种状态的下划线都加粗至 2。|
|输入框、选择器和上传区|使用默认文字和底色，边框用 color-strong。|悬停或键盘聚焦时边框用 color-accent，按下时用 color-accent-active。|
|可选项|未选时沿用次按钮。选中时文字用 color-accent，底色用 color-accent-tint，并显示勾号。|沿用幽灵按钮的悬停和按下样式，按下时保留选中标记。|
|数据区、卡片、页头和页脚|按第 3.2 节排版，只有子控件响应交互。|若整卡只有一个链接，悬停时给标题加下划线，按下时标题用 color-accent-active。|

|状态|统一处理|组件差异|
|---|---|---|
|键盘聚焦|触发 `:focus-visible` 时绘制 2 像素 color-focus 实线外框，向外偏移 2，间隙填 color-surface。父容器不得裁切外框。|数据区只为获得焦点的子控件绘制外框。|
|禁用|文字用 color-disabled，底色用 color-subtle，边框用 color-border。取消悬停响应，设置原生 disabled 或 aria-disabled 并阻止激活。|链接移除 href。数据区隐藏无效操作。|
|加载|按钮、链接和可选项保持原宽及焦点，在文字左侧放置 16×16 的进度图标，文字说明正在执行的操作。设置 aria-busy 并阻止重复提交。|输入、选择和上传控件在处理期间只读并显示进度。数据区首次加载时显示与内容同构的骨架。|
|失败|恢复操作，在控件下方相距 8 处显示错误原因和重试入口。|可选项回滚至原值。表单控件边框改用 color-danger，字段错误按第 3.4 节显示。数据区在失败的模块内显示带重试操作的警告框。|

语义提示同时使用图标和文字。按下表取色，提示内的按钮使用自身的不透明背景，其他文字统一使用该行前景色。

|语义|前景|底色|边框|
|---|---|---|---|
|成功|color-success|color-success-tint|color-success-border|
|警告|color-warning|color-warning-tint|color-warning-border|
|危险|color-danger|color-danger-tint|color-danger-border|
|信息|color-info|color-info-tint|color-info-border|
|中性|color-neutral|color-neutral-tint|color-neutral-border|

### 3.2 导航、卡片和控件

|组件|尺寸与排版|内容与行为|
|---|---|---|
|顶部导航|背景用 color-surface，下边线用 color-divider。桌面和平板高度为 64，吸附在顶部，左侧放字标，右侧导航用 font-action，项间距为 24。手机高度为 52，随文滚动，右侧仅放 44×44 的菜单按钮，给字标留足空间。|依次显示首页、文章、作品、关于。当前页显示 2 像素 color-accent 下划线并设置 aria-current="page"。手机从右侧打开最大宽度为 288 的抽屉，内边距为 16，四项各高 48。按钮设置 aria-expanded 和 aria-controls。选择后关闭抽屉并聚焦新页 H1。|
|页脚|上边线用 color-divider，上下内边距各 24。文字使用 font-meta 和 color-muted，项间距为 12。|左侧显示「© 当年 lucas.shao / 卢卡斯少」，适用时右侧显示备案链接。手机改为纵排。页脚不提供后台入口。|
|返回按钮与面包屑|使用幽灵按钮样式，高 44，文字用 font-meta。左箭头尺寸为 16，与文字相距 8。|在 nav 内使用有序列表，当前项用纯文本，分隔符对读屏隐藏。返回文章列表时优先恢复站内筛选条件和滚动位置，否则前往 `/articles`。|
|文章列表卡片|上下内边距桌面为 24，手机为 20，下边线用 color-divider。左侧文字与右侧可选封面相距 20，封面为 160×96，圆角用 radius-md。手机将封面放在摘要之后，宽度占满容器，高 160。|各行间距为 8。完整标题用 font-h3，作为主链接。摘要用 font-ui 和 color-secondary，最多两行。首发日期和预计阅读时间用 font-meta 和 color-muted。分类、标签各有独立筛选链接，禁止嵌套链接。|
|首页精选文章卡片|背景用 color-surface，边框用 color-border，圆角用 radius-lg。内边距桌面为 24，手机为 16，内容间距为 12。|沿用列表卡片的字段、标题字阶和封面规格。摘要最多三行，无图时文字占满整行。|
|作品卡片|背景用 color-surface，边框用 color-border，圆角用 radius-lg。内边距桌面为 20，手机为 16，纵向间距为 12。宽图铺满可用宽度，高 180，按 cover 裁切。方图为 48×48，按 contain 显示，圆角用 radius-md。缺图时保留方框，用 color-subtle 底色和 font-h4 显示名称首字。|名称用 font-h3，与阶段徽标并排，空间不足时换行。下方依次显示 font-ui 一句话介绍、技术标签和操作。底部依次放「访问产品」次按钮、「查看源码」幽灵按钮和带篇数的「打造日志」链接，间距为 8，可换行。同排卡片等高，操作区贴底。|
|作者卡片|底色用 color-subtle，圆角用 radius-lg。内边距桌面为 24，手机为 16。头像与文字相距 16。姓名用 font-h4，简介用 font-ui 和 color-secondary，两者相距 4。|从 `GET /profile` 读取资料，设置保存后重新获取。在简介下方相距 16 处显示社交入口，手机上社交入口独占一行。|
|社交入口|每项最小高度为 44，项间距为 8，图标尺寸为 20，文字用 font-ui。复制操作使用 radius-md 圆角的独立幽灵按钮。|小红书和 GitHub 显示 label 与 value，有网址时标明新窗口打开。邮箱显示完整地址，可用 mailto 联系。没有链接时仍显示原值和「复制账号」或「复制邮箱」。跳转受限时显示「请在浏览器打开」及可复制的地址，禁止自动拉起应用。|

|控件|尺寸与排版|操作规则|
|---|---|---|
|按钮|小、中、大号高度分别为 44、48、52，左右内边距分别为 12、16、20。使用 font-action 和 radius-md，图文相距 8。纯图标按钮为正方形。|主按钮、次按钮、幽灵按钮、危险按钮、链接按钮分别对应 primary、secondary、ghost、danger、link。每组只设一个主操作。独立链接采用小号尺寸，正文链接无内边距。|
|输入框和文本域|标签用 font-action，与控件相距 8。控件用 font-ui 和 radius-md，高 48，左右内边距为 12。文本域最小高度为 120，四周内边距为 12，允许纵向拉伸。|明确标注必填项。提示用 font-meta 和 color-muted，字数靠右显示。|
|选择器|沿用输入框规格，优先使用原生选择器。自定义面板用 color-surface、color-border 和 radius-md，每项至少高 44，面板最高 240。|方向键移动，Enter 选中，Esc 关闭。|
|复选框与开关|复选框为 20×20，圆角用 radius-sm。开关为 44×24，圆角用 radius-pill，轨道用 color-strong，圆钮直径为 20，颜色用 color-inverse，端部内缩 2。控件与标签相距 8。|选中时底色用 color-accent，复选框显示白色勾号，开关圆钮右移并用文字说明开关状态。使用原生 checkbox 或 role="switch" 配合 aria-checked，空格键切换。|
|标签与筛选项|静态标签用 font-meta、color-secondary 和 color-subtle，左右内边距为 8，最小高度为 24。筛选项高 44，左右内边距为 12，项间距为 8。两者都用 radius-pill。|单选组包含「全部」，选中项加勾。长文本可换行。可移除的多选项提供名称包含该项内容的删除按钮。|
|状态徽标|文字用 font-badge，圆角用 radius-pill，最小高度为 24，左右内边距为 8。|徽标只读，按下表展示状态。|
|分页|整组居中，数字按钮为 44×44，使用 radius-md 和 font-ui，间距为 4。|依次显示上一页、当前页及相邻页码、下一页。首尾禁用越界操作，当前页设置 aria-current="page"。手机使用有可读名称的箭头和最多三个页码。仅一页时隐藏分页。|
|选项卡与分段控件|使用 font-action，高 44，左右内边距为 12。当前选项卡显示 2 像素 color-accent 下划线。分段控件外层用 color-subtle 和 radius-md，内边距为 4，内层用 color-surface 和 radius-sm。|关联 tablist、tab 和 tabpanel，使用 aria-selected 表示选中状态。左右方向键及 Home、End 移动焦点，Enter 激活。窄屏仅在组内滚动，保持选中项可见。|

|状态|显示文字|前景|底色|边框|
|---|---|---|---|---|
|DRAFT|草稿|color-badge-draft|color-badge-draft-tint|color-badge-draft-border|
|PUBLISHED|已发布|color-badge-published|color-badge-published-tint|color-badge-published-border|
|OFFLINE|已下线|color-badge-offline|color-badge-offline-tint|color-badge-offline-border|
|IDEA|构思中|color-badge-idea|color-badge-idea-tint|color-badge-idea-border|
|BUILDING|开发中|color-badge-building|color-badge-building-tint|color-badge-building-border|
|LAUNCHED|已上线|color-badge-launched|color-badge-launched-tint|color-badge-launched-border|
|ARCHIVED|已归档|color-badge-archived|color-badge-archived-tint|color-badge-archived-border|

### 3.3 Markdown 渲染规则

文章正文、关于正文和编辑预览共用渲染器。正文左对齐，字阶用 font-body，文字用 color-text，背景用 color-bg。相邻块之间取两个外边距中的较大值，不累加。清除首块上外边距和末块下外边距。

|内容|排版与行为|
|---|---|
|标题|页面标题独占 H1，源文一级标题降为 H2。各级使用对应的 font-h1、font-h2、font-h3、font-h4，长词允许换行。H1 下距为 12。H2 上距桌面为 40、手机为 32，下距为 16。H3 上距桌面为 32、手机为 24，下距为 12。H4 上距为 24，下距为 8。|
|段落与强调|段间距桌面为 20，手机为 16。strong 字重为 700，em 使用斜体，del 使用 color-secondary 和删除线。正文链接按第 3.1 节显示，外链附外跳标识。|
|列表与任务|列表上下各留 16，左缩进 24，项间距为 8。嵌套列表上距为 8，再缩进 24。有序列表用十进制编号，无序列表先用实心圆，第二级用空心圆。任务项用 20×20 只读复选框替代圆点，读屏需读出完成状态。|
|引用与分割线|引用上下各留 24，底色用 color-subtle，左侧绘制 3 像素 color-accent 实线，右侧两角用 radius-md。内边距为 16，文字用 font-body 和 color-secondary。分割线高 1，颜色用 color-divider，上下各留 32。|
|行内代码|使用 font-mono 和 font-code，文字用 color-code-text，背景用 color-code-bg，左右内边距为 4，圆角用 radius-sm。设置 `white-space: break-spaces` 和 `overflow-wrap: anywhere`。|
|代码块|上下各留 24，圆角用 radius-md，边框用 color-border，背景用 color-code-bg，保持长文阅读时的浅色亮度。顶部工具栏高 44，左右内边距为 12，左侧用 font-meta 显示语言，右侧放「复制」幽灵按钮。pre 内边距为 16，使用 font-mono 和 font-code，保留缩进，仅 pre 水平滚动。|
|语法与复制|关键字、字符串、数字、注释、函数、变量、标点、标签和属性依次用 color-syntax-keyword、color-syntax-string、color-syntax-number、color-syntax-comment、color-syntax-function、color-syntax-variable、color-syntax-punctuation、color-syntax-tag、color-syntax-attr。未知语言用 color-code-text 显示纯文本。复制内容保留原始换行，排除工具栏。|
|表格|上下各留 24，网格线用 color-border。表头用 color-subtle 和 font-action，表体用 color-surface 和 font-ui。单元格左对齐，上下内边距为 12，左右为 16，每列最小宽度为 120。窄屏仅表格外框水平滚动。溢出时在上方用 font-meta 提示「左右滑动查看」，滚到末端时隐藏文字并保留行高。|
|图片与图注|figure 上下各留 24，图片设置 `max-width: 100%` 和 `height: auto`，圆角用 radius-md，按原始宽高比预留空间。alt 描述图片信息，装饰图的 alt 为空。图注取图片 title，与图片相距 8，使用 font-meta 和 color-muted 居中显示。|
|图片灯箱|点击图片或按 Enter 打开灯箱。遮罩用 color-scrim，图片按 contain 完整显示。在右上角距安全区边缘 16 处放「关闭」次按钮。按 Esc、点击背景或关闭按钮均退出并将焦点交还原图。|
|桌面目录|从 H2 和 H3 生成稳定的 id，重名时追加递增序号。目录宽 224，吸附在距顶部 80 处，最大高度为视口高度减 96，内部滚动，左边线用 color-divider。目录项用 font-meta，最小高度为 44，左缩进 12，H3 再缩进 16。当前项用 color-accent 文字和 2 像素同色左线，底色用 color-accent-tint，设置 aria-current="location"。|
|平板与手机目录|元信息下方放高 44 的「目录」幽灵按钮，用 aria-expanded 标明展开状态。展开后在文档流内显示 color-subtle 底色、radius-md 圆角的面板。选择目录项后先折叠，再更新 hash 并聚焦目标标题。|
|锚点定位|所有锚点的 scroll-margin-top 在桌面和平板为 80，手机为 16。最后越过该位置的标题为当前项，滚到底部时选中末项。滚动不写入历史记录。没有可用标题时移除整个目录。|

### 3.4 后台与反馈

|组件|布局与行为|
|---|---|
|后台框架|背景用 color-subtle，内容居中，最大宽度为 container-admin（1440）。桌面左栏宽 224，底色用 color-surface，右边线用 color-divider，内边距为 16。导航项高 48，当前项沿用可选项的选中样式。主区顶栏高 64，底色用 color-surface，左侧用 font-h3 显示页名，右侧放账号与退出按钮。内容内边距和区块间距均为 24。平板和手机改用菜单抽屉，手机顶栏高 52，内容按栅格留白，区块间距为 16。|
|管理表格|背景用 color-surface，边框用 color-border，圆角用 radius-lg。表头高 48，使用 color-subtle 和 font-action。数据行至少高 64，使用 font-ui，时间用 font-meta。单元格左右内边距为 16，下边线用 color-divider，悬停时行底色用 color-subtle。|
|管理表格列宽|标题占剩余宽度。状态列宽 96，分类列宽 120，各时间列宽 180，操作列宽 160。直接显示「编辑」，其余操作放在「更多」幽灵按钮展开的菜单中。平板和手机改为带字段名的纵向卡片，内边距为 16，行间距为 8。|
|编辑器|标题输入框使用 font-h2，最小高度为 64。工具栏最小高度为 48，操作间距为 8。桌面两栏等宽，间距为 16。两栏均用 color-surface、color-border、radius-md，内边距为 16，最小高度为 480。源码使用 font-mono 和 font-code，预览遵循第 3.3 节。|
|文章属性|桌面点击「属性」打开右侧抽屉，最大宽度为 container-drawer（480），内边距为 24，字段间距为 20。窄屏单栏切换写作和预览，源码区最小高度为 240，属性区改为文档流内的折叠面板，手机内边距为 16。|
|图片上传|上传区用 color-strong 虚线边框和 radius-md，内边距为 16，最小高度为 120。选取文件的次按钮文字用 font-ui，限制说明用 font-meta。每次上传一个 JPG、JPEG、PNG 或 WebP 文件，上限为 5 MB。通过 `POST /admin/uploads/images` 发送 multipart 表单，字段名为 file。|
|上传反馈|上传时显示进度。成功后读取 url、width、height、size、mimeType，展示缩略图及「替换」「移除」操作。插入正文时在原光标处写入 Markdown，并允许填写替代文本。收到 413 时提示文件超限，415 时提示格式错误。失败时保留旧图和正文，允许重试。|
|表单校验|字段失焦时校验，修正后立即清除错误。在字段下方相距 4 处用 font-meta 和 color-danger 显示错误，设置 aria-invalid 和 aria-describedby。提交时展开含错误的折叠区，按 DOM 顺序滚动并聚焦第一个错误字段。在表单顶部用警告框汇总错误，点击可跳转至对应字段。|
|加载骨架|使用 color-skeleton 实色和 radius-sm，次行用 color-skeleton-shine，禁止循环动画。间距为 12，外边距沿用真实模块。列表展示三张卡片，每张标题高 24，两行摘要各高 20。详情标题高 48，元信息高 24，六行正文各高 24。作品保留原卡片图位和三行文字。骨架设置 aria-hidden，容器用 role="status" 播报「加载中」。刷新时保留旧内容。|
|空状态与网络错误|内容在 color-surface 上居中，上下内边距桌面为 64，手机为 40。标题用 font-h3，说明用 font-ui 和 color-secondary，下方放次按钮，元素间距为 12。筛选无结果时显示「暂无符合条件的文章」和「清空筛选」。网络错误时保留框架，显示「加载失败」，点击「重试」沿用当前参数。|
|图片错误与页面失效|图片加载失败时保留原比例，底色用 color-subtle，用 font-meta 和 color-muted 显示 alt，并禁用放大。404 页面使用 font-hero 和两个恢复浏览入口。|
|警告框（Alert）|按第 3.1 节选用语义配色，圆角用 radius-md，内边距为 12。图标尺寸为 20，与 font-ui 文字相距 8。说明和操作纵向相距 8。错误使用 role="alert"，普通提示使用 role="status"。需要处理的错误持续显示。|
|轻提示（Toast）|使用 color-surface、color-border、radius-md、shadow-float 和 font-ui。内边距为 12，左侧语义图标与文字相距 8。水平居中，最大宽度为 360，左右至少留 16。桌面距顶部安全区 80，手机距底部安全区 24。复制、保存、发布成功时显示 motion-toast（2400ms），失败时显示 motion-error（4800ms）。悬停时暂停计时，使用礼貌播报并保留原焦点。|
|复制|用户点击链接或幽灵按钮后复制目标原值。成功时提示「复制成功」。失败时提示「复制失败，请手动复制」，在原位展开只读输入框并全选内容，支持长按。代码改用只读文本域。用户主动关闭前保留输入框。|
|确认框和抽屉|遮罩用 color-scrim，面板用 color-surface 和 shadow-float。确认框最大宽度为 440，距屏边至少 16，圆角用 radius-lg，内边距桌面为 24，手机为 16。抽屉靠右，占满视口高度，最大宽度为 480，使用直角。|
|弹层操作|标题用 font-h3，与 font-ui 说明相距 12。操作区上距为 24，按钮右对齐，间距为 8，窄屏可换行。长内容在面板内滚动。提交时按钮保持宽度，显示进度并阻止重复提交。失败时保持面板打开，恢复操作，在面板内按钮下方相距 8 处显示错误和重试入口。|

涉及文章的确认框使用实际文章标题，并用书名号包裹。下面给出标题之后的文案及操作顺序。

|场景|提示内容|左侧按钮|右侧按钮|
|---|---|---|---|
|删除草稿|文章标题后接「草稿删除后无法恢复」。|取消|危险按钮「删除草稿」|
|下线|文章标题后接「下线后原链接将返回 404」。|取消|危险按钮「确认下线」|
|放弃修改|直接显示「尚有未保存的修改」。|继续编辑|危险按钮「放弃修改」|
|更新|文章标题后接「的修改将直接覆盖线上内容」。|取消|主按钮「保存更新」|

### 3.5 键盘与无障碍

- 首次按 Tab 时在左上安全区内侧 8 处显示「跳到正文」主按钮，激活后聚焦允许程序设焦的 main。前台焦点依次经过导航、页面标题后的操作、正文与同层侧栏、文末、页脚。后台依次经过侧栏、顶栏、表单、提交按钮。按 DOM 顺序导航，禁止使用正数 tabindex。
- 可滚动的代码区和表格区设置 tabindex="0"、role="region" 和可读名称。图标按钮提供 aria-label，装饰图标对读屏隐藏。Enter 或空格键激活按钮。菜单支持方向键移动，Esc 关闭并返焦。
- 弹窗、灯箱和抽屉使用有名称的 dialog，设置 aria-modal，将背景设为 inert 并锁定背景滚动。打开时聚焦安全选项或关闭按钮。Tab 和 Shift+Tab 在弹层内循环，Esc 只关闭最上层并返焦触发器。删除后聚焦下一行或列表标题。关闭有未保存修改的表单时先确认是否放弃。
- 在 `prefers-reduced-motion: reduce` 下，过渡时长使用 motion-reduce（0ms），锚点即时定位。保留静态反馈及提示阅读时长。支持系统字号调整和 200% 放大。

## 四、页面线框与交互

每幅线框左侧为 1440px 桌面，右侧为 375px 或 390px 手机。方括号表示区块，加号表示横排，纵向从上到下阅读。公开页面默认含顶部导航和页脚，后台登录后默认使用管理框架，图中可省略这些公共区域。各页优先级从高到低排列。局部标注优先于下表。

|公开页面默认尺寸|桌面和平板|手机|
|---|---|---|
|主区上距|48|24|
|主区下距|64|40|
|区块间距|48|32|
|区块标题下距|20|16|

页标题用 font-h1，区块标题用 font-h2。卡片网格间距与当前栅格列间距一致。

|接口约定|前端处理|
|---|---|
|读取|下文路径省略统一前缀 `/api/v1`。确认 code 为 OK 后读取 data。可选项返回空数组或 null 时隐藏。分页读取 items、page、pageSize、total、totalPages，页码从 1 开始，每页最多 100 条。参数改变后忽略过期响应。|
|写入|同一记录在请求返回前禁止重复写入。收到 400 时按 errors 中的 field 和 message 显示字段错误。403 提示重新验证。409 SLUG_CONFLICT 标记 slug 字段。INVALID_STATE 提供刷新操作并保留输入。500 或断网时显示局部错误，可展开查看可用的 requestId。|
|接口字段对齐|后端接口契约 api-contract-v1.0.md 已定义：列表项和详情均返回整数 readingTimeMinutes（服务端按约 400 个汉字或 200 个拉丁词每分钟估算，最少 1）；详情另返回 previousArticle 和 nextArticle，每项为含 id、title、slug、publishedAt 的对象或 null（无相邻文章时为 null）。前端读取字段名以接口契约为准。分类和标签管理接口建议返回引用总数和是否曾公开使用，用于判断删除权限及 slug 锁定状态。|

### 4.1 首页 /

首页先让读者了解作者身份和定位，再展示精选内容，最后提供联系入口。

```text
[字标 + 导航]                                     [字标 + 菜单]
[头像 + 全称、定位与简介]                         [头像 + 全称]
[阅读文章 + 查看作品]                             [定位与简介]
[精选文章 + 全部文章]                             [阅读文章 + 查看作品]
[精选文章卡片，最多三篇]                          [精选文章 + 全部文章]
[精选作品 + 全部作品]                             [文章卡片，最多三篇]
[作品卡片 + 作品卡片 + 作品卡片]                  [精选作品 + 全部作品]
[社交与联系]                                      [作品卡片，最多三个]
[页脚]                                            [社交与联系]
                                                  [页脚]
```

|区块|布局、数据与操作|
|---|---|
|品牌介绍|调用 `GET /profile`。介绍区最大宽度为 container-reading（720），内容左对齐。头像与文字相距 20，全称用 font-hero，定位用 font-h3，简介用 font-ui，三者纵向间距为 12。手机上若姓名过长，将全称移到头像下方。|
|核心操作|在简介下方留 24，依次放置「阅读文章」主按钮和「查看作品」次按钮，间距为 12。分别前往 `/articles` 和 `/showcase`，窄屏允许换行。|
|精选文章|调用 `GET /articles?featured=true&pageSize=3`，仅展示已发布文章，先按 publishedAt 降序，再按 id 降序。精选文章卡片单列排列，卡片间距为 16。区块标题旁的「全部文章」链接前往 `/articles`。|
|精选作品|调用 `GET /projects?featured=true&limit=3`，仅展示公开作品，按第 4.4 节排序和分列。区块标题旁的「全部作品」链接前往 `/showcase`。|
|数量补齐|任一组不足 3 条时，移除该请求的 featured 参数，取同类公开内容的前三条，按 id 去重后依序追加，最多展示 3 条。补齐后仍为空则隐藏整组及标题。|
|社交与联系|在精选作品之后、页脚之前设置「社交与联系」区块，沿用本节默认区块间距和标题下距。从 `GET /profile` 的 socialLinks 中只取 isVisible 为真的项，按 sortOrder 升序展示。桌面横排，空间不足时换行，手机逐项纵排。每项按第 3.2 节排版，项间距为 8。|
|小红书、GitHub 和联系邮箱|小红书和 GitHub 各显示平台名称、账号及独立的「复制账号」按钮。有公开主页时提供新窗口链接。联系邮箱显示完整地址和「复制邮箱」按钮，有邮件链接时点击地址启动 mailto。无链接或跳转受限时按第 3.2 节保留可复制内容。复制失败按第 3.4 节处理。|
|页脚与加载状态|资料、文章和作品分别显示骨架并支持独立重试。资料缺失时保留字标和核心操作。没有公开社交项时收起整个社交区块及其间距。页脚始终独立显示当年版权、品牌全称及适用的备案链接。|

### 4.2 文章列表 /articles

读者先通过标题和摘要判断内容是否相关，再按需筛选，并通过元信息和分页继续浏览。

```text
[文章]                                            [文章]
[分类筛选]                                        [筛选 + 已选数量]
[标签筛选 + 作品选择器]                           [已选条件 + 清空筛选]
[标题、摘要与元信息 + 封面]                       [标题与摘要]
[后续文章卡片]                                    [封面与元信息]
[上一页 + 页码 + 下一页]                          [上一页 + 页码 + 下一页]
```

|区块|布局、数据与操作|
|---|---|
|筛选区|内容居中，最大宽度为 container-reading（720）。标题下方留 24。通过 `GET /categories` 和 `GET /tags` 获取有公开文章的选项及篇数，通过 `GET /projects` 获取作品。分类和标签各占一行，使用单选筛选项。作品使用单选下拉框，组间距为 12。|
|手机筛选|点击「筛选」在文档流内展开面板。显示已选数量，支持逐项移除及清空筛选。|
|结果列表|筛选区下方留 24，调用 `GET /articles`。category、tag 和 project 都传 slug，条件同时生效。选「全部」时省略该参数。每页 10 篇，排序同首页。卡片展示首发日期和第 4.3 节定义的预计阅读时间。|
|分页与返回|筛选改变时将 page 重置为 1。筛选和翻页都更新 URL 并写入浏览历史。刷新或触发 popstate 时从 URL 恢复条件，返回列表时恢复滚动位置。分页上距为 32，换页后聚焦结果标题。|
|加载与异常|首次加载展示列表骨架。选项请求失败时只重试该组，结果失败时保留筛选。筛选无结果时提供「清空筛选」，页码越界时回第一页。全站没有文章时显示「暂无文章」和「查看作品」。|

### 4.3 文章详情 /articles/:slug

从外部链接进入的读者应能直接看到标题和正文。目录、图片与代码辅助阅读，文末提供作品、作者和续读入口。

```text
[字标 + 导航]                                     [字标 + 菜单]
[返回文章列表]                                    [文章标题]
[文章标题 + 右侧目录]                             [作者、日期与阅读时间]
[作者、日期、阅读时间与最后更新]                  [分类 + 更多信息]
[分类与标签]                                      [折叠目录]
[首段]                                            [首段]
[封面、正文与代码]                                [正文与代码]
[复制链接]                                        [复制链接]
[关联作品]                                        [关联作品]
[作者卡片]                                        [作者卡片]
[上一篇 + 下一篇]                                 [上一篇]
                                                  [下一篇]
                                                  [返回文章列表]
```

|区块|布局、数据与操作|
|---|---|
|阅读区|桌面在 container-page（1120）内居中排列宽 720 的正文和宽 224 的右侧目录，两者间距为 48。无目录时正文单独居中。平板正文居中，最大宽度为 720。主区上距为 24，返回按钮下距为 12。手机隐藏顶部返回按钮，页头下距为 16，在文末保留返回列表入口。页面无固定底栏。|
|首屏内容|调用 `GET /articles/{slug}`，服务端首屏 HTML 直接输出 H1 和正文。标题下距为 12。作者、首次发布日期、预计阅读时间使用 font-meta 和 color-muted，间距为 8，可换行。仅当 updatedAt 晚于 publishedAt 时显示「最后更新」及日期。下一行的分类和标签链接进入相应的筛选列表。目录与正文相距 16。|
|预计阅读时间（P1）|在首发日期后显示「预计阅读 5 分钟」这样的文案，分钟数取当前文章的 readingTimeMinutes，最少为 1。服务端保存文章时按第六节重算。首页精选卡片、列表卡片与详情共用该值。列表响应没有正文，禁止逐篇请求详情估算。|
|手机元信息|作者使用短字标。分类旁的「更多信息」展开后显示全部标签、更新日期和完整作者名。没有额外信息时隐藏该按钮。|
|小红书内置浏览器|手机导航高 52，顶部另加 safe-top，随页面滚动。标题通常完整显示，超过三行时先显示三行，并提供高 44 的「展开标题」按钮。读屏始终可读取全文。|
|短屏与媒体|按扣除安全区后的可视高度实测，优先让首屏露出首段两行。必要时将目录移至首段后，将分类并入「更多信息」。系统放大时允许自然滚动。手机封面只用于列表和 OG。桌面有封面时在首段后居中按 contain 显示，最大高度为 240，上下各留 24。正文首块为媒体时直接展示该块。|
|文末操作|正文结束后留 32，放置「复制链接」次按钮，复制当前文章的 canonical 绝对地址。后续区块相距 32。公开关联作品直接使用详情数据，单列排列，间距为 16。作品名称链接到 `/showcase`，片段标识取作品 slug。随后通过 `GET /profile` 展示作者卡片，包含头像、简介、小红书、GitHub、邮箱及对应链接和复制操作。|
|上一篇和下一篇（P1）|服务端仅对全站已发布文章按 publishedAt、id 依次升序排列，同秒文章按服务端 ID 顺序确定相邻关系。previousArticle 指向紧邻的较早文章，nextArticle 指向紧邻的较晚文章。点击标题后进入对应 slug 的详情并回到页首。|
|上下篇布局与边界|作者卡片后放置带 color-divider 上边线的导航，内边距为 16。桌面左右等宽，左为上一篇，右为下一篇，间距为 16。手机改为纵排。方向说明用 font-meta，与 font-h4 标题相距 4。最早一篇仅显示下一篇，最新一篇仅显示上一篇，单侧占满宽度。全站仅一篇时隐藏整组。|
|加载与异常|直达草稿、已下线文章或未知 slug 时返回真实 HTTP 404。客户端切换文章时展示详情骨架。正文失败时允许重试，资料失败时只在作者卡内重试。没有关联作品或目录时各自移除。|

### 4.4 作品集 /showcase

作品集优先说明产品名称、价值和阶段，再提供产品与日志入口，最后展示技术栈和源码。

```text
[作品集]                                          [作品集]
[封面 + 封面 + 封面]                              [封面]
[每张卡片的作品名 + 阶段]                         [作品名 + 阶段]
[简介与技术标签]                                  [简介与技术标签]
[访问产品 + 查看源码 + 打造日志]                  [访问产品、源码和日志]
```

|区块|布局、数据与操作|
|---|---|
|作品网格|标题下方留 24。通过 `GET /projects` 一次获取全部公开作品，不分页。先按 sortOrder 升序，同序按 createdAt 降序。四种阶段都允许公开。桌面排三列，平板排两列，手机排一列。|
|卡片操作|仅在 productUrl、githubUrl 有效时分别显示「访问产品」「查看源码」。仅当 articleCount 大于零时显示带篇数的「打造日志」链接，前往 `/articles` 并将 project 查询参数设为该作品的 slug。|
|锚点|卡片 id 使用 slug。访问带片段标识的 `/showcase` 时，等数据就绪再定位并聚焦匹配卡片，显示 2 像素 color-focus 外框，持续 motion-highlight（1600ms）。没有匹配项时提示「未找到该作品」并保留列表。|
|加载与异常|加载时展示作品卡片骨架。没有公开作品时显示「暂无公开作品」及文章入口。失败时在原位重试。|

### 4.5 关于 /about

关于页先介绍作者的实践方向，再提供联系方式和内容入口。

```text
[头像 + 姓名与定位]                               [头像 + 姓名]
[个人介绍与实践方向]                              [定位]
[关注主题与产品]                                  [关于正文与主题]
[社交入口 + 复制]                                 [社交入口 + 复制]
[阅读文章 + 查看作品]                             [阅读文章 + 查看作品]
```

通过 `GET /profile` 获取资料。内容居中，最大宽度为 container-reading（720）。头像与全名相距 16，定位使用 font-h3。

|区块|布局与操作|
|---|---|
|关于正文|介绍区下方留 32，按第 3.3 节渲染 aboutMarkdown，依次介绍个人、一人公司实践、关注主题和在做的产品。|
|联系与导航|正文下方留 32，显示公开社交入口。小红书账号常显且可复制，GitHub 提供主页链接，邮箱支持复制或 mailto。再留 24，放置「阅读文章」主按钮和「查看作品」次按钮。|
|加载与异常|加载时展示资料骨架。正文为空时保留 bio，没有公开链接时收起社交区。读取失败时保留两个导航入口并提供重试。|

### 4.6 未命中 /404

页面先说明链接失效的原因，再提供返回首页和浏览文章的入口。

```text
[404]                                             [404]
[页面不存在或已下线]                              [页面不存在或已下线]
[返回首页 + 浏览文章]                             [返回首页与浏览文章]
```

服务端返回 HTTP 404，页面无需调用接口，静态内容立即显示。按第 3.4 节居中展示「404」和「页面不存在或已下线」，下方放「返回首页」主按钮和「浏览文章」次按钮。手机宽度不足时纵向排列。此页没有异步加载和空数据状态。网络中断时在原页面提供重试，禁止将网络故障判为 404。

### 4.7 管理员登录 /admin/login

管理员输入凭证后应立即获得反馈，登录成功后返回原操作页面。

```text
[字标与登录标题]                                  [字标与登录标题]
[账号]                                            [账号]
[密码]                                            [密码]
[登录错误提示]                                    [登录错误提示]
[登录]                                            [登录]
```

|环节|布局与操作|
|---|---|
|登录卡片|独立页面铺满视口，背景用 color-subtle。居中卡片最大宽度为 container-login（400），使用 color-surface、radius-lg 和 color-border。内边距桌面为 32，手机为 20，字段间距为 20。|
|填写与提交|标题用 font-h2，下方依次放账号 username、密码 password 和满宽「登录」主按钮。账号最多 64 个字符。支持自动填充，空字段显示必填提示。按 Enter 等同于点击登录。|
|身份校验|先调用 `GET /admin/auth/csrf`，初始化期间禁用提交，失败时允许重试。通过 `POST /admin/auth/login` 登录，所有后台写请求均携带 CSRF 令牌。使用 `GET /admin/auth/me` 校验身份。主动退出时调用 `POST /admin/auth/logout` 并清除本地编辑缓存。|
|登录失败|收到 401 INVALID_CREDENTIALS 时保留账号、清空密码，在密码框与登录按钮之间显示警告框「账号或密码错误」。连续失败 5 次触发 429 时，在同一位置显示「尝试过多，请稍后重试」，按服务端返回的冷却时间倒计时，默认 15 分钟。|
|会话失效与回跳|闲置 2 小时或收到 UNAUTHENTICATED 时提示「登录已失效，请重新登录」。在同一标签页内存中保留未提交字段以及原 path、query、hash。登录成功后仅回跳本站受保护的后台目标，否则进入 `/admin/articles`。恢复后由用户再次提交。|

### 4.8 文章管理 /admin/articles

管理员首先需要通过标题和状态找到要编辑的文章，其次可筛选状态、核对时间并翻页。

```text
[侧栏 + 文章管理 + 新建]                          [菜单 + 文章管理 + 新建]
[全部 + 草稿 + 已发布 + 已下线]                   [状态选项卡]
[标题、状态、分类、时间与操作]                    [标题 + 状态]
[分页]                                            [分类与时间]
                                                  [编辑 + 更多]
                                                  [分页]
```

标题行右侧放「新建」主按钮，下方留 16 后显示状态选项卡，再留 16 后显示管理表格。调用 `GET /admin/articles`，选择「全部」时省略 status，其他选项传下表枚举。切换时回第一页，按 updatedAt 降序排列，每页 20 条。

表格依次显示标题、状态、分类、首次发布时间、更新时间和操作。分类缺失时显示「未分类」，尚无发布日期时显示「未发布」。加载时展示列表骨架。空列表显示「暂无文章」，允许新建或回到全部。失败时保留分页并允许重试。

|状态|可用操作与结果|
|---|---|
|草稿 DRAFT|允许编辑、预览、发布和删除。仅从未发布的草稿可在二次确认后调用 `DELETE /admin/articles/{id}`。删除当前页最后一条后，必要时退回上一页。|
|已发布 PUBLISHED|允许编辑、预览、保存更新和下线。「保存更新」进入编辑器的覆盖确认流程。确认下线后调用 `POST /admin/articles/{id}/offline`，状态变为 OFFLINE，原地址返回 404，保留内容和关联。|
|已下线 OFFLINE|允许编辑、预览和重新发布。普通保存保持下线状态，禁止物理删除。发布与重新发布均按第 4.9 节执行。|

### 4.9 新建 /admin/articles/new 与编辑 /admin/articles/:id/edit

编辑器优先保证标题和正文的写作、保存与发布，其次提供预览和属性编辑，并持续显示保存状态。

```text
[新建文章]                                        [新建文章]
[侧栏 + 返回 + 保存草稿 + 发布]                   [返回 + 保存草稿 + 发布]
[标题]                                            [标题]
[上传 + 分栏切换 + 属性]                          [写作 + 预览 + 上传]
[源码 + 预览]                                     [源码或预览]
[保存状态]                                        [折叠属性与保存状态]
[编辑已发布文章]                                  [编辑已发布文章]
[侧栏 + 返回 + 状态 + 保存更新 + 下线]            [返回 + 状态 + 保存更新]
[标题 + 属性抽屉内的只读地址]                     [标题与更多操作]
[源码 + 预览]                                     [源码或预览]
[保存状态 + 属性]                                 [折叠属性与保存状态]
```

顶部操作区留在文档流内。向下留 16 放标题输入框，再留 16 放工具栏和编辑器。底部相距 12 处用 font-meta 显示保存状态。桌面默认双栏，可切换为单栏。手机默认进入写作模式。预览始终使用本地最新内容，不提供公开预览地址。编辑线框以已发布文章为例，首次发布后属性面板中的 slug 锁定。

|环节|接口与操作|
|---|---|
|初始化|新建时表单为空，isFeatured 默认为 false。编辑时通过 `GET /admin/articles/{id}` 取详情。两种模式都并行请求 `GET /admin/categories`、`GET /admin/tags`、`GET /admin/projects`。显示骨架期间禁止写入。详情失败时可重试或返回列表，选项失败时原位重试并保留原关联。无分类时提供分类管理入口。|
|正文与属性|title 最多 150 个字符，contentMarkdown 保存 Markdown 源文。属性面板依次放摘要 summary（最多 300 个字符）、slug、封面上传 coverUrl、分类单选 categoryId、标签多选 tagIds（最多 10 项）、作品多选 projectIds（最多 5 项）和首页精选开关。多选达到上限后禁用未选项并显示数量。|
|地址规则|所有 slug 长度为 1–100 个字符，匹配 `^[a-z0-9]+(-[a-z0-9]+)*$`，同类型内唯一。文章首次发布后显示只读 URL，并说明为保持原链接有效而锁定。|
|保存草稿|只要求标题非空，已填字段必须合法。新建时调用 `POST /admin/articles`，成功后用编辑路由替换当前地址。已有文章调用 `PUT /admin/articles/{id}`，不传状态。|
|保存反馈|状态从「未保存」切换到「保存中」，成功后显示「已保存」并用间隔点连接 updatedAt 对应的最后保存时间。请求发出后若又有输入，继续标记为未保存。失败时保留全部字段和光标位置，提供重试。|
|发布与重发|去除首尾空白后校验标题、正文、摘要、slug 和分类是否完整，聚焦首个错误。保存成功后再调用 `POST /admin/articles/{id}/publish`，两步期间持续锁定按钮。第二步失败时显示「已保存，发布失败」，保留 id 以便重试。|
|发布成功|状态变为 PUBLISHED，警告框显示「已发布」，并提供「查看文章」和「复制链接」。首次发布写入 publishedAt，重新发布保留原时间。|
|更新和下线|更新线上文章时先完整校验，再弹出覆盖确认框，PUT 成功后仍为 PUBLISHED。下线沿用列表的确认流程，先处理尚未保存的修改。已下线文章分别提供「保存修改」和「重新发布」。|
|离开保护|文章编辑器、作品表单和站点设置都将当前值与已保存快照比较。存在修改时，站内返回、关闭面板或退出登录前先确认。刷新或关闭标签页时使用 beforeunload。成功保存且无新修改时解除保护。|

### 4.10 作品管理 /admin/projects

管理员先核对作品名称、阶段和公开范围，再调整排序与精选状态、维护作品资源。

```text
[侧栏 + 作品管理 + 新增]                          [菜单 + 作品管理 + 新增]
[名称、阶段与排序 + 编辑抽屉]                     [名称、阶段与排序]
[展示、精选与编辑 + 抽屉字段]                     [展示、精选与编辑]
[作品链接 + 取消 + 保存]                          [全宽编辑抽屉]
                                                  [取消 + 保存]
```

|区块|布局、字段与操作|
|---|---|
|列表|通过 `GET /admin/projects` 读取全部作品，包括隐藏项。标题下方留 16，表格依次显示名称、阶段、排序、展示、精选和编辑操作。确认排序数值或切换开关时调用 `PUT /admin/projects/{id}`。成功后重新排序，失败时回滚。|
|编辑抽屉|桌面从右侧打开，手机占满宽度。字段间距为 16，「取消」和「保存」放在底部文档流内。新增调用 `POST /admin/projects`。编辑时先调用 `GET /admin/projects/{id}`，保存时向同一路径发送 PUT。|
|必填字段|名称 name 最多 80 个字符，slug 遵循第 4.9 节，简介 summary 最多 200 个字符。status 从四种作品阶段中手动选择，允许回退。sortOrder 为整数，默认值为 0。isVisible 和 isFeatured 默认关闭。|
|可选字段|允许上传封面或 Logo，填写 productUrl、githubUrl、techStack 和 launchedAt。技术栈最多 8 项。URL 最多 2048 个字符，外链仅允许有效的 HTTP 或 HTTPS 地址。|
|公开范围|隐藏优先于精选。隐藏作品后，从首页、作品集和文章关联区同步移除该作品，文章内容保持不变。作品允许归档，不提供删除操作。|
|加载与异常|加载时显示表格骨架，空列表引导新增。读取失败时在对应区域重试，提交失败时保留抽屉及表单内容。|

### 4.11 分类与标签 /admin/taxonomy

管理员先核对名称与引用数，再编辑分类和标签。删除前必须检查引用。

```text
[侧栏 + 分类管理 + 标签管理]                      [菜单 + 分类与标签]
[分类新增 + 标签新增]                             [分类与标签选项卡]
[名称、地址与引用数 + 名称、地址与引用数]         [新增与记录卡片]
[排序、编辑与删除 + 编辑与删除]                   [排序、编辑与删除]
```

|区块|布局、字段与操作|
|---|---|
|分栏|桌面将分类和标签分为等宽两栏，间距为 24。平板和手机改用选项卡。各组标题右侧放「新增」，下方留 16 后显示表格。列出名称、slug、引用数量和操作，分类另显示排序。窄栏改为纵向卡片。|
|数据接口|分类使用 `/admin/categories`，标签使用 `/admin/tags`。用 GET 读取列表，POST 新增。编辑与删除在相应路径末尾追加记录 id，分别使用 PUT 和 DELETE。|
|编辑对话框|name 必填且唯一，最多 30 个字符。slug 必填且唯一，格式见第 4.9 节，首次被公开文章使用后锁定。分类 sortOrder 默认为 0，按升序排列。|
|删除保护|引用数大于零时禁用删除，持续显示含实际篇数的提示，例如「已被 3 篇文章引用，无法删除」。零引用时二次确认后删除。收到 409 RESOURCE_IN_USE 时刷新引用数。|
|加载与异常|两栏分别显示加载骨架。空栏引导新增，失败时只重试该栏。|

### 4.12 站点资料配置 /admin/settings · P1

管理员优先维护并保存身份资料，其次编辑关于正文与搜索描述，再调整社交入口顺序。

```text
[侧栏 + 站点资料 + 保存]                          [菜单 + 站点资料]
[头像、姓名、定位与简介]                          [头像与姓名]
[关于源码 + 预览]                                 [定位与简介]
[搜索描述]                                        [关于写作或预览]
[社交链接、公开开关与排序]                        [搜索描述与社交链接]
[保存状态]                                        [保存状态与保存按钮]
```

使用 `GET /admin/profile` 读取站点资料，通过 `PUT /admin/profile` 全量保存。基础表单左对齐，最大宽度为 container-form（640）。关于正文和社交入口占满主区宽度。各分组使用 color-surface、radius-lg 和 color-border，内边距桌面为 24，手机为 16。组间距为 24，字段间距为 16。桌面将「保存」主按钮放在标题行右侧，手机移至表单末尾。

|表单顺序|控件、校验与回显|
|---|---|
|头像和身份|avatarUrl 可选，支持上传、替换、移除并实时回显。英文名 siteName 和中文名 displayName 各自必填，各最多 80 个字符。定位 tagline 和简介 bio 必填，分别最多 120 和 300 个字符。在字段旁预览组合后的品牌全称及简介。|
|关于与搜索描述|aboutMarkdown 必填。桌面使用双栏源码和预览，手机切换写作与预览。seoDescription 必填，最多 300 个字符，显示字数。|
|社交列表|socialLinks 必须以数组提交。支持新增、移除、上移、下移和直接编辑 sortOrder。排序值为整数，默认值为 0，按升序预览。手机将每项排成纵向卡片。列表为空时提供「添加社交入口」。|
|社交字段|platform 必选，小红书对应 XIAOHONGSHU，GitHub 对应 GITHUB，联系邮箱对应 EMAIL。展示名 label 必填，最多 50 个字符。账号或邮箱 value 必填，最多 255 个字符，邮箱需校验格式。公开开关 isVisible 必须有值，新增时默认关闭。|
|社交链接|url 可空，最多 2048 个字符。平台主页仅接受 HTTP 或 HTTPS 地址。邮箱链接只接受与 value 一致的 mailto 地址。|
|读取与保存|初始化时显示骨架。读取失败时禁止以空值覆盖原资料，并提供重试。保存期间阻止重复提交，失败时保留修改。离开保护同第 4.9 节。|
|保存成功|显示「保存成功」轻提示和保存时间。使 `GET /profile` 的缓存失效并重新读取，更新导航、页脚署名、首页、详情作者卡、关于页、默认 SEO 和社交入口。前台只展示公开项。|

后台手机端至少要能完成登录回跳、浏览全部列表、修改基础字段、上传、切换预览、保存、发布、下线及重新发布。所有操作都应能通过点击完成，无需悬停或拖拽。虚拟键盘打开时仍可滚动到错误字段及提交按钮。

## 五、视觉参考图

以下三张 PNG 为最终视觉参考图。内容由接口驱动，交互与响应式规则以第三、四节为准。

|文件路径|用途|画幅或尺寸|
|---|---|---|
|`design-assets/homepage-desktop-ref.png`|首页桌面端|16:9|
|`design-assets/article-mobile-xhs-ref.png`|文章详情移动端·小红书视角|9:16|
|`design-assets/og-default-1200x630-ref.png`|默认 OG 分享图|1200×630|

默认 OG 图：站点资料实体未包含 OG 图字段，本期默认分享图作为前端静态资源随站点部署（design-assets/og-default-1200x630-ref.png 为视觉参考）；文章有封面时优先使用文章封面。若后续需后台可配置，再扩展站点资料字段。

补充布局参考包括 [1440px 首页](design-assets/home.svg)、[390px 文章详情](design-assets/article.svg) 和 [1440px 后台编辑器](design-assets/editor.svg)。这些 SVG 仅用于核对区块顺序和布局。

## 六、前端落地

|项目|实现要求|
|---|---|
|时间|ISO 8601 含 +08:00，固定 UTC+8 Asia/Shanghai。前台 YYYY-MM-DD，后台 YYYY-MM-DD HH:mm:ss，语义 time 保留原始 datetime。更新判断比较时间戳，不比较日期字符串|
|预计阅读时间（P1）|解析 Markdown 可见文字，保留标题、表格及代码，排除标记、图片地址和链接目标。逐字统计汉字数，将连续的拉丁字母或数字按词统计，混排分别计数。分钟数为 `max(1, ceil(汉字数 / 400 + 词数 / 200))`，总和只向上取整一次。保存时重算，卡片与详情共用|
|图标与图像|本地线性 SVG，视框 24 方，统一描边 2，圆端圆角，currentColor。头像、缩略图按框裁切，正文保全图。使用 srcset、sizes、原始 width/height 或 aspect-ratio，非首屏 lazy，首屏关键图优先，避免 CLS。缺尺寸的外图在预渲染阶段读取尺寸|
|渲染与 SEO|React SSR 或预渲染输出标题、正文及 meta。净化 Markdown 的脚本、危险 HTML、事件及协议。新窗外链 noopener noreferrer。后台编辑器独立分包。摘要作为文章描述，独立 canonical，筛选页规范到列表，OG 含标题、描述、地址及图片。后台 noindex，robots.txt 声明 sitemap.xml，仅含公开规范页。发布、更新、下线后 60 秒内同步页面、缓存及 sitemap|

## 七、上线前 UED 走查

- [ ] 320、375、390、768、1440 全路由无整页横滚，长标题、英文 URL、放大字体、安全区、键盘均实测。
- [ ] iOS Safari、Android Chrome、桌面 Chrome/Safari 跑通首页、筛选、分页、返回恢复与 404。精选不足补齐无重复。
- [ ] iOS 和 Android 小红书内置浏览器深链直达，首屏有标题、日期和开篇，无强制跳转。5000 字以上长文测试多级目录、图注灯箱、宽表与长代码局部滚动、复制被拒降级。
- [ ] 预计分钟两处一致，修改与重发不改首次日期，切换系统时区结果一致。同秒排序、最早、最新、唯一文章均验证。
- [ ] 作品锚点高亮、日志计数、公开开关、阶段、排序与精选联动正确。资料保存后头像、关于、社交公开范围和复制值一致。
- [ ] 纯键盘走通跳转、菜单、选择、表单、对话框与返焦。检查读屏名称、错误播报、减弱动效、对比度及 44 方触控区。
- [ ] 慢网、空态、筛选空、断网重试、坏图、登录错误、限流、失效回跳、上传超限及格式异常逐一模拟。
- [ ] 标题单独存草稿、预览一致、必填定位、重复 slug、首次发布锁定、重复提交、保存失败、离开保护、更新确认、下线 404、重新发布、删除保护和引用冲突均演练。
- [ ] 检查无 JS 首个 HTML、真实 HTTP 状态、分享元信息、robots 及 sitemap。公开端不泄露隐藏数据，预览与正文过滤危险内容。
- [ ] 生产等效构建首页、列表、长文各跑三次 Lighthouse 移动测试，取中位数。Performance ≥85，SEO ≥90，LCP ≤2.5 秒，CLS ≤0.1，TBT ≤300 毫秒。
- [ ] 正式头像、链接、作品和实战日志上线后，从公域打开文章，进入作品并完成关注或联系。管理员在手机与桌面完成发文、修改和下线。

