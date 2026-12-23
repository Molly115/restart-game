// Pure board logic: 0 = empty, otherwise the block colour
const emptyBoard = () => Array.from({length:ROWS}, () => Array(COLS).fill(0));
const cellsOf = piece => piece.shape.flatMap((line,r) => line.map((v,c) => v ? [r,c] : null).filter(Boolean));
function canPlacePiece(board, piece, row, col){
  return cellsOf(piece).every(([r,c]) =>
    row+r >= 0 && row+r < ROWS && col+c >= 0 && col+c < COLS && !board[row+r][col+c]);
}
function fitsAnywhere(board, piece){
  return board.some((line,r) => line.some((v,c) => canPlacePiece(board,piece,r,c)));
}
function findCompletedLines(board){
  const rows = [], cols = [];
  for(let i=0;i<ROWS;i++){
    if(board[i].every(Boolean)) rows.push(i);
    if(board.every(line => line[i])) cols.push(i);
  }
  return {rows, cols};
}
// Crossing cells are simply emptied once; each line is counted once
function removeLines(board, {rows,cols}){
  rows.forEach(r => board[r].fill(0));
  cols.forEach(c => board.forEach(line => line[c] = 0));
}
function calculateEnergy(piece, lines){
  return cellsOf(piece).length + lines*10 + Math.max(0,lines-1)*5;
}
