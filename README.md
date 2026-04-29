# 图片转 PDF 工具

一款简洁优雅的网页应用，可将多张本地图片批量合并为一个 PDF 文件。

## 功能特点

- **批量上传**: 支持一次选择多张图片
- **实时预览**: 所选图片即时显示在网格中
- **图片管理**: 可删除单张图片或清空全部
- **一键生成**: 将所有图片合并为单个 PDF
- **自动下载**: 生成后自动触发浏览器下载
- **响应式设计**: 完美适配电脑和手机浏览器
- **本地处理**: 所有处理在浏览器完成，保护隐私

## 使用方法

1. 打开 `index.html` 文件
2. 点击上传区域或拖拽图片到该区域
3. 支持的图片格式: JPG, PNG, GIF, WebP
4. 查看预览网格中的图片
5. 点击 "生成 PDF" 按钮
6. 等待处理完成，PDF 将自动下载

## 文件说明

```
jpgToPdf/
├── index.html   # 主页面
├── styles.css   # 样式表
├── app.js       # 应用逻辑
├── SPEC.md      # 项目规范
└── README.md    # 使用说明
```

## 技术栈

- HTML5 / CSS3
- Vanilla JavaScript (ES6+)
- jsPDF (PDF 生成)
- Google Fonts (Plus Jakarta Sans, Inter)

## 浏览器兼容性

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+
- iOS Safari 13+
- Chrome for Android

## 注意事项

- 单张图片大小限制: 10MB
- 所有处理在本地完成，不会上传到任何服务器
- 生成 PDF 尺寸为 A4
- 图片将按选择顺序排列

## 许可证

MIT License
