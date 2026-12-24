import type { MemorySetting, UpdateMemorySettingInput } from '../../model/memorySetting.types';
import type { YomiSettingPort } from '../ports/yomiSettingPort';
import { ok, type AppResult } from '@/shared/api/httpTypes';
import { delay } from '@/shared/lib/delay';

let memory: MemorySetting = {
  enabled: false,
  vendorKey: '',
  model: '',
  embeddingBaseUrl: '',
  hasEmbeddingApiKey: false,
  embeddingModel: '',
  embeddingDimensions: null,
  queryInstruction: null,
  topK: 8,
  maxDistance: 0.6,
  maxPerAccount: 300,
  updatedAtUtc: null,
};

export class YomiSettingMock implements YomiSettingPort {
  async getMemory(): Promise<AppResult<MemorySetting>> {
    await delay();
    return ok({ ...memory });
  }

  async updateMemory({ embeddingApiKey, ...input }: UpdateMemorySettingInput): Promise<AppResult<MemorySetting>> {
    await delay();
    memory = {
      ...input,
      embeddingBaseUrl: input.embeddingBaseUrl.replace(/\/+$/, ''),
      hasEmbeddingApiKey: embeddingApiKey === null ? memory.hasEmbeddingApiKey : embeddingApiKey !== '',
      updatedAtUtc: Date.now(),
    };
    return ok({ ...memory });
  }
}
