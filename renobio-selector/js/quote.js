function renobioFitCatalog() {
  const products = window.fitProducts
  const dims = { 1216: [1200, 1600], 1116: [1100, 1600], 1115: [1100, 1500], 1014: [1000, 1400] }
  const base = (type, size) => products.type.find((o) => o.id === type).pricesBySize[size]
  const steps = [
    ['尺寸与型号|サイズ・タイプ', 14, 22, 41],
    ['门位与地面|ドア位置・床', 22, 50],
    ['墙板|壁パネル', 23],
    ['浴缸与盖板|浴槽・フロフタ', 24, 56],
    ['顶棚与换气|天井・換気', 25, 73, 84],
    ['浴室门|ドア', 26, 27, 57, 58, 59],
    ['龙头与花洒|水栓・シャワー', 28, 29, 78, 79, 82],
    ['台面与照明|カウンター・照明', 30, 31],
    ['镜子与收纳|ミラー・収納', 31, 32, 63, 64],
    ['磁吸配件|マグネット', 33],
    ['地脚与配管|床高さ・配管', 34, 51, 52, 56, 83],
    ['扶手与门框|握りバー・額縁', 35, 59, 66],
    ['窗框|窓', 36, 61],
    ['包梁与加工|梁対応・加工', 37, 55, 85, 86],
  ].map(([name, ...pages]) => ({ name, pages }))
  function build(input = {}, extras = [], rate = 0, compare = true) {
    const plan = fitPlans.find((p) => p.id === input.plan)
    if (plan) {
      input = {
        ...plan.items,
        type: plan.type,
        size: input.planSize || plan.size,
        region: input.cold ? 'C' : 'H',
      }
      if (plan.id === 'BK93A' && input.size !== '1216') delete input.door
      extras = []
    }
    const s = {},
      groups = [],
      lines = [],
      issues = []
    let width
    // Resolve in catalog order. Only validated picks can influence later groups or totals.
    function add(step, key, title, standard, { note, options = products[key], multi = false } = {}) {
      if (standard === 'none') options = [{ id: 'none', label: '不选配|なし', price: 0 }, ...options]
      if (multi) s[key] = []
      const choices = options.map((item) => {
        if (item.id === 'none') return item
        let code = item.id
        if (key === 'wall') code = s.layout === '0' ? item.fullWallCode : item.accentCodeByBase[s.surround]
        if (key === 'holes' || (key === 'grip_bar' && code.startsWith('GR')) || code === 'IC01') code = ''
        const o = { ...item, code, price: fitPrice(key, item, s, width) }
        o.reason = fitReason(key, o, s)
        if (o.reason) o.code = ''
        return o
      })
      if (key === 'door') choices.sort((a, b) => Number(!!a.reason) - Number(!!b.reason))
      const allowed = choices.filter((o) => !o.reason)
      let pick
      if (multi) {
        const ids = Array.isArray(input[key]) ? input[key] : []
        for (const id of ids) {
          const o = allowed.find((v) => v.id === id)
          if (o && !s[key].includes(id) && !fitReason(key, o, s)) s[key].push(id)
        }
        for (const o of allowed) o.reason = fitReason(key, o, s)
        pick = { id: s[key].join(',') }
      } else {
        pick =
          allowed.find((o) => o.id === input[key]) || allowed.find((o) => o.id === standard) || allowed[0]
        s[key] = pick.id
      }
      groups.push({ step, key, title, note, options: choices, multi, pick, standard: multi ? '' : standard })
      if (['type', 'size'].includes(key)) return
      for (const item of multi ? allowed.filter((o) => s[key].includes(o.id)) : [pick]) {
        if (item.id === 'none') continue
        lines.push({ step, key, title, label: item.label, code: item.code, price: item.price, item })
      }
    }
    add(0, 'size', '浴室内尺寸 · 深 × 宽|浴室内寸法 D × W', '1216')
    add(0, 'type', '标准配置 · 未税日元|標準仕様・税抜', 'N', {
      note: '照片均为1216代表图。|写真は1216サイズの参考例です。',
    })
    add(0, 'region', '使用地区|地域区分', 'H')
    const n = s.type === 'N',
      b = s.type === 'B',
      c = s.type === 'C',
      large = s.size.endsWith('16')
    const drawing = 42 + 2 * products.size.findIndex((o) => o.id === s.size) + Number(b)
    const activeSteps = steps.map((step, i) =>
      i === 0 ? { ...step, pages: [...step.pages, drawing] } : step,
    )
    add(1, 'pos', '门的位置|ドア位置', 'RL', {
      note: '按平面图选择。移位 100 mm 会限制可用门宽，详见第 6 步。|平面図で選択。100mm移動で対応ドア幅が変わります。',
    })
    add(1, 'floor', '地面与同色裙板|床・同色エプロン', '4E')
    add(2, 'layout', '铺贴方式|張り方', '0', {
      note: '局部铺贴先定底板，再选强调墙。墙板差价在花色上计一次。|ベースを先に選び、差額は柄に一括計上。',
    })
    const accent = s.layout !== '0'
    if (accent)
      add(2, 'surround', '周边底板|ベースパネル', 'LE301', {
        options: products.wall.filter((o) => ['LE301', 'HN301', 'HN986'].includes(o.id)),
      })
    add(
      2,
      'wall',
      accent ? '强调墙花色与组合代码|アクセント・組合せ記号' : '全墙花色|全面張り柄',
      accent ? 'HN642' : 'LE301',
    )
    add(3, 'bathtub', 'FRP 浴缸|FRP浴槽', 'A')
    add(3, 'bathtub_drain', '排水栓|排水栓', '1')
    add(3, 'bathtub_bar', '浴缸内扶手|浴槽内握りバー', 'N')
    add(3, 'bathtub_lid', '浴缸盖|フロフタ', '1')
    add(3, 'bath_lid_hook', '缸盖挂钩|フロフタフック', 'N')
    add(4, 'ceiling', '顶棚与墙高|天井・壁高', 'E0', {
      note: '顶高 1905 / 1925 对应墙高 1900 mm，会限制门高、滑杆和镜子。|天井高1905・1925は壁高1900。ドア・バー・ミラーに制限あり。',
    })
    add(4, 'fan', '换气设备|換気設備', 'N', {
      note: '未选机组时请确认现场有机械排风。|機器なしの場合も強制排気方式を確認。',
    })
    const dryer = ['P', 'F', 'G'].includes(s.fan)
    add(4, 'laundry_pipe', '加购晾衣杆|追加ランドリーパイプ', '', {
      multi: true,
      note: dryer ? '所选暖风机已含一根，下方为额外加购。|暖房機に1本付属。追加分のみ選択。' : '',
    })
    const standardDoor = products.door.find(
      (o) => fitDoorAllowed(s, o) && (!s.ceiling.endsWith('9') || o.height <= 1900),
    )
    add(5, 'door', '门型与规格|ドア仕様', standardDoor.id, {
      note:
        s.size +
        ' · ' +
        s.pos +
        ' · ' +
        (s.ceiling.endsWith('9') ? 1900 : 2000) +
        ' mm · 门槛高差与门宽 × 高见各选项|段差と幅 × 高さを確認してください。',
    })
    width = products.door.find((o) => o.id === s.door).width
    add(5, 'door_towel_bar', '加购门外毛巾杆|ドア外タオル掛', '', { multi: true })
    add(6, 'faucet', '洗浴区龙头|洗い場側・兼用水栓', n ? 'QM' : b ? 'SS' : 'SP')
    if (n)
      add(6, 'tub_tap', '浴缸侧龙头|浴槽側水栓', 'NN', {
        note: '热水器无自动注水、补热水和补冷水功能时，需选浴缸侧龙头。|湯張り・足し湯・差し水機能がない場合は浴槽側水栓が必要。',
      })
    add(6, 'faucet_cover', '隔热罩 · 可多选|取付脚断熱カバー', '', { multi: true })
    add(6, 'shower_head', '花洒|シャワーヘッド', n ? 'PF' : 'KH')
    add(6, 'shower_hook', '花洒架与滑杆|シャワーフック', n ? 'GB' : 'KA')
    if (n || s.type === 'T') add(7, 'counter', '置物台|カウンター', large ? 'M1' : 'U1')
    if (b) add(7, 'washbasin', '洗面盆|洗面器', 'B')
    add(7, 'lighting', '灯具|照明', n ? 'FB' : 'CB')
    add(8, 'mirror', '镜子|ミラー', n ? 'AA' : c ? 'NN' : 'BB')
    add(8, 'kirei_mirror', '洁净镜涂层|キレイ鏡', 'N')
    if (b) add(8, 'vanity_shelf', '亚克力化妆架|アクリル化粧棚', 'none')
    add(8, 'storage', '收纳架|収納棚', n ? 'V3' : c ? 'NN' : 'B2')
    add(8, 'towel', '毛巾杆|タオル掛', 'B')
    add(9, 'magnet_items', '额外磁吸配件 · 可多选|追加マグネットアイテム', '', {
      multi: true,
      note: '独立加购，每项一件，不替换前面已选的配件。|各1個追加。標準部材の変更なし。',
    })
    add(10, 'floor_height', '地面高度|床高さ', 'L')
    add(10, 'bolt_adhesive', '地脚胶|ボルト脚用接着剤', 'S26')
    add(10, 'supply_piping', '冷热水配管|給水給湯配管', b || (n && s.tub_tap !== 'NN') ? 'J' : 'A')
    add(10, 'oidaki', '循环加热预留|追いだき加工', 'none', {
      note: '仅支持强制循环，需随浴室一同订购。|強制循環式のみ。本体と同時発注。',
    })
    add(11, 'grip_bar', '扶手及后装加固件 · 可多选|握りバー・後付補強金具', '', {
      multi: true,
      note: '后装加固件单独订购，面板背后须留出至少 30 mm。|後付補強金具は別手配、壁裏空間30mm以上。',
    })
    add(11, 'door_frame', '门框|ドア額縁', 'none')
    add(11, 'trim', '门框附件|化粧枠・下枠', '', { multi: true })
    add(12, 'window_frame', '窗框套件|窓額縁セット', 'none', {
      note: '各窗框套件含开口加固件 ¥5,900。自备窗框时可单选 F11。|補強材5,900円込み。額縁別手配の場合はF11。',
    })
    add(12, 'adapter', '原窗附件|既設窓アタッチメント', 'none')
    add(13, 'beam_panel', '工厂包梁或现场裁切套件|工場梁型加工・梁パネルキット', 'none', {
      note: 'B 为设备墙，C 为浴缸墙。请对照原页确认梁的尺寸与安装位置。|B面は器具側、C面は浴槽側。寸法と位置は資料編参照。',
    })
    add(13, 'misc_options', '地脚与检修口 · 可多选|脚部・点検口', '', { multi: true })
    add(13, 'holes', '墙面开孔变更 · 可多选|工場壁穴加工の変更', '', {
      multi: true,
      note: '不选则按第 37 页标准开孔。|未選択時は標準加工。',
    })
    if (['P', 'F', 'G'].includes(s.fan))
      issues.push(
        '所选换气干燥暖风机为日本 AC 100 V 规格，不可直接接入 220 V。下单前请供应商与有资质的电气施工方确认现场电源及报价包含范围。|選択した換気乾燥暖房機は日本仕様 AC 100 V です。220 V へ直接接続しないでください。発注前に販売店・有資格電気工事業者へ現場電源と見積範囲をご確認ください。',
      )
    const [depth, w] = dims[s.size]
    const footprint = depth + (['J', 'P'].includes(s.supply_piping) ? 95 : 80) + ' × ' + (w + 70) + ' mm'
    const fitNote =
      '安装净空（深 × 宽）至少 ' +
      footprint +
      '，另预留门部空间。详见 P.' +
      drawing +
      '。|据付必要寸法（D × W）' +
      footprint +
      '、ドア部別途。P.' +
      drawing
    groups[0].note = fitNote
    issues.push(fitNote)
    if (n && s.tub_tap === 'NN')
      issues.push(
        '请确认热水器支持自动注水及补水，否则在第 7 步增选浴缸龙头。|給湯機能に応じて浴槽側水栓を追加してください。',
      )
    if (s.shower_head === 'ME')
      issues.push('低水压花洒仅适用流动水压低于 0.15 MPa。|低水圧用は流動時0.15MPa未満のみ。')
    if (s.mirror === 'CA' && s.grip_bar.length)
      issues.push('宽镜所在的 B 面不可安装扶手。|ワイドミラーのB面に握りバー取付不可。')
    if (s.beam_panel !== 'none')
      issues.push('包梁会影响器具和检修口位置，部分墙孔需现场加工。|梁対応時は器具位置・現場穴加工を確認。')
    if (plan && plan.size !== s.size)
      issues.push(
        plan.id +
          ' · 图片为 ' +
          plan.size +
          '，清单已匹配 ' +
          s.size +
          '。|写真は' +
          plan.size +
          '、明細は' +
          s.size +
          '仕様。',
      )
    for (const line of lines) {
      const part = fitPart(line.key, line.item, s, width)
      if (part) {
        line.manufacturerPart = part
        line.code = [line.code, part].filter(Boolean).join(' · ')
      }
      delete line.item
    }
    lines.push(...extras)
    const model = (b ? 'BLKS' : 'BKS') + '-' + s.size + 'LB' + s.type + '-B+' + s.region + s.pos
    const basic = base(s.type, s.size),
      opt = lines.reduce((sum, l) => sum + l.price, 0),
      total = basic + opt
    const inc = Math.round(total * 1.1),
      rmb = Number.isFinite(rate) && rate > 0 ? Math.round(inc * rate * 0.8) : null
    if (plan && compare) {
      const sizes = products.size.map(({ id }) => {
        const amount =
          id === s.size
            ? total
            : build({ plan: plan.id, planSize: id, cold: s.region === 'C' }, [], 0, false).total
        return { id, label: id, code: '¥' + amount.toLocaleString('en-US'), price: 0 }
      })
      groups.push({
        step: 0,
        key: 'planSize',
        title: '方案尺寸|プランサイズ',
        note: '尺寸下方为整套未税总价。实景图标价对应原样板尺寸。|写真の金額は掲載サイズ、合計は選択サイズ。',
        options: sizes,
        pick: { id: s.size },
      })
    }
    return { sel: s, groups, steps: activeSteps, lines, issues, model, basic, opt, total, inc, rmb, plan }
  }
  return {
    brand: 'LIXIL',
    series: 'Renobio Fit',
    edition: '2026.08',
    plans: fitPlans,
    dims,
    steps,
    base,
    build,
  }
}
