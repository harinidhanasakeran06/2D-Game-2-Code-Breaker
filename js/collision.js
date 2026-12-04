
export function overlaps(a, b) {

    return (
        a.x < b.x + b.w &&
        a.x + a.w > b.x &&
        a.y < b.y + b.h &&
        a.y + a.h > b.y
    );

}

export function clampPlayer(player, width, height) {

    player.x = Math.max(
        18,
        Math.min(width - 18 - player.w, player.x)
    );

    player.y = Math.max(
        18,
        Math.min(height - 18 - player.h, player.y)
    );

}

export function resolveWalls(player, walls, oldX, oldY) {

    for (const wall of walls) {

        if (overlaps(player, wall)) {

            if (Math.abs(player.x - oldX) > Math.abs(player.y - oldY)) {
                player.x = oldX;
            } else {
                player.y = oldY;
            }

        }

    }

}
