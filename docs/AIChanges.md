# AI 修改记录

## 2024-12-XX 项目初始化

### 创建的文件

- `package.json` - 项目配置和依赖管理
- `tsconfig.json` - TypeScript 配置
- `tsconfig.node.json` - Node 环境 TypeScript 配置
- `vite.config.ts` - Vite 构建配置
- `eslint.config.mjs` - ESLint 配置
- `.prettierrc` - Prettier 配置
- `.prettierignore` - Prettier 忽略文件
- `commitlint.config.cjs` - Commitlint 配置
- `.lintstagedrc.json` - Lint-staged 配置
- `.czrc` - Commitizen 配置
- `.gitignore` - Git 忽略文件
- `index.html` - HTML 入口文件

### 创建的目录和文件

- `src/main.ts` - Vue 应用入口
- `src/App.vue` - 根组件
- `src/styles/index.css` - 全局样式
- `src/config/index.ts` - 配置文件
- `src/types/index.ts` - 类型定义
- `src/utils/index.ts` - 工具函数（防抖、节流）
- `src/constants/index.ts` - 常量定义
- `src/api/index.ts` - API 请求封装
- `src/components/` - 公共组件目录
- `src/pages/` - 页面组件目录
- `src/logic/` - 业务逻辑目录
- `src/public/` - 静态资源目录
- `src/templates/` - 模板文件目录
- `scripts/` - 维护脚本目录
- `tests/` - 测试文件目录
- `deploy/` - CI/CD 配置目录

### 实现的功能

- Vue3 + TypeScript + Vite 基础配置
- ESLint + Prettier 代码规范
- Commitizen + Commitlint + Husky Git 提交规范
- 项目目录结构初始化
- 基础工具函数（防抖、节流）
- API 请求封装

### 配置说明

- Node 版本要求：>= 22.0.0
- 包管理器：pnpm
- 开发服务器端口：5173
- 代码风格：2 空格缩进、单引号、无分号、尾逗号

---

## 2024-12-XX 文件上传和预览功能

### 创建的文件

- `src/types/file.ts` - 文件相关类型定义（UploadedFile、SupportedFileType、FileReadResult）
- `src/utils/file.ts` - 文件处理工具函数（文件类型检查、文件读取）
- `src/components/FileUploader.vue` - 文件上传组件
- `src/components/FilePreview.vue` - 文件预览组件

### 修改的文件

- `src/types/index.ts` - 导出文件相关类型
- `src/components/index.ts` - 导出 FileUploader 和 FilePreview 组件
- `src/App.vue` - 集成文件上传和预览功能

### 实现的功能

1. **文件上传功能**：
   - 支持上传 .html、.htm、.xml 文件
   - 文件类型验证
   - 文件大小显示
   - 错误提示
   - 文件内容读取到内存

2. **文件预览功能**：
   - 使用 iframe 渲染 HTML/XML 文件
   - 支持源码模式和渲染模式切换
   - 安全的 iframe 沙箱配置

### 实现细节

- 使用 FileReader API 读取文件内容
- 文件存储在内存中（不上传到服务器）
- 预览使用 iframe 的 srcdoc 属性渲染内容
- 支持在渲染视图和源码视图之间切换
- 完整的 TypeScript 类型定义
- 遵循 Vue3 Composition API 最佳实践

---

## 2024-12-XX 需求文档整理

### 创建的文件

- `docs/story.md` - HTML 内容标注系统需求文档

### 文档内容

1. **需求背景**：业务需要对网页内容进行标注，可框选或高亮标记网页内容后进行分类或数据标注

2. **竞品分析**：Label Studio、Chrome 开发者工具、文档划线高亮功能等

3. **需求范围**：
   - 模块一：项目模板配置（P0）
   - 模块二：任务标注详情页（P0 - 核心功能）
   - 模块三：任务列表

4. **功能优先级**：
   - P0：核心标注功能（拾取、高亮、XPath 提取、数据管理等）
   - P1：二次检查、自动校验等（本期不做）

5. **技术实现方案**：
   - HTML 渲染：推荐使用 Shadow DOM
   - 标注交互：拾取操作和高亮操作
   - 数据结构：标注数据结构和导出格式

