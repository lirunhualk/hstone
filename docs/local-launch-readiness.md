# R196 / 本地双击启动真实就绪（2026-12-29）

旧 `start-game.cmd` 在预取卡图后无条件等待 3 秒并另起 PowerShell 打开地址。调试服务器还未编译、退出或 3000 被其他服务占用时，浏览器可能打开错误页面。进度存储在浏览器 localStorage，`http://localhost:3000/` 与 `http://127.0.0.1:3000/` 或其他端口是不同 origin；错误切换地址可能让存档看似消失。本轮不修改存档键、游戏版本、AI、卡池或实际存档内容。

## 启动协议

- Windows 仍双击原 `start-game.cmd`，原依赖安装与 `assets:sync -- --startup` 首屏卡图预取保持，失败时仍使用原先在线/文本回退。
- Node 启动器 `scripts/start-game.mjs` 先检查 IPv4 127.0.0.1 和 IPv6 ::1 的 3000 端口。已有服务时不接管、不停止、不尝试其他端口，也不会打开浏览器；可手动打开原地址或先关闭相应服务。待自己启动的真实页面就绪后，再检查 IPv6 端口，避免浏览器优先连接不同服务。
- 新启动的服务保留旧有 Vinext IPv4 地址和 3000 端口，严格禁止 Vite 静默换端口。每次启动生成非敏感随机 nonce，由该次 Vite 服务在根文档响应中返回；只有同一 nonce、HTTP 200、HTML 类型、真实游戏 body 标记及响应完整结束，才判定成功；不跟随重定向。空响应/编译中/超时最多等待 120 秒；外部 HTTP 200、服务提前退出或错误响应不会被当作游戏。
- 成功后用 Windows PowerShell 打开原地址；如果自动打开失败可手动访问同一个 localhost URL。主动 Ctrl+C 停止仅本次创建的子进程，不将正常停止误报失败。测试可用 `node scripts/start-game.mjs --no-browser` 保持同一地址但不自动打开浏览器。
- 本地游戏没有 D1/R2 或后台依赖，明确用独立启动器时沿用原先 Windows ARM Surface 的直接 Vinext 模式，避免不必要的 Cloudflare workerd（云端首次测试因 workerd 网络接口枚举受限而失败，错误退出安全地没有打开浏览器）。普通 `npm run dev` 和 hosted preview/build 的 Cloudflare 配置不改变。

## 自动验收

`npm run test:local-launcher` 12 个回归覆盖原启动文件与预取顺序、真实 IPv4/IPv6 监听检查、外部 HTTP 200/错误 nonce、状态码/HTML/body 验证、重定向拒绝、延迟分段页面/无响应超时、早退、端口冲突、只终止自己子进程、仅打开原始地址一次。纳入 `npm run check` 的 pretest。

[真实 Chromium 冷启动证据](local-launch-readiness-browser.json)：先在同一 localhost origin 的临时 HTTP 200 页内，用隔离浏览器上下文写入真实招募引擎生成的 v174 与 v173 第10回合合成存档（不读取用户存档），启动器拒绝占用且不停止该外部 HTTP 服务。停掉临时服务，再执行新实际启动器；约 8.84 秒后真实 HTML 就绪。用仓库内复核脚本再次实际执行时（并行测试负载下）为 16.63 秒，完整状态和端口行为仍一致（[复核证据](local-launch-readiness-browser-repro.json)）；这不是 Surface 实机性能数据，但说明固定 3 秒不能保证准备完成。分别以 1368×900 和 1024×768 冷启动进入同一 `http://localhost:3000/`，完整归一化游戏状态逐字段一致、原卡实例与描述、两张本地图均可正常展示，0 页面错误。正常存档恢复会归一化原始 JSON 字节，并非逐字节未写入；归一化后的全部游戏状态保持一致。再次启动拒绝占用、原服务继续监听；主动 Ctrl+C 返回 0 并释放 3000。测试为 Linux 云端真实浏览器与 Node 启动过程，不冒称 Windows Surface 实机或 PowerShell 默认浏览器已验证。Windows wrapper 保留原入口和预取代码、通过源码回归。

可复核的隔离 Linux Chromium 脚本 `scripts/verify-local-launcher-browser.mjs`。先在另一个临时 npm prefix 安装 `playwright-core` 与 `@sparticuz/chromium`，将临时安装目录设置为 `HSTONE_BROWSER_TEST_MODULE_ROOT`，再运行 `node --experimental-strip-types scripts/verify-local-launcher-browser.mjs`。脚本检测 localhost 3000 已被占用时直接拒绝运行，不使用用户浏览器数据。

最终完整发布门槛：3,553/3,553 项测试通过，0 失败，lint 0 错误、8 个既有警告，TypeScript、Vinext 与 Pages 静态导出均成功。首次与浏览器并行的 lint 曾在完全未修改的 GameClient.tsx 出现 React Compiler 保留 memoization 诊断；未修改 UI 或禁用规则，隔离重新执行完整门槛通过，并额外单独 lint 最终所有修改的实现与测试文件。
