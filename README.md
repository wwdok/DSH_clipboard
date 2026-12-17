# 剪贴板 · Clipboard for Deepseek Harness

![剪贴板界面示意图](docs/assets/hero.svg)

## 特点

- **不限条数，不做 FIFO**：今天复制 10 条还是 100 条都会保留；只有你删除、收藏或清空，内容才会离开列表。
- **二次编辑，当草稿纸用**：每条文字都能就地修改，适合把复制来的代码片段、会议记录、灵感继续写下去。
- **截图也能收**：Windows 下复制到剪贴板的截图自动保存为 PNG，带缩略图、尺寸、文件大小和原图预览。
- **收藏不会丢**：点星标永久保留；每日清空只清理当日未收藏的文字和截图文件。
- **定时清空**：默认每天 `00:00`，可在设置里改成 `02:00` 或其他时间；关机错过也会在下次打开时补清。
- **悬浮球**：默认 50% 透明、中等大小，可以拖出 DSH，右键调整透明度和大小。
- **隐私可控**：数据保存在本机，无需账号，不发送到网络。


![一天的剪贴板工作流示意图](docs/assets/workflow.svg)

![悬浮球与右键菜单示意图](docs/assets/orb-menu.svg)


## 安装

在 DSH 中打开 **插件 / Plugins** → **添加插件 / Add plugin**，输入下面任一种来源：

### 方式一：本地目录（当前最稳妥）

1. 下载或 `git clone https://github.com/wwdok/DSH_clipboard.git`。
2. 在 DSH 的 **插件 → 添加插件** 里粘贴仓库根目录的**绝对路径**（仓库根目录就是插件包，包含 `package.json`）。
3. 点击安装，按提示启用（Enable now）。
4. 左侧栏会出现 **剪贴板**，点开即可使用。

> DSH Desktop 由应用自己的插件管理器管理 profile。不要用 `dsh plugin --profile web add` 装到 Desktop 上；那条命令装的是 `profiles/web`，桌面端不会出现。
>
> 如果仓库根目录就是本插件包，Add plugin 也可以直接填 Git 地址：`github:wwdok/DSH_clipboard`。

### 方式二：dshmarket 社区市场（上架后）

本插件目前是源码分发，**尚未上架**；上架后，在 DSH 的 **插件 → 添加插件** 中安装 `dshmarket`，再打开 **插件市场**，搜索「剪贴板」即可一键安装。

