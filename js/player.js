
import { GAME_CONFIG } from "./config.js";

export function createPlayer(start) {

    return {
        x: start.x,
        y: start.y,
        w: GAME_CONFIG.playerSize,
        h: GAME_CONFIG.playerSize,
        speed: GAME_CONFIG.playerSpeed
    };

}

export function movePlayer(player, keys, delta = 1) {

    let dx = 0;
    let dy = 0;

    if (keys.ArrowLeft || keys.a || keys.A) dx--;
    if (keys.ArrowRight || keys.d || keys.D) dx++;

    if (keys.ArrowUp || keys.w || keys.W) dy--;
    if (keys.ArrowDown || keys.s || keys.S) dy++;

    if (dx && dy) {
        dx *= Math.SQRT1_2;
        dy *= Math.SQRT1_2;
    }

    player.x += dx * player.speed * delta;
    player.y += dy * player.speed * delta;

}
