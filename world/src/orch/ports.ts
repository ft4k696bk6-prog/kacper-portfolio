import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { point, mat, accent } from './machines'
import { channels, names, brands } from './engine'
export const palette = ['#d3fa66', '#ff9c74', '#92f7af', '#86c7ff']
function plate(txt: string, color: string, width: number) {
  const cvs = document.createElement('canvas')
  cvs.width = 512
  cvs.height = 104
  const c = cvs.getContext('2d')!
  c.fillStyle = '#061019'
  c.fillRect(0, 0, 512, 104)
  c.fillStyle = color
  c.fillRect(0, 0, 512, 6)
  c.font = 'bold 64px monospace'
  c.textAlign = 'center'
  c.fillText(txt, 256, 76, 465)
  const tx = new T.CanvasTexture(cvs)
  tx.colorSpace = T.SRGBColorSpace
  tx.anisotropy = 4
  return new T.Mesh(
    new T.PlaneGeometry(width, width * 0.205),
    new T.MeshBasicMaterial({ map: tx, toneMapped: false }),
  )
}
export function attachBrand(i: number, unit: T.Group) {
  const nameplate = plate(names[brands[i]], palette[i], 1.76)
  nameplate.position.set(0, -0.55, 0.61)
  nameplate.rotation.x = -0.19
  unit.add(nameplate)
  const pt = unit.position.clone()
  pt.y += 0.36
  pt.z -= 0.44
  const path = new T.CatmullRomCurve3([point(0, -0.23, 1.98), point(pt.x * 0.68, -0.6, 2.4), pt])
  const wire = new T.Mesh(
    new T.TubeGeometry(path, 27, 0.013, 4, false),
    new T.MeshBasicMaterial({ color: palette[i], transparent: true, opacity: 0.64, depthWrite: false }),
  )
  return { wire, path }
}
// Physical incoming ports are instantiated only when an event arrives on that source.
export function makePort(channel: string) {
  const slot = new T.Group()
  const i = channels.indexOf(channel as (typeof channels)[number])
  const color = ['#f5a380', '#f1a2fa', '#9ad9ff', '#71e6b5', '#acc9ff', '#87a6ff', '#ffa676'][i] || '#fff'
  const shell = new T.Mesh(new RoundedBoxGeometry(1.59, 0.48, 0.52, 1, 0.072), mat('#93a1ac', 0.74, 0.29))
  const ring = new T.Mesh(new RoundedBoxGeometry(1.56, 0.46, 0.02, 1, 0.008), accent(color))
  ring.position.z = 0.19
  const front = plate(channel, color, 1.45)
  front.position.z = 0.263
  slot.add(shell, ring, front)
  return slot
}
