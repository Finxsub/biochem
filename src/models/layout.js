// Coordinates are in study order. Each edge joins two numbered stops and
// may have intermediate control points. A line can summarize several reactions.
const chains = count => Array.from({length: count-1},(_,i)=>[i,i+1])

export function layout(id, n) {
  const loop = (count, offset=0, center=0, rx=1.6, ry=1.05) => {
    const point = i => {
      const t = Math.PI*2*i/count
      return [center+rx*Math.sin(t),ry*Math.cos(t),.36*Math.sin(2*t+.54)]
    }
    return {
      points: Array.from({length:count},(_,i)=>point(i)),
      links: Array.from({length:count},(_,i)=>[i+offset,(i+1)%count+offset,point(i+.5)])
    }
  }
  if (['cori','alanine','tca','methionine','glutathione'].includes(id)) return loop(n)
  // After arginase the regenerated ornithine re-enters at OTC.
  if(id==='urea'||id==='oxidation'){
    const start=id==='urea'?1:2
    const ring=loop(n-start,start,.51,1.19)
    const first=start===1?[[-1.74,.63,-.43]]:[[-1.76,-.27,-.42],[-.95,.82,.15]]
    return {points:first.concat(ring.points),links:[...chains(start+1),...ring.links]}
  }
  if(id==='lipogenesis')return {
    points:[[-1.83,.34,-.36],[-1.1,1,.1],[.15,.68,.23],[1.45,.15,.09],[.17,-.95,-.29],[-1.41,-.87,.32]],
    links:[[0,1],[1,2],[2,3,[1.05,.87,.47]],[3,4,[1.16,-.77,-.16]],[4,2,[-.49,-.15,.15]],[4,5,[-.6,-1.08,-.07]]]
  }
  // Electron flow ends at IV. V uses the proton gradient independently.
  if(id==='etc')return {
    points:[[-1.65,.9,-.32],[-1.65,-.91,.25],[-.38,0,.38],[.78,.72,-.12],[1.6,-.61,-.3]],
    links:[[0,2,[-.86,.68,.16]],[1,2,[-.79,-.69,.05]],[2,3]]
  }
  // The two fates share an earlier precursor, not the preceding end product.
  if(id==='folate'||id==='nucleotides')return {
    points:[[-1.65,0,-.32],[-.21,0,.38],[1.38,.86,-.26],[1.38,-.86,-.26]],
    links:[[0,1],[1,2,[.62,.68,.15]],[1,3,[.62,-.68,.15]]]
  }
  if(id==='lipoproteins')return {
    // Separate dietary, endogenous and reverse transport routes.
    points:[[-1.51,.86,-.2],[-1.51,-.86,.3],[0,.86,.31],[0,-.86,-.24],[1.51,0,.12]],
    links:[[0,1,[-1.24,0,.19]],[2,3,[.27,0,-.28]]]
  }
  if(id==='ketones'||id==='pyrimidines')return {
    points:[[-1.76,-.42,-.35],[-.97,.73,.1],[.14,.07,.49],[1.53,.86,-.26],[1.53,-.84,-.26]],
    links:[[0,1,[-1.64,.46,0]],[1,2],[2,3,[.88,.72,.15]],[2,4,[.88,-.63,.15]]]
  }
  if(id==='purines')return {
    points:[[-1.72,.06,-.33],[-.86,1.02,-.12],[.34,.81,.08],[1.48,.08,.45],[-.68,-.75,.41],[.74,-1,-.18]],
    links:[[0,1,[-1.48,.79,-.17]],[1,2],[2,3,[1.13,.77,.16]],[0,4,[-1.42,-.59,-.1]],[4,5],[3,5,[1.42,-.72,.1]]]
  }
  if(id==='glycolysis')return {
    points:[[-1.8,.91,-.28],[-.77,1.08,.16],[.33,.91,.26],[1.46,1,-.26],
      [1.49,.02,-.18],[.48,-.12,.17],[-.56,.1,.32],[-1.54,-.11,-.21],[-.96,-1.03,-.1],[.74,-.97,.35]],
    links:chains(n).map(([a,b])=>[a,b,...({3:[[1.86,.54,-.44]],7:[[-1.67,-.81,-.48]],8:[[-.18,-1.13,.1]]}[a]||[])])
  }
  // Two offset rows with a bend on the right.
  const top=Math.ceil(n/2)
  const points=Array.from({length:n},(_,i)=>{
    const above=i<top
    const t=above?i/(top-1):1-(i-top)/Math.max(1,n-top-1)
    return [t*2.98-1.65,(above?1:-1)*(.74+.25*Math.sin(Math.PI*t)),.47*Math.sin(3.8*t+(above?0:2.4))]
  })
  if(id==='glycogen'){
    // Synthesis and mobilization use different sets of enzymes.
    return {points,links:[[0,1],[1,2],[2,3],[3,4,[1.83,0,-.43]],[4,5],[4,6,[-.15,.02,.11]]]}
  }
  if(id==='creatine')return {points,links:[...chains(n),[3,2,[0,-1.13,-.22]]]}
  const links=chains(n)
  links[top-1].push([1.83,0,-.45])
  return {points,links}
}

