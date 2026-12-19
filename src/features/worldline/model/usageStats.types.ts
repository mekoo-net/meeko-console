import type { LogStats } from '@yomi/common';

export interface WorldLineUsageStatsFilter {
  fromUtc?: number;
  toUtc?: number;
}

export type WorldLineUsageStats = LogStats;
