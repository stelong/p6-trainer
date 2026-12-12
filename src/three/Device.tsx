import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { CONTROLS, PANEL_D, PANEL_W } from '../data/controls'
import { frame } from '../lib/anim'
import { drawSevenSeg } from '../lib/sevenSeg'
import { Control, toWorld } from './Controls'
import { makePanelTexture } from './textures'
import { useStore } from '../store'
import { tr } from '../i18n'

function Display() {
  const canvas = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 512
    c.height = 184
    return c
  }, [])
  const tex = useMemo(() => {
    const t = new THREE.CanvasTexture(canvas)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    return t
  }, [canvas])
  const last = useRef('')
  useFrame(({ clock }) => {
    const on = !frame.off && (!frame.displayBlink || clock.elapsedTime % 0.8 < 0.5)
    const key = `${frame.display}|${on}`
    if (key === last.current) return
    last.current = key
    drawSevenSeg(canvas.getContext('2d')!, canvas.width, canvas.height, frame.display, on)
    tex.needsUpdate = true
  })
  const [x, , z] = toWorld({ x: 22, z: 30 })
  return (
    <group position={[x, 0, z]}>
      <RoundedBox args={[31, 1.2, 11.6]} radius={0.4} smoothness={3} position-y={0.2}>
        <meshStandardMaterial color="#060606" roughness={0.15} metalness={0.2} />
      </RoundedBox>
      <mesh rotation-x={-Math.PI / 2} position-y={0.86}>
        <planeGeometry args={[30, 10.8]} />
        <meshBasicMaterial map={tex} color={new THREE.Color(1.7, 1.7, 1.7)} toneMapped={false} />
      </mesh>
    </group>
  )
}

function Jack({ x, z }: { x: number; z: number }) {
  const [wx, , wz] = toWorld({ x, z })
  return (
    <group position={[wx, 0, wz]}>
      <mesh position-y={0.6}>
        <cylinderGeometry args={[3, 3.2, 1.2, 32]} />
        <meshStandardMaterial color="#1a1a1b" roughness={0.5} />
      </mesh>
      <mesh position-y={1.25}>
        <torusGeometry args={[2.1, 0.55, 12, 32]} />
        <meshStandardMaterial color="#c8a46a" metalness={1} roughness={0.25} />
      </mesh>
      <mesh position-y={1.22} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[1.6, 24]} />
        <meshBasicMaterial color="#000" />
      </mesh>
    </group>
  )
}

/**
 * Power-on notice: the only cue that has no control on the top panel.
 * A plain DOM node projected from 3D each frame (no React renders).
 */
function PowerOverlay() {
  const gl = useThree((s) => s.gl)
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const node = useRef<HTMLDivElement | null>(null)
  const lang = useStore((s) => s.lang)
  const v = useMemo(() => new THREE.Vector3(), [])

  useEffect(() => {
    const host = gl.domElement.parentElement
    if (!host) return
    const layer = document.createElement('div')
    layer.className = 'overlay-layer'
    const power = document.createElement('div')
    power.className = 'power-badge'
    power.textContent = '⏻'
    power.style.opacity = '0'
    layer.appendChild(power)
    host.appendChild(layer)
    node.current = power
    return () => {
      layer.remove()
      node.current = null
    }
  }, [gl])
  useEffect(() => {
    if (node.current) node.current.title = tr(lang, 'power')
  }, [lang])

  useFrame(() => {
    const el = node.current
    if (!el) return
    el.style.opacity = String(frame.power)
    if (frame.power <= 0) return
    v.set(0, 25, -30).project(camera)
    el.style.transform = `translate(-50%, -50%) translate(${((v.x + 1) / 2) * size.width}px, ${((1 - v.y) / 2) * size.height}px)`
  })
  return null
}

export function Device() {
  const panel = useMemo(() => makePanelTexture(), [])
  useEffect(() => () => panel.dispose(), [panel])
  return (
    <group>
      {/* body */}
      <RoundedBox args={[PANEL_W, 10, PANEL_D]} radius={4} smoothness={5} position-y={-5} castShadow receiveShadow>
        <meshStandardMaterial color="#131416" roughness={0.55} />
      </RoundedBox>
      <RoundedBox args={[PANEL_W - 0.6, 5.5, PANEL_D - 0.6]} radius={2.6} smoothness={4} position-y={-12.2} castShadow>
        <meshStandardMaterial color="#d6dc1e" roughness={0.45} />
      </RoundedBox>
      <mesh rotation-x={-Math.PI / 2} position-y={0.02} receiveShadow>
        <planeGeometry args={[PANEL_W - 2, PANEL_D - 2]} />
        <meshStandardMaterial map={panel} transparent roughness={0.7} />
      </mesh>

      {/* top strip hardware */}
      {[118, 132, 150, 164].map((x) => (
        <Jack key={x} x={x} z={8.5} />
      ))}
      <mesh position={toWorld({ x: 90.5, z: 8.6 })}>
        <cylinderGeometry args={[0.9, 0.9, 0.6, 16]} />
        <meshStandardMaterial color="#2a0d0d" roughness={0.3} />
      </mesh>

      <Display />
      {CONTROLS.map((c) => (
        <Control key={c.id} c={c} />
      ))}
      <PowerOverlay />
    </group>
  )
}
