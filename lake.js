/* =====================================================================
   lake.js  -  the lake page: a music player laid out like a music app
   ---------------------------------------------------------------------
   Two screens, like the apps she knows:
     1. The PLAYLIST: cover art, title, shuffle and a big play button, and
        the list of songs. A mini player bar appears at the bottom once a
        song is chosen.
     2. NOW PLAYING: tap the mini player to open it full screen with big
        cover art, a seek bar, shuffle, previous / play / next, repeat, a
        heart to "like" a song, and your little note about the song.
   It is finished and works. It has no songs yet, so for now she sees
   greyed-out rows and "Songs are on their way".

   =====================================================================
   HOW TO ADD YOUR SONGS  (about 2 minutes per song)
   =====================================================================
   1. Put the audio file in the  songs  folder, next to index.html.
        heart-garden/
          index.html
          lake.js
          songs/
            our-song.mp3         <- your file
      mp3 is the safest format (m4a and ogg also work).
      Use simple names: lowercase, numbers and dashes, NO spaces.

   2. Add one block for it in the SONGS list below, like this:
        { title:"Our Song", artist:"The Band", file:"songs/our-song.mp3",
          note:"We danced to this in my kitchen", color:"#e8506f" },
      - title   the name shown on the page
      - artist  who sings it (can be "" if you do not want it shown)
      - file    the path to the file. It must match the real file name
                exactly, including capital letters.
      - note    (optional) your message, shown in "A note from me"
      - color   (optional) the colour of that song's cover and background
      - cover   (optional) a picture instead of the drawn cover, for example
                cover:"songs/covers/our-song.jpg"  (put the picture in
                songs/covers/). A square picture looks best.
      Songs play in the order of the list. Put a comma after every song.

   3. Open index.html. The song appears in the list. Tap it to play.

   IF YOU PUT THE SITE ON GITHUB:  in your repository click
   "Add file" > "Upload files", drag the mp3 files into the  songs  folder,
   then "Commit changes". Do not forget to also upload the new lake.js.
   TIPS
   - Keep each file under about 10 MB (a 128 kbps mp3 is ~1 MB per minute).
     GitHub refuses files over 100 MB.
   - The songs only work on the website that has the  songs  folder next to
     index.html (your computer or GitHub). They will NOT play on the
     single-file preview link, because that is just one page with no folders.
   - If your repository is public, anyone can find and download the files.
     Only upload music you are happy to share.

   =====================================================================
   HOW TO COPY THIS PAGE'S DESIGN FOR ANOTHER PLACE (for example the wedding area)
   =====================================================================
   1. Copy this file and rename it, e.g.  memories.js
   2. In the copy, change the first line  var Lake=...  to  var Memories=...
      and change TITLE, DESCRIPTION and the list (SONGS) to your own.
   3. In index.html add one line  <script src="memories.js">  (the same kind of
      line the other files use, with its closing tag) right BEFORE the line
      for garden.js
   4. In garden.js find the lines that start with  want(  and add one for your page:
        want("wedding", typeof Memories!=="undefined"?Memories:null, "Memories");
   5. The look comes from the "8. LAKE" section of style.css (all the class names
      start with  sp-  ). Reuse them as they are, or copy and rename them.
   To make a SECOND playlist, make a second page this way.

   OTHER THINGS YOU CAN CHANGE
   - TITLE, DESCRIPTION just below.
   - The accent colour (the green): in style.css, section 8, the line  --sp-accent
   - The playlist picture is drawn in playlistArt() below; a song's picture in art().
   ===================================================================== */
