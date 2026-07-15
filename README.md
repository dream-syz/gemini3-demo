# 3D Hand Particle System

一个基于 **Three.js** 和 **MediaPipe 手势识别** 的交互式 3D 粒子特效 Demo。通过摄像头实时追踪手部动作,用手势与上万个粒子进行互动,粒子可在多种形状之间平滑变换。

## ✨ 功能特性

- 🖐️ **实时手势追踪** — 使用 [@mediapipe/tasks-vision](https://www.npmjs.com/package/@mediapipe/tasks-vision) 通过摄像头识别手部关键点
- 🌌 **粒子系统** — 基于 Three.js 渲染 15,000+ 粒子,支持形状变形(morphing)
- 🎨 **可视化调节面板** — 通过 lil-gui 实时调整粒子数量、大小、颜色、形状和交互强度
- 🖥️ **全屏模式** — 一键切换全屏体验

## 🛠️ 技术栈

| 技术 | 用途 |
| --- | --- |
| [Three.js](https://threejs.org/) | 3D 渲染与粒子系统 |
| [MediaPipe Tasks Vision](https://developers.google.com/mediapipe) | 手部关键点检测 |
| [lil-gui](https://lil-gui.georgealways.com/) | 调试控制面板 |
| [Vite](https://vitejs.dev/) | 开发服务器与构建工具 |

## 🚀 快速开始

### 环境要求

- Node.js 18+
- 支持 WebGL 的现代浏览器
- 摄像头(用于手势追踪)

### 安装与运行

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 或使用启动脚本
./start.sh
```

启动后在浏览器中打开 [http://localhost:5173](http://localhost:5173),允许摄像头权限即可体验。

### 停止服务

```bash
./stop.sh
```

### 构建生产版本

```bash
npm run build      # 构建到 dist/
npm run preview    # 本地预览构建产物
```

## 📁 项目结构

```
gemini3-demo/
├── index.html          # 页面入口
├── src/
│   ├── main.js         # 应用主逻辑(场景、粒子、GUI 初始化)
│   ├── shapes.js       # 粒子形状生成(心形、文字等)
│   ├── tracker.js      # MediaPipe 手势追踪封装
│   └── style.css       # 样式
├── start.sh            # 启动脚本
└── stop.sh             # 停止脚本
```

## 📄 License

MIT
