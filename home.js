(function () {
  var hero = document.getElementById("top"), M = window.RobotaMedia;
  var stage = document.getElementById("hstage"), cards = Array.from(hero.querySelectorAll(".hface"));
  var tabs = Array.from(hero.querySelectorAll(".hd")), pauseButton = hero.querySelector(".hpz");
  var videos = cards.map(function (card) { return card.querySelector("video"); });
  var seek = document.getElementById("hero-seek"), elapsed = document.getElementById("hero-elapsed"), duration = document.getElementById("hero-duration");
  var current = 0, paused = false, scrubbing = null;
  function clock(seconds) {
    seconds = Math.max(0, Math.floor(seconds || 0));
    return Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
  }
  function updateSeek() {
    var v = videos[current], ready = Number.isFinite(v.duration) && v.duration > 0;
    seek.disabled = !ready;
    seek.max = ready ? v.duration : 1;
    if (!scrubbing) seek.value = ready ? v.currentTime : 0;
    var time = Number(seek.value);
    seek.style.setProperty("--seek-progress", (ready ? time / v.duration * 100 : 0) + "%");
    elapsed.textContent = clock(time);
    duration.textContent = ready ? clock(v.duration) : "--:--";
    seek.setAttribute("aria-label", "Seek " + tabs[current].querySelector(".t").textContent + " video");
    seek.setAttribute("aria-valuetext", ready ? clock(time) + " of " + clock(v.duration) : "Loading video");
  }
  function finishSeek(resume) {
    if (!scrubbing) return;
    var drag = scrubbing;
    scrubbing = null;
    if (resume && drag.video === videos[current] && drag.playing) {
      if (drag.video.currentTime >= drag.video.duration && !M.reducedMotion()) {
        select((current + 1) % videos.length);
        return;
      }
      M.play(drag.video, { userGesture: true });
    }
    updateSeek(); label();
  }
  videos.forEach(function (video, i) {
    video.loop = false;
    M.register(video, { manual: true, target: stage, autoplay: false, active: false });
    video.addEventListener("timeupdate", function () {
      var fill = tabs[i].querySelector(".pf");
      fill.style.width = video.duration ? Math.min(100, video.currentTime / video.duration * 100) + "%" : "0%";
      if (i === current) updateSeek();
    });
    ["loadedmetadata", "durationchange", "emptied", "seeked"].forEach(function (event) {
      video.addEventListener(event, function () { if (i === current) updateSeek(); });
    });
    video.addEventListener("ended", function () { if (i === current && !scrubbing && !paused && !M.reducedMotion()) select((i + 1) % videos.length); });
  });
  function label() {
    tabs.forEach(function (tab, i) {
      var active = i === current;
      tab.setAttribute("aria-selected", active ? "true" : "false"); tab.tabIndex = active ? 0 : -1;
      cards[i].classList.toggle("front", active); cards[i].classList.toggle("side", !active);
      cards[i].setAttribute("aria-hidden", active ? "false" : "true");
      videos[i].tabIndex = active ? 0 : -1;
    });
    var showPlay = paused || videos[current].ended || M.reducedMotion() && videos[current].paused;
    pauseButton.classList.toggle("paused", showPlay);
    pauseButton.setAttribute("aria-label", showPlay ? "Play demo" : "Pause demo");
  }
  function select(i) {
    finishSeek(false);
    M.setActive(videos[current], false);
    current = i; paused = false; label();
    M.setActive(videos[i], true, { reset: true });
    M.play(videos[i]);
    updateSeek();
  }
  seek.addEventListener("pointerdown", function (event) {
    if (seek.disabled || event.button !== 0 || scrubbing) return;
    var v = videos[current];
    scrubbing = { video: v, playing: !v.paused, pointerId: event.pointerId };
    seek.setPointerCapture(event.pointerId);
    M.pause(v);
  });
  seek.addEventListener("input", function () {
    if (seek.disabled) return;
    videos[current].currentTime = Math.min(Number(seek.value), videos[current].duration);
    updateSeek();
  });
  function releaseSeek(event) {
    if (scrubbing && event.pointerId === scrubbing.pointerId) finishSeek(true);
  }
  seek.addEventListener("pointerup", releaseSeek);
  seek.addEventListener("pointercancel", releaseSeek);
  seek.addEventListener("lostpointercapture", releaseSeek);
  seek.addEventListener("blur", function () { finishSeek(true); });
  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () { select(i); });
    tab.addEventListener("keydown", function (event) {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault(); var j = (i + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length;
      tabs[j].focus(); select(j);
    });
  });
  cards.forEach(function (card, i) { card.addEventListener("click", function () { if (i !== current) select(i); }); });
  pauseButton.addEventListener("click", function () {
    var v = videos[current];
    if (paused || v.ended || M.reducedMotion() && v.paused) {
      if (v.ended) v.currentTime = 0;
      paused = false; M.play(v, { userGesture: true });
    }
    else { paused = true; M.pause(v); }
    label();
  });
  videos.forEach(function (v) { v.addEventListener("playing", label); v.addEventListener("pause", label); });
  select(0);
})();

