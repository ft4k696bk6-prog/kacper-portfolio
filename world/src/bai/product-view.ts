// Optional, event-driven renderer. Neither this module nor the mesh is needed to
// use the form. All files are local, texture-free GLB exports from Blender.
import {
  ACESFilmicToneMapping, Box3, DirectionalLight, Group, HemisphereLight, Mesh, OrthographicCamera,
  PMREMGenerator, Scene, Vector3, WebGLRenderer, type Material, type Object3D,
} from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'

export interface View {
  draw: (width:number,height:number,angle:number,tilt:number,zoom:number)=>void
  dispose: ()=>void
}

function release(target:Object3D) {
  const materials=new Set<Material>()
  target.traverse(node=>{
    if(node instanceof Mesh){
      node.geometry.dispose()
      for(const entry of [node.material].flat())materials.add(entry)
    }
  })
  materials.forEach(m=>m.dispose())
}

export async function makeView(canvas:HTMLCanvasElement,context:WebGL2RenderingContext,bytes:ArrayBuffer,signal:AbortSignal,appliance=true):Promise<View> {
  const file=await new GLTFLoader().parseAsync(bytes,'')
  const root=file.scene
  if(signal.aborted){release(root);throw new Error('View closed')}
  const renderer=new WebGLRenderer({canvas,context,alpha:true,antialias:true})
  const scene=new Scene()
  const camera=new OrthographicCamera(-1,1,1,-1,.1,80)
  const pivot=new Group()
  const size=new Box3().setFromObject(root)
  const center=appliance?new Vector3(0,1.668,0):size.getCenter(new Vector3())
  const extent=size.getSize(new Vector3())
  const frame=appliance?4.85:Math.max(extent.y,Math.hypot(extent.x,extent.z)*.92)*1.24
  pivot.position.copy(center).negate()
  pivot.add(root)
  scene.add(pivot)
  let env:ReturnType<PMREMGenerator['fromScene']>|undefined
  let closed=false
  function dispose() {
    if(closed)return
    closed=true
    scene.environment=null
    env?.dispose()
    release(scene)
    scene.clear()
    renderer.dispose()
  }
  signal.addEventListener('abort',dispose,{once:true})
  try{
    renderer.setClearColor(0,0)
    renderer.toneMapping=ACESFilmicToneMapping
    renderer.toneMappingExposure=1.04
    const room=new RoomEnvironment()
    const pmrem=new PMREMGenerator(renderer)
    try{
      env=pmrem.fromScene(room,.028,.1,30,{size:128})
      scene.environment=env.texture
      scene.environmentIntensity=1.07
    }finally{
      room.dispose()
      pmrem.dispose()
    }
    const key=new DirectionalLight(0xfff5e8,1.7)
    key.position.set(-5.4,6.6,4)
    const rim=new DirectionalLight(0x9caaff,2.4)
    rim.position.set(1,3,-4)
    scene.add(key,rim,new HemisphereLight(0xe4eeff,0x676890,.75))
    let previousW=0,previousH=0
    return {dispose,draw(width,height,angle,tilt,zoom){
      if(closed||!width||!height)return
      if(width!==previousW||height!==previousH){
        renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2,1500/Math.max(width,height)))
        renderer.setSize(width,height,false)
        previousW=width
        previousH=height
      }
      const unit=frame/(Math.min(width,height)*2*zoom)
      camera.left=-width*unit
      camera.right=width*unit
      camera.top=height*unit
      camera.bottom=-height*unit
      camera.position.setFromSphericalCoords(12,Math.PI/2-tilt*Math.PI/180,angle*Math.PI/180)
      camera.lookAt(0,0,0)
      camera.updateProjectionMatrix()
      renderer.render(scene,camera)
    }}
  }catch(error){dispose();throw error}
}
