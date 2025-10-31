/**
 * 元素高亮相关 Composables
 */

import { ref, type Ref } from 'vue'
import { highlightElement, removeElementHighlight, clearAllHighlights } from '@/utils/dom'

/**
 * 使用元素高亮功能
 * @param shadowRootRef Shadow Root 引用
 * @returns 高亮相关的状态和方法
 */
export function useElementHighlight(shadowRootRef: Ref<ShadowRoot | null>) {
  const highlightedElement = ref<Element | null>(null)

  /**
   * 移除元素高亮
   */
  function removeHighlight(): void {
    if (highlightedElement.value) {
      removeElementHighlight(highlightedElement.value)
      highlightedElement.value = null
    }
  }

  /**
   * 高亮元素
   */
  function highlight(element: Element): void {
    // 移除之前的高亮
    removeHighlight()

    // 添加新的高亮
    highlightElement(element)
    highlightedElement.value = element
  }

  /**
   * 闪烁定时器引用
   */
  let blinkTimer: ReturnType<typeof setInterval> | null = null

  /**
   * 闪烁高亮元素（用于定位提示）
   * @param element 要高亮的元素
   * @param times 闪烁次数，默认 3 次
   */
  function blinkHighlight(element: Element, times: number = 3): void {
    // 清除之前的闪烁定时器（如果有）
    if (blinkTimer !== null) {
      clearInterval(blinkTimer)
      blinkTimer = null
    }

    // 移除之前的高亮
    removeHighlight()

    let blinkCount = 0
    let isHighlighted = false

    // 立即显示第一次高亮
    highlightElement(element)
    highlightedElement.value = element
    isHighlighted = true
    blinkCount++

    blinkTimer = setInterval(() => {
      if (blinkCount >= times * 2) {
        // 闪烁完成，移除高亮并清除定时器
        clearInterval(blinkTimer!)
        blinkTimer = null
        removeHighlight()
        return
      }

      if (isHighlighted) {
        // 移除高亮
        removeElementHighlight(element)
        highlightedElement.value = null
      } else {
        // 添加高亮
        highlightElement(element)
        highlightedElement.value = element
      }

      isHighlighted = !isHighlighted
      blinkCount++
    }, 300) // 每 300ms 切换一次状态
  }

  /**
   * 清理闪烁定时器（用于组件卸载时调用）
   */
  function cleanupBlinkTimer(): void {
    if (blinkTimer !== null) {
      clearInterval(blinkTimer)
      blinkTimer = null
    }
  }

  /**
   * 清除所有高亮
   */
  function clearAll(): void {
    if (shadowRootRef.value) {
      clearAllHighlights(shadowRootRef.value)
    }
    highlightedElement.value = null
  }

  return {
    highlightedElement,
    highlight,
    removeHighlight,
    blinkHighlight,
    clearAll,
    cleanupBlinkTimer,
  }
}

