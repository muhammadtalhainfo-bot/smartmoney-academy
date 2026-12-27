import assert from 'node:assert/strict'
import test from 'node:test'
import { safeRedirect, finishSession } from '../lib/auth-flow.mjs'

test('default and requested destinations', () => {
  for (const value of ['', '//other.test', '/auth', '/auth/callback', '/a/..//other.test', '/\\other.test']) {
    assert.equal(safeRedirect(value), '/dashboard')
  }
  assert.equal(safeRedirect('/lesson/3#quiz'), '/lesson/3#quiz')
  assert.equal(safeRedirect('/pricing?plan=pro'), '/pricing?plan=pro')
  assert.equal(safeRedirect('', '/foundations?welcome=1'), '/foundations?welcome=1')
})

test('saved session navigates even if analytics fails', async () => {
  const session = { user: { id: 'fixture' } }
  const auth = { getSession: async () => ({ data: { session } }) }
  const visits = []
  await finishSession(auth, session, '/dashboard', () => { throw Error('blocked') }, url => visits.push(url))
  assert.deepEqual(visits, ['/dashboard'])
})

test('missing or stale cookie never opens a different account', async () => {
  for (const session of [null, { user: { id: 'old' } }]) {
    const auth = { getSession: async () => ({ data: { session } }) }
    await assert.rejects(finishSession(auth, { user: { id: 'new' } }, '/dashboard', assert.fail, assert.fail), /session_storage/)
  }
})
