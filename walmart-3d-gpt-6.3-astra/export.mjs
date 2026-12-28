import { readFileSync, writeFileSync } from 'node:fs'
const read = (path) => readFileSync(path, 'utf8')
let html = read('dist/index.html')
const code = read('dist' + html.match(/<script[^>]+src="([^"]+)"/)[1])
const css = read('dist' + html.match(/<link rel="stylesheet"[^>]+href="([^"]+)"/)[1]).replace(
  /url\((\/assets\/[^)]+\.woff2)\)/g,
  (_, file) => 'url(data:font/woff2;base64,' + readFileSync('dist' + file).toString('base64') + ')',
)
const notices =
  ['three', 'lucide', '@fontsource-variable/dm-sans']
    .map((pkg) => pkg + '\n' + read('node_modules/' + pkg + '/LICENSE'))
    .join('\n\n') +
  '\n\nMicrosoft Rocketbox\n' +
  read('assets/people/LICENSE')
html = html
  .replace(
    /<script[^>]+src=[^>]+><\/script>/,
    () => '<script type="module">' + code.replaceAll('</script', '<\\/script') + '</script>',
  )
  .replace(/<link rel="stylesheet"[^>]+>/, () => '<style>' + css + '</style>')
  .replace('</html>', () => '<!--\n' + notices.replaceAll('--', '- -') + '\n-->\n</html>')
if (/\b(src|href)="\/assets\//.test(html) || html.includes('url(/assets/'))
  throw Error('Asset was not embedded')
writeFileSync('Sanford.html', html)
