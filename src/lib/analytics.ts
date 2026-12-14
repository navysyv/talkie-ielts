import type {PracticeResult,Section} from './predictions';
export interface SavedPractice {id:string;section:Section;exercise_id:string;created_at:string;response:PracticeResult & {part?:number;task?:number;topic?:string;user_response?:string}}
export function summarizePractices(rows:SavedPractice[]){
 const sections=(['reading','listening','writing','speaking'] as const).map(section=>{const group=rows.filter(r=>r.section===section);return {section,count:group.length,band:group.length?group.reduce((s,r)=>s+r.response.band_score,0)/group.length:null}});
 const types=new Map<string,{section:Section;type:string;correct:number;total:number}>();
 for(const r of rows)for(const q of r.response.marked||[]){const key=r.section+':'+q.type;const v=types.get(key)||{section:r.section,type:q.type,correct:0,total:0};v.total++;if(q.correct)v.correct++;types.set(key,v)}
 const accuracy=Array.from(types.values()).map(t=>({...t,accuracy:t.correct/t.total*100}));
 const ranked=sections.filter(s=>s.count>=3).sort((a,b)=>(b.band||0)-(a.band||0));
 const weakest=accuracy.filter(t=>t.total>=10).sort((a,b)=>a.accuracy-b.accuracy)[0];
 return {sections,accuracy,strongest:ranked[0],weakestSection:ranked[ranked.length-1],weakestType:weakest};
}
