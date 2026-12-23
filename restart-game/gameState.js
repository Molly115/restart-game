// Campaign data and the single state object
const ROWS = 8, COLS = 8;
const LEVELS = [
  {id:'downtown', name:'Downtown', target:80, filled:0, unlock:'Available from the start'},
  {id:'shopping', name:'Shopping District', target:110, filled:6, unlock:'Complete Downtown'},
  {id:'fun', name:'Entertainment District', target:140, filled:10, unlock:'Complete Shopping District'}
];
const gameState = {
  screen:'start', currentLevel:1, currentDistrict:'downtown', board:[], piecesInTray:[],
  energy:0, energyTarget:80, completedDistricts:[], selectedPiece:null, isPaused:false, isMuted:false,
  busy:false, run:0, preview:null, flash:null
};
function saveProgress(){ try{ localStorage.setItem('restart', JSON.stringify(gameState.completedDistricts)); }catch(e){} }
function loadProgress(){ try{ gameState.completedDistricts = JSON.parse(localStorage.getItem('restart')) || []; }catch(e){} }
