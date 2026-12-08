(function(){
  var REDUCE=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  var rail=document.getElementById("rail"),dots=document.querySelectorAll("#rail-dots i");
  function cardW(){var c=rail.querySelector(".hl");return c?c.getBoundingClientRect().width+20:400;}
  document.getElementById("rail-prev").addEventListener("click",function(){rail.scrollBy({left:-cardW(),behavior:REDUCE?"auto":"smooth"});});
  document.getElementById("rail-next").addEventListener("click",function(){rail.scrollBy({left:cardW(),behavior:REDUCE?"auto":"smooth"});});
  rail.addEventListener("scroll",function(){var i=Math.round(rail.scrollLeft/cardW());dots.forEach(function(d,j){d.classList.toggle("on",j===Math.min(i,dots.length-1));});},{passive:true});

  (function(){var root=document.getElementById("patterns");if(!root)return;root.classList.add("anim");
    var tabs=[].slice.call(root.querySelectorAll(".pat-tabs button")),pans=[].slice.call(root.querySelectorAll(".pat")),cur=0;
    function show(i){cur=i;tabs.forEach(function(b,j){b.setAttribute("aria-selected",j===i?"true":"false");b.tabIndex=j===i?0:-1;});
      pans.forEach(function(p,j){var on=j===i;p.hidden=!on;p.classList.toggle("on",on);p.classList.remove("play");if(on){void p.offsetWidth;p.classList.add("play");}});}
    tabs.forEach(function(b,j){b.addEventListener("click",function(){show(j);});
      b.addEventListener("keydown",function(e){if(e.key!=="ArrowRight"&&e.key!=="ArrowLeft")return;e.preventDefault();var k=(j+(e.key==="ArrowRight"?1:tabs.length-1))%tabs.length;tabs[k].focus();show(k);});});
    if("IntersectionObserver" in window){var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){show(cur);io.disconnect();}},{threshold:.3});io.observe(root);}else show(0);
  })();

  if(!window.__r3dOK){
    document.querySelectorAll("canvas.la").forEach(function(c){c.style.display="none";var o=c.parentNode.querySelector(".lao");o.style.position="static";var d=document.createElement("div");d.className="lal fb";d.textContent=c.getAttribute("data-fb");o.appendChild(d);c.parentNode.style.minHeight="200px";});
    var gs=document.querySelector(".gc-stage");if(gs)gs.style.display="none";
    ["cmp","cmp-play"].forEach(function(id){var e=document.getElementById(id);if(e)e.style.display="none";});
    var gn=document.getElementById("gc-n");if(gn)gn.textContent="168";
  }

  (function(){var wall=document.getElementById("filmwall");if(!wall)return;
    var SRC=[["assets/kong_r5_L13.mp4","Make Kong · Opus 5.5"],["assets/ttt_L12.mp4","Tic-Tac-Toe · Opus 5.5"],["assets/libero/ours_t4_r0.mp4","LIBERO · two mugs"],
      ["assets/pear_stack_L14.mp4","Stack Blocks · PEAR"],["assets/libero/ours_t9_r2.mp4","LIBERO · microwave"],["assets/pickup_L19.mp4","Pickup · Opus 5.5"],["assets/libero/ours_t3_r1.mp4","LIBERO · drawer"]];
    var hold=document.createElement("div");hold.style.cssText="position:absolute;left:0;top:0;width:2px;height:2px;overflow:hidden;opacity:0;pointer-events:none";wall.parentNode.appendChild(hold);
    var V=SRC.map(function(s){var v=document.createElement("video");v.muted=true;v.loop=true;v.playsInline=true;v.setAttribute("playsinline","");v.setAttribute("muted","");v.preload="auto";v.src=s[0];hold.appendChild(v);return {v:v,lb:s[1]};});
    var small=window.matchMedia&&matchMedia("(max-width:640px)").matches,NR=small?6:9,FPS=small?10:15,SC=.7,GAP=10,rows=[];
    for(var r=0;r<NR;r++){var d=document.createElement("div");d.className="frow"+(r%2?" rev":"");var c=document.createElement("canvas");d.appendChild(c);wall.appendChild(d);
      rows.push({d:d,c:c,ctx:c.getContext("2d"),seq:[],len:0,h:0,spd:18+((r*7)%5)*5,r:r});}
    function asp(i){var v=V[i].v;return (v.videoWidth&&v.videoHeight)?v.videoWidth/v.videoHeight:4/3;}
    function rr(ctx,x,y,w,h,q){ctx.beginPath();ctx.moveTo(x+q,y);ctx.arcTo(x+w,y,x+w,y+h,q);ctx.arcTo(x+w,y+h,x,y+h,q);ctx.arcTo(x,y+h,x,y,q);ctx.arcTo(x,y,x+w,y,q);ctx.closePath();}
    function layout(){var cw=wall.clientWidth;rows.forEach(function(R){var h=R.d.clientHeight;if(!h||!cw)return;R.h=h;var seq=[],len=0,j=0;
        while((len<cw*1.05||seq.length<4)&&j<80){var i=(R.r*5+j*3+(R.r%2?4:0))%V.length;seq.push(i);len+=h*asp(i)+GAP;j++;}
        R.seq=seq;R.len=len;R.c.width=Math.round(2*len*SC);R.c.height=Math.round(h*SC);R.c.style.width=(2*len)+"px";R.c.style.height=h+"px";
        R.c.style.animationDuration=(len/R.spd).toFixed(1)+"s";R.c.style.animationDelay=(-((R.r*13)%17))+"s";R.wl={};});paint();}
    function paint(){rows.forEach(function(R){if(!R.len)return;var ctx=R.ctx,h=R.h*SC,g=GAP*SC,x=0,L=Math.round(R.len*SC);ctx.clearRect(0,0,R.c.width,R.c.height);
        ctx.font=(10*SC)+'px "JetBrains Mono", ui-monospace, monospace';ctx.textBaseline="middle";
        R.seq.forEach(function(i){var w=h*asp(i),v=V[i].v;ctx.save();rr(ctx,x,0,w,h,8*SC);ctx.clip();
          if(v.readyState>=2)ctx.drawImage(v,x,0,w,h);else{ctx.fillStyle="#141414";ctx.fillRect(x,0,w,h);}ctx.restore();
          var lb=V[i].lb,lw=R.wl[lb]||(R.wl[lb]=ctx.measureText(lb).width);ctx.fillStyle="rgba(0,0,0,.6)";rr(ctx,x+8*SC,h-26*SC,lw+26*SC,18*SC,9*SC);ctx.fill();
          ctx.fillStyle="#76B900";ctx.beginPath();ctx.arc(x+17*SC,h-17*SC,3*SC,0,7);ctx.fill();ctx.fillStyle="#fff";ctx.fillText(lb,x+25*SC,h-17*SC);x+=w+g;});
        ctx.drawImage(R.c,0,0,L,R.c.height,L,0,L,R.c.height);});}
    var run=false,lastP=0,seen=false;
    function tick(now){if(!run)return;if(now-lastP>=1000/FPS){lastP=now;paint();}requestAnimationFrame(tick);}
    function setRun(on){if(on&&!run){run=true;wall.classList.remove("paused");V.forEach(function(o){var p=o.v.play();if(p&&p.catch)p.catch(function(){});});requestAnimationFrame(tick);}
      else if(!on&&run){run=false;wall.classList.add("paused");V.forEach(function(o){o.v.pause();});}}
    var ready=0,laid=false;function go(){if(laid)return;laid=true;layout();
      if(REDUCE){V.forEach(function(o){o.v.addEventListener("loadeddata",paint);});return;}
      if("IntersectionObserver" in window){new IntersectionObserver(function(es){seen=es[0].isIntersecting;setRun(seen&&!document.hidden);},{threshold:.05}).observe(wall.parentNode);
        document.addEventListener("visibilitychange",function(){setRun(seen&&!document.hidden);});}else setRun(true);}
    V.forEach(function(o){o.v.addEventListener("loadedmetadata",function(){if(++ready>=V.length)go();},{once:true});});setTimeout(go,1500);
    var rt;window.addEventListener("resize",function(){clearTimeout(rt);rt=setTimeout(function(){if(laid)layout();},200);});})();

  var zs=document.querySelectorAll(".zoomin"),zq=false;
  function paintZoom(){zq=false;if(REDUCE)return;var vh=window.innerHeight;
    zs.forEach(function(el){var r=el.getBoundingClientRect(),p=Math.max(0,Math.min(1,(vh-r.top)/(vh*.85)));el.style.transform="scale("+(0.88+0.12*p).toFixed(4)+")";});}
  window.addEventListener("scroll",function(){if(!zq){zq=true;requestAnimationFrame(paintZoom);}},{passive:true});
  window.addEventListener("resize",paintZoom);paintZoom();

  (function(){
    if(window.__arm3d)return;
    var cv=document.getElementById("arm");if(!cv||!cv.getContext)return;
    var ctx=cv.getContext("2d");
    var W=760,H=400,TB=90,L1=170,L2=160,G=46,PI=Math.PI;
    var SH={L:{x:110,y:150},R:{x:650,y:150}};
    var HOME={L:{x:190,y:290,a:0,w:56},R:{x:570,y:290,a:0,w:56}};
    var C={},s=1;
    function colors(){var cs=getComputedStyle(document.documentElement);function v(n){return cs.getPropertyValue(n).trim();}
      C={ink:v("--ink"),ink2:v("--ink-2"),muted:v("--muted"),line:v("--line"),band:v("--band"),card:v("--card"),g:v("--g"),gt:v("--g-text"),
         onG:v("--on-g"),arm:v("--arm"),edge:v("--arm-edge"),a:v("--obj-a"),b:v("--obj-b"),soft:v("--g-soft"),none:v("--s-none")};}
    function size(){var dpr=Math.min(2,window.devicePixelRatio||1),w=cv.clientWidth||700;cv.width=Math.round(w*dpr);cv.height=Math.round(w*H/W*dpr);s=cv.width/W;}
    function X(x){return x*s;} function Y(y){return (H-y)*s;}
    function ease(k){return k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;}
    function lerp(a,b,k){return {x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,a:a.a+(b.a-a.a)*k,w:a.w+(b.w-a.w)*k};}
    function cp(p){return {x:p.x,y:p.y,a:p.a,w:p.w};}
    function ik(sh,wx,wy){
      var dx=wx-sh.x,dy=wy-sh.y,d=Math.hypot(dx,dy),dmax=L1+L2-1,dmin=Math.abs(L1-L2)+2;
      if(d>dmax){dx*=dmax/d;dy*=dmax/d;d=dmax;} if(d<dmin){dx*=dmin/d;dy*=dmin/d;d=dmin;}
      var c2=(d*d-L1*L1-L2*L2)/(2*L1*L2),q=Math.acos(Math.max(-1,Math.min(1,c2))),phi=Math.atan2(dy,dx),best=null;
      [q,-q].forEach(function(q2){var q1=phi-Math.atan2(L2*Math.sin(q2),L1+L2*Math.cos(q2)),ex=sh.x+L1*Math.cos(q1),ey=sh.y+L1*Math.sin(q1);
        if(!best||ey>best.ey)best={ex:ex,ey:ey,wx:sh.x+dx,wy:sh.y+dy};});
      return best;
    }
    function rr(x,y,w,h,r){ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);}
    function box(cx,cy,w,h,th,fill,stroke,dash){ctx.save();ctx.translate(X(cx),Y(cy));ctx.rotate(-th);rr(-w/2*s,-h/2*s,w*s,h*s,Math.min(5,w/3,h/3)*s);
      if(fill){ctx.fillStyle=fill;ctx.fill();} if(stroke){ctx.setLineDash(dash?dash.map(function(d){return d*s;}):[]);ctx.lineWidth=1.5*s;ctx.strokeStyle=stroke;ctx.stroke();ctx.setLineDash([]);} ctx.restore();}
    function seg(x1,y1,x2,y2,wd,fill){ctx.lineCap="round";ctx.beginPath();ctx.moveTo(X(x1),Y(y1));ctx.lineTo(X(x2),Y(y2));ctx.strokeStyle=C.edge;ctx.lineWidth=(wd+3)*s;ctx.stroke();ctx.strokeStyle=fill;ctx.lineWidth=wd*s;ctx.stroke();}
    function joint(x,y,r,fill){ctx.beginPath();ctx.arc(X(x),Y(y),r*s,0,7);ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=1.5*s;ctx.strokeStyle=C.edge;ctx.stroke();}
    function font(px,w){ctx.font=(w||500)+" "+(px*s).toFixed(1)+'px "JetBrains Mono", ui-monospace, monospace';}
    function label(x,y,t,col,left){font(12);var tw=ctx.measureText(t).width,pad=6*s,bx=left?X(x):X(x)-tw/2-pad,by=Y(y)-10*s;
      rr(bx,by,tw+2*pad,20*s,6*s);ctx.fillStyle=C.card;ctx.fill();ctx.lineWidth=1*s;ctx.strokeStyle=C.line;ctx.stroke();
      ctx.fillStyle=col||C.ink2;ctx.textBaseline="middle";ctx.textAlign="left";ctx.fillText(t,bx+pad,by+10*s);}
    function drawArm(k,P,alpha,active){
      var sh=SH[k],g={x:Math.sin(P.a),y:-Math.cos(P.a)},p={x:Math.cos(P.a),y:Math.sin(P.a)},q=ik(sh,P.x-G*g.x,P.y-G*g.y);
      ctx.globalAlpha=alpha;
      seg(sh.x,sh.y,q.ex,q.ey,18,C.arm);seg(q.ex,q.ey,q.wx,q.wy,14,C.arm);
      var bx=q.wx+16*g.x,by=q.wy+16*g.y,hw=Math.max(34,P.w+14);
      box(q.wx+8*g.x,q.wy+8*g.y,hw,16,P.a,C.arm,C.edge);
      [-1,1].forEach(function(sg){var off=sg*(P.w/2+3);box(bx+off*p.x+15*g.x,by+off*p.y+15*g.y,6,30,P.a,C.edge,null);});
      joint(sh.x,sh.y,11,C.arm);joint(q.ex,q.ey,9,active?C.g:C.arm);joint(q.wx,q.wy,7,C.arm);
      ctx.globalAlpha=1;
    }
    function bb(o){var c=Math.abs(Math.cos(o.th)),sn=Math.abs(Math.sin(o.th));return {hw:o.w/2*c+o.h/2*sn,hh:o.w/2*sn+o.h/2*c};}

    var O={},arms={L:cp(HOME.L),R:cp(HOME.R)},from={},ov=[],time=0,st=0,si=-1,scene=null,key="carry",loop=true,typedN=-1;
    var btn={dy:0,count:0,latch:false,lit:false};
    function attach(k,a){var o=O[k],P=arms[a],dx=o.x-P.x,dy=o.y-P.y,c=Math.cos(-P.a),sn=Math.sin(-P.a);o.att={arm:a,rx:dx*c-dy*sn,ry:dx*sn+dy*c,rth:o.th-P.a};}
    function detach(k){O[k].att=null;}
    function follow(){for(var k in O){var o=O[k];if(!o.att)continue;var P=arms[o.att.arm],c=Math.cos(P.a),sn=Math.sin(P.a);
      o.x=P.x+o.att.rx*c-o.att.ry*sn;o.y=P.y+o.att.rx*sn+o.att.ry*c;o.th=P.a+o.att.rth;}}
    var Q=PI/4,HALF=PI/2;
    var SC={
      carry:{call:'carry("dark block", onto="grey block")',res:"ok · on the grey block",
        stages:[["locate","masks + depth → 3-D body"],["check","dry run: the path is reachable"],["grasp","closed; the test lift holds"],["place","set down on the support"],["verify","measured: on target"]],
        objs:function(){return {B:{x:390,y:TB+18,w:64,h:36,th:0,f:"b"},A:{x:250,y:TB+20,w:40,h:40,th:0,f:"a"}};},
        steps:[
          {d:1.2,call:1},
          {d:1.2,stage:0,ov:[{t:"loc",o:"A",lb:"dark block"},{t:"loc",o:"B",lb:"grey block",dl:.35}]},
          {d:1.4,stage:1,ov:[{t:"path",pts:[[190,290],[250,200],[250,110],[250,230],[390,230],[390,146]],ghost:{L:{x:390,y:146,a:0,w:40}},lb:"dry run ✓"}]},
          {d:.7,stage:2,L:{x:250,y:200,a:0,w:56},ov:[]},
          {d:.55,L:{x:250,y:110,a:0,w:56}},
          {d:.3,L:{x:250,y:110,a:0,w:40},end:function(){attach("A","L");}},
          {d:.55,L:{x:250,y:230,a:0,w:40}},
          {d:.85,stage:3,L:{x:390,y:230,a:0,w:40}},
          {d:.55,L:{x:390,y:146,a:0,w:40}},
          {d:.3,L:{x:390,y:146,a:0,w:56},at:function(){detach("A");}},
          {d:.45,L:{x:390,y:220,a:0,w:56}},
          {d:1.0,stage:4,L:HOME.L,ov:[{t:"ok",o:"A",lb:"on target"}]},
          {d:1.8,res:1}]},
      press:{call:'press("green button", times=2)',res:"ok · pressed 2 times",
        stages:[["locate","button found"],["check","dry run: reachable"],["press","two strokes, each released"],["verify","count matches: 2"]],
        objs:function(){return {btn:{x:540,y:TB+10,w:46,h:20,th:0,f:"btn"}};},
        steps:[
          {d:1.2,call:1},
          {d:1.0,stage:0,ov:[{t:"loc",o:"btn",lb:"green button"}]},
          {d:1.3,stage:1,ov:[{t:"path",pts:[[570,290],[540,180],[540,108]],ghost:{R:{x:540,y:108,a:0,w:10}},lb:"dry run ✓"}]},
          {d:.65,stage:2,R:{x:540,y:180,a:0,w:10},ov:[{t:"cnt"}]},
          {d:.4,R:{x:540,y:105,a:0,w:10}},
          {d:.35,R:{x:540,y:150,a:0,w:10}},
          {d:.4,R:{x:540,y:105,a:0,w:10}},
          {d:.4,R:{x:540,y:180,a:0,w:10}},
          {d:1.0,stage:3,R:HOME.R,ov:[{t:"cnt"},{t:"ok",o:"btn",lb:"2 presses"}]},
          {d:1.8,res:1}]},
      stand:{call:'stand_up("tile")',res:"ok · upright in the slot",
        stages:[["locate","tile and slot found"],["check","hand-over reachable for both arms"],["grasp","left hand holds the tile"],["hand-over","turned upright; right grip confirmed"],["place","set into the slot"],["verify","standing upright"]],
        objs:function(){return {S:{x:470,y:TB+25,w:14,h:50,th:0,f:"slot"},T:{x:250,y:TB+6,w:50,h:12,th:0,f:"a"}};},
        steps:[
          {d:1.0,call:1},
          {d:1.1,stage:0,ov:[{t:"loc",o:"T",lb:"tile"},{t:"loc",o:"S",lb:"slot",dl:.35}]},
          {d:1.5,stage:1,ov:[{t:"path",pts:[[190,290],[250,96],[360,250]]},{t:"path",pts:[[570,290],[430,300],[362,262],[472,127]],ghost:{L:{x:360,y:250,a:HALF,w:50},R:{x:362,y:262,a:-Q,w:14}},lb:"dry run ✓"}]},
          {d:.6,stage:2,L:{x:250,y:190,a:0,w:64},ov:[]},
          {d:.5,L:{x:250,y:96,a:0,w:64}},
          {d:.3,L:{x:250,y:96,a:0,w:50},end:function(){attach("T","L");}},
          {d:.5,L:{x:250,y:200,a:0,w:50}},
          {d:.9,stage:3,L:{x:360,y:250,a:HALF,w:50}},
          {d:.7,R:{x:430,y:300,a:-Q,w:40}},
          {d:.5,R:{x:362,y:262,a:-Q,w:40}},
          {d:.3,R:{x:362,y:262,a:-Q,w:14},end:function(){detach("T");attach("T","R");}},
          {d:.35,L:{x:360,y:250,a:HALF,w:66}},
          {d:.5,L:{x:300,y:250,a:HALF,w:66}},
          {d:.85,stage:4,L:HOME.L,R:{x:472,y:220,a:-Q,w:14}},
          {d:.6,R:{x:472,y:127,a:-Q,w:14}},
          {d:.3,R:{x:472,y:127,a:-Q,w:40},at:function(){detach("T");}},
          {d:.45,R:{x:520,y:220,a:-Q,w:40}},
          {d:1.0,stage:5,R:HOME.R,ov:[{t:"ok",o:"T",lb:"upright"}]},
          {d:1.8,res:1}]}
    };
    var ORDER=["carry","press","stand"];
    var pCode=document.getElementById("tp-code"),pSt=document.getElementById("tp-st"),pRes=document.getElementById("tp-res"),pN=document.getElementById("tp-n");
    var tlFill=document.getElementById("tl-fill"),tlKnob=document.getElementById("tl-knob"),tlLab=document.getElementById("tl-lab"),T0=[],TT=1,stStarts=[],lastP=-1,lastOn=-2;
    function tlInit(){T0=[];var acc=0;scene.steps.forEach(function(x){T0.push(acc);acc+=x.d;});TT=acc;stStarts=[];
      scene.steps.forEach(function(x,i){if(x.stage!=null&&stStarts[x.stage]==null)stStarts[x.stage]=T0[i];});
      tlLab.innerHTML=scene.stages.map(function(x,i){return '<span style="left:'+(stStarts[i]/TT*100).toFixed(2)+'%">'+x[0]+'</span>';}).join("");lastP=-1;lastOn=-2;}
    function tlPaint(){var e=si<scene.steps.length?T0[si]+st:TT,p=Math.max(0,Math.min(1,e/TT)),on=-1;
      if(Math.abs(p-lastP)>.002){lastP=p;tlFill.style.transform="scaleX("+p.toFixed(4)+")";tlKnob.style.left=(p*100).toFixed(2)+"%";}
      stStarts.forEach(function(t,i){if(e>=t)on=i;});
      if(on!==lastOn){lastOn=on;Array.prototype.forEach.call(tlLab.children,function(sp,i){sp.classList.toggle("on",i===on);});}}
    function panelInit(){tlInit();pCode.textContent="";typedN=-1;pRes.classList.remove("show");pRes.querySelector("code").textContent=scene.res;
      pSt.innerHTML=scene.stages.map(function(x){return '<li data-s="pending"><i></i><span class="nm">'+x[0]+'</span><span class="dd">'+x[1]+'</span></li>';}).join("");
      pN.textContent=(ORDER.indexOf(key)+1)+" / "+ORDER.length;
      document.querySelectorAll(".tp-tabs button").forEach(function(b){b.setAttribute("aria-pressed",b.getAttribute("data-k")===key?"true":"false");});}
    function panelStage(i){Array.prototype.forEach.call(pSt.children,function(li,j){li.setAttribute("data-s",j<i?"done":(j===i?"active":"pending"));});}
    function panelDone(){panelStage(99);pRes.classList.add("show");}
    function startScene(k){key=k;scene=SC[k];O=scene.objs();arms={L:cp(HOME.L),R:cp(HOME.R)};ov=[];si=-1;st=0;btn={dy:0,count:0,latch:false,lit:false};panelInit();nextStep();}
    function nextStep(){
      if(si>=0){var p=scene.steps[si];if(p.L)arms.L=cp(p.L);if(p.R)arms.R=cp(p.R);follow();if(p.call){pCode.textContent=scene.call;}if(p.end)p.end();}
      si++;
      if(si>=scene.steps.length){if(loop){startScene(ORDER[(ORDER.indexOf(key)+1)%ORDER.length]);}return;}
      var c=scene.steps[si];from={L:cp(arms.L),R:cp(arms.R)};
      if(c.stage!=null)panelStage(c.stage);
      if(c.ov)ov=c.ov.map(function(o){var x={};for(var q in o)x[q]=o[q];x.t0=time;return x;});
      if(c.res)panelDone();
      if(c.at)c.at();
    }
    function update(dt){
      time+=dt;st+=dt;var c=scene.steps[si],guard=0;
      while(c&&st>=c.d&&guard++<200){st-=c.d;var before=scene;nextStep();if(scene!==before){st=0;}c=scene.steps[si];}
      if(!c){tlPaint();return;}
      var k=ease(Math.min(1,st/c.d));
      if(c.L)arms.L=lerp(from.L,c.L,k); if(c.R)arms.R=lerp(from.R,c.R,k);
      follow();
      if(c.call){var n=Math.round(scene.call.length*Math.min(1,st/(c.d*.85)));if(n!==typedN){typedN=n;pCode.textContent=scene.call.slice(0,n);}}
      if(O.btn){var P=arms.R,dy=(Math.abs(P.x-540)<16)?Math.max(0,Math.min(6,112-P.y)):0;btn.dy=dy;
        if(dy>=5&&!btn.latch){btn.latch=true;btn.count++;btn.lit=true;} if(dy<1)btn.latch=false;}
      tlPaint();
    }
    function drawLoc(o,el){var t=el-(o.dl||0);if(t<0)return;var ob=O[o.o],b=bb(ob),pad=8+18*Math.max(0,1-t/.45),x0=ob.x-b.hw-pad,x1=ob.x+b.hw+pad,y0=ob.y-b.hh-pad,y1=ob.y+b.hh+pad,L=10;
      ctx.strokeStyle=C.g;ctx.lineWidth=2.2*s;ctx.lineCap="round";ctx.globalAlpha=Math.min(1,t/.25);
      [[x0,y0,1,1],[x1,y0,-1,1],[x0,y1,1,-1],[x1,y1,-1,-1]].forEach(function(c){ctx.beginPath();ctx.moveTo(X(c[0]+c[2]*L),Y(c[1]));ctx.lineTo(X(c[0]),Y(c[1]));ctx.lineTo(X(c[0]),Y(c[1]+c[3]*L));ctx.stroke();});
      label(ob.x,y1+16,o.lb,C.gt);ctx.globalAlpha=1;}
    function drawPath(o,el){var k=Math.min(1,el/1.0),pts=o.pts,tot=0,seglen=[];for(var i=1;i<pts.length;i++){var l=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);seglen.push(l);tot+=l;}
      var lim=tot*ease(k),acc=0;ctx.setLineDash([5*s,6*s]);ctx.strokeStyle=C.g;ctx.lineWidth=2*s;ctx.beginPath();ctx.moveTo(X(pts[0][0]),Y(pts[0][1]));var end=pts[0];
      for(var j=1;j<pts.length;j++){var l2=seglen[j-1];if(acc+l2<=lim){ctx.lineTo(X(pts[j][0]),Y(pts[j][1]));acc+=l2;end=pts[j];}else{var f=(lim-acc)/l2;end=[pts[j-1][0]+(pts[j][0]-pts[j-1][0])*f,pts[j-1][1]+(pts[j][1]-pts[j-1][1])*f];ctx.lineTo(X(end[0]),Y(end[1]));break;}}
      ctx.stroke();ctx.setLineDash([]);ctx.beginPath();ctx.arc(X(end[0]),Y(end[1]),4*s,0,7);ctx.fillStyle=C.g;ctx.fill();
      if(o.ghost&&k>.45){var ga=.22*Math.min(1,(k-.45)/.4);for(var a in o.ghost)drawArm(a,o.ghost[a],ga,false);}
      if(o.lb&&k>=1){var last=pts[pts.length-1];label(last[0]+(last[0]>380?-46:46),last[1]+26,o.lb,C.gt);}}
    function drawOk(o,el){var ob=O[o.o],b=bb(ob),k=Math.min(1,el/.4),r=12*(1-Math.pow(1-k,3)),cx=ob.x,cy=ob.y+b.hh+30;
      ctx.beginPath();ctx.arc(X(cx),Y(cy),r*s,0,7);ctx.fillStyle=C.g;ctx.fill();
      if(k>.6){ctx.strokeStyle=C.onG;ctx.lineWidth=2.4*s;ctx.lineCap="round";ctx.beginPath();ctx.moveTo(X(cx-5),Y(cy));ctx.lineTo(X(cx-1),Y(cy-4));ctx.lineTo(X(cx+6),Y(cy+5));ctx.stroke();
        label(cx+18,cy,o.lb,C.gt,true);}}
    function drawCnt(){if(!btn.count)return;var cx=540,cy=TB+52;ctx.beginPath();ctx.arc(X(cx-34),Y(cy),11*s,0,7);ctx.fillStyle=C.soft;ctx.fill();ctx.strokeStyle=C.g;ctx.lineWidth=1.5*s;ctx.stroke();
      font(12,600);ctx.fillStyle=C.gt;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(String(btn.count),X(cx-34),Y(cy));}
    function draw(){
      ctx.clearRect(0,0,cv.width,cv.height);
      box(380,TB-6,700,12,0,C.band,C.line);
      ["L","R"].forEach(function(k){var sh=SH[k];box(sh.x,(TB+sh.y-8)/2,40,sh.y-8-TB,0,C.band,C.edge);box(sh.x,TB+4,64,8,0,C.edge,null);});
      for(var k in O){var o=O[k];
        if(o.f==="slot")box(o.x,o.y,o.w,o.h,0,null,C.muted,[4,4]);
        else if(o.f==="btn"){box(540,TB+5,46,10,0,C.b,C.edge);box(540,TB+15-btn.dy,28,10,0,btn.lit?C.g:C.muted,C.edge);}
        else box(o.x,o.y,o.w,o.h,o.th,o.f==="a"?C.a:C.b,C.edge);}
      var cur=scene.steps[si]||{};
      drawArm("L",arms.L,1,!!cur.L);drawArm("R",arms.R,1,!!cur.R);
      ov.forEach(function(o){var el=time-o.t0;if(o.t==="loc")drawLoc(o,el);else if(o.t==="path")drawPath(o,el);else if(o.t==="ok")drawOk(o,el);else if(o.t==="cnt")drawCnt();});
    }
    var running=false,last=0,vis=false;
    function frame(now){if(!running)return;var dt=Math.min(.05,(now-last)/1000);last=now;update(dt);draw();requestAnimationFrame(frame);}
    function sync(){var want=vis&&!document.hidden&&!REDUCE;if(want&&!running){running=true;last=performance.now();requestAnimationFrame(frame);}else if(!want)running=false;}
    function staticFrame(k){loop=false;startScene(k);update(200);draw();}
    colors();size();
    if(REDUCE){staticFrame("carry");}
    else{startScene("carry");update(5.2);draw();}
    document.querySelectorAll(".tp-tabs button").forEach(function(b){b.addEventListener("click",function(){var k=b.getAttribute("data-k");if(REDUCE){staticFrame(k);}else{loop=true;startScene(k);draw();}});});
    if("IntersectionObserver" in window){new IntersectionObserver(function(es){vis=es[0].isIntersecting;sync();},{threshold:.2}).observe(cv);}else{vis=true;sync();}
    document.addEventListener("visibilitychange",sync);
    var rt;window.addEventListener("resize",function(){clearTimeout(rt);rt=setTimeout(function(){size();draw();},120);});
    if(window.matchMedia){var mq=matchMedia("(prefers-color-scheme: dark)");var re=function(){setTimeout(function(){colors();draw();},30);};if(mq.addEventListener)mq.addEventListener("change",re);}
    if(window.MutationObserver)new MutationObserver(function(){colors();draw();}).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme","class","style"]});
  })();
})();
