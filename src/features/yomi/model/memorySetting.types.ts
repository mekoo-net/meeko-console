import { z } from 'zod';

import { asEpochMillisNullable } from '@/shared/lib/epoch';

/** 演练场记忆的配置：业务设置（`/yomi/api/admin/setting`）里的 `memory` 一节。 */
export const memorySettingSchema = z.object({
  enabled: z.boolean(),
  /** 记忆模型，按 (渠道 key, 对外别名) 认，和模型别名同一套。 */
  vendorKey: z.string(),
  model: z.string(),
  /** 向量化、重排同样按 (渠道 key, 对外别名) 认，走 OneApi 网关。 */
  embeddingVendorKey: z.string(),
  embeddingModel: z.string(),
  /** 重排有自己的开关；关掉不清模型，下次打开还在。 */
  rerankEnabled: z.boolean(),
  rerankVendorKey: z.string(),
  rerankModel: z.string(),
  /** 分数阈值：重排打的分低于它的不带；0 = 不按分数筛。 */
  rerankMinScore: z.number(),
  topK: z.number().int(),
  /** null = 从来没配过。 */
  updatedAtUtc: z.unknown().transform(asEpochMillisNullable),
});

export type MemorySetting = z.infer<typeof memorySettingSchema>;

export type UpdateMemorySettingInput = Omit<MemorySetting, 'updatedAtUtc'>;

/** 填得不对就说清楚是哪一项；后端只回一个笼统的原因码。 */
export function memorySettingProblem(input: UpdateMemorySettingInput): string | null {
  if (!input.enabled) return null;
  if (!(input.vendorKey && input.model)) return '请选择记忆模型。';
  if (!(input.embeddingVendorKey && input.embeddingModel)) return '请选择向量模型。';
  if (input.rerankEnabled && !(input.rerankVendorKey && input.rerankModel)) return '请选择重排模型，或者关掉重排。';
  return null;
}
