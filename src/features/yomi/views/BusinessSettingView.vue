<script setup lang="ts">
/**
 * Yomi 的业务设置。现在只有注册一节：平台账号能不能进 Yomi。
 * 能不能注册平台账号在「平台设置」里，那个管所有业务。
 */
import { computed, onMounted, ref } from 'vue';
import { ElMessage } from 'element-plus';

import SettingPage from '@/features/yomi/components/SettingPage.vue';
import SettingPanel from '@/features/yomi/components/SettingPanel.vue';
import SettingRow from '@/features/yomi/components/SettingRow.vue';
import type { RegistrationSetting } from '@/features/yomi/model/registrationSetting.types';
import { getYomiSettingPort } from '@/features/yomi/services';
import { confirmDanger } from '@/shared/composables/useConfirm';

const port = getYomiSettingPort();

const saved = ref<RegistrationSetting | null>(null);
const enabled = ref(true);
const loading = ref(false);
const saving = ref(false);

const dirty = computed(() => saved.value !== null && enabled.value !== saved.value.enabled);

function apply(s: RegistrationSetting): void {
  saved.value = s;
  enabled.value = s.enabled;
}

async function load(): Promise<void> {
  loading.value = true;
  try {
    const r = await port.getRegistration();
    if (r.success) apply(r.data);
    else ElMessage.error(r.error.message);
  } finally {
    loading.value = false;
  }
}

async function save(): Promise<void> {
  if (!enabled.value) {
    const ok = await confirmDanger({
      title: '关闭 Yomi 注册',
      message: '关闭后，没有 Yomi 账户的人登录会看到「暂未开放注册」。已有账户和其他业务不受影响。确定继续？',
      type: 'danger',
    });
    if (!ok) return;
  }
  saving.value = true;
  try {
    const r = await port.updateRegistration(enabled.value);
    if (r.success) {
      apply(r.data);
      ElMessage.success('已保存');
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
    title="业务设置"
    :loading="loading"
    :loaded="saved !== null"
    :dirty="dirty"
    :saving="saving"
    :updated-at="saved?.updatedAtUtc ?? null"
    @refresh="load"
    @reset="reset"
    @save="save"
  >
    <SettingPanel>
      <SettingRow label="开放注册">
        <el-switch
          v-model="enabled"
          aria-label="开放注册"
        />
      </SettingRow>
    </SettingPanel>
  </SettingPage>
</template>
