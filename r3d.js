(function(){
"use strict";
var T=window.THREE;
if(!T)return;
function canGL(){try{var c=document.createElement("canvas");return !!(window.WebGLRenderingContext&&(c.getContext("webgl")||c.getContext("experimental-webgl")));}catch(e){return false;}}
if(!canGL())return;
window.__r3dOK=true;
var REDUCE=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
var GREEN=0x76B900,PI=Math.PI,Q=PI/4,HALF=PI/2;
function css(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim();}
function isDark(){var c=css("--card")||"#fff";var m=c.match(/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i);if(!m)return false;return (parseInt(m[1],16)+parseInt(m[2],16)+parseInt(m[3],16))/3<110;}
function mat(c,o){var m=new T.MeshStandardMaterial({color:c,roughness:.5,metalness:.05});if(o)for(var k in o)m[k]=o[k];return m;}
function makeRenderer(canvas,shadows){var r=new T.WebGLRenderer({canvas:canvas,antialias:true,alpha:true});r.setPixelRatio(Math.min(2,window.devicePixelRatio||1));if(shadows){r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;}return r;}
function addLights(scene,shadow,span){var w=span||1;scene.add(new T.HemisphereLight(0xffffff,0x5b4a3a,.55));
  var s=new T.DirectionalLight(0xfff6ea,1.05);s.position.set(.9*w,1.9*w,.75*w);
  if(shadow){s.castShadow=true;s.shadow.mapSize.set(2048,2048);var c=s.shadow.camera;c.left=-w;c.right=w;c.top=w;c.bottom=-w;c.near=.1;c.far=6*w;s.shadow.bias=-.0003;s.shadow.normalBias=.002;}
  scene.add(s);var f=new T.DirectionalLight(0xdfe8ff,.3);f.position.set(-1.2*w,.9*w,.8*w);scene.add(f);
  var amb=new T.AmbientLight(0xffffff,.12);scene.add(amb);}
function visLoop(el,step){var run=false,vis=false,last=0;
  function fr(now){if(!run)return;var dt=Math.min(.05,(now-last)/1000);last=now;step(dt);requestAnimationFrame(fr);}
  function sync(){var want=vis&&!document.hidden&&!REDUCE;if(want&&!run){run=true;last=performance.now();requestAnimationFrame(fr);}else if(!want)run=false;}
  if("IntersectionObserver" in window)new IntersectionObserver(function(es){vis=es[0].isIntersecting;sync();},{threshold:.08}).observe(el);else{vis=true;sync();}
  document.addEventListener("visibilitychange",sync);return {sync:sync};}
function sizeTo(r,cam,canvas,aspect){var w=canvas.clientWidth||600,h=Math.round(w/aspect);r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();return {w:w,h:h};}
function proj(v,cam,W,H){var p=v.clone().project(cam);return [(p.x+1)/2*W,(1-p.y)/2*H];}
function ease(k){return k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;}
function easeOut(k){return 1-Math.pow(1-k,3);}
function fmtN(v,dec){var s=v.toFixed(dec),p=s.split(".");return p[0].replace(/\B(?=(\d{3})+(?!\d))/g,",")+(p[1]?"."+p[1]:"");}

var H0=.14,L1=.31,L2=.29,G=.11;
function solidMats(){return {link:mat(0xEFEFEF,{roughness:.4}),dark:mat(0x232323,{roughness:.45}),ring:mat(GREEN,{emissive:new T.Color(0x253a00)}),shadow:true};}
function glassMats(color,op,emis){var m=mat(color,{transparent:true,opacity:op,depthWrite:false});if(emis)m.emissive=new T.Color(emis);return {link:m,dark:m,ring:m,shadow:false,m:m};}
function makeArm(scene,base,M){
  function mesh(g,m,noShadow){var x=new T.Mesh(g,m);if(M.shadow&&!noShadow){x.castShadow=true;x.receiveShadow=true;}return x;}
  var root=new T.Group();root.position.copy(base);scene.add(root);
  var ped=mesh(new T.CylinderGeometry(.075,.085,.024,40),M.dark);ped.position.y=.012;root.add(ped);
  var yaw=new T.Group();root.add(yaw);
  var col=mesh(new T.CylinderGeometry(.038,.046,H0,36),M.link);col.position.y=H0/2;yaw.add(col);
  var sh=new T.Group();sh.position.y=H0;yaw.add(sh);
  var sj=mesh(new T.CylinderGeometry(.046,.046,.08,36),M.dark);sj.rotation.x=HALF;sh.add(sj);
  sh.add(mesh(new T.TorusGeometry(.047,.005,10,40),M.ring,true));
  var up=mesh(new T.BoxGeometry(L1,.05,.055),M.link);up.position.x=L1/2;sh.add(up);
  var el=new T.Group();el.position.x=L1;sh.add(el);
  var ej=mesh(new T.CylinderGeometry(.036,.036,.07,32),M.dark);ej.rotation.x=HALF;el.add(ej);
  el.add(mesh(new T.TorusGeometry(.037,.004,10,36),M.ring,true));
  var fo=mesh(new T.BoxGeometry(L2,.042,.046),M.link);fo.position.x=L2/2;el.add(fo);
  var wr=new T.Group();wr.position.x=L2;el.add(wr);
  var wj=mesh(new T.CylinderGeometry(.027,.027,.056,28),M.dark);wj.rotation.x=HALF;wr.add(wj);
  var palm=mesh(new T.BoxGeometry(.04,.032,.1),M.dark);palm.position.x=.03;wr.add(palm);
  var f1=mesh(new T.BoxGeometry(.06,.018,.012),M.dark),f2=mesh(new T.BoxGeometry(.06,.018,.012),M.dark);f1.position.x=f2.position.x=.08;wr.add(f1);wr.add(f2);
  var tip=new T.Group();tip.position.x=G;wr.add(tip);
  if(!M.shadow){ped.visible=false;col.visible=false;}
  return {root:root,yaw:yaw,sh:sh,el:el,wr:wr,palm:palm,f1:f1,f2:f2,tip:tip,ring:M.ring,base:base,M:M};
}
function ikPlane(rx,ry){var d=Math.hypot(rx,ry),dmax=L1+L2-.002,dmin=Math.abs(L1-L2)+.01;if(d>dmax){rx*=dmax/d;ry*=dmax/d;d=dmax;}if(d<dmin){rx*=dmin/d;ry*=dmin/d;d=dmin;}
  var c2=(d*d-L1*L1-L2*L2)/(2*L1*L2),q=Math.acos(Math.max(-1,Math.min(1,c2))),phi=Math.atan2(ry,rx),best=null;
  [q,-q].forEach(function(q2){var q1=phi-Math.atan2(L2*Math.sin(q2),L1+L2*Math.cos(q2)),ey=L1*Math.sin(q1);if(!best||ey>best.ey)best={q1:q1,q2:q2,ey:ey};});return best;}
function setPose(A,p){var b=A.base,dx=p.x-b.x,dz=p.z-b.z,r0=Math.hypot(dx,dz)||1e-6,gx=Math.sin(p.a),gy=-Math.cos(p.a);
  A.yaw.rotation.y=Math.atan2(-dz/r0,dx/r0);
  var s=ikPlane(r0-G*gx,(p.y-G*gy)-(b.y+H0));
  A.sh.rotation.z=s.q1;A.el.rotation.z=s.q2;A.wr.rotation.z=Math.atan2(gy,gx)-s.q1-s.q2;
  var h=p.w/2+.006;A.f1.position.z=h;A.f2.position.z=-h;A.palm.scale.z=Math.max(1,(p.w+.035)/.1);}
function P(x,y,z,a,w){return {x:x,y:y,z:z,a:a||0,w:(w==null?.09:w)};}
function cp(p){return {x:p.x,y:p.y,z:p.z,a:p.a,w:p.w};}
function lerpP(a,b,k){return {x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,z:a.z+(b.z-a.z)*k,a:a.a+(b.a-a.a)*k,w:a.w+(b.w-a.w)*k};}
function yawTo(base,x,z){return Math.atan2(-(z-base.z),x-base.x);}
function poseDist(a,b){return Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)+Math.abs(a.a-b.a)*.05+Math.abs(a.w-b.w);}
function table(scene,w,d){var top=mat(0x6E5644,{roughness:.7}),apron=mat(0x4A3A2E,{roughness:.8});
  var t=new T.Mesh(new T.BoxGeometry(w,.04,d),[apron,apron,top,apron,apron,apron]);t.position.y=-.02;t.receiveShadow=true;scene.add(t);
  var lip=new T.Mesh(new T.BoxGeometry(w,.005,.006),mat(GREEN,{emissive:new T.Color(0x1d2e00)}));lip.position.set(0,.0025,d/2-.003);scene.add(lip);return t;}
function box(parent,w,h,d,c,at,yaw){var m=new T.Mesh(new T.BoxGeometry(w,h,d),Array.isArray(c)?c:(c.isMaterial?c:mat(c)));m.castShadow=m.receiveShadow=true;m.position.copy(at);m.rotation.y=yaw||0;parent.add(m);return m;}

(function(){
  var wrap=document.getElementById("stage3d"),cv2=document.getElementById("arm"),ovl=document.getElementById("ov3d"),tline=document.querySelector(".stagecol .tline");
  if(!wrap||!cv2||!ovl)return;
  var c3=document.createElement("canvas"),R;
  try{R=makeRenderer(c3,true);}catch(e){return;}
  c3.className="arm3d";c3.setAttribute("role","img");c3.setAttribute("aria-label",cv2.getAttribute("aria-label")+" Move the pointer to turn the view.");
  wrap.insertBefore(c3,cv2);cv2.style.display="none";window.__arm3d=true;
  var lg=document.createElement("div");lg.className="stage-legend";
  lg.innerHTML='<span><i style="background:#E9E9E9;border:1.5px solid #222"></i>Arm</span><span><i style="background:rgba(160,170,180,.45)"></i>Motion trail</span><span><i style="background:rgba(118,185,0,.45)"></i>Dry-run plan</span>';
  wrap.parentNode.insertBefore(lg,wrap);
  var scene=new T.Scene(),cam=new T.PerspectiveCamera(30,760/400,.01,20),look=new T.Vector3(0,.09,-.04),W=760,H=400;
  addLights(scene,true,1.1);var tb=table(scene,2.2,1.5);tb.position.z=.05;
  var BASE={L:new T.Vector3(-.42,0,-.25),R:new T.Vector3(.42,0,-.25)};
  var ARM={L:makeArm(scene,BASE.L,solidMats()),R:makeArm(scene,BASE.R,solidMats())};
  var planM=glassMats(GREEN,0,0x2c4600),PLAN={L:makeArm(scene,BASE.L,planM),R:makeArm(scene,BASE.R,planM)};
  var NTR=4,TRAIL={L:[],R:[]};
  ["L","R"].forEach(function(k){for(var i=0;i<NTR;i++){var g=glassMats(0xA9B3BC,0);TRAIL[k].push(makeArm(scene,BASE[k],g));}});
  var HOME={L:P(-.30,.30,-.06),R:P(.30,.30,-.06)};

  var O={},objG=new T.Group();scene.add(objG);
  var capMat=mat(0x6B6B6B),capLit=mat(GREEN,{emissive:new T.Color(0x3a5c00)}),btnCap=null,btn={dy:0,count:0,latch:false};
  function clearObjs(){for(var k in O){if(O[k].parent)O[k].parent.remove(O[k]);}O={};btnCap=null;}
  function buildObjs(k){clearObjs();
    if(k==="carry"){O.B=box(objG,.09,.04,.09,0xBDBDBD,new T.Vector3(.02,.02,.05),yawTo(BASE.L,.02,.05));O.B.userData.lb="grey block";
      O.A=box(objG,.05,.05,.05,0x2E2E2E,new T.Vector3(-.2,.025,0),yawTo(BASE.L,-.2,0));O.A.userData.lb="dark block";}
    if(k==="press"){var g=new T.Group();g.position.set(.22,0,.08);objG.add(g);
      var b=new T.Mesh(new T.CylinderGeometry(.035,.038,.02,40),mat(0x9A9A9A));b.position.y=.01;b.castShadow=b.receiveShadow=true;g.add(b);
      btnCap=new T.Mesh(new T.CylinderGeometry(.022,.022,.015,40),capMat);btnCap.position.y=.0275;btnCap.castShadow=true;g.add(btnCap);O.btn=g;g.userData.lb="green button";}
    if(k==="stand"){var ring=new T.Mesh(new T.RingGeometry(.048,.054,64),mat(GREEN,{transparent:true,opacity:.75,side:T.DoubleSide}));ring.rotation.x=-HALF;ring.position.set(.18,.0015,.06);objG.add(ring);O.S=ring;ring.userData.lb="slot";
      var iv=mat(0xF4EFE3,{roughness:.35}),bk=mat(GREEN,{roughness:.4});
      O.T=box(objG,.09,.022,.065,[iv,iv,iv,bk,iv,iv],new T.Vector3(-.18,.011,.04),yawTo(BASE.L,-.18,.04)-HALF);O.T.userData.lb="tile";}
  }
  function attach(k,a){scene.updateMatrixWorld(true);ARM[a].tip.attach(O[k]);}
  function detach(k){scene.updateMatrixWorld(true);objG.attach(O[k]);}

  var gLine=new T.LineBasicMaterial({color:GREEN}),gFill=mat(GREEN,{transparent:true,opacity:.1,depthWrite:false});
  function makeLoc(){var g=new T.Group();g.add(new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1,1,1)),gLine));g.add(new T.Mesh(new T.BoxGeometry(1,1,1),gFill));g.visible=false;scene.add(g);return g;}
  var LOC=[makeLoc(),makeLoc()];
  var dotGeo=new T.SphereGeometry(.0058,10,10),dotMat=mat(GREEN,{emissive:new T.Color(0x3a5c00)});
  function makeDots(){var m=new T.InstancedMesh(dotGeo,dotMat,140);m.count=0;scene.add(m);return m;}
  var DOTS=[makeDots(),makeDots()];
  var halo=new T.Mesh(new T.TorusGeometry(.03,.0045,12,48),mat(GREEN,{emissive:new T.Color(0x3a5c00)}));halo.rotation.x=HALF;halo.visible=false;scene.add(halo);
  var labels=[];function lab(i){while(labels.length<=i){var d=document.createElement("div");d.className="l3";ovl.appendChild(d);labels.push(d);}return labels[i];}
  var bx=new T.Box3(),v3=new T.Vector3(),sz=new T.Vector3(),M4=new T.Matrix4();

  var SC={
    carry:{name:"carry",call:'carry("dark block", onto="grey block")',res:"ok · on the grey block",
      stages:[["locate","masks + depth → 3-D body"],["check","dry run: the path is reachable"],["grasp","closed; the test lift holds"],["place","set down on the support"],["verify","measured: on target"]],
      steps:[{d:1.2,call:1},
        {d:1.2,stage:0,ov:[{t:"loc",o:"A"},{t:"loc",o:"B",dl:.35}]},
        {d:1.4,stage:1,ov:[{t:"path",pts:[HOME.L,P(-.2,.2,0),P(-.2,.025,0),P(-.2,.22,0),P(.02,.22,.05),P(.02,.065,.05)],ghost:{L:P(.02,.065,.05,0,.05)}}]},
        {d:.7,stage:2,L:P(-.2,.2,0,0,.09),ov:[]},{d:.55,L:P(-.2,.025,0,0,.09)},
        {d:.3,L:P(-.2,.025,0,0,.05),end:function(){attach("A","L");}},{d:.55,L:P(-.2,.22,0,0,.05)},
        {d:.85,stage:3,L:P(.02,.22,.05,0,.05)},{d:.55,L:P(.02,.065,.05,0,.05)},
        {d:.3,L:P(.02,.065,.05,0,.09),at:function(){detach("A");}},{d:.45,L:P(.02,.2,.05,0,.09)},
        {d:1.0,stage:4,L:HOME.L,ov:[{t:"ok",o:"A",lb:"✓ on target"}]},{d:1.8,res:1}]},
    press:{name:"press",call:'press("green button", times=2)',res:"ok · pressed 2 times",
      stages:[["locate","button found"],["check","dry run: reachable"],["press","two strokes, each released"],["verify","count matches: 2"]],
      steps:[{d:1.2,call:1},
        {d:1.0,stage:0,ov:[{t:"loc",o:"btn"}]},
        {d:1.3,stage:1,ov:[{t:"path",pts:[HOME.R,P(.22,.18,.08),P(.22,.037,.08)],ghost:{R:P(.22,.037,.08,0,.012)}}]},
        {d:.65,stage:2,R:P(.22,.18,.08,0,.012),ov:[{t:"cnt"}]},{d:.4,R:P(.22,.028,.08,0,.012)},{d:.35,R:P(.22,.12,.08,0,.012)},
        {d:.4,R:P(.22,.028,.08,0,.012)},{d:.4,R:P(.22,.18,.08,0,.012)},
        {d:1.0,stage:3,R:HOME.R,ov:[{t:"cnt"},{t:"ok",o:"btn",lb:"✓ 2 presses"}]},{d:1.8,res:1}]},
    stand:{name:"stand_up",call:'stand_up("tile")',res:"ok · upright in the slot",
      stages:[["locate","tile and slot found"],["check","hand-over reachable for both arms"],["grasp","left hand holds the tile"],["hand-over","turned upright; right grip confirmed"],["place","set into the slot"],["verify","standing upright"]],
      steps:[{d:1.0,call:1},
        {d:1.1,stage:0,ov:[{t:"loc",o:"T"},{t:"loc",o:"S",dl:.35}]},
        {d:1.5,stage:1,ov:[{t:"path",pts:[HOME.L,P(-.18,.011,.04),P(0,.24,-.02)]},{t:"path",pts:[HOME.R,P(.1,.32,0),P(0,.255,-.02),P(.18,.0475,.06)],ghost:{L:P(0,.24,-.02,HALF,.09),R:P(0,.255,-.02,Q,.022)}}]},
        {d:.6,stage:2,L:P(-.18,.19,.04,0,.11),ov:[]},{d:.5,L:P(-.18,.011,.04,0,.11)},
        {d:.3,L:P(-.18,.011,.04,0,.09),end:function(){attach("T","L");}},{d:.5,L:P(-.18,.2,.04,0,.09)},
        {d:.9,stage:3,L:P(0,.24,-.02,HALF,.09)},{d:.7,R:P(.1,.32,0,Q,.06)},{d:.5,R:P(0,.255,-.02,Q,.06)},
        {d:.3,R:P(0,.255,-.02,Q,.022),end:function(){attach("T","R");}},
        {d:.35,L:P(0,.24,-.02,HALF,.12)},{d:.5,L:P(-.12,.24,-.08,HALF,.12)},
        {d:.85,stage:4,L:HOME.L,R:P(.18,.2,.06,Q,.022)},{d:.6,R:P(.18,.0475,.06,Q,.022)},
        {d:.3,R:P(.18,.0475,.06,Q,.06),at:function(){detach("T");}},{d:.45,R:P(.24,.2,.02,Q,.06)},
        {d:1.0,stage:5,R:HOME.R,ov:[{t:"ok",o:"T",lb:"✓ upright"}]},{d:1.8,res:1}]}
  };
  var ORDER=["carry","press","stand"],SEG={},GT=0;
  ORDER.forEach(function(k){var d=0;SC[k].steps.forEach(function(s){d+=s.d;});SEG[k]={start:GT,dur:d};GT+=d;});

  var pCode=document.getElementById("tp-code"),pSt=document.getElementById("tp-st"),pRes=document.getElementById("tp-res"),pN=document.getElementById("tp-n");
  var key="carry",sc0=null,si=-1,st=0,time=0,from={},ov=[],arms={L:cp(HOME.L),R:cp(HOME.R)},typedN=-1,T0=[];
  function panelInit(){T0=[];var acc=0;sc0.steps.forEach(function(x){T0.push(acc);acc+=x.d;});
    pCode.textContent="";typedN=-1;pRes.classList.remove("show");pRes.querySelector("code").textContent=sc0.res;
    pSt.innerHTML=sc0.stages.map(function(x){return '<li data-s="pending"><i></i><span class="nm">'+x[0]+'</span><span class="dd">'+x[1]+'</span></li>';}).join("");
    pN.textContent=(ORDER.indexOf(key)+1)+" / "+ORDER.length;
    document.querySelectorAll(".tp-tabs button").forEach(function(b){b.setAttribute("aria-pressed",b.getAttribute("data-k")===key?"true":"false");});}
  function panelStage(i){Array.prototype.forEach.call(pSt.children,function(li,j){li.setAttribute("data-s",j<i?"done":(j===i?"active":"pending"));});}

  var hist={L:[],R:[]},sampleT=0;
  function clearTrail(){hist={L:[],R:[]};}
  function sampleTrail(dt){sampleT+=dt;if(sampleT<.075)return;sampleT=0;
    ["L","R"].forEach(function(k){var h=hist[k],p=arms[k];if(!h.length||poseDist(h[h.length-1],p)>.035){h.push(cp(p));if(h.length>NTR)h.shift();}else if(h.length){h.shift();}});}

  function startScene(k){key=k;sc0=SC[k];buildObjs(k);arms={L:cp(HOME.L),R:cp(HOME.R)};setPose(ARM.L,arms.L);setPose(ARM.R,arms.R);
    ov=[];si=-1;st=0;btn={dy:0,count:0,latch:false};panelInit();nextStep();}
  function nextStep(){
    if(si>=0){var p=sc0.steps[si];if(p.L)arms.L=cp(p.L);if(p.R)arms.R=cp(p.R);setPose(ARM.L,arms.L);setPose(ARM.R,arms.R);if(p.call)pCode.textContent=sc0.call;if(p.end)p.end();}
    si++;
    if(si>=sc0.steps.length){startScene(ORDER[(ORDER.indexOf(key)+1)%ORDER.length]);return;}
    var c=sc0.steps[si];from={L:cp(arms.L),R:cp(arms.R)};
    if(c.stage!=null)panelStage(c.stage);
    if(c.ov){ov=c.ov.map(function(o){var x={};for(var q in o)x[q]=o[q];x.t0=time;
      if(x.t==="path"){var pts=x.pts,sm=[];for(var i=1;i<pts.length;i++){var a=pts[i-1],b=pts[i],n=Math.max(2,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z)/.02));for(var j=0;j<n;j++){var f=j/n;sm.push([a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f,a.z+(b.z-a.z)*f]);}}var l=pts[pts.length-1];sm.push([l.x,l.y,l.z]);x.sm=sm.slice(0,140);}
      return x;});}
    if(c.res){panelStage(99);pRes.classList.add("show");}
    if(c.at)c.at();
  }
  function update(dt){
    time+=dt;st+=dt;var c=sc0.steps[si],guard=0;
    while(c&&st>=c.d&&guard++<200){st-=c.d;var before=sc0;nextStep();if(sc0!==before)st=0;c=sc0.steps[si];}
    if(c){var k=ease(Math.min(1,st/c.d));if(c.L)arms.L=lerpP(from.L,c.L,k);if(c.R)arms.R=lerpP(from.R,c.R,k);
      if(c.call){var n=Math.round(sc0.call.length*Math.min(1,st/(c.d*.85)));if(n!==typedN){typedN=n;pCode.textContent=sc0.call.slice(0,n);}}}
    setPose(ARM.L,arms.L);setPose(ARM.R,arms.R);
    ARM.L.ring.emissiveIntensity=(c&&c.L)?2.4:1;ARM.R.ring.emissiveIntensity=(c&&c.R)?2.4:1;
    if(O.btn&&btnCap){scene.updateMatrixWorld(true);ARM.R.tip.getWorldPosition(v3);var near=Math.hypot(v3.x-.22,v3.z-.08)<.02,dy=near?Math.max(0,Math.min(.008,.037-v3.y)):0;
      btnCap.position.y=.0275-dy;if(dy>=.006&&!btn.latch){btn.latch=true;btn.count++;btnCap.material=capLit;}if(dy<.001)btn.latch=false;}
    sampleTrail(dt);
  }
  function globalT(){return SEG[key].start+(si<sc0.steps.length?T0[si]+st:SEG[key].dur);}

  var playing=true,sbFill={},sbThumb=null,sbRead=null,playBtn=null;
  if(tline){
    var segHTML="",tickHTML="",pps=Math.max(10,((tline.clientWidth||700)-90)/GT);
    ORDER.forEach(function(k){var s=SEG[k];segHTML+='<div class="sb-seg" style="flex:'+s.dur.toFixed(2)+' 1 0"><i data-k="'+k+'"></i></div>';
      tickHTML+='<span class="nm" style="left:'+(s.start/GT*100).toFixed(2)+'%">'+SC[k].name+'</span>';
      var first=Math.max(3,Math.ceil((SC[k].name.length*8.5+30)/pps/3)*3);
      for(var t=first;t<s.dur-1.2;t+=3){tickHTML+='<span style="left:'+((s.start+t)/GT*100).toFixed(2)+'%">'+t+' s</span>';}});
    tline.innerHTML='<div class="scrub"><div class="sb-read" id="sb-read"></div><button type="button" class="roundbtn" id="sb-play" aria-label="Pause the animation">❚❚</button>'+
      '<div class="sb-main" id="sb-main"><div class="sb-track">'+segHTML+'</div><b class="sb-thumb" id="sb-thumb"></b><div class="sb-ticks">'+tickHTML+'</div></div></div>';
    tline.querySelectorAll(".sb-seg i").forEach(function(i){sbFill[i.getAttribute("data-k")]=i;});
    sbThumb=document.getElementById("sb-thumb");sbRead=document.getElementById("sb-read");playBtn=document.getElementById("sb-play");
    playBtn.addEventListener("click",function(){playing=!playing;playBtn.textContent=playing?"❚❚":"▶";playBtn.setAttribute("aria-label",playing?"Pause the animation":"Play the animation");});
    var main=document.getElementById("sb-main"),dragging=false,pend=null;
    function fracAt(e){var tr=main.querySelector(".sb-track").getBoundingClientRect();return Math.max(0,Math.min(.9999,(e.clientX-tr.left)/tr.width));}
    function doSeek(){if(pend==null)return;seek(pend*GT);pend=null;}
    main.addEventListener("pointerdown",function(e){dragging=true;main.setPointerCapture&&main.setPointerCapture(e.pointerId);pend=fracAt(e);requestAnimationFrame(doSeek);});
    main.addEventListener("pointermove",function(e){if(!dragging)return;pend=fracAt(e);requestAnimationFrame(doSeek);});
    main.addEventListener("pointerup",function(){dragging=false;});
    main.addEventListener("pointercancel",function(){dragging=false;});
  }
  function paintScrub(){if(!sbThumb)return;var g=globalT();
    ORDER.forEach(function(k){var s=SEG[k],f=Math.max(0,Math.min(1,(g-s.start)/s.dur));sbFill[k].style.transform="scaleX("+f.toFixed(4)+")";});
    var segs=tline.querySelectorAll(".sb-seg"),tr=tline.querySelector(".sb-track").getBoundingClientRect(),mr=tline.querySelector(".sb-main").getBoundingClientRect(),i=ORDER.indexOf(key),sr=segs[i].getBoundingClientRect();
    var f2=Math.max(0,Math.min(1,(g-SEG[key].start)/SEG[key].dur));sbThumb.style.left=(sr.left-mr.left+sr.width*f2).toFixed(1)+"px";
    sbRead.innerHTML=SC[key].name+"<b>"+(g-SEG[key].start).toFixed(1)+" s</b>";}
  function seek(gt){var k=ORDER[0];ORDER.forEach(function(x){if(gt>=SEG[x].start)k=x;});startScene(k);var target=gt-SEG[k].start,n=0;
    while(n++<900&&(T0[si]+st)<target-1e-3&&si<sc0.steps.length){update(Math.min(1/30,target-(T0[si]+st)));if(sc0!==SC[k])break;}
    clearTrail();draw();}

  var az=0,el=0,tAz=0,tEl=0;
  c3.addEventListener("pointermove",function(e){var r=c3.getBoundingClientRect();tAz=((e.clientX-r.left)/r.width-.5)*.9;tEl=((e.clientY-r.top)/r.height-.5)*.25;});
  c3.addEventListener("pointerleave",function(){tAz=0;tEl=0;});
  function size(){var s=sizeTo(R,cam,c3,760/400);W=s.w;H=s.h;}
  function draw(){
    az+=(tAz-az)*.06;el+=(tEl-el)*.06;var a=(REDUCE?0:.3*Math.sin(time*.13))+az,e=.62+el,Rr=1.85;
    cam.position.set(look.x+Rr*Math.sin(a)*Math.cos(e),look.y+Rr*Math.sin(e),look.z+Rr*Math.cos(a)*Math.cos(e));cam.lookAt(look);
    scene.updateMatrixWorld(true);
    var li=0,locI=0,dotI=0;LOC.forEach(function(g){g.visible=false;});DOTS.forEach(function(d){d.count=0;});halo.visible=false;
    PLAN.L.root.visible=PLAN.R.root.visible=false;planM.m.opacity=0;
    ["L","R"].forEach(function(k){var h=hist[k];TRAIL[k].forEach(function(A,i){var j=h.length-1-i-1;if(j<0||REDUCE){A.root.visible=false;return;}
      if(poseDist(h[j],arms[k])<.03){A.root.visible=false;return;}A.root.visible=true;setPose(A,h[j]);A.M.m.opacity=Math.max(0,.17-i*.04);});});
    ov.forEach(function(o){var t0=time-o.t0;
      if(o.t==="loc"){var t=t0-(o.dl||0);if(t<0||!O[o.o])return;var g=LOC[locI++];if(!g)return;bx.setFromObject(O[o.o]);bx.getCenter(v3);bx.getSize(sz);
        var s=1.25+.5*Math.max(0,1-t/.45)+.04*Math.sin(time*6);g.position.copy(v3);g.scale.set(Math.max(sz.x,.03)*s,Math.max(sz.y,.02)*s,Math.max(sz.z,.03)*s);g.visible=true;
        var pp=proj(new T.Vector3(v3.x,bx.max.y+.05,v3.z),cam,W,H),L=lab(li++);L.textContent=O[o.o].userData.lb||"";L.className="l3";L.style.opacity=Math.min(1,t/.3);L.style.transform="translate("+pp[0].toFixed(1)+"px,"+pp[1].toFixed(1)+"px) translate(-50%,-100%)";}
      else if(o.t==="path"){var d=DOTS[dotI++];if(!d)return;var k=ease(Math.min(1,t0/1.0)),n=Math.round(o.sm.length*k);
        if(o.mesh!==d){o.sm.forEach(function(q,i){M4.makeTranslation(q[0],q[1],q[2]);d.setMatrixAt(i,M4);});d.instanceMatrix.needsUpdate=true;o.mesh=d;}
        d.count=n;
        if(o.ghost&&k>.45){planM.m.opacity=.3*Math.min(1,(k-.45)/.4);for(var aa in o.ghost){setPose(PLAN[aa],o.ghost[aa]);PLAN[aa].root.visible=true;}}
        if(k>=1){var lq=o.sm[o.sm.length-1],pp2=proj(new T.Vector3(lq[0],lq[1]+.06,lq[2]),cam,W,H),L2=lab(li++);L2.textContent="dry run ✓";L2.className="l3";L2.style.opacity=1;L2.style.transform="translate("+pp2[0].toFixed(1)+"px,"+pp2[1].toFixed(1)+"px) translate(-50%,-100%)";}}
      else if(o.t==="ok"){if(!O[o.o])return;bx.setFromObject(O[o.o]);var k2=Math.min(1,t0/.45);bx.getCenter(v3);
        halo.position.set(v3.x,bx.max.y+.035+.006*Math.sin(time*3),v3.z);halo.scale.setScalar(Math.max(.001,easeOut(k2)));halo.rotation.z=time*1.5;halo.visible=true;
        var pp3=proj(new T.Vector3(v3.x,bx.max.y+.09,v3.z),cam,W,H),L3=lab(li++);L3.textContent=o.lb;L3.className="l3";L3.style.opacity=k2;L3.style.transform="translate("+pp3[0].toFixed(1)+"px,"+pp3[1].toFixed(1)+"px) translate(-50%,-100%)";}
      else if(o.t==="cnt"){if(!btn.count||!O.btn)return;var pp4=proj(new T.Vector3(.16,.07,.08),cam,W,H),L4=lab(li++);L4.textContent=String(btn.count);L4.className="l3 num";L4.style.opacity=1;L4.style.transform="translate("+pp4[0].toFixed(1)+"px,"+pp4[1].toFixed(1)+"px) translate(-50%,-100%)";}
    });
    for(var i=li;i<labels.length;i++)labels[i].style.opacity=0;
    R.render(scene,cam);paintScrub();
  }
  size();
  startScene("carry");
  if(REDUCE){update(9.0);draw();}else{update(5.2);draw();}
  document.querySelectorAll(".tp-tabs button").forEach(function(b){b.addEventListener("click",function(){seek(SEG[b.getAttribute("data-k")].start);});});
  visLoop(c3,function(dt){if(playing)update(dt);else time+=dt;draw();});
  var rt;window.addEventListener("resize",function(){clearTimeout(rt);rt=setTimeout(function(){size();draw();},120);});
})();

