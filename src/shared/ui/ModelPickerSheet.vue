<script setup lang="ts">
/**
 * 选模型的面板，各业务共用：从底部弹出、居中的一块，左栏分组、右栏该分组的模型。
 * 选择先落在面板里，「确定」才交出去；「取消」不改动任何值。双击一项等于选中并确定。
 */
import { computed, ref, watch } from 'vue';
import { Check, Search } from '@element-plus/icons-vue';

import MakerMark from '@/shared/pricing/components/MakerMark.vue';

import type { ModelPickerGroup, ModelPickerItem } from './modelPicker';

const props = withDefaults(
  defineProps<{
    modelValue: boolean;
    /** 面板标题；要放图标、说明就用 `header` 插槽。 */
    title?: string;
    groups: ModelPickerGroup[];
    loading?: boolean;
    /** 外面现在的值；null = 没选。 */
    value: string | null;
    /** 左栏叫什么：渠道、供应商…… */
    groupTitle?: string;
    /** 「不选」那一项的名字和说明。 */
    noneLabel?: string;
    noneHint?: string;
    /** 一个分组都没有时说什么。 */
    emptyText?: string;
  }>(),
  { title: '', loading: false, groupTitle: '分组', noneLabel: '不选', noneHint: '', emptyText: '没有可选的模型' },
);

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  confirm: [value: string | null];
}>();

const visible = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value),
});

const selection = ref<string | null>(null);
const activeGroupId = ref<string | null>(null);
const query = ref('');

function matches(group: ModelPickerGroup, item: ModelPickerItem): boolean {
  const q = query.value.trim().toLowerCase();
  if (!q) return true;
  return group.label.toLowerCase().includes(q) || item.name.toLowerCase().includes(q);
}

const filteredGroups = computed(() =>
  props.groups
    .map((group) => ({ group, items: group.items.filter((item) => matches(group, item)) }))
    .filter((entry) => !query.value.trim() || entry.items.length > 0),
);

const activeEntry = computed(
  () => filteredGroups.value.find((e) => e.group.id === activeGroupId.value) ?? filteredGroups.value[0] ?? null,
);

const selected = computed(() => {
  for (const group of props.groups) {
    const item = group.items.find((i) => i.id === selection.value);
    if (item) return { group, item };
  }
  return null;
});

const selectableCount = (items: ModelPickerItem[]) => items.filter((item) => !item.unfit).length;

function pick(item: ModelPickerItem): void {
  if (item.unfit) return;
  selection.value = item.id;
}

function pickAndConfirm(item: ModelPickerItem): void {
  if (item.unfit) return;
  selection.value = item.id;
  confirm();
}

function pickNoneAndConfirm(): void {
  selection.value = null;
  confirm();
}

function confirm(): void {
  emit('confirm', selection.value);
  visible.value = false;
}

function focusGroupOfSelection(): void {
  const holder = props.groups.find((g) => g.items.some((i) => i.id === selection.value));
  activeGroupId.value = holder?.id ?? props.groups[0]?.id ?? null;
}

watch(
  () => props.modelValue,
  (open) => {
    if (!open) return;
    selection.value = props.value;
    query.value = '';
    focusGroupOfSelection();
  },
  { immediate: true },
);

// 目录晚于面板到达时，打开那一刻还没有分组可定位。
watch(
  () => props.groups,
  () => {
    if (props.modelValue && !props.groups.some((g) => g.id === activeGroupId.value)) focusGroupOfSelection();
  },
);
</script>

