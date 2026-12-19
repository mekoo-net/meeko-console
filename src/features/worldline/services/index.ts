import { isMockMode } from '@/shared/runtime';
import { WorldLineBackendHttpAdapter } from '@/features/worldline/api/adapters/worldLineBackendAdapter';
import { WorldLineBillingHttpAdapter } from '@/features/worldline/api/adapters/worldLineBillingAdapter';
import { WorldLineCallLogHttpAdapter } from '@/features/worldline/api/adapters/worldLineCallLogAdapter';
import { WorldLineContentHttpAdapter } from '@/features/worldline/api/adapters/worldLineContentAdapter';
import { WorldLineLlmSettingsHttpAdapter } from '@/features/worldline/api/adapters/worldLineLlmSettingsAdapter';
import { WorldLineMarketHttpAdapter } from '@/features/worldline/api/adapters/worldLineMarketAdapter';
import { WorldLineCreditsHttpAdapter } from '@/features/worldline/api/adapters/worldLineCreditsAdapter';
import { WorldLineUsageStatsHttpAdapter } from '@/features/worldline/api/adapters/worldLineUsageStatsAdapter';
import { WorldLineUsersHttpAdapter } from '@/features/worldline/api/adapters/worldLineUsersAdapter';

import { WorldLineBackendMock } from './mock/worldLineBackendMock';
import { WorldLineBillingMock } from './mock/worldLineBillingMock';
import { WorldLineCallLogMock } from './mock/worldLineCallLogMock';
import { WorldLineContentMock } from './mock/worldLineContentMock';
import { WorldLineLlmSettingsMock } from './mock/worldLineLlmSettingsMock';
import { WorldLineMarketMock } from './mock/worldLineMarketMock';
import { WorldLineCreditsMock } from './mock/worldLineCreditsMock';
import { WorldLineUsageStatsMock } from './mock/worldLineUsageStatsMock';
import { WorldLineUsersMock } from './mock/worldLineUsersMock';
import type { WorldLineBackendPort } from './ports/worldLineBackendPort';
import type { WorldLineBillingPort } from './ports/worldLineBillingPort';
import type { WorldLineCallLogPort } from './ports/worldLineCallLogPort';
import type { WorldLineContentPort } from './ports/worldLineContentPort';
import type { WorldLineLlmSettingsPort } from './ports/worldLineLlmSettingsPort';
import type { WorldLineMarketPort } from './ports/worldLineMarketPort';
import type { WorldLineCreditsPort } from './ports/worldLineCreditsPort';
import type { WorldLineUsageStatsPort } from './ports/worldLineUsageStatsPort';
import type { WorldLineUsersPort } from './ports/worldLineUsersPort';

abstract class WorldLineServices {
  abstract readonly backend: WorldLineBackendPort;
  abstract readonly llmSettings: WorldLineLlmSettingsPort;
  abstract readonly usageStats: WorldLineUsageStatsPort;
  abstract readonly callLogs: WorldLineCallLogPort;
  abstract readonly billing: WorldLineBillingPort;
  abstract readonly credits: WorldLineCreditsPort;
  abstract readonly content: WorldLineContentPort;
  abstract readonly users: WorldLineUsersPort;
  abstract readonly market: WorldLineMarketPort;
}

class WorldLineMockServices extends WorldLineServices {
  readonly backend = new WorldLineBackendMock();
  readonly llmSettings = new WorldLineLlmSettingsMock();
  readonly usageStats = new WorldLineUsageStatsMock();
  readonly callLogs = new WorldLineCallLogMock();
  readonly billing = new WorldLineBillingMock();
  readonly credits = new WorldLineCreditsMock();
  readonly content = new WorldLineContentMock();
  readonly users = new WorldLineUsersMock();
  readonly market = new WorldLineMarketMock();
}

class WorldLineHttpServices extends WorldLineServices {
  readonly backend = new WorldLineBackendHttpAdapter();
  readonly llmSettings = new WorldLineLlmSettingsHttpAdapter();
  readonly usageStats = new WorldLineUsageStatsHttpAdapter();
  readonly callLogs = new WorldLineCallLogHttpAdapter();
  readonly billing = new WorldLineBillingHttpAdapter();
  readonly credits = new WorldLineCreditsHttpAdapter();
  readonly content = new WorldLineContentHttpAdapter();
  readonly users = new WorldLineUsersHttpAdapter();
  readonly market = new WorldLineMarketHttpAdapter();
}

const services: WorldLineServices = isMockMode ? new WorldLineMockServices() : new WorldLineHttpServices();

export function getWorldLineBackendPort(): WorldLineBackendPort {
  return services.backend;
}

export function getWorldLineLlmSettingsPort(): WorldLineLlmSettingsPort {
  return services.llmSettings;
}

export function getWorldLineUsageStatsPort(): WorldLineUsageStatsPort {
  return services.usageStats;
}

export function getWorldLineCallLogPort(): WorldLineCallLogPort {
  return services.callLogs;
}

export function getWorldLineBillingPort(): WorldLineBillingPort {
  return services.billing;
}

export function getWorldLineCreditsPort(): WorldLineCreditsPort {
  return services.credits;
}

export function getWorldLineContentPort(): WorldLineContentPort {
  return services.content;
}

export function getWorldLineUsersPort(): WorldLineUsersPort {
  return services.users;
}

export function getWorldLineMarketPort(): WorldLineMarketPort {
  return services.market;
}
