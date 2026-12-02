ALTER TABLE public.user_skills ADD COLUMN IF NOT EXISTS user_id uuid DEFAULT auth.uid();

ALTER POLICY "anyone insert listening" ON public.listening_attempts TO authenticated WITH CHECK ((SELECT auth.uid()) = user_id);
ALTER POLICY "anyone select listening" ON public.listening_attempts TO authenticated USING ((SELECT auth.uid()) = user_id);
ALTER POLICY "anyone insert writing" ON public.writing_attempts TO authenticated WITH CHECK ((SELECT auth.uid()) = user_id);
ALTER POLICY "anyone select writing" ON public.writing_attempts TO authenticated USING ((SELECT auth.uid()) = user_id);
ALTER POLICY "Anyone can insert streaks" ON public.daily_streaks TO authenticated WITH CHECK ((SELECT auth.uid()) = user_id);
ALTER POLICY "Anyone can read streaks" ON public.daily_streaks TO authenticated USING ((SELECT auth.uid()) = user_id);
ALTER POLICY "anyone insert reading" ON public.reading_attempts TO authenticated WITH CHECK ((SELECT auth.uid()) = user_id);
ALTER POLICY "anyone select reading" ON public.reading_attempts TO authenticated USING ((SELECT auth.uid()) = user_id);
ALTER POLICY "anyone insert skills" ON public.user_skills TO authenticated WITH CHECK ((SELECT auth.uid()) = user_id);
ALTER POLICY "anyone select skills" ON public.user_skills TO authenticated USING ((SELECT auth.uid()) = user_id);
ALTER POLICY "anyone insert mock" ON public.mock_results TO authenticated WITH CHECK ((SELECT auth.uid()) = user_id);
ALTER POLICY "anyone select mock" ON public.mock_results TO authenticated USING ((SELECT auth.uid()) = user_id);
ALTER POLICY "Anyone can insert attempts" ON public.speaking_attempts TO authenticated WITH CHECK ((SELECT auth.uid()) = user_id);
ALTER POLICY "Anyone can read attempts" ON public.speaking_attempts TO authenticated USING ((SELECT auth.uid()) = user_id);

REVOKE SELECT, INSERT ON TABLE public.listening_attempts, public.writing_attempts, public.daily_streaks, public.reading_attempts, public.user_skills, public.mock_results, public.speaking_attempts FROM anon;
GRANT SELECT, INSERT ON TABLE public.listening_attempts, public.writing_attempts, public.daily_streaks, public.reading_attempts, public.user_skills, public.mock_results, public.speaking_attempts TO authenticated;
GRANT ALL ON TABLE public.listening_attempts, public.writing_attempts, public.daily_streaks, public.reading_attempts, public.user_skills, public.mock_results, public.speaking_attempts TO service_role;