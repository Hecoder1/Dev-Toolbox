<p align="center">
  <a href="https://hecoder1.github.io/Dev-Toolbox/">
    <img src="public/pwa-192x192.png" width="64" height="64" alt="Dev Toolbox">
  </a>
</p>

<h1 align="center">Dev Toolbox · 开发百宝箱</h1>

<p align="center">六个开发工具，一个浏览器标签页。输入只在本地处理，首次加载完成后可离线使用。</p>

<p align="center">
  <img alt="React 18" src="https://img.shields.io/badge/React-18-61DAFB?logo=react&amp;logoColor=61DAFB&amp;labelColor=161922">
  <img alt="TypeScript 5" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&amp;logoColor=60A5FA&amp;labelColor=161922">
  <img alt="Vite 6" src="https://img.shields.io/badge/Vite-6-747BFF?logo=vite&amp;logoColor=A5B4FC&amp;labelColor=161922">
  <img alt="Tailwind CSS 3" src="https://img.shields.io/badge/Tailwind_CSS-3-38BDF8?logo=tailwindcss&amp;logoColor=38BDF8&amp;labelColor=161922">
  <a href="https://github.com/Hecoder1/Dev-Toolbox/actions/workflows/pages.yml"><img alt="GitHub Pages 部署状态" src="https://github.com/Hecoder1/Dev-Toolbox/actions/workflows/pages.yml/badge.svg?branch=main"></a>
</p>

<p align="center">
  <strong><a href="https://hecoder1.github.io/Dev-Toolbox/">在线体验 ↗</a></strong>
  &nbsp; · &nbsp; <a href="#工具速查">工具速查</a>
  &nbsp; · &nbsp; <a href="#本地运行">本地运行</a>
  &nbsp; · &nbsp; <a href="https://github.com/Hecoder1/Dev-Toolbox/issues">反馈问题</a>
</p>

<p align="center">
  <a href="https://hecoder1.github.io/Dev-Toolbox/#/json-diff">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/images/json-diff-dark.png">
      <img src="docs/images/json-diff-light.png" width="100%" alt="离线使用 JSON 对比，左右两份配置下方列出 2 处新增、1 处删除和 3 处修改">
    </picture>
  </a>
</p>

