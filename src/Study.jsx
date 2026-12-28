import React,{useState,useRef,useEffect} from 'react'
import {Eye,EyeOff,Lightbulb,ArrowRight,Check,RotateCcw,BookOpen,StickyNote,Files,Stethoscope,Dna,FlaskConical,BookMarked} from 'lucide-react'
import {layers,pad} from './Viewer'
function Molecule(){
  const points=[[33,66,0],[73,40,0],[116,65,0],[158,39,0],[4,42,1],[36,102,1],[76,5,1],[159,4,1],[194,60,1],[114,99,2],[135,79,2]]
  const lines=[[0,1],[1,2],[2,3],[0,4],[0,5],[1,6],[3,7],[3,8],[2,9],[2,10]]
  return <svg viewBox="-14 -14 225 135" className="mol" aria-label="Oxaloacetate, a reactant">
    <defs>{[['#fafafa','#828894','#202630'],['#fff5e0','#ff5444','#921117'],['#fff','#fafafa','#a9b4b7']].map(([a,b,c],i)=><radialGradient id={'atom'+i} key={i} cx=".32" cy=".23" r=".78"><stop stopColor={a}/><stop offset=".32" stopColor={b}/><stop offset="1" stopColor={c}/></radialGradient>)}</defs>
    {lines.map(([i,j])=><g key={j}>{[6,7,5].includes(j)&&<line x1={points[i][0]-5} y1={points[i][1]} x2={points[j][0]-5} y2={points[j][1]} stroke="#b1b9c1" strokeWidth="3"/>}<line x1={points[i][0]} y1={points[i][1]} x2={points[j][0]} y2={points[j][1]} stroke="#bfcbd1" strokeWidth={j>8?4:6}/></g>)}
    {points.map(([x,y,type],i)=><circle key={i} cx={x} cy={y} r={[15,14,8][type]} fill={'url(#atom'+type+')'}/>)}
  </svg>
}
export function Source({lesson}){
 return <div className="reading"><h2>Source</h2><p>Richard A. Harvey & Denise R. Ferrier</p><h3>Lippincott’s Illustrated Reviews: Biochemistry</h3><p>5th edition</p><p>{lesson.source.section}</p><small>References use printed page numbers. Add 10 for the page number in the 533-page PDF. Models are schematic and use relative scale.</small>
 {['tca','oxidation','etc'].includes(lesson.id)&&<p>For the modern ATP estimates, see <a target="_blank" rel="noreferrer" href="https://doi.org/10.1016/j.bbabio.2004.09.004">Hinkle’s review of mitochondrial P/O ratios</a>.</p>}</div>
}
function Table({rows}){
  if(!rows?.length)return null
  return <div className="table"><table><thead><tr>{rows[0].map((c,i)=><th key={i}>{c}</th>)}</tr></thead><tbody>{rows.slice(1).map((row,i)=><tr key={i}>{row.map((c,j)=><td key={j}>{c}</td>)}</tr>)}</tbody></table></div>
}
export function Reading({lesson,go,openSource}){
  return <article className="reading"><div className="overline">{lesson.category}</div><h2>{lesson.title}</h2><p>{lesson.summary}</p>
  <h3>At a glance</h3><Table rows={lesson.table}/>
  <h3>Step by step</h3>
  {lesson.steps.map((s,i)=><section key={i}><button onClick={()=>go(i)}><b>{pad(i+1)}</b> {s.name}<ArrowRight size={16}/></button>
  <h4>{s.question}</h4><ul><li>{s.answer}</li>{s.detail&&<li>{s.detail}</li>}</ul>
  {s.clinical&&s.clinical!==lesson.clinical&&<p className="case">{s.clinical}</p>}</section>)}
  <h3>Clinical connection</h3><p>{lesson.clinical}</p>
  <button className="quiet" onClick={openSource}><BookMarked/>Source</button></article>
}

