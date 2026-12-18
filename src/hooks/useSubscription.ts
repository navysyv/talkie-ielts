import { useEffect, useState, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getPaddleEnvironment } from "@/lib/paddle";
import { useAuth } from "@/hooks/useAuth";
import { isPaidSubscriptionActive } from "../../supabase/functions/_shared/subscription-status";

export interface SubscriptionRow {
  paddle_subscription_id: string;
  product_id: string;
  price_id: string;
  status: string;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
}

export function isSubscriptionActive(sub: SubscriptionRow | null): boolean {
  return isPaidSubscriptionActive(sub);
}

export function useSubscription() {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<SubscriptionRow | null>(null);
  const [loading, setLoading] = useState(true);
  const requestId = useRef(0);

  const refresh = useCallback(async () => {
    const request = ++requestId.current;
    if (!user) { setSubscription(null); setLoading(false); return; }
    const { data, error } = await supabase
      .from("subscriptions")
      .select("paddle_subscription_id, product_id, price_id, status, current_period_end, cancel_at_period_end")
      .eq("user_id", user.id)
      .eq("environment", getPaddleEnvironment())
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (request !== requestId.current) return;
    setSubscription(error ? null : data as SubscriptionRow | null);
    setLoading(false);
  }, [user]);

  useEffect(() => { refresh(); return () => { requestId.current++; }; }, [refresh]);
  useEffect(() => {
    if (!subscription?.current_period_end) return;
    const delay = new Date(subscription.current_period_end).getTime() - Date.now();
    if (delay <= 0 || delay > 2147483647) return;
    const timer = setTimeout(refresh, delay + 50);
    return () => clearTimeout(timer);
  }, [subscription, refresh]);

  useEffect(() => {
    if (!user) return;
    const channel = supabase
      .channel(`subs-${user.id}`)
      .on("postgres_changes",
        { event: "*", schema: "public", table: "subscriptions", filter: `user_id=eq.${user.id}` },
        () => refresh())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [user, refresh]);

  return {
    subscription,
    isActive: isSubscriptionActive(subscription),
    loading,
    refresh,
  };
}