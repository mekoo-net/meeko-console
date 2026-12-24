import { requestYomi } from '@/features/yomi/api/http';
import { yomiPlatformPaths } from '@/features/yomi/api/routes';
import {
  memorySettingSchema,
  type MemorySetting,
  type UpdateMemorySettingInput,
} from '@/features/yomi/model/memorySetting.types';
import {
  registrationSettingSchema,
  type RegistrationSetting,
} from '@/features/yomi/model/registrationSetting.types';
import type { YomiSettingPort } from '@/features/yomi/services/ports/yomiSettingPort';
import { fail, ok, type AppResult } from '@/shared/api/httpTypes';

const BASE = yomiPlatformPaths.adminSetting;

interface SettingWire {
  memory?: unknown;
  registration?: unknown;
}

function parseMemory(res: AppResult<SettingWire>): AppResult<MemorySetting> {
  if (!res.success) return res;
  const r = memorySettingSchema.safeParse(res.data?.memory);
  return r.success ? ok(r.data) : fail({ code: 'validation', message: '记忆设置格式错误' });
}

function parseRegistration(res: AppResult<SettingWire>): AppResult<RegistrationSetting> {
  if (!res.success) return res;
  const r = registrationSettingSchema.safeParse(res.data?.registration);
  return r.success ? ok(r.data) : fail({ code: 'validation', message: '注册设置格式错误' });
}

export class YomiSettingHttpAdapter implements YomiSettingPort {
  async getMemory(): Promise<AppResult<MemorySetting>> {
    return parseMemory(await requestYomi<SettingWire>(BASE));
  }

  async updateMemory(input: UpdateMemorySettingInput): Promise<AppResult<MemorySetting>> {
    // 只带这一节，注册开关那些不动。
    return parseMemory(await requestYomi<SettingWire>(BASE, { method: 'PUT', body: { memory: input } }));
  }

  async getRegistration(): Promise<AppResult<RegistrationSetting>> {
    return parseRegistration(await requestYomi<SettingWire>(BASE));
  }

  async updateRegistration(enabled: boolean): Promise<AppResult<RegistrationSetting>> {
    return parseRegistration(
      await requestYomi<SettingWire>(BASE, { method: 'PUT', body: { registration: { enabled } } }),
    );
  }
}
