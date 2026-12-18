ALTER TABLE public.subscriptions ADD COLUMN IF NOT EXISTS last_event_at timestamptz;
CREATE OR REPLACE FUNCTION public.has_active_subscription(user_uuid uuid,check_env text DEFAULT 'live') RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT EXISTS (SELECT 1 FROM public.subscriptions WHERE user_id=user_uuid AND environment=check_env AND ((status IN ('active','trialing','past_due') AND (current_period_end IS NULL OR current_period_end>now())) OR (status='canceled' AND current_period_end>now()))); $$;
CREATE OR REPLACE FUNCTION public.apply_verified_subscription(_row jsonb,_event_at timestamptz) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE old public.subscriptions; u uuid; e text; active boolean; until_at timestamptz;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtext(_row->>'paddle_subscription_id'));
 SELECT * INTO old FROM public.subscriptions WHERE paddle_subscription_id=_row->>'paddle_subscription_id';
 IF FOUND AND old.last_event_at IS NOT NULL AND old.last_event_at >= _event_at THEN RETURN; END IF;
 u:=coalesce((_row->>'user_id')::uuid,old.user_id);e:=_row->>'environment';
 IF u IS NULL OR e NOT IN ('sandbox','live') THEN RAISE EXCEPTION 'invalid subscription'; END IF;
 INSERT INTO public.subscriptions(user_id,paddle_subscription_id,paddle_customer_id,product_id,price_id,status,current_period_start,current_period_end,cancel_at_period_end,environment,last_event_at)
 VALUES(u,_row->>'paddle_subscription_id',coalesce(_row->>'paddle_customer_id',old.paddle_customer_id),coalesce(_row->>'product_id',old.product_id),coalesce(_row->>'price_id',old.price_id),_row->>'status',(_row->>'current_period_start')::timestamptz,coalesce((_row->>'current_period_end')::timestamptz,old.current_period_end),coalesce((_row->>'cancel_at_period_end')::boolean,false),e,_event_at)
 ON CONFLICT(paddle_subscription_id) DO UPDATE SET status=excluded.status,current_period_start=excluded.current_period_start,current_period_end=excluded.current_period_end,cancel_at_period_end=excluded.cancel_at_period_end,last_event_at=excluded.last_event_at,updated_at=now();
 active:=public.has_active_subscription(u,e);
 SELECT max(current_period_end) INTO until_at FROM public.subscriptions WHERE user_id=u AND environment=e AND ((status IN ('active','trialing','past_due') AND (current_period_end IS NULL OR current_period_end>now())) OR (status='canceled' AND current_period_end>now()));
 UPDATE public.profiles SET is_premium=active,premium_until=until_at WHERE user_id=u;
END; $$;
REVOKE ALL ON FUNCTION public.apply_verified_subscription(jsonb,timestamptz) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.apply_verified_subscription(jsonb,timestamptz) TO service_role;
CREATE VIEW public.personal_practice_history WITH (security_invoker=true) AS
SELECT id,user_id,'reading'::text section,passage_id topic,band_score,created_at,score,total,NULL::int part,NULL::int task,NULL::text feedback FROM public.reading_attempts
UNION ALL SELECT id,user_id,'listening',test_id,band_score,created_at,score,total,NULL,NULL,NULL FROM public.listening_attempts
UNION ALL SELECT id,user_id,'writing',prompt,band_score,created_at,NULL,NULL,NULL,task,feedback FROM public.writing_attempts
UNION ALL SELECT id,user_id,'speaking',question_text,band_score,created_at,NULL,NULL,part,NULL,NULL FROM public.speaking_attempts;
GRANT SELECT ON public.personal_practice_history TO authenticated;
CREATE OR REPLACE FUNCTION public.personal_analytics() RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path=public AS $$
WITH owned AS (SELECT * FROM public.personal_practice_history WHERE user_id=(SELECT auth.uid())),
stats AS (SELECT section,count(*)::int attempts,count(band_score)::int scored,avg(band_score) band,sum(score) correct,sum(total) total,(array_agg(band_score ORDER BY created_at,id) FILTER (WHERE band_score IS NOT NULL))[1] first_band,(array_agg(band_score ORDER BY created_at DESC,id DESC) FILTER (WHERE band_score IS NOT NULL))[1] latest_band FROM owned GROUP BY section),
criteria AS (SELECT task,count(*)::int attempts,avg(task_response) task_response,avg(coherence) coherence,avg(lexical) lexical,avg(grammar) grammar FROM public.writing_attempts WHERE user_id=(SELECT auth.uid()) GROUP BY task),
marked AS (SELECT s.section,q FROM public.practice_submissions s CROSS JOIN LATERAL jsonb_array_elements(coalesce(s.response->'marked','[]'::jsonb)) q WHERE s.user_id=(SELECT auth.uid()) AND s.status='completed'),
types AS (SELECT section,q->>'type' type,count(*)::int total,count(*) FILTER(WHERE q->>'correct'='true')::int correct FROM marked WHERE q->>'type' IS NOT NULL GROUP BY section,q->>'type')
SELECT jsonb_build_object('sections',coalesce((SELECT jsonb_agg(to_jsonb(stats)) FROM stats),'[]'),'criteria',coalesce((SELECT jsonb_agg(to_jsonb(criteria)) FROM criteria),'[]'),'types',coalesce((SELECT jsonb_agg(to_jsonb(types)) FROM types),'[]'));
$$;
REVOKE ALL ON FUNCTION public.personal_analytics() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.personal_analytics() TO authenticated;