<template>
  <el-drawer
    v-model="visible"
    direction="btt"
    size="min(600px, 80vh)"
    class="model-picker-sheet"
    :title="title"
    append-to-body
  >
    <template
      v-if="$slots.header"
      #header
    >
      <slot name="header" />
    </template>

    <div class="mp">
      <div class="mp__toolbar">
        <button
          type="button"
          class="mp__none"
          :class="{ 'mp__none--active': selection === null }"
          @click="selection = null"
          @dblclick="pickNoneAndConfirm"
        >
          <span class="mp__none-label">{{ noneLabel }}</span>
          <span class="mp__none-hint">{{ noneHint }}</span>
          <el-icon
            v-if="selection === null"
            class="mp__check"
            :size="16"
          >
            <Check />
          </el-icon>
        </button>
        <el-input
          v-model="query"
          class="mp__search"
          :placeholder="`搜索${groupTitle}或模型`"
          clearable
          :prefix-icon="Search"
        />
      </div>

      <div
        v-loading="loading"
        class="mp__panes"
      >
        <nav
          class="mp__groups"
          :aria-label="groupTitle"
        >
          <p class="mp__pane-title">
            {{ groupTitle }}
          </p>
          <div class="mp__scroll">
            <button
              v-for="entry in filteredGroups"
              :key="entry.group.id"
              type="button"
              class="mp__group"
              :class="{
                'mp__group--active': activeEntry?.group.id === entry.group.id,
                'mp__group--unfit': selectableCount(entry.items) === 0,
              }"
              @click="activeGroupId = entry.group.id"
            >
              <span class="mp__group-name">{{ entry.group.label }}</span>
              <span
                v-if="selected?.group.id === entry.group.id"
                class="mp__group-dot"
                :aria-label="`当前选择在此${groupTitle}`"
              />
              <span class="mp__group-count">{{ selectableCount(entry.items) }}</span>
            </button>
            <p
              v-if="!loading && filteredGroups.length === 0"
              class="mp__empty"
            >
              {{ query.trim() ? `没有匹配的${groupTitle}或模型` : emptyText }}
            </p>
          </div>
        </nav>

        <section class="mp__models">
          <p
            v-if="activeEntry"
            class="mp__pane-title"
          >
            {{ activeEntry.group.label }}
            <span class="mp__pane-sub">
              {{ selectableCount(activeEntry.items) }} / {{ activeEntry.items.length }} 可选
            </span>
          </p>
          <div class="mp__scroll mp__scroll--grid">
            <button
              v-for="item in activeEntry?.items ?? []"
              :key="item.id"
              type="button"
              class="mp__model"
              :class="{ 'mp__model--active': item.id === selection, 'mp__model--unfit': item.unfit }"
              :disabled="Boolean(item.unfit)"
              :title="item.unfit ?? item.name"
              @click="pick(item)"
              @dblclick="pickAndConfirm(item)"
            >
              <MakerMark
                v-if="item.maker"
                :maker="item.maker"
              />
              <span class="mp__model-main">
                <span class="mp__model-name">{{ item.name }}</span>
                <span
                  v-if="item.tags?.length || item.unfit"
                  class="mp__model-tags"
                >
                  <span
                    v-for="tag in item.tags"
                    :key="tag.label"
                    class="mp__tag"
                    :class="{ 'mp__tag--warn': tag.warn }"
                  >{{ tag.label }}</span>
                  <span
                    v-if="item.unfit"
                    class="mp__unfit"
                  >{{ item.unfit }}</span>
                </span>
              </span>
              <el-icon
                v-if="item.id === selection"
                class="mp__check"
                :size="16"
              >
                <Check />
              </el-icon>
            </button>
          </div>
        </section>
      </div>
    </div>

    <template #footer>
      <div class="mp__foot">
        <span class="mp__current">
          已选
          <template v-if="selected">
            <span class="mp__current-group">{{ selected.group.label }}</span>
            <strong>{{ selected.item.name }}</strong>
          </template>
          <strong v-else>{{ noneLabel }}</strong>
        </span>
        <div class="mp__foot-actions">
          <el-button @click="visible = false">
            取消
          </el-button>
          <el-button
            type="primary"
            @click="confirm"
          >
            确定
          </el-button>
        </div>
      </div>
    </template>
  </el-drawer>
</template>

<style scoped>
.mp {
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
}

.mp__toolbar {
  display: flex;
  align-items: stretch;
  gap: 12px;
}

.mp__none {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  min-width: 0;
  padding: 8px 14px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 10px;
  background: var(--el-bg-color);
  text-align: left;
  cursor: pointer;
  transition:
    border-color 0.15s,
    background-color 0.15s;
}

.mp__none:hover {
  border-color: var(--el-color-primary-light-5);
  background: var(--el-fill-color-light);
}

.mp__none--active {
  border-color: var(--el-color-primary-light-3);
  background: color-mix(in srgb, var(--el-color-primary) 8%, transparent);
}

.mp__none-label {
  font-size: 14px;
  font-weight: 500;
  color: var(--el-text-color-primary);
}

.mp__none--active .mp__none-label {
  color: var(--el-color-primary);
}

