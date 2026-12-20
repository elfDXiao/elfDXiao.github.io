// P.27. In each size the columns are RL/LR, RC/LC, RLS/LRS, RCS/LCS.
const fitDoorMatrix = {
  W800: ['1101', '1100', '0000', '0000'],
  W700: ['1111', '1111', '1101', '1100'],
  W600: ['1111', '1111', '1111', '1111'],
  Y700: ['1101', '1100', '0000', '0000'],
  Y600: ['1111', '1111', '1101', '1100'],
  X800: ['1100', '0000', '0000', '0000'],
  X700: ['1111', '1110', '1100', '0000'],
  X600: ['1111', '1111', '1111', '1110'],
  F800: ['1100', '0000', '0000', '0000'],
}
function fitDoorAllowed(s, o) {
  const kind = { 1: 'W', 2: 'X' }[o.id[0]] || o.id[0]
  const row = fitDoorMatrix[kind + o.width]
  const col = Number(s.pos.includes('C')) + 2 * Number(s.pos.endsWith('S'))
  return row[['1216', '1116', '1115', '1014'].indexOf(s.size)][col] === '1'
}
function fitReason(key, o, s) {
  const id = o.id,
    b = s.type === 'B',
    small = s.size === '1014',
    low = s.ceiling?.endsWith('9')
  const longRail = ['GB', 'JB'].includes(s.shower_hook)
  const down = ['GP', 'EH', 'EC'].includes(s.lighting)
  const bathTap = s.tub_tap && s.tub_tap !== 'NN'
  switch (key) {
    case 'wall':
      if (!o.code || o.code === 'fullwall')
        return s.layout === '0'
          ? '仅用于局部墙面|アクセント専用'
          : '请更换底板或改为全贴|ベース変更または全面張り'
      break
    case 'bathtub':
      if (id === 'D' && s.floor === '4A') return '粉色浴缸不能配灰色地面|グレー床と併用不可'
      break
    case 'bathtub_bar':
      if (small && id === '2') return '1014 不支持缸内扶手|1014は取付不可'
      break
    case 'bath_lid_hook':
      if (id !== 'N' && s.bathtub_lid !== (id === 'B' ? '1' : '2'))
        return id === 'B' ? '仅配卷帘盖|巻フタ専用' : '仅配折叠盖|組フタ専用'
      break
    case 'door':
      if (!fitDoorAllowed(s, o)) return '尺寸或门位不符 · P.27|サイズ・位置対象外'
      if (low && o.height === 2000) return '墙高 1900，门高须 ≤ 1900|壁高1900は不可'
      break
    case 'door_towel_bar':
      if (!/^[X2]/.test(s.door)) return '仅限平开门|開き戸専用'
      break
    case 'door_frame':
    case 'trim':
      if (s.door === 'F1') return '推拉门不适用|引き戸不可'
      if (key === 'trim' && s.door_frame === 'none') return '请先选门框|額縁が必要'
      if (id === 'S96' && s.door_frame === 'S90') return '门框深度须超过98 mm|98mm不可'
      break
    case 'faucet_cover':
      if (id === 'A81' && !bathTap) return '请先选浴缸侧龙头|浴槽側水栓が必要'
      break
    case 'shower_hook':
      if (low && ['GB', 'JB'].includes(id)) return '墙高 1900，请选短杆|壁高1900は不可'
      break
    case 'mirror':
      if (id === 'AB' && (low ? !down : s.lighting === 'FB')) return '请更换照明或调整墙高|照明・壁高を変更'
      if (id === 'CA') {
        if (['BA', 'KA', 'PA', 'QA', 'RA'].includes(s.shower_hook))
          return '宽镜需滑杆或单个磁吸挂钩|スライドバーまたは磁石フック1個'
        if (b && (low || ['GC', 'JC'].includes(s.shower_hook)))
          return 'B 型宽镜不配低墙或 800 滑杆|Bは壁高1900・800L不可'
      }
      break
    case 'kirei_mirror':
      if (id === 'C' && ['NN', 'GA'].includes(s.mirror)) return '需固定式镜子|固定式ミラーのみ'
      break
    case 'vanity_shelf':
      if (id === 'A23' && ['CA', 'CD'].includes(s.mirror)) return '宽镜或大镜请选 790W|ワイド・大型は790W'
      break
    case 'storage':
      if (id !== 'NN' && (s.mirror === 'CD' || (b && s.mirror === 'CA') || s.vanity_shelf === 'A42'))
        return '镜子或790W化妆架占位|ミラー・化粧棚と干渉'
      break
    case 'supply_piping':
      if (bathTap && ['A', 'B'].includes(id)) return '双龙头需穿墙配管|水栓2台は壁貫通のみ'
      break
    case 'window_frame':
      if (o.full && small) return '1014 不可全开口|1014は全面開口不可'
      if (o.full && s.bath_lid_hook === 'B') return '请先取消卷帘盖挂钩|巻フタフック不可'
      break
    case 'beam_panel': {
      const equipment = o.side === 'B'
      if (longRail && (equipment || (small && b))) return '请先改用短滑杆或挂钩|1000L不可'
      if (equipment && b && s.mirror === 'CA') return 'B 型宽镜冲突|Bのワイドミラー不可'
      if (!equipment && small && ['E', 'G'].includes(s.fan)) return '1014 不兼容三室换气|1014の3室換気不可'
      if (down && (equipment || (small && id === 'S79'))) return '请先改用壁灯|ダウンライト不可'
      if (equipment && id.startsWith('C') && ['P', 'F', 'G'].includes(s.fan))
        return '与暖风机冲突|換気乾燥暖房機不可'
      break
    }
    case 'misc_options':
      if (id === 'IC01') {
        if (down || s.beam_panel !== 'none') return '与筒灯或包梁冲突|ダウンライト・梁対応不可'
      } else if (s.bolt_adhesive === 'S42') return '请改用普通地脚胶|速乾不可'
      if (
        (id === 'S13' && s.misc_options.some((v) => ['S12', 'S31', 'S14'].includes(v))) ||
        (['S12', 'S31', 'S14'].includes(id) && s.misc_options.includes('S13'))
      )
        return '防振橡胶与架台、垫板互斥|防振ゴムと架台・プレート併用不可'
      break
    case 'holes': {
      if (id === 'all' ? s.holes.some((x) => x !== 'all') : s.holes.includes('all'))
        return '请先取消其他加工方式|加工方法を解除'
      const fixed = {
        hook: !['PH', 'QH', 'RH', 'PA', 'QA', 'RA'].includes(s.shower_hook),
        towel: ['B', 'C'].includes(s.towel),
        rod: ['P', 'F', 'G'].includes(s.fan) || s.laundry_pipe.length,
        counter: s.counter,
        vanity: s.vanity_shelf && s.vanity_shelf !== 'none',
        basin: b,
        light: !down,
        mirror: !['NN', 'GA'].includes(s.mirror),
        storage: /^[VB]/.test(s.storage),
      }
      if (id in fixed && !fixed[id]) return '未选对应固定器具|対象器具なし'
      break
    }
  }
  if (o.price === null)
    return key === 'counter' ? '请按浴室尺寸匹配|サイズ対象外' : '当前型号不适用|タイプ対象外'
  return ''
}
