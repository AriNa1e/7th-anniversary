/* =====================================================================
   garden.js  -  the garden hub (the page after the puzzle)
   ---------------------------------------------------------------------
   WHAT IT DOES
   - Draws the winding path, scatters natural cobblestones along it, and
     draws all the plants, trees, flowers, lamps and benches into the
     SVG that is in index.html (the empty <g id="..."> placeholders).
   - Makes the four places clickable (mouse, touch and keyboard) and
     opens the matching page.
   ---------------------------------------------------------------------
   MOST USEFUL PLACE TO EDIT:  the PAGES object further down.
   That is where the title, text and colours of the four pages live.
   When you are ready to add real content (songs, photos, voice messages)
   you will replace the "Coming soon" card for each page.
   ---------------------------------------------------------------------
   OTHER THINGS YOU CAN TWEAK
   - PATHS ......... the path shapes (SVG path data) and their widths.
   - The lists of [x, y] numbers in the "filling the garden" section are
     where flowers, mushrooms, trees etc. sit. Add/remove pairs to change them.
     BACK things are drawn under the path, FRONT things on top of it.
   - On wide screens (PC / tablet landscape) extra scenery is added to the
     sides by the sides() function so the garden fills the screen.
   - Colours of leaves: the GRN list.
   - want(...) ... the lines near the top that connect a place to its page file (kitchen.js, farm.js, lake.js).
                  Add one for the wedding area later. If a file is missing, that place just shows "Coming soon".
   - Hover animations live in style.css (search "house", "farm", "lake", "wedding").
   ===================================================================== */