在 [JSON 对比](https://hecoder1.github.io/Dev-Toolbox/#/json-diff) 的路径过滤框输入 `$.limits`，就能从图中的 6 处差异里筛出 2 处类型变化。比如 `maxFileMb` 从数字 `10` 变成了字符串 `"20MB"`。

## 工具速查

| 点击打开 | 适用场景 | 快捷键 |
| :--- | :--- | :---: |
| [JSON 格式化](https://hecoder1.github.io/Dev-Toolbox/#/json-formatter) | 导入文件、定位语法错误、按 2 或 4 个空格缩进、压缩 JSON，在树形视图中复制字段路径 | `Alt+1` |
| [JSON 对比](https://hecoder1.github.io/Dev-Toolbox/#/json-diff) | 对比两次接口响应，按 JSONPath 过滤新增、删除、修改和类型变化，复制差异报告 | `Alt+2` |
| [时间戳转换](https://hecoder1.github.io/Dev-Toolbox/#/timestamp) | 自动识别秒和毫秒，在 Unix 时间戳与日期之间转换，核对本地时间、UTC 和 ISO 8601 | `Alt+3` |
| [JWT 解码](https://hecoder1.github.io/Dev-Toolbox/#/jwt-decoder) | 查看 Header、Payload 和签名段，根据 `iat`、`nbf`、`exp` 核对签发、生效和过期时间 | `Alt+4` |
| [正则测试](https://hecoder1.github.io/Dev-Toolbox/#/regex-tester) | 用内置模板测试表达式，切换 `g`、`i`、`m`、`s`，查看匹配范围和捕获组 | `Alt+5` |
| [URL 编解码](https://hecoder1.github.io/Dev-Toolbox/#/url-encoder) | 编解码完整地址或单个参数，拆解查询字符串，检查中文、空格和重复参数 | `Alt+6` |

按 <kbd>Ctrl</kbd> + <kbd>K</kbd>（macOS 用 <kbd>⌘</kbd> + <kbd>K</kbd>）搜索工具，用方向键选择，回车打开。`Alt+0` 返回首页，`Alt+T` 切换深浅主题。

<details>
<summary><strong>查看更多截图</strong> · JSON 树形视图与正则捕获组</summary>

### 从 JSON 树中复制路径

打开 [JSON 格式化](https://hecoder1.github.io/Dev-Toolbox/#/json-formatter)，选择「树形视图」。将鼠标移到第一个模块的 `id` 上，点击复制按钮即可得到 `$.modules[0].id`。

![JSON 格式化工具，左侧是示例源代码，右侧展开了 privacy 和 modules 节点](docs/images/json-tree.png)

### 从文本中提取日期

打开 [正则测试](https://hecoder1.github.io/Dev-Toolbox/#/regex-tester)，选择「ISO 日期」模板。下方的 `year`、`month` 和 `day` 捕获组分别列出年、月、日。

![正则测试工具在迭代计划中高亮两处日期，并显示每处匹配的位置和命名捕获组](docs/images/regex.png)

</details>

## 隐私与离线使用

- **本地处理**　工具在浏览器内处理输入，不上传原文。`localStorage` 中的 `dev-toolbox:prefs:v1` 只保存主题、收藏和最近使用的工具。切换工具前，请复制需要保留的结果。
- **离线使用**　首次联网打开后，在[设置页](https://hecoder1.github.io/Dev-Toolbox/#/settings)确认「SW 离线缓存已激活」。此后可在同一浏览器中断网刷新，继续使用全部六个工具。清除站点数据后需要重新联网加载。
- **JWT 解码**　工具不验证签名。「有效期内」只表示时间条件满足，无法据此确认令牌真伪。

<details>
<summary>文件大小、嵌套深度与正则执行限制</summary>

- JSON 文件导入上限为 10 MiB。JSON 格式化、对比和 JWT 解码最多支持 512 层嵌套。
- 停止输入 100 毫秒后，正则匹配在本地 Web Worker 中执行。1 秒未返回会终止任务，最多展示 500 条匹配。对超过 2,000 个字符的文本，工具会拦截识别出的高风险表达式。

</details>

## 本地运行

推荐使用与持续集成环境一致的 Node.js 22 和 npm。

```bash
git clone https://github.com/Hecoder1/Dev-Toolbox.git
cd Dev-Toolbox
npm ci
npm run dev
```

打开终端中显示的本地地址即可开始开发。要验证离线功能，请使用生产构建。

| 命令 | 用途 |
| --- | --- |
| `npm run typecheck` | 运行 TypeScript 类型检查 |
| `npm run lint` | 运行 ESLint |
| `npm test` | 运行 Vitest 单元测试 |
| `npm run build` | 生成 `dist/`、PWA 清单和 Service Worker |
| `npm run preview` | 在本地预览已构建的站点 |
| `npm run test:e2e` | 构建后用 Chrome 验证六个工具、断网刷新和偏好存储，可通过 `CHROME_PATH` 指定浏览器路径 |

## 部署到 GitHub Pages

推送到 `main` 后，[部署工作流](.github/workflows/pages.yml)会安装依赖，运行代码检查、单元测试和生产构建。全部通过后，GitHub Actions 会将 `dist/` 发布到 [GitHub Pages](https://hecoder1.github.io/Dev-Toolbox/)。

在自己的仓库部署时，进入 **Settings → Pages → Build and deployment**，将 **Source** 设为 **GitHub Actions**，再到 **Actions → Deploy GitHub Pages** 选择 **Run workflow**。工作流根据仓库名设置 `PAGES_BASE_PATH`，本地开发默认使用 `/`。
