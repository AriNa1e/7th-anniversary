/* =====================================================================
   puzzle.js  -  the flowers + the heart puzzle + the finale
   ---------------------------------------------------------------------
   WHAT HAPPENS, IN ORDER
   1. Flowers are drawn into the corners (hand-built SVG, no images needed).
   2. The heart shows whole, then breaks into 6 pieces and they scatter.
   3. She drags the pieces back. Near the right spot the outline glows,
      and the piece snaps in when it is close enough.
   4. When all pieces are in: the cracks fade, the heart beats once, then a
      copy of the heart grows until it fills the screen, the garden
      (garden.js) is switched on underneath, and the heart fades away.
   ---------------------------------------------------------------------
   THINGS YOU MIGHT WANT TO CHANGE
   - SNAP ........ how close (in px) a piece must be to snap. Bigger = easier.
   - PIECES ...... p = the jigsaw cut shape, c = piece colour,
                   o = where the piece lands when the heart breaks apart.
   - Timings ..... the numbers inside wait(function(){...}, 1800) are
                   milliseconds. Change them to speed things up or slow down.
   - The page text (heading etc.) lives in index.html, not here.
   ===================================================================== */

(function(){
  /* ---------- flowers (hand-built SVG: camellias have smooth rounded petals, carnations are ruffled) ---------- */
  var TAU=Math.PI*2;
  function r1(n){return Math.round(n*10)/10;}
  function petal(l,w){return "M0 0C"+r1(-w)+" "+r1(-l*.3)+" "+r1(-w*1.1)+" "+r1(-l*.95)+" 0 "+r1(-l)+"C"+r1(w*1.1)+" "+r1(-l*.95)+" "+r1(w)+" "+r1(-l*.3)+" 0 0Z";}
  function camellia(x,y,R,pal,rot){
    var s='<g transform="translate('+x+' '+y+') rotate('+rot+')">';
    [[7,1,0],[6,.8,26],[6,.6,12],[5,.4,40]].forEach(function(l){
      for(var k=0;k<l[0];k++) s+='<path d="'+petal(R*l[1],R*l[1]*.62)+'" transform="rotate('+r1(l[2]+k*360/l[0])+')" fill="url(#'+pal+')" stroke="rgba(170,50,90,.22)" stroke-width=".7"/>';
    });
    for(var i=0;i<18;i++){var a=i*2.4,d=R*.028*Math.sqrt(i)*2.2;
      s+='<circle cx="'+r1(Math.cos(a)*d)+'" cy="'+r1(Math.sin(a)*d)+'" r="'+r1(R*.04)+'" fill="#f5c451" stroke="#d9992b" stroke-width=".4"/>';}
    return s+'</g>';
  }
  function scallop(r,n,b){
    var d="";
    for(var j=0;j<n;j++){var a0=j/n*TAU,a1=(j+1)/n*TAU,am=(a0+a1)/2,c=r*(1+b);
      if(!j) d+="M"+r1(r*Math.cos(a0))+" "+r1(r*Math.sin(a0));
      d+="Q"+r1(c*Math.cos(am))+" "+r1(c*Math.sin(am))+" "+r1(r*Math.cos(a1))+" "+r1(r*Math.sin(a1));}
    return d+"Z";
  }
  function carnation(x,y,R,pal,rot){
    var s='<g transform="translate('+x+' '+y+') rotate('+rot+')">';
    [[1,16],[.8,14],[.6,12],[.4,10],[.2,8]].forEach(function(l,i){
      var r=R*l[0],n=l[1];
      s+='<g transform="rotate('+(i*11)+')"><path d="'+scallop(r,n,.2)+'" fill="url(#'+pal+')" stroke="rgba(140,30,60,.28)" stroke-width=".7"/>';
      for(var m=0;m<n;m++){var a=(m+.5)/n*TAU;
        s+='<path d="M'+r1(Math.cos(a)*r*.22)+' '+r1(Math.sin(a)*r*.22)+'L'+r1(Math.cos(a)*r*.95)+' '+r1(Math.sin(a)*r*.95)+'" stroke="rgba(120,20,50,.2)" stroke-width=".7" fill="none"/>';}
      s+='</g>';
    });
    return s+'</g>';
  }
  function leaf(x,y,l,rot,w){w=w||.2;
    return '<g transform="translate('+x+' '+y+') rotate('+rot+')"><path d="M0 0C'+r1(l*.3)+' '+r1(-l*w*1.4)+' '+r1(l*.8)+' '+r1(-l*w*1.1)+' '+l+' 0C'+r1(l*.8)+' '+r1(l*w*1.1)+' '+r1(l*.3)+' '+r1(l*w*1.4)+' 0 0Z" fill="#a9c79b" stroke="#86aa7b" stroke-width=".6"/><path d="M0 0L'+r1(l*.9)+' 0" stroke="#86aa7b" stroke-width=".6"/></g>';
  }
  var GR='<defs>'
    +'<linearGradient id="cgA" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ee7f9d"/><stop offset=".55" stop-color="#f9b7c8"/><stop offset="1" stop-color="#ffe6ec"/></linearGradient>'
    +'<linearGradient id="cgB" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#f3a9bb"/><stop offset=".5" stop-color="#fde1e5"/><stop offset="1" stop-color="#fffaf6"/></linearGradient>'
    +'<radialGradient id="cnA"><stop offset="0" stop-color="#c93a5e"/><stop offset=".6" stop-color="#e8708d"/><stop offset="1" stop-color="#ffb0c2"/></radialGradient>'
    +'<radialGradient id="cnB"><stop offset="0" stop-color="#ef8ea6"/><stop offset=".7" stop-color="#ffd2da"/><stop offset="1" stop-color="#fff1ef"/></radialGradient></defs>';
  var X=leaf(25,262,130,-28)+leaf(20,255,115,-62)+leaf(30,270,120,-5)+leaf(10,240,100,-85,.12)
    +camellia(78,205,70,"cgA",8)+carnation(185,232,46,"cnA",0)+camellia(150,128,34,"cgB",20)+carnation(40,120,30,"cnB",15);
  var Y=leaf(30,265,125,-15)+leaf(15,250,120,-48)+leaf(25,260,105,-78,.12)
    +camellia(62,214,60,"cgB",0)+carnation(150,190,50,"cnB",5)+camellia(215,255,30,"cgA",30)+carnation(95,105,30,"cnA",0)+camellia(30,140,26,"cgA",10);
  function cl(c,g){return '<div class="fc '+c+'"><div class="fi"><div class="fs"><svg viewBox="0 0 280 280">'+GR+g+'</svg></div></div></div>';}
  var flowers=document.getElementById("flowers");
  flowers.innerHTML=cl("bl",X)+cl("br",Y)+cl("tl",Y)+cl("tr",X);

  /* ---------- the heart puzzle ---------- */
  // HEART is the outline shape. PIECES cut it into 6 jigsaw regions (coordinates are in the heart's own 0-200 space).
  var HEART="M100 182C22 122-4 64 34 28C64 0 94 20 100 46C106 20 136 0 166 28C204 64 178 122 100 182Z";
  var PIECES=[
    {p:"-20,-20 100,-20 100,55 55,75 -20,65",       c:"#f26b86", o:[-30,241]},
    {p:"100,-20 220,-20 220,65 145,75 100,55",      c:"#f58a7e", o:[26,233]},
    {p:"-20,65 55,75 85,125 -20,120",               c:"#ee7a9a", o:[1,262]},
    {p:"55,75 100,55 145,75 115,125 85,125",        c:"#f9a08f", o:[19,256]},
    {p:"145,75 220,65 220,120 115,125",             c:"#f7788f", o:[30,273]},
    {p:"-20,120 85,125 115,125 220,120 220,220 -20,220", c:"#f4907f", o:[4,272]}
  ];
  // SNAP = snapping distance. Raise it (e.g. 26) if the puzzle feels too fussy.
  var N=PIECES.length, SNAP=18, locked=0, ready=false, finished=false;
  var rm=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  function wait(fn,ms){setTimeout(fn,rm?10:ms);}

  var defs='<filter id="sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="7" stdDeviation="5" flood-color="#5a2340" flood-opacity=".3"/></filter>'
    +'<path id="hp" d="'+HEART+'"/><clipPath id="hc"><use href="#hp"/></clipPath>';
  var body='';
  PIECES.forEach(function(d,i){
    defs+='<clipPath id="pc'+i+'"><polygon points="'+d.p+'"/></clipPath>';
    body+='<g class="piece" data-i="'+i+'" tabindex="0" role="button" aria-label="Heart piece '+(i+1)+' of '+N+'" style="--c:'+d.c+';transform:translate(0px,0px)">'
      +'<g class="body"><g clip-path="url(#pc'+i+')"><use href="#hp" class="fill"/></g>'
      +'<g clip-path="url(#hc)"><polygon class="seam" points="'+d.p+'"/></g></g></g>';
  });
  var board=document.getElementById("board");
  board.innerHTML='<svg class="puzzle" id="svg" viewBox="0 0 400 620" preserveAspectRatio="xMidYMin meet"><defs>'+defs+'</defs>'
    +'<g transform="translate(70,26) scale(1.3)"><use href="#hp" class="outline" id="outline"/><g id="pieces">'+body+'</g></g></svg>';

  var svg=document.getElementById("svg"), pieces=document.getElementById("pieces"),
      outline=document.getElementById("outline"), count=document.getElementById("count");
  var els=[].slice.call(pieces.children), off=els.map(function(){return [0,0];});

  function put(i,x,y){off[i]=[x,y];els[i].style.transform="translate("+x+"px,"+y+"px)";}
  function pt(e){var p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(pieces.getScreenCTM().inverse());}
  function setCount(){count.textContent=locked?(locked+" of "+N+" pieces back"):"";}

  // STEP 2: the whole heart shows for a moment (2000 ms), then breaks apart
  wait(function(){
    svg.classList.add("broken");
    els.forEach(function(el,i){
      el.classList.add("glide");
      el.querySelector(".body").setAttribute("filter","url(#sh)");
      put(i,PIECES[i].o[0]+(Math.random()*16-8),PIECES[i].o[1]+(Math.random()*16-8));
    });
    wait(function(){els.forEach(function(el){el.classList.remove("glide");});ready=true;},950);
  },2000);

  // dragging (coordinates are read in the heart's own scaled space, so offsets match the snap distance)
  var cur=null;
  svg.addEventListener("pointerdown",function(e){
    var el=e.target.closest&&e.target.closest(".piece");
    if(!ready||!el||el.classList.contains("locked")) return;
    e.preventDefault();
    var i=+el.dataset.i, s=pt(e);
    cur={el:el,i:i,sx:s.x,sy:s.y,ox:off[i][0],oy:off[i][1]};
    pieces.appendChild(el); el.classList.add("moving"); el.classList.remove("snap");
  });
  window.addEventListener("pointermove",function(e){
    if(!cur) return;
    var s=pt(e), x=cur.ox+(s.x-cur.sx), y=cur.oy+(s.y-cur.sy);
    put(cur.i,x,y);
    outline.classList.toggle("near",Math.hypot(x,y)<SNAP*2);
  });
  function drop(){
    if(!cur) return;
    var c=cur; cur=null; c.el.classList.remove("moving"); outline.classList.remove("near");
    if(Math.hypot(off[c.i][0],off[c.i][1])<SNAP) lock(c.i);
  }
  window.addEventListener("pointerup",drop);
  window.addEventListener("pointercancel",drop);
  svg.addEventListener("keydown",function(e){   // keyboard: Enter or Space places the focused piece
    var el=e.target.closest&&e.target.closest(".piece");
    if(ready&&el&&(e.key==="Enter"||e.key===" ")){e.preventDefault();lock(+el.dataset.i);}
  });

  function lock(i){
    var el=els[i]; if(el.classList.contains("locked")) return;
    el.classList.add("snap","locked"); el.setAttribute("tabindex","-1");
    put(i,0,0);
    pieces.insertBefore(el,pieces.firstChild);
    wait(function(){el.querySelector(".body").removeAttribute("filter");},330);
    locked++; setCount();
    if(locked===N) complete();
  }

  // STEP 4: the cracks vanish, the heart beats once, then it expands and the garden appears.
  // Timings: 300 = cracks start fading, 1800 = heart starts growing, 1900 after that = garden revealed.
  function complete(){
    if(finished) return; finished=true;
    document.getElementById("copy").classList.add("out");
    wait(function(){svg.classList.add("done-puzzle");},300);
    wait(function(){
      var r=outline.getBoundingClientRect(), bb=document.getElementById("hp").getBBox();
      var cx=r.left+r.width/2, cy=r.top+r.height/2, vw=innerWidth, vh=innerHeight;
      var d=Math.max(Math.hypot(cx,cy),Math.hypot(vw-cx,cy),Math.hypot(cx,vh-cy),Math.hypot(vw-cx,vh-cy));
      var g=document.createElement("div"); g.className="grow";
      g.style.cssText="left:"+r.left+"px;top:"+r.top+"px;width:"+r.width+"px;height:"+r.height+"px;--s:"+(d/(0.2*r.width)*1.15);
      g.innerHTML='<svg viewBox="'+bb.x+' '+bb.y+' '+bb.width+' '+bb.height+'" preserveAspectRatio="none"><path d="'+HEART+'"/></svg>';
      document.body.appendChild(g);
      svg.style.visibility="hidden";
      flowers.classList.add("hide");
      requestAnimationFrame(function(){requestAnimationFrame(function(){g.classList.add("go");});});
      wait(function(){   // the heart now fills the screen: it melts away and the garden blooms underneath
        document.getElementById("welcome").classList.add("show");
        document.body.classList.add("done");
        g.classList.add("out");
        wait(function(){g.remove();},1400);
      },1900);
    },1800);
  }
})();