(function(){
  var cv=document.getElementById("succgrid"),tip=document.getElementById("gc-tip"),ovl=document.getElementById("gc-ov");if(!cv)return;
  var R;try{R=makeRenderer(cv,false);}catch(e){return;}
  var ROWS=[["Align blocks",0,6,8,8],["Classify objects by language",0,0,4,8],["Pick from conveyor by image",0,1,2,0],["Solve equation",0,5,7,10],["Stack blocks by language",0,2,7,10],["Store tools in toolbox",0,0,0,0],
    ["Arrange largest number",1,0,7,10],["Hang mugs",1,0,0,0],["Make toast",1,0,0,0],["Pack objects into box",1,0,0,0],["Sort nesting dolls by size",1,1,5,3],["Stack blocks",1,3,9,10],["Stack bowls",1,2,4,9],
    ["Arrange largest number (random)",2,0,7,6],["Hang mugs (random)",2,0,0,0],["Make toast (random)",2,0,0,0],["Pack objects into box (random)",2,0,0,0],["Sort nesting dolls (random)",2,0,2,1],["Stack blocks (random)",2,0,9,10],["Stack bowls (random)",2,4,8,8],
    ["Build tower",3,0,2,0],["Fasten screws",3,0,1,1],["Insert tubes",3,0,1,1],["Play xylophone",3,0,1,6],["Pour balls into vase",3,0,6,7],
    ["Classify objects",4,0,6,6],["Make kong",4,0,0,10],["Organize table",4,0,3,1],["Play stacking toy",4,0,0,0],["Play tic tac toe",4,0,3,10],
    ["Imitate sorting sequence",5,0,9,8],["Match and pick from conveyor",5,0,9,8],["Press by number",5,0,5,7],["Swap blocks",5,7,6,10]];
  var GN=["Open","Generalization","Random","Precision","Long-horizon","Memory"],SYS=["Opus 5.5 without a harness","Opus 5.5 + Harness Pre-training","Opus 5.5 + Robota-Harness"],TOT=[0,0,0];
  ROWS.forEach(function(r){TOT[0]+=r[2];TOT[1]+=r[3];TOT[2]+=r[4];});
  var scene=new T.Scene(),cam=new T.PerspectiveCamera(26,2,.1,300);addLights(scene,false,20);
  var dark=isDark(),COL={off:dark?0x2E2E2E:0xFFFFFF,offE:dark?0x5A5A5A:0xB3B3B3,on:GREEN,onE:0x3B6000};
  var geo=new T.BoxGeometry(.74,.74,.74),eg=new T.EdgesGeometry(geo),cubes=[],rowZ=[],z=0,gStart=[];
  ROWS.forEach(function(r,i){if(i>0&&r[1]!==ROWS[i-1][1])z-=.8;if(i===0||r[1]!==ROWS[i-1][1])gStart.push({g:r[1],z:z});rowZ.push(z);
    for(var c=0;c<10;c++){var g=new T.Group(),fm=mat(COL.off,{roughness:.6}),lm=new T.LineBasicMaterial({color:COL.offE}),m=new T.Mesh(geo,fm),e=new T.LineSegments(eg,lm);
      g.add(m);g.add(e);g.position.set(c,0,z);m.userData={r:i,c:c};scene.add(g);cubes.push({g:g,m:m,fm:fm,lm:lm,r:i,c:c,on:false,anim:null});}
    z-=1;});
  var depth=-z,cur=-1,time=0,auto=true,next=0,shownN=0,nAnim=null;
  var nEl=document.getElementById("gc-n"),lEl=document.getElementById("gc-l");
  function paint(cb,on){cb.fm.color.setHex(on?COL.on:COL.off);cb.lm.color.setHex(on?COL.onE:COL.offE);}
  function setSys(s,instant){cur=s;var k=2+s;
    cubes.forEach(function(cb){var want=cb.c<ROWS[cb.r][k];if(want===cb.on)return;cb.on=want;
      if(instant||REDUCE){paint(cb,want);cb.g.position.y=0;cb.anim=null;}else cb.anim={t0:time+cb.r*.028+cb.c*.014,to:want,sw:false};});
    document.querySelectorAll('[id^="gs-"]').forEach(function(b){b.setAttribute("aria-pressed",+b.getAttribute("data-k")===s?"true":"false");});
    lEl.textContent=SYS[s];var from=shownN,to=TOT[s];nAnim={t0:time,from:from,to:to};if(instant||REDUCE){shownN=to;nEl.textContent=to;nAnim=null;}}
  document.querySelectorAll('[id^="gs-"]').forEach(function(b){b.addEventListener("click",function(){auto=false;setSys(+b.getAttribute("data-k"));});});
  var labs=gStart.map(function(gs){var d=document.createElement("div");d.className="glab";d.textContent=GN[gs.g];ovl.appendChild(d);return d;});
  var W=600,H=300,az=0,tAz=0;
  function size(){var s=sizeTo(R,cam,cv,2);W=s.w;H=s.h;}
  var ray=new T.Raycaster(),mv=new T.Vector2(),hoverOn=false,hx=0,hy=0,meshes=cubes.map(function(c){return c.m;});
  cv.addEventListener("pointermove",function(e){var r=cv.getBoundingClientRect();hx=e.clientX-r.left;hy=e.clientY-r.top;mv.set(hx/r.width*2-1,-(hy/r.height)*2+1);hoverOn=true;tAz=(hx/r.width-.5)*.25;if(REDUCE)draw();});
  cv.addEventListener("pointerleave",function(){hoverOn=false;tip.style.opacity=0;tAz=0;});
  function draw(){
    az+=(tAz-az)*.05;var sway=REDUCE?0:Math.sin(time*.16)*.12;
    var cx=4.5,cz=-depth/2+1; cam.position.set(cx+Math.sin(.8+sway+az)*44,28,cz+Math.cos(.8+sway+az)*44);cam.lookAt(cx,0,cz+3);
    scene.updateMatrixWorld(true);
    gStart.forEach(function(gs,i){var p=proj(new T.Vector3(-.9,0,gs.z-.2),cam,W,H);labs[i].style.transform="translate("+p[0].toFixed(1)+"px,"+p[1].toFixed(1)+"px) translate(-100%,-50%)";});
    if(hoverOn){ray.setFromCamera(mv,cam);var hit=ray.intersectObjects(meshes,false)[0];
      if(hit){var rr=ROWS[hit.object.userData.r];tip.innerHTML=rr[0]+" · <b>"+rr[2+cur]+"/10</b><br><span style=\"opacity:.7\">no harness "+rr[2]+" · pre-training "+rr[3]+" · Robota-Harness "+rr[4]+"</span>";
        tip.style.opacity=1;tip.style.transform="translate("+Math.min(hx+14,W-250).toFixed(0)+"px,"+(hy+14).toFixed(0)+"px)";}else tip.style.opacity=0;}
    R.render(scene,cam);
  }
  function step(dt){time+=dt;
    if(auto&&time>=next){var s=(cur+1)%3;setSys(s);next=time+(s===2?5.5:3.4);}
    cubes.forEach(function(cb){var a=cb.anim;if(!a)return;var k=(time-a.t0)/.55;if(k<0)return;
      if(k>=.5&&!a.sw){a.sw=true;paint(cb,a.to);}
      if(k>=1){cb.g.position.y=0;cb.anim=null;return;}cb.g.position.y=Math.sin(k*PI)*.6;});
    if(nAnim){var kk=Math.min(1,(time-nAnim.t0)/1.3);shownN=Math.round(nAnim.from+(nAnim.to-nAnim.from)*easeOut(kk));nEl.textContent=shownN;if(kk>=1)nAnim=null;}
    draw();}
  size();
  if(REDUCE){setSys(2,true);draw();}else{setSys(0,true);next=1.2;draw();}
  visLoop(cv,step);
  var rt;window.addEventListener("resize",function(){clearTimeout(rt);rt=setTimeout(function(){size();draw();},120);});
})();

