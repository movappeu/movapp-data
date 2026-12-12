import { copyFileSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const output = 'dist/pages'

function escapeHtml(text) {
    return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

// Vercel lists directories automatically. Relative links also work on the Pages preview URL.
function publish(directory) {
    const destination = join(output, directory)
    mkdirSync(destination, { recursive: true })
    const links = directory ? ['<li><a href="../">../</a></li>'] : []

    for (const entry of readdirSync(join('data', directory), { withFileTypes: true })) {
        const path = join(directory, entry.name)
        if (entry.isDirectory()) {
            publish(path)
        } else if (entry.isFile()) {
            copyFileSync(join('data', path), join(output, path))
        } else {
            throw new Error(`Unsupported entry in data: ${path}`)
        }
        const suffix = entry.isDirectory() ? '/' : ''
        links.push(`<li><a href="${encodeURIComponent(entry.name)}${suffix}">${escapeHtml(entry.name)}${suffix}</a></li>`)
    }

    const title = 'Index of /' + escapeHtml(directory)
    const html = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>
body { max-width: 60rem; margin: 3rem auto; padding: 0 1rem; font: 1rem/1.8 system-ui; overflow-wrap: anywhere }
ul { padding: 0; list-style: none }
a { color: #1558ae }
</style>
<h1>${title}</h1>
<ul id="files">
${links.join('\n')}
</ul>
</html>
`
    writeFileSync(join(destination, 'index.html'), html, { flag: 'wx' })
}

rmSync(output, { recursive: true, force: true })
publish('')