6. **开发计划**：分阶段实现核心功能和扩展功能

7. **待确认事项**：导入文件预览、数据结构、UI 设计稿等

---

## 2024-12-XX 文件预览改为 Shadow DOM 渲染

### 修改的文件

- `src/components/FilePreview.vue` - 将文件预览从 iframe 改为 Shadow DOM 渲染

### 改动说明

1. **渲染方式变更**：
   - 从 `iframe` + `srcdoc` 改为使用 `Shadow DOM` 渲染
   - 使用 `attachShadow({ mode: 'open' })` 创建 Shadow DOM
   - open 模式允许外部访问，便于后续实现标注功能

2. **实现细节**：
   - 使用 `DOMParser` 解析 HTML 内容
   - 将解析后的内容渲染到 Shadow DOM
   - 注入基础样式到 Shadow DOM（因为 Shadow DOM 是样式隔离的）
   - 支持将原 HTML 文件的 head 中的样式和 link 标签也注入到 Shadow DOM

3. **功能优化**：
   - 切换预览模式时，重新渲染到 Shadow DOM
   - 组件挂载后自动渲染已存在的文件内容
   - 文件变化时自动更新 Shadow DOM 内容

4. **技术优势**：
   - 样式隔离，不影响主页面
   - 可以直接访问 DOM 元素，便于后续实现标注交互
   - 性能更好，比 iframe 更轻量
   - 适合实现点击标注、高亮等交互功能

### 修改的函数

- `toggleViewMode()` - 切换预览模式时，如果是渲染模式，重新渲染到 Shadow DOM
- `getOrCreateShadowRoot()` - 创建或获取 Shadow DOM（新增）
- `renderToShadow()` - 渲染内容到 Shadow DOM（新增，替换原来的 iframe srcdoc 方式）

---

## 2024-12-XX 评论功能实现

### 创建的文件

- `src/types/comment.ts` - 评论相关类型定义（Comment、CommentCreateData）
- `src/utils/xpath.ts` - XPath 工具函数（生成和查找）
- `src/components/CommentBox.vue` - 评论框组件（悬浮输入框）
- `src/components/CommentList.vue` - 评论列表组件（展示评论和 JSON 数据）

### 修改的文件

- `src/types/index.ts` - 导出评论相关类型
- `src/components/index.ts` - 导出 CommentBox 和 CommentList 组件
- `src/components/FilePreview.vue` - 集成点击/选择监听和评论功能
- `src/App.vue` - 集成评论列表展示和评论创建处理

### 实现的功能

1. **点击元素评论**：
   - 点击 Shadow DOM 中的任意元素，自动生成该元素的 XPath
   - 在点击位置显示悬浮评论框
   - 输入用户名和评论内容后保存

2. **选择文本评论**：
   - 选择 Shadow DOM 中的文本内容
   - 自动识别包含选中文本的元素并生成 XPath
   - 在选中文本位置显示悬浮评论框

3. **评论框功能**：
   - 悬浮显示在点击/选择位置
   - 输入用户名（默认值支持）
   - 输入评论内容（最多 500 字符）
   - 保存和取消按钮
   - 表单验证（用户名和内容不能为空）

4. **评论列表展示**：
   - 显示所有评论（用户、时间、XPath、内容）
   - 格式化时间显示（刚刚、X分钟前、X小时前、X天前）
   - 展示 JSON 格式数据（符合需求的数据结构）
   - 支持复制 JSON 到剪贴板

5. **数据结构**：
   ```typescript
   {
     xpath: string,    // XPath 路径
     user: string,      // 用户名
     content: string   // 评论内容
   }
   ```

### 实现细节

- **XPath 生成**：实现了 `getXPath()` 函数，根据元素在 Shadow DOM 中的位置生成 XPath 路径
- **事件监听**：在 Shadow DOM 中监听点击和文本选择事件
- **评论框定位**：根据点击位置或选中文本位置计算评论框的显示位置
- **数据管理**：评论数据存储在 App 组件中，支持持久化（未来可扩展到后端存储）
- **交互优化**：
  - 点击评论框外部自动关闭
  - 保存后自动清除文本选择
  - 切换文件时清空评论列表

### 新增的函数

