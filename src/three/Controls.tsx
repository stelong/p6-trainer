import { useMemo, useRef } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import type { ControlDef } from '../data/types'
import { PANEL_D, PANEL_W } from '../data/controls'
import { ctlState, frame } from '../lib/anim'
import { useStore } from '../store'
import { makeCapLabel } from './textures'

export const COLORS = {
  led: new THREE.Color('#ff5a10'),
  press: new THREE.Color('#ff9a2e'),
  hold: new THREE.Color('#22d3ee'),
  turn: new THREE.Color('#facc15'),
  error: new THREE.Color('#ff3030'),
  target: new THREE.Color('#ffffff'),
}

export const toWorld = (c: { x: number; z: number }): [number, number, number] => [c.x - PANEL_W / 2, 0, c.z - PANEL_D / 2]

const ringGeo = new THREE.RingGeometry(0.86, 1, 64)
const arcGeo = new THREE.RingGeometry(0.82, 1, 48, 1, 0, Math.PI * 1.35)
const coneGeo = new THREE.ConeGeometry(0.16, 0.34, 3)

function blinkOn(t: number) {
  return t % 0.9 < 0.5
}

/**
 * Glow colour / intensity of a cap at the current frame. Kept below the bloom
 * threshold so the printed label stays readable; the halo rings around the
 * control provide the bright glow.
 */
function computeGlow(id: string, clock: number, out: THREE.Color): number {
  const s = ctlState(id)
  if (s.error > 0.01) {
    out.copy(COLORS.error)
    return 1.3 * s.error
  }
  if (s.hold > 0.01) {
    out.copy(COLORS.hold)
    return 0.95 * s.hold
  }
  if (s.press > 0.01) {
    out.copy(COLORS.press)
    return 1.25 * s.press
  }
  const led = frame.off ? 'off' : frame.lit[id] ?? 'off'
  const v = led === 'on' ? 1 : led === 'dim' ? 0.22 : led === 'blink' ? (blinkOn(clock) ? 1 : 0) : 0
  out.copy(COLORS.led)
  return 1.05 * v
}

/** Printed cap text: light ink when off, dark ink when the cap is lit. */
function CapLabel({ text, w, d, light, scale, y, lit }: { text: string; w: number; d: number; light: string; scale: number; y: number; lit: React.RefObject<number> }) {
  const lightTex = useMemo(() => makeCapLabel(text, w, d, light, scale), [text, w, d, light, scale])
  const darkTex = useMemo(() => makeCapLabel(text, w, d, '#111214', scale), [text, w, d, scale])
  const lightMat = useRef<THREE.MeshBasicMaterial>(null!)
  const darkMat = useRef<THREE.MeshBasicMaterial>(null!)
  useFrame(() => {
    const k = Math.min(1, Math.max(0, lit.current / 0.45))
    lightMat.current.opacity = 1 - k
    darkMat.current.opacity = k
  })
  return (
    <group rotation-x={-Math.PI / 2} position-y={y}>
      <mesh>
        <planeGeometry args={[w, d]} />
        <meshBasicMaterial ref={lightMat} map={lightTex} transparent depthWrite={false} />
      </mesh>
      <mesh position-z={0.01}>
        <planeGeometry args={[w, d]} />
        <meshBasicMaterial ref={darkMat} map={darkTex} transparent depthWrite={false} opacity={0} />
      </mesh>
    </group>
  )
}

interface Interactive {
  onPointerDown: (e: ThreeEvent<PointerEvent>) => void
  onPointerOver: (e: ThreeEvent<PointerEvent>) => void
  onPointerOut: (e: ThreeEvent<PointerEvent>) => void
}

function useInteractive(id: string): Interactive {
  return useMemo(
    () => ({
      onPointerDown: (e) => {
        e.stopPropagation()
        useStore.getState().clickControl(id)
      },
      onPointerOver: (e) => {
        e.stopPropagation()
        document.body.style.cursor = 'pointer'
        useStore.getState().setHover(id)
      },
      onPointerOut: () => {
        document.body.style.cursor = ''
        if (useStore.getState().hover === id) useStore.getState().setHover(null)
      },
    }),
    [id],
  )
}

