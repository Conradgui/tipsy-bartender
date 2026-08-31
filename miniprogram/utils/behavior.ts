// Phase B · Behavior Foundation 数据存储（BF1）
// 本地存储，零后端。内部行为字段禁止直接暴露给用户（见 behavior-data-model / favorites-make-semantics）。
// 双文件模式：本文件为 .ts 源码，运行时由同目录 behavior.js 提供；改动须两者同步。

import { getFavorites } from './storage';

// ── Phase B Storage Hotfix：Schema Version + Migration + 类型归一化 ──
// 根因：旧 readJSON 仅在 v == null 时回退，空字符串 '' / [] / 0 / false 等会直接穿透为 stats，
// 导致 recordEvent 对字符串执行 `s[id] = stat` 抛 TypeError。
// 修复：统一为带 schemaVersion 的 BehaviorStore，所有 Storage 入口经类型守卫归一化后再使用。

export type BehaviorEvent =
  | 'recommendation_impression'
  | 'recommendation_swap'
  | 'recommendation_dwell'
  | 'detail_view'
  | 'detail_dwell'
  | 'favorite_add'
  | 'favorite_remove'
  | 'preparation_open'
  | 'make_start'
  | 'make_complete'
  | 'mood_select'
  | 'filter_apply';

export interface BehaviorEventEntry {
  eventId: string;
  sessionId: string;
  type: BehaviorEvent;
  drinkId?: string;
  drinkIdFrom?: string;
  drinkIdTo?: string;
  mood?: string;
  feel?: string;
  source?: string;
  sel?: any;
  correlationId?: string;
  navigationEntryId?: string;
  presentationId?: string;
  metadata?: Record<string, unknown>;
  timestamp: number;
}

// §4 事件入参：调用方只提供业务字段；eventId / sessionId / timestamp 由 recordEvent 统一补全。
export interface BehaviorEventInput {
  type: BehaviorEvent;
  drinkId?: string;
  drinkIdFrom?: string;
  drinkIdTo?: string;
  mood?: string;
  feel?: string;
  source?: string;
  sel?: any;
  correlationId?: string;
  navigationEntryId?: string;
  presentationId?: string;
  metadata?: Record<string, unknown>;
}

export interface DrinkStat {
  impressionCount: number;
  detailViewCount: number;
  makeStartCount: number;
  makeCompleteCount: number;
  swapAwayCount: number;
  dwellMsTotal: number;        // 累计停留时长（推荐卡停留 + 详情页停留）
  dwellCount: number;          // 停留采样次数
  lastViewedAt: number;
  lastMadeAt: number;
}

export type BehaviorStats = Record<string, DrinkStat>;

// 统一行为存储契约（Hotfix 新增）
export interface BehaviorStore {
  schemaVersion: number;
  stats: BehaviorStats;
  events: BehaviorEventEntry[];
}

export const BEHAVIOR_SCHEMA_VERSION = 1;

const STORE_KEY = 'behaviorStore';
const LEGACY_STATS_KEY = 'behaviorStats';
const LEGACY_EVENTS_KEY = 'behaviorEvents';
const EVENT_LOG_CAP = 300;
const GUARD_MS = 30000; // impression / detail_view 兜底去重窗口（仅当调用方未传 ID 时启用）

// 稳定会话 ID（单次冷启动内不变，重启后重新生成）
function genId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}
let SESSION_ID = genId('sess');

// §7 ID-based 去重：优先用 navigationEntryId / presentationId；未提供时回退 drinkId + 时间窗（安全网）
const seenNav = new Set<string>();
const seenPres = new Set<string>();
const impressionGuard = new Map<string, number>();
const detailViewGuard = new Map<string, number>();

function isDuplicate(
  type: string,
  drinkId: string | undefined,
  navId: string | undefined,
  presId: string | undefined,
  ts: number
): boolean {
  if (type === 'detail_view') {
    if (navId) { if (seenNav.has(navId)) return true; seenNav.add(navId); return false; }
    if (drinkId) { const last = detailViewGuard.get(drinkId) || 0; if (ts - last < GUARD_MS) return true; detailViewGuard.set(drinkId, ts); return false; }
  }
  if (type === 'recommendation_impression') {
    if (presId) { if (seenPres.has(presId)) return true; seenPres.add(presId); return false; }
    if (drinkId) { const last = impressionGuard.get(drinkId) || 0; if (ts - last < GUARD_MS) return true; impressionGuard.set(drinkId, ts); return false; }
  }
  return false;
}

// 模块级缓存（首次 load 后复用，避免每次操作重新解析 Storage）
let storeCache: BehaviorStore | null = null;

function defaultStat(): DrinkStat {
  return {
    impressionCount: 0,
    detailViewCount: 0,
    makeStartCount: 0,
    makeCompleteCount: 0,
    swapAwayCount: 0,
    dwellMsTotal: 0,
    dwellCount: 0,
    lastViewedAt: 0,
    lastMadeAt: 0
  };
}

