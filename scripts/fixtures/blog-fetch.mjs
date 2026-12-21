import assert from 'node:assert/strict'

globalThis.fetch = async (url) => {
  assert.equal(url, 'https://fixture.invalid/evil.svg')
  return new Response('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>', {
    headers: { 'Content-Type': 'image/svg+xml' },
  })
}
