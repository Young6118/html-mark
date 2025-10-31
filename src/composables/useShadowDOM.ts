/**
 * Shadow DOM 相关 Composables
 */

import { type Ref } from 'vue'

/**
 * Shadow DOM 样式内容
 */
const SHADOW_DOM_STYLES = `
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }
  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen,
      Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
    line-height: 1.6;
    color: #333;
    background-color: #fff;
    padding: 1rem;
  }
  img {
    max-width: 100%;
    height: auto;
  }
  a {
    color: #007bff;
    text-decoration: none;
  }
  a:hover {
    text-decoration: underline;
  }
  /* 选中元素高亮样式 */
  .html-mark-selected {
    outline: 2px solid #007bff !important;
    outline-offset: 2px !important;
    background-color: rgba(0, 123, 255, 0.1) !important;
    position: relative;
  }
  .html-mark-selected::before {
    content: '';
    position: absolute;
    top: -2px;
    left: -2px;
    right: -2px;
    bottom: -2px;
    border: 2px dashed #007bff;
    pointer-events: none;
    z-index: 1;
  }
`

/**
 * 创建或获取 Shadow DOM
 * @param containerRef 容器元素引用
 * @param shadowRootRef Shadow Root 引用
 * @returns Shadow Root 或 null
 */
export function getOrCreateShadowRoot(
  containerRef: Ref<HTMLElement | null>,
  shadowRootRef: Ref<ShadowRoot | null>
): ShadowRoot | null {
  if (!containerRef.value) {
    return null
  }

  if (shadowRootRef.value) {
    return shadowRootRef.value
  }

  // 创建 Shadow DOM（open 模式允许外部访问，便于后续实现标注功能）
  shadowRootRef.value = containerRef.value.attachShadow({
    mode: 'open',
  })

  return shadowRootRef.value
}

/**
 * 渲染内容到 Shadow DOM
 * @param content HTML 内容
 * @param containerRef 容器元素引用
 * @param shadowRootRef Shadow Root 引用
 * @param setupEventListeners 设置事件监听器的回调函数
 */
export function renderToShadow(
  content: string,
  containerRef: Ref<HTMLElement | null>,
  shadowRootRef: Ref<ShadowRoot | null>,
  setupEventListeners: (shadowRoot: ShadowRoot) => void
): void {
  const shadowRoot = getOrCreateShadowRoot(containerRef, shadowRootRef)
  if (!shadowRoot) {
    return
  }

  // 清空之前的内容
  shadowRoot.innerHTML = ''

  // 解析 HTML 内容
  const parser = new DOMParser()
  const doc = parser.parseFromString(content, 'text/html')

  // 创建样式元素
  const styleElement = document.createElement('style')
  styleElement.textContent = SHADOW_DOM_STYLES

  // 创建容器包装 body 内容
  const wrapper = document.createElement('div')
  wrapper.className = 'shadow-content'

  // 将 body 的子节点移动到 wrapper
  while (doc.body.firstChild) {
    wrapper.appendChild(doc.body.firstChild)
  }

  // 将 head 中的样式也注入到 Shadow DOM
  const headStyles = doc.head.querySelectorAll('style, link[rel="stylesheet"]')
  headStyles.forEach((style) => {
    const clonedStyle = style.cloneNode(true)
    shadowRoot.appendChild(clonedStyle)
  })

  // 添加样式和内容到 Shadow DOM
  shadowRoot.appendChild(styleElement)
  shadowRoot.appendChild(wrapper)

  // 设置事件监听（用于评论功能）
  setupEventListeners(shadowRoot)
}

