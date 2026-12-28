import{n as e}from"./index-DptOTOci.js";var t=`
  varying vec3 N, view;
  varying vec2 coord;
  void main(){
    coord=uv;
    N=normalMatrix*normal;
    vec4 p=modelViewMatrix*vec4(position,1.);
    view=-p.xyz;
    gl_Position=projectionMatrix*p;
  }`,n=`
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
  }`,r=`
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
  }`;function i(i,a,o,s){let{points:c,links:l}=e(o,s),u=new i.Group;a.add(u),a.background=function(e){let t=document.createElement(`canvas`);t.width=1280,t.height=900;let n=t.getContext(`2d`),r=934,i=()=>(r=Math.imul(16807,r)>>>0)/4294967296,a=(e,t,r,i)=>{let a=n.createRadialGradient(e,t,0,e,t,r);a.addColorStop(0,i),a.addColorStop(1,i.slice(0,7)+`00`),n.fillStyle=a,n.fillRect(e-r,t-r,r*2,r*2)};n.fillStyle=`#021115`,n.fillRect(0,0,1280,900),a(630,445,800,`#0d4145`),a(911,690,450,`#10315688`);for(let e=0;e<160;e++)a(i()*1280,i()*900,35+i()*180,e%3?`#000b1824`:`#0a79731d`);for(let e=0;e<55;e++){let e=i()*1280,t=i()*900,n=10+i()*36;for(let r=0;r<9;r++)a(e+n*(i()-.5)*3,t+n*(i()-.5)*2,n,`#26e5be09`)}for(let e=0;e<630;e++)a(i()*1280,i()*900,1+i()*4,e%2?`#acebdd56`:`#b6dfff51`);let o=new e.CanvasTexture(t);return o.colorSpace=e.SRGBColorSpace,o}(i);let d=c.map(e=>new i.Vector3(...e)),f=(e,t,n)=>{let r=new i.Mesh(e,t);return n&&r.position.copy(n),u.add(r),r},p=new i.SphereGeometry(.204,40,28),m=new i.TorusGeometry(.235,.008,8,72),h=new i.ConeGeometry(.099,.17,32),g=new i.SphereGeometry(.068,16,12),_=new i.MeshBasicMaterial({color:0xffcc81}),v=new i.MeshBasicMaterial({color:0xb6ffed}),y=new i.MeshBasicMaterial({color:7471033}),b=document.createElement(`canvas`);b.width=b.height=96;let x=b.getContext(`2d`),S=x.createRadialGradient(48,48,0,48,48,48);for(let[e,t]of[[0,.9],[.33,.36],[.6,.1],[1,0]])S.addColorStop(e,`rgba(255,255,255,`+t+`)`);x.fillStyle=S,x.fillRect(0,0,96,96);let C=new i.CanvasTexture(b),w=new i.SpriteMaterial({map:C,blending:i.AdditiveBlending,depthWrite:!1,color:2543553}),T=e=>{let t=new i.Sprite(w);return t.position.copy(e),u.add(t),t},E=d.map((e,n)=>{let a=f(p,new i.ShaderMaterial({vertexShader:t,fragmentShader:r,uniforms:{selectedStop:{value:0}}}),e),o=f(m,v,e);return o.rotation.set(.48*Math.cos(n*2),.47*Math.sin(n*2),0),{sphere:a,band:o,light:T(e)}}),D=new i.Vector3(0,1,0),O=l.map(([e,r,...a])=>{let o=d[e],s=d[r],c=new i.CatmullRomCurve3([o,...a.map(e=>new i.Vector3(...e)),s]),l={enabled:{value:0},cursor:{value:0},clock:{value:0}};f(new i.TubeGeometry(c,48,.047,12),new i.ShaderMaterial({vertexShader:t,fragmentShader:n,uniforms:l}));let u=f(h,v,c.getPointAt(.57));u.quaternion.setFromUnitVectors(D,c.getTangentAt(.57));let p=f(g,_),m=T(o);return m.scale.setScalar(.52),{start:e,curve:c,uniforms:l,arrow:u,pulse:p,light:m}});return{root:u,anchors:d,dispose(){for(let e of[_,v,y])e.dispose()},update(e,t){let n=Math.min(s-1,Math.floor(t*s+1e-9)),r=Math.max(0,t*s-n);E.forEach(({sphere:t,band:r,light:i},a)=>{let o=a===n;t.material.uniforms.selectedStop.value=+!!o,t.scale.setScalar(o?1.17:1),r.material=o?y:v,r.scale.setScalar(o?1.22+.06*Math.sin(e*3):1),i.scale.setScalar(o?1.32:.85)}),O.forEach(({start:t,curve:i,uniforms:a,arrow:o,pulse:s,light:c})=>{let l=t===n;a.enabled.value=+!!l,a.clock.value=e,a.cursor.value=r,o.material=l?_:v,s.visible=c.visible=l,l&&(i.getPointAt(r,s.position),c.position.copy(s.position))})}}}export{i as createModel};