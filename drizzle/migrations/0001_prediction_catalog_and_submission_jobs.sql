CREATE TABLE public.prediction_exercises (id text PRIMARY KEY, section text NOT NULL, topic text NOT NULL, difficulty text NOT NULL, question_type text NOT NULL, content jsonb NOT NULL, attribution text NOT NULL, reference_url text, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.prediction_exercises TO anon, authenticated;
GRANT ALL ON public.prediction_exercises TO service_role;
ALTER TABLE public.prediction_exercises ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Published practice content" ON public.prediction_exercises FOR SELECT TO anon, authenticated USING (section IN ('reading','listening','writing','speaking'));
CREATE TABLE public.prediction_answer_keys (exercise_id text PRIMARY KEY REFERENCES public.prediction_exercises(id), answers jsonb NOT NULL DEFAULT '[]', transcript text);
GRANT ALL ON public.prediction_answer_keys TO service_role;
ALTER TABLE public.prediction_answer_keys ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.practice_submissions (id uuid PRIMARY KEY, user_id uuid NOT NULL, section text NOT NULL, exercise_id text NOT NULL, request_hash text NOT NULL, status text NOT NULL DEFAULT 'processing', response jsonb, credit_cost integer NOT NULL DEFAULT 0, charged boolean NOT NULL DEFAULT false, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.practice_submissions TO authenticated;
GRANT ALL ON public.practice_submissions TO service_role;
ALTER TABLE public.practice_submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own submissions" ON public.practice_submissions FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);
CREATE OR REPLACE FUNCTION public.reserve_practice_submission(_id uuid, _user uuid, _section text, _exercise text, _hash text, _cost integer) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE job public.practice_submissions; credits public.user_credits;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtext(_user::text));
 SELECT * INTO job FROM public.practice_submissions WHERE id = _id;
 IF FOUND THEN
  IF job.user_id <> _user OR job.request_hash <> _hash THEN RAISE EXCEPTION 'submission conflict'; END IF;
  RETURN to_jsonb(job) || jsonb_build_object('existing', true);
 END IF;
 IF _cost < 0 OR _cost NOT IN (0,5,8,25) THEN RAISE EXCEPTION 'invalid cost'; END IF;
 IF _cost > 0 THEN
  credits := public.ensure_user_credits(_user);
  IF credits.balance < _cost THEN RETURN jsonb_build_object('insufficient',true); END IF;
  UPDATE public.user_credits SET balance=balance-_cost, lifetime_used=lifetime_used+_cost, updated_at=now() WHERE user_id=_user;
 END IF;
 INSERT INTO public.practice_submissions(id,user_id,section,exercise_id,request_hash,credit_cost,charged) VALUES (_id,_user,_section,_exercise,_hash,_cost,_cost>0) RETURNING * INTO job;
 RETURN to_jsonb(job) || jsonb_build_object('existing',false);
END; $$;
CREATE OR REPLACE FUNCTION public.fail_practice_submission(_id uuid, _user uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE job public.practice_submissions;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtext(_user::text));
 SELECT * INTO job FROM public.practice_submissions WHERE id=_id AND user_id=_user FOR UPDATE;
 IF NOT FOUND OR job.status <> 'processing' THEN RETURN; END IF;
 IF job.charged THEN UPDATE public.user_credits SET balance=balance+job.credit_cost,lifetime_used=greatest(0,lifetime_used-job.credit_cost),updated_at=now() WHERE user_id=_user; END IF;
 UPDATE public.practice_submissions SET status='failed',charged=false WHERE id=_id;
END; $$;
REVOKE ALL ON FUNCTION public.reserve_practice_submission(uuid,uuid,text,text,text,integer) FROM PUBLIC,anon,authenticated;
REVOKE ALL ON FUNCTION public.fail_practice_submission(uuid,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.reserve_practice_submission(uuid,uuid,text,text,text,integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.fail_practice_submission(uuid,uuid) TO service_role;
ALTER TABLE public.reading_attempts ADD COLUMN IF NOT EXISTS submission_id uuid UNIQUE;
ALTER TABLE public.listening_attempts ADD COLUMN IF NOT EXISTS submission_id uuid UNIQUE;
ALTER TABLE public.writing_attempts ADD COLUMN IF NOT EXISTS submission_id uuid UNIQUE;
ALTER TABLE public.speaking_attempts ADD COLUMN IF NOT EXISTS submission_id uuid UNIQUE;