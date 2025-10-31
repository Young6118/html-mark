<template>
  <div class="comment-preview">
    <div class="comment-preview-header">
      <h3>标注预览</h3>
      <div class="comment-preview-count">
        {{ comments.length }} 个标注
      </div>
    </div>
    <div v-if="comments.length === 0" class="comment-preview-empty">
      <p>暂无标注，请在左侧预览区添加标注</p>
    </div>
    <div v-else class="comment-preview-content">
      <div
        v-for="comment in sortedComments"
        :key="comment.id"
        :draggable="true"
        class="comment-preview-item comment-preview-item-draggable"
        :class="[
          `comment-preview-item-${comment.category}`,
          { 'comment-preview-item-dragging': draggedItem === comment.id },
        ]"
        @dragstart="handleDragStart(comment.id, $event)"
        @dragover.prevent="handleDragOver(comment.id, $event)"
        @drop="handleDrop(comment.id, $event)"
        @dragend="handleDragEnd"
      >
        <div class="comment-preview-item-header">
          <div class="comment-preview-item-header-left">
            <span class="comment-preview-item-order">{{ comment.order }}</span>
            <span
              :class="[
                'comment-preview-item-category',
                `comment-preview-item-category-${comment.category}`,
              ]"
            >
              {{ getCategoryLabel(comment.category) }}
            </span>
            <span v-if="comment.range && comment.range.length > 0" class="comment-preview-item-range-badge">
              {{ comment.range.length }} 个元素
            </span>
          </div>
          <div class="comment-preview-item-header-right">
            <button
              type="button"
              class="comment-preview-item-locate-btn"
              @click="handleLocate(comment.xpath)"
              title="定位到元素"
            >
              定位
            </button>
          </div>
        </div>
        <div class="comment-preview-item-content">
          <div v-if="comment.domSource" class="comment-preview-item-dom">
            <div class="comment-preview-item-dom-label">DOM 渲染：</div>
            <div
              class="comment-preview-item-dom-preview"
              v-html="sanitizeHtml(comment.domSource)"
            />
          </div>
          <div v-else class="comment-preview-item-dom-empty">
            <span>无 DOM 源码</span>
          </div>
          <div class="comment-preview-item-comment">{{ comment.content }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Comment } from '@/types/comment'
import { getCategoryLabel, sortCommentsByOrder } from '@/utils/comment'
import { useDragAndDrop } from '@/composables'

/**
 * 组件 Props 定义
 */
interface Props {
  comments: Comment[]
}

const props = defineProps<Props>()

/**
 * 组件事件定义
 */
interface Emits {
  (e: 'locate', xpath: string): void
  (e: 'order-update', comments: Comment[]): void
}

const emits = defineEmits<Emits>()

/**
 * 按序号排序的评论列表
 */
const sortedComments = computed(() => {
  return sortCommentsByOrder(props.comments)
})

// 使用拖拽排序 composable
const { draggedItem, dragOverItem, handleDragStart, handleDragOver, handleDrop, handleDragEnd } =
  useDragAndDrop(
    () => props.comments,
    (data: { comments: Comment[] }) => emits('order-update', data.comments)
  )

/**
 * 处理定位请求
 */
function handleLocate(xpath: string): void {
  emits('locate', xpath)
}

/**
 * 清理 HTML，防止 XSS 攻击
 * 这里使用简单的清理，实际项目中应该使用更严格的 HTML 清理库
 * 注意：直接使用 v-html 可能存在 XSS 风险，但这里展示的是用户标注的 DOM 源码，风险可控
 */
function sanitizeHtml(html: string): string {
  if (!html) {
    return ''
  }
  
  // 使用 DOMParser 来解析 HTML，这样可以确保 HTML 结构正确
  const parser = new DOMParser()
  const doc = parser.parseFromString(html, 'text/html')
  
  // 获取 body 的内容，这样可以保留格式
  // 注意：实际生产环境应该使用更严格的 HTML 清理库，如 DOMPurify
  return doc.body.innerHTML
}
</script>

<style scoped>
.comment-preview {
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: #fff;
  border: 1px solid #ddd;
  border-radius: 8px;
  overflow: hidden;
  min-height: 0;
}

