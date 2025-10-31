/**
 * XPath 工具函数
 */

/**
 * 获取元素在 Shadow DOM 中的 XPath
 * @param element 目标元素
 * @param shadowRoot Shadow DOM 根节点
 * @returns XPath 路径字符串（不包括 wrapper div）
 */
export function getXPath(element: Element, shadowRoot: ShadowRoot): string {
  if (element === shadowRoot.host || !element.parentElement) {
    return element.tagName.toLowerCase()
  }

  const parts: string[] = []
  let current: Element | null = element

  // 找到 Shadow DOM 的 wrapper 元素（通常是 div.shadow-content）
  const wrapper = Array.from(shadowRoot.children).find(
    (el) => el instanceof Element && el.tagName.toLowerCase() !== 'style' && el.tagName.toLowerCase() !== 'link'
  ) as Element | undefined

  // 遍历到 wrapper 或 Shadow Root（不包括 wrapper 本身）
  while (current && current.getRootNode() === shadowRoot) {
    // 如果当前元素就是 wrapper，停止遍历（不包括 wrapper 在路径中）
    if (wrapper && current === wrapper) {
      break
    }

    const parent: Element | null = current.parentElement
    if (!parent || parent.getRootNode() !== shadowRoot) {
      break
    }

    // 如果父元素是 wrapper，停止遍历（不包括 wrapper 在路径中）
    if (wrapper && parent === wrapper) {
      // 当前元素是 wrapper 的直接子元素，需要计算它在 wrapper 中的索引
      const siblings = Array.from(parent.children).filter(
        (el: Element) => el.tagName === current!.tagName
      )
      const index = siblings.indexOf(current) + 1

      if (siblings.length > 1) {
        parts.unshift(`${current.tagName.toLowerCase()}[${index}]`)
      } else {
        parts.unshift(current.tagName.toLowerCase())
      }
      break
    }

    // 找到同标签名的兄弟元素
    const siblings = Array.from(parent.children).filter(
      (el: Element) => el.tagName === current!.tagName
    )
    const index = siblings.indexOf(current) + 1

    if (siblings.length > 1) {
      parts.unshift(`${current.tagName.toLowerCase()}[${index}]`)
    } else {
      parts.unshift(current.tagName.toLowerCase())
    }

    current = parent
  }

  return parts.length > 0 ? parts.join('/') : element.tagName.toLowerCase()
}

/**
 * 根据 XPath 在 Shadow DOM 中查找元素
 * @param xpath XPath 路径
 * @param shadowRoot Shadow DOM 根节点
 * @returns 找到的元素，如果不存在则返回 null
 */
export function getElementByXPath(
  xpath: string,
  shadowRoot: ShadowRoot
): Element | null {
  try {
    if (!xpath || xpath.trim() === '') {
      return null
    }

    // 简化版：根据 tagName 和索引查找
    const parts = xpath.split('/').filter((part) => part.trim() !== '')
    
    if (parts.length === 0) {
      return null
    }

    // Shadow DOM 的结构通常是：
    // shadowRoot
    //   - style/link 元素（样式）
    //   - div.shadow-content (wrapper，包含实际内容)
    // 
    // 所以我们需要先找到实际的根元素（通常是 div.shadow-content 或第一个元素节点）
    // 从 Shadow DOM 的根节点开始查找
    // 首先找到内容容器（通常是 div.shadow-content 或其他元素节点）
    const contentWrapper = Array.from(shadowRoot.children).find(
      (el) => el instanceof Element && el.tagName.toLowerCase() !== 'style' && el.tagName.toLowerCase() !== 'link'
    ) as Element | undefined

    if (!contentWrapper) {
      // 如果没有找到 wrapper，尝试从所有子元素中查找
      const allElements = Array.from(shadowRoot.children).filter(
        (el) => el instanceof Element
      ) as Element[]
      
      if (allElements.length === 0) {
        return null
      }

      // 如果只有一个元素，直接使用它
      const rootElement = allElements[0]
      if (!rootElement) {
        return null
      }

      // 从根元素开始查找路径
      return findElementByParts(parts, rootElement)
    }

    // 从 wrapper 内部开始查找整个路径
    // 注意：getXPath 生成的路径不包括 wrapper，所以直接从 wrapper 内部查找
    return findElementByParts(parts, contentWrapper)
  } catch (error) {
    console.error('getElementByXPath error:', error, 'xpath:', xpath)
    return null
  }
}

/**
 * 从根元素开始，根据路径部分查找元素
 * @param parts 路径部分数组
 * @param rootElement 根元素
 * @returns 找到的元素，如果不存在则返回 null
 */
function findElementByParts(parts: string[], rootElement: Element): Element | null {
  if (parts.length === 0) {
    return rootElement
  }

  let element: Element | null = rootElement

  for (const part of parts) {
    if (!part || !element) {
      return null
    }

    const match = part.match(/^([a-z]+)(?:\[(\d+)\])?$/)
    if (!match) {
      return null
    }

    const [, tagName, indexStr] = match
    const children: Element[] = Array.from(element.children).filter(
      (el: Element) => el.tagName.toLowerCase() === tagName
    )

    if (indexStr) {
      const index = parseInt(indexStr, 10) - 1
      if (index < 0 || index >= children.length) {
        return null
      }
      element = children[index] || null
    } else {
      element = children[0] || null
    }

    if (!element) {
      return null
    }
  }

  return element
}
