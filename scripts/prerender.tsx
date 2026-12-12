import { renderToString } from 'react-dom/server'

import { readFile, writeFile } from 'node:fs/promises'

import App from '../src/App'

const file = new URL('../dist/index.html', import.meta.url)
const template = await readFile(file, 'utf8')
const root = '<div id="root"></div>'
if (!template.includes(root)) throw new Error('Missing empty React root in the built index.html')

// React includes image preload links with the server-rendered markup.
const html = renderToString(<App />)
await writeFile(
  file,
  template.replace(root, () => `<div id="root">${html}</div>`),
)
