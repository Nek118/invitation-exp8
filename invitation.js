/* 实验八：Canvas 基础与 DOM 事件——邀请函 */
(function () {
  'use strict';

  var W = 540;
  var H = 960;
  var DPR = 2;

  var canvas = document.querySelector('#scene');
  var ctx = canvas.getContext('2d');

  canvas.width = W * DPR;
  canvas.height = H * DPR;

  /* 版面常量：与实验要求的图层顺序一一对应 */
  var CARD_X = 36;
  var CARD_W = 468;
  var AGENDA_Y = 524;
  var AGENDA_GAP = 34;

  var GUESTS = [
    { name: '陈知远', role: '算法工程师', initial: '陈', colors: ['#6366f1', '#a855f7'] },
    { name: '林思齐', role: '前端架构师', initial: '林', colors: ['#06b6d4', '#2563eb'] },
    { name: '苏婉宁', role: '产品设计师', initial: '苏', colors: ['#f472b6', '#fb923c'] },
    { name: '周明澈', role: '移动端负责人', initial: '周', colors: ['#34d399', '#0ea5e9'] }
  ];

  var AGENDA = [
    { time: '09:00', title: '开幕致辞', place: '主会场', dashed: false },
    { time: '10:30', title: '主题分享', place: '报告厅', dashed: false },
    { time: '12:00', title: '午休', place: '用餐时间', dashed: true },
    { time: '13:30', title: '实践工坊', place: '创客空间', dashed: false }
  ];

  var STEPS = [
    {
      no: '5.1',
      name: '介绍',
      title: '画布初始化与渐变背景',
      desc: '按 2 倍屏创建 1080×1920 的位图画布，再通过 setTransform 把坐标系缩放回 540×960 逻辑尺寸；背景用线性渐变叠三团径向柔光铺满整页。',
      apis: ['getContext("2d")', 'setTransform()', 'createLinearGradient()', 'createRadialGradient()', 'fillRect()'],
      code: [
        'const ctx = canvas.getContext(\'2d\');',
        'ctx.setTransform(DPR, 0, 0, DPR, 0, 0);',
        'const bg = ctx.createLinearGradient(0, 0, 0, H);',
        'bg.addColorStop(0, \'#0f1238\');',
        'bg.addColorStop(1, \'#3a2377\');',
        'ctx.fillStyle = bg;',
        'ctx.fillRect(0, 0, W, H);'
      ].join('\n'),
      pitfall: 'canvas 的 width/height 属性是位图像素尺寸，CSS 宽高只是显示大小；两者不一致时必须用 setTransform 缩放坐标系，否则按 540×960 设置的逻辑坐标会画偏。'
    },
    {
      no: '5.2',
      name: '坐标系',
      title: '坐标系与参考网格',
      desc: 'Canvas 默认原点在左上角，x 向右、y 向下。以 54px 为间距绘制网格与边缘刻度，并用虚线把目标点投影到两条坐标轴上。',
      apis: ['beginPath()', 'moveTo()', 'lineTo()', 'stroke()', 'setLineDash()'],
      code: [
        'ctx.beginPath();',
        'for (let x = 54; x < W; x += 54) {',
        '  ctx.moveTo(x + 0.5, 0);',
        '  ctx.lineTo(x + 0.5, H);',
        '}',
        'ctx.strokeStyle = \'rgba(255,255,255,.055)\';',
        'ctx.stroke();'
      ].join('\n'),
      pitfall: '网格线放在 x + 0.5 处是为了对齐半像素，避免 1px 线条发虚；虚线画完要立刻用 setLineDash([]) 恢复实线。'
    },
    {
      no: '5.3.1',
      name: '直线',
      title: '装饰线、分割线与时间轴',
      desc: '用 moveTo/lineTo 画标题两侧装饰线、三张卡片的标题分割线和 4 段议程时间轴；午休段通过 setLineDash([4, 5]) 画成虚线。',
      apis: ['moveTo()', 'lineTo()', 'setLineDash()', 'stroke()'],
      code: [
        'ctx.beginPath();',
        'ctx.moveTo(66, 600);',
        'ctx.lineTo(66, 618);',
        'ctx.setLineDash([4, 5]);',
        'ctx.strokeStyle = \'rgba(165,180,252,.6)\';',
        'ctx.stroke();',
        'ctx.setLineDash([]);'
      ].join('\n'),
      pitfall: 'setLineDash 会一直影响后续描边，画完虚线必须恢复实线；时间轴每段线从圆点下方 8px 开始，避免压住圆点。'
    },
    {
      no: '5.3.2',
      name: '矩形',
      title: '毛玻璃卡片与胶囊按钮',
      desc: '用 roundRect 绘制 3 个信息块、3 张毛玻璃大卡片、4 张嘉宾小卡、顶部与卡片内的胶囊标签，以及底部 RSVP 渐变胶囊按钮。',
      apis: ['roundRect()', 'fill()', 'createLinearGradient()', 'save()', 'restore()'],
      code: [
        'ctx.beginPath();',
        'ctx.roundRect(36, 470, 468, 192, 22);',
        'ctx.fillStyle = \'rgba(255,255,255,.10)\';',
        'ctx.fill();'
      ].join('\n'),
      pitfall: 'roundRect 的参数依次是 x、y、宽、高、圆角半径；阴影和渐变用完后要用 save()/restore() 还原，半透明填充才能有毛玻璃的层次感。'
    },
    {
      no: '5.3.3',
      name: '弧形',
      title: '光环、圆点与线性图标',
      desc: '用 arc 画标题后的同心光环、时间轴圆点和 4 个渐变圆形头像，并在信息块里绘制日历、时钟、定位三个线性图标。',
      apis: ['arc()', 'fill()', 'stroke()', 'createLinearGradient()'],
      code: [
        'ctx.beginPath();',
        'ctx.arc(66, 592, 7, 0, Math.PI * 2);',
        'ctx.fillStyle = \'#c7d2fe\';',
        'ctx.fill();'
      ].join('\n'),
      pitfall: 'arc 的角度单位是弧度，整圆写 Math.PI * 2；同心光环要放在标题后面、文字前面绘制，否则会盖住标题文字。'
    },
    {
      no: '5.3.4',
      name: '文本',
      title: '渐变标题与多色文字',
      desc: '用 fillText 绘制渐变主标题、中文标题、主题行、议程、嘉宾与 RSVP 文案；用 measureText 计算各段文字宽度，让多色文字保持整体居中。',
      apis: ['fillText()', 'measureText()', 'textAlign', 'textBaseline'],
      code: [
        'ctx.font = \'800 60px "Microsoft YaHei"\';',
        'ctx.textAlign = \'center\';',
        'ctx.textBaseline = \'middle\';',
        'ctx.fillText(\'邀请函\', W / 2, 144);'
      ].join('\n'),
      pitfall: 'fillText 的 y 默认是文字基线而不是中心，居中排版要先把 textBaseline 设为 "middle"；渐变文字要先创建渐变再赋给 fillStyle。'
    },
    {
      no: '5.3.5',
      name: '图像',
      title: '离屏头像与颗粒纹理',
      desc: '用离屏 canvas 生成 4 个带渐变底和姓氏的头像小图，通过 save/beginPath/arc/clip 裁成圆形后再 drawImage 画入；再生成 72×72 颗粒图并用 createPattern 平铺整页。',
      apis: ['createElement("canvas")', 'clip()', 'drawImage()', 'createPattern()', 'globalAlpha'],
      code: [
        'const pattern = ctx.createPattern(grain, \'repeat\');',
        'ctx.globalAlpha = 0.35;',
        'ctx.fillStyle = pattern;',
        'ctx.fillRect(0, 0, W, H);',
        'ctx.globalAlpha = 1;'
      ].join('\n'),
      pitfall: 'clip 只对当前路径生效，裁剪前必须先 beginPath()+arc()，并用 save()/restore() 包住；用完 pattern 记得把 globalAlpha 恢复成 1。'
    }
  ];

  var INTRO = {
    badge: '准备就绪',
    title: '开始绘制',
    desc: '这是一个用 Canvas 分步绘制的活动邀请函。点击左侧任一环节，或使用画布下方的按钮与键盘 ← / →，从第 1 步开始逐层叠加。',
    apis: ['getContext("2d")', 'addEventListener()'],
    code: [
      '// 点击步骤按钮，读取 data-step',
      'goStep(Number(btn.dataset.step));'
    ].join('\n'),
    pitfall: 'Canvas 是位图，没有“删除某个图形”的 API；切换步骤时只能先 clearRect 清屏，再把第 1 步到目标步的图层按顺序重画一遍。'
  };

  /* ---------- 绘图工具 ---------- */

  function fillRoundRect(x, y, w, h, r, fill, stroke, lineWidth) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth || 1;
      ctx.stroke();
    }
  }

  function drawCenteredParts(parts, cy) {
    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    var total = 0;
    parts.forEach(function (p) {
      total += ctx.measureText(p.text).width;
    });
    var x = W / 2 - total / 2;
    parts.forEach(function (p) {
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, x, cy);
      x += ctx.measureText(p.text).width;
    });
    ctx.restore();
  }

  function iconStroke() {
    ctx.strokeStyle = '#c7d2fe';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }

  function drawCalendarIcon(cx, cy) {
    ctx.save();
    iconStroke();
    ctx.beginPath();
    ctx.roundRect(cx - 10, cy - 8, 20, 18, 4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy - 2);
    ctx.lineTo(cx + 10, cy - 2);
    ctx.stroke();
    [-5, 5].forEach(function (dx) {
      ctx.beginPath();
      ctx.arc(cx + dx, cy - 10, 1.8, 0, Math.PI * 2);
      ctx.fillStyle = '#c7d2fe';
      ctx.fill();
    });
    ctx.beginPath();
    ctx.arc(cx, cy + 3, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawClockIcon(cx, cy) {
    ctx.save();
    iconStroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 9.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy - 5);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + 4, cy + 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 1.4, 0, Math.PI * 2);
    ctx.fillStyle = '#c7d2fe';
    ctx.fill();
    ctx.restore();
  }

  function drawPinIcon(cx, cy) {
    ctx.save();
    ctx.fillStyle = '#c7d2fe';
    ctx.beginPath();
    ctx.arc(cx, cy - 2.5, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 4.8, cy + 2);
    ctx.lineTo(cx + 4.8, cy + 2);
    ctx.lineTo(cx, cy + 10.5);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy - 2.5, 2.4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(20,20,64,.9)';
    ctx.fill();
    ctx.restore();
  }

  /* ---------- 7 个绘制函数 ---------- */

  function drawBackground() {
    ctx.save();
    var base = ctx.createLinearGradient(0, 0, 0, H);
    base.addColorStop(0, '#0f1238');
    base.addColorStop(0.55, '#1d1a55');
    base.addColorStop(1, '#3a2377');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, W, H);

    var glows = [
      [110, 96, 330, 'rgba(99,102,241,.40)'],
      [470, 790, 380, 'rgba(217,70,239,.28)'],
      [430, 150, 240, 'rgba(34,211,238,.16)']
    ];

    glows.forEach(function (g) {
      var radial = ctx.createRadialGradient(g[0], g[1], 0, g[0], g[1], g[2]);
      radial.addColorStop(0, g[3]);
      radial.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = radial;
      ctx.fillRect(0, 0, W, H);
    });
    ctx.restore();
  }

  function drawCoordinateGuide() {
    ctx.save();

    ctx.beginPath();
    for (var x = 54; x < W; x += 54) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, H);
    }
    for (var y = 54; y < H; y += 54) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(W, y + 0.5);
    }
    ctx.strokeStyle = 'rgba(255,255,255,.055)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    for (var tx = 54; tx < W; tx += 54) {
      ctx.moveTo(tx + 0.5, 0);
      ctx.lineTo(tx + 0.5, 7);
    }
    for (var ty = 54; ty < H; ty += 54) {
      ctx.moveTo(0, ty + 0.5);
      ctx.lineTo(7, ty + 0.5);
    }
    ctx.strokeStyle = 'rgba(255,255,255,.2)';
    ctx.stroke();

    /* 目标点 (66, 524) 的虚线投影，后续会被卡片图层盖住 */
    var targetX = 66;
    var targetY = AGENDA_Y;
    ctx.beginPath();
    ctx.setLineDash([5, 5]);
    ctx.moveTo(targetX, targetY);
    ctx.lineTo(targetX, 0);
    ctx.moveTo(targetX, targetY);
    ctx.lineTo(0, targetY);
    ctx.strokeStyle = 'rgba(199,210,254,.30)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.arc(targetX, targetY, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(199,210,254,.55)';
    ctx.fill();

    ctx.font = '400 10px "Microsoft YaHei", "PingFang SC", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(199,210,254,.8)';
    ctx.fillText('目标点 (66, 524)', targetX + 9, targetY - 10);
    ctx.restore();
  }

  function drawLineLayer() {
    ctx.save();
    ctx.lineCap = 'round';

    /* 主题装饰线 */
    ctx.beginPath();
    ctx.moveTo(110, 76);
    ctx.lineTo(170, 76);
    ctx.moveTo(370, 76);
    ctx.lineTo(430, 76);
    ctx.strokeStyle = 'rgba(199,210,254,.42)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    /* 三张卡片的标题分割线 */
    ctx.beginPath();
    ctx.moveTo(160, 392);
    ctx.lineTo(484, 392);
    ctx.moveTo(160, 498);
    ctx.lineTo(484, 498);
    ctx.moveTo(160, 704);
    ctx.lineTo(484, 704);
    ctx.strokeStyle = 'rgba(255,255,255,.10)';
    ctx.lineWidth = 1;
    ctx.stroke();

    /* 时间轴 4 段线，午休段用虚线 */
    AGENDA.forEach(function (row, i) {
      var y = AGENDA_Y + i * AGENDA_GAP;
      var end = i === AGENDA.length - 1 ? y + 24 : y + 26;
      ctx.beginPath();
      ctx.setLineDash(row.dashed ? [4, 5] : []);
      ctx.moveTo(66, y + 8);
      ctx.lineTo(66, end);
      ctx.strokeStyle = row.dashed ? 'rgba(165,180,252,.45)' : 'rgba(165,180,252,.62)';
      ctx.lineWidth = 2;
      ctx.stroke();
    });
    ctx.setLineDash([]);
    ctx.restore();
  }

  function drawRectLayer() {
    ctx.save();

    /* 顶部胶囊标签 */
    fillRoundRect(186, 62, 168, 28, 14, 'rgba(255,255,255,.08)', 'rgba(199,210,254,.32)', 1);

    /* 3 个信息块 */
    [36, 196, 356].forEach(function (x) {
      fillRoundRect(x, 262, 148, 86, 18, 'rgba(255,255,255,.09)', 'rgba(255,255,255,.14)', 1);
    });

    /* 3 张毛玻璃大卡片 */
    var cards = [
      [CARD_X, 364, CARD_W, 92, 22],
      [CARD_X, 470, CARD_W, 192, 22],
      [CARD_X, 676, CARD_W, 148, 22]
    ];
    cards.forEach(function (c) {
      ctx.save();
      var g = ctx.createLinearGradient(0, c[1], 0, c[1] + c[3]);
      g.addColorStop(0, 'rgba(255,255,255,.13)');
      g.addColorStop(1, 'rgba(255,255,255,.055)');
      ctx.beginPath();
      ctx.roundRect(c[0], c[1], c[2], c[3], c[4]);
      ctx.shadowColor = 'rgba(8,6,30,.30)';
      ctx.shadowBlur = 22;
      ctx.shadowOffsetY = 10;
      ctx.fillStyle = g;
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.strokeStyle = 'rgba(255,255,255,.16)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    });

    /* 卡片内的胶囊标签底 */
    fillRoundRect(56, 380, 96, 24, 12, 'rgba(165,180,252,.20)', 'rgba(165,180,252,.34)', 1);
    fillRoundRect(56, 486, 96, 24, 12, 'rgba(165,180,252,.20)', 'rgba(165,180,252,.34)', 1);
    fillRoundRect(56, 692, 96, 24, 12, 'rgba(165,180,252,.20)', 'rgba(165,180,252,.34)', 1);

    /* 4 张嘉宾小卡 */
    for (var i = 0; i < GUESTS.length; i++) {
      fillRoundRect(48 + i * 113, 722, 105, 90, 14, 'rgba(255,255,255,.075)', 'rgba(255,255,255,.13)', 1);
    }

    /* RSVP 渐变胶囊按钮 */
    ctx.save();
    var btn = ctx.createLinearGradient(160, 0, 380, 0);
    btn.addColorStop(0, '#6366f1');
    btn.addColorStop(1, '#a855f7');
    ctx.beginPath();
    ctx.roundRect(160, 848, 220, 54, 27);
    ctx.shadowColor = 'rgba(99,102,241,.55)';
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = btn;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.strokeStyle = 'rgba(255,255,255,.28)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  function drawArcLayer() {
    ctx.save();

    /* 标题后的同心光环 */
    [[84, '.14'], [124, '.10'], [164, '.07']].forEach(function (r) {
      ctx.beginPath();
      ctx.arc(270, 112, r[0], 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(199,210,254,' + r[1] + ')';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    });

    /* 时间轴圆点 */
    AGENDA.forEach(function (row, i) {
      var y = AGENDA_Y + i * AGENDA_GAP;
      ctx.beginPath();
      ctx.arc(66, y, 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(165,180,252,.14)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(66, y, 6.5, 0, Math.PI * 2);
      ctx.fillStyle = row.dashed ? '#fcd34d' : '#c7d2fe';
      ctx.fill();
    });

    /* 4 个渐变圆形头像 */
    GUESTS.forEach(function (g, i) {
      var cx = 48 + i * 113 + 52.5;
      var cy = 752;
      var gradient = ctx.createLinearGradient(cx - 22, cy - 22, cx + 22, cy + 22);
      gradient.addColorStop(0, g.colors[0]);
      gradient.addColorStop(1, g.colors[1]);
      ctx.beginPath();
      ctx.arc(cx, cy, 22, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy, 21, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,.30)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    });

    /* 日历 / 时钟 / 定位图标 */
    var iconCenters = [36 + 32, 196 + 32, 356 + 32];
    var iconY = 262 + 43;
    drawCalendarIcon(iconCenters[0], iconY);
    drawClockIcon(iconCenters[1], iconY);
    drawPinIcon(iconCenters[2], iconY);

    ctx.restore();
  }

  function drawTextLayer() {
    ctx.save();

    /* 顶部胶囊文字 */
    ctx.font = '600 11px "Times New Roman", "Microsoft YaHei", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(224,231,255,.9)';
    ctx.fillText('INVITATION · 2026', W / 2, 76);

    /* 渐变主标题 */
    ctx.save();
    var titleGradient = ctx.createLinearGradient(0, 112, 0, 178);
    titleGradient.addColorStop(0, '#ffffff');
    titleGradient.addColorStop(0.55, '#e0e7ff');
    titleGradient.addColorStop(1, '#a5b4fc');
    ctx.font = '800 60px "Microsoft YaHei", "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(99,102,241,.45)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = titleGradient;
    ctx.fillText('邀请函', W / 2, 144);
    ctx.restore();

    /* 中文标题 */
    ctx.font = '700 22px "Microsoft YaHei", "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText('2026 移动互联网开发实践分享会', W / 2, 198);

    /* 主题行：多色文字整体居中 */
    ctx.font = '400 13px "Microsoft YaHei", "PingFang SC", sans-serif';
    drawCenteredParts([
      { text: '以代码连接世界', color: 'rgba(224,231,255,.78)' },
      { text: ' · ', color: '#a5b4fc' },
      { text: '用创意点亮未来', color: 'rgba(224,231,255,.78)' }
    ], 230);

    /* 3 个信息块文字 */
    var blocks = [
      { x: 36, label: '日期', value: '12月30日' },
      { x: 196, label: '时间', value: '09:00–16:30' },
      { x: 356, label: '地点', value: '图书馆报告厅' }
    ];
    blocks.forEach(function (b) {
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = '400 11px "Microsoft YaHei", "PingFang SC", sans-serif';
      ctx.fillStyle = 'rgba(224,231,255,.62)';
      ctx.fillText(b.label, b.x + 58, 295);
      ctx.font = '700 13px "Times New Roman", "Microsoft YaHei", serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(b.value, b.x + 58, 318);
    });

    /* 卡片胶囊标签文字 */
    ctx.font = '600 11px "Microsoft YaHei", "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#dbe3ff';
    ctx.fillText('关于活动', 104, 392);
    ctx.fillText('活动议程', 104, 498);
    ctx.fillText('分享嘉宾', 104, 704);

    /* 活动介绍正文 */
    ctx.font = '400 12.5px "Microsoft YaHei", "PingFang SC", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(238,242,255,.82)';
    ctx.fillText('一次面向全校开发者的技术分享与实战交流，', 56, 418);
    ctx.fillText('从创意到上线，一起探索移动互联网的更多可能。', 56, 440);

    /* 议程文字 */
    AGENDA.forEach(function (row, i) {
      var y = AGENDA_Y + i * AGENDA_GAP;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = '600 12px "Times New Roman", serif';
      ctx.fillStyle = '#c7d2fe';
      ctx.fillText(row.time, 84, y);
      ctx.font = '700 14px "Microsoft YaHei", "PingFang SC", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(row.title, 144, y);
      ctx.textAlign = 'right';
      ctx.font = '400 11px "Microsoft YaHei", "PingFang SC", sans-serif';
      ctx.fillStyle = 'rgba(224,231,255,.55)';
      ctx.fillText(row.place, 484, y);
    });

    /* 嘉宾姓名与头衔 */
    GUESTS.forEach(function (g, i) {
      var cx = 48 + i * 113 + 52.5;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 13px "Microsoft YaHei", "PingFang SC", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(g.name, cx, 784);
      ctx.font = '400 10.5px "Microsoft YaHei", "PingFang SC", sans-serif';
      ctx.fillStyle = 'rgba(224,231,255,.65)';
      ctx.fillText(g.role, cx, 800);
    });

    /* RSVP 多色文字 */
    ctx.font = '700 15px "Microsoft YaHei", "PingFang SC", sans-serif';
    drawCenteredParts([
      { text: '立即报名', color: '#ffffff' },
      { text: ' · RSVP', color: 'rgba(224,231,255,.86)' }
    ], 875);

    /* 页脚 */
    ctx.font = '400 11px "Microsoft YaHei", "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(224,231,255,.55)';
    ctx.fillText('期待与你相见', W / 2, 932);

    ctx.restore();
  }

  var avatarCache = [];
  var grainCanvas = null;

  function createAvatar(g) {
    var size = 96;
    var off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    var c = off.getContext('2d');

    var bg = c.createLinearGradient(0, 0, size, size);
    bg.addColorStop(0, g.colors[0]);
    bg.addColorStop(1, g.colors[1]);
    c.fillStyle = bg;
    c.fillRect(0, 0, size, size);

    var hi = c.createRadialGradient(size * 0.28, size * 0.22, 0, size * 0.28, size * 0.22, size * 0.7);
    hi.addColorStop(0, 'rgba(255,255,255,.45)');
    hi.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = hi;
    c.fillRect(0, 0, size, size);

    c.font = '700 42px "Microsoft YaHei", "PingFang SC", sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = 'rgba(255,255,255,.95)';
    c.fillText(g.initial, size / 2, size / 2 + 3);
    return off;
  }

  function createGrainCanvas() {
    var size = 72;
    var off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    var c = off.getContext('2d');
    var image = c.createImageData(size, size);
    var data = image.data;
    for (var i = 0; i < data.length; i += 4) {
      var v = Math.floor(Math.random() * 255);
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
      data[i + 3] = Math.floor(Math.random() * 70);
    }
    c.putImageData(image, 0, 0);
    return off;
  }

  function drawImageLayer() {
    ctx.save();

    /* 嘉宾头像：离屏生成 → 圆形裁剪 → drawImage */
    GUESTS.forEach(function (g, i) {
      var cx = 48 + i * 113 + 52.5;
      var cy = 752;
      if (!avatarCache[i]) {
        avatarCache[i] = createAvatar(g);
      }
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, 22, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(avatarCache[i], cx - 22, cy - 22, 44, 44);
      ctx.restore();

      ctx.beginPath();
      ctx.arc(cx, cy, 21, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,.45)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    });

    /* 颗粒纹理：离屏小图 + createPattern 平铺 */
    if (!grainCanvas) {
      grainCanvas = createGrainCanvas();
    }
    var pattern = ctx.createPattern(grainCanvas, 'repeat');
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  /* ---------- 步骤渲染 ---------- */

  function renderScene(step) {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    ctx.setLineDash([]);
    ctx.clearRect(0, 0, W, H);

    if (step >= 1) drawBackground();
    if (step >= 2) drawCoordinateGuide();
    if (step >= 3) drawLineLayer();
    if (step >= 4) drawRectLayer();
    if (step >= 5) drawArcLayer();
    if (step >= 6) drawTextLayer();
    if (step >= 7) drawImageLayer();
  }

  /* ---------- DOM 与事件 ---------- */

  var stepButtons = Array.prototype.slice.call(document.querySelectorAll('.step-btn'));
  var prevBtn = document.querySelector('#prevBtn');
  var nextBtn = document.querySelector('#nextBtn');
  var allBtn = document.querySelector('#allBtn');
  var clearBtn = document.querySelector('#clearBtn');
  var stepStatus = document.querySelector('#stepStatus');
  var infoBadge = document.querySelector('#infoBadge');
  var infoCount = document.querySelector('#infoCount');
  var infoTitle = document.querySelector('#infoTitle');
  var infoDesc = document.querySelector('#infoDesc');
  var apiTags = document.querySelector('#apiTags');
  var codeBlock = document.querySelector('#codeBlock');
  var pitfallText = document.querySelector('#pitfallText');

  var currentStep = 0;

  function updatePanel() {
    var info = currentStep === 0 ? INTRO : STEPS[currentStep - 1];

    infoBadge.textContent = info.badge || (info.no + ' ' + info.name);
    infoCount.textContent = currentStep + ' / ' + STEPS.length;
    infoTitle.textContent = info.title;
    infoDesc.textContent = info.desc;

    apiTags.replaceChildren();
    info.apis.forEach(function (api) {
      var tag = document.createElement('span');
      tag.className = 'api-tag';
      tag.textContent = api;
      apiTags.appendChild(tag);
    });

    codeBlock.textContent = info.code;
    pitfallText.textContent = info.pitfall;
  }

  function updateControls() {
    stepButtons.forEach(function (btn) {
      var n = Number(btn.dataset.step);
      var active = n === currentStep;
      btn.classList.toggle('is-active', active);
      btn.classList.toggle('is-done', n < currentStep);
      if (active) {
        btn.setAttribute('aria-current', 'step');
      } else {
        btn.removeAttribute('aria-current');
      }
    });

    prevBtn.disabled = currentStep <= 1;
    nextBtn.disabled = currentStep >= STEPS.length;
    allBtn.disabled = currentStep >= STEPS.length;

    /* 窄屏下步骤按钮横向滚动，把当前步骤按钮滚到可见位置 */
    var activeBtn = document.querySelector('.step-btn.is-active');
    if (activeBtn && activeBtn.scrollIntoView) {
      activeBtn.scrollIntoView({ block: 'nearest', inline: 'center' });
    }

    if (currentStep === 0) {
      stepStatus.textContent = '当前步骤：尚未开始';
    } else {
      var info = STEPS[currentStep - 1];
      stepStatus.textContent = '当前步骤：' + info.no + ' ' + info.name;
    }
  }

  function goStep(step) {
    var next = Math.max(0, Math.min(STEPS.length, Number(step) || 0));
    currentStep = next;
    renderScene(currentStep);
    updateControls();
    updatePanel();
  }

  function goPrev() {
    if (currentStep > 1) goStep(currentStep - 1);
  }

  function goNext() {
    if (currentStep < STEPS.length) goStep(currentStep + 1);
  }

  stepButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      goStep(Number(btn.dataset.step));
    });
  });

  prevBtn.addEventListener('click', goPrev);
  nextBtn.addEventListener('click', goNext);
  allBtn.addEventListener('click', function () {
    goStep(STEPS.length);
  });
  clearBtn.addEventListener('click', function () {
    goStep(0);
  });

  /* 键盘方向键：← 上一步，→ 下一步，与按钮保持一致的边界控制 */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    }
  });

  goStep(0);
})();