export default function Study({lesson,step,go,tab,setTab,visible,setVisible,mode,setMode,setPlaying,rate,open,cardKey,store,edit,reviewing,showNote,remaining,total}) {
 const s=lesson.steps[step],n=lesson.steps.length,gen=layers[lesson.id]
 const [hint,hinting]=useState(false),[answer,reveal]=useState(false),[note,write]=useState(showNote)
 const scroll=useRef()
 useEffect(()=>{hinting(false);reveal(false);if(scroll.current)scroll.current.scrollTop=showNote?scroll.current.scrollHeight:0},[step,tab])
 const next=()=>go((step+1)%n)
 const clinical=s.clinical||lesson.clinical
 const split=clinical?.indexOf('?')??-1
 const quiz=tab==='Recall'
 return <aside className="study">
   <div className="tabs">{(reviewing?['Recall']:['Learn','Recall','Clinical']).map(t=><button key={t} className={t===tab?'active':''} aria-pressed={t===tab} onClick={()=>{setPlaying(false);setTab(t)}}>{t}</button>)}{reviewing&&<span role="status">Question {total-remaining+1} of {total}</span>}</div>
   <div className="inside" ref={scroll}>
    <div className="overline">{gen?'Stage':'Step'} {pad(step+1)} / {pad(n)}{reviewing?' · Review':''}</div>
    <div className="segments">{lesson.steps.map((_,i)=><button key={i} disabled={reviewing} aria-label={'Open step '+(i+1)} onClick={()=>go(i)} className={i<=step?'lit':''}/>)}</div>
    {quiz&&!answer&&<>
      <div className="prompt">
        {lesson.id==='tca'&&step===0?<Molecule/>:gen?<Dna size={82} strokeWidth={1.25}/>:<FlaskConical size={75} strokeWidth={1.25}/>}
        <span/><strong>?</strong>
      </div>
      <h2>{s.question}</h2>
      <p className="muted">{hint?s.hint:lesson.id==='tca'&&step===0?'Try to recall the product before revealing it.':'Think through the answer before revealing it.'}</p>
      <div className="actions"><button className="primary" onClick={()=>{setPlaying(false);reveal(true);scroll.current.scrollTop=0}}><Eye/>Reveal answer</button>
      <button className="quiet" onClick={()=>hinting(!hint)}><Lightbulb/>{hint?'Hide hint':'Show hint'}</button></div>
    </>}
    {quiz&&answer&&<><h2>{s.name}</h2><p className="answer">{s.answer}</p><p>{s.detail}</p>
      <div className="actions"><small>How did you do?</small><div className="ratings">
        <button onClick={()=>rate('again')}><RotateCcw/>Again</button>
        <button onClick={()=>rate('hint')}><Lightbulb/>With help</button>
        <button onClick={()=>rate('got')}><Check/>Got it</button></div>
        <button className="quiet" onClick={()=>reveal(false)}>Hide answer</button></div></>}
    {tab==='Learn'&&<>
      <h2>{s.name}</h2>
      {s.product&&<div className="outcome"><ArrowRight/>{s.product}</div>}
      {gen&&mode==='3D view'&&<div className="layers">{gen.map((name,i)=><button key={name} aria-pressed={visible[i]} onClick={()=>setVisible(visible.map((v,j)=>i===j?!v:v))}><i/>{name}{visible[i]?<Eye/>:<EyeOff/>}</button>)}</div>}
      <p className={gen?'case':'answer'}>{s.answer}</p>
      <p>{s.detail}</p>
      <div className="actions"><button className="primary" onClick={()=>{setPlaying(false);setTab('Recall')}}>Try recall <ArrowRight/></button>
      <button className="quiet" onClick={()=>open('Read')}><BookOpen/>Full lesson</button></div>
    </>}
    {tab==='Clinical'&&<><Stethoscope className="clinical-icon" size={30}/><h2>{split>0?clinical.slice(0,split+1):s.name}</h2>
      <p className="case">{split>0?clinical.slice(split+1):clinical}</p>
      <h4>Connect the mechanism</h4><p>{s.detail||s.answer}</p>
      <div className="actions"><button className="primary" onClick={next}>Next step <ArrowRight/></button><button className="quiet" onClick={()=>open('Read')}><Files/>Compare steps</button></div></>}
    {note&&<textarea autoFocus placeholder="Your notes for this step" aria-label="Notes" value={store.notes[cardKey]||''} onChange={e=>edit({...store,notes:{...store.notes,[cardKey]:e.target.value}})}/>}
   </div>
   <div className="panel-foot">
    <button onClick={()=>open('Source')}><BookMarked/> Source</button>
    <button aria-expanded={note} onClick={()=>{setPlaying(false);write(!note);requestAnimationFrame(()=>{if(!note&&scroll.current)scroll.current.scrollTop=scroll.current.scrollHeight})}}><StickyNote/> {store.notes[cardKey]?'My note':'Note'}</button>
   </div>
 </aside>
}
