// Phase B · Behavior Foundation 数据存储（BF1）
// 双文件模式：本文件为运行时 .js，逻辑与 behavior.ts 完全一致。
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// ── Phase B Storage Hotfix：Schema Version + Migration + 类型归一化 ──
exports.BEHAVIOR_SCHEMA_VERSION = 1;
exports.loadBehaviorStore = loadBehaviorStore;
exports.getDrinkStat = getDrinkStat;
exports.exportBehaviorStore = exportBehaviorStore;
exports.getMakeCompleteCount = getMakeCompleteCount;
exports.getFavoriteCount = getFavoriteCount;
exports.isColdUser = isColdUser;
exports.incrementMakeComplete = incrementMakeComplete;
exports.recordEvent = recordEvent;
const MATCH_COPIES = {
    tonight: '为你精选',
    fit: '很适合此刻',
    state: '符合你当前状态'
};
exports.MATCH_COPIES = MATCH_COPIES;
exports.pickMatchCopy = pickMatchCopy;
const { getFavorites } = require('./storage');
const STORE_KEY = 'behaviorStore';
const LEGACY_STATS_KEY = 'behaviorStats';
const LEGACY_EVENTS_KEY = 'behaviorEvents';
const EVENT_LOG_CAP = 300;
const GUARD_MS = 30000;
function genId(prefix) {
    return prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
}
let SESSION_ID = genId('sess');
const seenNav = new Set();
const seenPres = new Set();
const impressionGuard = new Map();
const detailViewGuard = new Map();
function isDuplicate(type, drinkId, navId, presId, ts) {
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
let storeCache = null;
function defaultStat() {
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
function isPlainObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}
function toNonNegInt(value) {
    if (typeof value === 'number') {
        return Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0;
    }
    if (typeof value === 'string') {
        const n = Number(value);
        if (Number.isFinite(n) && n >= 0)
            return Math.floor(n);
    }
    return 0;
}
function normalizeDrinkStat(raw) {
    if (!isPlainObject(raw))
        return defaultStat();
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
function normalizeStats(raw) {
    if (!isPlainObject(raw))
        return {};
    const out = {};
    for (const k of Object.keys(raw)) {
        out[k] = normalizeDrinkStat(raw[k]);
    }
    return out;
}
function normalizeEvents(raw) {
    if (!Array.isArray(raw))
        return [];
    return raw.filter((e) => isPlainObject(e) && typeof e.type === 'string');
}
function readRaw(key) {
    try {
        return wx.getStorageSync(key);
    }
    catch (e) {
        return undefined;
    }
}
function saveBehaviorStore(store) {
    try {
        wx.setStorageSync(STORE_KEY, store);
    }
    catch (e) {
        // ignore
    }
}
function loadBehaviorStore() {
    const raw = readRaw(STORE_KEY);
    const rawValid = isPlainObject(raw) && raw.schemaVersion === 1 && isPlainObject(raw.stats);
    if (rawValid) {
        return {
            schemaVersion: 1,
            stats: normalizeStats(raw.stats),
            events: normalizeEvents(raw.events)
        };
    }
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
    const store = {
        schemaVersion: 1,
        stats: normalizeStats(legacyStats),
        events: normalizeEvents(legacyEvents)
    };
    saveBehaviorStore(store);
    return store;
}
function getStore() {
    if (storeCache && storeCache.schemaVersion === 1) {
        return storeCache;
    }
    storeCache = loadBehaviorStore();
    return storeCache;
}
function persist(store) {
    storeCache = store;
    saveBehaviorStore(store);
}
function exportBehaviorStore() {
    const store = getStore();
    const exp = {
        schemaVersion: store.schemaVersion,
        exportedAt: new Date().toISOString(),
        source: 'cocktail-miniprogram',
        stats: store.stats,
        events: store.events.map(function (e) { return Object.assign({}, e, { timestamp: new Date(e.timestamp).toISOString() }); })
    };
    return JSON.stringify(exp, null, 2);
}
function getDrinkStat(id) {
    const s = getStore().stats;
    return isPlainObject(s[id]) ? normalizeDrinkStat(s[id]) : defaultStat();
}
function getMakeCompleteCount(id) {
    return getDrinkStat(id).makeCompleteCount;
}
function getFavoriteCount() {
    // §2 收藏唯一事实源 = favoritesStore
    return getFavorites().length;
}
// Cold/Warm 阈值（hero-adaptive-state-v1）：集中管理，禁止硬编码散落。
function isColdUser() {
    const s = getStore().stats;
    const anyMade = Object.keys(s).some(function (k) { return (s[k].makeCompleteCount || 0) >= 1; });
    const favCount = getFavorites().length;
    return !anyMade && favCount < 2;
}
function incrementMakeComplete(id) {
    const store = getStore();
    const stat = isPlainObject(store.stats[id]) ? normalizeDrinkStat(store.stats[id]) : defaultStat();
    stat.makeCompleteCount += 1;
    stat.lastMadeAt = Date.now();
    store.stats[id] = stat;
    persist(store);
}
function recordEvent(entry) {
    const ts = Date.now();
    const type = entry.type;
    const id = entry.drinkId;
    if (isDuplicate(type, id, entry.navigationEntryId, entry.presentationId, ts))
        return;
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
                break;
            case 'recommendation_swap':
                current.swapAwayCount += 1;
                break;
            default:
                break;
        }
        s[id] = current;
    }
    const log = Array.isArray(store.events) ? store.events : [];
    log.push(Object.assign({}, entry, { eventId: genId('evt'), sessionId: SESSION_ID, timestamp: ts }));
    if (log.length > EVENT_LOG_CAP)
        log.splice(0, log.length - EVENT_LOG_CAP);
    store.events = log;
    persist(store);
}
// 停留(时长)埋点：推荐卡停留 / 详情页停留。累计到 DrinkStat，并写审计事件日志。
function recordDwell(drinkId, ms, scope) {
    if (!drinkId || !(ms > 0))
        return;
    const capped = Math.min(ms, 10 * 60 * 1000); // 单次采样封顶 10 分钟，防后台挂机虚高
    const store = getStore();
    const s = isPlainObject(store.stats[drinkId]) ? normalizeDrinkStat(store.stats[drinkId]) : defaultStat();
    s.dwellMsTotal += capped;
    s.dwellCount += 1;
    store.stats[drinkId] = s;
    const type = scope === 'detail' ? 'detail_dwell' : 'recommendation_dwell';
    const log = Array.isArray(store.events) ? store.events : [];
    log.push(Object.assign({}, { type: type, drinkId: drinkId, eventId: genId('evt'), sessionId: SESSION_ID, timestamp: Date.now(), metadata: { dwellMs: capped } }));
    if (log.length > EVENT_LOG_CAP)
        log.splice(0, log.length - EVENT_LOG_CAP);
    store.events = log;
    persist(store);
}
exports.recordDwell = recordDwell;
function pickMatchCopy(ctx) {
    if (ctx.mood)
        return MATCH_COPIES.state;
    if ((ctx.made ?? 0) >= 1)
        return MATCH_COPIES.fit;
    return MATCH_COPIES.tonight;
}