/** Expanding ripple + pulsing outline drawn on the panel around a control. */
function Halo({ id, sx, sz }: { id: string; sx: number; sz: number }) {
  const ripple = useRef<THREE.Mesh>(null!)
  const outline = useRef<THREE.Mesh>(null!)
  const holdRing = useRef<THREE.Mesh>(null!)
  useFrame(({ clock }) => {
    const s = ctlState(id)
    const rm = ripple.current.material as THREE.MeshBasicMaterial
    if (s.ripple >= 0) {
      const k = 1 + s.ripple * 0.9
      ripple.current.scale.set(sx * k, sz * k, 1)
      rm.opacity = (1 - s.ripple) * 0.9
      ripple.current.visible = true
    } else ripple.current.visible = false

    const om = outline.current.material as THREE.MeshBasicMaterial
    if (s.target > 0.01) {
      const pulse = 0.55 + 0.45 * Math.sin(clock.elapsedTime * 9)
      om.opacity = s.target * pulse
      outline.current.visible = true
    } else outline.current.visible = false

    const hm = holdRing.current.material as THREE.MeshBasicMaterial
    if (s.hold > 0.01) {
      const k = 1.08 + 0.05 * Math.sin(clock.elapsedTime * 5)
      holdRing.current.scale.set(sx * k, sz * k, 1)
      hm.opacity = s.hold * 0.85
      holdRing.current.visible = true
    } else holdRing.current.visible = false
  })
  return (
    <group position-y={0.08} rotation-x={-Math.PI / 2}>
      <mesh ref={ripple} geometry={ringGeo} visible={false}>
        <meshBasicMaterial color={COLORS.press.clone().multiplyScalar(2.5)} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh ref={outline} geometry={ringGeo} scale={[sx * 1.18, sz * 1.18, 1]} visible={false}>
        <meshBasicMaterial color={COLORS.target.clone().multiplyScalar(1.6)} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh ref={holdRing} geometry={ringGeo} visible={false}>
        <meshBasicMaterial color={COLORS.hold.clone().multiplyScalar(2.2)} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  )
}

// ---------------------------------------------------------------------------

export function Button({ c }: { c: ControlDef }) {
  const w = c.w!
  const d = c.d!
  const isStep = c.kind === 'step'
  const isPad = c.kind === 'pad'
  const capH = isPad ? 3.4 : 2.6
  const travel = isPad ? 1.3 : 1.0
  const cap = useRef<THREE.Group>(null!)
  const mat = useRef<THREE.MeshStandardMaterial>(null!)
  const inter = useInteractive(c.id)
  const litLevel = useRef(0)
  const baseColor = isPad ? '#bfc0bc' : isStep ? '#5b5e64' : '#45484e'
  const glow = useMemo(() => new THREE.Color(), [])

  useFrame(({ clock }) => {
    const s = ctlState(c.id)
    cap.current.position.y = 0.6 + capH / 2 - s.down * travel
    const i = computeGlow(c.id, clock.elapsedTime, glow)
    mat.current.emissive.copy(glow)
    mat.current.emissiveIntensity = i
    litLevel.current = i
  })

  const footprint = Math.max(w, d)
  return (
    <group position={toWorld(c)} {...inter}>
      <RoundedBox args={[w + 1.3, 1.2, d + 1.3]} radius={0.6} smoothness={3} position-y={0.3}>
        <meshStandardMaterial color="#09090a" roughness={0.8} />
      </RoundedBox>
      <group ref={cap}>
        <RoundedBox args={[w, capH, d]} radius={isPad ? 1.3 : 0.9} smoothness={4} castShadow>
          <meshStandardMaterial ref={mat} color={baseColor} roughness={isPad ? 0.55 : 0.5} metalness={0} toneMapped={false} />
        </RoundedBox>
        <CapLabel text={c.cap ?? ''} w={w} d={d} light={isPad ? '#4b4b4b' : '#ececec'} scale={isPad ? 2.4 : isStep ? 1.1 : 1} y={capH / 2 + 0.02} lit={litLevel} />
      </group>
      <Halo id={c.id} sx={(w / 2) * 1.25 + footprint * 0.04} sz={(d / 2) * 1.35 + footprint * 0.04} />
    </group>
  )
}

export function RoundButton({ c }: { c: ControlDef }) {
  const r = c.r!
  const cap = useRef<THREE.Group>(null!)
  const mat = useRef<THREE.MeshStandardMaterial>(null!)
  const inter = useInteractive(c.id)
  const litLevel = useRef(0)
  const glow = useMemo(() => new THREE.Color(), [])
  useFrame(({ clock }) => {
    const s = ctlState(c.id)
    cap.current.position.y = 1.9 - s.down * 1.0
    const i = computeGlow(c.id, clock.elapsedTime, glow)
    mat.current.emissive.copy(glow)
    mat.current.emissiveIntensity = i
    litLevel.current = i
  })
  return (
    <group position={toWorld(c)} {...inter}>
      <mesh position-y={0.35} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[r + 0.5, r + 1.5, 64]} />
        <meshStandardMaterial color="#c8322a" roughness={0.4} />
      </mesh>
      <mesh position-y={0.3}>
        <cylinderGeometry args={[r + 0.5, r + 0.5, 0.6, 48]} />
        <meshStandardMaterial color="#09090a" roughness={0.8} />
      </mesh>
      <group ref={cap}>
        <mesh castShadow>
          <cylinderGeometry args={[r, r, 2.6, 48]} />
          <meshStandardMaterial ref={mat} color="#b4b5b8" roughness={0.5} toneMapped={false} />
        </mesh>
        <CapLabel text={c.cap ?? ''} w={r * 2} d={r * 2} light="#3b3b3b" scale={0.62} y={1.32} lit={litLevel} />
      </group>
      <Halo id={c.id} sx={r * 1.35} sz={r * 1.35} />
    </group>
  )
}

