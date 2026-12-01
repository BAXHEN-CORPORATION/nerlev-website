import { PGlite } from '@electric-sql/pglite'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

// All data is fictional and ephemeral. Never reads .env or a connection URL.
// Writing evidence is opt-in. The default prints the report to stdout only.
const evidenceSetting = process.env.NERLEV_SQL_EVIDENCE_PATH?.trim()
const evidence = evidenceSetting ? path.resolve(evidenceSetting) : null
if (evidence && fs.existsSync(evidence)) {
  throw new Error('NERLEV_SQL_EVIDENCE_PATH must name a new file; existing evidence is preserved.')
}
function writeEvidence(report) {
  fs.mkdirSync(path.dirname(evidence), { recursive: true })
  fs.writeFileSync(evidence, JSON.stringify(report, null, 2) + '\n', { flag: 'wx' })
}
const db = await PGlite.create()
const checks = []
const sources = []
const uuid = () => crypto.randomUUID()
const sha = value => crypto.createHash('sha256').update(value).digest('hex')
const query = async (sql, args = []) => (await db.query(sql, args)).rows
const scalar = async (sql, args = []) => (await query(sql, args))[0]?.value
const rpc = async (name, args, casts) => scalar(`select nerlev.${name}(${args.map((_, i) => `$${i + 1}${casts?.[i] ? '::' + casts[i] : ''}`).join(',')}) as value`, args)
const check = (name, condition) => { assert.ok(condition, name); checks.push(name) }
const rejects = async (name, fn) => { await assert.rejects(fn); checks.push(name) }
let current = 'bootstrap'
try {
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
    create schema external_product; create table external_product.sentinel(id integer primary key, label text);
    insert into external_product.sentinel values(1,'unchanged');`)
  const migrationDir = path.resolve('supabase/migrations')
  for (const name of fs.readdirSync(migrationDir).filter(n => n.endsWith('.sql')).sort()) {
    current = name
    const sql = fs.readFileSync(path.join(migrationDir, name), 'utf8')
    sources.push({ file: name, sha256: sha(sql) })
    await db.exec(sql)
  }
  check('all historical and new migrations apply', sources.some(s => s.file === '20261123213100_launch_commerce.sql') && sources.some(s => s.file === '20261123213000_restrict_legacy_leads.sql') && sources.some(s => s.file === '20261123213200_restrict_legacy_sessions.sql'))
  check('external schema row preserved', await scalar(`select label as value from external_product.sentinel where id=1`) === 'unchanged')
  check('orders hidden from anon', await scalar(`select has_table_privilege('anon','nerlev.orders','SELECT') as value`) === false)
  check('consent relationships hidden from anon', await scalar(`select has_table_privilege('anon','nerlev.consent_records','SELECT') as value`) === false)
  check('legacy leads hidden from anon', await scalar(`select has_table_privilege('anon','nerlev.leads','SELECT') as value`) === false)
  check('delivery RPC hidden from anon', await scalar(`select has_function_privilege('anon','nerlev.deliver_order(uuid,text[],text,uuid)','EXECUTE') as value`) === false)

  current = 'legacy data privacy and service privileges'
  const legacyTables = ['quiz_sessions', 'quiz_answers', 'quiz_theme_scores', 'open_feedback', 'amazon_clicks', 'consent_records']
  const privateViews = ['v_quiz_funnel', 'v_theme_demand', 'v_theme_by_age', 'v_theme_by_locale', 'v_open_feedback', 'v_attribution_by_content']
  const legacyPrivateRelations = [...legacyTables, ...privateViews]
  for (const name of legacyPrivateRelations) {
    const relation = `nerlev.${name}`
    for (const role of ['anon', 'authenticated']) {
      check(`${role} has no direct privileges on ${relation}`, await scalar(`select has_table_privilege($1,$2,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER') as value`, [role, relation]) === false)
    }
    check(`PUBLIC has no grants on ${relation}`, Number(await scalar(`select count(*) as value from pg_class c cross join lateral aclexplode(coalesce(c.relacl,acldefault('r',c.relowner))) a where c.oid=$1::regclass and a.grantee=0`, [relation])) === 0)
  }
  for (const name of legacyTables) {
    check(`RLS remains enabled without permissive policies on nerlev.${name}`, await scalar(`select c.relrowsecurity and not exists(select 1 from pg_policies p where p.schemaname='nerlev' and p.tablename=$1) as value from pg_class c where c.oid=$2::regclass`, [name, `nerlev.${name}`]) === true)
  }
  for (const role of ['anon', 'authenticated']) {
    await db.exec(`set role ${role}`)
    for (const name of legacyPrivateRelations) await rejects(`${role} cannot query nerlev.${name}`, () => db.query(`select * from nerlev.${name}`))
    await db.exec('reset role')
  }
  const servicePrivileges = {
    quiz_sessions: ['SELECT', 'INSERT', 'UPDATE'],
    quiz_answers: ['SELECT', 'INSERT'],
    quiz_theme_scores: ['SELECT', 'INSERT'],
    open_feedback: ['INSERT'],
    amazon_clicks: ['INSERT'],
    consent_records: ['INSERT'],
    ...Object.fromEntries(privateViews.map(name => [name, ['SELECT']])),
  }
  for (const [name, privileges] of Object.entries(servicePrivileges)) {
    check(`service_role retains required operations on nerlev.${name}`, await scalar(`select bool_and(has_table_privilege('service_role',$1,privilege)) as value from unnest($2::text[]) as required(privilege)`, [`nerlev.${name}`, privileges]) === true)
  }
  await db.exec('set role service_role')
  const legacySessionId = uuid()
  await db.query(`insert into nerlev.quiz_sessions(id,quiz_version,scoring_version,locale) values($1,1,1,'pt')`, [legacySessionId])
  await db.query(`insert into nerlev.quiz_answers(session_id,question_id,answer_id) values($1,'local-question','local-answer')`, [legacySessionId])
  await db.query(`insert into nerlev.quiz_theme_scores(session_id,theme_id,score,rank) values($1,'local-theme',7,1)`, [legacySessionId])
  await db.query(`update nerlev.quiz_sessions set completed_at=now(),primary_theme_id='local-theme' where id=$1`, [legacySessionId])
  check('service quiz session create, update and result read remain available', await scalar(`select primary_theme_id as value from nerlev.quiz_sessions where id=$1 and completed_at is not null`, [legacySessionId]) === 'local-theme')
  check('service quiz answers remain available', await scalar(`select answer_id as value from nerlev.quiz_answers where session_id=$1`, [legacySessionId]) === 'local-answer')
  check('service quiz scores remain available', await scalar(`select score as value from nerlev.quiz_theme_scores where session_id=$1`, [legacySessionId]) === 7)
  await db.query(`insert into nerlev.open_feedback(session_id,feedback_type,original_text,locale,research_consent) values($1,'current_challenge','Fictional local research feedback','pt',true)`, [legacySessionId])
  await db.query(`insert into nerlev.consent_records(session_id,purpose,policy_version) values($1,'editorial_research','LOCAL-TEST')`, [legacySessionId])
  await db.query(`insert into nerlev.amazon_clicks(book_code,session_id) values('S01',$1)`, [legacySessionId])
  check('service can read private consented feedback analysis', await scalar(`select original_text as value from nerlev.v_open_feedback where session_id=$1`, [legacySessionId]) === 'Fictional local research feedback')
  await db.exec('reset role')
  check('service feedback, consent and attribution inserts persisted', await scalar(`select exists(select 1 from nerlev.open_feedback where session_id=$1) and exists(select 1 from nerlev.consent_records where session_id=$1) and exists(select 1 from nerlev.amazon_clicks where session_id=$1) as value`, [legacySessionId]) === true)

  await db.exec('set role service_role')
  const input = { kind: 'portugal_interest', country: 'PT', locale: 'pt', email: 'fictional@example.test', quantity: 3, marketingConsent: false, operationId: uuid() }
  current = 'interest receipts'
  const interest = await rpc('register_launch_interest', [input, 'R-LOCAL-1'], ['jsonb', 'text'])
  const repeat = await rpc('register_launch_interest', [{ ...input, quantity: 8 }, 'R-LOCAL-2'], ['jsonb', 'text'])
  check('same operation reuses receipt', interest.reference === repeat.reference)
  await rpc('register_launch_interest', [{ ...input, quantity: 8, operationId: uuid() }, 'R-LOCAL-3'], ['jsonb', 'text'])
  check('email repeat does not overwrite existing interest', await scalar(`select quantity as value from nerlev.launch_interests where email=$1`, [input.email]) === 3)
  check('email repeat does not inflate demand', Number(await scalar(`select count(*) as value from nerlev.launch_interests`)) === 1)
  const point = { key: 'point-a', churchKey: 'church-a', name: 'LOCAL TEST A', city: 'Test', country: 'PT', status: 'active', address: { line1: 'Test address', city: 'Test', postalCode: null, country: 'PT' }, instructions: 'LOCAL TEST ONLY', appointmentMode: 'after_ready_notice', contact: { email: 'local@example.test', whatsappUrl: 'https://example.test' } }
  const offer = { id: 'local-offer', revision: 1, bookCode: 'S01', bookTitle: 'LOCAL TEST S01', editionLanguage: 'pt', unitAmountMinor: 1000, currency: 'EUR', marketCountry: 'PT', closesOn: '2026-12-25', closingAt: new Date(Date.now() + 86400000).toISOString(), status: 'active', paymentEnabled: true, legalReady: true, termsVersion: 'LOCAL-TEST', privacyVersion: 'LOCAL-TEST' }
  const orderInput = { offerId: offer.id, country: 'PT', locale: 'pt', quantity: 3, pickupPointKey: point.key, collectorName: 'Fictional Local Buyer', email: input.email, acceptedTermsVersion: 'LOCAL-TEST', marketingConsent: false, operationId: uuid() }
  const draft = { input: orderInput, offer, point, accessHash: sha('local-access'), accessExpiresAt: new Date(Date.now() + 86400000).toISOString() }
  current = 'order validation'
  await rejects('wrong country rejected in SQL', () => rpc('create_preorder', [{ ...draft, input: { ...orderInput, country: 'BR', operationId: uuid() } }], ['jsonb']))
  await rejects('wrong price rejected in SQL', () => rpc('create_preorder', [{ ...draft, offer: { ...offer, unitAmountMinor: 500 } }], ['jsonb']))
  await rejects('missing point status rejected in SQL', () => rpc('create_preorder', [{ ...draft, point: { ...point, status: null } }], ['jsonb']))
  await rejects('mismatched point rejected in SQL', () => rpc('create_preorder', [{ ...draft, input: { ...orderInput, pickupPointKey: 'other' } }], ['jsonb']))
  const order = await rpc('create_preorder', [draft], ['jsonb'])
  const orderAgain = await rpc('create_preorder', [draft], ['jsonb'])
  check('three copies cost EUR30', order.quantity === 3 && order.totalAmountMinor === 3000)
  check('order creation idempotent', order.id === orderAgain.id)
  check('interest conversion does not duplicate paid-order quantity', Number(await scalar(`select sum(quantity) as value from nerlev.orders`)) === 3)
  check('unpaid order cannot be delivered', (await rpc('deliver_order', [order.id, [point.key], 'local-operator', uuid()], ['uuid', 'text[]', 'text', 'uuid'])).kind === 'not_ready')
  const attempt = await rpc('begin_checkout_attempt', [order.id, uuid(), false], ['uuid', 'uuid', 'boolean'])
  const nextAttempt = await rpc('begin_checkout_attempt', [order.id, uuid(), false], ['uuid', 'uuid', 'boolean'])
  check('concurrent-intent retry reuses active attempt', attempt.id === nextAttempt.id)
  await rpc('attach_checkout', [attempt.id, 'cs_test_local', 'https://checkout.stripe.com/local-test'], ['uuid', 'text', 'text'])
  const payment = { orderId: order.id, attemptId: attempt.id, sessionId: 'cs_test_local', paymentIntentId: 'pi_test_local', product: 'nerlev', amountMinor: 3000, currency: 'EUR', livemode: false, state: 'pending' }
  const access = { hash: sha('local-confirmed-token'), token: 'LOCAL-TEST-ACCESS', expiresAt: new Date(Date.now() + 86400000).toISOString(), siteUrl: 'http://127.0.0.1:4521' }
  current = 'payment validation'
  await rejects('mismatched payment amount rejected', () => rpc('apply_stripe_payment', [{ ...payment, amountMinor: 2900 }, 'evt-bad', access], ['jsonb', 'text', 'jsonb']))
  await rpc('apply_stripe_payment', [payment, 'evt-pending', {}], ['jsonb', 'text', 'jsonb'])
  check('pending payment cannot be delivered', (await rpc('deliver_order', [order.id, [point.key], 'local-operator', uuid()], ['uuid', 'text[]', 'text', 'uuid'])).kind === 'not_ready')
  await rpc('apply_stripe_payment', [{ ...payment, state: 'paid' }, 'evt-paid', access], ['jsonb', 'text', 'jsonb'])
  await rpc('apply_stripe_payment', [{ ...payment, state: 'paid' }, 'evt-paid-repeat', access], ['jsonb', 'text', 'jsonb'])
  check('payment confirmation email deduplicated', Number(await scalar(`select count(*) as value from nerlev.notification_outbox where kind='order_confirmed'`)) === 1)
  await rpc('apply_stripe_payment', [{ ...payment, state: 'failed' }, 'evt-old-failed', {}], ['jsonb', 'text', 'jsonb'])
  check('older failure does not undo paid order', await scalar(`select payment_status as value from nerlev.orders where id=$1`, [order.id]) === 'paid')
  const batchId = uuid()
  await db.query(`insert into nerlev.fulfillment_batches(id,point_key,quantity,source,created_by) values($1,$2,3,'alternative_procurement','local-admin')`, [batchId, point.key])
  current = 'batch and availability'
  await rpc('allocate_order_to_batch', [order.id, batchId, 'local-admin'], ['uuid', 'uuid', 'text'])
  await rejects('order cannot be ready before batch received', () => rpc('mark_order_ready', [order.id, batchId, sha('local-code'), 'local-admin', {}], ['uuid', 'uuid', 'text', 'text', 'jsonb']))
  await rpc('receive_fulfillment_batch', [batchId, 'local-admin'], ['uuid', 'text'])
  await rpc('mark_order_ready', [order.id, batchId, sha('local-code'), 'local-admin', {}], ['uuid', 'uuid', 'text', 'text', 'jsonb'])
  await rpc('mark_order_ready', [order.id, batchId, sha('local-code'), 'local-admin', {}], ['uuid', 'uuid', 'text', 'text', 'jsonb'])
  check('ready notice deduplicated', Number(await scalar(`select count(*) as value from nerlev.notification_outbox where kind='order_ready'`)) === 1)
  check('wrong point cannot deliver', (await rpc('deliver_order', [order.id, ['point-b'], 'local-other', uuid()], ['uuid', 'text[]', 'text', 'uuid'])).kind === 'not_allowed')
  check('null scope cannot deliver', (await rpc('deliver_order', [order.id, [null], 'local-other', uuid()], ['uuid', 'text[]', 'text', 'uuid'])).kind === 'not_allowed')
  current = 'single delivery'
  const results = await Promise.all([rpc('deliver_order', [order.id, [point.key], 'operator-a', uuid()], ['uuid', 'text[]', 'text', 'uuid']), rpc('deliver_order', [order.id, [point.key], 'operator-b', uuid()], ['uuid', 'text[]', 'text', 'uuid'])])
  check('two delivery requests produce one delivery', results.filter(r => r.kind === 'delivered').length === 1 && results.filter(r => r.kind === 'already_delivered').length === 1)
  check('one integral delivery stored', Number(await scalar(`select count(*) as value from nerlev.pickup_deliveries where order_id=$1 and quantity=3`, [order.id])) === 1)
  await rpc('apply_stripe_payment', [{ ...payment, state: 'paid', refundedMinor: 3000 }, 'evt-refund', {}], ['jsonb', 'text', 'jsonb'])
  await rpc('apply_stripe_payment', [{ ...payment, state: 'paid', refundedMinor: 0 }, 'evt-stale-paid', {}], ['jsonb', 'text', 'jsonb'])
  check('stale paid event cannot undo refund', await scalar(`select payment_status as value from nerlev.orders where id=$1`, [order.id]) === 'refunded')
  check('refund preserves historical delivery', await scalar(`select fulfillment_status as value from nerlev.orders where id=$1`, [order.id]) === 'delivered')
  current = 'obsolete ready notifications'
  async function paidReadyOrder(label) {
    const created = await rpc('create_preorder', [{ ...draft, input: { ...orderInput, operationId: uuid() }, accessHash: sha(label + '-access') }], ['jsonb'])
    const activeAttempt = await rpc('begin_checkout_attempt', [created.id, uuid(), false], ['uuid', 'uuid', 'boolean'])
    const paid = { ...payment, orderId: created.id, attemptId: activeAttempt.id, sessionId: 'cs_test_' + label, paymentIntentId: 'pi_test_' + label, state: 'paid' }
    await rpc('apply_stripe_payment', [paid, 'evt-' + label, { ...access, hash: sha(label + '-confirmed') }], ['jsonb', 'text', 'jsonb'])
    const readyBatch = uuid()
    await db.query(`insert into nerlev.fulfillment_batches(id,point_key,quantity,source,created_by) values($1,$2,3,'local_print','local-admin')`, [readyBatch, point.key])
    await rpc('allocate_order_to_batch', [created.id, readyBatch, 'local-admin'], ['uuid', 'uuid', 'text'])
    await rpc('receive_fulfillment_batch', [readyBatch, 'local-admin'], ['uuid', 'text'])
    await rpc('mark_order_ready', [created.id, readyBatch, sha(label + '-code'), 'local-admin', { point, pickupCode: 'LOCAL-CODE-' + label }], ['uuid', 'uuid', 'text', 'text', 'jsonb'])
    const notification = (await query(`select id from nerlev.notification_outbox where deduplication_key=$1`, ['ready:' + created.id + ':1']))[0]
    return { order: created, payment: paid, notificationId: notification.id }
  }
  async function obsoleteNoticeCleared(id) {
    const row = (await query(`select status,payload from nerlev.notification_outbox where id=$1`, [id]))[0]
    return row.status === 'cancelled' && Object.keys(row.payload).length === 0
  }
  const moved = await paidReadyOrder('moved')
  await rpc('change_order_pickup', [moved.order.id, { ...point, key: 'point-new', name: 'LOCAL TEST NEW' }, 'local-admin'], ['uuid', 'jsonb', 'text'])
  check('point change atomically cancels and clears the old ready notice', await obsoleteNoticeCleared(moved.notificationId))
  const refunded = await paidReadyOrder('refunded')
  await rpc('apply_stripe_payment', [{ ...refunded.payment, refundedMinor: 3000 }, 'evt-refunded-ready', {}], ['jsonb', 'text', 'jsonb'])
  check('refund atomically cancels and clears the ready notice', await obsoleteNoticeCleared(refunded.notificationId))
  const disputed = await paidReadyOrder('disputed')
  await rpc('apply_stripe_payment', [{ ...disputed.payment, state: 'exception' }, 'evt-disputed-ready', {}], ['jsonb', 'text', 'jsonb'])
  check('dispute atomically cancels and clears the ready notice', await obsoleteNoticeCleared(disputed.notificationId))
  const claimedNotices = await rpc('claim_commerce_notifications', [50], ['integer'])
  check('cancelled ready notices cannot be claimed for delivery', !claimedNotices.some(n => [moved.notificationId, refunded.notificationId, disputed.notificationId].includes(n.id)))

  current = 'favorable dispute resolution and renewed administrative readiness'
  await rpc('apply_stripe_payment', [{ ...disputed.payment, state: 'paid' }, 'evt-dispute-unverified-paid', {}], ['jsonb', 'text', 'jsonb'])
  check('a generic paid snapshot cannot clear an existing dispute hold', await scalar(`select payment_status as value from nerlev.orders where id=$1`, [disputed.order.id]) === 'exception')
  await rpc('apply_stripe_payment', [{ ...disputed.payment, state: 'paid', disputeResolved: true }, 'evt-dispute-won', {}], ['jsonb', 'text', 'jsonb'])
  const resolvedOrder = (await query(`select payment_status,fulfillment_status,pickup_code_hash,pickup_code_version from nerlev.orders where id=$1`, [disputed.order.id]))[0]
  check('a verified won dispute restores payment and administrative preparation only', resolvedOrder.payment_status === 'paid' && resolvedOrder.fulfillment_status === 'awaiting_supply')
  check('resolving a dispute invalidates the obsolete collection code and rotates its version', resolvedOrder.pickup_code_hash === null && resolvedOrder.pickup_code_version === 2)
  check('a resolved dispute does not permit delivery before readiness is confirmed again', (await rpc('deliver_order', [disputed.order.id, [point.key], 'local-operator', uuid()], ['uuid', 'text[]', 'text', 'uuid'])).kind === 'not_ready')
  check('old ready notification stays cancelled after a dispute is won', await obsoleteNoticeCleared(disputed.notificationId))
  await rpc('apply_stripe_payment', [{ ...disputed.payment, state: 'paid', disputeResolved: true }, 'evt-dispute-won', {}], ['jsonb', 'text', 'jsonb'])
  await rpc('apply_stripe_payment', [{ ...disputed.payment, state: 'paid', disputeResolved: true }, 'evt-dispute-won-repeat', {}], ['jsonb', 'text', 'jsonb'])
  check('replayed favorable resolution rotates the code and records resolution only once', await scalar(`select pickup_code_version as value from nerlev.orders where id=$1`, [disputed.order.id]) === 2 && Number(await scalar(`select count(*) as value from nerlev.order_events where order_id=$1 and event_type='dispute_resolved'`, [disputed.order.id])) === 1)
  const resolvedBatch = await scalar(`select batch_id as value from nerlev.batch_allocations where order_id=$1 and active`, [disputed.order.id])
  await rpc('mark_order_ready', [disputed.order.id, resolvedBatch, sha('dispute-new-code'), 'local-admin', { point, pickupCode: 'NEW-LOCAL-CODE' }], ['uuid', 'uuid', 'text', 'text', 'jsonb'])
  check('administrator can mark the resolved order ready with a fresh code and notice', await scalar(`select fulfillment_status as value from nerlev.orders where id=$1`, [disputed.order.id]) === 'ready' && Number(await scalar(`select count(*) as value from nerlev.notification_outbox where deduplication_key=$1 and status='pending'`, ['ready:' + disputed.order.id + ':2'])) === 1)
  check('resolved and newly ready order can be physically delivered', (await rpc('deliver_order', [disputed.order.id, [point.key], 'local-operator', uuid()], ['uuid', 'text[]', 'text', 'uuid'])).kind === 'delivered')
  check('delivery remains unique after favorable dispute resolution', (await rpc('deliver_order', [disputed.order.id, [point.key], 'local-operator', uuid()], ['uuid', 'text[]', 'text', 'uuid'])).kind === 'already_delivered' && Number(await scalar(`select count(*) as value from nerlev.pickup_deliveries where order_id=$1`, [disputed.order.id])) === 1)
  const partialDispute = await paidReadyOrder('partial-dispute')
  await rpc('apply_stripe_payment', [{ ...partialDispute.payment, state: 'exception' }, 'evt-partial-dispute-open', {}], ['jsonb', 'text', 'jsonb'])
  await rpc('apply_stripe_payment', [{ ...partialDispute.payment, state: 'paid', disputeResolved: true, refundedMinor: 1000 }, 'evt-partial-dispute-won', {}], ['jsonb', 'text', 'jsonb'])
  const partialHeld = (await query(`select payment_status,fulfillment_status,pickup_code_version from nerlev.orders where id=$1`, [partialDispute.order.id]))[0]
  check('winning a dispute does not bypass a partial-refund fulfillment hold', partialHeld.payment_status === 'partially_refunded' && partialHeld.fulfillment_status === 'on_hold' && partialHeld.pickup_code_version === 1)
  check('payment synchronization RPC remains private after the replacement migration', await scalar(`select has_function_privilege('anon','nerlev.apply_stripe_payment(jsonb,text,jsonb)','EXECUTE') as value`) === false)

  current = 'persisted Checkout expiry and idempotent retry'
  const expiryDraft = { ...draft, input: { ...orderInput, operationId: uuid() }, accessHash: sha('expiry-access') }
  const expiryOrder = await rpc('create_preorder', [expiryDraft], ['jsonb'])
  const expiryOperation = uuid(), proposedExpiry = Math.floor(Date.now() / 1000) + 3600
  await rejects('SQL rejects a newly proposed expiry under Stripe thirty-minute minimum', () => rpc('begin_checkout_attempt_with_expiry', [expiryOrder.id, expiryOperation, false, Math.floor(Date.now() / 1000) + 1799], ['uuid', 'uuid', 'boolean', 'bigint']))
  check('invalid expiry does not create an attempt', Number(await scalar(`select count(*) as value from nerlev.payment_attempts where order_id=$1`, [expiryOrder.id])) === 0)
  await rejects('SQL rejects expiry after the stored commercial cutoff', () => rpc('begin_checkout_attempt_with_expiry', [expiryOrder.id, expiryOperation, false, Math.floor(Date.parse(offer.closingAt) / 1000) + 1], ['uuid', 'uuid', 'boolean', 'bigint']))
  const expiryAttempt = await rpc('begin_checkout_attempt_with_expiry', [expiryOrder.id, expiryOperation, false, proposedExpiry], ['uuid', 'uuid', 'boolean', 'bigint'])
  const expiryRetry = await rpc('begin_checkout_attempt_with_expiry', [expiryOrder.id, expiryOperation, false, proposedExpiry + 60], ['uuid', 'uuid', 'boolean', 'bigint'])
  check('Checkout expiry is persisted and unchanged across retries with a later proposed clock', expiryAttempt.id === expiryRetry.id && expiryAttempt.expiresAtEpoch === proposedExpiry && expiryRetry.expiresAtEpoch === proposedExpiry)
  await rpc('attach_checkout', [expiryAttempt.id, 'cs_test_expiry_stable', 'https://checkout.stripe.com/local-only'], ['uuid', 'text', 'text'])
  await rejects('test and live attempts cannot be mixed when retrieving persisted expiry', () => rpc('begin_checkout_attempt_with_expiry', [expiryOrder.id, expiryOperation, true, proposedExpiry], ['uuid', 'uuid', 'boolean', 'bigint']))
  await db.query(`update nerlev.orders set offer_snapshot=jsonb_set(offer_snapshot,'{closingAt}',to_jsonb((now()+interval '20 minutes')::text)) where id=$1`, [expiryOrder.id])
  await rejects('retry cannot obtain a fresh attempt beyond the narrowed creation window', () => rpc('begin_checkout_attempt_with_expiry', [expiryOrder.id, expiryOperation, false, proposedExpiry], ['uuid', 'uuid', 'boolean', 'bigint']))
  check('a refused late retry preserves exactly the original attempt and Stripe session', Number(await scalar(`select count(*) as value from nerlev.payment_attempts where order_id=$1 and checkout_session_id='cs_test_expiry_stable'`, [expiryOrder.id])) === 1 && Number(await scalar(`select count(*) as value from nerlev.payment_attempts where order_id=$1`, [expiryOrder.id])) === 1)
  const legacyDraft = { ...draft, input: { ...orderInput, operationId: uuid() }, accessHash: sha('legacy-expiry-access') }
  const legacyOrder = await rpc('create_preorder', [legacyDraft], ['jsonb'])
  const legacyAttempt = await rpc('begin_checkout_attempt', [legacyOrder.id, uuid(), false], ['uuid', 'uuid', 'boolean'])
  await rpc('attach_checkout', [legacyAttempt.id, 'cs_test_legacy_no_expiry', 'https://checkout.stripe.com/local-only'], ['uuid', 'text', 'text'])
  await rejects('a legacy session cannot silently receive an invented expiry', () => rpc('begin_checkout_attempt_with_expiry', [legacyOrder.id, uuid(), false, proposedExpiry], ['uuid', 'uuid', 'boolean', 'bigint']))
  check('legacy attempt remains readable without fabricated expiry', (await rpc('commerce_attempt_payload', [legacyAttempt.id], ['uuid'])).expiresAtEpoch === null)
  check('expiry RPC remains inaccessible to anonymous callers', await scalar(`select has_function_privilege('anon','nerlev.begin_checkout_attempt_with_expiry(uuid,uuid,boolean,bigint)','EXECUTE') as value`) === false)

  current = 'explicit administrative job recovery'
  const eventFixtures = [
    ['failed', 20, "now()-interval '1 minute'"],
    ['processing', 20, "now()-interval '1 minute'"],
    ['processing', 20, "now()+interval '5 minutes'"],
    ['failed', 19, "now()-interval '1 minute'"],
    ['applied', 20, "now()-interval '1 minute'"],
  ]
  for (const [index, fixture] of eventFixtures.entries()) {
    const [status, attempts, due] = fixture
    await db.query(`insert into nerlev.stripe_events(id,event_type,stripe_account,livemode,object_id,object_kind,status,attempts,next_attempt_at) values($1,'local.test','direct',false,'obj_local','other',$2,$3,${due})`, ['evt-recovery-' + index, status, attempts])
  }
  const noticeFixtures = [
    ['failed', 12, "now()-interval '11 minutes'"],
    ['processing', 12, "now()-interval '11 minutes'"],
    ['processing', 12, "now()-interval '1 minute'"],
    ['failed', 11, "now()-interval '11 minutes'"],
    ['sent', 12, "now()-interval '11 minutes'"],
    ['cancelled', 12, "now()-interval '11 minutes'"],
  ]
  for (const [index, fixture] of noticeFixtures.entries()) {
    const [status, attempts, claimed] = fixture
    await db.query(`insert into nerlev.notification_outbox(deduplication_key,kind,email,locale,payload,status,attempts,claimed_at) values($1,'interest','local@example.test','pt','{}',$2,$3,${claimed})`, ['notice-recovery-' + index, status, attempts])
  }
  const beforeRecovery = await rpc('commerce_operations_stats', [], [])
  check('operations expose exhausted job counts without personal data', beforeRecovery.exhaustedStripeEvents === 2 && beforeRecovery.exhaustedNotifications === 2 && !JSON.stringify(beforeRecovery).includes('example.test'))
  const reopened = await rpc('reopen_failed_commerce_jobs', [], [])
  check('explicit recovery reopens exactly exhausted failed jobs and expired leases', reopened.stripeEventsReopened === 2 && reopened.notificationsReopened === 2)
  const eventRows = await query(`select id,status,attempts from nerlev.stripe_events where id like 'evt-recovery-%' order by id`)
  check('Stripe recovery resets exhausted items and preserves active leases, ordinary retries and applied jobs', eventRows.map(r => `${r.status}:${r.attempts}`).join(',') === 'received:0,received:0,processing:20,failed:19,applied:20')
  const noticeRows = await query(`select status,attempts from nerlev.notification_outbox where deduplication_key like 'notice-recovery-%' order by deduplication_key`)
  check('email recovery preserves active leases, ordinary retries, sent and cancelled notices', noticeRows.map(r => `${r.status}:${r.attempts}`).join(',') === 'pending:0,pending:0,processing:12,failed:11,sent:12,cancelled:12')
  const reopenedAgain = await rpc('reopen_failed_commerce_jobs', [], [])
  check('recovery is idempotent before new failures', reopenedAgain.stripeEventsReopened === 0 && reopenedAgain.notificationsReopened === 0)
  check('recovery RPC hidden from anon', await scalar(`select has_function_privilege('anon','nerlev.reopen_failed_commerce_jobs()','EXECUTE') as value`) === false)

  await db.exec('reset role; set role anon')
  await rejects('anon cannot query orders', () => db.query('select * from nerlev.orders'))
  await db.exec('reset role')
  check('external schema remains intact after transactions', await scalar(`select label as value from external_product.sentinel where id=1`) === 'unchanged')
  current = 'native PGlite backup and restore of fictional data'
  const expectedOrder = await query(`select id,pickup_point_key,payment_status,fulfillment_status,quantity,refunded_amount_minor,delivered_at from nerlev.orders where id=$1`, [order.id])
  const expectedHistory = await query(`select id,event_type,actor_id,detail,created_at from nerlev.order_events where order_id=$1 order by created_at,id`, [order.id])
  // This is a native PGlite data-directory archive, kept only in process memory.
  // It does not exercise pg_dump, Supabase backups, or any production restore process.
  const archive = await db.dumpDataDir()
  const restored = await PGlite.create({ loadDataDir: archive })
  try {
    const restoredOrder = (await restored.query(`select id,pickup_point_key,payment_status,fulfillment_status,quantity,refunded_amount_minor,delivered_at from nerlev.orders where id=$1`, [order.id])).rows
    const restoredHistory = (await restored.query(`select id,event_type,actor_id,detail,created_at from nerlev.order_events where order_id=$1 order by created_at,id`, [order.id])).rows
    check('native PGlite restore preserves delivered order identity, pickup point and financial state', JSON.stringify(restoredOrder) === JSON.stringify(expectedOrder) && restoredOrder[0].payment_status === 'refunded' && restoredOrder[0].fulfillment_status === 'delivered')
    check('native PGlite restore preserves the complete delivered-order event history', JSON.stringify(restoredHistory) === JSON.stringify(expectedHistory) && restoredHistory.length > 0)
    const deliveredAgain = (await restored.query(`select nerlev.deliver_order($1::uuid,$2::text[],$3::text,$4::uuid) as value`, [order.id, [point.key], 'local-restored-operator', uuid()])).rows[0].value
    check('restored delivered order continues rejecting a duplicate delivery', deliveredAgain.kind === 'already_delivered')
    const deliveryCount = (await restored.query(`select count(*) as value from nerlev.pickup_deliveries where order_id=$1`, [order.id])).rows[0].value
    check('native PGlite restore keeps exactly one historical physical delivery', Number(deliveryCount) === 1)
    check('native PGlite restore preserves unrelated schema data', (await restored.query(`select label as value from external_product.sentinel where id=1`)).rows[0].value === 'unchanged')
  } finally { await restored.close() }
  const backupRestore = { status: 'pass', mechanism: 'PGlite dumpDataDir/loadDataDir', archiveBytes: archive.size, archivePersisted: false, data: 'fictional ephemeral fixtures only', productionBackupTested: false }

  const report = { status: 'pass', engine: 'PGlite 0.6.0 in-memory PostgreSQL', checkedAt: new Date().toISOString(), checks, sources, backupRestore, limitations: ['Backup/restore here uses native PGlite archives in memory; Supabase/pg_dump backup and production restoration remain pending.', 'Does not test Supabase/PostgREST transport or production database configuration.', 'PGlite serializes its connection; concurrent requests here do not replace a native multi-session PostgreSQL concurrency test.'], externalDatabaseAccessed: false }
  if (evidence) writeEvidence(report)
  console.log(JSON.stringify(evidence ? { status: report.status, checks: checks.length, migrations: sources.length, evidence: path.relative(process.cwd(), evidence) } : report, null, 2))
} catch (error) {
  const report = { status: 'fail', current, error: error.message, checks, sources, externalDatabaseAccessed: false }
  if (evidence) {
    try { writeEvidence(report) } catch { console.error('SQL evidence not saved; existing files are preserved.') }
  } else console.error(JSON.stringify(report, null, 2))
  console.error(`SQL check failed at ${current}: ${error.message}`); process.exitCode = 1
} finally { await db.close() }
