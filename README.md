# 番茄小园

一个带像素植物的中文番茄钟。下载 [番茄小园.html](./番茄小园.html) 后用浏览器打开即可离线使用，无需安装或注册。

![专注页示例](./docs/focus.png)

## 开始专注

1. 输入一项任务，按回车添加。点击任务名可以切换当前计时关联的任务。
2. 点击「开始专注」。默认专注 25 分钟，短休息 5 分钟，每 4 轮长休息 15 分钟。右上角的设置可以调整时长、每日目标、提示音和动画。
3. 每完成一轮专注或首次完成一项任务，当前植物长一格。集满四格即可收获。点花盆可从 16 种植物中选择，每种独立保留进度。
4. 进入「打卡」记录习惯或补记近七天的打卡。「统计」可查看近 7 天或 30 天的专注趋势、任务分布和记录。

数据保存在当前浏览器的本地存储中。建议固定使用同一浏览器和文件位置，清除浏览器数据可能导致记录丢失。刷新后可以恢复计时。需要到时提示音时，请保持页面打开。

<details>
<summary>查看 16 种植物</summary>

![植物图鉴](./docs/garden.png)

</details>

## 开发

修改 `src/` 中的页面模板、样式或脚本后，在项目根目录使用 Node.js 18 或更新版本运行下列命令。常规构建只用到 Node.js 内置模块。

```sh
node scripts/build.cjs
node scripts/build.cjs --check
```

第一条命令将脚本、样式和植物图集内嵌到根目录的 HTML。第二条命令验证成品与源码是否一致，不写入文件。

| 位置 | 内容 |
| --- | --- |
| `src/template.html`、`src/css/` | 页面结构和样式 |
| `src/js/timer.js`、`src/js/logic.js` | 时间计算、计时状态、本地存储与植物成长 |
| `src/js/home.js`、`src/js/flora.js` | 任务交互、花园与图集显示 |
| `src/js/habits.js`、`src/js/stats.js` | 打卡和统计视图 |
| `src/js/utils.js` | 图标、弹窗、提示音等共用工具 |
| `src/assets/plants.png` | 每行一种植物，每行 33 个生长阶段，每帧 80 × 80 像素 |

### 重新绘制植物（可选）

图集已随项目提供。修改 `scripts/art/` 下的植物绘制代码后才需要重新生成图集。生成脚本使用 Playwright 和 Chromium，不影响成品离线使用。

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node scripts/plants.cjs
node scripts/build.cjs
```

## 来源

计时、日期和专注记录逻辑改编自 [pythontryer/tomatoClock](https://github.com/pythontryer/tomatoClock)。[上游 MIT 许可及版权声明](./LICENSE.tomatoClock) 已保留，并内嵌在 HTML 成品中。
