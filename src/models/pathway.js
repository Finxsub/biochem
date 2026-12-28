import {layout} from './layout.js'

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
  uniform float selectedStop;
  void main(){
    vec3 n=normalize(N), d=normalize(view);
    float fresnel=pow(clamp(1.-dot(n,d),0.,1.),1.7);
    float spec=pow(max(0.,dot(n,normalize(vec3(-.45,.75,.55)))),39.);
    float sheen=pow(max(0.,dot(n,normalize(vec3(.45,-.84,.55)))),11.);
    float a=.5+.5*sin(coord.y*38.+cos(coord.x*12.57)*1.6);
    vec3 hue=mix(vec3(.018,.40,.48),vec3(.09,.93,.46),selectedStop);
    vec3 body=hue*(.14+.95*fresnel+.21*pow(a,4.)+.28*max(n.y,0.));
    body+=vec3(.84,1.,1.)*(.81*spec+.3*sheen+fresnel*.24);
    gl_FragColor=vec4(body,1.);
    #include <colorspace_fragment>
  }`

export function createModel(T,scene,id,count) {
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
      vertexShader,fragmentShader:beadShader,uniforms:{selectedStop:{value:0}}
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
    dispose(){
      // These shared materials may be detached on the last frame.
      for(const material of [warm,white,active])material.dispose()
    },
    update(time,progress) {
      const step=Math.min(count-1,Math.floor(progress*count+1e-9))
      const t=Math.max(0,progress*count-step)
      stops.forEach(({sphere,band,light},i)=>{
        const selected=i===step
        sphere.material.uniforms.selectedStop.value=selected?1:0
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
