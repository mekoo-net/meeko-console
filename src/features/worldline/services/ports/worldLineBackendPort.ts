import type { AppResult } from '@/shared/api/httpTypes';

import type { IssueWorldLineBackendInput, IssuedBackendCredentials } from '../../model/backend.types';

export interface WorldLineBackendPort {
  issue(input: IssueWorldLineBackendInput): Promise<AppResult<IssuedBackendCredentials>>;
}
