<template>
  <div ref="filePreviewRef" class="file-preview">
    <div class="preview-header">
      <h3>文件预览</h3>
      <div class="preview-header-actions">
        <FileUploader
          :compact="true"
          :button-text="fileContent ? '重新选择文件' : '选择文件'"
          :has-file="!!fileContent"
          @file-uploaded="handleFileUploaded"
          @file-error="handleFileError"
        />
        <button
          v-if="fileContent && viewMode === 'render'"
          type="button"
          :class="['select-mode-button', { active: isSelectMode }]"
          @click="toggleSelectMode"
        >
          {{ isSelectMode ? '取消选中' : '选中元素' }}
        </button>
        <button
          v-if="fileContent && viewMode === 'render'"
          type="button"
          :class="['select-mode-button', { active: isBoxSelectMode }]"
          @click="toggleBoxSelectMode"
        >
          {{ isBoxSelectMode ? '取消框选' : '框选模式' }}
        </button>
        <button
          v-if="fileContent"
          type="button"
          class="toggle-button"
          @click="toggleViewMode"
        >
          {{ viewMode === 'render' ? '查看源码' : '查看渲染' }}
        </button>
      </div>
    </div>
    <div v-if="!fileContent" class="empty-state">
      <p>请先上传文件</p>
    </div>
    <div v-else class="preview-content-wrapper">
      <div
        v-if="viewMode === 'render'"
        ref="previewContentRef"
        :class="[
          'preview-content',
          { 'select-mode': isSelectMode, 'box-select-mode': isBoxSelectMode },
        ]"
        @mousedown="handleBoxSelectStart"
        @mousemove="handleBoxSelectMove"
        @mouseup="handleBoxSelectEnd"
        @mouseleave="handleBoxSelectEnd"
        @pointerdown="handleBoxSelectPointerDown"
        @pointermove="handleBoxSelectPointerMove"
        @pointerup="handleBoxSelectPointerUp"
        @pointerleave="handleBoxSelectPointerLeave"
        @pointercancel="handleBoxSelectPointerUp"
        @touchstart="handleBoxSelectStartTouch"
        @touchmove="handleBoxSelectMoveTouch"
        @touchend="handleBoxSelectEndTouch"
        @touchcancel="handleBoxSelectEndTouch"
      >
        <!-- 渲染模式：使用 Shadow DOM -->
        <div
          ref="previewContainerRef"
          :class="[
            'preview-container',
            { 'select-mode': isSelectMode, 'box-select-mode': isBoxSelectMode },
          ]"
          @click="handleContainerClick"
          @mouseup="handleBoxSelectEnd"
          @pointerup="handleBoxSelectPointerUp"
          @pointerleave="handleBoxSelectPointerLeave"
        />
        <!-- 框选区域 -->
        <div
          v-if="boxSelectRect"
          ref="boxSelectRectRef"
          class="box-select-rect"
          :style="boxSelectRectStyle"
        />
      </div>
      <!-- 源码模式 -->
      <pre v-else class="source-code">{{ fileContent }}</pre>
    </div>
    <!-- 评论框：移到最外层，避免被遮挡 -->
    <CommentBox
      v-if="commentBoxVisible"
      :reference-element="selectedElement"
      :visible="commentBoxVisible"
      :xpath="selectedXPath"
      :range="selectedRange"
      :user="defaultUser"
      @save="handleCommentSave"
      @cancel="handleCommentCancel"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, nextTick, onUnmounted } from 'vue'
import { CommentBox, FileUploader } from '@/components'
import { getXPath } from '@/utils/xpath'
import { debugLog } from '@/utils/logger'
import {
  renderToShadow as renderToShadowDOM,
  useElementHighlight,
  useElementLocate,
  useBoxSelect,
} from '@/composables'
import type { UploadedFile, FileReadResult } from '@/types/file'
import type { CommentCreateData } from '@/types/comment'

/**
 * 组件 Props 定义
 */
interface Props {
  file: UploadedFile | null
  defaultUser?: string
}

