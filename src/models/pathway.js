import {lessons} from '../content'

// Coordinates are in study order. Each edge joins two numbered stops and
// may have intermediate control points. A line can summarize several reactions.
const chains = count => Array.from({length: count-1},(_,i)=>[i,i+1])

function layout(id, n) {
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
  if (id==='cori'||id==='alanine'||id==='tca') return loop(n)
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
  if(id==='etc')return {
    points:[[-1.65,.9,-.32],[-1.65,-.91,.25],[-.38,0,.38],[.78,.72,-.12],[1.6,-.61,-.3]],
    links:[[0,2,[-.86,.68,.16]],[1,2,[-.79,-.69,.05]],[2,3],[3,4,[1.59,.43,-.31]]]
  }
  if(id==='ketones'||id==='pyrimidines')return {
    points:[[-1.76,-.42,-.35],[-.97,.73,.1],[.14,.07,.49],[1.53,.86,-.26],[1.53,-.84,-.26]],
    links:[[0,1,[-1.64,.46,0]],[1,2],[2,3,[.88,.72,.15]],[2,4,[.88,-.63,.15]]]
  }
  if(id==='purines')return {
    points:[[-1.72,.06,-.33],[-.86,1.02,-.12],[.34,.81,.08],[1.48,.08,.45],[-.68,-.75,.41],[.74,-1,-.18]],
    links:[[0,1,[-1.48,.79,-.17]],[1,2],[2,3,[1.13,.77,.16]],[0,4,[-1.42,-.59,-.1]],[4,3,[.18,-.11,.2]],[3,5,[1.42,-.72,.1]]]
  }
  if(n===10)return {
    points:[[-1.8,.91,-.28],[-.77,1.08,.16],[.33,.91,.26],[1.46,1,-.26],
      [1.49,.02,-.18],[.48,-.12,.17],[-.56,.1,.32],[-1.54,-.11,-.21],[-.96,-1.03,-.1],[.74,-.97,.35]],
    links:chains(n).map(([a,b])=>[a,b,...({3:[[1.86,.54,-.44]],7:[[-1.67,-.81,-.48]],8:[[-.18,-1.13,.1]]}[a]||[])])
  }
  // Two offset rows with a bend on the right.
  const top=Math.ceil(n/2)
  const points=Array.from({length:n},(_,i)=>{
    const above=i<top
    const t=above?i/(top-1):1-(i-top)/(n-top-1)
    return [t*2.98-1.65,(above?1:-1)*(.74+.25*Math.sin(Math.PI*t)),.47*Math.sin(3.8*t+(above?0:2.4))]
  })
  if(id==='glycogen'){
    // Synthesis and mobilization use different sets of enzymes.
    return {points,links:[[0,1],[1,2],[2,3],[3,4,[1.83,0,-.43]],[4,5],[4,6,[-.15,.02,.11]]]}
  }
  const links=chains(n)
  links[top-1].push([1.83,0,-.45])
  return {points,links}
}

function background(T){
  const canvas=document.createElement('canvas')
  canvas.width=1280
  canvas.height=900
  const ctx=canvas.getContext('2d')
  let seed=934
  const random=()=>((seed=Math.imul(16807,seed)>>>0)/4294967296)
  const glow=(x,y,r,color)=>{
    const g=ctx.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,color)
    g.addColorStop(1,color.slice(0,7)+'00')
    ctx.fillStyle=g
    ctx.fillRect(x-r,y-r,r*2,r*2)
  }
  ctx.fillStyle='#021115'
  ctx.fillRect(0,0,1280,900)
  glow(630,445,800,'#0d4145')
  glow(911,690,450,'#10315688')
  for(let i=0;i<160;i++){
    const x=random()*1280,y=random()*900
    glow(x,y,35+random()*180,i%3?'#000b1824':'#0a79731d')
  }
  for(let i=0;i<55;i++){
    const x=random()*1280,y=random()*900
    const r=10+random()*36
    for(let j=0;j<9;j++)glow(x+r*(random()-.5)*3,y+r*(random()-.5)*2,r,'#26e5be09')
  }
  for(let i=0;i<630;i++){
    glow(random()*1280,random()*900,1+random()*4,i%2?'#acebdd56':'#b6dfff51')
  }
  const bg=new T.CanvasTexture(canvas)
  bg.colorSpace=T.SRGBColorSpace
  return bg
}

const vertexShader=`
  varying vec3 N, view;
  varying vec2 coord;
  void main(){
    coord=uv;
    N=normalMatrix*normal;
    vec4 p=modelViewMatrix*vec4(position,1.);
    view=-p.xyz;
    gl_Position=projectionMatrix*p;
  }`

const tubeShader=`
  varying vec3 N, view;
  varying vec2 coord;
  uniform float clock, enabled, cursor;
  void main(){
    vec3 n=normalize(N);
    float v=max(0.,dot(normalize(view),n));
    float edge=pow(1.-v,2.);
    float t=coord.x;
    float reflex=pow(max(0.,dot(n,normalize(normalize(view)+vec3(-.46,.86,.12)))),38.);
    float flow=pow(.5+.5*cos((t*2.-clock*.79)*6.283),8.);
    float wave=exp(-240.*(cursor-t)*(cursor-t))*enabled;
    float stripe=pow(.5+.5*cos((coord.y*6.-t*1.3)*6.283),3.);
    vec3 hue=mix(vec3(.014,.45,.46), vec3(.065,.98,.58),enabled);
    vec3 color=hue*(.31+.42*edge+.33*v*v+.22*stripe+.39*flow+1.8*wave)
      +vec3(.65,.94,1.)*(.7*reflex+.24*edge+.17*flow*stripe+wave*.62);
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
  }`

