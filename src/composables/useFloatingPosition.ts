/**
 * 浮动定位功能 Composables
 */

import { computed, watch, watchEffect, onUnmounted, nextTick, type Ref } from 'vue'
import { useFloating, offset, flip, shift } from '@floating-ui/vue'

/**
 * 使用浮动定位功能
 * @param floatingRef 浮动元素引用
 * @param referenceElement 参考元素引用
 * @param visible 是否可见
 * @returns 浮动相关的状态和样式
 */
export function useFloatingPosition(
  floatingRef: Ref<HTMLElement | null>,
  referenceElement: Ref<Element | null>,
  visible: Ref<boolean>
) {
  // 使用 Floating UI 进行定位
  const { floatingStyles, update } = useFloating(referenceElement, floatingRef, {
    placement: 'bottom-start',
    middleware: [offset(10), flip(), shift({ padding: 10 })],
  })

  // 当参考元素或可见性改变时，更新定位
  watchEffect(() => {
    if (visible.value && referenceElement.value && floatingRef.value) {
      nextTick(() => {
        update()
      })
    }
  })

  // 监听参考元素变化，更新定位
  watch(
    referenceElement,
    () => {
      if (visible.value && referenceElement.value && floatingRef.value) {
        nextTick(() => {
          update()
        })
      }
    },
    { deep: true }
  )

  // 组件卸载时清理
  onUnmounted(() => {
    // Floating UI 会自动清理，这里不需要额外操作
  })

  return {
    floatingStyles,
    update,
  }
}

