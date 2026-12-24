<script setup lang="ts">
/** 业务设置各页的骨架：保存、取消、刷新都在页头，下面放卡片。 */
import { Refresh } from '@element-plus/icons-vue';

import { formatDateTime } from '@/shared/lib/date';
import PageHeader from '@/shared/ui/PageHeader.vue';

defineProps<{
  title: string;
  loading: boolean;
  loaded: boolean;
  dirty: boolean;
  saving: boolean;
  /** null = 从来没存过。 */
  updatedAt: number | null;
}>();

defineEmits<{ refresh: []; reset: []; save: [] }>();
</script>

<template>
  <div class="setting-page">
    <PageHeader :title="title">
      <template #actions>
        <span
          v-if="dirty"
          class="meta meta--dirty"
        >有未保存的更改</span>
        <span
          v-else-if="updatedAt"
          class="meta"
        >最后保存 {{ formatDateTime(updatedAt) }}</span>
        <el-button
          v-if="dirty"
          :disabled="saving"
          @click="$emit('reset')"
        >
          取消
        </el-button>
        <el-button
          v-else
          :icon="Refresh"
          :disabled="loading"
          @click="$emit('refresh')"
        >
          刷新
        </el-button>
        <el-button
          type="primary"
          :loading="saving"
          :disabled="!dirty"
          @click="$emit('save')"
        >
          保存
        </el-button>
      </template>
    </PageHeader>

    <div
      v-loading="loading"
      class="setting-page__body"
    >
      <slot v-if="loaded" />
      <el-empty
        v-else-if="!loading"
        description="没有读到设置"
      />
    </div>
  </div>
</template>

<style scoped>
.setting-page__body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 120px;
}

.meta {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.meta--dirty {
  color: var(--el-color-warning);
}

.meta + .el-button {
  margin-left: 2px;
}

.el-button + .el-button {
  margin-left: 0;
}
</style>
