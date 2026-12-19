import { parseWorldLine, requestWorldLine, type ItemsEnvelope } from '@/features/worldline/api/http';
import type { WorldLineContentPort } from '@/features/worldline/services/ports/worldLineContentPort';
import type { AppResult } from '@/shared/api/httpTypes';

import {
  actionResultSchema,
  beatSchema,
  chronicleEntrySchema,
  memoryItemSchema,
  messageRowSchema,
  personaDetailSchema,
  personaRowSchema,
  sessionMemorySchema,
  worldDetailSchema,
  worldRowSchema,
  type ActionResult,
  type Beat,
  type BeatQuery,
  type ChronicleEntry,
  type ContentQuery,
  type MemoryItem,
  type MessageRow,
  type PageQuery,
  type PersonaDetail,
  type PersonaRow,
  type SessionKey,
  type SessionMemory,
  type WorldDetail,
  type WorldKey,
  type WorldRow,
} from '../../model/content.types';
import { pageSchema } from '../../model/metering.types';

const BASE = '/worldline/api/admin';

const worldPageSchema = pageSchema(worldRowSchema);
const chroniclePageSchema = pageSchema(chronicleEntrySchema);
const beatPageSchema = pageSchema(beatSchema);
const messagePageSchema = pageSchema(messageRowSchema);
const memoryItemPageSchema = pageSchema(memoryItemSchema);
const personaPageSchema = pageSchema(personaRowSchema);

/** 路径段里的 id 来自服务端，不可能带斜杠，但会话 / 世界 id 还是编一下，免得哪天换了 id 形状悄悄拼错路径。 */
const seg = encodeURIComponent;

const worldPath = ({ accountUid, worldId }: WorldKey) => `${BASE}/accounts/${accountUid}/worlds/${seg(worldId)}`;
const sessionPath = ({ accountUid, sessionId }: SessionKey) => `${BASE}/accounts/${accountUid}/sessions/${seg(sessionId)}`;

export class WorldLineContentHttpAdapter implements WorldLineContentPort {
  async worlds(query: ContentQuery, page: PageQuery): Promise<AppResult<ItemsEnvelope<WorldRow>>> {
    const res = await requestWorldLine<unknown>(`${BASE}/worlds`, { query: { ...page, ...query } });
    return parseWorldLine(worldPageSchema, res, '世界线列表');
  }

  async world(world: WorldKey): Promise<AppResult<WorldDetail>> {
    return parseWorldLine(worldDetailSchema, await requestWorldLine<unknown>(worldPath(world)), '世界线详情');
  }

  async chronicle(world: WorldKey, page: PageQuery): Promise<AppResult<ItemsEnvelope<ChronicleEntry>>> {
    const res = await requestWorldLine<unknown>(`${worldPath(world)}/chronicle`, { query: page });
    return parseWorldLine(chroniclePageSchema, res, '纪事');
  }

  async beats(world: WorldKey, query: BeatQuery, page: PageQuery): Promise<AppResult<ItemsEnvelope<Beat>>> {
    const res = await requestWorldLine<unknown>(`${worldPath(world)}/beats`, { query: { ...page, ...query } });
    return parseWorldLine(beatPageSchema, res, '心理节拍');
  }

  async deleteWorld(world: WorldKey): Promise<AppResult<ActionResult>> {
    const res = await requestWorldLine<unknown>(worldPath(world), { method: 'DELETE' });
    return parseWorldLine(actionResultSchema, res, '删除世界线');
  }

  async messages(session: SessionKey, page: PageQuery): Promise<AppResult<ItemsEnvelope<MessageRow>>> {
    const res = await requestWorldLine<unknown>(`${sessionPath(session)}/messages`, { query: page });
    return parseWorldLine(messagePageSchema, res, '消息');
  }

  async deleteMessage(session: SessionKey, messageId: string): Promise<AppResult<ActionResult>> {
    const res = await requestWorldLine<unknown>(`${sessionPath(session)}/messages/${seg(messageId)}`, { method: 'DELETE' });
    return parseWorldLine(actionResultSchema, res, '删除消息');
  }

  async clearSession(session: SessionKey): Promise<AppResult<ActionResult>> {
    const res = await requestWorldLine<unknown>(`${sessionPath(session)}/clear`, { method: 'POST' });
    return parseWorldLine(actionResultSchema, res, '清空会话');
  }

  async sessionMemory(session: SessionKey): Promise<AppResult<SessionMemory>> {
    return parseWorldLine(sessionMemorySchema, await requestWorldLine<unknown>(`${sessionPath(session)}/memory`), '会话记忆');
  }

  async memoryItems(session: SessionKey, page: PageQuery): Promise<AppResult<ItemsEnvelope<MemoryItem>>> {
    const res = await requestWorldLine<unknown>(`${sessionPath(session)}/memory/items`, { query: page });
    return parseWorldLine(memoryItemPageSchema, res, '召回记忆');
  }

  async forgetMemoryItem(session: SessionKey, messageId: string): Promise<AppResult<ActionResult>> {
    const res = await requestWorldLine<unknown>(`${sessionPath(session)}/memory/items/${seg(messageId)}`, { method: 'DELETE' });
    return parseWorldLine(actionResultSchema, res, '遗忘记忆');
  }

  async personas(query: ContentQuery, page: PageQuery): Promise<AppResult<ItemsEnvelope<PersonaRow>>> {
    const res = await requestWorldLine<unknown>(`${BASE}/personas`, { query: { ...page, ...query } });
    return parseWorldLine(personaPageSchema, res, '联系人列表');
  }

  async persona(personaId: number): Promise<AppResult<PersonaDetail>> {
    return parseWorldLine(personaDetailSchema, await requestWorldLine<unknown>(`${BASE}/personas/${personaId}`), '联系人详情');
  }
}
