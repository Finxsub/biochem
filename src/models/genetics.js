import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js'
import { ImprovedNoise } from 'three/addons/math/ImprovedNoise.js'

function randomSequence(seed) {
  return () => {
    seed = Math.imul(seed, 1664525) + 1013904223 >>> 0
    return seed / 4294967296
  }
}

// Implicit molecular envelope. Larger domains shape the cleft, smaller ones
// break up its silhouette. These are illustrative surfaces, not atomic data.
function envelope(T, type, random) {
  const n = 112, half = 1.84, scale = n / (2 * half)
  const iso = new MarchingCubes(n, undefined, false, false, 150000)
  const field = iso.field
  field.fill(-.4)
  iso.isolation = 0
  function lobe(x,y,z,r, smooth) {
    const a = scale*x+n/2, b = scale*y+n/2, c = scale*z+n/2
    const e = Math.ceil((r + .15) * scale)
    const start = u => Math.max(1, Math.floor(u-e))
    const end = u => Math.min(n-1, Math.ceil(u+e))
    for(let k=start(c);k<end(c);k++){
      const dz = (k-c)**2
      for(let j=start(b);j<end(b);j++){
        const d = (j-b)**2 + dz
        for(let i=start(a);i<end(a);i++) {
          const idx = i+n*(j+n*k)
          const value = r - Math.sqrt(d+(i-a)**2)/scale
          const shared = Math.max(smooth-Math.abs(field[idx]-value),0)
          field[idx] = Math.max(value,field[idx]) + shared*shared/(4*smooth)
        }
      }
    }
  }
  const domains = type === 'translation' ? [
    [-.9,.37,.05,.41],[-.47,.56,-.13,.61],[.1,.77,.07,.55],[.6,.58,.03,.53],[.83,.32,.27,.32],
    [-.44,.44,.47,.33],[.2,.44,.49,.35],[.51,.43,.51,.26],[-.71,-.5,.07,.38],
    [-.26,-.55,0,.47],[.17,-.56,.08,.5],[.67,-.44,0,.43],[.45,-.46,.36,.3],[-.27,-.51,.36,.26]
  ] : [
    [-.8,.35,-.12,.48],[-.55,.64,.1,.44],[-.3,.73,-.13,.5],[.18,.69,-.14,.47],
    [.57,.55,-.09,.5],[.93,.35,-.12,.36],[.68,.24,-.53,.36],[-.05,.22,-.58,.5],
    [-.68,.03,-.51,.41],[-.42,-.33,-.44,.57],[.3,-.29,-.43,.55],[.87,-.32,-.09,.48],
    [.56,-.64,.11,.37],[.07,-.72,-.05,.49],[-.38,-.57,.15,.44],[-.9,-.35,-.05,.44],
    [-.82,-.42,.34,.31],[-.49,-.52,.56,.25],[-.1,-.56,.52,.31],[.25,-.46,.51,.23],
    [.44,-.54,.34,.28],[-.47,.54,.37,.26],[-.05,.54,.45,.29],[.34,.68,.44,.32],
    [.61,.55,.42,.3],[.69,.38,.39,.17]
  ]
  for(const [x,y,z,r] of domains) lobe(x,y,z,r,.15)
  for (const [x,y,z,r] of domains) {
    for (let j=0;j<17;j++){
      const theta = random()*Math.PI*2, h=random()*2-1, w=Math.sqrt(1-h*h)
      const bump = .06 + random()*.11, offset = (r-bump*.4)
      lobe(x+w*offset*Math.cos(theta),y+offset*h,z+w*offset*Math.sin(theta),bump,.085)
    }
  }
  const noise = new ImprovedNoise()
  for(let idx=0;idx<field.length;idx++) {
    if(field[idx] < -.13) continue
    const x = (idx%n-n/2)/scale, y=(Math.floor(idx/n)%n-n/2)/scale, z=(Math.floor(idx/n/n)-n/2)/scale
    if(type==='translation'){
      field[idx] = Math.min(field[idx],Math.abs(y)-.14)
    } else {
      const channel = Math.hypot(y,z) - .34
      const gap = Math.abs(y) - (.25 + .045*Math.cos(7*x))
      field[idx] = Math.min(field[idx],channel,Math.max(-z,gap))
    }
    field[idx] += .066*noise.noise(x*6,y*6,z*6) + .035*noise.noise(x*13,y*13,z*13) + .013*noise.noise(x*24,y*24,z*24)
  }
  iso.update()
  // Keep just the populated mesh. Bake the occlusion of nearby domains so
  // that narrow grooves and buried sections stay dark while the view rotates.
  const index = iso.geometry.index.array.slice(0,iso.geometry.drawRange.count)
  let length = 0
  for(const k of index) length = Math.max(length,k+1)
  const p=iso.positionArray.slice(0,length*3), normal=iso.normalArray.slice(0,length*3)
  const colors=new Float32Array(length*3)
  const near = (x,y,z) => field[Math.round(x*scale+n/2) + n*(Math.round(y*scale+n/2)+n*Math.round(z*scale+n/2))] ?? -.4
  for (let i=0;i<p.length;i+=3) {
    const x=p[i]*=half,y=p[i+1]*=half,z=p[i+2]*=half
    const k=1/Math.max(.0001,Math.hypot(normal[i],normal[i+1],normal[i+2]))
    const nx=normal[i]*k,ny=normal[i+1]*k,nz=normal[i+2]*k
    let shade=1
    for(const d of [.06,.15,.32]){
      const depth = near(x+d*nx,y+d*ny,z+d*nz)
      shade *= 1-.39*Math.min(1,Math.max(0,1+depth/d))
    }
    const col=new T.Color(0x835eb8).lerp(new T.Color(0xe297f8),Math.max(0,Math.min(1,.4+.59*z+noise.noise(x*2,y*2,z*2)*.58)))
    col.multiplyScalar(shade*shade*(.78+z*.53)).toArray(colors,i)
  }
  iso.geometry.dispose()
  const g=new T.BufferGeometry()
  g.setIndex(new T.BufferAttribute(index,1))
  g.setAttribute('position',new T.BufferAttribute(p,3))
  g.setAttribute('normal',new T.BufferAttribute(normal,3))
  g.setAttribute('color',new T.BufferAttribute(colors,3))
  return g
}