// ── 类型守卫 ──
function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

// 有限非负数（NaN / string / negative / undefined → 0）
function toNonNegInt(value: unknown): number {
  if (typeof value === 'number') {
    return Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0;
  }
  if (typeof value === 'string') {
    const n = Number(value);
    if (Number.isFinite(n) && n >= 0) return Math.floor(n);
  }
  return 0;
}

// 单杯 DrinkStat 字段归一化（内层损坏可恢复）
function normalizeDrinkStat(raw: any): DrinkStat {
  if (!isPlainObject(raw)) return defaultStat();
  return {
    impressionCount: toNonNegInt(raw.impressionCount),
    detailViewCount: toNonNegInt(raw.detailViewCount),
    makeStartCount: toNonNegInt(raw.makeStartCount),
    makeCompleteCount: toNonNegInt(raw.makeCompleteCount),
    swapAwayCount: toNonNegInt(raw.swapAwayCount),
    dwellMsTotal: toNonNegInt(raw.dwellMsTotal),
    dwellCount: toNonNegInt(raw.dwellCount),
    lastViewedAt: toNonNegInt(raw.lastViewedAt),
    lastMadeAt: toNonNegInt(raw.lastMadeAt)
  };
}

// stats 外层必须是 plain object，否则 {}
function normalizeStats(raw: any): BehaviorStats {
  if (!isPlainObject(raw)) return {};
  const out: BehaviorStats = {};
  for (const k of Object.keys(raw)) {
    out[k] = normalizeDrinkStat(raw[k]);
  }
  return out;
}

// events 必须是数组，否则 []
function normalizeEvents(raw: any): BehaviorEventEntry[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (e: any) => isPlainObject(e) && typeof e.type === 'string'
  ) as BehaviorEventEntry[];
}

// 读取原始 Storage（无回退，交由归一化逻辑处理）
function readRaw(key: string): unknown {
  try {
    return wx.getStorageSync(key);
  } catch (e) {
    return undefined;
  }
}

function saveBehaviorStore(store: BehaviorStore): void {
  try {
    wx.setStorageSync(STORE_KEY, store);
  } catch (e) {
    // ignore
  }
}

// ── Migration 入口：读取 → 校验 schemaVersion → 识别旧版 → 迁移/归一化 → 合法 Store ──
export function loadBehaviorStore(): BehaviorStore {
  const raw = readRaw(STORE_KEY);
  const rawValid =
    isPlainObject(raw) &&
    (raw as any).schemaVersion === BEHAVIOR_SCHEMA_VERSION &&
    isPlainObject((raw as any).stats);

  if (rawValid) {
    return {
      schemaVersion: BEHAVIOR_SCHEMA_VERSION,
      stats: normalizeStats((raw as any).stats),
      events: normalizeEvents((raw as any).events)
    };
  }

  // 统一键非法或缺失：执行 Migration（兼容旧版分离的 behaviorStats / behaviorEvents）
  if (raw !== undefined && raw !== null && raw !== '') {
    console.warn('[behavior] behaviorStore 结构非法或 schema 不匹配，执行迁移/重置。');
  }

  const legacyStats = readRaw(LEGACY_STATS_KEY);
  const legacyEvents = readRaw(LEGACY_EVENTS_KEY);
  if (typeof legacyStats === 'string' && legacyStats !== '') {
    console.warn('[behavior] 非法 behaviorStats（字符串），已重置为空 Store。原始值=', legacyStats);
  }
  if (typeof legacyEvents === 'string' && legacyEvents !== '') {
    console.warn('[behavior] 非法 behaviorEvents（字符串），已重置为 []。原始值=', legacyEvents);
  }

  // 旧版合法 stats object（如 {'whiskey-sour': {...}}）允许迁移；非法类型归一为空。
  const store: BehaviorStore = {
    schemaVersion: BEHAVIOR_SCHEMA_VERSION,
    stats: normalizeStats(legacyStats),
    events: normalizeEvents(legacyEvents)
  };
  saveBehaviorStore(store);
  return store;
}

function getStore(): BehaviorStore {
  if (storeCache && storeCache.schemaVersion === BEHAVIOR_SCHEMA_VERSION) {
    return storeCache;
  }
  storeCache = loadBehaviorStore();
  return storeCache;
}

function persist(store: BehaviorStore): void {
  storeCache = store;
  saveBehaviorStore(store);
}

// ── 公开 API（签名保持不变）──
// P3 · 全保真 JSON 导出（本地，零后端；timestamp 转 ISO 8601 带时区）
export function exportBehaviorStore(): string {
  const store = getStore();
  const exp = {
    schemaVersion: store.schemaVersion,
    exportedAt: new Date().toISOString(),
    source: 'cocktail-miniprogram',
    stats: store.stats,
    events: store.events.map((e) => ({
      ...e,
      timestamp: new Date(e.timestamp).toISOString()
    }))
  };
  return JSON.stringify(exp, null, 2);
}

export function getDrinkStat(id: string): DrinkStat {
  const s = getStore().stats;
  return s[id] || defaultStat();
}

