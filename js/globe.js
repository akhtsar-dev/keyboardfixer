// كورة كيبورد فيكسر بتلف: كورة 3D مرسومة فوق الصورة الثابتة. لو المتصفح مايدعمش WebGL الصورة بتفضل زي ما هي
(() => {
  const canvas = document.getElementById("globe"), gl = canvas.getContext("webgl", {premultipliedAlpha: true, antialias: true});
  if (!gl) return;
  const VERTEX = "attribute vec2 p;varying vec2 v;void main(){v=p*1.02;gl_Position=vec4(p,0.,1.);}";
  const FRAGMENT = `precision highp float;varying vec2 v;uniform float spin,px;
const float PI=3.14159265,GAP=PI/6.;
// نور استوديو ثابت: مربعين فوق وشريط على كل جنب
float soft(vec2 p,vec2 c,vec2 s,float b){vec2 d=abs(p-c)-s;return 1.-smoothstep(-b,b,max(d.x,d.y));}
float light(vec3 r){
  float a=soft(r.xy,vec2(-.62,.52),vec2(.20,.26),.16)*.62+soft(r.xy,vec2(.55,.55),vec2(.24,.24),.18)*.50;
  a+=soft(r.xy,vec2(-.97,.02),vec2(.05,.42),.07)*.55+soft(r.xy,vec2(.97,.02),vec2(.05,.42),.07)*.55;
  return a+soft(r.xy,vec2(0.,-.85),vec2(.45,.06),.16)*.16;}
void main(){
  float d=dot(v,v),r=sqrt(d);float edge=1.-smoothstep(1.-px*1.5,1.,r);if(edge<=0.)discard;
  vec3 n=vec3(v,sqrt(max(0.,1.-d)));
  float t=.16;mat3 tilt=mat3(1.,0.,0.,0.,cos(t),sin(t),0.,-sin(t),cos(t));
  vec3 q=tilt*n;float lat=asin(clamp(q.y,-1.,1.)),lon=atan(q.x,q.z)-spin;
  // المسافة لأقرب خط طول ولأقرب خط عرض (0 و30 و-30)
  float m=mod(lon+GAP*.5,GAP)-GAP*.5,dm=abs(m)*cos(lat);
  float l=lat-clamp(floor(lat/GAP+.5),-1.,1.)*GAP,dl=abs(l);
  float w=.018,e=min(dm,dl),aa=px*1.2/max(n.z,.25);
  float line=1.-smoothstep(w-aa,w+aa,e);
  // حواف البلاطات مايلة ناحية الخط فبتلمع
  vec3 east=normalize(vec3(cos(lon+spin),0.,-sin(lon+spin))),north=cross(q,east);
  float bevel=smoothstep(.085,w,e)*(1.-line);
  vec3 bent=dm<dl?east*-sign(m):north*-sign(l);
  vec3 nn=normalize(n+(bent*tilt)*bevel*.5);
  vec3 ref=reflect(vec3(0.,0.,-1.),nn);
  float fres=pow(1.-n.z,3.);
  float g=.06+.05*max(0.,nn.y*.6+nn.z*.4)+light(normalize(nn+vec3(0.,0.,.15)))*.66+max(0.,light(ref))*.10+fres*.10;
  vec3 tile=vec3(g*.98,g,g*1.04)*(1.-.45*bevel*(1.-nn.y*.6));
  float glow=exp(-max(0.,e-w)*42.)*.20;
  vec3 red=mix(vec3(.98,.27,.25),vec3(.62,.08,.09),smoothstep(.55,1.,r))*(.82+.35*n.y*.6+.18*n.z);
  vec3 c=mix(tile+vec3(.8,.12,.1)*glow,red,line);
  gl_FragColor=vec4(c*edge,edge);}`;
  const program = gl.createProgram();
  for (const [type, code] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(program, s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return console.warn(gl.getShaderInfoLog(s));
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  const spin = gl.getUniformLocation(program, "spin"), px = gl.getUniformLocation(program, "px");
  const TURN = 14000;                       // مدة اللفة الكاملة بالمللي ثانية
  let angle = 0, last = 0, frame = 0;
  const draw = () => {
    const size = Math.round(canvas.clientWidth * Math.min(devicePixelRatio || 1, 2));
    if (canvas.width !== size) { canvas.width = canvas.height = size; gl.viewport(0, 0, size, size); }
    gl.uniform1f(spin, angle); gl.uniform1f(px, 2 / size); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const tick = time => {
    angle = (angle + Math.min(time - last, 50) / TURN * Math.PI * 2) % (Math.PI * 2);
    last = time; draw(); frame = requestAnimationFrame(tick);
  };
  draw();
  canvas.addEventListener("webglcontextlost", () => { cancelAnimationFrame(frame); canvas.hidden = true; });
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return addEventListener("resize", draw);
  // بتلف بس وهي ظاهرة على الشاشة، عشان البطارية
  new IntersectionObserver(([x]) => {
    cancelAnimationFrame(frame);
    if (x.isIntersecting) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }).observe(canvas);
})();
