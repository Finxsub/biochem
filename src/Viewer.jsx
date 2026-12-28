import React,{useEffect,useRef,useState} from 'react'
import {Box, ChevronDown,Maximize,Minimize,Pause,Play,RotateCcw,SkipForward,SkipBack,Workflow,Eye,EyeOff,Shuffle,Check,Grip} from 'lucide-react'

import {lessons} from './content.js'
import {layout} from './models/layout.js'
import './viewer.css'

export const layers={
  transcription:['DNA','RNA polymerase','RNA'],
  replication:['Template DNA','DNA polymerase','New DNA'],
  translation:['mRNA','Ribosome','Polypeptide']
}
const metabolic=new Set(lessons.map(lesson=>lesson.id))
export const hasModel = id => metabolic.has(id)||Object.hasOwn(layers,id)
export const pad = n=>String(n).padStart(2,'0')
export function IconButton({title,children,...props}){
  return <button type="button" className="icon" title={title} aria-label={title} {...props}>{children}</button>
}

function Pathway({lesson,step,go,hidden,recalling,reviewing,fallback}){
  const {points,links}=layout(lesson.id,lesson.steps.length)
  const xy=([x,y])=>[50+x*22,50-y*34]
  return <>
    <div key={fallback?'flat':'model'} className={'path-area'+(fallback?' flat':'')}>
      {fallback&&<svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
        {links.map(([a,b,...bend],i)=><polyline key={i} stroke={a===step?'#ffcc81':'#4bb6be'}
          points={[points[a],...bend,points[b]].map(p=>xy(p).join(',')).join(' ')}/>)}
      </svg>}
      {lesson.steps.map(({name,product},i)=>{
        const label='Step '+(i+1)+(hidden?'':' · '+name+(recalling?'':' · '+product))
        const [x,y]=xy(points[i])
        return <button key={i} className="path-stop" aria-current={step===i?'step':undefined}
          aria-label={label} title={label} disabled={reviewing} onClick={()=>go(i)}
          style={fallback?{left:x+'%',top:y+'%'}:undefined}>{i+1}</button>
      })}
    </div>
    {!hidden&&<div className="path-label">
      <b>{pad(step+1)}</b> {recalling?lesson.steps[step].name:lesson.steps[step].product}
    </div>}
  </>
}

function Scene({lesson,control,...props}){
  const ref=useRef()
  const [error,setError]=useState(false)
  const {id}=lesson
  const pathway=metabolic.has(id)&&id!=='tca'
  useEffect(()=>{
    const el=ref.current,canvas=el.querySelector('canvas')
    let end,alive=true
    const lost=()=>{if(alive){setError(true);end?.();end=null}}
    canvas.addEventListener('webglcontextlost',lost)
    import('./scene.js').then(m=>alive?m.createScene(el,id,control,pathway?lesson.steps.length:0):null)
      .then(dispose=>{if(!alive)dispose?.();else end=dispose})
      .catch(e=>{lost();console.warn('3D unavailable',e)})
    return ()=>{alive=false;canvas.removeEventListener('webglcontextlost',lost);end?.()}
  },[id])
  return <div className="scene" ref={ref} style={pathway?undefined:{backgroundImage:'url(./'+id+'.webp)'}}>
    <canvas hidden={error} aria-label={lesson.title+' interactive model. Drag to rotate. Scroll or pinch to zoom.'}/>
    {pathway&&<Pathway lesson={lesson} {...props} fallback={error}/>}
    {!error&&layers[id]?.map((l,i)=><div className={'anchor a'+i} key={l} hidden={control.current.hideLabels||!control.current.visible[i]}><span>{l}</span></div>)}
    {error&&<small className="fallback" title="WebGL unavailable">{pathway?'2D map':'Still view'}<span> · WebGL unavailable</span></small>}
  </div>
}
function Ring({lesson,step,go,hidden,reviewing}){
  const n=lesson.steps.length
  return <div className="ring">{lesson.steps.map(({name},i)=>{
    const x=Math.sin(i*Math.PI*2/n)*50
    return <button key={i} disabled={reviewing} className={'node '+(i===step?'current':'')} style={{left:50+x+'%',top:50-Math.cos(i*Math.PI*2/n)*50+'%'}} aria-label={'Step '+(i+1)+(hidden?'':' · '+name)} onClick={()=>go(i)} aria-current={step===i?'step':undefined}>
      {i+1}
      {i===step&&!hidden&&<span style={i===0?{}:x>0?{right:'120%'}:{left:'120%'}}>{name}</span>}
    </button>
  })}</div>
}
function Diagram({lesson,step,go,hidden,reviewing}){
  return <div className="flow"><div>{lesson.steps.map(({name},i)=><React.Fragment key={i}>
    {i>0&&<span aria-hidden="true">{metabolic.has(lesson.id)?'·':'↓'}</span>}
    <button disabled={reviewing} className={step===i?'selected':''} onClick={()=>go(i)}><b>{pad(i+1)}</b>{hidden?'••••••':name}</button>
  </React.Fragment>)}</div></div>
}
export function Rebuild({lesson}){
  const [picks,set]=useState([]),[bad,error]=useState(null)
  const [order,shuffle]=useState(()=>scramble())
  function scramble(){
    const a=lesson.steps.map((_,i)=>i)
    for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
    if(a.every((v,i)=>v===i))a.reverse()
    return a
  }
  return <div className="rebuild">
    <h2>{picks.length===order.length?'Sequence complete':'Rebuild from memory'}</h2>
    <p aria-live="polite">{picks.length===order.length?'All '+picks.length+' steps in order.':bad!=null?'Try another step.':'Choose step '+(picks.length+1)+' of '+order.length+'.'}</p>
    <div>{order.map(i=><button disabled={picks.includes(i)} className={bad===i?'wrong':''} key={i} onClick={()=>{if(i===picks.length){set([...picks,i]);error(null)}else error(i)}}>
    {picks.includes(i)?<><Check size={16}/>{i+1}.</>:<Grip size={15}/>} {lesson.steps[i].name}</button>)}</div>
    <button className="quiet" onClick={()=>{set([]);error(null);shuffle(scramble())}}><Shuffle/> Shuffle</button>
  </div>
}

