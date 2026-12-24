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
  embeddingBaseUrl: 'https://e.example/v1',
  hasEmbeddingApiKey: true,
  embeddingModel: 'text-embedding',
  embeddingDimensions: null,
  queryInstruction: null,
  topK: 8,
  maxDistance: 0.6,
  maxPerAccount: 300,
  updatedAtUtc: '2026-12-24T00:00:00Z',
};

const saved = memorySettingSchema.parse(wire);

function input(patch: Partial<UpdateMemorySettingInput> = {}): UpdateMemorySettingInput {
  const { hasEmbeddingApiKey: _has, updatedAtUtc: _at, ...rest } = saved;
  return { ...rest, embeddingApiKey: null, ...patch };
}

describe('演练场记忆的设置', () => {
  it('读得懂后端下发的一节', () => {
    expect(saved.updatedAtUtc).toBe(Date.parse(wire.updatedAtUtc));
    expect(memorySettingSchema.parse({ ...wire, updatedAtUtc: null }).updatedAtUtc).toBeNull();
  });

  it('配全了就放行', () => {
    expect(memorySettingProblem(input(), saved)).toBeNull();
    expect(memorySettingProblem(input({ embeddingBaseUrl: 'https://e.example/v1/' }), saved)).toBeNull();
  });

  it('没配全可以先存着，但开不了', () => {
    expect(memorySettingProblem(input({ model: '' }), saved)).toContain('记忆模型');
    expect(memorySettingProblem(input({ model: '', enabled: false }), saved)).toBeNull();
  });

  it('换了地址要重填密钥，后端不会把旧密钥带到新地址', () => {
    const moved = { embeddingBaseUrl: 'https://other.example/v1' };
    expect(memorySettingProblem(input(moved), saved)).toContain('密钥');
    expect(memorySettingProblem(input({ ...moved, embeddingApiKey: 'sk-new' }), saved)).toBeNull();
    expect(memorySettingProblem(input({ ...moved, embeddingApiKey: '' }), saved)).toBeNull();
  });
});
