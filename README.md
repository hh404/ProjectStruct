# 🏢 团队结构管理系统

一个现代化的团队组织架构可视化工具，专为敏捷团队设计。支持多项目管理、自定义头像上传、A4打印优化，完美解决大型团队成员识别难题。

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

## ✨ 特色功能

🎯 **为什么选择这个工具？**
- 🖨️ **A4打印优化** - 完美适配单页彩色打印
- 👥 **多项目管理** - 轻松切换不同团队结构  
- 📸 **自定义头像** - 支持上传真实照片，告别难记的名字
- 💾 **纯文件存储** - 无需数据库，JSON文件轻松备份和分享
- 🌐 **跨平台支持** - Windows/Mac/Linux通用
- 🚀 **即开即用** - 无需安装，双击即可运行

## 🗂️ 项目结构

```
ProjectStruct/
├── index.html          # 主页面
├── styles.css          # 样式文件
├── script.js           # JavaScript逻辑
├── data.js             # 嵌入数据文件（兜底方案）
├── data/               # 数据存储目录
│   ├── projects.json   # 项目索引文件
│   └── projects/       # 项目数据文件夹
│       ├── project_default_001.json
│       ├── project_xxx_002.json
│       └── ...
└── README.md           # 说明文档
```

## 📁 数据存储说明

### 项目索引文件 (`data/projects.json`)
```json
{
  "version": "2.0",
  "lastUpdate": "2024-01-01T00:00:00.000Z",
  "currentProjectId": "project_default_001",
  "projects": {
    "project_default_001": {
      "id": "project_default_001",
      "name": "IT项目团队结构",
      "description": "默认团队项目",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "fileName": "project_default_001.json"
    }
  }
}
```

### 项目数据文件 (`data/projects/项目ID.json`)
每个项目的详细数据存储在独立的JSON文件中，包含：
- 项目基本信息
- 团队结构
- 成员数据

## 🚀 功能特性

### 多项目管理
- ✅ 项目切换和选择
- ✅ 新建项目
- ✅ 删除项目（保留至少一个）
- ✅ 项目信息编辑

### 团队成员管理
- ✅ 添加/编辑/删除成员
- ✅ 成员信息：姓名、职位、工号、头像
- ✅ 团队分类：领导层、工程、后端、移动、QA、DevOps

### 数据操作
- ✅ 文件系统存储
- ✅ 数据导入/导出
- ✅ 打印优化
- ✅ A4纸张适配

## 🚀 快速开始

### 方法一：直接使用（推荐）
```bash
# 1. 克隆项目
git clone https://github.com/yourusername/team-structure-manager.git
cd team-structure-manager

# 2. 启动HTTP服务器（支持数据保存）
python3 server.py

# 3. 打开浏览器
open http://localhost:8000
```

### 方法二：文件模式
```bash
# 直接双击 index.html 文件
# 注意：此模式下无法保存数据到文件，仅支持查看
```

## 📸 功能演示

