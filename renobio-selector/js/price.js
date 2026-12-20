// P.16–21. Keep only departures from the standard specification.
// The catalog substitutes the standard folding door below 1216 on BK93A.
const fitPlans = [
  [
    'BK93A',
    'N',
    '1216',
    16,
    1071040,
    {
      floor: '4A',
      layout: '1',
      wall: 'HN985',
      surround: 'HN986',
      bathtub_drain: '3',
      bathtub_bar: '2',
      door: 'X1',
      counter: 'M2',
      lighting: 'GP',
      mirror: 'CA',
      storage: 'V2',
      towel: 'C',
      oidaki: '1C',
    },
  ],
  [
    'BK94A',
    'N',
    '1216',
    17,
    952540,
    {
      floor: '4C',
      layout: '1',
      wall: 'HN662',
      surround: 'HN301',
      bathtub: 'B',
      bathtub_drain: '3',
      storage: 'HT',
      towel: 'V',
      oidaki: '1C',
    },
  ],
  ['BK95A', 'T', '1216', 18, 826500, { pos: 'RC', wall: 'HN987' }],
  ['BK96A', 'T', '1216', 19, 786640, { layout: '1', wall: 'HN951', bathtub: 'D', storage: 'HD', towel: 'V' }],
  ['BK97A', 'C', '1014', 20, 694100, { layout: '1', wall: 'HT615' }],
  [
    'BK98A',
    'B',
    '1116',
    21,
    955300,
    {
      floor: '4A',
      layout: '1',
      wall: 'HT614',
      shower_head: 'PF',
      shower_hook: 'GB',
      lighting: 'EH',
      mirror: 'CA',
      storage: 'NN',
      vanity_shelf: 'A42',
    },
  ],
].map(([id, type, size, page, total, items]) => ({ id, type, size, page, total, cold: total + 5000, items }))

// null is an unavailable combination, never a free option.
function fitPrice(key, o, s, width) {
  if (key === 'size' || key === 'type' || key === 'layout') return 0
  if (key === 'wall')
    return s.layout === '0' ? (o.id === 'LE301' ? 0 : 70000) : s.surround === 'LE301' ? 10000 : 70000
  if (key === 'supply_piping' && s.tub_tap && s.tub_tap !== 'NN') return { J: 0, P: 118000 }[o.id] ?? null
  if (key === 'beam_panel' && o.id === 'S80' && s.size === '1014') return 33500
  if (o.pricesByDoorWidth) return o.pricesByDoorWidth[width]
  if (o.pricesBySize) return o.pricesBySize[s.size]
  if (o.coldPriceByType && s.region === 'C') return o.coldPriceByType[s.type]
  if (o.priceByType) return o.priceByType[s.type]
  return o.price
}

// P.79. Hose length and shower elbow change with the basin and stop switch.
function fitPart(key, o, s, width) {
  if (o.parts) {
    const tap = o.parts[Number(s.region === 'C')]
    if (key === 'tub_tap') return tap
    return tap + ' / ' + (['QF', 'SF', 'QH'].includes(s.shower_head) ? 'A-10314-PU' : 'A-1859-3-PU')
  }
  if (key === 'shower_head')
    return (
      o.part +
      (s.type === 'B' ? '' : '(1.6)') +
      '-PU' +
      (['PF', 'QF', 'RF', 'SF'].includes(o.id) ? '/FW1' : '')
    )
  if (o.part && typeof o.part === 'object') return o.part[key === 'door_towel_bar' ? width : s.size]
  return o.part
}
