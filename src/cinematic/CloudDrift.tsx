import { useEffect, useRef, type RefObject } from "react";
import styles from "./CinematicHome.module.css";

const vertex = `#version 300 es
void main() {
  vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;

const shared = `#version 300 es
precision highp float;
uniform sampler2D frame;
uniform float time;
uniform float cloudTime;
uniform float strength;
out vec4 color;

// Coordinates are local to each window crop, measured from the top left.
vec2 swirl(vec2 p, vec2 center, float radius, float angle) {
  // Project the storm into the tilted, foreshortened plane of the planet.
  mat2 tilt = mat2(0.936, 0.352, -0.352, 0.936);
  vec2 scale = vec2(radius, radius * 0.32);
  vec2 q = tilt * (p - center) / scale;
  float a = angle * exp(-dot(q,q));
  vec2 offset = mat2(cos(a)-1.0, sin(a), -sin(a), cos(a)-1.0) * q;
  return transpose(tilt) * (offset * scale);
}

// Keep the same period and travel, but spend less time near each reversal.
float roll(float phase) {
  return asin(0.94 * sin(phase)) / asin(0.94);
}
`;

const portraitFragment = shared + `
void main() {
  // 660 x 420 crop of the 1080 x 1916 portrait video.
  vec2 p = vec2(gl_FragCoord.x, 420.0 - gl_FragCoord.y);
  float horizon = 280.0 - 0.57*p.x + 0.00031*p.x*p.x;
  float cloud = smoothstep(9.0, 48.0, p.y - horizon);

  // Feather into the original video before the sill, hand, shoulder and visor.
  float lower = 386.0 - 34.0*smoothstep(295.0, 370.0, p.x)
                      - 114.0*smoothstep(408.0, 535.0, p.x);
  float edge = min(min(p.x - 32.0, 646.0 - p.x), lower - p.y);
  float helmet = length((p - vec2(591,224)) / vec2(87,94));
  float mask = cloud * smoothstep(0.0, 35.0, edge) * smoothstep(1.0, 1.27, helmet);

  float t = time * 2.15;
  vec2 wind = vec2(1.0,-0.4) * (6.0*sin(0.16*t + p.y*0.006 - 1.3)
                             + 2.0*sin(0.23*t + p.x*0.012 + p.y*0.02));
  float spin = t * 1.2;
  // Stagger the storms so they don't all slow down together.
  wind += swirl(p, vec2(220,224), 115.0, 0.43*roll(0.16*spin));
  wind += swirl(p, vec2(387,277),  78.0,-0.36*roll(0.19*spin + 0.9));
  wind += swirl(p, vec2(574,117),  65.0, 0.30*roll(0.18*spin - 1.15));
  vec2 uv = (vec2(110,780) + p - mask*wind*strength) / vec2(1080,1916);
  color = vec4(texture(frame,uv).rgb * mask, mask);
}`;

const landscapeFragment = shared + `
uniform bool desktop;
void main() {
  vec2 p = vec2(gl_FragCoord.x, 480.0 - gl_FragCoord.y);
  float horizon = 444.0 - 0.503*p.x + 0.000146*p.x*p.x;
  float depth = p.y - horizon;
  float lower = 464.0 - 100.0*smoothstep(820.0,1070.0,p.x);
  float edge = min(min(p.x-60.0,1190.0-p.x), lower-p.y);
  float mask = smoothstep(0.0,34.0,edge);
  float cloud = smoothstep(12.0,62.0,depth);
  float t = cloudTime * 1.38;
  vec2 wind = vec2(1.0,-0.35) * (6.0*sin(0.145*t + p.y*0.004 - 1.1)
             + 2.5*sin(0.21*t + p.x*0.009 + p.y*0.018));
  // Space desktop reversals a third of a half-cycle apart so they never coincide.
  float phase = 0.20493*t;
  vec3 spin = desktop
    ? 1.43 * vec3(roll(phase), roll(phase + 1.0472), roll(phase - 1.0472))
    : vec3(sin(0.135*t), sin(0.162*t+0.4), sin(0.18*t-0.5));
  wind += swirl(p,vec2(477,310),145.0,0.165*spin.x);
  wind += swirl(p,vec2(647,253),112.0,-0.14*spin.y);
  wind += swirl(p,vec2(800,390),105.0,0.12*spin.z);
  vec2 uv = (vec2(120,240) + p - mask*cloud*wind*strength) / vec2(1916,1080);
  vec3 rgb = texture(frame,uv).rgb;

  // Confine the warm light to the existing sunrise along the limb.
  vec2 d = vec2((p.x-305.0-24.0*sin(time*0.16))/125.0, depth/23.0);
  float glow = exp(-dot(d,d)) * (0.055 + 0.04*sin(time*0.24-0.8));
  rgb += vec3(1.0,0.63,0.24) * glow;
  float alpha = mask * max(cloud,1.0-smoothstep(2.0,6.0,dot(d,d)));
  color = vec4(rgb*alpha,alpha);
}`;

function createRenderer(canvas: HTMLCanvasElement, video: HTMLVideoElement, strength: number, mobile: boolean) {
  const fragment = mobile ? portraitFragment : landscapeFragment;
  const gl = canvas.getContext("webgl2", { antialias: false, depth: false });
  if (!gl) return;
  const program = gl.createProgram();
  if (!program) return;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) { gl.deleteProgram(program); return; }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  gl.uniform1f(gl.getUniformLocation(program, "strength"), strength);
  if (!mobile) {
    gl.uniform1i(gl.getUniformLocation(program, "desktop"), matchMedia("(pointer: fine)").matches ? 1 : 0);
  }
  const time = gl.getUniformLocation(program, "time");
  const cloudTime = gl.getUniformLocation(program, "cloudTime");
  const texture = gl.createTexture();
  if (!texture) { gl.deleteProgram(program); return; }
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  // The camera is locked. Sample once so the wind can outlast the video loop.
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
  return {
    draw(seconds: number, cloudSeconds: number) {
      gl.uniform1f(time, seconds);
      if (cloudTime) gl.uniform1f(cloudTime, cloudSeconds);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
    },
  };
}

export default function CloudDrift({ video, mobile }: { video: RefObject<HTMLVideoElement | null>; mobile: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const surface = canvas.current;
    const player = video.current;
    const mode = new URLSearchParams(location.search).get("clouds");
    if (!surface || !player || mode === "off") return;
    const strength = mode === "normal" ? 1 : 1.3;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const landscapePhone = matchMedia("(orientation: landscape) and (pointer: coarse) and (max-height: 540px)");
    let renderer: ReturnType<typeof createRenderer>;
    let seconds = 0;
    let cloudSeconds = 0;
    let last = 0;
    let id = 0;

    function tick(now: number) {
      if (now - last >= 1000 / 24) {
        const elapsed = Math.min(now - last, 100) / 1000;
        seconds += elapsed;
        // Keep the sunrise on its original clock and avoid jumps on resize.
        cloudSeconds += elapsed * (landscapePhone.matches ? 1.2 : 1);
        renderer?.draw(seconds, cloudSeconds);
        last = now;
      }
      id = requestAnimationFrame(tick);
    }

    const sync = () => {
      cancelAnimationFrame(id);
      surface.hidden = motion.matches;
      if (motion.matches || document.hidden || player.paused || player.readyState < 2) return;
      renderer ??= createRenderer(surface, player, strength, mobile);
      if (!renderer) return;
      last = performance.now();
      renderer.draw(seconds, cloudSeconds);
      id = requestAnimationFrame(tick);
    };

    player.addEventListener("playing", sync);
    player.addEventListener("pause", sync);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      cancelAnimationFrame(id);
      player.removeEventListener("playing", sync);
      player.removeEventListener("pause", sync);
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      renderer?.dispose();
    };
  }, [video, mobile]);

  return <canvas ref={canvas} className={styles.atmosphere} width={mobile ? 660 : 1200} height={mobile ? 420 : 480} aria-hidden="true" />;
}
