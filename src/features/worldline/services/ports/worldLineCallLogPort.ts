import type { ItemsEnvelope } from '@/features/worldline/api/http';
import type { AppResult } from '@/shared/api/httpTypes';

import type { CallLogQuery, LogRow } from '../../model/metering.types';

export interface WorldLineCallLogPort {
  list(query: CallLogQuery): Promise<AppResult<ItemsEnvelope<LogRow>>>;
}
