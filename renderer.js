// Canvas drawing for the board and tray
const $ = id => document.getElementById(id);
function block(ctx,x,y,size,color,alpha=1){
  ctx.save(); ctx.globalAlpha = alpha;
  const box = (dy,h,fill) => { ctx.fillStyle=fill; ctx.beginPath(); ctx.roundRect(x+2,y+2+dy,size-4,h,size*.18); ctx.fill(); };
  box(0,size-4,color); box(size*.72,size*.28-4,'#00000022'); box(size*.06,size*.18,'#ffffff55');
  ctx.restore();
}
function drawBoard(){
  const ctx = $('board').getContext('2d'), s = 60, {board,preview,flash} = gameState;
  ctx.clearRect(0,0,480,480);
  board.forEach((line,r) => line.forEach((v,c) => { block(ctx,c*s,r*s,s,'#E7EBF0'); if(v) block(ctx,c*s,r*s,s,v); }));
  if(preview){
    const {piece,row,col} = preview, ok = canPlacePiece(board,piece,row,col);
    if(ok){ // highlight lines that would clear
      const test = board.map(l => [...l]);
      cellsOf(piece).forEach(([r,c]) => test[row+r][col+c] = 1);
      const lines = findCompletedLines(test);
      ctx.fillStyle = '#FFC85788';
      lines.rows.forEach(r => ctx.fillRect(0,r*s,480,s));
      lines.cols.forEach(c => ctx.fillRect(c*s,0,s,480));
    }
    cellsOf(piece).forEach(([r,c]) => block(ctx,(col+c)*s,(row+r)*s,s,ok ? piece.color : '#b5484b',.5));
  }
  if(flash){
    const t = (performance.now()-flash.start)/350;
    ctx.save(); ctx.globalAlpha = Math.max(0,1-t); ctx.fillStyle = '#FFC857';
    ctx.shadowColor = '#FFC857'; ctx.shadowBlur = 30;
    flash.rows.forEach(r => ctx.fillRect(0,r*s+t*25,480,Math.max(0,s-t*50)));
    flash.cols.forEach(c => ctx.fillRect(c*s+t*25,0,Math.max(0,s-t*50),480));
    ctx.restore();
  }
}
function paintPiece(canvas,piece,size){
  const ctx = canvas.getContext('2d'), {shape,color} = piece;
  const ox = (canvas.width-shape[0].length*size)/2, oy = (canvas.height-shape.length*size)/2;
  cellsOf(piece).forEach(([r,c]) => block(ctx,ox+c*size,oy+r*size,size,color));
}
function drawPieces(){
  $('tray').innerHTML = '';
  gameState.piecesInTray.forEach((piece,i) => {
    const el = document.createElement('canvas');
    el.width = el.height = 120; el.dataset.id = i; el.tabIndex = 0;
    el.setAttribute('aria-label','Block piece '+(i+1));
    if(piece) paintPiece(el,piece,32); else el.className = 'used';
    if(gameState.selectedPiece === i) el.className = 'selected';
    $('tray').appendChild(el);
  });
}
