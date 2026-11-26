var ce=Object.defineProperty;var he=(e,t,i)=>t in e?ce(e,t,{enumerable:!0,configurable:!0,writable:!0,value:i}):e[t]=i;var d=(e,t,i)=>he(e,typeof t!="symbol"?t+"":t,i);(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))o(n);new MutationObserver(n=>{for(const s of n)if(s.type==="childList")for(const r of s.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&o(r)}).observe(document,{childList:!0,subtree:!0});function i(n){const s={};return n.integrity&&(s.integrity=n.integrity),n.referrerPolicy&&(s.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?s.credentials="include":n.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function o(n){if(n.ep)return;n.ep=!0;const s=i(n);fetch(n.href,s)}})();const z=["tA","tB","tC"];function At(e){return[[...e[0]],[...e[1]],[...e[2]]]}function Nt(e,t){for(let i=0;i<3;i++){if(e[i].length!==t[i].length)return!1;for(let o=0;o<e[i].length;o++)if(e[i][o]!==t[i][o])return!1}return!0}function Mt(e,t,i){return t===0&&i===0?{result:e,branchClause:"minThree_x00",patternLabel:"minThree x 0 0 = x"}:e===0&&i===0?{result:t,branchClause:"minThree_0y0",patternLabel:"minThree 0 y 0 = y"}:e===0&&t===0?{result:i,branchClause:"minThree_00z",patternLabel:"minThree 0 0 z = z"}:{result:Math.min(e,t),branchClause:"minThree_xy0",patternLabel:"minThree x y 0 = min x y"}}function dt(e){const t=i=>i.length===1&&i[0]===0;return t(e[0])&&t(e[2])?"towers_base_B":t(e[0])&&t(e[1])?"towers_base_C":null}function Y(e){if(!Number.isInteger(e)||e<1||e>20)return{n:e,rods:[[404],[404],[404]],k:0,totalMoves:0,targetRod:1,isError404:!0,isSolved:!1,activeClauses:["hanoi_guard_404"],lastMove:null};const t=[];for(let i=1;i<=e;i++)t.push(i);return t.push(0),{n:e,rods:[t,[0],[0]],k:0,totalMoves:2**e-1,targetRod:e%2===1?1:2,isError404:!1,isSolved:!1,activeClauses:e===2?["hanoi_guard_n2"]:["hanoi_init_call"],lastMove:null}}function ct(e,t){if(e.isError404||e.isSolved)return e;if(e.k===0){if(e.n===2&&(t!=null&&t.shortCircuitN2))return{...e,rods:[[0],[0],[1,2,0]],k:3,isSolved:!0,activeClauses:["hanoi_guard_n2"],lastMove:{disk:1,from:0,to:2,kBefore:0,kAfter:3,opKind:"init",minThree:null}};const m=At(e.rods),b=m[0].shift();m[1].unshift(b);const A=dt(m),P=["hanoi_init_call"];return A&&P.push(A),{...e,rods:m,k:1,isSolved:A!==null,activeClauses:P,lastMove:{disk:b,from:0,to:1,kBefore:0,kAfter:1,opKind:"init",minThree:null}}}const i=dt(e.rods);if(i)return{...e,isSolved:!0,activeClauses:[i]};const o=At(e.rods),n=o[0][0],s=o[1][0],r=o[2][0],c=e.k+1;let l,a,h,g=null;const p=[];if(e.k%2>0)if(h="oddOp",p.push("towers_odd_op"),n===1){const m=Mt(s,r,0),b=m.result===s;l=b?1:2,a=b?2:1,p.push(b?"moveTop_bAndC_takeB":"moveTop_bAndC_takeC",m.branchClause),g={x:s,y:r,z:0,result:m.result,branchClause:m.branchClause,patternLabel:m.patternLabel,helperName:"bAndC",comparison:`secondSmall ${s} ${r} = ${m.result} ${b?"==":"!="} ${s}`}}else if(s===1){const m=Mt(r,n,0),b=m.result===r;l=b?2:0,a=b?0:2,p.push(b?"moveTop_aAndC_takeC":"moveTop_aAndC_takeA",m.branchClause),g={x:r,y:n,z:0,result:m.result,branchClause:m.branchClause,patternLabel:m.patternLabel,helperName:"aAndC",comparison:`secondSmall ${r} ${n} = ${m.result} ${b?"==":"!="} ${r}`}}else{const m=Mt(n,s,0),b=m.result===n;l=b?0:1,a=b?1:0,p.push(b?"moveTop_aAndB_takeA":"moveTop_aAndB_takeB",m.branchClause),g={x:n,y:s,z:0,result:m.result,branchClause:m.branchClause,patternLabel:m.patternLabel,helperName:"aAndB",comparison:`secondSmall ${n} ${s} = ${m.result} ${b?"==":"!="} ${n}`}}else h="evenOp",n===1?(l=0,a=1,p.push("towers_even_op_a")):s===1?(l=1,a=2,p.push("towers_even_op_b")):(l=2,a=0,p.push("towers_even_op_c"));const f=o[l].shift();o[a].unshift(f);const u=dt(o);return u&&p.push(u),{...e,rods:o,k:c,isSolved:u!==null,activeClauses:p,lastMove:{disk:f,from:l,to:a,kBefore:e.k,kAfter:c,opKind:h,minThree:g}}}function qt(e,t){const i=[[],[],[]];for(let o=1;o<=e;o++){const n=2**(o-1),s=Math.floor((Math.floor(t/n)+1)/2),r=o%2===1?1:2,c=s*r%3;i[c].push(o)}return i[0].push(0),i[1].push(0),i[2].push(0),i}function ft(e,t){if(!Number.isInteger(e)||e<1||e>20)return Y(e);const i=2**e-1,o=Math.max(0,Math.min(i,Math.floor(t)));if(o===0)return Y(e);const n=o-1,s=qt(e,n),r={n:e,rods:s,k:n,totalMoves:i,targetRod:e%2===1?1:2,isError404:!1,isSolved:!1,activeClauses:[],lastMove:null};return ct(r)}function kt(e,t){const i=new Array(t).fill(0);for(let o=0;o<3;o++)for(const n of e[o])n>=1&&n<=t&&(i[n-1]=o);return i}function Bt(e,t,i){if(t===i)return{ok:!1,reason:"Select a different destination rod."};const o=e[t][0];if(o===0||o===void 0)return{ok:!1,reason:`Rod ${z[t]} is empty ([0]).`};const n=e[i][0];return n!==0&&n<o?{ok:!1,disk:o,reason:`Cannot place disk ${o} onto smaller disk ${n}.`}:{ok:!0,disk:o}}function Yt(e,t,i){if(t<1||t>20)return null;const o=kt(e,t);let n=i,s=null;for(let r=t;r>=1;r--){const c=o[r-1];c!==n&&(s={disk:r,from:c,to:n},n=3-c-n)}return s}function Kt(e,t,i){if(t<1||t>20)return 0;const o=kt(e,t);let n=i,s=0;for(let r=t;r>=1;r--){const c=o[r-1];c!==n&&(s+=2**(r-1),n=3-c-n)}return s}function de(e){if(e.isError404)return{onPath:!1,canonicalK:null};const t=Kt(e.rods,e.n,e.targetRod),i=e.totalMoves-t,o=qt(e.n,i);return{onPath:Nt(e.rods,o),canonicalK:Nt(e.rods,o)?i:null}}function Wt(e,t,i){if(e.isError404)return null;const o=Bt(e.rods,t,i);if(!o.ok||o.disk===void 0)return null;const n=At(e.rods),s=n[t].shift();n[i].unshift(s);const r=e.k+1,c=dt(n);return{...e,rods:n,k:r,isSolved:c!==null,activeClauses:c?[c]:[],lastMove:{disk:s,from:t,to:i,kBefore:e.k,kAfter:r,opKind:"manual",minThree:null}}}function ue(e,t){const i=o=>e.isError404?"[404]":`[${(t?o:o.slice(0,-1)).join(",")}]`;return`(${i(e.rods[0])}, ${i(e.rods[1])}, ${i(e.rods[2])}, ${e.k})`}class pe{constructor(){d(this,"ctx",null);d(this,"enabled",!1);d(this,"lastNoteMs",0)}isEnabled(){return this.enabled}setEnabled(t){if(this.enabled=t,t&&!this.ctx){const i=window.AudioContext||window.webkitAudioContext;i&&(this.ctx=new i)}t&&this.ctx&&this.ctx.state==="suspended"&&this.ctx.resume()}toggle(){return this.setEnabled(!this.enabled),this.enabled}playDiskLand(t,i,o){if(!this.enabled||!this.ctx)return;const n=performance.now();if(n-this.lastNoteMs<52)return;this.lastNoteMs=n;const s=this.ctx,r=s.currentTime,c=[0,2,4,7,9,12,14,16,19,21,24],l=i<=1?1:1-(t-1)/Math.max(1,i-1),a=Math.round(l*(c.length-1)),h=220*2**(c[a]/12),g=s.createOscillator(),p=s.createOscillator(),f=s.createGain();g.type=o==="oddOp"?"triangle":"sine",g.frequency.setValueAtTime(h,r),p.type="sine",p.frequency.setValueAtTime(h*2,r);const u=s.createGain();u.gain.setValueAtTime(.06,r),u.gain.exponentialRampToValueAtTime(.001,r+.08),f.gain.setValueAtTime(.001,r),f.gain.linearRampToValueAtTime(.11,r+.008),f.gain.exponentialRampToValueAtTime(8e-4,r+.22),g.connect(f),p.connect(u),u.connect(f),f.connect(s.destination),g.start(r),p.start(r),g.stop(r+.24),p.stop(r+.12)}playError404(){if(!this.enabled||!this.ctx)return;const t=this.ctx,i=t.currentTime;for(const[o,n]of[[0,174.61],[.09,146.83]]){const s=t.createOscillator(),r=t.createGain();s.type="triangle",s.frequency.setValueAtTime(n,i+o),r.gain.setValueAtTime(.001,i+o),r.gain.linearRampToValueAtTime(.09,i+o+.01),r.gain.exponentialRampToValueAtTime(8e-4,i+o+.22),s.connect(r),r.connect(t.destination),s.start(i+o),s.stop(i+o+.24)}}playSolvedChord(){if(!this.enabled||!this.ctx)return;const t=this.ctx,i=t.currentTime;[523.25,659.25,783.99,987.77,1174.66].forEach((n,s)=>{const r=i+s*.055,c=t.createOscillator(),l=t.createGain();c.type="sine",c.frequency.setValueAtTime(n,r),l.gain.setValueAtTime(.001,r),l.gain.linearRampToValueAtTime(.075,r+.015),l.gain.exponentialRampToValueAtTime(8e-4,r+.65),c.connect(l),l.connect(t.destination),c.start(r),c.stop(r+.68)})}}class fe{constructor(t,i){d(this,"topBar");d(this,"bottomDock");d(this,"targetBadgeEl");d(this,"modeBtns");d(this,"fractalBtn");d(this,"themeBtn");d(this,"soundBtn");d(this,"inspectorBtn");d(this,"inspectSection");d(this,"atelierExtras");d(this,"playSection");d(this,"nReadoutEl");d(this,"nSlider");d(this,"playPauseBtn");d(this,"stepScrubber");d(this,"stepReadoutEl");d(this,"speedSlider");d(this,"speedReadoutEl");d(this,"pureSculptureBtn");d(this,"boardFractalBtn");d(this,"autoOrbitBtn");d(this,"trailSlider");d(this,"playNReadoutEl");d(this,"playNSlider");d(this,"playMovesEl");d(this,"playOptimalEl");d(this,"playRemainingEl");d(this,"playPathBadgeEl");d(this,"playBannerEl");d(this,"autoSolveBtn");d(this,"undoBtn");this.topBar=document.createElement("header"),this.topBar.className="top-bar",this.topBar.innerHTML=`
      <div class="brand-group">
        <div class="brand-mark" aria-hidden="true">◎</div>
        <div>
          <div class="brand-title">Towers of Hanoi</div>
          <div class="brand-sub">Haskell × WebGL2</div>
        </div>
        <span class="target-badge" data-el="target-badge">n = 5 → tB</span>
      </div>

      <nav class="mode-switcher" aria-label="Experience Mode">
        <button type="button" class="mode-btn active" data-mode="inspect">Inspect</button>
        <button type="button" class="mode-btn" data-mode="play">Play</button>
        <button type="button" class="mode-btn" data-mode="atelier">Atelier</button>
      </nav>

      <div class="top-actions">
        <button type="button" class="pill-btn" data-action="fractal" title="Toggle Sierpiński Lattice">Fractal</button>
        <button type="button" class="pill-btn" data-action="theme" title="Switch Studio Lighting">Evening</button>
        <button type="button" class="pill-btn" data-action="sound" title="Toggle Ceramic Sound">Sound: Off</button>
        <button type="button" class="pill-btn" data-action="camera" title="Reset Camera">Reset View</button>
        <button type="button" class="pill-btn active" data-action="inspector" title="Toggle Haskell Inspector">Haskell</button>
      </div>
    `,this.bottomDock=document.createElement("section"),this.bottomDock.className="bottom-dock",this.bottomDock.innerHTML=`
      <div class="dock-section" data-section="inspect">
        <div class="dock-row">
          <div class="control-cluster">
            <span class="ctrl-label">Disks <strong data-el="n-readout">5</strong></span>
            <input type="range" min="1" max="20" value="5" class="range-input short" data-el="n-slider" aria-label="Disk count" />
            <button type="button" class="pill-btn warn" data-action="trigger-404" title="Test n=0 error guard">404</button>
          </div>

          <div class="control-cluster transport">
            <button type="button" class="icon-pill" data-action="first" title="Reset (0)">|&lt;</button>
            <button type="button" class="icon-pill" data-action="prev" title="Previous step">&lt;</button>
            <button type="button" class="pill-btn primary" data-action="play-pause">Play</button>
            <button type="button" class="icon-pill" data-action="next" title="Next step">&gt;</button>
            <button type="button" class="icon-pill" data-action="last" title="Jump to end">&gt;|</button>
          </div>

          <div class="control-cluster">
            <span class="ctrl-label">Speed <strong data-el="speed-readout">2.0/s</strong></span>
            <input type="range" min="0" max="100" value="22" class="range-input short" data-el="speed-slider" aria-label="Playback speed" />
          </div>
        </div>

        <div class="dock-row scrubber-row">
          <input type="range" min="0" max="31" value="0" class="range-input scrubber" data-el="step-scrubber" aria-label="Step scrubber" />
          <span class="step-readout" data-el="step-readout">k = 0 / 31</span>
        </div>

        <div class="dock-row atelier-row hidden" data-el="atelier-extras">
          <div class="segmented-small">
            <button type="button" class="seg-btn active" data-action="board-fractal">Board + Fractal</button>
            <button type="button" class="seg-btn" data-action="pure-sculpture">Pure Sculpture</button>
          </div>
          <div class="control-cluster">
            <span class="ctrl-label">Trails</span>
            <input type="range" min="60" max="1200" step="20" value="480" class="range-input short" data-el="trail-slider" aria-label="Trail length" />
          </div>
          <div class="control-cluster">
            <button type="button" class="pill-btn" data-action="auto-orbit">Auto-Orbit</button>
            <button type="button" class="pill-btn" data-action="clear-trails">Clear Trails</button>
          </div>
        </div>
      </div>

      <div class="dock-section hidden" data-section="play">
        <div class="dock-row">
          <div class="control-cluster">
            <span class="ctrl-label">Disks <strong data-el="play-n-readout">4</strong></span>
            <input type="range" min="1" max="20" value="4" class="range-input short" data-el="play-n-slider" aria-label="Play disk count" />
          </div>

          <div class="play-stats">
            <span>Moves: <strong data-el="play-moves">0</strong></span>
            <span>Optimal: <strong data-el="play-optimal">15</strong></span>
            <span>Left: <strong data-el="play-remaining">15</strong></span>
            <span class="path-badge" data-el="play-path-badge">On Haskell Path</span>
          </div>

          <div class="control-cluster">
            <button type="button" class="pill-btn" data-action="undo">Undo (Z)</button>
            <button type="button" class="pill-btn" data-action="hint">Hint (H)</button>
            <button type="button" class="pill-btn primary" data-action="auto-solve">Auto-Solve</button>
            <button type="button" class="pill-btn" data-action="reset-play">Reset (R)</button>
          </div>
        </div>
        <div class="play-banner" data-el="play-banner">
          Click a rod or press A / B / C (or 1 / 2 / 3) to pick up and place disks.
        </div>
      </div>
    `,t.appendChild(this.topBar),t.appendChild(this.bottomDock),this.targetBadgeEl=this.topBar.querySelector('[data-el="target-badge"]'),this.modeBtns={inspect:this.topBar.querySelector('[data-mode="inspect"]'),play:this.topBar.querySelector('[data-mode="play"]'),atelier:this.topBar.querySelector('[data-mode="atelier"]')},this.fractalBtn=this.topBar.querySelector('[data-action="fractal"]'),this.themeBtn=this.topBar.querySelector('[data-action="theme"]'),this.soundBtn=this.topBar.querySelector('[data-action="sound"]'),this.inspectorBtn=this.topBar.querySelector('[data-action="inspector"]'),this.inspectSection=this.bottomDock.querySelector('[data-section="inspect"]'),this.atelierExtras=this.bottomDock.querySelector('[data-el="atelier-extras"]'),this.playSection=this.bottomDock.querySelector('[data-section="play"]'),this.nReadoutEl=this.bottomDock.querySelector('[data-el="n-readout"]'),this.nSlider=this.bottomDock.querySelector('[data-el="n-slider"]'),this.playPauseBtn=this.bottomDock.querySelector('[data-action="play-pause"]'),this.stepScrubber=this.bottomDock.querySelector('[data-el="step-scrubber"]'),this.stepReadoutEl=this.bottomDock.querySelector('[data-el="step-readout"]'),this.speedSlider=this.bottomDock.querySelector('[data-el="speed-slider"]'),this.speedReadoutEl=this.bottomDock.querySelector('[data-el="speed-readout"]'),this.boardFractalBtn=this.bottomDock.querySelector('[data-action="board-fractal"]'),this.pureSculptureBtn=this.bottomDock.querySelector('[data-action="pure-sculpture"]'),this.autoOrbitBtn=this.bottomDock.querySelector('[data-action="auto-orbit"]'),this.trailSlider=this.bottomDock.querySelector('[data-el="trail-slider"]'),this.playNReadoutEl=this.bottomDock.querySelector('[data-el="play-n-readout"]'),this.playNSlider=this.bottomDock.querySelector('[data-el="play-n-slider"]'),this.playMovesEl=this.bottomDock.querySelector('[data-el="play-moves"]'),this.playOptimalEl=this.bottomDock.querySelector('[data-el="play-optimal"]'),this.playRemainingEl=this.bottomDock.querySelector('[data-el="play-remaining"]'),this.playPathBadgeEl=this.bottomDock.querySelector('[data-el="play-path-badge"]'),this.playBannerEl=this.bottomDock.querySelector('[data-el="play-banner"]'),this.autoSolveBtn=this.bottomDock.querySelector('[data-action="auto-solve"]'),this.undoBtn=this.bottomDock.querySelector('[data-action="undo"]'),Object.keys(this.modeBtns).forEach(o=>{this.modeBtns[o].addEventListener("click",()=>i.onModeChange(o))}),this.fractalBtn.addEventListener("click",i.onFractalToggle),this.themeBtn.addEventListener("click",i.onThemeToggle),this.soundBtn.addEventListener("click",i.onSoundToggle),this.topBar.querySelector('[data-action="camera"]').addEventListener("click",i.onCameraReset),this.inspectorBtn.addEventListener("click",i.onInspectorToggle),this.nSlider.addEventListener("input",()=>{i.onDiskCountChange(Number.parseInt(this.nSlider.value,10))}),this.playNSlider.addEventListener("input",()=>{i.onDiskCountChange(Number.parseInt(this.playNSlider.value,10))}),this.bottomDock.querySelector('[data-action="trigger-404"]').addEventListener("click",i.onTrigger404),this.bottomDock.querySelector('[data-action="first"]').addEventListener("click",()=>i.onStepTo(0)),this.bottomDock.querySelector('[data-action="prev"]').addEventListener("click",()=>i.onStepDelta(-1)),this.playPauseBtn.addEventListener("click",i.onPlayPauseToggle),this.bottomDock.querySelector('[data-action="next"]').addEventListener("click",()=>i.onStepDelta(1)),this.bottomDock.querySelector('[data-action="last"]').addEventListener("click",()=>i.onStepTo(Number.parseInt(this.stepScrubber.max,10))),this.stepScrubber.addEventListener("input",()=>{i.onStepTo(Number.parseInt(this.stepScrubber.value,10))}),this.speedSlider.addEventListener("input",()=>{i.onSpeedChange(this.speedFromSlider(Number.parseFloat(this.speedSlider.value)))}),this.boardFractalBtn.addEventListener("click",()=>i.onPureSculptureToggle(!1)),this.pureSculptureBtn.addEventListener("click",()=>i.onPureSculptureToggle(!0)),this.autoOrbitBtn.addEventListener("click",()=>i.onAutoOrbitToggle(!this.autoOrbitBtn.classList.contains("active"))),this.trailSlider.addEventListener("input",()=>{i.onTrailLimitChange(Number.parseInt(this.trailSlider.value,10))}),this.bottomDock.querySelector('[data-action="clear-trails"]').addEventListener("click",i.onClearTrails),this.undoBtn.addEventListener("click",i.onUndo),this.bottomDock.querySelector('[data-action="hint"]').addEventListener("click",i.onHint),this.autoSolveBtn.addEventListener("click",i.onAutoSolve),this.bottomDock.querySelector('[data-action="reset-play"]').addEventListener("click",i.onResetPlay)}speedFromSlider(t){const i=Math.log10(.4),o=Math.log10(25e3);return 10**(i+t/100*(o-i))}sliderFromSpeed(t){const i=Math.log10(.4),o=Math.log10(25e3),n=Math.max(.4,Math.min(25e3,t));return(Math.log10(n)-i)/(o-i)*100}update(t,i,o){if(Object.keys(this.modeBtns).forEach(s=>{this.modeBtns[s].classList.toggle("active",i.mode===s)}),t.isError404)this.targetBadgeEl.textContent=`n = ${t.n} → [404] Guard`,this.targetBadgeEl.classList.add("error");else{this.targetBadgeEl.classList.remove("error");const s=t.n%2===1?"odd":"even";this.targetBadgeEl.textContent=`n = ${t.n} (${s}) → ${z[t.targetRod]}`}this.fractalBtn.classList.toggle("active",i.showFractal||i.mode==="atelier"),this.fractalBtn.disabled=i.mode==="atelier",this.themeBtn.textContent=i.theme==="sunlit"?"Evening":"Sunlit",this.soundBtn.textContent=i.soundOn?"Sound: On":"Sound: Off",this.soundBtn.classList.toggle("active",i.soundOn),this.inspectorBtn.classList.toggle("active",i.inspectorOpen);const n=i.mode==="play";if(this.inspectSection.classList.toggle("hidden",n),this.atelierExtras.classList.toggle("hidden",i.mode!=="atelier"),this.playSection.classList.toggle("hidden",!n),n){const s=t.isError404?4:t.n;this.playNReadoutEl.textContent=String(s),this.playNSlider.value=String(s);const r=Kt(t.rods,s,t.targetRod),c=de(t);if(this.playMovesEl.textContent=t.k.toLocaleString(),this.playOptimalEl.textContent=t.totalMoves.toLocaleString(),this.playRemainingEl.textContent=r.toLocaleString(),t.isSolved?(this.playPathBadgeEl.textContent=t.k===t.totalMoves?"Solved Optimally!":`Solved in ${t.k}`,this.playPathBadgeEl.className="path-badge solved"):c.onPath?(this.playPathBadgeEl.textContent="On Haskell Path",this.playPathBadgeEl.className="path-badge on"):(this.playPathBadgeEl.textContent="Off-Path (Auto-Solve Recovers)",this.playPathBadgeEl.className="path-badge off"),this.undoBtn.disabled=!o||i.isAutoSolving,this.autoSolveBtn.textContent=i.isAutoSolving?"Stop Solve":"Auto-Solve",i.playBanner)this.playBannerEl.textContent=i.playBanner;else if(t.isSolved)this.playBannerEl.textContent=`Puzzle solved onto ${z[t.targetRod]}! Try another disk count or Reset (R).`;else if(i.selectedRod!==null){const l=t.rods[i.selectedRod][0];this.playBannerEl.textContent=`Holding Disk ${l} from ${z[i.selectedRod]} — click destination rod or press A / B / C.`}else this.playBannerEl.textContent=`Goal: move all ${s} disks to ${z[t.targetRod]}. Click a rod or press A / B / C.`}else{const s=t.isError404?0:t.n;this.nReadoutEl.textContent=t.isError404?"404":String(t.n),t.isError404||(this.nSlider.value=String(s)),this.playPauseBtn.textContent=i.isPlaying?"Pause":"Play",this.playPauseBtn.disabled=t.isError404,this.stepScrubber.max=String(Math.max(0,t.totalMoves)),this.stepScrubber.value=String(Math.min(t.k,t.totalMoves)),this.stepScrubber.disabled=t.isError404,this.stepReadoutEl.textContent=t.isError404?"([404],[404],[404], 0)":`k = ${t.k.toLocaleString()} / ${t.totalMoves.toLocaleString()}`,this.speedSlider.value=String(this.sliderFromSpeed(i.speed)),this.speedReadoutEl.textContent=i.speed>=100?`${Math.round(i.speed).toLocaleString()}/s`:`${i.speed.toFixed(1)}/s`,this.boardFractalBtn.classList.toggle("active",!i.pureSculpture),this.pureSculptureBtn.classList.toggle("active",i.pureSculpture),this.autoOrbitBtn.classList.toggle("active",i.autoOrbit),this.trailSlider.value=String(i.trailLimit)}}}const me=`{- Largest accepted value is 20. Runtimes start to become unreasonable when n > 20.
 - Returns ([404],[404],[404], 0) if n < 1 || n > 20.
 - The first three elements of the output tuple are lists that represent the three rods.
 - The last element of the output tuple is an integer that is the number of recursive
   calls it took to solve the puzzle.
 - Performs the first move operation in the initial call to towers. -}
hanoi :: Int -> ([Int],[Int],[Int], Int)
hanoi n
    | n == 2          = ([], [], [1,2], 3)
    | n < 1 || n > 20 = ([404],[404],[404], 0)
    | otherwise       = towers ([2..n] ++ [0]) [1,0] [0] 1



{- Explicitly simulates the decision-making and movements required to solve the puzzle.
 - Counts iterations and changes behavior depending on whether the count is even or odd. -}
towers :: [Int] -> [Int] -> [Int] -> Int -> ([Int],[Int],[Int], Int)
towers [0] tB [0] k = ([], init tB, [], k)
towers [0] [0] tC k = ([], [], init tC, k)
towers tA@(a:popA) tB@(b:popB) tC@(c:popC) k
    | (k \`mod\` 2) > 0 = oddOp
    | otherwise       = evenOp
    where
        kpp = k + 1
        oddOp = moveTop tA tB tC kpp
        evenOp
            | a == 1 = towers popA (a:tB) tC kpp
            | b == 1 = towers tA popB (b:tC) kpp
            | c == 1 = towers (c:tA) tB popC kpp



{- Called when the iteration count is odd.
 - Determines where the top/smallest element should go next. -}
moveTop :: [Int] -> [Int] -> [Int] -> Int -> ([Int],[Int],[Int], Int)
moveTop tA@(a:popA) tB@(b:popB) tC@(c:popC) k
    | a == 1 = bAndC
    | b == 1 = aAndC
    | c == 1 = aAndB
    where
        secondSmall i j = minThree i j 0
        bAndC
            | (secondSmall b c) == b = towers tA popB (b:tC) k
            | otherwise              = towers tA (c:tB) popC k
        aAndC
            | (secondSmall c a) == c = towers (c:tA) tB popC k
            | otherwise              = towers popA tB (a:tC) k
        aAndB
            | (secondSmall a b) == a = towers popA (a:tB) tC k
            | otherwise              = towers (b:tA) popB tC k
    
    

-- Helper that determines the minimum of three integers.
minThree :: Int -> Int -> Int -> Int
minThree x 0 0 = x
minThree 0 y 0 = y
minThree 0 0 z = z
minThree x y 0 = min x y
minThree x 0 z = min x z  
minThree 0 y z = min y z
minThree x y z = min x $ min y z`,ge=me.split(`
`),ve={hanoi_guard_n2:[9],hanoi_guard_404:[10],hanoi_init_call:[11],towers_base_B:[18],towers_base_C:[19],towers_odd_op:[21,24,25],towers_even_op_a:[22,24,26,27],towers_even_op_b:[22,24,26,28],towers_even_op_c:[22,24,26,29],moveTop_bAndC_takeB:[37,41,42,43],moveTop_bAndC_takeC:[37,41,42,44],moveTop_aAndC_takeC:[38,41,45,46],moveTop_aAndC_takeA:[38,41,45,47],moveTop_aAndB_takeA:[39,41,48,49],moveTop_aAndB_takeB:[39,41,48,50],minThree_x00:[56],minThree_0y0:[57],minThree_00z:[58],minThree_xy0:[59],minThree_x0z:[60],minThree_0yz:[61],minThree_xyz:[62]};function be(e){const t=new Set;for(const i of e)for(const o of ve[i])t.add(o);return t}function ye(e){return e.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;")}function Me(e){const t=ye(e);return t.trimStart().startsWith("{-")||t.trimStart().startsWith("-")||t.trimStart().startsWith("--")?`<span class="hl-comment">${t}</span>`:t.replace(/\b(where|otherwise|mod|init|min)\b/g,'<span class="hl-kw">$1</span>').replace(/\b(hanoi|towers|moveTop|minThree|oddOp|evenOp|secondSmall|bAndC|aAndC|aAndB|Int)\b/g,'<span class="hl-fn">$1</span>').replace(/\b(404|[0-9]+)\b/g,'<span class="hl-num">$1</span>')}class Se{constructor(t,i){d(this,"root");d(this,"tupleValueEl");d(this,"sentinelToggle");d(this,"decisionBoxEl");d(this,"errorBannerEl");d(this,"n2RowEl");d(this,"codeContainerEl");d(this,"lineEls",[]);d(this,"showSentinels",!0);d(this,"lastScrolledLine",-1);this.root=document.createElement("aside"),this.root.className="inspector-drawer",this.root.setAttribute("aria-label","Haskell Algorithm Inspector"),this.root.innerHTML=`
      <div class="inspector-header">
        <div>
          <div class="eyebrow">HASKELL SOURCE &amp; TRACE</div>
          <h2 class="inspector-title">Hanoi.hs</h2>
        </div>
        <button type="button" class="icon-btn" data-action="collapse" title="Collapse Inspector">✕</button>
      </div>

      <div class="error-404-banner hidden" data-el="error-banner">
        <div class="error-404-title">Guard Triggered: n &lt; 1 || n &gt; 20</div>
        <p class="error-404-desc">Returned <code>([404],[404],[404], 0)</code> to prevent unreasonable runtimes.</p>
        <button type="button" class="pill-btn accent" data-action="recover">Restore n = 5</button>
      </div>

      <div class="inspector-card">
        <div class="card-row">
          <span class="card-label">Live Haskell Tuple</span>
          <label class="sentinel-check">
            <input type="checkbox" checked data-el="sentinel-toggle" />
            <span>[0] sentinels</span>
          </label>
        </div>
        <div class="tuple-readout" data-el="tuple-value"></div>
      </div>

      <div class="inspector-card" data-el="decision-box"></div>

      <div class="inspector-card n2-card hidden" data-el="n2-row">
        <div class="card-row">
          <span class="card-label">Special Clause: <code>n == 2</code></span>
          <button type="button" class="pill-btn" data-action="n2-shortcut">Run Shortcut</button>
        </div>
        <div class="muted-small"><code>hanoi 2 = ([], [], [1,2], 3)</code> returns in 1 guard match.</div>
      </div>

      <div class="inspector-card guard-test-row">
        <span class="card-label">Test Bounds Guard</span>
        <div class="btn-row">
          <button type="button" class="pill-btn" data-action="err-0">n = 0</button>
          <button type="button" class="pill-btn" data-action="err-21">n = 21</button>
        </div>
      </div>

      <div class="code-scroll" data-el="code-scroll"></div>
    `,t.appendChild(this.root),this.tupleValueEl=this.root.querySelector('[data-el="tuple-value"]'),this.sentinelToggle=this.root.querySelector('[data-el="sentinel-toggle"]'),this.decisionBoxEl=this.root.querySelector('[data-el="decision-box"]'),this.errorBannerEl=this.root.querySelector('[data-el="error-banner"]'),this.n2RowEl=this.root.querySelector('[data-el="n2-row"]'),this.codeContainerEl=this.root.querySelector('[data-el="code-scroll"]'),ge.forEach((o,n)=>{const s=n+1,r=document.createElement("div");r.className="code-line",r.dataset.line=String(s),r.innerHTML=`<span class="ln">${String(s).padStart(2," ")}</span><span class="lc">${Me(o)||" "}</span>`,this.codeContainerEl.appendChild(r),this.lineEls.push(r)}),this.root.querySelector('[data-action="collapse"]').addEventListener("click",i.onToggleCollapse),this.root.querySelector('[data-action="recover"]').addEventListener("click",i.onRecoverFrom404),this.root.querySelector('[data-action="n2-shortcut"]').addEventListener("click",i.onRunN2Shortcut),this.root.querySelector('[data-action="err-0"]').addEventListener("click",()=>i.onTrigger404(0)),this.root.querySelector('[data-action="err-21"]').addEventListener("click",()=>i.onTrigger404(21)),this.sentinelToggle.addEventListener("change",()=>{this.showSentinels=this.sentinelToggle.checked,i.onToggleSentinels(this.showSentinels)})}setOpen(t){this.root.classList.toggle("collapsed",!t)}update(t,i){if(this.errorBannerEl.classList.toggle("hidden",!t.isError404),this.n2RowEl.classList.toggle("hidden",t.isError404||t.n!==2),this.tupleValueEl.textContent=ue(t,this.showSentinels),t.isError404)this.decisionBoxEl.innerHTML=`
        <div class="card-row">
          <span class="card-label">Active Clause</span>
          <span class="parity-pill error">404 Guard</span>
        </div>
        <div class="decision-main"><code>n = ${t.n}</code> failed <code>1 ≤ n ≤ 20</code></div>
      `;else if(t.lastMove===null)this.decisionBoxEl.innerHTML=`
        <div class="card-row">
          <span class="card-label">Initial State</span>
          <span class="parity-pill neutral">k = 0</span>
        </div>
        <div class="decision-main">
          ${i==="play"?"Click a rod or press A / B / C to move disks.":"Ready: <code>hanoi</code> moves disk 1 to <code>tB</code> and calls <code>towers ... 1</code>."}
        </div>
      `;else{const s=t.lastMove,r=s.opKind==="oddOp"?"odd":s.opKind==="manual"?"manual":"even",c=s.opKind==="init"?"hanoi init (k = 1)":s.opKind==="oddOp"?`k=${s.kBefore} odd → oddOp / moveTop`:s.opKind==="evenOp"?`k=${s.kBefore} even → evenOp`:`manual move (k = ${s.kAfter})`,l=s.minThree?`<div class="min3-detail"><code>${s.minThree.helperName}</code>: <code>${s.minThree.comparison}</code><br><span class="muted-small">${s.minThree.patternLabel}</span></div>`:"",a=t.isSolved?`<div class="solved-chip">Base pattern matched: <code>${t.targetRod===1?"towers [0] tB [0] k":"towers [0] [0] tC k"}</code></div>`:"";this.decisionBoxEl.innerHTML=`
        <div class="card-row">
          <span class="card-label">Step ${s.kBefore} → ${s.kAfter}</span>
          <span class="parity-pill ${r}">${c}</span>
        </div>
        <div class="decision-main">Moved <strong>Disk ${s.disk}</strong>: <code>${z[s.from]}</code> → <code>${z[s.to]}</code></div>
        ${l}
        ${a}
      `}const o=be(t.activeClauses);let n=-1;for(let s=0;s<this.lineEls.length;s++){const r=s+1,c=o.has(r);this.lineEls[s].classList.toggle("active",c),c&&n===-1&&(n=r)}if(n!==-1&&n!==this.lastScrolledLine&&!this.root.classList.contains("collapsed")){this.lastScrolledLine=n;const s=this.lineEls[n-1];s==null||s.scrollIntoView({block:"nearest",behavior:"smooth"})}}}function Xt(e,t){return[e[0]-t[0],e[1]-t[1],e[2]-t[2]]}function St(e,t){return e[0]*t[0]+e[1]*t[1]+e[2]*t[2]}function Ot(e,t){return[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]]}function xt(e){const t=Math.hypot(e[0],e[1],e[2]);return t<1e-8?[0,1,0]:[e[0]/t,e[1]/t,e[2]/t]}function we(e,t,i,o,n=new Float32Array(16)){const s=1/Math.tan(e*.5),r=1/(i-o);return n.fill(0),n[0]=s/t,n[5]=s,n[10]=(o+i)*r,n[11]=-1,n[14]=2*o*i*r,n}function Ae(e,t,i,o,n,s,r=new Float32Array(16)){const c=1/(e-t),l=1/(i-o),a=1/(n-s);return r.fill(0),r[0]=-2*c,r[5]=-2*l,r[10]=2*a,r[12]=(e+t)*c,r[13]=(o+i)*l,r[14]=(s+n)*a,r[15]=1,r}function Zt(e,t,i,o=new Float32Array(16)){const n=xt(Xt(t,e)),s=xt(Ot(n,i)),r=Ot(s,n);return o[0]=s[0],o[1]=r[0],o[2]=-n[0],o[3]=0,o[4]=s[1],o[5]=r[1],o[6]=-n[1],o[7]=0,o[8]=s[2],o[9]=r[2],o[10]=-n[2],o[11]=0,o[12]=-St(s,e),o[13]=-St(r,e),o[14]=St(n,e),o[15]=1,o}function Jt(e,t,i=new Float32Array(16)){const o=e[0],n=e[1],s=e[2],r=e[3],c=e[4],l=e[5],a=e[6],h=e[7],g=e[8],p=e[9],f=e[10],u=e[11],m=e[12],b=e[13],A=e[14],P=e[15];for(let T=0;T<4;T++){const x=t[T*4],C=t[T*4+1],M=t[T*4+2],w=t[T*4+3];i[T*4]=o*x+c*C+g*M+m*w,i[T*4+1]=n*x+l*C+p*M+b*w,i[T*4+2]=s*x+a*C+f*M+A*w,i[T*4+3]=r*x+h*C+u*M+P*w}return i}function xe(e,t=new Float32Array(16)){const i=e[0],o=e[1],n=e[2],s=e[3],r=e[4],c=e[5],l=e[6],a=e[7],h=e[8],g=e[9],p=e[10],f=e[11],u=e[12],m=e[13],b=e[14],A=e[15],P=i*c-o*r,T=i*l-n*r,x=i*a-s*r,C=o*l-n*c,M=o*a-s*c,w=n*a-s*l,B=h*m-g*u,L=h*b-p*u,E=h*A-f*u,F=g*b-p*m,j=g*A-f*m,N=p*A-f*b;let k=P*N-T*j+x*F+C*E-M*L+w*B;return Math.abs(k)<1e-10?null:(k=1/k,t[0]=(c*N-l*j+a*F)*k,t[1]=(n*j-o*N-s*F)*k,t[2]=(m*w-b*M+A*C)*k,t[3]=(p*M-g*w-f*C)*k,t[4]=(l*E-r*N-a*L)*k,t[5]=(i*N-n*E+s*L)*k,t[6]=(b*x-u*w-A*T)*k,t[7]=(h*w-p*x+f*T)*k,t[8]=(r*j-c*E+a*B)*k,t[9]=(o*E-i*j-s*B)*k,t[10]=(u*M-m*x+A*P)*k,t[11]=(g*x-h*M-f*P)*k,t[12]=(c*L-r*F-l*B)*k,t[13]=(i*F-o*L+n*B)*k,t[14]=(m*T-u*C-b*P)*k,t[15]=(h*C-g*T+p*P)*k,t)}function K(e,t,i,o=0,n=0,s=0,r=1,c=1,l=1,a=new Float32Array(16)){const h=Math.cos(o),g=Math.sin(o),p=Math.cos(n),f=Math.sin(n),u=Math.cos(s),m=Math.sin(s),b=p*u+f*g*m,A=h*m,P=-f*u+p*g*m,T=-p*m+f*g*u,x=h*u,C=f*m+p*g*u,M=f*h,w=-g,B=p*h;return a[0]=b*r,a[1]=A*r,a[2]=P*r,a[3]=0,a[4]=T*c,a[5]=x*c,a[6]=C*c,a[7]=0,a[8]=M*l,a[9]=w*l,a[10]=B*l,a[11]=0,a[12]=e,a[13]=t,a[14]=i,a[15]=1,a}function Te(e,t=new Float32Array(9)){const i=e[0],o=e[1],n=e[2],s=e[4],r=e[5],c=e[6],l=e[8],a=e[9],h=e[10],g=h*r-c*a,p=-h*s+c*l,f=a*s-r*l;let u=i*g+o*p+n*f;return Math.abs(u)<1e-10?(t[0]=1,t[1]=0,t[2]=0,t[3]=0,t[4]=1,t[5]=0,t[6]=0,t[7]=0,t[8]=1,t):(u=1/u,t[0]=g*u,t[1]=(-h*o+n*a)*u,t[2]=(c*o-n*r)*u,t[3]=p*u,t[4]=(h*i-n*l)*u,t[5]=(-c*i+n*s)*u,t[6]=f*u,t[7]=(-a*i+o*l)*u,t[8]=(r*i-o*s)*u,t)}function It(e,t,i,o){const n=e[3]*t+e[7]*i+e[11]*o+e[15],s=Math.abs(n)>1e-8?1/n:1;return[(e[0]*t+e[4]*i+e[8]*o+e[12])*s,(e[1]*t+e[5]*i+e[9]*o+e[13])*s,(e[2]*t+e[6]*i+e[10]*o+e[14])*s]}function Pe(e,t,i){const o=It(i,e,t,-1),n=It(i,e,t,1);return{origin:o,dir:xt(Xt(n,o))}}function Ce(e,t,i,o,n,s,r){const c=e[0]-i,l=e[2]-o,a=t[0],h=t[2];let g=1/0;const p=a*a+h*h;if(p>1e-8){const f=2*(c*a+l*h),u=c*c+l*l-r*r,m=f*f-4*p*u;if(m>=0){const b=Math.sqrt(m);for(const A of[-1,1]){const P=(-f+A*b)/(2*p);if(P>0&&P<g){const T=e[1]+P*t[1];T>=n&&T<=s&&(g=P)}}}}if(Math.abs(t[1])>1e-6)for(const f of[n,s]){const u=(f-e[1])/t[1];if(u>0&&u<g){const m=e[0]+u*a-i,b=e[2]+u*h-o;m*m+b*b<=r*r&&(g=u)}}return g<1/0?g:null}function H(e,t,i){return Math.max(t,Math.min(i,e))}function Vt(e){const t=1-H(e,0,1);return 1-t*t*t}function Le(e){const t=H(e,0,1);return t<.5?4*t*t*t:1-(-2*t+2)**3/2}const et={inspect:{yaw:.24,pitch:.46,distance:10.6,target:[0,1.15,0]},play:{yaw:.06,pitch:.58,distance:10.2,target:[0,.95,.1]},atelierBoard:{yaw:.42,pitch:.52,distance:12.6,target:[0,2.05,-.45]},atelierSculpture:{yaw:.58,pitch:.48,distance:8.8,target:[0,1.85,0]}};class Ee{constructor(t=et.inspect){d(this,"yaw");d(this,"pitch");d(this,"distance");d(this,"target");d(this,"targetYaw");d(this,"targetPitch");d(this,"targetDistance");d(this,"targetGoal");d(this,"viewMatrix",new Float32Array(16));d(this,"projMatrix",new Float32Array(16));d(this,"viewProjMatrix",new Float32Array(16));d(this,"invViewProjMatrix",new Float32Array(16));d(this,"eye",[0,5,10]);d(this,"autoOrbit",!1);this.yaw=this.targetYaw=t.yaw,this.pitch=this.targetPitch=t.pitch,this.distance=this.targetDistance=t.distance,this.target=[...t.target],this.targetGoal=[...t.target]}setPreset(t){this.targetYaw=t.yaw,this.targetPitch=t.pitch,this.targetDistance=t.distance,this.targetGoal=[...t.target]}orbit(t,i){this.targetYaw+=t,this.targetPitch=H(this.targetPitch+i,.12,1.44)}pan(t,i){const o=Math.cos(this.yaw),n=Math.sin(this.yaw),s=o,r=-n,c=this.distance*.0012;this.targetGoal[0]-=s*t*c,this.targetGoal[2]-=r*t*c,this.targetGoal[1]=H(this.targetGoal[1]+i*c,.15,5.5)}zoom(t){this.targetDistance=H(this.targetDistance*(1+t*.0012),4.2,24)}update(t,i){this.autoOrbit&&(this.targetYaw+=t*.22);const o=1-Math.exp(-t*9);this.yaw+=(this.targetYaw-this.yaw)*o,this.pitch+=(this.targetPitch-this.pitch)*o,this.distance+=(this.targetDistance-this.distance)*o,this.target[0]+=(this.targetGoal[0]-this.target[0])*o,this.target[1]+=(this.targetGoal[1]-this.target[1])*o,this.target[2]+=(this.targetGoal[2]-this.target[2])*o;const n=Math.cos(this.pitch);this.eye[0]=this.target[0]+this.distance*n*Math.sin(this.yaw),this.eye[1]=this.target[1]+this.distance*Math.sin(this.pitch),this.eye[2]=this.target[2]+this.distance*n*Math.cos(this.yaw),Zt(this.eye,this.target,[0,1,0],this.viewMatrix),we(42*Math.PI/180,Math.max(i,.1),.15,80,this.projMatrix),Jt(this.projMatrix,this.viewMatrix,this.viewProjMatrix),xe(this.viewProjMatrix,this.invViewProjMatrix)}}const ke=Math.sqrt(3),Be=[[-.5,.28867513],[0,-.57735027],[.5,.28867513]];function Qt(e,t){const i=e.length;if(i===0)return[0,t.yBase,t.centerZ];let o=0,n=0,s=0,r=0;const c=e[i-1];for(let u=0;u<i;u++){const m=e[u],b=2**u,A=Be[m];o+=b*A[0],n+=b*A[1],s+=b,m!==c&&(r+=b)}const l=o/s*t.scale,a=n/s*t.scale+t.centerZ,h=r/s,g=Math.hypot(o/s,n/s),p=Math.max(0,1-g*ke),f=t.yBase+t.liftStrength*(.62*h+.38*p);return[l,f,a]}function wt(e,t,i,o=!1){if(o||t<1||t>20)return[0,i.yBase+i.liftStrength*.45,i.centerZ];const n=kt(e,t);return Qt(n,i)}function Re(e,t){const i=Math.max(1,Math.min(6,Number.isInteger(e)&&e>=1?e:4)),o=3**i,n=3*(o-1)/2,s=new Float32Array(o*3),r=new Float32Array(n*6),c=new Array(i).fill(0);for(let h=0;h<o;h++){let g=h;for(let m=0;m<i;m++)c[m]=g%3,g=Math.floor(g/3);const[p,f,u]=Qt(c,t);s[h*3]=p,s[h*3+1]=f,s[h*3+2]=u}let l=0;const a=new Array(i+1).fill(1);for(let h=1;h<=i;h++)a[h]=a[h-1]*3;for(let h=0;h<o;h++){let g=h;const p=[!1,!1,!1];for(let f=0;f<i;f++){const u=g%3;if(g=Math.floor(g/3),!p[u]){for(let m=0;m<3;m++)if(m!==u&&!p[m]&&m>u){const b=h+(m-u)*a[f];r[l++]=s[h*3],r[l++]=s[h*3+1],r[l++]=s[h*3+2],r[l++]=s[b*3],r[l++]=s[b*3+1],r[l++]=s[b*3+2]}}p[u]=!0}}return{linePositions:r.subarray(0,l),nodePositions:s,nodeCount:o,edgeCount:l/6,graphDepth:i}}function Rt(e,t){const i=e.length,o=t+1,n=i*o,s=new Float32Array(n*3),r=new Float32Array(n*3),c=new Float32Array(n*2);for(let p=0;p<i;p++){const f=e[p],u=p/Math.max(1,i-1);for(let m=0;m<=t;m++){const b=m/t,A=b*Math.PI*2,P=Math.cos(A),T=Math.sin(A),x=p*o+m;s[x*3]=f.r*P,s[x*3+1]=f.y,s[x*3+2]=f.r*T;const C=Math.hypot(f.nr,f.ny)||1,M=f.nr/C,w=f.ny/C;r[x*3]=M*P,r[x*3+1]=w,r[x*3+2]=M*T,c[x*2]=b,c[x*2+1]=u}}const a=(i-1)*t*2*3,h=n>65535?new Uint32Array(a):new Uint16Array(a);let g=0;for(let p=0;p<i-1;p++)for(let f=0;f<t;f++){const u=p*o+f,m=p*o+f+1,b=(p+1)*o+f,A=(p+1)*o+f+1;h[g++]=u,h[g++]=b,h[g++]=m,h[g++]=b,h[g++]=A,h[g++]=m}return{positions:s,normals:r,uvs:c,indices:h}}function st(e,t,i,o,n,s,r){for(let c=0;c<=r;c++){const l=c/r,a=n+(s-n)*l,h=Math.cos(a),g=Math.sin(a);e.push({r:t+o*h,y:i+o*g,nr:h,ny:g})}}function Fe(e,t,i,o,n=64){const s=Math.min(o,i*.42,(t-e)*.35),r=[];return r.push({r:e+s,y:0,nr:0,ny:-1}),r.push({r:t-s,y:0,nr:0,ny:-1}),st(r,t-s,s,s,-Math.PI/2,0,4),r.push({r:t,y:s,nr:1,ny:0}),r.push({r:t,y:i-s,nr:1,ny:0}),st(r,t-s,i-s,s,0,Math.PI/2,4),r.push({r:t-s,y:i,nr:0,ny:1}),r.push({r:e+s,y:i,nr:0,ny:1}),st(r,e+s,i-s,s,Math.PI/2,Math.PI,4),r.push({r:e,y:i-s,nr:-1,ny:0}),r.push({r:e,y:s,nr:-1,ny:0}),st(r,e+s,s,s,Math.PI,1.5*Math.PI,4),Rt(r,n)}function _e(e,t,i=40){const o=e*1.95,n=.065,s=Math.max(n+.25,t-e*1.2),r=[];r.push({r:0,y:0,nr:0,ny:-1}),r.push({r:o-.015,y:0,nr:0,ny:-1}),st(r,o-.015,.018,.018,-Math.PI/2,Math.PI*.2,3),r.push({r:e*1.18,y:n,nr:.45,ny:.89}),r.push({r:e,y:n+.03,nr:1,ny:0}),r.push({r:e,y:s,nr:1,ny:0});const c=s,l=t-s,a=8;for(let h=0;h<=a;h++){const p=h/a*(Math.PI/2),f=Math.max(0,e*Math.cos(p)),u=c+l*Math.sin(p),m=Math.cos(p)*l,b=Math.sin(p)*e;r.push({r:f,y:u,nr:m,ny:b})}return Rt(r,i)}function De(e,t,i,o=48){const n=Math.min(.014,i*.45),s=[{r:e,y:0,nr:0,ny:-1},{r:t,y:0,nr:0,ny:-1},{r:t,y:0,nr:1,ny:0},{r:t-n,y:i,nr:.7,ny:.7},{r:t-n,y:i,nr:0,ny:1},{r:e+n,y:i,nr:0,ny:1},{r:e,y:0,nr:-1,ny:0}];return Rt(s,o)}function Ut(e,t,i,o,n,s=8){const r=e*.5,c=i*.5,l=Math.min(o,r*.85,c*.85),a=Math.min(n,l*.6,t*.35),h=[],g=[{cx:r-l,cz:c-l,startA:0},{cx:-(r-l),cz:c-l,startA:Math.PI*.5},{cx:-(r-l),cz:-(c-l),startA:Math.PI},{cx:r-l,cz:-(c-l),startA:Math.PI*1.5}];for(const M of g)for(let w=0;w<=s;w++){const B=M.startA+Math.PI*.5*w/s,L=Math.cos(B),E=Math.sin(B);h.push({x:M.cx+(l-a)*L,z:M.cz+(l-a)*E,nx:L,nz:E})}h.push({...h[0]});const p=[{offset:-(r+c),y:0,nh:0,ny:-1},{offset:0,y:0,nh:0,ny:-1},{offset:a*.707,y:a*.293,nh:.707,ny:-.707},{offset:a,y:a,nh:1,ny:0},{offset:a,y:t-a,nh:1,ny:0},{offset:a*.707,y:t-a*.293,nh:.707,ny:.707},{offset:0,y:t,nh:0,ny:1},{offset:-(r+c),y:t,nh:0,ny:1}],f=h.length,u=p.length,m=f*u,b=new Float32Array(m*3),A=new Float32Array(m*3),P=new Float32Array(m*2);for(let M=0;M<u;M++){const w=p[M],B=M===0||M===u-1;for(let L=0;L<f;L++){const E=h[L],F=M*f+L,j=B?0:E.x+w.offset*E.nx,N=B?0:E.z+w.offset*E.nz;b[F*3]=j,b[F*3+1]=w.y,b[F*3+2]=N,A[F*3]=w.nh*E.nx,A[F*3+1]=w.ny,A[F*3+2]=w.nh*E.nz,P[F*2]=L/(f-1),P[F*2+1]=M/(u-1)}}const T=(u-1)*(f-1)*2,x=new Uint16Array(T*3);let C=0;for(let M=0;M<u-1;M++)for(let w=0;w<f-1;w++){const B=M*f+w,L=M*f+w+1,E=(M+1)*f+w,F=(M+1)*f+w+1;x[C++]=B,x[C++]=E,x[C++]=L,x[C++]=E,x[C++]=F,x[C++]=L}return{positions:b,normals:A,uvs:P,indices:x}}function Ne(e=44){const t=e*.5,i=new Float32Array([-t,0,-t,-t,0,t,t,0,t,t,0,-t]),o=new Float32Array([0,1,0,0,1,0,0,1,0,0,1,0]),n=new Float32Array([0,0,0,1,1,1,1,0]),s=new Uint16Array([0,1,2,0,2,3]);return{positions:i,normals:o,uvs:n,indices:s}}function Oe(e=1,t=12,i=18){const o=i+1,n=t+1,s=o*n,r=new Float32Array(s*3),c=new Float32Array(s*3),l=new Float32Array(s*2);for(let g=0;g<=t;g++){const p=g/t,f=p*Math.PI,u=Math.sin(f),m=Math.cos(f);for(let b=0;b<=i;b++){const A=b/i,P=A*Math.PI*2,T=u*Math.cos(P),x=m,C=u*Math.sin(P),M=g*o+b;r[M*3]=e*T,r[M*3+1]=e*x,r[M*3+2]=e*C,c[M*3]=T,c[M*3+1]=x,c[M*3+2]=C,l[M*2]=A,l[M*2+1]=p}}const a=new Uint16Array(t*i*6);let h=0;for(let g=0;g<t;g++)for(let p=0;p<i;p++){const f=g*o+p,u=f+1,m=(g+1)*o+p,b=m+1;a[h++]=f,a[h++]=u,a[h++]=m,a[h++]=u,a[h++]=b,a[h++]=m}return{positions:r,normals:c,uvs:l,indices:a}}function Ie(e,t,i=48){const o=i+1,n=new Float32Array(o*2*3),s=new Float32Array(o*2*3),r=new Float32Array(o*2*2);for(let a=0;a<=i;a++){const h=a/i,g=h*Math.PI*2,p=Math.cos(g),f=Math.sin(g),u=a,m=o+a;n[u*3]=e*p,n[u*3+1]=0,n[u*3+2]=e*f,n[m*3]=t*p,n[m*3+1]=0,n[m*3+2]=t*f,s[u*3+1]=1,s[m*3+1]=1,r[u*2]=h,r[u*2+1]=0,r[m*2]=h,r[m*2+1]=1}const c=new Uint16Array(i*6);let l=0;for(let a=0;a<i;a++){const h=a,g=a+1,p=o+a,f=o+a+1;c[l++]=h,c[l++]=p,c[l++]=g,c[l++]=p,c[l++]=f,c[l++]=g}return{positions:n,normals:s,uvs:r,indices:c}}const Ve=`#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;

uniform mat4 uLightViewProj;
uniform mat4 uModel;

void main() {
  gl_Position = uLightViewProj * uModel * vec4(aPos, 1.0);
}
`,Ue=`#version 300 es
precision mediump float;

void main() {
  // Depth buffer only
}
`,He=`#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec2 aUv;

uniform mat4 uViewProj;
uniform mat4 uModel;
uniform mat3 uNormalMat;
uniform mat4 uLightViewProj;

out vec3 vWorldPos;
out vec3 vLocalPos;
out vec3 vNormal;
out vec2 vUv;
out vec4 vLightSpacePos;

void main() {
  vec4 worldPos = uModel * vec4(aPos, 1.0);
  vWorldPos = worldPos.xyz;
  vLocalPos = aPos;
  vNormal = normalize(uNormalMat * aNormal);
  vUv = aUv;
  vLightSpacePos = uLightViewProj * worldPos;
  gl_Position = uViewProj * worldPos;
}
`,ze=`#version 300 es
precision highp float;

in vec3 vWorldPos;
in vec3 vLocalPos;
in vec3 vNormal;
in vec2 vUv;
in vec4 vLightSpacePos;

uniform vec3 uCameraPos;
uniform vec3 uBaseColor;
uniform float uRoughness;
uniform float uMetallic;
uniform int uMaterialType; // 0=tabletop, 1=walnut, 2=brass, 3=disk, 4=error404
uniform vec3 uHighlightColor;
uniform float uHighlightStrength;
uniform float uThemeMix; // 0.0=Sunlit Studio, 1.0=Evening Atelier
uniform float uTime;
uniform float uAlpha;
uniform sampler2D uShadowMap;
uniform vec4 uRipples[4]; // x, z, startTime, parityType (0=even/gold, 1=odd/terracotta, 2=manual/sage)

out vec4 fragColor;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise2D(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    v += amp * noise2D(p);
    p *= 2.03;
    amp *= 0.5;
  }
  return v;
}

float computeShadow(vec4 lightSpacePos, vec3 N, vec3 L) {
  vec3 proj = lightSpacePos.xyz / lightSpacePos.w;
  proj = proj * 0.5 + 0.5;
  if (proj.z > 1.0 || proj.x < 0.0 || proj.x > 1.0 || proj.y < 0.0 || proj.y > 1.0) {
    return 1.0;
  }
  float NdotL = max(dot(N, L), 0.0);
  float bias = max(0.0022 * (1.0 - NdotL), 0.00075);
  vec2 texelSize = 1.0 / vec2(textureSize(uShadowMap, 0));
  float shadow = 0.0;
  for (int x = -1; x <= 1; x++) {
    for (int y = -1; y <= 1; y++) {
      float depth = texture(uShadowMap, proj.xy + vec2(float(x), float(y)) * texelSize).r;
      shadow += (proj.z - bias > depth) ? 0.0 : 1.0;
    }
  }
  return shadow / 9.0;
}

float distributionGGX(vec3 N, vec3 H, float roughness) {
  float a = roughness * roughness;
  float a2 = a * a;
  float NdotH = max(dot(N, H), 0.0);
  float denom = NdotH * NdotH * (a2 - 1.0) + 1.0;
  return a2 / max(3.14159265 * denom * denom, 0.0001);
}

float geometrySchlickGGX(float NdotV, float roughness) {
  float r = roughness + 1.0;
  float k = (r * r) / 8.0;
  return NdotV / max(NdotV * (1.0 - k) + k, 0.0001);
}

float geometrySmith(vec3 N, vec3 V, vec3 L, float roughness) {
  return geometrySchlickGGX(max(dot(N, V), 0.0), roughness) *
         geometrySchlickGGX(max(dot(N, L), 0.0), roughness);
}

vec3 fresnelSchlick(float cosTheta, vec3 F0) {
  return F0 + (1.0 - F0) * pow(clamp(1.0 - cosTheta, 0.0, 1.0), 5.0);
}

vec3 acesToneMap(vec3 x) {
  const float a = 2.51;
  const float b = 0.03;
  const float c = 2.43;
  const float d = 0.59;
  const float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(uCameraPos - vWorldPos);

  vec3 albedo = uBaseColor;
  float rough = uRoughness;
  float metal = uMetallic;
  vec3 emissive = vec3(0.0);

  if (uMaterialType == 0) {
    // Tabletop travertine / linen infinity surface + concentric ripple glow
    float g1 = fbm(vWorldPos.xz * 0.9);
    float g2 = fbm(vWorldPos.xz * 4.5 + 3.1);
    vec3 warmTone = mix(vec3(0.91, 0.87, 0.80), vec3(0.84, 0.79, 0.71), g1 * 0.65 + g2 * 0.35);
    vec3 nightTone = mix(vec3(0.11, 0.10, 0.095), vec3(0.08, 0.072, 0.068), g1 * 0.65 + g2 * 0.35);
    albedo = mix(warmTone, nightTone, uThemeMix);

    // Subtle brass drafting circles centered at tabletop origin
    float rad = length(vWorldPos.xz - vec2(0.0, 0.2));
    float ring1 = smoothstep(0.018, 0.0, abs(rad - 5.2));
    float ring2 = smoothstep(0.014, 0.0, abs(rad - 7.8));
    vec3 draftColor = mix(vec3(0.72, 0.61, 0.43), vec3(0.45, 0.36, 0.22), uThemeMix);
    albedo = mix(albedo, draftColor, 0.18 * (ring1 + ring2));

    // Tabletop concentric ripples triggered by disk landings
    for (int i = 0; i < 4; i++) {
      vec4 rip = uRipples[i];
      float age = uTime - rip.z;
      if (rip.z > 0.0 && age >= 0.0 && age < 2.2) {
        float dist = length(vWorldPos.xz - rip.xy);
        float radius = age * 3.1 + 0.35;
        float wave = exp(-pow((dist - radius) * 2.8, 2.0));
        float wave2 = exp(-pow((dist - radius * 0.65) * 3.6, 2.0)) * 0.45;
        float fade = (1.0 - smoothstep(0.0, 2.2, age)) * exp(-dist * 0.28);
        vec3 ripCol = rip.w < 0.5
          ? vec3(0.92, 0.68, 0.24) // evenOp warm gold
          : (rip.w < 1.5
              ? vec3(0.85, 0.36, 0.21) // oddOp terracotta
              : vec3(0.32, 0.66, 0.50)); // manual sage
        emissive += ripCol * (wave + wave2) * fade * mix(0.38, 0.65, uThemeMix);
      }
    }
    rough = 0.88;
    metal = 0.0;
  } else if (uMaterialType == 1) {
    // Rich walnut hardwood board with procedural concentric grain
    vec2 p = vLocalPos.xz * vec2(0.45, 1.8) + vec2(vLocalPos.y * 0.7, 0.0);
    float warp = fbm(p * 1.4) * 2.2;
    float rings = 0.5 + 0.5 * sin((p.y * 6.5 + warp * 3.0) * 3.14159);
    float finePores = noise2D(vLocalPos.xz * 26.0);
    vec3 woodLight = vec3(0.36, 0.21, 0.11);
    vec3 woodDark = vec3(0.18, 0.095, 0.048);
    albedo = mix(woodDark, woodLight, rings * 0.75 + finePores * 0.15);
    rough = mix(0.42, 0.56, rings);
    metal = 0.0;
  } else if (uMaterialType == 2) {
    // Brushed brass peg and sentinel ring
    float brush = noise2D(vec2(vUv.x * 90.0, vLocalPos.y * 6.0));
    albedo = mix(uBaseColor * 0.90, uBaseColor * 1.08, brush);
    rough = clamp(uRoughness + (brush - 0.5) * 0.09, 0.14, 0.42);
    metal = 0.92;
  } else if (uMaterialType == 3) {
    // Turned matte ceramic / kiln-speckled wooden craft disk
    float rad = length(vLocalPos.xz);
    float lathe = 0.5 + 0.5 * sin(rad * 42.0 + vLocalPos.y * 28.0);
    float speckle = hash21(floor(vLocalPos.xz * 48.0 + vLocalPos.y * 30.0));
    float micro = mix(0.95, 1.04, lathe * 0.55 + speckle * 0.45);
    albedo = uBaseColor * micro;
    rough = clamp(uRoughness + (speckle - 0.5) * 0.06, 0.25, 0.75);
    metal = 0.03;
  } else if (uMaterialType == 4) {
    // 404 Terracotta Guard Monolith with crisp diagonal embossed craft stripe
    float stripe = smoothstep(0.45, 0.55, fract((vLocalPos.x + vLocalPos.y + vLocalPos.z) * 2.4));
    albedo = mix(uBaseColor, uBaseColor * 0.62, stripe * 0.45);
    rough = 0.52;
    metal = 0.05;
    emissive = vec3(0.75, 0.22, 0.12) * (0.06 + 0.05 * sin(uTime * 3.0));
  }

  // Lighting setup adapting smoothly between Sunlit Studio and Evening Atelier
  vec3 keyDir = normalize(vec3(0.55, 0.85, 0.48));
  vec3 keyCol = mix(vec3(2.9, 2.68, 2.35), vec3(2.2, 1.72, 1.22), uThemeMix);

  vec3 fillDir = normalize(vec3(-0.75, 0.42, -0.35));
  vec3 fillCol = mix(vec3(0.72, 0.78, 0.86), vec3(0.32, 0.38, 0.52), uThemeMix);

  vec3 rimDir = normalize(vec3(-0.25, 0.35, -0.90));
  vec3 rimCol = mix(vec3(0.55, 0.48, 0.38), vec3(0.85, 0.62, 0.34), uThemeMix);

  vec3 F0 = mix(vec3(0.04), albedo, metal);

  // Key light + PCF shadow
  float shadow = computeShadow(vLightSpacePos, N, keyDir);
  vec3 Lo = vec3(0.0);

  vec3 L = keyDir;
  vec3 H = normalize(V + L);
  float NDF = distributionGGX(N, H, rough);
  float G = geometrySmith(N, V, L, rough);
  vec3 F = fresnelSchlick(max(dot(H, V), 0.0), F0);
  vec3 spec = (NDF * G * F) / max(4.0 * max(dot(N, V), 0.0) * max(dot(N, L), 0.0), 0.001);
  vec3 kD = (vec3(1.0) - F) * (1.0 - metal);
  float NdotL = max(dot(N, L), 0.0);
  Lo += (kD * albedo / 3.14159265 + spec) * keyCol * NdotL * shadow;

  // Fill light (unshadowed soft bounce)
  {
    vec3 Lf = fillDir;
    vec3 Hf = normalize(V + Lf);
    float NDFf = distributionGGX(N, Hf, rough);
    float Gf = geometrySmith(N, V, Lf, rough);
    vec3 Ff = fresnelSchlick(max(dot(Hf, V), 0.0), F0);
    vec3 specf = (NDFf * Gf * Ff) / max(4.0 * max(dot(N, V), 0.0) * max(dot(N, Lf), 0.0), 0.001);
    vec3 kDf = (vec3(1.0) - Ff) * (1.0 - metal);
    Lo += (kDf * albedo / 3.14159265 + specf) * fillCol * max(dot(N, Lf), 0.0);
  }

  // Rim light
  {
    vec3 Lr = rimDir;
    float NdotLr = max(dot(N, Lr), 0.0);
    float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
    Lo += albedo * rimCol * NdotLr * (0.25 + 0.75 * fres);
  }

  // Warm studio hemisphere ambient
  float hemi = 0.5 + 0.5 * N.y;
  vec3 skyAmb = mix(vec3(0.46, 0.44, 0.41), vec3(0.14, 0.13, 0.16), uThemeMix);
  vec3 groundAmb = mix(vec3(0.32, 0.27, 0.21), vec3(0.09, 0.07, 0.05), uThemeMix);
  vec3 ambient = mix(groundAmb, skyAmb, hemi) * albedo * mix(0.85, 0.35, metal);
  if (metal > 0.5) {
    // Fake warm studio reflection lobe for brass
    vec3 R = reflect(-V, N);
    float envBand = smoothstep(-0.2, 0.85, R.y);
    ambient += albedo * mix(vec3(0.28, 0.22, 0.14), vec3(1.15, 0.96, 0.65), envBand) * (1.0 - rough * 0.6);
  }

  // Highlight Fresnel rim (hover / selected / hint)
  if (uHighlightStrength > 0.001) {
    float rim = pow(1.0 - max(dot(N, V), 0.0), 2.2);
    emissive += uHighlightColor * uHighlightStrength * (0.32 + 0.9 * rim);
  }

  vec3 color = ambient + Lo + emissive;

  // Seamless infinity cove fade on the tabletop
  if (uMaterialType == 0) {
    float distFromCenter = length(vWorldPos.xz);
    float fog = smoothstep(8.5, 20.5, distFromCenter);
    vec3 bgCol = mix(vec3(0.945, 0.914, 0.862), vec3(0.075, 0.068, 0.064), uThemeMix);
    color = acesToneMap(color);
    color = pow(color, vec3(1.0 / 2.2));
    color = mix(color, bgCol, fog);
    fragColor = vec4(color, uAlpha);
    return;
  }

  color = acesToneMap(color);
  color = pow(color, vec3(1.0 / 2.2));
  fragColor = vec4(color, uAlpha);
}
`,$e=`#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;

uniform mat4 uViewProj;
uniform mat4 uModel;

out vec3 vWorldPos;

void main() {
  vec4 wp = uModel * vec4(aPos, 1.0);
  vWorldPos = wp.xyz;
  gl_Position = uViewProj * wp;
}
`,je=`#version 300 es
precision highp float;

in vec3 vWorldPos;

uniform vec3 uColor;
uniform float uOpacity;
uniform vec3 uCameraPos;

out vec4 fragColor;

void main() {
  float dist = length(uCameraPos - vWorldPos);
  float distFade = clamp(1.15 - dist * 0.025, 0.35, 1.0);
  fragColor = vec4(uColor, uOpacity * distFade);
}
`,Ge=`#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec4 aColor;
layout(location = 2) in float aEdge; // -1.0 .. +1.0 across ribbon width

uniform mat4 uViewProj;

out vec4 vColor;
out float vEdge;

void main() {
  vColor = aColor;
  vEdge = aEdge;
  gl_Position = uViewProj * vec4(aPos, 1.0);
}
`,qe=`#version 300 es
precision highp float;

in vec4 vColor;
in float vEdge;

out vec4 fragColor;

void main() {
  float core = 1.0 - abs(vEdge);
  float glow = pow(clamp(core, 0.0, 1.0), 1.45);
  vec3 col = mix(vColor.rgb, vec3(1.0, 0.96, 0.85), glow * 0.35);
  fragColor = vec4(col, vColor.a * glow);
}
`,Ye=`#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 3) in vec4 aInstPosScale;
layout(location = 4) in vec4 aInstColor;

uniform mat4 uViewProj;
uniform mat4 uModel;

out vec3 vNormal;
out vec4 vColor;

void main() {
  vec3 local = aPos * aInstPosScale.w + aInstPosScale.xyz;
  vec4 wp = uModel * vec4(local, 1.0);
  vNormal = mat3(uModel) * aNormal;
  vColor = aInstColor;
  gl_Position = uViewProj * wp;
}
`,Ke=`#version 300 es
precision highp float;

in vec3 vNormal;
in vec4 vColor;

out vec4 fragColor;

void main() {
  vec3 N = normalize(vNormal);
  float light = 0.55 + 0.45 * max(dot(N, normalize(vec3(0.4, 0.8, 0.5))), 0.0);
  fragColor = vec4(vColor.rgb * light, vColor.a);
}
`,We=`#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 2) in vec2 aUv;

uniform mat4 uViewProj;
uniform mat4 uModel;

out vec2 vUv;

void main() {
  vUv = aUv;
  gl_Position = uViewProj * uModel * vec4(aPos, 1.0);
}
`,Xe=`#version 300 es
precision highp float;

in vec2 vUv;

uniform vec3 uColor;
uniform float uAlpha;
uniform float uTime;

out vec4 fragColor;

void main() {
  float radial = sin(vUv.y * 3.14159265);
  float pulse = 0.8 + 0.2 * sin(uTime * 4.0);
  fragColor = vec4(uColor, uAlpha * radial * pulse);
}
`,Ht=2.85,G=[-Ht,0,Ht],Ze=8.9,O=.34,Je=3.2,Qe=.115,to=.148,ht=2048;function Q(e){const t=e.replace("#",""),i=Number.parseInt(t.slice(0,2),16)/255,o=Number.parseInt(t.slice(2,4),16)/255,n=Number.parseInt(t.slice(4,6),16)/255;return[i**2.2,o**2.2,n**2.2]}const ot=[Q("#c85a38"),Q("#d97f4c"),Q("#c6a477"),Q("#7c9574"),Q("#4b797d"),Q("#6a4a3a")],eo=Q("#e2a23b");function zt(e){return e==="oddOp"?[.91,.42,.25]:e==="manual"?[.38,.72,.56]:e==="init"?[.98,.85,.54]:[.95,.71,.25]}function oo(e){return e==="oddOp"?1:e==="manual"?2:0}function $t(e,t,i){const o=e.createShader(t);if(!o)throw new Error("Failed to create shader handle.");if(e.shaderSource(o,i),e.compileShader(o),!e.getShaderParameter(o,e.COMPILE_STATUS)){const n=e.getShaderInfoLog(o)??"Unknown shader compile error";throw e.deleteShader(o),new Error(`Shader compilation failed:
${n}`)}return o}function tt(e,t,i){const o=$t(e,e.VERTEX_SHADER,t),n=$t(e,e.FRAGMENT_SHADER,i),s=e.createProgram();if(!s)throw new Error("Failed to create WebGL program.");if(e.attachShader(s,o),e.attachShader(s,n),e.linkProgram(s),e.deleteShader(o),e.deleteShader(n),!e.getProgramParameter(s,e.LINK_STATUS)){const r=e.getProgramInfoLog(s)??"Unknown link error";throw e.deleteProgram(s),new Error(`Program link failed:
${r}`)}return s}function Z(e,t){const i=e.createVertexArray();e.bindVertexArray(i);const o=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,o),e.bufferData(e.ARRAY_BUFFER,t.positions,e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,3,e.FLOAT,!1,0,0);const n=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,n),e.bufferData(e.ARRAY_BUFFER,t.normals,e.STATIC_DRAW),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,3,e.FLOAT,!1,0,0);const s=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,s),e.bufferData(e.ARRAY_BUFFER,t.uvs,e.STATIC_DRAW),e.enableVertexAttribArray(2),e.vertexAttribPointer(2,2,e.FLOAT,!1,0,0);const r=e.createBuffer();return e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,r),e.bufferData(e.ELEMENT_ARRAY_BUFFER,t.indices,e.STATIC_DRAW),e.bindVertexArray(null),{vao:i,vboPos:o,vboNorm:n,vboUv:s,ebo:r,indexCount:t.indices.length,indexType:t.indices instanceof Uint32Array?e.UNSIGNED_INT:e.UNSIGNED_SHORT}}function q(e,t){e.deleteVertexArray(t.vao),e.deleteBuffer(t.vboPos),e.deleteBuffer(t.vboNorm),e.deleteBuffer(t.vboUv),e.deleteBuffer(t.ebo)}class io{constructor(t,i){d(this,"canvas");d(this,"gl");d(this,"camera");d(this,"shadowProgram");d(this,"craftProgram");d(this,"lineProgram");d(this,"ribbonProgram");d(this,"instancedProgram");d(this,"ringProgram");d(this,"shadowLocs");d(this,"craftLocs");d(this,"lineLocs");d(this,"ribbonLocs");d(this,"instLocs");d(this,"ringLocs");d(this,"shadowFbo");d(this,"shadowTex");d(this,"lightViewProj",new Float32Array(16));d(this,"tabletopMesh");d(this,"woodenBaseMesh");d(this,"plinthMesh");d(this,"errorBlockMesh");d(this,"ringMesh");d(this,"pegMesh",null);d(this,"diskMeshes",[]);d(this,"diskColors",[]);d(this,"graphLineVao");d(this,"graphLineVbo");d(this,"graphEdgeVertCount",0);d(this,"instSphereMesh");d(this,"instPosBuffer");d(this,"instColBuffer");d(this,"instCount",0);d(this,"graphDepth",4);d(this,"ribbonVao");d(this,"ribbonVbo");d(this,"ribbonCapacityFloats",0);d(this,"currentN",0);d(this,"diskHeight",.28);d(this,"pegHeight",2.4);d(this,"ripples",new Float32Array(16));d(this,"rippleCursor",0);d(this,"activeFlight",null);d(this,"trailSegments",[]);d(this,"currentState");d(this,"viewOptions",{mode:"inspect",theme:"sunlit",showFractal:!1,pureSculpture:!1,trailLimit:480,selectedRod:null,hoveredRod:null,hintMove:null});d(this,"themeMix",0);d(this,"sculptureMix",0);d(this,"boardLiftMix",0);d(this,"timeSec",0);d(this,"lastLayoutKey","");d(this,"width",1);d(this,"height",1);d(this,"fpsAvg",60);d(this,"tmpModel",new Float32Array(16));d(this,"tmpNormMat",new Float32Array(9));this.canvas=t,this.currentState=i;const o=t.getContext("webgl2",{antialias:!0,alpha:!1,powerPreference:"high-performance"});if(!o)throw new Error("WebGL2 is not supported in this browser.");this.gl=o,this.camera=new Ee(et.inspect),this.shadowProgram=tt(o,Ve,Ue),this.craftProgram=tt(o,He,ze),this.lineProgram=tt(o,$e,je),this.ribbonProgram=tt(o,Ge,qe),this.instancedProgram=tt(o,Ye,Ke),this.ringProgram=tt(o,We,Xe),this.shadowLocs={uLightViewProj:o.getUniformLocation(this.shadowProgram,"uLightViewProj"),uModel:o.getUniformLocation(this.shadowProgram,"uModel")},this.craftLocs={uViewProj:o.getUniformLocation(this.craftProgram,"uViewProj"),uModel:o.getUniformLocation(this.craftProgram,"uModel"),uNormalMat:o.getUniformLocation(this.craftProgram,"uNormalMat"),uLightViewProj:o.getUniformLocation(this.craftProgram,"uLightViewProj"),uCameraPos:o.getUniformLocation(this.craftProgram,"uCameraPos"),uBaseColor:o.getUniformLocation(this.craftProgram,"uBaseColor"),uRoughness:o.getUniformLocation(this.craftProgram,"uRoughness"),uMetallic:o.getUniformLocation(this.craftProgram,"uMetallic"),uMaterialType:o.getUniformLocation(this.craftProgram,"uMaterialType"),uHighlightColor:o.getUniformLocation(this.craftProgram,"uHighlightColor"),uHighlightStrength:o.getUniformLocation(this.craftProgram,"uHighlightStrength"),uThemeMix:o.getUniformLocation(this.craftProgram,"uThemeMix"),uTime:o.getUniformLocation(this.craftProgram,"uTime"),uAlpha:o.getUniformLocation(this.craftProgram,"uAlpha"),uShadowMap:o.getUniformLocation(this.craftProgram,"uShadowMap"),uRipples:o.getUniformLocation(this.craftProgram,"uRipples[0]")},this.lineLocs={uViewProj:o.getUniformLocation(this.lineProgram,"uViewProj"),uModel:o.getUniformLocation(this.lineProgram,"uModel"),uColor:o.getUniformLocation(this.lineProgram,"uColor"),uOpacity:o.getUniformLocation(this.lineProgram,"uOpacity"),uCameraPos:o.getUniformLocation(this.lineProgram,"uCameraPos")},this.ribbonLocs={uViewProj:o.getUniformLocation(this.ribbonProgram,"uViewProj")},this.instLocs={uViewProj:o.getUniformLocation(this.instancedProgram,"uViewProj"),uModel:o.getUniformLocation(this.instancedProgram,"uModel")},this.ringLocs={uViewProj:o.getUniformLocation(this.ringProgram,"uViewProj"),uModel:o.getUniformLocation(this.ringProgram,"uModel"),uColor:o.getUniformLocation(this.ringProgram,"uColor"),uAlpha:o.getUniformLocation(this.ringProgram,"uAlpha"),uTime:o.getUniformLocation(this.ringProgram,"uTime")},this.shadowTex=o.createTexture(),o.bindTexture(o.TEXTURE_2D,this.shadowTex),o.texImage2D(o.TEXTURE_2D,0,o.DEPTH_COMPONENT24,ht,ht,0,o.DEPTH_COMPONENT,o.UNSIGNED_INT,null),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.NEAREST),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MAG_FILTER,o.NEAREST),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE),this.shadowFbo=o.createFramebuffer(),o.bindFramebuffer(o.FRAMEBUFFER,this.shadowFbo),o.framebufferTexture2D(o.FRAMEBUFFER,o.DEPTH_ATTACHMENT,o.TEXTURE_2D,this.shadowTex,0),o.drawBuffers([o.NONE]),o.readBuffer(o.NONE),o.bindFramebuffer(o.FRAMEBUFFER,null);const n=Zt([6.8,10.6,6],[0,.9,0],[0,1,0]),s=Ae(-7.5,7.5,-6.5,6.5,1,26);Jt(s,n,this.lightViewProj),this.tabletopMesh=Z(o,Ne(46)),this.woodenBaseMesh=Z(o,Ut(Ze,O,Je,.42,.065,10)),this.plinthMesh=Z(o,De(.24,.46,.036,48)),this.errorBlockMesh=Z(o,Ut(.88,.88,.88,.14,.075,8)),this.ringMesh=Z(o,Ie(.49,.68,56)),this.graphLineVao=o.createVertexArray(),this.graphLineVbo=o.createBuffer(),o.bindVertexArray(this.graphLineVao),o.bindBuffer(o.ARRAY_BUFFER,this.graphLineVbo),o.enableVertexAttribArray(0),o.vertexAttribPointer(0,3,o.FLOAT,!1,0,0),o.bindVertexArray(null),this.instSphereMesh=Z(o,Oe(1,10,14)),this.instPosBuffer=o.createBuffer(),this.instColBuffer=o.createBuffer(),o.bindVertexArray(this.instSphereMesh.vao),o.bindBuffer(o.ARRAY_BUFFER,this.instPosBuffer),o.enableVertexAttribArray(3),o.vertexAttribPointer(3,4,o.FLOAT,!1,0,0),o.vertexAttribDivisor(3,1),o.bindBuffer(o.ARRAY_BUFFER,this.instColBuffer),o.enableVertexAttribArray(4),o.vertexAttribPointer(4,4,o.FLOAT,!1,0,0),o.vertexAttribDivisor(4,1),o.bindVertexArray(null),this.ribbonVao=o.createVertexArray(),this.ribbonVbo=o.createBuffer(),o.bindVertexArray(this.ribbonVao),o.bindBuffer(o.ARRAY_BUFFER,this.ribbonVbo),o.enableVertexAttribArray(0),o.vertexAttribPointer(0,3,o.FLOAT,!1,32,0),o.enableVertexAttribArray(1),o.vertexAttribPointer(1,4,o.FLOAT,!1,32,12),o.enableVertexAttribArray(2),o.vertexAttribPointer(2,1,o.FLOAT,!1,32,28),o.bindVertexArray(null),this.ripples.fill(-10),this.rebuildForDiskCount(i.isError404?5:i.n),this.rebuildSierpinskiGeometry(),this.resize()}resize(){const t=Math.min(window.devicePixelRatio||1,2),i=this.canvas.getBoundingClientRect(),o=Math.max(1,Math.floor((i.width||window.innerWidth)*t)),n=Math.max(1,Math.floor((i.height||window.innerHeight)*t));(this.canvas.width!==o||this.canvas.height!==n)&&(this.canvas.width=o,this.canvas.height=n),this.width=o,this.height=n}getSierpinskiLayout(){const t=this.sculptureMix;return{scale:6.1+t*.9,yBase:2.85*(1-t)+.42*t,liftStrength:2.25*(1-t)+3.15*t,centerZ:-1.65*(1-t)}}rebuildForDiskCount(t){const i=H(Number.isInteger(t)?t:5,1,20);if(i===this.currentN&&this.pegMesh&&this.diskMeshes.length===i)return;this.currentN=i;const o=this.gl;this.pegMesh&&q(o,this.pegMesh);for(const n of this.diskMeshes)q(o,n);this.diskMeshes=[],this.diskColors=[],this.diskHeight=Math.min(.32,Math.max(.118,2.55/Math.max(i,4))),this.pegHeight=Math.max(1.65,i*this.diskHeight+.62),this.pegMesh=Z(o,_e(Qe,this.pegHeight,40));for(let n=1;n<=i;n++){const r=.37+(i===1?.28:(n-1)/(i-1))*.88,c=Math.min(.055,this.diskHeight*.38);this.diskMeshes.push(Z(o,Fe(to,r,this.diskHeight,c,64))),this.diskColors.push(this.computeDiskColor(n,i))}this.rebuildSierpinskiGeometry()}computeDiskColor(t,i){if(t===1)return eo;if(i<=2)return ot[0];const n=(t-2)/Math.max(1,i-2)*(ot.length-1),s=Math.min(ot.length-2,Math.floor(n)),r=n-s,c=ot[s],l=ot[s+1];return[c[0]+(l[0]-c[0])*r,c[1]+(l[1]-c[1])*r,c[2]+(l[2]-c[2])*r]}rebuildSierpinskiGeometry(){const t=this.getSierpinskiLayout(),i=this.currentState.isError404?4:this.currentN,o=`${i}|${t.scale.toFixed(2)}|${t.yBase.toFixed(2)}|${t.centerZ.toFixed(2)}`;if(o===this.lastLayoutKey)return;this.lastLayoutKey=o;const n=Re(i,t);this.graphEdgeVertCount=n.linePositions.length/3,this.graphDepth=n.graphDepth;const s=this.gl;s.bindBuffer(s.ARRAY_BUFFER,this.graphLineVbo),s.bufferData(s.ARRAY_BUFFER,n.linePositions,s.DYNAMIC_DRAW);const r=n.nodeCount+1;this.instCount=r;const c=new Float32Array(r*4),l=new Float32Array(r*4),a=n.graphDepth<=4?.042:n.graphDepth===5?.028:.019;for(let h=0;h<n.nodeCount;h++)c[h*4]=n.nodePositions[h*3],c[h*4+1]=n.nodePositions[h*3+1],c[h*4+2]=n.nodePositions[h*3+2],c[h*4+3]=a,l[h*4]=.78,l[h*4+1]=.62,l[h*4+2]=.4,l[h*4+3]=.62;s.bindBuffer(s.ARRAY_BUFFER,this.instPosBuffer),s.bufferData(s.ARRAY_BUFFER,c,s.DYNAMIC_DRAW),s.bindBuffer(s.ARRAY_BUFFER,this.instColBuffer),s.bufferData(s.ARRAY_BUFFER,l,s.DYNAMIC_DRAW)}updateActiveStateBeacon(){if(this.instCount<=0)return;const t=this.getSierpinskiLayout(),i=wt(this.currentState.rods,this.currentState.n,t,this.currentState.isError404),o=1+.16*Math.sin(this.timeSec*4.5),n=(this.graphDepth<=4?.115:.095)*o,s=this.instCount-1,r=new Float32Array([i[0],i[1],i[2],n]),c=this.currentState.isError404?new Float32Array([.92,.28,.18,1]):new Float32Array([.98,.76,.28,1]),l=this.gl;l.bindBuffer(l.ARRAY_BUFFER,this.instPosBuffer),l.bufferSubData(l.ARRAY_BUFFER,s*16,r),l.bindBuffer(l.ARRAY_BUFFER,this.instColBuffer),l.bufferSubData(l.ARRAY_BUFFER,s*16,c)}setState(t,i=!0){const o=this.currentState.n,n=this.currentState.isError404;this.currentState=t,!t.isError404&&t.n!==o?(this.rebuildForDiskCount(t.n),this.trailSegments=[]):t.isError404&&!n&&this.rebuildSierpinskiGeometry(),i&&(this.activeFlight=null)}setViewOptions(t){this.viewOptions={...this.viewOptions,...t},this.trailSegments.length>this.viewOptions.trailLimit&&(this.trailSegments=this.trailSegments.slice(-this.viewOptions.trailLimit))}triggerRipple(t,i){const o=this.rippleCursor*4;this.ripples[o]=G[t],this.ripples[o+1]=0,this.ripples[o+2]=this.timeSec,this.ripples[o+3]=oo(i),this.rippleCursor=(this.rippleCursor+1)%4}recordTrailTransition(t,i,o){t.isError404||i.isError404||t.n!==i.n||(this.trailSegments.push({fromRods:[[...t.rods[0]],[...t.rods[1]],[...t.rods[2]]],toRods:[[...i.rods[0]],[...i.rods[1]],[...i.rods[2]]],n:i.n,opKind:o}),this.trailSegments.length>this.viewOptions.trailLimit&&this.trailSegments.shift())}clearTrails(){this.trailSegments=[]}animateMove(t,i,o,n){this.currentState=i,i.isError404||this.rebuildForDiskCount(i.n);const s=Math.max(0,i.rods[t.from].length-1),r=Math.max(0,i.rods[t.to].length-2);this.activeFlight={disk:t.disk,from:t.from,to:t.to,fromSlot:s,toSlot:r,startTime:this.timeSec,duration:Math.max(.06,o),opKind:t.opKind,onLand:n}}isAnimatingMove(){return this.activeFlight!==null}finishActiveFlight(){var i;if(!this.activeFlight)return;const t=this.activeFlight;this.activeFlight=null,this.triggerRipple(t.to,t.opKind),(i=t.onLand)==null||i.call(t)}pickRod(t,i){const o=this.canvas.getBoundingClientRect(),n=(t-o.left)/Math.max(1,o.width)*2-1,s=1-(i-o.top)/Math.max(1,o.height)*2,{origin:r,dir:c}=Pe(n,s,this.camera.invViewProjMatrix);let l=null,a=1/0;const h=1.24,g=0,p=O+this.pegHeight+.55;for(let f=0;f<3;f++){const u=Ce(r,c,G[f],0,g,p,h);u!==null&&u<a&&(a=u,l=f)}return l}getDebugSnapshot(){return{webglOk:!0,mode:this.viewOptions.mode,theme:this.viewOptions.theme,n:this.currentState.n,k:this.currentState.k,totalMoves:this.currentState.totalMoves,isError404:this.currentState.isError404,isSolved:this.currentState.isSolved,showFractal:this.viewOptions.showFractal,pureSculpture:this.viewOptions.pureSculpture,trailCount:this.trailSegments.length,fps:Math.round(this.fpsAvg)}}getDiskFlightTransform(t,i){const o=G[t.from],n=G[t.to],s=O+t.fromSlot*this.diskHeight,r=O+t.toSlot*this.diskHeight,c=O+this.pegHeight+.36;if(i<.24){const a=Vt(i/.24);return{x:o,y:s+(c-s)*a,z:0,rotZ:0}}if(i<.76){const a=Le((i-.24)/.52),h=o+(n-o)*a,g=Math.sin(a*Math.PI)*.62,f=-Math.sign(n-o)*Math.sin(a*Math.PI)*.08;return{x:h,y:c+g,z:0,rotZ:f}}const l=Vt((i-.76)/.24);return{x:n,y:c+(r-c)*l,z:0,rotZ:0}}render(t){this.timeSec+=t,t>1e-4&&(this.fpsAvg=this.fpsAvg*.92+1/t*.08);const i=this.viewOptions.theme==="evening"?1:0,o=this.viewOptions.mode==="atelier"&&this.viewOptions.pureSculpture?1:0,n=1-Math.exp(-t*7.5);this.themeMix+=(i-this.themeMix)*n,this.sculptureMix+=(o-this.sculptureMix)*n,this.boardLiftMix=this.sculptureMix,Math.abs(o-this.sculptureMix)>.002&&this.rebuildSierpinskiGeometry(),this.activeFlight&&this.timeSec-this.activeFlight.startTime>=this.activeFlight.duration&&this.finishActiveFlight(),this.resize(),this.camera.update(t,this.width/Math.max(1,this.height));const s=this.gl,r=H(1-this.boardLiftMix*1.25,0,1);s.bindFramebuffer(s.FRAMEBUFFER,this.shadowFbo),s.viewport(0,0,ht,ht),s.clearDepth(1),s.clear(s.DEPTH_BUFFER_BIT),s.enable(s.DEPTH_TEST),s.enable(s.CULL_FACE),s.cullFace(s.BACK),r>.03&&(s.useProgram(this.shadowProgram),s.uniformMatrix4fv(this.shadowLocs.uLightViewProj,!1,this.lightViewProj),this.drawBoardAndDisks(g=>{s.uniformMatrix4fv(this.shadowLocs.uModel,!1,g)},!0)),s.bindFramebuffer(s.FRAMEBUFFER,null),s.viewport(0,0,this.width,this.height);const c=.945*(1-this.themeMix)+.075*this.themeMix,l=.914*(1-this.themeMix)+.068*this.themeMix,a=.862*(1-this.themeMix)+.064*this.themeMix;s.clearColor(c,l,a,1),s.clear(s.COLOR_BUFFER_BIT|s.DEPTH_BUFFER_BIT),s.useProgram(this.craftProgram),s.uniformMatrix4fv(this.craftLocs.uViewProj,!1,this.camera.viewProjMatrix),s.uniformMatrix4fv(this.craftLocs.uLightViewProj,!1,this.lightViewProj),s.uniform3fv(this.craftLocs.uCameraPos,this.camera.eye),s.uniform1f(this.craftLocs.uThemeMix,this.themeMix),s.uniform1f(this.craftLocs.uTime,this.timeSec),s.uniform4fv(this.craftLocs.uRipples,this.ripples),s.activeTexture(s.TEXTURE0),s.bindTexture(s.TEXTURE_2D,this.shadowTex),s.uniform1i(this.craftLocs.uShadowMap,0),K(0,0,0,0,0,0,1,1,1,this.tmpModel),this.uploadCraftTransform(this.tmpModel),s.uniform3f(this.craftLocs.uBaseColor,.9,.86,.78),s.uniform1f(this.craftLocs.uRoughness,.88),s.uniform1f(this.craftLocs.uMetallic,0),s.uniform1i(this.craftLocs.uMaterialType,0),s.uniform3f(this.craftLocs.uHighlightColor,1,.8,.4),s.uniform1f(this.craftLocs.uHighlightStrength,0),s.uniform1f(this.craftLocs.uAlpha,1),this.drawMesh(this.tabletopMesh),r>.03&&(r<.99&&(s.enable(s.BLEND),s.blendFunc(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA)),this.drawBoardAndDisks((g,p)=>{this.uploadCraftTransform(g),p&&(s.uniform3fv(this.craftLocs.uBaseColor,p.color),s.uniform1f(this.craftLocs.uRoughness,p.roughness),s.uniform1f(this.craftLocs.uMetallic,p.metallic),s.uniform1i(this.craftLocs.uMaterialType,p.materialType),s.uniform3fv(this.craftLocs.uHighlightColor,p.highlightColor),s.uniform1f(this.craftLocs.uHighlightStrength,p.highlightStrength),s.uniform1f(this.craftLocs.uAlpha,r))},!1),s.disable(s.BLEND),this.viewOptions.mode==="play"&&r>.6&&this.drawPlayRings()),this.viewOptions.showFractal||this.viewOptions.mode==="atelier"?this.drawSierpinskiConstellation():this.activeFlight&&this.drawActiveFlightRibbonOnly()}uploadCraftTransform(t){const i=this.gl;Te(t,this.tmpNormMat),i.uniformMatrix4fv(this.craftLocs.uModel,!1,t),i.uniformMatrix3fv(this.craftLocs.uNormalMat,!1,this.tmpNormMat)}drawMesh(t){const i=this.gl;i.bindVertexArray(t.vao),i.drawElements(i.TRIANGLES,t.indexCount,t.indexType,0)}drawBoardAndDisks(t,i){const o=-this.boardLiftMix*.45,n=[.85,.67,.34],s=[.32,.19,.11];K(0,o,0,0,0,0,1,1,1,this.tmpModel),t(this.tmpModel,i?void 0:{color:s,roughness:.48,metallic:0,materialType:1,highlightColor:[1,.8,.4],highlightStrength:0}),this.drawMesh(this.woodenBaseMesh);for(let r=0;r<3;r++){const c=G[r],l=this.viewOptions.mode==="play"&&this.viewOptions.hoveredRod===r,a=this.viewOptions.mode==="play"&&this.viewOptions.selectedRod===r,h=this.viewOptions.hintMove!==null&&(this.viewOptions.hintMove.from===r||this.viewOptions.hintMove.to===r);let g=0,p=[.98,.78,.35];a?g=.55:h?(g=.48,p=[.42,.84,.58]):l&&(g=.25),K(c,O+o,0,0,0,0,1,1,1,this.tmpModel),t(this.tmpModel,i?void 0:{color:n,roughness:.28,metallic:.9,materialType:2,highlightColor:p,highlightStrength:g}),this.drawMesh(this.plinthMesh),this.pegMesh&&(K(c,O+o,0,0,0,0,1,1,1,this.tmpModel),t(this.tmpModel,i?void 0:{color:n,roughness:.24,metallic:.92,materialType:2,highlightColor:p,highlightStrength:g}),this.drawMesh(this.pegMesh))}if(this.currentState.isError404){const r=Math.sin(this.timeSec*2.6)*.04;for(let c=0;c<3;c++)K(G[c],O+.04+r+o,0,0,c*.25,0,1,1,1,this.tmpModel),t(this.tmpModel,i?void 0:{color:[.76,.26,.16],roughness:.52,metallic:.05,materialType:4,highlightColor:[1,.45,.25],highlightStrength:.28}),this.drawMesh(this.errorBlockMesh);return}for(let r=0;r<3;r++){const c=this.currentState.rods[r],l=Math.max(0,c.length-1);for(let a=0;a<l;a++){const h=c[a];if(h<1||h>this.diskMeshes.length||this.activeFlight&&this.activeFlight.disk===h)continue;const g=l-1-a;let p=G[r],f=O+g*this.diskHeight+o,u=0,m=0,b=[1,.82,.38];const A=a===0;this.viewOptions.mode==="play"&&A&&(this.viewOptions.selectedRod===r?(f=Math.max(f+.48,O+this.pegHeight+.16)+.05*Math.sin(this.timeSec*4),m=.55):this.viewOptions.hoveredRod===r&&this.viewOptions.selectedRod===null&&(f+=.08,m=.24)),this.viewOptions.hintMove&&this.viewOptions.hintMove.disk===h&&this.viewOptions.hintMove.from===r&&(m=Math.max(m,.45),b=[.45,.88,.58]),K(p,f,u,0,0,0,1,1,1,this.tmpModel),t(this.tmpModel,i?void 0:{color:this.diskColors[h-1],roughness:h===1?.34:.46,metallic:h===1?.14:.03,materialType:3,highlightColor:b,highlightStrength:m}),this.drawMesh(this.diskMeshes[h-1])}}if(this.activeFlight){const r=this.activeFlight.disk;if(r>=1&&r<=this.diskMeshes.length){const c=H((this.timeSec-this.activeFlight.startTime)/this.activeFlight.duration,0,1),l=this.getDiskFlightTransform(this.activeFlight,c);K(l.x,l.y+o,l.z,0,0,l.rotZ,1,1,1,this.tmpModel);const a=this.activeFlight.opKind==="oddOp"?[.95,.48,.3]:[.98,.8,.35];t(this.tmpModel,i?void 0:{color:this.diskColors[r-1],roughness:r===1?.32:.44,metallic:r===1?.16:.03,materialType:3,highlightColor:a,highlightStrength:.22}),this.drawMesh(this.diskMeshes[r-1])}}}drawPlayRings(){const t=this.gl;t.enable(t.BLEND),t.blendFunc(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA),t.depthMask(!1),t.useProgram(this.ringProgram),t.uniformMatrix4fv(this.ringLocs.uViewProj,!1,this.camera.viewProjMatrix),t.uniform1f(this.ringLocs.uTime,this.timeSec);const i=this.viewOptions.selectedRod,o=this.viewOptions.hoveredRod,n=this.viewOptions.hintMove;for(let s=0;s<3;s++){const r=s;let c=!1,l=[.92,.72,.32],a=.6;i!==null?i===r?(c=!0,l=[.96,.76,.28],a=.85):Bt(this.currentState.rods,i,r).ok?(c=!0,l=o===r?[.48,.86,.58]:[.88,.73,.38],a=o===r?.9:.48):o===r&&(c=!0,l=[.88,.32,.22],a=.82):n&&(n.from===r||n.to===r)?(c=!0,l=[.42,.84,.56],a=.78):o===r&&this.currentState.rods[r][0]!==0&&(c=!0,l=[.92,.74,.38],a=.52),c&&(K(G[s],O+.008,0,0,0,0,1,1,1,this.tmpModel),t.uniformMatrix4fv(this.ringLocs.uModel,!1,this.tmpModel),t.uniform3fv(this.ringLocs.uColor,l),t.uniform1f(this.ringLocs.uAlpha,a),this.drawMesh(this.ringMesh))}t.depthMask(!0),t.disable(t.BLEND)}drawSierpinskiConstellation(){const t=this.gl,i=this.getSierpinskiLayout(),o=this.viewOptions.mode==="atelier";t.enable(t.BLEND),t.blendFunc(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA),t.depthMask(!1),t.useProgram(this.lineProgram),K(0,0,0,0,0,0,1,1,1,this.tmpModel),t.uniformMatrix4fv(this.lineLocs.uViewProj,!1,this.camera.viewProjMatrix),t.uniformMatrix4fv(this.lineLocs.uModel,!1,this.tmpModel),t.uniform3fv(this.lineLocs.uCameraPos,this.camera.eye);const n=this.themeMix>.5?[.86,.68,.38]:[.52,.38,.22];t.uniform3fv(this.lineLocs.uColor,n),t.uniform1f(this.lineLocs.uOpacity,o?this.themeMix>.5?.42:.36:.26),t.bindVertexArray(this.graphLineVao),t.drawArrays(t.LINES,0,this.graphEdgeVertCount),t.bindVertexArray(null),this.updateActiveStateBeacon(),t.depthMask(!0),t.useProgram(this.instancedProgram),t.uniformMatrix4fv(this.instLocs.uViewProj,!1,this.camera.viewProjMatrix),t.uniformMatrix4fv(this.instLocs.uModel,!1,this.tmpModel),t.bindVertexArray(this.instSphereMesh.vao),t.drawElementsInstanced(t.TRIANGLES,this.instSphereMesh.indexCount,this.instSphereMesh.indexType,0,this.instCount),t.bindVertexArray(null),t.depthMask(!1),this.drawTrailsAndFlightRibbons(i,!0),t.depthMask(!0),t.disable(t.BLEND)}drawActiveFlightRibbonOnly(){const t=this.gl;t.enable(t.BLEND),t.blendFunc(t.SRC_ALPHA,t.ONE_MINUS_SRC_ALPHA),t.depthMask(!1),this.drawTrailsAndFlightRibbons(this.getSierpinskiLayout(),!1),t.depthMask(!0),t.disable(t.BLEND)}drawTrailsAndFlightRibbons(t,i){const o=[],n=this.camera.eye,s=(l,a,h,g)=>{if(l.length<2)return;for(let f=0;f<l.length;f++){const u=l[f],m=l[Math.max(0,f-1)],b=l[Math.min(l.length-1,f+1)],A=b[0]-m[0],P=b[1]-m[1],T=b[2]-m[2],x=n[0]-u[0],C=n[1]-u[1],M=n[2]-u[2];let w=P*M-T*C,B=T*x-A*M,L=A*C-P*x;const E=Math.hypot(w,B,L);E>1e-5?(w/=E,B/=E,L/=E):(w=0,B=1,L=0);const F=f/(l.length-1),j=Math.sin(F*Math.PI),N=g*(.35+.65*j),k=h*(.25+.75*j);o.push(u[0]-w*N,u[1]-B*N,u[2]-L*N,a[0],a[1],a[2],k,-1),o.push(u[0]+w*N,u[1]+B*N,u[2]+L*N,a[0],a[1],a[2],k,1)}const p=l[l.length-1];o.push(p[0],p[1],p[2],a[0],a[1],a[2],0,1),o.push(p[0],p[1],p[2],a[0],a[1],a[2],0,-1)};if(i&&this.trailSegments.length>0){const l=this.trailSegments.length,a=Math.max(0,l-180);for(let h=a;h<l;h++){const g=this.trailSegments[h],p=(h-a+1)/(l-a),f=wt(g.fromRods,g.n,t),u=wt(g.toRods,g.n,t),m=[(f[0]+u[0])*.5,(f[1]+u[1])*.5+.14,(f[2]+u[2])*.5],b=[f,[f[0]*.5+m[0]*.5,f[1]*.5+m[1]*.5,f[2]*.5+m[2]*.5],m,[m[0]*.5+u[0]*.5,m[1]*.5+u[1]*.5,m[2]*.5+u[2]*.5],u];s(b,zt(g.opKind),.22+.72*p,this.sculptureMix>.5?.055:.042)}}if(this.activeFlight&&this.boardLiftMix<.75){const l=[],a=H((this.timeSec-this.activeFlight.startTime)/this.activeFlight.duration,0,1),h=16,g=-this.boardLiftMix*.45;for(let p=0;p<=h;p++){const f=p/h*a,u=this.getDiskFlightTransform(this.activeFlight,f);l.push([u.x,u.y+this.diskHeight*.5+g,u.z])}s(l,zt(this.activeFlight.opKind),.75,.085)}if(this.viewOptions.hintMove&&this.boardLiftMix<.75){const l=this.viewOptions.hintMove,a=G[l.from],h=G[l.to],g=O+this.pegHeight+.85,p=[];for(let f=0;f<=18;f++){const u=f/18,m=a+(h-a)*u,b=O+this.pegHeight*.65+Math.sin(u*Math.PI)*(g-O);p.push([m,b,0])}s(p,[.42,.86,.58],.82,.065)}if(o.length<16)return;const r=this.gl,c=new Float32Array(o);r.useProgram(this.ribbonProgram),r.uniformMatrix4fv(this.ribbonLocs.uViewProj,!1,this.camera.viewProjMatrix),r.disable(r.CULL_FACE),r.bindVertexArray(this.ribbonVao),r.bindBuffer(r.ARRAY_BUFFER,this.ribbonVbo),c.length>this.ribbonCapacityFloats&&(this.ribbonCapacityFloats=c.length*2,r.bufferData(r.ARRAY_BUFFER,this.ribbonCapacityFloats*4,r.DYNAMIC_DRAW)),r.bufferSubData(r.ARRAY_BUFFER,0,c),r.drawArrays(r.TRIANGLE_STRIP,0,c.length/8),r.bindVertexArray(null),r.enable(r.CULL_FACE)}dispose(){const t=this.gl;t.deleteProgram(this.shadowProgram),t.deleteProgram(this.craftProgram),t.deleteProgram(this.lineProgram),t.deleteProgram(this.ribbonProgram),t.deleteProgram(this.instancedProgram),t.deleteProgram(this.ringProgram),t.deleteFramebuffer(this.shadowFbo),t.deleteTexture(this.shadowTex),q(t,this.tabletopMesh),q(t,this.woodenBaseMesh),q(t,this.plinthMesh),q(t,this.errorBlockMesh),q(t,this.ringMesh),q(t,this.instSphereMesh),this.pegMesh&&q(t,this.pegMesh);for(const i of this.diskMeshes)q(t,i);t.deleteVertexArray(this.graphLineVao),t.deleteBuffer(this.graphLineVbo),t.deleteVertexArray(this.ribbonVao),t.deleteBuffer(this.ribbonVbo),t.deleteBuffer(this.instPosBuffer),t.deleteBuffer(this.instColBuffer)}}const V=document.getElementById("gl-canvas"),yt=document.getElementById("ui-root");if(!V||!yt)throw new Error("Missing #gl-canvas or #ui-root element.");let R="inspect",rt="sunlit",at=!1,mt=!1,te=!1,lt=!0,D=!1,U=!1,nt=2,Tt=480,gt=5,Ft=4,_=null,W=null,X=null,$=null,J=[],v=Y(gt);const I=new pe;let y;try{y=new io(V,v)}catch(e){const t=document.createElement("div");throw t.className="webgl-error-card",t.innerHTML=`
    <h2>WebGL2 Unavailable</h2>
    <p>${e instanceof Error?e.message:"Unable to initialize WebGL2 context."}</p>
  `,yt.appendChild(t),e}window.__HANOI_DEBUG__=()=>y.getDebugSnapshot();const jt=new Se(yt,{onToggleCollapse:()=>{lt=!1,S()},onToggleSentinels:()=>{S()},onTrigger404:e=>{oe(e)},onRecoverFrom404:()=>{ee(5)},onRunN2Shortcut:()=>{if(v.n!==2||v.isError404)return;D=!1;const e=Y(2);v=ct(e,{shortCircuitN2:!0}),y.setState(v,!0),y.triggerRipple(2,"init"),I.playSolvedChord(),S()}}),so=new fe(yt,{onModeChange:e=>ro(e),onThemeToggle:()=>{rt=rt==="sunlit"?"evening":"sunlit",document.documentElement.setAttribute("data-theme",rt),S()},onFractalToggle:()=>{at=!at,S()},onSoundToggle:()=>{I.toggle(),S()},onCameraReset:()=>vt(),onInspectorToggle:()=>{lt=!lt,S()},onDiskCountChange:e=>ee(e),onTrigger404:()=>oe(0),onStepTo:e=>Pt(e),onStepDelta:e=>Ct(e),onPlayPauseToggle:()=>{v.isError404||(v.isSolved&&Pt(0),D=!D,S())},onSpeedChange:e=>{nt=e,S()},onPureSculptureToggle:e=>{mt=e,vt(),S()},onAutoOrbitToggle:e=>{te=e,y.camera.autoOrbit=e,S()},onTrailLimitChange:e=>{Tt=e,S()},onClearTrails:()=>{y.clearTrails(),S()},onUndo:()=>ie(),onHint:()=>se(),onAutoSolve:()=>no(),onResetPlay:()=>_t()});function vt(){R==="play"?y.camera.setPreset(et.play):R==="atelier"?y.camera.setPreset(mt?et.atelierSculpture:et.atelierBoard):y.camera.setPreset(et.inspect)}function S(){jt.setOpen(lt),jt.update(v,R),y.setViewOptions({mode:R,theme:rt,showFractal:at,pureSculpture:mt,trailLimit:Tt,selectedRod:_,hoveredRod:W,hintMove:X}),so.update(v,{mode:R,theme:rt,showFractal:at,pureSculpture:mt,autoOrbit:te,soundOn:I.isEnabled(),inspectorOpen:lt,isPlaying:D,isAutoSolving:U,speed:nt,trailLimit:Tt,selectedRod:_,playBanner:$},J.length>0),V.classList.toggle("pickable",R==="play"&&W!==null)}function ro(e){e!==R&&(D=!1,U=!1,_=null,W=null,X=null,$=null,R=e,e==="play"?(J=[],v=Y(Ft),y.clearTrails(),y.setState(v,!0)):(v.isError404,v=Y(gt),y.clearTrails(),y.setState(v,!0),e==="atelier"&&(at=!0)),vt(),S())}function ee(e){const t=H(Math.round(e),1,20);D=!1,U=!1,_=null,X=null,$=null,R==="play"?(Ft=t,J=[]):gt=t,v=Y(t),y.clearTrails(),y.setState(v,!0),S()}function oe(e){D=!1,U=!1,_=null,X=null,R==="play"&&(R="inspect",vt()),v=Y(e),y.setState(v,!0),I.playError404(),S()}function Pt(e){if(v.isError404)return;D=!1,y.finishActiveFlight();const t=H(Math.round(e),0,v.totalMoves),i=ft(v.n,t);if(t>v.k&&t-v.k<=64){let o=v;for(let n=v.k+1;n<=t;n++){const s=ct(o);s.lastMove&&y.recordTrailTransition(o,s,s.lastMove.opKind),o=s}}else t<v.k&&y.clearTrails();v=i,y.setState(v,!0),S()}function Ct(e){if(!v.isError404){if(D=!1,y.finishActiveFlight(),e>0&&v.k<v.totalMoves){const t=v,i=ct(t);v=i,i.lastMove&&(y.recordTrailTransition(t,i,i.lastMove.opKind),y.animateMove(i.lastMove,i,.38,()=>{I.playDiskLand(i.lastMove.disk,i.n,i.lastMove.opKind),i.isSolved&&I.playSolvedChord()}))}else e<0&&v.k>0&&(v=ft(v.n,v.k-1),y.setState(v,!0));S()}}function ut(e){if(R!=="play"||v.isError404)return;if(U&&(U=!1),y.isAnimatingMove()&&y.finishActiveFlight(),$=null,_===null){if(v.rods[e][0]===0){$=`Rod ${z[e]} is empty ([0]). Pick a rod with disks.`,S();return}_=e,S();return}if(_===e){_=null,S();return}const t=Bt(v.rods,_,e);if(!t.ok){$=t.reason??"Illegal move.",S();return}const i=v,o=Wt(i,_,e);if(_=null,X=null,!o||!o.lastMove){S();return}J.push(i),v=o,y.recordTrailTransition(i,o,"manual"),y.animateMove(o.lastMove,o,.34,()=>{I.playDiskLand(o.lastMove.disk,o.n,"manual"),o.isSolved&&I.playSolvedChord()}),S()}function ie(){R!=="play"||J.length===0||U||(y.finishActiveFlight(),v=J.pop(),_=null,X=null,$=null,y.setState(v,!0),S())}function se(){if(R!=="play"||v.isSolved||v.isError404)return;const e=Yt(v.rods,v.n,v.targetRod);e&&(X=e,$=`Haskell Hint: Move Disk ${e.disk} from ${z[e.from]} → ${z[e.to]}.`,S())}function no(){if(!(R!=="play"||v.isError404)){if(v.isSolved){_t();return}U=!U,_=null,X=null,$=U?`Auto-solving toward ${z[v.targetRod]} using optimal Haskell recovery...`:null,S()}}function _t(){U=!1,_=null,X=null,$=null,J=[],v=Y(Ft),y.clearTrails(),y.setState(v,!0),S()}let bt=!1,re="orbit",ne=0,ae=0,Lt=0,Et=0,Dt=0,pt=0;V.addEventListener("contextmenu",e=>e.preventDefault());V.addEventListener("pointerdown",e=>{bt=!0,re=e.button===2||e.shiftKey?"pan":"orbit",ne=Lt=e.clientX,ae=Et=e.clientY,Dt=0,V.setPointerCapture(e.pointerId)});V.addEventListener("pointermove",e=>{if(bt){const t=e.clientX-Lt,i=e.clientY-Et;Lt=e.clientX,Et=e.clientY,Dt+=Math.hypot(t,i),re==="pan"?y.camera.pan(t,i):y.camera.orbit(-t*.0065,i*.0065);return}if(R==="play"){const t=y.pickRod(e.clientX,e.clientY);t!==W&&(W=t,S())}else W!==null&&(W=null,S())});V.addEventListener("pointerup",e=>{if(bt&&e.button===0&&Dt<6&&R==="play"){const t=y.pickRod(ne,ae)??y.pickRod(e.clientX,e.clientY);t!==null&&ut(t)}bt=!1,V.hasPointerCapture(e.pointerId)&&V.releasePointerCapture(e.pointerId)});V.addEventListener("pointerleave",()=>{W!==null&&(W=null,S())});V.addEventListener("wheel",e=>{e.preventDefault(),y.camera.zoom(e.deltaY)},{passive:!1});V.addEventListener("touchstart",e=>{e.touches.length===2&&(pt=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY))},{passive:!0});V.addEventListener("touchmove",e=>{if(e.touches.length===2){const t=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);pt>0&&y.camera.zoom((pt-t)*3),pt=t}},{passive:!0});window.addEventListener("keydown",e=>{const t=e.target;if(t&&(t.tagName==="TEXTAREA"||t.tagName==="INPUT"&&t.type!=="range"))return;const i=e.key.toLowerCase();if(R==="play"){i==="a"||i==="1"?(e.preventDefault(),ut(0)):i==="b"||i==="2"?(e.preventDefault(),ut(1)):i==="c"||i==="3"?(e.preventDefault(),ut(2)):i==="z"?(e.preventDefault(),ie()):i==="h"?(e.preventDefault(),se()):i==="r"&&(e.preventDefault(),_t());return}e.code==="Space"?(e.preventDefault(),v.isError404||(v.isSolved&&Pt(0),D=!D,S())):e.key==="ArrowRight"?(e.preventDefault(),Ct(1)):e.key==="ArrowLeft"&&(e.preventDefault(),Ct(-1))});let Gt=performance.now(),it=0;function le(e){var i;const t=Math.min(.05,Math.max(1e-4,(e-Gt)/1e3));if(Gt=e,R==="play"&&U&&!v.isSolved&&!y.isAnimatingMove()){const o=Yt(v.rods,v.n,v.targetRod);if(!o)U=!1,S();else{const n=v,s=Wt(n,o.from,o.to);if(s&&s.lastMove){J.push(n),v=s;const r=v.n>=8?.14:.3;y.recordTrailTransition(n,s,"evenOp"),y.animateMove(s.lastMove,s,r,()=>{I.playDiskLand(s.lastMove.disk,s.n,"evenOp"),s.isSolved&&(U=!1,$=null,I.playSolvedChord(),S())}),S()}}}else if(R!=="play"&&D&&!v.isError404)if(v.isSolved)D=!1,it=0,S();else if(nt<=12){if(it=0,!y.isAnimatingMove()){const o=v,n=ct(o);if(v=n,n.lastMove){const s=H(.68/nt,.08,.72);y.recordTrailTransition(o,n,n.lastMove.opKind),y.animateMove(n.lastMove,n,s,()=>{I.playDiskLand(n.lastMove.disk,n.n,n.lastMove.opKind),n.isSolved&&(D=!1,I.playSolvedChord(),S())})}S()}}else{y.finishActiveFlight(),it+=nt*t;const o=Math.floor(it);if(o>=1){it-=o;const n=Math.min(v.totalMoves,v.k+o),s=v.k,r=Math.max(1,Math.floor((n-s)/16));let c=v;for(let l=s+r;l<=n;l+=r){const a=ft(v.n,l);y.recordTrailTransition(c,a,((i=a.lastMove)==null?void 0:i.opKind)??"evenOp"),c=a}v=ft(v.n,n),v.lastMove&&(y.triggerRipple(v.lastMove.to,v.lastMove.opKind),I.playDiskLand(v.lastMove.disk,v.n,v.lastMove.opKind)),y.setState(v,!0),v.isSolved&&(D=!1,I.playSolvedChord()),S()}}y.render(t),requestAnimationFrame(le)}S();requestAnimationFrame(le);
