import * as T from 'three'
import { haze, texture } from './cityBlocks'
import type { Game } from './schema'

export function actors(scene: T.Scene, radius: boolean, fast: boolean) {
  const box = new T.BoxGeometry()
  const lit = new T.MeshStandardMaterial({ roughness: 0.65 })
  const base = new T.MeshBasicMaterial()
  const parts: { mesh: T.InstancedMesh; n: number }[] = []
  const dummy = new T.Object3D(),
    tint = new T.Color()
  function batch(geom: T.BufferGeometry, material: T.Material, limit = 320) {
    const mesh = new T.InstancedMesh(geom, material, limit)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.frustumCulled = false
    const part = { mesh, n: 0 }
    parts.push(part)
    scene.add(mesh)
    return (
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      color: number,
      ry: number,
      rx = 0,
      rz = 0,
    ) => {
      dummy.position.set(x, y, z)
      dummy.scale.set(w, h, d)
      dummy.rotation.set(rx, ry, rz, 'YXZ')
      dummy.updateMatrix()
      mesh.setMatrixAt(part.n, dummy.matrix)
      mesh.setColorAt(part.n++, tint.setHex(color))
    }
  }
  const rect = batch(box, lit, 600)
  const sphere = batch(new T.SphereGeometry(0.5, 9, 7), lit)
  const lamp = batch(box, base, 400)
  const contact = batch(
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({ map: haze('5,8,14'), transparent: true, opacity: 0.88, depthWrite: false }),
    140,
  )
  const shine = batch(
    new T.PlaneGeometry(),
    new T.MeshBasicMaterial({
      map: haze('255,208,156'),
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
    120,
  )
  const skin = [0xd5a27f, 0x966147, 0xecbb97, 0xb48164]
  const hair = [0x3e2418, 0x11151c, 0x52342a, 0xb48244]
  const tops = [0xad865a, 0x99a6bc, 0xc3ac8b, 0x47586d, 0x954532, 0x516750]
  // Local +z is forward. Step cadence is derived from distance travelled.
  function person(
    id: number,
    x: number,
    z: number,
    yaw: number,
    step: number,
    phone = false,
    counter = false,
    ready = false,
  ) {
    const c = Math.cos(yaw),
      s = Math.sin(yaw),
      skinColor = skin[id % 4],
      shirt = counter ? 0xf5ebda : tops[id % tops.length]
    const ox = x,
      oz = z
    const y0 = counter ? 0.19 : x <= -1.6 && z <= -1.6 ? 0.19 : 0,
      h = 0.04 * Math.abs(step) + y0
    contact(x, 0.05 + y0, z, 1.08, 1.36, 1, 0xffffff, yaw, -Math.PI / 2)
    sphere(x, 1.6 + h, z, 0.32, 0.38, 0.32, skinColor, yaw)
    sphere(x - 0.04 * s, 1.71 + h, z - 0.04 * c, 0.35, 0.24, 0.37, hair[id % 4], yaw)
    sphere(x, 1.28 + h, z, 0.49, 0.59, 0.31, shirt, yaw)
    rect(x, 1.07 + h, z, 0.376, 0.31, 0.26, shirt, yaw)
    if (counter) rect(x + s * 0.115, 1.15 + h, z + c * 0.115, 0.36, 0.59, 0.08, 0x6a4835, yaw)
    for (const k of [-1, 1]) {
      const arm = k * step,
        dk = k * 0.105,
        move = 0.15 * arm
      const footX = ox + c * dk + s * move,
        footZ = oz - s * dk + c * move
      rect(footX, 0.48 + h, footZ, 0.147, 0.88, 0.18, 0x293447, yaw, -0.37 * arm)
      rect(
        footX + s * (move + 0.036),
        0.081 + y0,
        footZ + c * (move + 0.036),
        0.16,
        0.13,
        0.29,
        0x242326,
        yaw,
      )
      const raised = (k === 1 && phone) || counter
      const reach = raised ? 0.18 : -0.14 * arm
      const armX = ox + 0.237 * c * k + s * reach,
        armZ = oz - 0.237 * s * k + c * reach
      rect(
        armX,
        raised ? 1.31 + h : 1.18 + h,
        armZ,
        0.135,
        0.48,
        0.15,
        shirt,
        yaw,
        raised ? -1.41 : 0.51 * arm,
      )
      sphere(armX + s * reach, (raised ? 1.28 : 0.89) + h, armZ + c * reach, 0.13, 0.17, 0.13, skinColor, yaw)
      if (raised && !counter) {
        rect(armX + s * reach, 1.4 + h, armZ + c * reach, 0.128, 0.21, 0.03, 0x161b22, yaw, -0.32)
        lamp(
          armX + s * (reach - 0.02),
          1.4 + h,
          armZ + c * (reach - 0.02),
          0.11,
          0.196,
          0.02,
          ready ? 0xc6ed3e : 0xd9eaff,
          yaw,
          -0.32,
        )
      }
    }
  }
  function seated(id: number, tx: number, tz: number, k: number, time: number) {
    const floor = 5.13,
      x = tx + k * 0.93
    const shirt = tops[id % tops.length]
    rect(x, floor + 0.85, tz, 0.32, 0.61, 0.41, shirt, 0)
    sphere(x - k * 0.062, floor + 1.33, tz, 0.33, 0.41, 0.32, skin[id % 4], 0)
    sphere(x - k * 0.025, floor + 1.45, tz, 0.35, 0.23, 0.36, hair[id % 4], 0)
    for (const dir of [-1, 1]) {
      rect(x - k * 0.24, floor + 0.62, tz + dir * 0.112, 0.56, 0.14, 0.17, 0x243144, 0)
      rect(x - k * 0.49, floor + 0.34, tz + dir * 0.112, 0.14, 0.58, 0.17, 0x243144, 0)
      const reach = 0.26 + Math.sin(time * 1.53 + id) * 0.041
      rect(x - k * reach, floor + 0.977, tz + dir * 0.17, 0.49, 0.118, 0.145, shirt, 0, 0, k * 0.4)
      sphere(x - k * reach * 1.92, floor + 0.899, tz + dir * 0.17, 0.146, 0.119, 0.124, skin[id % 4], 0)
    }
  }
  function car(id: number, x: number, z: number, ry: number) {
    const c = Math.cos(ry),
      s = Math.sin(ry)
    const color = [0xb7bdc2, 0x7d483a, 0x364664, 0xb6b8b2, 0x2d3e48, 0xb19264][id % 6]
    contact(x, 0.035, z, 3.8, 7.3, 1, 0xffffff, ry, -Math.PI / 2)
    rect(x, 0.59, z, 1.88, 0.59, 4.43, color, ry)
    rect(x - 0.11 * s, 0.91, z - 0.11 * c, 1.77, 0.16, 3.12, color, ry)
    rect(x - 0.22 * s, 1.14, z - 0.22 * c, 1.62, 0.49, 2.52, 0x1b2633, ry)
    rect(x - 0.27 * s, 1.43, z - 0.27 * c, 1.65, 0.116, 2.4, color, ry)
    for (const k of [-1, 1]) {
      lamp(x + 0.68 * k * c + 2.251 * s, 0.7, z - 0.68 * k * s + 2.251 * c, 0.39, 0.118, 0.049, 0xffeee0, ry)
      lamp(x + 0.64 * k * c - 2.25 * s, 0.65, z - 0.64 * k * s - 2.25 * c, 0.52, 0.139, 0.046, 0xe04436, ry)
      if (!radius) {
        rect(x + 0.82 * k * c - 0.4 * s, 1.18, z - 0.82 * k * s - 0.4 * c, 0.04, 0.5, 0.083, color, ry)
        for (const a of [-1, 1])
          sphere(
            x + 0.89 * k * c + 1.32 * a * s,
            0.34,
            z - 0.89 * k * s + 1.32 * a * c,
            0.31,
            0.71,
            0.71,
            0x181b1e,
            ry,
          )
      }
    }
    shine(x + 4 * s, 0.036, z + 4 * c, 3.2, 6, 1, 0xffffef, ry, -Math.PI / 2)
  }
  const arcs = Array.from({ length: 3 }, () => {
    const badge = new T.Sprite(
      new T.SpriteMaterial({
        depthTest: false,
        depthWrite: false,
        transparent: true,
        sizeAttenuation: false,
      }),
    )
    badge.renderOrder = 15
    badge.visible = false
    scene.add(badge)
    let key = ''
    function status(name: string, v: number, waiting: boolean) {
      const k = name + v + waiting
      if (k === key) return
      key = k
      badge.material.map?.dispose()
      badge.material.map = texture(
        (c) => {
          c.beginPath()
          c.roundRect(2, 2, 252, 92, 42)
          c.fillStyle = '#101317'
          c.fill()
          c.lineWidth = 4
          c.strokeStyle = waiting ? '#eeae68' : '#c6ed3e'
          c.stroke()
          c.fillStyle = '#fff'
          c.font = '600 35px Arial'
          c.textBaseline = 'middle'
          c.fillText(name, 25, 49)
          c.fillStyle = waiting ? '#ffcd95' : '#d7ff62'
          c.font = '600 31px Arial'
          c.fillText('v' + v, 183, 49)
        },
        256,
        96,
      )
      badge.material.needsUpdate = true
    }
    const line = new T.Line(
      new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array(33 * 3), 3)),
      new T.LineBasicMaterial({ color: 0xc6ed3e, transparent: true, opacity: 0.94 }),
    )
    line.frustumCulled = false
    const pulse = new T.Mesh(new T.SphereGeometry(0.133, 10, 8), new T.MeshBasicMaterial({ color: 0xedffc6 }))
    const end = new T.Mesh(
      new T.RingGeometry(0.53, 0.59, 28),
      new T.MeshBasicMaterial({ color: 0xc6ed3e, side: T.DoubleSide }),
    )
    end.rotation.x = -Math.PI * 0.5
    scene.add(line, pulse, end)
    return { line, pulse, end, badge, status }
  })
  const span = radius ? 790 : 112
  return (game: Game, time: number, mode: string, width = 900, height = 650) => {
    const simulation = game.trials[game.chosen >= 0 ? game.chosen : game.trials.length - 1]
    const footfall = Math.min(11, Math.floor((simulation?.stats.visits ?? 0) / 32))
    parts.forEach((p) => (p.n = 0))
    for (let i = 0; i < (radius ? 55 : 8); i++) {
      const road = 10 + 56 * (radius ? (i % 9) - 3 : 0)
      const axis = !!(i % 2),
        dir = i % 4 < 2 ? 1 : -1
      // Alternate east/west and north/south green lights every ten seconds.
      const offset = (axis ? 12.4 : 2.4) + Math.floor(i / 4) * 2.65
      const along = radius
        ? ((time * (4 + (i % 5)) + 67.63 * (i + 1)) % span) - span * 0.5 + 76
        : (((time + 30 - offset) % 20) - 10) * 5.6
      if (radius && (road === -102 || (along * dir > -142 && along * dir < -62))) continue
      car(
        i,
        axis ? 10 + along * dir : road - 2.93 * dir,
        axis ? road + 2.93 * dir : 10 + along * dir,
        axis ? (Math.PI / 2) * dir : dir === 1 ? 0 : Math.PI,
      )
    }
    if (!radius) {
      for (let i = 0; i < (fast ? 6 : 11) + footfall; i++) {
        const side = i % 4 < 2 ? 1 : -1,
          lane = i % 2
        const travel = (time * (1.1 + 0.19 * (i % 3)) + i * 3.47 + 21) % 39
        const d = side > 0 ? travel - 36 : 3 - travel
        const b = i < 10 ? 3.72 + 0.35 * (i % 2) : 17.79 + (i % 3) * 0.65
        person(
          i,
          lane ? b : d,
          lane ? d : b,
          lane ? (side === 1 ? 0 : Math.PI) : (side * Math.PI) / 2,
          Math.sin(time * 5.7 + i),
        )
      }
      const diners = Math.min(8, 3 + Math.floor(footfall * 0.5))
      for (let i = 0; i < diners; i++) {
        const side = i % 2 ? 1 : -1
        seated(i + 3, -5.5 - Math.floor(i / 2) * 3.67, -1.85, side, time)
      }
      // The barista steps up to the active counter when a card is presented.
      const serving = game.verified || game.tx.length > 0
      person(
        0,
        serving ? -4.5 + 0.66 * Math.sin(time * 0.7) : -9.21,
        -4.62,
        0,
        serving ? Math.sin(time * 0.73) * 0.24 : 0,
        false,
        true,
      )
      person(1, -12.1 + Math.sin(time * 0.55), -4.45, 0, 0.26 * Math.sin(time * 0.73), false, true)
    }
    arcs.forEach(({ line, pulse, end, badge, status }, i) => {
      const customer = game.customers[i]
      const visible = !radius && !!customer?.cardId && (mode === 'updates' || mode === 'final')
      line.visible = end.visible = visible
      const queued = game.pending.includes(i)
      const received = !!customer && customer.version === game.version
      pulse.visible = visible && (received || queued) && game.version > 1
      if (radius || !customer) return
      const returning = customer.stamps > 0 || customer.rewards > 0
      // Each enrolled visitor uses their own phase. A visit follows the pavement,
      // crosses the recessed entrance and pauses at the espresso bar before returning.
      const visits = game.tx.reduce((n, t) => n + Number(t.customer === i && t.kind === 'purchase'), 0)
      const path = (time + i * 11 + Math.min(visits, 6)) % 33
      const moving = returning && mode !== 'updates'
      const waypoints =
        i === 1
          ? [
              [3.5, -12],
              [3.5, -1],
              [0.5, 0.4],
              [-2.2, -2.1],
              [-3.9, -2.5],
            ]
          : [
              [-12, 3.35],
              [-1.2, 3.35],
              [0.6, 0.7],
              [-2.3, -2.2],
              [-4.5, -2.4],
            ]
      const at = Math.min(15, Math.min(path, 33 - path))
      const times = [0, 8, 10.4, 13.4, 15]
      const seg = at < 8 ? 0 : at < 10.4 ? 1 : at < 13.4 ? 2 : 3
      const start = waypoints[seg],
        next = waypoints[seg + 1],
        u = (at - times[seg]) / (times[seg + 1] - times[seg])
      const x = moving ? T.MathUtils.lerp(start[0], next[0], u) : [0.6, 3.8, -9.6][i]
      const z = moving ? T.MathUtils.lerp(start[1], next[1], u) : [1.21, -6.02, 2.86][i]
      const walking = moving && at < 15
      const facing = walking
        ? Math.atan2(next[0] - start[0], next[1] - start[1]) + (path > 16.5 ? Math.PI : 0)
        : Math.atan2(-4.5 - x, -4.6 - z)
      person(i + 4, x, z, facing, walking ? Math.sin(time * 5.1) : 0, !!customer.cardId, false, received)
      badge.visible = visible && mode === 'updates'
      if (!visible) return
      if (badge.visible) {
        status(customer.wallet === 'apple' ? 'Apple' : 'Google', customer.version, queued)
        const scale = (Math.min(100, width * 0.22) * 2 * Math.tan(Math.PI / 10)) / height
        badge.scale.set(scale, (scale * 96) / 256, 1)
        badge.position.set(x, i === 0 ? 1.28 : 3.26, z)
      }
      const color = queued ? 0xffcf88 : received ? 0xd4ff4e : 0x9eb3c8
      line.material.color.setHex(color)
      end.material.color.setHex(color)
      end.position.set(x, 0.057, z)
      const pos = line.geometry.getAttribute('position')
      const flight = (t: number) =>
        [
          -5 + (x + 5) * t + Math.sin(t * Math.PI) * (i === 0 ? 3 : i === 1 ? 8 : 1),
          10.75 - 9.24 * t + Math.sin(t * Math.PI) * 6.5,
          -4 + (z + 4) * t + Math.sin(t * Math.PI) * (i === 0 ? 3 : i === 1 ? 1 : 8),
        ] as const
      for (let j = 0; j <= 32; j++) pos.setXYZ(j, ...flight(j / 32))
      pos.needsUpdate = true
      pulse.position.set(...flight(((time * 0.66 + i * 0.28) % 1) * (queued ? 0.56 : 1)))
    })
    for (const part of parts) {
      part.mesh.count = part.n
      part.mesh.instanceMatrix.needsUpdate = true
      if (part.mesh.instanceColor) part.mesh.instanceColor.needsUpdate = true
    }
  }
}