(function(){
  var REDUCE=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  var HOOKS={};

  function countUp(el){
    var txt=el.getAttribute("data-final")||el.textContent;el.setAttribute("data-final",txt);
    var m=txt.match(/\d[\d,]*(\.\d+)?/);if(!m)return;
    var raw=m[0],dec=m[1]?m[1].length-1:0,comma=raw.indexOf(",")>=0,target=parseFloat(raw.replace(/,/g,""));
    var pre=txt.slice(0,m.index),post=txt.slice(m.index+raw.length);
    function fmt(v){var s=v.toFixed(dec);if(comma){var p=s.split(".");s=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,",")+(p[1]?"."+p[1]:"");}return pre+s+post;}
    var t0=performance.now(),D=1300;
    function tick(now){var k=Math.max(0,Math.min(1,(now-t0)/D)),e=1-Math.pow(1-k,3);el.textContent=fmt(target*e);if(k<1)requestAnimationFrame(tick);else el.textContent=txt;}
    requestAnimationFrame(tick);
  }

  var io=null;
  if(!REDUCE&&"IntersectionObserver" in window){
    document.documentElement.classList.add("anim");
    io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var el=e.target;el.classList.add("in");io.unobserve(el);
      var cs=el.querySelectorAll(".cnt");if(el.classList.contains("cnt"))countUp(el);cs.forEach(countUp);
      var h=el.getAttribute("data-hook");if(h&&HOOKS[h])HOOKS[h]();});},{threshold:.14,rootMargin:"0px 0px -6% 0px"});
  }
  function observe(root){if(!io)return;(root||document).querySelectorAll(".rv:not(.in)").forEach(function(el){io.observe(el);});}

  var D={
    ttt:{t:"Play Tic Tac Toe",v:"assets/ttt_L12.mp4",p:"assets/ttt_L12_poster.png",f:["Opus 5.5","Robota-Harness"],
      d:"Shared tools localize, pick and place the pieces.",
      s:["locate","pick","place","home","wait","pick","place","home","wait","pick","place","home","wait","pick","place","home","wait","pick","place"]},
    kong:{t:"Make Kong",v:"assets/kong_r5_L13.mp4",p:"assets/kong_r5_L13_poster.png",f:["Opus 5.5","Robota-Harness"],
      d:"Wait for the discard, read the row, tip three tiles face up, then stand a fourth with stand_up: a mid-air hand-over between the arms, paused once for the model to check the print.",
      s:["wait","row_views","tip_over","tip_over","tip_over","home","pick","stand_up","stand_up"]},
    pear:{t:"Stack Blocks with PEAR",v:"assets/pear_stack_L14.mp4",p:"assets/pear_stack_L14_poster.png",f:["PEAR","Robota-Harness"],
      d:"PEAR uses shared manipulation tools to stack blocks.",
      s:["pick","place","pick","place","place","pick","pick","home","pick","place","home"]}
  };
  var dv=document.getElementById("demo-v");
  function setDemo(k,first){var x=D[k];
    function apply(){window.RobotaMedia.setSource(dv,x.v,{poster:x.p,autoplay:true});dv.classList.remove("fade");
      document.getElementById("demo-t").textContent=x.t;
      document.getElementById("demo-f").innerHTML=x.f.map(function(s){return "<span>"+s+"</span>";}).join("");
      document.getElementById("demo-d").textContent=x.d;
      document.getElementById("demo-s").innerHTML=x.s.map(function(s){return '<span class="'+(/^(pick|place|tip_over|stand_up)$/.test(s)?"k":"")+'">'+s+"</span>";}).join("");}
    if(first||REDUCE)apply();else{dv.classList.add("fade");setTimeout(apply,220);}
    document.querySelectorAll('[id^="d-"]').forEach(function(b){b.setAttribute("aria-pressed",b.getAttribute("data-k")===k?"true":"false");});}
  document.querySelectorAll('[id^="d-"]').forEach(function(b){b.addEventListener("click",function(){setDemo(b.getAttribute("data-k"));});});
  setDemo("ttt",true);

  var GR=["Open","Generalization","Generalization (random)","Precision","Long-Horizon","Memory"];
  var OP=[[0, "Align blocks"], [0, "Classify objects by language"], [0, "Pick from conveyor by image"], [0, "Solve equation"], [0, "Stack blocks by language"], [0, "Store tools in toolbox"], [1, "Arrange largest number"], [1, "Hang mugs"], [1, "Make toast"], [1, "Pack objects into box"], [1, "Sort nesting dolls by size"], [1, "Stack blocks"], [1, "Stack bowls"], [2, "Arrange largest number"], [2, "Hang mugs"], [2, "Make toast"], [2, "Pack objects into box"], [2, "Sort nesting dolls by size"], [2, "Stack blocks"], [2, "Stack bowls"], [3, "Build tower"], [3, "Fasten screws"], [3, "Insert tubes"], [3, "Play xylophone"], [3, "Pour balls into vase"], [4, "Classify objects"], [4, "Make kong"], [4, "Organize table"], [4, "Play stacking toy"], [4, "Play tic tac toe"], [5, "Imitate sorting sequence"], [5, "Match and pick from conveyor"], [5, "Press by number"], [5, "Swap blocks"]];

  (function(){var svg=document.getElementById("unisvg");if(!svg)return;
    var cx=320,cy=210,R=158,PT=[],slots=OP.length+GR.length,step=2*Math.PI/slots,out="",slot=0,gi=-1,labels=[];
    out+='<circle class="orbit" cx="'+cx+'" cy="'+cy+'" r="74"/><circle class="hubring" cx="'+cx+'" cy="'+cy+'" r="58"/><circle class="hubring b" cx="'+cx+'" cy="'+cy+'" r="58"/>';
    OP.forEach(function(r,i){if(r[0]!==gi){if(gi>=0)slot++;gi=r[0];labels.push({g:gi,a0:slot});}
      var a=-Math.PI/2+slot*step,x=cx+R*Math.cos(a),y=cy+R*Math.sin(a),x0=cx+60*Math.cos(a),y0=cy+60*Math.sin(a),len=(R-66).toFixed(1);
      out+='<line class="spk" x1="'+x0.toFixed(1)+'" y1="'+y0.toFixed(1)+'" x2="'+(cx+(R-7)*Math.cos(a)).toFixed(1)+'" y2="'+(cy+(R-7)*Math.sin(a)).toFixed(1)+'" style="--i:'+i+';--len:'+len+';stroke-dasharray:'+len+'"/>';
      PT.push([x0,y0,cx+(R-7)*Math.cos(a),cy+(R-7)*Math.sin(a)]);out+='<circle class="pls" r="4.5" cx="'+x0.toFixed(1)+'" cy="'+y0.toFixed(1)+'"/>';out+='<circle class="tdot" cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="7"><title>'+r[1]+(r[0]===2?' (random)':'')+' · '+GR[r[0]]+'</title></circle>';
      labels[labels.length-1].a1=slot;slot++;});
    labels.forEach(function(L){var a=-Math.PI/2+((L.a0+L.a1)/2)*step,x=cx+(R+34)*Math.cos(a),y=cy+(R+34)*Math.sin(a),anc=Math.cos(a)>.25?"start":(Math.cos(a)<-.25?"end":"middle");
      out+='<text class="ulab" x="'+x.toFixed(1)+'" y="'+(y+4).toFixed(1)+'" text-anchor="'+anc+'">'+GR[L.g]+'</text>';});
    out+='<circle class="hub" cx="'+cx+'" cy="'+cy+'" r="58"/><text class="hubt" x="'+cx+'" y="'+(cy-4)+'" text-anchor="middle" font-size="22">One</text><text class="hubt" x="'+cx+'" y="'+(cy+18)+'" text-anchor="middle" font-size="15">harness</text>';
    svg.innerHTML=out;
    var pl=svg.querySelectorAll(".pls"),td=svg.querySelectorAll(".tdot"),n=PT.length,PER=3.4,TR=.75,t=0,run=false,last=0;
    function fr(now){if(!run)return;var d=Math.min(.05,(now-last)/1000);last=now;t+=d;
      for(var i=0;i<n;i++){var ph=((t-i*PER/n)%PER+PER)%PER,q=PT[i];
        if(ph<TR){var k=ph/TR,e=k*k*(3-2*k);pl[i].setAttribute("cx",(q[0]+(q[2]-q[0])*e).toFixed(1));pl[i].setAttribute("cy",(q[1]+(q[3]-q[1])*e).toFixed(1));pl[i].style.opacity=1;}
        else pl[i].style.opacity=0;
        var hit=ph>=TR&&ph<TR+.6;if(hit!==td[i]._h){td[i]._h=hit;td[i].classList.toggle("hit",hit);}}
      requestAnimationFrame(fr);}
    if(!REDUCE&&"IntersectionObserver" in window)new IntersectionObserver(function(es){var v=es[0].isIntersecting;if(v&&!run){run=true;last=performance.now();requestAnimationFrame(fr);}else if(!v)run=false;},{threshold:.15}).observe(svg);
  })();


  function renderWild(){var el=document.getElementById("wildchart");if(!el)return;
    var X=Array.from({length:31},function(_,i){return i;});
    var WL=[{n:"From scratch",c:"#6b6b6b",d:"6 5",v:[0.166975, 0.17687, 0.218535, 0.2338125, 0.30048, 0.31159000000000003, 0.3143675, 0.3341575, 0.3341575, 0.33572, 0.355515, 0.3638475, 0.3638475, 0.3638475, 0.3638475, 0.36612, 0.36612, 0.39112, 0.394245, 0.394245, 0.394245, 0.4025775, 0.4025775, 0.40414, 0.40414, 0.4124725, 0.4124725, 0.4124725, 0.4124725, 0.4124725, 0.4124725]},
            {n:"Harness Pre-training",c:"var(--s-pre)",d:"",v:[0.1293375, 0.1954825, 0.30798000000000003, 0.328815, 0.328815, 0.3371475, 0.3371475, 0.3477525, 0.3732725, 0.37796, 0.383515, 0.4038275, 0.4038275, 0.41664, 0.436535, 0.441535, 0.45039, 0.45872250000000003, 0.45872250000000003, 0.45872250000000003, 0.45872250000000003, 0.45872250000000003, 0.45872250000000003, 0.460995, 0.460995, 0.460995, 0.460995, 0.460995, 0.4632675, 0.4632675, 0.4632675]},
            {n:"Robota-Harness",c:"var(--fb-g)",d:"",v:[0.1664875, 0.26406, 0.4145775, 0.46077, 0.48993749999999997, 0.50296, 0.5187575, 0.5187575, 0.5187575, 0.5187575, 0.52032, 0.52032, 0.5494875, 0.5494875, 0.566155, 0.6300475, 0.63005, 0.63005, 0.6323225, 0.640655, 0.640655, 0.6429275, 0.6429275, 0.6429275, 0.665145, 0.665145, 0.665145, 0.665145, 0.6818175, 0.6818175, 0.6818175]}];
    var W=Math.max(220,el.clientWidth||640),H=W<420?280:320,L=34,Rm=52,T=14,B=40,sx=function(x){return L+(W-L-Rm)*x/30;},sy=function(y){return T+(H-T-B)*(1-y/0.75);};
    function smooth(P){var n=P.length,d=[],m=[],i;for(i=0;i<n-1;i++)d[i]=(P[i+1][1]-P[i][1])/(P[i+1][0]-P[i][0]);
      m[0]=d[0];m[n-1]=d[n-2];for(i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:(d[i-1]+d[i])/2;
      for(i=0;i<n-1;i++){if(d[i]===0){m[i]=m[i+1]=0;continue;}var a=m[i]/d[i],b=m[i+1]/d[i],q=a*a+b*b;if(q>9){var t=3/Math.sqrt(q);m[i]=t*a*d[i];m[i+1]=t*b*d[i];}}
      var p="M"+P[0][0].toFixed(1)+","+P[0][1].toFixed(1);
      for(i=0;i<n-1;i++){var h=(P[i+1][0]-P[i][0])/3;p+=" C"+(P[i][0]+h).toFixed(1)+","+(P[i][1]+m[i]*h).toFixed(1)+" "+(P[i+1][0]-h).toFixed(1)+","+(P[i+1][1]-m[i+1]*h).toFixed(1)+" "+P[i+1][0].toFixed(1)+","+P[i+1][1].toFixed(1);}
      return p;}
    var s='<svg viewBox="0 0 '+W+' '+H+'" width="100%" role="img" aria-label="Mean best development progress against RSI steps: from scratch ends at 0.412, from Harness Pre-training at 0.463, from Robota-Harness at 0.682"><defs><clipPath id="wclip"><rect id="wclipr" x="0" y="0" width="'+W+'" height="'+H+'"/></clipPath></defs>';
    [0,.2,.4,.6].forEach(function(y){s+='<line x1="'+L+'" x2="'+(W-Rm)+'" y1="'+sy(y)+'" y2="'+sy(y)+'" stroke="var(--fb-line)" stroke-width="1"/><text x="'+(L-8)+'" y="'+(sy(y)+4)+'" text-anchor="end" font-size="11" fill="var(--fb-muted)">'+y.toFixed(1)+'</text>';});
    [0,5,10,15,20,25,30].forEach(function(x){s+='<text x="'+sx(x)+'" y="'+(H-B+20)+'" text-anchor="middle" font-size="11" fill="var(--fb-muted)">'+x+'</text>';});
    s+='<text x="'+((L+W-Rm)/2)+'" y="'+(H-4)+'" text-anchor="middle" font-size="11" fill="var(--fb-muted)">RSI steps</text><g clip-path="url(#wclip)">';
    WL.forEach(function(w){
      var p=X.map(function(x,i){return (i?"L":"M")+sx(x).toFixed(1)+","+sy(w.v[i]).toFixed(1);}).join(" ");
      s+='<path d="'+p+'" fill="none" stroke="'+w.c+'" stroke-width="'+(w.n==="Robota-Harness"?3:2)+'" stroke-dasharray="'+w.d+'" stroke-linejoin="round" stroke-linecap="round"/>';
      [0,6,12,18,24,30].forEach(function(i){s+='<circle cx="'+sx(X[i])+'" cy="'+sy(w.v[i])+'" r="4" fill="'+w.c+'" stroke="var(--fb-card)" stroke-width="2"><title>'+w.n+', '+X[i]+' RSI steps: '+w.v[i].toFixed(3)+'</title></circle>';});
      s+='<text x="'+(sx(30)+10)+'" y="'+(sy(w.v[30])+4)+'" font-size="12" fill="var(--fb-ink-2)">'+w.v[30].toFixed(3)+'</text>';
    });
    el.innerHTML=s+'</g></svg>';
    HOOKS.wild=function(){var r=document.getElementById("wclipr");if(!r)return;var t0=performance.now(),D=1600;
      function tick(now){var k=Math.max(0,Math.min(1,(now-t0)/D)),e=1-Math.pow(1-k,3);r.setAttribute("width",(W*e).toFixed(1));if(k<1)requestAnimationFrame(tick);}
      r.setAttribute("width","0");requestAnimationFrame(tick);};
  }
  renderWild();window.addEventListener("resize",renderWild);

  var PAIRS={
    t3:{note:"Execution examples for placing an object in a drawer.",o:"assets/libero/final/ours_t3_r10.mp4",a:"assets/libero/final/opus_t3_r10.mp4",ok:[null,null]},
    t9:{note:"Execution examples for placing an object in a microwave.",o:"assets/libero/final/ours_t9_r10.mp4",a:"assets/libero/final/opus_t9_r10.mp4",ok:[null,null]}
  };
  var vo=document.getElementById("pv-ours"),va=document.getElementById("pv-opus");
  function setPair(k){var p=PAIRS[k];window.RobotaMedia.setSource(vo,p.o,{poster:p.o.replace(".mp4","_poster.webp"),autoplay:true});va.closest("figure").hidden=!p.a;if(p.a)window.RobotaMedia.setSource(va,p.a,{poster:p.a.replace(".mp4","_poster.webp"),autoplay:true});else{va.removeAttribute("src");va.load();}document.getElementById("pair-note").textContent=p.note;
    [["pc-ours",p.ok[0]],["pc-opus",p.ok[1]]].forEach(function(x){if(x[1]===null)return;var e=document.getElementById(x[0]);e.textContent=x[1]?"success":"failure";e.className=x[1]?"ok":"no";});
    document.querySelectorAll(".pairbar button").forEach(function(b){var on=b.getAttribute("data-k")===k;b.setAttribute("aria-pressed",on?"true":"false");b.classList.toggle("fill",on);});}
  document.querySelectorAll(".pairbar button").forEach(function(b){b.addEventListener("click",function(){setPair(b.getAttribute("data-k"));});});
  setPair("t3");
  document.querySelector(".run-details").addEventListener("toggle",function(){window.RobotaMedia.refresh(vo);window.RobotaMedia.refresh(va);});

  var ex=document.getElementById("expand");
  ex.addEventListener("click",function(){var open=ex.textContent==="Expand all";document.querySelectorAll("#faq details").forEach(function(d){d.open=open;});ex.textContent=open?"Collapse all":"Expand all";});
  observe();
})();

(function(){
  var links=Array.from(document.querySelectorAll(".section-links a"));
  var groups=[{id:"pipeline",start:"pipeline",end:"inheritance"},{id:"results",start:"results",end:"after"},{id:"robot",start:"robot",end:"demos"}];
  var pending=false;
  function update(){pending=false;var current="";groups.forEach(function(g){var a=document.getElementById(g.start).getBoundingClientRect(),b=document.getElementById(g.end).getBoundingClientRect();if(a.top<=180&&b.bottom>180)current=g.id;});links.forEach(function(a){if(a.hash==="#"+current)a.setAttribute("aria-current","location");else a.removeAttribute("aria-current");});}
  window.addEventListener("scroll",function(){if(!pending){pending=true;requestAnimationFrame(update);}},{passive:true});update();
})();

(function () {
  var wrap = document.querySelector(".codewrap");
  if (!wrap) return;
  function reset() { wrap.removeAttribute("data-tooltip-dismissed"); }
  wrap.addEventListener("pointerenter", reset);
  wrap.addEventListener("focusin", reset);
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") wrap.setAttribute("data-tooltip-dismissed", "");
  });
})();
