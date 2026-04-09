import { createWidget, widget, align, prop } from '@zos/ui'

const API_URL = 'https://health-tracker-orcin-one.vercel.app/api/health-data'
const API_SECRET = 'ce20852c2eeecbc56b1f8e481a5402aa241f936811a668e0f7dcab1d2787438e'

Page({
  onInit() {},

  build() {
    createWidget(widget.FILL_RECT, {
      x: 0, y: 0, w: 390, h: 450,
      color: 0x1a1a2e,
    })

    createWidget(widget.TEXT, {
      x: 0, y: 80, w: 390, h: 60,
      color: 0xffffff,
      text_size: 30,
      align_h: align.CENTER_H,
      text: 'Health Tracker',
    })

    createWidget(widget.BUTTON, {
      x: 55, y: 200, w: 280, h: 70,
      radius: 12,
      normal_color: 0x276efb,
      press_color: 0x1b4fd8,
      text: 'Sync Now',
      text_size: 26,
      click_func: () => this.syncData(),
    })

    this._status = createWidget(widget.TEXT, {
      x: 0, y: 310, w: 390, h: 40,
      color: 0x888888,
      text_size: 20,
      align_h: align.CENTER_H,
      text: 'Ready',
    })
  },

  async syncData() {
    this._status.setProperty(prop.MORE, { text: 'Syncing...', color: 0xffffff })

    const timestamp = new Date().toISOString()
    const errors = []

    // Heart rate
    try {
      const { HeartRate } = require('@zos/sensor')
      const hr = new HeartRate()
      const bpm = hr.getCurrent() || hr.getLast()
      if (bpm) {
        const ok = await this.post('heart_rate', timestamp, { bpm })
        if (!ok) errors.push('hr')
      }
    } catch (e) {}

    // Sleep
    try {
      const { Sleep } = require('@zos/sensor')
      const sl = new Sleep()
      const info = sl.getInfo() ?? {}
      if (info.score != null) {
        const ok = await this.post('sleep', timestamp, {
          score: info.score,
          startTime: info.startTime,
          endTime: info.endTime,
          deepMin: info.deepTime,
          totalMin: info.totalTime,
        })
        if (!ok) errors.push('sleep')
      }
    } catch (e) {}

    // Stress
    try {
      const { Stress } = require('@zos/sensor')
      const st = new Stress()
      const cur = st.getCurrent() ?? {}
      const level = cur.value ?? null
      if (level != null) {
        const ok = await this.post('stress', timestamp, { level })
        if (!ok) errors.push('stress')
      }
    } catch (e) {}

    const ok = errors.length === 0
    this._status.setProperty(prop.MORE, {
      text: ok ? 'Synced!' : (errors.length < 3 ? 'Partial' : 'Failed'),
      color: ok ? 0x00ff88 : (errors.length < 3 ? 0xffaa00 : 0xff4444),
    })
  },

  async post(type, recordedAt, payload) {
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-secret': API_SECRET,
        },
        body: JSON.stringify({ type, recorded_at: recordedAt, payload }),
      })
      return res.ok
    } catch (e) {
      return false
    }
  },

  onDestroy() {},
})