- `getXPath()` - 获取元素在 Shadow DOM 中的 XPath（src/utils/xpath.ts）
- `getElementByXPath()` - 根据 XPath 查找元素（src/utils/xpath.ts，暂未使用）
- `setupEventListeners()` - 设置事件监听器（src/components/FilePreview.vue）
- `handleElementClick()` - 处理元素点击事件（src/components/FilePreview.vue）
- `handleTextSelection()` - 处理文本选择事件（src/components/FilePreview.vue）
- `showCommentBox()` - 显示评论框（src/components/FilePreview.vue）
- `handleCommentSave()` - 处理评论保存（src/components/FilePreview.vue）
- `handleCommentCancel()` - 处理评论取消（src/components/FilePreview.vue）
- `handleCommentCreated()` - 处理评论创建（src/App.vue）

---

## 2024-12-XX 选中模式功能实现

### 修改的文件

- `src/components/FilePreview.vue` - 添加选中模式按钮和逻辑

### 改动说明

1. **选中模式按钮**：
   - 在预览头部添加"选中元素"按钮
   - 按钮样式：绿色边框，激活状态显示为绿色背景
   - 只在渲染模式下显示
   - 按钮文字：未激活时显示"选中元素"，激活时显示"取消选中"

2. **选中模式逻辑**：
   - 添加 `isSelectMode` 状态管理选中模式
   - 添加 `toggleSelectMode()` 函数切换选中模式
   - 点击元素事件：只有在选中模式下才弹出评论框
   - 文本选择事件：只有在选中模式下才弹出评论框

3. **视觉反馈**：
   - 选中模式下，预览容器的鼠标样式变为十字准星（`cursor: crosshair`）
   - 选中模式下，预览内容区域显示淡绿色半透明背景和虚线边框
   - 提供明显的视觉提示，告知用户当前处于选中模式

4. **交互优化**：
   - 关闭选中模式时，自动关闭评论框
   - 保存或取消评论后，保持选中模式，方便继续选择元素
   - 文本选择优先于元素点击（如果已选择文本，不处理元素点击）

### 修改的函数

- `toggleSelectMode()` - 切换选中模式（新增）
- `handleElementClick()` - 修改为只在选中模式下弹出评论框
- `handleTextSelection()` - 修改为只在选中模式下弹出评论框

---

## 2024-12-XX 选中元素高亮样式实现

### 修改的文件

- `src/components/FilePreview.vue` - 添加选中元素高亮样式和逻辑

### 改动说明

1. **高亮样式**：
   - 在 Shadow DOM 样式中添加 `.html-mark-selected` 类
   - 蓝色边框高亮（`outline: 2px solid #007bff`）
   - 浅蓝色背景（`background-color: rgba(0, 123, 255, 0.1)`）
   - 虚线边框装饰（使用 `::before` 伪元素）

2. **高亮逻辑**：
   - 添加 `highlightedElement` 状态保存当前高亮的元素
   - 添加 `highlightElement()` 函数：移除旧高亮，添加新高亮
   - 添加 `removeHighlight()` 函数：移除元素高亮

3. **交互优化**：
   - 点击元素时自动高亮该元素
   - 文本选择时也高亮包含选中文本的元素
   - 保存评论后移除高亮
   - 取消评论后移除高亮
   - 关闭选中模式时移除高亮
   - 切换文件时清空所有高亮

### 新增的函数

- `highlightElement()` - 高亮选中的元素（新增）
- `removeHighlight()` - 移除元素高亮（新增）

### 修改的函数

- `handleElementClick()` - 添加高亮元素的调用
- `handleTextSelection()` - 添加高亮元素的调用
- `handleCommentSave()` - 添加移除高亮的调用
- `handleCommentCancel()` - 添加移除高亮的调用
- `toggleSelectMode()` - 添加移除高亮的调用

---

## 2024-12-XX 使用 Floating UI 实现评论框定位

### 修改的文件

- `package.json` - 添加 @floating-ui/vue 依赖
- `src/components/CommentBox.vue` - 使用 Floating UI 进行定位
- `src/components/FilePreview.vue` - 修改评论框调用方式

### 改动说明

1. **引入 Floating UI 库**：
   - 安装 `@floating-ui/vue` 依赖
   - 使用专业的浮动定位库，自动处理边界检测和位置调整

