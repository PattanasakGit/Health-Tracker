import { messageBuilder } from '@zeppos/zml/base/message'

const API_URL = 'https://health-tracker-orcin-one.vercel.app/api/health-data'
const API_SECRET = 'ce20852c2eeecbc56b1f8e481a5402aa241f936811a668e0f7dcab1d2787438e'

AppSideService({
  onInit() {
    messageBuilder.on('request', async ({ request, response }) => {
      if (request.action !== 'sync') return

      const { heartRate, sleep, stress, timestamp } = request.data
      const errors = []

      if (heartRate) {
        const ok = await postHealthData('heart_rate', timestamp, { bpm: heartRate })
        if (!ok) errors.push('heart_rate')
      }

      if (sleep?.score != null) {
        const ok = await postHealthData('sleep', timestamp, sleep)
        if (!ok) errors.push('sleep')
      }

      if (stress != null) {
        const ok = await postHealthData('stress', timestamp, { level: stress })
        if (!ok) errors.push('stress')
      }

      response({ success: errors.length === 0, errors })
    })
  },

  onDestroy() {},
})

async function postHealthData(type, recordedAt, payload) {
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
    console.error('Failed to post ' + type + ':', e)
    return false
  }
}