export function Knob({ c }: { c: ControlDef }) {
  const r = c.r!
  const big = c.kind === 'bigknob'
  const small = c.kind === 'smallknob'
  const h = big ? 8 : small ? 5.5 : 7
  const body = useRef<THREE.Group>(null!)
  const arc = useRef<THREE.Group>(null!)
  const mirror = useRef<THREE.Group>(null!)
  const arcMat = useRef<THREE.MeshBasicMaterial>(null!)
  const coneMat = useRef<THREE.MeshBasicMaterial>(null!)
  const skirtMat = useRef<THREE.MeshStandardMaterial>(null!)
  const inter = useInteractive(c.id)
  const glow = useMemo(() => new THREE.Color(), [])

  useFrame(({ clock }, dt) => {
    const s = ctlState(c.id)
    const target = -THREE.MathUtils.degToRad(s.angle)
    body.current.rotation.y = THREE.MathUtils.damp(body.current.rotation.y, target, 14, dt)
    const show = s.arc
    arc.current.visible = show > 0.01
    arcMat.current.opacity = show
    coneMat.current.opacity = show
    arc.current.rotation.y -= s.arcDir * dt * 2.6
    mirror.current.scale.z = s.arcDir < 0 ? -1 : 1
    if (skirtMat.current) {
      const i = computeGlow(c.id, clock.elapsedTime, glow)
      skirtMat.current.emissive.copy(glow)
      skirtMat.current.emissiveIntensity = i * 1.6
    }
  })

  const ringColor = c.ring === 'yellow' ? '#cdb425' : '#b9b9b9'
  return (
    <group position={toWorld(c)} {...inter}>
      {/* coloured skirt */}
      {c.ring ? (
        <mesh position-y={0.9}>
          <cylinderGeometry args={[r + 1.25, r + 1.45, 1.8, 48]} />
          <meshStandardMaterial ref={skirtMat} color={ringColor} roughness={0.75} />
        </mesh>
      ) : (
        <mesh position-y={0.4}>
          <cylinderGeometry args={[r + 0.9, r + 1.1, 0.8, 48]} />
          <meshStandardMaterial ref={skirtMat} color="#0b0b0c" roughness={0.7} toneMapped={false} />
        </mesh>
      )}
      <group ref={body}>
        <mesh position-y={h / 2 + 0.6} castShadow>
          <cylinderGeometry args={[r * 0.9, r, h, big ? 36 : 24, 1]} />
          <meshStandardMaterial color="#141416" roughness={0.42} metalness={0.15} flatShading />
        </mesh>
        <mesh position-y={h + 0.62}>
          <cylinderGeometry args={[r * 0.82, r * 0.88, 0.25, 40]} />
          <meshStandardMaterial color="#26272a" roughness={0.3} metalness={0.3} />
        </mesh>
        <mesh position={[0, h + 0.8, -r * 0.48]}>
          <boxGeometry args={[0.55, 0.2, r * 0.7]} />
          <meshBasicMaterial color="#f3f3f3" />
        </mesh>
      </group>
      {/* turn indicator */}
      <group ref={arc} position-y={h + 1.6} visible={false}>
        <group ref={mirror}>
          <mesh geometry={arcGeo} rotation-x={-Math.PI / 2} scale={[r + 2.6, r + 2.6, 1]}>
            <meshBasicMaterial ref={arcMat} color={COLORS.turn.clone().multiplyScalar(2.4)} transparent depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
          </mesh>
          <mesh geometry={coneGeo} position={[(r + 2.6) * 0.91, 0, 0.3]} rotation={[Math.PI / 2, 0, 0]} scale={r + 2.6}>
            <meshBasicMaterial ref={coneMat} color={COLORS.turn.clone().multiplyScalar(2.4)} transparent depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
          </mesh>
        </group>
      </group>
      <Halo id={c.id} sx={r + 2.2} sz={r + 2.2} />
    </group>
  )
}

export function Control({ c }: { c: ControlDef }) {
  if (c.kind === 'knob' || c.kind === 'bigknob' || c.kind === 'smallknob') return <Knob c={c} />
  if (c.kind === 'round') return <RoundButton c={c} />
  return <Button c={c} />
}
