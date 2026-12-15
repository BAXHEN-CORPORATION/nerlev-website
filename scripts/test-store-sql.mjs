import { PGlite } from '@electric-sql/pglite'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { createStoreSecurity } from '../src/modules/store/infrastructure/security.ts'
import { initialB01Editions } from '../src/modules/store/domain/defaults.ts'

// Fictional fixtures in an ephemeral database. No .env, provider API or remote DB is read.
const evidence = process.env.NERLEV_STORE_SQL_EVIDENCE_PATH
  ? path.resolve(process.env.NERLEV_STORE_SQL_EVIDENCE_PATH)
  : null
if (evidence && fs.existsSync(evidence))
  throw new Error('Evidence must use a new path; historical proof is immutable.')
const db = await PGlite.create()
const checks = []
const sources = []
const id = () => crypto.randomUUID()
const hash = (text) => crypto.createHash('sha256').update(text).digest('hex')
const security = createStoreSecurity('LOCAL-TEST-ONLY-STORE-SECURITY-KEY-20261215')
const rows = async (sql, args = []) => (await db.query(sql, args)).rows
const scalar = async (sql, args = []) => (await rows(sql, args))[0]?.value
const rpc = (name, args = [], casts = []) =>
  scalar(
    `select nerlev.${name}(${args.map((_, n) => `$${n + 1}${casts[n] ? '::' + casts[n] : ''}`).join(',')}) as value`,
    args,
  )
const check = (name, value) => {
  assert.ok(value, name)
  checks.push(name)
}
const rejects = async (name, action, code) => {
  await assert.rejects(action, code ? new RegExp(code) : undefined)
  checks.push(name)
}
const address = {
  recipientName: 'Fictional Adult',
  line1: 'Fictional street 1',
  postalCode: '1000-001',
  city: 'Fictional town',
  country: 'PT',
}
const access = () => {
  const token = security.newToken()
  return {
    token,
    hash: security.hashAccess(token),
    expiresAt: new Date(Date.now() + 86400000).toISOString(),
    siteUrl: 'https://example.invalid',
  }
}
let policy
let current = 'bootstrap'
async function product(sku = 'B01-pt') {
  return rpc('store_product_payload', [sku], ['text'])
}
async function quote(inputLines, overrides = {}) {
  const lines = []
  for (const line of inputLines) {
    const p = await product(line.sku)
    lines.push({
      sku: p.sku,
      bookCode: p.bookCode,
      title: p.title,
      editionLanguage: p.editionLanguage,
      revision: p.revision,
      quantity: line.quantity,
      unitAmountMinor: p.unitAmountMinor,
      saleKind: p.saleKind,
      weightGrams: p.weightGrams,
      dispatchBusinessDays: p.dispatchBusinessDays,
      preorderReleaseAt: p.preorderReleaseAt,
      dispatchGroup: p.saleKind === 'stock' ? 'stock' : `preorder:${p.preorderGroup}`,
    })
  }
  const booksSubtotalMinor = lines.reduce(
    (sum, line) => sum + line.quantity * line.unitAmountMinor,
    0,
  )
  const shipments = lines.map((line, n) => {
    const weightGrams = line.weightGrams * line.quantity + 50
    const postageMinor = Math.round(
      (weightGrams <= 100
        ? 312000 + 1175 * weightGrams
        : weightGrams <= 250
          ? 201000 + 2250 * weightGrams
          : weightGrams <= 500
            ? 147000 + 2830 * weightGrams
            : 1590000 + 660 * weightGrams) / 10000,
    )
    return {
      key: `parcel-${n}`,
      dispatchGroup: line.dispatchGroup,
      allocations: [{ sku: line.sku, quantity: line.quantity }],
      saleKind: line.saleKind,
      dispatchBusinessDays: line.dispatchBusinessDays,
      preorderReleaseAt: line.preorderReleaseAt,
      weightGrams,
      postageMinor,
      packagingMinor: 80,
      marginMinor: 200,
      customerChargeMinor: booksSubtotalMinor >= 4000 ? 0 : postageMinor + 280,
      service: 'editorial_normal',
    }
  })
  const shippingTotalMinor = shipments.reduce(
    (sum, shipment) => sum + shipment.customerChargeMinor,
    0,
  )
  const q = {
    id: id(),
    policyRevision: policy.revision,
    locale: 'pt',
    country: 'PT',
    expiresAt: new Date(Date.now() + 900000).toISOString(),
    booksSubtotalMinor,
    shippingTotalMinor,
    totalMinor: booksSubtotalMinor + shippingTotalMinor,
    currency: 'EUR',
    lines,
    shipments,
    termsVersion: policy.termsVersion,
    privacyVersion: policy.privacyVersion,
    ...overrides,
  }
  const input = { lines: inputLines, country: 'PT', locale: 'pt' }
  return { input, q }
}
async function persistQuote(inputLines, overrides) {
  const result = await quote(inputLines, overrides)
  await rpc('store_create_quote', [result.input, result.q], ['jsonb', 'jsonb'])
  return result.q
}
function checkoutInput(q, op = id()) {
  return {
    quoteId: q.id,
    name: 'Fictional Buyer',
    email: 'buyer@example.invalid',
    address,
    locale: 'pt',
    acceptedTermsVersion: q.termsVersion,
    marketingConsent: false,
    operationId: op,
  }
}
async function prepare(
  q,
  input = checkoutInput(q),
  a = access(),
  fingerprint = hash(JSON.stringify(input)),
) {
  return rpc(
    'store_prepare_checkout',
    [input, a, false, Math.floor(Date.now() / 1000) + 3600, fingerprint],
    ['jsonb', 'jsonb', 'boolean', 'bigint', 'text'],
  )
}
function payment(prepared, state = 'paid', extra = {}) {
  return {
    orderId: prepared.order.id,
    attemptId: prepared.attempt.id,
    sessionId: `cs_test_${prepared.attempt.id}`,
    paymentIntentId: `pi_test_${prepared.attempt.id}`,
    product: 'nerlev_store',
    amountMinor: prepared.order.quote.totalMinor,
    currency: 'EUR',
    livemode: false,
    state,
    refundedMinor: 0,
    refundPending: false,
    disputeResolved: false,
    ...extra,
  }
}
const apply = (p, event = id()) =>
  rpc('store_apply_payment', [p, event, access()], ['jsonb', 'text', 'jsonb'])
