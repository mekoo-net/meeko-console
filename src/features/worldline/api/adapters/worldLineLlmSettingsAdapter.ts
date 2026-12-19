import {
  llmPlatformModelOptionSchema,
  llmPlatformSettingsAdminSchema,
  type LlmPlatformModelOption,
  type LlmPlatformSettingsAdmin,
  type UpdateLlmPlatformSettingsInput,
} from '@/features/worldline/model/llmSettings.types';
import { requestWorldLine } from '@/features/worldline/api/http';
import type { WorldLineLlmSettingsPort } from '@/features/worldline/services/ports/worldLineLlmSettingsPort';
import { fail, ok, type AppResult } from '@/shared/api/httpTypes';
import { asEpochMillis } from '@/shared/lib/epoch';

const BASE = '/worldline/api/admin/settings/llm';

function mapPipelineWire(raw: unknown): unknown {
  if (!raw || typeof raw !== 'object') return raw;
  const w = raw as Record<string, unknown>;
  return {
    id: w.id ?? w.Id ?? '',
    label: w.label ?? w.Label ?? '',
    hint: w.hint ?? w.Hint ?? '',
    purpose: w.purpose ?? w.Purpose ?? 'chat',
    configured: w.configured ?? w.Configured ?? null,
  };
}

function mapModelWire(raw: unknown): unknown {
  if (!raw || typeof raw !== 'object') return raw;
  const w = raw as Record<string, unknown>;
  return {
    id: w.id ?? w.Id ?? '',
    label: w.label ?? w.Label ?? '',
    modalities: w.modalities ?? w.Modalities ?? [],
  };
}

function mapSettingsWire(raw: unknown): unknown {
  if (!raw || typeof raw !== 'object') return raw;
  const w = raw as Record<string, unknown>;
  const pipelinesRaw = w.pipelines ?? w.Pipelines;
  return {
    pipelines: Array.isArray(pipelinesRaw) ? pipelinesRaw.map(mapPipelineWire) : [],
    updatedAtUtc: asEpochMillis(w.updatedAtUtc ?? w.updated_at_utc) ?? Date.now(),
  };
}

function parseSettings(value: unknown): AppResult<LlmPlatformSettingsAdmin> {
  const r = llmPlatformSettingsAdminSchema.safeParse(mapSettingsWire(value));
  return r.success ? ok(r.data) : fail({ code: 'validation', message: 'LLM 管线设置格式错误' });
}

export class WorldLineLlmSettingsHttpAdapter implements WorldLineLlmSettingsPort {
  async get(): Promise<AppResult<LlmPlatformSettingsAdmin>> {
    const res = await requestWorldLine<unknown>(BASE);
    if (!res.success) return res;
    return parseSettings(res.data);
  }

  async update(input: UpdateLlmPlatformSettingsInput): Promise<AppResult<LlmPlatformSettingsAdmin>> {
    const res = await requestWorldLine<unknown>(BASE, { method: 'PUT', body: input });
    if (!res.success) return res;
    return parseSettings(res.data);
  }

  async listCatalog(): Promise<AppResult<LlmPlatformModelOption[]>> {
    const res = await requestWorldLine<unknown>(`${BASE}/catalog`);
    if (!res.success) return res;
    const raw = Array.isArray(res.data) ? res.data : [];
    const parsed = llmPlatformModelOptionSchema.array().safeParse(raw.map(mapModelWire));
    return parsed.success ? ok(parsed.data) : fail({ code: 'validation', message: '模型目录格式错误' });
  }
}
