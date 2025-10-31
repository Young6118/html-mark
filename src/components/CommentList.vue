<template>
  <div class="comment-list">
    <div class="comment-list-header">
      <h3>评论列表 ({{ comments.length }})</h3>
      <button
        v-if="comments.length > 0"
        type="button"
        class="comment-list-copy-btn"
        @click="handleCopyJSON"
      >
        复制 JSON
      </button>
    </div>
    <div v-if="comments.length === 0" class="comment-list-empty">
      <p>暂无评论，点击页面元素或选择文本添加评论</p>
    </div>
    <div v-else class="comment-list-content">
      <div
        v-for="comment in sortedComments"
        :key="comment.id"
        :draggable="true"
        class="comment-list-item comment-list-item-clickable comment-list-item-draggable"
        :class="{ 'comment-list-item-dragging': draggedItem === comment.id }"
        @click="handleCommentClick(comment.xpath)"
        @dragstart="handleDragStart(comment.id, $event)"
        @dragover.prevent="handleDragOver(comment.id, $event)"
        @drop="handleDrop(comment.id, $event)"
        @dragend="handleDragEnd"
      >
        <div class="comment-list-item-order">{{ comment.order }}</div>
        <div class="comment-list-item-header">
          <div class="comment-list-item-header-left">
            <span class="comment-list-item-user">{{ comment.user }}</span>
            <span
              :class="[
                'comment-list-item-category',
                `comment-list-item-category-${comment.category}`,
              ]"
            >
              {{ getCategoryLabel(comment.category) }}
            </span>
          </div>
          <span class="comment-list-item-time">{{ formatTime(comment.createdAt) }}</span>
        </div>
        <div class="comment-list-item-xpath">XPath: {{ comment.xpath }}</div>
        <div v-if="comment.range && comment.range.length > 0" class="comment-list-item-range">
          <div class="comment-list-item-range-label">框选范围 ({{ comment.range.length }} 个元素)：</div>
          <div class="comment-list-item-range-items">
            <div
              v-for="(xpath, index) in comment.range"
              :key="index"
              class="comment-list-item-range-item"
            >
              {{ index + 1 }}. {{ xpath }}
            </div>
          </div>
        </div>
        <div v-if="comment.domSource" class="comment-list-item-dom">
          <div class="comment-list-item-dom-label">DOM 源码：</div>
          <pre class="comment-list-item-dom-source">{{ comment.domSource }}</pre>
        </div>
        <div class="comment-list-item-content">{{ comment.content }}</div>
      </div>
    </div>
    <div class="comment-list-json">
      <div class="comment-list-json-header">
        <strong>JSON 数据：</strong>
      </div>
      <pre class="comment-list-json-content">{{ jsonString }}</pre>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { Comment } from '@/types/comment'
import {
  getCategoryLabel,
  sortCommentsByOrder,
  formatTime,
  generateCommentsJSON,
} from '@/utils/comment'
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

/**
 * JSON 字符串
 */
const jsonString = computed(() => {
  return generateCommentsJSON(sortedComments.value)
})

// 使用拖拽排序 composable
const { draggedItem, dragOverItem, handleDragStart, handleDragOver, handleDrop, handleDragEnd } =
  useDragAndDrop(
    () => props.comments,
    (data: { comments: Comment[] }) => emits('order-update', data.comments)
  )


/**
 * 复制 JSON 到剪贴板
 */
async function handleCopyJSON(): Promise<void> {
  try {
    await navigator.clipboard.writeText(jsonString.value)
    alert('JSON 已复制到剪贴板')
  } catch (error) {
    console.error('复制失败:', error)
    alert('复制失败，请手动复制')
  }
}

/**
 * 处理评论项点击
 */
function handleCommentClick(xpath: string): void {
  emits('locate', xpath)
}
</script>

<style scoped>
.comment-list {
  margin-top: 2rem;
  padding: 1.5rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  background-color: #fff;
}

.comment-list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid #eee;
}

.comment-list-header h3 {
  margin: 0;
  font-size: 0.9375rem;
  font-weight: 600;
}

