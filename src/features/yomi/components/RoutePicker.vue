<script setup lang="ts">
/**
 * 选模型的那一行：右边显示现在选的，点这一行用共用的选模型面板来换（左栏渠道、右栏别名）。
 * 别名可以跨渠道重名，所以选中的是 (渠道 key, 别名)。
 */
import { ArrowRight } from '@element-plus/icons-vue';
import { ElMessage } from 'element-plus';
import { computed, ref, watch } from 'vue';

import { inferMaker } from '@yomi/common';
import type { OutputModality } from '@/features/yomi/model/outputModality';
import SettingRow from '@/features/yomi/components/SettingRow.vue';
import { getYomiVendorRoutePort } from '@/features/yomi/services';
import ModelPickerSheet from '@/shared/ui/ModelPickerSheet.vue';
import type { ModelPickerGroup, ModelPickerItem } from '@/shared/ui/modelPicker';

const props = withDefaults(
  defineProps<{
    /** 设置项的名字，也是面板的标题。 */
    title: string;
    tip?: string;
    outputModality: OutputModality;
    /** 没选时显示什么，也是面板里「不选」那一项的名字。 */
    noneLabel?: string;
  }>(),
  { noneLabel: '未选择' },
);

const vendorKey = defineModel<string>('vendorKey', { required: true });
const model = defineModel<string>('model', { required: true });

interface Route {
  vendorKey: string;
  model: string;
  vendorModel: string;
}

/** 后端一页最多给这么多。 */
const PageSize = 500;

const port = getYomiVendorRoutePort();
const open = ref(false);
const routes = ref<Route[]>([]);
const loading = ref(false);
let lastLoad = 0;

/** 面板要在本地搜、还要数每个渠道有几个，所以把这一类一次拉全。 */
async function load(): Promise<void> {
  const ticket = ++lastLoad;
  loading.value = true;
  const all: Route[] = [];
  for (let page = 1; ; page++) {
    const r = await port.list({
      page,
      pageSize: PageSize,
      filter: { keyword: '', vendorKey: 'all', isPublished: true, outputModality: props.outputModality },
    });
    if (ticket !== lastLoad) return;
    if (!r.success) {
      ElMessage.error(r.error.message);
      break;
    }
    all.push(...r.data.items.map((i) => ({ vendorKey: i.vendorKey, model: i.routeKey, vendorModel: i.vendorModel })));
    if (r.data.items.length < PageSize || all.length >= r.data.total) break;
  }
  routes.value = all;
  loading.value = false;
}

watch(open, (opened) => {
  if (opened) void load();
});

const idOf = (vendor: string, alias: string) => JSON.stringify([vendor, alias]);

const value = computed(() => (model.value ? idOf(vendorKey.value, model.value) : null));

const groups = computed<ModelPickerGroup[]>(() => {
  const byVendor = new Map<string, ModelPickerItem[]>();
  const itemsOf = (vendor: string) => byVendor.get(vendor) ?? byVendor.set(vendor, []).get(vendor)!;
  for (const r of routes.value) {
    itemsOf(r.vendorKey).push({ id: idOf(r.vendorKey, r.model), name: r.model, maker: inferMaker(r.vendorModel) });
  }
  // 现在选的那个可能已经下架或者没了价格，照样列出来，不然面板里看不出选的是什么。
  if (value.value && !loading.value && !routes.value.some((r) => idOf(r.vendorKey, r.model) === value.value)) {
    itemsOf(vendorKey.value).unshift({ id: value.value, name: model.value, tags: [{ label: '不可用', warn: true }] });
  }
  return [...byVendor.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([vendor, items]) => ({ id: vendor, label: vendor, items }));
});

function apply(id: string | null): void {
  const [vendor, alias] = id ? (JSON.parse(id) as [string, string]) : ['', ''];
  vendorKey.value = vendor;
  model.value = alias;
}
</script>

<template>
  <SettingRow
    :label="title"
    :tip="tip"
    action
    @click="open = true"
  >
    <!-- 点击交给整行；按钮留着是给键盘用的，回车冒泡上去也是开面板。 -->
    <button
      type="button"
      class="picker"
      :aria-label="`${title}：${model || noneLabel}，点击修改`"
    >
      <template v-if="model">
        <span class="picker__model">{{ model }}</span>
        <span class="picker__vendor">{{ vendorKey }}</span>
      </template>
      <span
        v-else
        class="picker__none"
      >{{ noneLabel }}</span>
      <el-icon class="picker__arrow">
        <ArrowRight />
      </el-icon>
    </button>
  </SettingRow>

  <ModelPickerSheet
    v-model="open"
    :title="title"
    :groups="groups"
    :loading="loading"
    :value="value"
    group-title="渠道"
    :none-label="noneLabel"
    empty-text="没有可用的这类模型"
    @confirm="apply"
  />
</template>

<style scoped>
.picker {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  max-width: 100%;
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  font-size: 14px;
  color: var(--el-text-color-primary);
  cursor: pointer;
  outline: none;
}

.picker__model {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.picker__vendor,
.picker__none {
  flex-shrink: 0;
  color: var(--el-text-color-secondary);
}

.picker__vendor {
  font-size: 12px;
}

.picker__arrow {
  flex-shrink: 0;
  color: var(--el-text-color-placeholder);
}
</style>