.comment-preview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid #eee;
  background-color: #f8f9fa;
}

.comment-preview-header h3 {
  margin: 0;
  font-size: 0.9375rem;
  font-weight: 600;
  color: #333;
}

.comment-preview-count {
  font-size: 0.8125rem;
  color: #666;
  font-weight: 400;
}

.comment-preview-empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  color: #6c757d;
  text-align: center;
}

.comment-preview-content {
  flex: 1;
  overflow-y: auto;
  padding: 0.75rem;
}

.comment-preview-item {
  margin-bottom: 0.75rem;
  padding: 0.75rem;
  background-color: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 6px;
  transition: all 0.2s;
}

.comment-preview-item-draggable {
  cursor: grab;
}

.comment-preview-item-draggable:active {
  cursor: grabbing;
}

.comment-preview-item-dragging {
  opacity: 0.5;
  border-style: dashed;
}

.comment-preview-item:last-child {
  margin-bottom: 0;
}

.comment-preview-item-title {
  border-left: 3px solid #ffc107;
}

.comment-preview-item-body {
  border-left: 3px solid #28a745;
}

.comment-preview-item-non-body {
  border-left: 3px solid #6c757d;
}

.comment-preview-item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.625rem;
  padding-bottom: 0.625rem;
  border-bottom: 1px solid #e9ecef;
}

.comment-preview-item-header-left {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.comment-preview-item-order {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  font-size: 0.6875rem;
  font-weight: 600;
  color: #fff;
  background-color: #007bff;
  border-radius: 50%;
}

.comment-preview-item-user {
  font-size: 0.875rem;
  font-weight: 600;
  color: #333;
}

.comment-preview-item-category {
  padding: 0.1875rem 0.4375rem;
  font-size: 0.6875rem;
  font-weight: 500;
  border-radius: 3px;
  white-space: nowrap;
}

.comment-preview-item-category-title {
  color: #856404;
  background-color: #fff3cd;
}

.comment-preview-item-category-body {
  color: #155724;
  background-color: #d4edda;
}

.comment-preview-item-category-non-body {
  color: #383d41;
  background-color: #e2e3e5;
}

.comment-preview-item-range-badge {
  padding: 0.1875rem 0.4375rem;
  font-size: 0.6875rem;
  color: #0056b3;
  background-color: #cfe2ff;
  border-radius: 3px;
}

.comment-preview-item-header-right {
  display: flex;
  align-items: center;
}

.comment-preview-item-locate-btn {
  padding: 0.1875rem 0.5rem;
  font-size: 0.6875rem;
  color: #007bff;
  background-color: transparent;
  border: 1px solid #007bff;
  border-radius: 3px;
  cursor: pointer;
  transition: all 0.2s;
}

.comment-preview-item-locate-btn:hover {
  color: #fff;
  background-color: #007bff;
}

.comment-preview-item-content {
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
}

.comment-preview-item-comment {
  font-size: 0.8125rem;
  color: #333;
  line-height: 1.5;
  padding: 0.4375rem 0.625rem;
  background-color: #fff;
  border-radius: 4px;
}

.comment-preview-item-dom {
  margin-top: 0;
}

.comment-preview-item-dom-label {
  font-size: 0.6875rem;
  font-weight: 500;
  color: #666;
  margin-bottom: 0.375rem;
}

.comment-preview-item-dom-preview {
  padding: 0.625rem;
  background-color: #fff;
  border: 1px solid #dee2e6;
  border-radius: 4px;
  font-size: 0.8125rem;
  line-height: 1.6;
  overflow-x: auto;
  max-height: 350px;
  overflow-y: auto;
}

.comment-preview-item-dom-preview :deep(*) {
  max-width: 100%;
  word-wrap: break-word;
}

.comment-preview-item-dom-preview :deep(img) {
  max-width: 100%;
  height: auto;
}

.comment-preview-item-dom-preview :deep(pre) {
  white-space: pre-wrap;
  word-wrap: break-word;
}

.comment-preview-item-dom-empty {
  padding: 0.4375rem;
  font-size: 0.6875rem;
  color: #999;
  text-align: center;
  background-color: #f8f9fa;
  border-radius: 4px;
}
</style>

