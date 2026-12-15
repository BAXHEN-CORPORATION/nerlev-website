-- Postal store v2. Additive, service-only, and isolated from the launch/pickup flow.
-- No remote execution or automatic production migration is part of this file.
begin;

create table nerlev.store_settings (id boolean primary key default true check(id), policy jsonb not null, updated_at timestamptz not null default now());
create table nerlev.store_products (
 sku text primary key, data jsonb not null, on_hand integer not null default 0,
 held integer not null default 0, allocated integer not null default 0,
 check(on_hand>=0 and held>=0 and allocated>=0 and on_hand>=held+allocated),
 check(data->>'sku'=sku), check((data->>'revision')::integer>0),
 check((data->>'unitAmountMinor')::integer>0 and data->>'currency'='EUR'),
 check(data->>'status' in ('draft','active','paused')),
 check(data->>'saleKind' in ('stock','preorder')),
 updated_at timestamptz not null default now()
);
create table nerlev.store_operations (operation_id uuid primary key, kind text not null, fingerprint text not null, result jsonb, created_at timestamptz not null default now());
create table nerlev.store_quotes (id uuid primary key, input jsonb not null, quote jsonb not null, created_at timestamptz not null default now());
create table nerlev.store_orders (
 id uuid primary key default gen_random_uuid(), operation_id uuid not null unique,
 reference text not null unique, name text not null, email text not null, address jsonb not null,
 locale text not null check(locale in ('pt','en','es','fr')), quote jsonb not null,
 payment_status text not null default 'unpaid' check(payment_status in ('unpaid','pending','paid','refund_pending','partially_refunded','refunded','exception')),
 fulfillment_status text not null default 'awaiting_payment' check(fulfillment_status in ('awaiting_payment','awaiting_supply','preparing','partially_shipped','shipped','delivered','on_hold','cancelled')),
 livemode boolean not null, refunded_minor integer not null default 0 check(refunded_minor>=0),
 site_url text not null, marketing_consent boolean not null default false,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table nerlev.store_order_items (order_id uuid not null references nerlev.store_orders(id), sku text not null references nerlev.store_products(sku), quantity integer not null check(quantity>0), snapshot jsonb not null, primary key(order_id,sku));
create table nerlev.store_shipments (
 id uuid primary key default gen_random_uuid(), order_id uuid not null references nerlev.store_orders(id), key text not null,
 snapshot jsonb not null, status text not null default 'awaiting_payment' check(status in ('awaiting_payment','awaiting_supply','preparing','shipped','delivered','on_hold','cancelled')),
 tracking_code text, tracking_url text, actual_postage_minor integer check(actual_postage_minor>=0), actual_packaging_minor integer check(actual_packaging_minor>=0), shipped_at timestamptz, delivered_at timestamptz,
 unique(order_id,key)
);
create table nerlev.store_reservations (
 shipment_id uuid not null references nerlev.store_shipments(id), sku text not null references nerlev.store_products(sku), quantity integer not null check(quantity>0),
 state text not null check(state in ('held','allocated','released','consumed')), primary key(shipment_id,sku)
);
create table nerlev.store_inventory_movements (
 id uuid primary key default gen_random_uuid(), movement_key text not null unique, sku text not null references nerlev.store_products(sku),
 on_hand_delta integer not null, held_delta integer not null, allocated_delta integer not null,
 reason text not null, actor_id text not null, order_id uuid references nerlev.store_orders(id), shipment_id uuid references nerlev.store_shipments(id), created_at timestamptz not null default now()
);
create table nerlev.store_payment_attempts (
 id uuid primary key default gen_random_uuid(), order_id uuid not null unique references nerlev.store_orders(id), operation_id uuid not null unique,
 expires_at_epoch bigint not null check(expires_at_epoch>0), status text not null default 'creation_pending' check(status in ('creation_pending','open','pending','paid','failed','expired')),
 checkout_session_id text unique, checkout_url text, payment_intent_id text unique, livemode boolean not null,
 checks integer not null default 0, next_attempt_at timestamptz not null default now(), last_error text,
 return_url text not null, cancel_url text not null, updated_at timestamptz not null default now(), created_at timestamptz not null default now()
);
create table nerlev.store_access_tokens (hash text primary key check(hash ~ '^[a-f0-9]{64}$'), order_id uuid not null references nerlev.store_orders(id), expires_at timestamptz not null, revoked_at timestamptz);
create table nerlev.store_order_events (id uuid primary key default gen_random_uuid(), order_id uuid references nerlev.store_orders(id), kind text not null, actor_id text not null, deduplication_key text unique, detail jsonb not null default '{}', created_at timestamptz not null default now());
create table nerlev.store_stripe_events (
 id text primary key, event jsonb not null, status text not null default 'received' check(status in ('received','processing','applied','failed')),
 attempts integer not null default 0, next_attempt_at timestamptz not null default now(), claimed_at timestamptz, last_error text, applied_at timestamptz
);
create table nerlev.store_notification_outbox (
 id uuid primary key default gen_random_uuid(), deduplication_key text not null unique,
 kind text not null check(kind in ('order_confirmed','shipment_sent','order_access','payment_updated','newsletter_confirmation','newsletter')),
 email text not null, locale text not null check(locale in ('pt','en','es','fr')), order_id uuid references nerlev.store_orders(id), payload jsonb not null,
 status text not null default 'pending' check(status in ('pending','processing','sent','failed','cancelled')), attempts integer not null default 0,
 next_attempt_at timestamptz not null default now(), claimed_at timestamptz, last_error text, sent_at timestamptz
);
create table nerlev.store_amazon_destinations (id text primary key, data jsonb not null);
create unique index store_amazon_market on nerlev.store_amazon_destinations((data->>'sku'),(data->>'country'));
create table nerlev.store_audience_submissions (
 id uuid primary key default gen_random_uuid(), operation_id uuid not null unique, reference text not null unique,
 kind text not null check(kind in ('amazon','newsletter','suggestion')), email text not null, locale text not null check(locale in ('pt','en','es','fr')),
 submission jsonb not null, created_at timestamptz not null default now()
);
create table nerlev.store_subscriptions (
 id uuid primary key default gen_random_uuid(), email text not null, locale text not null check(locale in ('pt','en','es','fr')),
 state text not null check(state in ('pending','confirmed','unsubscribed')), generation integer not null default 1,
 submission_id uuid not null references nerlev.store_audience_submissions(id), confirmed_at timestamptz, unsubscribed_at timestamptz, unique(email,locale)
);
create table nerlev.store_audience_tokens (
 hash text primary key check(hash ~ '^[a-f0-9]{64}$'), subscription_id uuid not null references nerlev.store_subscriptions(id),
 purpose text not null check(purpose in ('confirm','unsubscribe')), generation integer not null, expires_at timestamptz, consumed_at timestamptz
);
create table nerlev.store_newsletter_campaigns (operation_id uuid primary key, input jsonb not null, created_at timestamptz not null default now());
create index store_attempts_pending on nerlev.store_payment_attempts(updated_at) where status in ('creation_pending','open','pending');
create index store_outbox_pending on nerlev.store_notification_outbox(next_attempt_at) where status in ('pending','failed','processing');

create function nerlev.store_claim_operation(p_id uuid,p_kind text,p_fingerprint text) returns jsonb language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare v nerlev.store_operations;
begin
 if p_id is null or nullif(p_fingerprint,'') is null then raise exception 'store_invalid_input'; end if;
 insert into nerlev.store_operations(operation_id,kind,fingerprint) values(p_id,p_kind,p_fingerprint) on conflict do nothing;
 select * into v from nerlev.store_operations where operation_id=p_id for update;
 if v.kind<>p_kind or v.fingerprint<>p_fingerprint then raise exception 'store_invalid_input'; end if;
 return v.result;
end $$;

create function nerlev.store_apply_payment(p_payment jsonb,p_event_id text,p_access jsonb) returns void language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare o nerlev.store_orders; a nerlev.store_payment_attempts; s nerlev.store_shipments; r nerlev.store_reservations; alloc jsonb; fin text; refunded integer; state text:=p_payment->>'state'; failed_supply boolean:=false; old_fin text;
begin
 select * into o from nerlev.store_orders where id=(p_payment->>'orderId')::uuid for update;
 if not found then raise exception 'store_invalid_input'; end if;
 perform 1 from nerlev.store_products where sku in (select sku from nerlev.store_order_items where order_id=o.id) order by sku for update;
 select * into a from nerlev.store_payment_attempts where id=(p_payment->>'attemptId')::uuid for update;
 if not found or a.order_id<>o.id or p_payment->>'product' is distinct from 'nerlev_store' or upper(p_payment->>'currency') is distinct from 'EUR' or (p_payment->>'amountMinor')::integer is distinct from (o.quote->>'totalMinor')::integer or (p_payment->>'livemode')::boolean is distinct from a.livemode or nullif(p_payment->>'sessionId','') is null or (a.checkout_session_id is not null and a.checkout_session_id<>p_payment->>'sessionId') or state not in ('paid','pending','failed','expired','exception') then raise exception 'store_invalid_input'; end if;
 if p_event_id is not null and exists(select 1 from nerlev.store_order_events where deduplication_key='stripe:'||p_event_id) then return; end if;
 refunded:=greatest(o.refunded_minor,coalesce((p_payment->>'refundedMinor')::integer,0));
 if coalesce((p_payment->>'refundedMinor')::integer,0)<0 or refunded>(o.quote->>'totalMinor')::integer then raise exception 'store_invalid_input'; end if;
 old_fin:=o.payment_status;
 update nerlev.store_payment_attempts set checkout_session_id=p_payment->>'sessionId',payment_intent_id=p_payment->>'paymentIntentId',updated_at=now() where id=a.id;
 if state='paid' then
  fin:=case when refunded=(o.quote->>'totalMinor')::integer then 'refunded' when refunded>0 then 'partially_refunded' when coalesce((p_payment->>'refundPending')::boolean,false) then 'refund_pending' when old_fin='exception' and not coalesce((p_payment->>'disputeResolved')::boolean,false) then 'exception' else 'paid' end;
  update nerlev.store_orders set payment_status=fin,refunded_minor=refunded,updated_at=now() where id=o.id;
  update nerlev.store_payment_attempts set status='paid' where id=a.id;
  if fin='paid' and old_fin in ('unpaid','pending') then
   -- Inventory changes roll back together on late-payment shortage; financial truth survives.
   begin
    for s in select * from nerlev.store_shipments where order_id=o.id and status not in ('shipped','delivered') order by key for update loop
     if s.snapshot->>'saleKind'='preorder' then update nerlev.store_shipments set status='awaiting_supply' where id=s.id;
     else
      for alloc in select value from jsonb_array_elements(s.snapshot->'allocations') loop
       select * into r from nerlev.store_reservations where shipment_id=s.id and sku=alloc->>'sku' for update;
       if r.state='held' then perform nerlev.store_move_stock(r.sku,0,-r.quantity,r.quantity,'paid:'||a.id||':'||s.id||':'||r.sku,'payment_allocated','stripe',o.id,s.id);
       elsif r.state is distinct from 'allocated' then perform nerlev.store_move_stock(alloc->>'sku',0,0,(alloc->>'quantity')::integer,'late-paid:'||a.id||':'||s.id||':'||(alloc->>'sku'),'late_payment_allocated','stripe',o.id,s.id); end if;
       insert into nerlev.store_reservations(shipment_id,sku,quantity,state) values(s.id,alloc->>'sku',(alloc->>'quantity')::integer,'allocated') on conflict(shipment_id,sku) do update set state='allocated';
      end loop;
      update nerlev.store_shipments set status='preparing' where id=s.id;
     end if;
    end loop;
   exception when raise_exception then
    if sqlerrm<>'store_out_of_stock' then raise; end if;
    failed_supply:=true;
    update nerlev.store_shipments set status='on_hold' where order_id=o.id and status not in ('shipped','delivered');
   end;
   if nullif(p_access->>'hash','') is null or nullif(p_access->>'token','') is null then raise exception 'store_invalid_input'; end if;
   insert into nerlev.store_access_tokens(hash,order_id,expires_at) values(p_access->>'hash',o.id,(p_access->>'expiresAt')::timestamptz) on conflict(hash) do nothing;
   perform nerlev.store_enqueue('confirmed:'||o.id,'order_confirmed',o.email,o.locale,o.id,jsonb_build_object('reference',o.reference,'orderId',o.id,'accessUrl',(p_access->>'siteUrl')||'/'||o.locale||'/loja/pedido/'||(p_access->>'token'),'supplyOnHold',failed_supply));
  elsif fin<>'paid' then
   for r in select rr.* from nerlev.store_reservations rr join nerlev.store_shipments sh on sh.id=rr.shipment_id where sh.order_id=o.id and sh.status not in ('shipped','delivered') and rr.state in ('held','allocated') order by rr.sku,rr.shipment_id for update of rr loop
    if refunded>0 then
     perform nerlev.store_move_stock(r.sku,0,case when r.state='held' then -r.quantity else 0 end,case when r.state='allocated' then -r.quantity else 0 end,'refund-release:'||r.shipment_id||':'||r.sku||':'||refunded,'refund_released','stripe',o.id,r.shipment_id);
     update nerlev.store_reservations set state='released' where shipment_id=r.shipment_id and sku=r.sku;
    end if;
   end loop;
   update nerlev.store_shipments set status=case when fin='refunded' then 'cancelled' else 'on_hold' end where order_id=o.id and status not in ('shipped','delivered');
   update nerlev.store_notification_outbox set status='cancelled',payload='{}',last_error='superseded' where order_id=o.id and kind='shipment_sent' and status in ('pending','processing','failed');
  elsif old_fin='exception' and coalesce((p_payment->>'disputeResolved')::boolean,false) then
   update nerlev.store_shipments set status='awaiting_supply' where order_id=o.id and status='on_hold';
  end if;
 elsif state='exception' then
  update nerlev.store_orders set payment_status='exception',refunded_minor=refunded,updated_at=now() where id=o.id;
  update nerlev.store_shipments set status='on_hold' where order_id=o.id and status not in ('shipped','delivered');
 elsif old_fin in ('unpaid','pending') then
  update nerlev.store_payment_attempts set status=case when state in ('failed','expired') then state else 'pending' end where id=a.id;
  update nerlev.store_orders set payment_status=case when state in ('failed','expired') then 'unpaid' else 'pending' end,updated_at=now() where id=o.id;
  if state in ('failed','expired') then
   for r in select rr.* from nerlev.store_reservations rr join nerlev.store_shipments sh on sh.id=rr.shipment_id where sh.order_id=o.id and rr.state='held' order by rr.sku,rr.shipment_id for update of rr loop
    perform nerlev.store_move_stock(r.sku,0,-r.quantity,0,'terminal-release:'||a.id||':'||r.shipment_id||':'||r.sku,'checkout_'||state,'stripe',o.id,r.shipment_id);
    update nerlev.store_reservations set state='released' where shipment_id=r.shipment_id and sku=r.sku;
   end loop;
   update nerlev.store_shipments set status='cancelled' where order_id=o.id and status='awaiting_payment';
  end if;
 end if;
 perform nerlev.store_recompute_fulfillment(o.id);
 if state in ('exception','paid') and old_fin is distinct from (select payment_status from nerlev.store_orders where id=o.id) and old_fin not in ('unpaid','pending') then
  perform nerlev.store_enqueue('payment:'||o.id||':'||state||':'||refunded||':'||coalesce(p_payment->>'refundPending','false')||':'||coalesce(p_payment->>'disputeResolved','false'),'payment_updated',o.email,o.locale,o.id,jsonb_build_object('reference',o.reference,'orderId',o.id,'paymentStatus',(select payment_status from nerlev.store_orders where id=o.id)));
 end if;
 insert into nerlev.store_order_events(order_id,kind,actor_id,deduplication_key,detail) values(o.id,'payment_synchronized','stripe',case when p_event_id is null then null else 'stripe:'||p_event_id end,jsonb_build_object('state',state,'refundedMinor',refunded));
end $$;

create function nerlev.store_adjust_inventory(p_sku text,p_delta integer,p_reason text,p_operation_id uuid,p_actor text) returns void language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare result jsonb;
begin
 if nullif(trim(p_actor),'') is null or length(trim(p_reason))<3 then raise exception 'store_invalid_input'; end if;
 result:=nerlev.store_claim_operation(p_operation_id,'inventory',jsonb_build_object('sku',p_sku,'delta',p_delta,'reason',p_reason,'actor',p_actor)::text);
 if result is not null then return; end if;
 perform nerlev.store_move_stock(p_sku,p_delta,0,0,'adjust:'||p_operation_id,p_reason,p_actor);
 update nerlev.store_operations set result='{"applied":true}' where operation_id=p_operation_id;
end $$;
create function nerlev.store_prepare_shipment(p_shipment_id uuid,p_operation_id uuid,p_actor text) returns void language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare s nerlev.store_shipments; o nerlev.store_orders; a jsonb; r nerlev.store_reservations; result jsonb;
begin
 result:=nerlev.store_claim_operation(p_operation_id,'prepare_shipment',jsonb_build_object('shipment',p_shipment_id,'actor',p_actor)::text); if result is not null then return; end if;
 select * into o from nerlev.store_orders where id=(select order_id from nerlev.store_shipments where id=p_shipment_id) for update;
 if not found or o.payment_status<>'paid' or nullif(p_actor,'') is null then raise exception 'store_invalid_input'; end if;
 perform 1 from nerlev.store_products where sku in (select sku from nerlev.store_order_items where order_id=o.id) order by sku for update;
 select * into s from nerlev.store_shipments where id=p_shipment_id for update;
 if s.status in ('shipped','delivered','cancelled') then raise exception 'store_invalid_input'; end if;
 for a in select value from jsonb_array_elements(s.snapshot->'allocations') loop
  if not exists(select 1 from nerlev.store_products where sku=a->>'sku' and data->>'inventoryConfirmed'='true') then raise exception 'store_unavailable'; end if;
  select * into r from nerlev.store_reservations where shipment_id=s.id and sku=a->>'sku' for update;
  if r.state='allocated' then continue; end if;
  perform nerlev.store_move_stock(a->>'sku',0,case when r.state='held' then -(a->>'quantity')::integer else 0 end,(a->>'quantity')::integer,'prepare:'||p_operation_id||':'||(a->>'sku'),'shipment_allocated',p_actor,o.id,s.id);
  insert into nerlev.store_reservations(shipment_id,sku,quantity,state) values(s.id,a->>'sku',(a->>'quantity')::integer,'allocated') on conflict(shipment_id,sku) do update set state='allocated';
 end loop;
 update nerlev.store_shipments set status='preparing' where id=s.id;
 perform nerlev.store_recompute_fulfillment(o.id);
 update nerlev.store_operations set result='{"applied":true}' where operation_id=p_operation_id;
 insert into nerlev.store_order_events(order_id,kind,actor_id,detail) values(o.id,'shipment_prepared',p_actor,jsonb_build_object('shipmentId',s.id));
end $$;
create function nerlev.store_dispatch_shipment(p_input jsonb) returns void language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare s nerlev.store_shipments; o nerlev.store_orders; r nerlev.store_reservations; a jsonb; result jsonb; op uuid:=(p_input->>'operationId')::uuid;
begin
 result:=nerlev.store_claim_operation(op,'dispatch_shipment',p_input::text); if result is not null then return; end if;
 select * into o from nerlev.store_orders where id=(select order_id from nerlev.store_shipments where id=(p_input->>'shipmentId')::uuid) for update;
 if not found or o.payment_status<>'paid' or nullif(p_input->>'actorId','') is null or (p_input->>'actualPostageMinor')::integer<0 or (p_input->>'actualPackagingMinor')::integer<0 or (nullif(p_input->>'trackingUrl','') is not null and p_input->>'trackingUrl' !~ '^https://') then raise exception 'store_invalid_input'; end if;
 perform 1 from nerlev.store_products where sku in (select sku from nerlev.store_order_items where order_id=o.id) order by sku for update;
 select * into s from nerlev.store_shipments where id=(p_input->>'shipmentId')::uuid for update;
 if s.status in ('shipped','delivered') then update nerlev.store_operations set result='{"applied":true}' where operation_id=op; return; end if;
 if s.status<>'preparing' then raise exception 'store_unavailable'; end if;
 for a in select value from jsonb_array_elements(s.snapshot->'allocations') loop
  select * into r from nerlev.store_reservations where shipment_id=s.id and sku=a->>'sku' for update;
  if not found or r.state<>'allocated' or r.quantity<>(a->>'quantity')::integer then raise exception 'store_out_of_stock'; end if;
  perform nerlev.store_move_stock(r.sku,-r.quantity,0,-r.quantity,'dispatch:'||s.id||':'||r.sku,'physically_dispatched',p_input->>'actorId',o.id,s.id);
  update nerlev.store_reservations set state='consumed' where shipment_id=s.id and sku=r.sku;
 end loop;
 update nerlev.store_shipments set status='shipped',tracking_code=nullif(p_input->>'trackingCode',''),tracking_url=nullif(p_input->>'trackingUrl',''),actual_postage_minor=(p_input->>'actualPostageMinor')::integer,actual_packaging_minor=(p_input->>'actualPackagingMinor')::integer,shipped_at=now() where id=s.id;
 perform nerlev.store_recompute_fulfillment(o.id);
 perform nerlev.store_enqueue('shipment:'||s.id,'shipment_sent',o.email,o.locale,o.id,jsonb_build_object('orderId',o.id,'reference',o.reference,'shipmentId',s.id,'trackingCode',p_input->>'trackingCode','trackingUrl',p_input->>'trackingUrl'));
 update nerlev.store_operations set result='{"applied":true}' where operation_id=op;
 insert into nerlev.store_order_events(order_id,kind,actor_id,detail) values(o.id,'shipment_dispatched',p_input->>'actorId',jsonb_build_object('shipmentId',s.id));
end $$;
create function nerlev.store_deliver_shipment(p_shipment_id uuid,p_operation_id uuid,p_actor text) returns void language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare s nerlev.store_shipments; o uuid; result jsonb;
begin
 result:=nerlev.store_claim_operation(p_operation_id,'deliver_shipment',jsonb_build_object('shipment',p_shipment_id,'actor',p_actor)::text); if result is not null then return; end if;
 select order_id into o from nerlev.store_shipments where id=p_shipment_id;
 perform 1 from nerlev.store_orders where id=o for update;
 select * into s from nerlev.store_shipments where id=p_shipment_id for update;
 if not found or s.status not in ('shipped','delivered') or nullif(p_actor,'') is null then raise exception 'store_invalid_input'; end if;
 update nerlev.store_shipments set status='delivered',delivered_at=coalesce(delivered_at,now()) where id=s.id;
 perform nerlev.store_recompute_fulfillment(o);
 update nerlev.store_operations set result='{"applied":true}' where operation_id=p_operation_id;
 insert into nerlev.store_order_events(order_id,kind,actor_id,detail) values(o,'shipment_delivered',p_actor,jsonb_build_object('shipmentId',s.id));
end $$;

create function nerlev.store_product_payload(p_sku text) returns jsonb language sql stable security invoker set search_path=pg_catalog,nerlev as $$
 select data || jsonb_build_object('availableQuantity',on_hand-held-allocated) from nerlev.store_products where sku=p_sku;
$$;
create function nerlev.store_attempt_payload(p_id uuid) returns jsonb language sql stable security invoker set search_path=pg_catalog,nerlev as $$
 select jsonb_build_object('id',id,'orderId',order_id,'operationId',operation_id,'expiresAtEpoch',expires_at_epoch,'status',status,'checkoutSessionId',checkout_session_id,'checkoutUrl',checkout_url,'livemode',livemode,'returnUrl',return_url,'cancelUrl',cancel_url) from nerlev.store_payment_attempts where id=p_id;
$$;
create function nerlev.store_order_payload(p_id uuid) returns jsonb language sql stable security invoker set search_path=pg_catalog,nerlev as $$
 select jsonb_build_object('id',o.id,'reference',o.reference,'name',o.name,'email',o.email,'address',o.address,'locale',o.locale,'quote',o.quote,'paymentStatus',o.payment_status,'fulfillmentStatus',o.fulfillment_status,'livemode',o.livemode,'refundedMinor',o.refunded_minor,'createdAt',o.created_at,'shipments',coalesce((select jsonb_agg(s.snapshot || jsonb_build_object('id',s.id,'status',s.status,'trackingCode',s.tracking_code,'trackingUrl',s.tracking_url,'actualPostageMinor',s.actual_postage_minor,'actualPackagingMinor',s.actual_packaging_minor,'shippedAt',s.shipped_at,'deliveredAt',s.delivered_at) order by s.key) from nerlev.store_shipments s where s.order_id=o.id),'[]'::jsonb)) from nerlev.store_orders o where o.id=p_id;
$$;
create function nerlev.store_move_stock(p_sku text,p_on_hand integer,p_held integer,p_allocated integer,p_key text,p_reason text,p_actor text,p_order uuid default null,p_shipment uuid default null) returns void language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare v nerlev.store_products;
begin
 select * into v from nerlev.store_products where sku=p_sku for update;
 if not found then raise exception 'store_invalid_input'; end if;
 if exists(select 1 from nerlev.store_inventory_movements where movement_key=p_key) then return; end if;
 if v.on_hand+p_on_hand<0 or v.held+p_held<0 or v.allocated+p_allocated<0 or v.on_hand+p_on_hand<v.held+p_held+v.allocated+p_allocated then raise exception 'store_out_of_stock'; end if;
 update nerlev.store_products set on_hand=on_hand+p_on_hand,held=held+p_held,allocated=allocated+p_allocated,updated_at=now() where sku=p_sku;
 insert into nerlev.store_inventory_movements(movement_key,sku,on_hand_delta,held_delta,allocated_delta,reason,actor_id,order_id,shipment_id) values(p_key,p_sku,p_on_hand,p_held,p_allocated,p_reason,p_actor,p_order,p_shipment);
end $$;
create function nerlev.store_recompute_fulfillment(p_order uuid) returns void language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
begin
 update nerlev.store_orders set fulfillment_status=(select case
 when bool_and(status='delivered') then 'delivered'
 when bool_and(status in ('shipped','delivered')) then 'shipped'
 when bool_or(status in ('shipped','delivered')) then 'partially_shipped'
 when bool_and(status='cancelled') then 'cancelled'
 when bool_or(status='on_hold') then 'on_hold'
 when bool_or(status='awaiting_payment') then 'awaiting_payment'
 when bool_or(status='awaiting_supply') then 'awaiting_supply'
 else 'preparing' end from nerlev.store_shipments where order_id=p_order),updated_at=now() where id=p_order;
end $$;
create function nerlev.store_enqueue(p_key text,p_kind text,p_email text,p_locale text,p_order uuid,p_payload jsonb) returns void language sql security invoker set search_path=pg_catalog,nerlev as $$
 insert into nerlev.store_notification_outbox(deduplication_key,kind,email,locale,order_id,payload) values(p_key,p_kind,p_email,p_locale,p_order,p_payload) on conflict(deduplication_key) do nothing;
$$;

create function nerlev.store_save_product(p_product jsonb,p_actor text) returns void language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare v nerlev.store_products; v_revision integer;
begin
 if nullif(p_actor,'') is null or nullif(p_product->>'sku','') is null or nullif(p_product->>'bookCode','') is null or nullif(p_product->>'title','') is null or p_product->>'editionLanguage' not in ('pt','en','es','fr') or (p_product->>'weightGrams' is not null and (p_product->>'weightGrams')::integer<1) then raise exception 'store_invalid_input'; end if;
 select * into v from nerlev.store_products where sku=p_product->>'sku' for update;
 if found and (p_product->>'revision')::integer<> (v.data->>'revision')::integer then raise exception 'store_quote_changed'; end if;
 v_revision:=case when v.sku is null then 1 else (v.data->>'revision')::integer+1 end;
 insert into nerlev.store_products(sku,data) values(p_product->>'sku',(p_product-'availableQuantity') || jsonb_build_object('revision',v_revision))
 on conflict(sku) do update set data=excluded.data,updated_at=now();
 insert into nerlev.store_order_events(kind,actor_id,detail) values('product_updated',p_actor,jsonb_build_object('sku',p_product->>'sku','revision',v_revision));
end $$;
create function nerlev.store_save_policy(p_policy jsonb,p_actor text) returns void language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare v jsonb; r integer;
begin
 if nullif(p_actor,'') is null or p_policy->>'publicationStatus' not in ('draft','published') or (p_policy#>>'{shipping,marginMinor}')::integer<0 or (p_policy#>>'{shipping,packagingCostMinor}')::integer<0 or (p_policy#>>'{shipping,freeShippingThresholdMinor}')::integer<0 then raise exception 'store_invalid_input'; end if;
 select policy into v from nerlev.store_settings where id for update;
 if v is not null and (p_policy->>'revision')::integer<>(v->>'revision')::integer then raise exception 'store_quote_changed'; end if;
 r:=coalesce((v->>'revision')::integer,0)+1;
 insert into nerlev.store_settings(id,policy) values(true,p_policy || jsonb_build_object('revision',r)) on conflict(id) do update set policy=excluded.policy,updated_at=now();
 insert into nerlev.store_order_events(kind,actor_id,detail) values('policy_updated',p_actor,jsonb_build_object('revision',r));
end $$;
create function nerlev.store_validate_quote(p_input jsonb,p_quote jsonb) returns void language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare v_policy jsonb; l jsonb; s jsonb; a jsonb; p nerlev.store_products; subtotal bigint:=0; shipping bigint:=0; qty bigint; expected bigint; parcel_weight bigint; parcel_qty bigint; postage integer;
begin
 select policy into v_policy from nerlev.store_settings where id;
 if jsonb_typeof(p_quote->'lines') is distinct from 'array' or jsonb_typeof(p_quote->'shipments') is distinct from 'array' or jsonb_typeof(p_input->'lines') is distinct from 'array' or nullif(p_quote->>'id','') is null or nullif(p_quote->>'expiresAt','') is null or coalesce((p_quote->>'booksSubtotalMinor')::integer,0)<=0 or coalesce((p_quote->>'totalMinor')::integer,0)<=0 or p_quote->>'locale' not in ('pt','en','es','fr') then raise exception 'store_invalid_input'; end if;
 if v_policy->>'publicationStatus' is distinct from 'published' or v_policy->>'checkoutEnabled' is distinct from 'true' or v_policy->>'legalReady' is distinct from 'true' or v_policy#>>'{shipping,confirmed}' is distinct from 'true' or nullif(v_policy->>'termsVersion','') is null or nullif(v_policy->>'privacyVersion','') is null or v_policy->'senderAddress' is null or v_policy->'senderAddress'='null'::jsonb then raise exception 'store_unavailable'; end if;
 if v_policy#>>'{shipping,tariffCode}' is distinct from 'ctt-editorial-livros-2026' or coalesce((v_policy#>>'{shipping,tariffValidUntil}')::date,current_date-1)<current_date or coalesce((v_policy#>>'{shipping,packagingWeightGrams}')::integer,0) not between 1 and 1999 or coalesce((v_policy#>>'{shipping,maxBooksPerParcel}')::integer,0) not between 1 and 100 or (v_policy#>>'{shipping,marginMinor}')::integer is distinct from 200 or (v_policy#>>'{shipping,freeShippingThresholdMinor}')::integer is distinct from 4000 then raise exception 'store_unavailable'; end if;
 if p_quote->>'country' is distinct from 'PT' or p_input->>'country' is distinct from 'PT' or p_quote->>'currency' is distinct from 'EUR' or p_quote->>'locale' is distinct from p_input->>'locale' then raise exception 'store_market_unavailable'; end if;
 if (p_quote->>'expiresAt')::timestamptz<=now() then raise exception 'store_quote_expired'; end if;
 if (p_quote->>'policyRevision')::integer<>(v_policy->>'revision')::integer or p_quote->>'termsVersion' is distinct from v_policy->>'termsVersion' or p_quote->>'privacyVersion' is distinct from v_policy->>'privacyVersion' then raise exception 'store_quote_changed'; end if;
 if jsonb_array_length(p_quote->'lines') not between 1 and 20 or jsonb_array_length(p_quote->'shipments') not between 1 and 100 or jsonb_array_length(p_input->'lines')<>jsonb_array_length(p_quote->'lines') or (select sum((li->>'quantity')::integer) from jsonb_array_elements(p_quote->'lines') li)>100 then raise exception 'store_invalid_input'; end if;
 if exists(select 1 from jsonb_array_elements(p_quote->'lines') q group by q->>'sku' having count(*)>1) or exists(select 1 from jsonb_array_elements(p_quote->'shipments') q group by q->>'key' having count(*)>1) then raise exception 'store_invalid_input'; end if;
 for l in select value from jsonb_array_elements(p_quote->'lines') loop
  if nullif(l->>'sku','') is null or l->>'quantity' is null or l->>'revision' is null or l->>'unitAmountMinor' is null then raise exception 'store_invalid_input'; end if;
  select * into p from nerlev.store_products where sku=l->>'sku';
  if not found or p.data->>'status' is distinct from 'active' or p.data->>'listed' is distinct from 'true' or coalesce((p.data->>'domesticEnabled')::boolean,true)=false then raise exception 'store_unavailable'; end if;
  qty:=(l->>'quantity')::integer;
  if qty not between 1 and 100 or not exists(select 1 from jsonb_array_elements(p_input->'lines') i where i->>'sku'=l->>'sku' and (i->>'quantity')::integer=qty) then raise exception 'store_invalid_input'; end if;
  if (l->>'revision')::integer<>(p.data->>'revision')::integer or (l->>'unitAmountMinor')::integer<>(p.data->>'unitAmountMinor')::integer or l->>'saleKind' is distinct from p.data->>'saleKind' or (l->>'weightGrams')::integer is distinct from (p.data->>'weightGrams')::integer or l->>'bookCode' is distinct from p.data->>'bookCode' or l->>'editionLanguage' is distinct from p.data->>'editionLanguage' then raise exception 'store_quote_changed'; end if;
  if l->>'title' is distinct from p.data->>'title' or (l->>'dispatchBusinessDays')::integer is distinct from (p.data->>'dispatchBusinessDays')::integer or l->>'preorderReleaseAt' is distinct from p.data->>'preorderReleaseAt' or l->>'dispatchGroup' is distinct from (case when p.data->>'saleKind'='stock' then 'stock' else 'preorder:'||(p.data->>'preorderGroup') end) then raise exception 'store_quote_changed'; end if;
  if (p.data->>'saleKind'='stock' and p.data->>'inventoryConfirmed' is distinct from 'true') or coalesce((p.data->>'weightGrams')::integer,0)<=0 or (p.data->>'saleKind'='preorder' and nullif(p.data->>'preorderGroup','') is null) then raise exception 'store_unavailable'; end if;
  if l->>'saleKind'='stock' and p.on_hand-p.held-p.allocated<qty then raise exception 'store_out_of_stock'; end if;
  subtotal:=subtotal+qty*(l->>'unitAmountMinor')::integer;
  select coalesce(sum((al.value->>'quantity')::integer),0) into expected from jsonb_array_elements(p_quote->'shipments') sh cross join lateral jsonb_array_elements(sh->'allocations') al(value) where al.value->>'sku'=l->>'sku';
  if expected<>qty then raise exception 'store_invalid_input'; end if;
 end loop;
 for s in select value from jsonb_array_elements(p_quote->'shipments') loop
  if nullif(s->>'key','') is null or jsonb_typeof(s->'allocations') is distinct from 'array' or s->>'weightGrams' is null or s->>'postageMinor' is null or s->>'packagingMinor' is null or s->>'marginMinor' is null or s->>'customerChargeMinor' is null then raise exception 'store_invalid_input'; end if;
  if (s->>'postageMinor')::integer<0 or (s->>'packagingMinor')::integer is distinct from (v_policy#>>'{shipping,packagingCostMinor}')::integer or (s->>'marginMinor')::integer is distinct from (v_policy#>>'{shipping,marginMinor}')::integer or (s->>'weightGrams')::integer not between 1 and 2000 then raise exception 'store_invalid_input'; end if;
  if jsonb_array_length(s->'allocations')<1 then raise exception 'store_invalid_input'; end if;
  if exists(select 1 from jsonb_array_elements(s->'allocations') al group by al->>'sku' having count(*)>1) then raise exception 'store_invalid_input'; end if;
  parcel_weight:=(v_policy#>>'{shipping,packagingWeightGrams}')::integer; parcel_qty:=0;
  for a in select value from jsonb_array_elements(s->'allocations') loop
   if (a->>'quantity')::integer<=0 or not exists(select 1 from jsonb_array_elements(p_quote->'lines') q where q->>'sku'=a->>'sku' and q->>'dispatchGroup'=s->>'dispatchGroup' and q->>'saleKind'=s->>'saleKind') then raise exception 'store_invalid_input'; end if;
   parcel_weight:=parcel_weight+(a->>'quantity')::integer*(select (ql->>'weightGrams')::integer from jsonb_array_elements(p_quote->'lines') ql where ql->>'sku'=a->>'sku');
   parcel_qty:=parcel_qty+(a->>'quantity')::integer;
  end loop;
  if parcel_weight<>(s->>'weightGrams')::integer or parcel_qty>(v_policy#>>'{shipping,maxBooksPerParcel}')::integer or s->>'service' is distinct from (case when coalesce((v_policy#>>'{shipping,registered}')::boolean,false) then 'editorial_registered' else 'editorial_normal' end) then raise exception 'store_invalid_input'; end if;
  -- Integer cents, same explicitly versioned 2026 editorial tariff as the server quote engine.
  postage:=case when parcel_weight<=100 then round((312000+1175*parcel_weight)::numeric/10000)::integer when parcel_weight<=250 then round((201000+2250*parcel_weight)::numeric/10000)::integer when parcel_weight<=500 then round((147000+2830*parcel_weight)::numeric/10000)::integer else round((1590000+660*parcel_weight)::numeric/10000)::integer end;
  if coalesce((v_policy#>>'{shipping,registered}')::boolean,false) then postage:=postage+(v_policy#>>'{shipping,registeredSupplementMinor}')::integer; end if;
  if (s->>'postageMinor')::integer is distinct from postage then raise exception 'store_quote_changed'; end if;
  expected:=case when subtotal>=(v_policy#>>'{shipping,freeShippingThresholdMinor}')::integer then 0 else (s->>'postageMinor')::integer+(s->>'packagingMinor')::integer+(s->>'marginMinor')::integer end;
  if (s->>'customerChargeMinor')::integer is distinct from expected then raise exception 'store_invalid_input'; end if;
  shipping:=shipping+expected;
 end loop;
 if subtotal<>(p_quote->>'booksSubtotalMinor')::integer or shipping<>(p_quote->>'shippingTotalMinor')::integer or subtotal+shipping<>(p_quote->>'totalMinor')::integer then raise exception 'store_invalid_input'; end if;
end $$;
create function nerlev.store_create_quote(p_input jsonb,p_quote jsonb) returns jsonb language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
begin
 perform nerlev.store_validate_quote(p_input,p_quote);
 insert into nerlev.store_quotes(id,input,quote) values((p_quote->>'id')::uuid,p_input,p_quote);
 return p_quote;
end $$;
create function nerlev.store_prepare_checkout(p_input jsonb,p_access jsonb,p_livemode boolean,p_expires_at bigint,p_fingerprint text) returns jsonb language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare old jsonb; q nerlev.store_quotes; o uuid; a uuid; s jsonb; l jsonb; alloc jsonb; sid uuid; result jsonb;
begin
 old:=nerlev.store_claim_operation((p_input->>'operationId')::uuid,'checkout',p_fingerprint);
 if old is not null then return jsonb_build_object('order',nerlev.store_order_payload((old->>'orderId')::uuid),'attempt',nerlev.store_attempt_payload((old->>'attemptId')::uuid)); end if;
 select * into q from nerlev.store_quotes where id=(p_input->>'quoteId')::uuid for update;
 if not found then raise exception 'store_quote_expired'; end if;
 perform 1 from nerlev.store_products where sku in (select value->>'sku' from jsonb_array_elements(q.quote->'lines')) order by sku for update;
 perform nerlev.store_validate_quote(q.input,q.quote);
 if p_input->>'acceptedTermsVersion' is distinct from q.quote->>'termsVersion' then raise exception 'store_terms_changed'; end if;
 if p_input#>>'{address,country}' is distinct from 'PT' or p_input#>>'{address,postalCode}' !~ '^[0-9]{4}-[0-9]{3}$' or length(trim(coalesce(p_input#>>'{address,recipientName}','')))<2 or length(trim(coalesce(p_input#>>'{address,line1}','')))<3 or length(trim(coalesce(p_input#>>'{address,city}','')))<2 or length(trim(coalesce(p_input->>'name','')))<2 or p_input->>'email' !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' or p_input->>'locale' is distinct from q.quote->>'locale' or nullif(p_input->>'website','') is not null then raise exception 'store_invalid_input'; end if;
 if p_expires_at<extract(epoch from now())+1800 or p_expires_at>extract(epoch from now())+86400 or (p_access->>'expiresAt')::timestamptz<=now() or p_access->>'hash' !~ '^[a-f0-9]{64}$' or p_access->>'siteUrl' !~ '^https?://' then raise exception 'store_invalid_input'; end if;
 insert into nerlev.store_orders(operation_id,reference,name,email,address,locale,quote,livemode,site_url,marketing_consent) values((p_input->>'operationId')::uuid,'N-'||upper(replace(gen_random_uuid()::text,'-','')),trim(p_input->>'name'),lower(trim(p_input->>'email')),p_input->'address',p_input->>'locale',q.quote,p_livemode,p_access->>'siteUrl',coalesce((p_input->>'marketingConsent')::boolean,false)) returning id into o;
 for l in select value from jsonb_array_elements(q.quote->'lines') loop insert into nerlev.store_order_items(order_id,sku,quantity,snapshot) values(o,l->>'sku',(l->>'quantity')::integer,l); end loop;
 for s in select value from jsonb_array_elements(q.quote->'shipments') loop
  insert into nerlev.store_shipments(order_id,key,snapshot) values(o,s->>'key',s) returning id into sid;
  for alloc in select value from jsonb_array_elements(s->'allocations') loop
   if s->>'saleKind'='stock' then
    perform nerlev.store_move_stock(alloc->>'sku',0,(alloc->>'quantity')::integer,0,'hold:'||sid||':'||(alloc->>'sku'),'checkout_reserved','customer',o,sid);
    insert into nerlev.store_reservations(shipment_id,sku,quantity,state) values(sid,alloc->>'sku',(alloc->>'quantity')::integer,'held');
   end if;
  end loop;
 end loop;
 insert into nerlev.store_access_tokens(hash,order_id,expires_at) values(p_access->>'hash',o,(p_access->>'expiresAt')::timestamptz);
 insert into nerlev.store_payment_attempts(order_id,operation_id,expires_at_epoch,livemode,return_url,cancel_url) values(o,(p_input->>'operationId')::uuid,p_expires_at,p_livemode,(p_access->>'siteUrl')||'/'||(p_input->>'locale')||'/loja/pagamento?session_id={CHECKOUT_SESSION_ID}',(p_access->>'siteUrl')||'/'||(p_input->>'locale')||'/loja/carrinho?cancelled=1') returning id into a;
 update nerlev.store_operations set result=jsonb_build_object('orderId',o,'attemptId',a) where operation_id=(p_input->>'operationId')::uuid;
 insert into nerlev.store_order_events(order_id,kind,actor_id) values(o,'order_created','customer');
 result:=jsonb_build_object('order',nerlev.store_order_payload(o),'attempt',nerlev.store_attempt_payload(a)); return result;
end $$;
create function nerlev.store_attach_checkout(p_attempt_id uuid,p_session_id text,p_url text) returns void language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare a nerlev.store_payment_attempts;
begin
 select * into a from nerlev.store_payment_attempts where id=p_attempt_id for update;
 if not found or nullif(p_session_id,'') is null or p_url !~ '^https://' or (a.checkout_session_id is not null and a.checkout_session_id<>p_session_id) then raise exception 'store_invalid_input'; end if;
 update nerlev.store_payment_attempts set checkout_session_id=p_session_id,checkout_url=p_url,status=case when status='creation_pending' then 'open' else status end,updated_at=now() where id=p_attempt_id;
end $$;

create function nerlev.store_finish_attempt_check(p_attempt_id uuid,p_failed boolean) returns void language sql security invoker set search_path=pg_catalog,nerlev as $$
 update nerlev.store_payment_attempts set checks=case when p_failed then checks+1 else 0 end,last_error=case when p_failed then 'reconciliation_failed' else null end,next_attempt_at=now()+make_interval(secs=>case when p_failed then least(3600,60*power(2,least(checks,6))::integer) else 300 end),updated_at=now() where id=p_attempt_id;
$$;
create function nerlev.store_recover_access(p_email text,p_reference text,p_access jsonb) returns void language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare o nerlev.store_orders;
begin
 select * into o from nerlev.store_orders where email=lower(trim(p_email)) and reference=trim(p_reference) for update;
 if not found then return; end if;
 insert into nerlev.store_access_tokens(hash,order_id,expires_at) values(p_access->>'hash',o.id,(p_access->>'expiresAt')::timestamptz) on conflict(hash) do nothing;
 perform nerlev.store_enqueue('access:'||(p_access->>'hash'),'order_access',o.email,o.locale,o.id,jsonb_build_object('orderId',o.id,'reference',o.reference,'accessUrl',(p_access->>'siteUrl')||'/'||o.locale||'/loja/pedido/'||(p_access->>'token')));
end $$;
create function nerlev.store_save_amazon_destination(p_destination jsonb,p_actor text) returns void language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
begin
 if nullif(p_actor,'') is null or nullif(p_destination->>'id','') is null or p_destination->>'country' !~ '^[A-Z]{2}$' or p_destination->>'country'='PT' or p_destination->>'url' !~ '^https://(www\.)?amazon\.(com|es|fr|de|it|co\.uk|com\.br|ca|com\.au|co\.jp|nl|pl|se|com\.mx|in|com\.be|ie|com\.tr|ae|sa)/' or not exists(select 1 from nerlev.store_products where sku=p_destination->>'sku') then raise exception 'store_invalid_input'; end if;
 insert into nerlev.store_amazon_destinations(id,data) values(p_destination->>'id',p_destination) on conflict(id) do update set data=excluded.data;
 insert into nerlev.store_order_events(kind,actor_id,detail) values('amazon_destination_updated',p_actor,jsonb_build_object('id',p_destination->>'id'));
end $$;
create function nerlev.store_register_audience(p_input jsonb,p_reference text) returns jsonb language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare policy jsonb; sid uuid; sub nerlev.store_subscriptions; v_email text:=lower(trim(p_input->>'email')); clean jsonb; v_result jsonb;
begin
 select s.policy into policy from nerlev.store_settings s where id;
 if policy->>'publicationStatus' is distinct from 'published' or policy->>'acceptsAudience' is distinct from 'true' or nullif(policy->>'privacyVersion','') is null or p_input->>'privacyVersion' is distinct from policy->>'privacyVersion' then raise exception 'store_unavailable'; end if;
 if p_input->>'kind' not in ('amazon','newsletter','suggestion') or length(trim(coalesce(p_input->>'name','')))<2 or v_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' or nullif(p_input->>'consentTextVersion','') is null or jsonb_typeof(p_input->'consentTextSnapshot') is distinct from 'object' or p_input->'consentTextSnapshot'='{}'::jsonb or nullif(p_input->>'website','') is not null then raise exception 'store_invalid_input'; end if;
 if p_input->>'kind'='amazon' and (p_input->>'country' is null or p_input->>'country'='PT' or not exists(select 1 from nerlev.store_amazon_destinations where data->>'sku'=p_input->>'sku' and data->>'country'=p_input->>'country' and data->>'verified'='true')) then raise exception 'store_market_unavailable'; end if;
 if p_input ? 'childrenAgeBands' and exists(select 1 from jsonb_array_elements_text(p_input->'childrenAgeBands') b where b not in ('0-2','3-5','6-8','9-12','13-17')) then raise exception 'store_invalid_input'; end if;
 if p_input ? 'childrenCount' and (p_input->>'childrenCount')::integer not between 0 and 30 then raise exception 'store_invalid_input'; end if;
 if p_input ? 'childrenNames' or p_input ? 'childrenDOB' or p_input ? 'birthDate' then raise exception 'store_invalid_input'; end if;
 if exists(select 1 from jsonb_object_keys(p_input) field where field not in ('kind','name','email','locale','marketingConsent','operationId','country','sku','childrenCount','childrenAgeBands','suggestionType','message','website','privacyVersion','consentTextVersion','newsletterTokenHash','newsletterToken','unsubscribeTokenHash','unsubscribeToken','siteUrl','consentTextSnapshot')) then raise exception 'store_invalid_input'; end if;
 clean:=p_input-array['newsletterToken','newsletterTokenHash','unsubscribeToken','unsubscribeTokenHash','siteUrl','website'];
 v_result:=nerlev.store_claim_operation((p_input->>'operationId')::uuid,'audience',clean::text);
 if v_result is not null then return v_result; end if;
 insert into nerlev.store_audience_submissions(operation_id,reference,kind,email,locale,submission) values((p_input->>'operationId')::uuid,p_reference,p_input->>'kind',v_email,p_input->>'locale',clean) returning id into sid;
 if coalesce((p_input->>'marketingConsent')::boolean,false) then
  if nullif(p_input->>'newsletterTokenHash','') is null or nullif(p_input->>'unsubscribeTokenHash','') is null or nullif(p_input->>'newsletterToken','') is null or nullif(p_input->>'unsubscribeToken','') is null or p_input->>'siteUrl' !~ '^https?://' then raise exception 'store_invalid_input'; end if;
  insert into nerlev.store_subscriptions(email,locale,state,submission_id) values(v_email,p_input->>'locale','pending',sid) on conflict(email,locale) do nothing;
  select * into sub from nerlev.store_subscriptions s where s.email=v_email and s.locale=p_input->>'locale' for update;
  if sub.state<>'confirmed' then
   if sub.submission_id<>sid then update nerlev.store_subscriptions set state='pending',generation=generation+1,submission_id=sid where id=sub.id returning * into sub; end if;
   insert into nerlev.store_audience_tokens(hash,subscription_id,purpose,generation,expires_at) values(p_input->>'newsletterTokenHash',sub.id,'confirm',sub.generation,now()+interval '48 hours') on conflict(hash) do nothing;
   insert into nerlev.store_audience_tokens(hash,subscription_id,purpose,generation) values(p_input->>'unsubscribeTokenHash',sub.id,'unsubscribe',sub.generation) on conflict(hash) do nothing;
   perform nerlev.store_enqueue('newsletter-confirmation:'||sid,'newsletter_confirmation',v_email,p_input->>'locale',null,jsonb_build_object('subscriptionId',sub.id,'generation',sub.generation,'confirmationUrl',(p_input->>'siteUrl')||'/'||(p_input->>'locale')||'/loja/newsletter/confirmar?token='||(p_input->>'newsletterToken'),'unsubscribeUrl',(p_input->>'siteUrl')||'/'||(p_input->>'locale')||'/loja/newsletter/cancelar?token='||(p_input->>'unsubscribeToken')));
  end if;
 end if;
 v_result:=jsonb_build_object('reference',p_reference);
 update nerlev.store_operations set result=v_result where operation_id=(p_input->>'operationId')::uuid;
 return v_result;
end $$;
create function nerlev.store_confirm_newsletter(p_hash text) returns boolean language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare t nerlev.store_audience_tokens; s nerlev.store_subscriptions;
begin
 select * into t from nerlev.store_audience_tokens where hash=p_hash and purpose='confirm';
 if not found then return false; end if;
 select * into s from nerlev.store_subscriptions where id=t.subscription_id for update;
 if t.generation<>s.generation or t.expires_at<=now() or s.state='unsubscribed' then return false; end if;
 update nerlev.store_subscriptions set state='confirmed',confirmed_at=coalesce(confirmed_at,now()) where id=s.id;
 update nerlev.store_audience_tokens set consumed_at=coalesce(consumed_at,now()) where hash=p_hash;
 return true;
end $$;
create function nerlev.store_unsubscribe_newsletter(p_hash text) returns void language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare sub_id uuid; v_email text;
begin
 select subscription_id into sub_id from nerlev.store_audience_tokens where hash=p_hash and purpose='unsubscribe';
 if sub_id is null then return; end if;
 select email into v_email from nerlev.store_subscriptions where id=sub_id;
 perform 1 from nerlev.store_subscriptions where email=v_email order by id for update;
 update nerlev.store_subscriptions set state='unsubscribed',unsubscribed_at=now() where email=v_email;
 update nerlev.store_notification_outbox set status='cancelled',payload='{}',last_error='unsubscribed' where kind in ('newsletter','newsletter_confirmation') and payload->>'subscriptionId' in (select id::text from nerlev.store_subscriptions where email=v_email) and status in ('pending','processing','failed');
end $$;
create function nerlev.store_queue_newsletter(p_input jsonb,p_recipients jsonb) returns jsonb language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare old jsonb; row jsonb; sub nerlev.store_subscriptions; campaign nerlev.store_newsletter_campaigns; total integer;
begin
 if nullif(p_input->>'actorId','') is null or length(trim(coalesce(p_input->>'subject','')))<2 or length(trim(coalesce(p_input->>'message','')))<2 or jsonb_array_length(p_recipients)>100 then raise exception 'store_invalid_input'; end if;
 old:=nerlev.store_claim_operation((p_input->>'operationId')::uuid,'newsletter',p_input::text);
 insert into nerlev.store_newsletter_campaigns(operation_id,input) values((p_input->>'operationId')::uuid,p_input) on conflict do nothing;
 select * into campaign from nerlev.store_newsletter_campaigns where operation_id=(p_input->>'operationId')::uuid;
 for row in select value from jsonb_array_elements(p_recipients) loop
  select * into sub from nerlev.store_subscriptions where id=(row->>'subscriptionId')::uuid for update;
  if not found or sub.state<>'confirmed' or sub.locale<>p_input->>'locale' or sub.confirmed_at>campaign.created_at then continue; end if;
  insert into nerlev.store_audience_tokens(hash,subscription_id,purpose,generation) values(row->>'unsubscribeTokenHash',sub.id,'unsubscribe',sub.generation) on conflict(hash) do nothing;
  perform nerlev.store_enqueue('newsletter:'||campaign.operation_id||':'||sub.id,'newsletter',sub.email,sub.locale,null,jsonb_build_object('subscriptionId',sub.id,'subject',p_input->>'subject','message',p_input->>'message','unsubscribeUrl',row->>'unsubscribeUrl'));
 end loop;
 select count(*) into total from nerlev.store_notification_outbox where deduplication_key like 'newsletter:'||campaign.operation_id||':%';
 return jsonb_build_object('queued',total);
end $$;
create function nerlev.store_notification_current(p_id uuid) returns boolean language plpgsql stable security invoker set search_path=pg_catalog,nerlev as $$
declare n nerlev.store_notification_outbox; s nerlev.store_subscriptions; sh nerlev.store_shipments; o nerlev.store_orders;
begin
 select * into n from nerlev.store_notification_outbox where id=p_id;
 if not found or n.status in ('cancelled','sent') then return false; end if;
 if n.kind in ('newsletter','newsletter_confirmation') then
  select * into s from nerlev.store_subscriptions where id=(n.payload->>'subscriptionId')::uuid;
  return found and s.email=n.email and s.locale=n.locale and ((n.kind='newsletter' and s.state='confirmed') or (n.kind='newsletter_confirmation' and s.state='pending' and s.generation=(n.payload->>'generation')::integer));
 end if;
 if n.kind='shipment_sent' then
  select * into sh from nerlev.store_shipments where id=(n.payload->>'shipmentId')::uuid;
  select * into o from nerlev.store_orders where id=n.order_id;
  return sh.order_id=o.id and o.payment_status='paid' and sh.status in ('shipped','delivered') and sh.tracking_code is not distinct from nullif(n.payload->>'trackingCode','');
 end if;
 if n.kind='order_confirmed' then return exists(select 1 from nerlev.store_orders where id=n.order_id and payment_status='paid'); end if;
 return true;
end $$;
create function nerlev.store_operations_overview() returns jsonb language sql stable security invoker set search_path=pg_catalog,nerlev as $$
 select jsonb_build_object(
  'products',coalesce((select jsonb_agg(nerlev.store_product_payload(sku) order by sku) from nerlev.store_products),'[]'::jsonb),
  'policy',(select policy from nerlev.store_settings where id),
  'amazonDestinations',coalesce((select jsonb_agg(data order by id) from nerlev.store_amazon_destinations),'[]'::jsonb),
  'orders',coalesce((select jsonb_agg(nerlev.store_order_payload(recent.id) order by recent.created_at desc) from (select id,created_at from nerlev.store_orders order by created_at desc limit 500) recent),'[]'::jsonb),
  'recentLimit',500,
  'failedNotifications',(select count(*) from nerlev.store_notification_outbox where status='failed'),
  'audience',jsonb_build_object('subscribers',(select count(*) from nerlev.store_subscriptions where state='confirmed'),'pending',(select count(*) from nerlev.store_subscriptions where state='pending'),'suggestions',(select count(*) from nerlev.store_audience_submissions where kind='suggestion'),'amazonLeads',(select count(*) from nerlev.store_audience_submissions where kind='amazon')));
$$;
create function nerlev.store_claim_events(p_limit integer) returns jsonb language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare result jsonb;
begin
 with selected as (select id from nerlev.store_stripe_events where (status in ('received','failed') or (status='processing' and claimed_at<now()-interval '10 minutes')) and next_attempt_at<=now() and attempts<20 order by next_attempt_at,id for update skip locked limit least(greatest(p_limit,1),20)), updated as (update nerlev.store_stripe_events e set status='processing',attempts=attempts+1,claimed_at=now() from selected s where e.id=s.id returning e.event) select coalesce(jsonb_agg(event),'[]') into result from updated;
 return result;
end $$;
create function nerlev.store_claim_notifications(p_limit integer) returns jsonb language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare result jsonb;
begin
 update nerlev.store_notification_outbox n set status='cancelled',payload='{}',last_error='superseded' where status in ('pending','processing','failed') and not nerlev.store_notification_current(n.id);
 with selected as (select id from nerlev.store_notification_outbox where (status in ('pending','failed') or (status='processing' and claimed_at<now()-interval '10 minutes')) and next_attempt_at<=now() and attempts<12 order by next_attempt_at,id for update skip locked limit least(greatest(p_limit,1),20)), updated as (update nerlev.store_notification_outbox n set status='processing',attempts=attempts+1,claimed_at=now() from selected s where n.id=s.id returning n.*) select coalesce(jsonb_agg(jsonb_build_object('id',id,'kind',kind,'email',email,'locale',locale,'orderId',order_id,'payload',payload,'attempts',attempts)),'[]') into result from updated;
 return result;
end $$;

-- Confirmed commercial defaults; physical stock, weights and policies stay closed.
insert into nerlev.store_products(sku,data) values('B01-pt','{"sku":"B01-pt","bookCode":"B01","slug":"when-i-am-afraid-davi","title":"Quando tenho medo","subtitle":"Uma história de Davi","editionLanguage":"pt","coverSrc":"/books/b01/cover.webp","unitAmountMinor":1000,"currency":"EUR","saleKind":"stock","status":"active","listed":true,"domesticEnabled":true,"revision":1,"weightGrams":null,"inventoryConfirmed":false,"dispatchBusinessDays":5,"preorderReleaseAt":null,"preorderGroup":null}');
-- Canonical translated editions remain listed without granting Portuguese stock or a verified marketplace.
insert into nerlev.store_products(sku,data)
 select 'B01-'||edition.lang,p.data || jsonb_build_object('sku','B01-'||edition.lang,'editionLanguage',edition.lang,'title',edition.title,'subtitle',edition.subtitle,'coverSrc',edition.cover,'domesticEnabled',false)
 from nerlev.store_products p cross join (values
  ('en','When I''m Afraid','A Story of David','/books/b01/cover.en.webp'),
  ('es','Cuando tengo miedo','Una historia de David','/brand/nerlev-launch-icon.png'),
  ('fr','Quand j''ai peur','Une histoire de David','/brand/nerlev-launch-icon.png')
 ) edition(lang,title,subtitle,cover) where p.sku='B01-pt';
insert into nerlev.store_settings(policy) values('{"revision":1,"publicationStatus":"draft","checkoutEnabled":false,"legalReady":false,"termsVersion":null,"privacyVersion":null,"acceptsAudience":false,"senderAddress":null,"shipping":{"confirmed":false,"tariffCode":"ctt-editorial-livros-2026","tariffValidUntil":"2026-12-31","packagingCostMinor":80,"packagingWeightGrams":null,"maxBooksPerParcel":null,"maxParcelWeightGrams":2000,"marginMinor":200,"freeShippingThresholdMinor":4000,"registered":false,"registeredSupplementMinor":276}}');

do $$ declare name text; signature text; begin
 foreach name in array array['store_settings','store_products','store_operations','store_quotes','store_orders','store_order_items','store_shipments','store_reservations','store_inventory_movements','store_payment_attempts','store_access_tokens','store_order_events','store_stripe_events','store_notification_outbox','store_amazon_destinations','store_audience_submissions','store_subscriptions','store_audience_tokens','store_newsletter_campaigns'] loop
  execute format('alter table nerlev.%I enable row level security',name);
  execute format('revoke all on table nerlev.%I from public,anon,authenticated',name);
  execute format('grant select,insert,update,delete on table nerlev.%I to service_role',name);
 end loop;
 foreach name in array array['store_audience_submissions','store_inventory_movements','store_order_events'] loop
  execute format('revoke update,delete on table nerlev.%I from service_role',name);
 end loop;
 for signature in select p.oid::regprocedure::text from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='nerlev' and p.proname like 'store\_%' escape '\' loop
  execute 'revoke execute on function '||signature||' from public,anon,authenticated';
  execute 'grant execute on function '||signature||' to service_role';
 end loop;
end $$;
commit;
