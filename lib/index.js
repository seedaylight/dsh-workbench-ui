/**
 * dsh-workbench-ui — host half.
 *
 * Exposes a small same-origin HTTP telemetry endpoint on the harness web
 * server. The browser client polls it once per second and turns the payload
 * into the workstation UI. No external requests are made: every byte of data
 * stays inside the local DeepSeek Harness process.
 */

export const name = 'dsh-workbench-ui'

const num = (x) => (typeof x === 'number' && isFinite(x) ? x : undefined)
const str = (x, max) => (typeof x === 'string' ? (max ? x.slice(0, max) : x) : undefined)

const clean = (v) => {
  if (v === undefined) return undefined
  if (Array.isArray(v)) {
    const out = []
    for (let i = 0; i < v.length; i++) {
      const x = clean(v[i])
      if (x !== undefined) out.push(x)
    }
    return out
  }
  if (v !== null && typeof v === 'object') {
    const out = {}
    for (const k in v) {
      const x = clean(v[k])
      if (x !== undefined) out[k] = x
    }
    return out
  }
  return v
}

const cache = { envKey: '', envAt: 0, env: undefined, gitKey: '', gitAt: 0, git: undefined }

/** Cordis service dependencies: wait for the web server before registering routes. */
export const inject = ['webServer']

