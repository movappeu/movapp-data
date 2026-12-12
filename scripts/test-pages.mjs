import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const site = 'dist/pages'
const assets = new Set()

function checkDirectory(directory) {
    const index = readFileSync(join(site, directory, 'index.html'), 'utf8')
    for (const entry of readdirSync(join('data', directory), { withFileTypes: true })) {
        const path = join(directory, entry.name)
        const href = encodeURIComponent(entry.name) + (entry.isDirectory() ? '/' : '')
        assert(index.includes(`href="${href}"`), `Missing link to ${path}`)
        if (entry.isDirectory()) {
            checkDirectory(path)
            continue
        }

        const bytes = readFileSync(join('data', path))
        assert(bytes.equals(readFileSync(join(site, path))), `Changed file: ${path}`)
        if (path.endsWith('.json')) {
            for (const match of bytes.toString().matchAll(/https:\/\/data\.movapp\.eu\/[^"\s]+/g)) {
                assets.add(decodeURIComponent(new URL(match[0]).pathname))
            }
        }
    }
}

checkDirectory('')
for (const path of assets) {
    assert(statSync(join(site, path)).isFile(), `Missing asset: ${path}`)
}
console.log(`Verified the published files, directory links and ${assets.size} data.movapp.eu assets.`)

// Reject redirects so a preview cannot pass by fetching files from the old host.
async function checkResponse(path, type, range = false) {
    const url = new URL(path, process.argv[2])
    const headers = { Origin: 'https://www.movapp.cz' }
    if (range) headers.Range = 'bytes=0-1'
    const response = await fetch(url, { headers, redirect: 'error', signal: AbortSignal.timeout(15000) })
    assert.equal(response.status, range ? 206 : 200, url.href)
    assert.equal(response.headers.get('content-type')?.split(';')[0], type, url.href)
    assert.equal(response.headers.get('access-control-allow-origin'), '*', url.href)
    const expected = readFileSync(join(site, path))
    if (range) assert.equal(response.headers.get('content-range'), `bytes 0-1/${expected.length}`, url.href)
    const actual = Buffer.from(await response.arrayBuffer())
    assert(actual.equals(range ? expected.subarray(0, 2) : expected), `Unexpected content at ${url}`)
    console.log(`Verified ${url}`)
}

if (process.argv[2]) {
    assert(process.argv[2].endsWith('/'), 'End the site URL with /')
    await checkResponse('team.v1.json', 'application/json')
    await checkResponse('uk-cs-dictionary.json', 'application/json')
    await checkResponse('stories/metadata.json', 'application/json')
    await checkResponse('images/team/large-team-photo.jpg', 'image/jpeg')
    await checkResponse('bilingual-reading/cervena-karkulka-uk.mp3', 'audio/mpeg', true)
}
