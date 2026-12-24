import type { AppResult } from '@/shared/api/httpTypes';

import type { MemorySetting, UpdateMemorySettingInput } from '../../model/memorySetting.types';
import type { RegistrationSetting } from '../../model/registrationSetting.types';

/** Yomi 的业务设置。后端只有一个接口、按节分，这里按节给方法。 */
export interface YomiSettingPort {
  getMemory(): Promise<AppResult<MemorySetting>>;

  updateMemory(input: UpdateMemorySettingInput): Promise<AppResult<MemorySetting>>;

  getRegistration(): Promise<AppResult<RegistrationSetting>>;

  updateRegistration(enabled: boolean): Promise<AppResult<RegistrationSetting>>;
}
