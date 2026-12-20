// Dimensions in the price tables are centimetres. All checks and user measurements are in mm.
(() => {
  'use strict';
  const locations = {
    main: '主墙|メイン',
    wet: '水槽侧|シンク側',
    hot: '灶侧|コンロ側',
    other: '另墙|別の壁',
    normal: '水槽侧 900 / 灶侧 750|シンク側 900 / コンロ側 750',
    reverse: '水槽侧 750 / 灶侧 900|シンク側 750 / コンロ側 900',
  };
  const split = (s) => Boolean(s.leg);
  // A position is part of the selected item, so identical cabinets can be assigned independently.
  function positions(s, custom) {
    const multi = split(s);
    for (const key of ['floor', 'upper']) {
      custom[key] = custom[key].flatMap((o) => {
        let places;
        if (key === 'upper') {
          places =
            o.img === 'cornerWall'
              ? ['wet', 'hot']
              : multi
                ? ['pairisland', 'pairflat', 'flatl'].includes(s.layout)
                  ? ['hot', 'other']
                  : ['hot', 'wet', 'other']
                : ['main', 'other'];
        } else if (o.img === 'corner') {
          places = o.second === 75 ? ['normal', 'reverse'] : ['normal'];
        } else if (!multi) places = ['main'];
        else if (o.img === 'base') places = ['wet', 'hot'];
        else places = [o.img === 'sink' ? 'wet' : 'hot'];
        return places.map((place, i) => ({
          ...o,
          place,
          family: o.id,
          id: i ? o.id + '@' + place : o.id,
          location: places.length > 1 || (multi && o.img !== 'corner') ? locations[place] : '',
        }));
      });
    }
  }
  function check(s, chosen, notes) {
    const { floor, upper, extras } = chosen;
    const multi = split(s),
      l = ['l', 'flatl'].includes(s.layout),
      main = multi ? 'wet' : 'main',
      heat = multi ? 'hot' : 'main',
      widths = { [main]: Number(s.width) * 10 };
    if (multi) widths.hot = l ? Number(s.leg) * 10 : 1800;
    const spans = [],
      measures = s.measures || {};
    const input = (key) => (/^[1-9]\d{0,5}$/.test(measures[key]) ? Number(measures[key]) : null);
    const flag = (area, msg, level = 'review') =>
      notes.push({ area, level, step: ['accessory', 'storage'].includes(area) ? 8 : 7, msg });
    const error = (area, msg) => flag(area, msg, 'error');
    const name = (area, side) => {
      const [cn, ja] = side === 'main' ? ['', ''] : locations[side].split('|');
      return area === 'floor' ? [cn + '地柜', ja + '下台'] : [cn + '吊柜', ja + '吊戸棚'];
    };
    function span(area, side, labels, used, limit, extra = '', uncertain = false) {
      const [cn, ja] = labels;
      const diff = limit === null ? null : limit - used;
      const sum = limit === null ? used + ' mm' : used + ' / ' + limit + ' mm';
      const suffix =
        area === 'floor'
          ? ['请缩小或移除柜体。', 'キャビネットの幅・数量を変更してください。']
          : area === 'upper'
            ? ['请减小吊柜宽度或改放另墙。', '吊戸棚の幅か設置面を変更してください。']
            : ['请缩小柜宽或减少数量。', '収納の幅か数量を変更してください。'];
      const status =
        diff === null
          ? '缺净宽|寸法未入力'
          : diff < 0
            ? `超出 ${-diff} mm|${-diff} mm 超過`
            : diff === 0
              ? '已排满|残り 0 mm'
              : `余 ${diff} mm|残り ${diff} mm`;
      spans.push({ area, side, label: labels.join('|'), used, limit, diff, extra, status, uncertain });
      if (diff !== null && diff < 0)
        error(
          area,
          `${cn}已占 ${sum}，超出 ${-diff} mm。${suffix[0]}|${ja} ${sum}、${-diff} mm 超過。${suffix[1]}`,
        );
      else if (area === 'floor' && diff > 0)
        error(
          area,
          `${cn}还余 ${diff} mm。请补齐柜体或确认封板、收口和预留位置。|${ja}は残り ${diff} mm。割付・化粧板・余白をご確認ください。`,
        );
    }
    const sum = (items) => items.reduce((n, o) => n + o.width * 10, 0);
    const sinks = floor.filter((o) => o.img === 'sink' && o.width > 15);
    const cooks = floor.filter((o) => o.img === 'cooktop' && o.width > 15);
    if (floor.length) {
      const corner = floor.filter((o) => o.img === 'corner');
      for (const side of Object.keys(widths)) {
        const dw = side === main && s.dish !== 'none' ? (s.dish.includes('60') ? 600 : 450) : 0;
        const turn = corner.reduce(
          (n, o) => n + 10 * ((side === 'wet') !== (o.place === 'reverse') ? o.width : o.second),
          0,
        );
        const units = sum(floor.filter((o) => o.place === side));
        const edging = side === main ? window.CentroEdge(s) : 0;
        const parts = [];
        if (edging) parts.push(`侧边预留 ${edging}|端部 ${edging}`);
        if (turn) parts.push(`转角 ${turn}|コーナー ${turn}`);
        if (dw) parts.push(`洗碗机 ${dw}|食洗機 ${dw}`);
        const extra = parts.length
          ? [0, 1]
              .map((i) => [units, ...parts.map((v) => v.split('|')[i])].join(' + ') + ' mm')
              .join('|')
          : '';
        span('floor', side, name('floor', side), units + turn + dw + edging, widths[side], extra);
      }
      for (const [set, cn, ja] of [
        [sinks, '水槽主柜', 'シンク台'],
        [cooks, '灶具主柜', 'コンロ台'],
        ...(l ? [[corner, '转角柜', 'コーナー']] : []),
      ]) {
        if (!set.length)
          error(
            'floor',
            `尚未列入${cn}，请补选或确认预留位置。|${ja}が未選択です。割付をご確認ください。`,
          );
        if (set.length > 1)
          error(
            'floor',
            `已选 ${set.length} 个${cn}，套餐只列一处，请检查是否重复。|${ja}が ${set.length} 台あります。重複をご確認ください。`,
          );
      }

      if (sinks.some((o) => o.width < (s.plan === 'jl' || s.plan === 'js' ? 105 : 90)))
        error(
          'floor',
          '水槽柜过窄，900 mm 宽槽需 1050 mm 柜，其他水槽至少 900 mm。|シンクキャビネットの間口不足です。',
        );
      if (cooks.some((o) => o.width === 60) && s.heat[5] === '7')
        error('floor', '750 mm 灶具与 600 mm 灶柜不匹配。|75 cm機器には75 cm以上の下台を選択。');
      if ((s.khandle || s.handle) === 'N' && floor.some((o) => o.width === 15))
        error('floor', '150 mm 窄柜不支持电动无拉手。|15cmの下台はサーボ非対応。');
      notes.push({
        step: 7,
        msg: '地柜按标称尺寸预排，安装前请确认管线、侧板和收口。|下台は呼び寸法で割付。配管、側板と納まりをご確認ください。',
      });
    }
    if (upper.length) {
      const corners = upper.filter((o) => o.img === 'cornerWall');
      if (corners.length > 1)
        error('upper', 'L 型仅有一处转角，请移除重复的转角吊柜。|コーナー用は1台までです。');
      for (const side of [...Object.keys(widths), 'other']) {
        const items = upper.filter((o) => o.place === side);
        const turn = side === 'other' ? 0 : corners.filter((o) => o.place !== side).length * 600;
        if (!items.length && !turn) continue;
        const hood = side !== heat ? 0 : s.hood === 'none' ? input('hood') : 900;
        const pack = side !== 'other' && s.wall && s.wall !== 'none';
        const extra =
          hood === null
            ? '未计自备烟机|支給フード別途'
            : hood
              ? `含烟机 ${hood} mm|フード ${hood} mm 込`
              : '';
        span(
          'upper',
          side,
          name('upper', side),
          sum(items) + turn + (hood || 0),
          side === 'other' ? input('other') : widths[side],
          turn
            ? [0, 1]
                .map((i) =>
                  [extra.split('|')[i] || '', ['转角 600 mm', 'コーナー 600 mm'][i]]
                    .filter(Boolean)
                    .join(' + '),
                )
                .join('|')
            : extra,
          !!pack || hood === null,
        );
        if (hood === null)
          flag(
            'upper',
            '请填写自备烟机的实际占宽，当前仅统计吊柜。|支給フードの幅を入力してください。吊戸棚のみ集計中です。',
          );
        if (side === 'other' && !input('other'))
          flag(
            'upper',
            '另墙净宽请填写扣除窗洞和障碍物后的可用宽度。|窓や障害物を除く別壁の有効幅を入力してください。',
          );
        if (new Set(items.map((o) => o.height).filter(Boolean)).size > 1)
          flag(
            'upper',
            '同侧吊柜高度不一致，请确认是否需要错层安装。|同じ面の吊戸棚の高さが異なります。取付位置をご確認ください。',
          );
        if (items.some((o) => o.auto) && side === heat && s.firePanel !== 'adjacent')
          flag(
            'upper',
            '电动升降柜若紧邻烟机，请在柜体选项中加装专用不燃板（¥10,000）。PDF 169|フード脇のオートムーブには別売の専用不燃板が必要です。PDF 169',
          );
      }
      if (upper.some((o) => o.place !== 'other')) {
        if (s.wall && s.wall !== 'none')
          error(
            'upper',
            '套餐已含吊柜。同墙增购可能重复，占宽未含套餐柜。替换请先选「不装吊柜」，增设可改放另墙。|プランの吊戸棚は幅に未算入。交換なら「吊戸棚なし」、追加なら設置面をご確認ください。',
          );
        if (l && !corners.length)
          flag(
            'upper',
            'L 型吊柜转角需另留开门和避让空间，两侧占宽未扣除转角重叠。|L型吊戸棚のコーナー干渉・扉の開閉をご確認ください。',
          );
        if (['dual', 'dualisland', 'flat', 'island'].includes(s.layout))
          flag(
            'upper',
            '对面型按台面宽度预排，请确认吊装条件，靠其他墙安装请改选「另墙」。|対面型は天板幅で仮計算。設置下地または別壁をご確認ください。',
          );
      }
    }
    const storage = extras.filter((o) => o.storage);
    if (storage.length) {
      span('storage', 'storage', ['周边收纳并排', '周辺収納横並び'], sum(storage), input('storage'));
      if (!input('storage'))
        flag(
          'storage',
          '收纳独立计算，请填该排净宽。分墙或叠放时请按实际布置复核。|収納は別計算です。横並びの有効幅を入力し、別壁・上下配置は個別に確認してください。',
        );
    }
    const has = (id) => extras.some((o) => o.img === id);

    if (
      has('rice') &&
      floor.length &&
      !floor.some((o) => o.width >= 45 && o.width <= 65 && o.img === 'base')
    )
      flag('accessory', '米箱请匹配 450–650 mm 地柜。|ライザーは45〜65 cmの下台用です。');
    if (has('light') && !upper.length && s.wall !== 'pack')
      flag('accessory', '已选柜下灯，请确认吊柜位置。|照明の取付位置をご確認ください。');
    return spans;
  }
  // Only suggest a catalogue variant of the same type. Never move equipment to make a run fit.
  function correction(m, b) {
    if (b.uncertain || !(b.diff < 0) || !['floor', 'upper'].includes(b.area)) return;
    const items = m.chosen[b.area];
    for (let index = 0; index < items.length; index++) {
      const o = items[index];
      if (o.place !== b.side || (b.area === 'floor' && o.img !== 'base')) continue;
      const option = m.custom[b.area].find(
        (v) =>
          v.place === o.place &&
          v.img === o.img &&
          v.type === o.type &&
          v.name === o.name &&
          v.height === o.height &&
          v.detail.endsWith('LED') === o.detail.endsWith('LED') &&
          v.width * 10 === o.width * 10 + b.diff,
      );
      if (option) return { index, option, original: o };
    }
  }
  window.CentroChecks = { positions, check, correction };
})();
