// ゲームの設定
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// ゲーム状態
let gameState = 'ready'; // ready, playing, paused, gameOver
let score = 0;
let lives = 3;
let level = 1;
let animationId;

// プレイヤー
const player = {
    x: canvas.width / 2 - 25,
    y: canvas.height - 60,
    width: 50,
    height: 30,
    speed: 5,
    color: '#00ff00'
};

// キー入力
const keys = {
    left: false,
    right: false,
    space: false
};

// 弾丸
let bullets = [];
const bulletSpeed = 7;
const bulletWidth = 4;
const bulletHeight = 15;

// 敵
let invaders = [];
const invaderRows = 4;
const invaderCols = 8;
const invaderWidth = 40;
const invaderHeight = 30;
const invaderPadding = 15;
const invaderOffsetTop = 50;
const invaderOffsetLeft = 80;
let invaderSpeed = 1;
let invaderDirection = 1;
let invaderDropDistance = 20;

// 敵の弾丸
let enemyBullets = [];
const enemyBulletSpeed = 3;

// イベントリスナー
document.addEventListener('keydown', keyDownHandler);
document.addEventListener('keyup', keyUpHandler);
document.getElementById('startButton').addEventListener('click', startGame);
document.getElementById('restartButton').addEventListener('click', restartGame);

function keyDownHandler(e) {
    if (e.key === 'ArrowLeft') {
        keys.left = true;
    } else if (e.key === 'ArrowRight') {
        keys.right = true;
    } else if (e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        keys.space = true;
        shoot();
    }
}

function keyUpHandler(e) {
    if (e.key === 'ArrowLeft') {
        keys.left = false;
    } else if (e.key === 'ArrowRight') {
        keys.right = false;
    } else if (e.key === ' ' || e.key === 'Spacebar') {
        keys.space = false;
    }
}

function startGame() {
    gameState = 'playing';
    document.getElementById('startButton').style.display = 'none';
    document.getElementById('restartButton').style.display = 'none';
    document.getElementById('gameOver').style.display = 'none';
    createInvaders();
    gameLoop();
}

function restartGame() {
    score = 0;
    lives = 3;
    level = 1;
    invaderSpeed = 1;
    bullets = [];
    enemyBullets = [];
    player.x = canvas.width / 2 - 25;
    updateUI();
    startGame();
}

function createInvaders() {
    invaders = [];
    for (let row = 0; row < invaderRows; row++) {
        for (let col = 0; col < invaderCols; col++) {
            invaders.push({
                x: invaderOffsetLeft + col * (invaderWidth + invaderPadding),
                y: invaderOffsetTop + row * (invaderHeight + invaderPadding),
                width: invaderWidth,
                height: invaderHeight,
                alive: true,
                color: row % 2 === 0 ? '#ff0000' : '#ff00ff'
            });
        }
    }
}

function shoot() {
    if (gameState === 'playing') {
        bullets.push({
            x: player.x + player.width / 2 - bulletWidth / 2,
            y: player.y,
            width: bulletWidth,
            height: bulletHeight
        });
    }
}

function enemyShoot() {
    if (gameState !== 'playing') return;

    // ランダムに敵が弾を撃つ
    const aliveInvaders = invaders.filter(inv => inv.alive);
    if (aliveInvaders.length > 0 && Math.random() < 0.02) {
        const shooter = aliveInvaders[Math.floor(Math.random() * aliveInvaders.length)];
        enemyBullets.push({
            x: shooter.x + shooter.width / 2,
            y: shooter.y + shooter.height,
            width: 4,
            height: 10
        });
    }
}

function updatePlayer() {
    if (keys.left && player.x > 0) {
        player.x -= player.speed;
    }
    if (keys.right && player.x < canvas.width - player.width) {
        player.x += player.speed;
    }
}

function updateBullets() {
    // プレイヤーの弾丸を更新
    bullets = bullets.filter(bullet => {
        bullet.y -= bulletSpeed;
        return bullet.y > 0;
    });

    // 敵の弾丸を更新
    enemyBullets = enemyBullets.filter(bullet => {
        bullet.y += enemyBulletSpeed;
        return bullet.y < canvas.height;
    });
}

