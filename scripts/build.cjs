'use strict'

const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const { createHash } = require('node:crypto')

const root = path.resolve(__dirname, '..')
const text = name => fs.readFileSync(path.join(root, name), 'utf8')
const target = path.join(root, '番茄小园.html')

// The runtime uses classic browser scripts. Keep shared helpers before the views.
const scripts = ['timer', 'utils', 'flora', 'habits', 'stats', 'logic', 'home']
const styles = ['base', 'habits', 'stats', 'other', 'minimal']
const js = scripts.map(name => text(`src/js/${name}.js`)).join('\n;\n')
new vm.Script(js, { filename: 'garden.js' })

const credits = `<!--
番茄小园 • 使用和改写自 https://github.com/pythontryer/tomatoClock
计时、日期及专注记录逻辑源于 tomatoClock/src，界面与植物动画为本地独立版本。
${text('LICENSE.tomatoClock')}
-->`

function fill(source, marker, value) {
  const parts = source.split(marker)
  if (parts.length !== 2) throw new Error(`预期存在一个占位符 ${marker}`)
  return parts.join(value)
}

const atlas = fs.readFileSync(path.join(root, 'src/assets/plants.png'))
const css = styles.map(name => text(`src/css/${name}.css`)).join('\n')
let html = fill(text('src/template.html'), '<!--CREDITS-->', credits)
html = fill(html, '/*CSS*/', fill(css, 'SPRITES', atlas.toString('base64')))
html = fill(html, '/*JS*/', js)

if (process.argv.includes('--check')) {
  if (!fs.existsSync(target) || !fs.readFileSync(target).equals(Buffer.from(html))) {
    throw new Error('成品与源代码不一致。请运行 node scripts/build.cjs 更新成品。')
  }
} else {
  fs.writeFileSync(target, html)
}

console.log(createHash('sha256').update(html).digest('hex'), path.basename(target))
