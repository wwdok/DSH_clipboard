/**
 * Durable text-library state: items, favorites, capture settings, and the
 * daily settlement window.
 *
 * The store owns no transport or UI concerns. It is deliberately a plain JSON
 * file under the DSH home so a clipboard library survives app restarts, and every
 * mutation is serialized behind one write chain before it resolves.
 */

import { randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'

/** Stored schema version. */
export const SCHEMA_VERSION = 1

/** Refuse a single pasted item above this size instead of truncating it. */
export const MAX_ITEM_BYTES = 10 * 1024 * 1024

/** Per-screenshot ceiling; clipboard images larger than this are refused. */
export const MAX_IMAGE_BYTES = 50 * 1024 * 1024

/** Defaults for a fresh library: capture automatically, settle at local midnight. */
export const DEFAULT_SETTINGS = Object.freeze({
  captureMode: 'auto',
  resetHour: 0,
  resetMinute: 0,
  showFloatingButton: true,
  imageDirectory: '',
})

function integerIn(value, min, max, fallback) {
  const number = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(number)) return fallback
  const integer = Math.trunc(number)
  return integer >= min && integer <= max ? integer : fallback
}

/**
 * Normalize settings from disk or a request, keeping only supported values.
 * @param {unknown} input
 * @returns {{ captureMode: 'auto' | 'manual', resetHour: number, resetMinute: number, showFloatingButton: boolean }}
 */
export function normalizeSettings(input) {
  const record = input !== null && typeof input === 'object' ? input : {}
  const mode = record.captureMode
  return {
    captureMode: mode === 'manual' ? 'manual' : 'auto',
    resetHour: integerIn(record.resetHour, 0, 23, DEFAULT_SETTINGS.resetHour),
    resetMinute: integerIn(record.resetMinute, 0, 59, DEFAULT_SETTINGS.resetMinute),
    showFloatingButton: record.showFloatingButton !== false,
    imageDirectory: typeof record.imageDirectory === 'string' ? record.imageDirectory : '',
  }
}

/** The most recent settlement instant at or before `at`, in the host's local time. */
export function latestBoundary(at, settings) {
  const normalized = normalizeSettings(settings)
  return boundaryAt(at, normalized, false)
}

/** The next settlement instant strictly after `at`, in the host's local time. */
export function nextBoundary(at, settings) {
  const normalized = normalizeSettings(settings)
  return boundaryAt(at, normalized, true)
}

function boundaryAt(at, settings, strictlyAfter) {
  const date = new Date(at)
  date.setHours(settings.resetHour, settings.resetMinute, 0, 0)
  const candidate = date.getTime()
  if (strictlyAfter ? candidate <= at : candidate > at) {
    date.setDate(date.getDate() + (strictlyAfter ? 1 : -1))
  }
  return date.getTime()
}

function normalizeItem(raw) {
  if (raw === null || typeof raw !== 'object') return null
  if (typeof raw.id !== 'string' || raw.id.length === 0) return null
  if (!Number.isFinite(raw.createdAt)) return null
  const favorite = raw.favorite === true
  const common = {
    id: raw.id,
    createdAt: raw.createdAt,
    source: raw.source === 'manual' ? 'manual' : 'auto',
    favorite,
    favoriteAt: favorite && Number.isFinite(raw.favoriteAt) ? raw.favoriteAt : (favorite ? raw.createdAt : null),
    lastSeenAt: Number.isFinite(raw.lastSeenAt) ? raw.lastSeenAt : raw.createdAt,
    updatedAt: Number.isFinite(raw.updatedAt) ? raw.updatedAt : null,
  }
  if (raw.kind === 'image') {
    if (typeof raw.filePath !== 'string' || raw.filePath.length === 0) return null
    if (typeof raw.fileName !== 'string' || raw.fileName.length === 0) return null
    if (!Number.isFinite(raw.bytes) || raw.bytes < 0) return null
    if (!Number.isFinite(raw.width) || !Number.isFinite(raw.height)) return null
    return {
      ...common,
      kind: 'image',
      text: '',
      fileName: raw.fileName,
      filePath: raw.filePath,
      thumbPath: typeof raw.thumbPath === 'string' ? raw.thumbPath : '',
      bytes: raw.bytes,
      width: Math.max(0, Math.trunc(raw.width)),
      height: Math.max(0, Math.trunc(raw.height)),
      hash: typeof raw.hash === 'string' ? raw.hash : '',
    }
  }
  if (typeof raw.text !== 'string' || raw.text.length === 0) return null
  return {
    ...common,
    kind: 'text',
    text: raw.text,
  }
}