dshmarket 的插件目录来自 [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin)。本插件上架后，也可以在 [dshmarket.com](https://dshmarket.com) 和 [awesome-dsh-plugin.com](https://awesome-dsh-plugin.com) 看到详情、截图和安装入口。现在想先体验，请使用方式一或方式三。

### 方式三：命令行（普通 `dsh web`）

```sh
dsh plugin --profile <你的profile> add /absolute/path/to/DSH_clipboard
```

然后重启 `dsh web`。Desktop 端请使用方式一或方式二。

## 平台支持

| 功能                                        | Windows                   | macOS                          | Linux                          |
| ------------------------------------------- | ------------------------- | ------------------------------ | ------------------------------ |
| 页面 UI、手动录入文字、编辑、收藏、每日清空 | ✅                        | ✅                             | ✅                             |
| 系统剪贴板文字自动捕获                      | ✅                        | 仅页面内复制                   | 仅页面内复制                   |
| 系统剪贴板截图自动捕获                      | ✅                        | ❌                             | ❌                             |
| 独立置顶桌面悬浮球                          | ✅ WPF，含右键大小/透明度 | 页面内悬浮球（无右键外观设置） | 页面内悬浮球（无右键外观设置） |

**关于 macOS**：目前可以在 Mac 上加载插件、手动录入文字、编辑、收藏和使用每日清空；但后台监听系统剪贴板、自动保存截图、独立桌面悬浮球仍只实现于 Windows。macOS 的自动模式只是捕获 DSH 页面内的复制，其他应用请切换到手动录入。

想补齐 macOS / Linux 的原生剪贴板监听或截图支持？欢迎提 PR，入口在 `index.js`、`watcher.js` 和 `orb.js`。

## 使用说明

### 录入方式

- **自动捕获文字/截图（默认）**：Windows 下 Host 启动隐藏的 PowerShell 监听进程，轮询系统剪贴板序列号；任何应用复制文本或图片都会收录。只读取剪贴板，不修改剪贴板。
- **手动录入**：切换到手动录入后，输入框自动展开，不再读取系统剪贴板；切回自动捕获时输入框自动收起。适合处理密码、密钥等敏感文本。
- 手动录入模式下不支持截图自动录入；截图需要自动捕获模式。
- 完全相同的文本只保留一条，再次复制会移到最前；已收藏的同一文本不会再在今日重复出现。图片按内容哈希去重。

> 自动捕获会读取系统剪贴板中的文本和图片，包括密码管理器复制的内容。内容只保存在本机和截图目录，不会进入对话或发送到网络。处理敏感内容时请切换到手动录入。

### 截图

- Windows 下复制到剪贴板的图片会保存为 PNG，例如 `Win+Shift+S` 截图、`PrintScreen`、或图片编辑器复制。
- 每张截图生成缩略图，列表显示缩略图、尺寸、文件大小；点击缩略图查看原图并复制路径。
- 图片只在自动捕获模式下录入。
- 默认目录为 `$DSH_HOME/text-library/images`；可在 **设置 → 截图保存目录** 改成任意绝对路径，留空恢复默认。
- 单张截图上限 50 MB，超过会提示未保存，不会截断。

### 收藏与清空

- 点星标收藏；收藏不参与每日清空，截图文件也会保留。
- **今日 → 清空今日** 只删除未收藏的今日内容；清空和单条删除都可以在提示条上撤销。
- 每日清空只清理未收藏记录。修改清空时间不会缩短当前保留周期；电脑关机错过时，下次打开会补做清理。
- 默认 `00:00`，夜班用户可以改成 `03:00` 或其他时间，按本机时区计算。

### 二次编辑

每条文字记录旁有铅笔按钮（截图没有）。点开后可在卡片内编辑全文：

- `Ctrl/Cmd+Enter` 或 **保存修改** 保存，`Esc` 或 **取消** 放弃。
- 保存后就地更新，保留原复制时间和来源，并标记 **已编辑**。
- 与另一条完全相同的文本会被拒绝保存，避免重复。
- 编辑后的文本仍可复制、收藏、删除，也继续参与每日清空。

### 悬浮球

Windows 上是一个独立的置顶桌面窗口：

- **牛皮纸 / 笔记本纸质感**，默认 **50% 透明**、**中等大小**；不显示数量徽标。
- 三档透明度分别对应约 30% / 50% / 70% 不透明度（高透明度更透，低透明度更实）。
- 左键点击打开剪贴板，并把 DSH 窗口带到前台。
- 按住拖动可离开 DSH，放到桌面任意位置；位置下次启动恢复。
- **右键菜单**：
  - 大小：大 / 中 / 小
  - 透明度：高透明度 / 中透明度 / 低透明度
  - 打开剪贴板 / 隐藏悬浮球
- 页面上方有 **悬浮球** 开关（在「录入方式」上方），可以随时显示或隐藏。
- 悬浮球随 DSH 进程启动/退出，不显示任务栏图标；DSH 关闭后不会残留。
- 非 Windows 平台或桌面悬浮球启动失败时，降级为页面内右下角的同款牛皮纸悬浮球；页面内版本只有打开/隐藏，没有右键大小和透明度菜单。

### 长文本与上限

- 列表默认显示 4 行预览；被裁切时出现 **展开全文**。复制按钮始终复制全文，不会只复制预览。
- 单条文字上限 10 MB，单张截图上限 50 MB；超过会提示未保存，不会截断。
- 不限制条数，只受本机磁盘与 JSON 读写速度影响。

### 数据与隐私

- 数据文件：`$DSH_HOME/text-library/state.json`（Windows 默认 `C:\Users\<你>\.dsh\text-library\state.json`）。
- 截图目录：`$DSH_HOME/text-library/images`，可在页面里修改。
- 悬浮球的位置和外观偏好：`$DSH_HOME/text-library/orb-position.json`、`orb-appearance.json`。
- 内容只在本机保存；不会进入对话、发送给模型或上传网络。
- 卸载插件不会自动删除状态文件和截图文件；需要彻底清除时手动删除状态文件与截图目录。

## 插件市场收录 / 发布

这个仓库目前是 GitHub 源码分发形态；想让它被更多用户看见，推荐按下面的顺序做：

1. **把代码推到 GitHub**，确认 `icon.svg`、`README.md`、`screenshots.json` 和 `docs/` 一起提交，并给仓库加上 `dsh-plugin` topic。
2. **准备公开包名（可选但推荐）**：当前 `package.json` 的 `name` 是 `@local/dsh-text-library`，且 `private: true`。如果要发布到 npm，请改成公开包名；`dsh-clipboard` 与 `dsh-clipboard-history` 已被其他插件占用，建议用 `@wwdok/dsh-clipboard`（需要 npm scope）或 `dsh-clipboard-wwdok`，并同步修改三处：
   - `package.json` 的 `name`，去掉 `private`；
   - `cordis.patch.yml` 中 `name` 引用的包名；
   - `client.js` 顶部 `load({ id: ... })` 的工厂 id（必须和包名一致）。
3. **发布元数据已就绪**：`package.json` 的 `repository`、`homepage`、`bugs` 已指向 `https://github.com/wwdok/DSH_clipboard`，`engines.dsh` 已声明为 `>=0.2.2-rc.5`。如果 fork 到别的仓库，同步改这三项即可。
4. **准备截图**：仓库根目录的 `screenshots.json` 已列出 `docs/assets/` 里的三张 PNG 示意图，市场详情页会自动读取。
5. **发布 npm**：`npm publish --access public`。如果仍以 GitHub 源码分发，可以直接进入下一步；只是安装速度会更慢，也可能需要用户允许构建脚本。
6. **提交到社区插件目录**：去 [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin) 提 PR，在 `data/plugins/<owner>__<repo>.yml` 添加一条本插件的 YAML（包含仓库 URL、分类和中英文描述）。**不要手改插件的 README 列表**，CI 会重新生成；具体字段看他们的 [发布指南](https://dshmarket.com/guides/publish-a-plugin/)。
7. **等待市场收录**：dshmarket 直接读取 awesome-dsh-plugin 列表；上架后，`dshmarket.com` 与 `awesome-dsh-plugin.com` 也会自动出现条目，通常一天内生效。不要向 dshmarket 仓库直接提插件条目。
8. 用户在 **插件 → 添加插件** 安装 `dshmarket` 后，在 **插件市场** 搜索「剪贴板」即可一键安装。

> 收录不等于背书：插件会读取系统剪贴板，请在 README 和插件详情里如实说明权限与数据目录。

## 项目结构

- `index.js`：Host 路由、每日清空定时器、剪贴板监听进程、桌面悬浮球进程生命周期。
- `store.js`：本地状态、去重、编辑、截图元数据与文件清理、收藏、设置、清空与持久化。
- `watcher.js`：Windows 隐藏 PowerShell 监听脚本（文字行协议、截图 PNG/缩略图、父进程存活检查）。
- `orb.js`：Windows 独立置顶 WPF 悬浮球（牛皮纸外观、大小/透明度菜单、位置记忆）。
- `client.js`：左侧栏入口、主页面、就地编辑、截图预览、悬浮球、设置、搜索、收藏、复制/删除交互。
- `locale/`：插件管理页的中英文标题与说明。
- `docs/assets/`：README 示意插图和市场详情截图。
- `screenshots.json`：dshmarket 详情页的截图清单。

## 开发与测试

```sh
npm run check
# 等价于对 index.js / client.js / store.js / watcher.js / orb.js 逐个 node --check
```

当前在 DSH `0.2.2-rc.5`（Windows Desktop）上开发和测试。源码直接放在 profile 的本地目录中安装后，修改文件可以通过插件管理器的重载/启停生效；不同版本的 DSH 可能调整插件 API。

## License

MIT。见 [LICENSE](LICENSE)。

如果这个插件帮你少翻了几次剪贴板，欢迎给 [wwdok/DSH_clipboard](https://github.com/wwdok/DSH_clipboard) 点个 **Star** ⭐，也欢迎提交 Issue 或 PR 一起把它做得更好。

---

### English quick start

Clipboard is a local DSH plugin for text and screenshots. It keeps unlimited items from the current day, lets you edit text in place as a draft, saves clipboard screenshots as PNG with thumbnails, keeps favorites across daily clearing, and adds a paper-styled Windows desktop orb you can drag outside DSH and resize / change opacity from its right-click menu.

Install from DSH **Plugins → Add plugin** using the absolute path to the `dsh-text-library` package directory. Full capture and the desktop orb are Windows-only; macOS and Linux currently get the page UI, manual text input, editing, favorites, and daily clearing.
