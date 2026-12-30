import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { createServer } from 'vite'

let vite
let Home
let AdminGuard
let CustomerLayout
let AuthContext
before(async () => {
  vite = await createServer({
    devtools: false,
    server: { middlewareMode: true, ws: false },
    appType: 'custom',
  })
  ;({ default: Home } = await vite.ssrLoadModule('/src/App.jsx'))
  ;({ default: AdminGuard } = await vite.ssrLoadModule(
    '/src/features/auth/guards/AdminGuard.jsx',
  ))
  ;({ default: CustomerLayout } = await vite.ssrLoadModule(
    '/src/components/layouts/CustomerLayout.jsx',
  ))
  ;({ AuthContext } = await vite.ssrLoadModule(
    '/src/features/auth/context/authContext.js',
  ))
})
after(async () => {
  await vite?.close()
})

test('homepage links to the catalogue and provides each navigation anchor', () => {
  const html = renderToStaticMarkup(h(MemoryRouter, null, h(Home)))
  assert.match(html, /href="\/products"[^>]*>Get Started/)
  for (const id of ['about', 'services', 'contact'])
    assert.ok(html.includes('id="' + id + '"'))
})

test('protected layouts render their outlet only for the intended role', () => {
  for (const [Guard, allowed] of [
    [AdminGuard, 'admin'],
    [CustomerLayout, 'customer'],
  ]) {
    for (const role of [null, 'admin', 'customer']) {
      const html = renderToStaticMarkup(
        h(
          MemoryRouter,
          null,
          h(
            AuthContext.Provider,
            { value: { loading: false, user: role && { role } } },
            h(
              Routes,
              null,
              h(
                Route,
                { element: h(Guard) },
                h(Route, {
                  index: true,
                  element: h('p', null, 'Protected content'),
                }),
              ),
            ),
          ),
        ),
      )
      assert.equal(html.includes('Protected content'), role === allowed)
    }
  }
})
