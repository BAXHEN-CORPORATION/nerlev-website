-- NerLev launch operation only. Apply to an isolated database first.
-- Payload owns nerlev_cms; this migration never manages that schema or public.
begin;
grant usage on schema nerlev to service_role;

create table nerlev.launch_interests (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  kind text not null check (kind in ('portugal_interest','country_news')),
  country text not null check (country ~ '^[A-Z]{2}$'),
  locale text not null check (locale in ('pt','en','es','fr')),
  quantity integer check (quantity between 1 and 1000),
  preferred_point_key text,
  requested_church text,
  campaign_key text,
  marketing_consent boolean not null default false,
  created_at timestamptz not null default now(),
  unique(email,kind,country),
  check ((kind='portugal_interest' and country='PT' and quantity is not null) or (kind='country_news' and country<>'PT' and quantity is null))
);
create table nerlev.interest_receipts (
  id uuid primary key default gen_random_uuid(),
  interest_id uuid not null references nerlev.launch_interests(id),
  operation_id uuid not null unique,
  reference text not null unique,
  submission jsonb not null,
  created_at timestamptz not null default now()
);
create table nerlev.orders (
  id uuid primary key default gen_random_uuid(),
  operation_id uuid not null unique,
  reference text not null unique,
  email text not null,
  locale text not null check (locale in ('pt','en','es','fr')),
  collector_name text not null,
  offer_id text not null,
  offer_revision integer not null check (offer_revision>0),
  book_code text not null check (book_code='S01'),
  book_title text not null,
  edition_language text not null check (edition_language='pt'),
  quantity integer not null check (quantity between 1 and 1000),
  unit_amount_minor integer not null check (unit_amount_minor=1000),
  total_amount_minor integer not null check (total_amount_minor=quantity*unit_amount_minor),
  currency text not null check (currency='EUR'),
  market_country text not null check (market_country='PT'),
  pickup_point_key text not null,
  pickup_snapshot jsonb not null,
  campaign_key text,
  interest_id uuid references nerlev.launch_interests(id),
  terms_version text not null,
  privacy_version text not null,
  marketing_consent boolean not null default false,
  offer_snapshot jsonb not null,
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid','pending','paid','refund_pending','partially_refunded','refunded','exception')),
  refunded_amount_minor integer not null default 0 check (refunded_amount_minor>=0 and refunded_amount_minor<=total_amount_minor),
  fulfillment_status text not null default 'awaiting_payment' check (fulfillment_status in ('awaiting_payment','awaiting_supply','preparing','in_transit','ready','delivered','on_hold','cancelled')),
  pickup_code_version integer not null default 1 check(pickup_code_version>0),
  pickup_code_hash text unique check(pickup_code_hash is null or pickup_code_hash ~ '^[a-f0-9]{64}$'),
  delivered_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table nerlev.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references nerlev.orders(id),
  book_code text not null check (book_code='S01'),
  edition_language text not null check (edition_language='pt'),
  title text not null,
  quantity integer not null check(quantity between 1 and 1000),
  unit_amount_minor integer not null check(unit_amount_minor=1000),
  total_amount_minor integer not null check(total_amount_minor=quantity*unit_amount_minor)
);
create table nerlev.order_access_tokens (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references nerlev.orders(id),
  token_hash text not null unique check(token_hash ~ '^[a-f0-9]{64}$'),
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);
create table nerlev.payment_attempts (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references nerlev.orders(id),
  operation_id uuid not null unique,
  checkout_session_id text unique,
  checkout_url text,
  payment_intent_id text unique,
  status text not null default 'created' check(status in ('created','open','pending','paid','failed','expired')),
  amount_minor integer not null check(amount_minor>0),
  currency text not null check(currency='EUR'),
  livemode boolean not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index payment_attempts_one_active on nerlev.payment_attempts(order_id) where status in ('created','open','pending');
create table nerlev.stripe_events (
  id text primary key,
  event_type text not null,
  stripe_account text not null,
  livemode boolean not null,
  object_id text not null,
  object_kind text not null,
  metadata jsonb not null default '{}',
  payload jsonb not null default '{}',
  status text not null default 'received' check(status in ('received','processing','applied','failed')),
  attempts integer not null default 0,
  last_error text,
  next_attempt_at timestamptz not null default now(),
  received_at timestamptz not null default now(),
  applied_at timestamptz
);
create index stripe_events_pending on nerlev.stripe_events(next_attempt_at) where status in ('received','failed');
create table nerlev.fulfillment_batches (
  id uuid primary key default gen_random_uuid(),
  point_key text not null,
  book_code text not null default 'S01' check(book_code='S01'),
  edition_language text not null default 'pt' check(edition_language='pt'),
  quantity integer not null check(quantity>0),
  source text not null check(source in ('local_print','alternative_procurement')),
  status text not null default 'preparing' check(status in ('preparing','in_transit','received','cancelled')),
  created_by text not null,
  received_by text,
  received_at timestamptz,
  created_at timestamptz not null default now()
);
create table nerlev.batch_allocations (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references nerlev.fulfillment_batches(id),
  order_id uuid not null references nerlev.orders(id),
  quantity integer not null check(quantity>0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create unique index batch_allocations_one_active on nerlev.batch_allocations(order_id) where active;
create table nerlev.pickup_deliveries (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references nerlev.orders(id),
  point_key text not null,
  quantity integer not null check(quantity>0),
  actor_id text not null,
  operation_id uuid not null unique,
  delivered_at timestamptz not null default now()
);
create table nerlev.order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references nerlev.orders(id),
  event_type text not null,
  actor_id text not null,
  detail jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index order_events_order on nerlev.order_events(order_id,created_at);
create unique index order_events_stripe_event_unique on nerlev.order_events((detail->>'eventId')) where event_type='payment_synchronized' and detail->>'eventId' is not null;
create table nerlev.notification_outbox (
  id uuid primary key default gen_random_uuid(),
  deduplication_key text not null unique,
  kind text not null check(kind in ('interest','order_confirmed','order_ready','order_access','point_changed')),
  email text not null,
  locale text not null check(locale in ('pt','en','es','fr')),
  payload jsonb not null,
  status text not null default 'pending' check(status in ('pending','processing','sent','failed','cancelled')),
  attempts integer not null default 0,
  next_attempt_at timestamptz not null default now(),
  claimed_at timestamptz,
  last_error text,
  sent_at timestamptz,
  created_at timestamptz not null default now()
);
create index notification_outbox_pending on nerlev.notification_outbox(next_attempt_at) where status in ('pending','failed','processing');

create function nerlev.commerce_order_payload(p_id uuid) returns jsonb language sql stable security invoker set search_path=pg_catalog,nerlev as $$
  select jsonb_build_object('id',o.id,'reference',o.reference,'email',o.email,'locale',o.locale,'collectorName',o.collector_name,
    'offerId',o.offer_id,'offerRevision',o.offer_revision,'bookCode',o.book_code,'bookTitle',o.book_title,'editionLanguage',o.edition_language,
    'quantity',o.quantity,'unitAmountMinor',o.unit_amount_minor,'totalAmountMinor',o.total_amount_minor,'currency',o.currency,
    'pickupPointKey',o.pickup_point_key,'pickupPoint',o.pickup_snapshot,'campaignKey',o.campaign_key,'termsVersion',o.terms_version,
    'paymentStatus',o.payment_status,'fulfillmentStatus',o.fulfillment_status,'pickupCodeVersion',o.pickup_code_version,
    'deliveredAt',o.delivered_at,'createdAt',o.created_at) from nerlev.orders o where o.id=p_id;
$$;
create function nerlev.commerce_attempt_payload(p_id uuid) returns jsonb language sql stable security invoker set search_path=pg_catalog,nerlev as $$
 select jsonb_build_object('id',a.id,'orderId',a.order_id,'operationId',a.operation_id,'checkoutSessionId',a.checkout_session_id,'checkoutUrl',a.checkout_url,'status',a.status,'amountMinor',a.amount_minor,'currency',a.currency,'livemode',a.livemode) from nerlev.payment_attempts a where a.id=p_id;
$$;
create function nerlev.register_launch_interest(p_input jsonb,p_reference text) returns jsonb language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare v_interest uuid; v_receipt nerlev.interest_receipts;
begin
  select * into v_receipt from nerlev.interest_receipts where operation_id=(p_input->>'operationId')::uuid;
  if found then return jsonb_build_object('reference',v_receipt.reference); end if;
  insert into nerlev.launch_interests(email,kind,country,locale,quantity,preferred_point_key,requested_church,campaign_key,marketing_consent)
   values(lower(trim(p_input->>'email')),p_input->>'kind',p_input->>'country',p_input->>'locale',(p_input->>'quantity')::integer,p_input->>'preferredPickupPointKey',p_input->>'requestedChurch',p_input->>'campaignKey',coalesce((p_input->>'marketingConsent')::boolean,false))
   on conflict(email,kind,country) do nothing returning id into v_interest;
  if v_interest is null then select id into v_interest from nerlev.launch_interests where email=lower(trim(p_input->>'email')) and kind=p_input->>'kind' and country=p_input->>'country'; end if;
  -- A repeat submission is a durable receipt, not permission to reveal/edit the old interest.
  insert into nerlev.interest_receipts(interest_id,operation_id,reference,submission) values(v_interest,(p_input->>'operationId')::uuid,p_reference,p_input-'website')
   on conflict(operation_id) do nothing returning * into v_receipt;
  if v_receipt.id is null then select * into v_receipt from nerlev.interest_receipts where operation_id=(p_input->>'operationId')::uuid; end if;
  insert into nerlev.notification_outbox(deduplication_key,kind,email,locale,payload)
   values('interest:'||v_receipt.id,'interest',lower(trim(p_input->>'email')),p_input->>'locale',jsonb_build_object('reference',v_receipt.reference)) on conflict(deduplication_key) do nothing;
  return jsonb_build_object('reference',v_receipt.reference);
end;
$$;
create function nerlev.create_preorder(p_draft jsonb) returns jsonb language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare v_input jsonb:=p_draft->'input'; v_offer jsonb:=p_draft->'offer'; v_point jsonb:=p_draft->'point'; v_order nerlev.orders; v_id uuid; v_interest uuid;
begin
  if v_input->>'country' is distinct from 'PT' or v_offer->>'currency' is distinct from 'EUR' or (v_offer->>'unitAmountMinor')::integer is distinct from 1000 or v_offer->>'bookCode' is distinct from 'S01' or v_offer->>'editionLanguage' is distinct from 'pt' or v_point->>'status' is distinct from 'active' or v_point->>'country' is distinct from 'PT' or nullif(v_point->>'key','') is null or v_offer->>'id' is distinct from v_input->>'offerId' or v_point->>'key' is distinct from v_input->>'pickupPointKey' then raise exception 'commerce_market_unavailable'; end if;
  if v_offer->>'status' is distinct from 'active' or (v_offer->>'paymentEnabled')::boolean is distinct from true or (v_offer->>'legalReady')::boolean is distinct from true or nullif(v_offer->>'termsVersion','') is null or nullif(v_offer->>'privacyVersion','') is null or (v_offer->>'closingAt')::timestamptz is null or (v_offer->>'closingAt')::timestamptz<=now() or ((v_offer->>'opensAt')::timestamptz is not null and (v_offer->>'opensAt')::timestamptz>now()) then raise exception 'commerce_offer_closed'; end if;
  if v_input->>'acceptedTermsVersion' is distinct from v_offer->>'termsVersion' then raise exception 'commerce_terms_changed'; end if;
  select * into v_order from nerlev.orders where operation_id=(v_input->>'operationId')::uuid for update;
  if found then
    if v_order.email is distinct from lower(trim(v_input->>'email')) or v_order.quantity is distinct from (v_input->>'quantity')::integer or v_order.pickup_point_key is distinct from v_input->>'pickupPointKey' or v_order.collector_name is distinct from v_input->>'collectorName' or v_order.offer_id is distinct from v_input->>'offerId' then raise exception 'commerce_invalid_input'; end if;
    return nerlev.commerce_order_payload(v_order.id);
  end if;
  select id into v_interest from nerlev.launch_interests where email=lower(trim(v_input->>'email')) and kind='portugal_interest' and country='PT';
  insert into nerlev.orders(operation_id,reference,email,locale,collector_name,offer_id,offer_revision,book_code,book_title,edition_language,quantity,unit_amount_minor,total_amount_minor,currency,market_country,pickup_point_key,pickup_snapshot,campaign_key,interest_id,terms_version,privacy_version,marketing_consent,offer_snapshot)
   values((v_input->>'operationId')::uuid,'P-'||upper(replace(gen_random_uuid()::text,'-','')),lower(trim(v_input->>'email')),v_input->>'locale',v_input->>'collectorName',v_offer->>'id',(v_offer->>'revision')::integer,'S01',v_offer->>'bookTitle','pt',(v_input->>'quantity')::integer,1000,(v_input->>'quantity')::integer*1000,'EUR','PT',v_point->>'key',v_point,v_input->>'campaignKey',v_interest,v_offer->>'termsVersion',v_offer->>'privacyVersion',coalesce((v_input->>'marketingConsent')::boolean,false),v_offer)
   on conflict(operation_id) do nothing returning id into v_id;
  if v_id is null then
    select * into v_order from nerlev.orders where operation_id=(v_input->>'operationId')::uuid for update;
    if v_order.email is distinct from lower(trim(v_input->>'email')) or v_order.quantity is distinct from (v_input->>'quantity')::integer or v_order.pickup_point_key is distinct from v_input->>'pickupPointKey' or v_order.collector_name is distinct from v_input->>'collectorName' or v_order.offer_id is distinct from v_input->>'offerId' then raise exception 'commerce_invalid_input'; end if;
    return nerlev.commerce_order_payload(v_order.id);
  end if;
  insert into nerlev.order_items(order_id,book_code,edition_language,title,quantity,unit_amount_minor,total_amount_minor) values(v_id,'S01','pt',v_offer->>'bookTitle',(v_input->>'quantity')::integer,1000,(v_input->>'quantity')::integer*1000);
  insert into nerlev.order_access_tokens(order_id,token_hash,expires_at) values(v_id,p_draft->>'accessHash',(p_draft->>'accessExpiresAt')::timestamptz);
  insert into nerlev.order_events(order_id,event_type,actor_id) values(v_id,'order_created','customer');
  return nerlev.commerce_order_payload(v_id);
end;
$$;
create function nerlev.begin_checkout_attempt(p_order_id uuid,p_operation_id uuid,p_livemode boolean) returns jsonb language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare v_order nerlev.orders; v_attempt nerlev.payment_attempts;
begin
 select * into v_order from nerlev.orders where id=p_order_id for update;
 if not found then raise exception 'commerce_invalid_input'; end if;
 if v_order.payment_status not in ('unpaid','pending') then raise exception 'commerce_payment_pending'; end if;
 select * into v_attempt from nerlev.payment_attempts where order_id=p_order_id and status in ('created','open','pending','paid') order by created_at desc limit 1;
 if found then return nerlev.commerce_attempt_payload(v_attempt.id); end if;
 insert into nerlev.payment_attempts(order_id,operation_id,amount_minor,currency,livemode) values(p_order_id,case when exists(select 1 from nerlev.payment_attempts where operation_id=p_operation_id) then gen_random_uuid() else p_operation_id end,v_order.total_amount_minor,v_order.currency,p_livemode) returning * into v_attempt;
 return nerlev.commerce_attempt_payload(v_attempt.id);
end;
$$;
create function nerlev.attach_checkout(p_attempt_id uuid,p_session_id text,p_url text) returns void language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare v_attempt nerlev.payment_attempts;
begin
 select * into v_attempt from nerlev.payment_attempts where id=p_attempt_id for update;
 if not found or (v_attempt.checkout_session_id is not null and v_attempt.checkout_session_id<>p_session_id) then raise exception 'commerce_invalid_input'; end if;
 update nerlev.payment_attempts set checkout_session_id=p_session_id,checkout_url=p_url,status=case when status='created' then 'open' else status end,updated_at=now() where id=p_attempt_id;
end;
$$;
create function nerlev.issue_order_access(p_order_id uuid,p_hash text,p_expires_at timestamptz,p_payload jsonb) returns void language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare v_order nerlev.orders;
begin
 select * into v_order from nerlev.orders where id=p_order_id;
 if not found then raise exception 'commerce_invalid_input'; end if;
 insert into nerlev.order_access_tokens(order_id,token_hash,expires_at) values(p_order_id,p_hash,p_expires_at);
 insert into nerlev.notification_outbox(deduplication_key,kind,email,locale,payload) values('access:'||p_hash,'order_access',v_order.email,v_order.locale,p_payload||jsonb_build_object('reference',v_order.reference));
end;
$$;

create function nerlev.apply_stripe_payment(p_payment jsonb,p_event_id text,p_access jsonb) returns void language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare v_attempt nerlev.payment_attempts; v_order nerlev.orders; v_state text:=p_payment->>'state'; v_refunded integer:=coalesce((p_payment->>'refundedMinor')::integer,0); v_financial text; v_token text;
begin
 if v_state is null or v_state not in ('paid','pending','failed','expired','exception') then raise exception 'commerce_invalid_input'; end if;
 select * into v_order from nerlev.orders where id=(p_payment->>'orderId')::uuid for update;
 if not found then raise exception 'commerce_invalid_input'; end if;
 select * into v_attempt from nerlev.payment_attempts where id=(p_payment->>'attemptId')::uuid for update;
 if not found or v_attempt.order_id is distinct from v_order.id or p_payment->>'product' is distinct from 'nerlev' or upper(p_payment->>'currency') is distinct from v_order.currency or (p_payment->>'amountMinor')::integer is distinct from v_order.total_amount_minor or (p_payment->>'livemode')::boolean is distinct from v_attempt.livemode or nullif(p_payment->>'sessionId','') is null or (v_attempt.checkout_session_id is not null and v_attempt.checkout_session_id is distinct from p_payment->>'sessionId') then raise exception 'commerce_payment_mismatch'; end if;
 if v_refunded<0 or v_refunded>v_order.total_amount_minor then raise exception 'commerce_payment_mismatch'; end if;
 if p_event_id is not null and exists(select 1 from nerlev.order_events where order_id=v_order.id and event_type='payment_synchronized' and detail->>'eventId'=p_event_id) then return; end if;
 update nerlev.payment_attempts set checkout_session_id=p_payment->>'sessionId',payment_intent_id=p_payment->>'paymentIntentId',updated_at=now() where id=v_attempt.id;
 if v_state='paid' then
   v_refunded:=greatest(v_refunded,v_order.refunded_amount_minor);
   v_financial:=case when v_refunded=v_order.total_amount_minor then 'refunded' when v_refunded>0 then 'partially_refunded' when coalesce((p_payment->>'refundPending')::boolean,false) then 'refund_pending' else 'paid' end;
   update nerlev.payment_attempts set status='paid' where id=v_attempt.id;
   update nerlev.orders set payment_status=v_financial,refunded_amount_minor=v_refunded,
     fulfillment_status=case when v_financial<>'paid' and fulfillment_status<>'delivered' then 'on_hold' when fulfillment_status='awaiting_payment' then 'awaiting_supply' else fulfillment_status end,updated_at=now() where id=v_order.id;
   if v_financial<>'paid' then
     update nerlev.notification_outbox set status='cancelled',payload='{}'::jsonb,last_error='superseded' where kind='order_ready' and payload->>'orderId'=v_order.id::text and status in ('pending','processing','failed');
   end if;
   if v_order.payment_status in ('unpaid','pending') then
     if nullif(p_access->>'hash','') is null or nullif(p_access->>'token','') is null then raise exception 'commerce_invalid_input'; end if;
     insert into nerlev.order_access_tokens(order_id,token_hash,expires_at) values(v_order.id,p_access->>'hash',(p_access->>'expiresAt')::timestamptz);
     v_token:=p_access->>'token';
     insert into nerlev.notification_outbox(deduplication_key,kind,email,locale,payload) values('confirmed:'||v_order.id,'order_confirmed',v_order.email,v_order.locale,jsonb_build_object('reference',v_order.reference,'orderId',v_order.id,'quantity',v_order.quantity,'accessUrl',(p_access->>'siteUrl')||'/'||v_order.locale||'/pedido/'||v_token)) on conflict(deduplication_key) do nothing;
   end if;
 elsif v_state='exception' then
   update nerlev.notification_outbox set status='cancelled',payload='{}'::jsonb,last_error='superseded' where kind='order_ready' and payload->>'orderId'=v_order.id::text and status in ('pending','processing','failed');
   update nerlev.orders set payment_status='exception',fulfillment_status=case when fulfillment_status='delivered' then fulfillment_status else 'on_hold' end,updated_at=now() where id=v_order.id;
 elsif v_order.payment_status in ('unpaid','pending') then
   update nerlev.payment_attempts set status=case when v_state='expired' then 'expired' when v_state='failed' then 'failed' else 'pending' end where id=v_attempt.id and status<>'paid';
   update nerlev.orders set payment_status=case when v_state in ('expired','failed') then 'unpaid' else 'pending' end,updated_at=now() where id=v_order.id;
 end if;
 if p_event_id is not null or exists(select 1 from nerlev.orders o where o.id=v_order.id and (o.payment_status is distinct from v_order.payment_status or o.fulfillment_status is distinct from v_order.fulfillment_status or o.refunded_amount_minor is distinct from v_order.refunded_amount_minor)) then
  insert into nerlev.order_events(order_id,event_type,actor_id,detail) values(v_order.id,'payment_synchronized','stripe',jsonb_build_object('eventId',p_event_id,'state',v_state,'refundedMinor',v_refunded));
 end if;
end;
$$;
create function nerlev.claim_stripe_events(p_limit integer) returns jsonb language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare v_result jsonb;
begin
 with picked as (select id from nerlev.stripe_events where (status in ('received','failed') or (status='processing' and next_attempt_at<now())) and next_attempt_at<=now() and attempts<20 order by received_at for update skip locked limit least(greatest(p_limit,1),50)), claimed as (
  update nerlev.stripe_events e set status='processing',attempts=e.attempts+1,next_attempt_at=now()+interval '5 minutes' from picked where e.id=picked.id returning e.*)
 select coalesce(jsonb_agg(jsonb_build_object('id',id,'type',event_type,'account',stripe_account,'livemode',livemode,'objectId',object_id,'objectKind',object_kind,'metadata',metadata,'raw',payload)),'[]'::jsonb) into v_result from claimed;
 return v_result;
end;
$$;
create function nerlev.deliver_order(p_order_id uuid,p_point_keys text[],p_actor_id text,p_operation_id uuid) returns jsonb language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare v_order nerlev.orders;
begin
 select * into v_order from nerlev.orders where id=p_order_id for update;
 if not found or not coalesce(v_order.pickup_point_key=any(p_point_keys),false) then return jsonb_build_object('kind','not_allowed','deliveredAt',null); end if;
 if v_order.fulfillment_status='delivered' then return jsonb_build_object('kind','already_delivered','deliveredAt',v_order.delivered_at); end if;
 if v_order.payment_status<>'paid' or v_order.fulfillment_status<>'ready' then return jsonb_build_object('kind','not_ready','deliveredAt',null); end if;
 insert into nerlev.pickup_deliveries(order_id,point_key,quantity,actor_id,operation_id) values(v_order.id,v_order.pickup_point_key,v_order.quantity,p_actor_id,p_operation_id);
 update nerlev.orders set fulfillment_status='delivered',delivered_at=now(),updated_at=now() where id=v_order.id returning * into v_order;
 insert into nerlev.order_events(order_id,event_type,actor_id,detail) values(v_order.id,'delivered',p_actor_id,jsonb_build_object('pointKey',v_order.pickup_point_key,'quantity',v_order.quantity,'operationId',p_operation_id));
 return jsonb_build_object('kind','delivered','deliveredAt',v_order.delivered_at);
end;
$$;
create function nerlev.allocate_order_to_batch(p_order_id uuid,p_batch_id uuid,p_actor_id text) returns void language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare v_order nerlev.orders; v_batch nerlev.fulfillment_batches; v_allocated integer;
begin
 select * into v_batch from nerlev.fulfillment_batches where id=p_batch_id for update;
 select * into v_order from nerlev.orders where id=p_order_id for update;
 if v_batch.id is null or v_order.id is null or v_order.payment_status<>'paid' or v_order.fulfillment_status in ('delivered','cancelled','on_hold') or v_batch.status='cancelled' or v_batch.point_key<>v_order.pickup_point_key then raise exception 'commerce_invalid_input'; end if;
 if exists(select 1 from nerlev.batch_allocations where batch_id=p_batch_id and order_id=p_order_id and active) then return; end if;
 select coalesce(sum(quantity),0) into v_allocated from nerlev.batch_allocations where batch_id=p_batch_id and active;
 if v_allocated+v_order.quantity>v_batch.quantity then raise exception 'commerce_invalid_input'; end if;
 insert into nerlev.batch_allocations(batch_id,order_id,quantity) values(p_batch_id,p_order_id,v_order.quantity);
 update nerlev.orders set fulfillment_status='preparing',updated_at=now() where id=p_order_id;
 insert into nerlev.order_events(order_id,event_type,actor_id,detail) values(p_order_id,'batch_allocated',p_actor_id,jsonb_build_object('batchId',p_batch_id));
end;
$$;
create function nerlev.receive_fulfillment_batch(p_batch_id uuid,p_actor_id text) returns jsonb language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare v_batch nerlev.fulfillment_batches; v_result jsonb;
begin
 select * into v_batch from nerlev.fulfillment_batches where id=p_batch_id for update;
 if not found or v_batch.status='cancelled' then raise exception 'commerce_invalid_input'; end if;
 update nerlev.fulfillment_batches set status='received',received_at=coalesce(received_at,now()),received_by=coalesce(received_by,p_actor_id) where id=p_batch_id;
 select coalesce(jsonb_agg(nerlev.commerce_order_payload(a.order_id)),'[]'::jsonb) into v_result from nerlev.batch_allocations a where a.batch_id=p_batch_id and a.active;
 return v_result;
end;
$$;
create function nerlev.mark_order_ready(p_order_id uuid,p_batch_id uuid,p_code_hash text,p_actor_id text,p_payload jsonb) returns void language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare v_order nerlev.orders;
begin
 select * into v_order from nerlev.orders where id=p_order_id for update;
 if not found or v_order.payment_status<>'paid' or v_order.fulfillment_status in ('delivered','cancelled','on_hold') then raise exception 'commerce_invalid_input'; end if;
 if not exists(select 1 from nerlev.batch_allocations a join nerlev.fulfillment_batches b on b.id=a.batch_id where a.order_id=p_order_id and a.batch_id=p_batch_id and a.active and a.quantity=v_order.quantity and b.status='received' and b.point_key=v_order.pickup_point_key) then raise exception 'commerce_invalid_input'; end if;
 if p_code_hash is null or p_code_hash !~ '^[a-f0-9]{64}$' then raise exception 'commerce_invalid_input'; end if;
 if v_order.fulfillment_status='ready' and v_order.pickup_code_hash=p_code_hash then return; end if;
 if p_payload->>'accessHash' is not null then
   insert into nerlev.order_access_tokens(order_id,token_hash,expires_at) values(p_order_id,p_payload->>'accessHash',(p_payload->>'accessExpiresAt')::timestamptz);
 end if;
 update nerlev.orders set fulfillment_status='ready',pickup_code_hash=p_code_hash,updated_at=now() where id=p_order_id;
 insert into nerlev.notification_outbox(deduplication_key,kind,email,locale,payload) values('ready:'||p_order_id||':'||v_order.pickup_code_version,'order_ready',v_order.email,v_order.locale,(p_payload-'accessHash'-'accessExpiresAt')||jsonb_build_object('reference',v_order.reference,'orderId',v_order.id)) on conflict(deduplication_key) do nothing;
 if v_order.fulfillment_status<>'ready' then insert into nerlev.order_events(order_id,event_type,actor_id,detail) values(p_order_id,'ready',p_actor_id,jsonb_build_object('batchId',p_batch_id)); end if;
end;
$$;
create function nerlev.change_order_pickup(p_order_id uuid,p_point jsonb,p_actor_id text) returns void language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare v_order nerlev.orders;
begin
 select * into v_order from nerlev.orders where id=p_order_id for update;
 if not found or v_order.fulfillment_status in ('delivered','cancelled') or v_order.payment_status not in ('unpaid','pending','paid') or p_point->>'country' is distinct from 'PT' or p_point->>'status' is distinct from 'active' or nullif(p_point->>'key','') is null or nullif(p_point#>>'{address,line1}','') is null then raise exception 'commerce_invalid_input'; end if;
 update nerlev.notification_outbox set status='cancelled',payload='{}'::jsonb,last_error='superseded' where kind='order_ready' and payload->>'orderId'=p_order_id::text and status in ('pending','processing','failed');
 update nerlev.batch_allocations set active=false where order_id=p_order_id and active;
 update nerlev.orders set pickup_point_key=p_point->>'key',pickup_snapshot=p_point,fulfillment_status=case when payment_status='paid' then 'awaiting_supply' else 'awaiting_payment' end,pickup_code_hash=null,pickup_code_version=pickup_code_version+1,updated_at=now() where id=p_order_id;
 insert into nerlev.order_events(order_id,event_type,actor_id,detail) values(p_order_id,'pickup_changed',p_actor_id,jsonb_build_object('previous',v_order.pickup_snapshot,'current',p_point));
 insert into nerlev.notification_outbox(deduplication_key,kind,email,locale,payload) values('point:'||p_order_id||':'||(v_order.pickup_code_version+1),'point_changed',v_order.email,v_order.locale,jsonb_build_object('reference',v_order.reference,'point',p_point));
end;
$$;
create function nerlev.claim_commerce_notifications(p_limit integer) returns jsonb language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare v_result jsonb;
begin
 with picked as (select id from nerlev.notification_outbox where (status in ('pending','failed') or (status='processing' and claimed_at<now()-interval '10 minutes')) and next_attempt_at<=now() and attempts<12 order by created_at for update skip locked limit least(greatest(p_limit,1),50)), claimed as (
 update nerlev.notification_outbox n set status='processing',claimed_at=now(),attempts=n.attempts+1 from picked where n.id=picked.id returning n.*)
 select coalesce(jsonb_agg(jsonb_build_object('id',id,'kind',kind,'email',email,'locale',locale,'payload',payload,'attempts',attempts)),'[]'::jsonb) into v_result from claimed;
 return v_result;
end;
$$;

-- Explicit privileges for only the objects introduced here; no default-grant changes.
create function nerlev.commerce_batches_overview() returns jsonb language sql stable security invoker set search_path=pg_catalog,nerlev as $$
 select coalesce(jsonb_agg(row_payload),'[]'::jsonb) from (
 select jsonb_build_object('id',b.id,'pointKey',b.point_key,'quantity',b.quantity,'source',b.source,'status',b.status,'allocatedQuantity',coalesce((select sum(a.quantity) from nerlev.batch_allocations a where a.batch_id=b.id and a.active),0),'orderIds',coalesce((select jsonb_agg(a.order_id) from nerlev.batch_allocations a where a.batch_id=b.id and a.active),'[]'::jsonb),'receivedAt',b.received_at,'createdAt',b.created_at) as row_payload
 from nerlev.fulfillment_batches b order by b.created_at desc limit 500) recent;
$$;
-- Explicit administrative recovery. Active leases and cancelled/sent jobs are never reopened.
create function nerlev.reopen_failed_commerce_jobs() returns jsonb language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare v_events integer; v_notifications integer;
begin
 update nerlev.stripe_events set status='received',attempts=0,next_attempt_at=now(),last_error=null
   where attempts>=20 and (status='failed' or (status='processing' and next_attempt_at<=now()));
 get diagnostics v_events = row_count;
 update nerlev.notification_outbox set status='pending',attempts=0,next_attempt_at=now(),claimed_at=null,last_error=null
   where attempts>=12 and (status='failed' or (status='processing' and claimed_at<now()-interval '10 minutes'));
 get diagnostics v_notifications = row_count;
 return jsonb_build_object('stripeEventsReopened',v_events,'notificationsReopened',v_notifications);
end;
$$;

create function nerlev.commerce_operations_stats() returns jsonb language sql stable security invoker set search_path=pg_catalog,nerlev as $$
 select jsonb_build_object('totalOrders',count(*),'paidOrders',count(*) filter(where payment_status='paid'),'pendingOrders',count(*) filter(where payment_status in ('unpaid','pending')),'readyOrders',count(*) filter(where fulfillment_status='ready' and payment_status='paid'),'deliveredOrders',count(*) filter(where fulfillment_status='delivered'),'paidCopies',coalesce(sum(quantity) filter(where payment_status='paid'),0),'confirmedGrossMinor',coalesce(sum(total_amount_minor) filter(where payment_status in ('paid','refund_pending','partially_refunded','refunded','exception')),0),'refundedAmountMinor',coalesce(sum(refunded_amount_minor),0),'openStripeEvents',(select count(*) from nerlev.stripe_events where status<>'applied'),'failedNotifications',(select count(*) from nerlev.notification_outbox where status='failed'),'exhaustedStripeEvents',(select count(*) from nerlev.stripe_events where attempts>=20 and (status='failed' or (status='processing' and next_attempt_at<=now()))),'exhaustedNotifications',(select count(*) from nerlev.notification_outbox where attempts>=12 and (status='failed' or (status='processing' and claimed_at<now()-interval '10 minutes')))) from nerlev.orders;
$$;
do $$ declare v_name text; begin
 foreach v_name in array array['launch_interests','interest_receipts','orders','order_items','order_access_tokens','payment_attempts','stripe_events','fulfillment_batches','batch_allocations','pickup_deliveries','order_events','notification_outbox'] loop
   execute format('alter table nerlev.%I enable row level security',v_name);
   execute format('revoke all on table nerlev.%I from public, anon, authenticated',v_name);
   execute format('grant select,insert,update,delete on table nerlev.%I to service_role',v_name);
 end loop;
end $$;
do $$ declare v_signature text; begin
 foreach v_signature in array array[
  'nerlev.commerce_order_payload(uuid)','nerlev.commerce_attempt_payload(uuid)','nerlev.register_launch_interest(jsonb,text)',
  'nerlev.create_preorder(jsonb)','nerlev.begin_checkout_attempt(uuid,uuid,boolean)','nerlev.attach_checkout(uuid,text,text)',
  'nerlev.issue_order_access(uuid,text,timestamptz,jsonb)','nerlev.apply_stripe_payment(jsonb,text,jsonb)',
  'nerlev.claim_stripe_events(integer)','nerlev.deliver_order(uuid,text[],text,uuid)','nerlev.allocate_order_to_batch(uuid,uuid,text)',
  'nerlev.receive_fulfillment_batch(uuid,text)','nerlev.mark_order_ready(uuid,uuid,text,text,jsonb)',
  'nerlev.change_order_pickup(uuid,jsonb,text)','nerlev.claim_commerce_notifications(integer)',
  'nerlev.commerce_batches_overview()','nerlev.commerce_operations_stats()','nerlev.reopen_failed_commerce_jobs()'
 ] loop
  execute 'revoke execute on function '||v_signature||' from public, anon, authenticated';
  execute 'grant execute on function '||v_signature||' to service_role';
 end loop;
end $$;
commit;