.comment-list-copy-btn {
  padding: 0.375rem 0.75rem;
  font-size: 0.8125rem;
  color: #fff;
  background-color: #007bff;
  border: 1px solid #007bff;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.comment-list-copy-btn:hover {
  background-color: #0056b3;
}

.comment-list-empty {
  padding: 2rem;
  text-align: center;
  color: #6c757d;
}

.comment-list-content {
  margin-bottom: 1.5rem;
}

.comment-list-item {
  position: relative;
  padding: 1rem;
  margin-bottom: 1rem;
  background-color: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 4px;
  display: flex;
  flex-direction: column;
}

.comment-list-item:last-child {
  margin-bottom: 0;
}

.comment-list-item-clickable {
  cursor: pointer;
  transition: all 0.2s;
}

.comment-list-item-clickable:hover {
  background-color: #e9ecef;
  border-color: #007bff;
  box-shadow: 0 2px 4px rgba(0, 123, 255, 0.1);
}

.comment-list-item-draggable {
  cursor: grab;
}

.comment-list-item-draggable:active {
  cursor: grabbing;
}

.comment-list-item-dragging {
  opacity: 0.5;
  border-style: dashed;
}

.comment-list-item-order {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  font-size: 0.75rem;
  font-weight: 600;
  color: #fff;
  background-color: #007bff;
  border-radius: 50%;
  z-index: 1;
}

.comment-list-item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
}

.comment-list-item-header-left {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.comment-list-item-user {
  font-weight: 600;
  color: #007bff;
}

.comment-list-item-time {
  font-size: 0.75rem;
  color: #6c757d;
}

.comment-list-item-category {
  padding: 0.1875rem 0.4375rem;
  font-size: 0.6875rem;
  font-weight: 500;
  border-radius: 10px;
  white-space: nowrap;
}

.comment-list-item-category-title {
  color: #fff;
  background-color: #dc3545;
}

.comment-list-item-category-body {
  color: #fff;
  background-color: #28a745;
}

.comment-list-item-category-non-body {
  color: #fff;
  background-color: #ffc107;
}

.comment-list-item-xpath {
  margin-bottom: 0.5rem;
  font-size: 0.75rem;
  font-family: 'Courier New', Courier, monospace;
  color: #666;
  word-break: break-all;
}

.comment-list-item-range {
  margin-bottom: 0.5rem;
}

.comment-list-item-range-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: #666;
  margin-bottom: 0.25rem;
}

.comment-list-item-range-items {
  padding: 0.5rem;
  background-color: #f1f3f5;
  border: 1px solid #dee2e6;
  border-radius: 4px;
  max-height: 150px;
  overflow-y: auto;
}

.comment-list-item-range-item {
  font-size: 0.7rem;
  font-family: 'Courier New', Courier, monospace;
  color: #495057;
  padding: 0.25rem 0;
  word-break: break-all;
}

.comment-list-item-dom {
  margin-bottom: 0.5rem;
}

.comment-list-item-dom-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: #666;
  margin-bottom: 0.25rem;
}

.comment-list-item-dom-source {
  padding: 0.5rem;
  font-size: 0.7rem;
  font-family: 'Courier New', Courier, monospace;
  background-color: #f1f3f5;
  border: 1px solid #dee2e6;
  border-radius: 4px;
  overflow-x: auto;
  white-space: pre-wrap;
  word-wrap: break-word;
  color: #495057;
  margin: 0;
  max-height: 200px;
  overflow-y: auto;
}

.comment-list-item-content {
  color: #333;
  line-height: 1.6;
  white-space: pre-wrap;
  word-wrap: break-word;
}

.comment-list-json {
  padding-top: 1rem;
  border-top: 1px solid #eee;
}

.comment-list-json-header {
  margin-bottom: 0.5rem;
  font-size: 0.875rem;
  color: #666;
}

.comment-list-json-content {
  padding: 1rem;
  font-size: 0.75rem;
  font-family: 'Courier New', Courier, monospace;
  background-color: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 4px;
  overflow-x: auto;
  white-space: pre;
  word-wrap: break-word;
}
</style>
