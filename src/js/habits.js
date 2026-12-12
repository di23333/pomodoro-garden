;(() => {
  const colors = [
    ['#e85a45', '珊瑚红'], ['#c77c25', '琥珀黄'], ['#468867', '松叶绿'],
    ['#26898e', '湖水青'], ['#537dc8', '晴空蓝'], ['#9169bc', '丁香紫']
  ];
  const presets = [['阅读 20 分钟', 4], ['散步 15 分钟', 2], ['睡前复盘', 5]];
  const dayNames = '日一二三四五六';
  const page = () => document.getElementById('habitsPage');
  const validColor = value => /^#[0-9a-f]{6}$/i.test(value) ? value : colors[0][0];
  const attr = value => esc(String(value)).replace(/"/g, '&quot;');

  // Step through local calendar days, including weeks with a daylight saving change.
  function daysAround(now) {
    const at = offset => new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, 12);
    return Array.from({length: 7}, (_, i) => {
      const date = at(i - 6);
      return {key: dateKey(date), date, label: i === 6 ? '今天' : '周' + dayNames[date.getDay()]};
    });
  }

  function streak(dates, today) {
    const cursor = new Date(today);
    // Give the user until the end of today to keep yesterday's streak.
    if (!dates.has(dateKey(cursor))) cursor.setDate(cursor.getDate() - 1);
    let count = 0;
    while (dates.has(dateKey(cursor)) && count < dates.size) {
      count++;
      cursor.setDate(cursor.getDate() - 1);
    }
    return count;
  }

  function emptyState() {
    return `<div class="hb-panel hb-empty">
      <div class="hb-plant" aria-hidden="true">${icon('sprout', 44)}</div>
      <h2>从一个小习惯开始</h2>
      <p>选一项直接添加，或创建自己的每日习惯。</p>
      <div class="hb-presets">${presets.map(([title], i) =>
        `<button type="button" data-hb="preset" data-preset="${i}">${icon('plus', 16)}${title}</button>`
      ).join('')}</div>
    </div>`;
  }

  function habitRow(habit, i, days) {
    const dates = new Set(habit.dates);
    const today = days[6];
    const done = dates.has(today.key);
    const title = attr(habit.title);
    const run = streak(dates, today.date);
    return `<article class="hb-row hb-grid" style="--hb-color:${validColor(habit.color)}" data-row="${i}">
      <div class="hb-info">
        <h3>${esc(habit.title)}</h3>
        <div class="hb-stats"><span class="${run ? 'hb-active' : ''}">${icon('fire', 15)}连续 ${run} 天</span>
          <span>累计 ${dates.size} 天</span></div>
      </div>
      <div class="hb-week hb-cells">${days.map(({key, date, label}, j) => {
        const checked = dates.has(key);
        const hint = (j === 6 ? '今天' : (date.getMonth() + 1) + ' 月 ' + date.getDate() + ' 日') +
          (checked ? '，撤销打卡' : j === 6 ? '，打卡' : '，补卡');
        return `<button type="button" data-hb="day" data-day="${j}" data-date="${key}"
          aria-pressed="${checked}" aria-label="${title}，${hint}" title="${hint}">
          <span class="hb-mobile-date">${label}<b>${date.getDate()}</b></span>
          <span class="hb-mark">${checked ? icon('check', 18) : ''}</span>
        </button>`;
      }).join('')}</div>
      <button type="button" class="hb-today" data-hb="today" aria-pressed="${done}"
        aria-label="${title}，${done ? '撤销今日打卡' : '今日打卡'}" title="${done ? '撤销今日打卡' : '今日打卡'}">
        ${icon('check', 16)}${done ? '已打卡' : '打卡'}
      </button>
      <div class="hb-tools">
        <button type="button" data-hb="edit" aria-label="编辑习惯，${title}" title="编辑习惯">${icon('edit', 17)}</button>
        <button type="button" data-hb="remove" aria-label="删除习惯，${title}" title="删除习惯">${icon('trash', 17)}</button>
      </div>
    </article>`;
  }

  function renderHabits() {
    const root = page();
    if (!root) return;
    const days = daysAround(new Date());
    const habits = state.habits;
    const count = habits.filter(h => h.dates.includes(days[6].key)).length;
    let body = root.querySelector('.hb-body');
    if (!body) {
      root.innerHTML = '<div class="hb-body"></div><dialog class="hb-dialog" aria-labelledby="hb-dialog-title"></dialog>';
      body = root.querySelector('.hb-body');
      body.addEventListener('click', handleClick);
    }
    body.innerHTML = `<div class="hb-heading">
      <h1>习惯打卡</h1>
      <button type="button" class="hb-primary" data-hb="add">${icon('plus', 18)}新增习惯</button>
    </div>` + (habits.length ? `<div class="hb-panel">
      <div class="hb-progress">
        <h2>今日完成 <strong>${count}</strong><span> / ${habits.length}</span></h2>
        <div class="hb-track" aria-hidden="true"><span style="width:${100 * count / habits.length}%"></span></div>
      </div>
      <div class="hb-grid hb-labels">
        <div>${icon('calendar', 16)}最近 7 天</div>
        <div class="hb-week">${days.map(({label, date}) =>
          `<span>${label}<b>${date.getDate()}</b></span>`
        ).join('')}</div>
      </div>
      ${habits.map((habit, i) => habitRow(habit, i, days)).join('')}
      <p class="hb-note">点击近 7 天的方格可以补卡，再点一次即可撤销。</p>
    </div>` : emptyState());
  }

  function commit(message, selector) {
    save();
    renderHabits();
    page().querySelector(selector)?.focus({preventScroll:true});
    toast(message);
  }

  function addHabit(title, color) {
    state.habits.push({id:uid(), title, color, dates:[], created:dateKey()});
    commit('习惯已添加', `[data-row="${state.habits.length - 1}"] .hb-today`);
  }

  function handleClick(event) {
    const button = event.target.closest('button[data-hb]');
    if (!button) return;
    const action = button.dataset.hb;
    if (action === 'preset') {
      const [title, index] = presets[Number(button.dataset.preset)];
      addHabit(title, colors[index][0]);
      return;
    }
    if (action === 'add') return openDialog();
    const index = Number(button.closest('[data-row]').dataset.row);
    const habit = state.habits[index];
    if (!habit) return;
    if (action === 'edit' || action === 'remove') return openDialog(habit, action === 'remove');
    const today = dateKey();
    const key = button.dataset.date || today;
    if (key !== today && !daysAround(new Date()).some(day => day.key === key)) {
      renderHabits();
      toast('只能修改最近 7 天的记录');
      return;
    }
    const done = habit.dates.includes(key);
    habit.dates = done ? habit.dates.filter(d => d !== key) : [...habit.dates, key].sort();
    const selector = action === 'today' ? '.hb-today' : `[data-day="${button.dataset.day}"]`;
    commit(done ? '已撤销打卡' : key === today ? '今日已打卡' : '已补卡', `[data-row="${index}"] ${selector}`);
  }

  function openDialog(habit = null, removing = false) {
    const dialog = page().querySelector('.hb-dialog');
    const heading = removing ? '删除习惯' : habit ? '编辑习惯' : '新增习惯';
    const color = habit ? validColor(habit.color) : colors[state.habits.length % colors.length][0];
    const options = colors.some(([v]) => v === color) ? colors : [...colors, [color, '原有颜色']];
    dialog.innerHTML = `<form>
      <div class="hb-form-heading"><h2 id="hb-dialog-title">${heading}</h2>
        <button type="button" aria-label="关闭" data-close>${icon('x', 20)}</button>
      </div>
      ${removing ? `<p>确定删除「${esc(habit.title)}」及其全部打卡记录吗？删除后无法恢复。</p>`
      : `<label class="hb-field">习惯名称
          <input type="text" name="title" placeholder="例如，阅读 20 分钟" maxlength="40" autocomplete="off" required>
        </label>
        <fieldset><legend>标记颜色</legend>
          <div class="hb-swatches">${options.map(([value, name]) =>
            `<label style="--hb-color:${value}" title="${name}">
              <input type="radio" name="color" value="${value}" aria-label="${name}" ${color === value ? 'checked' : ''}>
              ${icon('check', 17)}
            </label>`
          ).join('')}</div>
        </fieldset>`}
      <div class="hb-actions">
        <button type="button" data-close>取消</button>
        <button class="hb-primary" type="submit">${removing ? '确认删除' : habit ? '保存' : '添加'}</button>
      </div>
    </form>`;
    const form = dialog.querySelector('form');
    const input = form.elements.namedItem('title');
    if (input) {
      input.value = habit?.title ?? '';
      input.addEventListener('input', () => input.setCustomValidity(''));
    }
    dialog.onclick = e => {
      if (e.target === dialog || e.target.closest('[data-close]')) dialog.close();
    };
    form.onsubmit = event => {
      event.preventDefault();
      const index = habit ? state.habits.findIndex(h => h.id === habit.id) : -1;
      if (habit && index < 0) {
        dialog.close();
        renderHabits();
        toast('这项习惯已被删除');
        return;
      }
      if (removing) {
        state.habits.splice(index, 1);
        dialog.close();
        commit('习惯已删除', '[data-hb="add"]');
        return;
      }
      const title = input.value.trim();
      const chosen = form.elements.namedItem('color').value;
      if (!title || state.habits.some((h, i) => i !== index && h.title === title)) {
        input.setCustomValidity(!title ? '请填写习惯名称' : '已有同名习惯，请换一个名称');
        input.reportValidity();
        return;
      }
      dialog.close();
      if (!habit) return addHabit(title, chosen);
      Object.assign(state.habits[index], {title, color:chosen});
      commit('习惯已更新', `[data-row="${index}"] [data-hb="edit"]`);
    };
    dialog.showModal();
    if (input) input.select();
    else dialog.querySelector('.hb-actions [data-close]').focus();
  }

  window.renderHabits = renderHabits;
})();
