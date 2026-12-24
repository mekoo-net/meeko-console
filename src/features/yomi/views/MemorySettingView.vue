<script setup lang="ts">
/**
 * 对话设置的「记忆设置」：哪个模型从对话里提炼记忆、哪个算向量、哪个重排。
 * 前两个都配好并打开，演练场才会出现「记忆」入口；重排可以不配。
 */
import { computed, onMounted, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';

import RoutePicker from '@/features/yomi/components/RoutePicker.vue';
import SettingGroup from '@/features/yomi/components/SettingGroup.vue';
import SettingPage from '@/features/yomi/components/SettingPage.vue';
import SettingPanel from '@/features/yomi/components/SettingPanel.vue';
import SettingRow from '@/features/yomi/components/SettingRow.vue';
import {
  memorySettingProblem,
  type MemorySetting,
  type UpdateMemorySettingInput,
} from '@/features/yomi/model/memorySetting.types';
import { getYomiSettingPort } from '@/features/yomi/services';

/** 对话设置下的各块，以后加一块就加一个 tab。 */
const tabs = [{ label: '记忆设置', to: '/yomi/settings/chat/memory' }] as const;

const port = getYomiSettingPort();

const saved = ref<MemorySetting | null>(null);
const loading = ref(false);
const saving = ref(false);

type Draft = UpdateMemorySettingInput;

function toDraft(s: MemorySetting): Draft {
  return {
    enabled: s.enabled,
    vendorKey: s.vendorKey,
    model: s.model,
    embeddingVendorKey: s.embeddingVendorKey,
    embeddingModel: s.embeddingModel,
    rerankEnabled: s.rerankEnabled,
    rerankVendorKey: s.rerankVendorKey,
    rerankModel: s.rerankModel,
    topK: s.topK,
    rerankMinScore: s.rerankMinScore,
  };
}

const draft = reactive<Draft>({
  enabled: false,
  vendorKey: '',
  model: '',
  embeddingVendorKey: '',
  embeddingModel: '',
  rerankEnabled: false,
  rerankVendorKey: '',
  rerankModel: '',
  topK: 8,
  rerankMinScore: 0.1,
});

const dirty = computed(() => {
  if (!saved.value) return false;
  const before = toDraft(saved.value);
  return (Object.keys(before) as Array<keyof Draft>).some((key) => draft[key] !== before[key]);
});

function apply(s: MemorySetting): void {
  saved.value = s;
  Object.assign(draft, toDraft(s));
}

async function load(): Promise<void> {
  loading.value = true;
  try {
    const r = await port.getMemory();
    if (r.success) apply(r.data);
    else ElMessage.error(r.error.message);
  } finally {
    loading.value = false;
  }
}

async function save(): Promise<void> {
  const input: UpdateMemorySettingInput = { ...draft };
  const problem = memorySettingProblem(input);
  if (problem) {
    ElMessage.warning(problem);
    return;
  }
  saving.value = true;
  try {
    const r = await port.updateMemory(input);
    if (r.success) {
      apply(r.data);
      ElMessage.success('已保存，最多半分钟后生效');
    } else {
      ElMessage.error(r.error.message);
    }
  } finally {
    saving.value = false;
  }
}

function reset(): void {
  if (saved.value) apply(saved.value);
}

onMounted(() => void load());
</script>

<template>
  <SettingPage
    title="对话设置"
    :loading="loading"
    :loaded="saved !== null"
    :dirty="dirty"
    :saving="saving"
    :updated-at="saved?.updatedAtUtc ?? null"
    @refresh="load"
    @reset="reset"
    @save="save"
  >
    <SettingPanel
      :tabs="tabs"
      label="对话设置"
    >
      <SettingGroup>
        <SettingRow
          label="启用记忆"
          tip="打开后选好记忆模型和向量模型再保存，演练场就会显示「记忆」。"
        >
          <el-switch
            v-model="draft.enabled"
            aria-label="启用记忆"
          />
        </SettingRow>
        <!-- 开了才有得选：关着的时候下面这些一个都不生效，摆出来只是占地方。 -->
        <template v-if="draft.enabled">
          <RoutePicker
            v-model:vendor-key="draft.vendorKey"
            v-model:model="draft.model"
            output-modality="text"
            title="记忆模型"
            tip="每条回复之后调用一次，费用按它的价格算在用户账上，选便宜、快的对话模型。按次计价的模型每条回复收一次整价。"
          />
          <RoutePicker
            v-model:vendor-key="draft.embeddingVendorKey"
            v-model:model="draft.embeddingModel"
            output-modality="embeddings"
            title="向量模型"
            tip="费用由平台承担。换模型后，旧记忆会在用户下次聊天时逐步重算，算好之前剧情记忆可能带不全。"
          />
          <SettingRow
            label="召回条目"
            tip="每条消息最多带几条剧情记忆。关于用户本人的另算，最多 20 条，先带相关的。"
          >
            <el-input-number
              v-model="draft.topK"
              :min="1"
              :max="30"
              controls-position="right"
              align="left"
              aria-label="召回条目"
            />
          </SettingRow>
        </template>
      </SettingGroup>

      <SettingGroup v-if="draft.enabled">
        <SettingRow
          label="重排"
          tip="召回的剧情记忆由重排模型再挑一遍，把最相关的排在前面，费用由平台承担。关着就按向量的先后。"
        >
          <el-switch
            v-model="draft.rerankEnabled"
            aria-label="重排"
          />
        </SettingRow>
        <template v-if="draft.rerankEnabled">
          <RoutePicker
            v-model:vendor-key="draft.rerankVendorKey"
            v-model:model="draft.rerankModel"
            output-modality="rerank"
            title="重排模型"
          />
          <SettingRow
            label="分数阈值"
            tip="重排给每条记忆打的分数（0～1，越高越相关），低于它的不带。带出来的记忆太少就调低，0 = 不筛、只换顺序。"
          >
            <el-input-number
              v-model="draft.rerankMinScore"
              :min="0"
              :max="1"
              :step="0.05"
              :precision="2"
              controls-position="right"
              align="left"
              aria-label="分数阈值"
            />
          </SettingRow>
        </template>
      </SettingGroup>
    </SettingPanel>
  </SettingPage>
</template>

<style scoped>
/* 右边的输入框一样宽，右边缘和上面模型那几行的箭头对齐。 */
.el-input-number {
  width: 260px;
  max-width: 100%;
}
</style>
