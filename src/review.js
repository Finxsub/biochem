export const keyFor = (id, step) => id + ':' + step
export function grade(previous, rating, now = Date.now()) {
  const passed = rating === 'got'
  const streak = passed ? (previous?.streak || 0)+1 : 0
  const wait = passed ? Math.min(60, 3 ** (streak-1)) * 86400000 : rating === 'hint' ? 3600000 : 600000
  return {streak, attempts:(previous?.attempts || 0)+1, due:now+wait, last:now, rating}
}
export function upcoming(records, now = Date.now()){
  return Object.entries(records).filter(([,r])=> r.due <= now).sort((a,b)=>a[1].due-b[1].due).map(([k])=>k)
}
export const blank = {saved:[], records:{}, notes:{}, visited:[]}
export function restore(text, library) {
  const state = JSON.parse(text)
  const ids = new Set(library.map(l=>l.id))
  const keys = new Set(library.flatMap(l=>l.steps.map((_,i)=>keyFor(l.id,i))))
  if(![state.saved,state.visited].every(a=>Array.isArray(a)&&a.every(k=>ids.has(k))) ||
    !Object.entries(state.notes).every(([k,v])=>keys.has(k)&&typeof v==='string') ||
    !Object.entries(state.records).every(([k,v])=>keys.has(k)&&['got','hint','again'].includes(v.rating)&&
      ['attempts','due','last','streak'].every(s=>Number.isSafeInteger(v[s]) && v[s]>=0))) throw Error('Invalid study file')
  return state
}