function cardView(cv,aspect,build){
  var R;try{R=makeRenderer(cv,true);}catch(e){return null;}
  var v={cv:cv,R:R,scene:new T.Scene(),cam:new T.PerspectiveCamera(30,aspect,.05,60),time:0,W:400,H:300,ov:cv.parentNode.querySelector(".lao")};
  addLights(v.scene,true,3);
  var fl=new T.Mesh(new T.PlaneGeometry(30,30),new T.ShadowMaterial({opacity:.12}));fl.rotation.x=-HALF;fl.receiveShadow=true;v.scene.add(fl);
  build(v);
  v.size=function(){var s=sizeTo(R,v.cam,cv,aspect);v.W=s.w;v.H=s.h;};v.size();
  v.lab=function(cls,html){var d=document.createElement("div");d.className="lal "+(cls||"");d.innerHTML=html;v.ov.appendChild(d);return d;};
  v.pos=function(d,p,dx,dy){var q=proj(p,v.cam,v.W,v.H),x=q[0]+(dx||0)+cv.offsetLeft,y=q[1]+(dy||0)+cv.offsetTop,lw=d.offsetWidth,lh=d.offsetHeight,ow=v.ov.clientWidth||v.W;if(lh){y=Math.max(y,lh+4);x=Math.min(Math.max(x,lw/2+4),ow-lw/2-4);}return [x,y];};
  v.put=function(d,xy){d.style.transform="translate("+xy[0].toFixed(1)+"px,"+xy[1].toFixed(1)+"px) translate(-50%,-100%)";};
  v.place=function(d,p,dx,dy){var xy=v.pos(d,p,dx,dy);v.put(d,xy);return xy;};
  var rt;window.addEventListener("resize",function(){clearTimeout(rt);rt=setTimeout(function(){v.size();v.frame(0);},120);});
  visLoop(cv,function(dt){v.time+=dt;v.frame(dt);});
  return v;
}
function plateMesh(parent,w,h,d,fill,edge){var g=new T.Group(),m=new T.Mesh(new T.BoxGeometry(w,h,d),fill);m.castShadow=true;m.receiveShadow=true;g.add(m);
  g.add(new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(w,h,d)),new T.LineBasicMaterial({color:edge})));parent.add(g);return g;}
