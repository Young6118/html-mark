/**
 * 框选功能 Composables
 */

import { ref, computed, type Ref } from 'vue'
import { getEventCoordinates } from '@/utils/dom'
import { getXPath } from '@/utils/xpath'
import { clearAllHighlights } from '@/utils/dom'
import { debugLog } from '@/utils/logger'

/**
 * 框选矩形类型
 */
export interface BoxSelectRect {
  x: number
  y: number
  width: number
  height: number
}

/**
 * 使用框选功能
 * @param previewContainerRef 预览容器引用
 * @param shadowRootRef Shadow Root 引用
 * @returns 框选相关的状态和方法
 */
export function useBoxSelect(
  previewContainerRef: Ref<HTMLElement | null>,
  shadowRootRef: Ref<ShadowRoot | null>,
  previewContentRef?: Ref<HTMLElement | null>
) {
  // 框选状态
  const boxSelectRect = ref<BoxSelectRect | null>(null)
  const boxSelectStart = ref<{ x: number; y: number } | null>(null)
  const isBoxSelecting = ref<boolean>(false)
  const activePointerId = ref<number | null>(null)
  const selectedRange = ref<string[]>([])
  const selectedElements = ref<Element[]>([])

  /**
   * 框选区域的样式计算
   */
  const boxSelectRectStyle = computed(() => {
    if (!boxSelectRect.value) {
      return {} as Record<string, string>
    }
    return {
      left: `${boxSelectRect.value.x}px`,
      top: `${boxSelectRect.value.y}px`,
      width: `${boxSelectRect.value.width}px`,
      height: `${boxSelectRect.value.height}px`,
    } as Record<string, string>
  })

  /**
   * 获取事件坐标（相对于容器）
   */
  function getCoordinates(
    event: MouseEvent | TouchEvent | PointerEvent
  ): { x: number; y: number } | null {
    const container = previewContentRef?.value || previewContainerRef.value
    if (!container) {
      return null
    }
    return getEventCoordinates(event, container)
  }

  /**
   * 清除框选状态
   */
  function clearBoxSelect(): void {
    boxSelectRect.value = null
    boxSelectStart.value = null
    isBoxSelecting.value = false
    activePointerId.value = null
    selectedRange.value = []
    selectedElements.value = []
    // 清除所有高亮
    if (shadowRootRef.value) {
      clearAllHighlights(shadowRootRef.value)
    }
  }

  /**
   * 开始框选
   */
  function startBoxSelect(coords: { x: number; y: number }): void {
    boxSelectStart.value = coords
    isBoxSelecting.value = true
    boxSelectRect.value = { x: coords.x, y: coords.y, width: 0, height: 0 }
  }

  /**
   * 更新框选区域
   */
  function updateBoxSelectRect(coords: { x: number; y: number }): void {
    if (!boxSelectStart.value) {
      return
    }

    const x = Math.min(boxSelectStart.value.x, coords.x)
    const y = Math.min(boxSelectStart.value.y, coords.y)
    const width = Math.abs(coords.x - boxSelectStart.value.x)
    const height = Math.abs(coords.y - boxSelectStart.value.y)

    boxSelectRect.value = { x, y, width, height }
  }

  /**
   * 检测框选区域内的元素
   */
  function detectElementsInBox(): void {
    if (!boxSelectRect.value || !shadowRootRef.value || !previewContainerRef.value) {
      return
    }

    // 如果框选区域太小（小于5px），不进行检测
    if (boxSelectRect.value.width < 5 || boxSelectRect.value.height < 5) {
      debugLog('框选区域太小，跳过检测')
      selectedElements.value = []
      selectedRange.value = []
      return
    }

    const containerRect = previewContainerRef.value.getBoundingClientRect()
    const scrollLeft = previewContainerRef.value.scrollLeft
    const scrollTop = previewContainerRef.value.scrollTop

    // 计算框选区域（相对于视口）
    const box = {
      left: boxSelectRect.value.x + containerRect.left - scrollLeft,
      top: boxSelectRect.value.y + containerRect.top - scrollTop,
      right: boxSelectRect.value.x + boxSelectRect.value.width + containerRect.left - scrollLeft,
      bottom: boxSelectRect.value.y + boxSelectRect.value.height + containerRect.top - scrollTop,
    }

    debugLog('框选区域坐标:', box)

    // 获取 Shadow DOM 中的所有元素
    const allElements = shadowRootRef.value.querySelectorAll('*')
    const elementsInBox: Element[] = []

    debugLog('Shadow DOM 中的元素总数:', allElements.length)

    // 清除之前的高亮
    if (shadowRootRef.value) {
      clearAllHighlights(shadowRootRef.value)
    }

    // 检测每个元素是否在框选区域内
    allElements.forEach((element: Element) => {
      const rect = element.getBoundingClientRect()

      // 检查元素是否与框选区域有交集
      const elementCenterX = rect.left + rect.width / 2
      const elementCenterY = rect.top + rect.height / 2
      const elementLeft = rect.left
      const elementRight = rect.right
      const elementTop = rect.top
      const elementBottom = rect.bottom

      // 检查元素中心点是否在框选区域内
      const centerInBox =
        elementCenterX >= box.left &&
        elementCenterX <= box.right &&
        elementCenterY >= box.top &&
        elementCenterY <= box.bottom

      // 或者检查元素是否与框选区域有交集
      const hasIntersection =
        elementLeft < box.right &&
        elementRight > box.left &&
        elementTop < box.bottom &&
        elementBottom > box.top

      // 如果元素的中心点在框选区域内，或者元素与框选区域有交集
      if (centerInBox || hasIntersection) {
        elementsInBox.push(element)
        // 高亮选中的元素
        element.classList.add('html-mark-selected')
      }
    })

    debugLog('检测到的元素数量:', elementsInBox.length)

    // 更新选中状态
    selectedElements.value = elementsInBox
    selectedRange.value = elementsInBox
      .map((el) => getXPath(el, shadowRootRef.value!))
      .filter((xpath) => xpath !== '')

    debugLog('选中的 XPath 数量:', selectedRange.value.length)
  }

  return {
    // 状态
    boxSelectRect,
    boxSelectStart,
    isBoxSelecting,
    activePointerId,
    selectedRange,
    selectedElements,
    // 计算属性
    boxSelectRectStyle,
    // 方法
    getCoordinates,
    clearBoxSelect,
    startBoxSelect,
    updateBoxSelectRect,
    detectElementsInBox,
  }
}

