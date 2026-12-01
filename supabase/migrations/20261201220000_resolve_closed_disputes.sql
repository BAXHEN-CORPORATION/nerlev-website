-- Resolve favorable Stripe disputes without reviving an obsolete pickup code.
-- No automatic fulfillment: an administrator must confirm readiness again.
-- Apply before enabling the updated gateway or reconciliation. No other schema is modified.
begin;

create or replace function nerlev.apply_stripe_payment(p_payment jsonb,p_event_id text,p_access jsonb) returns void language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare v_attempt nerlev.payment_attempts; v_order nerlev.orders; v_state text:=p_payment->>'state'; v_refunded integer:=coalesce((p_payment->>'refundedMinor')::integer,0); v_financial text; v_token text; v_dispute_resolved boolean:=coalesce(p_payment->'disputeResolved'='true'::jsonb,false); v_release_hold boolean:=false;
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
   -- A generic/stale paid snapshot cannot clear a dispute hold. Only a fresh,
   -- explicitly favorable dispute resolution may reopen preparation.
   if v_financial='paid' and v_order.payment_status='exception' and not v_dispute_resolved then v_financial:='exception'; end if;
   v_release_hold:=v_financial='paid' and v_order.payment_status='exception' and v_dispute_resolved and v_order.fulfillment_status='on_hold';
   update nerlev.payment_attempts set status='paid' where id=v_attempt.id;
   update nerlev.orders set payment_status=v_financial,refunded_amount_minor=v_refunded,
     fulfillment_status=case when v_financial<>'paid' and fulfillment_status<>'delivered' then 'on_hold' when v_release_hold or fulfillment_status='awaiting_payment' then 'awaiting_supply' else fulfillment_status end,
     pickup_code_hash=case when v_release_hold then null else pickup_code_hash end,
     pickup_code_version=pickup_code_version+case when v_release_hold then 1 else 0 end,updated_at=now() where id=v_order.id;
   if v_release_hold then
     insert into nerlev.order_events(order_id,event_type,actor_id,detail) values(v_order.id,'dispute_resolved','stripe',jsonb_build_object('fulfillmentStatus','awaiting_supply','pickupCodeVersion',v_order.pickup_code_version+1));
   end if;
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
  insert into nerlev.order_events(order_id,event_type,actor_id,detail) values(v_order.id,'payment_synchronized','stripe',jsonb_build_object('eventId',p_event_id,'state',v_state,'refundedMinor',v_refunded,'disputeResolved',v_dispute_resolved));
 end if;
end;
$$;

revoke execute on function nerlev.apply_stripe_payment(jsonb,text,jsonb) from public,anon,authenticated;
grant execute on function nerlev.apply_stripe_payment(jsonb,text,jsonb) to service_role;
commit;