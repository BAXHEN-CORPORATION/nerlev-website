-- Persist expiry before Stripe so retries keep the identical idempotent request.
-- Existing attempts stay readable; legacy attempts with a Session but no recorded
-- expiry cannot silently acquire an invented deadline.
begin;
alter table nerlev.payment_attempts add column checkout_expires_at_epoch bigint check(checkout_expires_at_epoch>0);

create or replace function nerlev.commerce_attempt_payload(p_id uuid) returns jsonb language sql stable security invoker set search_path=pg_catalog,nerlev as $$
 select jsonb_build_object('id',a.id,'orderId',a.order_id,'operationId',a.operation_id,'checkoutSessionId',a.checkout_session_id,'expiresAtEpoch',a.checkout_expires_at_epoch,'checkoutUrl',a.checkout_url,'status',a.status,'amountMinor',a.amount_minor,'currency',a.currency,'livemode',a.livemode) from nerlev.payment_attempts a where a.id=p_id;
$$;

create function nerlev.begin_checkout_attempt_with_expiry(p_order_id uuid,p_operation_id uuid,p_livemode boolean,p_expires_at bigint) returns jsonb language plpgsql security invoker set search_path=pg_catalog,nerlev as $$
declare v_order nerlev.orders; v_attempt nerlev.payment_attempts; v_payload jsonb; v_closing bigint;
begin
 select * into v_order from nerlev.orders where id=p_order_id for update;
 if not found then raise exception 'commerce_invalid_input'; end if;
 v_closing:=floor(extract(epoch from (v_order.offer_snapshot->>'closingAt')::timestamptz));
 if p_expires_at is null or v_closing is null or p_expires_at>v_closing or p_expires_at<extract(epoch from now())+1800 or p_expires_at>extract(epoch from now())+86400 then raise exception 'commerce_offer_closed'; end if;
 v_payload:=nerlev.begin_checkout_attempt(p_order_id,p_operation_id,p_livemode);
 select * into v_attempt from nerlev.payment_attempts where id=(v_payload->>'id')::uuid for update;
 if v_attempt.livemode is distinct from p_livemode then raise exception 'commerce_invalid_input'; end if;
 if v_attempt.checkout_session_id is not null and v_attempt.checkout_expires_at_epoch is null then raise exception 'commerce_payment_pending'; end if;
 update nerlev.payment_attempts set checkout_expires_at_epoch=coalesce(checkout_expires_at_epoch,p_expires_at) where id=v_attempt.id;
 return nerlev.commerce_attempt_payload(v_attempt.id);
end;
$$;
revoke execute on function nerlev.commerce_attempt_payload(uuid) from public,anon,authenticated;
revoke execute on function nerlev.begin_checkout_attempt_with_expiry(uuid,uuid,boolean,bigint) from public,anon,authenticated;
grant execute on function nerlev.commerce_attempt_payload(uuid) to service_role;
grant execute on function nerlev.begin_checkout_attempt_with_expiry(uuid,uuid,boolean,bigint) to service_role;
commit;