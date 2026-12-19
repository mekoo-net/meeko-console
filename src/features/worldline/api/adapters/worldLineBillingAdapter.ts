import { z } from 'zod';

import { parseWorldLine, requestWorldLine } from '@/features/worldline/api/http';
import type { WorldLineBillingPort } from '@/features/worldline/services/ports/worldLineBillingPort';
import type { AppResult } from '@/shared/api/httpTypes';

import {
  turnReversalOutcomeSchema,
  type ReverseTurnsInput,
  type TurnReversalOutcome,
} from '../../model/metering.types';

const reversalOutcomesSchema = z.array(turnReversalOutcomeSchema);

export class WorldLineBillingHttpAdapter implements WorldLineBillingPort {
  async reverse(input: ReverseTurnsInput): Promise<AppResult<TurnReversalOutcome[]>> {
    const res = await requestWorldLine<unknown>('/worldline/api/admin/billing/reverse', { method: 'POST', body: input });
    return parseWorldLine(reversalOutcomesSchema, res, '驳回');
  }
}
