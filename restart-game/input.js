// Pointer events cover both mouse and touch: drag-and-drop or tap-then-tap
let drag = null;
function cellAt(e,piece){
  const box = $('board').getBoundingClientRect(), size = box.width/8;
  const lift = e.pointerType==='touch' ? 70 : 0; // keep the piece visible above the finger
  const x = (e.clientX-box.left)/size, y = (e.clientY-lift-box.top)/size;
  if(x<0 || x>8 || y<0 || y>8) return null;
  return {piece, row:Math.round(y-piece.shape.length/2), col:Math.round(x-piece.shape[0].length/2)};
}
function endDrag(){ drag = null; gameState.preview = null; $('drag').hidden = true; }
$('tray').addEventListener('pointerdown', e => {
  const id = Number(e.target.dataset.id), piece = gameState.piecesInTray[id];
  if(!piece || gameState.busy || gameState.isPaused) return;
  e.preventDefault();
  drag = {id, piece, x:e.clientX, y:e.clientY, moved:false};
});
$('tray').addEventListener('keydown', e => { if(e.key==='Enter') selectPiece(Number(e.target.dataset.id)); });
window.addEventListener('pointermove', e => {
  if(!drag){
    const id = gameState.selectedPiece;
    if(id!==null && e.target===$('board')) gameState.preview = cellAt(e,gameState.piecesInTray[id]);
    return;
  }
  if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y) > 8) drag.moved = true;
  if(!drag.moved) return;
  const size = $('board').getBoundingClientRect().width/8, ghost = $('drag'), {shape} = drag.piece;
  ghost.width = shape[0].length*size; ghost.height = shape.length*size; ghost.hidden = false;
  paintPiece(ghost,drag.piece,size);
  ghost.style.left = e.clientX-ghost.width/2+'px';
  ghost.style.top = e.clientY-ghost.height/2-(e.pointerType==='touch'?70:0)+'px';
  gameState.preview = cellAt(e,drag.piece);
});
window.addEventListener('pointerup', e => {
  if(!drag) return;
  const {id,piece,moved} = drag, spot = cellAt(e,piece);
  endDrag();
  if(!moved) selectPiece(id);
  else if(spot) placePiece(id,spot.row,spot.col);
});
window.addEventListener('pointercancel', endDrag);
$('board').addEventListener('pointerup', e => {
  const id = gameState.selectedPiece;
  if(drag || id===null || !gameState.piecesInTray[id]) return;
  const spot = cellAt({clientX:e.clientX, clientY:e.clientY},gameState.piecesInTray[id]);
  if(spot) placePiece(id,spot.row,spot.col);
});