(function(){
  var NS="http://www.w3.org/2000/svg", svg=document.querySelector(".scene"), seed=11;
  function rnd(){seed=seed*16807%2147483647;return seed/2147483647;}
  function el(t,a,p){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);p.appendChild(e);return e;}
  // flowers: camellias have smooth rounded petals, carnations are ruffled (not balls!)
  var T=Math.PI*2;
  function f(n){return Math.round(n*10)/10;}
  function pet(l,w){return "M0 0C"+f(-w)+" "+f(-l*.3)+" "+f(-w*1.1)+" "+f(-l*.95)+" 0 "+f(-l)+"C"+f(w*1.1)+" "+f(-l*.95)+" "+f(w)+" "+f(-l*.3)+" 0 0Z";}
  function ruff(r,n){var d="";for(var j=0;j<n;j++){var a0=j/n*T,a1=(j+1)/n*T,am=(a0+a1)/2,c=r*1.24;
    if(!j) d+="M"+f(r*Math.cos(a0))+" "+f(r*Math.sin(a0));
    d+="Q"+f(c*Math.cos(am))+" "+f(c*Math.sin(am))+" "+f(r*Math.cos(a1))+" "+f(r*Math.sin(a1));}return d+"Z";}
  function flower(R,k){
    var g=["hA","hB","hC","hD"][k], s="";
    if(k<2){ [[6,1,0],[5,.72,30],[5,.46,14]].forEach(function(l){for(var i=0;i<l[0];i++)
        s+='<path d="'+pet(R*l[1],R*l[1]*.62)+'" transform="rotate('+f(l[2]+i*360/l[0])+')" fill="url(#'+g+')" stroke="rgba(170,50,90,.35)" stroke-width=".6"/>';});
      return s+'<circle r="'+f(R*.15)+'" fill="#f5c451"/>'; }
    [[1,11,0],[.7,9,12],[.42,7,0]].forEach(function(l){
      s+='<path d="'+ruff(R*l[0]*.82,l[1])+'" transform="rotate('+l[2]+')" fill="url(#'+g+')" stroke="rgba(140,30,60,.4)" stroke-width=".6"/>';});
    return s;
  }
  function at(x,y,R,k,rot){return '<g transform="translate('+x+' '+y+') rotate('+(rot||0)+')">'+flower(R,k)+'</g>';}

  // the winding path: sandy trail with an edge, then natural cobblestones packed loosely (no grid)
  // PATHS: [svg path, width]. The first is the main trail, the others branch to each place.
  var PATHS=[["M200 222C204 260 210 285 206 305C200 340 192 355 194 385C196 420 206 440 204 462C202 490 192 505 196 522C198 540 200 550 200 565",40],
    ["M198 345C170 335 140 352 106 354",26],["M206 302C228 306 246 340 262 358",26],["M204 462C186 458 172 474 156 472",26],["M198 520C220 520 232 546 248 552",26]];
  var gfx=svg.querySelector("#pathgfx"), stones=svg.querySelector("#stones"), n=0, placed=[], tint=["#f7f0e2","#efe4d0","#e8dcc6","#f3e8e0"];
  PATHS.forEach(function(P){el("path",{d:P[0],stroke:"#d8bf8e","stroke-width":P[1]+8},gfx);});
  var fills=PATHS.map(function(P){return el("path",{d:P[0],stroke:"#f0e0b8","stroke-width":P[1]+2},gfx);});
  fills.forEach(function(p,pi){
    var w=PATHS[pi][1], L=p.getTotalLength();
    for(var l=3;l<L-2;l+=4){
      var a=p.getPointAtLength(l), b=p.getPointAtLength(Math.min(l+2,L)), dx=b.x-a.x, dy=b.y-a.y, m=Math.hypot(dx,dy)||1, nx=-dy/m, ny=dx/m;
      for(var t=0;t<2;t++){
        var r=4.5+rnd()*3.5, o=(rnd()*2-1)*(w/2-r+1), x=a.x+nx*o, y=a.y+ny*o, good=true;
        for(var i=0;i<placed.length;i++){var q=placed[i]; if(Math.hypot(q[0]-x,q[1]-y)<(q[2]+r)*.95){good=false;break;}}
        if(good){placed.push([x,y,r]); el("ellipse",{cx:f(x),cy:f(y),rx:f(r*1.15),ry:f(r*.85),"class":"stone",style:"--i:"+(n++)+";fill:"+tint[(rnd()*4)|0]},stones);}
      }
      if(rnd()<.55){var eo=(rnd()<.5?-1:1)*(w/2+1.5), er=2.4+rnd()*1.6;   // little border rocks along the path edge
        el("ellipse",{cx:f(a.x+nx*eo),cy:f(a.y+ny*eo),rx:f(er*1.2),ry:f(er),"class":"stone",style:"--i:"+(n++)+";fill:#d9cdb6;stroke:#b3a27f"},stones);}
      if(rnd()<.05){var to=(rnd()<.5?-1:1)*(w/2+4), tx=a.x+nx*to, ty=a.y+ny*to;   // grass tufts poking out at the edge
        el("path",{d:"M"+f(tx)+" "+f(ty)+"q-2-6-4-8M"+f(tx)+" "+f(ty)+"q0-8 1-10M"+f(tx)+" "+f(ty)+"q2-6 5-8",stroke:"#6fb04a","stroke-width":1.8,fill:"none","stroke-linecap":"round","class":"stone"},stones);}
    }
  });
  // ---- real plants: pointed leaves, ruffled foliage, strawberries ----
  var GRN=["#4f9d3f","#5fae45","#6fbf4a","#82cc58"];
  function lfp(l,w){return "M0 0C"+f(-w)+" "+f(-l*.35)+" "+f(-w*.7)+" "+f(-l*.8)+" 0 "+f(-l)+"C"+f(w*.7)+" "+f(-l*.8)+" "+f(w)+" "+f(-l*.35)+" 0 0Z";}
  function lf(l,w,rot,fill){return '<path d="'+lfp(l,w)+'" transform="rotate('+rot+')" fill="'+fill+'" stroke="rgba(40,100,40,.5)" stroke-width=".7"/>';}
  function bush(x,y,S,k){
    var s='<g transform="translate('+x+' '+y+') scale('+S+')"><ellipse cy="1" rx="28" ry="5" fill="rgba(50,90,30,.2)"/>';
    [[32,14,[-72,-44,-16,14,42,70],0],[25,12,[-58,-30,-2,28,56],1],[18,10,[-42,-14,14,42],2]].forEach(function(r){
      r[2].forEach(function(a,i){s+=lf(r[0],r[1],a+(i%2?3:-3),GRN[(r[3]+(i%2))%4]);});});
    if(k!=null)[[-16,-24],[10,-30],[24,-16],[-3,-18]].forEach(function(p,i){s+=at(p[0],p[1],6,(k+i)%4,i*40);});
    return s+'</g>';
  }
  function tree(x,y,S,fruit){
    var s='<g transform="translate('+x+' '+y+') scale('+S+')"><ellipse cy="2" rx="24" ry="5" fill="rgba(50,90,30,.22)"/>'
      +'<path class="o" d="M-6 0Q-4 -16 -8 -30L8 -30Q4 -16 6 0Z" fill="#a8734f"/><path d="M0 -14Q-10 -26 -16 -34M0 -18Q9 -28 14 -36" stroke="#6b4a3a" stroke-width="3" fill="none" stroke-linecap="round"/>'
      +'<path class="o" d="'+ruff(26,8)+'" transform="translate(0 -48)" fill="#4f9d3f"/>'
      +'<path class="o" d="'+ruff(19,7)+'" transform="translate(-2 -52) rotate(12)" fill="#6fbf4a"/>'
      +'<path d="'+ruff(11,6)+'" transform="translate(-4 -56)" fill="#82cc58" stroke="rgba(40,100,40,.4)" stroke-width=".7"/>';
    s+='<ellipse cx="7" cy="-40" rx="17" ry="11" fill="rgba(25,80,35,.2)"/><ellipse cx="-9" cy="-62" rx="12" ry="6" fill="rgba(255,255,255,.16)"/><path d="M-2 -4Q-3 -14 -2 -24M3 -6Q4 -16 3 -26" stroke="rgba(80,40,20,.45)" stroke-width="1.2" fill="none"/>';
    [[-18,-44,-50],[16,-42,40],[-6,-64,10],[8,-58,-20],[-20,-58,-70],[22,-56,60],[0,-40,0],[-12,-34,-30],[12,-34,30]].forEach(function(p){
      s+='<g transform="translate('+p[0]+' '+p[1]+') rotate('+p[2]+')">'+lf(9,4.5,0,"#9bdc6b")+'</g>';});
    if(fruit)[[-14,-38],[10,-46],[-4,-58],[18,-36],[-22,-52]].forEach(function(p){
      s+='<path d="M'+p[0]+' '+(p[1]-3)+'q1-3 3-4" stroke="#6b4a3a" stroke-width="1" fill="none"/><circle class="o" cx="'+p[0]+'" cy="'+p[1]+'" r="3.8" fill="#ef4f6a" stroke-width="1.2"/><circle cx="'+(p[0]-1.2)+'" cy="'+(p[1]-1.3)+'" r="1" fill="#fff" opacity=".7"/>';});
    return s+'</g>';
  }
  function conifer(x,y,S){return '<g transform="translate('+x+' '+y+') scale('+S+')"><path class="o" d="M0 -34L-8 -21L-4 -21L-11 -9L-5 -9L-13 4L13 4L5 -9L11 -9L4 -21L8 -21Z" fill="#4f9d3f" stroke-width="1.6"/><rect x="-2" y="4" width="4" height="5" fill="#8a5a44"/></g>';}
  function mush(x,y){return '<g transform="translate('+x+' '+y+')"><path class="o" d="M-2.5 0v4h5v-4" fill="#fff1d6"/><path class="o" d="M-7 0Q-8 -9 0 -10Q8 -9 7 0Z" fill="#ef4f6a"/><g fill="#fff"><circle cx="-3" cy="-5" r="1.4"/><circle cx="2.5" cy="-6.5" r="1.4"/><circle cx="3.2" cy="-2.5" r="1"/></g></g>';}
  function lamp(x,y){return '<g transform="translate('+x+' '+y+')"><circle class="glow" cy="-34" r="16" fill="rgba(255,226,122,.38)"/><path d="M0 0V-30" stroke="#5a4a42" stroke-width="3" stroke-linecap="round"/><path class="o" d="M-5 -30L-4 -40Q0 -44 4 -40L5 -30Z" fill="#ffe27a"/><path class="o" d="M-6 -41L0 -48L6 -41Z" fill="#5a4a42"/></g>';}
  function bench(x,y){return '<g transform="translate('+x+' '+y+')"><path d="M-11 -3V5M11 -3V5M-11 -16V-8M11 -16V-8" stroke="#6b4a3a" stroke-width="2.6" stroke-linecap="round"/><path class="o" d="M-14 -8H14V-3H-14Z" fill="#c98f68"/><path class="o" d="M-14 -16H14V-11H-14Z" fill="#c98f68"/></g>';}
  function fl(x,y,R,k,rot){return '<path d="M'+x+' '+y+'q2 7 0 14" stroke="#5a9a3c" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="'+(x+5)+'" cy="'+(y+9)+'" rx="5" ry="2.2" fill="#6fbf4a"/>'+at(x,y,R,k,rot);}

  // strawberry plants in the farm rows: serrated leaves with heart-shaped berries
  function berry(x,y,c){return '<g transform="translate('+x+' '+y+')"><path d="M0 0C-5 -2 -6 -8 -3.5 -10.5Q0 -12 3.5 -10.5C6 -8 5 -2 0 0Z" fill="'+c+'" stroke="#a02040" stroke-width=".7"/><g fill="#ffe27a"><ellipse cx="-2" cy="-7" rx=".6" ry=".9"/><ellipse cx="2" cy="-7" rx=".6" ry=".9"/><ellipse cx="0" cy="-4" rx=".6" ry=".9"/><ellipse cx="0" cy="-9" rx=".6" ry=".9"/></g><path d="M-3.5 -10.5L0 -8.5L3.5 -10.5L2 -12.5L0 -10.5L-2 -12.5Z" fill="#5fae45"/></g>';}
  function sleaf(sc,rot){return '<path d="M0 0C-8 -4 -10 -13 -5 -19L-2.5 -16.5L0 -21L2.5 -16.5L5 -19C10 -13 8 -4 0 0Z" transform="rotate('+rot+') scale('+sc+')" fill="#5fae45" stroke="#3e7d33" stroke-width=".8"/>';}
  var crops="";
  [326,348].forEach(function(y,ri){[274,302,330,358].forEach(function(x,ci){
    crops+='<g transform="translate('+x+' '+y+') scale(.85)"><g class="sway" style="animation-delay:-'+(rnd()*3).toFixed(1)+'s">'
      +sleaf(1,-62)+sleaf(1,62)+sleaf(1.1,-32)+sleaf(1.1,32)+sleaf(1.2,0)+berry(-12,-1,"#ef4f6a")+berry(12,-2,"#ff6b7a")+berry(1,-6,(ri+ci)%2?"#ef4f6a":"#ff6b7a")+'</g></g>';
  });});
  svg.querySelector("#crops").innerHTML=crops;
  svg.querySelector("#farmtree").innerHTML=tree(264,296,.62,true);
  svg.querySelector("#hbush").innerHTML=bush(154,350,.55,0)+bush(34,350,.5,1);
  svg.querySelector("#wbush").innerHTML=bush(266,594,.55,3)+bush(364,594,.55,0);

  // filling the garden: every [x, y] below is a position in the 400 x 660 garden drawing.
  // Two layers keep the depth right:
  //   BACK  (#decor)  = hills, trees, grass. Drawn BEFORE the path, so the path covers them.
  //   FRONT (#decor2) = bushes, flowers, lamps, bench. Drawn AFTER the path, so they sit on top of it.
  // Keep things at least ~26 units away from the centre of the path so they don't hide the stones.
  var decor=svg.querySelector("#decor"), decor2=svg.querySelector("#decor2"), back="", front="";
  var hp="M-800 114Q-700 70 -600 104", hp2="M-800 124Q-700 96 -600 118";
  for(var hx=-400;hx<=1200;hx+=200){hp+="T"+hx+" "+(98+(Math.abs(hx/200)%3)*3);hp2+="T"+hx+" "+(112+(Math.abs(hx/200)%2)*6);}
  back+='<path d="'+hp+'V140H-800Z" fill="#9ad774"/><path d="'+hp2+'V150H-800Z" fill="#86c860"/>';
  // a little windmill on the hill (the blades turn)
  back+='<g transform="translate(304 102)"><path class="o" d="M-6 0L-3 -24H3L6 0Z" fill="#fff1d6" stroke-width="1.6"/><path class="o" d="M-5 -24L0 -31L5 -24Z" fill="#e0574f" stroke-width="1.6"/><rect class="o" x="-2" y="-6" width="4" height="6" rx="2" fill="#8a5a44" stroke-width="1"/><g transform="translate(0 -27)"><g class="blades"><path d="M0 0V-19M0 0V19M0 0H-19M0 0H19" stroke="#8a5a44" stroke-width="2" stroke-linecap="round"/><rect x="1.5" y="-18" width="5" height="12" fill="#fff" stroke="#8a5a44" stroke-width=".8"/><rect x="1.5" y="-18" width="5" height="12" fill="#fff" stroke="#8a5a44" stroke-width=".8" transform="rotate(90)"/><rect x="1.5" y="-18" width="5" height="12" fill="#fff" stroke="#8a5a44" stroke-width=".8" transform="rotate(180)"/><rect x="1.5" y="-18" width="5" height="12" fill="#fff" stroke="#8a5a44" stroke-width=".8" transform="rotate(270)"/></g></g></g>';
  [[22,106,.8],[48,110,.6],[74,104,.7],[330,102,.75],[356,106,.6],[384,100,.8],[-30,108,.7],[430,104,.7]].forEach(function(p){back+=conifer(p[0],p[1],p[2]);});
  back+=tree(34,190,1)+tree(368,190,1)+tree(16,426,.9,true)+tree(388,428,.85,true)+tree(20,654,1)+tree(380,654,1);
  [[40,384],[170,384],[240,384],[388,392],[12,520],[190,640],[330,652],[120,590],[60,650]].forEach(function(p){
    back+='<path d="M'+p[0]+' '+p[1]+'q-3-8-5-11M'+p[0]+' '+p[1]+'q0-10 1-13M'+p[0]+' '+p[1]+'q3-8 6-10" stroke="#6fb04a" stroke-width="2" fill="none" stroke-linecap="round"/>';});
  front+=bush(64,216,.8,0)+bush(338,216,.8,3)+bush(150,566,.7,1)+bush(112,402,.55)+bush(290,400,.55);
  [[62,404],[150,404],[246,404],[298,410],[84,628],[150,622],[236,642],[296,642],[176,606],[226,600],[120,566],[330,590]].forEach(function(p,i){front+=fl(p[0],p[1],7+(i%3),i%4,i*37);});
  [[158,410],[150,426],[160,442],[238,478],[246,492],[240,506],[166,540],[160,554]].forEach(function(p,i){front+=fl(p[0],p[1],6.5,(i+1)%4,i*50);});
  front+=mush(232,396)+mush(238,402)+mush(170,596)+mush(44,386)+bench(256,446)+lamp(170,262)+lamp(240,262)+lamp(168,566)+lamp(232,566);
  decor.innerHTML=back; decor2.innerHTML=front;

  // WIDE SCREENS: extra trees, bushes and flowers on both sides so the garden never looks cut off.
  // They are only drawn when the screen is much wider than the garden column.
  var sidesDone=false;
  function sides(){
    if(sidesDone) return; sidesDone=true;
    var b="", fr="", i;
    for(i=0;i<46;i++){var sx=30+rnd()*360, sy=235+rnd()*420; b+=fl(-sx,sy,7+(i%3),i%4,i*41)+fl(400+sx,sy,7+(i%3),(i+1)%4,i*29);}
    for(i=0;i<16;i++){b+=conifer(-30-i*30,106,.7)+conifer(430+i*30,104,.7);}
    [[50,250,1],[110,330,1.05],[170,430,1],[60,520,.95],[130,590,1.05],[230,300,1],[250,470,1.1],[300,570,1],[350,390,1.05],[90,650,1],[200,640,1],[330,250,1]].forEach(function(t){
      b+=tree(-t[0],t[1],t[2],t[0]%20==0)+tree(400+t[0],t[1]+((t[0]%30)-15),t[2],t[0]%30==0);});
    [[40,350],[95,470],[160,545],[210,390],[280,625],[130,400],[330,470]].forEach(function(p,k){fr+=bush(-p[0],p[1],.7,k%4)+bush(400+p[0],p[1]+8,.7,(k+2)%4);});
    decor.insertAdjacentHTML("beforeend",b); decor2.insertAdjacentHTML("beforeend",fr);
  }
  function checkSides(){ if(innerWidth>svg.getBoundingClientRect().width*1.12) sides(); }
  checkSides(); window.addEventListener("resize",checkSides);
  svg.querySelector("#gatefl").innerHTML=at(158,138,8,0,10)+at(168,142,6.5,2,0)+at(238,138,8,3,-10)+at(247,142,6.5,1,0);
  svg.querySelector("#boxfl").innerHTML=[52,60,68,122,130,138].map(function(x,i){return at(x,i%3==1?324:327,4.8,i%4,i*30);}).join("");
  svg.querySelector("#lilyfl").innerHTML=at(60,489,5.5,0,0)+at(114,496,4.6,1,0);
  var KI=[0,3,1,2,0,3,1];
  svg.querySelector("#archfl").innerHTML=[[287,470],[292,450],[302,435],[315,431],[328,435],[338,450],[343,470]].map(function(p,i){
    return '<g transform="translate('+p[0]+' '+p[1]+')"><g class="bl" style="--t:'+(i*.1)+'s">'+flower(i%2?7.5:9.5,KI[i])+'</g></g>';}).join("");

  // ---- extra detail: roof tiles, door flowers, basket berries, lily pads, petals ----
  var rt="";
  [[246,18],[258,32],[270,46],[282,60]].forEach(function(r){var x0=95-r[1]+2, cnt=Math.floor(r[1]*2/10);
    rt+='<path d="M'+x0+' '+r[0]; for(var q=0;q<cnt;q++) rt+='q5 6 10 0'; rt+='" fill="none" stroke="#c9604a" stroke-width="1.4" stroke-linecap="round"/>';});
  svg.querySelector("#hroof").innerHTML=rt;
  var hd="";
  [[82,314,-60],[108,314,60],[80,328,-100],[110,328,100],[95,305,0]].forEach(function(p,i){
    hd+='<g transform="translate('+p[0]+' '+p[1]+') rotate('+p[2]+')">'+lf(8,3.6,0,GRN[i%4])+lf(7,3.2,40,GRN[(i+1)%4])+'</g>';});
  svg.querySelector("#hdetail").innerHTML=hd+at(82,314,4.2,0)+at(108,314,4.2,3)+at(95,305,4.6,1)+at(80,327,3.6,2)+at(110,327,3.6,0);
  svg.querySelector("#fdetail").innerHTML=berry(364,354,"#ef4f6a")+berry(372,352,"#ff6b7a")+berry(380,354,"#ef4f6a");
  svg.querySelector("#ldetail").innerHTML=[[44,500],[130,504],[76,508]].map(function(p,i){
    return '<ellipse class="o" cx="'+p[0]+'" cy="'+p[1]+'" rx="8" ry="4" fill="#6fbf4a" stroke-width="1.4"/>'+(i<2?at(p[0],p[1]-1,3.6,i?1:0):'');}).join("")
    +'<g transform="translate(171 462) scale(.5)">'+lamp(0,0)+'</g>';
  var wd="";
  for(var pt2=0;pt2<18;pt2++){var py=532+rnd()*62, px=315+(rnd()*2-1)*(3+(py-522)*.12);
    wd+='<ellipse cx="'+f(px)+'" cy="'+f(py)+'" rx="2.4" ry="1.4" fill="'+(pt2%2?"#f7a1b5":"#fff")+'" transform="rotate('+((rnd()*180)|0)+' '+f(px)+' '+f(py)+')"/>';}
  svg.querySelector("#wdetail").innerHTML=wd+at(282,525,6,0)+at(289,522,5,3)+at(348,525,6,1)+at(341,522,5,2)+at(318,518,3.2,0)+at(322,520,3,2);

  // ===== EDIT HERE =====
  // Each page: [title, text shown on the page, background colour 1, background colour 2]
  // The keys (house, farm, lake, wedding) must match data-go="..." in index.html.
  // opening a place
  var PAGES={
    house:["Sweet Treats","Her favourite snacks and baked goods will go here.","#ffe9d2","#ffcfb8"],
    farm:["The Farm","Her favourite fruits and fresh things will go here.","#eaf8cf","#bfe58f"],
    lake:["Lake Songs","The songs that remind me of you are coming soon.","#d9f1ff","#9ad4f2"],
    wedding:["Our Day","Our messages, voice notes and memories are coming soon.","#ffe6ee","#ffc3d3"]
  };
  var hub=document.getElementById("welcome"), page=document.getElementById("page"), back=document.getElementById("back"), last=null;
  // Little pictures for the "Coming soon" cards
  var SOON={
    lake:'<svg viewBox="0 0 80 80"><path d="M10 52q10-6 20 0t20 0t20 0" stroke="#6ec6f0" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M14 64q10-6 20 0t20 0t12 0" stroke="#9adcf8" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M34 40V14l22-5v26" stroke="#5a2340" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="28" cy="40" r="7" fill="#e84f73"/><circle cx="50" cy="35" r="7" fill="#e84f73"/></svg>',
    wedding:'<svg viewBox="0 0 80 80"><path d="M28 62C10 48 8 32 20 26c6-3 12 0 14 6 2-6 8-9 14-6 12 6 10 22-8 36z" fill="#f4a6b8" stroke="#5a2340" stroke-width="3" stroke-linejoin="round" transform="translate(-4 -6) scale(.9)"/><path d="M52 62C36 50 34 38 44 33c5-2 10 0 12 5 2-5 7-7 12-5 10 5 8 18-6 29z" fill="#e84f73" stroke="#5a2340" stroke-width="3" stroke-linejoin="round" transform="translate(6 2) scale(.8)"/></svg>',
    house:'<svg viewBox="0 0 80 80"><path d="M40 68C14 50 12 30 26 24c7-3 13 1 14 7 1-6 7-10 14-7 14 6 12 26-14 44z" fill="#f4a6b8" stroke="#5a2340" stroke-width="3" stroke-linejoin="round"/></svg>'
  };
  // Pages with real content: house = kitchen.js, farm = farm.js, lake = lake.js (the music player).
  // The wedding area still shows the "Coming soon" card. To give it a page, see the notes at the top of lake.js.
  // A page whose file did not load is simply skipped (it shows "Coming soon") instead of breaking everything.
  var RICH={};
  function want(id,mod,name){if(mod) RICH[id]=mod; else console.warn("garden.js: "+name+" did not load. Check its script line in index.html and that the file is uploaded.");}
  want("house",typeof Kitchen!=="undefined"?Kitchen:null,"Kitchen");     // <- add the wedding area here later
  want("farm",typeof Farm!=="undefined"?Farm:null,"Farm");
  // The lake music player (lake.js) is built but switched off for now, so the lake shows "Coming soon".
  // To turn it on later: add its script line back in index.html (before garden.js) and un-comment this line:
  // want("lake",typeof Lake!=="undefined"?Lake:null,"Lake");
  var active=null, current=null, card=document.getElementById("pcard"), view=document.getElementById("pview");
  function showPage(id){
    var d=PAGES[id]; if(!d) return;
    if(current===id&&page.classList.contains("show")) return;
    if(active){active.unmount();active=null;}
    current=id;
    var rich=RICH[id];
    page.classList.toggle("rich",!!rich); page.classList.toggle("kitchen-bg",id==="house"); page.classList.toggle("lake-bg",id==="lake"); card.hidden=!!rich; view.hidden=!rich; page.scrollTop=0; view.innerHTML="";
    document.getElementById("pt").textContent=d[0]; document.getElementById("ps").textContent=d[1];
    document.getElementById("psoon").innerHTML=SOON[id]||SOON.house;
    page.style.setProperty("--p1",d[2]); page.style.setProperty("--p2",d[3]);
    if(rich){rich.mount(view);active=rich;}
    page.classList.add("show"); page.focus({preventScroll:true});   // (focus the page, not the button, so no ring shows)
  }
  function hidePage(){
    page.classList.remove("show"); current=null;
    if(active){active.unmount();active=null;}
    if(last) last.focus({preventScroll:true});
  }
  // App.go("farm") lets a page send her to another place (used by the kitchen and the farm)
  window.App={go:function(id){showPage(id); try{location.hash=id;}catch(e){}}};
  function open(s){last=s; showPage(s.dataset.go); try{location.hash=s.dataset.go;}catch(e){}}
  svg.addEventListener("click",function(e){var s=e.target.closest(".spot"); if(s) open(s);});
  svg.addEventListener("keydown",function(e){var s=e.target.closest&&e.target.closest(".spot"); if(s&&(e.key==="Enter"||e.key===" ")){e.preventDefault();open(s);}});
  back.addEventListener("click",function(){hidePage(); try{location.hash="";}catch(e){}});
  window.addEventListener("keydown",function(e){if(e.key==="Escape"&&page.classList.contains("show")) back.click();});
  window.addEventListener("hashchange",function(){
    if(!hub.classList.contains("show")) return;
    var id=location.hash.slice(1);
    if(PAGES[id]) showPage(id); else if(page.classList.contains("show")) hidePage();
  });
})();
