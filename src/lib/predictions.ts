import publicContent from '@/data/prediction-content.json';
import { supabase } from '@/integrations/supabase/client';
export type Section = 'reading'|'listening'|'writing'|'speaking';
export interface ExerciseQuestion {id:string; question:string; type:string; options?:string[]}
export interface ExerciseContent {title?:string;body?:string;description?:string;questions?:ExerciseQuestion[];part?:number;task?:1|2;prompt?:string;minWords?:number;minutes?:number;chart?:'bar'|'pie'|'line'|'table';text?:string;id?:number;topic?:string}
export interface Prediction {id:string;section:Section;topic:string;difficulty:string;question_type:string;content:ExerciseContent;attribution:string;reference_url:string|null}
export interface MarkedQuestion {id:string;question:string;type:string;answer:string;explanation:string;given:string;correct:boolean;unanswered:boolean}
export interface PracticeResult {id?:string; score?:number;total?:number;band_score:number;marked?:MarkedQuestion[];transcript?:string;explanation?:string;feedback?:string;improved_sample?:string;task_response?:number;coherence?:number;lexical?:number;grammar?:number|string;fluency?:string;vocabulary?:string;pronunciation?:string;fluency_score?:number;vocabulary_score?:number;grammar_score?:number;pronunciation_score?:number;suggestions?:string[];improved_answer_mid?:string;improved_answer_high?:string}
export async function practiceRequest<T>(body: Record<string,unknown>):Promise<T> {
 const {data,error}=await supabase.functions.invoke('practice-api',{body});
 if(error) {const context=error.context; if(context instanceof Response){ const detail=await context.json().catch(()=>null); throw new Error(detail?.error || 'Request failed. Your work has been kept.'); } throw error;}
 if(data?.error)throw new Error(data.error);
 return data as T;
}
let cached:Prediction[]|undefined;
export async function loadPredictions():Promise<Prediction[]> {if(cached)return cached; cached=publicContent as Prediction[];return cached;}
export function practicePath(item:Prediction) {return item.section==='speaking'?`/practice/${item.content.part||1}?exercise=${encodeURIComponent(item.id)}`:`/practice-${item.section}?exercise=${encodeURIComponent(item.id)}`;}