function material(T, base, protein=false) {
  return new T.ShaderMaterial({
    vertexColors:protein,
    uniforms:{pigment:{value:new T.Color(base)}},
    defines:protein ? {ENVELOPE:1} : {},
    vertexShader:`
      uniform vec3 pigment;
      varying vec3 tint, n, v, local;
      void main() {
        tint = pigment;
        vec3 dir = normal;
        vec4 p = vec4(position,1.);
        #ifdef ENVELOPE
          tint *= color;
        #endif
        #ifdef USE_INSTANCING
          p = instanceMatrix * p;
          dir = normalize(mat3(instanceMatrix)*dir);
          #ifdef USE_INSTANCING_COLOR
            tint *= instanceColor;
          #endif
        #endif
        local = p.xyz;
        n = normalize(normalMatrix * dir);
        vec4 view = modelViewMatrix*p;
        v = -view.xyz;
        gl_Position = projectionMatrix * view;
      }`,
    fragmentShader:`
      varying vec3 tint,n,v,local;
      float hash(vec3 p) {
        p=fract(p*.1031);
        p+=dot(p,p.yzx+33.33);
        return fract((p.x+p.y)*p.z);
      }
      float noise(vec3 p) {
        vec3 i=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),
                       mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
                   mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),
                       mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
      }
      void main(){
        vec3 view = normalize(v);
        vec3 N = normalize(n);
        float h = noise(local * 39.) + .47*noise(local * 85.);
        vec3 grain = vec3(dFdx(h),dFdy(h),0.);
        N = normalize(N - grain*.55);
        vec3 key=normalize(vec3(-.46,.83,.49)), fill=normalize(vec3(.8,.7,.1));
        float wrap = .09 + 1.02*pow(max(0.,(dot(N,key)+.33)/1.33),1.6);
        float edge=pow(1.-clamp(dot(view,N),0.,1.),2.3);
        float rim = max(0.,N.y*.8+.32);
        float gloss=pow(max(0.,dot(N,normalize(view+key))),32.);
        float glint=pow(max(0.,dot(N,normalize(view+fill))),48.);
        vec3 c = tint*(wrap + .36*max(0.,dot(N,fill))+.1*max(-N.y,0.))*(.86+.24*h);
        c += (.12 + .93*rim)*edge*(vec3(.21,.29,.32)+.67*tint);
        #ifdef ENVELOPE
          c += .15*gloss+.12*glint;
        #else
          c += .5*gloss + .28*glint;
          c *= mix(.48,1.,smoothstep(-.37,.21,local.z));
        #endif
        gl_FragColor = vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  })
}

function cytoplasm(T, random) {
  const canvas=document.createElement('canvas')
  canvas.width=1080
  canvas.height=800
  const offscreen=canvas.cloneNode()
  const ctx=offscreen.getContext('2d')
  const fog=ctx.createRadialGradient(430,375,35,520,435,670)
  fog.addColorStop(0,'#0b4544')
  fog.addColorStop(.72,'#032826')
  fog.addColorStop(1,'#001718')
  ctx.fillStyle=fog
  ctx.fillRect(0,0,1080,800)

  for(const [x,y,r] of [[40,274,31],[461,50,22],[931,686,55],[1004,121,28],[603,786,28],[1064,398,22],[25,395,25],[112,723,33],[783,13,28],[312,102,16]]) {
    for(let i=0;i<52;i++){
      const a=x+(random()-.5)*r*4, b=y+(random()-.5)*r*1.85-.43*(a-x)
      const s=(.17+.45*random())*r
      const g=ctx.createRadialGradient(a-.19*s,b-.45*s,1,a,b,s)
      g.addColorStop(0,i%3 ? '#5cae9e' : '#276361')
      g.addColorStop(.52,'#195651')
      g.addColorStop(1,'#041c21')
      ctx.fillStyle=g
      ctx.beginPath()
      ctx.arc(a,b,s,0,Math.PI*2)
      ctx.fill()
    }
  }
  const output=canvas.getContext('2d')
  output.filter='blur(8px)'
  output.drawImage(offscreen,-12,-12,1104,824)
  ctx.clearRect(0,0,1080,800)
  for(let i=0;i<280;i++) {
    ctx.fillStyle='rgba(183,245,225,'+random()*.32+')'
    ctx.beginPath()
    ctx.arc(random()*1080,random()*800,.5+random()*2.2,0,Math.PI*2)
    ctx.fill()
  }
  output.filter='blur(1.6px)'
  output.drawImage(offscreen,0,0)
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  return texture
}

export function createModel(T, scene, id) {
  const translation = id === 'translation', replication=id==='replication'
  const random=randomSequence(translation ? 87 : replication ? 23 : 892)
  const point=(...v)=>new T.Vector3(...v)
  const root=new T.Group()
  const layers=[new T.Group(),new T.Group(),new T.Group()]
  const anchors=[point(),point(),point()]
  scene.add(root)
  const tilt = new T.Group()
  tilt.rotation.z=translation ? .14 : replication ? .23 : .438
  root.add(tilt)
  tilt.add(...layers)
  const bg=cytoplasm(T,random)
  scene.background=bg
  const protein=new T.Mesh(envelope(T,id,random),material(T,0xffffff,true))
  layers[1].add(protein)
  const turquoise=0x21d5d1, teal=0x138eb2, amber=0xff970b
  const bases=[0x4aabfd,0xff498c,0xcb69eb,0xffbd23]
  const seq=Array.from({length:256},()=>Math.floor(random()*4))
  const vector=point(),up=point(0,1,0),transform=new T.Object3D()
  const animators=[]
  const step=.148
  function tube(layer,from,to,path,radius,color,segments=260) {
    const curve = new T.Curve()
    curve.getPoint = u => path(from+(to-from)*u)
    const geo=new T.TubeGeometry(curve,segments,radius,12,false)
    const mesh=new T.Mesh(geo,material(T,color))
    layer.add(mesh)
    return fraction => { geo.setDrawRange(0, Math.floor(fraction*segments)*12*6) }
  }
  const beadGeo=new T.SphereGeometry(1,12,8)
  const baseGeo=new T.CapsuleGeometry(1,4,4,10)
  const palette=material(T,0xffffff)
  function instances(layer,geometry,count) {
    const mesh=new T.InstancedMesh(geometry,palette,count)
    mesh.frustumCulled=false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    layer.add(mesh)
    return mesh
  }
  function bead(mesh,i,at,r,color) {
    transform.position.copy(at)
    transform.scale.setScalar(r)
    transform.quaternion.identity()
    transform.updateMatrix()
    mesh.setMatrixAt(i,transform.matrix)
    mesh.setColorAt(i,new T.Color(color))
  }
  function base(mesh,i,a,b,r,color) {
    vector.subVectors(b,a)
    transform.position.lerpVectors(a,b,.5)
    transform.scale.set(r,vector.length()/6,r)
    transform.quaternion.setFromUnitVectors(up,vector.normalize())
    transform.updateMatrix()
    mesh.setMatrixAt(i,transform.matrix)
    mesh.setColorAt(i,new T.Color(color))
  }
  function commit(mesh,count) {
    mesh.count=count
    mesh.instanceMatrix.needsUpdate=true
    if(mesh.instanceColor) mesh.instanceColor.needsUpdate=true
  }
  const center=x=>point(x,.055*Math.sin(2.9*x),.048*Math.sin(x*3))
  function strand(x, side, branch=0) {
    const a = 2*Math.PI*x/(10*step) + .47
    const split = T.MathUtils.smoothstep(-x,-.52,1.6)
    const r = .263 + (!replication ? Math.exp(-10*x*x)*.09 : 0)
    const p=center(x)
    p.y+=side*r*Math.cos(a) + branch*split*(.24+Math.max(0,-x)*.29)
    p.z+=side*r*Math.sin(a)
    return p
  }
  function backbone(side, branch, layer, fresh=false) {
    const path=x=>strand(x,side,branch)
    const color = fresh ? amber : side===1 ? turquoise : teal
    const to = fresh ? -.37 : 4.5
    const setLength=tube(layer,-4.5,to,path,.047,color,580)
    const sugars=instances(layer,beadGeo,160),rungs=instances(layer,baseGeo,84)
    animators.push(p=>{
      const shift=p*18
      const end=fresh ? to - 1.7*(1-p) : to
      setLength((end+4.5)/(to+4.5))
      let j=0
      for(let k=-33;k<56;k++){
        const x=(k-shift)*step
        if (x< -4.5 || x>end) continue
        const i=seq[99+k]
        const at=path(x),paired=strand(x,-side,branch)
        const fraction=replication || Math.abs(x)>.64 ? .52 : .33
        const tip=at.clone().lerp(paired,fraction)
        bead(sugars,j*2,at,.055,color)
        bead(sugars,j*2+1,path(x+.07),.05,color)
        base(rungs,j,at,tip,.029,bases[side>0 ? i : 3-i])
        j++
      }
      commit(sugars,j*2)
      commit(rungs,j)
    })
  }
  if (!translation) {
    for(const side of [1,-1]){
      backbone(side,replication ? side : 0,layers[0])
      if(replication) backbone(-side,side,layers[2],true)
    }
  } else {
    const path=x=>point(x, .15*Math.sin(x*3.1), .15*Math.sin(x*2.8)+.18)
    tube(layers[0],-4.5,4.5,path,.049,amber)
    const sugars=instances(layers[0],beadGeo,90),rungs=instances(layers[0],baseGeo,90)
    animators.push(p=>{
      const shift=p*30
      for(let j=0;j<88;j++){
        const x=step*(j-29-shift%1)
        const at=path(x)
        bead(sugars,j,at,.06,amber)
        base(rungs,j,at,at.clone().add(point(.03,.18,.07)),.036,bases[seq[j+Math.floor(shift)]])
      }
      commit(sugars,88)
      commit(rungs,88)
    })
  }
  if(!replication) {
    const coords=translation ? [
      [.06,.13,.1],[.05,.51,.21],[-.27,.77,.52],[-.83,1.06,.37],
      [-1.13,.85,.47],[-1.65,1.17,.29],[-2.15,1.29,.1],[-2.4,1.65,-.13],[-2.93,1.47,-.22]
    ] : [
      [.11,.04,.06],[-.09,.13,.35],[-.26,.39,.82],[-.59,.61,.78],
      [-.92,1.06,.54],[-.99,1.64,.39],[-1.62,2.01,.13],[-1.69,2.64,-.19],[-2,3,-.24]
    ]
    const exit=new T.CatmullRomCurve3(coords.map(v=>point(...v)))
    const length=exit.getLength()
    const path=d=>exit.getPointAt(d/length)
    const show=tube(layers[2],0,length,path,translation?.037:.031,translation ? 0xf4b75d : amber)
    const beads=instances(layers[2],beadGeo,40)
    const rungs=instances(layers[2],baseGeo,40)
    const unit=translation?.168:.156
    animators.push(p=>{
      const extent=(translation?.45:.35)+p*(translation?.52:.64)
      show(extent)
      let j=0
      for(let d=length*extent;d>0;d-=unit){
        const at=path(d)
        if(translation){
          bead(beads,j,at,.101,bases[seq[j+50]])
        } else {
          bead(beads,j,at,.041,amber)
          const tangent=exit.getTangentAt(d/length)
          const tip=at.clone().add(point(tangent.y,-tangent.x,.48*Math.cos(j*.86)).multiplyScalar(.13+.035*Math.sin(j*2)))
          base(rungs,j,at,tip,.023,amber)
        }
        j++
      }
      commit(beads,j)
      commit(rungs,translation ? 0 : j)
      anchors[2].copy(path(length*Math.min(extent-.035,.595)))
    })
  }
  function update(time,progress,visible=[true,true,true]) {
    const p=T.MathUtils.clamp(progress,0,1)
    layers.forEach((layer,i)=>{layer.visible=visible[i]!==false})
    animators.forEach(run=>run(p))
    protein.position.x=(p-.5)*.22
    protein.rotation.x=.035*Math.sin(p*9)
    protein.rotation.y=.075*Math.cos(p*7)
    protein.scale.setScalar(1+.008*Math.sin(time*.8))
    if(translation) anchors[0].set(1.81,-.1,.06)
    else anchors[0].copy(strand(2.04,-1))
    anchors[1].set(.48+protein.position.x,-.81,.33)
    if(replication) anchors[2].copy(strand(-Math.max(1.93,2.26-1.7*p),-1,1))
    for(const a of anchors) a.applyQuaternion(tilt.quaternion)
  }
  update(0,.5)
  function dispose(){
    root.traverse(mesh=>{
      if(mesh.isInstancedMesh) mesh.dispose()
      mesh.geometry?.dispose()
      mesh.material?.dispose()
    })
    if(scene.background===bg) scene.background=null
    bg.dispose()
    scene.remove(root)
  }
  return {root,update,anchors,dispose}
}
