# PDF.js UMD Converter

这个项目可以自动下载指定版本的PDF.js，并将其.mjs文件转换为UMD格式的.js文件，方便在各种环境中使用。

## 功能特性

- 🚀 支持指定版本下载PDF.js
- 📦 自动将.mjs转换为UMD格式
- 📁 按版本管理产物，存储在dist目录
- 🧹 自动清理临时文件
- 📊 版本信息追踪

## 安装依赖

```bash
npm install
```

## 使用方法

### 构建指定版本

```bash
# 构建PDF.js v3.11.174
npm run build 3.11.174
```

### 查看可用版本

```bash
node scripts/version-manager.js list
```

### 查看版本信息

```bash
node scripts/version-manager.js info 3.11.174
```

### 删除指定版本

```bash
node scripts/version-manager.js remove 3.11.174
```

### 清理所有文件

```bash
npm run clean
```

## 目录结构

```
pdfjs-umd/
├── dist/                    # 按版本存储的最终产物
│   └── 3.11.174/
│       ├── pdf.umd.js
│       ├── pdf.umd.js.map
│       ├── pdf.worker.umd.js
│       ├── pdf.worker.umd.js.map
│       └── version.json
├── scripts/                 # 构建脚本
│   ├── build.js            # 主构建脚本
│   ├── download.js         # 下载脚本
│   ├── extract.js          # 解压脚本
│   └── version-manager.js  # 版本管理
├── temp/                   # 临时文件（自动清理）
└── build/                  # 构建输出（临时）
```

## 构建流程

1. **下载**: 从GitHub下载指定版本的PDF.js发布包
2. **解压**: 提取.mjs文件
3. **转换**: 使用Rollup将.mjs转换为UMD格式
4. **存储**: 将产物按版本存储到dist目录
5. **清理**: 删除临时文件

## 使用生成的文件

转换后的文件可以直接在浏览器中使用：

```html
<script src="dist/3.11.174/pdf.umd.js"></script>
<script src="dist/3.11.174/pdf.worker.umd.js"></script>

<script>
// 使用PDF.js
pdfjsLib.getDocument('path/to/document.pdf').promise.then(function(pdf) {
  // 处理PDF文档
});
</script>
```

## 支持的PDF.js版本

理论上支持所有有GitHub Release的PDF.js版本。推荐使用稳定版本，如：
- 3.11.174
- 3.10.111
- 3.9.179

## 故障排除

1. **下载失败**: 检查网络连接和版本号是否正确
2. **构建失败**: 确保已安装所有依赖，检查PDF.js版本是否存在
3. **权限问题**: 确保对项目目录有写入权限

## 开发

如果需要修改构建逻辑：

- `rollup.config.dynamic.js`: Rollup配置
- `scripts/build.js`: 主构建逻辑
- `scripts/version-manager.js`: 版本管理逻辑