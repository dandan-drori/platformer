export function deltaTimeCalculations(timestamp, lastTime, timeAccumulator, frameDuration) {
    let localLastTime = lastTime;
    let localTimeAccumulator = timeAccumulator;

    // 1. Calculate Delta Time (time since last frame)
    if (!timestamp) timestamp = 0;
    let deltaTime = timestamp - localLastTime;
    localLastTime = timestamp;

    // Cap massive lag spikes
    if (deltaTime > 50) deltaTime = frameDuration;

    // Add the time that just passed into our bank
    localTimeAccumulator += deltaTime;

    return {
        lastTime: localLastTime,
        timeAccumulator: localTimeAccumulator,
    }
}

export function drawFlippableSprite(ctx, img, { sx, sy, sw, sh, dx, dy, dw, dh }, isFlipped) {
    if (isFlipped) {
        ctx.save();
        // 1. Move the canvas origin to the exact center of where we want to draw
        ctx.translate(dx + dw / 2, dy + dh / 2);
        // 2. Flip the canvas horizontally
        ctx.scale(-1, 1);
        // 3. Draw the image offset by half its width and height (since 0,0 is now the center)
        ctx.drawImage(img, sx, sy, sw, sh, -dw / 2, -dh / 2, dw, dh);
        ctx.restore();
    } else {
        // Standard, un-flipped draw
        ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
    }
}