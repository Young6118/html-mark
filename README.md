# HTML Mark

Vue3 + TypeScript + Vite 的 Demo 项目，用于快速验证新功能。

## 项目介绍

这是一个基于 Vue3、TypeScript 和 Vite 构建的演示项目，配置简洁，便于快速启动和开发。

## 环境要求

- Node.js >= 22.0.0
- pnpm >= 8.0.0

## 安装依赖

```bash
pnpm install
```

## 开发

启动开发服务器：

```bash
pnpm dev
```

项目将在 `http://localhost:5173` 启动。

## 构建

构建生产版本：

```bash
pnpm build
```

构建产物将输出到 `dist` 目录。

## 预览构建结果

```bash
pnpm preview
```

## 代码检查

运行 ESLint：

```bash
pnpm lint
```

格式化代码：

```bash
pnpm format
```

类型检查：

```bash
pnpm type-check
```

## Git 提交

使用 commitizen 进行规范的提交：

```bash
pnpm commit
```

## 项目结构

```
html-mark/
├── src/
│   ├── api/           # API 接口
│   ├── components/    # 公共组件
│   ├── config/        # 配置文件
│   ├── constants/     # 常量定义
│   ├── logic/         # 业务逻辑
│   ├── pages/         # 页面组件
│   ├── public/        # 静态资源
│   ├── styles/        # 样式文件
│   ├── templates/     # 模板文件
│   ├── types/         # 类型定义
│   ├── utils/         # 工具函数
│   ├── App.vue        # 根组件
│   └── main.ts        # 入口文件
├── scripts/           # 维护脚本
├── tests/             # 测试文件
├── deploy/            # CI/CD 配置
└── docs/              # 项目文档
```

## 技术栈

- **框架**: Vue 3.5+
- **语言**: TypeScript 5.7+
- **构建工具**: Vite 6.0+
- **包管理**: pnpm
- **代码规范**: ESLint + Prettier
- **提交规范**: Commitizen + Commitlint

## 浏览器支持

现代浏览器（Chrome、Firefox、Safari、Edge 最新版本）

## 开发规范

详细规范请查看 [.cursor/cursorrules](.cursor/cursorrules) 文件。
