# 实验八：Canvas 基础与 DOM 事件——邀请函

移动互联网开发课程实验八作品：一个可以**按步骤逐层绘制**的活动邀请函页面。
项目使用原生 HTML / CSS / JavaScript 实现，不依赖任何第三方库，也不需要构建工具。

## 功能

- 左侧 7 个步骤按钮，对应实验要求中的 7 个绘制环节：
  `5.1 介绍`、`5.2 坐标系`、`5.3.1 直线`、`5.3.2 矩形`、`5.3.3 弧形`、`5.3.4 文本`、`5.3.5 图像`。
- 中间 Canvas 逻辑尺寸 540 × 960，按 2 倍屏创建 1080 × 1920 位图，再通过
  `setTransform` 把坐标系缩放回逻辑尺寸。
- 每次切换步骤先 `clearRect` 清屏，再把第 1 步到目标步骤的图层按顺序重画一遍。
- 画布下方提供“上一步 / 下一步 / 全部绘制 / 清空重来”和当前步骤提示，
  也支持键盘 `←`、`→` 切换。
- 右侧说明面板会随步骤更新：讲解、涉及 API、关键代码与易错点。
- 窄屏下自动变为单栏堆叠布局，步骤按钮横向滚动，当前步骤自动滚入可见区域。

## 文件结构

```
invitation/
├── index.html             Pages 入口，自动跳转到 invitation.html
├── invitation.html        页面结构：三栏布局（步骤 / 画布 / 说明）
├── invitation.css         样式与响应式
├── invitation.js          绘图与交互脚本
├── .nojekyll              告诉 GitHub Pages 跳过 Jekyll 处理
├── screenshots/           效果截图
│   ├── preview.png        桌面端整体效果图
│   ├── step1-desktop.png ~ step7-desktop.png   各步骤截图
│   ├── step7-mobile.png   移动端截图
│   └── architecture.png   文件架构图
└── README.md
```

## 运行

直接用浏览器打开 `invitation.html` 即可，无需安装依赖、无需本地服务器。

如果想通过本地服务器访问，可以在项目目录执行任意静态服务器命令，
例如 `python -m http.server 8000`，然后访问 `http://localhost:8000/`。

## 部署

项目已发布到 GitHub Pages：

<https://nek118.github.io/invitation-exp8/invitation.html>

根地址 <https://nek118.github.io/invitation-exp8/> 通过 `index.html` 自动跳转到页面。

把仓库 Settings → Pages 的 Source 设置为 `main` 分支的根目录即可得到同样的访问地址。

## 实现要点

| 步骤 | 内容 | 主要 API |
| --- | --- | --- |
| 5.1 介绍 | 画布初始化、渐变背景与柔光 | `getContext`、`setTransform`、`createLinearGradient`、`createRadialGradient` |
| 5.2 坐标系 | 54px 网格、边缘刻度、目标点虚线投影 | `beginPath`、`moveTo`、`lineTo`、`stroke`、`setLineDash` |
| 5.3.1 直线 | 装饰线、卡片分割线、时间轴（午休段虚线） | `moveTo`、`lineTo`、`setLineDash` |
| 5.3.2 矩形 | 胶囊标签、信息块、毛玻璃卡片、按钮 | `roundRect`、`fill`、`createLinearGradient` |
| 5.3.3 弧形 | 同心光环、时间轴圆点、头像圆、线性图标 | `arc`、`fill`、`stroke` |
| 5.3.4 文本 | 渐变标题、多色主题行、议程、嘉宾、RSVP | `fillText`、`measureText` |
| 5.3.5 图像 | 离屏头像（裁剪成圆）、颗粒纹理（平铺） | `createElement("canvas")`、`clip`、`drawImage`、`createPattern` |

> 注：Canvas 是位图，没有“删除某个图形”的接口；因此步骤切换采用
> “清屏 + 按顺序重画”的方式实现逐层叠加。
