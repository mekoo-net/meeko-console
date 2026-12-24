<script setup lang="ts">
/**
 * 演练场记忆：用哪个模型从对话里提炼记忆、用哪个模型算向量。
 * 两个都配好并打开，演练场才会出现「记忆」入口。
 */
import { computed, onMounted, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';

import RateSettingsPanel from '@/features/yomi/components/RateSettingsPanel.vue';
import {
  memorySettingProblem,
  type MemorySetting,
  type UpdateMemorySettingInput,
} from '@/features/yomi/model/memorySetting.types';
import type { VendorRoute } from '@/features/yomi/model/vendorRoute.types';
import { getYomiSettingPort, getYomiVendorRoutePort } from '@/features/yomi/services';
import PageHeader from '@/shared/ui/PageHeader.vue';

const port = getYomiSettingPort();
const routesPort = getYomiVendorRoutePort();

const saved = ref<MemorySetting | null>(null);
const loading = ref(false);
const saving = ref(false);

type Draft = Omit<UpdateMemorySettingInput, 'embeddingApiKey' | 'embeddingDimensions' | 'queryInstruction'> & {
  embeddingApiKey: string;
  clearKey: boolean;
  /** 0 = 不带维度；数字框里没有「空」这个值。 */
  embeddingDimensions: number;
  queryInstruction: string;
};

function toDraft(s: MemorySetting): Draft {
  return {
    enabled: s.enabled,
    vendorKey: s.vendorKey,
    model: s.model,
    embeddingBaseUrl: s.embeddingBaseUrl,
    embeddingApiKey: '',
    clearKey: false,
    embeddingModel: s.embeddingModel,
    embeddingDimensions: s.embeddingDimensions ?? 0,
    queryInstruction: s.queryInstruction ?? '',
    topK: s.topK,
    maxDistance: s.maxDistance,
    maxPerAccount: s.maxPerAccount,
  };
}

const draft = reactive<Draft>({
  enabled: false,
  vendorKey: '',
  model: '',
  embeddingBaseUrl: '',
  embeddingApiKey: '',
  clearKey: false,
  embeddingModel: '',
  embeddingDimensions: 0,
  queryInstruction: '',
  topK: 8,
  maxDistance: 0.6,
  maxPerAccount: 1000,
});

const dirty = computed(
  () => saved.value !== null && JSON.stringify(draft) !== JSON.stringify(toDraft(saved.value)),
);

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

function toInput(): UpdateMemorySettingInput {
  const { clearKey, embeddingApiKey, embeddingDimensions, queryInstruction, ...rest } = draft;
  const key = embeddingApiKey.trim();
  return {
    ...rest,
    embeddingBaseUrl: rest.embeddingBaseUrl.trim(),
    embeddingModel: rest.embeddingModel.trim(),
    embeddingApiKey: key || (clearKey ? '' : null),
    embeddingDimensions: embeddingDimensions > 0 ? embeddingDimensions : null,
    queryInstruction: queryInstruction.trim() || null,
  };
}

async function save(): Promise<void> {
  if (!saved.value) return;
  const input = toInput();
  const problem = memorySettingProblem(input, saved.value);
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

// ── 记忆模型：从已发布的别名里搜 ─────────────────────────────────────────
const routeOptions = ref<VendorRoute[]>([]);
const routesLoading = ref(false);
let lastSearch = 0;

async function searchRoutes(keyword: string): Promise<void> {
  const ticket = ++lastSearch;
  routesLoading.value = true;
  const r = await routesPort.list({
    page: 1,
    pageSize: 50,
    filter: { keyword, vendorKey: 'all', isPublished: true },
  });
  if (ticket !== lastSearch) return;
  routesLoading.value = false;
  if (r.success) routeOptions.value = r.data.items;
  else ElMessage.error(r.error.message);
}

const routeValue = (vendorKey: string, model: string) => JSON.stringify([vendorKey, model]);

const selectedRoute = computed<string>({
  get: () => (draft.model ? routeValue(draft.vendorKey, draft.model) : ''),
  set: (value) => {
    const [vendorKey, model] = value ? (JSON.parse(value) as [string, string]) : ['', ''];
    draft.vendorKey = vendorKey;
    draft.model = model;
  },
});

/** 当前选中的不一定在搜索结果里，补上一条，不然下拉框显示的是原始值。 */
const options = computed(() => {
  const rows = routeOptions.value.map((r) => ({ vendorKey: r.vendorKey, model: r.routeKey }));
  if (draft.model && !rows.some((r) => r.vendorKey === draft.vendorKey && r.model === draft.model)) {
    rows.unshift({ vendorKey: draft.vendorKey, model: draft.model });
  }
  return rows;
});

onMounted(() => {
  void load();
  void searchRoutes('');
});
</script>

<template>
  <div>
    <PageHeader
      title="演练场记忆"
      description="回复之后由记忆模型判断要不要记，之后的对话按相关程度带上"
    />

    <div class="card">
      <RateSettingsPanel
        title="记忆"
        description="两个模型都配好并打开后，演练场才显示「记忆」。记忆模型的费用按它的价格算在用户账上，向量化由平台承担。"
        :loading="loading"
        :loaded="saved !== null"
        :dirty="dirty"
        :can-reset="dirty"
        :saving="saving"
        :updated-at="saved?.updatedAtUtc ?? 0"
        @refresh="load"
        @reset="reset"
        @save="save"
      >
        <el-form
          label-width="130px"
          label-position="left"
          class="form"
        >
          <el-form-item label="启用">
            <el-switch v-model="draft.enabled" />
          </el-form-item>

          <h4 class="form__title">
            记忆模型
          </h4>
          <el-form-item label="模型">
            <el-select
              v-model="selectedRoute"
              filterable
              remote
              clearable
              :remote-method="searchRoutes"
              :loading="routesLoading"
              :value-on-clear="''"
              placeholder="搜索已发布的模型别名"
            >
              <el-option
                v-for="o in options"
                :key="routeValue(o.vendorKey, o.model)"
                :value="routeValue(o.vendorKey, o.model)"
                :label="`${o.model} · ${o.vendorKey}`"
              />
            </el-select>
            <p class="hint">
              每条回复之后都会调用一次，费用由用户出，选便宜、快的对话模型。按次计价的模型每条回复收一次整价。
            </p>
          </el-form-item>

          <h4 class="form__title">
            向量化模型
          </h4>
          <el-form-item label="接口地址">
            <el-input
              v-model="draft.embeddingBaseUrl"
              placeholder="https://example.com/v1"
            />
            <p class="hint">
              OpenAI 兼容，请求发到「地址/embeddings」。由 Yomi 网关直接访问。
            </p>
          </el-form-item>
          <el-form-item label="密钥">
            <el-input
              v-model="draft.embeddingApiKey"
              type="password"
              autocomplete="new-password"
              :disabled="draft.clearKey"
              :placeholder="saved?.hasEmbeddingApiKey ? '已保存，留空表示不改' : '没有可以留空'"
            />
            <el-checkbox
              v-if="saved?.hasEmbeddingApiKey && !draft.embeddingApiKey"
              v-model="draft.clearKey"
            >
              清除已保存的密钥
            </el-checkbox>
          </el-form-item>
          <el-form-item label="模型名">
            <el-input
              v-model="draft.embeddingModel"
              placeholder="例如 text-embedding-3-small"
            />
            <p class="hint">
              换模型后，旧记忆会在用户下次聊天时逐步重算，算好之前剧情记忆可能带不全。
            </p>
          </el-form-item>
          <el-form-item label="维度">
            <el-input-number
              v-model="draft.embeddingDimensions"
              :min="0"
              :max="4096"
              controls-position="right"
              class="num"
            />
            <p class="hint">
              0 = 用模型默认的。
            </p>
          </el-form-item>
          <el-form-item label="查询指令">
            <el-input
              v-model="draft.queryInstruction"
              placeholder="可不填"
            />
            <p class="hint">
              Qwen3-Embedding 这类支持指令的模型才需要。
            </p>
          </el-form-item>

          <h4 class="form__title">
            带多少
          </h4>
          <el-form-item label="剧情记忆条数">
            <el-input-number
              v-model="draft.topK"
              :min="1"
              :max="30"
              controls-position="right"
              class="num"
            />
            <p class="hint">
              每条消息最多带几条；关于用户本人的另算，总是带上。
            </p>
          </el-form-item>
          <el-form-item label="相关度门槛">
            <el-input-number
              v-model="draft.maxDistance"
              :min="0.05"
              :max="2"
              :step="0.05"
              :precision="2"
              controls-position="right"
              class="num"
            />
            <p class="hint">
              余弦距离，越小越严格，超过的不带。
            </p>
          </el-form-item>
          <el-form-item label="每人最多记">
            <el-input-number
              v-model="draft.maxPerAccount"
              :min="10"
              :max="1000"
              :step="50"
              controls-position="right"
              class="num"
            />
            <p class="hint">
              超了忘掉最旧的，用户自己写的不动。
            </p>
          </el-form-item>
        </el-form>
      </RateSettingsPanel>
    </div>
  </div>
</template>

<style scoped>
.card {
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
  overflow: hidden;
  background: var(--el-bg-color);
}

.form {
  max-width: 620px;
}

.form__title {
  margin: 28px 0 14px;
  font-size: 13px;
  font-weight: 600;
  color: var(--el-text-color-regular);
}

.hint {
  flex-basis: 100%;
  margin: 4px 0 0;
  font-size: 12px;
  line-height: 1.6;
  color: var(--el-text-color-secondary);
}

.num {
  width: 180px;
}
</style>
