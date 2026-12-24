<script setup lang="ts">
/**
 * 一个设置项占一行：名字在左，现在的值在右。说明收在问号里，不占版面。
 * `action` = 这一行点了会弹东西出来改（比如选模型）：整行都是点击区，悬停整行变色。
 */
import { QuestionFilled } from '@element-plus/icons-vue';

defineProps<{ label: string; tip?: string; action?: boolean }>();
</script>

<template>
  <div
    class="setting-row"
    :class="{ 'setting-row--action': action }"
  >
    <span class="setting-row__label">
      {{ label }}
      <el-tooltip
        v-if="tip"
        placement="top"
        popper-class="setting-row-tip"
        :content="tip"
      >
        <el-icon
          class="setting-row__tip"
          tabindex="0"
          role="img"
          :aria-label="tip"
          @click.stop
        ><QuestionFilled /></el-icon>
      </el-tooltip>
    </span>
    <div class="setting-row__value">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  min-height: 52px;
}

.setting-row + .setting-row {
  border-top: 1px solid var(--el-border-color-lighter);
}

/* 底色比内容宽一圈，分隔线还是原来那么长。垫在内容下面，所以内容要抬一层。 */
.setting-row--action {
  position: relative;
  cursor: pointer;
}

.setting-row--action::before {
  content: '';
  position: absolute;
  inset: 0 -12px;
  border-radius: 8px;
  transition: background-color 0.15s;
}

.setting-row--action:hover::before,
.setting-row--action:focus-within::before {
  background: var(--el-fill-color-light);
}

.setting-row--action:active::before {
  background: var(--el-fill-color);
}

.setting-row--action > * {
  position: relative;
}

.setting-row__label {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  color: var(--el-text-color-primary);
}

.setting-row__value {
  display: flex;
  flex: 1;
  justify-content: flex-end;
  min-width: 0;
}

.setting-row__tip {
  color: var(--el-text-color-placeholder);
  cursor: help;
}

.setting-row__tip:hover,
.setting-row__tip:focus-visible {
  color: var(--el-color-primary);
  outline: none;
}
</style>

<style>
.setting-row-tip {
  max-width: 280px;
  line-height: 1.6;
}
</style>