var Lake=(function(){
  "use strict";

  var TITLE="Lake Songs";
  var DESCRIPTION="Songs that remind me of you";

  // ===== EDIT HERE: YOUR SONGS =====================================
  var SONGS=[
    // { title:"Song name", artist:"Artist", file:"songs/song-name.mp3", note:"Why it reminds me of you", color:"#e8506f" },
    // { title:"Another song", artist:"Someone", file:"songs/another-song.mp3", note:"", color:"#8a5cf6" },
  ];
  // ==================================================================

  var root, sp, audio=null, cur=-1, order=[], pos=0, shuffle=false, repeat="off", seeking=false, likes={};
  try{likes=JSON.parse(localStorage.getItem("heart-garden-likes"))||{};}catch(e){}

  /* ---------- small helpers ---------- */
  function esc(t){return String(t==null?"":t).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
  function fmt(t){if(!isFinite(t)||t<0) t=0;var m=Math.floor(t/60),s=Math.floor(t%60);return m+":"+(s<10?"0":"")+s;}
  function $(s){return sp?sp.querySelector(s):null;}
  function $$(s){return sp?[].slice.call(sp.querySelectorAll(s)):[];}
  function save(){try{localStorage.setItem("heart-garden-likes",JSON.stringify(likes));}catch(e){}}
  function shade(hex,k){                                  // darken a #rrggbb colour (k = 0..1)
    var n=parseInt((hex||"#555").replace("#",""),16),r=n>>16,g=n>>8&255,b=n&255;
    return "rgb("+Math.round(r*k)+","+Math.round(g*k)+","+Math.round(b*k)+")";
  }

  /* ---------- icons ---------- */
  var S='fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  var ICON={
    play:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M8 5.14v13.72a1 1 0 0 0 1.5.86l11-6.86a1 1 0 0 0 0-1.72l-11-6.86A1 1 0 0 0 8 5.14z"/></svg>',
    pause:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.5 4h4v16h-4zM13.5 4h4v16h-4z"/></svg>',
    prev:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M5.5 5h2v14h-2zM20 5v14L8.5 12z"/></svg>',
    next:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.5 5h2v14h-2zM4 5l11.5 7L4 19z"/></svg>',
    shuffle:'<svg viewBox="0 0 24 24" aria-hidden="true"><path '+S+' d="M3 7h3.5c1.5 0 2.8.8 3.6 2l3.8 6c.8 1.2 2.1 2 3.6 2H21M3 17h3.5c1.5 0 2.8-.8 3.6-2M13.9 9c.8-1.2 2.1-2 3.6-2H21M18 4l3 3-3 3M18 14l3 3-3 3"/></svg>',
    repeat:'<svg viewBox="0 0 24 24" aria-hidden="true"><path '+S+' d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3"/></svg>',
    repeatOne:'<svg viewBox="0 0 24 24" aria-hidden="true"><path '+S+' d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3"/><text x="12" y="15.5" text-anchor="middle" font-size="8" font-weight="700" fill="currentColor" stroke="none">1</text></svg>',
    heart:'<svg viewBox="0 0 24 24" aria-hidden="true"><path '+S+' d="M12 20.5s-7.5-4.6-9.2-9.2C1.6 7.8 3.8 5 6.7 5c1.9 0 3.3 1 5.3 3 2-2 3.4-3 5.3-3 2.9 0 5.1 2.8 3.9 6.3C19.5 15.9 12 20.5 12 20.5z"/></svg>',
    heartOn:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M12 20.5s-7.5-4.6-9.2-9.2C1.6 7.8 3.8 5 6.7 5c1.9 0 3.3 1 5.3 3 2-2 3.4-3 5.3-3 2.9 0 5.1 2.8 3.9 6.3C19.5 15.9 12 20.5 12 20.5z"/></svg>',
    down:'<svg viewBox="0 0 24 24" aria-hidden="true"><path '+S+' d="M5 9l7 7 7-7"/></svg>',
    note:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M10 3.5v11.2A3.5 3.5 0 1 0 12 18V8.2l7-1.6v6.1A3.5 3.5 0 1 0 21 16V3z" transform="translate(-1.5 .5) scale(.95)"/></svg>'
  };

  /* ---------- cover art (a picture if you gave one, otherwise a drawn record) ---------- */
  function art(s){
    if(s&&s.cover) return '<img src="'+esc(s.cover)+'" alt="">';
    var c=(s&&s.color)||"#e8506f";
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="ag'+c.slice(1)+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+c+'"/><stop offset="1" stop-color="'+shade(c,.55)+'"/></linearGradient></defs>'
      +'<rect width="100" height="100" fill="url(#ag'+c.slice(1)+')"/><circle cx="50" cy="50" r="34" fill="#1c1722"/><circle cx="50" cy="50" r="26" fill="none" stroke="#3a3044" stroke-width="1.2"/><circle cx="50" cy="50" r="19" fill="none" stroke="#3a3044" stroke-width="1"/>'
      +'<circle cx="50" cy="50" r="11" fill="'+c+'"/><circle cx="50" cy="50" r="2.4" fill="#fff"/><path d="M26 34Q34 22 50 21" stroke="rgba(255,255,255,.3)" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>';
  }
  function playlistArt(){        // the playlist's own cover: a lake at sunset with a record
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="pls" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc6ee"/><stop offset="1" stop-color="#fbd7c4"/></linearGradient><linearGradient id="plw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fb0e0"/><stop offset="1" stop-color="#2f78b5"/></linearGradient></defs>'
      +'<rect width="100" height="100" fill="url(#pls)"/><circle cx="72" cy="30" r="10" fill="#ffe27a"/><path d="M0 55Q25 42 50 52T100 48V58H0Z" fill="#7fc36a"/><rect y="56" width="100" height="44" fill="url(#plw)"/>'
      +'<path d="M12 70q5-3 10 0t10 0M60 82q5-3 10 0t10 0M30 90q5-3 10 0t10 0" stroke="rgba(255,255,255,.7)" stroke-width="1.6" fill="none" stroke-linecap="round"/>'
      +'<circle cx="38" cy="66" r="15" fill="#1c1722"/><circle cx="38" cy="66" r="10" fill="none" stroke="#3a3044" stroke-width=".9"/><circle cx="38" cy="66" r="6" fill="#e8506f"/><circle cx="38" cy="66" r="1.4" fill="#fff"/></svg>';
  }

  /* ---------- building the screen ---------- */
  function row(s,i){
    return '<li><button type="button" class="sp-row" data-i="'+i+'" aria-label="Play '+esc(s.title)+'"><span class="sp-n"><em>'+(i+1)+'</em><u class="sp-eq" aria-hidden="true"><i></i><i></i><i></i></u></span>'
      +'<span class="sp-thumb">'+art(s)+'</span><span class="sp-t"><b>'+esc(s.title)+'</b><small>'+esc(s.artist)+'</small></span></button></li>';
  }
  function skeleton(){return [0,1,2,3].map(function(i){return '<li class="sp-skel" aria-hidden="true"><span class="sp-n"><em>'+(i+1)+'</em></span><span class="sp-thumb"></span><span class="sp-t"><b style="width:'+(55+i*8)+'%"></b><small style="width:'+(30+i*5)+'%"></small></span></li>';}).join("");}
  function build(){
    var none=!SONGS.length, hdr=shade((SONGS[0]&&SONGS[0].color)||"#3a8a5a",.5);
    return '<div class="gv lake sp" style="--hdr:'+hdr+'">'
      +'<div class="sp-main"><header class="sp-head"><div class="sp-cover">'+playlistArt()+'</div><h2>'+esc(TITLE)+'</h2><p class="sp-desc">'+esc(DESCRIPTION)+'</p>'
      +'<p class="sp-by">'+(none?"Songs are on their way":SONGS.length+(SONGS.length===1?" song":" songs"))+'</p></header>'
      +'<div class="sp-actions"><button type="button" class="sp-icon" data-act="shuffle" aria-label="Shuffle" aria-pressed="false"'+(none?" disabled":"")+'>'+ICON.shuffle+'</button><span class="sp-grow"></span>'
      +'<button type="button" class="sp-bigplay" data-act="playall" aria-label="Play"'+(none?" disabled":"")+'>'+ICON.play+'</button></div>'
      +'<ul class="sp-list">'+(none?skeleton():SONGS.map(row).join(""))+'</ul></div>'
      // mini player
      +'<div class="sp-mini" hidden><button type="button" class="sp-minimain" data-act="open" aria-label="Open the player"><span class="sp-thumb" id="mthumb"></span><span class="sp-t"><b id="mt"></b><small id="ma"></small></span></button>'
      +'<button type="button" class="sp-icon" data-act="like" aria-label="Like"></button><button type="button" class="sp-icon" data-act="toggle" aria-label="Play"></button><div class="sp-minibar"><i></i></div></div>'
      // now playing
      +'<section class="sp-now" aria-label="Now playing" aria-hidden="true"><div class="sp-nhead"><button type="button" class="sp-icon" data-act="close" aria-label="Close the player">'+ICON.down+'</button>'
      +'<div><small>PLAYING FROM PLAYLIST</small><b>'+esc(TITLE)+'</b></div><span class="sp-gap"></span></div>'
      +'<div class="sp-art" id="nart"></div><div class="sp-ntitle"><div class="sp-t"><b id="nt"></b><small id="na"></small></div><button type="button" class="sp-icon" data-act="like" aria-label="Like"></button></div>'
      +'<div class="sp-seek"><input id="nr" type="range" min="0" max="100" value="0" step="0.1" aria-label="Song position"><div class="sp-times"><span id="nc">0:00</span><span id="nd">0:00</span></div></div>'
      +'<div class="sp-ctl"><button type="button" class="sp-icon" data-act="shuffle" aria-label="Shuffle" aria-pressed="false">'+ICON.shuffle+'</button>'
      +'<button type="button" class="sp-icon lg" data-act="prev" aria-label="Previous song">'+ICON.prev+'</button>'
      +'<button type="button" class="sp-bigplay white" data-act="toggle" aria-label="Play">'+ICON.play+'</button>'
      +'<button type="button" class="sp-icon lg" data-act="next" aria-label="Next song">'+ICON.next+'</button>'
      +'<button type="button" class="sp-icon" data-act="repeat" aria-label="Repeat">'+ICON.repeat+'</button></div>'
      +'<div class="sp-note" id="nn" hidden><small>A NOTE FROM ME</small><p></p></div></section></div>';
  }

  /* ---------- keeping the screen in step with what is playing ---------- */
  function liked(){var s=SONGS[cur];return !!(s&&likes[s.file]);}
  function sync(){
    if(!sp) return;
    var s=SONGS[cur], on=!!s, playing=!!(audio&&!audio.paused&&on);
    sp.classList.toggle("playing",playing);
    $(".sp-mini").hidden=!on;
    $$("[data-act=toggle]").forEach(function(b){b.innerHTML=playing?ICON.pause:ICON.play;b.setAttribute("aria-label",playing?"Pause":"Play");});
    var pa=$(".sp-actions .sp-bigplay"); if(pa){pa.innerHTML=playing?ICON.pause:ICON.play;pa.setAttribute("aria-label",playing?"Pause":"Play");}
    $$("[data-act=like]").forEach(function(b){var l=liked();b.innerHTML=l?ICON.heartOn:ICON.heart;b.classList.toggle("on",l);b.setAttribute("aria-label",l?"Unlike":"Like");});
    $$("[data-act=shuffle]").forEach(function(b){b.classList.toggle("on",shuffle);b.setAttribute("aria-pressed",shuffle);});
    $$("[data-act=repeat]").forEach(function(b){b.innerHTML=repeat==="one"?ICON.repeatOne:ICON.repeat;b.classList.toggle("on",repeat!=="off");});
    $$(".sp-row").forEach(function(r){r.classList.toggle("on",+r.dataset.i===cur);});
    if(!on) return;
    $("#mthumb").innerHTML=art(s); $("#mt").textContent=s.title; $("#ma").textContent=s.artist||"";
    $("#nart").innerHTML=art(s); $("#nt").textContent=s.title; $("#na").textContent=s.artist||"";
    var n=$("#nn"); n.hidden=!s.note; n.querySelector("p").textContent=s.note||"";
    $(".sp-now").style.setProperty("--c",shade(s.color||"#3a8a5a",.8));
  }
  function tick(){
    if(!sp||!audio) return;
    var d=audio.duration,t=audio.currentTime,p=isFinite(d)&&d>0?t/d*100:0;
    $("#nc").textContent=fmt(t); $("#nd").textContent=isFinite(d)?fmt(d):"0:00";
    if(!seeking) $("#nr").value=p;
    $("#nr").style.setProperty("--p",p+"%");
    $(".sp-minibar i").style.width=p+"%";
  }

  /* ---------- the order songs play in (normal or shuffled) ---------- */
  function makeOrder(first){
    order=SONGS.map(function(_,i){return i;});
    if(shuffle){for(var i=order.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=order[i];order[i]=order[j];order[j]=t;}
      if(first!=null){order.splice(order.indexOf(first),1);order.unshift(first);}}
    pos=Math.max(0,order.indexOf(cur));
  }

  /* ---------- the audio ---------- */
  function ensureAudio(){
    if(audio) return;
    audio=new Audio(); audio.preload="metadata";
    audio.addEventListener("timeupdate",tick);
    audio.addEventListener("loadedmetadata",tick);
    audio.addEventListener("play",sync);
    audio.addEventListener("pause",sync);
    audio.addEventListener("ended",function(){if(repeat==="one"){audio.currentTime=0;audio.play();}else next(true);});
    audio.addEventListener("error",function(){
      if(!sp||cur<0) return;
      console.warn("Lake: could not load "+SONGS[cur].file+". Check the file name and the songs folder.");
      var n=$("#nn");n.hidden=false;n.querySelector("p").textContent="This song is not ready yet.";sync();
    });
  }
  function play(){var p=audio.play();if(p&&p.catch)p.catch(function(){});}
  function select(i,go){
    if(!SONGS[i]) return;
    ensureAudio(); cur=i; if(!order.length) makeOrder(); pos=order.indexOf(cur);
    audio.src=SONGS[i].file; sync(); tick();
    if(go) play();
  }
  function playAll(){ if(!SONGS.length) return; makeOrder(shuffle?null:0); select(shuffle?order[0]:0,true); }
  function toggle(){
    if(!SONGS.length) return;
    if(cur<0){playAll();return;}
    if(audio.paused) play(); else audio.pause();
  }
  function next(auto){
    if(!SONGS.length) return;
    if(pos+1<order.length) select(order[pos+1],true);
    else if(repeat==="all"||!auto){makeOrder(shuffle?null:undefined);select(order[0],true);}   // wrap around
    else{audio.pause();audio.currentTime=0;sync();}                                              // last song finished: stop
  }
  function prev(){
    if(audio&&audio.currentTime>3){audio.currentTime=0;return;}                                   // restart the song first
    select(order[pos>0?pos-1:order.length-1],true);
  }
  function openNow(on){var n=$(".sp-now");n.classList.toggle("open",on);n.setAttribute("aria-hidden",!on);}

  function mount(el){
    root=el; root.innerHTML=build(); sp=root.querySelector(".sp");
    if(SONGS.length&&!order.length) makeOrder();
    sp.onclick=function(e){
      var r=e.target.closest(".sp-row"); if(r){var i=+r.dataset.i; if(i===cur) toggle(); else{pos=order.indexOf(i);select(i,true);} return;}
      var b=e.target.closest("[data-act]"); if(!b||b.disabled) return;
      switch(b.dataset.act){
        case "toggle": toggle();break;
        case "playall": if(cur>=0&&audio&&!audio.paused) audio.pause(); else if(cur>=0) toggle(); else playAll(); break;
        case "next": next(false);break;
        case "prev": prev();break;
        case "open": openNow(true);break;
        case "close": openNow(false);break;
        case "shuffle": shuffle=!shuffle;makeOrder(cur>=0?cur:null);sync();break;
        case "repeat": repeat=repeat==="off"?"all":repeat==="all"?"one":"off";sync();break;
        case "like": if(SONGS[cur]){likes[SONGS[cur].file]=!likes[SONGS[cur].file];if(!likes[SONGS[cur].file]) delete likes[SONGS[cur].file];save();sync();}break;
      }
    };
    sp.oninput=function(e){
      if(e.target.id!=="nr"||!audio||!isFinite(audio.duration)) return;
      seeking=true; audio.currentTime=e.target.value/100*audio.duration; tick();
    };
    sp.onchange=function(e){if(e.target.id==="nr") seeking=false;};
    sp.onpointerup=function(){seeking=false;};
    sync(); tick();
  }
  function unmount(){                                   // leaving the lake stops the music
    if(audio) audio.pause();
    if(sp){sp.onclick=null;sp.oninput=null;sp.onchange=null;sp.onpointerup=null;}
    sp=null; root=null;
  }

  return {mount:mount,unmount:unmount};
})();
