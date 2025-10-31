# HTML 内容标注系统 - 需求文档

## 需求背景

业务需要对网页内容进行标注，可框选或高亮标记网页内容后进行分类或数据标注。这是一个类似于 Label Studio 的 HTML Entity Recognition 功能，允许用户上传 HTML/XML 文件，对网页内容进行结构化的标注。

## 竞品分析

### Label Studio
- **HTML Entity Recognition**：添加标签和标注用的 hypertext 数据，上传文件为 html, htm, xml 数据
- **Named Entity Recognition**：添加标签和标注用的 text 数据
- **功能**：
  - 选择标签，划线高亮并添加数据
  - 提取并记录为文本内容

### Chrome 开发者工具
- **特点**：左右展示，支持调整布局
- **功能**：左网页右代码，互相可定位
- **限制**：不支持划词高亮

### 文档划线高亮、修订、评论等
- **功能**：可划词高亮、可划词评论/修订
- **特点**：类似 Word/Google Docs 的标注功能

## 需求范围

### 模块一：项目模板配置（P0）

#### 1.1 组件库管理
- **功能**：新增二级组件 HTML Recognition
- **位置**：组件库 Text 分类下
- **组件操作**：
  - 支持删除
  - 支持复制
  - 支持禁用
  - 已添加到模板的组件在组件库中置灰，不可重复添加

#### 1.2 组件配置项
- **标题**：
  - 默认值：HTML Recognition
  - 最大长度：150 字符
  - 允许编辑：是（对所有任务生效，已产生的标注内容不受影响）
- **导出字段名称**：
  - 必填项：是
  - 最大长度：255 字符
  - 允许编辑：是（对所有任务生效，已产生的标注内容不受影响）
- **网页链接字段**：
  - 类型：字符串（str）
  - 匹配规则：带有 html, htm, xml 后缀的 HTML 数据名称
  - 示例：`'html': 'Anuttacon _ Careers.html'`
  - 说明：具体的 HTML 文件通过导入独立上传
- **吸顶展示**：
  - 允许编辑：是（对所有任务生效，已产生的标注内容不受影响）
- **表格列配置**：
  - 支持添加二级子组件：
    - input（输入框）
    - select（下拉选择）
    - radio（单选）
    - checkbox（多选）
- **二次检查**（P1 本期先隐藏）
- **自动校验**（P1 本期先隐藏）
  - 支持配置阈值，针对行数据一致性生效

#### 1.3 组件预览
- 需要提供组件预览功能，方便用户配置时查看效果

---

### 模块二：任务标注详情页（P0 - 核心功能）

#### 2.1 网页内容预览与选择区

**位置**：左侧或上方

**功能需求**：
1. **HTML 文件加载渲染**：
   - 读取用户配置的网页链接字段
   - 加载并渲染对应的 HTML 文件
   - 支持滚动查看完整网页内容

2. **网页结构化解析**：
   - 预解析网页结构化信息
   - 划分为区块进行渲染展示
   - 方便用户理解页面结构

3. **标注框展示**：
   - 显示已生成的标注矩形框
   - 不同标注使用不同颜色区分（按添加顺序）
   - 标注框可交互（点击、hover 等）

#### 2.2 工具栏（Toolbar）

**位置**：右侧或顶部（按设计稿定义）

**功能模块**：

1. **Elements 模式**：
   - 点击后右侧抽屉显示网页代码
   - 代码与网页内容双向定位：
     - 点击代码块可定位到对应网页内容
     - Hover 网页内容块可高亮对应的网页代码

2. **拾取操作**：
   - 功能：通过代码块匹配到网页内容，或 hover 网页内容块高亮对应的网页代码
   - 操作：点击拾取后生成包围所选内容块的矩形框
   - 用途：用于标注页面中的结构块（如 div、section 等）

3. **高亮操作**：
   - 功能：划线高亮网页文字内容
   - 操作：划词后生成能够包围文字内容的矩形框
   - 用途：用于标注文本内容

4. **矩形框样式**：
   - 按照添加顺序给不同填充颜色的矩形框
   - 便于区分不同标注
   - 具体颜色方案按 UI 最终定义

#### 2.3 标注数据管理

**网页内容标注数据填写明细表**：

1. **数据表格**：
   - 显示所有已创建的标注数据
   - 每行包含：
     - 标注框信息
     - 提取的文本内容
     - 表单数据（子组件填写的 input、select、radio、checkbox 等）

2. **交互功能**：
   - 点击行数据：定位跳转到对应的网页内容区域
   - 支持修改标注：修改后网页内容列数据联动修改
   - 支持删除标注

3. **添加标注**：
   - 选择网页内容后支持添加操作
   - 点击添加后可填写子组件数据（input、select、radio、checkbox）
   - 填写完成后创建新的标注数据行

#### 2.4 数据结构定义

**网页内容列数据结构**：
```typescript
// 单个标注的数据结构
interface AnnotationData {
  id: string                    // 标注ID
  xpath: string                 // 元素的XPath路径
  content: string               // 选择范围内的纯文本内容
  rect: DOMRect                 // 标注框的位置和大小
  color: string                 // 标注框颜色
  formData: Record<string, any> // 子组件填写的表单数据
}

// 导出时的数据结构
interface ExportData {
  xpath: string    // XPath路径
  content: string  // 文本内容
}[]
```

**数据格式要求**：
- 标注内容需包含 N 个 `{xpath, content}` 对象
- 单个标注的内容数据需包含：`xpath` + 对应的纯文本 `content`

