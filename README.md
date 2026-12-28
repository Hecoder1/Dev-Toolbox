# Dev Toolbox · 开发百宝箱

[在线使用](https://hecoder1.github.io/Dev-Toolbox/) · [查看部署记录](https://github.com/Hecoder1/Dev-Toolbox/actions/workflows/pages.yml)

每次推送到 `main` 后，GitHub Actions 会运行代码检查、单元测试和生产构建。全部通过后自动发布 `dist` 到 GitHub Pages，也可在 Actions 中手动运行。部署时通过 `PAGES_BASE_PATH` 设置站点子路径，本地开发默认使用根路径。

一款专为开发者打造的**离线隐私优先（Privacy-First & Offline-First）**浏览器端开发工具平台。所有核心计算 100% 在本地浏览器执行，不依赖后端服务、不上传任何用户输入、不引用外部 CDN。

## 核心工具模块

1. **JSON Formatter**：格式化、压缩、实时语法校验、行列错误定位、CodeMirror 6 语法高亮、交互式树形视图、2/4 空格缩进、本地文件导入、输入输出交换与字节/字符统计。
2. **JSON Diff**：双侧 JSON 自动对比、新增/删除/修改识别与类型变化提示、JSONPath 路径定位与过滤、仅查看差异、左右交换与对比结果复制。
3. **Timestamp Converter**：秒级/毫秒级 Unix 时间戳自动识别与互转、日期转时间戳、UTC / 本地时区 / ISO 8601 展示、夏令时偏移感知、实时时钟与自定义日期选择器。
4. **JWT Decoder**：纯本地 Base64URL 解码 Header / Payload / Signature、RFC 7519 标准 Claims 识别、`exp` / `iat` / `nbf` 过期状态与倒计时展示（明确声明不执行签名验证）。
5. **Regex Tester**：实时匹配高亮、匹配计数与 `[start, end)` 位置展示、`g`/`i`/`m`/`s` 修饰符、命名与编号捕获组、常用正则模板，内置零长度匹配防死循环与高风险 ReDoS 回溯保护。
6. **URL Encoder / Decoder**：支持 `encodeURIComponent` / `decodeURIComponent` / `encodeURI` / `decodeURI`、中文 UTF-8 URL 编解码、Query String 格式化与参数键值表格解析。

## 隐私与离线架构

- **零敏感数据持久化**：`localStorage` 仅保存主题（深色/浅色）、收藏工具与最近使用记录（`dev-toolbox:prefs:v1`），绝不保存用户输入的 JSON、JWT、正则或测试文本。
- **PWA / Service Worker** 通过 `vite-plugin-pwa` (Workbox `generateSW`) 预缓存生产构建资源，包括正则匹配所用的 Web Worker。首次联网加载并完成缓存后，断网可继续打开与使用全部工具。

## 输入限制

- JSON 格式化、比对和 JWT 解码最多支持 512 层嵌套，超出后会提示用户调整输入。
- 正则匹配在本地 Web Worker 中执行。停止输入 100 毫秒后开始计算，1 秒未返回时终止任务，最多展示 500 条匹配。

## 常用命令

```bash
# 安装依赖
npm install

# 本地开发
npm run dev

# 类型检查与代码规范检查
npm run typecheck
npm run lint

# 运行 Vitest 单元测试
npm run test

# 生产构建（含 PWA Service Worker 与 manifest）
npm run build

# 构建后用 Chrome 验证六个工具、离线刷新、偏好存储和交互
# 默认使用系统 Chrome，可通过 CHROME_PATH 指定浏览器可执行文件
npm run test:e2e

# 启动本地生产预览服务器（用于验证 PWA 离线能力）
npm run preview
```
