export interface PaidSubscription {status:string;current_period_end:string|null;cancel_at_period_end?:boolean}
export function isPaidSubscriptionActive(sub:PaidSubscription|null,now=Date.now()):boolean{
 if(!sub)return false;
 if(sub.status==='canceled')return sub.current_period_end!==null&&Date.parse(sub.current_period_end)>now;
 if(!['active','trialing','past_due'].includes(sub.status))return false;
 return sub.current_period_end===null||Date.parse(sub.current_period_end)>now;
}
