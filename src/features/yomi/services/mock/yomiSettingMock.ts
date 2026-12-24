import type { MemorySetting, UpdateMemorySettingInput } from '../../model/memorySetting.types';
import type { RegistrationSetting } from '../../model/registrationSetting.types';
import type { YomiSettingPort } from '../ports/yomiSettingPort';
import { ok, type AppResult } from '@/shared/api/httpTypes';
import { delay } from '@/shared/lib/delay';

let memory: MemorySetting = {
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
  updatedAtUtc: null,
};

let registration: RegistrationSetting = { enabled: true, updatedAtUtc: null };

export class YomiSettingMock implements YomiSettingPort {
  async getMemory(): Promise<AppResult<MemorySetting>> {
    await delay();
    return ok({ ...memory });
  }

  async updateMemory(input: UpdateMemorySettingInput): Promise<AppResult<MemorySetting>> {
    await delay();
    memory = { ...input, updatedAtUtc: Date.now() };
    return ok({ ...memory });
  }

  async getRegistration(): Promise<AppResult<RegistrationSetting>> {
    await delay();
    return ok({ ...registration });
  }

  async updateRegistration(enabled: boolean): Promise<AppResult<RegistrationSetting>> {
    await delay();
    registration = { enabled, updatedAtUtc: Date.now() };
    return ok({ ...registration });
  }
}
