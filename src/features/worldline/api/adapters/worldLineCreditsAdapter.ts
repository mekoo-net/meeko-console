import { z } from 'zod';

import { parseWorldLine, requestWorldLine } from '@/features/worldline/api/http';
import type { WorldLineCreditsPort } from '@/features/worldline/services/ports/worldLineCreditsPort';
import type { AppResult } from '@/shared/api/httpTypes';

import {
  creditAccountSchema,
  creditBalanceSchema,
  creditPackSchema,
  creditRateBoardSchema,
  creditRateSchema,
  type CreditAccount,
  type CreditAdjustInput,
  type CreditBalance,
  type CreditPack,
  type CreditPackEdit,
  type CreditRate,
  type CreditRateBoard,
  type CreditRateUpsert,
} from '../../model/credits.types';

const BASE = '/worldline/api/admin/credits';

const doneSchema = z.literal(true);
const packsSchema = z.array(creditPackSchema);

export class WorldLineCreditsHttpAdapter implements WorldLineCreditsPort {
  async rates(): Promise<AppResult<CreditRateBoard>> {
    return parseWorldLine(creditRateBoardSchema, await requestWorldLine<unknown>(`${BASE}/rates`), '积分价目');
  }

  async saveRate(input: CreditRateUpsert): Promise<AppResult<CreditRate>> {
    const res = await requestWorldLine<unknown>(`${BASE}/rates`, { method: 'PUT', body: input });
    return parseWorldLine(creditRateSchema, res, '积分价目');
  }

  async deleteRate(id: number): Promise<AppResult<true>> {
    return parseWorldLine(doneSchema, await requestWorldLine<unknown>(`${BASE}/rates/${id}`, { method: 'DELETE' }), '删除价目');
  }

  async packs(): Promise<AppResult<CreditPack[]>> {
    return parseWorldLine(packsSchema, await requestWorldLine<unknown>(`${BASE}/packs`), '积分包');
  }

  async savePack(input: CreditPackEdit): Promise<AppResult<CreditPack>> {
    const res = await requestWorldLine<unknown>(`${BASE}/packs`, { method: 'PUT', body: input });
    return parseWorldLine(creditPackSchema, res, '积分包');
  }

  async deletePack(id: number): Promise<AppResult<true>> {
    return parseWorldLine(doneSchema, await requestWorldLine<unknown>(`${BASE}/packs/${id}`, { method: 'DELETE' }), '删除积分包');
  }

  async account(accountUid: number, page: number, pageSize: number): Promise<AppResult<CreditAccount>> {
    const res = await requestWorldLine<unknown>(`${BASE}/accounts/${accountUid}`, { query: { p: page, pageSize } });
    return parseWorldLine(creditAccountSchema, res, '积分账户');
  }

  async adjust(accountUid: number, input: CreditAdjustInput): Promise<AppResult<CreditBalance>> {
    const res = await requestWorldLine<unknown>(`${BASE}/accounts/${accountUid}/adjust`, { method: 'POST', body: input });
    return parseWorldLine(creditBalanceSchema, res, '积分调整');
  }
}
