import { parseWorldLine, requestWorldLine, type ItemsEnvelope } from '@/features/worldline/api/http';
import type { WorldLineUsersPort } from '@/features/worldline/services/ports/worldLineUsersPort';
import type { AppResult } from '@/shared/api/httpTypes';

import type { PageQuery } from '../../model/content.types';
import { pageSchema } from '../../model/metering.types';
import {
  worldLineUserDetailSchema,
  worldLineUserSchema,
  userCardRowSchema,
  type WorldLineUser,
  type WorldLineUserDetail,
  type UserCardQuery,
  type UserCardRow,
  type UserQuery,
} from '../../model/users.types';

const BASE = '/worldline/api/admin/users';

const userPageSchema = pageSchema(worldLineUserSchema);
const cardPageSchema = pageSchema(userCardRowSchema);

export class WorldLineUsersHttpAdapter implements WorldLineUsersPort {
  async list(query: UserQuery, page: PageQuery): Promise<AppResult<ItemsEnvelope<WorldLineUser>>> {
    return parseWorldLine(userPageSchema, await requestWorldLine<unknown>(BASE, { query: { ...page, ...query } }), '用户列表');
  }

  async get(uid: number): Promise<AppResult<WorldLineUserDetail>> {
    return parseWorldLine(worldLineUserDetailSchema, await requestWorldLine<unknown>(`${BASE}/${uid}`), '用户');
  }

  async cards(uid: number, query: UserCardQuery, page: PageQuery): Promise<AppResult<ItemsEnvelope<UserCardRow>>> {
    return parseWorldLine(cardPageSchema, await requestWorldLine<unknown>(`${BASE}/${uid}/cards`, { query: { ...page, ...query } }), '用户的卡');
  }
}
