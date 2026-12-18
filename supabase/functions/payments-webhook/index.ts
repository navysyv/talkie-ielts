import { createClient } from 'npm:@supabase/supabase-js@2';
import { verifyWebhook, EventName, type PaddleEnv } from '../_shared/paddle.ts';
Deno.serve(async req=>{
 if(req.method!=='POST')return new Response('Method not allowed',{status:405});
 const env=new URL(req.url).searchParams.get('env')||'sandbox';
 if(!['sandbox','live'].includes(env))return new Response('Invalid environment',{status:400});
 try{
 const event=await verifyWebhook(req,env as PaddleEnv);
 if(![EventName.SubscriptionCreated,EventName.SubscriptionUpdated,EventName.SubscriptionCanceled].includes(event.eventType))return new Response(JSON.stringify({received:true}),{headers:{'Content-Type':'application/json'}});
 const data=event.data;
 const item=data.items?.[0];
 const priceId=item?.price?.importMeta?.externalId;
 const productId=item?.product?.importMeta?.externalId;
 if(priceId&&!['talkie_premium_monthly','talkie_premium_annual'].includes(priceId))throw new Error('Unexpected price');
 const userId=data.customData?.userId;
 if(userId&&(typeof userId!=='string'||!/^[0-9a-f-]{36}$/i.test(userId)))throw new Error('Invalid owner');
 const admin=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
 const row={user_id:userId,paddle_subscription_id:data.id,paddle_customer_id:data.customerId,product_id:productId,price_id:priceId,status:event.eventType===EventName.SubscriptionCanceled?'canceled':data.status,current_period_start:data.currentBillingPeriod?.startsAt,current_period_end:data.currentBillingPeriod?.endsAt,cancel_at_period_end:data.scheduledChange?.action==='cancel',environment:env};
 const {error}=await admin.rpc('apply_verified_subscription',{_row:row,_event_at:event.occurredAt});
 if(error)throw error;
 return new Response(JSON.stringify({received:true}),{headers:{'Content-Type':'application/json'}});
 }catch(error){console.error('Verified payment notification failed',error instanceof Error?error.message:'database failure');return new Response('Payment notification could not be verified or saved',{status:400})}
});