### 团队结构展示
![团队结构图](https://via.placeholder.com/800x600/4CAF50/white?text=Team+Structure+Demo)

### 头像上传功能  
![头像上传](https://via.placeholder.com/400x300/2196F3/white?text=Avatar+Upload+Demo)

### 打印效果
![打印效果](https://via.placeholder.com/600x800/FF9800/white?text=Print+Layout+Demo)

## 💡 使用场景

- 🏢 **企业团队管理** - 快速了解团队成员和角色分工
- 📋 **项目汇报** - 生成专业的团队结构图用于演示
- 🖨️ **办公室张贴** - 打印后贴在显眼位置，方便新员工认识同事
- 📱 **远程协作** - 帮助远程团队成员快速识别同事
- 🎯 **敏捷开发** - 清晰展示Scrum团队的角色分配

## ⚠️ 重要说明

### 双重数据加载机制
系统采用智能的数据加载策略：

1. **优先HTTP加载**：✅ 如果通过HTTP服务器访问，会读取 `data/` 目录下的JSON文件
2. **嵌入数据兜底**：✅ 如果直接打开HTML文件，会使用 `data.js` 中的嵌入数据
3. **写入操作**：❌ 需要手动保存或后端支持

### 数据保存方式

#### 方式1：手动保存（推荐）
1. 使用"导出数据"功能下载JSON文件
2. 手动替换 `data/projects/` 目录下的对应文件
3. 更新 `data/projects.json` 索引文件

#### 方式2：后端支持
如需自动保存功能，可以添加简单的后端服务：

```javascript
// 示例：Node.js + Express
app.post('/api/save-project', (req, res) => {
    const { projectId, data } = req.body;
    fs.writeFileSync(`./data/projects/${projectId}.json`, JSON.stringify(data, null, 2));
    res.json({ success: true });
});
```

## 🖨️ 打印说明

### 优化特性
- A4纸张尺寸适配
- 彩色打印支持
- 自动隐藏编辑控件
- 防止分页断裂

### 打印步骤
1. 选择要打印的项目
2. 点击"打印"按钮或使用 Ctrl+P
3. 选择彩色打印获得最佳效果
4. 确保纸张设置为A4

## 📝 使用指南

### 基本操作
1. **查看项目**：直接打开 `index.html` 即可使用
2. **切换项目**：使用左上角的项目选择器
3. **编辑模式**：点击右上角"编辑模式"按钮
4. **添加成员**：编辑模式下点击"添加成员"
5. **编辑成员**：编辑模式下点击任意成员卡片
6. **系统检查**：点击"检查系统"诊断问题

### 数据管理
1. **导出项目**：点击"导出项目"下载当前项目数据
2. **导出索引**：点击"导出索引"下载项目索引文件
3. **导入数据**：点击"导入数据"从JSON文件恢复
4. **新建项目**：点击"新建团队"创建新项目

### 两种使用方式

#### 方式1：直接使用（推荐）
- 直接双击 `index.html` 打开
- 使用嵌入在 `data.js` 中的数据
- 适合快速查看和编辑

#### 方式2：HTTP服务器（高级）
- 启动HTTP服务器：`python3 -m http.server 8000`
- 访问 `http://localhost:8000`
- 可以读取 `data/` 目录下的JSON文件
- 适合多项目管理

## 🔧 开发说明

如需二次开发或添加后端支持，主要修改点：

1. **保存功能**：修改 `saveProjects()` 方法
2. **加载功能**：修改 `loadProjectsIndex()` 和 `loadCurrentProject()` 方法
3. **API集成**：添加HTTP请求替代文件操作

## 🤝 贡献指南

欢迎贡献代码！请遵循以下步骤：

1. **Fork 项目**
2. **创建功能分支** (`git checkout -b feature/amazing-feature`)
3. **提交更改** (`git commit -m 'Add amazing feature'`)
4. **推送到分支** (`git push origin feature/amazing-feature`)
5. **创建 Pull Request**

### 开发环境设置
```bash
# 克隆你的fork
git clone https://github.com/yourusername/team-structure-manager.git
cd team-structure-manager

# 启动开发服务器
python3 server.py

# 在浏览器中打开 http://localhost:8000
```

## 🐛 问题反馈

遇到问题？请通过以下方式反馈：

- 🐛 [提交Bug报告](https://github.com/yourusername/team-structure-manager/issues)
- 💡 [功能建议](https://github.com/yourusername/team-structure-manager/issues)

## 📄 许可证

本项目采用 [MIT 许可证](LICENSE) - 查看 LICENSE 文件了解详情

## 🌟 致谢

- [Dicebear](https://dicebear.com/) - 提供头像生成API
- [Font Awesome](https://fontawesome.com/) - 提供图标支持
- 所有贡献者和使用者的支持

---

<div align="center">

**如果这个项目对你有帮助，请给个 ⭐ Star 支持一下！**

Made with ❤️ for better team collaboration

</div> 