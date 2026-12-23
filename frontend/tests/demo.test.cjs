const { test, beforeEach } = require('node:test')
const assert = require('node:assert/strict')
const path = require('node:path')
const fs = require('node:fs')
const ts = require('typescript')

const src = path.resolve(__dirname, '../src')
const originalLoader = require.extensions['.ts']
require.extensions['.ts'] = (module, filename) => {
  if (!filename.startsWith(src + path.sep)) throw new Error('Unexpected TypeScript file')
  const source = fs.readFileSync(filename, 'utf8')
  module._compile(ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText, filename)
}
process.on('exit', () => {
  if (originalLoader) require.extensions['.ts'] = originalLoader
  else delete require.extensions['.ts']
})

let storage
beforeEach(() => {
  storage = new Map()
  global.window = { localStorage: {
    getItem: key => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, String(value)),
    removeItem: key => storage.delete(key),
  } }
  for (const key of Object.keys(require.cache)) {
    if (key.startsWith(src + path.sep)) delete require.cache[key]
  }
})

const load = name => require(path.join(src, name + '.ts'))
test('demo bookings initialize and can be reloaded from storage', () => {
  const { demoBookingApi } = load('bookingApi')
  const bookings = demoBookingApi.list()
  assert.ok(bookings.some(item => item.status === 'Accepted'))
  assert.deepEqual(JSON.parse(storage.get('timemate-demo-bookings')), bookings)
})
test('demo profile is separate from account credentials', () => {
  const { getDemoProfileSnapshot, saveDemoProfile } = load('profileApi')
  saveDemoProfile(getDemoProfileSnapshot())
  assert.equal(Object.hasOwn(JSON.parse(storage.get('timemate-demo-profile')), 'password'), false)
})

test('only valid booking transitions are persisted', () => {
  const { demoBookingApi: api } = load('bookingApi')
  assert.equal(api.respond('TM-DEMO-2404', 'Accepted'), null)
  assert.equal(api.cancel('TM-DEMO-2403'), null)
  assert.equal(api.respond('TM-DEMO-2402', 'Accepted').status, 'Accepted')
  assert.equal(api.respond('TM-DEMO-2402', 'Declined'), null)
  assert.equal(api.cancel('TM-DEMO-2402').status, 'Cancelled')
  assert.equal(api.respond('TM-DEMO-2402', 'Accepted'), null)
})

test('reviews require a completed booking, valid rating and one review per booking', () => {
  const { demoReviewApi: api } = load('reviewApi')
  const input = { bookingReference: 'TM-DEMO-2404', companionName: 'Wrong', rating: 5, feedback: ' Good ' }
  assert.equal(api.create({ ...input, bookingReference: 'TM-DEMO-2402' }), null)
  assert.equal(api.create({ ...input, rating: 0 }), null)
  assert.equal(api.create({ ...input, feedback: ' ' }), null)
  const review = api.create(input)
  assert.equal(review.companionName, 'Karan')
  assert.equal(review.feedback, 'Good')
  assert.equal(api.create(input), null)
})

test('chat sends only nonblank bounded messages for accepted unblocked bookings', () => {
  const { demoChatApi: api } = load('chatApi')
  assert.equal(api.sendCustomerMessage('TM-DEMO-2402', 'hello'), null)
  assert.equal(api.sendCustomerMessage('TM-DEMO-2401', ' '), null)
  assert.equal(api.sendCustomerMessage('TM-DEMO-2401', 'x'.repeat(1001)), null)
  assert.equal(api.sendCustomerMessage('TM-DEMO-2401', ' hello ').text, 'hello')
  api.blockConversation('TM-DEMO-2401', 'Karan')
  assert.equal(api.sendCustomerMessage('TM-DEMO-2401', 'hello'), null)
})

test('venue proposals cannot be accepted after a change request', () => {
  const { demoChatApi: api } = load('chatApi')
  assert.equal(api.requestVenueChange('TM-DEMO-2401', ' '), null)
  assert.equal(api.requestVenueChange('TM-DEMO-2401', ' Public library ').requestedChange, 'Public library')
  assert.equal(api.acceptVenueProposal('TM-DEMO-2401'), null)
})
test('blocked conversations cannot accept a venue', () => {
  const { demoChatApi: api } = load('chatApi')
  api.blockConversation('TM-DEMO-2401', 'Karan')
  assert.equal(api.acceptVenueProposal('TM-DEMO-2401'), null)
})

test('refund state cannot skip steps or return to a failed payment', () => {
  const { demoPaymentApi: api } = load('paymentApi')
  load('chatApi').demoChatApi.acceptVenueProposal('TM-DEMO-2401')
  const { transactionReference: id } = api.create({ bookingReference: 'TM-DEMO-2401', bookingAmountPaise: 480000, platformFeePaise: 48000, totalPaise: 528000 })
  assert.equal(api.completeRefundByProvider(id), null)
  assert.equal(api.requestRefund(id).status, 'Refund Pending')
  assert.equal(api.markFailed(id), null)
  assert.equal(api.completeRefundByProvider(id).status, 'Refunded')
  assert.equal(api.requestRefund(id), null)
  assert.equal(api.markFailed(id), null)
})

