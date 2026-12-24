import { afterEach, describe, expect, it, vi } from 'vitest';

import { YomiSettingHttpAdapter } from '../api/adapters/yomiSettingAdapter';
import { requestYomi } from '../api/http';
import { ok } from '@/shared/api/httpTypes';

vi.mock('../api/http', () => ({ requestYomi: vi.fn() }));

const request = vi.mocked(requestYomi);

describe('Yomi 的注册开关', () => {
  afterEach(() => request.mockReset());

  it('读得懂后端下发的一节，没人动过时没有时间', async () => {
    request.mockResolvedValue(ok({ registration: { enabled: true, updatedAtUtc: null }, memory: {} }));
    expect(await new YomiSettingHttpAdapter().getRegistration()).toEqual(ok({ enabled: true, updatedAtUtc: null }));
  });

  it('保存只带这一节，不动演练场记忆', async () => {
    const at = '2026-12-24T00:00:00Z';
    request.mockResolvedValue(ok({ registration: { enabled: false, updatedAtUtc: at } }));
    expect(await new YomiSettingHttpAdapter().updateRegistration(false)).toEqual(
      ok({ enabled: false, updatedAtUtc: Date.parse(at) }),
    );
    expect(request).toHaveBeenCalledWith('/yomi/api/admin/setting', {
      method: 'PUT',
      body: { registration: { enabled: false } },
    });
  });

  it('形状不对就报错，不当成开着', async () => {
    request.mockResolvedValue(ok({}));
    expect((await new YomiSettingHttpAdapter().getRegistration()).success).toBe(false);
  });
});