export default function Viewer({lesson,step,go,visible,mode,changeMode,playing,setPlaying,hidden,setHidden,reviewing=false,recalling=false}){
  const [menu,show]=useState(false),[full,expand]=useState(false),[speed,rate]=useState(1),[reset,resetView]=useState(0)
  const id=lesson.id,n=lesson.steps.length
  const progress=useRef(step), control=useRef({}),slider=useRef(null),view=useRef(),menuRef=useRef()
  const model=hasModel(id),three=mode==='3D view'
  const pos=()=> Math.min(1,progress.current/n)
  control.current={progress:pos(),playing,reset,visible,hideLabels:hidden}
  function sync(){
    control.current.progress=pos()
    if(slider.current){slider.current.value=pos();slider.current.style.setProperty('--progress',pos()*100+'%')}
  }
  useEffect(()=>{if(Math.min(n-1,Math.floor(progress.current))!==step)progress.current=step;sync()
    view.current?.querySelector('.flow .selected')?.scrollIntoView({block:'nearest'})
  },[step,mode])
  useEffect(()=>{
    if(!playing||reviewing)return
    if(progress.current>=n)progress.current=0
    let frame,last=performance.now(),old=step
    const update=t=>{
      progress.current=Math.min(n,progress.current+Math.max(0,Math.min(250,t-last))*speed/4600)
      last=t; sync()
      const i=Math.min(n-1,Math.floor(progress.current))
      if(i!==old){old=i;go(i,true)}
      if(progress.current>=n){setPlaying(false);return}
      frame=requestAnimationFrame(update)
    }
    frame=requestAnimationFrame(update)
    return ()=>cancelAnimationFrame(frame)
  },[playing,speed,reviewing])
  useEffect(()=>{
    const key=e=>{if(e.key==='Escape'){show(false);expand(false)}}
    const click=e=>{if(!menuRef.current?.contains(e.target))show(false)}
    window.addEventListener('keydown',key)
    window.addEventListener('pointerdown',click)
    return ()=>{window.removeEventListener('keydown',key);window.removeEventListener('pointerdown',click)}
  },[])
  return <section className={'viewport '+(full?'expanded ':'')+(three?'':'map')} ref={view} aria-label="Study viewer">
    {three&&<Scene {...{lesson,control,step,go,hidden,reviewing,recalling}}/>}
    {three&&id==='tca'&&<Ring {...{lesson,step,go,hidden,reviewing}}/>}
    {mode==='Diagram'&&<Diagram {...{lesson,step,go,hidden,reviewing}}/>}
    {!reviewing&&mode==='Rebuild'&&<Rebuild lesson={lesson}/>}
    <div className="tools"><div ref={menuRef}>
      <button className="pill" onClick={()=>show(!menu)} aria-expanded={menu}>{three?<Box/>:<Workflow/>}{mode}<ChevronDown size={16}/></button>
      {menu&&<div className="menu">{[...(model?['3D view']:[]),'Diagram',...(!reviewing&&n>1?['Rebuild']:[])].map(m=><button className={mode===m?'active':''} key={m} onClick={()=>{changeMode(m);setPlaying(false);show(false)}}>{m}{mode===m&&<Check/>}</button>)}</div>}
    </div>
    <div className="inline">{mode!=='Rebuild'&&<IconButton title={hidden?'Show labels':'Hide labels'} onClick={()=>setHidden(!hidden)}>{hidden?<EyeOff/>:<Eye/>}</IconButton>}<IconButton title={full?'Exit full screen':'Full screen'} onClick={()=>expand(!full)}>{full?<Minimize/>:<Maximize/>}</IconButton></div></div>
    {mode!=='Rebuild'&&<div className="player">
      <IconButton disabled={reviewing} title={playing?'Pause':'Play'} onClick={()=>setPlaying(p=>!p)}>{playing?<Pause fill="currentColor"/>:<Play fill="currentColor"/>}</IconButton>
      <input disabled={reviewing} type="range" aria-label="Timeline" ref={slider} min="0" max="1" step=".001" defaultValue="0" onInput={e=>{setPlaying(false);progress.current=n*Number(e.target.value);sync();go(Math.min(n-1,Math.floor(progress.current)))}}/>
      <button disabled={reviewing} title="Playback speed" onClick={()=>rate(speed===2?.5:speed===.5?1:speed+.5)}>{speed}×</button>
      <IconButton title="Reset view" onClick={()=>{resetView(v=>v+1);if(!reviewing){progress.current=0;sync();go(0)}}}><RotateCcw/></IconButton>
    </div>}
    {full&&!reviewing&&mode!=='Rebuild'&&<div className="floatArrows"><IconButton title="Back" onClick={()=>go((step+n-1)%n)}><SkipBack/></IconButton><IconButton title="Forward" onClick={()=>go((step+1)%n)}><SkipForward/></IconButton></div>}
  </section>
}
