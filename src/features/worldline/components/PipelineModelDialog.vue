<script setup lang="ts">
/**
 * 管线选模型：左栏渠道、右栏该渠道的模型。面板本身是各业务共用的 `ModelPickerSheet`，
 * 这里只把 WorldLine 的目录整理成它要的形状。
 */
import { computed } from 'vue';

import { inferMaker } from '@yomi/common';
import ModelPickerSheet from '@/shared/ui/ModelPickerSheet.vue';
import type { ModelPickerGroup } from '@/shared/ui/modelPicker';

import { groupCatalog, sameModelId } from '../model/llmCatalog';
import type { LlmPipelineAdmin, LlmPlatformModelOption } from '../model/llmSettings.types';

const props = defineProps<{
  modelValue: boolean;
  pipeline: LlmPipelineAdmin | null;
  catalog: LlmPlatformModelOption[];
  loading: boolean;
  /** 页面草稿里的当前值；null = 自动。 */
  value: string | null;
  /** 服务端已保存的值，目录里没有时仍要列出来。 */
  saved: string | null;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  confirm: [value: string | null];
}>();

const visible = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value),
});

const groups = computed<ModelPickerGroup[]>(() =>
  props.pipeline
    ? groupCatalog(props.catalog, props.pipeline.purpose, [props.value, props.saved]).map((channel) => ({
        id: channel.id,
        label: channel.id || '未分渠道',
        items: channel.entries.map((entry) => ({
          id: entry.id,
          name: entry.name,
          maker: inferMaker(entry.name),
          tags: [
            ...(entry.vision ? [{ label: '识图' }] : []),
            ...(entry.model ? [] : [{ label: '不在目录', warn: true }]),
          ],
          unfit: entry.unfit,
        })),
      }))
    : [],
);

/** 存着的 id 和目录里的可能只差大小写；面板按原样比，先对到目录里的那条上。 */
const selected = computed(() => {
  if (!props.value) return null;
  for (const group of groups.value) {
    const item = group.items.find((i) => sameModelId(i.id, props.value));
    if (item) return item.id;
  }
  return props.value;
});
</script>

<template>
  <ModelPickerSheet
    v-model="visible"
    :groups="groups"
    :loading="loading"
    :value="selected"
    group-title="渠道"
    none-label="自动"
    none-hint="不指定模型"
    empty-text="目录为空：还没有供应商发布模型"
    @confirm="emit('confirm', $event)"
  >
    <template #header>
      <slot name="header" />
    </template>
  </ModelPickerSheet>
</template>
