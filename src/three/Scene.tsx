import { useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei'
import { Bloom, EffectComposer, ToneMapping } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import * as THREE from 'three'

type OrbitControlsImpl = { target: THREE.Vector3; update: () => void }
import { Device } from './Device'
import { Player } from './Player'
import { useStore } from '../store'

const FOV = 30
/** viewing directions (from the device towards the camera) */
const DIRS = {
  persp: new THREE.Vector3(0, 0.78, 0.63).normalize(),
  top: new THREE.Vector3(0, 0.995, 0.1).normalize(),
}
const CENTER = new THREE.Vector3(0, -3, 0)

/** corners of the device's bounding box, knobs included */
const CORNERS: THREE.Vector3[] = []
for (const x of [-101, 101]) for (const y of [-15, 12]) for (const z of [-57, 57]) CORNERS.push(new THREE.Vector3(x, y, z))

const probe = new THREE.PerspectiveCamera(FOV, 1, 1, 3000)
const tmp = new THREE.Vector3()

/** Smallest camera distance at which the whole device fits in the frame. */
function fitDistance(dir: THREE.Vector3, aspect: number) {
  probe.aspect = aspect
  probe.updateProjectionMatrix()
  const fits = (d: number) => {
    probe.position.copy(CENTER).addScaledVector(dir, d)
    probe.lookAt(CENTER)
    probe.updateMatrixWorld()
    return CORNERS.every((c) => {
      tmp.copy(c).project(probe)
      return Math.abs(tmp.x) <= 0.95 && Math.abs(tmp.y) <= 0.93
    })
  }
  let lo = 80
  let hi = 3000
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2
    if (fits(mid)) hi = mid
    else lo = mid
  }
  return hi
}

/**
 * The camera only uses the area above the step panel: the projection is
 * offset so the frame is exactly the free space (measured in the DOM), and
 * the distance is fitted so the whole device stays inside it.
 */
function CameraRig() {
  const controls = useThree((s) => s.controls) as OrbitControlsImpl | null
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera & { manual?: boolean }
  const size = useThree((s) => s.size)
  const view = useStore((s) => s.view)
  const usableH = useStore((s) => s.usableH)
  const cur = useRef<number | null>(null)
  const lastSize = useRef('')
  const fit = useRef(0)
  const anim = useRef(0)
  const goal = useRef({ pos: new THREE.Vector3(), target: CENTER.clone() })
  const viewName = useRef(view.name)

  useEffect(() => {
    viewName.current = view.name
    if (view.token > 0) anim.current = 1.4
  }, [view.name, view.token])

  useFrame((_, dt) => {
    if (!controls) return
    const W = size.width
    const H = size.height
    const want = Math.min(H, usableH ?? H * 0.7)
    const prev = cur.current
    const u = prev === null ? want : THREE.MathUtils.damp(prev, want, 9, dt)
    const sizeKey = `${W}x${H}`
    if (prev === null || Math.abs(u - prev) > 0.05 || sizeKey !== lastSize.current) {
      cur.current = u
      lastSize.current = sizeKey
      camera.manual = true
      camera.aspect = W / u
      camera.setViewOffset(W, u, 0, 0, W, H)
      camera.updateProjectionMatrix()
      const dir = DIRS[viewName.current]
      const newFit = fitDistance(dir, W / u)
      if (prev === null) {
        // first frame: jump to the fitted view
        camera.position.copy(CENTER).addScaledVector(dir, newFit)
        controls.target.copy(CENTER)
        controls.update()
      } else if (fit.current > 0 && anim.current <= 0) {
        // keep the user's orbit and relative zoom, only rescale
        tmp.copy(camera.position).sub(controls.target).multiplyScalar(newFit / fit.current)
        camera.position.copy(controls.target).add(tmp)
        controls.update()
      }
      fit.current = newFit
    }

    if (anim.current > 0) {
      const dir = DIRS[viewName.current]
      fit.current = fitDistance(dir, camera.aspect)
      goal.current.pos.copy(CENTER).addScaledVector(dir, fit.current)
      const k = 1 - Math.exp(-dt * 7)
      camera.position.lerp(goal.current.pos, k)
      controls.target.lerp(goal.current.target, k)
      controls.update()
      anim.current -= dt
    }
  })
  return null
}

export function Scene() {
  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 2]}
      camera={{ position: [0, 260, 210], fov: FOV, near: 1, far: 3000 }}
      onPointerMissed={() => useStore.getState().setHover(null)}
    >
      <color attach="background" args={['#1b1d21']} />
      <fog attach="fog" args={['#1b1d21', 900, 1800]} />
      <Player />
      <ambientLight intensity={0.25} />
      <directionalLight
        position={[-90, 220, 120]}
        intensity={1.7}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-150}
        shadow-camera-right={150}
        shadow-camera-top={150}
        shadow-camera-bottom={-150}
        shadow-bias={-0.0004}
      />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={1.6} position={[0, 120, 0]} rotation-x={Math.PI / 2} scale={[300, 120, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[-200, 40, 80]} rotation-y={Math.PI / 2} scale={[200, 60, 1]} />
        <Lightformer form="rect" intensity={1} position={[200, 40, -60]} rotation-y={-Math.PI / 2} scale={[200, 60, 1]} />
        <Lightformer form="ring" color="#ffd9a0" intensity={1.2} position={[0, 60, 220]} scale={60} />
      </Environment>

      <Device />
      <ContactShadows position={[0, -15.1, 0]} scale={360} blur={2.6} opacity={0.6} far={40} frames={1} resolution={1024} />

      <OrbitControls makeDefault enablePan={false} enableDamping minDistance={120} maxDistance={1200} maxPolarAngle={1.3} minAzimuthAngle={-1.1} maxAzimuthAngle={1.1} />
      <CameraRig />

      <EffectComposer multisampling={4}>
        <Bloom mipmapBlur intensity={0.85} luminanceThreshold={1} luminanceSmoothing={0.25} radius={0.7} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </Canvas>
  )
}