const props = withDefaults(defineProps<Props>(), {
  file: null,
  defaultUser: '用户',
})

/**
 * 组件事件定义
 */
interface Emits {
  (e: 'comment-created', data: CommentCreateData): void
  (e: 'file-uploaded', file: FileReadResult): void
  (e: 'file-error', error: string): void
}

const emits = defineEmits<Emits>()

/**
 * 预览模式：render（渲染）或 source（源码）
 */
type ViewMode = 'render' | 'source'

const viewMode = ref<ViewMode>('render')
const filePreviewRef = ref<HTMLElement | null>(null)
const previewContentRef = ref<HTMLElement | null>(null) // 外层滚动容器
const previewContainerRef = ref<HTMLElement | null>(null) // Shadow DOM 容器
const shadowRootRef = ref<ShadowRoot | null>(null)
const fileContent = ref<string>('')

// 评论相关状态
const commentBoxVisible = ref<boolean>(false)
const selectedXPath = ref<string>('')
const selectedElement = ref<Element | null>(null)

// 选中模式状态
const isSelectMode = ref<boolean>(false)
const isBoxSelectMode = ref<boolean>(false)

// 框选矩形引用（用于模板）
const boxSelectRectRef = ref<HTMLElement | null>(null)

// 使用 composables
const {
  highlightedElement,
  highlight,
  removeHighlight,
  blinkHighlight: blinkHighlightElement,
  cleanupBlinkTimer,
} = useElementHighlight(shadowRootRef)

// 使用框选 composable
const {
  boxSelectRect,
  boxSelectStart,
  isBoxSelecting,
  activePointerId,
  selectedRange,
  selectedElements,
  boxSelectRectStyle,
  getCoordinates: getBoxSelectCoordinates,
  clearBoxSelect,
  startBoxSelect,
  updateBoxSelectRect,
  detectElementsInBox,
} = useBoxSelect(previewContainerRef, shadowRootRef, previewContentRef)

/**
 * 切换预览模式
 */
function toggleViewMode(): void {
  viewMode.value = viewMode.value === 'render' ? 'source' : 'render'
}

/**
 * 渲染内容到 Shadow DOM
 */
function renderToShadow(content: string): void {
  renderToShadowDOM(content, previewContainerRef, shadowRootRef, setupEventListeners)
}

// 保存事件监听器引用，用于清理
let elementClickHandler: EventListener | null = null
let textSelectionHandler: EventListener | null = null

/**
 * 设置事件监听器（点击和文本选择）
 */
function setupEventListeners(shadowRoot: ShadowRoot): void {
  // 先移除旧的事件监听器（如果存在）
  if (elementClickHandler) {
    shadowRoot.removeEventListener('click', elementClickHandler, true)
  }
  if (textSelectionHandler) {
    shadowRoot.removeEventListener('mouseup', textSelectionHandler)
  }

  // 创建新的事件监听器
  elementClickHandler = handleElementClick as EventListener
  textSelectionHandler = handleTextSelectionDelay as EventListener

  // 监听点击事件（使用捕获阶段，确保能捕获所有点击）
  shadowRoot.addEventListener('click', elementClickHandler, true)

  // 监听文本选择事件（mouseup 后检查选择）
  shadowRoot.addEventListener('mouseup', textSelectionHandler)
}

/**
 * 延迟处理文本选择（确保选择已更新）
 */
function handleTextSelectionDelay(): void {
  // 延迟一小段时间，确保选择已更新
  setTimeout(() => {
    handleTextSelection()
  }, 10)
}

/**
 * 处理容器点击（用于点击空白处关闭评论框）
 */
function handleContainerClick(event: MouseEvent): void {
  // 如果点击的是容器本身而不是 Shadow DOM 内的元素，不做处理
  if (event.target === previewContainerRef.value) {
    commentBoxVisible.value = false
  }
}

/**
 * 切换选中模式
 */
function toggleSelectMode(): void {
  isSelectMode.value = !isSelectMode.value
  // 关闭选中模式时，关闭评论框并移除高亮
  if (!isSelectMode.value) {
    commentBoxVisible.value = false
    removeHighlight()
  }
  // 选中模式和框选模式互斥
  if (isSelectMode.value) {
    isBoxSelectMode.value = false
    clearBoxSelect()
  }
}