(function(){
  var cv=document.querySelector('canvas.la[data-la="plates"]');if(!cv)return;
  var NB=18,NG=6,PH=.11,GAP=.035;
  var v=cardView(cv,4/3,function(v){
    var whiteM=mat(0xFAFAFA,{roughness:.6}),greenM=mat(GREEN,{roughness:.45,emissive:new T.Color(0x1a2a00)});
    v.Lg=new T.Group();v.Rg=new T.Group();v.Lg.position.x=-.85;v.Rg.position.x=.85;v.scene.add(v.Lg);v.scene.add(v.Rg);
    v.L=[];v.Rp=[];for(var i=0;i<NB;i++)v.L.push(plateMesh(v.Lg,1.2,PH,.9,whiteM,0x8C8C8C));for(var j=0;j<NG;j++)v.Rp.push(plateMesh(v.Rg,1.2,PH,.9,greenM,0x3B6000));
  });
  if(!v)return;
  var lL=v.lab("","<span>18,046</span><small>before consolidation</small>"),lR=v.lab("g","<span>5,846</span><small>Robota-Harness</small>");
  var PER=8.6;
  v.frame=function(){var t=REDUCE?6:(v.time%PER),sw=REDUCE?0:Math.sin(v.time*.35)*.25;
     v.cam.position.set(7.4*Math.sin(.42+sw),3.5,7.4*Math.cos(.42+sw));v.cam.lookAt(0,1.35,0);
    var landedL=0,landedR=0,out=t>PER-.7?easeOut((t-(PER-.7))/.7):0;
    v.L.forEach(function(p,i){var t0=.25+i*.12,k=(t-t0)/.35,y=i*(PH+GAP)+PH/2;if(k<0){p.visible=false;return;}p.visible=true;if(k>=1)landedL++;p.position.y=y+(1-easeOut(Math.min(1,k)))*1.4;});
    v.Rp.forEach(function(p,j){var t0=.25+NB*.12+.45+j*.2,k=(t-t0)/.35,y=j*(PH+GAP)+PH/2;if(k<0){p.visible=false;return;}p.visible=true;if(k>=1)landedR++;p.position.y=y+(1-easeOut(Math.min(1,k)))*1.4;});
    v.Lg.scale.y=v.Rg.scale.y=Math.max(.001,1-out);
    lL.firstChild.textContent=fmtN(Math.round(18046*landedL/NB),0);lR.firstChild.textContent=fmtN(Math.round(5846*landedR/NG),0);
    lL.style.opacity=landedL?1:.25;lR.style.opacity=landedR?1:.25;
    v.place(lL,new T.Vector3(-.85,NB*(PH+GAP)*v.Lg.scale.y+.12,0));v.place(lR,new T.Vector3(.85,Math.max(NG*(PH+GAP)*v.Rg.scale.y,.2)+.12,0));
    v.R.render(v.scene,v.cam);};
  v.frame(0);
})();
(function(){
  var cv=document.querySelector('canvas.la[data-la="race"]');if(!cv)return;
  var LEN=3.2,SPM=.42,TG=6.81,TB=10.12;
  var v=cardView(cv,4/3,function(v){
    var trackM=mat(0xEDE9E0,{roughness:.9}),lineM=mat(0x222222);
    [-.45,.45].forEach(function(z){var t=new T.Mesh(new T.BoxGeometry(LEN+.6,.03,.55),trackM);t.position.set(LEN/2,-.015,z);t.receiveShadow=true;v.scene.add(t);});
    var fin=new T.Group();fin.position.x=LEN;v.scene.add(fin);
    [-.78,.78].forEach(function(z){var p=new T.Mesh(new T.BoxGeometry(.04,.55,.04),lineM);p.position.set(0,.275,z);p.castShadow=true;fin.add(p);});
    var bar=new T.Mesh(new T.BoxGeometry(.04,.06,1.6),mat(GREEN,{emissive:new T.Color(0x1a2a00)}));bar.position.y=.55;bar.castShadow=true;fin.add(bar);
    var stripe=new T.Mesh(new T.BoxGeometry(.03,.005,1.6),lineM);stripe.position.y=.003;fin.add(stripe);
    v.rb=plateMesh(v.scene,.3,.3,.3,mat(0xFAFAFA,{roughness:.6}),0x8C8C8C);v.rb.position.z=-.45;
    v.rg=plateMesh(v.scene,.3,.3,.3,mat(GREEN,{roughness:.45,emissive:new T.Color(0x1a2a00)}),0x3B6000);v.rg.position.z=.45;
  });
  if(!v)return;
  var lB=v.lab("","<span>0.00 min</span><small>before consolidation</small>"),lG=v.lab("g","<span>0.00 min</span><small>Robota-Harness</small>");
  var PER=TB*SPM+2.4;
  v.frame=function(){var t=REDUCE?PER-1:(v.time%PER),m=t/SPM,sw=REDUCE?0:Math.sin(v.time*.3)*.18;
    v.cam.position.set(-1.0+Math.sin(sw)*1.2,2.4,3.6);v.cam.lookAt(1.6,0,0);
    var fg=Math.min(1,m/TG),fb=Math.min(1,m/TB);
    v.rg.position.x=fg*LEN-.0;v.rg.position.y=.15+(fg<1?Math.abs(Math.sin(m*5))*.08:0);v.rg.rotation.z=fg<1?-m*2.2:0;
    v.rb.position.x=fb*LEN-.0;v.rb.position.y=.15+(fb<1?Math.abs(Math.sin(m*5))*.08:0);v.rb.rotation.z=fb<1?-m*1.5:0;
    lG.firstChild.textContent=(fg<1?m:TG).toFixed(2)+" min"+(fg>=1?" ✓":"");lB.firstChild.textContent=(fb<1?m:TB).toFixed(2)+" min"+(fb>=1?" ✓":"");
    var pG=v.pos(lG,v.rg.position.clone().add(new T.Vector3(0,.35,0))),pB=v.pos(lB,v.rb.position.clone().add(new T.Vector3(0,.35,0)));
    var hG=lG.offsetHeight,hB=lB.offsetHeight;if(hG&&Math.abs(pB[0]-pG[0])<(lB.offsetWidth+lG.offsetWidth)/2+6&&pB[1]>pG[1]-hG-2&&pB[1]-hB<pG[1]+2){var up=pG[1]-hG-2;if(up>=hB+4)pB[1]=up;else{pB[1]=hB+4;pG[1]=Math.max(pG[1],pB[1]+hG+2);}}
    v.put(lG,pG);v.put(lB,pB);
    v.R.render(v.scene,v.cam);};
  v.frame(0);
})();