export function getMakeCompleteCount(id: string): number {
  return getDrinkStat(id).makeCompleteCount;
}

export function getFavoriteCount(): number {
  // §2 收藏唯一事实源 = favoritesStore；行为系统不再镜像 favorite 到 DrinkStat
  return getFavorites().length;
}

// Cold/Warm 阈值（hero-adaptive-state-v1）：集中管理，禁止硬编码散落。
// cold = 从未调成任何一杯 且 收藏 < 2；warm = 至少调成 1 杯 或 收藏 >= 2。
// 不依赖 DRINKS：stats 键即 drinkId，遍历即可判断是否「曾调成」。
export function isColdUser(): boolean {
  const s = getStore().stats;
  const anyMade = Object.keys(s).some((k) => (s[k].makeCompleteCount || 0) >= 1);
  const favCount = getFavorites().length;
  return !anyMade && favCount < 2;
}

export function incrementMakeComplete(id: string): void {
  const store = getStore();
  const stat = isPlainObject(store.stats[id]) ? normalizeDrinkStat(store.stats[id]) : defaultStat();
  stat.makeCompleteCount += 1;
  stat.lastMadeAt = Date.now();
  store.stats[id] = stat;
  persist(store);
}

export function recordEvent(entry: BehaviorEventInput): void {
  const ts = Date.now();
  const type = entry.type;
  const id = entry.drinkId;

  // §7 ID-based 去重（navigationEntryId / presentationId），回退到 drinkId + 时间窗
  if (isDuplicate(type, id, entry.navigationEntryId, entry.presentationId, ts)) return;

  // 防御性处理：先 load/normalize 合法 store，再确保 drink stat 存在，最后聚合 + 落库
  const store = getStore();
  const s = store.stats;
  if (id) {
    const current = isPlainObject(s[id]) ? normalizeDrinkStat(s[id]) : defaultStat();
    switch (type) {
      case 'recommendation_impression':
        current.impressionCount += 1;
        current.lastViewedAt = ts;
        break;
      case 'detail_view':
        current.detailViewCount += 1;
        current.lastViewedAt = ts;
        break;
      case 'make_start':
        current.makeStartCount += 1;
        break;
      case 'make_complete':
        // 计数唯一路径为 incrementMakeComplete；此处仅落事件日志（保留 correlationId），避免双计
        break;
      case 'recommendation_swap':
        current.swapAwayCount += 1;
        break;
      // favorite_add / favorite_remove 不再写入 stats（收藏状态以 favoritesStore 为唯一事实源）
      default:
        break;
    }
    s[id] = current; // store.stats 必然为 plain object，绝不可能是字符串 → 不再抛 TypeError
  }

  // 写原始事件日志（审计缓冲，≤300 FIFO），统一补全 eventId / sessionId / timestamp
  const log = Array.isArray(store.events) ? store.events : [];
  log.push({ ...entry, eventId: genId('evt'), sessionId: SESSION_ID, timestamp: ts } as BehaviorEventEntry);
  if (log.length > EVENT_LOG_CAP) log.splice(0, log.length - EVENT_LOG_CAP);
  store.events = log;

  persist(store);
}

// 停留(时长)埋点：推荐卡停留 / 详情页停留。累计到 DrinkStat（dwellMsTotal / dwellCount），并写审计事件日志。
// scope='recommendation' → recommendation_dwell；scope='detail' → detail_dwell。单次采样封顶 10 分钟，防后台挂机虚高。
export function recordDwell(drinkId: string, ms: number, scope: 'recommendation' | 'detail'): void {
  if (!drinkId || !(ms > 0)) return;
  const capped = Math.min(ms, 10 * 60 * 1000);
  const store = getStore();
  const s = isPlainObject(store.stats[drinkId]) ? normalizeDrinkStat(store.stats[drinkId]) : defaultStat();
  s.dwellMsTotal += capped;
  s.dwellCount += 1;
  store.stats[drinkId] = s;
  const type = scope === 'detail' ? 'detail_dwell' : 'recommendation_dwell';
  const log = Array.isArray(store.events) ? store.events : [];
  log.push({ type, drinkId, eventId: genId('evt'), sessionId: SESSION_ID, timestamp: Date.now(), metadata: { dwellMs: capped } } as BehaviorEventEntry);
  if (log.length > EVENT_LOG_CAP) log.splice(0, log.length - EVENT_LOG_CAP);
  store.events = log;
  persist(store);
}

// BF5 · 临时文案（禁止 Decorative Precision，禁止 %）
export const MATCH_COPIES = {
  tonight: '为你精选',
  fit: '很适合此刻',
  state: '符合你当前状态'
} as const;

export function pickMatchCopy(ctx: { mood?: string | null; made?: number }): string {
  if (ctx.mood) return MATCH_COPIES.state;
  if ((ctx.made ?? 0) >= 1) return MATCH_COPIES.fit;
  return MATCH_COPIES.tonight;
}
