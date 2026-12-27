import assert from 'node:assert/strict'
import test from 'node:test'
import { safeRedirect, finishSession, openRecovery } from '../lib/auth-flow.mjs'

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

test('missing or rejected reset links never reuse the current login', async () => {
  const client = () => ({ auth: { exchangeCodeForSession: async () => ({ error: Error('expired') }) } })
  for (const query of ['', '?error=expired', '?code=used', '#error=expired']) {
    assert.equal(await openRecovery('https://ictflow.com/auth/reset' + query, () => {}, client), null)
  }
})

test('clear the URL before exchanging the code and bind the recovery account', async () => {
  let path
  const client = () => {
    assert.equal(path, '/auth/reset')
    return { auth: { exchangeCodeForSession: async code => {
      assert.equal(code, 'fixture')
      return { data: { session: { user: { id: 'recipient' } } } }
    } } }
  }
  assert.equal(await openRecovery('https://ictflow.com/auth/reset?code=fixture', p => { path = p }, client), 'recipient')
})