export function apply(ctx) {
  const webServer = ctx.get('webServer')
  if (webServer === undefined) return

  const shellSvc = ctx.get('shell')
  const fsv = ctx.get('fs')

  const runCmd = async (command, cwd) => {
    if (!shellSvc || !cwd) return undefined
    try {
      const spec = shellSvc.resolve({ command, workdir: cwd, timeoutMs: 8000, stdoutMaxBytes: 4096 })
      const r = await shellSvc.run(spec)
      if (r && typeof r === 'object') {
        const text = str(r.stdout, 2000) !== undefined ? str(r.stdout, 2000) : str(r.output, 2000)
        if (text !== undefined) return text.trim()
      } else if (typeof r === 'string') {
        return r.trim()
      }
      return undefined
    } catch (e) {
      return undefined
    }
  }

  const envFor = async (cwd) => {
    const now = Date.now()
    if (cache.env && cache.envKey === cwd && now - cache.envAt < 60000) return cache.env
    let os, node, sh
    try {
      const parts = await Promise.all([
        runCmd('uname -s', cwd),
        runCmd('node --version', cwd),
        runCmd('echo $SHELL', cwd),
      ])
      os = parts[0]
      node = parts[1]
      sh = parts[2]
    } catch (e) {}
    const env = { os: str(os, 32), node: str(node, 32), shell: str(sh, 64) }
    cache.env = env
    cache.envKey = cwd
    cache.envAt = now
    return env
  }

  const gitFor = async (cwd) => {
    const now = Date.now()
    if (cache.git && cache.gitKey === cwd && now - cache.gitAt < 5000) return cache.git
    const out = { initialized: false }
    try {
      let branch
      let head
      try {
        const headTarget = await fsv.resolve('.git/HEAD', { cwd })
        const headText = await fsv.readText(headTarget)
        const m = /refs\/heads\/([^\s]+)/.exec(headText || '')
        if (m) {
          branch = m[1]
          try {
            const refTarget = await fsv.resolve('.git/refs/heads/' + branch, { cwd })
            const refText = await fsv.readText(refTarget)
            head = str((refText || '').trim(), 40)
          } catch (e2) {}
        } else {
          head = str((headText || '').trim(), 40)
        }
        out.initialized = true
      } catch (e) {
        cache.git = out
        cache.gitKey = cwd
        cache.gitAt = now
        return out
      }
      out.branch = str(branch, 64)
      out.head = head ? head.slice(0, 7) : undefined
      const statusText = await runCmd('git -c core.quotepath=off status --porcelain', cwd)
      if (typeof statusText === 'string') {
        let changed = 0
        let added = 0
        let deleted = 0
        const lines = statusText.split('\n')
        for (let i = 0; i < lines.length; i++) {
          const line = lines[i]
          if (!line || line.trim().length === 0) continue
          const code = line.slice(0, 2)
          if (code === '??') added++
          else if (code === 'M ' || code === ' M' || code === 'MM' || code === 'R ') changed++
          else if (code === 'D ' || code === ' D') deleted++
          else if (code === 'A ' || code === ' A' || code === 'AM') added++
          else changed++
        }
        out.changed = changed
        out.added = added
        out.deleted = deleted
        out.dirty = (changed + added + deleted) > 0
      }
    } catch (e) {}
    cache.git = out
    cache.gitKey = cwd
    cache.gitAt = now
    return out
  }

  const snapshot = async (sessionId) => {
    const out = { ok: false, t: Date.now() }
    try {
      out.ok = true
      const agents = ctx.get('agents')
      const sessions = ctx.get('sessions')
      const modelSvc = ctx.get('agentDefaultModel')
      const meter = ctx.get('tokenMeter')
      const goals = ctx.get('goals')

      let agentList = []
      if (agents) {
        try {
          const list = agents.list()
          let roots = []
          try { roots = agents.roots() || [] } catch (e) {}
          const rootIds = {}
          for (let i = 0; i < roots.length; i++) {
            const r = roots[i]
            if (r && r.id !== undefined) rootIds[String(r.id)] = true
          }
          if (Array.isArray(list)) {
            agentList = list.slice(0, 16).map((a) => ({
              id: str(a && a.id, 64) || '',
              root: !!rootIds[String(a && a.id)],
              state: str(a && a.status, 12),
              phase: str(a && a.phase && a.phase.kind, 16),
            }))
          }
        } catch (e) {}
      }
      out.agents = agentList

      let primary
      if (agents) {
        try { primary = sessionId ? agents.get(sessionId) : undefined } catch (e) {}
        if (!primary && agentList.length > 0) {
          try { primary = agents.get(agentList[agentList.length - 1].id) } catch (e) {}
        }
      }
      if (primary) {
        let phaseKind
        let status
        try { phaseKind = str(primary.phase && primary.phase.kind, 16) } catch (e) {}
        try { status = str(primary.status, 12) } catch (e) {}
        out.agent = { id: str(primary.id, 64), state: status, phase: phaseKind }
      }

      let sess
      if (sessions) {
        const sid = sessionId || (primary && primary.id)
        if (sid) {
          try { sess = sessions.get(sid) } catch (e) {}
        }
      }
      let cwd
      if (sess) {
        try {
          const meta = sess.meta || sess
          cwd = str(meta && meta.cwd, 256) || str(sess.cwd, 256)
          out.session = {
            id: str(sessionId || (primary && primary.id), 64),
            title: str(meta && meta.title, 160),
            cwd,
          }
        } catch (e) {}
      }
      if (sessions) {
        try { out.sessionCount = sessions.list().length } catch (e) {}
      }

      // Real event normalizer over the durable session log.
      if (sess) {
        try {
          const ev = sess.events
          if (Array.isArray(ev)) {
            const start = Math.max(0, ev.length - 400)
            let userMsgs = 0
            let assistantMsgs = 0
            let reasonDeltas = 0
            let toolCalls = 0
            let toolResults = 0
            let commands = 0
            let turn = 0
            let step = 0
            let contextWindow
            let last = { kind: 'none' }
            const callIdName = {}
            const toolStates = []
            const toolIndex = {}
            for (let i = start; i < ev.length; i++) {
              const e = ev[i]
              if (!e || typeof e !== 'object') continue
              const type = str(e.type, 40) || ''
              const d = e.data
              const time = num(e.time)
              if (num(d && d.turn) !== undefined) turn = num(d.turn)
              if (num(d && d.step) !== undefined) step = num(d.step)
              if (type === 'user/message') {
                userMsgs++
                last = { kind: 'user', at: time }
              } else if (type === 'reasoning-delta') {
                reasonDeltas++
                last = { kind: 'reasoning', at: time, text: str(d && d.chunk && d.chunk.text, 90) }
              } else if (type === 'tool-call-delta') {
                const id = str(d && d.chunk && d.chunk.id, 32)
                const nm = str(d && d.chunk && d.chunk.name, 40)
                if (id && nm) callIdName[id] = nm
                last = { kind: 'tool-call', at: time, name: nm }
              } else if (type === 'tool/call') {
                const id = str(d && d.callId, 32)
                toolCalls++
                if (id !== undefined) {
                  const entry = { id, name: callIdName[id], state: 'running', at: time }
                  if (toolIndex[id] !== undefined) {
                    toolStates[toolIndex[id]] = entry
                  } else {
                    toolIndex[id] = toolStates.length
                    toolStates.push(entry)
                  }
                }
                last = { kind: 'tool-call', at: time }
              } else if (type === 'tool/result') {
                const id = str(d && d.callId, 32)
                toolResults++
                if (id !== undefined && toolIndex[id] !== undefined) {
                  const prev = toolStates[toolIndex[id]]
                  toolStates[toolIndex[id]] = { id, name: prev.name || callIdName[id], state: 'done', at: time }
                }
                last = { kind: 'tool-result', at: time }
              } else if (type === 'assistant/message') {
                assistantMsgs++
                const blocks = d && d.message && d.message.content
                if (Array.isArray(blocks)) {
                  for (let b = 0; b < blocks.length; b++) {
                    const blk = blocks[b]
                    if (blk && blk.type === 'tool-call' && blk.id !== undefined && typeof blk.name === 'string') {
                      callIdName[String(blk.id)] = blk.name.slice(0, 40)
                    }
                  }
                }
                last = { kind: 'assistant', at: time }
              } else if (type === 'assistant/chunk' || type === 'text-delta') {
                last = { kind: 'stream', at: time, text: str(d && d.chunk && d.chunk.text, 90) || str(d && d.text, 90) }
              } else if (type === 'command/run') {
                commands++
                last = { kind: 'command', at: time, name: str(d && d.name, 40) }
              } else if (type === 'request/context') {
                if (num(d && d.contextWindow) !== undefined) contextWindow = num(d.contextWindow)
              }
            }
            out.activity = {
              userMsgs,
              assistantMsgs,
              reasonDeltas,
              toolCalls,
              toolResults,
              commands,
              turn,
              step,
              contextWindow,
              last: clean(last),
              finished: last.kind === 'assistant' || last.kind === 'stream',
              tools: clean(toolStates.slice(-8).reverse()),
            }
          }
        } catch (e) {}
      }

      // UI state machine — driven by real signals only.
      {
        const aState = out.agent && out.agent.state
        const phaseKind = out.agent && out.agent.phase
        const act = out.activity
        let phase = 'idle'
        let label = 'IDLE'
        if (phaseKind === 'completed') { phase = 'completed'; label = 'COMPLETED' }
        else if (phaseKind === 'error') { phase = 'error'; label = 'FAULT' }
        else if (phaseKind === 'aborted') { phase = 'cancelled'; label = 'CANCELLED' }
        else if (phaseKind === 'blocked' || phaseKind === 'max-tokens') { phase = 'waiting'; label = 'WAITING' }
        else if (aState === 'running') {
          const lk = act && act.last && act.last.kind
          if (lk === 'tool-call' || lk === 'command') { phase = 'executing'; label = 'EXECUTING' }
          else if (lk === 'tool-result') { phase = 'observing'; label = 'OBSERVING' }
          else if (lk === 'reasoning') {
            if (act && act.toolCalls > 0) { phase = 'planning'; label = 'PLANNING' }
            else { phase = 'analyzing'; label = 'ANALYZING' }
          }
          else if (lk === 'stream' || lk === 'assistant') { phase = 'verifying'; label = 'VERIFYING' }
          else { phase = 'analyzing'; label = 'ANALYZING' }
        } else if (aState === 'idle') {
          if (act && act.assistantMsgs > 0 && (act.finished || act.toolResults > 0)) {
            phase = 'completed'
            label = 'COMPLETED'
          }
        }
        out.machine = { phase, label, agentStatus: aState, phaseKind }
      }

      if (modelSvc) {
        try {
          const sel = modelSvc.currentSelection()
          if (sel && typeof sel === 'object') {
            out.model = {
              provider: str(sel.provider, 40),
              model: str(sel.model, 80) || str(sel.id, 80),
              label: str(sel.label, 80),
            }
          }
        } catch (e) {}
      }

      if (meter && sess) {
        try {
          const m = meter.measure(sess)
          if (m && typeof m === 'object') {
            const total = num(m.totalTokens)
            const cw = num(out.activity && out.activity.contextWindow) !== undefined
              ? num(out.activity.contextWindow)
              : undefined
            out.tokens = {
              total,
              surface: num(m.surfaceTokens),
              baseline: num(m.baseline && m.baseline.tokens),
              baselineKind: str(m.baseline && m.baseline.kind, 12),
              contextWindow: cw,
              pct: total !== undefined && cw ? Math.min(100, Math.round((total / cw) * 100)) : undefined,
            }
          }
        } catch (e) {}
      }

      if (goals && primary) {
        try {
          const g = goals.get(primary)
          if (g && typeof g === 'object') {
            out.goal = {
              objective: str(g.objective, 300),
              phase: str(g.phase, 24),
              rounds: num(g.rounds),
              active: typeof g.active === 'boolean' ? g.active : undefined,
            }
          }
        } catch (e) {}
      }

      const namesFromEvents = []
      if (out.activity && Array.isArray(out.activity.tools)) {
        for (let i = 0; i < out.activity.tools.length; i++) {
          const n = out.activity.tools[i].name
          if (n && namesFromEvents.indexOf(n) < 0) namesFromEvents.push(n)
        }
      }
      out.toolNames = namesFromEvents
      try {
        const agentCtx = primary && primary.ctx
        const agentTools = agentCtx && typeof agentCtx.get === 'function' ? agentCtx.get('tools') : undefined
        let schemas
        if (agentTools && typeof agentTools.schemas === 'function') {
          schemas = agentTools.schemas()
        } else {
          const hostTools = ctx.get('tools')
          if (hostTools && typeof hostTools.schemas === 'function') schemas = hostTools.schemas()
        }
        if (Array.isArray(schemas) && schemas.length > 0) {
          const reg = []
          for (let i = 0; i < schemas.length && i < 40; i++) {
            const n = str(schemas[i] && schemas[i].name, 40)
            if (n && reg.indexOf(n) < 0) reg.push(n)
          }
          out.toolRegistry = reg
          if (namesFromEvents.length === 0) out.toolNames = reg
        }
      } catch (e) {}

      if (cwd) {
        try { out.env = await envFor(cwd) } catch (e) {}
        try { out.git = await gitFor(cwd) } catch (e) {}
      }
    } catch (e) {
      out.ok = false
      out.error = str((e && e.message) || String(e), 200)
    }
    return clean(out)
  }

  const send = (res, payload) => {
    try {
      res.statusCode = 200
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      res.setHeader('Cache-Control', 'no-store')
      res.end(JSON.stringify(payload))
    } catch (e) {}
  }

  const dispose = []

  dispose.push(webServer.register({
    kind: 'exact',
    path: '/__dsh-workbench-ui__/health',
    handler: (_req, res) => send(res, { ok: true, name: 'dsh-workbench-ui' }),
  }))

  dispose.push(webServer.register({
    kind: 'exact',
    path: '/__dsh-workbench-ui__/snapshot',
    handler: async (req, res) => {
      try {
        const u = new URL(req.url || '/', 'http://dsh.invalid')
        const sessionId = u.searchParams.get('session') || undefined
        const payload = await snapshot(sessionId)
        send(res, payload)
      } catch (e) {
        send(res, { ok: false, error: String((e && e.message) || e) })
      }
    },
  }))

  return () => {
    for (let i = 0; i < dispose.length; i++) {
      try { dispose[i]() } catch (e) {}
    }
  }
}
