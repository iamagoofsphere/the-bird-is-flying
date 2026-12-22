const player = document.querySelector("#player");
const scoreText = document.querySelector("#score")
const gravity = 1000;
const obstacles = [];
const obstacleIntervalRate = 2;
const jumpStrength = -450;
const obstacleCenterWindow = 400;
let obstacleInterval = obstacleIntervalRate;
let playerX = 50;
let playerY = window.innerHeight / 2 - player.offsetHeight;
let playerVy = jumpStrength;
let obstacleCenter = Math.random() * (window.innerHeight - 300) + 150;
let lastObstacleCenter = obstacleCenter;
let score = 0;
let lastFrame = 0

function createObstacle() {
    const obstacleGap = 200;

    const min = Math.max(obstacleGap / 2 + 10, lastObstacleCenter - 200);
    const max = Math.min(window.innerHeight - obstacleGap / 2 - 10, lastObstacleCenter + 200);
    obstacleCenter = Math.random() * (max - min) + min;
    lastObstacleCenter = obstacleCenter;

    const bottomObstacle = document.createElement("div");

    const gapTop = obstacleCenter - obstacleGap / 2;
    const gapBottom = obstacleCenter + obstacleGap / 2;

    bottomObstacle.classList.add("obstacle");
    bottomObstacle.x = document.documentElement.clientWidth;
    bottomObstacle.y = gapBottom;
    
    bottomObstacle.style.width = "100px";
    bottomObstacle.style.height = window.innerHeight - gapBottom + "px";

    bottomObstacle.style.left = bottomObstacle.x + "px"
    bottomObstacle.style.top = bottomObstacle.y + "px"

    document.body.appendChild(bottomObstacle);
    obstacles.push(bottomObstacle);

    const topObstacle = document.createElement("div");
    topObstacle.classList.add("obstacle");
    topObstacle.x = document.documentElement.clientWidth;
    topObstacle.y = 0;
    topObstacle.style.width = "100px";
    topObstacle.style.height = gapTop + "px";

    topObstacle.style.left = topObstacle.x + "px"
    topObstacle.style.top = topObstacle.y + "px"

    document.body.appendChild(topObstacle);
    obstacles.push(topObstacle);

    obstacleInterval = obstacleIntervalRate;
}

function getVertices(element, angle) {
    const rect = element.getBoundingClientRect();
    const width = element.offsetWidth;
    const height = element.offsetHeight;

    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const rad = angle * (Math.PI / 180);
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);

    const vertices = [
        { x: -width / 2, y: -height / 2 },
        { x: width / 2, y: -height / 2 },
        { x: width / 2, y: height / 2 },
        { x: -width / 2, y: height / 2 }
    ];

    return vertices.map(corner => ({
        x: centerX + corner.x * cos - corner.y * sin,
        y: centerY + corner.x * sin + corner.y * cos
    }));
}

function subtract(a, b) {
    return {
        x: a.x - b.x,
        y: a.y - b.y
    }
}

function perpendicular(v) {
    return {
        x: -v.y,
        y: v.x
    }
}

function dotProduct(a, b) {
    return a.x * b.x + a.y * b.y;
}

function projectPolygon(vertices, axis) {
    let min = Infinity;
    let max = -Infinity;
    
    for (const vertex of vertices) {
        const p = dotProduct(vertex, axis);

        min = Math.min(min, p);
        max = Math.max(max, p);
    }
    return { min, max };
}

function checkOverlap(verticesA, verticesB) {
    const polygons = [verticesA, verticesB];

    for (const polygon of polygons) {
        for (let i = 0; i < polygon.length; i++) {
            const p1 = polygon[i];
            const p2 = polygon[(i + 1) % polygon.length];

            const edge = subtract(p2, p1);
            const axis = perpendicular(edge);

            const projectionA = projectPolygon(verticesA, axis);
            const projectionB = projectPolygon(verticesB, axis);

            if (projectionA.max < projectionB.min || projectionB.max < projectionA.min) {
                return false;
            }
        }
    }
    return true;
}

function playerUpdate(dt) {
    console.log(playerY, playerVy)
    playerVy += gravity * dt
    playerY += playerVy * dt
}

function CheckBounds() {
    if (playerY > window.innerHeight - player.offsetHeight) {
        return true
    }
    if (playerY < 0) {
        playerY = window.innerHeight / 2 - player.offsetHeight;
        return true
    }
    return false
}

function gameOver() {
    obstacleInterval = obstacleIntervalRate;
    playerX = 50;
    playerY = window.innerHeight / 2 - player.offsetHeight;
    playerVy = jumpStrength;
    obstacleCenter = Math.random() * (window.innerHeight - 300) + 150;
    lastObstacleCenter = obstacleCenter;
    score = 0;
    scoreText.textContent = "Score: " + score
    obstacles.forEach(obstacle => obstacle.remove());
    obstacles.length = 0;
}

document.addEventListener("keydown", (event) => {
    if (event.code === "Space" || event.code === "ArrowUp") {
        playerVy = jumpStrength;
    }
});

document.addEventListener("pointerdown", () => {
    playerVy = jumpStrength;
})

function animate(timestamp) {
    let deltaTime = (timestamp - lastFrame) / 1000
    lastFrame = timestamp

    if (isNaN(deltaTime)) {
        deltaTime = 0.05
    }

    console.log(deltaTime)

    obstacleInterval -= deltaTime;
    if (obstacleInterval <= 0) {
        createObstacle();
    }

    for (let i = obstacles.length - 1; i >= 0; i--) {
        const obstacle = obstacles[i]

        obstacle.x -= 150 * deltaTime;
        obstacle.style.left = obstacle.x + "px"

        if (obstacle.x < -50 - obstacle.offsetWidth) {
            obstacle.remove();
            obstacles.splice(i, 1);
        }
    }

    if (obstacles.length > 0) {
        if (obstacles[0].x <= 0 && !(obstacles[0].x <= 0 - 150 * deltaTime)) {
            score += 1;
            scoreText.textContent = "Score: " + score
        }
    }   

    playerUpdate(deltaTime);
    if (CheckBounds()) {
        gameOver()
    };
    player.style.top = playerY + "px";
    player.style.left = playerX + "px";
    player.style.transform = `rotate(${playerVy / 25}deg)`;

    for (const obstacle of obstacles.slice(0,2)) {
        const obstacleVertices = getVertices(obstacle, 0);
        const playerVertices = getVertices(player, playerVy * 3);

        if (checkOverlap(playerVertices, obstacleVertices)) {
            gameOver();
        }
    }

    requestAnimationFrame(animate);
}

animate();