function itemView(item) {
  const common = {
    id: item.id,
    kind: item.kind === 'image' ? 'image' : 'text',
    createdAt: item.createdAt,
    source: item.source,
    favorite: item.favorite,
    favoriteAt: item.favoriteAt,
    lastSeenAt: item.lastSeenAt,
    updatedAt: item.updatedAt ?? null,
  }
  if (item.kind === 'image') {
    return {
      ...common,
      fileName: item.fileName,
      filePath: item.filePath,
      bytes: item.bytes,
      width: item.width,
      height: item.height,
      hasThumb: typeof item.thumbPath === 'string' && item.thumbPath.length > 0,
    }
  }
  return { ...common, text: item.text }
}

async function replaceFile(temporary, destination) {
  try {
    await rename(temporary, destination)
  } catch (error) {
    // Windows can refuse replacing a file held open for a moment. Retrying
    // after removing the destination keeps the write bounded and logged.
    if (error && (error.code === 'EPERM' || error.code === 'EEXIST' || error.code === 'EACCES')) {
      await rm(destination, { force: true })
      await rename(temporary, destination)
      return
    }
    throw error
  }
}

/**
 * Open one text-library store.
 * @param {{
 *   filePath: string,
 *   now?: () => number,
 *   logger?: Pick<Console, 'warn' | 'error'>,
 * }} options
 */
