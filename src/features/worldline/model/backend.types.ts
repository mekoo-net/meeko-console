import { z } from 'zod';

export {
  issuedBackendCredentialsSchema,
  type IssuedBackendCredentials,
} from '@/features/platform/gateway/model/backend.types';

export const issueWorldLineBackendInputSchema = z.object({
  name: z.string().optional(),
});

export type IssueWorldLineBackendInput = z.infer<typeof issueWorldLineBackendInputSchema>;