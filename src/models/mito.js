// A continuous cut edge and folded interior, parameterized in local coordinates.
const { cos, sin, abs, sqrt, PI, max, min } = Math
const extent = 1.83
const radius = 0.797
const aperture = 1.094
const roundness = 2.76
const pow = x => abs(x) ** roundness
const edge = u => max(0, 1 - pow(u)) ** (1 / roundness)
const clamp = x => max(0, min(1, x))

function seededRandom(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

// Draw once, at several focal depths. This stays fixed while the model turns.
function cytoplasm(T) {
  const random = seededRandom(342)
  const canvas = document.createElement('canvas')
  canvas.width = 1536
  canvas.height = 1024
  const ctx = canvas.getContext('2d')
  const spot = (x, y, r, color, fade) => {
    const paint = ctx.createRadialGradient(x, y, 0, x, y, r)
    paint.addColorStop(0, color)
    paint.addColorStop(1, fade)
    ctx.fillStyle = paint
    ctx.fillRect(x - r, y - r, 2*r, 2*r)
  }
  ctx.fillStyle = '#011416'
  ctx.fillRect(0, 0, 1536, 1024)
  spot(760, 445, 848, '#0f4947', '#032a2900')
  for (let i = 0; i < 550; i++) {
    const x = random()*1536, y = random()*1024
    spot(x, y, 26 + random()*146, random() > .42 ? '#000f1224' : '#218e8b0d', '#0a575100')
  }

  function protein(x, y, size, hue, rotation, blur) {
    const stamp = document.createElement('canvas')
    stamp.width = stamp.height = 340
    const c = stamp.getContext('2d')
    const balls = []
    for (let i = 0; i < 11; i++) {
      const ax = (random() - .5)*178, ay = (random() - .5)*86, az = random()*56
      for (let j = 0; j < 10; j++) {
        balls.push([170+ax+random()*66-33, 170+ay+random()*71-36, az+random()*56, 10+random()*20])
      }
    }
    balls.sort((a,b) => a[2]-b[2])
    for (const [bx, by, bz, r] of balls) {
      const g = c.createRadialGradient(bx+r*.28, by-r*.40, 0, bx, by, r)
      const lit = (bz/110)*.52+(1-by/340)*.48
      g.addColorStop(0, 'hsl('+hue+', 54%, '+lit*74+'%)')
      g.addColorStop(.53, 'hsl('+hue+', 67%, '+lit*32+'%)')
      g.addColorStop(1, '#042124')
      c.fillStyle = g
      c.beginPath()
      c.arc(bx, by, r, 0, PI*2)
      c.fill()
    }
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(rotation)
    ctx.globalAlpha = hue === 180 ? .95 : .74
    ctx.filter = 'blur('+blur+'px)'
    ctx.drawImage(stamp, -size/2, -size/2, size, size)
    ctx.restore()
  }
  protein(213, 213, 270, 180, -.8, 3)
  protein(1410, 763, 419, 180, -.55, 6)
  protein(1422, 234, 265, 283, .93, 9)
  protein(139, 801, 231, 165, .45, 10)
  protein(48, 568, 194, 295, -.62, 10)
  protein(793, 1021, 239, 186, -.25, 15)
  for (let i = 0; i < 315; i++) {
    ctx.globalAlpha = .12+random()*.4
    spot(random()*1536, random()*1024, 1+random()*4, '#e4ffbc', '#7fc9cd00')
  }
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  return texture
}

function surface(T, width, height, sample) {
  const count = (width+1)*(height+1)
  const pos = new Float32Array(count*3), shading = new Float32Array(count*3)
  const indices = new (count > 65535 ? Uint32Array : Uint16Array)(width*height*6)
  let n = 0, j = 0
  for (let y = 0; y <= height; y++) {
    for (let x = 0; x <= width; x++, n++) {
      const [px,py,pz,light,inner,lip] = sample(x/width, y/height)
      const bump = .027*sin(px*5+py*3)*cos(pz*7) + .016*sin(py*18+px*8)*cos(px*18+pz*9) + .008*sin(42*px-21*py)*cos(py*35+pz*17)
      pos[n*3] = px*(1+bump*.55)
      pos[n*3+1] = py*(1+bump) + .046*sin(px*2.5+.2)
      pos[n*3+2] = pz*(1+bump) + .033*sin(px*3.2+1.1)
      shading.set([light,inner,lip],n*3)
      if (x < width && y < height) {
        indices.set([n,n+1,n+width+1,n+1,n+width+2,n+width+1],j)
        j+=6
      }
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.BufferAttribute(pos,3))
  geometry.setAttribute('tissue', new T.BufferAttribute(shading,3))
  geometry.setIndex(new T.BufferAttribute(indices,1))
  geometry.computeVertexNormals()
  return geometry
}

const opening = sin(aperture)*.939
const level = radius*cos(aperture)-.09
function membrane(u,v) {
  const phi = 2*PI*u
  const x = cos(phi), y = sin(phi)
  const scale = 1/(pow(x)+pow(y))**(1/roundness)
  let r, h, lip = 0, light = 1
  if (v < .8) {
    const theta = PI-(PI-aperture)*v/.8
    r = sin(theta)
    h = radius*cos(theta)
    light = .67+.33*(.5+.5*cos(theta))+.42*clamp(8*(v-.69))
  } else {
    const t = (v-.8)/.2
    r = sin(aperture)*(1-.061*(1-cos(PI*t))/2)
    h = radius*cos(aperture)-.09*t+.052*sin(t*PI)
    light = .34+1.05*(1-clamp((t-.32)*1.5))
    lip = sin(t*PI)
  }
  return [extent*x*r*scale, radius*y*r*scale, h, light, 0, lip]
}

function cristae(u,v) {
  const a = 2*u-1, b = 2*v-1
  const d = b*edge(a)
  const inset = 1-pow(a)-pow(d)
  const taper = clamp(inset*3)
  // Vary where the folds meet the wall and how far they extend.
  const phase = .25*sin(d*5.7+a*4.5)+.20*sin(d*6.7-a*4.7)+.35*cos(d*3+a*3.8)
  const bend = .033*cos(d*3+a*7.4)+.028*sin(d*5-a*9.5)+.044*sin(d*5.2+a*4.9)+.008*sin(12*d+16*a)
  const x = .012*sin(17*a+12*d)*sin(25*d-8*a)*taper + extent*opening*(a + bend*taper*(1-abs(a)**5))
  const y = radius*opening*d
  const wave = cos(PI*9.6*a+phase+.6*sin(8*a))
  const crest = .23*(.5+.5*wave)+.77/(1+((.5-.5*wave)/.34)**3.5)
  const depth = .64 - .08*sin(8*a+3*d) - .046*cos(16*d+4*a)
  const undulation = .063*sin(11*a+6*d)+.065*cos(18*a-4*d)+.032*sin(11*d+9*a)
  const height = level - taper*(depth - crest*(depth-.036+undulation))
  const light = (.11+1.03*crest**2.7)*(.12+.88*clamp(2.12*inset))
  return [x, y, height, light, 1, crest]
}

const vertexShader = `
  attribute vec3 tissue;
  varying vec3 data, norm, eye, samplePoint;
  void main() {
    data = tissue;
    samplePoint = position;
    vec4 p = modelViewMatrix * vec4(position, 1.);
    eye = -p.xyz;
    norm = normalMatrix * normal;
    gl_Position = projectionMatrix*p;
  }
`
const fragmentShader = `
  uniform sampler2D grain;
  uniform float pulse;
  varying vec3 data, norm, eye, samplePoint;
  void main() {
    vec3 n = normalize(norm);
    if (!gl_FrontFacing) n *= -1.;
    vec3 eyeDir = normalize(eye);
    float inside = data.y;
    float light = data.x;
    vec2 uv = samplePoint.yz + vec2(1.06,-.94)*samplePoint.x;
    vec3 noise = texture2D(grain, uv*.42).xyz*.38
                + texture2D(grain, uv*.22).xyz*.27
                + texture2D(grain, uv*.096).xyz*.24
                + texture2D(grain, uv*.033).xyz*.11;
    n = normalize(n+(noise-.5)*mix(1.31,.44,inside));
    vec3 base = mix(vec3(.37,.022,.019), vec3(.85,.093,.009), inside);
    base += mix(vec3(.23,.06,.02),vec3(.14,.042,.003),inside)*data.z;
    vec3 key = normalize(vec3(.55,.96,.86));
    vec3 side = normalize(vec3(-.66,.92,-.69));
    vec3 fill = normalize(vec3(.59,-.87,-.58));
    float diffuse = .13+.87*max(0.,dot(n,key))+.27*max(0.,dot(n,side));
    float wrap = .5+.5*dot(n,key);
    float shine = pow(max(0.,dot(n,normalize(eyeDir+key))),56.);
    float rim = pow(1.-max(0.,dot(n,eyeDir)),2.);
    vec3 color = base*(diffuse+.15*wrap)*(.38+1.24*noise.z)*light;
    color += vec3(.067,.004,.008)*(.66+.34*light);
    color += vec3(1.,.72,.62)*shine*light*.66;
    color += pow(max(0.,dot(n,normalize(eyeDir+side))),16.)*vec3(.34,.50,.75)*light*.34;
    color += pow(max(0.,dot(n,normalize(eyeDir+fill))),19.)*vec3(.17,.32,.56)*light*.11;
    color += vec3(.54,.73,.83)*rim*light*mix(.06,.018,inside);
    color += vec3(.52,.17,.018)*data.z*inside*pow(light, 5.);
    color += vec3(1.,.47,.26)*shine*shine*light*.66;
    color += vec3(.42,.23,.058)*exp(-24.*pow(abs(samplePoint.x-pulse),2.))*light*inside;
    gl_FragColor = vec4(color,1.);
    #include <colorspace_fragment>
  }
`

export function createModel(T, scene) {
  const root = new T.Group()
  const body = new T.Group()
  body.rotation.order = 'ZXY'
  body.rotation.set(-.40, -.13, .57)
  root.add(body)
  scene.add(root)
  const backdrop = cytoplasm(T)
  scene.background = backdrop
  const random = seededRandom(331)
  const pixels = new Uint8Array(256*256*4)
  for (let i = 0; i < pixels.length; i++) pixels[i] = random()*256
  const grain = new T.DataTexture(pixels,256,256)
  grain.wrapS = grain.wrapT = T.RepeatWrapping
  grain.minFilter = T.LinearMipMapLinearFilter
  grain.magFilter = T.LinearFilter
  grain.generateMipmaps = grain.needsUpdate = true
  const uniforms = {grain: {value:grain}, pulse:{value:-2}}
  const material = new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,side:T.DoubleSide})
  const shell = new T.Mesh(surface(T,208,85,membrane), material)
  const folds = new T.Mesh(surface(T,384,84,cristae), material)
  body.add(shell,folds)
  return {
    root,
    update(time,progress) {
      uniforms.pulse.value = (progress-.5)*4
      body.position.x = -.051
      body.position.y = -.057+.023*sin(time*.9)
      body.rotation.y = -.13+.068*sin(time*.62)
      body.rotation.x = -.40+.045*sin(time*.88)
    },
    dispose() {
      scene.remove(root)
      if (scene.background === backdrop) scene.background = null
      backdrop.dispose()
      grain.dispose()
      shell.geometry.dispose()
      folds.geometry.dispose()
      material.dispose()
    }
  }
}
