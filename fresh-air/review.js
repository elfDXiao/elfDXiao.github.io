const Review = (() => {
  const $ = (id) => document.getElementById(id);
  const fixed = (v, n = 1) => Number(v.toFixed(n)).toString();
  const time = (minutes) => Math.floor(minutes / 60) + ' 时 ' + String(minutes % 60).padStart(2, '0') + ' 分';
  const delta = (n) => (Math.round(n) > 0 ? '+' : '') + Math.round(n);
  function core(m) {
    const t = m.thermal,
      bypass = m.u.bypass;
    const port = (name, v) => `<div>${name}<strong>${v.t.toFixed(1)}°</strong>${Math.round(v.rh)}% RH</div>`;
    return `<div class="exchanger">
    ${port('室外取风', t.outdoor)}
    <svg viewBox="0 0 100 128" role="img" aria-label="室外新风送入，室内回风排出">
     <path d="M0 31H100 M100 97H0" stroke="#557378" stroke-width="9" />
     <path d="M0 31H95" stroke="#5ce7d0" class="ribbon"/><path d="M100 97H5" stroke="#ffab62" class="ribbon"/>
     <path fill="#5ce7d0" d="M88 22l12 9-12 9z"/><path fill="#ffab62" d="M12 88 0 97l12 9z"/>
     <path d="M50 18 81 64 50 110 19 64Z" stroke="#d4b478" stroke-width="2" fill="#233a3d"/>
     ${bypass ? '' : '<path d="M36 49h28M32 54h36M32 74h36M36 79h28" stroke="#988259" stroke-width="2"/>'}
     <text x="50" y="69" fill="#ffe4ac" font-size="14" text-anchor="middle">${bypass ? '旁通' : '换热'}</text>
    </svg>
    ${port('室内送风', t.supply)}${port('室外排风', t.exhaust)}${port('室内回风', t.indoor)}
    </div>
    <div class="thermalRead"><div>相比旁通 · 负荷${t.avoided < 0 ? '增加' : '减少'}<b>${Math.abs(t.avoided).toFixed(2)} kW</b></div>
    <div>新风${t.water > 0 ? '增湿' : '减湿'}量<b>${Math.abs(t.water).toFixed(2)} kg/h</b></div></div>
    <p class="note">温度单位 °C，负荷为通风焓差估算。${t.wet ? '出口可能凝结，请复核。' : ''}</p>`;
  }

  function create(esc, apply) {
    const dialog = $('living');
    let original, draft, config, a, b, chosen, view, tick, timer, profile, changed;
    const number = (key, label, v, lo, hi, step = 'any') =>
      `<label>${esc(label)}<input type="number" required data-key="${key}" value="${v}" min="${lo}" max="${hi}" step="${step}"></label>`;
    const list = (t) => Air.all(draft, t);
    const roomName = (o) => Air.home(draft, o)?.name || o.name;
    const sideName = (o) => {
      const edge = b.m.balance.links.find((d) => d.id === o.id);
      return edge ? [edge.from, edge.to].map((i) => b.byId.get(i).room.name).join(' / ') : o.name;
    };
    function inputs() {
      const doors = list('door'),
        wins = list('window'),
        fans = list('fan'),
        ports = list('sa'),
        unit = b.m.u;
      const open = [...$('studyInputs').querySelectorAll('details[open]')].map((el) => el.id);
      const switcher = (key, name, v, on, off) =>
        `<button type="button" class="trialSwitch" data-switch="${key}"><span>${esc(name)}</span><b>${v ? on : off}</b></button>`;
      const people = b.rows
        .map((r) => number('people-' + r.room.id, r.room.name, r.people, 0, 100, 1))
        .join('');
      const section = (id, name, items) =>
        `<details id="${id}" ${open.includes(id) ? 'open' : ''}><summary>${name}</summary>${items}</details>`;
      $('studyInputs').innerHTML = `<div class="tuneBlock">
       <h3>试调设置 <small>仅影响试调</small></h3>
       ${
         unit
           ? `<div class="flowKnob"><label for="runRange">主机目标风量</label><strong id="runPercent"></strong></div>
        <input type="range" id="runRange" value="${draft.run ?? 100}" step="1" min="0" max="100">
        <div class="quick"><button data-run="0">停机</button><button data-run="50">50%</button><button data-run="75">75%</button><button data-run="100">100%</button></div>`
           : '<p>户型未设置主机，仅比较自然补风与独立排风。</p>'
       }
       ${doors.length ? `<div class="quick doorQuick"><button data-doors="open">全部开门</button><button data-doors="close">全部关门</button></div>` : ''}
       ${ports.length && unit ? '<button id="balanceSupply" class="trialWide">按人数试配送风</button>' : ''}
       <div id="tuneMeter"></div>
       ${doors.length ? section('eachDoor', '逐扇设置门 · ' + doors.filter((d) => d.closed).length + ' 扇关闭', doors.map((o) => switcher('door-' + o.id, sideName(o), o.closed, '已关', '已开')).join('') + '<p>关门后保留门底缝，尺寸可在门洞属性中调整。</p>') : ''}
       ${wins.length ? section('eachWindow', '开窗补风 · ' + wins.filter((o) => o.opening > 0).length + ' 扇开启', wins.map((o) => number('window-' + o.id, (b.m.balance.windows[o.id]?.room.name || '外墙') + ' · ' + o.name + ' %', o.opening, 0, 100)).join('')) : ''}
       ${fans.map((o) => switcher('fan-' + o.id, o.name, o.on, '已开', '已关')).join('')}
       ${unit ? switcher('bypass', '全热交换机', unit.bypass, '旁通', '换热') : ''}
       ${ports.length && unit ? section('eachSupply', '送风口配风权重', ports.map((o) => number('port-' + o.id, roomName(o) + ' · ' + o.name, o.q, 0, 5000)).join('') + '<p>0 为关闭。按人数试配只改已接通且开启的风口，无人房间按 0.35 人留量，75 管按单支路 35 m³/h 试配。同房多个风口均分权重。调整后仍需核对阻力。</p>') : ''}
       </div><div class="tuneBlock common"><h3>房间人数 <small>两方案共用</small></h3>
       <div class="heads">${people}</div>
       ${section(
         'basis',
         '时长与计算假设',
         Study.settings
           .map(([k, label, lo, hi]) => number(k, label, config[k], lo, hi, k === 'hours' ? 1 : 'any'))
           .join('') +
           '<p>开门混合量为每扇敞开的室内门额外双向交换量，默认每个方向 25 m³/h，设为 0 时只计压差气流。产气量、混合量与对照目标均为可改示例。</p>',
       )}
       <p>场景按钮只更新人数、产气量和时长，门窗与主机状态由你试调。</p></div>`;
      dialog
        .querySelectorAll('[data-profile]')
        .forEach((btn) => btn.classList.toggle('on', btn.dataset.profile === profile));
    }

    function current() {
      return view === 'a' ? a : b;
    }
    const colors = ['#105969', '#146b63', '#82601f', '#963f29'];
    const keyColor = (value) =>
      colors[
        value > config.target * 1.25 ? 3 : value > config.target ? 2 : value > config.target * 0.8 ? 1 : 0
      ];
    function map() {
      const f = current(),
        rooms = f.m.rooms;
      const left = Math.min(...rooms.map((o) => o.x)),
        top = Math.min(...rooms.map((o) => o.y));
      const width = Math.max(...rooms.map((o) => o.x + o.w)) - left,
        height = Math.max(...rooms.map((o) => o.y + o.d)) - top;
      const u = Math.max(width / 650, height / 320);
      const svg = $('roomsMap');
      svg.setAttribute('viewBox', [left - u * 8, top - u * 8, width + 16 * u, height + 16 * u].join(' '));
      const tiles = f.rows
        .map((r) => {
          const o = r.room,
            x = o.x + o.w / 2,
            y = o.y + o.d / 2,
            picked = o.id === chosen;
          const name = o.name.length > 7 ? o.name.slice(0, 6) + '…' : o.name;
          const value = Math.round(r.series[tick]);
          const z = Math.min(u * 16.8, o.w / Math.max(6.4, name.length + 3), o.d / 4.1);
          return `<g data-room="${o.id}" tabindex="0" role="button" aria-label="${esc(o.name)} ${value} ppm">
          <title>${esc(o.name)} · ${r.people} 人 · ${value} ppm</title>
          <rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.d}" fill="${keyColor(r.series[tick])}" stroke="#091f24" stroke-width="${5 * u}"/>
          ${picked ? `<rect x="${o.x + 4 * u}" y="${o.y + 4 * u}" width="${Math.max(0, o.w - 8 * u)}" height="${Math.max(0, o.d - 8 * u)}" fill="none" stroke="#ffdb96" stroke-width="${3 * u}"/>` : ''}
          <g text-anchor="middle" fill="#fff9e7" transform="translate(${x} ${y}) scale(${z / 100})">
            <text y="-74" font-size="94">${esc(name)} · ${r.people} 人</text>
            <text y="111" font-size="173" font-family="Georgia, serif" font-weight="bold">${value}</text>
          </g>
        </g>`;
        })
        .join('');
      let edges = '';
      for (const o of (view === 'a' ? original : draft).items) {
        if (o.t !== 'door' && o.t !== 'window') continue;
        const win = o.t === 'window',
          q = (f.m.balance.doors[o.id] || 0) * (o.angle % 180 ? -1 : 1);
        const color = win ? (o.opening ? '#79efff' : '#88a5ad') : o.closed ? '#eb9756' : '#fff0c6';
        edges += `<g transform="translate(${o.x} ${o.y}) rotate(${o.angle % 180})" pointer-events="none">
          <path d="M${-o.w / 2} 0h${o.w}" stroke="${color}" stroke-width="${(win ? 4 : 6) * u}"/>
          ${!win && Math.abs(q) > 1 ? `<path d="M-5 3L0 9 5 3M0 8V-9" fill="none" stroke="#142b2c" stroke-width="3.5" transform="scale(${u * 1.18} ${u * 1.18 * Math.sign(q)})"/><path d="M-5 3L0 9 5 3M0 8V-9" fill="none" stroke="white" stroke-width="1.8" transform="scale(${u * 1.18} ${u * 1.18 * Math.sign(q)})"/>` : ''}</g>`;
      }
      svg.innerHTML = tiles + edges;
      const selected = f.byId.get(chosen),
        zone = f.m.balance.zones[chosen];
      const stat = (label, value, unit = 'm³/h') =>
        `<div>${label}<strong>${value} <small>${unit}</small></strong></div>`;
      $('roomFlow').innerHTML =
        stat('送风', fixed(selected.supply)) +
        stat('回风', fixed(selected.returnAir)) +
        stat('外气补入', fixed(selected.outdoor));
      $('roomAir').innerHTML =
        stat('房间体积', fixed(selected.volume), 'm³') +
        stat(zone.transfer < 0 ? '门净流出' : '门净流入', fixed(Math.abs(zone.transfer))) +
        stat('室内外压差', fixed(zone.pressure, 3), 'Pa');

      $('mapClock').textContent = time(tick * 5) + '　CO₂ · ppm';
      $('timeIndex').max = config.hours * 12;
      $('timeIndex').value = tick;
      $('duration').textContent = config.hours + ' h';
      $('scaleKey').innerHTML = [
        '≤ ' + fixed(config.target * 0.8),
        fixed(config.target * 0.8) + '–' + config.target,
        config.target + '–' + fixed(config.target * 1.25),
        '> ' + fixed(config.target * 1.25),
      ]
        .map((v, i) => `<span><i style="background:${colors[i]}"></i>${v}</span>`)
        .join('');
      dialog
        .querySelectorAll('[data-layer]')
        .forEach((btn) => btn.classList.toggle('on', btn.dataset.layer === view));
    }
    function graph(x, y, focus = tick) {
      const lo = Math.floor(Math.min(...x.series, ...y.series, config.target) / 100) * 100 - 50;
      const hi = Math.max(x.peak, y.peak, config.target);
      const step = Math.max(50, Math.ceil((hi - lo) / 150) * 50);
      const X = (i) => 56 + (568 * i) / (x.series.length - 1);
      const Y = (v) => 146 - ((v - lo) * 123) / (step * 3);
      const points = (r) => r.series.map((v, i) => fixed(X(i)) + ',' + fixed(Y(v))).join(' ');
      const grid = [0, 1, 2, 3]
        .map((i) => {
          const v = lo + i * step;
          return `<path d="M56 ${Y(v)}H624" stroke="#a48858" opacity=".24"/><text x="49" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
        })
        .join('');
      return `<svg class="coGraph" viewBox="0 0 650 175" fill="none" role="img" aria-label="原方案与试调方案 CO₂ 时间变化曲线">
        <g font-size="13" fill="#775d3e">${grid}
        ${[0, 1, 2, 3, 4].map((i) => `<text x="${X(i * config.hours * 3)}" y="167" text-anchor="middle">${(config.hours * i) / 4} h</text>`).join('')}
        </g>
        <path d="M56 ${Y(config.target)}H624" stroke="#b54c2d" stroke-dasharray="4 4" stroke-width="1.4"/>
        <text x="60" y="${Y(config.target) - 6}" font-size="13" fill="#a84321">目标 ${config.target}</text>
        <polygon points="56,146 ${points(y)} 624,146" fill="#0c9482" fill-opacity=".08"/>
        <polyline points="${points(y)}" stroke="#007970" stroke-width="3.6" stroke-linejoin="round"/>
        <polyline points="${points(x)}" stroke="#915522" stroke-width="2.5" stroke-dasharray="6 5"/>
        <path d="M${X(focus)} 18V146" stroke="#6d6348" opacity=".55"/>
        <circle cx="${X(focus)}" cy="${Y(x.series[focus])}" r="4" fill="#915522"/>
        <circle cx="${X(focus)}" cy="${Y(y.series[focus])}" r="5" stroke="#fff5da" stroke-width="1.5" fill="#007970"/>
      </svg>`;
    }
    function readings() {
      const x = a.byId.get(chosen),
        y = b.byId.get(chosen);
      const shift = y.peak - x.peak;
      $('focusRoom').innerHTML = `<div class="focusTop">
        <select aria-label="选择推演房间" id="pickRoom">${b.rows.map((r) => `<option value="${r.room.id}" ${r === y ? 'selected' : ''}>${esc(r.room.name)} · ${r.people} 人</option>`).join('')}</select>
        <span class="compareValues"><i></i>原方案 <b>${Math.round(x.series[tick])}</b>　<i></i>试调 <b class="teal">${Math.round(y.series[tick])}</b> ppm</span></div>
        ${graph(x, y)}
        <div class="miniStats"><div>试调峰值<b>${Math.round(y.peak)} ppm</b></div><div>峰值变化<b class="${shift > 0.5 ? 'rust' : 'teal'}">${delta(shift)} ppm</b></div>
        <div>高于目标<b>${Math.round(y.over)} 分钟</b></div><div>首次高于目标<b>${y.first === null ? '未超过' : time(Math.round(y.first))}</b></div></div>`;
    }
    function differences() {
      const changes = [];
      const add = (name, x, y) => {
        if (x !== y) changes.push(esc(name) + ' ' + esc(x) + ' → ' + esc(y));
      };
      add('主机比例', (original.run ?? 100) + '%', (draft.run ?? 100) + '%');
      for (const o of draft.items) {
        const p = Air.by(original, o.id);
        const state = (v) => (v ? '开' : '关');
        if (o.t === 'window') add(o.name, p.opening + '%', o.opening + '%');
        if (o.t === 'door') add(o.name, state(!p.closed), state(!o.closed));
        if (o.t === 'fan') add(o.name, state(p.on), state(o.on));
        if (o.t === 'unit') add('主机', p.bypass ? '旁通' : '换热', o.bypass ? '旁通' : '换热');
        if (o.t === 'sa') add(o.name + ' 权重', p.q, o.q);
      }
      return changes;
    }
    function comparison(print = false) {
      const row = (label, x, y) => `<tr><td>${label}</td><td>${x}</td><td>${y}</td></tr>`;
      const both = (label, fn) => row(label, fn(a), fn(b));
      const maximum = (f) =>
        f.occupied.length ? esc(f.worst.room.name) + ' · ' + Math.round(f.worst.peak) : '无人员';
      const risks = (f) => [...f.flags, ...f.m.warnings];
      const diff = differences();
      const allWarnings = [...new Set([...risks(a), ...risks(b)])];
      const flags = allWarnings
        .map(
          (v) =>
            `<p class="warn">${risks(a).includes(v) ? (risks(b).includes(v) ? '两方案' : '原方案') : '试调'} · ${esc(v)}</p>`,
        )
        .join('');
      const mode = (f) =>
        !f.m.u
          ? '无主机'
          : !f.m.qs && !f.m.qr
            ? '无风量'
            : !f.m.heat
              ? '单侧运行'
              : f.m.u.bypass
                ? '旁通'
                : '换热';
      return `<h3>全屋比较<small>${config.hours} 小时</small></h3>
        <table><thead>${row('指标', '原方案', '试调')}</thead><tbody>
        ${both('有人房间最高 ppm', maximum)}
        ${both('超过目标的有人房间', (f) => f.above + ' / ' + f.occupied.length)}
        ${both('送 / 回风 m³/h', (f) => fixed(f.m.qs) + ' / ' + fixed(f.m.qr))}
        ${both('开窗及缝隙进风 m³/h', (f) => fixed(f.m.balance.incoming))}
        ${both('独立排风 m³/h', (f) => fixed(f.m.balance.exhaust))}
        ${both('主机模式', mode)}
        ${both('送风 °C / RH', (f) => (f.m.qs ? fixed(f.m.thermal.supply.t) + '° / ' + Math.round(f.m.thermal.supply.rh) + '%' : '—'))}
        ${both('通风负荷 kW', (f) => fixed(Math.abs(f.m.thermal.load), 2))}
        ${both('较旁通少承担 kWh', (f) => fixed(f.m.thermal.avoided * config.hours, 2))}
        </tbody></table>
        <p>按室内外温湿度恒定，合计主机送风和直接补风的焓差负荷。能量差按同风量旁通比较，负值表示增加负荷，不能折算为节省的电量。</p>
        <h3>房间明细<small>原方案 → 试调</small></h3>
        <table class="roomSheet"><thead><tr><td>房间</td><td>人</td><td>送风 m³/h</td><td>峰值 ppm</td><td>超目标 min</td></tr></thead><tbody>
        ${b.rows
          .map((y) => {
            const x = a.byId.get(y.room.id);
            return `<tr><td>${print ? esc(y.room.name) : `<button data-room="${y.room.id}">${esc(y.room.name)}</button>`}</td><td>${y.people}</td>
          <td>${fixed(x.supply)} → ${fixed(y.supply)}</td><td>${Math.round(x.peak)} → <b class="${y.peak > config.target ? 'rust' : 'teal'}">${Math.round(y.peak)}</b></td>
          <td>${Math.round(x.over)} → ${Math.round(y.over)}</td></tr>`;
          })
          .join('')}</tbody></table>
        <p><b>试调变化　</b>${diff.join('，') || '与原方案相同'}</p>
        ${flags}
        <p>图中箭头为门间净气流方向，转移风不计作新风。房间送、回风与补风量单位为 m³/h。每人产气 ${config.rate} L/h，初始 ${config.initial} ppm，室外 ${config.ambient} ppm，目标 ${config.target} ppm。每扇开门额外双向混合各 ${config.mixing} m³/h。按房间完全混合、固定风量、人数与状态计算，每 5 分钟采样，超目标时长按线性插值估算。</p>
        <p>温湿度、门缝与室外风压取自户型。模型未考虑主机串风、室压反馈到风机曲线或开门瞬态。目标为自设比较值，结果不代表实测或合规判断。</p>`;
    }
    let options = [];
    function clearTrials() {
      $('experiments').hidden = true;
      options = [];
    }
    function experiments() {
      stop();
      options = Study.alternatives(draft, config, b, chosen);
      const sel = b.byId.get(chosen);
      $('experiments').innerHTML = `<h3>单项试算<button id="backToMap">返回户型</button></h3>
      <p>基于当前试调，每次只改变一项。比较「${esc(sel.room.name)}」峰值与全屋通风负荷的变化。负值表示降低，右侧房间数统计曾超过目标的有人房间。</p>
      <table><thead><tr><td>单项变化</td><td>峰值 Δ ppm</td><td>负荷 Δ kW</td><td>超目标</td><td></td></tr></thead><tbody>
      ${options
        .map(
          (
            o,
            i,
          ) => `<tr><td>${esc(o.name)}</td><td class="${o.diff < -0.5 ? 'teal' : o.diff > 0.5 ? 'rust' : ''}">${delta(o.diff)}</td><td>${o.load >= 0.005 ? '+' : ''}${fixed(o.load, 2)}</td><td>${o.above} / ${b.occupied.length}</td><td><button data-trial="${i}">试用</button></td></tr>
      ${o.warnings.length ? `<tr><td colspan="5" class="rust">${esc(o.warnings[0])}</td></tr>` : ''}`,
        )
        .join('')}</tbody></table>
      ${options.length ? '' : '<p>请先为房间布置门窗或安装通风设备。</p>'}`;
      $('experiments').hidden = false;
      $('experiments').scrollIntoView({ block: 'start' });
    }
    function update(computed) {
      clearTrials();
      a = Study.forecast(original, config);
      b = computed ?? Study.forecast(draft, config);
      const diff = differences();
      changed = diff.length > 0;
      const worst = b.worst;
      if (!b.byId.has(chosen)) chosen = worst.room.id;
      if ($('runPercent')) $('runPercent').textContent = (draft.run ?? 100) + '%';
      const critical = b.flags[0] || b.m.warnings[0];
      $('tuneMeter').innerHTML =
        `<div class="meter"><strong>${fixed(b.m.qs)} m³/h 送风</strong><span>补风 ${fixed(b.m.balance.incoming)} m³/h</span></div>
      <div class="meter"><span>通风负荷 ${fixed(Math.abs(b.m.thermal.load), 2)} kW</span><span>较原方案 ${Math.abs(b.m.thermal.load) - Math.abs(a.m.thermal.load) > 0.005 ? '+' : ''}${fixed(Math.abs(b.m.thermal.load) - Math.abs(a.m.thermal.load), 2)} kW</span></div>
      ${b.occupied.length ? `<div class="highlight ${b.above ? 'hot' : ''}">${esc(worst.room.name)} · 有人房间峰值最高 <b>${Math.round(worst.peak)} ppm</b><br>${b.above} / ${b.occupied.length} 间有人房间曾高于目标</div>` : ''}
      ${critical ? `<div class="warn">${esc(critical)}</div>` : ''}`;
      $('trialState').textContent =
        (changed ? '试调已改 ' + diff.length + ' 项' : '试调与原方案相同') + ' · 应用前不改户型';
      $('reviewTotals').innerHTML = comparison();
      map();
      readings();
    }
    function exportReport() {
      const x = a.byId.get(chosen),
        y = b.byId.get(chosen);
      const details = (
        f,
      ) => `<h3>${f === a ? '原方案' : '试调'} · 运行记录</h3><p>${esc(f.m.u?.name || '未设置主机')}　送回风所需静压 ${f.m.loads.map((v) => fixed(v)).join(' / ')} Pa</p>
        <table><tr><td>房间</td><td>体积 m³</td><td>送 / 回 m³/h</td><td>补风 m³/h</td><td>压差 Pa</td><td>期末 ppm</td></tr>
        ${f.rows.map((r) => `<tr><td>${esc(r.room.name)}</td><td>${fixed(r.volume)}</td><td>${fixed(r.supply)} / ${fixed(r.returnAir)}</td><td>${fixed(r.outdoor)}</td><td>${fixed(f.m.balance.zones[r.room.id].pressure, 3)}</td><td>${Math.round(r.series.at(-1))}</td></tr>`).join('')}</table>`;
      const summary = original.items
        .filter((o) => ['door', 'window', 'fan'].includes(o.t))
        .map(
          (o) =>
            esc(o.name) +
            ' ' +
            (o.t === 'window'
              ? o.opening + '%'
              : o.t === 'door'
                ? o.closed
                  ? '关 · 门缝 ' + (o.undercut ?? 12) + ' mm'
                  : '开'
                : o.on
                  ? '开'
                  : '关'),
        )
        .join('，');
      const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>新风居住方案比较</title>
      <style>body{margin:30px auto;max-width:850px;padding:0 15px;color:#33281b;font:14px/1.6 system-ui,sans-serif}h1,h3{border-bottom:2px solid #bf9b61}small{float:right;font-weight:normal;color:#765431}table{width:100%;border-collapse:collapse;text-align:right}td{border-bottom:1px solid #d6cbaf;padding:5px;overflow-wrap:anywhere}td:first-child{text-align:left}thead{background:#f4eeda}.teal{color:#007970}.rust,.warn{color:#a84321}p{font-size:13px;overflow-wrap:anywhere}svg{display:block;width:100%;max-height:236px}#roomsMap{background:#14292d;padding:10px;box-sizing:border-box}
      @media print{body{font-size:11px;margin:0}td{padding:3px}p{font-size:11px}h3{break-after:avoid}table,svg,tr{break-inside:avoid}*{print-color-adjust:exact}}</style></head>
      <body><h1>全热交换新风 · 居住推演</h1>
      <p>${new Date().toLocaleDateString('zh-CN')}　${config.hours} 小时　室外 ${draft.outT}°C / ${draft.outRH}% RH　室内 ${draft.inT}°C / ${draft.inRH}% RH　净高 ${draft.height} mm</p>
      <h3>${view === 'a' ? '原方案' : '试调'}户型 · ${time(tick * 5)} <small>CO₂ ppm</small></h3>
      ${$('roomsMap').outerHTML}
      <h3>${esc(y.room.name)} · ${y.people} 人　CO₂ 浓度 <small>虚线为原方案，实线为试调</small></h3>
      ${graph(x, y)}
      ${comparison(true)}
      <p>${esc(y.room.name)} · 试调首次超过目标时间为${y.first === null ? '未超过' : time(Math.round(y.first))}，累计高于目标 ${Math.round(y.over)} 分钟。</p>
      <p>原方案主机比例 ${original.run ?? 100}%。${summary}</p>
      ${details(a)}${details(b)}</body></html>`;
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=UTF-8' }));
      link.download = '全热交换新风-居住推演报告.html';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 3000);
    }
    function stop() {
      clearInterval(timer);
      timer = null;
      $('playStudy').textContent = '▶';
      $('playStudy').setAttribute('aria-label', '播放推演');
    }
    function choose(id) {
      clearTrials();
      chosen = +id;
      map();
      readings();
    }
    function valid() {
      const bad = dialog.querySelector('#studyInputs input:invalid');
      if (!bad) return true;
      dialog.classList.add('tune');
      const details = bad.closest('details');
      if (details) details.open = true;
      bad.reportValidity();
      return false;
    }
    function rebuild() {
      stop();
      view = 'b';
      b = Study.forecast(draft, config);
      inputs();
      update(b);
    }
    $('playStudy').onclick = () => {
      if (timer) return stop();
      if (tick >= config.hours * 12) tick = 0;
      $('playStudy').textContent = 'Ⅱ';
      $('playStudy').setAttribute('aria-label', '暂停推演');
      map();
      readings();
      timer = setInterval(
        () => {
          tick = Math.min(tick + 1, config.hours * 12);
          map();
          readings();
          if (tick === config.hours * 12) stop();
        },
        Math.max(75, 13000 / (config.hours * 12)),
      );
    };
    $('timeIndex').oninput = (e) => {
      stop();
      tick = +e.target.value;
      map();
      readings();
    };
    $('studyInputs').oninput = (e) => {
      const el = e.target;
      if (el.id === 'runRange') {
        draft.run = +el.value;
        view = 'b';
        update();
      }
    };
    $('studyInputs').onchange = (e) => {
      const el = e.target;
      if (!el.dataset.key) return;
      if (!el.reportValidity()) return;
      const [k, id] = el.dataset.key.split('-'),
        v = +el.value;
      if (k === 'people') {
        config.people[id] = v;
        chosen = +id;
      } else if (k === 'window') Air.by(draft, +id).opening = v;
      else if (k === 'port') Air.by(draft, +id).q = v;
      else config[k] = v;
      if (k === 'hours') {
        stop();
        tick = v * 12;
      }
      if (['hours', 'rate', 'people'].includes(k)) {
        profile = '';
        dialog.querySelectorAll('[data-profile]').forEach((b) => b.classList.remove('on'));
      }
      if (k === 'window')
        $('eachWindow').querySelector('summary').textContent =
          '开窗补风 · ' + list('window').filter((o) => o.opening > 0).length + ' 扇开启';
      view = 'b';
      update();
    };
    $('focusRoom').onchange = (e) => {
      if (e.target.id === 'pickRoom') {
        stop();
        choose(e.target.value);
      }
    };
    $('roomsMap').onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        choose(e.target.dataset.room);
      }
    };
    $('focusRoom').onclick = (e) => {
      const g = e.target.closest('.coGraph');
      if (!g) return;
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(g.getScreenCTM().inverse());
      stop();
      tick = Air.clamp(Math.round(((p.x - 56) / 568) * config.hours * 12), 0, config.hours * 12);
      map();
      readings();
    };
    dialog.onclick = (e) => {
      const target = e.target.closest('button,[data-room]');
      if (!target) return;
      const d = target.dataset;
      if (target.id === 'dismiss') return dialog.close();
      if (d.layer) {
        view = d.layer;
        map();
        return;
      }
      if (d.room) {
        choose(d.room);
        if (target.closest('#reviewTotals')) $('focusRoom').scrollIntoView({ block: 'nearest' });
        return;
      }
      if (target.id === 'discard') {
        draft = structuredClone(original);
        rebuild();
        return;
      }
      if (target.id === 'backToMap') {
        $('outcome').scrollTop = 0;
        return;
      }
      if (!valid()) return;
      if (target.id === 'effect') {
        experiments();
        return;
      }
      if (d.trial !== undefined) {
        draft = options[+d.trial].state;
        rebuild();
        $('outcome').scrollTop = 0;
        return;
      }
      if (target.id === 'mobilePanel') {
        target.textContent = dialog.classList.toggle('tune') ? '查看结果' : '试调设置';
        return;
      }
      if (target.id === 'accept') {
        Study.save(draft, config);
        if (apply(draft)) dialog.close();
        else $('trialState').textContent = '参数无法应用，请检查设置。';
        return;
      }
      if (target.id === 'report') {
        stop();
        exportReport();
        return;
      }
      if (d.profile) {
        profile = d.profile;
        Object.assign(config, Study.preset(b.m.rooms, profile));
        chosen = null;
        tick = config.hours * 12;
      } else if (d.run) draft.run = +d.run;
      else if (d.doors) list('door').forEach((o) => (o.closed = d.doors === 'close'));
      else if (d.switch) {
        const [key, id] = d.switch.split('-'),
          o = Air.by(draft, +id);
        if (key === 'fan') o.on = !o.on;
        if (key === 'door') o.closed = !o.closed;
        if (key === 'bypass') b.m.u.bypass = !b.m.u.bypass;
      } else if (target.id === 'balanceSupply') {
        const msg = Study.distribute(draft, config);
        if (msg) {
          $('tuneMeter').innerHTML = `<div class="warn">${esc(msg)}</div>`;
          return;
        }
      } else return;
      rebuild();
      if (target.id === 'balanceSupply') $('eachSupply').open = true;
    };
    dialog.addEventListener('close', () => {
      stop();
      document.body.classList.remove('reviewing');
    });
    return (s) => {
      original = s;
      draft = structuredClone(s);
      config = Study.conditions(s);
      tick = config.hours * 12;
      chosen = null;
      profile = s.study ? '' : 'night';
      document.body.classList.add('reviewing');
      dialog.classList.remove('tune');
      $('mobilePanel').textContent = '试调设置';
      $('studyInputs').replaceChildren();
      rebuild();
      dialog.showModal();
      $('outcome').scrollTop = $('tuning').scrollTop = 0;
    };
  }
  return { create, core };
})();
