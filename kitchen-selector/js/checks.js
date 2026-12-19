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
  const split = (s) => ['pair', 'isle', 'l'].includes(s.layout);
  // A position is part of the selected item, so identical cabinets can be assigned independently.
  function positions(s, custom) {
    const multi = split(s);
    for (const key of ['floor', 'upper']) {
      custom[key] = custom[key].flatMap((o) => {
        let places;
        if (key === 'upper') {
          places = multi
            ? s.layout === 'isle'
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
      l = s.layout === 'l',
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
        flag(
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
        const dw = side === main && s.dish !== 'none' ? 450 : 0;
        const turn = corner.reduce(
          (n, o) => n + 10 * ((side === 'wet') !== (o.place === 'reverse') ? o.width : o.second),
          0,
        );
        const units = sum(floor.filter((o) => o.place === side));
        const edging = side === main ? { flat: 30, dual: 25, pair: 15, isle: 45 }[s.layout] || 0 : 0;
        const parts = [];
        if (edging) parts.push(`侧边预留 ${edging}|端部 ${edging}`);
        if (turn) parts.push(`转角 ${turn}|コーナー ${turn}`);
        if (dw) parts.push('洗碗机 450|食洗機 450');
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
          flag(
            'floor',
            `尚未列入${cn}，请补选或确认预留位置。|${ja}が未選択です。割付をご確認ください。`,
          );
        if (set.length > 1)
          flag(
            'floor',
            `已选 ${set.length} 个${cn}，套餐只列一处，请检查是否重复。|${ja}が ${set.length} 台あります。重複をご確認ください。`,
          );
      }
      if (floor.some((o) => o.img === 'sink' && o.width === 15) && !sinks.some((o) => o.type === 10))
        flag(
          'floor',
          '150 mm 刀架是开放式水槽柜的侧柜，请核对主柜。PDF 124|150 mm包丁差しはオープンタイプ横用です。PDF 124',
        );
      const bowl = { SY: 600, SA: 750, SV: 670, SK: 820, RW: 900, SD: 650, SB: 820, AE: 780, AK: 780 }[
        s.sink
      ];
      if (sinks.some((o) => o.width * 10 <= bowl))
        flag(
          'floor',
          `${s.sink} 水槽内宽 ${bowl} mm，主柜外宽未留出侧板空间，请核对开孔和相邻柜。PDF 114–115|${s.sink} 内寸 ${bowl} mm。側板や隣のキャビネットとの納まりをご確認ください。PDF 114–115`,
        );
      if (s.sinkBox === 'outlet' && sinks.some((o) => [8, 9, 10].includes(o.type)))
        error(
          'floor',
          '带插座款不能配垃圾处理器型、平开门或开放式水槽柜。请取消插座或换柜。PDF 127|コンセント付はディスポーザー・開き扉・オープンに非対応です。PDF 127',
        );
      if (cooks.some((o) => [2, 3, 5].includes(o.type)) && s.heat !== 'none')
        flag(
          'floor',
          '已选无烤架专用灶柜，请核对灶具型号，带烤架机型请换共用柜。PDF 126|グリルレス専用台です。グリル付機器には共用台をお選びください。PDF 126',
        );
      if (s.gasBox === 'rack' && cooks.some((o) => o.type <= 3))
        flag(
          'floor',
          '锅架不能放在带小物格或抽拉盒的抽屉内，请指定其他抽屉。PDF 127|ラックはツールポケット・スライドボックスのない引出しに取り付けてください。PDF 127',
        );
      if (cooks.some((o) => o.box) && ['ih2', 'ih3', 'metal'].includes(s.heat))
        flag(
          'floor',
          'IH 灶配抽拉盒，请核对是否已含专用隔板。PDF 126|IHとスライドボックスの専用仕切板をご確認ください。PDF 126',
        );
      if (
        (s.gasBox === 'slideGas' && cooks.some((o) => o.box)) ||
        (s.sinkBox === 'slideSink' && sinks.some((o) => [3, 4].includes(o.type))) ||
        (s.baseBox === 'slideBase' && floor.some((o) => o.img === 'base' && o.type === 1))
      )
        flag(
          'floor',
          '套餐升级和自定义柜均选了抽拉盒。整排配齐后按同一项抵扣，请确认数量。|プラン変更と割付のスライドボックスが重複していないかご確認ください。',
        );
      notes.push({
        step: 7,
        msg: '地柜按标称尺寸预排，安装前请确认管线、侧板和收口。|下台は呼び寸法で割付。配管、側板と納まりをご確認ください。',
      });
    }
    if (upper.length) {
      for (const side of [...Object.keys(widths), 'other']) {
        const items = upper.filter((o) => o.place === side);
        if (!items.length) continue;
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
          sum(items) + (hood || 0),
          side === 'other' ? input('other') : widths[side],
          extra,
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
        if (items.some((o) => o.img === 'auto') && side === heat && s.firePanel !== 'adjacent')
          flag(
            'upper',
            '电动升降柜若紧邻烟机，请在柜体选项中加装专用不燃板（¥11,000）。PDF 157|フード脇のオートムーブには別売の専用不燃板が必要です。PDF 157',
          );
      }
      if (upper.some((o) => o.place !== 'other')) {
        if (s.wall && s.wall !== 'none')
          flag(
            'upper',
            '套餐已含吊柜。同墙增购可能重复，占宽未含套餐柜。替换请先选「不装吊柜」，增设可改放另墙。|プランの吊戸棚は幅に未算入。交換なら「吊戸棚なし」、追加なら設置面をご確認ください。',
          );
        if (l)
          flag(
            'upper',
            'L 型吊柜转角需另留开门和避让空间，两侧占宽未扣除转角重叠。|L型吊戸棚のコーナー干渉・扉の開閉をご確認ください。',
          );
        if (['dual', 'flat'].includes(s.layout))
          flag(
            'upper',
            '对面型按台面宽度预排，请确认吊装条件，靠其他墙安装请改选「另墙」。|対面型は天板幅で仮計算。設置下地または別壁をご確認ください。',
          );
      }
    }
    const storage = extras.filter((o) => o.page >= 177);
    if (storage.length) {
      span('storage', 'storage', ['周边收纳并排', '周辺収納横並び'], sum(storage), input('storage'));
      if (!input('storage'))
        flag(
          'storage',
          '收纳独立计算，请填该排净宽。分墙或叠放时请按实际布置复核。|収納は別計算です。横並びの有効幅を入力し、別壁・上下配置は個別に確認してください。',
        );
    }
    const has = (id) => extras.some((o) => o.img === id);
    if (has('drawer') && cooks.length && cooks.every((o) => o.width === 60))
      error(
        'accessory',
        '600 mm 灶柜没有灶边抽屉，请移除同色面板或换柜。PDF 126|600 mmのコンロ台に横引出しはありません。面材を削除してください。PDF 126',
      );
    if (
      has('towel') &&
      ['T', '7', '8', 'V'].includes(s.khandle || s.handle) &&
      (sinks.some((o) => o.width === 75) ||
        (s.kg || s.grade) === '2' ||
        (s.kdoor || s.door).startsWith('CP'))
    )
      flag(
        'accessory',
        '杆式毛巾架不适用于 750 mm 水槽柜、Class 2 或 CP 门板，请核对拉手和柜宽。PDF 127|バー取手用タオル掛けは間口750 mm・Class 2・CP扉に非対応です。PDF 127',
      );
    for (const w of new Set(
      extras.filter((o) => ['divider', 'bottle'].includes(o.img)).map((o) => o.width),
    )) {
      if (
        floor.length &&
        !floor.some(
          (o) =>
            o.width === w &&
            o.img !== 'corner' &&
            !(o.img === 'sink' && [9, 10].includes(o.type)) &&
            !(o.img === 'base' && o.type === 4),
        )
      )
        flag(
          'accessory',
          `${w * 10} mm 抽屉配件未匹配到同宽抽屉柜，请核对规格。PDF 127|${w * 10} mm の小物に合う同幅の引出し台が見つかりません。PDF 127`,
        );
    }
    if ((!s.wall || s.wall === 'none') && !upper.length && ['eye', 'eyeD', 'led', 'led2'].some(has))
      flag(
        'accessory',
        '未选吊柜，请确认调料架、沥水架或灯具的安装位置和固定条件。|吊戸棚が未選択です。棚・照明の取付位置をご確認ください。',
      );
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
  window.StediaChecks = { positions, check, correction };
})();
