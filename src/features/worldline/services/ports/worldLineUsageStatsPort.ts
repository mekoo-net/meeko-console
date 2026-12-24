import type { AppResult } from '@/shared/api/httpTypes';
import type { LogStats } from '@yomi/common';

import type { WorldLineUsageStatsFilter } from '../../model/usageStats.types';

export interface WorldLineUsageStatsPort {
  stats(filter: WorldLineUsageStatsFilter): Promise<AppResult<LogStats>>;
}