(function(){
  var cL=document.getElementById("cmpL"),cR=document.getElementById("cmpR");if(!cL||!cR)return;
  var MODES={
    direct:{capL:"Opus 5.5",subL:"driving the arm directly",subR:"Opus 5.5, checked sub-goals",nL:43,thinkL:.12,
      rows:[["decisions",42.71,14.61,2],["minutes",12.65,5.19,2],["output tokens",31310,4055,0]],dur:[12.65,5.19],
      say:"<b>Direct control: 42.71 decisions per success.</b> Robota-Harness: 14.61, in 5.19 instead of 12.65 minutes.",
      note:"Opus 5.5, 28 layouts both solve."},
    pre:{capL:"Harness Pre-training",subL:"the model writes a program each turn",subR:"Opus 5.5, one short call each turn",nL:6,thinkL:.62,
      rows:[["output tokens",18046,5846,0],["minutes",10.12,6.81,2],["decisions",6.35,17.99,2]],dur:[10.12,6.81],
      say:"<b>A program every turn: 18,046 output tokens.</b> Robota-Harness: 5,846, in 6.81 instead of 10.12 minutes.",
      note:"Opus 5.5, 101 layouts both solve."},
    pear:{capL:"PEAR, transferred harness",subL:"Opus-pretrained strategy and routines",subR:"PEAR, compact checked sub-goals",nL:10,thinkL:.4,
      rows:[["total tokens (M)",1.440,.476,3],["control steps",422.1,293.0,1],["decisions",10.03,15.19,2]],dur:[422.1,293.0],
      say:"<b>PEAR: 66.9% fewer tokens</b> (1.44M → 0.48M) and 30.6% fewer control steps.",
      note:"PEAR, 32 layouts both learned harnesses solve; run length follows control steps."}
  };
  var BASE=new T.Vector3(-.36,0,-.16),A0=P(-.24,.3,-.02),PATH=[A0,P(-.12,.2,.08),P(-.12,.025,.08),P(-.12,.2,.08),P(.14,.2,.08),P(.14,.065,.08),P(.14,.2,.08),A0];
  var GRIP=[{s:2,w:.05,attach:true},{s:5,w:.09,attach:false}];
  var LENS=[0];for(var i=1;i<PATH.length;i++){var a=PATH[i-1],b=PATH[i];LENS.push(LENS[i-1]+Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z));}var TOTAL=LENS[LENS.length-1];
  function poseAt(u){var d=u*TOTAL,i=1;while(i<LENS.length-1&&LENS[i]<d)i++;var a=PATH[i-1],b=PATH[i],f=(d-LENS[i-1])/((LENS[i]-LENS[i-1])||1);var p=lerpP(a,b,Math.max(0,Math.min(1,f)));p.a=0;
    var w=.09;GRIP.forEach(function(g){if(d>=LENS[g.s]-1e-6)w=g.w;});if(d>LENS[2]-.03&&d<LENS[2])w=.09-(.04*(1-(LENS[2]-d)/.03));p.w=w;return p;}
  function side(cv,hud,stEl,us){
    var R;try{R=makeRenderer(cv,true);}catch(e){return null;}
    var s={R:R,cv:cv,scene:new T.Scene(),cam:new T.PerspectiveCamera(32,4/3,.01,20),hud:hud,st:stEl,us:us};
    addLights(s.scene,true,1);table(s.scene,1.8,1.3);
    s.arm=makeArm(s.scene,BASE,solidMats());
    s.trail=[];for(var k=0;k<4;k++){var g=glassMats(0xA9B3BC,0);s.trail.push(makeArm(s.scene,BASE,g));}
    s.objG=new T.Group();s.scene.add(s.objG);
    s.B=box(s.objG,.09,.04,.09,0xBDBDBD,new T.Vector3(.14,.02,.08),yawTo(BASE,.14,.08));
    s.A=box(s.objG,.05,.05,.05,0x2E2E2E,new T.Vector3(-.12,.025,.08),yawTo(BASE,-.12,.08));
    s.hist=[];s.size=function(){sizeTo(R,s.cam,cv,4/3);};s.size();return s;}
  var SL=side(cL,document.getElementById("hudL"),document.getElementById("stL"),false),SR=side(cR,document.getElementById("hudR"),document.getElementById("stR"),true);
  if(!SL||!SR)return;
  var mode="direct",time=0,playing=true,TOTL=14.0;
  function resetSide(s){s.objG.attach(s.A);s.A.position.set(-.12,.025,.08);s.A.rotation.set(0,yawTo(BASE,-.12,.08),0);s.held=false;s.hist=[];}
  function plan(s,nDec,think,dur){s.n=nDec;s.think=think;s.dur=dur;}
  function setMode(m){mode=m;var M=MODES[m];time=0;
    document.getElementById("capL").textContent=M.capL;document.getElementById("subL").textContent=M.subL;document.getElementById("subR").textContent=M.subR;
    document.getElementById("cmp-say").innerHTML=M.say;document.getElementById("cmp-note").textContent=M.note;
    [SL,SR].forEach(function(s,i){s.hud.innerHTML=M.rows.map(function(r){return '<div><b>0</b>'+r[0]+'</div>';}).join("");resetSide(s);});
    var ratio=M.dur[1]/M.dur[0];plan(SL,M.nL,M.thinkL,TOTL);plan(SR,3,.25,TOTL*ratio);
    document.querySelectorAll('[id^="cmp-"][data-k]').forEach(function(b){b.setAttribute("aria-pressed",b.getAttribute("data-k")===m?"true":"false");});}
  document.querySelectorAll('[id^="cmp-"][data-k]').forEach(function(b){b.addEventListener("click",function(){setMode(b.getAttribute("data-k"));});});
  var pb=document.getElementById("cmp-play");if(pb)pb.addEventListener("click",function(){playing=!playing;pb.textContent=playing?"❚❚":"▶";pb.setAttribute("aria-label",playing?"Pause the comparison":"Play the comparison");});
  function progress(s,t){if(t>=s.dur)return {u:1,dec:s.n,think:false,done:true,f:1};
    var per=s.dur/s.n,i=Math.floor(t/per),r=(t-i*per)/per,th=s.think;
    if(r<th)return {u:i/s.n,dec:i+1,think:true,done:false,f:t/s.dur};
    return {u:(i+ease((r-th)/(1-th)))/s.n,dec:i+1,think:false,done:false,f:t/s.dur};}
  function apply(s,t,idx){var M=MODES[mode],pr=progress(s,t),p=poseAt(pr.u);
    var d=pr.u*TOTAL;if(!s.held&&d>=LENS[2]-1e-4&&d<LENS[5]){s.scene.updateMatrixWorld(true);setPose(s.arm,p);s.scene.updateMatrixWorld(true);s.arm.tip.attach(s.A);s.held=true;}
    if(s.held&&d>=LENS[5]-1e-4){setPose(s.arm,p);s.scene.updateMatrixWorld(true);s.objG.attach(s.A);s.held=false;s.A.position.y=.065;}
    setPose(s.arm,p);
    if(!s.hist.length||poseDist(s.hist[s.hist.length-1],p)>.04){s.hist.push(cp(p));if(s.hist.length>5)s.hist.shift();}
    s.trail.forEach(function(A,i){var j=s.hist.length-2-i;if(j<0||pr.think||pr.done){A.root.visible=false;return;}if(poseDist(s.hist[j],p)<.035){A.root.visible=false;return;}A.root.visible=true;setPose(A,s.hist[j]);A.M.m.opacity=Math.max(0,.17-i*.04);});
    var rows=s.hud.querySelectorAll("b");M.rows.forEach(function(r,k){var target=r[1+idx],val=(r[0]==="decisions")?Math.min(target,target*pr.f):target*pr.f;rows[k].textContent=pr.done?fmtN(target,r[3]):fmtN(val,r[3]);});
    s.st.className="cmp-st"+(pr.done?" done":(pr.think?" think":""));
    s.st.textContent=pr.done?"✓ done":(pr.think?"model thinking…":"acting");}
  function render(s,t){var a=(REDUCE?0:Math.sin(time*.12)*.12),Rr=1.5;s.cam.position.set(.02+Rr*Math.sin(.35+a),.95,Rr*Math.cos(.35+a));s.cam.lookAt(-.02,.14,-.02);s.R.render(s.scene,s.cam);}
  setMode("direct");
  function step(dt){if(playing)time+=dt;var hold=TOTL+3.0;if(time>hold){setMode(mode);}
    apply(SL,Math.min(time,SL.dur),0);apply(SR,Math.min(time,SR.dur),1);render(SL);render(SR);}
  if(REDUCE){time=TOTL;step(0);}else step(0);
  visLoop(document.getElementById("cmp"),step);
  var rt;window.addEventListener("resize",function(){clearTimeout(rt);rt=setTimeout(function(){SL.size();SR.size();step(0);},120);});
})();

})();