function updateInvaders() {
    let shouldDrop = false;

    // 敵の移動
    invaders.forEach(invader => {
        if (invader.alive) {
            invader.x += invaderSpeed * invaderDirection;

            // 端に到達したかチェック
            if (invader.x <= 0 || invader.x + invader.width >= canvas.width) {
                shouldDrop = true;
            }
        }
    });

    // 端に到達したら下に移動して方向転換
    if (shouldDrop) {
        invaderDirection *= -1;
        invaders.forEach(invader => {
            if (invader.alive) {
                invader.y += invaderDropDistance;

                // 敵が下まで来たらゲームオーバー
                if (invader.y + invader.height >= player.y) {
                    gameOver();
                }
            }
        });
    }
}

function checkCollisions() {
    // 弾丸と敵の衝突
    bullets.forEach((bullet, bulletIndex) => {
        invaders.forEach((invader, invaderIndex) => {
            if (invader.alive &&
                bullet.x < invader.x + invader.width &&
                bullet.x + bullet.width > invader.x &&
                bullet.y < invader.y + invader.height &&
                bullet.y + bullet.height > invader.y) {

                invader.alive = false;
                bullets.splice(bulletIndex, 1);
                score += 10;
                updateUI();

                // すべての敵を倒したら次のレベル
                if (invaders.every(inv => !inv.alive)) {
                    nextLevel();
                }
            }
        });
    });

    // 敵の弾丸とプレイヤーの衝突
    enemyBullets.forEach((bullet, bulletIndex) => {
        if (bullet.x < player.x + player.width &&
            bullet.x + bullet.width > player.x &&
            bullet.y < player.y + player.height &&
            bullet.y + bullet.height > player.y) {

            enemyBullets.splice(bulletIndex, 1);
            lives--;
            updateUI();

            if (lives <= 0) {
                gameOver();
            }
        }
    });
}

function nextLevel() {
    level++;
    invaderSpeed += 0.5;
    updateUI();
    createInvaders();
    bullets = [];
    enemyBullets = [];
}

function gameOver() {
    gameState = 'gameOver';
    document.getElementById('finalScore').textContent = score;
    document.getElementById('gameOver').style.display = 'block';
    document.getElementById('restartButton').style.display = 'inline-block';
    cancelAnimationFrame(animationId);
}

function updateUI() {
    document.getElementById('score').textContent = score;
    document.getElementById('lives').textContent = lives;
    document.getElementById('level').textContent = level;
}

function drawPlayer() {
    ctx.fillStyle = player.color;
    ctx.beginPath();
    ctx.moveTo(player.x + player.width / 2, player.y);
    ctx.lineTo(player.x, player.y + player.height);
    ctx.lineTo(player.x + player.width, player.y + player.height);
    ctx.closePath();
    ctx.fill();
}

function drawBullets() {
    ctx.fillStyle = '#ffff00';
    bullets.forEach(bullet => {
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    });

    ctx.fillStyle = '#ff0000';
    enemyBullets.forEach(bullet => {
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    });
}

function drawInvaders() {
    invaders.forEach(invader => {
        if (invader.alive) {
            ctx.fillStyle = invader.color;
            ctx.fillRect(invader.x, invader.y, invader.width, invader.height);

            // 目を描画
            ctx.fillStyle = '#000000';
            ctx.fillRect(invader.x + 10, invader.y + 8, 8, 8);
            ctx.fillRect(invader.x + 22, invader.y + 8, 8, 8);
        }
    });
}

function draw() {
    // 背景をクリア
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 星を描画
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 50; i++) {
        const x = (i * 123) % canvas.width;
        const y = (i * 456) % canvas.height;
        ctx.fillRect(x, y, 2, 2);
    }

    drawPlayer();
    drawBullets();
    drawInvaders();
}

function gameLoop() {
    if (gameState === 'playing') {
        updatePlayer();
        updateBullets();
        updateInvaders();
        checkCollisions();
        enemyShoot();
        draw();
        animationId = requestAnimationFrame(gameLoop);
    }
}

// 初期描画
draw();
