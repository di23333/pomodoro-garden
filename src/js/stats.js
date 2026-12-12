(() => {
  'use strict';

  const pageSize = 5;
  let range = 7;
  let page = 0;

  const num = value => Number(value.toFixed(2)).toLocaleString('zh-CN');
  const mins = value => num(value) + ' 分钟';
  const monthDay = key => Number(key.slice(5, 7)) + ' 月 ' + Number(key.slice(8)) + ' 日';
  const shortDate = key => Number(key.slice(5, 7)) + '/' + Number(key.slice(8));
  const time = stamp => {
    const date = new Date(stamp);
    return [date.getHours(), date.getMinutes()].map(value => String(value).padStart(2, '0')).join(':');
  };

  function overview(today, total, count) {
    const habits = state.habits.filter(h => !h.created || h.created <= today);
    const checked = habits.filter(h => h.dates.includes(today)).length;
    const goal = Number(state.settings.goal);
    const percent = goal > 0 ? Math.floor(total / goal * 100) : 0;
    const metric = (glyph, label, value, unit, extra = '') =>
      `<div class="st-metric">
        <div class="st-caption">${icon(glyph, 17)}${label}</div>
        <div class="st-amount">${value}<span>${unit}</span></div>${extra}
      </div>`;
    return `<div class="st-card st-metrics">
      ${metric('clock', '今日专注', num(total), '分钟')}
      ${metric('tomato', '今日番茄', count, '个')}
      ${metric('sprout', '习惯打卡', checked, habits.length ? '/ ' + habits.length + ' 项' : '项')}
      ${metric('target', '每日目标', goal > 0 ? num(percent) : '—', goal > 0 ? '%' : '未设置',
        goal > 0 ? `<span class="st-goal" style="--st-pct:${Math.min(100, percent)}%" title="目标 ${mins(goal)}">${mins(goal)}</span>` : '')}
    </div>`;
  }

  function trend(days) {
    const peak = Math.max(...days.map(d => d.minutes)) || Number(state.settings.goal) || 100;
    const step = [1, 2, 5, 10, 15, 20, 25, 30, 45, 60, 90, 120, 180, 240, 300, 360]
      .find(n => n * 4 >= peak) || Math.ceil(peak / 240) * 60;
    const grid = [4, 3, 2, 1, 0].map(n =>
      `<div style="bottom:${n * 25}%"><span>${n * step}</span></div>`).join('');
    const bars = days.map(({day, minutes, count}, i) => {
      const last = i === days.length - 1;
      const showLabel = range === 7 || i % 6 === 0 || last;
      const edge = i / (days.length - 1);
      const align = edge < .25 ? 'st-first' : edge > .75 ? 'st-last' : '';
      const amount = mins(minutes) + ' · ' + count + ' 个番茄';
      return `<div class="st-slot ${align}" role="img" tabindex="${last ? 0 : -1}"
          aria-label="${monthDay(day)}，${amount}">
        <span class="st-stick" style="height:${minutes / (step * 4) * 100}%"></span>
        ${showLabel ? `<span class="st-day">${last ? '今天' : shortDate(day)}</span>` : ''}
        <span class="st-tip" aria-hidden="true">${monthDay(day)}<br>${amount}</span>
      </div>`;
    }).join('');
    return `<section class="st-card st-trend">
      <div class="st-row"><h2>专注趋势</h2><span>分钟</span></div>
      <div class="st-plot ${range === 30 ? 'st-month' : ''}">
        <div class="st-grid" aria-hidden="true">${grid}</div>
        ${bars}
      </div>
    </section>`;
  }

  function allocation(records, total) {
    const groups = new Map();
    for (const record of records) {
      const id = record.taskId != null && record.taskId !== ''
        ? 'id:' + record.taskId : 'title:' + (record.task || '');
      if (!groups.has(id)) groups.set(id, { label: record.task || '未关联任务', minutes: 0 });
      groups.get(id).minutes += record.minutes;
    }
    const rows = Array.from(groups.values()).sort((a, b) => b.minutes - a.minutes).map(group => {
      const pct = total ? group.minutes / total * 100 : 0;
      return `<div class="st-share">
        <div class="st-row">
          <span class="st-name" title="${esc(group.label)}">${esc(group.label)}</span>
          <span>${mins(group.minutes)}<span class="st-pct">${num(Math.round(pct))}%</span></span>
        </div>
        <div class="st-track"><div style="width:${pct}%"></div></div>
      </div>`;
    }).join('');
    return `<section class="st-card st-distribution">
      <div class="st-row"><h2>任务分布</h2>${rows ? `<span>共 ${groups.size} 项</span>` : ''}</div>
      ${rows ? `<div class="st-shares">${rows}</div>` :
        `<div class="st-none"><span class="st-pie" aria-hidden="true"></span>完成专注后，即可查看时间分配</div>`}
    </section>`;
  }

  function history(records, today) {
    const count = Math.ceil(records.length / pageSize);
    page = Math.max(0, Math.min(page, count - 1));
    function arrow(offset, label, glyph) {
      const next = page + offset;
      return `<button type="button" data-st-page="${next}" aria-label="${label}" ${next < 0 || next >= count ? 'disabled' : ''}>${icon(glyph, 16)}</button>`;
    }
    const rows = records.slice(page * pageSize, (page + 1) * pageSize).map(record =>
      `<li class="st-entry">
        <time datetime="${record.day}T${time(record.at)}">${record.day === today ? '今天' : shortDate(record.day)}<span>${time(record.at)}</span></time>
        <span class="st-name" title="${esc(record.task || '')}">${esc(record.task || '未关联任务')}</span>
        <span>${icon('tomato', 16)}${mins(record.minutes)}</span>
      </li>`).join('');
    return `<section class="st-card st-history">
      <div class="st-row">
        <h2>专注记录</h2>
        ${count > 1 ? `<div class="st-pages">${arrow(-1, '上一页', 'left')}<span aria-live="polite">${page + 1} / ${count}</span>${arrow(1, '下一页', 'right')}</div>` : `<span>共 ${records.length} 条</span>`}
      </div>
      ${rows ? `<ol>${rows}</ol>` : `<div class="st-empty-log">${icon('clock', 17)}这段时间还没有专注记录</div>`}
    </section>`;
  }

  window.renderStats = function renderStats() {
    const root = document.getElementById('statsPage');
    if (!root) return;
    const now = new Date();
    const today = dateKey(now);
    // Advance by local calendar days, including across daylight-saving changes.
    const days = Array.from({ length: range }, (_, i) => ({
      day: dateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - range + i + 1, 12)),
      count: 0, minutes: 0
    }));
    const byDay = new Map(days.map(d => [d.day, d]));
    const records = state.sessions.filter(s => byDay.has(s.day)).sort((a, b) => b.at - a.at);
    let total = 0;
    for (const record of records) {
      const d = byDay.get(record.day);
      d.count++;
      d.minutes += record.minutes;
      total += record.minutes;
    }
    const current = byDay.get(today);
    const rangeButton = n => `<button type="button" data-st-range="${n}" aria-pressed="${range === n}">近 ${n} 天</button>`;
    root.innerHTML = `<div class="st-wrap">
      <div class="st-head st-row"><h1>专注统计</h1><span>${icon('calendar', 16)}${monthDay(today)}　周${'日一二三四五六'[now.getDay()]}</span></div>
      ${overview(today, current.minutes, current.count)}
      <div class="st-row st-period">
        <div class="st-switch" role="group" aria-label="统计范围">${rangeButton(7)}${rangeButton(30)}</div>
        <span aria-live="polite">共 ${mins(total)}<span class="st-avg">日均 ${mins(Math.round(total / range * 10) / 10)}</span></span>
      </div>
      <div class="st-charts">${trend(days)}${allocation(records, total)}</div>
      ${history(records, today)}
    </div>`;

    root.querySelector('.st-switch').onclick = e => {
      const btn = e.target.closest('[data-st-range]');
      if (!btn || Number(btn.dataset.stRange) === range) return;
      range = Number(btn.dataset.stRange);
      page = 0;
      renderStats();
      root.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
    };
    const plot = root.querySelector('.st-plot');
    plot.onkeydown = e => {
      const slot = e.target;
      const keys = { ArrowLeft: slot.previousElementSibling, ArrowRight: slot.nextElementSibling,
        Home: plot.querySelector('.st-slot'), End: plot.lastElementChild };
      if (e.key === 'Escape') slot.blur();
      const next = keys[e.key];
      if (next?.classList?.contains('st-slot')) {
        e.preventDefault();
        slot.tabIndex = -1;
        next.tabIndex = 0;
        next.focus({ preventScroll: true });
      }
    };
    function move(e) {
      const btn = e.target.closest('[data-st-page]');
      if (!btn || btn.disabled) return;
      const direction = Number(btn.dataset.stPage) > page ? 'last-of-type' : 'first-of-type';
      page = Number(btn.dataset.stPage);
      root.querySelector('.st-history').outerHTML = history(records, today);
      const section = root.querySelector('.st-history');
      section.onclick = move;
      const target = section.querySelector('button:' + direction + ':enabled') || section.querySelector('button:enabled');
      target?.focus({ preventScroll: true });
    }
    root.querySelector('.st-history').onclick = move;
  };
})();
