import type { InjectionKey, Ref } from 'vue';

import type { WorldLineUserDetail } from '../model/users.types';

/** 用户视角的头部：标签页里改了会进头部统计的东西（发放积分）就让它重拉。 */
export interface WorldLineUserContext {
  detail: Ref<WorldLineUserDetail | null>;
  refresh: () => void;
}

export const WorldLineUserKey: InjectionKey<WorldLineUserContext> = Symbol('WorldLineUser');