2. **CommentBox 组件改造**：
   - 使用 `useFloating` 进行定位
   - 使用 `Teleport` 将评论框传送到 body，确保在最上层
   - 创建虚拟的 reference element，处理 Shadow DOM 中的元素定位
   - 配置定位选项：
     - `placement: 'top'` - 默认在元素上方
     - `flip` - 自动翻转（如果上方空间不足，自动翻转到下方）
     - `shift` - 自动调整位置，避免超出视口
     - `offset(8)` - 与参考元素保持 8px 间距
   - 使用 `autoUpdate` 自动更新位置（处理滚动、窗口大小变化等）

3. **FilePreview 组件简化**：
   - 移除了手动位置计算的代码
   - 移除了 `commentBoxPosition` 状态
   - 移除了 `showCommentBox` 函数
   - 直接传递 `selectedElement` 给 CommentBox 组件
   - 简化了点击和文本选择的处理逻辑

4. **优势**：
   - 自动边界检测，评论框不会超出视口
   - 自动翻转位置（上方空间不足时自动翻转到下方）
   - 自动调整位置，保持 8px 边距
   - 支持滚动时自动更新位置
   - 处理窗口大小变化
   - 代码更简洁，维护性更好

### 新增的依赖

- `@floating-ui/vue` - Floating UI 的 Vue 版本

### 移除的代码

- `showCommentBox()` - 手动位置计算函数（已移除）
- `commentBoxPosition` - 位置状态（已移除）

### 修改的函数

- `handleElementClick()` - 简化，直接设置 `commentBoxVisible = true`
- `handleTextSelection()` - 简化，直接设置 `commentBoxVisible = true`

## 2024-12-XX 代码质量优化和重构

### 创建的文件

- `src/utils/comment.ts` - 评论相关工具函数（getCategoryLabel、sortCommentsByOrder、formatTime、generateCommentsJSON）
- `src/utils/logger.ts` - 日志工具函数（debugLog、debugWarn、errorLog），仅在开发环境输出日志

### 修改的文件

- `src/utils/index.ts` - 添加了 comment 和 logger 模块的导出
- `src/components/CommentList.vue` - 使用公共工具函数替代重复代码，减少了约 30 行代码
- `src/components/CommentPreview.vue` - 使用公共工具函数替代重复代码，减少了约 15 行代码
- `src/components/FilePreview.vue` - 替换所有 console.log 为 debugLog，仅开发环境输出

### 重构说明

1. **提取公共工具函数**：
   - 提取 `getCategoryLabel` 函数到 `src/utils/comment.ts`，消除 CommentList 和 CommentPreview 组件间的重复
   - 提取 `sortCommentsByOrder` 函数，统一评论排序逻辑
   - 提取 `formatTime` 函数，统一时间格式化逻辑
   - 提取 `generateCommentsJSON` 函数，统一 JSON 生成逻辑

2. **日志管理优化**：
   - 创建 `src/utils/logger.ts` 工具模块
   - 将所有 `console.log` 替换为 `debugLog`（仅开发环境输出）
   - 将所有 `console.warn` 替换为 `debugWarn`（仅开发环境输出）
   - 保留 `console.error` 用于错误日志（始终输出）

3. **代码复用改进**：
   - CommentList 和 CommentPreview 组件共享相同的工具函数，减少代码重复
   - 提高了代码的可维护性和一致性

### 发现的问题

1. **文件长度超标**：
   - `FilePreview.vue` 有 1391 行（限制 300 行），严重超标，需要拆分
   - `CommentBox.vue` 有 489 行（限制 300 行），需要拆分
   - `CommentList.vue` 有 456 行（限制 300 行），需要拆分
   - `CommentPreview.vue` 有 343 行（限制 300 行），需要拆分

2. **待拆分的工作**：
   - FilePreview.vue 需要拆分为多个子组件和逻辑模块（框选逻辑、Shadow DOM 渲染、事件处理等）
   - 其他超标文件也需要进一步拆分

### 改进效果

- 减少了代码重复，提高了可维护性
- 统一了日志管理，生产环境不会输出调试日志
- 为后续文件拆分奠定了基础
