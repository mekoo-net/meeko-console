import { describe, expect, it } from 'vitest';

import {
  memorySettingProblem,
  memorySettingSchema,
  type UpdateMemorySettingInput,
} from '../model/memorySetting.types';

const wire = {
  enabled: true,
  vendorKey: 'kiro',
  model: 'claude-haiku',
  embeddingVendorKey: 'openrouter',
  embeddingModel: 'embedding',
  rerankEnabled: false,
  rerankVendorKey: '',
  rerankModel: '',
  topK: 8,
  rerankMinScore: 0,
  updatedAtUtc: '2026-12-24T00:00:00Z',
};

const saved = memorySettingSchema.parse(wire);

const input = (patch: Partial<UpdateMemorySettingInput> = {}): UpdateMemorySettingInput => ({ ...saved, ...patch });

describe('演练场记忆的设置', () => {
  it('读得懂后端下发的一节', () => {
    expect(saved.updatedAtUtc).toBe(Date.parse(wire.updatedAtUtc));
    expect(memorySettingSchema.parse({ ...wire, updatedAtUtc: null }).updatedAtUtc).toBeNull();
  });

  it('配全了就放行，重排可以不配', () => {
    expect(memorySettingProblem(input())).toBeNull();
    expect(memorySettingProblem(input({ rerankEnabled: true, rerankVendorKey: 'openrouter', rerankModel: 'rerank' }))).toBeNull();
    expect(memorySettingProblem(input({ rerankEnabled: true }))).toContain('重排模型');
  });

  it('没配全可以先存着，但开不了', () => {
    expect(memorySettingProblem(input({ model: '' }))).toContain('记忆模型');
    expect(memorySettingProblem(input({ embeddingVendorKey: '', embeddingModel: '' }))).toContain('向量模型');
    expect(memorySettingProblem(input({ model: '', enabled: false }))).toBeNull();
  });
});
