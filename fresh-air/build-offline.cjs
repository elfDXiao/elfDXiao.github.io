// Run with Node to rebuild the standalone file from the local site assets.
const fs = require('node:fs');
const path = require('node:path');
const read = (rel) => fs.readFileSync(path.resolve(__dirname, rel.split('?')[0]), 'utf8');
const output = path.resolve(__dirname, '../../output/全热交换新风仿真-V1.1.html');
let page = read('index.html')
  .replace(/<link rel="icon".*?>/, '<link rel="icon" href="data:,">')
  .replace(/<script src="\.\.\/js\/wow-char\.js".*?<\/script>/, '')
  .replace(/<a href="\.\.\/lab\.html".*?<\/a>/, '<span class="back">地精实验室 · 离线版</span>');
const vars = new Map();
page = page.replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, rel) => {
  const css = read(rel).replace(/url\(['"]?(\.\.\/[^)'"]+)['"]?\)/g, (_, src) => {
    if (src.includes('worldmap')) return 'none';
    const file = path.resolve(__dirname, path.dirname(rel), src);
    const font = file.endsWith('.woff2');
    const data =
      'url(data:' +
      (font ? 'font/woff2' : 'image/jpeg') +
      ';base64,' +
      fs.readFileSync(file).toString('base64') +
      ')';
    if (font) return data;
    const name = '--offline-' + path.parse(file).name;
    vars.set(name, data);
    return 'var(' + name + ')';
  });
  return '<style>' + css + '</style>';
});
page = page.replace(
  '</head>',
  '<style>:root{' + Array.from(vars, ([k, v]) => k + ':' + v + ';').join('') + '}</style></head>',
);
page = page.replace(
  /<script src="([^"]+)"><\/script>/g,
  (_, rel) => '<script>\n' + read(rel).replace(/<\/script/gi, '<\\/script') + '\n</script>',
);
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, page);
// Preserve the existing local shortcut used by the original standalone release.
fs.writeFileSync(path.join(path.dirname(output), '全热交换新风仿真-V1.0.html'), page);
console.log(output);
