/**
 * DOM 操作相关工具函数
 */

/**
 * 高亮元素
 * @param element 要高亮的元素
 * @param className 高亮类名，默认为 'html-mark-selected'
 */
export function highlightElement(
  element: Element,
  className: string = 'html-mark-selected'
): void {
  element.classList.add(className)
}

/**
 * 移除元素高亮
 * @param element 要移除高亮的元素
 * @param className 高亮类名，默认为 'html-mark-selected'
 */
export function removeElementHighlight(
  element: Element,
  className: string = 'html-mark-selected'
): void {
  element.classList.remove(className)
}

/**
 * 清除所有高亮
 * @param root 根元素（ShadowRoot 或 Document）
 * @param className 高亮类名，默认为 'html-mark-selected'
 */
export function clearAllHighlights(
  root: ShadowRoot | Document | Element,
  className: string = 'html-mark-selected'
): void {
  const highlighted = root.querySelectorAll(`.${className}`)
  highlighted.forEach((el: Element) => {
    el.classList.remove(className)
  })
}

/**
 * 滚动元素到可视区域
 * @param element 要滚动的元素
 * @param scrollContainer 滚动容器
 * @param offsetTop 顶部偏移量，默认 100px
 * @param offsetLeft 左侧偏移量，默认 100px
 */
export function scrollToElement(
  element: Element,
  scrollContainer: HTMLElement,
  offsetTop: number = 100,
  offsetLeft: number = 100
): void {
  // 获取元素的边界框（相对于视口）
  const rect = element.getBoundingClientRect()

  // 获取滚动容器的边界框（相对于视口）
  const containerRect = scrollContainer.getBoundingClientRect()

  // 计算元素相对于容器的位置
  const elementTopInContainer = rect.top - containerRect.top + scrollContainer.scrollTop
  const elementLeftInContainer = rect.left - containerRect.left + scrollContainer.scrollLeft

  // 计算目标滚动位置，留出一些边距
  const targetScrollTop = elementTopInContainer - offsetTop
  const targetScrollLeft = elementLeftInContainer - offsetLeft

  // 平滑滚动到目标位置
  scrollContainer.scrollTo({
    top: Math.max(0, targetScrollTop),
    left: Math.max(0, targetScrollLeft),
    behavior: 'smooth',
  })
}

/**
 * 从事件中获取坐标（兼容鼠标、触控板和触摸事件）
 * @param event 事件对象
 * @param container 容器元素
 * @returns 相对于容器的坐标，如果无法获取则返回 null
 */
export function getEventCoordinates(
  event: MouseEvent | TouchEvent | PointerEvent,
  container: HTMLElement
): { x: number; y: number } | null {
  const containerRect = container.getBoundingClientRect()
  let clientX: number
  let clientY: number

  if (event instanceof PointerEvent) {
    clientX = event.clientX
    clientY = event.clientY
  } else if (event instanceof MouseEvent) {
    clientX = event.clientX
    clientY = event.clientY
  } else if (event instanceof TouchEvent && event.touches.length > 0) {
    const touch = event.touches[0]
    if (!touch) {
      return null
    }
    clientX = touch.clientX
    clientY = touch.clientY
  } else {
    return null
  }

  // 优先使用外层滚动容器的滚动位置
  const scrollLeft = container.scrollLeft || 0
  const scrollTop = container.scrollTop || 0

  return {
    x: clientX - containerRect.left + scrollLeft,
    y: clientY - containerRect.top + scrollTop,
  }
}