#### 2.5 其他功能

- **标注完成提交**：完成标注后提交标注数据
- **二次检查**（P1 本期不做）：若开启，则参考二次检查业务流程

---

### 模块三：任务列表

#### 3.1 高级筛选
- 筛选功能参考 audio 和 video 标注组件
- 支持按任务状态、创建时间等条件筛选

#### 3.2 导入导出

**导入功能**：
- 导入时解析匹配导入字段对应的 html, htm, xml 文件
- 自动匹配文件并加载到标注页面

**导出功能**：
- 导出时，网页内容列导出字段数据需包含格式：`[{xpath, 文本}]`
- 数据结构示例：
  ```json
  [
    {
      "xpath": "/html/body/div[1]/p[1]",
      "content": "选中的文本内容"
    },
    {
      "xpath": "/html/body/div[2]/span[1]",
      "content": "另一段文本内容"
    }
  ]
  ```

---

## 功能优先级

### P0（核心功能，必须实现）
1. ✅ 基础 HTML 文件上传和渲染
2. 网页内容预览区渲染（使用 Shadow DOM）
3. 拾取操作：点击生成矩形框
4. 高亮操作：划词生成矩形框
5. XPath 提取和文本内容提取
6. 标注数据填写表单
7. 标注数据列表展示
8. 数据定位功能（列表点击定位到页面）
9. Elements 模式：代码查看和双向定位

### P1（后续功能，本期不做）
1. 二次检查功能
2. 自动校验功能
3. 任务高级筛选（可先做基础筛选）

---

## 技术实现方案

### 1. HTML 渲染方案
**推荐：Shadow DOM**
- **原因**：
  - 样式隔离，不影响主页面
  - 可以直接访问 DOM 元素，便于实现标注交互
  - 可以直接绑定事件监听器
  - 性能好，比 iframe 更轻量
  - 适合实现点击标注功能

### 2. 标注交互实现
- **拾取操作**：
  - 监听点击事件
  - 获取点击的元素
  - 生成包围元素的矩形框
  - 提取 XPath 和文本内容
- **高亮操作**：
  - 监听鼠标选择事件（selection）
  - 获取选中的文本范围
  - 生成包围选中文本的矩形框
  - 提取 XPath 和文本内容

### 3. XPath 生成
- 实现函数：根据 DOM 元素生成对应的 XPath 路径
- 考虑因素：元素的层级、索引、属性等

### 4. 标注框管理
- 多个标注框的创建、删除、修改
- 不同颜色的区分（按添加顺序）
- 标注框与数据行的关联和定位

### 5. 代码查看功能
- Elements 模式：右侧抽屉显示源码
- 代码与内容的双向定位（hover 高亮、点击定位）

---

## 开发计划

### 第一阶段：核心标注功能（P0）
1. ✅ HTML 文件上传和渲染
2. Shadow DOM 渲染实现
3. 拾取操作：点击生成矩形框
4. 高亮操作：划词生成矩形框
5. XPath 提取工具函数
6. 文本内容提取
7. 标注数据表单组件
8. 标注数据列表组件
9. 数据定位功能

### 第二阶段：工具栏和代码查看（P0）
1. Elements 模式实现
2. 代码查看抽屉
3. 代码与内容双向定位

### 第三阶段：完善功能（P1）
1. 二次检查功能
2. 自动校验功能
3. 任务高级筛选

---

## 待确认事项

1. ❓ 导入文件及其预览效果
2. ❓ 标注需要的数据结构（已定义，待确认）
3. ❓ UI 设计稿中的具体样式和交互细节
4. ❓ 矩形框的颜色方案
5. ❓ 工具栏的具体布局和交互方式

---

## 数据结构示例

### 标注数据结构
```typescript
// 标注数据结构
interface AnnotationData {
  id: string                    // 标注ID（唯一标识）
  xpath: string                 // 元素的XPath路径
  content: string               // 选择范围内的纯文本内容
  rect: {                       // 标注框的位置和大小
    x: number
    y: number
    width: number
    height: number
  }
  color: string                 // 标注框颜色（按添加顺序分配）
  formData: Record<string, any> // 子组件填写的表单数据
  createdAt: string             // 创建时间
}

// 导出数据结构
interface ExportAnnotation {
  xpath: string    // XPath路径
  content: string  // 文本内容
}
```

### 配置文件结构
```typescript
// 组件配置
interface ComponentConfig {
  title: string                    // 标题（默认：HTML Recognition）
  exportFieldName: string         // 导出字段名称（必填）
  webLinkField: string            // 网页链接字段
  stickTop: boolean                // 是否吸顶展示
  columns: ColumnConfig[]         // 表格列配置（子组件）
  secondCheck: boolean            // 二次检查（P1）
  autoValidation: boolean        // 自动校验（P1）
  threshold?: number              // 校验阈值（P1）
}

// 子组件配置
interface ColumnConfig {
  type: 'input' | 'select' | 'radio' | 'checkbox'
  label: string
  required: boolean
  options?: string[]  // select/radio/checkbox 的选项
}
```

---

## 参考资源

### 竞品链接
- [Label Studio](https://labelstud.io/) - HTML Entity Recognition 功能
- Chrome 开发者工具 - Elements 查看功能

### 技术文档
- [Shadow DOM API](https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_shadow_DOM)
- [XPath 文档](https://developer.mozilla.org/en-US/docs/Web/XPath)
- [Selection API](https://developer.mozilla.org/en-US/docs/Web/API/Selection)