/**
 * 切换框选模式
 */
function toggleBoxSelectMode(): void {
  isBoxSelectMode.value = !isBoxSelectMode.value
  // 关闭框选模式时，清除框选区域和选中状态
  if (!isBoxSelectMode.value) {
    clearBoxSelect()
    commentBoxVisible.value = false
  }
  // 选中模式和框选模式互斥
  if (isBoxSelectMode.value) {
    isSelectMode.value = false
    removeHighlight()
  }
}



/**
 * 处理元素点击事件
 */
function handleElementClick(event: Event): void {
  const mouseEvent = event as MouseEvent
  const target = mouseEvent.target as Element

  if (!target || !shadowRootRef.value) {
    return
  }

  // 忽略点击评论框本身
  if ((target as Element).closest('.comment-box')) {
    return
  }

  // 如果已经有文本选中，不处理点击（文本选择优先）
  const selection = window.getSelection()
  if (selection && selection.toString().trim() !== '') {
    return
  }

  // 只有在选中模式下才弹出评论框
  if (!isSelectMode.value) {
    return
  }

  // 阻止默认行为（避免触发链接等）
  event.preventDefault()
  event.stopPropagation()

  // 获取 XPath
  const xpath = getXPath(target, shadowRootRef.value)
  selectedXPath.value = xpath
  selectedElement.value = target

  // 高亮选中的元素
  highlight(target)

  // 显示评论框（使用 Floating UI，只需要设置 visible）
  commentBoxVisible.value = true
}

/**
 * 处理文本选择事件
 */
function handleTextSelection(): void {
  // 文本选择也需要在选中模式下才弹出评论框
  if (!isSelectMode.value) {
    return
  }

  const selection = window.getSelection()
  if (!selection || selection.rangeCount === 0) {
    return
  }

  const selectedText = selection.toString().trim()
  if (selectedText === '') {
    return
  }

  const range = selection.getRangeAt(0)
  const container = range.commonAncestorContainer

  // 获取包含选中文本的元素
  let element: Element | null = null
  if (container.nodeType === Node.TEXT_NODE && container.parentElement) {
    element = container.parentElement
  } else if (container.nodeType === Node.ELEMENT_NODE) {
    element = container as Element
  }

  if (!element || !shadowRootRef.value) {
    return
  }

  // 检查元素是否在 Shadow DOM 中
  let shadowElement: Element | null = element
  while (shadowElement && shadowElement.getRootNode() !== shadowRootRef.value) {
    shadowElement = shadowElement.parentElement
    if (!shadowElement) {
      return
    }
  }

  if (!shadowElement) {
    return
  }

  // 获取 XPath
  const xpath = getXPath(shadowElement, shadowRootRef.value)
  selectedXPath.value = xpath
  selectedElement.value = shadowElement

  // 高亮选中的元素（文本选择时也高亮）
  highlight(shadowElement)

  // 显示评论框（使用 Floating UI，只需要设置 visible）
  commentBoxVisible.value = true
}


/**
 * 处理框选开始（鼠标事件）
 * 注意：如果浏览器支持 Pointer Events，优先使用 Pointer Events
 */
function handleBoxSelectStart(event: MouseEvent): void {
  // 如果浏览器支持 Pointer Events，让 pointerdown 处理，避免重复
  if (typeof PointerEvent !== 'undefined') {
    return
  }

  if (!isBoxSelectMode.value || !previewContainerRef.value || !shadowRootRef.value) {
    return
  }

  event.preventDefault()

  const coords = getBoxSelectCoordinates(event)
  if (!coords) {
    return
  }

  startBoxSelect(coords)
}

/**
 * 处理框选开始（触摸事件）
 */
function handleBoxSelectStartTouch(event: TouchEvent): void {
  if (!isBoxSelectMode.value || !previewContainerRef.value || !shadowRootRef.value) {
    return
  }

  event.preventDefault()

  const coords = getBoxSelectCoordinates(event)
  if (!coords) {
    return
  }

  startBoxSelect(coords)
}

