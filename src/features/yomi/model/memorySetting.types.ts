import { z } from 'zod';

import { asEpochMillisNullable } from '@/shared/lib/epoch';

/** 演练场记忆的配置：业务设置（`/yomi/api/admin/setting`）里的 `memory` 一节。 */
export const memorySettingSchema = z.object({
  enabled: z.boolean(),
  /** 记忆模型，按 (渠道 key, 对外别名) 认，和模型别名同一套。 */
  vendorKey: z.string(),
  model: z.string(),
  embeddingBaseUrl: z.string(),
  /** 密钥只说有没有，读不回来。 */
  hasEmbeddingApiKey: z.boolean(),
  embeddingModel: z.string(),
  /** null = 请求里不带维度，用模型默认的。 */
  embeddingDimensions: z.number().int().nullable(),
  queryInstruction: z.string().nullable(),
  topK: z.number().int(),
  maxDistance: z.number(),
  maxPerAccount: z.number().int(),
  /** null = 从来没配过。 */
  updatedAtUtc: z.unknown().transform(asEpochMillisNullable),
});

export type MemorySetting = z.infer<typeof memorySettingSchema>;

export interface UpdateMemorySettingInput extends Omit<MemorySetting, 'hasEmbeddingApiKey' | 'updatedAtUtc'> {
  /** null = 不改；空串 = 清掉。 */
  embeddingApiKey: string | null;
}

/** 填得不对就说清楚是哪一项；后端只回一个笼统的原因码。 */
export function memorySettingProblem(input: UpdateMemorySettingInput, saved: MemorySetting): string | null {
  if (input.enabled && !(input.vendorKey && input.model)) return '请选择记忆模型。';
  if (input.enabled && !input.embeddingBaseUrl) return '请填写向量化接口地址。';
  if (input.enabled && !input.embeddingModel) return '请填写向量化模型名。';
  if (input.embeddingBaseUrl && !/^https?:\/\/[^/\s]+/i.test(input.embeddingBaseUrl)) {
    return '向量化接口地址要以 http:// 或 https:// 开头。';
  }
  if (
    saved.hasEmbeddingApiKey &&
    input.embeddingApiKey === null &&
    input.embeddingBaseUrl.replace(/\/+$/, '') !== saved.embeddingBaseUrl
  ) {
    return '换了向量化接口地址，请重新填写密钥。';
  }
  return null;
}
