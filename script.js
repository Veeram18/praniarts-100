(() => {
  const PIGMENTS = [{n:'Ocean Teal',c:'#167D9A'},{n:'Gold Mica',c:'#C9A66B'},{n:'Pearl White',c:'#FAF7F0'},{n:'Rose',c:'#B75D75'},{n:'Emerald',c:'#1F9A73'},{n:'Sapphire',c:'#2C5FA8'},{n:'Blush',c:'#E8A0B4'},{n:'Lotus Cream',c:'#F8E8BC'},{n:'Amethyst',c:'#7B4FA0'}];
  const isCelebration = document.body.classList.contains('celebration-page');

  if (!isCelebration) initMobile();
  else initCelebration();

  function initMobile() {
    const storage = {
      get: (key, fallback = '') => { try { return localStorage.getItem(key) || fallback; } catch (_) { return fallback; } },
      set: (key, value) => { try { localStorage.setItem(key, value); } catch (_) {} }
    };
    const welcome = document.getElementById('welcome');
    const app = document.getElementById('app');
    const nameInput = document.getElementById('guestName');
    const savedName = storage.get('praniGuestName');
    if (savedName) nameInput.value = savedName;

    const ack = document.getElementById('acknowledgement');
    let entered = false;
    document.getElementById('nameForm').addEventListener('submit', event => {
      event.preventDefault();
      if (entered) return;
      entered = true;
      const name = nameInput.value.trim() || 'Celebration Guest';
      storage.set('praniGuestName', name);
      document.getElementById('ackName').textContent = `Welcome, ${name}!`;
      document.getElementById('personalHello').textContent = `Welcome, ${name}!`;
      document.getElementById('topName').textContent = name;
      welcome.hidden = true;
      ack.hidden = false;
      window.scrollTo(0,0);
      document.getElementById('ackName').focus({preventScroll:true});
    });
    document.getElementById('continueGuest').addEventListener('click', () => {
      ack.hidden = true;
      app.hidden = false;
      window.scrollTo(0,0);
    });

    document.querySelectorAll('[data-action]').forEach(button => button.addEventListener('click', () => openModal(button.dataset.action)));
  }

  function openModal(type) {
    const modal = document.getElementById('modal');
    const content = document.getElementById('modalContent');
    if (type === 'certificate') {
      content.innerHTML = `<div id="certificatePreview" class="certificate-preview"><img src="assets/prani_art_logo.jpeg" alt=""><p>PRANI ART WORKS</p><h2>Century Artist</h2><em id="certificateName">Celebration Guest</em><p>Celebrating the 100th Resin Art Workshop<br>28–29 November 2026 • Hyderabad</p><small>This is a celebration keepsake, not an official qualification.</small></div><button id="downloadCertificate" class="primary-button">Download certificate</button>`;
      document.getElementById('certificateName').textContent = document.getElementById('topName').textContent || 'Celebration Guest';
      modal.showModal();
      document.getElementById('downloadCertificate').addEventListener('click', () => exportElementAsImage(document.getElementById('certificatePreview'), 'prani-century-certificate'));
    } else if (type === 'photo') {
      content.innerHTML = `<h2>Photo Studio</h2><p>Choose a photo to place inside the celebration frame.</p><input id="photoInput" class="photo-input" type="file" accept="image/*"><canvas id="photoCanvas" width="1080" height="1080"></canvas><button id="downloadPhoto" disabled class="primary-button">Download framed photo</button>`;
      modal.showModal();
      const input = document.getElementById('photoInput'); const canvas = document.getElementById('photoCanvas');
      input.addEventListener('change', () => {
        const file = input.files[0]; if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();
          img.onload = () => {drawPhotoFrame(canvas, img);document.getElementById("downloadPhoto").disabled=false;}; img.src = reader.result;
        }; reader.readAsDataURL(file);
      });
      document.getElementById('downloadPhoto').addEventListener('click', () => downloadCanvas(canvas, 'prani-photo-frame.png'));
    } else if (type === 'signature') {
      const name = document.getElementById('topName').textContent || 'Celebration Guest';
      content.innerHTML = `<h2>Your Resin Signature</h2><p>A one-of-a-kind resin artwork made from your name and pigment.</p><canvas id="sigCanvas" width="1080" height="1920"></canvas><button id="downloadSig" class="primary-button">Download for your story</button>`;
      modal.showModal();
      const canvas = document.getElementById('sigCanvas'); drawSignature(canvas, name);
      document.getElementById('downloadSig').addEventListener('click', () => downloadCanvas(canvas, 'prani-resin-signature.png'));
    } else if (type === 'coffee') {
      content.innerHTML = `<div class="coffee-art"><div><span>☕</span><h2>Art & Coffee</h2><p>Art, laughter and a little coffee! Take a creative break, enjoy your complimentary drink and get those colourful hands messy again!</p></div></div>`;
      modal.showModal();
    }
  }
  document.getElementById('modalClose')?.addEventListener('click', () => document.getElementById('modal').close());

  function drawSignature(canvas, name) {
    const ctx = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
    let h = 2166136261; for (const ch of name) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    const rnd = (() => { let s = h >>> 0; return () => (s = (s + 0x6D2B79F5) | 0, ((Math.imul(s ^ s >>> 15, s | 1) ^ 0) >>> 0) / 4294967296); })();
    const mine = parseInt((() => { try { return localStorage.getItem('praniPigment'); } catch (_) { return '0'; } })() || '0', 10) || 0;
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0d3a31'); g.addColorStop(1, '#040e0c'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 11; i++) {
      const col = PIGMENTS[i < 3 ? mine : Math.floor(rnd() * 9)].c, x = rnd() * W, y = 150 + rnd() * (H - 650), r = 160 + rnd() * 320;
      const rg = ctx.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, col + '99'); rg.addColorStop(.6, col + '44'); rg.addColorStop(1, col + '00'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 2; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(x + (rnd() - .5) * r, y + (rnd() - .5) * r, 20 + rnd() * r * .3, 0, 7); ctx.stroke(); }
    }
    ctx.globalCompositeOperation = 'source-over'; ctx.lineCap = 'round';
    for (let v = 0; v < 6; v++) { let x = rnd() * W, y = 100 + rnd() * 400; ctx.beginPath(); ctx.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rnd() - .5) * 420; y += 150 + rnd() * 160; ctx.quadraticCurveTo(x + (rnd() - .5) * 200, y - 90, x, y); } ctx.strokeStyle = `rgba(230,200,140,${.5 + rnd() * .4})`; ctx.lineWidth = 2 + rnd() * 4; ctx.shadowColor = '#e6c88c'; ctx.shadowBlur = 14; ctx.stroke(); ctx.shadowBlur = 0; }
    for (let i = 0; i < 220; i++) { ctx.fillStyle = `rgba(248,232,188,${.2 + rnd() * .7})`; ctx.beginPath(); ctx.arc(rnd() * W, rnd() * (H - 400), .8 + rnd() * 2.6, 0, 7); ctx.fill(); }
    const fade = ctx.createLinearGradient(0, H - 620, 0, H); fade.addColorStop(0, 'rgba(4,14,12,0)'); fade.addColorStop(.5, 'rgba(4,14,12,.85)'); fade.addColorStop(1, '#040e0c'); ctx.fillStyle = fade; ctx.fillRect(0, H - 620, W, 620);
    ctx.textAlign = 'center'; ctx.fillStyle = '#f8e8bc'; ctx.font = 'italic 96px Georgia'; ctx.fillText(name, W / 2, H - 330, W - 140);
    ctx.fillStyle = '#c9a66b'; ctx.font = '600 38px Georgia'; ctx.fillText('YOUR RESIN SIGNATURE', W / 2, H - 250);
    ctx.fillStyle = '#faf7f0'; ctx.font = '34px Georgia'; ctx.fillText('PRANI ART WORKS · 100th Resin Art Workshop', W / 2, H - 170); ctx.fillText('28–29 November 2026 · @praniartworks', W / 2, H - 120);
    ctx.strokeStyle = '#c9a66b'; ctx.lineWidth = 6; ctx.strokeRect(36, 36, W - 72, H - 72);
  }
  function drawPhotoFrame(canvas, img) {
    const ctx = canvas.getContext('2d'); const s = canvas.width;
    ctx.fillStyle = '#123D35'; ctx.fillRect(0,0,s,s);
    const scale = Math.max(s / img.width, s / img.height);
    const w = img.width * scale, h = img.height * scale;
    ctx.drawImage(img, (s-w)/2,(s-h)/2,w,h);
    ctx.strokeStyle = '#C9A66B'; ctx.lineWidth = 28; ctx.strokeRect(40,40,s-80,s-80);
    ctx.fillStyle = 'rgba(8,30,26,.72)'; ctx.fillRect(40,s-230,s-80,190);
    ctx.fillStyle = '#F8E8BC'; ctx.font = '700 54px Georgia'; ctx.textAlign = 'center';
    ctx.fillText('PRANI ART WORKS', s/2,s-150);
    ctx.font = '500 34px Georgia'; ctx.fillText('100th Resin Art Workshop',s/2,s-92);
  }
  function downloadCanvas(canvas, name) { const a=document.createElement('a'); a.download=name; a.href=canvas.toDataURL('image/png'); a.click(); }
  function downloadKeepsake(text,name,type) { const blob=new Blob([text],{type}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000); }
  async function copyText(text) { try { await navigator.clipboard.writeText(text); } catch (_) { const ta=document.createElement('textarea');ta.value=text;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove(); } }
  async function exportElementAsImage(element, name) {
    const canvas=document.createElement('canvas'); canvas.width=1080;canvas.height=800;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#FAF7F0';ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.strokeStyle='#C9A66B';ctx.lineWidth=18;ctx.strokeRect(28,28,1024,744);
    ctx.textAlign='center';ctx.fillStyle='#123D35';
    ctx.font='700 58px Georgia';ctx.fillText('CENTURY ARTIST',540,140);
    ctx.font='italic 70px Georgia';ctx.fillText(element.querySelector('em').textContent,540,280,920);
    ctx.font='600 34px Georgia';ctx.fillText('PRANI ART WORKS',540,380);
    ctx.font='28px Georgia';ctx.fillText('100th Resin Art Workshop • 28–29 November 2026',540,460);
    ctx.fillStyle='#B75D75';ctx.font='22px Georgia';ctx.fillText('Celebration keepsake — not an official qualification',540,530);
    downloadCanvas(canvas,name+'.png');
  }

  function initCelebration() {
    const canvas=document.getElementById('masterpiece'),ctx=canvas.getContext('2d');
    const effects=document.getElementById('effects'),ectx=effects.getContext('2d');
    let contributions=0,revealed=false,resetLocked=false,popTimer=null;
    let particles=[], confetti=[], ripples=[], timers=[];
    const later=(fn,ms)=>timers.push(setTimeout(fn,ms));
    const dropMessages=['Every great journey begins with a drop.','A little colour. A little magic.','A name that carries a beautiful journey.','Let the colours flow.','Creativity begins to bloom.','Preserving beautiful moments.','Memories that last forever.','A touch of artistic magic.','Colours coming together.','Every creation tells a story.','A flower preserved in time.','A little sparkle of happiness.','Turning imagination into art.','Beauty in every detail.','Together, we create something special.','A celebration of creativity.','Inspired by nature.','A moment worth remembering.','Passion becomes a masterpiece.','Our beautiful journey continues.','The magic is coming together.','One step closer to the celebration.','A hundred workshops. Countless memories.','Celebrating dedication and creativity.','Something beautiful awaits.','The moment is getting closer.','Let the excitement build.','Almost time to celebrate.','One final touch of magic.','Together, we created a masterpiece.'];
    const phases=[
      {name:'Ocean clock',color:'#167D9A'},
      {name:'Name plate',color:'#C9A66B'},
      {name:'Photo preserve',color:'#FAF7F0'},
      {name:'Flower preserve',color:'#B75D75'},
      {name:'Keychain',color:'#C9A66B'},
      {name:'Fridge magnet',color:'#167D9A'},
      {name:'Painting theory',color:'#B75D75'},
      {name:'Lotus pond',color:'#F8E8BC'},
      {name:'Shiva geode',color:'#C9A66B'}
    ];
    function resize(){canvas.width=innerWidth*devicePixelRatio;canvas.height=innerHeight*devicePixelRatio;effects.width=canvas.width;effects.height=canvas.height;ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);ectx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);draw();}
    addEventListener('resize',resize); resize();

    function draw() {
      ctx.clearRect(0,0,innerWidth,innerHeight);
      const cx=innerWidth/2,cy=innerHeight/2,R=Math.min(innerWidth,innerHeight)*.36;
      ctx.save();
      ctx.translate(cx,cy);
      const active=Math.min(9,Math.ceil(contributions/3));
      ctx.beginPath();ctx.arc(0,0,R*0.98,0,Math.PI*2);ctx.fillStyle='#0d3029';ctx.fill();
      for(let i=0;i<active;i++){
        const a=i*Math.PI*2/9-Math.PI/2,b=Math.PI*2/9*.82;
        ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,R,a,a+b);ctx.closePath();
        const grad=ctx.createRadialGradient(0,0,0,0,0,R);
        grad.addColorStop(0,'rgba(250,247,240,.12)');grad.addColorStop(1,phases[i].color);
        ctx.globalAlpha=.55+i*.035;ctx.fillStyle=grad;ctx.fill();
      }
      ctx.globalAlpha=1;
      ctx.beginPath();ctx.arc(0,0,R*.98,0,Math.PI*2);ctx.clip();
      for(let i=0;i<contributions;i++){const a=i*2.39996;const r=R*(.22+.62*Math.sqrt((i+1)/30));ctx.beginPath();ctx.arc(Math.cos(a)*r,Math.sin(a)*r,R*.045,0,Math.PI*2);ctx.fillStyle=phases[i%9].color;ctx.fill();}
      if(active>=1) drawOcean(R);
      
      if(active>=3) drawPhotoFrame(R);
      if(active>=4) drawFlowers(R);
      if(active>=5) drawCharms(R);
      if(active>=6) drawMagnets(R);
      if(active>=7) drawBrushes(R);
      if(active>=8) drawLotus(R);
      if(active>=9) drawGeode(R);
      if(contributions>=3) drawNamePlate(R);
      ctx.restore();
      drawRipples();
    }
    function drawOcean(R){ctx.strokeStyle='#F8E8BC';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,R*.82,0,Math.PI*2);ctx.stroke();for(let r=R*.2;r<R*.65;r+=R*.12){ctx.beginPath();ctx.arc(0,0,r,Math.PI*.05,Math.PI*.95);ctx.strokeStyle='rgba(118,205,202,.35)';ctx.stroke()}ctx.fillStyle='#F8E8BC';ctx.font=`${R*.12}px Georgia`;ctx.textAlign='center';ctx.fillText('✦',0,-R*.66);ctx.strokeStyle='#C9A66B';ctx.lineWidth=2;for(let i=0;i<12;i++){let a=i*Math.PI/6;ctx.beginPath();ctx.moveTo(Math.sin(a)*R*.86,Math.cos(a)*R*.86);ctx.lineTo(Math.sin(a)*R*.94,Math.cos(a)*R*.94);ctx.stroke()}ctx.beginPath();ctx.moveTo(0,-R*.45);ctx.lineTo(0,0);ctx.lineTo(R*.36,-R*.18);ctx.stroke()}
    function drawNamePlate(R){ctx.fillStyle='#C9A66B';ctx.beginPath();ctx.roundRect(-R*.55,-R*.18,R*1.1,R*.36,R*.12);ctx.fill();ctx.fillStyle='#123D35';ctx.font=`700 ${R*.11}px Georgia`;ctx.textAlign='center';ctx.fillText('PRANI ART WORKS',0,R*.02,R*.94)}
    function drawPhotoFrame(R){ctx.save();ctx.rotate(-.12);ctx.fillStyle='rgba(250,247,240,.18)';ctx.strokeStyle='#FAF7F0';ctx.lineWidth=6;ctx.beginPath();ctx.roundRect(R*.25,-R*.53,R*.45,R*.5,R*.12);ctx.fill();ctx.stroke();ctx.restore()}
    function drawFlowers(R){const pts=[[-.55,-.43],[-.42,-.59],[-.28,-.48]];pts.forEach((p,n)=>{for(let k=0;k<5;k++){ctx.fillStyle=n%2?'#B75D75':'#F8E8BC';ctx.beginPath();ctx.arc((p[0]+Math.cos(k*1.257)*.045)*R,(p[1]+Math.sin(k*1.257)*.045)*R,R*.04,0,Math.PI*2);ctx.fill();}ctx.fillStyle='#C9A66B';ctx.beginPath();ctx.arc(p[0]*R,p[1]*R,R*.025,0,Math.PI*2);ctx.fill();})}
    function drawCharms(R){[-.72,.72].forEach((x,n)=>{ctx.strokeStyle='#C9A66B';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x*R,-R*.58);ctx.lineTo(x*R,-R*.42);ctx.stroke();ctx.fillStyle=n?'#167D9A':'#B75D75';ctx.beginPath();ctx.arc(x*R,-R*.38,R*.08,0,Math.PI*2);ctx.fill()})}
    function drawMagnets(R){ctx.fillStyle='#167D9A';ctx.fillRect(-R*.72,R*.05,R*.24,R*.18);ctx.fillStyle='#B75D75';ctx.fillRect(R*.48,R*.05,R*.24,R*.18)}
    function drawBrushes(R){ctx.strokeStyle='rgba(248,232,188,.7)';ctx.lineWidth=R*.035;ctx.beginPath();ctx.moveTo(-R*.5,R*.65);ctx.bezierCurveTo(-R*.2,R*.35,R*.15,R*.9,R*.55,R*.48);ctx.stroke()}
    function drawLotus(R){ctx.save();ctx.translate(0,R*.38);ctx.fillStyle='#F8E8BC';for(let i=0;i<8;i++){ctx.save();ctx.rotate(i*Math.PI/4);ctx.beginPath();ctx.ellipse(0,-R*.13,R*.05,R*.15,0,0,Math.PI*2);ctx.fill();ctx.restore()}ctx.restore()}
    function drawGeode(R){ctx.save();ctx.translate(R*.55,R*.55);ctx.rotate(.7);for(let i=0;i<12;i++){ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(i*.5)*R*.16,Math.sin(i*.5)*R*.16);ctx.strokeStyle=i%2?'#C9A66B':'#167D9A';ctx.lineWidth=5;ctx.stroke()}ctx.restore()}
    function drawRipples(){ripples=ripples.filter(r=>r.life<1);ripples.forEach(r=>{r.life+=.025;ctx.strokeStyle=`rgba(248,232,188,${1-r.life})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(r.x,r.y,r.radius*r.life,0,Math.PI*2);ctx.stroke()})}

    function addContribution() {
      if(revealed||resetLocked||contributions>=30)return;
      contributions++;
      document.getElementById('idleState').hidden=true;
      document.getElementById('contributionNote').hidden=false;
      document.getElementById('dropMessage').textContent=dropMessages[contributions-1];
      document.getElementById('countdown').textContent=contributions>=20&&contributions<30?`${30-contributions} beautiful drops to go!`:contributions===30?'The masterpiece is complete!':'';
      const cx=innerWidth/2,cy=innerHeight/2;
      ripples.push({x:cx,y:cy,radius:Math.min(innerWidth,innerHeight)*.32,life:0});
      for(let i=0;i<18;i++)particles.push({x:cx,y:cy,vx:(Math.random()-0.5)*7,vy:(Math.random()-0.5)*7,r:2+Math.random()*4,color:Math.random()>.5?'#F8E8BC':'#167D9A',life:1});
      if(contributions>=18){document.getElementById('idlePrompt').textContent='The masterpiece is ready — press Enter for the reveal';}
      draw();
    }
    function animateEffects(){
      ectx.clearRect(0,0,innerWidth,innerHeight);
      particles=particles.filter(p=>p.life>0);
      particles.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.08;p.life-=.018;ectx.globalAlpha=p.life;ectx.fillStyle=p.color;ectx.beginPath();ectx.arc(p.x,p.y,p.r,0,Math.PI*2);ectx.fill()});
      confetti=confetti.filter(p=>p.life<1);
      confetti.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.05;p.life+=.004;ectx.save();ectx.translate(p.x,p.y);ectx.rotate(p.life*8);ectx.fillStyle=p.color;ectx.fillRect(-3,-8,6,16);ectx.restore()});
      ectx.globalAlpha=1;
      requestAnimationFrame(animateEffects);
    }animateEffects();

    function revealGrand() {
      if(revealed||!contributions)return;
      revealed=true; contributions=30;draw();
      document.getElementById('idleState').hidden=true;
      document.getElementById('contributionNote').hidden=false;
      document.getElementById('countdown').textContent='Nine Arts. One Beautiful Journey.';
      document.getElementById('dropMessage').textContent='Every Drop Creates Magic.';
      startConfetti();
      later(()=>{document.getElementById('contributionNote').hidden=true;document.getElementById('reveal').classList.add('visible')},5000);
      later(()=>{document.getElementById('reveal').classList.remove('visible');document.getElementById('tribute').classList.add('visible');startConfetti();showPopups()},10000);
    }
    function startConfetti(){for(let i=0;i<220;i++)confetti.push({x:Math.random()*innerWidth,y:-20-Math.random()*innerHeight*.5,vx:(Math.random()-0.5)*2,vy:2+Math.random()*4,life:0,color:['#C9A66B','#F8E8BC','#B75D75','#167D9A'][i%4]})}
    function showPopups(){
      const messages=['From a Dream to a Beautiful Milestone!','A Hundred Workshops. Countless Memories.','Passion. Patience. Perseverance.','Celebrating Your Remarkable Journey!','Congratulations, Pranitha!',"Here’s to Many More Beautiful Milestones!"];
      let i=0;const el=document.getElementById('popupLayer');el.textContent=messages[i++];popTimer=setInterval(()=>{el.textContent=messages[i++%messages.length]},3000);
    }
    function resetCelebration(){
      if(!confirm('Reset the celebration and clear the current masterpiece?'))return;
      revealed=false;resetLocked=false;contributions=0;particles=[];confetti=[];ripples=[];clearInterval(popTimer);timers.forEach(clearTimeout);timers=[];document.getElementById("contributionNote").hidden=true;
      document.getElementById('popupLayer').replaceChildren();document.getElementById('reveal').classList.remove('visible');document.getElementById('tribute').classList.remove('visible');
      const idle=document.getElementById('idleState');idle.hidden=false;idle.style.display='';idle.style.opacity='1';document.getElementById('idlePrompt').textContent='Press Space to begin a contribution';
      draw();
    }
    
    addEventListener('keydown',(event)=>{
      if(event.repeat)return;
      if(event.code==='Space'){event.preventDefault();addContribution()}
      if(event.code==='Enter'){event.preventDefault();revealGrand()}
      if(event.code==='KeyF'){event.preventDefault();if(!document.fullscreenElement)document.documentElement.requestFullscreen?.();else document.exitFullscreen?.()}
      if(event.code==='KeyR'){event.preventDefault();resetCelebration()}
      if(event.code==='KeyC'){event.preventDefault();document.getElementById('operatorHelp').classList.toggle('visible')}
    });
    document.getElementById('helpButton').addEventListener('click',()=>document.getElementById('operatorHelp').classList.toggle('visible'));
    document.getElementById('closeHelp').addEventListener('click',()=>document.getElementById('operatorHelp').classList.remove('visible'));
  }
})();

/* ---- Day 1 wow: petal burst, guest pass, secret-message pour, personality, save with PRANI frame ---- */
(function(){
  const $=id=>document.getElementById(id);
  const SOULS=[['Ocean Teal','calm, creative and a natural at flow'],['Ocean Teal','deep, dreamy and endlessly curious'],['Ocean Teal','peaceful, patient and quietly brilliant'],
  ['Gold Mica','radiant, generous and full of sparkle'],['Gold Mica','bold, warm and born to shine'],['Gold Mica','graceful, golden-hearted and inspiring'],
  ['Pearl White','gentle, pure and beautifully balanced'],['Pearl White','elegant, thoughtful and serene'],['Pearl White','fresh, bright and full of possibilities'],
  ['Rose Quartz','kind, loving and artistic at heart'],['Rose Quartz','soft-spoken with a fearless imagination'],['Rose Quartz','romantic, caring and wonderfully creative'],
  ['Emerald','fresh, growing and always exploring'],['Emerald','grounded, wise and naturally artistic'],['Emerald','lively, hopeful and full of ideas'],
  ['Sapphire','focused, confident and quietly powerful'],['Sapphire','deep-thinking, loyal and imaginative'],['Sapphire','bold, brilliant and a born leader'],
  ['Blush','cheerful, warm and a joy to be around'],['Blush','sweet, spirited and full of colour'],['Blush','playful, kind and wonderfully expressive'],
  ['Lotus Cream','peaceful, graceful and beautifully rooted'],['Lotus Cream','pure-hearted, patient and quietly creative'],['Lotus Cream','calm, devoted and naturally elegant'],
  ['Amethyst','mysterious, imaginative and full of wonder'],['Amethyst','dreamy, intuitive and delightfully original'],['Amethyst','creative, wise and a little magical'],
  ['Sunset Coral','energetic, joyful and full of life'],['Sunset Coral','adventurous, bright and wonderfully bold'],['Sunset Coral','warm, spirited and a natural storyteller']];
  const MSGS=['Your artistic journey begins now 😊','Today your colours find their canvas ✨','Something beautiful is about to be made by you 🎨','Every great artist started with one drop 💧','Your creativity is the best colour in the room 🌈','Let the colours lead the way 😊','You were born to create beautiful things ✨','A new masterpiece starts with you 🎨','Your imagination has no limits 🌟','Today is a perfect day to make art 😊','Your hands are about to create magic ✨','Colour your world, one pour at a time 🌊','The artist in you is waking up 🌸','Make today a masterpiece 💛','Your story is a work of art 🎨','Beautiful things begin with a little courage 😊','You are exactly where creativity lives ✨','Let your colours flow and your smile show 😄','Your next favourite creation starts here 🌟','Pour a little joy into everything you make 💫','Today you turn ideas into art 🎨','The world needs your kind of beautiful ✨','Great art begins with a happy heart 😊','Welcome to your creative journey 🌺'];
  const LOGO='data:image/jpeg;base64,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';
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  const hash=str=>{let x=7;for(const ch of str)x=(x*31+ch.charCodeAt(0))>>>0;return x};
  function petals(){
    const c=document.createElement('canvas'); c.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:50';
    document.body.appendChild(c); const x=c.getContext('2d'),W=c.width=innerWidth,H=c.height=innerHeight,cols=['#C9A66B','#F8E8BC','#B75D75','#167D9A','#fff'];
    const p=Array.from({length:130},(_,i)=>({x:W/2+(Math.random()-.5)*60,y:H*.55,vx:(Math.random()-.5)*9,vy:-6-Math.random()*9,r:2+Math.random()*4,c:cols[i%5],rot:Math.random()*6}));
    let t=0;(function f(){x.clearRect(0,0,W,H);t++;p.forEach(q=>{q.x+=q.vx;q.y+=q.vy;q.vy+=.22;q.vx*=.99;x.globalAlpha=Math.max(0,1-t/110);x.fillStyle=q.c;x.beginPath();x.ellipse(q.x,q.y,q.r*1.6,q.r,q.rot+t*.05,0,6.3);x.fill()});t<115?requestAnimationFrame(f):c.remove()})();
  }
  const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(_){}};
  const nameNow=()=>(($('topName')||{}).textContent||'Guest').trim();
  const form=$('nameForm'); if(form) form.addEventListener('submit',()=>{ setTimeout(()=>{$('passName').textContent=nameNow()},0); buzz([30,40,30]); petals(); });
  const cv=$('pourCanvas'),cc=$('colorCanvas'); if(!cv||!cc) return;
  const dg=cv.getContext('2d'),cg=cc.getContext('2d'),pal=['#167D9A','#C9A66B','#FAF7F0','#B75D75','#1F9A73','#2C5FA8','#F8E8BC'];
  let k=0,last=null,down=false,done=false,moves=0,soul=SOULS[0],msg=MSGS[0],picked=false;
  function dust(){dg.globalCompositeOperation='source-over';const g=dg.createLinearGradient(0,0,cv.width,cv.height);g.addColorStop(0,'#2b2314');g.addColorStop(.5,'#5a4727');g.addColorStop(1,'#2b2314');dg.fillStyle=g;dg.fillRect(0,0,cv.width,cv.height);
    for(let i=0;i<900;i++){dg.fillStyle=Math.random()<.5?'#e6c88c':'#a8884f';dg.globalAlpha=.25+Math.random()*.6;dg.beginPath();dg.arc(Math.random()*cv.width,Math.random()*cv.height,.8+Math.random()*2.2,0,6.3);dg.fill()}dg.globalAlpha=1}
  function base(){const g=cg.createLinearGradient(0,0,cc.width,cc.height);g.addColorStop(0,'#0d2b26');g.addColorStop(1,'#123d35');cg.fillStyle=g;cg.fillRect(0,0,cc.width,cc.height)}
  function fit(){const r=cv.getBoundingClientRect(),w=Math.max(300,Math.round(r.width*2));if(cv.width===w&&cv.dataset.ok)return;cv.dataset.ok=1;cv.width=cc.width=w;cv.height=cc.height=Math.round(r.height*2);base();dust()}
  function reset(){picked=false;k=0;done=false;moves=0;cv.style.opacity=1;cv.style.pointerEvents='auto';$('pourActions').hidden=true;$('pourHint').textContent='Drag your finger over the gold dust ✦';$('pourHint').hidden=false;base();dust()}
  function pt(e){const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]}
  function blob(x,y){k+=.06;const col=pal[Math.floor(k)%pal.length],r=38+Math.random()*26;
    dg.globalCompositeOperation='destination-out';const e=dg.createRadialGradient(x,y,0,x,y,r*1.2);e.addColorStop(0,'rgba(0,0,0,1)');e.addColorStop(.7,'rgba(0,0,0,.9)');e.addColorStop(1,'rgba(0,0,0,0)');dg.fillStyle=e;dg.beginPath();dg.arc(x,y,r*1.2,0,6.3);dg.fill();
    const g=cg.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col+'aa');g.addColorStop(1,col+'00');cg.fillStyle=g;cg.beginPath();cg.arc(x,y,r,0,6.3);cg.fill()}
  function progress(){const d=dg.getImageData(0,0,cv.width,cv.height).data;let n=0,t=0;for(let i=3;i<d.length;i+=4*61){t++;if(d[i]<40)n++}return n/t}
  function reveal(){done=true;cv.style.transition='opacity 1.2s';cv.style.opacity=0;cv.style.pointerEvents='none';buzz([40,60,40,60,120]);petals();
    $('pourHint').hidden=true;$('pourActions').hidden=false;document.querySelector('.secret').classList.add('glow')}
  function setSecret(){soul=pick(SOULS);msg=pick(MSGS);$('secHello').textContent=nameNow();$('secJourney').textContent=msg;$('secSoul').textContent=`Your resin soul: ${soul[0]} — ${soul[1]}.`}
  cv.addEventListener('pointerdown',e=>{if(done)return;if(!picked){setSecret();picked=true}down=true;cv.setPointerCapture(e.pointerId);last=pt(e);k++;blob(...last);buzz(12)});
  cv.addEventListener('pointermove',e=>{if(!down||done)return;const p=pt(e),d=Math.hypot(p[0]-last[0],p[1]-last[1]),n=Math.ceil(d/14);for(let i=1;i<=n;i++)blob(last[0]+(p[0]-last[0])*i/n,last[1]+(p[1]-last[1])*i/n);last=p;if(++moves%8===0&&progress()>.5)reveal()});
  ['pointerup','pointercancel'].forEach(t=>cv.addEventListener(t,()=>{down=false;if(!done&&moves>3&&progress()>.5)reveal()}));
  $('pourClear').addEventListener('click',reset);
  $('savePour').addEventListener('click',()=>{
    const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),n=nameNow();
    const g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#0b2a25');g.addColorStop(1,'#123d35');x.fillStyle=g;x.fillRect(0,0,W,H);
    x.strokeStyle='#c9a66b';x.lineWidth=6;x.strokeRect(30,30,W-60,H-60);x.lineWidth=2;x.strokeRect(48,48,W-96,H-96);
    const ctr=(t,y,f,col,mw)=>{x.font=f;x.fillStyle=col;x.textAlign='center';x.fillText(t,W/2,y,mw||900)};
    const draw=img=>{ if(img){x.save();x.beginPath();x.arc(W/2,150,80,0,6.3);x.clip();x.drawImage(img,W/2-80,70,160,160);x.restore();x.strokeStyle='#c9a66b';x.lineWidth=4;x.beginPath();x.arc(W/2,150,82,0,6.3);x.stroke()}
      ctr('100th Resin Art Workshop',285,'italic 42px Georgia','#f8e8bc');
      const ax=130,ay=325,aw=820,ah=620,sr=Math.max(aw/cc.width,ah/cc.height),sw=aw/sr,sh=ah/sr;
      x.drawImage(cc,(cc.width-sw)/2,(cc.height-sh)/2,sw,sh,ax,ay,aw,ah);x.strokeStyle='#c9a66b';x.lineWidth=8;x.strokeRect(ax,ay,aw,ah);x.lineWidth=2;x.strokeRect(ax-14,ay-14,aw+28,ah+28);
      x.save();if('letterSpacing' in x)x.letterSpacing='6px';ctr('CONGRATULATIONS',1000,'28px Georgia','#c9a66b');x.restore();ctr(n,1068,'bold 66px Georgia','#fff6dc',900);ctr(msg,1122,'38px Georgia','#f8e8bc',940);
      ctr(`${soul[0]} soul — ${soul[1]}`,1175,'italic 32px Georgia','#c9a66b',940);
      ctr('@praniartworks',1245,'bold 54px Georgia','#f8e8bc');ctr('Follow Pranitha on Instagram',1288,'28px Georgia','#c9a66b');
      try{const a=document.createElement('a');a.download='my-prani-resin-art.png';a.href=c.toDataURL('image/png');a.click()}catch(_){alert('Please screenshot this screen to save your art ✦')} };
    const im=new Image();im.onload=()=>draw(im);im.onerror=()=>draw(null);im.src=LOGO;
  });
  new ResizeObserver(()=>{if(cv.offsetParent)fit()}).observe(cv);
})();
