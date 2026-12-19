import { parseWorldLine, requestWorldLine, type ItemsEnvelope } from '@/features/worldline/api/http';
import type { WorldLineMarketPort } from '@/features/worldline/services/ports/worldLineMarketPort';
import type { AppResult } from '@/shared/api/httpTypes';

import type { PageQuery } from '../../model/content.types';
import {
  marketItemDetailSchema,
  marketItemRowSchema,
  marketOrderDetailSchema,
  marketOrderRowSchema,
  marketReviewSchema,
  marketSettingsViewSchema,
  reviewSummarySchema,
  sellerEarningsSchema,
  sellerTxnSchema,
  withdrawalRowSchema,
  type MarketItemDetail,
  type MarketItemQuery,
  type MarketItemRow,
  type MarketOrderDetail,
  type MarketOrderQuery,
  type MarketOrderRow,
  type MarketReview,
  type MarketSettings,
  type MarketSettingsView,
  type MarketReviewQuery,
  type ReviewSummary,
  type SellerEarnings,
  type SellerTxn,
  type WithdrawalQuery,
  type WithdrawalRow,
} from '../../model/market.types';
import { pageSchema } from '../../model/metering.types';

const BASE = '/worldline/api/admin/market';

const itemPageSchema = pageSchema(marketItemRowSchema);
const orderPageSchema = pageSchema(marketOrderRowSchema);
const reviewPageSchema = pageSchema(marketReviewSchema);
const withdrawalPageSchema = pageSchema(withdrawalRowSchema);
const sellerTxnPageSchema = pageSchema(sellerTxnSchema);

export class WorldLineMarketHttpAdapter implements WorldLineMarketPort {
  async items(query: MarketItemQuery, page: PageQuery): Promise<AppResult<ItemsEnvelope<MarketItemRow>>> {
    return parseWorldLine(itemPageSchema, await requestWorldLine<unknown>(`${BASE}/items`, { query: { ...page, ...query } }), '市场商品列表');
  }

  async item(itemId: string): Promise<AppResult<MarketItemDetail>> {
    return parseWorldLine(marketItemDetailSchema, await requestWorldLine<unknown>(`${BASE}/items/${itemId}`), '市场商品');
  }

  async reviews(itemId: string, query: MarketReviewQuery, page: PageQuery): Promise<AppResult<ItemsEnvelope<MarketReview>>> {
    const res = await requestWorldLine<unknown>(`${BASE}/items/${itemId}/reviews`, { query: { ...page, ...query } });
    return parseWorldLine(reviewPageSchema, res, '评价');
  }

  async reviewSummary(itemId: string): Promise<AppResult<ReviewSummary>> {
    return parseWorldLine(reviewSummarySchema, await requestWorldLine<unknown>(`${BASE}/items/${itemId}/reviews/summary`), '评价分类');
  }

  async takeDown(itemId: string, reason: string): Promise<AppResult<MarketItemRow>> {
    const res = await requestWorldLine<unknown>(`${BASE}/items/${itemId}/takedown`, { method: 'POST', body: { reason } });
    return parseWorldLine(marketItemRowSchema, res, '下架');
  }

  async relist(itemId: string): Promise<AppResult<MarketItemRow>> {
    return this.itemAction(itemId, 'relist', '上架');
  }

  async deleteItem(itemId: string): Promise<AppResult<MarketItemRow>> {
    return this.itemAction(itemId, 'delete', '删除');
  }

  async undelete(itemId: string): Promise<AppResult<MarketItemRow>> {
    return this.itemAction(itemId, 'undelete', '恢复');
  }

  private async itemAction(itemId: string, action: 'relist' | 'delete' | 'undelete', what: string): Promise<AppResult<MarketItemRow>> {
    const res = await requestWorldLine<unknown>(`${BASE}/items/${itemId}/${action}`, { method: 'POST' });
    return parseWorldLine(marketItemRowSchema, res, what);
  }

  async orders(query: MarketOrderQuery, page: PageQuery): Promise<AppResult<ItemsEnvelope<MarketOrderRow>>> {
    return parseWorldLine(orderPageSchema, await requestWorldLine<unknown>(`${BASE}/orders`, { query: { ...page, ...query } }), '市场订单');
  }

  async order(orderId: string): Promise<AppResult<MarketOrderDetail>> {
    return parseWorldLine(marketOrderDetailSchema, await requestWorldLine<unknown>(`${BASE}/orders/${orderId}`), '订单');
  }

  async settings(): Promise<AppResult<MarketSettingsView>> {
    return parseWorldLine(marketSettingsViewSchema, await requestWorldLine<unknown>(`${BASE}/settings`), '市场分成');
  }

  async saveSettings(settings: MarketSettings): Promise<AppResult<MarketSettingsView>> {
    const res = await requestWorldLine<unknown>(`${BASE}/settings`, { method: 'PUT', body: settings });
    return parseWorldLine(marketSettingsViewSchema, res, '市场分成');
  }

  async withdrawals(query: WithdrawalQuery, page: PageQuery): Promise<AppResult<ItemsEnvelope<WithdrawalRow>>> {
    return parseWorldLine(withdrawalPageSchema, await requestWorldLine<unknown>(`${BASE}/withdrawals`, { query: { ...page, ...query } }), '提现申请');
  }

  async approveWithdrawal(id: string): Promise<AppResult<WithdrawalRow>> {
    return this.withdrawalAction(id, 'approve', undefined, '审核通过');
  }

  async rejectWithdrawal(id: string, reason: string): Promise<AppResult<WithdrawalRow>> {
    return this.withdrawalAction(id, 'reject', { reason }, '驳回');
  }

  async markWithdrawalPaid(id: string): Promise<AppResult<WithdrawalRow>> {
    return this.withdrawalAction(id, 'paid', undefined, '标记已打款');
  }

  async markWithdrawalFailed(id: string, reason: string): Promise<AppResult<WithdrawalRow>> {
    return this.withdrawalAction(id, 'failed', { reason }, '标记打款失败');
  }

  async seller(accountUid: number): Promise<AppResult<SellerEarnings>> {
    return parseWorldLine(sellerEarningsSchema, await requestWorldLine<unknown>(`${BASE}/sellers/${accountUid}`), '卖家收益');
  }

  async sellerTxns(accountUid: number, page: PageQuery): Promise<AppResult<ItemsEnvelope<SellerTxn>>> {
    return parseWorldLine(sellerTxnPageSchema, await requestWorldLine<unknown>(`${BASE}/sellers/${accountUid}/txns`, { query: page }), '收益明细');
  }

  private async withdrawalAction(
    id: string,
    action: 'approve' | 'reject' | 'paid' | 'failed',
    body: { reason: string } | undefined,
    what: string,
  ): Promise<AppResult<WithdrawalRow>> {
    const res = await requestWorldLine<unknown>(`${BASE}/withdrawals/${id}/${action}`, { method: 'POST', body });
    return parseWorldLine(withdrawalRowSchema, res, what);
  }
}