test('receipt reflects the current transaction and all actual demo amounts', () => {
  const { buildDemoReceipt } = load('receipt')
  const receipt = buildDemoReceipt({ bookingReference: 'TM-123', transactionReference: 'PAY-TM-123', status: 'Refunded', bookingAmountPaise: 12550, platformFeePaise: 1255, totalPaise: 13805, updatedAt: '2026-01-01T00:00:00Z' })
  assert.match(receipt, /PAY-TM-123/)
  assert.match(receipt, /Total: INR 138.05/)
  assert.match(receipt, /Refunded/)
  assert.match(receipt, /no real payment/)
})

test('calendar keys use local calendar fields instead of UTC conversion', () => {
  const { localDateKey } = load('calendar')
  const date = new Date(2026, 11, 23, 0, 1)
  date.toISOString = () => { throw new Error('UTC conversion must not be used') }
  assert.equal(localDateKey(date), '2026-12-23')
})

test('age validation rejects malformed and impossible dates and checks the birthday boundary', () => {
  const { isAtLeastEighteen, calculateAge } = load('calendar')
  const today = new Date(2026, 11, 23)
  assert.equal(isAtLeastEighteen('2008-12-23', today), true)
  assert.equal(isAtLeastEighteen('2008-12-24', today), false)
  assert.equal(isAtLeastEighteen('2000-02-30', today), false)
  assert.equal(isAtLeastEighteen('2030-01-01', today), false)
  assert.ok(Number.isNaN(calculateAge('invalid', today)))
})

test('public venue safety preference cannot be turned off', () => {
  const { getDemoSettingsSnapshot, saveDemoSettings } = load('profileApi')
  saveDemoSettings({ ...getDemoSettingsSnapshot(), sharePublicVenueOnly: false })
  assert.equal(getDemoSettingsSnapshot().sharePublicVenueOnly, true)
  assert.equal(JSON.parse(storage.get('timemate-demo-settings')).sharePublicVenueOnly, true)
})

test('profile and settings recover from structurally invalid saved data', () => {
  storage.set('timemate-demo-profile', '{"interests":null}')
  storage.set('timemate-demo-settings', '{"profileVisibility":"unknown"}')
  const api = load('profileApi')
  assert.equal(api.getDemoProfileSnapshot().fullName, 'Aditi Rao')
  assert.ok(Array.isArray(api.getDemoProfileSnapshot().interests))
  assert.equal(api.getDemoSettingsSnapshot().profileVisibility, 'Visible')
  assert.equal(api.getDemoSettingsSnapshot().sharePublicVenueOnly, true)
})

test('payment creation requires accepted booking and venue with correct integer totals', () => {
  const { demoPaymentApi: api } = load('paymentApi')
  const input = { bookingReference: 'TM-DEMO-2401', bookingAmountPaise: 480000, platformFeePaise: 48000, totalPaise: 528000 }
  assert.equal(api.create(input), null)
  load('chatApi').demoChatApi.acceptVenueProposal(input.bookingReference)
  assert.equal(api.create({ ...input, totalPaise: 1 }), null)
  assert.equal(api.create({ ...input, bookingReference: 'TM-DEMO-2402' }), null)
  assert.equal(api.create(input).status, 'Paid')
  assert.equal(api.create(input).transactionReference, 'PAY-DEMO-TM-DEMO-2401')
})

test('booking creation validates companion, slot, duration, date and amount', () => {
  const { demoBookingApi: api } = load('bookingApi')
  const { localDateKey } = load('calendar')
  const input = { companionId: 101, companionName: 'Wrong', companionCity: 'Wrong', activity: 'Coffee & conversation', date: localDateKey(new Date(Date.now() + 86400000)), startTime: '4:00 PM', duration: 2, amount: 4800 }
  assert.equal(api.create({ ...input, date: '2000-01-01' }), null)
  assert.equal(api.create({ ...input, duration: 3 }), null)
  assert.equal(api.create({ ...input, startTime: '2:00 AM' }), null)
  assert.equal(api.create({ ...input, amount: 1 }), null)
  const created = api.create(input)
  assert.equal(created.status, 'Pending')
  assert.equal(created.companionName, 'Karan')
})

test('duplicate active booking requests are rejected but cancelled slots can be requested again', () => {
  const { demoBookingApi: api } = load('bookingApi')
  const { localDateKey } = load('calendar')
  const input = { companionId: 101, companionName: 'Karan', companionCity: 'Chennai', activity: 'Coffee & conversation', date: localDateKey(new Date(Date.now() + 86400000)), startTime: '4:00 PM', duration: 2, amount: 4800 }
  const first = api.create(input)
  assert.ok(first)
  assert.equal(api.create(input), null)
  api.cancel(first.referenceId)
  assert.ok(api.create(input))
})
