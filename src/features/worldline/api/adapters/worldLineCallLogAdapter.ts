import { parseWorldLine, requestWorldLine, type ItemsEnvelope } from '@/features/worldline/api/http';
import type { WorldLineCallLogPort } from '@/features/worldline/services/ports/worldLineCallLogPort';
import type { AppResult } from '@/shared/api/httpTypes';

import { logRowSchema, pageSchema, type CallLogQuery, type LogRow } from '../../model/metering.types';

const BASE = '/worldline/api/admin/calls';

const logRowPageSchema = pageSchema(logRowSchema);

export class WorldLineCallLogHttpAdapter implements WorldLineCallLogPort {
  async list(query: CallLogQuery): Promise<AppResult<ItemsEnvelope<LogRow>>> {
    const res = await requestWorldLine<unknown>(BASE, {
      query: {
        p: query.page,
        pageSize: query.pageSize,
        fromUtc: query.fromUtc,
        toUtc: query.toUtc,
        accountUid: query.accountUid,
        traceId: query.traceId,
        pipeline: query.pipeline,
        model: query.model,
        status: query.status,
        billed: query.billed,
      },
    });
    return parseWorldLine(logRowPageSchema, res, '调用日志');
  }
}
