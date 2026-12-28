var{cos:e,sin:t,abs:n,sqrt:r,PI:i,max:a,min:o}=Math,s=1.83,c=.797,l=1.094,u=2.76,d=e=>n(e)**u,f=e=>a(0,1-d(e))**(1/u),p=e=>a(0,o(1,e));function m(e){return()=>(e=Math.imul(1664525,e)+0x3c6ef35f>>>0)/4294967296}function h(n,r,i,a){let o=(r+1)*(i+1),s=new Float32Array(o*3),c=new Float32Array(o*3),l=new(o>65535?Uint32Array:Uint16Array)(r*i*6),u=0,d=0;for(let n=0;n<=i;n++)for(let o=0;o<=r;o++,u++){let[f,p,m,h,g,_]=a(o/r,n/i),v=.027*t(f*5+p*3)*e(m*7)+.016*t(p*18+f*8)*e(f*18+m*9)+.008*t(42*f-21*p)*e(p*35+m*17);s[u*3]=f*(1+v*.55),s[u*3+1]=p*(1+v)+.046*t(f*2.5+.2),s[u*3+2]=m*(1+v)+.033*t(f*3.2+1.1),c.set([h,g,_],u*3),o<r&&n<i&&(l.set([u,u+1,u+r+1,u+1,u+r+2,u+r+1],d),d+=6)}let f=new n.BufferGeometry;return f.setAttribute(`position`,new n.BufferAttribute(s,3)),f.setAttribute(`tissue`,new n.BufferAttribute(c,3)),f.setIndex(new n.BufferAttribute(l,1)),f.computeVertexNormals(),f}var g=t(l)*.939,_=c*e(l)-.09;function v(n,r){let a=2*i*n,o=e(a),f=t(a),m=1/(d(o)+d(f))**(1/u),h,g,_=0,v=1;if(r<.8){let n=i-(i-l)*r/.8;h=t(n),g=c*e(n),v=.67+.33*(.5+.5*e(n))+.42*p(8*(r-.69))}else{let n=(r-.8)/.2;h=t(l)*(1-.061*(1-e(i*n))/2),g=c*e(l)-.09*n+.052*t(n*i),v=.34+1.05*(1-p((n-.32)*1.5)),_=t(n*i)}return[s*o*h*m,c*f*h*m,g,v,0,_]}function y(r,a){let o=2*r-1,l=(2*a-1)*f(o),u=1-d(o)-d(l),m=p(u*3),h=.25*t(l*5.7+o*4.5)+.2*t(l*6.7-o*4.7)+.35*e(l*3+o*3.8),v=.033*e(l*3+o*7.4)+.028*t(l*5-o*9.5)+.044*t(l*5.2+o*4.9)+.008*t(12*l+16*o),y=.012*t(17*o+12*l)*t(25*l-8*o)*m+s*g*(o+v*m*(1-n(o)**5)),b=c*g*l,x=e(i*9.6*o+h+.6*t(8*o)),S=.23*(.5+.5*x)+.77/(1+((.5-.5*x)/.34)**3.5),C=.64-.08*t(8*o+3*l)-.046*e(16*l+4*o),w=.063*t(11*o+6*l)+.065*e(18*o-4*l)+.032*t(11*l+9*o);return[y,b,_-m*(C-S*(C-.036+w)),(.11+1.03*S**2.7)*(.12+.88*p(2.12*u)),1,S]}var b=`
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
`,x=`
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
`;function S(e,n){let r=new e.Group,a=new e.Group;a.rotation.order=`ZXY`,a.rotation.set(-.4,-.13,.57),r.add(a),n.add(r);let o=function(e){let t=m(342),n=document.createElement(`canvas`);n.width=1536,n.height=1024;let r=n.getContext(`2d`),a=(e,t,n,i,a)=>{let o=r.createRadialGradient(e,t,0,e,t,n);o.addColorStop(0,i),o.addColorStop(1,a),r.fillStyle=o,r.fillRect(e-n,t-n,2*n,2*n)};r.fillStyle=`#011416`,r.fillRect(0,0,1536,1024),a(760,445,848,`#0f4947`,`#032a2900`);for(let e=0;e<550;e++)a(t()*1536,t()*1024,26+t()*146,t()>.42?`#000f1224`:`#218e8b0d`,`#0a575100`);function o(e,n,a,o,s,c){let l=document.createElement(`canvas`);l.width=l.height=340;let u=l.getContext(`2d`),d=[];for(let e=0;e<11;e++){let e=(t()-.5)*178,n=(t()-.5)*86,r=t()*56;for(let i=0;i<10;i++)d.push([170+e+t()*66-33,170+n+t()*71-36,r+t()*56,10+t()*20])}d.sort((e,t)=>e[2]-t[2]);for(let[e,t,n,r]of d){let a=u.createRadialGradient(e+r*.28,t-r*.4,0,e,t,r),s=n/110*.52+(1-t/340)*.48;a.addColorStop(0,`hsl(`+o+`, 54%, `+s*74+`%)`),a.addColorStop(.53,`hsl(`+o+`, 67%, `+s*32+`%)`),a.addColorStop(1,`#042124`),u.fillStyle=a,u.beginPath(),u.arc(e,t,r,0,i*2),u.fill()}r.save(),r.translate(e,n),r.rotate(s),r.globalAlpha=o===180?.95:.74,r.filter=`blur(`+c+`px)`,r.drawImage(l,-a/2,-a/2,a,a),r.restore()}o(213,213,270,180,-.8,3),o(1410,763,419,180,-.55,6),o(1422,234,265,283,.93,9),o(139,801,231,165,.45,10),o(48,568,194,295,-.62,10),o(793,1021,239,186,-.25,15);for(let e=0;e<315;e++)r.globalAlpha=.12+t()*.4,a(t()*1536,t()*1024,1+t()*4,`#e4ffbc`,`#7fc9cd00`);let s=new e.CanvasTexture(n);return s.colorSpace=e.SRGBColorSpace,s}(e);n.background=o;let s=m(331),c=new Uint8Array(262144);for(let e=0;e<c.length;e++)c[e]=s()*256;let l=new e.DataTexture(c,256,256);l.wrapS=l.wrapT=e.RepeatWrapping,l.minFilter=e.LinearMipMapLinearFilter,l.magFilter=e.LinearFilter,l.generateMipmaps=l.needsUpdate=!0;let u={grain:{value:l},pulse:{value:-2}},d=new e.ShaderMaterial({vertexShader:b,fragmentShader:x,uniforms:u,side:e.DoubleSide}),f=new e.Mesh(h(e,208,85,v),d),p=new e.Mesh(h(e,384,84,y),d);return a.add(f,p),{root:r,update(e,n){u.pulse.value=(n-.5)*4,a.position.x=-.051,a.position.y=-.057+.023*t(e*.9),a.rotation.y=-.13+.068*t(e*.62),a.rotation.x=-.4+.045*t(e*.88)},dispose(){n.remove(r),n.background===o&&(n.background=null),o.dispose(),l.dispose(),f.geometry.dispose(),p.geometry.dispose(),d.dispose()}}}export{S as createModel};