.mp__none-hint {
  flex: 1;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.mp__search {
  width: 240px;
  flex-shrink: 0;
}

.mp__panes {
  display: grid;
  flex: 1;
  grid-template-columns: 200px minmax(0, 1fr);
  min-height: 0;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 12px;
  overflow: hidden;
}

.mp__groups {
  display: flex;
  flex-direction: column;
  min-height: 0;
  border-right: 1px solid var(--el-border-color-lighter);
  background: var(--el-fill-color-lighter);
}

.mp__models {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.mp__pane-title {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin: 0;
  padding: 12px 14px 8px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--el-text-color-secondary);
}

.mp__pane-sub {
  font-weight: 400;
  color: var(--el-text-color-placeholder);
}

.mp__scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 0 8px 8px;
  scrollbar-width: thin;
}

/* 名字短的时候排两列，少滚一半。 */
.mp__scroll--grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  align-content: start;
  gap: 4px 8px;
}

.mp__group {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 8px 10px;
  border: none;
  border-radius: 8px;
  background: transparent;
  text-align: left;
  cursor: pointer;
  color: var(--el-text-color-regular);
}

.mp__group:hover {
  background: var(--el-fill-color);
}

.mp__group--active {
  background: var(--el-bg-color);
  box-shadow: 0 0 0 1px var(--el-border-color-light);
  color: var(--el-text-color-primary);
  font-weight: 600;
}

.mp__group--unfit {
  color: var(--el-text-color-placeholder);
}

.mp__group-name {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  font-size: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mp__group-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--el-color-primary);
  flex-shrink: 0;
}

.mp__group-count {
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  color: var(--el-text-color-secondary);
}

.mp__model {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  padding: 9px 12px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: transparent;
  text-align: left;
  cursor: pointer;
  transition:
    border-color 0.15s,
    background-color 0.15s;
}

.mp__model:hover:not(:disabled) {
  background: var(--el-fill-color-light);
}

.mp__model--active {
  border-color: var(--el-color-primary-light-3);
  background: color-mix(in srgb, var(--el-color-primary) 8%, transparent);
}

.mp__model--unfit {
  cursor: not-allowed;
}

.mp__model-main {
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 10px;
  min-width: 0;
}

.mp__model-name {
  font-size: 13px;
  color: var(--el-text-color-primary);
  word-break: break-all;
}

.mp__model--active .mp__model-name {
  color: var(--el-color-primary);
  font-weight: 500;
}

.mp__model--unfit .mp__model-name {
  color: var(--el-text-color-placeholder);
}

.mp__model-tags {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.mp__tag {
  padding: 1px 6px;
  border-radius: 4px;
  font-size: 11px;
  line-height: 16px;
  color: var(--el-color-primary);
  background: color-mix(in srgb, var(--el-color-primary) 10%, transparent);
}

.mp__tag--warn {
  color: var(--el-color-warning-dark-2);
  background: color-mix(in srgb, var(--el-color-warning) 14%, transparent);
}

.mp__unfit {
  font-size: 11px;
  color: var(--el-text-color-placeholder);
}

.mp__check {
  flex-shrink: 0;
  color: var(--el-color-primary);
}

.mp__empty {
  margin: 12px 6px;
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.mp__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.mp__current {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.mp__current strong {
  overflow: hidden;
  font-weight: 500;
  color: var(--el-text-color-primary);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mp__current-group {
  padding: 1px 6px;
  border-radius: 4px;
  font-size: 12px;
  color: var(--el-text-color-regular);
  background: var(--el-fill-color);
}

.mp__foot-actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

@media (max-width: 640px) {
  .mp__toolbar {
    flex-direction: column;
  }

  .mp__search {
    width: 100%;
  }

  .mp__panes {
    grid-template-columns: 130px minmax(0, 1fr);
  }
}
</style>

<style>
/* 面板挂在 body 上，scoped 样式够不着。居中收窄：选一个模型用不着整屏宽，铺满了名字和勾隔得老远。 */
.model-picker-sheet.el-drawer.btt {
  right: 0;
  left: 0;
  width: min(800px, 100%);
  margin: 0 auto;
  border-radius: 12px 12px 0 0;
}

.model-picker-sheet .el-drawer__header {
  margin-bottom: 0;
  padding: 16px 24px 12px;
  font-size: 15px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.model-picker-sheet .el-drawer__body {
  padding: 0 24px;
}

.model-picker-sheet .el-drawer__footer {
  padding: 12px 24px 16px;
}
</style>