/**
 * 处理框选移动（鼠标事件）
 * 注意：如果浏览器支持 Pointer Events，优先使用 Pointer Events
 */
function handleBoxSelectMove(event: MouseEvent): void {
  if (typeof PointerEvent !== 'undefined' && isBoxSelecting.value) {
    return
  }

  if (!isBoxSelectMode.value || !isBoxSelecting.value || !boxSelectStart.value || !previewContainerRef.value) {
    return
  }

  event.preventDefault()

  const coords = getBoxSelectCoordinates(event)
  if (!coords) {
    return
  }

  updateBoxSelectRect(coords)
  detectElementsInBox()
}

/**
 * 处理框选移动（触摸事件）
 */
function handleBoxSelectMoveTouch(event: TouchEvent): void {
  if (!isBoxSelectMode.value || !isBoxSelecting.value || !boxSelectStart.value || !previewContainerRef.value) {
    return
  }

  event.preventDefault()

  const coords = getBoxSelectCoordinates(event)
  if (!coords) {
    return
  }

  updateBoxSelectRect(coords)
  detectElementsInBox()
}

/**
 * 处理框选结束（通用逻辑）
 */
function finishBoxSelect(): void {
  // 如果没有在框选状态，直接返回
  if (!isBoxSelectMode.value || !isBoxSelecting.value) {
    return
  }

  // 先设置状态为 false，避免重复触发
  isBoxSelecting.value = false

  // 检查框选区域是否有效（必须有宽度和高度）
  if (!boxSelectRect.value || boxSelectRect.value.width === 0 || boxSelectRect.value.height === 0) {
    // 框选区域无效，清除状态
    boxSelectRect.value = null
    boxSelectStart.value = null
    activePointerId.value = null
    selectedRange.value = []
    selectedElements.value = []
    return
  }

  // 最终检测框选区域内的元素
  detectElementsInBox()

  // 使用 setTimeout 确保元素检测和 DOM 更新完成后再显示评论框
  setTimeout(() => {
    // 再次检测框选区域内的元素，确保检测完成
    if (boxSelectRect.value && boxSelectRect.value.width > 0 && boxSelectRect.value.height > 0) {
      detectElementsInBox()
    }

    debugLog('框选结束，检测到的元素数量:', selectedElements.value.length)
    debugLog('框选区域:', boxSelectRect.value)
    debugLog('选中的元素:', selectedElements.value)

    // 如果有选中元素，显示评论框
    if (selectedElements.value.length > 0) {
      // 使用第一个元素的 xpath 作为主要 xpath（向后兼容）
      if (shadowRootRef.value && selectedElements.value[0]) {
        selectedXPath.value = getXPath(selectedElements.value[0], shadowRootRef.value)
        selectedElement.value = selectedElements.value[0]
      }
      debugLog('显示评论框，xpath:', selectedXPath.value)
      commentBoxVisible.value = true
    } else {
      // 没有选中元素，清除框选区域
      debugLog('没有选中元素，清除框选区域')
      boxSelectRect.value = null
      boxSelectStart.value = null
      activePointerId.value = null
      selectedRange.value = []
      selectedElements.value = []
    }
  }, 0)
}

/**
 * 处理框选结束（鼠标事件）
 * 注意：如果浏览器支持 Pointer Events，优先使用 Pointer Events
 */
function handleBoxSelectEnd(event: MouseEvent): void {
  // 如果浏览器支持 Pointer Events，让 pointerup 处理，避免重复
  if (typeof PointerEvent !== 'undefined' && isBoxSelecting.value) {
    // 如果已经在框选状态，可能是由 pointer 事件触发的 mouse 事件，跳过
    // 但对于不支持 pointer events 的浏览器，仍然需要处理
    return
  }

  if (!isBoxSelectMode.value || !isBoxSelecting.value) {
    return
  }

  event.preventDefault()
  finishBoxSelect()
}

/**
 * 处理框选结束（触摸事件）
 */
