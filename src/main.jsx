import React,{useEffect,useState,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import '@fontsource-variable/inter'
import './style.css'
import {Search,Bookmark,ChevronRight,ChevronLeft,ChevronDown,X,Check,ArrowRight,GraduationCap,BookOpen,Box,Download,Upload,Clock3,Dna,Workflow,LayoutGrid,ListRestart,BookMarked,BarChart3} from 'lucide-react'
import Viewer,{IconButton,hasModel,layers,pad} from './Viewer'
import Study,{Reading,Source} from './Study'
import {lessons} from './content'
import {grade,blank,restore,keyFor,upcoming} from './review'

const sections=import.meta.glob(['./genetics.js','./foundations.js','./clinical.js'],{eager:true})
const library=[...lessons,...Object.values(sections).flatMap(m=>Object.values(m).filter(Array.isArray).flat())].sort((a,b)=>Number(hasModel(b.id))-Number(hasModel(a.id)))
const find=id=>library.find(l=>l.id===id)
const initial=find(location.hash.slice(1))||library[0]
const storageKey='biochem.progress.1'
const read=()=>{try{return restore(localStorage.getItem(storageKey),library)}catch{return blank}}
const views=['Library','3D Lab','Review','Progress']
function Drawer({title,close,children,wide}){
 const ref=useRef()
 useEffect(()=>{ref.current.showModal();const d=ref.current;return ()=>d.close()},[])
 return <dialog ref={ref} onCancel={close} onClick={e=>{if(e.target===ref.current)close()}} className={wide?'wide':''}>
  <div className="sheet"><header>{title}<IconButton title="Close" onClick={close}><X/></IconButton></header>{children}</div>
 </dialog>
}
function Library({store,select,auto}){
 const [query,type]=useState(''),[cat,choose]=useState('All')
 const result=library.filter(l=>(cat==='All'||(cat==='Saved'&&store.saved.includes(l.id))||cat===l.category||(cat==='3D'&&hasModel(l.id)))&&
   [l.title,l.summary,l.clinical,...l.steps.flatMap(s=>[s.name,s.question,s.answer,s.clinical])].join(' ').toLowerCase().includes(query.toLowerCase().trim()))
 return <><label className="search"><Search/><input placeholder="Search topics, enzymes, or disorders" autoFocus={auto} value={query} onChange={e=>type(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&result[0])select(result[0])}}/></label>
   <div className="filters">{['All','3D',...new Set(library.map(l=>l.category)),'Saved'].map(c=><button key={c} onClick={()=>choose(c)} aria-pressed={cat===c}>{c}</button>)}</div>
   <div className="cards">{result.map(l=><button className="item" key={l.id} onClick={()=>select(l)}>
     {hasModel(l.id)?<img src={'./'+l.id+'.webp'} alt=""/>:<div className="thumb">{l.category==='Genetics'?<Dna/>:<Workflow/>}</div>}
     <span><strong>{l.title}</strong><small>{l.category} · {l.steps.length} steps{hasModel(l.id)?' · 3D':''}</small></span>
     {store.saved.includes(l.id)?<Bookmark className="saved" size={18}/>:<ChevronRight size={18}/>}
   </button>)}</div>
   {!result.length&&<p>{cat==='Saved'?'Bookmark any lesson to keep it here.':'No matching lessons. Try a shorter search.'}</p>}
 </>
}
function Review({store,start}){
 const keys=Object.keys(store.records),pending=upcoming(store.records)
 const all=library.flatMap(l=>l.steps.map((_,i)=>keyFor(l.id,i)))
 const fresh=all.filter(k=>!keys.includes(k))
 const later=keys.filter(k=>!pending.includes(k)).sort((a,b)=>store.records[a].due-store.records[b].due)
 return <div className="reading">
   <h2>{pending.length?pending.length+' due now':'Practice recall'}</h2>
   <p>{pending.length?'Start with the steps due for another attempt.':'Choose a mixed set or practice a topic from your library.'}</p>
   {pending.length>0&&<button className="primary" onClick={()=>start(pending)}>Review due steps <ArrowRight/></button>}
   <button className="secondary" onClick={()=>{
     const pool=[...fresh,...later,...pending],set=[]
     while(pool.length&&set.length<5)set.push(...pool.splice(Math.floor(Math.random()*pool.length),1))
     start(set)
   }}><ListRestart/>5 mixed questions</button>
   {keys.length>0&&<h3>Review schedule</h3>}
   {[...pending,...later].map(k=>{
    const [id,i]=k.split(':'),l=find(id)
    return <button className="row" key={k} onClick={()=>start([k])}><div>{l.title}<small>{l.steps[i].name}</small></div><small>{pending.includes(k)?'Due now':new Date(store.records[k].due).toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}</small></button>})}
   <p className="case">Again brings a question back in 10 minutes. With help schedules it in one hour. Got it schedules it tomorrow, then at longer intervals after each success.</p>
 </div>
}
function Progress({store,edit,select}){
 const [msg,tell]=useState(''),input=useRef()
 const records=Object.values(store.records)
 async function load(e){
   try{
     const file=e.target.files[0]
     if(!file)return
     const data=restore(await file.text(),library)
     if(window.confirm('Replace progress and notes on this device with this backup?')){edit(data); tell('Progress restored.')}
   }catch{tell('Select a valid biochem backup for this library.')}finally{e.target.value=''}
 }
 function save(){
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(store)],{type:'application/json'}))
   a.download='biochem-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
 return <div className="reading">
   <div className="stats">{[[records.length,'Attempted'],[records.filter(r=>r.streak>0).length,'Recalled'],[upcoming(store.records).length,'Due now']].map(([n,t])=><div key={t}><strong>{n}</strong>{t}</div>)}</div>
   <p>Each bar shows steps recalled without help on your last attempt. Notes and progress stay in this browser.</p>
   <div className="inline"><button className="secondary" onClick={save}><Download/>Export</button><button className="secondary" onClick={()=>input.current.click()}><Upload/>Restore</button><input hidden ref={input} type="file" accept=".json" onChange={load}/></div>
   {msg&&<p role="status">{msg}</p>}
   {library.map(l=>{
     const count=l.steps.filter((_,i)=>store.records[keyFor(l.id,i)]?.streak>0).length
     return <button className="stat" key={l.id} onClick={()=>select(l)}>{l.title}<small>{count} / {l.steps.length}</small><progress value={count} max={l.steps.length}/></button>
   })}
 </div>
}
function App(){
 const [lesson,setLesson]=useState(initial),[step,setStep]=useState(0),[tab,setTab]=useState(initial.id==='tca'?'Recall':'Learn')
 const [panel,open]=useState(null),[store,edit]=useState(read),[visible,setVisible]=useState([true,true,true])
 const [playing,setPlaying]=useState(false),[hidden,setHidden]=useState(false)
 const [mode,setMode]=useState(hasModel(initial.id)?'3D view':'Diagram'),[queue,enq]=useState([]),[alert,notify]=useState('')
 const id=lesson.id,cardKey=keyFor(id,step)
 const saved=store.saved.includes(id),n=lesson.steps.length
 useEffect(()=>{try{localStorage.setItem(storageKey,JSON.stringify(store))}catch{notify('Unable to save. Export progress before closing.')}},[store])
 useEffect(()=>{if(!alert)return;const t=setTimeout(()=>notify(''),2800);return ()=>clearTimeout(t)},[alert])
 useEffect(()=>{if(panel)setPlaying(false)},[panel])
 useEffect(()=>{document.title=lesson.title+' · biochem';if(!store.visited.includes(id))edit(s=>({...s,visited:[...s.visited,id]}))},[id])
 const go=(i,auto=false)=>{if(!auto)setPlaying(false);setStep(i)}
 function select(l,i=0,review=false){
   if(!review)enq([])
   setLesson(l);go(i);open(null);setHidden(review);setVisible([true,true,true])
   setMode(hasModel(l.id)?'3D view':'Diagram');setTab(review||l.id==='tca'?'Recall':'Learn')
   if(location.hash!=='#'+l.id)history.pushState(null,'','#'+l.id)
   window.scrollTo(0,0)
 }
 function start(keys){
   const [uid,num]=keys[0].split(':')
   enq(keys);select(find(uid),Number(num),true)
 }
 useEffect(()=>{
  function nav(){const next=find(location.hash.slice(1))||library[0];select(next)}
  window.addEventListener('popstate',nav);return ()=>window.removeEventListener('popstate',nav)
 },[])
 useEffect(()=>{
  const key=e=>{
    if(['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)||panel)return
    if(e.key==='/'||((e.metaKey||e.ctrlKey)&&e.key==='k')){e.preventDefault();open('Search')}
    if(e.key==='ArrowRight'||e.key==='ArrowLeft')go((step+n+(e.key==='ArrowLeft'?-1:1))%n)
  }
  window.addEventListener('keydown',key);return ()=>window.removeEventListener('keydown',key)
 },[panel,step,n])
 function rate(rating){
   const record=grade(store.records[cardKey],rating)
   edit({...store,records:{...store.records,[cardKey]:record}})
   notify(rating==='again'?'Review in 10 minutes':rating==='hint'?'Review in an hour':'Review in '+Math.round((record.due-record.last)/86400000)+' day(s)')
   if(queue.length){
     const rest=queue.filter(k=>k!==cardKey)
     if(rest.length)start(rest);else{enq([]);setHidden(false);open('Review');notify('Set complete')}
   }else go((step+1)%n)
 }
 function bookmark(){
   edit({...store,saved:saved?store.saved.filter(k=>k!==id):[...store.saved,id]})
   notify(saved?'Removed from saved lessons':'Saved to your library')
 }
 return <>
  <header className="top"><div>
    <button className="logo" onClick={()=>select(library[0])}><img src="./mark.svg" alt=""/>biochem</button>
    <nav>{views.map(v=><button key={v} onClick={()=>open(v==='3D Lab'?'Models':v)} className={(panel||'3D Lab')===v?'active':''}>{v}{v==='Review'&&upcoming(store.records).length>0&&<i/>}</button>)}</nav>
    <div className="inline"><IconButton title="Search (/)" onClick={()=>open('Search')}><Search/></IconButton><button className="avatar" title="Study progress" onClick={()=>open('Progress')}>S</button></div>
  </div></header>
  <main>
    <section className="intro">
      <div><div className="crumb"><button onClick={()=>open('Library')}>{lesson.category}</button><ChevronRight/>{layers[id]?'Central dogma':lesson.category==='Metabolism'?'Pathways':'Study guide'}</div>
      <h1><button onClick={()=>open('Library')}>{lesson.title}<ChevronDown/></button></h1></div>
      <div className="inline">
       <IconButton title={saved?'Remove bookmark':'Bookmark lesson'} onClick={bookmark}><Bookmark className={saved?'saved':''} fill={saved?'currentColor':'none'}/></IconButton>
      </div>
    </section>
    <div className="lab">
      <Viewer key={id} {...{lesson,step,go,visible,mode,changeMode:setMode,playing,setPlaying,hidden,setHidden}}/>
      <Study key={cardKey} {...{lesson,step,go,tab,setTab,visible,setVisible,mode,setMode,setPlaying,rate,open,cardKey,store,edit,reviewing:!!queue.length}}/>
    </div>
    <div className="under">
      <button onClick={()=>open('Read')}><BookOpen/>Full lesson</button>
      <button onClick={()=>open('Library')}><LayoutGrid/>All topics</button>
      {queue.length?<button onClick={()=>{enq([]);setHidden(false);open('Review')}}>End set ({queue.length} left)</button>:
      <div className="inline"><button onClick={()=>go((step+n-1)%n)}><ChevronLeft/>Previous</button><button onClick={()=>go((step+1)%n)}>Next step<ChevronRight/></button></div>}
    </div>
    <footer>Made by Subash</footer>
  </main>
  {panel&&<Drawer key={panel} title={({Read:'Full lesson',Models:'3D Lab'})[panel]||panel} wide={['Library','Search','Read'].includes(panel)} close={()=>open(null)}>
    {['Library','Search'].includes(panel)&&<Library {...{store,select,auto:panel==='Search'}}/>}
    {panel==='Models'&&<div className="models">{library.filter(l=>hasModel(l.id)).map(l=><button key={l.id} onClick={()=>select(l)}><img src={'./'+l.id+'.webp'} alt=""/>{l.title}<ArrowRight/></button>)}</div>}
    {panel==='Source'&&<Source lesson={lesson}/>}
    {panel==='Read'&&<Reading lesson={lesson} go={i=>{go(i);setTab('Learn');open(null)}} openSource={()=>open('Source')}/>}
    {panel==='Review'&&<Review {...{store,start}}/>}
    {panel==='Progress'&&<Progress {...{store,edit,select}}/>}
  </Drawer>}
  {alert&&<div role="status" className="toast">{alert}</div>}
 </>
}
createRoot(document.getElementById('root')).render(<App/>)
