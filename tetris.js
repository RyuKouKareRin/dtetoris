// シンプルなテトリス実装（HTML Canvas用）

const canvas = document.getElementById('tetris');
const ctx = canvas.getContext('2d');
const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 30;

canvas.width = COLS * BLOCK_SIZE;
canvas.height = ROWS * BLOCK_SIZE;

const COLORS = [
  null,
  'cyan', 'blue', 'orange', 'yellow', 'green', 'purple', 'red'
];

const SHAPES = [
  [],
  [[1,1,1,1]], // I
  [[2,0,0],[2,2,2]], // J
  [[0,0,3],[3,3,3]], // L
  [[4,4],[4,4]], // O
  [[0,5,5],[5,5,0]], // S
  [[0,6,0],[6,6,6]], // T
  [[7,7,0],[0,7,7]]  // Z
];

function createMatrix(w, h) {
  const matrix = [];
  while (h--) matrix.push(new Array(w).fill(0));
  return matrix;
}

function drawCatFace(x, y, color) {
  // 顔
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x + BLOCK_SIZE/2, y + BLOCK_SIZE/2, BLOCK_SIZE/2 - 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'black';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 左耳
  ctx.beginPath();
  ctx.moveTo(x + BLOCK_SIZE*0.2, y + BLOCK_SIZE*0.2);
  ctx.lineTo(x + BLOCK_SIZE*0.05, y - BLOCK_SIZE*0.15);
  ctx.lineTo(x + BLOCK_SIZE*0.35, y + BLOCK_SIZE*0.05);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.stroke();

  // 右耳
  ctx.beginPath();
  ctx.moveTo(x + BLOCK_SIZE*0.8, y + BLOCK_SIZE*0.2);
  ctx.lineTo(x + BLOCK_SIZE*0.95, y - BLOCK_SIZE*0.15);
  ctx.lineTo(x + BLOCK_SIZE*0.65, y + BLOCK_SIZE*0.05);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.stroke();

  // 目
  ctx.beginPath();
  ctx.arc(x + BLOCK_SIZE*0.38, y + BLOCK_SIZE*0.55, BLOCK_SIZE*0.09, 0, Math.PI*2);
  ctx.arc(x + BLOCK_SIZE*0.62, y + BLOCK_SIZE*0.55, BLOCK_SIZE*0.09, 0, Math.PI*2);
  ctx.fillStyle = 'black';
  ctx.fill();

  // 口
  ctx.beginPath();
  ctx.arc(x + BLOCK_SIZE/2, y + BLOCK_SIZE*0.7, BLOCK_SIZE*0.13, 0, Math.PI, false);
  ctx.strokeStyle = 'black';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function drawMatrix(matrix, offset) {
  matrix.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value) {
        // 猫の顔で描画
        drawCatFace(
          (x + offset.x) * BLOCK_SIZE,
          (y + offset.y) * BLOCK_SIZE,
          COLORS[value]
        );
      }
    });
  });
}

function merge(matrix, piece) {
  piece.matrix.forEach((row, y) => {
    row.forEach((value, x) => {
      if (value) {
        matrix[y + piece.pos.y][x + piece.pos.x] = value;
      }
    });
  });
}

function collide(matrix, piece) {
  const m = piece.matrix;
  const o = piece.pos;
  for (let y = 0; y < m.length; ++y) {
    for (let x = 0; x < m[y].length; ++x) {
      if (m[y][x] &&
        (matrix[y + o.y] && matrix[y + o.y][x + o.x]) !== 0) {
        return true;
      }
    }
  }
  return false;
}

function rotate(matrix) {
  return matrix[0].map((_, i) => matrix.map(row => row[i])).reverse();
}

function playerReset() {
  const type = Math.floor(Math.random() * (SHAPES.length - 1)) + 1;
  player.matrix = SHAPES[type].map(row => row.slice());
  player.pos.y = 0;
  player.pos.x = Math.floor(COLS / 2) - Math.floor(player.matrix[0].length / 2);
  if (collide(field, player)) {
    field.forEach(row => row.fill(0));
    score = 0;
  }
}

function sweep() {
  outer: for (let y = field.length - 1; y >= 0; --y) {
    for (let x = 0; x < field[y].length; ++x) {
      if (!field[y][x]) continue outer;
    }
    field.splice(y, 1);
    field.unshift(new Array(COLS).fill(0));
    score += 10;
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawMatrix(field, {x:0, y:0});
  drawMatrix(player.matrix, player.pos);
  ctx.fillStyle = 'black';
  ctx.fillText(`Score: ${score}`, 10, 20);
}

function update() {
  dropCounter++;
  if (dropCounter > dropInterval) {
    player.pos.y++;
    if (collide(field, player)) {
      player.pos.y--;
      merge(field, player);
      sweep();
      playerReset();
    }
    dropCounter = 0;
  }
  draw();
  requestAnimationFrame(update);
}

document.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') {
    player.pos.x--;
    if (collide(field, player)) player.pos.x++;
  } else if (e.key === 'ArrowRight') {
    player.pos.x++;
    if (collide(field, player)) player.pos.x--;
  } else if (e.key === 'ArrowDown') {
    player.pos.y++;
    if (collide(field, player)) player.pos.y--;
  } else if (e.key === 'ArrowUp') {
    const old = player.matrix;
    player.matrix = rotate(player.matrix);
    if (collide(field, player)) player.matrix = old;
  }
});

const field = createMatrix(COLS, ROWS);
const player = {
  pos: {x:0, y:0},
  matrix: null
};
let score = 0;
let dropCounter = 0;
const dropInterval = 30;

playerReset();
update();

/*
【テトリスの始め方】
1. index.html を作成し、以下のように記述します:
   <canvas id="tetris"></canvas>
   <script src="tetris.js"></script>
2. index.html と tetris.js を同じフォルダに置きます。
3. index.html をブラウザで開くとテトリスが始まります。
4. 操作方法:
   - ← → ：左右移動
   - ↓   ：下に落とす
   - ↑   ：回転
   - スコアは画面左上に表示されます
*/