const beadShader=`
  varying vec3 N,view;
  varying vec2 coord;
  uniform float active;
  void main(){
    vec3 n=normalize(N), d=normalize(view);
    float fresnel=pow(1.-max(0.,dot(n,d)),1.7);
    float spec=pow(max(0.,dot(n,normalize(vec3(-.45,.75,.55)))),39.);
    float sheen=pow(max(0.,dot(n,normalize(vec3(.45,-.84,.55)))),11.);
    float a=.5+.5*sin(coord.y*38.+cos(coord.x*12.57)*1.6);
    vec3 hue=mix(vec3(.018,.40,.48),vec3(.09,.93,.46),active);
    vec3 body=hue*(.14+.95*fresnel+.21*pow(a,4.)+.28*max(n.y,0.));
    body+=vec3(.84,1.,1.)*(.81*spec+.3*sheen+fresnel*.24);
    gl_FragColor=vec4(body,1.);
    #include <colorspace_fragment>
  }`

export function createModel(T,scene,id) {
  const count=lessons.find(lesson=>lesson.id===id).steps.length
  const {points,links}=layout(id,count)
  const root=new T.Group()
  scene.add(root)
  scene.background=background(T)
  const anchors=points.map(p=>new T.Vector3(...p))
  const add=(geometry,material,position)=>{
    const m=new T.Mesh(geometry,material)
    if(position)m.position.copy(position)
    root.add(m)
    return m
  }
  const bead=new T.SphereGeometry(.204,40,28)
  const halo=new T.TorusGeometry(.235,.008,8,72)
  const tip=new T.ConeGeometry(.099,.17,32)
  const dot=new T.SphereGeometry(.068,16,12)
  const warm=new T.MeshBasicMaterial({color:0xffcc81})
  const white=new T.MeshBasicMaterial({color:0xb6ffed})
  const active=new T.MeshBasicMaterial({color:0x71ffb9})
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=96
  const ctx=canvas.getContext('2d')
  const g=ctx.createRadialGradient(48,48,0,48,48,48)
  for(const [at,a] of [[0,.9],[.33,.36],[.6,.1],[1,0]])g.addColorStop(at,'rgba(255,255,255,'+a+')')
  ctx.fillStyle=g
  ctx.fillRect(0,0,96,96)
  const glowTexture=new T.CanvasTexture(canvas)
  const glowMaterial=new T.SpriteMaterial({map:glowTexture,blending:T.AdditiveBlending,depthWrite:false,color:0x26cfc1})
  const glow=position=>{
    const sprite=new T.Sprite(glowMaterial)
    sprite.position.copy(position)
    root.add(sprite)
    return sprite
  }
  const stops=anchors.map((p,i)=>{
    const sphere=add(bead,new T.ShaderMaterial({
      vertexShader,fragmentShader:beadShader,uniforms:{active:{value:0}}
    }),p)
    const band=add(halo,white,p)
    band.rotation.set(.48*Math.cos(i*2),.47*Math.sin(i*2),0)
    return {sphere,band,light:glow(p)}
  })
  const axis=new T.Vector3(0,1,0)
  const edges=links.map(([start,end,...interior])=>{
    const a=anchors[start],b=anchors[end]
    const curve=new T.CatmullRomCurve3([a,...interior.map(q=>new T.Vector3(...q)),b])
    const uniforms={enabled:{value:0},cursor:{value:0},clock:{value:0}}
    add(new T.TubeGeometry(curve,48,.047,12),new T.ShaderMaterial({
      vertexShader,fragmentShader:tubeShader,uniforms
    }))
    const arrow=add(tip,white,curve.getPointAt(.57))
    arrow.quaternion.setFromUnitVectors(axis,curve.getTangentAt(.57))
    const pulse=add(dot,warm)
    const light=glow(a)
    light.scale.setScalar(.52)
    return {start,curve,uniforms,arrow,pulse,light}
  })
  return {
    root,anchors,
    update(time,progress) {
      const step=Math.min(count-1,Math.floor(progress*count))
      const t=progress*count-step
      stops.forEach(({sphere,band,light},i)=>{
        const selected=i===step
        sphere.material.uniforms.active.value=selected?1:0
        sphere.scale.setScalar(selected?1.17:1)
        band.material=selected?active:white
        band.scale.setScalar(selected?1.22+.06*Math.sin(time*3):1)
        light.scale.setScalar(selected?1.32:.85)
      })
      edges.forEach(({start,curve,uniforms,arrow,pulse,light})=>{
        const on=start===step
        uniforms.enabled.value=on?1:0
        uniforms.clock.value=time
        uniforms.cursor.value=t
        arrow.material=on?warm:white
        pulse.visible=light.visible=on
        if(on){
          curve.getPointAt(t,pulse.position)
          light.position.copy(pulse.position)
        }
      })
    }
  }
}