export function createStore({ filePath, now = () => Date.now(), logger = console }) {
  const defaultImageDirectory = join(dirname(filePath), 'images')
  const normalize = (input) => {
    const settings = normalizeSettings(input)
    if (settings.imageDirectory.trim() === '') settings.imageDirectory = defaultImageDirectory
    return settings
  }
  let state = {
    schema: SCHEMA_VERSION,
    settings: normalize(DEFAULT_SETTINGS),
    items: [],
    windowStart: 0,
    nextResetAt: 0,
  }
  let revision = 0
  let writeChain = Promise.resolve()
  let closed = false
  /** One in-memory, id-addressed deletion that a toast can still undo. */
  let lastRemoval = null
  let undoExpiry = null
  /** Files held for the undo window before a permanent unlink. */
  const pendingDeletions = new Map()
  /** The most recent settlement this process applied, for one user notice. */
  let lastSettlement = null

  const scheduleImageDeletion = (item) => {
    if (item.kind !== 'image') return
    for (const path of [item.filePath, item.thumbPath]) {
      if (typeof path !== 'string' || path.length === 0 || pendingDeletions.has(path)) continue
      const timer = setTimeout(() => {
        pendingDeletions.delete(path)
        void rm(path, { force: true }).catch(() => {})
      }, 60_000)
      timer.unref?.()
      pendingDeletions.set(path, timer)
    }
  }

  const cancelImageDeletion = (item) => {
    if (item.kind !== 'image') return
    for (const path of [item.filePath, item.thumbPath]) {
      const timer = pendingDeletions.get(path)
      if (timer === undefined) continue
      clearTimeout(timer)
      pendingDeletions.delete(path)
    }
  }

  const flushImageDeletions = async () => {
    const paths = [...pendingDeletions.keys()]
    for (const timer of pendingDeletions.values()) clearTimeout(timer)
    pendingDeletions.clear()
    await Promise.all(paths.map(path => rm(path, { force: true }).catch(() => {})))
  }

  const rememberRemoval = (kind, items) => {
    if (undoExpiry !== null) clearTimeout(undoExpiry)
    lastRemoval = {
      id: randomUUID(),
      kind,
      items: items.map(item => ({ ...item })),
      at: now(),
    }
    undoExpiry = setTimeout(() => {
      undoExpiry = null
      lastRemoval = null
    }, 60_000)
    undoExpiry.unref?.()
    return lastRemoval.id
  }

  const snapshot = () => {
    const items = state.items.map(itemView)
    const today = items
      .filter(item => !item.favorite)
      .sort((left, right) => right.createdAt - left.createdAt)
    const favorites = items
      .filter(item => item.favorite)
      .sort((left, right) => (right.favoriteAt ?? right.createdAt) - (left.favoriteAt ?? left.createdAt))
    return {
      revision,
      settings: { ...state.settings },
      windowStart: state.windowStart,
      nextResetAt: state.nextResetAt,
      lastSettlement: lastSettlement === null ? null : { ...lastSettlement },
      items: [...today, ...favorites],
    }
  }

  const persist = () => {
    const payload = JSON.stringify(state, null, 2)
    const temporary = `${filePath}.${process.pid}.${randomUUID()}.tmp`
    // A failed write must reject the mutation that asked for durability; a
    // later write still runs after the failed one has settled.
    writeChain = writeChain.catch(() => {}).then(async () => {
      if (closed) return
      await mkdir(dirname(filePath), { recursive: true })
      await writeFile(temporary, payload, 'utf8')
      await replaceFile(temporary, filePath)
    }).catch(async (error) => {
      logger.error?.('[text-library] failed to persist state:', error)
      await rm(temporary, { force: true }).catch(() => {})
      throw error
    })
    return writeChain
  }

  const takeExpired = () => {
    const removed = []
    state.items = state.items.filter((item) => {
      if (item.favorite || item.createdAt >= state.windowStart) return true
      removed.push(item)
      return false
    })
    return removed
  }

  const deleteImageFiles = async (items) => {
    for (const item of items) {
      if (item.kind !== 'image') continue
      await rm(item.filePath, { force: true }).catch(() => {})
      if (typeof item.thumbPath === 'string' && item.thumbPath.length > 0) {
        await rm(item.thumbPath, { force: true }).catch(() => {})
      }
    }
  }

  const ready = (async () => {
    await mkdir(dirname(filePath), { recursive: true })
    let raw
    try {
      raw = await readFile(filePath, 'utf8')
    } catch (error) {
      if (error?.code !== 'ENOENT') logger.warn?.('[text-library] no readable state file:', error?.code ?? error)
      raw = undefined
    }
    if (raw !== undefined) {
      try {
        const parsed = JSON.parse(raw)
        const settings = normalize(parsed?.settings)
        const seen = new Set()
        const items = Array.isArray(parsed?.items)
          ? parsed.items.map(normalizeItem).filter((item) => {
            if (item === null || seen.has(item.id)) return false
            seen.add(item.id)
            return true
          })
          : []
        const at = now()
        const latest = latestBoundary(at, settings)
        const computedNext = nextBoundary(at, settings)
        const savedWindow = Number(parsed?.windowStart)
        const savedNext = Number(parsed?.nextResetAt)
        // Respect a future boundary that was deliberately kept when the user
        // changed the settlement time. Only a boundary that actually passed
        // advances the window and triggers the off-time catch-up.
        const futureBoundary = Number.isFinite(savedNext) && savedNext > at
        const windowStart = Number.isFinite(savedWindow)
          ? (futureBoundary ? savedWindow : Math.max(savedWindow, latest))
          : latest
        state = {
          schema: SCHEMA_VERSION,
          settings,
          items,
          windowStart,
          nextResetAt: futureBoundary ? Math.max(savedNext, computedNext) : computedNext,
        }
      } catch (error) {
        const backup = `${filePath}.corrupt-${Date.now()}`
        logger.warn?.('[text-library] state file is unreadable; preserving it at', backup)
        await rename(filePath, backup).catch(() => {})
        const at = now()
        state = {
          schema: SCHEMA_VERSION,
          settings: normalize(DEFAULT_SETTINGS),
          items: [],
          windowStart: latestBoundary(at, DEFAULT_SETTINGS),
          nextResetAt: nextBoundary(at, DEFAULT_SETTINGS),
        }
      }
    } else {
      const at = now()
      state.windowStart = latestBoundary(at, state.settings)
      state.nextResetAt = nextBoundary(at, state.settings)
    }
    const expired = takeExpired()
    await deleteImageFiles(expired)
    const purged = expired.length
    if (purged > 0) lastSettlement = { at: now(), removed: purged }
    revision += 1
    if (purged > 0 || raw !== undefined) await persist()
  })()

  return {
    /** Resolves after the saved state has been loaded and expired items purged. */
    ready,

    snapshot,

    /** Lightweight counts for the floating button without copying item text. */
    summary() {
      let todayCount = 0
      let favoriteCount = 0
      for (const item of state.items) {
        if (item.favorite) favoriteCount += 1
        else todayCount += 1
      }
      return {
        revision,
        todayCount,
        favoriteCount,
        showFloatingButton: state.settings.showFloatingButton,
      }
    },

    /** Read the current settings object (a copy). */
    getSettings() {
      return { ...state.settings }
    },

    /** Resolve one image item to its on-disk files for the streaming route. */
    getImage(id) {
      const item = state.items.find(entry => entry.id === id && entry.kind === 'image')
      if (item === undefined) return null
      return {
        filePath: item.filePath,
        thumbPath: item.thumbPath,
        fileName: item.fileName,
      }
    },

    /** Capture-time window used by the current retention period. */
    getWindowStart() {
      return state.windowStart
    },

    /**
     * Insert a copied or pasted text.
     * @param {string} rawText
     * @param {'auto' | 'manual'} source
     */
    async addText(rawText, source = 'auto') {
      await ready
      if (typeof rawText !== 'string' || rawText.trim().length === 0) {
        return { ok: false, code: 'empty' }
      }
      if (Buffer.byteLength(rawText, 'utf8') > MAX_ITEM_BYTES) {
        return { ok: false, code: 'too-large', maxBytes: MAX_ITEM_BYTES }
      }
      const at = now()
      const index = state.items.findIndex(item => item.kind === 'text' && item.text === rawText)
      if (index >= 0) {
        const existing = state.items[index]
        if (existing.favorite) {
          // A favorite already covers this text. Record that it was seen again
          // without creating a duplicate row in Today.
          existing.lastSeenAt = at
          await persist()
          return { ok: true, item: itemView(existing), duplicate: true, unchanged: true }
        }
        state.items.splice(index, 1)
        existing.createdAt = at
        existing.lastSeenAt = at
        existing.source = source === 'manual' ? 'manual' : 'auto'
        state.items.unshift(existing)
        revision += 1
        await persist()
        return { ok: true, item: itemView(existing), duplicate: true }
      }
      const item = {
        id: randomUUID(),
        kind: 'text',
        text: rawText,
        createdAt: at,
        source: source === 'manual' ? 'manual' : 'auto',
        favorite: false,
        favoriteAt: null,
        lastSeenAt: at,
        updatedAt: null,
      }
      state.items.unshift(item)
      revision += 1
      await persist()
      return { ok: true, item: itemView(item), duplicate: false }
    },

    /**
     * Insert one captured screenshot. The Host has already copied the PNG and
     * thumbnail into the configured image directory.
     * @param {{
     *   filePath: string, thumbPath?: string, fileName: string,
     *   bytes: number, width: number, height: number, hash: string,
     *   source?: 'auto' | 'manual',
     * }} image
     */
    async addImage(image) {
      await ready
      if (
        typeof image?.filePath !== 'string' || image.filePath.length === 0
        || typeof image?.fileName !== 'string' || image.fileName.length === 0
        || !Number.isFinite(image?.bytes) || !Number.isFinite(image?.width) || !Number.isFinite(image?.height)
      ) {
        return { ok: false, code: 'invalid' }
      }
      if (image.bytes > MAX_IMAGE_BYTES) {
        return { ok: false, code: 'too-large', maxBytes: MAX_IMAGE_BYTES }
      }
      const at = now()
      const hash = typeof image.hash === 'string' ? image.hash : ''
      const existing = hash === ''
        ? undefined
        : state.items.find(item => item.kind === 'image' && item.hash === hash)
      if (existing !== undefined) {
        if (existing.favorite) {
          existing.lastSeenAt = at
          await persist()
          return { ok: true, item: itemView(existing), duplicate: true, unchanged: true }
        }
        const index = state.items.indexOf(existing)
        if (index >= 0) state.items.splice(index, 1)
        existing.createdAt = at
        existing.lastSeenAt = at
        state.items.unshift(existing)
        revision += 1
        await persist()
        return { ok: true, item: itemView(existing), duplicate: true }
      }
      const item = {
        id: randomUUID(),
        kind: 'image',
        text: '',
        fileName: image.fileName,
        filePath: image.filePath,
        thumbPath: typeof image.thumbPath === 'string' ? image.thumbPath : '',
        bytes: image.bytes,
        width: Math.trunc(image.width),
        height: Math.trunc(image.height),
        hash,
        createdAt: at,
        source: image.source === 'manual' ? 'manual' : 'auto',
        favorite: false,
        favoriteAt: null,
        lastSeenAt: at,
        updatedAt: null,
      }
      state.items.unshift(item)
      revision += 1
      await persist()
      return { ok: true, item: itemView(item), duplicate: false }
    },

    /**
     * Favorite or un-favorite one item. Un-favoriting an item whose copy time
     * falls outside the current window refreshes it into Today instead of
     * dropping it immediately.
     * @param {string} id
     * @param {boolean} favorite
     */
    async setFavorite(id, favorite) {
      await ready
      const item = state.items.find(entry => entry.id === id)
      if (item === undefined) return { ok: false, code: 'not-found' }
      if (favorite) {
        if (item.favorite) return { ok: true, item: itemView(item), unchanged: true }
        item.favorite = true
        item.favoriteAt = now()
      } else {
        if (!item.favorite) return { ok: true, item: itemView(item), unchanged: true }
        item.favorite = false
        item.favoriteAt = null
        if (item.createdAt < state.windowStart) item.createdAt = now()
      }
      revision += 1
      await persist()
      return { ok: true, item: itemView(item) }
    },

    /**
     * Edit one item's text in place. The captured time stays as provenance;
     * `updatedAt` records the draft revision. Exact duplicates are refused so
     * the library keeps one row per text.
     * @param {string} id
     * @param {string} rawText
     */
    async editText(id, rawText) {
      await ready
      if (typeof rawText !== 'string' || rawText.trim().length === 0) {
        return { ok: false, code: 'empty' }
      }
      if (Buffer.byteLength(rawText, 'utf8') > MAX_ITEM_BYTES) {
        return { ok: false, code: 'too-large', maxBytes: MAX_ITEM_BYTES }
      }
      const item = state.items.find(entry => entry.id === id)
      if (item === undefined) return { ok: false, code: 'not-found' }
      if (item.kind !== 'text') return { ok: false, code: 'not-text' }
      if (item.text === rawText) return { ok: true, item: itemView(item), unchanged: true }
      if (state.items.some(entry => entry.kind === 'text' && entry.id !== id && entry.text === rawText)) {
        return { ok: false, code: 'duplicate-text' }
      }
      item.text = rawText
      item.updatedAt = now()
      item.lastSeenAt = item.updatedAt
      revision += 1
      await persist()
      return { ok: true, item: itemView(item) }
    },

    /** Delete one item by id. */
    async remove(id) {
      await ready
      const index = state.items.findIndex(item => item.id === id)
      if (index < 0) return { ok: false, code: 'not-found' }
      const [removed] = state.items.splice(index, 1)
      scheduleImageDeletion(removed)
      const undoId = rememberRemoval('delete', [removed])
      revision += 1
      await persist()
      return { ok: true, undoId }
    },

    /** Delete every non-favorite item in the current window. */
    async clearCurrent() {
      await ready
      const removedItems = state.items.filter(item => !item.favorite)
      if (removedItems.length === 0) return { ok: true, removed: 0 }
      state.items = state.items.filter(item => item.favorite)
      for (const item of removedItems) scheduleImageDeletion(item)
      const undoId = rememberRemoval('clear', removedItems)
      revision += 1
      await persist()
      return { ok: true, removed: removedItems.length, undoId }
    },

    /**
     * Restore the one deletion identified by a toast's undo id. The id makes a
     * stale toast harmless after the user deleted or cleared something newer.
     * @param {string} id
     */
    async restoreLastRemoval(id) {
      await ready
      if (lastRemoval === null || lastRemoval.id !== id) {
        return { ok: false, code: 'undo-unavailable' }
      }
      const at = now()
      let restored = 0
      for (const item of lastRemoval.items) {
        if (item.kind === 'image') {
          if (state.items.some(entry => entry.kind === 'image' && entry.hash === item.hash)) continue
        } else if (state.items.some(entry => entry.kind === 'text' && entry.text === item.text)) {
          continue
        }
        const copy = { ...item }
        if (!copy.favorite && copy.createdAt < state.windowStart) copy.createdAt = at
        cancelImageDeletion(copy)
        state.items.push(copy)
        restored += 1
      }
      const kind = lastRemoval.kind
      lastRemoval = null
      if (undoExpiry !== null) {
        clearTimeout(undoExpiry)
        undoExpiry = null
      }
      if (restored > 0) {
        revision += 1
        await persist()
      }
      return { ok: true, restored, kind }
    },

    /**
     * Change capture mode or the settlement time. A changed settlement time
     * never shortens the current retention period: the already-scheduled
     * boundary remains first, then the new time governs.
     * @param {{ captureMode?: string, resetHour?: number, resetMinute?: number }} patch
     */
    async updateSettings(patch) {
      await ready
      const next = normalize({ ...state.settings, ...patch })
      if (
        next.captureMode === state.settings.captureMode
        && next.resetHour === state.settings.resetHour
        && next.resetMinute === state.settings.resetMinute
        && next.showFloatingButton === state.settings.showFloatingButton
        && next.imageDirectory === state.settings.imageDirectory
      ) {
        return { ok: true, settings: { ...next }, changed: false }
      }
      if (next.imageDirectory !== state.settings.imageDirectory) {
        await mkdir(next.imageDirectory, { recursive: true })
      }
      const timeChanged = next.resetHour !== state.settings.resetHour
        || next.resetMinute !== state.settings.resetMinute
      state.settings = next
      if (timeChanged) {
        const at = now()
        const scheduled = Number.isFinite(state.nextResetAt) && state.nextResetAt > at
          ? state.nextResetAt
          : 0
        // Never shorten the current retention period: a still-future boundary
        // from the previous schedule remains the first settlement after this
        // change, then the new time governs. The 24-hour floor also covers a
        // boundary that has just passed but has not been ticked yet.
        const minimum = state.windowStart + 24 * 60 * 60 * 1000
        state.nextResetAt = Math.max(scheduled, nextBoundary(at, next), minimum)
      }
      revision += 1
      await persist()
      return { ok: true, settings: { ...next }, changed: true }
    },

    /** Apply a settlement that became due while the app was running or closed. */
    async tick() {
      await ready
      const at = now()
      if (!(state.nextResetAt > 0)) {
        state.nextResetAt = nextBoundary(at, state.settings)
        return { removed: 0, windowStart: state.windowStart, nextResetAt: state.nextResetAt }
      }
      if (at < state.nextResetAt) {
        return { removed: 0, windowStart: state.windowStart, nextResetAt: state.nextResetAt }
      }
      const latest = latestBoundary(at, state.settings)
      let removed = 0
      if (latest > state.windowStart) {
        state.windowStart = latest
        const expired = takeExpired()
        removed = expired.length
        await deleteImageFiles(expired)
      }
      state.nextResetAt = nextBoundary(at, state.settings)
      if (removed > 0) lastSettlement = { at, removed }
      revision += 1
      await persist()
      return { removed, windowStart: state.windowStart, nextResetAt: state.nextResetAt }
    },

    /** Wait for pending writes and mark the store closed. */
    async close() {
      await ready.catch(() => {})
      await writeChain.catch(() => {})
      await flushImageDeletions()
      if (undoExpiry !== null) {
        clearTimeout(undoExpiry)
        undoExpiry = null
      }
      lastRemoval = null
      closed = true
    },
  }
}
