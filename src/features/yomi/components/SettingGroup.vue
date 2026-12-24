<script setup lang="ts">
/** 卡片里的一组设置项，可以带一个小标题。一个开关和它管的那几行放在同一组里。 */
defineProps<{ title?: string }>();
</script>

<template>
  <section class="setting-group">
    <h2
      v-if="title"
      class="setting-group__title"
    >
      {{ title }}
    </h2>
    <slot />
  </section>
</template>

<style scoped>
.setting-group + .setting-group {
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--el-border-color-lighter);
}

.setting-group__title {
  margin: 0;
  padding: 16px 0 2px;
  font-size: 12px;
  font-weight: 500;
  color: var(--el-text-color-secondary);
}
</style>
