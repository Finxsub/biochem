import React,{useEffect,useState,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import '@fontsource-variable/inter'
import './style.css'
import {Search, Bookmark, ChevronRight, ChevronLeft, ChevronDown, X, ArrowRight, BookOpen, Download, Upload, Dna, Workflow, LayoutGrid, ListRestart, Stethoscope, FlaskConical, Activity, StickyNote} from 'lucide-react'
import Viewer,{IconButton,hasModel,layers} from './Viewer'
import Study,{Reading,Source} from './Study'
import {library,find,featured,totalSteps,search,chapterOf,chapters} from './catalog.js'
import {layout} from './models/layout.js'
import {grade,blank,restore,keyFor,upcoming,mixedSet} from './review'

const initial=find(location.hash.slice(1))||library[0]
const storageKey='biochem.progress.1'
function read() {
  try {
    const text=localStorage.getItem(storageKey)
    return {store:text===null?blank:restore(text,library)}
  } catch {
    return {store:blank,blocked:true}
  }
}
const initialData=read()
const models=library.filter(l=>hasModel(l.id))
function Thumbnail({lesson}) {
  if (featured.includes(lesson.id)) return <img src={'./'+lesson.id+'.webp'} alt=""/>
  if (lesson.category!=='Metabolism') {
    const Symbol=({Genetics:Dna,Foundations:FlaskConical,Clinical:Stethoscope,Integration:Activity})[lesson.category]||Workflow
    return <div className={'thumb '+lesson.category}><Symbol/></div>
  }
  const {points,links}=layout(lesson.id,lesson.steps.length)
  const xy=([x,y])=>[50+21*x,33-20*y]
  return <div className="thumb pathway"><svg viewBox="0 0 100 66" aria-hidden="true">
    {links.map(([i,j,...mid],k)=><polyline key={k} points={[points[i],...mid,points[j]].map(p=>xy(p).join(',')).join(' ')} fill="none" stroke="currentColor" strokeWidth="1.7"/>)}
    {points.map((p,i)=><circle key={i} cx={xy(p)[0]} cy={xy(p)[1]} r="4" fill={i?'#164852':'#ffd689'} stroke={i?'currentColor':'#ffe1ad'} strokeWidth="1.5"/>)}
  </svg></div>
}
const views=['Library','3D Lab','Review','Progress']
function Drawer({title,close,children,wide}){
 const ref=useRef()
 useEffect(()=>{ref.current.showModal();const d=ref.current
   if(title==='Search')d.querySelector('input')?.focus()
   return ()=>d.close()},[])
 return <dialog aria-label={title} ref={ref} onCancel={close} onClick={e=>{if(e.target===ref.current)close()}} className={wide?'wide':''}>
  <div className="sheet"><header>{title}<IconButton title="Close" onClick={close}><X/></IconButton></header>{children}</div>
 </dialog>
}
function Library({store,select}){
 const [query,type]=useState(''),[cat,choose]=useState('All')
 const [chapter,setChapter]=useState('')
 const result=search(query).filter(l=>!chapter||chapterOf(l)===Number(chapter)).filter(l=>cat==='All'||(cat==='Saved'&&store.saved.includes(l.id))||cat===l.category||(cat==='3D'&&hasModel(l.id)))
 return <><label className="search"><Search/><input aria-label="Search lessons" placeholder="Search topics, enzymes, or disorders" value={query} onChange={e=>type(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&result[0])select(result[0])}}/></label>
   <div className="filters">{['All','3D',...new Set(library.map(l=>l.category)),'Saved'].map(c=><button key={c} onClick={()=>choose(c)} aria-pressed={cat===c}>{c}</button>)}</div>
   <div className="chapter-filter">
     <select aria-label="Textbook chapter" value={chapter} onChange={e=>setChapter(e.target.value)}>
       <option value="">All textbook chapters</option>
       {chapters.map((name,i)=><option key={i} value={i+1}>Ch. {i+1} · {name}</option>)}
     </select>
     <small aria-live="polite">{result.length} {result.length===1?'lesson':'lessons'}</small>
   </div>
   <div className="cards">{result.map(l=><button className="item" key={l.id} onClick={()=>select(l)}>
     <Thumbnail lesson={l}/>
     <span><strong>{l.title}</strong><small>{l.category} · {l.steps.length} steps{hasModel(l.id)?' · 3D':''}</small></span>
     {store.saved.includes(l.id)?<Bookmark className="saved" size={18}/>:<ChevronRight size={18}/>}
   </button>)}</div>
   {!result.length&&<><p>{cat==='Saved'&&!store.saved.length?'Bookmark any lesson to keep it here.':'No lessons match these filters.'}</p>
     <button className="quiet" onClick={()=>{type('');choose('All');setChapter('')}}>Clear filters</button></>}
 </>
}
function Review({store,start,completed}){
 const keys=Object.keys(store.records),pending=upcoming(store.records)
 const later=keys.filter(k=>!pending.includes(k)).sort((a,b)=>store.records[a].due-store.records[b].due)
 return <div className="reading">
   {completed&&<p role="status" className="case">Set complete · {completed.correct} of {completed.total} recalled without help.</p>}
   <h2>{pending.length?pending.length+' due now':'Practice recall'}</h2>
   <p>{pending.length?'Start with the steps due for another attempt.':'Choose a mixed set or practice a topic from your library.'}</p>
   {pending.length>0&&<button className="primary" onClick={()=>start(pending)}>Review due steps <ArrowRight/></button>}
   <button className="secondary" onClick={()=>start(mixedSet(library,store.records))}><ListRestart/>5 mixed questions</button>
   {keys.length>0&&<h3>Review schedule</h3>}
   {[...pending,...later].map(k=>{
    const [id,i]=k.split(':'),l=find(id)
    return <button className="row" key={k} onClick={()=>start([k])}><div>{l.title}<small>{l.steps[i].name}</small></div><small>{pending.includes(k)?'Due now':new Date(store.records[k].due).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}</small></button>})}
   <p className="case">Again brings a question back in 10 minutes. With help schedules it in one hour. Got it schedules it tomorrow, then at longer intervals after each success.</p>
 </div>
}
function Progress({store,edit,select,blocked}){
 const [msg,tell]=useState(''),input=useRef()
 const records=Object.values(store.records)
 const recalled=records.filter(r=>r.streak>0).length
 const notes=Object.entries(store.notes).filter(([,text])=>text.trim())
 const [filter,setFilter]=useState('All')
 const counts=l=>l.steps.filter((_,i)=>store.records[keyFor(l.id,i)]?.streak>0).length
 const shown=library.filter(l=>filter==='All'||(filter==='Visited'&&store.visited.includes(l.id))||(filter==='Completed'&&counts(l)===l.steps.length))

 async function load(e){
   try{
     const file=e.target.files[0]
     if(!file)return
     const data=restore(await file.text(),library)
     if(window.confirm('Replace progress and notes on this device with this backup?')){edit(data); tell('Progress restored.')}
   }catch{tell('Select a valid biochem backup for this library.')}finally{e.target.value=''}
 }
 function save(raw=false){
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([raw?localStorage.getItem(storageKey):JSON.stringify(store)],{type:'application/json'}))
   a.download=raw?'biochem-recovery.json':'biochem-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
 return <div className="reading">
   <div className="overview"><div className="dial" style={{'--pct':100*recalled/totalSteps+'%'}}><strong>{Math.round(1000*recalled/totalSteps)/10}%</strong></div>
     <div><h3>{recalled} of {totalSteps} steps recalled</h3><small>{store.visited.length} of {library.length} lessons visited</small></div>
   </div>
   <div className="stats">{[[records.length,'Attempted'],[recalled,'Recalled'],[upcoming(store.records).length,'Due now']].map(([n,t])=><div key={t}><strong>{n}</strong>{t}</div>)}</div>
   <small>Recalled steps are those you marked “Got it” on your latest attempt. Export a backup to move progress and notes between browsers.</small>
   {blocked&&<p role="alert">Local saving is paused. Export this session before leaving. Restore a valid backup to replace unreadable data.</p>}
   <div className="inline"><button className="secondary" onClick={()=>save()}><Download/>Export</button><button className="secondary" onClick={()=>input.current.click()}><Upload/>Restore</button><input hidden ref={input} type="file" accept=".json" onChange={load}/></div>
   {msg&&<p role="status">{msg}</p>}
   {blocked&&<button className="quiet" onClick={()=>{try{save(true)}catch{tell('Browser storage is unavailable.')}}}>Download stored data for recovery</button>}
   <div className="filters">{['All','Visited','Completed','Notes'].map(f=><button key={f} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f}{f==='Notes'?' ('+notes.length+')':''}</button>)}</div>
   {filter==='Notes' ? notes.length ? notes.map(([key,text])=>{
      const [id,i]=key.split(':'),l=find(id)
      return <button className="row note-row" key={key} onClick={()=>select(l,Number(i),false,true)}><StickyNote/><span>{l.title} · {l.steps[i].name}<small>{text}</small></span><ChevronRight/></button>
    }) : <p>Use Note on a study step to write your first note.</p>
    : shown.length ? shown.map(l=>{
     const count=counts(l)
     const next=l.steps.findIndex((_,i)=>!store.records[keyFor(l.id,i)]?.streak)
     return <button className="stat" key={l.id} onClick={()=>select(l,Math.max(0,next))}>{l.title}<small>{count} / {l.steps.length}</small><progress aria-label={l.title} value={count} max={l.steps.length}/></button>
   }) : <p>Mark every step in a lesson “Got it” to see it here.</p>}
 </div>
}
function App(){
 const [lesson,setLesson]=useState(initial),[step,setStep]=useState(0),[tab,setTab]=useState(initial.id==='tca'?'Recall':'Learn')
 const [panel,open]=useState(null),[store,edit]=useState(initialData.store),[visible,setVisible]=useState([true,true,true])
 const [playing,setPlaying]=useState(false),[hidden,setHidden]=useState(false)
 const [mode,setMode]=useState(hasModel(initial.id)?'3D view':'Diagram'),[queue,enq]=useState([]),[alert,notify]=useState('')
 const [blocked,block]=useState(!!initialData.blocked)
 const [showNote,setShowNote]=useState(false),[completed,finish]=useState(null)
 const score=useRef({correct:0,total:0})
 const reviewing=queue.length>0
 const [clock,tick]=useState(0)
 useEffect(()=>{
   const next=Math.min(...Object.values(store.records).map(r=>r.due).filter(d=>d>Date.now()))
   if(!Number.isFinite(next))return
   const timer=setTimeout(()=>tick(t=>t+1),Math.min(2147483647,next-Date.now()+10))
   return ()=>clearTimeout(timer)
 },[store.records,clock])
 const id=lesson.id,cardKey=keyFor(id,step)
 const saved=store.saved.includes(id),n=lesson.steps.length
 useEffect(()=>{
   if(blocked)return
   try{localStorage.setItem(storageKey,JSON.stringify(store))}
   catch{block(true)}
 },[store,blocked])
 useEffect(()=>{if(!alert)return;const t=setTimeout(()=>notify(''),2800);return ()=>clearTimeout(t)},[alert])
 useEffect(()=>{if(panel)setPlaying(false)},[panel])
 useEffect(()=>{document.title=lesson.title+' · biochem';if(!store.visited.includes(id))edit(s=>({...s,visited:[...s.visited,id]}))},[id,store.visited])
 const go=(i,auto=false)=>{if(reviewing)return;if(!auto)setPlaying(false);setShowNote(false);setStep(i)}
 function select(l,i=0,review=false,note=false,push=true){
   if(!review)enq([])
   setLesson(l);setStep(i);setPlaying(false);setShowNote(note);open(null);setHidden(review);setVisible([true,true,true])
   setMode(hasModel(l.id)?'3D view':'Diagram');setTab(review||(!note&&l.id==='tca')?'Recall':'Learn')
   if(push&&location.hash!=='#'+l.id){
     if(review&&reviewing)history.replaceState(null,'','#'+l.id)
     else history.pushState(null,'','#'+l.id)
   }
   window.scrollTo(0,0)
 }
 function start(keys,resume=false){
   if(!keys.length)return
   if(!resume){score.current={correct:0,total:keys.length};finish(null)}
   const [uid,num]=keys[0].split(':')
   enq(keys);select(find(uid),Number(num),true)
 }
 useEffect(()=>{
  function nav(){const next=find(location.hash.slice(1))||library[0];select(next,0,false,false,false)}
  window.addEventListener('popstate',nav);return ()=>window.removeEventListener('popstate',nav)
 },[])
 useEffect(()=>{
  const key=e=>{
    if(['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)||panel)return
    if(e.key==='/'||((e.metaKey||e.ctrlKey)&&e.key==='k')){e.preventDefault();open('Search')}
    if(!e.metaKey&&!e.ctrlKey&&!e.altKey&&(e.key==='ArrowRight'||e.key==='ArrowLeft'))go((step+n+(e.key==='ArrowLeft'?-1:1))%n)
  }
  window.addEventListener('keydown',key);return ()=>window.removeEventListener('keydown',key)
 },[panel,step,n,reviewing])
 function rate(rating){
   if(reviewing&&queue[0]!==cardKey)return
   const record=grade(store.records[cardKey],rating)
   edit({...store,records:{...store.records,[cardKey]:record}})
   notify(rating==='again'?'Review in 10 minutes':rating==='hint'?'Review in an hour':'Review in '+Math.round((record.due-record.last)/86400000)+(record.streak===1?' day':' days'))
   if(queue.length){
     if(rating==='got')score.current.correct++
     const rest=queue.slice(1)
     if(rest.length)start(rest,true)
     else{finish({...score.current});enq([]);setHidden(false);open('Review');notify('')}
   }else go((step+1)%n)
 }
 function bookmark(){
   edit({...store,saved:saved?store.saved.filter(k=>k!==id):[...store.saved,id]})
   notify(saved?'Removed from saved lessons':'Saved to your library')
 }
 return <>
  <header className="top"><div>
    <button className="logo" onClick={()=>select(library[0])}><img src="./mark.svg" alt=""/>biochem</button>
    <nav>{views.map(v=><button key={v} onClick={()=>{if(v==='Review')finish(null);open(v==='3D Lab'?'Models':v)}} className={(panel==='Models'?'3D Lab':panel||(reviewing?'Review':hasModel(id)?'3D Lab':'Library'))===v?'active':''}>{v}{v==='Review'&&upcoming(store.records).length>0&&<i/>}</button>)}</nav>
    <div className="inline"><IconButton title="Search (/)" onClick={()=>open('Search')}><Search/></IconButton><button className="avatar" title="Study progress" onClick={()=>open('Progress')}>S</button></div>
  </div></header>
  <main>
    {blocked&&<button role="alert" className="storage-alert" onClick={()=>open('Progress')}>Local saving paused. Open Progress to export or restore.</button>}
    <section className="intro">
      <div><div className="crumb"><button onClick={()=>open('Library')}>{lesson.category}</button><ChevronRight/>{layers[id]?'Central dogma':lesson.category==='Metabolism'?'Pathways':'Study guide'}</div>
      <h1><button onClick={()=>open('Library')}>{lesson.title}<ChevronDown/></button></h1></div>
      <div className="inline">
       <IconButton title={saved?'Remove bookmark':'Bookmark lesson'} onClick={bookmark}><Bookmark className={saved?'saved':''} fill={saved?'currentColor':'none'}/></IconButton>
      </div>
    </section>
    <div className="lab">
      <Viewer key={id} reviewing={reviewing} recalling={tab==='Recall'} {...{lesson,step,go,visible,mode,changeMode:setMode,playing,setPlaying,hidden,setHidden}}/>
      <Study key={cardKey+String(showNote)+String(reviewing)} showNote={showNote} {...{lesson,step,go,tab,setTab,visible,setVisible,mode,setMode,setPlaying,rate,open,cardKey,store,edit,reviewing,remaining:queue.length,total:score.current.total}}/>
    </div>
    <div className="under">
      {!reviewing&&<button onClick={()=>open('Read')}><BookOpen/>Full lesson</button>}
      <button onClick={()=>open('Library')}><LayoutGrid/>All topics</button>
      {queue.length?<button onClick={()=>{enq([]);setHidden(false);open('Review')}}>End set ({queue.length} left)</button>:
      <div className="inline"><button onClick={()=>go((step+n-1)%n)}><ChevronLeft/>Previous</button><button onClick={()=>go((step+1)%n)}>Next step<ChevronRight/></button></div>}
    </div>
    <footer>Made by Subash</footer>
  </main>
  {panel&&<Drawer key={panel} title={({Read:'Full lesson',Models:'3D Lab'})[panel]||panel} wide={['Library','Search','Read','Models'].includes(panel)} close={()=>open(null)}>
    {['Library','Search'].includes(panel)&&<Library {...{store,select}}/>}
    {panel==='Models'&&<div className="models">{models.map(l=><button key={l.id} onClick={()=>select(l)}><Thumbnail lesson={l}/><span>{l.title}</span><ArrowRight/></button>)}</div>}
    {panel==='Source'&&<Source lesson={lesson}/>}
    {panel==='Read'&&<Reading lesson={lesson} go={i=>{go(i);setTab('Learn');open(null)}} openSource={()=>open('Source')}/>}
    {panel==='Review'&&<Review {...{store,start,completed}}/>}
    {panel==='Progress'&&<Progress {...{store,select,blocked}} edit={data=>{enq([]);setHidden(false);edit(data);block(false)}}/>}
  </Drawer>}
  {alert&&<div role="status" className="toast">{alert}</div>}
 </>
}
createRoot(document.getElementById('root')).render(<App/>)
