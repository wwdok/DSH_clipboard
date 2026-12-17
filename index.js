/**
 * Host half of the clipboard plugin.
 *
 * It owns durable storage, the daily settlement, and the Windows clipboard
 * watcher. The browser half only renders and calls these exact routes.
 */

import { spawn } from 'node:child_process'
import { createHash, randomUUID } from 'node:crypto'
import { createReadStream, writeFileSync } from 'node:fs'
import { access, copyFile, mkdir, readFile, rm, stat } from 'node:fs/promises'
import { homedir } from 'node:os'
import { basename, dirname, isAbsolute, join, resolve, sep } from 'node:path'
import { createInterface } from 'node:readline'
import { createStore, MAX_IMAGE_BYTES, MAX_ITEM_BYTES } from './store.js'
import { ORB_SCRIPT } from './orb.js'
import { WATCHER_SCRIPT } from './watcher.js'

/** Cordis function-plugin name. */
export const name = 'text-library'

/** The HTTP carrier and the browser trust fence. */
export const inject = ['webServer', 'connection']

const ROUTE_PREFIX = '/text-library'
const STATE_PATH = `${ROUTE_PREFIX}/state`
const ADD_PATH = `${ROUTE_PREFIX}/add`
const EDIT_PATH = `${ROUTE_PREFIX}/edit`
const FAVORITE_PATH = `${ROUTE_PREFIX}/favorite`
const DELETE_PATH = `${ROUTE_PREFIX}/delete`
const CLEAR_PATH = `${ROUTE_PREFIX}/clear`
const UNDO_PATH = `${ROUTE_PREFIX}/undo`
const SETTINGS_PATH = `${ROUTE_PREFIX}/settings`
const SUMMARY_PATH = `${ROUTE_PREFIX}/summary`
const IMAGE_PATH = `${ROUTE_PREFIX}/image`

const MAX_BODY_BYTES = MAX_ITEM_BYTES * 3 + 16 * 1024

class RequestError extends Error {
  constructor(status, code) {
    super(code)
    this.status = status
    this.code = code
  }
}

function sendJson(response, status, payload) {
  response.statusCode = status
  response.setHeader('content-type', 'application/json; charset=utf-8')
  response.setHeader('cache-control', 'no-store')
  response.end(JSON.stringify(payload))
}

async function readJson(request) {
  const essence = String(request.headers['content-type'] ?? '')
    .split(';', 1)[0].trim().toLowerCase()
  if (essence !== 'application/json') {
    throw new RequestError(415, 'unsupported-media-type')
  }
  const declared = Number(request.headers['content-length'])
  if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) {
    request.resume()
    throw new RequestError(413, 'payload-too-large')
  }
  const chunks = []
  let size = 0
  for await (const chunk of request) {
    size += chunk.byteLength
    if (size > MAX_BODY_BYTES) {
      request.resume()
      throw new RequestError(413, 'payload-too-large')
    }
    chunks.push(chunk)
  }
  if (size === 0) return {}
  try {
    const parsed = JSON.parse(Buffer.concat(chunks, size).toString('utf8'))
    return parsed !== null && typeof parsed === 'object' ? parsed : {}
  } catch {
    throw new RequestError(400, 'invalid-json')
  }
}

function stateFilePath() {
  const home = process.env.DSH_HOME?.trim() || join(homedir(), '.dsh')
  return join(home, 'text-library', 'state.json')
}

/**
 * Register the library routes and start the watcher.
 * @param {import('@deepseek-ai/cordis').Context} ctx
 */
