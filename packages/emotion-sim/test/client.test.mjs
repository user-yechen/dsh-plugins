import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import vm from 'node:vm'

test('Client 在首次状态返回前也能渲染胶囊', () => {
  let captured = null
  const React = {
    createElement: (...args) => ({ args }),
    useState: (value) => [value, () => {}],
    useEffect: () => {},
  }
  const context = {
    window: { __ModuleLoader__: { load: (config) => { captured = config } } },
    console,
    require: () => React,
    setTimeout,
    clearTimeout,
    fetch: async () => ({ json: async () => ({ state: null }) }),
  }
  vm.createContext(context)
  vm.runInContext(readFileSync(new URL('../client.js', import.meta.url), 'utf8'), context, { filename: 'client.js' })

  assert.equal(captured.id, 'dsh-emotion-sim')
  const mod = captured.factory(() => React)
  let registered = null
  mod.apply({
    slots: {
      inject: (_name, cb) => cb(),
      register: (_opts, component) => {
        registered = component
        return () => {}
      },
    },
  })
  assert.equal(typeof registered, 'function')
  const tree = registered()
  assert.ok(tree)
  assert.ok(Array.isArray(tree.args?.[2]) || tree.args)
})
