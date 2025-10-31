# 项目架构说明

## 整体架构

本项目采用 Vue3 + TypeScript + Vite 的技术栈，遵循现代前端开发最佳实践。

## 目录结构

```
html-mark/
├── src/                    # 源代码目录
│   ├── api/               # API 接口封装
│   ├── components/        # 公共组件
│   ├── config/           # 配置文件
│   ├── constants/         # 常量定义
│   ├── logic/             # 业务逻辑
│   ├── pages/             # 页面组件
│   ├── public/            # 静态资源（不经过打包）
│   ├── styles/            # 样式文件
│   ├── templates/         # 模板文件
│   ├── types/             # TypeScript 类型定义
│   ├── utils/             # 工具函数
│   ├── App.vue            # 根组件
│   └── main.ts            # 应用入口
├── scripts/               # 项目维护脚本
├── tests/                 # 测试文件
├── deploy/                # CI/CD 配置文件
└── docs/                  # 项目文档
```

## 技术方案

### 构建工具

使用 Vite 作为构建工具，提供：
- 快速的开发服务器
- 热模块替换（HMR）
- 优化的生产构建

### 类型系统

使用 TypeScript 提供类型安全：
- 严格的类型检查
- 完整的类型推断
- 良好的 IDE 支持

### 代码规范

- **ESLint**: 代码质量检查
- **Prettier**: 代码格式化
- **Commitlint**: Git 提交信息规范
- **Husky**: Git hooks 管理

## 开发流程

1. 开发功能时，按照目录结构组织代码
2. 使用 TypeScript 定义类型
3. 遵循代码风格规范
4. 提交前自动运行 ESLint 和 Prettier
5. 使用 commitizen 规范提交信息

## 环境变量

项目使用 Vite 的环境变量机制，所有环境变量必须以 `VITE_` 开头。

开发环境变量配置在 `.env` 文件中（不提交到版本控制）。
