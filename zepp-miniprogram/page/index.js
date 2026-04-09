import { createWidget, widget, align, prop } from '@zos/ui'
import { HeartRate, Sleep, Stress } from '@zos/sensor'

const API_URL = 'https://health-tracker-orcin-one.vercel.app/api/health-data'
const API_SECRET = 'ce20852c2eeecbc56b1f8e481a5402aa241f936811a668e0f7dcab1d2787438e'
const DAYS = 7

Page({
  onInit() {},

  build() {
    createWidget(widget.FILL_RECT, { x: 0, y: 0, w: 390, h: 450, color: 0x1a1a2e })

    createWidget(widget.TEXT, {
      x: 0, y: 60, w: 390, h: 60,
      color: 0xffffff, text_size: 28,
      align_h: align.CENTER_H,
      text: 'Health Tracker',
    })

    createWidget(widget.BUTTON, {
      x: 55, y: 160, w: 280, h: 65,
      radius: 12,
      normal_color: 0x276efb, press_color: 0x1b4fd8,
      text: 'Sync Now', text_size: 24,
      click_func: () => this.syncData(),
    })

    createWidget(widget.BUTTON, {
      x: 55, y: 245, w: 280, h: 65,
      radius: 12,
      normal_color: 0x1a5c3a, press_color: 0x114028,
      text: 'Sync History', text_size: 24,
      click_func: () => this.syncHistory(),
    })

    this._status = createWidget(widget.TEXT, {
      x: 0, y: 330, w: 390, h: 80,
      color: 0x888888, text_size: 18,
      align_h: align.CENTER_H,
      text: 'Ready',
    })
  },

  // Sync current reading only
  syncData() {
    this._status.setProperty(prop.MORE, { text: 'Measuring...', color: 0xffffff })

    const hr = new HeartRate()
    let done = false
    const timestamp = new Date().toISOString()

    const proceed = (bpm) => {
      if (done) return
      done = true
      try { hr.stop() } catch (e) {}

      let sleepPayload = null
      try {
        const sl = new Sleep()
        const info = sl.getInfo() ?? {}
        if (info.score != null) {
          sleepPayload = { score: info.score, startTime: info.startTime, endTime: info.endTime, deepMin: info.deepTime, totalMin: info.totalTime }
        }
      } catch (e) {}

      let stress = null
      try {
        const st = new Stress()
        const cur = st.getCurrent() ?? {}
        stress = cur.value ?? null
      } catch (e) {}

      const posts = []
      if (bpm > 0) posts.push(this.post('heart_rate', timestamp, { bpm }))
      if (sleepPayload) posts.push(this.post('sleep', timestamp, sleepPayload))
      if (stress != null) posts.push(this.post('stress', timestamp, { level: stress }))

      this._status.setProperty(prop.MORE, {
        text: 'HR:' + (bpm || '-') + ' Sl:' + (sleepPayload ? 'y' : '-') + ' St:' + (stress ?? '-'),
        color: 0xaaaaaa,
      })

      if (posts.length === 0) return

      Promise.all(posts).then(results => {
        const ok = results.every(r => r)
        this._status.setProperty(prop.MORE, {
          text: ok ? 'Sent ' + results.length : 'Net err',
          color: ok ? 0x00ff88 : 0xff4444,
        })
      })
    }

    try {
      hr.onCurrentChange(() => {
        const val = hr.getCurrent()
        if (val > 0) proceed(val)
      })
      hr.start()
      // fallback timeout 10s
      let waited = 0
      const check = () => {
        waited += 1000
        const val = hr.getCurrent() || hr.getLast()
        if (val > 0 || waited >= 10000) proceed(val)
        else setTimeout(check, 1000)
      }
      setTimeout(check, 1000)
    } catch (e) {
      proceed(0)
    }
  },

  // Sync historical data (last 7 days)
  syncHistory() {
    this._status.setProperty(prop.MORE, { text: 'Loading history...', color: 0xffffff })

    const posts = []
    const now = Date.now()
    const DAY = 86400000

    const sl = new Sleep()
    const st = new Stress()

    for (let i = 0; i < DAYS; i++) {
      const ts = new Date(now - i * DAY).toISOString()

      // Sleep per day
      try {
        const info = sl.getInfo({ date: Math.floor((now - i * DAY) / 1000) }) ?? {}
        if (info.score != null && info.score > 0) {
          posts.push(this.post('sleep', ts, {
            score: info.score,
            startTime: info.startTime,
            endTime: info.endTime,
            deepMin: info.deepTime,
            totalMin: info.totalTime,
          }))
        }
      } catch (e) {}

      // Stress per day
      try {
        const cur = st.getCurrent() ?? {}
        if (i === 0 && cur.value != null) {
          posts.push(this.post('stress', ts, { level: cur.value }))
        }
      } catch (e) {}
    }

    // Current HR
    try {
      const hr = new HeartRate()
      const bpm = hr.getLast() || hr.getCurrent()
      if (bpm > 0) {
        posts.push(this.post('heart_rate', new Date().toISOString(), { bpm }))
      }
    } catch (e) {}

    this._status.setProperty(prop.MORE, { text: posts.length + ' records...', color: 0xaaaaaa })

    if (posts.length === 0) {
      this._status.setProperty(prop.MORE, { text: 'No history found', color: 0xffaa00 })
      return
    }

    Promise.all(posts).then(results => {
      const sent = results.filter(r => r).length
      this._status.setProperty(prop.MORE, {
        text: 'Sent ' + sent + '/' + results.length,
        color: sent > 0 ? 0x00ff88 : 0xff4444,
      })
    })
  },

  post(type, recordedAt, payload) {
    return new Promise((resolve) => {
      try {
        const { httpRequest } = require('@zos/net')
        httpRequest({
          url: API_URL,
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-api-secret': API_SECRET },
          body: JSON.stringify({ type, recorded_at: recordedAt, payload }),
          success(res) { resolve(res.statusCode >= 200 && res.statusCode < 300) },
          fail() { resolve(false) },
        })
      } catch (e) {
        resolve(false)
      }
    })
  },

  onDestroy() {},
})
