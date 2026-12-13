export interface AnswerKey { id: string; answer: string; explanation: string; type: string; question: string; alternatives?: string[] }
const numbers: Record<string,string> = {one:'1',two:'2',three:'3',four:'4',five:'5',six:'6',seven:'7',eight:'8',nine:'9',ten:'10',twenty:'20',ninety:'90'};
export function normalizeAnswer(value: string) {
  return value.normalize('NFKC').toLowerCase().trim().replace(/[’]/g,"'").replace(/\s+/g,' ').replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|twenty|ninety)\b/g, m=>numbers[m]).replace(/(\d)\s*(a\.?m\.?|p\.?m\.?)/g,(_,n,t)=>n+t.replace(/\./g,''));
}
export function estimatedBand(score: number,total: number,section: string) {
  if (!total || !score) return 0;
  const raw = score / total * 40;
  const thresholds = section==='listening' ? [39,37,35,32,30,26,23,18,16,13,10,8,6,4,2] : [39,37,35,33,30,27,23,19,15,13,10,8,6,4,2];
  const index=thresholds.findIndex(n=>raw>=n);
  return index<0?1:9-index*0.5;
}
export function scoreAnswers(keys: AnswerKey[],answers: Record<string,string>,section: string) {
 const marked=keys.map(q=>({id:q.id,question:q.question,type:q.type,answer:q.answer,explanation:q.explanation,given:answers[q.id]||'',correct:[q.answer,...(q.alternatives||[])].some(a=>normalizeAnswer(a)===normalizeAnswer(answers[q.id]||'')),unanswered:!answers[q.id]?.trim()}));
 const score=marked.filter(q=>q.correct).length;
 return {score,total:keys.length,band_score:estimatedBand(score,keys.length,section),marked,mistakes:marked.filter(q=>!q.correct),explanation:marked.filter(q=>!q.correct).map(q=>`${q.question}: ${q.explanation}`).join('\n')||'All answers are correct.'};
}