export function apply(ctx) {
  const stateFile = stateFilePath()
  const imageStagingDirectory = join(dirname(stateFile), 'staging')
  const store = createStore({ filePath: stateFile })
  const capture = {
    supported: process.platform === 'win32',
    active: false,
    error: null,
  }
  let watcher = null
  let watcherReader = null
  let watcherReadyTimer = null
  let watcherDesired = false
  let watcherRestart = null
  let watcherBackoff = 0
  let disposed = false
  let tickTimer = null
  const lastCapture = { text: null, at: 0 }
  const orbSupported = process.platform === 'win32' && process.env.DSH_TEXT_LIBRARY_DISABLE_ORB !== '1'
  const orbClickFile = join(dirname(stateFile), 'orb-click.json')
  const orbPositionFile = join(dirname(stateFile), 'orb-position.json')
  const orbReadyFile = join(dirname(stateFile), 'orb-ready')
  const orbAppearanceFile = join(dirname(stateFile), 'orb-appearance.json')
  const orbScriptFile = join(dirname(stateFile), 'orb-script.ps1')
  let orb = null
  let orbDesired = false
  let orbActive = false
  let orbRestart = null
  let orbBackoff = 0
  let orbReadyTimer = null
  let orbPollTimer = null
  let orbOpenRequest = 0
  let lastOrbClickAt = 0
  let orbPolling = false

  const connection = ctx.get('connection')
  const rejected = (request, response) => {
    if (connection?.requestRejection === undefined) {
      response.statusCode = 401
      response.end()
      return true
    }
    const status = connection.requestRejection(request)
    if (status === undefined || status === null) return false
    response.statusCode = status
    response.end()
    return true
  }
  if (connection?.requestRejection === undefined) {
    console.warn('[text-library] the connection trust fence is unavailable; every request will be refused')
  }

  const captureStatus = () => ({
    supported: capture.supported,
    active: capture.active,
    error: capture.error,
    mode: store.getSettings().captureMode,
  })

  const payload = () => {
    const snapshot = store.snapshot()
    return {
      ...snapshot,
      capture: captureStatus(),
    }
  }

  const stopWatcher = () => {
    if (watcherRestart !== null) {
      clearTimeout(watcherRestart)
      watcherRestart = null
    }
    if (watcherReadyTimer !== null) {
      clearTimeout(watcherReadyTimer)
      watcherReadyTimer = null
    }
    const child = watcher
    watcher = null
    capture.active = false
    if (watcherReader !== null) {
      try { watcherReader.close() } catch { /* already closed */ }
      watcherReader = null
    }
    if (child !== null) {
      try { child.kill() } catch { /* already gone */ }
    }
  }

  const scheduleWatcherRestart = () => {
    if (disposed || !watcherDesired || watcherRestart !== null) return
    const delays = [2_000, 5_000, 10_000, 30_000]
    const delay = delays[Math.min(watcherBackoff, delays.length - 1)]
    watcherBackoff += 1
    watcherRestart = setTimeout(() => {
      watcherRestart = null
      startWatcher()
    }, delay)
    watcherRestart.unref?.()
  }

  const decodeProtocolText = (value) => {
    try {
      return Buffer.from(value, 'base64').toString('utf8')
    } catch {
      return ''
    }
  }

  const insideStaging = (candidate) => {
    const root = resolve(imageStagingDirectory)
    const path = resolve(candidate)
    return path === root || path.startsWith(`${root}${sep}`)
  }

  const processCapturedImage = async (fullStaging, thumbStaging, width, height) => {
    let fullTarget = ''
    let thumbTarget = ''
    try {
      if (!insideStaging(fullStaging)) return
      const info = await stat(fullStaging)
      if (!info.isFile() || info.size <= 0) return
      if (info.size > MAX_IMAGE_BYTES) {
        capture.error = 'image-too-large'
        return
      }
      const imageDirectory = store.getSettings().imageDirectory
      await mkdir(imageDirectory, { recursive: true })
      const base = basename(fullStaging)
      const stem = base.replace(/\.png$/i, '') || 'dsh-shot'
      let attempt = 0
      while (true) {
        fullTarget = join(imageDirectory, `${stem}${attempt === 0 ? '' : `-${attempt}`}.png`)
        try {
          await stat(fullTarget)
          attempt += 1
        } catch {
          break
        }
      }
      let thumbSource = ''
      if (thumbStaging !== '' && insideStaging(thumbStaging)) {
        try {
          const thumbInfo = await stat(thumbStaging)
          if (thumbInfo.isFile() && thumbInfo.size > 0) thumbSource = thumbStaging
        } catch {
          thumbSource = ''
        }
      }
      thumbTarget = thumbSource === ''
        ? ''
        : join(imageDirectory, basename(fullTarget).replace(/\.png$/i, '-thumb.jpg'))
      await copyFile(fullStaging, fullTarget)
      if (thumbTarget !== '') {
        await copyFile(thumbSource, thumbTarget).catch(() => { thumbTarget = '' })
      }
      const bytes = await readFile(fullTarget)
      const hash = createHash('sha256').update(bytes).digest('hex')
      const result = await store.addImage({
        filePath: fullTarget,
        thumbPath: thumbTarget,
        fileName: basename(fullTarget),
        bytes: info.size,
        width: Number(width) || 0,
        height: Number(height) || 0,
        hash,
      })
      if (!result.ok || result.duplicate === true) {
        await rm(fullTarget, { force: true }).catch(() => {})
        if (thumbTarget !== '') await rm(thumbTarget, { force: true }).catch(() => {})
        fullTarget = ''
        thumbTarget = ''
      }
      if (!result.ok) {
        capture.error = result.code === 'too-large' ? 'image-too-large' : 'image-save-failed'
        return
      }
      if (capture.error !== null && capture.error !== 'watcher-stopped') capture.error = null
    } catch (error) {
      capture.error = 'image-save-failed'
      console.warn('[text-library] could not save a captured image:', error?.message ?? error)
      if (fullTarget !== '') await rm(fullTarget, { force: true }).catch(() => {})
      if (thumbTarget !== '') await rm(thumbTarget, { force: true }).catch(() => {})
    } finally {
      await rm(fullStaging, { force: true }).catch(() => {})
      if (thumbStaging !== '') await rm(thumbStaging, { force: true }).catch(() => {})
    }
  }

  const startWatcher = () => {
    if (disposed || !watcherDesired || !capture.supported || watcher !== null) return
    capture.error = null
    let child
    try {
      const encoded = Buffer.from(WATCHER_SCRIPT, 'utf16le').toString('base64')
      child = spawn('powershell.exe', [
        '-NoLogo', '-NoProfile', '-NonInteractive', '-STA', '-ExecutionPolicy', 'Bypass',
        '-WindowStyle', 'Hidden', '-EncodedCommand', encoded,
      ], {
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'pipe'],
        env: {
          ...process.env,
          DSH_TEXT_LIBRARY_PARENT_PID: String(process.pid),
          DSH_TEXT_LIBRARY_IMAGE_STAGING: imageStagingDirectory,
        },
      })
    } catch (error) {
      console.warn('[text-library] could not start the clipboard watcher:', error?.message ?? error)
      capture.error = 'watcher-start-failed'
      scheduleWatcherRestart()
      return
    }
    watcher = child
    capture.active = false
    watcherReadyTimer = setTimeout(() => {
      watcherReadyTimer = null
      if (watcher !== child || capture.active || disposed) return
      capture.error = 'watcher-start-failed'
      try { child.kill() } catch { /* already gone */ }
    }, 15_000)
    watcherReadyTimer.unref?.()
    watcherReader = createInterface({ input: child.stdout })
    watcherReader.on('line', (line) => {
      if (line === 'READY') {
        if (watcherReadyTimer !== null) {
          clearTimeout(watcherReadyTimer)
          watcherReadyTimer = null
        }
        capture.active = true
        capture.error = null
        watcherBackoff = 0
        return
      }
      if (line.startsWith('IMAGE\t')) {
        const parts = line.split('\t')
        if (parts.length < 5) return
        const fullPath = decodeProtocolText(parts[1])
        const thumbPath = decodeProtocolText(parts[2])
        if (fullPath === '') return
        void processCapturedImage(fullPath, thumbPath, parts[3], parts[4])
        return
      }
      if (!line.startsWith('TEXT ')) return
      let text
      try {
        text = Buffer.from(line.slice(5), 'base64').toString('utf8')
      } catch {
        return
      }
      // One Windows copy can bump the sequence more than once (multiple
      // clipboard formats). Ignore the same payload only inside a short burst;
      // copying the same text again later still moves it back to the top.
      const capturedAt = Date.now()
      if (text === lastCapture.text && capturedAt - lastCapture.at < 750) return
      lastCapture.text = text
      lastCapture.at = capturedAt
      void store.addText(text, 'auto').then((result) => {
        if (!result.ok) {
          capture.error = result.code === 'too-large' ? 'item-too-large' : 'capture-error'
          return
        }
        if (capture.error !== null && capture.error !== 'watcher-stopped') capture.error = null
      }).catch((error) => {
        capture.error = 'capture-error'
        console.warn('[text-library] could not store a captured item:', error?.message ?? error)
      })
    })
    child.stderr.on('data', (chunk) => {
      const message = String(chunk).trim()
      if (message !== '') console.warn('[text-library] clipboard watcher:', message.slice(0, 800))
    })
    child.on('error', (error) => {
      console.warn('[text-library] clipboard watcher failed:', error?.message ?? error)
      capture.active = false
      capture.error = 'watcher-start-failed'
    })
    child.on('close', () => {
      if (watcher !== child) return
      watcher = null
      capture.active = false
      if (watcherReadyTimer !== null) {
        clearTimeout(watcherReadyTimer)
        watcherReadyTimer = null
      }
      if (watcherReader !== null) {
        try { watcherReader.close() } catch { /* already closed */ }
        watcherReader = null
      }
      if (!disposed && watcherDesired) {
        if (capture.error === null) capture.error = 'watcher-stopped'
        scheduleWatcherRestart()
      }
    })
  }

  const applyCaptureMode = () => {
    const enabled = store.getSettings().captureMode === 'auto' && capture.supported
    watcherDesired = enabled
    if (enabled) {
      watcherBackoff = 0
      startWatcher()
    } else {
      stopWatcher()
      if (store.getSettings().captureMode === 'manual') capture.error = null
    }
  }

  const stopOrb = () => {
    if (orbRestart !== null) {
      clearTimeout(orbRestart)
      orbRestart = null
    }
    if (orbReadyTimer !== null) {
      clearTimeout(orbReadyTimer)
      orbReadyTimer = null
    }
    const child = orb
    orb = null
    orbActive = false
    if (child !== null) {
      try { child.kill() } catch { /* already gone */ }
    }
    void rm(orbReadyFile, { force: true }).catch(() => {})
    void rm(orbClickFile, { force: true }).catch(() => {})
  }

  const scheduleOrbRestart = () => {
    if (disposed || !orbDesired || orbRestart !== null) return
    const delays = [2_000, 5_000, 10_000, 30_000]
    const delay = delays[Math.min(orbBackoff, delays.length - 1)]
    orbBackoff += 1
    orbRestart = setTimeout(() => {
      orbRestart = null
      startOrb()
    }, delay)
    orbRestart.unref?.()
  }

  const startOrb = () => {
    if (disposed || !orbDesired || !orbSupported || orb !== null) return
    orbActive = false
    void rm(orbReadyFile, { force: true }).catch(() => {})
    let child
    try {
      // A long WPF/XAML script exceeds the Windows command-line limit when
      // passed through -EncodedCommand, so write it once and launch by path.
      writeFileSync(orbScriptFile, `\uFEFF${ORB_SCRIPT}`, 'utf8')
      child = spawn('powershell.exe', [
        '-NoLogo', '-NoProfile', '-NonInteractive', '-STA', '-ExecutionPolicy', 'Bypass',
        '-WindowStyle', 'Hidden', '-File', orbScriptFile,
      ], {
        windowsHide: true,
        stdio: ['ignore', 'ignore', 'pipe'],
        env: {
          ...process.env,
          DSH_TEXT_LIBRARY_PARENT_PID: String(process.pid),
          DSH_TEXT_LIBRARY_STATE_FILE: stateFile,
          DSH_TEXT_LIBRARY_ORB_CLICK: orbClickFile,
          DSH_TEXT_LIBRARY_ORB_POSITION: orbPositionFile,
          DSH_TEXT_LIBRARY_ORB_READY: orbReadyFile,
          DSH_TEXT_LIBRARY_ORB_APPEARANCE: orbAppearanceFile,
        },
      })
    } catch (error) {
      console.warn('[text-library] could not start the desktop orb:', error?.message ?? error)
      scheduleOrbRestart()
      return
    }
    orb = child
    orbActive = false
    orbReadyTimer = setTimeout(() => {
      orbReadyTimer = null
      if (orb !== child || orbActive || disposed) return
      console.warn('[text-library] desktop orb did not become ready in time')
      try { child.kill() } catch { /* already gone */ }
    }, 12_000)
    orbReadyTimer.unref?.()
    child.stderr.on('data', (chunk) => {
      const message = String(chunk).trim()
      if (message !== '') console.warn('[text-library] desktop orb:', message.slice(0, 800))
    })
    child.on('error', (error) => {
      console.warn('[text-library] desktop orb failed:', error?.message ?? error)
      orbActive = false
    })
    child.on('close', () => {
      if (orb !== child) return
      orb = null
      orbActive = false
      if (orbReadyTimer !== null) {
        clearTimeout(orbReadyTimer)
        orbReadyTimer = null
      }
      void rm(orbReadyFile, { force: true }).catch(() => {})
      if (!disposed && orbDesired && store.getSettings().showFloatingButton !== false) {
        scheduleOrbRestart()
      }
    })
  }

  const applyOrbSetting = () => {
    const enabled = orbSupported && store.getSettings().showFloatingButton !== false
    orbDesired = enabled
    if (enabled) {
      orbBackoff = 0
      startOrb()
    } else {
      stopOrb()
    }
  }

  const pollOrb = async () => {
    if (disposed || orbPolling) return
    orbPolling = true
    try {
      if (orb !== null && orbDesired && !orbActive) {
        try {
          await access(orbReadyFile)
          orbActive = true
          orbBackoff = 0
        } catch {
          // Not ready yet.
        }
      }
      let raw
      try {
        raw = await readFile(orbClickFile, 'utf8')
      } catch {
        return
      }
      let command
      try {
        command = JSON.parse(raw.replace(/^\uFEFF/, ''))
      } catch {
        return
      }
      try { await rm(orbClickFile, { force: true }) } catch {}
      const at = Number(command?.at) || 0
      if (at <= lastOrbClickAt) return
      lastOrbClickAt = at
      if (command?.action === 'hide') {
        try {
          await store.updateSettings({ showFloatingButton: false })
        } catch (error) {
          console.warn('[text-library] could not hide the desktop orb:', error?.message ?? error)
        }
        orbDesired = false
        stopOrb()
      } else if (command?.action === 'open') {
        orbOpenRequest += 1
      }
    } finally {
      orbPolling = false
    }
  }

  const register = (path, method, handler) => {
    ctx.effect(() => ctx.webServer.register({
      kind: 'exact',
      path,
      handler: async (request, response) => {
        if (rejected(request, response)) return
        if (request.method !== method) {
          response.statusCode = 405
          response.setHeader('allow', method)
          response.end()
          return
        }
        try {
          await handler(request, response)
        } catch (error) {
          if (error instanceof RequestError) {
            sendJson(response, error.status, { ok: false, code: error.code })
            return
          }
          console.error('[text-library] route failed:', error)
          if (!response.headersSent) sendJson(response, 500, { ok: false, code: 'host-error' })
          else response.end()
        }
      },
    }), `text-library: ${method} ${path}`)
  }

  register(STATE_PATH, 'GET', async (request, response) => {
    await store.tick()
    const url = new URL(String(request.url ?? STATE_PATH), 'http://localhost')
    const revParam = url.searchParams.get('rev')
    const requested = revParam === null ? null : Number(revParam)
    const current = store.snapshot()
    if (requested !== null && Number.isFinite(requested) && requested === current.revision) {
      sendJson(response, 200, {
        ok: true,
        unchanged: true,
        revision: current.revision,
        capture: captureStatus(),
      })
      return
    }
    sendJson(response, 200, { ok: true, ...payload() })
  })

  register(ADD_PATH, 'POST', async (request, response) => {
    const body = await readJson(request)
    if (typeof body.text !== 'string') {
      sendJson(response, 400, { ok: false, code: 'invalid' })
      return
    }
    const result = await store.addText(body.text, body.source === 'manual' ? 'manual' : 'auto')
    if (!result.ok) {
      sendJson(response, result.code === 'too-large' ? 413 : 400, { ok: false, ...result })
      return
    }
    sendJson(response, 200, { ok: true, ...result })
  })

  register(EDIT_PATH, 'POST', async (request, response) => {
    const body = await readJson(request)
    if (typeof body.id !== 'string' || typeof body.text !== 'string') {
      sendJson(response, 400, { ok: false, code: 'invalid' })
      return
    }
    const result = await store.editText(body.id, body.text)
    if (!result.ok) {
      const status = result.code === 'too-large' ? 413 : result.code === 'not-found' ? 404 : 400
      sendJson(response, status, { ok: false, ...result })
      return
    }
    sendJson(response, 200, { ok: true, ...result })
  })

  register(FAVORITE_PATH, 'POST', async (request, response) => {
    const body = await readJson(request)
    if (typeof body.id !== 'string' || typeof body.favorite !== 'boolean') {
      sendJson(response, 400, { ok: false, code: 'invalid' })
      return
    }
    const result = await store.setFavorite(body.id, body.favorite)
    sendJson(response, result.ok ? 200 : 404, result)
  })

  register(DELETE_PATH, 'POST', async (request, response) => {
    const body = await readJson(request)
    if (typeof body.id !== 'string') {
      sendJson(response, 400, { ok: false, code: 'invalid' })
      return
    }
    const result = await store.remove(body.id)
    sendJson(response, result.ok ? 200 : 404, result)
  })

  register(CLEAR_PATH, 'POST', async (request, response) => {
    await readJson(request)
    const result = await store.clearCurrent()
    sendJson(response, 200, { ok: true, ...result })
  })

  register(SUMMARY_PATH, 'GET', async (request, response) => {
    await store.tick()
    sendJson(response, 200, {
      ok: true,
      ...store.summary(),
      nativeOrb: orbActive,
      openRequest: orbOpenRequest,
    })
  })

  register(IMAGE_PATH, 'GET', async (request, response) => {
    await store.ready
    const url = new URL(String(request.url ?? IMAGE_PATH), 'http://localhost')
    const id = url.searchParams.get('id')
    if (id === null || id === '') {
      sendJson(response, 400, { ok: false, code: 'invalid' })
      return
    }
    const image = store.getImage(id)
    if (image === null) {
      sendJson(response, 404, { ok: false, code: 'not-found' })
      return
    }
    const wantsThumb = url.searchParams.get('thumb') === '1'
    let filePath = image.filePath
    let contentType = 'image/png'
    let info
    try {
      info = await stat(filePath)
      if (wantsThumb && image.thumbPath) {
        try {
          const thumbInfo = await stat(image.thumbPath)
          if (thumbInfo.isFile() && thumbInfo.size > 0) {
            filePath = image.thumbPath
            contentType = 'image/jpeg'
            info = thumbInfo
          }
        } catch {
          // Fall back to the original PNG.
        }
      }
    } catch {
      sendJson(response, 404, { ok: false, code: 'not-found' })
      return
    }
    if (!info.isFile()) {
      sendJson(response, 404, { ok: false, code: 'not-found' })
      return
    }
    response.statusCode = 200
    response.setHeader('content-type', contentType)
    response.setHeader('content-length', info.size)
    response.setHeader('cache-control', 'private, max-age=3600')
    const stream = createReadStream(filePath)
    stream.on('error', () => {
      if (!response.headersSent) response.statusCode = 404
      response.end()
    })
    response.on('close', () => stream.destroy())
    stream.pipe(response)
  })

  register(UNDO_PATH, 'POST', async (request, response) => {
    const body = await readJson(request)
    if (typeof body.id !== 'string') {
      sendJson(response, 400, { ok: false, code: 'invalid' })
      return
    }
    const result = await store.restoreLastRemoval(body.id)
    sendJson(response, result.ok ? 200 : 409, result)
  })

  register(SETTINGS_PATH, 'POST', async (request, response) => {
    const body = await readJson(request)
    if (body.captureMode !== undefined && body.captureMode !== 'auto' && body.captureMode !== 'manual') {
      sendJson(response, 400, { ok: false, code: 'invalid' })
      return
    }
    for (const field of ['resetHour', 'resetMinute']) {
      if (body[field] !== undefined) {
        const value = Number(body[field])
        const max = field === 'resetHour' ? 23 : 59
        if (!Number.isInteger(value) || value < 0 || value > max) {
          sendJson(response, 400, { ok: false, code: 'invalid' })
          return
        }
      }
    }
    if (body.showFloatingButton !== undefined && typeof body.showFloatingButton !== 'boolean') {
      sendJson(response, 400, { ok: false, code: 'invalid' })
      return
    }
    let imageDirectory
    if (body.imageDirectory !== undefined) {
      if (typeof body.imageDirectory !== 'string') {
        sendJson(response, 400, { ok: false, code: 'invalid-directory' })
        return
      }
      imageDirectory = body.imageDirectory.trim()
      if (imageDirectory === '') imageDirectory = join(dirname(stateFile), 'images')
      if (!isAbsolute(imageDirectory)) {
        sendJson(response, 400, { ok: false, code: 'invalid-directory' })
        return
      }
      try {
        await mkdir(imageDirectory, { recursive: true })
      } catch {
        sendJson(response, 400, { ok: false, code: 'invalid-directory' })
        return
      }
    }
    const result = await store.updateSettings({
      ...(body.captureMode === undefined ? {} : { captureMode: body.captureMode }),
      ...(body.resetHour === undefined ? {} : { resetHour: Number(body.resetHour) }),
      ...(body.resetMinute === undefined ? {} : { resetMinute: Number(body.resetMinute) }),
      ...(body.showFloatingButton === undefined ? {} : { showFloatingButton: body.showFloatingButton }),
      ...(imageDirectory === undefined ? {} : { imageDirectory }),
    })
    if (body.captureMode !== undefined) applyCaptureMode()
    if (body.showFloatingButton !== undefined) applyOrbSetting()
    sendJson(response, 200, { ok: true, ...result })
  })

  ctx.effect(() => {
    let cancelled = false
    void store.ready.then(() => {
      if (cancelled) return
      applyCaptureMode()
      if (orbSupported) {
        lastOrbClickAt = Date.now()
        void rm(orbClickFile, { force: true }).catch(() => {})
        orbPollTimer = setInterval(() => { void pollOrb() }, 300)
        orbPollTimer.unref?.()
      }
      applyOrbSetting()
      tickTimer = setInterval(() => {
        void store.tick().catch((error) => {
          console.warn('[text-library] settlement failed:', error?.message ?? error)
        })
      }, 30_000)
      tickTimer.unref?.()
    }).catch((error) => {
      console.error('[text-library] could not open its local store:', error)
    })
    return () => {
      cancelled = true
      disposed = true
      watcherDesired = false
      orbDesired = false
      if (tickTimer !== null) clearInterval(tickTimer)
      if (orbPollTimer !== null) clearInterval(orbPollTimer)
      stopWatcher()
      stopOrb()
      void rm(orbClickFile, { force: true }).catch(() => {})
      void store.close()
    }
  }, 'text-library: local state and clipboard watcher')
}