function handleBoxSelectEndTouch(event: TouchEvent): void {
  event.preventDefault()
  finishBoxSelect()
}

/**
 * 处理框选开始（Pointer Events - 支持鼠标、触控板、触摸笔等）
 */
function handleBoxSelectPointerDown(event: PointerEvent): void {
  // 对于触控板，pointerType 通常是 'mouse'
  // 如果是触摸屏（pointerType === 'touch'），让 touchstart 处理
  if (event.pointerType === 'touch') {
    return // 让 touchstart 处理触摸事件
  }

  // 只处理主要按钮（通常是鼠标左键或触控板点击）
  if (event.button !== 0) {
    return // 只处理左键/主按钮
  }

  if (!isBoxSelectMode.value || !previewContainerRef.value || !shadowRootRef.value) {
    return
  }

  // 阻止默认行为，避免选中文本和滚动
  event.preventDefault()
  event.stopPropagation()

  const coords = getBoxSelectCoordinates(event)
  if (!coords) {
    return
  }

  startBoxSelect(coords)
  activePointerId.value = event.pointerId // 记录活动的指针 ID

  // 设置指针捕获，确保后续事件都能接收到（包括移出元素区域）
  // 注意：需要从实际的容器元素设置捕获，而不是从 event.target
  // 对于触控板，确保能捕获指针事件
  nextTick(() => {
    const containerElement = previewContainerRef.value
    if (containerElement && 'setPointerCapture' in containerElement) {
      try {
        containerElement.setPointerCapture(event.pointerId)
      } catch (error) {
        // 捕获失败时，仍然继续处理（有些浏览器可能不支持）
        debugLog('Pointer capture failed:', error)
      }
    }
  })
}

/**
 * 处理框选移动（Pointer Events）
 */
function handleBoxSelectPointerMove(event: PointerEvent): void {
  if (!isBoxSelectMode.value || !isBoxSelecting.value || !boxSelectStart.value || !previewContainerRef.value) {
    return
  }

  if (event.pointerType === 'touch') {
    return
  }

  if (!event.isPrimary) {
    return
  }

  event.preventDefault()
  event.stopPropagation()

  const coords = getBoxSelectCoordinates(event)
  if (!coords) {
    return
  }

  updateBoxSelectRect(coords)
  detectElementsInBox()
}

/**
 * 处理框选结束（Pointer Events）
 */
function handleBoxSelectPointerUp(event: PointerEvent): void {
  // 如果没有在框选状态，直接返回
  if (!isBoxSelectMode.value || !isBoxSelecting.value) {
    return
  }

  // 跳过触摸事件（让 touchend 处理）
  if (event.pointerType === 'touch') {
    return
  }

  // 检查是否是当前活动的指针（用于触控板场景）
  // 如果设置了 activePointerId，只处理对应的指针
  if (activePointerId.value !== null && activePointerId.value !== event.pointerId) {
    return
  }

  // 注意：在 pointerup 事件中，event.button 可能已经不再是 0（因为按钮已释放）
  // 所以不检查 event.button，只检查状态

  event.preventDefault()
  event.stopPropagation()

  // 释放指针捕获
  const containerElement = previewContainerRef.value
  if (containerElement) {
    try {
      containerElement.releasePointerCapture(event.pointerId)
    } catch {
      // 忽略释放失败的错误
    }
  }

  // 清除活动的指针 ID
  activePointerId.value = null

  // 确保完成框选
  finishBoxSelect()
}

/**
 * 处理指针离开（Pointer Events）
 * 当指针移出元素区域时触发，用于触控板场景
 */
function handleBoxSelectPointerLeave(event: PointerEvent): void {
  // 如果正在框选，且指针离开了预览区域，结束框选
  if (isBoxSelectMode.value && isBoxSelecting.value) {
    // 跳过触摸事件
    if (event.pointerType === 'touch') {
      return
    }

    // 检查是否是当前活动的指针
    if (activePointerId.value !== null && activePointerId.value !== event.pointerId) {
      return
    }

    event.preventDefault()
    event.stopPropagation()

    // 释放指针捕获
    const containerElement = previewContainerRef.value
    if (containerElement) {
      try {
        containerElement.releasePointerCapture(event.pointerId)
      } catch {
        // 忽略释放失败的错误
      }
    }

    // 清除活动的指针 ID
    activePointerId.value = null

    // 完成框选
    finishBoxSelect()
  }
}


