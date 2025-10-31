/**
 * 元素定位相关 Composables
 */

import { type Ref } from 'vue'
import { nextTick } from 'vue'
import { getElementByXPath } from '@/utils/xpath'
import { scrollToElement } from '@/utils/dom'
import { debugLog, debugWarn } from '@/utils/logger'

/**
 * 使用元素定位功能
 * @param shadowRootRef Shadow Root 引用
 * @param previewContainerRef 预览容器引用
 * @param previewContentRef 预览内容引用（可选，外层滚动容器）
 * @param highlightFn 高亮函数
 * @returns 定位相关的方法
 */
export function useElementLocate(
  shadowRootRef: Ref<ShadowRoot | null>,
  previewContainerRef: Ref<HTMLElement | null>,
  previewContentRef: Ref<HTMLElement | null> | undefined,
  highlightFn: (element: Element) => void
) {
  /**
   * 尝试定位元素
   */
  function tryLocateElement(xpath: string): boolean {
    if (!shadowRootRef.value) {
      debugWarn('Shadow DOM 未初始化')
      return false
    }

    debugLog('尝试定位元素，xpath:', xpath)
    debugLog(
      'Shadow DOM children:',
      Array.from(shadowRootRef.value.children as HTMLCollectionOf<Element>).map(
        (el: Element) => el.tagName
      )
    )

    // 根据 XPath 查找元素
    const element = getElementByXPath(xpath, shadowRootRef.value)

    if (!element) {
      debugWarn(`未找到 XPath 对应的元素: ${xpath}`)
      debugWarn('Shadow DOM 结构:', {
        children: Array.from(shadowRootRef.value.children as HTMLCollectionOf<Element>).map(
          (el: Element) => ({
            tag: el.tagName,
            className: el.className,
          })
        ),
      })
      return false
    }

    debugLog('找到元素:', element.tagName, element.className)

    // 滚动到可视区域
    const scrollContainer = previewContentRef?.value || previewContainerRef.value
    if (scrollContainer) {
      scrollToElement(element, scrollContainer)
    }

    // 高亮元素（由外部控制高亮方式，如闪烁）
    highlightFn(element)

    return true
  }

  /**
   * 定位元素并滚动到可视区域
   * @param xpath XPath 路径
   * @param viewMode 视图模式
   * @param fileContent 文件内容
   * @param renderToShadow 渲染到 Shadow DOM 的函数
   * @returns 是否成功定位到元素
   */
  function locateElementByXPath(
    xpath: string,
    viewMode: Ref<'render' | 'source'>,
    fileContent: Ref<string>,
    renderToShadow: (content: string) => void
  ): boolean {
    debugLog('定位元素，xpath:', xpath)

    // 确保在渲染模式
    if (viewMode.value !== 'render') {
      viewMode.value = 'render'
      // 等待渲染完成
      nextTick(() => {
        if (fileContent.value) {
          renderToShadow(fileContent.value)
          // 再次尝试定位
          nextTick(() => {
            tryLocateElement(xpath)
          })
        }
      })
      return false
    }

    // 确保 Shadow DOM 已经渲染
    if (!shadowRootRef.value && fileContent.value) {
      nextTick(() => {
        renderToShadow(fileContent.value)
        nextTick(() => {
          tryLocateElement(xpath)
        })
      })
      return false
    }

    return tryLocateElement(xpath)
  }

  return {
    locateElementByXPath,
  }
}

