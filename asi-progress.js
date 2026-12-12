import './asi-progress.css'
import * as THREE from 'three'

const scene = new THREE.Scene()
const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 1000)
const isEdge = /\bEdg\//.test(navigator.userAgent)
const preferLiteGpu = isEdge || matchMedia('(max-width: 900px)').matches
const renderer = new THREE.WebGLRenderer({
  canvas: document.querySelector('#bg'),
  antialias: !preferLiteGpu,
  alpha: true,
  powerPreference: 'high-performance',
})
const pixelRatioCap = preferLiteGpu ? 1.25 : 1.5
renderer.setPixelRatio(Math.min(devicePixelRatio, pixelRatioCap))
renderer.setSize(innerWidth, innerHeight)
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.45
camera.position.set(-3, 0, 30)

const bgC = document.createElement('canvas')
bgC.width = bgC.height = 2048
const bgCtx = bgC.getContext('2d')
bgCtx.fillStyle = '#000000'
bgCtx.fillRect(0, 0, 2048, 2048)
for (let i = 0; i < 1600; i++) {
  const x = Math.random() * 2048
  const y = Math.random() * 2048
  const b = Math.random()
  bgCtx.beginPath()
  bgCtx.arc(x, y, b > 0.95 ? 1.2 : 0.4, 0, Math.PI * 2)
  bgCtx.fillStyle = `rgba(255,255,255,${0.05 + b * 0.25})`
  bgCtx.fill()
}
scene.background = new THREE.CanvasTexture(bgC)

const sunLight = new THREE.DirectionalLight(0xffffff, 2.5)
sunLight.position.set(15, 10, 10)
const fillLight = new THREE.DirectionalLight(0x8888cc, 0.6)
fillLight.position.set(-10, -5, -10)
const ambient = new THREE.AmbientLight(0x444466, 2)
scene.add(sunLight, fillLight, ambient)

function makeTexture(w, h, fn) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  fn(c.getContext('2d'), w, h)
  return new THREE.CanvasTexture(c)
}

const heroPlanetTex = makeTexture(1024, 512, (c, w, h) => {
  c.fillStyle = '#0a0820'
  c.fillRect(0, 0, w, h)
  for (let y = 0; y < h; y++) {
    const hue = 240 + Math.sin(y * 0.03) * 25 + Math.sin(y * 0.1) * 8
    const sat = 55 + Math.sin(y * 0.05) * 20
    const light = 12 + Math.sin(y * 0.06) * 6 + Math.random() * 2
    c.fillStyle = `hsl(${hue}, ${sat}%, ${light}%)`
    c.fillRect(0, y, w, 1.5)
  }
})
const heroPlanet = new THREE.Mesh(
  new THREE.SphereGeometry(6, 64, 64),
  new THREE.MeshStandardMaterial({ map: heroPlanetTex, metalness: 0.2, roughness: 0.5 }),
)
heroPlanet.position.set(12, -4, 8)
scene.add(heroPlanet)

const heroAtmo = new THREE.Mesh(
  new THREE.SphereGeometry(6.3, 64, 64),
  new THREE.MeshBasicMaterial({ color: 0x6644cc, transparent: true, opacity: 0.06, side: THREE.BackSide }),
)
heroAtmo.position.copy(heroPlanet.position)
scene.add(heroAtmo)

const heroRingTex = makeTexture(512, 64, (c, w, h) => {
  for (let x = 0; x < w; x++) {
    const b = 30 + Math.sin(x * 0.08) * 15 + Math.random() * 10
    c.fillStyle = `rgba(${b + 50},${b + 30},${b + 80},${0.4 + Math.sin(x * 0.04) * 0.25})`
    c.fillRect(x, 0, 1, h)
  }
})
const heroRing = new THREE.Mesh(
  new THREE.RingGeometry(8, 12, 100),
  new THREE.MeshStandardMaterial({
    map: heroRingTex,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.5,
    metalness: 0.3,
    roughness: 0.6,
  }),
)
heroRing.position.copy(heroPlanet.position)
heroRing.rotation.x = Math.PI / 2.5
heroRing.rotation.z = 0.15
scene.add(heroRing)

