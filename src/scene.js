import * as THREE from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
const v = new THREE.Vector3()
export async function createScene(el, id, control) {
  const {createModel} = await (id === 'tca' ? import('./models/mito.js') : import('./models/genetics.js'))
  if(!el.isConnected)return
  const canvas = el.querySelector('canvas')
  const renderer = new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})
  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(36,1,.05,100)
  camera.position.set(0,0,6)
  const orbit = new OrbitControls(camera,canvas)
  orbit.enableDamping=true
  orbit.enablePan=false
  orbit.rotateSpeed=.72
  orbit.minDistance=2.75
  orbit.maxDistance=11
  const model=createModel(THREE,scene,id)
  let time=0, frame=0, last=0, needs=true, reset=control.current.reset, quality=1, prev=''
  const labels=Array.from(el.querySelectorAll('.anchor'))
  const resize=()=>{
    const {clientWidth:w,clientHeight:h}=el
    if(!w||!h)return
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.75)*quality)
    renderer.setSize(w,h,false)
    camera.aspect=w/h
    camera.fov=Math.atan(Math.tan(Math.PI/10)*Math.max(1,1.2/camera.aspect))*360/Math.PI
    camera.updateProjectionMatrix()
    needs=true
  }
  const observer=new ResizeObserver(resize)
  observer.observe(el)
  resize()
  orbit.addEventListener('change',()=>{needs=true})
  function draw(t) {
    frame=requestAnimationFrame(draw)
    const {playing,progress,visible,reset:next}=control.current
    if(next!==reset){reset=next;orbit.reset();needs=true}
    orbit.update()
    const key=progress+':'+visible.join()
    if(!needs && key===prev && !playing)return
    if(playing)time+=Math.min(.15,(t-last)/1000)
    if(playing && t-last>90 && last && quality===1){quality=.76;resize()}
    last=t
    prev=key
    needs=false
    model.update(time,progress,visible)
    renderer.render(scene,camera)
    labels.forEach((label,i)=>{
      if(!model.anchors?.[i])return
      v.copy(model.anchors[i]).applyMatrix4(model.root.matrixWorld).project(camera)
      label.style.left=(50+50*v.x)+'%'
      label.style.top=(50-50*v.y)+'%'
      label.style.opacity=Math.abs(v.x)>.94||Math.abs(v.y)>.88?0:1
    })
    canvas.style.opacity=1
  }
  draw(0)
  return ()=>{
    cancelAnimationFrame(frame)
    observer.disconnect()
    orbit.dispose()
    model.dispose?.()
    scene.traverse(o=>{
      o.geometry?.dispose()
      if(o.material)for(const m of [o.material].flat()){
        for(const val of Object.values(m))if(val?.isTexture)val.dispose()
        m.dispose()
      }
    })
    scene.background?.dispose?.()
    renderer.dispose()
  }
}
