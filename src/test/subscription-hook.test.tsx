import {it,expect,vi} from 'vitest';
import {renderHook,waitFor} from '@testing-library/react';
const state=vi.hoisted(()=>({user:{id:'test-user'}}));
vi.mock('@/hooks/useAuth',()=>({useAuth:()=>state}));
vi.mock('@/lib/paddle',()=>({getPaddleEnvironment:()=> 'sandbox'}));
vi.mock('@/integrations/supabase/client',()=>({supabase:{from:()=>{const query={select:()=>query,eq:()=>query,order:()=>query,limit:()=>query,maybeSingle:async()=>({data:{status:'active',current_period_end:null},error:null})};return query},channel:()=>{const channel={on:()=>channel,subscribe:()=>channel};return channel},removeChannel:vi.fn()}}));
import {useSubscription} from '@/hooks/useSubscription';
it('finishes its initial read despite registering live notifications',async()=>{const {result}=renderHook(()=>useSubscription());await waitFor(()=>expect(result.current.loading).toBe(false));expect(result.current.isActive).toBe(true)});
