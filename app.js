(() => {
  const content = window.SITE_CONTENT;
  const $ = (id) => document.getElementById(id);
  const unlockTime = new Date(content.unlockAt).getTime();
  let currentMonth = 0, trackIndex = 0, bouquetSeed = 0;
  const audio = $("audio-player");

  function updateCountdown() {
    const now = Date.now(), diff = unlockTime - now;
    if (diff <= 0) {
      ["days","hours","minutes","seconds"].forEach(id => $(id).textContent = "00");
      $("lock-note").textContent = "Waktunya tiba. Cerita kita sudah siap dibuka.";
      $("unlock-button").classList.remove("hidden");
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor(diff / 3600000) % 24;
    const m = Math.floor(diff / 60000) % 60;
    const s = Math.floor(diff / 1000) % 60;
    $("days").textContent = String(d).padStart(2,"0");
    $("hours").textContent = String(h).padStart(2,"0");
    $("minutes").textContent = String(m).padStart(2,"0");
    $("seconds").textContent = String(s).padStart(2,"0");
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  $("unlock-button").addEventListener("click", () => {
    if (Date.now() < unlockTime) return;
    $("countdown-screen").classList.add("hidden");
    $("album-screen").classList.remove("hidden");
    renderMonth(0);
    renderBouquet();
    window.scrollTo({top:0, behavior:"smooth"});
  });

  function renderMonth(index) {
    currentMonth = Math.max(0, Math.min(11, index));
    const month = content.months[currentMonth];
    $("month-kicker").textContent = `CHAPTER ${String(currentMonth+1).padStart(2,"0")}`;
    $("month-title").textContent = month.name;
    $("month-count").textContent = `${String(currentMonth+1).padStart(2,"0")} / 12`;
    $("month-message").textContent = month.message || "";
    const grid = $("photo-grid");
    grid.innerHTML = "";
    const photos = (month.photos || []).slice(0,5);
    if (!photos.length) {
      const empty = document.createElement("div");
      empty.className = "empty-photo";
      empty.innerHTML = '<span>♡</span><b>Our memory goes here</b><small>Tambahkan foto bulan ini melalui content.js</small>';
      grid.appendChild(empty);
    } else {
      photos.forEach((photo, i) => {
        const card = document.createElement("figure");
        card.className = "photo-card";
        const img = document.createElement("img");
        img.src = typeof photo === "string" ? photo : photo.src;
        img.alt = typeof photo === "string" ? `Kenangan ${month.name} ${i+1}` : (photo.caption || `Kenangan ${month.name}`);
        img.loading = "lazy";
        card.appendChild(img);
        if (photo.caption) {
          const cap = document.createElement("figcaption");
          cap.textContent = photo.caption;
          card.appendChild(cap);
        }
        grid.appendChild(card);
      });
    }
    document.querySelectorAll(".month-chip").forEach((el,i) => el.classList.toggle("active", i===currentMonth));
    $("prev-month").disabled = currentMonth===0;
    $("next-month").disabled = currentMonth===11;
  }

  const nav = $("month-nav");
  content.months.forEach((month,i) => {
    const btn = document.createElement("button");
    btn.className = "month-chip";
    btn.textContent = month.name.slice(0,3);
    btn.type = "button";
    btn.addEventListener("click", () => renderMonth(i));
    nav.appendChild(btn);
  });
  $("prev-month").addEventListener("click", () => renderMonth(currentMonth-1));
  $("next-month").addEventListener("click", () => renderMonth(currentMonth+1));
  $("home-link").addEventListener("click", e => { e.preventDefault(); window.scrollTo({top:0,behavior:"smooth"}); });

  function setTrack(index, autoplay=false) {
    if (!content.playlist.length) {
      $("track-name").textContent = "Tambahkan lagu di content.js";
      $("player-title").textContent = "Your song will live here";
      $("player-artist").textContent = "assets/music/";
      return;
    }
    trackIndex = (index + content.playlist.length) % content.playlist.length;
    const track = content.playlist[trackIndex];
    audio.src = track.src;
    $("track-name").textContent = track.title;
    $("player-title").textContent = track.title;
    $("player-artist").textContent = track.artist || "Our playlist";
    if (autoplay) audio.play().catch(()=>{});
  }
  setTrack(0);
  function toggleMusic() {
    if (!content.playlist.length) return;
    if (audio.paused) audio.play().catch(()=>{}); else audio.pause();
  }
  $("music-toggle").addEventListener("click", toggleMusic);
  $("player-play").addEventListener("click", toggleMusic);
  $("next-track").addEventListener("click", () => setTrack(trackIndex+1, true));
  audio.addEventListener("ended", () => setTrack(trackIndex+1, true));
  audio.addEventListener("play", () => { $("music-toggle").textContent="Ⅱ"; $("player-play").textContent="Ⅱ"; });
  audio.addEventListener("pause", () => { $("music-toggle").textContent="♫"; $("player-play").textContent="▶"; });
  audio.addEventListener("timeupdate", () => {
    const pct = audio.duration ? audio.currentTime/audio.duration*100 : 0;
    $("progress-fill").style.width = pct+"%";
  });

  const flowerNames = {rose:"Mawar",lily:"Lily",chrysanthemum:"Krisan",carnation:"Anyelir",gerbera:"Gerbera",baby:"Baby's breath",aster:"Aster pikok",eucalyptus:"Eucalyptus"};
  $("final-letter").textContent = content.finalLetter || "";
  function svgEl(tag, attrs={}) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));
    return el;
  }
  function renderBouquet() {
    const svg = $("bouquet-svg");
    while(svg.firstChild) svg.removeChild(svg.firstChild);
    const count = Number($("stem-count").value);
    const selectedTypes = Array.from($("flower-types").selectedOptions).map(o=>o.value);
    const types = selectedTypes.length ? selectedTypes : ["rose"];
    const color = $("flower-color").value;
    const wrap = $("wrap-color").value;
    const ribbon = $("ribbon-color").value;
    $("stem-output").textContent = count;
    // wrapping paper
    svg.appendChild(svgEl("path",{d:"M86 185 L254 185 L211 315 L129 315 Z",fill:wrap,stroke:"#ffffff55","stroke-width":"2"}));
    svg.appendChild(svgEl("path",{d:"M86 185 Q170 215 254 185",fill:"none",stroke:"#ffffff88","stroke-width":"2"}));
    // stems
    for(let i=0;i<count;i++){
      const x=170+(i-(count-1)/2)*17;
      const y=95+(Math.abs(i-(count-1)/2)*5);
      svg.appendChild(svgEl("path",{d:`M170 226 Q${x+12} 170 ${x} ${y+18}`,fill:"none",stroke:type==="eucalyptus"?"#74866e":"#667d59","stroke-width":"3","stroke-linecap":"round"}));
    }
    // foliage behind blooms
    for(let i=0;i<Math.max(4,count);i++){
      const x=170+(i-(Math.max(4,count)-1)/2)*25;
      svg.appendChild(svgEl("ellipse",{cx:x,cy:165-(i%2)*18,rx:8,ry:19,fill:"#71866e",transform:`rotate(${(i%2?35:-35)} ${x} ${165-(i%2)*18})`}));
    }
    for(let i=0;i<count;i++){
      const x=170+(i-(count-1)/2)*24;
      const y=100+(Math.abs(i-(count-1)/2)*7);
      const type = types[i % types.length];
      const g=svgEl("g",{transform:`translate(${x} ${y})`});
      const petals = type==="baby"?8: type==="eucalyptus"?6: type==="lily"?6: type==="gerbera"||type==="aster"?12:10;
      const bloomColor = type==="eucalyptus" ? "#82957a" : color;
      for(let p=0;p<petals;p++){
        const angle=p*360/petals;
        const rx=type==="rose"?7:5.5, ry=type==="lily"?15: type==="baby"?5:12;
        g.appendChild(svgEl("ellipse",{cx:0,cy:-ry+3,rx,ry,fill:bloomColor,transform:`rotate(${angle})`}));
      }
      g.appendChild(svgEl("circle",{r:type==="baby"?2.5:6,fill:type==="baby"?"#f7eedf":"#d7b65e"}));
      if(type==="rose") g.appendChild(svgEl("path",{d:"M-5 0 Q-2 -7 3 -4 Q8 0 2 4 Q-4 5 -5 0",fill:"#a63f58"}));
      svg.appendChild(g);
    }
    // ribbon and bow
    svg.appendChild(svgEl("path",{d:"M144 228 Q170 242 196 228 L187 253 Q170 263 153 253 Z",fill:ribbon}));
    svg.appendChild(svgEl("path",{d:"M170 238 C130 205 119 244 158 250 M170 238 C210 205 221 244 182 250",fill:"none",stroke:ribbon,"stroke-width":"8","stroke-linecap":"round"}));
    svg.appendChild(svgEl("circle",{cx:170,cy:239,r:7,fill:ribbon}));
    const label = svgEl("text",{x:170,y:294,"text-anchor":"middle",fill:"#fff8ee","font-size":"9","letter-spacing":"2"});
    label.textContent = types.map(t=>flowerNames[t]).join(" · ").toUpperCase();
    svg.appendChild(label);
  }
  ["flower-types","stem-count","flower-color","wrap-color","ribbon-color"].forEach(id => $(id).addEventListener("input", renderBouquet));
  $("random-bouquet").addEventListener("click", () => {
    const types=Object.keys(flowerNames), colors=["#c85b70","#a8324b","#f0d9d5","#e6a8b8","#d7b75b","#9b83b5","#ffffff"];
    Array.from($("flower-types").options).forEach((o,i)=>o.selected = i===Math.floor(Math.random()*types.length) || i===0);
    $("flower-color").value=colors[Math.floor(Math.random()*colors.length)];
    $("stem-count").value=5+Math.floor(Math.random()*6);
    renderBouquet();
  });
  $("save-bouquet").addEventListener("click", () => {
    const source = new XMLSerializer().serializeToString($("bouquet-svg"));
    const blob = new Blob([source],{type:"image/svg+xml;charset=utf-8"});
    const url = URL.createObjectURL(blob);
    const a=document.createElement("a"); a.href=url; a.download="my-bouquet.svg"; a.click();
    URL.revokeObjectURL(url);
  });
  renderBouquet();
})();
