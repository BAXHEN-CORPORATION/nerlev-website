-- Deploy the server-only lead repository before applying this migration.
-- No data is deleted and no other product schema is touched.
begin;

revoke all on nerlev.leads, nerlev.lead_quiz_sessions from public, anon, authenticated;
drop policy if exists "anon can insert leads" on nerlev.leads;
drop policy if exists "anon can select leads" on nerlev.leads;
drop policy if exists "anon can update leads" on nerlev.leads;
drop policy if exists "anon can insert lead_quiz_sessions" on nerlev.lead_quiz_sessions;
drop policy if exists "anon can select lead_quiz_sessions" on nerlev.lead_quiz_sessions;

revoke select on nerlev.consent_records from public, anon, authenticated;
drop policy if exists "anon can select consent_records" on nerlev.consent_records;

grant usage on schema nerlev to service_role;
grant select, insert, update on nerlev.leads to service_role;
grant select, insert on nerlev.lead_quiz_sessions to service_role;
grant insert on nerlev.consent_records to service_role;

commit;