/**
 * 处理评论保存
 */
function handleCommentSave(data: CommentCreateData): void {
  // 获取选中元素的 DOM 源码
  if (selectedElement.value) {
    // 使用 outerHTML 获取完整的 HTML 源码（包含元素本身）
    data.domSource = selectedElement.value.outerHTML
  }

  // 如果是框选模式，添加 range 字段
  if (selectedRange.value.length > 0) {
    data.range = selectedRange.value
  }

  emits('comment-created', data)
  commentBoxVisible.value = false
  selectedXPath.value = ''
  selectedElement.value = null
  selectedRange.value = []
  selectedElements.value = []

  // 清除文本选择
  const selection = window.getSelection()
  if (selection) {
    selection.removeAllRanges()
  }

  // 移除高亮（保存后可以选择是否保留，这里选择移除）
  if (isBoxSelectMode.value) {
    clearBoxSelect()
  } else {
    removeHighlight()
  }

  // 保存后保持选中模式，方便继续选择
}

/**
 * 处理评论取消
 */
function handleCommentCancel(): void {
  commentBoxVisible.value = false
  selectedXPath.value = ''
  selectedElement.value = null

  // 清除文本选择
  const selection = window.getSelection()
  if (selection) {
    selection.removeAllRanges()
  }

  // 移除高亮（取消评论时移除高亮）
  if (isBoxSelectMode.value) {
    clearBoxSelect()
  } else {
    removeHighlight()
  }

  // 取消后保持选中模式，方便继续选择
}

/**
 * 监听文件变化，更新预览内容
 */
watch(
  () => props.file,
  (newFile: UploadedFile | null) => {
    if (newFile) {
      fileContent.value = newFile.content
      // 重置为渲染模式
      viewMode.value = 'render'
      // 等待 DOM 更新后渲染到 Shadow DOM
      nextTick(() => {
        if (viewMode.value === 'render') {
          renderToShadow(fileContent.value)
        }
      })
    } else {
      fileContent.value = ''
      // 清空 Shadow DOM
      if (shadowRootRef.value) {
        shadowRootRef.value.innerHTML = ''
      }
      // 清空选中状态
      removeHighlight()
      selectedXPath.value = ''
      selectedElement.value = null
      highlightedElement.value = null
    }
  },
  { immediate: true }
)

/**
 * 监听 viewMode 变化，切换回渲染模式时重新渲染
 */
watch(
  () => viewMode.value,
  (newMode: ViewMode) => {
    if (newMode === 'render' && fileContent.value) {
      // 清除旧的 shadowRootRef，确保重新创建
      shadowRootRef.value = null
      // 等待 DOM 更新完成后再渲染（需要多个 tick 确保 DOM 完全创建）
      nextTick(() => {
        nextTick(() => {
          if (previewContainerRef.value) {
            renderToShadow(fileContent.value)
          }
        })
      })
    }
  }
)

/**
 * 组件挂载后，如果已有文件内容，渲染到 Shadow DOM
 */
onMounted(() => {
  if (fileContent.value && viewMode.value === 'render') {
    nextTick(() => {
      renderToShadow(fileContent.value)
    })
  }

  // 监听点击外部关闭评论框
  document.addEventListener('click', handleDocumentClick)
})

/**
 * 组件卸载前清理
 */
onUnmounted(() => {
  document.removeEventListener('click', handleDocumentClick)
  if (shadowRootRef.value && elementClickHandler) {
    shadowRootRef.value.removeEventListener('click', elementClickHandler, true)
  }
  if (shadowRootRef.value && textSelectionHandler) {
    shadowRootRef.value.removeEventListener('mouseup', textSelectionHandler)
  }
  elementClickHandler = null
  textSelectionHandler = null

  // 清除闪烁定时器
  cleanupBlinkTimer()
})

