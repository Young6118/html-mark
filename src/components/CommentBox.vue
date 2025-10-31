<template>
  <Teleport to="body">
    <div v-if="visible" ref="floatingRef" class="comment-box" :style="floatingStyles">
      <div class="comment-box-header">
      <div class="comment-box-header-left">
        <span class="comment-box-title">添加评论</span>
        <span v-if="props.range && props.range.length > 0" class="comment-box-range-info">
          (已选中 {{ props.range.length }} 个元素)
        </span>
      </div>
      <button
        type="button"
        class="comment-box-close"
        @click="handleCancel"
        aria-label="关闭"
      >
        ×
      </button>
    </div>
    <div class="comment-box-body">
      <div class="comment-box-field">
        <label for="comment-user">用户：</label>
        <input
          id="comment-user"
          v-model="localUser"
          type="text"
          class="comment-box-input"
          placeholder="请输入用户名"
          maxlength="50"
        />
      </div>
      <div class="comment-box-field">
        <label for="comment-content">评论内容：</label>
        <textarea
          id="comment-content"
          v-model="localContent"
          class="comment-box-textarea"
          placeholder="请输入评论内容"
          rows="4"
          maxlength="500"
        />
      </div>
      <div class="comment-box-field">
        <label>类别：</label>
        <div class="comment-box-category-group">
          <label class="comment-box-category-option">
            <input
              v-model="localCategory"
              type="radio"
              value="title"
              class="comment-box-radio"
            />
            <span>标题</span>
          </label>
          <label class="comment-box-category-option">
            <input
              v-model="localCategory"
              type="radio"
              value="body"
              class="comment-box-radio"
            />
            <span>正文</span>
          </label>
          <label class="comment-box-category-option">
            <input
              v-model="localCategory"
              type="radio"
              value="non-body"
              class="comment-box-radio"
            />
            <span>非正文</span>
          </label>
        </div>
      </div>
      <div class="comment-box-actions">
        <button
          type="button"
          class="comment-box-btn comment-box-btn-cancel"
          @click="handleCancel"
        >
          取消
        </button>
        <button
          type="button"
          class="comment-box-btn comment-box-btn-save"
          :disabled="!canSave"
          @click="handleSave"
        >
          保存
        </button>
      </div>
    </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed, watch, watchEffect, onUnmounted, nextTick } from 'vue'
import { useFloating, offset, flip, shift } from '@floating-ui/vue'
import type { CommentCreateData, CommentCategory } from '@/types/comment'

/**
 * 组件 Props 定义
 */
interface Props {
  visible: boolean
  referenceElement: Element | null
  xpath: string
  range?: string[] // 框选模式下的多个元素 xpath 数组
  user?: string
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  referenceElement: null,
  xpath: '',
  range: () => [],
  user: '',
})

/**
 * 组件事件定义
 */
interface Emits {
  (e: 'save', data: CommentCreateData): void
  (e: 'cancel'): void
}

const emits = defineEmits<Emits>()

const localUser = ref<string>('')
const localContent = ref<string>('')
const localCategory = ref<CommentCategory>('body') // 默认选择"正文"
const floatingRef = ref<HTMLElement | null>(null)

// 创建虚拟的 reference element（用于处理 Shadow DOM 中的元素）
// virtualReference 每次调用 getBoundingClientRect 时都重新计算，确保位置是最新的
const virtualReference = computed(() => {
  if (!props.referenceElement || !props.visible) {
    return null
  }

  return {
    getBoundingClientRect() {
      // 每次都重新计算，确保位置是最新的
      if (!props.referenceElement) {
        return {
          width: 0,
          height: 0,
          x: 0,
          y: 0,
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
        }
      }
      const rect = props.referenceElement.getBoundingClientRect()
      return {
        width: rect.width,
        height: rect.height,
        x: rect.x,
        y: rect.y,
        top: rect.top,
        left: rect.left,
        right: rect.right,
        bottom: rect.bottom,
      }
    },
  }
})

// 使用 Floating UI 进行定位
const reference = computed(() => virtualReference.value)
const { floatingStyles, update } = useFloating(reference, floatingRef, {
  placement: 'top',
  middleware: [
    offset(8),
    flip({
      fallbackPlacements: ['bottom', 'right', 'left'],
    }),
    shift({
      padding: 8,
    }),
  ],
})

// 监听 visible 和 referenceElement 变化，更新定位
watch(
  [() => props.visible, () => props.referenceElement],
  () => {
    if (props.visible && props.referenceElement) {
      nextTick(() => {
        update()
      })
    }
  },
  { immediate: true }
)

// 自动更新定位（处理滚动、窗口大小变化等情况）
let rafId: number | null = null
let scrollHandler: (() => void) | null = null
let resizeHandler: (() => void) | null = null

