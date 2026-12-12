

/**
 * 番茄钟纯逻辑：从 useTimer 中抽取，便于在 Node 环境做单元测试，
 * 不依赖 Vue / DOM / 定时器。所有函数都是纯函数，输入决定输出。
 */

/** 剩余秒数：以「结束时刻 - 当前时刻」推算，与刷新频率无关（后台节流安全） */
function computeRemainingSeconds(endAt, now) {
  return Math.max(0, (endAt - now) / 1000)
}

/** 完成第 pomoCycle 个番茄后是否进入长休息（interval 非法时回退默认 4） */
function isLongBreakDue(pomoCycle, interval) {
  const safe = Number.isFinite(interval) && interval > 0 ? interval : 4
  return pomoCycle > 0 && pomoCycle % safe === 0
}

/** 专注完成后的下一个模式：长休息或短休息 */
function nextModeAfterFocus(pomoCycle, interval) {
  return isLongBreakDue(pomoCycle, interval) ? 'long' : 'break'
}

/** 长休息节奏信息：当前周期已完成几个、距下次长休息还差几个 */
function cycleInfo(
  pomoCycle,
  interval
) {
  const safe = Number.isFinite(interval) && interval > 0 ? interval : 4
  const done = ((pomoCycle % safe) + safe) % safe
  const nextLongAt = done === 0 ? safe : safe - done
  return { interval: safe, done, nextLongAt }
}

function todayKey(d = new Date()) {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function lastNDays(n) {
  const arr = []
  const now = new Date()
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now)
    d.setDate(now.getDate() - i)
    arr.push(todayKey(d))
  }
  return arr
}

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六']

function weekdayLabel(key) {
  const d = new Date(key + 'T00:00:00')
  return WEEKDAYS[d.getDay()]
}
