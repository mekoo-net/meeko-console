import { z } from 'zod';

import { asEpochMillisNullable } from '@/shared/lib/epoch';

/** Yomi 收不收新用户：业务设置（`/yomi/api/admin/setting`）里的 `registration` 一节。不影响注册平台账号。 */
export const registrationSettingSchema = z.object({
  enabled: z.boolean(),
  /** null = 从来没人动过（开着）。 */
  updatedAtUtc: z.unknown().transform(asEpochMillisNullable),
});

export type RegistrationSetting = z.infer<typeof registrationSettingSchema>;
