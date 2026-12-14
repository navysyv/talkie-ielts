CREATE TABLE public.guest_mock_sessions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), token_hash text NOT NULL UNIQUE, completed boolean NOT NULL DEFAULT false, claimed_by uuid, results jsonb NOT NULL DEFAULT '[]', created_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.guest_mock_sessions TO service_role;
ALTER TABLE public.guest_mock_sessions ENABLE ROW LEVEL SECURITY;
CREATE INDEX prediction_exercises_section_idx ON public.prediction_exercises(section);
CREATE INDEX practice_submissions_user_created_idx ON public.practice_submissions(user_id,created_at DESC);
CREATE INDEX listening_attempts_user_created_idx ON public.listening_attempts(user_id,created_at DESC);
CREATE INDEX reading_attempts_user_created_idx ON public.reading_attempts(user_id,created_at DESC);
CREATE INDEX writing_attempts_user_created_idx ON public.writing_attempts(user_id,created_at DESC);
CREATE INDEX speaking_attempts_user_created_idx ON public.speaking_attempts(user_id,created_at DESC);
CREATE INDEX mock_results_user_created_idx ON public.mock_results(user_id,created_at DESC);
CREATE INDEX daily_streaks_user_created_idx ON public.daily_streaks(user_id,created_at DESC);
CREATE INDEX user_skills_user_created_idx ON public.user_skills(user_id,created_at DESC);
CREATE OR REPLACE FUNCTION public.claim_guest_mock(_hash text,_user uuid) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE guest public.guest_mock_sessions; l numeric; rd numeric; w numeric; s numeric;
BEGIN
 SELECT * INTO guest FROM public.guest_mock_sessions WHERE token_hash=_hash FOR UPDATE;
 IF NOT FOUND OR NOT guest.completed OR guest.claimed_by IS NOT NULL THEN RETURN false; END IF;
 SELECT avg((v->'result'->>'band_score')::numeric) INTO l FROM jsonb_array_elements(guest.results) v WHERE v->>'section'='listening';
 SELECT avg((v->'result'->>'band_score')::numeric) INTO rd FROM jsonb_array_elements(guest.results) v WHERE v->>'section'='reading';
 SELECT avg((v->'result'->>'band_score')::numeric) INTO w FROM jsonb_array_elements(guest.results) v WHERE v->>'section'='writing';
 SELECT avg((v->'result'->>'band_score')::numeric) INTO s FROM jsonb_array_elements(guest.results) v WHERE v->>'section'='speaking';
 INSERT INTO public.mock_results(user_id,session_id,listening_band,reading_band,writing_band,speaking_band,overall_band,report) VALUES(_user,guest.id::text,l,rd,w,s,round((l+rd+w+s)/4*2)/2,guest.results);
 UPDATE public.guest_mock_sessions SET claimed_by=_user WHERE id=guest.id;
 RETURN true;
END; $$;
REVOKE EXECUTE ON FUNCTION public.claim_guest_mock(text,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.claim_guest_mock(text,uuid) TO service_role;