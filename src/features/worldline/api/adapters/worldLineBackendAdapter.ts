import {
  issuedBackendCredentialsSchema,
  type IssueWorldLineBackendInput,
  type IssuedBackendCredentials,
} from '@/features/worldline/model/backend.types';
import type { WorldLineBackendPort } from '@/features/worldline/services/ports/worldLineBackendPort';
import { requestWorldLine } from '@/features/worldline/api/http';
import { fail, ok, type AppResult } from '@/shared/api/httpTypes';

const ISSUE_PATH = '/worldline/api/admin/backends';

function parseIssued(value: unknown): AppResult<IssuedBackendCredentials> {
  const r = issuedBackendCredentialsSchema.safeParse(value);
  return r.success
    ? ok(r.data)
    : fail({ code: 'validation', message: '签发响应格式错误' });
}

export class WorldLineBackendHttpAdapter implements WorldLineBackendPort {
  async issue(input: IssueWorldLineBackendInput): Promise<AppResult<IssuedBackendCredentials>> {
    const name = input.name?.trim();
    const res = await requestWorldLine<unknown>(ISSUE_PATH, {
      method: 'POST',
      body: name ? { name } : {},
    });
    if (!res.success) return res;
    return parseIssued(res.data);
  }
}
