import {createClient} from 'npm:@supabase/supabase-js@2';
import {corsHeaders} from 'npm:@supabase/supabase-js@2/cors';
export {corsHeaders};
export const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...corsHeaders,'Content-Type':'application/json'}});
export function adminClient(){const url=Deno.env.get('SUPABASE_URL');const key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');if(!url||!key)throw new Error('Cloud service unavailable');return createClient(url,key)}
export async function authenticatedUser(req:Request){const url=Deno.env.get('SUPABASE_URL');const key=Deno.env.get('SUPABASE_ANON_KEY');if(!url||!key)return null;const auth=req.headers.get('Authorization');if(!auth?.startsWith('Bearer '))return null;const client=createClient(url,key,{global:{headers:{Authorization:auth}}});const {data,error}=await client.auth.getUser();return error?null:data.user;}
export async function digest(value:string){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value)))).map(v=>v.toString(16).padStart(2,'0')).join('')}