// 使用 watchEffect 监听 referenceElement，确保位置始终是最新的
watchEffect(() => {
  // 先清理旧的更新机制
  if (rafId !== null) {
    cancelAnimationFrame(rafId)
    rafId = null
  }
  if (scrollHandler) {
    window.removeEventListener('scroll', scrollHandler, true)
    scrollHandler = null
  }
  if (resizeHandler) {
    window.removeEventListener('resize', resizeHandler)
    resizeHandler = null
  }

  // 如果可见且有参考元素，启动自动更新
  if (props.visible && props.referenceElement && floatingRef.value) {
    // 使用 requestAnimationFrame 定期更新位置
    // 这样即使元素移动，评论框也会跟随
    const updatePosition = () => {
      if (props.visible && props.referenceElement && floatingRef.value) {
        update()
        rafId = requestAnimationFrame(updatePosition)
      } else {
        rafId = null
      }
    }

    // 启动自动更新
    rafId = requestAnimationFrame(updatePosition)

    // 监听滚动和窗口大小变化
    scrollHandler = () => {
      update()
    }
    resizeHandler = () => {
      update()
    }

    window.addEventListener('scroll', scrollHandler, true)
    window.addEventListener('resize', resizeHandler)
  }
})

onUnmounted(() => {
  if (rafId !== null) {
    cancelAnimationFrame(rafId)
    rafId = null
  }
  if (scrollHandler) {
    window.removeEventListener('scroll', scrollHandler, true)
    scrollHandler = null
  }
  if (resizeHandler) {
    window.removeEventListener('resize', resizeHandler)
    resizeHandler = null
  }
})

/**
 * 是否可以保存（用户名和内容都不为空）
 */
const canSave = computed(
  () => localUser.value.trim() !== '' && localContent.value.trim() !== ''
)

/**
 * 监听 props.user 变化，初始化本地值
 */
watch(
  () => props.user,
  (newUser: string) => {
    if (newUser && !localUser.value) {
      localUser.value = newUser
    }
  },
  { immediate: true }
)

/**
 * 监听 visible 变化，重置表单
 */
watch(
  () => props.visible,
  (isVisible: boolean) => {
    if (isVisible) {
      // 如果 props.user 有值，使用 props.user，否则使用本地值
      localUser.value = props.user || localUser.value || ''
      localContent.value = ''
      localCategory.value = 'body' // 重置为默认值"正文"
    }
  }
)

/**
 * 处理保存
 */
function handleSave(): void {
  if (!canSave.value) {
    return
  }

  emits('save', {
    xpath: props.xpath,
    range: props.range && props.range.length > 0 ? props.range : undefined,
    user: localUser.value.trim(),
    content: localContent.value.trim(),
    category: localCategory.value,
  })
}

/**
 * 处理取消
 */
function handleCancel(): void {
  emits('cancel')
}
</script>

<style scoped>
.comment-box {
  position: fixed;
  z-index: 9999;
  width: 320px;
  background-color: #fff;
  border: 1px solid #ddd;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.comment-box-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid #eee;
  background-color: #f8f9fa;
  border-radius: 8px 8px 0 0;
}

.comment-box-header-left {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.comment-box-title {
  font-weight: 600;
  font-size: 0.875rem;
  color: #333;
}

.comment-box-range-info {
  font-size: 0.75rem;
  color: #666;
  font-weight: normal;
}

.comment-box-close {
  width: 24px;
  height: 24px;
  padding: 0;
  font-size: 1.25rem;
  line-height: 1;
  color: #999;
  background: none;
  border: none;
  cursor: pointer;
  transition: color 0.2s;
}

.comment-box-close:hover {
  color: #333;
}

.comment-box-body {
  padding: 1rem;
}

.comment-box-field {
  margin-bottom: 1rem;
}

.comment-box-field:last-of-type {
  margin-bottom: 1.5rem;
}

.comment-box-field label {
  display: block;
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: #666;
}

.comment-box-input,
.comment-box-textarea {
  width: 100%;
  padding: 0.5rem;
  font-size: 0.875rem;
  color: #333;
  background-color: #fff;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-family: inherit;
  resize: vertical;
}

.comment-box-input:focus,
.comment-box-textarea:focus {
  outline: none;
  border-color: #007bff;
  box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.1);
}

.comment-box-category-group {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.comment-box-category-option {
  display: flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.875rem;
  color: #666;
  cursor: pointer;
  user-select: none;
}

.comment-box-category-option:hover {
  color: #333;
}

.comment-box-radio {
  width: 16px;
  height: 16px;
  margin: 0;
  cursor: pointer;
  accent-color: #007bff;
}

.comment-box-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
}

.comment-box-btn {
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.comment-box-btn-cancel {
  color: #666;
  background-color: #fff;
}

.comment-box-btn-cancel:hover {
  background-color: #f8f9fa;
}

.comment-box-btn-save {
  color: #fff;
  background-color: #007bff;
  border-color: #007bff;
}

.comment-box-btn-save:hover:not(:disabled) {
  background-color: #0056b3;
  border-color: #0056b3;
}

.comment-box-btn-save:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
