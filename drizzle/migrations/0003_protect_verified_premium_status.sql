CREATE OR REPLACE FUNCTION public.protect_profile_premium() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN
IF coalesce(auth.role(),'') <> 'service_role' THEN
 IF TG_OP='INSERT' THEN IF NEW.is_premium IS DISTINCT FROM false OR NEW.premium_until IS NOT NULL THEN RAISE EXCEPTION 'Premium can only be set by verified payments'; END IF;
 ELSE IF NEW.is_premium IS DISTINCT FROM OLD.is_premium OR NEW.premium_until IS DISTINCT FROM OLD.premium_until THEN RAISE EXCEPTION 'Premium can only be set by verified payments'; END IF;
 END IF;
END IF; RETURN NEW; END; $$;
CREATE TRIGGER protect_profile_premium BEFORE INSERT OR UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.protect_profile_premium();
CREATE OR REPLACE FUNCTION public.has_active_subscription(user_uuid uuid,check_env text DEFAULT 'live') RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$ SELECT EXISTS (SELECT 1 FROM public.subscriptions WHERE user_id=user_uuid AND environment=check_env AND status IN ('active','trialing') AND (current_period_end IS NULL OR current_period_end>now())); $$;