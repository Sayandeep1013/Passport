// Batch the curved sheet into a triangle strip and shade the print in the
// fragment shader. A second pass combines the three moving shadow masks.
function createRenderer(target){
  const gl=target.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,failIfMajorPerformanceCaveat:true})
  if(!gl)return null
  const info=gl.getExtension('WEBGL_debug_renderer_info')
  if(info&&/swiftshader|llvmpipe|software rasterizer|microsoft basic render/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)))return null
  function program(vertex,fragment){
    const p=gl.createProgram()
    for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(type)
      gl.shaderSource(shader,'#version 300 es\nprecision highp float;\n'+source)
      gl.compileShader(shader)
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
      gl.attachShader(p,shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(p)
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
    const u={}
    for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
      const name=gl.getActiveUniform(p,i).name
      u[name]=gl.getUniformLocation(p,name)
    }
    return {p,u}
  }
  const quad=`
    out vec2 uv;
    void main(){
      uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);
      gl_Position=vec4(uv*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
    }`
  const base=program(quad,`
    in vec2 uv;
    out vec4 color;
    uniform sampler2D scene,foil;
    uniform vec4 frame;
    uniform vec2 tilt;
    uniform float cover,lightX,spot,edge,lift;
    void main(){
      vec3 rgb=texture(scene,uv).rgb;
      vec2 xy=(uv-frame.xy)*frame.zw;
      xy=(xy-tilt*xy.yx)/(1.-tilt.x*tilt.y)+vec2(0.,420.);
      if(cover>0.){
        float r=xy.x<300.?6.:33.;
        vec2 c=clamp(xy,vec2(r),vec2(600.,840.)-r);
        if(distance(xy,c)<=r){
          vec2 d=vec2(434.,267.);
          float a=dot(xy-vec2(lightX-264.,270.),d)/dot(d,d);
          float v=max(0.,1.-abs(a*2.-1.));
          rgb+= (1.-rgb)*v*.149*vec3(.804,.902,.988);
          vec2 f=vec2(255.,88.);
          float b=dot(xy-vec2(spot-130.,380.),f)/dot(f,f);
          vec3 tint=mix(vec3(.145),vec3(1.,.984,.91),max(0.,1.-abs(2.*b-1.)));
          rgb+=(1.-rgb)*.5*tint*texture(foil,xy/vec2(600.,840.)).a;
        }
      }
      if(lift>0.){
        vec2 p=xy-vec2(edge*.5,420.);
        vec2 size=vec2(abs(edge)*.5+1.,420.);
        vec2 delta=abs(p-vec2(0.,25.*lift))-size;
        float blur=18.+80.*lift;
        float occlusion=smoothstep(-blur,blur,-max(delta.x,delta.y));
        rgb=mix(rgb,vec3(.102,.063,.039),.147*lift*lift*occlusion);
        float shadow=1.-smoothstep(-1.,1.,length(max(abs(p)-size+12.,0.))-12.);
        rgb=mix(rgb,vec3(.118,.075,.047),.32*lift*shadow);
      }
      color=vec4(rgb,1.);
    }`)
  const page=program(`
    layout(location=0) in vec4 point;
    layout(location=1) in float shade;
    out vec2 uv;
    out float tint;
    uniform vec4 frame;
    uniform vec2 tilt;
    void main(){
      vec2 xy=point.xy+point.yx*tilt;
      vec2 screen=frame.xy+xy/frame.zw;
      gl_Position=vec4(screen*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
      uv=point.zw;tint=shade;
    }`,`
    in vec2 uv;
    in float tint;
    uniform sampler2D paper;
    out vec4 color;
    void main(){
      vec4 printColor=texture(paper,uv);
      color=vec4(mix(printColor.rgb,vec3(.071,.051,.11)*printColor.a,tint),printColor.a);
    }`)
  const lightPass=program(quad,`
    in vec2 uv;
    out vec4 color;
    uniform sampler2D a,b,c;
    uniform mat3 A,B,C;
    vec3 mask(sampler2D m,mat3 transform,float strength){
      vec2 pos=(transform*vec3(uv,1.)).xy;
      vec4 sampleColor=texture(m,pos);
      return vec3(1.)-strength*(sampleColor.a-sampleColor.rgb);
    }
    void main(){
      color=vec4(mask(a,A,.43)*mask(b,B,.29)*mask(c,C,.29),1.);
    }`)
  const buffer=gl.createBuffer(), vertices=new Float32Array(10*2048)
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  gl.bufferData(gl.ARRAY_BUFFER,vertices.byteLength,gl.DYNAMIC_DRAW)
  gl.vertexAttribPointer(0,4,gl.FLOAT,false,20,0)
  gl.vertexAttribPointer(1,1,gl.FLOAT,false,20,16)
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true)
  // Retain the mat, foil, light masks and at most two page faces.
  const textures=Array.from({length:7},()=>gl.createTexture()),images=[]
  function bind(unit,img,dirty=false){
    gl.activeTexture(gl.TEXTURE0+unit)
    gl.bindTexture(gl.TEXTURE_2D,textures[unit])
    if(images[unit]===img&&!dirty)return
    if(!images[unit]){
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
    }
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img)
    images[unit]=img
  }
  function use({p,u}){
    gl.useProgram(p)
    gl.uniform4f(u.frame,spine/width,.5,width/s,height/s)
    gl.uniform2f(u.tilt,px*.009,py*.005)
  }
  function drawPage(index,cols){
    use(page)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)
    gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1)
    let start=0
    while(start<cols.length-1){
      const front=cols[start+1].x>cols[start].x
      let stop=start+1
      while(stop<cols.length-1&&(cols[stop+1].x>cols[stop].x)===front)stop++
      const unit=front?2:3
      bind(unit,front?(index===2?wallPrint:printedPage(index*2)):printedPage(index*2+1))
      gl.uniform1i(page.u.paper,unit)
      let offset=0
      for(let j=start;j<=stop;j++){
        const {x,k,u,v}=cols[j],h=(H/2+pad)*k
        const tx=((front?u:W-u)+pad)/(W+pad*2)
        for(let row=0;row<=1;row++){
          vertices[offset++]=x;vertices[offset++]=row?h:-h
          vertices[offset++]=tx;vertices[offset++]=row;vertices[offset++]=v
        }
      }
      gl.bufferSubData(gl.ARRAY_BUFFER,0,vertices,0,offset)
      gl.drawArrays(gl.TRIANGLE_STRIP,0,offset/5)
      start=stop
    }
    gl.disableVertexAttribArray(0);gl.disableVertexAttribArray(1)
  }
  return function render(t,i,p,cover,changed){
    gl.viewport(0,0,target.width,target.height)
    gl.disable(gl.BLEND)
    use(base)
    bind(0,staticView.canvas,changed);bind(1,foilMask.canvas)
    gl.uniform1i(base.u.foil,1)
    gl.uniform1f(base.u.cover,Number(cover))
    gl.uniform1f(base.u.lightX,300+260*sin(t*.81)+px*220)
    gl.uniform1f(base.u.spot,210+265*sin(t*.94)+px*350)
    gl.uniform1f(base.u.lift,sin(p*PI))
    gl.uniform1f(base.u.edge,W*cos(PI*p)+sin(p*PI)*142)
    gl.drawArrays(gl.TRIANGLES,0,3)
    if(p>0)drawPage(i,projectSheet(i,p))
    gl.useProgram(lightPass.p)
    canopies.forEach((canvas,j)=>{
      const {x,y,w,h,a}=shadowTransform(j,t)
      const c=cos(a),d=sin(a)
      bind(4+j,canvas)
      gl.uniform1i(lightPass.u['abc'[j]],4+j)
      gl.uniformMatrix3fv(lightPass.u['ABC'[j]],false,[
        width*c/w,-width*d/h,0,height*d/w,height*c/h,0,
        .5-(x*c+y*d)/w,.5+(x*d-y*c)/h,1
      ])
    })
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ZERO,gl.SRC_COLOR)
    gl.drawArrays(gl.TRIANGLES,0,3)
  }
}