const heroMoons = []
for (let i = 0; i < 3; i++) {
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(0.3 + i * 0.15, 32, 32),
    new THREE.MeshStandardMaterial({ color: [0xaaaaaa, 0xcc9966, 0x88aacc][i], metalness: 0.05, roughness: 0.85 }),
  )
  m.userData = { radius: 8 + i * 2.5, speed: 0.4 - i * 0.1, offset: i * Math.PI * 0.7 }
  scene.add(m)
  heroMoons.push(m)
}

const earthTex = makeTexture(1024, 512, (c, w, h) => {
  c.fillStyle = '#0a1a3a'
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < 12; i++) {
    const cx = Math.random() * w
    const cy = Math.random() * h
    const eg = c.createRadialGradient(cx, cy, 0, cx, cy, 20 + Math.random() * 60)
    eg.addColorStop(0, `rgba(${40 + Math.random() * 30},${80 + Math.random() * 40},${30 + Math.random() * 20},0.7)`)
    eg.addColorStop(1, 'rgba(20,60,25,0)')
    c.fillStyle = eg
    c.fillRect(cx - 80, cy - 80, 160, 160)
  }
})
const earth = new THREE.Mesh(
  new THREE.SphereGeometry(3.5, 64, 64),
  new THREE.MeshStandardMaterial({ map: earthTex, metalness: 0.1, roughness: 0.65 }),
)
earth.position.set(-10, 6, 20)
scene.add(earth)
const atmo = new THREE.Mesh(
  new THREE.SphereGeometry(3.7, 64, 64),
  new THREE.MeshBasicMaterial({ color: 0x4488ff, transparent: true, opacity: 0.06, side: THREE.BackSide }),
)
atmo.position.copy(earth.position)
scene.add(atmo)

const moon = new THREE.Mesh(
  new THREE.SphereGeometry(2.2, 48, 48),
  new THREE.MeshStandardMaterial({ color: 0x9a9a9a, metalness: 0.05, roughness: 0.9 }),
)
moon.position.set(-14, -1, 32)
scene.add(moon)

const marsTex = makeTexture(1024, 512, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, w, h)
  g.addColorStop(0, '#8b3a1a')
  g.addColorStop(0.5, '#b05525')
  g.addColorStop(1, '#6b2810')
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
})
const mars = new THREE.Mesh(
  new THREE.SphereGeometry(3, 64, 64),
  new THREE.MeshStandardMaterial({ map: marsTex, metalness: 0.05, roughness: 0.9 }),
)
mars.position.set(18, 5, 50)
scene.add(mars)

const gasTex = makeTexture(1024, 512, (c, w, h) => {
  c.fillStyle = '#1a1040'
  c.fillRect(0, 0, w, h)
  for (let y = 0; y < h; y++) {
    const hue = 220 + Math.sin(y * 0.04) * 30
    c.fillStyle = `hsl(${hue},${40 + Math.sin(y * 0.06) * 15}%,${18 + Math.sin(y * 0.07) * 8}%)`
    c.fillRect(0, y, w, 1.5)
  }
})
const gasGiant = new THREE.Mesh(
  new THREE.SphereGeometry(5.5, 64, 64),
  new THREE.MeshStandardMaterial({ map: gasTex, metalness: 0.15, roughness: 0.55 }),
)
gasGiant.position.set(-20, 8, 60)
scene.add(gasGiant)
const gasRing = new THREE.Mesh(
  new THREE.RingGeometry(7, 11, 100),
  new THREE.MeshStandardMaterial({
    color: 0x8877cc,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.45,
    metalness: 0.2,
    roughness: 0.7,
  }),
)
gasRing.position.copy(gasGiant.position)
gasRing.rotation.x = Math.PI / 2.2
scene.add(gasRing)

const icePlanet = new THREE.Mesh(
  new THREE.SphereGeometry(2.5, 64, 64),
  new THREE.MeshStandardMaterial({ color: 0x7ec8e3, metalness: 0.25, roughness: 0.45 }),
)
icePlanet.position.set(12, -8, 45)
scene.add(icePlanet)