/**
 * 处理文档点击（用于点击外部关闭评论框）
 */
function handleDocumentClick(event: MouseEvent): void {
  const target = event.target as HTMLElement
  if (
    commentBoxVisible.value &&
    !target.closest('.comment-box') &&
    !target.closest('.preview-container')
  ) {
    commentBoxVisible.value = false
  }
}

// 使用元素定位 composable
const { locateElementByXPath: locateElementByXPathComposable } = useElementLocate(
  shadowRootRef,
  previewContainerRef,
  previewContentRef,
  (element: Element) => blinkHighlightElement(element, 3)
)

/**
 * 根据 XPath 定位元素并滚动到可视区域（包装 composable 的方法）
 */
function locateElementByXPath(xpath: string): boolean {
  return locateElementByXPathComposable(xpath, viewMode, fileContent, renderToShadow)
}

/**
 * 处理文件上传成功
 */
function handleFileUploaded(file: FileReadResult): void {
  emits('file-uploaded', file)
}

/**
 * 处理文件上传错误
 */
function handleFileError(error: string): void {
  emits('file-error', error)
}

// 暴露方法供父组件调用
defineExpose({
  locateElementByXPath,
})
</script>

<style scoped>
.file-preview {
  position: relative;
  height: min(60vh, 1080px);
  max-height: min(60vh, 1080px);
  display: flex;
  flex-direction: column;
  background-color: #fff;
  border: 1px solid #ddd;
  border-radius: 8px;
  overflow: hidden;
  min-height: 0;
}

.preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid #eee;
  background-color: #f8f9fa;
}

.preview-header h3 {
  margin: 0;
  font-size: 0.9375rem;
  font-weight: 600;
}

.preview-header-actions {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}

.select-mode-button {
  padding: 0.375rem 0.75rem;
  font-size: 0.8125rem;
  color: #28a745;
  background-color: transparent;
  border: 1px solid #28a745;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.select-mode-button:hover {
  color: #fff;
  background-color: #28a745;
}

.select-mode-button.active {
  color: #fff;
  background-color: #28a745;
  border-color: #28a745;
}

.select-mode-button.active:hover {
  background-color: #218838;
  border-color: #1e7e34;
}

.toggle-button {
  padding: 0.375rem 0.75rem;
  font-size: 0.8125rem;
  color: #007bff;
  background-color: transparent;
  border: 1px solid #007bff;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.toggle-button:hover {
  color: #fff;
  background-color: #007bff;
}

.empty-state {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 3rem;
  text-align: center;
  color: #6c757d;
  min-height: 0;
}

.preview-content-wrapper {
  position: relative;
  flex: 1;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.preview-content {
  position: relative;
  flex: 1;
  min-height: 0;
  overflow: auto;
}

.preview-container {
  width: 100%;
  min-height: 400px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  overflow: auto;
  background-color: #fff;
}

.preview-container.select-mode {
  cursor: crosshair;
}

.preview-content.select-mode {
  position: relative;
}

.preview-content.select-mode::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  z-index: 1;
  background: rgba(40, 167, 69, 0.05);
  border: 2px dashed rgba(40, 167, 69, 0.3);
  border-radius: 4px;
}

.preview-content.box-select-mode {
  position: relative;
  user-select: none;
  /* 触控板优化：防止滚动干扰 */
  touch-action: none;
  /* 防止文本选择 */
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
}

.box-select-rect {
  position: absolute;
  border: 2px dashed #007bff;
  background-color: rgba(0, 123, 255, 0.1);
  pointer-events: none;
  z-index: 1000;
}

.source-code {
  padding: 1rem;
  font-family: 'Courier New', Courier, monospace;
  font-size: 0.875rem;
  line-height: 1.5;
  background-color: #f8f9fa;
  border: 1px solid #dee2e6;
  border-radius: 4px;
  white-space: pre-wrap;
  word-wrap: break-word;
  overflow-x: auto;
}
</style>
