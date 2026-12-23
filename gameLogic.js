// Level flow, scoring, win and retry
function startLevel(levelId){
  const level = LEVELS[levelId-1], s = gameState;
  Object.assign(s,{currentLevel:levelId, currentDistrict:level.id, energy:0, energyTarget:level.target,
    board:emptyBoard(), selectedPiece:null, preview:null, flash:null, busy:false, isPaused:false, run:s.run+1});
  // later districts start partly occupied (max one block per row and column step, so no full lines)
  for(let i=0;i<level.filled;i++) s.board[7-Math.floor(i/5)][(i*3+Math.floor(i/5))%8] = COLORS[i%5];
  s.piecesInTray = newTray(s.board);
  closeModal(); showScreen('game');
  $('districtName').textContent = level.name;
  $('mission').textContent = `Collect ${level.target} energy to restore ${level.name}.`;
  say('Drag a shape onto the grid');
  updateEnergyMeter(); drawPieces();
}
const restartLevel = () => startLevel(gameState.currentLevel);
const say = text => $('feedback').textContent = text;
function selectPiece(id){
  if(!gameState.piecesInTray[id]) return;
  gameState.selectedPiece = id; drawPieces(); say('Now tap a spot on the grid');
}
function updateEnergyMeter(){
  const {energy,energyTarget,currentDistrict} = gameState;
  $('energyText').textContent = `⚡ ${energy} / ${energyTarget}`;
  $('fill').style.width = Math.min(100,energy/energyTarget*100)+'%';
  drawCity($('skyline'), currentDistrict, Math.min(1,energy/energyTarget)); // city lights up as you play
}
function floatLabel(text,row,col){
  const el = document.createElement('span');
  el.textContent = text; el.style.left = Math.min(75,Math.max(25,(col+.5)*12.5))+'%'; el.style.top = row*12.5+'%';
  $('floats').appendChild(el); setTimeout(() => el.remove(),900);
}
function placePiece(id,row,col){
  const s = gameState, piece = s.piecesInTray[id];
  if(!piece || s.busy || s.isPaused) return false;
  s.preview = null;
  if(!canPlacePiece(s.board,piece,row,col)){ say('That shape does not fit there'); beep(140); return false; }
  cellsOf(piece).forEach(([r,c]) => s.board[row+r][col+c] = piece.color);
  s.piecesInTray[id] = null; s.selectedPiece = null;
  const lines = findCompletedLines(s.board), count = lines.rows.length + lines.cols.length;
  const gained = calculateEnergy(piece,count);
  s.energy += gained; updateEnergyMeter(); drawPieces();
  floatLabel(count>1 ? `COMBO +${gained}` : '+'+gained, row, col);
  say(count>1 ? `${count} lines! Power surge!` : count ? 'Line cleared!' : 'Nice placement');
  beep(count ? 660 : 330);
  if(!count) { finishTurn(); return true; }
  s.busy = true; s.flash = {...lines, start:performance.now()};
  removeLines(s.board,lines);
  const run = s.run;
  setTimeout(() => { if(run===s.run){ s.flash = null; s.busy = false; finishTurn(); } }, 350);
  return true;
}
function finishTurn(){
  const s = gameState;
  if(checkLevelComplete()) return completeDistrict();
  if(s.piecesInTray.every(p => !p)){ s.piecesInTray = newTray(s.board); drawPieces(); }
  if(checkNoMovesLeft()){
    s.busy = true;
    showModal('No more moves','<p>No shape fits. Give it another go!</p>',[['Retry Level',restartLevel],['Back to Map',showCityMap]]);
  }
}
const checkLevelComplete = () => gameState.energy >= gameState.energyTarget;
const checkNoMovesLeft = () => !gameState.piecesInTray.some(p => p && fitsAnywhere(gameState.board,p));
function completeDistrict(){
  const s = gameState, level = LEVELS[s.currentLevel-1];
  s.busy = true;
  if(!s.completedDistricts.includes(level.id)) s.completedDistricts.push(level.id);
  saveProgress(); showScreen('win'); [523,659,784].forEach((f,i) => setTimeout(() => beep(f),i*130));
  $('winText').textContent = `${level.name} is powered: ${s.energy} energy (target ${level.target}).`;
  const start = performance.now(), run = s.run;
  (function light(now){
    const t = Math.max(0,Math.min(1,(now-start-300)/1200));
    drawCity($('winArt'),level.id,t);
    if(t<1 && run===s.run) requestAnimationFrame(light);
  })(start);
  const last = s.currentLevel===3;
  $('winButtons').innerHTML = `<button class="btn alt">Continue to Map</button><button class="btn">${last?'See the city':'Next District'}</button>`;
  const [mapBtn,nextBtn] = $('winButtons').children;
  mapBtn.onclick = showCityMap;
  nextBtn.onclick = last ? showEnding : () => startLevel(s.currentLevel+1);
}
function showEnding(){
  showScreen('end'); $('endArt').innerHTML = '';
  LEVELS.forEach(l => { const c = document.createElement('canvas'); c.className='art'; c.width=640; c.height=220; drawCity(c,l.id,1); $('endArt').appendChild(c); });
}
