-- Deploy the server-only quiz, feedback and attribution repositories first.
-- Their application behavior is unchanged; direct Data API access is closed.
-- Only legacy NerLev objects are affected. No records or other schemas change.
begin;

revoke all on table
  nerlev.quiz_sessions,
  nerlev.quiz_answers,
  nerlev.quiz_theme_scores,
  nerlev.open_feedback,
  nerlev.amazon_clicks,
  nerlev.consent_records
from public, anon, authenticated;

drop policy if exists "anon can insert quiz_sessions" on nerlev.quiz_sessions;
drop policy if exists "anon can select quiz_sessions" on nerlev.quiz_sessions;
drop policy if exists "anon can update quiz_sessions" on nerlev.quiz_sessions;
drop policy if exists "anon can insert quiz_answers" on nerlev.quiz_answers;
drop policy if exists "anon can select quiz_answers" on nerlev.quiz_answers;
drop policy if exists "anon can insert quiz_theme_scores" on nerlev.quiz_theme_scores;
drop policy if exists "anon can select quiz_theme_scores" on nerlev.quiz_theme_scores;
drop policy if exists "anon can insert open_feedback" on nerlev.open_feedback;
drop policy if exists "anon can select open_feedback" on nerlev.open_feedback;
drop policy if exists "anon can insert amazon_clicks" on nerlev.amazon_clicks;
drop policy if exists "anon can select amazon_clicks" on nerlev.amazon_clicks;
drop policy if exists "anon can insert consent_records" on nerlev.consent_records;
drop policy if exists "anon can select consent_records" on nerlev.consent_records;

-- These analysis views have always been private. Preserve that boundary
-- explicitly, including v_open_feedback, which contains consented free text.
revoke all on table
  nerlev.v_quiz_funnel,
  nerlev.v_theme_demand,
  nerlev.v_theme_by_age,
  nerlev.v_theme_by_locale,
  nerlev.v_open_feedback,
  nerlev.v_attribution_by_content
from public, anon, authenticated;

grant usage on schema nerlev to service_role;
grant select, insert, update on nerlev.quiz_sessions to service_role;
grant select, insert on nerlev.quiz_answers, nerlev.quiz_theme_scores to service_role;
grant insert on nerlev.open_feedback, nerlev.amazon_clicks, nerlev.consent_records to service_role;
grant select on
  nerlev.v_quiz_funnel,
  nerlev.v_theme_demand,
  nerlev.v_theme_by_age,
  nerlev.v_theme_by_locale,
  nerlev.v_open_feedback,
  nerlev.v_attribution_by_content
to service_role;

commit;
