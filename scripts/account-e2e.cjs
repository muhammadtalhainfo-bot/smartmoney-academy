const { chromium } = require('playwright-core')
const { randomUUID } = require('node:crypto')
const assert = require('node:assert/strict')
const base = 'http://localhost:3000'
const inbox = 'http://127.0.0.1:54324/api/v1'
const email = 'fixture-' + randomUUID() + '@example.com'
const original = randomUUID() + 'Aa5!'
const replacement = randomUUID() + 'Aa5!'
let phase = 'launch'

async function mailLink(type) {
  for (let i = 0; i < 40; i++) {
    const list = await (await fetch(inbox + '/messages')).json()
    for (const item of list.messages || []) {
      if (!item.To.some(to => to.Address === email)) continue
      const message = await (await fetch(inbox + '/message/' + item.ID)).json()
      for (const match of message.HTML.matchAll(/href="([^"]+)"/g)) {
        const link = new URL(match[1].replaceAll('&amp;', '&'))
        if (link.searchParams.get('type') !== type) continue
        assert.equal(link.origin, 'http://127.0.0.1:54321')
        return link.href
      }
    }
    await new Promise(resolve => setTimeout(resolve, 500))
  }
  throw Error('mail missing')
}

async function run() {
  assert.equal(process.env.NEXT_PUBLIC_SUPABASE_URL, 'http://127.0.0.1:54321')
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    const fresh = async () => {
      const page = await browser.newPage()
      page.on('framenavigated', frame => {
        if (frame !== page.mainFrame()) return
        const url = new URL(frame.url())
        console.log('Navigation', url.origin === base ? 'same origin' : 'different origin', url.pathname.slice(0,32))
      })
      page.on('pageerror', err => console.log('Browser error class', err.name))
      page.on('response', async r => {
        const path = new URL(r.url()).pathname
        if (['/auth/v1/signup','/auth/v1/token','/auth/v1/recover','/auth/v1/user','/auth/v1/verify','/auth/callback','/dashboard','/auth/reset'].includes(path)) {
          console.log('HTTP', path, r.status())
          if (r.status() >= 400) {
            const body = await r.json().catch(() => ({}))
            if (/^[a-z_]{1,50}$/.test(body.error_code || '')) console.log('Provider error', body.error_code)
          }
        }
      })
      page.setDefaultTimeout(35000)
      return page
    }
    let page = await fresh()
    const goto = async path => {
      await page.goto(base + path)
      await page.waitForLoadState('networkidle')
    }
    const submit = () => page.locator('form button[type=submit]').click()
    const dashboard = async () => {
      await page.waitForURL(base + '/dashboard')
      await page.getByText(/Curriculum Progress/i).first().waitFor()
    }
    phase = 'signup'
    await goto('/auth?mode=signup&next=/dashboard')
    phase = 'signup form'
    await page.fill('#username', 'fixture')
    await page.fill('#email', email)
    await page.fill('#password', original)
    phase = 'signup submit'
    await submit()
    phase = 'signup inbox message'
    await page.getByText(/Check your inbox for a confirmation/).waitFor()
    phase = 'confirmation email'
    const confirm = await mailLink('signup')
    phase = 'confirmation callback'
    await page.goto(confirm)
    await dashboard()
    console.log('PASS signup, email confirmation and dashboard')
    await page.close()
    page = await fresh()
    phase = 'unavailable email service'
    await goto('/auth?mode=forgot')
    const recover = '**/auth/v1/recover*'
    await page.route(recover, route => route.fulfill({
      status: 400, contentType: 'application/json',
      headers: { 'access-control-allow-origin': '*' },
      body: JSON.stringify({ code: 'email_address_not_authorized', error_code: 'email_address_not_authorized', msg: 'Delivery unavailable' }),
    }))
    await page.getByLabel('Password reset email address').fill(email)
    await submit()
    await page.getByText(/Password reset email is unavailable/).waitFor()
    await page.getByRole('button', { name: 'Continue with Google' }).waitFor()
    await page.unroute(recover)
    console.log('PASS email service restriction feedback')
    phase = 'send recovery'
    await goto('/auth?mode=forgot')
    await page.getByLabel('Password reset email address').fill(email)
    await submit()
    await page.getByText(/If your account exists/).waitFor()
    phase = 'recovery email'
    const reset = await mailLink('recovery')
    phase = 'recovery link'
    await page.goto(reset)
    await page.fill('#new-password', replacement)
    await page.fill('#confirm-password', replacement)
    phase = 'password update'
    await submit()
    await dashboard()
    console.log('PASS recovery, password change and dashboard')
    await page.close()
    page = await fresh()
    phase = 'old password rejection'
    await goto('/auth')
    await page.fill('#email', email)
    await page.fill('#password', original)
    await submit()
    await page.getByText(/Unable to sign in/).waitFor()
    phase = 'new password login'
    await page.fill('#password', replacement)
    await submit()
    await dashboard()
    await page.reload()
    await dashboard()
    console.log('PASS old password rejected, new password accepted, session persisted')
  } finally {
    await browser.close()
  }
}

run().catch(err => {
  console.error(err.name, err.message.split(':')[0].replace(/[^a-zA-Z. ]/g,'').slice(0,28))
  // Never log browser traces, email links or generated passwords.
  console.error('Account lifecycle failed at ' + phase)
  process.exitCode = 1
})
