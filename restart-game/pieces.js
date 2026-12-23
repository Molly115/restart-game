// Shapes (no rotation, so each direction is its own piece)
const SHAPES = [
  [[1]], [[1,1]], [[1],[1]], [[1,1,1]], [[1],[1],[1]], [[1,1],[1,1]],
  [[1,0],[1,0],[1,1]], [[0,1],[0,1],[1,1]], [[1,1,1],[0,1,0]], [[0,1,0],[1,1,1]],
  [[1,1,0],[0,1,1]], [[0,1,1],[1,1,0]]
];
const COLORS = ['#3977F6','#FF6B61','#8B6CF6','#36C9A5','#FFC857'];
const pick = list => list[Math.floor(Math.random()*list.length)];
function newTray(board){
  const make = shape => ({shape, color:pick(COLORS)});
  const tray = [make(pick(SHAPES)), make(pick(SHAPES)), make(pick(SHAPES))];
  // controlled randomness: at least one piece of a new tray always fits
  if(!tray.some(p => fitsAnywhere(board,p))){
    const ok = SHAPES.filter(s => fitsAnywhere(board,{shape:s}));
    if(ok.length) tray[0] = make(pick(ok));
  }
  return tray;
}