const bhGroup = new THREE.Group()
bhGroup.position.set(16, 2, 42)
bhGroup.add(new THREE.Mesh(new THREE.SphereGeometry(4, 64, 64), new THREE.MeshBasicMaterial({ color: 0x000000 })))
const accDisk = new THREE.Mesh(
  new THREE.RingGeometry(5.5, 14, 100, 3),
  new THREE.MeshBasicMaterial({ color: 0xff7722, side: THREE.DoubleSide, transparent: true, opacity: 0.55 }),
)
accDisk.rotation.x = Math.PI / 2.1
bhGroup.add(accDisk)
const photonRing = new THREE.Mesh(
  new THREE.TorusGeometry(5.2, 0.15, 32, 200),
  new THREE.MeshStandardMaterial({ color: 0xffcc44, emissive: 0xffaa22, emissiveIntensity: 1, metalness: 0.8, roughness: 0.1 }),
)
photonRing.rotation.x = Math.PI / 2.1
bhGroup.add(photonRing)
scene.add(bhGroup)

const starCount = 400
const starPositions = new Float32Array(starCount * 3)
for (let i = 0; i < starCount; i++) {
  starPositions[i * 3] = THREE.MathUtils.randFloatSpread(200)
  starPositions[i * 3 + 1] = THREE.MathUtils.randFloatSpread(200)
  starPositions[i * 3 + 2] = THREE.MathUtils.randFloatSpread(200)
}
const starGeo = new THREE.BufferGeometry()
starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3))
// Points are square by default — mask to a circle in the fragment shader
const starMat = new THREE.ShaderMaterial({
  uniforms: {
    uColor: { value: new THREE.Color(0xffffff) },
    uSize: { value: 48 },
    uOpacity: { value: 0.9 },
  },
  vertexShader: /* glsl */`
    uniform float uSize;
    void main() {
      vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
      gl_PointSize = uSize * (1.0 / -mvPosition.z);
      gl_Position = projectionMatrix * mvPosition;
    }
  `,
  fragmentShader: /* glsl */`
    uniform vec3 uColor;
    uniform float uOpacity;
    void main() {
      vec2 c = gl_PointCoord * 2.0 - 1.0;
      float r = dot(c, c);
      if (r > 1.0) discard;
      float alpha = uOpacity * smoothstep(1.0, 0.35, r);
      gl_FragColor = vec4(uColor, alpha);
    }
  `,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  toneMapped: false,
})
const starField = new THREE.Points(starGeo, starMat)
scene.add(starField)

// Warp / shooting-star streaks for travel feel
const shootingStars = []
for (let i = 0; i < 10; i++) {
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0, -3.5, 0, 0]), 3))
  const line = new THREE.Line(
    geo,
    new THREE.LineBasicMaterial({ color: 0xaaffff, transparent: true, opacity: 0 }),
  )
  line.userData = {
    active: false,
    timer: Math.random() * 120,
    speed: 1.1 + Math.random() * 1.4,
  }
  scene.add(line)
  shootingStars.push(line)
}

let mouseX = 0
let mouseY = 0
let targetRotX = 0
let targetRotY = 0
let targetPosX = 0
let targetPosY = 0
let journeyProgress = 0
let parallaxScale = 1
let lastScrollY = scrollY
let warpBoost = 0

const flightWaypoints = [
  { pos: new THREE.Vector3(-3, 0, 30), look: new THREE.Vector3(-8, 2, 18) },
  { pos: new THREE.Vector3(-8, 2, 28), look: new THREE.Vector3(-11, 4, 22) },
  { pos: new THREE.Vector3(10, 3, 62), look: new THREE.Vector3(18, 5, 50) },
  { pos: new THREE.Vector3(-12, 4, 72), look: new THREE.Vector3(-20, 8, 60) },
  { pos: new THREE.Vector3(8, -1, 55), look: new THREE.Vector3(14, 0, 43) },
  { pos: new THREE.Vector3(-6, -2, 44), look: new THREE.Vector3(-14, -1, 32) },
  { pos: new THREE.Vector3(2, 0, 22), look: new THREE.Vector3(12, -3, 8) },
]

const camPos = camera.position.clone()
const camLook = flightWaypoints[0].look.clone()
const lookTarget = new THREE.Vector3()

