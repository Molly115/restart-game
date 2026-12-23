// Screens, menus, sound and the animation loop
let audio;
function beep(freq){
  if(gameState.isMuted) return;
  try{
    audio = audio || new AudioContext();
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = freq; g.gain.setValueAtTime(.12,audio.currentTime);
    g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.18);
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime+.18);
  }catch(e){}
}
function showScreen(name){
  gameState.screen = name; closeModal();
  document.querySelectorAll('.screen').forEach(el => el.classList.toggle('active',el.id===name));
  window.scrollTo(0,0);
}
function closeModal(){ $('modal').hidden = true; gameState.isPaused = false; }
function showModal(title,html,buttons){
  const card = $('modal').firstChild;
  card.innerHTML = `<h2>${title}</h2>${html}`;
  buttons.forEach(([label,action],i) => {
    const b = document.createElement('button');
    b.className = i ? 'btn alt' : 'btn'; b.textContent = label; b.onclick = action;
    card.appendChild(b);
  });
  $('modal').hidden = false;
}
const demo = '<div class="demo"><i></i><i></i><i></i><i></i><i class="on"></i><i class="on"></i><i class="new"></i><i class="on"></i></div>';
function howToPlay(){
  showModal('How to play', demo+'<p>Drag a shape onto the grid, or tap it and then tap a spot.</p><p>Fill a row or column to clear it.</p><p>⚡ 1 per block, +10 per line, combo bonus for 2 or more.</p>', [['Got it',closeModal]]);
}
function pauseGame(){
  if(gameState.busy) return;
  endDrag(); gameState.isPaused = true;
  showModal('Paused','',[['Resume',closeModal],['Restart Level',restartLevel],['City Map',showCityMap],
    [gameState.isMuted?'Sound: Off':'Sound: On',() => { toggleSound(); pauseGame(); }]]);
}
function toggleSound(){
  gameState.isMuted = !gameState.isMuted;
  document.querySelectorAll('.soundBtn').forEach(b => b.textContent = gameState.isMuted ? '🔇 Sound Off' : '🔊 Sound On');
}
function startGame(){ loadProgress(); showCityMap(); }
$('playBtn').onclick = startGame;
$('howBtn').onclick = howToPlay;
$('pauseBtn').onclick = pauseGame;
$('againBtn').onclick = () => { gameState.completedDistricts = []; saveProgress(); showCityMap(); };
document.querySelectorAll('.soundBtn').forEach(b => b.onclick = toggleSound);
toggleSound(); toggleSound(); // set button labels
// start screen: the city slowly powers up and fades again
(function loop(now){
  if(gameState.screen==='start') drawCity($('startArt'),'fun',(Math.sin((now||0)/1500)+1)/2);
  if(gameState.screen==='game') drawBoard();
  requestAnimationFrame(loop);
})();
