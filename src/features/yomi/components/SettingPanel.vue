<script setup lang="ts">
/**
 * 设置页的那张卡片，一页只有一张。分几块时顶上是 tab，每个 tab 是一个路由。
 * 里面是一行一个设置项的列表：名字在左，值在右。
 */
defineProps<{
  tabs?: ReadonlyArray<{ label: string; to: string }>;
  /** tab 导航的无障碍名称。 */
  label?: string;
}>();
</script>

<template>
  <section class="setting-panel">
    <nav
      v-if="tabs"
      class="setting-panel__tabs"
      :aria-label="label"
    >
      <router-link
        v-for="tab in tabs"
        :key="tab.to"
        :to="tab.to"
        class="tab"
        exact-active-class="tab--active"
      >
        {{ tab.label }}
      </router-link>
    </nav>
    <div class="setting-panel__body">
      <slot />
    </div>
  </section>
</template>

<style scoped>
.setting-panel {
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
  background: var(--el-bg-color);
}

.setting-panel__tabs {
  display: flex;
  gap: 24px;
  padding: 0 24px;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.setting-panel__body {
  padding: 4px 24px 8px;
}

.tab {
  position: relative;
  padding: 13px 2px;
  font-size: 14px;
  color: var(--el-text-color-regular);
  text-decoration: none;
  transition: color 0.15s;
}

.tab:hover {
  color: var(--el-color-primary);
}

.tab--active {
  color: var(--el-color-primary);
  font-weight: 500;
}

.tab--active::after {
  content: '';
  position: absolute;
  inset: auto 0 -1px;
  height: 2px;
  background: var(--el-color-primary);
}
</style>
