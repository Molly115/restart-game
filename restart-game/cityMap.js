// City artwork: power goes from 0 (blackout) to 1 (fully restored)
function drawCity(canvas,id,power){
  const g = canvas.getContext('2d'), W = canvas.width, H = canvas.height, ground = H-30;
  const rect = (x,y,w,h,c) => { g.fillStyle=c; g.fillRect(x,y,w,h); };
  const dot = (x,y,r,c) => { g.fillStyle=c; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); };
  const mix = (a,b) => '#'+[1,3,5].map(i => Math.round(parseInt(a.substr(i,2),16)*(1-power)+parseInt(b.substr(i,2),16)*power).toString(16).padStart(2,'0')).join('');
  rect(0,0,W,H,mix('#46526a','#9fdcff'));
  dot(W-60,45,24,mix('#aab3c5','#FFC857'));
  const palette = {downtown:['#3977F6','#8B6CF6','#36C9A5'], shopping:['#FF6B61','#36C9A5','#FFC857'], fun:['#8B6CF6','#FF6B61','#3977F6']}[id];
  for(let i=0, x=8; x<W-40; i++, x+=78){
    const h = Math.min(ground-20, id==='downtown' ? 90+(i*67)%130 : 60+(i*41)%55), y = ground-h;
    rect(x,y,68,h,mix('#6b7385',palette[i%3]));
    for(let wy=y+12, n=i; wy<ground-34; wy+=24) for(let wx=x+9; wx<x+55; wx+=20, n++)
      rect(wx,wy,11,13, (n*7%13)/13 < power ? '#FFE9A3' : '#394256');
    rect(x+24,ground-24,20,24,'#202B3C');
    if(id==='shopping') for(let k=0;k<4;k++) rect(x+k*17,ground-38,17,12,k%2 ? '#ffffff' : mix('#8a909d',palette[(i+1)%3]));
    if(id==='downtown' && i%2) rect(x+32,y-16,3,16,'#202B3C');
  }
  if(id==='fun'){ // ferris wheel and stage spotlights
    const cx=W*.5, cy=ground-85, R=Math.min(75,H*.36);
    if(power>.5){ g.fillStyle='#FFC85755'; [60,W-60].forEach(x => { g.beginPath(); g.moveTo(x,ground); g.lineTo(x-60,0); g.lineTo(x+20,0); g.fill(); }); }
    g.strokeStyle='#fff'; g.lineWidth=4; g.beginPath(); g.arc(cx,cy,R,0,7); g.stroke();
    for(let k=0;k<8;k++){ const a=k*Math.PI/4, x=cx+R*Math.cos(a), y=cy+R*Math.sin(a);
      g.beginPath(); g.moveTo(cx,cy); g.lineTo(x,y); g.stroke(); dot(x,y,11,k/8<power ? COLORS[k%5] : '#777f8f'); }
    g.beginPath(); g.moveTo(cx-35,ground); g.lineTo(cx,cy); g.lineTo(cx+35,ground); g.stroke();
  }
  rect(0,ground,W,30,'#202B3C');
  for(let x=20, k=0; x<W; x+=90, k++){
    rect(x,ground-28,4,28,'#202B3C');
    const on = k/8 < power;
    if(on) dot(x+2,ground-30,15,'#FFC85766');
    dot(x+2,ground-30,6,on ? '#FFE9A3' : '#596276');
    rect(x+25,ground+14,30,3,'#ffffff66');
  }
}
function showCityMap(){
  showScreen('map');
  const done = gameState.completedDistricts;
  $('progress').textContent = `${done.length} of 3 districts restored`;
  $('districts').innerHTML = '';
  LEVELS.forEach((level,i) => {
    const restored = done.includes(level.id), open = i===0 || done.includes(LEVELS[i-1].id);
    const card = document.createElement('button');
    card.className = 'district'+(restored ? ' done' : ''); card.disabled = !open;
    card.innerHTML = `<canvas class="art" width="640" height="220"></canvas><strong>${restored?'✅':open?'⚡':'🔒'} ${level.name}</strong><small>${restored?'Restored! Tap to replay':open?`Collect ${level.target} energy`:level.unlock}</small>`;
    drawCity(card.firstChild, level.id, restored ? 1 : 0);
    card.onclick = () => startLevel(i+1);
    $('districts').appendChild(card);
  });
}
