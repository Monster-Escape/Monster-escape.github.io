import { atmosphere } from './routes.js'
import * as T from 'three'

// Night fog and cool skylight, independent of the viewing angle.
export function environment(scene, renderer) {
  scene.fog = new T.FogExp2(0x24405a, 0.0185)
  const sun = new T.DirectionalLight(0x7dbffd, 2.12)
  sun.target.position.set(0, 0, -8)
  sun.position.set(-8, 18, -17)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  sun.castShadow = true
  const shadow = sun.shadow
  const size = matchMedia('(pointer:coarse)').matches ? 768 : 1024
  shadow.mapSize.set(size, size)
  Object.assign(shadow.camera, {
    left: -16,
    right: 16,
    bottom: -16,
    top: 16,
    near: 0.1,
    far: 52,
  })
  shadow.camera.updateProjectionMatrix()
  shadow.normalBias = 0.021
  shadow.bias = -0.00025
  shadow.radius = 2
  const ambient = new T.HemisphereLight(0x9dcfff, 0x7a738a, 0.54)
  scene.add(sun, sun.target, ambient)
  const fill = new T.DirectionalLight(0xffceb2, 0.38)
  fill.position.set(3, 5, 7)
  scene.add(fill)
  const sky = new T.Mesh(
    new T.SphereGeometry(135, 32, 16),
    new T.ShaderMaterial({
      uniforms: {
        air: { value: 0 },
        sea: { value: 0 },
        day: { value: 0 },
        dusk: { value: 0 },
        clock: { value: 0 },
      },
      side: T.BackSide,
      depthWrite: false,
      vertexShader: `varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 dir;
    uniform float day,dusk,clock,air,sea;
    float hash(vec2 x){return fract(sin(dot(x,vec2(43.63,97.5)))*4258.7);}
    float noise(vec2 p){
      vec2 a=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
      return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),mix(hash(a+vec2(0,1)),hash(a+vec2(1)),f.x),f.y);
    }
    void main(){
      vec3 d=normalize(dir);
      vec3 c=mix(vec3(.028,.076,.134),vec3(.002,.006,.018),smoothstep(.03,.39,d.y));
      float r=distance(d,normalize(vec3(-.27,.22,-1.)));
      c+=vec3(.13,.18,.21)*(.07/(r+.02)+1.-smoothstep(.032,.036,r));
      vec3 blue=mix(vec3(.86,.86,.82),vec3(.055,.31,.64),smoothstep(.0,.41,d.y));
      c=mix(c,blue,day);
      c+=vec3(.79,.223,.037)*dusk*(1.-smoothstep(.0,.43,d.y));
      vec2 uv=d.xz*1.8/max(.06,d.y)+vec2(clock*.054,0.);
      float clouds=noise(uv)*.54+noise(uv*2.4)*.33+noise(uv*5.)*.13;
      c=mix(c,vec3(.058+.88*day),smoothstep(.44,.74,clouds)*.64);
      
      if(air>0.){
        vec2 p=d.xz*2.2/max(.08,-d.y)+vec2(0.,clock*1.3);
        float wisps=noise(p)*.5+noise(p*2.3)*.32+noise(p*5.)*.18;
        vec3 bank=mix(vec3(.18,.44,.76),vec3(1.,.98,.94),smoothstep(.21,.68,wisps));
        c=mix(c,vec3(.43,.72,.95),air*(1.-smoothstep(.0,.24,abs(d.y))));
        c=mix(c,bank,air*(1.-smoothstep(-.28,.01,d.y)));
      }
      if(sea>0.){
        float x=atan(d.x,-d.z)*14.+clock*.22;
        float rays=noise(vec2(x,clock*.19))*.6+noise(vec2(x*4.,clock*.27))*.4;
        vec3 water=mix(vec3(.001,.032,.12),vec3(.005,.51,.66),smoothstep(-.48,.36,d.y));
        water+=vec3(.18,.5,.42)*rays*rays*smoothstep(-.44,.26,d.y);
        c=mix(c,water,sea);
      }
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,
    }),
  )
  scene.add(sky)
  // Distant silhouettes extend beyond the moving street.
  const geo = new T.BoxGeometry(),
    mat = new T.MeshBasicMaterial({ color: 0x7589ad })
  const skyline = new T.InstancedMesh(geo, mat, 58),
    m = new T.Matrix4()
  for (let i = 0; i < 58; i++) {
    const height = 6 + ((i * 23) % 17),
      x = (i - 29) * 1.9
    m.makeScale(2.7, height, 3).setPosition(x, height / 2, -78 - (i % 4) * 5)
    skyline.setMatrixAt(i, m)
  }
  // Procedural window bands on the distant office towers.
  const windows = canvasMap(128, 256, (c, w, h) => {
    c.fillStyle = '#728aa4'
    c.fillRect(0, 0, w, h)
    for (let y = 3; y < h; y += 9)
      for (let x = 2; x < w; x += 13) {
        c.fillStyle = (x * 23 + y * 7) % 11 < 2 ? '#ffdfaa' : '#354964'
        c.fillRect(x, y, 10, 6)
      }
  })
  mat.color.set(0xffffff)
  mat.map = windows
  scene.add(skyline)
  const rim = new T.PointLight(0xff541e, 51, 12, 2)
  rim.position.set(-2, 2.9, -4.65)
  scene.add(rim)
  const lamp = new T.PointLight(0x92daff, 23, 9, 2)
  lamp.position.set(2.8, 3.6, 2.5)
  scene.add(lamp)
  const frontLight = new T.PointLight(0xffd6b1, 0, 6)
  scene.add(frontLight)
  const rainGeometry = new T.BufferGeometry(),
    drops = []
  for (let i = 0; i < 1150; i++) {
    const x = Math.random() * 20 - 10,
      y = Math.random() * 20 - 4,
      z = 6 - Math.random() * 32
    drops.push(x, y, z, x + 0.022, y + 0.09 + Math.random() * 0.14, z - 0.045)
  }
  rainGeometry.setAttribute('position', new T.Float32BufferAttribute(drops, 3))
  const rain = new T.LineSegments(
    rainGeometry,
    new T.LineBasicMaterial({
      color: 0xabc8e1,
      transparent: true,
      opacity: 0.21,
      depthWrite: false,
    }),
  )
  scene.add(rain)
  const dark = new T.Color(0x213954),
    blue = new T.Color(0xc0d7e6),
    warm = new T.Color(0xff9960)
  const moon = new T.Color(0x7dbffd),
    light = new T.Color(0xfff3cd)
  const uniforms = sky.material.uniforms
  const ocean = new T.Color(0x036083),
    haze = new T.Color(0xb3dbf8)
  return (time, menu, frontView, distance = 0) => {
    const { air, sea } = atmosphere(distance)
    uniforms.air.value = air
    uniforms.sea.value = sea
    skyline.visible = air + sea < 0.45
    frontLight.position.set(-0.55, 3.37, frontView ? -2.8 : 2.8)
    frontLight.intensity = menu || frontView ? 11 : 0
    const cycle = climate(time),
      day = cycle.day + (1 - cycle.day) * (0.83 * air + 0.53 * sea),
      dusk = cycle.dusk * (1 - air - sea),
      storm = cycle.storm * (1 - air - sea)
    uniforms.day.value = day
    uniforms.dusk.value = dusk
    uniforms.clock.value = time
    scene.fog.color
      .copy(dark)
      .lerp(blue, day)
      .lerp(warm, dusk * 0.51)
      .lerp(haze, air)
      .lerp(ocean, sea)
    scene.fog.density = 0.013 + 0.006 * storm + 0.009 * sea
    sun.color
      .copy(moon)
      .lerp(light, day)
      .lerp(warm, dusk * 0.77)
      .lerp(haze, sea)
    sun.position.x = -9 + 12 * Math.sin(time * 0.109)
    sun.intensity = 2 + 1.4 * day
    ambient.intensity = 0.58 + day * 1.38
    fill.intensity = 0.4 + day * 0.51
    rain.visible = storm > 0.03
    rain.material.opacity = 0.24 * storm
    rain.position.y = -((time * 12) % 7)
    rim.intensity = (menu ? 88 : 35) * (1 - 0.74 * day)
    lamp.intensity = 29 - 20 * day
  }
}
export function climate(time) {
  const phase = Math.cos((time * 2 * Math.PI) / 52)
  const day = T.MathUtils.smoothstep(-phase, -0.77, 0.77)
  return {
    day,
    dusk: 4 * day * (1 - day),
    storm: T.MathUtils.smoothstep(phase, -0.28, 0.79),
  }
}
export function canvasMap(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'), w, h)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  return map
}
let glow
export function halo(color, size) {
  glow ??= canvasMap(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (const [r, a] of [
      [0, 1],
      [0.12, 0.72],
      [0.35, 0.21],
      [0.65, 0.06],
      [1, 0],
    ])
      g.addColorStop(r, 'rgba(255,255,255,' + a + ')')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  const sprite = new T.Sprite(
    new T.SpriteMaterial({
      map: glow,
      color,
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    }),
  )
  sprite.scale.setScalar(size)
  return sprite
}
export function contact() {
  const mesh = new T.Mesh(
    new T.PlaneGeometry(1.86, 1.14),
    new T.MeshBasicMaterial({
      map: canvasMap(128, 128, (c) => {
        const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
        g.addColorStop(0, '#0a0816cb')
        g.addColorStop(0.52, '#10092170')
        g.addColorStop(1, '#10082000')
        c.fillStyle = g
        c.fillRect(0, 0, 128, 128)
      }),
      transparent: true,
      depthWrite: false,
    }),
  )
  mesh.rotation.x = -Math.PI / 2
  return mesh
}
