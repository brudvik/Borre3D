/**
 * @file Nothing blocks the roads. The road masks are compared with the list of obstacles.
 */
export default async function ({ pilot, check }) {
  // Known obstacles: parked cars, gate posts and signs, and everything on the paved square at the town hall.
  // Cars on the move are where they should be, and do not count.
  const isTraffic = (x, y) => pilot.cars.some((car) => car.active && Math.hypot(car.x - x, car.y - y) < 4);
  // In the park, the stones of the pier and the breakwater lie south of y = -390.
  for (const [mask, terrain, allowed, south] of [
    ['roadMaskNear', DATA.scene.nearTerrain, 30, -Infinity],
    ['roadMaskPark', DATA.scene.parkTerrain, 1, -390],
  ]) {
    const image = new Image();
    image.src = DATA.images[mask];
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0);
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    const width = (terrain.nx - 1) * terrain.d;
    const depth = (terrain.ny - 1) * terrain.d;
    const blocked = [];
    let count = 0;
    for (let row = 0; row < canvas.height; row += 3)
      for (let column = 0; column < canvas.width; column += 3) {
        const i = (row * canvas.width + column) * 4;
        // red is gravel and green is asphalt; .5 is the edge of the road
        if (Math.max(pixels[i], pixels[i + 1]) / 255 < 0.66) continue;
        count++;
        const x = terrain.x0 + ((column + 0.5) / canvas.width) * width;
        const y = terrain.y0 - ((row + 0.5) / canvas.height) * depth;
        if (y < south || isTraffic(x, y)) continue;
        if (!pilot.isFree(x, y) && !blocked.some(([a, b]) => Math.hypot(a - x, b - y) < 3))
          blocked.push([x, y]);
      }
    check(`${mask} covers roads`, count > 1000, count);
    check(
      `${mask} is clear`,
      blocked.length <= allowed,
      blocked.map((p) => p.map(Math.round).join(',')).join(' '),
    );
  }
}