const yearRail = document.querySelector('.year-rail')
const yearRailFill = document.getElementById('yearRailFill')
const flightHud = document.getElementById('flightHud')
const hudYear = document.getElementById('hudYear')
const hudThrottle = document.getElementById('hudThrottle')
const yearMarkers = [...document.querySelectorAll('.year-marker')]
const stations = [...document.querySelectorAll('.station, #frontier')]

function lerpVec(a, b, t, out) {
  out.x = a.x + (b.x - a.x) * t
  out.y = a.y + (b.y - a.y) * t
  out.z = a.z + (b.z - a.z) * t
  return out
}

function sampleFlight(progress, outPos, outLook) {
  const max = flightWaypoints.length - 1
  const scaled = Math.min(Math.max(progress, 0), 1) * max
  const i = Math.min(Math.floor(scaled), max - 1)
  const localT = scaled - i
  const eased = localT * localT * (3 - 2 * localT)
  lerpVec(flightWaypoints[i].pos, flightWaypoints[i + 1].pos, eased, outPos)
  lerpVec(flightWaypoints[i].look, flightWaypoints[i + 1].look, eased, outLook)
}

const reduceMotion =
  matchMedia('(prefers-reduced-motion: reduce)').matches || matchMedia('(max-width: 768px)').matches

function getJourneyProgress() {
  const intro = document.getElementById('intro')
  const frontier = document.getElementById('frontier')
  if (!intro || !frontier) return 0
  const start = intro.offsetTop
  const end = frontier.offsetTop + frontier.offsetHeight * 0.35
  const view = scrollY + innerHeight * 0.35
  return Math.min(Math.max((view - start) / Math.max(end - start, 1), 0), 1)
}

function updateTimelineUi(progress) {
  if (yearRailFill) yearRailFill.style.height = `${Math.round(progress * 100)}%`

  const pastIntro = scrollY > innerHeight * 0.45
  yearRail?.classList.toggle('visible', pastIntro)
  flightHud?.classList.toggle('visible', pastIntro)

  let active = stations[0]
  let best = Infinity
  const focus = scrollY + innerHeight * 0.42
  stations.forEach((el) => {
    const mid = el.offsetTop + el.offsetHeight * 0.35
    const dist = Math.abs(mid - focus)
    if (dist < best) {
      best = dist
      active = el
    }
  })

  stations.forEach((el) => el.classList.toggle('is-active', el === active))
  yearMarkers.forEach((marker) => {
    marker.classList.toggle('active', marker.dataset.target === active.id)
  })

  if (hudYear && hudThrottle) {
    const nextYear = active.dataset.year || '2017'
    const nextLabel = active.dataset.label || 'Launch'
    if (hudYear.textContent !== nextYear) {
      hudYear.textContent = nextYear
      hudYear.animate(
        [
          { opacity: 0.25, transform: 'translateY(8px)' },
          { opacity: 1, transform: 'translateY(0)' },
        ],
        { duration: 420, easing: 'ease-out' },
      )
    }
    hudThrottle.textContent = nextLabel
  }
}

function moveCamera() {
  const delta = Math.abs(scrollY - lastScrollY)
  lastScrollY = scrollY
  warpBoost = Math.min(warpBoost + delta * 0.01, 1.8)

  journeyProgress = getJourneyProgress()
  parallaxScale = reduceMotion ? 0.25 : 1 - journeyProgress * 0.7
  sampleFlight(journeyProgress, camPos, camLook)
  if (reduceMotion) {
    camPos.lerpVectors(flightWaypoints[0].pos, camPos, 0.55)
    camLook.lerpVectors(flightWaypoints[0].look, camLook, 0.55)
  }
  camera.position.lerp(camPos, 0.12)
  lookTarget.lerp(camLook, 0.12)
  camera.lookAt(lookTarget)
  updateTimelineUi(journeyProgress)
}

addEventListener('scroll', moveCamera, { passive: true })
addEventListener('mousemove', (e) => {
  mouseX = (e.clientX / innerWidth) * 2 - 1
  mouseY = (e.clientY / innerHeight) * 2 - 1
})
yearMarkers.forEach((marker) => {
  marker.addEventListener('click', () => {
    const target = document.getElementById(marker.dataset.target)
    target?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  })
})
moveCamera()

