import { createWidget, widget, align, prop } from '@zos/ui'
import { HeartRate, Sleep, Stress } from '@zos/sensor'
import { messageBuilder } from '@zeppos/zml/base/message'

const DAYS = 7

Page({
  onInit() {
    messageBuilder.connect()
  },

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

      this._status.setProperty(prop.MORE, {
        text: 'HR:' + (bpm || '-') + ' Sl:' + (sleepPayload ? 'y' : '-') + ' St:' + (stress ?? '-'),
        color: 0xaaaaaa,
      })

      if (!bpm && !sleepPayload && stress == null) {
        this._status.setProperty(prop.MORE, { text: 'No data', color: 0xffaa00 })
        return
      }

      messageBuilder.request({
        action: 'sync',
        data: { heartRate: bpm > 0 ? bpm : null, sleep: sleepPayload, stress, timestamp },
      }).then(res => {
        const ok = res?.success ?? false
        this._status.setProperty(prop.MORE, {
          text: ok ? 'Synced!' : 'Sync failed',
          color: ok ? 0x00ff88 : 0xff4444,
        })
      }).catch(() => {
        this._status.setProperty(prop.MORE, { text: 'Phone disconnected', color: 0xff4444 })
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

    const msgs = []
    const now = Date.now()
    const DAY = 86400000

    const sl = new Sleep()
    const st = new Stress()

    for (let i = 0; i < DAYS; i++) {
      const ts = new Date(now - i * DAY).toISOString()

      let sleepPayload = null
      try {
        const info = sl.getInfo({ date: Math.floor((now - i * DAY) / 1000) }) ?? {}
        if (info.score != null && info.score > 0) {
          sleepPayload = { score: info.score, startTime: info.startTime, endTime: info.endTime, deepMin: info.deepTime, totalMin: info.totalTime }
        }
      } catch (e) {}

      let stress = null
      try {
        const cur = st.getCurrent() ?? {}
        if (i === 0 && cur.value != null) stress = cur.value
      } catch (e) {}

      if (sleepPayload || stress != null) {
        msgs.push(messageBuilder.request({
          action: 'sync',
          data: { heartRate: null, sleep: sleepPayload, stress, timestamp: ts },
        }))
      }
    }

    // Current HR
    try {
      const hr = new HeartRate()
      const bpm = hr.getLast() || hr.getCurrent()
      if (bpm > 0) {
        msgs.push(messageBuilder.request({
          action: 'sync',
          data: { heartRate: bpm, sleep: null, stress: null, timestamp: new Date().toISOString() },
        }))
      }
    } catch (e) {}

    if (msgs.length === 0) {
      this._status.setProperty(prop.MORE, { text: 'No history found', color: 0xffaa00 })
      return
    }

    this._status.setProperty(prop.MORE, { text: msgs.length + ' records...', color: 0xaaaaaa })

    Promise.all(msgs).then(results => {
      const sent = results.filter(r => r?.success).length
      this._status.setProperty(prop.MORE, {
        text: 'Sent ' + sent + '/' + results.length,
        color: sent > 0 ? 0x00ff88 : 0xff4444,
      })
    }).catch(() => {
      this._status.setProperty(prop.MORE, { text: 'Phone disconnected', color: 0xff4444 })
    })
  },

  onDestroy() {
    messageBuilder.disConnect()
  },
})
