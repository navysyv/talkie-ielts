import {describe,it,expect} from 'vitest';
import {isPaidSubscriptionActive} from '../../supabase/functions/_shared/subscription-status';
import {safeAuthRedirect} from '@/lib/authRedirect';
import {isSectionAvailable,DEVELOPMENT_MESSAGE} from '@/lib/sectionAvailability';
import {summarizePractices,type SavedPractice} from '@/lib/analytics';
const now=Date.parse('2026-12-15T00:00:00Z');
describe('verified subscription access',()=>{
 it('does not claim premium without a verified subscription',()=>expect(isPaidSubscriptionActive(null,now)).toBe(false));
 it('recognizes an active paid period',()=>expect(isPaidSubscriptionActive({status:'active',current_period_end:'2027-01-01'},now)).toBe(true));
 it('expires an active subscription at its period end',()=>expect(isPaidSubscriptionActive({status:'active',current_period_end:'2026-12-14'},now)).toBe(false));
 it('preserves the remaining paid period after cancellation',()=>expect(isPaidSubscriptionActive({status:'canceled',current_period_end:'2027-01-01'},now)).toBe(true));
 it('never grants unlimited canceled access without a period end',()=>expect(isPaidSubscriptionActive({status:'canceled',current_period_end:null},now)).toBe(false));
 it('does not grant paused subscription access',()=>expect(isPaidSubscriptionActive({status:'paused',current_period_end:'2027-01-01'},now)).toBe(false));
});
describe('auth destinations',()=>{
 it('keeps the intended local destination',()=>expect(safeAuthRedirect('/analytics')).toBe('/analytics'));
 it('rejects external and protocol-relative destinations',()=>{expect(safeAuthRedirect('https://example.org')).toBe('/');expect(safeAuthRedirect('//example.org')).toBe('/');expect(safeAuthRedirect('/\\example.org')).toBe('/')});
});
describe('temporary closure',()=>{
 it('disables only Reading and Listening',()=>{expect(isSectionAvailable('reading')).toBe(false);expect(isSectionAvailable('listening')).toBe(false);expect(isSectionAvailable('writing')).toBe(true);expect(isSectionAvailable('speaking')).toBe(true)});
});
describe('real data analytics',()=>{
 it('does not invent empty scores or strengths',()=>{const s=summarizePractices([]);expect(s.sections.every(x=>x.band===null&&x.count===0)).toBe(true);expect(s.strongest).toBeUndefined();expect(s.weakestType).toBeUndefined()});
 it('computes averages only from provided results',()=>{const rows:SavedPractice[]=[5,6,7].map((band,i)=>({id:String(i),section:'writing',exercise_id:'existing',created_at:'2026-12-15',response:{band_score:band}}));expect(summarizePractices(rows).sections.find(x=>x.section==='writing')?.band).toBe(6)});
});