const clock = new THREE.Clock()
;(function animate() {
  requestAnimationFrame(animate)
  const dt = clock.getDelta()
  const t = clock.elapsedTime
  warpBoost = Math.max(warpBoost - dt * 1.4, 0)

  camera.position.lerp(camPos, 0.08)
  lookTarget.lerp(camLook, 0.08)
  camera.lookAt(lookTarget)

  const pAmp = parallaxScale
  targetRotY += (mouseX * 0.28 * pAmp - targetRotY) * 0.1
  targetRotX += (-mouseY * 0.14 * pAmp - targetRotX) * 0.1
  targetPosX += (mouseX * 2.6 * pAmp - targetPosX) * 0.08
  targetPosY += (-mouseY * 1.8 * pAmp - targetPosY) * 0.08

  scene.rotation.y = targetRotY
  scene.rotation.x = targetRotX

  heroPlanet.position.x = 12 - targetPosX * 0.8
  heroPlanet.position.y = -4 + Math.sin(t * 0.25) * 0.6 + targetPosY * 0.5
  heroPlanet.rotation.y = t * 0.035
  heroAtmo.position.copy(heroPlanet.position)
  heroRing.position.copy(heroPlanet.position)
  heroRing.rotation.z = 0.15 + Math.sin(t * 0.3) * 0.03

  earth.position.x = -10 + targetPosX * 0.4
  earth.position.y = 6 - targetPosY * 0.3
  earth.rotation.y = t * 0.07
  atmo.position.copy(earth.position)

  heroMoons.forEach((m) => {
    const a = t * m.userData.speed + m.userData.offset
    const r = m.userData.radius
    m.position.x = heroPlanet.position.x + Math.cos(a) * r
    m.position.z = heroPlanet.position.z + Math.sin(a) * r * 0.4
    m.position.y = heroPlanet.position.y + Math.sin(a) * r * 0.2
  })

  moon.rotation.y = t * 0.05
  moon.position.y = -1 + Math.sin(t * 0.4) * 0.6 + targetPosY * 0.2
  moon.position.x = -14 + targetPosX * 0.3

  mars.rotation.y = t * 0.08
  mars.position.y = 5 + Math.sin(t * 0.3 + 1) * 1.2 + targetPosY * 0.15

  gasGiant.rotation.y = t * 0.03
  gasGiant.position.y = 8 + Math.sin(t * 0.2) * 1 + targetPosY * 0.1
  gasRing.position.copy(gasGiant.position)
  gasRing.rotation.z = t * 0.008

  icePlanet.rotation.y = t * 0.06
  icePlanet.position.y = -8 + Math.sin(t * 0.35 + 2) * 0.6

  bhGroup.rotation.y = t * 0.015
  accDisk.rotation.z = t * 0.1
  photonRing.rotation.z = t * 0.08
  starMat.uniforms.uOpacity.value = 0.72 + Math.sin(t * 1.4) * 0.18

  // Travel streaks intensify while scrolling through years
  shootingStars.forEach((line) => {
    const data = line.userData
    data.timer -= 1 + warpBoost * 4
    if (!data.active && data.timer <= 0) {
      data.active = true
      data.timer = 40 + Math.random() * 90
      line.position.set(
        THREE.MathUtils.randFloatSpread(60),
        THREE.MathUtils.randFloatSpread(40),
        camera.position.z - 8 - Math.random() * 40,
      )
      line.rotation.set(0, 0, -0.35 - Math.random() * 0.4)
      line.material.opacity = 0.15 + warpBoost * 0.45
    }
    if (data.active) {
      line.position.x -= data.speed * (1.4 + warpBoost * 2.5)
      line.position.z += data.speed * 0.35
      line.material.opacity *= 0.965
      if (line.material.opacity < 0.03) {
        data.active = false
        line.material.opacity = 0
        data.timer = 20 + Math.random() * 80
      }
    }
  })

  renderer.render(scene, camera)
})()

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(innerWidth, innerHeight)
})

addEventListener('scroll', () => {
  document.getElementById('navbar').classList.toggle('scrolled', scrollY > 80)
})

const obs = new IntersectionObserver(
  (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add('visible') }),
  { threshold: 0.12, rootMargin: '0px 0px -80px 0px' },
)
document.querySelectorAll('.reveal').forEach((el) => obs.observe(el))