const readOrder = (orderId) => rpc('store_order_payload', [orderId], ['uuid'])
async function adjust(sku, delta, op = id()) {
  await rpc(
    'store_adjust_inventory',
    [sku, delta, 'Fictional receipt', op, 'local-admin'],
    ['text', 'integer', 'text', 'uuid', 'text'],
  )
  return op
}
function audience(kind, marketing = false, extra = {}) {
  const input = {
    kind,
    name: 'Fictional Reader',
    email: `${id()}@example.invalid`,
    locale: 'pt',
    marketingConsent: marketing,
    operationId: id(),
    privacyVersion: policy.privacyVersion,
    consentTextVersion: 'LOCAL-TEST',
    consentTextSnapshot: { notice: 'Fictional local consent evidence only', submitLabel: 'Test' },
    siteUrl: 'https://example.invalid',
    ...extra,
  }
  const token = security.newsletterToken(`${input.email}:${input.operationId}`, 'confirm'),
    unsub = security.newsletterToken(input.email, 'unsubscribe')
  return {
    ...input,
    newsletterToken: token,
    newsletterTokenHash: security.hashAccess(token),
    unsubscribeToken: unsub,
    unsubscribeTokenHash: security.hashAccess(unsub),
  }
}

try {
  await db.exec(
    'create role anon; create role authenticated; create role service_role bypassrls; create schema external_product; create table external_product.sentinel(id integer primary key); insert into external_product.sentinel values(1);',
  )
  for (const file of fs
    .readdirSync('supabase/migrations')
    .filter((value) => value.endsWith('.sql'))
    .sort()) {
    current = file
    const sql = fs.readFileSync(path.join('supabase/migrations', file), 'utf8')
    await db.exec(sql)
    sources.push({ file, sha256: hash(sql) })
  }
  current = 'defaults and privileges'
  check(
    'other product remains intact',
    (await scalar('select count(*) as value from external_product.sentinel')) === 1,
  )
  policy = await scalar('select policy as value from nerlev.store_settings')
  check(
    'seed policy is draft with checkout/legal/audience closed',
    policy.publicationStatus === 'draft' &&
      !policy.checkoutEnabled &&
      !policy.legalReady &&
      !policy.acceptsAudience &&
      !policy.privacyVersion &&
      !policy.termsVersion,
  )
  check(
    'seed B01 price is 1000 with zero unconfirmed inventory',
    (await product()).unitAmountMinor === 1000 &&
      (await product()).availableQuantity === 0 &&
      !(await product()).inventoryConfirmed,
  )
  for (const edition of initialB01Editions) {
    const seeded = await product(edition.sku)
    check(
      `seed ${edition.sku} preserves canonical edition metadata without invented inventory`,
      !!seeded && Object.entries(edition).every(([key, value]) => seeded[key] === value),
    )
  }
  check(
    'translated editions do not invent verified Amazon markets',
    Number(await scalar('select count(*) as value from nerlev.store_amazon_destinations')) === 0,
  )
  const tables = await rows(
    "select tablename from pg_tables where schemaname='nerlev' and tablename like 'store\\_%' escape '\\'",
  )
  for (const { tablename } of tables) {
    check(
      `RLS enabled on ${tablename}`,
      (await scalar('select relrowsecurity as value from pg_class where oid=$1::regclass', [
        `nerlev.${tablename}`,
      ])) === true,
    )
    for (const role of ['anon', 'authenticated'])
      check(
        `${role} denied all direct privileges on ${tablename}`,
        (await scalar(
          "select has_table_privilege($1,$2,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER') as value",
          [role, `nerlev.${tablename}`],
        )) === false,
      )
    check(
      `PUBLIC has no table grant on ${tablename}`,
      Number(
        await scalar(
          "select count(*) as value from pg_class c cross join lateral aclexplode(coalesce(c.relacl,acldefault('r',c.relowner))) a where c.oid=$1::regclass and a.grantee=0",
          [`nerlev.${tablename}`],
        ),
      ) === 0,
    )
    check(
      `service role retains ${tablename}`,
      (await scalar("select has_table_privilege('service_role',$1,'SELECT,INSERT') as value", [
        `nerlev.${tablename}`,
      ])) === true,
    )
  }
  const functions = await rows(
    "select p.oid::regprocedure::text as signature,p.proconfig from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='nerlev' and p.proname like 'store\\_%' escape '\\'",
  )
  for (const fn of functions) {
    check(
      `fixed search_path ${fn.signature}`,
      fn.proconfig?.includes('search_path=pg_catalog, nerlev'),
    )
    for (const role of ['anon', 'authenticated'])
      check(
        `${role} cannot execute ${fn.signature}`,
        (await scalar("select has_function_privilege($1,$2,'EXECUTE') as value", [
          role,
          fn.signature,
        ])) === false,
      )
    check(
      `PUBLIC has no execute ${fn.signature}`,
      Number(
        await scalar(
          "select count(*) as value from pg_proc p cross join lateral aclexplode(coalesce(p.proacl,acldefault('f',p.proowner))) a where p.oid=$1::regprocedure and a.grantee=0 and a.privilege_type='EXECUTE'",
          [fn.signature],
        ),
      ) === 0,
    )
  }
  await db.exec('set role anon')
  await rejects('anon cannot read orders', () => rows('select * from nerlev.store_orders'))
  await rejects('anon cannot adjust stock', () => adjust('B01-pt', 1))
  await db.exec('reset role; set role service_role')
  for (const table of [
    'store_audience_submissions',
    'store_inventory_movements',
    'store_order_events',
  ]) {
    check(
      `service role cannot overwrite append-only ${table}`,
      (await scalar("select has_table_privilege('service_role',$1,'UPDATE,DELETE') as value", [
        `nerlev.${table}`,
      ])) === false,
    )
  }
  const initialQuote = await quote([{ sku: 'B01-pt', quantity: 1 }])
  await rejects(
    'draft policy blocks persistent quotes',
    () => rpc('store_create_quote', [initialQuote.input, initialQuote.q], ['jsonb', 'jsonb']),
    'store_unavailable',
  )
  policy = {
    ...policy,
    publicationStatus: 'published',
    checkoutEnabled: true,
    legalReady: true,
    termsVersion: 'LOCAL-TERMS',
    privacyVersion: 'LOCAL-PRIVACY',
    acceptsAudience: true,
    senderAddress: address,
    shipping: {
      ...policy.shipping,
      confirmed: true,
      packagingWeightGrams: 50,
      maxBooksPerParcel: 10,
    },
  }
  await rpc('store_save_policy', [policy, 'local-admin'], ['jsonb', 'text'])
  policy = await scalar('select policy as value from nerlev.store_settings')
  await rpc(
    'store_save_product',
    [{ ...(await product()), weightGrams: 100, inventoryConfirmed: true }, 'local-admin'],
    ['jsonb', 'text'],
  )
  await adjust('B01-pt', 1)
  current = 'atomic reservation and operation replay'
  const q1 = await persistQuote([{ sku: 'B01-pt', quantity: 1 }]),
    q2 = await persistQuote([{ sku: 'B01-pt', quantity: 1 }])
  const race = await Promise.allSettled([prepare(q1), prepare(q2)])
  check(
    'two simultaneous submissions cannot sell the last unit twice',
    race.filter((value) => value.status === 'fulfilled').length === 1 &&
      race.filter((value) => value.status === 'rejected').length === 1,
  )
  const first = race.find((value) => value.status === 'fulfilled').value
  check(
    'held stock reduces available without consuming physical stock',
    (await product()).availableQuantity === 0 &&
      (await scalar(
        "select on_hand=1 and held=1 and allocated=0 as value from nerlev.store_products where sku='B01-pt'",
      )) === true,
  )
  const savedInput = checkoutInput(first.order.quote, first.attempt.operationId)
  const savedFingerprint = hash(JSON.stringify(savedInput))
  const replay = await prepare(first.order.quote, savedInput, access(), savedFingerprint)
  check(
    'operation replay returns same order and attempt without a second hold',
    replay.order.id === first.order.id &&
      replay.attempt.id === first.attempt.id &&
      (await scalar("select held as value from nerlev.store_products where sku='B01-pt'")) === 1,
  )
  await rejects(
    'operation id with changed body is rejected',
    () =>
      prepare(
        first.order.quote,
        { ...savedInput, name: 'Different Adult' },
        access(),
        hash('different'),
      ),
    'store_invalid_input',
  )
  await rejects(
    'inventory adjustment cannot remove a reserved unit',
    () => adjust('B01-pt', -1),
    'store_out_of_stock',
  )
  await apply(payment(first, 'pending'))
  check(
    'pending payment keeps the stock reservation',
    (await scalar("select held as value from nerlev.store_products where sku='B01-pt'")) === 1,
  )
  await db.query('update nerlev.store_payment_attempts set expires_at_epoch=$1 where id=$2', [
    Math.floor(Date.now() / 1000) - 60,
    first.attempt.id,
  ])
  check(
    'clock expiry alone does not release pending inventory',
    (await scalar("select held as value from nerlev.store_products where sku='B01-pt'")) === 1,
  )
  await apply(payment(first, 'expired'))
  await apply(payment(first, 'expired'))
  check(
    'verified terminal expiry releases exactly once',
    (await product()).availableQuantity === 1 &&
      (await scalar(
        "select count(*) as value from nerlev.store_inventory_movements where reason='checkout_expired'",
      )) === 1,
  )
  const second = await prepare(await persistQuote([{ sku: 'B01-pt', quantity: 1 }]))
  await apply(payment(second))
  check(
    'payment converts hold into allocation without consuming physical copies',
    (await scalar(
      "select on_hand=1 and held=0 and allocated=1 as value from nerlev.store_products where sku='B01-pt'",
    )) === true,
  )
  await apply(payment(first))
  check(
    'late payment with no remaining stock is financially paid and operationally on hold',
    (await readOrder(first.order.id)).paymentStatus === 'paid' &&
      (await readOrder(first.order.id)).fulfillmentStatus === 'on_hold',
  )
  await rejects(
    'wrong metadata never changes money',
    () => apply(payment(second, 'paid', { product: 'nerlev' })),
    'store_invalid_input',
  )
  await rejects(
    'wrong amount never changes money',
    () => apply(payment(second, 'paid', { amountMinor: 1 })),
    'store_invalid_input',
  )
  await rejects(
    'wrong currency never changes money',
    () => apply(payment(second, 'paid', { currency: 'USD' })),
    'store_invalid_input',
  )
  await rejects(
    'wrong test/live mode never changes money',
    () => apply(payment(second, 'paid', { livemode: true })),
    'store_invalid_input',
  )
  await rejects(
    'negative refund is rejected',
    () => apply(payment(second, 'paid', { refundedMinor: -1 })),
    'store_invalid_input',
  )
  const event = id()
  await apply(payment(second), event)
  await apply(payment(second), event)
  check(
    'duplicate financial event is applied once',
    Number(
      await scalar(
        'select count(*) as value from nerlev.store_order_events where deduplication_key=$1',
        [`stripe:${event}`],
      ),
    ) === 1,
  )
  current = 'shipment and refund lifecycle'
  const shipment = (await readOrder(second.order.id)).shipments[0]
  const dispatch = {
    shipmentId: shipment.id,
    trackingCode: 'LOCAL-TRACKING',
    trackingUrl: 'https://example.invalid/tracking',
    actualPostageMinor: 150,
    actualPackagingMinor: 80,
    operationId: id(),
    actorId: 'local-admin',
  }
  await rpc('store_dispatch_shipment', [dispatch], ['jsonb'])
  await rpc('store_dispatch_shipment', [dispatch], ['jsonb'])
  check(
    'dispatch consumes physical inventory once',
    (await scalar(
      "select on_hand=0 and held=0 and allocated=0 as value from nerlev.store_products where sku='B01-pt'",
    )) === true,
  )
  check(
    'shipment email is unique',
    Number(
      await scalar(
        "select count(*) as value from nerlev.store_notification_outbox where kind='shipment_sent' and order_id=$1",
        [second.order.id],
      ),
    ) === 1,
  )
  await apply(payment(second, 'paid', { refundedMinor: second.order.quote.totalMinor }))
  check(
    'refund after dispatch does not restock physical goods or erase shipment',
    (await product()).availableQuantity === 0 &&
      (await readOrder(second.order.id)).shipments[0].status === 'shipped',
  )
  await rpc('store_deliver_shipment', [shipment.id, id(), 'local-admin'], ['uuid', 'uuid', 'text'])
  check(
    'physical delivery remains possible for an already shipped refunded parcel',
    (await readOrder(second.order.id)).fulfillmentStatus === 'delivered',
  )
  await adjust('B01-pt', 10)
  const preorder = {
    ...(await product()),
    sku: 'S01-pt',
    bookCode: 'S01',
    title: 'LOCAL PREORDER',
    saleKind: 'preorder',
    preorderGroup: 'local-future-campaign',
    preorderReleaseAt: new Date(Date.now() + 86400000).toISOString(),
    revision: 1,
  }
  await rpc('store_save_product', [preorder, 'local-admin'], ['jsonb', 'text'])
  const mixed = await persistQuote([
    { sku: 'B01-pt', quantity: 2 },
    { sku: 'S01-pt', quantity: 2 },
  ])
  check(
    'global EUR40 threshold makes every separate shipment free',
    mixed.booksSubtotalMinor === 4000 &&
      mixed.shipments.length === 2 &&
      mixed.shipments.every((value) => value.customerChargeMinor === 0),
  )
  const mixedOrder = await prepare(mixed)
  await apply(payment(mixedOrder))
  let mixedView = await readOrder(mixedOrder.order.id)
  check(
    'stock and preorder create distinct paid shipment states',
    mixedView.shipments.some((s) => s.status === 'preparing') &&
      mixedView.shipments.some((s) => s.status === 'awaiting_supply'),
  )
  const future = mixedView.shipments.find((s) => s.saleKind === 'preorder')
  await rejects(
    'preorder cannot prepare without real stock',
    () => rpc('store_prepare_shipment', [future.id, id(), 'local-admin'], ['uuid', 'uuid', 'text']),
    'store_out_of_stock',
  )
  await adjust('S01-pt', 2)
  const prepId = id()
  await rpc('store_prepare_shipment', [future.id, prepId, 'local-admin'], ['uuid', 'uuid', 'text'])
  await rpc('store_prepare_shipment', [future.id, prepId, 'local-admin'], ['uuid', 'uuid', 'text'])
  check(
    'received preorder stock allocates atomically and only once',
    (await scalar(
      "select allocated=2 and on_hand=2 as value from nerlev.store_products where sku='S01-pt'",
    )) === true,
  )
  await apply(payment(mixedOrder, 'paid', { refundedMinor: 1000 }))
  check(
    'partial refund releases only unshipped allocations and holds fulfillment',
    (await product('S01-pt')).availableQuantity === 2 &&
      (await readOrder(mixedOrder.order.id)).fulfillmentStatus === 'on_hold',
  )
  const belowFree = await persistQuote([
    { sku: 'B01-pt', quantity: 1 },
    { sku: 'S01-pt', quantity: 1 },
  ])
  check(
    'below threshold each shipment is separately charged',
    belowFree.shippingTotalMinor === 668 && belowFree.totalMinor === 2668,
  )
  const badQuote = await quote([{ sku: 'B01-pt', quantity: 1 }])
  await rejects(
    'client price alteration is rejected',
    () =>
      rpc(
        'store_create_quote',
        [
          badQuote.input,
          { ...badQuote.q, lines: [{ ...badQuote.q.lines[0], unitAmountMinor: 1 }] },
        ],
        ['jsonb', 'jsonb'],
      ),
    'store_quote_changed',
  )
  await rejects(
    'forged free shipment under threshold is rejected',
    () =>
      rpc(
        'store_create_quote',
        [
          badQuote.input,
          {
            ...badQuote.q,
            shipments: [{ ...badQuote.q.shipments[0], customerChargeMinor: 0 }],
            shippingTotalMinor: 0,
            totalMinor: 1000,
          },
        ],
        ['jsonb', 'jsonb'],
      ),
    'store_invalid_input',
  )
  await rejects(
    'forged parcel weight cannot reduce postage',
    () =>
      rpc(
        'store_create_quote',
        [
          badQuote.input,
          { ...badQuote.q, shipments: [{ ...badQuote.q.shipments[0], weightGrams: 1 }] },
        ],
        ['jsonb', 'jsonb'],
      ),
    'store_invalid_input',
  )
  await rejects(
    'forged postage differs from confirmed versioned tariff',
    () =>
      rpc(
        'store_create_quote',
        [
          badQuote.input,
          { ...badQuote.q, shipments: [{ ...badQuote.q.shipments[0], postageMinor: 0 }] },
        ],
        ['jsonb', 'jsonb'],
      ),
    'store_quote_changed',
  )
  await rejects(
    'expired quote cannot be persisted',
    () =>
      persistQuote([{ sku: 'B01-pt', quantity: 1 }], {
        expiresAt: new Date(Date.now() - 60000).toISOString(),
      }),
    'store_quote_expired',
  )
  const oldQuote = await persistQuote([{ sku: 'B01-pt', quantity: 1 }])
  await rpc(
    'store_save_product',
    [{ ...(await product()), unitAmountMinor: 1200 }, 'local-admin'],
    ['jsonb', 'text'],
  )
  await rejects(
    'catalog revision change invalidates old quote before reservation',
    () => prepare(oldQuote),
    'store_quote_changed',
  )
  const foreign = {
    ...(await product()),
    sku: 'B01-en',
    editionLanguage: 'en',
    domesticEnabled: false,
    revision: 1,
  }
  await rpc('store_save_product', [foreign, 'local-admin'], ['jsonb', 'text'])
  await adjust('B01-en', 1)
  await rejects(
    'international-only edition never enters domestic checkout',
    () => persistQuote([{ sku: 'B01-en', quantity: 1 }]),
    'store_unavailable',
  )
  current = 'audience consent and double opt in'
  const noOpt = audience('suggestion', false, {
    message: 'A fictional suggestion',
    suggestionType: 'book',
    childrenCount: 2,
    childrenAgeBands: ['3-5', '6-8'],
  })
  await rpc('store_register_audience', [noOpt, 'A-LOCAL-1'], ['jsonb', 'text'])
  check(
    'optional marketing false persists submission without subscription',
    Number(
      await scalar('select count(*) as value from nerlev.store_subscriptions where email=$1', [
        noOpt.email,
      ]),
    ) === 0,
  )
  await rejects(
    'same audience operation cannot overwrite existing content',
    () =>
      rpc(
        'store_register_audience',
        [{ ...noOpt, message: 'Changed content' }, 'A-LOCAL-2'],
        ['jsonb', 'text'],
      ),
    'store_invalid_input',
  )
  const opt = audience('newsletter', true)
  await rpc('store_register_audience', [opt, 'A-LOCAL-3'], ['jsonb', 'text'])
  check(
    'marketing opt-in starts pending',
    (await scalar('select state as value from nerlev.store_subscriptions where email=$1', [
      opt.email,
    ])) === 'pending',
  )
  check(
    'raw tokens are absent from durable audience snapshots',
    !JSON.stringify(
      await scalar(
        'select submission as value from nerlev.store_audience_submissions where email=$1',
        [opt.email],
      ),
    ).includes(opt.newsletterToken),
  )
  await rejects(
    'unknown child identity fields are rejected',
    () =>
      rpc(
        'store_register_audience',
        [{ ...audience('suggestion'), childrenNames: ['Fictional'] }, 'A-BAD'],
        ['jsonb', 'text'],
      ),
    'store_invalid_input',
  )
  check(
    'wrong confirmation token cannot confirm',
    (await rpc('store_confirm_newsletter', [hash('wrong')], ['text'])) === false,
  )
  check(
    'correct token confirms',
    (await rpc('store_confirm_newsletter', [opt.newsletterTokenHash], ['text'])) === true,
  )
  check(
    'confirm click is idempotent',
    (await rpc('store_confirm_newsletter', [opt.newsletterTokenHash], ['text'])) === true,
  )
  const secondLocale = audience('newsletter', true, { email: opt.email, locale: 'en' })
  await rpc('store_register_audience', [secondLocale, 'A-LOCAL-EN'], ['jsonb', 'text'])
  await rpc('store_confirm_newsletter', [secondLocale.newsletterTokenHash], ['text'])
  check(
    'same adult can confirm distinct language subscriptions',
    Number(
      await scalar(
        "select count(*) as value from nerlev.store_subscriptions where email=$1 and state='confirmed'",
        [opt.email],
      ),
    ) === 2,
  )
  const subscriber = (
    await rows('select id,email from nerlev.store_subscriptions where email=$1', [opt.email])
  )[0]
  const campaign = {
    subject: 'Fictional newsletter',
    message: 'Local SQL test only',
    locale: 'pt',
    operationId: id(),
    actorId: 'local-admin',
    siteUrl: 'https://example.invalid',
  }
  const recipients = [
    {
      subscriptionId: subscriber.id,
      unsubscribeTokenHash: opt.unsubscribeTokenHash,
      unsubscribeUrl: `https://example.invalid/pt/loja/newsletter/cancelar?token=${opt.unsubscribeToken}`,
    },
  ]
  check(
    'only confirmed locale is queued',
    (await rpc('store_queue_newsletter', [campaign, recipients], ['jsonb', 'jsonb'])).queued === 1,
  )
  check(
    'newsletter replay never duplicates queued email',
    (await rpc('store_queue_newsletter', [campaign, recipients], ['jsonb', 'jsonb'])).queued === 1,
  )
  const newsId = await scalar(
    "select id as value from nerlev.store_notification_outbox where kind='newsletter'",
  )
  check(
    'queued marketing is current before unsubscribe',
    (await rpc('store_notification_current', [newsId], ['uuid'])) === true,
  )
  await rpc('store_unsubscribe_newsletter', [opt.unsubscribeTokenHash], ['text'])
  check(
    'stable unsubscribe token cancels every language for that email',
    Number(
      await scalar(
        "select count(*) as value from nerlev.store_subscriptions where email=$1 and state<>'unsubscribed'",
        [opt.email],
      ),
    ) === 0,
  )
  check(
    'unsubscribe cancels queued/processing marketing and removes private payload',
    (await scalar('select status as value from nerlev.store_notification_outbox where id=$1', [
      newsId,
    ])) === 'cancelled' && (await rpc('store_notification_current', [newsId], ['uuid'])) === false,
  )
  check(
    'old confirmation cannot undo unsubscribe',
    (await rpc('store_confirm_newsletter', [opt.newsletterTokenHash], ['text'])) === false,
  )
  check(
    'queue retry cannot add an unsubscribed recipient',
    (
      await rpc(
        'store_queue_newsletter',
        [{ ...campaign, operationId: id() }, recipients],
        ['jsonb', 'jsonb'],
      )
    ).queued === 0,
  )
  await rejects(
    'Amazon lead cannot use a Portugal destination',
    () =>
      rpc(
        'store_register_audience',
        [audience('amazon', false, { sku: 'B01-pt', country: 'PT' }), 'A-BAD-PT'],
        ['jsonb', 'text'],
      ),
    'store_market_unavailable',
  )
  await rpc(
    'store_save_amazon_destination',
    [
      {
        id: 'local-amazon',
        sku: 'B01-en',
        country: 'GB',
        url: 'https://www.amazon.co.uk/dp/LOCAL',
        editionTitle: 'Local fixture',
        verified: false,
      },
      'local-admin',
    ],
    ['jsonb', 'text'],
  )
  await rejects(
    'unverified external destination does not accept a lead gate',
    () =>
      rpc(
        'store_register_audience',
        [audience('amazon', false, { sku: 'B01-en', country: 'GB' }), 'A-BAD-VERIFIED'],
        ['jsonb', 'text'],
      ),
    'store_market_unavailable',
  )
  current = 'queue leases and completion'
  const orphan = await prepare(await persistQuote([{ sku: 'B01-pt', quantity: 1 }]))
  check(
    'created attempt without Session remains explicitly recoverable',
    orphan.attempt.status === 'creation_pending' && orphan.attempt.checkoutSessionId === null,
  )
  await rpc('store_finish_attempt_check', [orphan.attempt.id, true], ['uuid', 'boolean'])
  check(
    'failed creation retry is postponed without releasing reservation',
    (await scalar(
      "select next_attempt_at>now() and checks=1 and last_error='reconciliation_failed' as value from nerlev.store_payment_attempts where id=$1",
      [orphan.attempt.id],
    )) === true && (await readOrder(orphan.order.id)).paymentStatus === 'unpaid',
  )
  check(
    'operations overview contains destination and audience counts in one projection',
    (await rpc('store_operations_overview')).amazonDestinations.length === 1 &&
      (await rpc('store_operations_overview')).audience.suggestions === 1,
  )
  const claimed = await rpc('store_claim_notifications', [20], ['integer'])
  check(
    'cancelled marketing never appears in claimed jobs',
    !claimed.some((value) => value.id === newsId),
  )
  const inbox = {
    id: 'evt_local_1',
    type: 'checkout.session.completed',
    account: 'direct',
    livemode: false,
    objectId: 'cs_test_local',
    objectKind: 'checkout',
    metadata: { product: 'nerlev_store' },
    raw: {},
  }
  await db.query('insert into nerlev.store_stripe_events(id,event) values($1,$2)', [
    inbox.id,
    inbox,
  ])
  const eventRace = await Promise.all([
    rpc('store_claim_events', [1], ['integer']),
    rpc('store_claim_events', [1], ['integer']),
  ])
  check(
    'simultaneous event claims return one lease in total',
    eventRace.reduce((sum, values) => sum + values.length, 0) === 1,
  )
  await db.exec('reset role')
  check(
    'legacy tables remain unchanged by store fixtures',
    Number(await scalar('select count(*) as value from nerlev.orders')) === 0,
  )
  current = 'ephemeral backup and restore'
  const expectedBalances = await rows(
    'select sku,on_hand,held,allocated from nerlev.store_products order by sku',
  )
  const expectedOrder = await readOrder(second.order.id)
  const archive = await db.dumpDataDir()
  const restored = await PGlite.create({ loadDataDir: archive })
  try {
    check(
      'local restore preserves every physical/reserved/allocated balance',
      JSON.stringify(
        (
          await restored.query(
            'select sku,on_hand,held,allocated from nerlev.store_products order by sku',
          )
        ).rows,
      ) === JSON.stringify(expectedBalances),
    )
    const restoredOrder = (
      await restored.query('select nerlev.store_order_payload($1::uuid) as value', [
        second.order.id,
      ])
    ).rows[0].value
    check(
      'local restore preserves payment, parcels, address and quote snapshots',
      JSON.stringify(restoredOrder) === JSON.stringify(expectedOrder),
    )
    await restored.query('select nerlev.store_dispatch_shipment($1::jsonb)', [dispatch])
    check(
      'replaying dispatch after restore does not consume stock again',
      JSON.stringify(
        (
          await restored.query(
            'select sku,on_hand,held,allocated from nerlev.store_products order by sku',
          )
        ).rows,
      ) === JSON.stringify(expectedBalances),
    )
    check(
      'restore preserves closed anonymous access',
      (
        await restored.query(
          "select has_table_privilege('anon','nerlev.store_orders','SELECT') as value",
        )
      ).rows[0].value === false,
    )
    check(
      'restore preserves unsubscribe state and erased queued marketing payload',
      (
        await restored.query(
          "select count(*) as value from nerlev.store_subscriptions where email=$1 and state<>'unsubscribed'",
          [opt.email],
        )
      ).rows[0].value === 0,
    )
  } finally {
    await restored.close()
  }
  const report = {
    status: 'pass',
    checkedAt: new Date().toISOString(),
    engine: 'PGlite ephemeral PostgreSQL',
    checks,
    sources,
    backupRestore: {
      mechanism: 'PGlite dumpDataDir/loadDataDir',
      archiveBytes: archive.size,
      archivePersisted: false,
      productionBackupTested: false,
    },
    externalDatabaseAccessed: false,
    limitations: [
      'PGlite serializes its connection: Promise.all exercises competing atomic submissions but does not replace native multi-session PostgreSQL concurrency testing.',
      'No Supabase/PostgREST transport, production migration, provider API, email delivery or live billing was exercised.',
    ],
  }
  if (evidence) {
    fs.mkdirSync(path.dirname(evidence), { recursive: true })
    fs.writeFileSync(evidence, JSON.stringify(report, null, 2) + '\n', { flag: 'wx' })
  }
  process.stdout.write(
    JSON.stringify({
      status: report.status,
      checks: checks.length,
      evidenceWritten: !!evidence,
      externalDatabaseAccessed: false,
    }) + '\n',
  )
} catch (error) {
  process.stderr.write(`Store SQL proof failed at ${current}: ${error.message}\n`)
  process.exitCode = 1
} finally {
  await db.close()
}
