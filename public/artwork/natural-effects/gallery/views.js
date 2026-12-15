// What lies behind the glass or under the water: generated stand-ins, and one painting. Replace them with photos.

/** A night street, for fogged glass. */
export function street() {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = 1600; c.height = 1000;
  const sky = g.createLinearGradient(0, 0, 0, 640);
  sky.addColorStop(0, '#0b1430'); sky.addColorStop(1, '#4a3550');
  g.fillStyle = sky; g.fillRect(0, 0, 1600, 640);
  let n = 7;
  const rand = () => (n = (n * 16807) % 2147483647) / 2147483647;
  const lamps = ['#ffcf7a', '#ffe3b0', '#ffb45c', '#a9cdf0'];
  for (let x = 0; x < 1600;) {
    const width = 90 + rand() * 110, top = 90 + rand() * 250 + 190 * (1 - Math.abs(x - 800) / 800);
    g.fillStyle = '#131722'; g.fillRect(x, top, width - 6, 640 - top);
    for (let y = top + 18; y < 590; y += 34) for (let k = x + 12; k < x + width - 26; k += 26) {
      if (rand() < 0.6) continue;
      g.fillStyle = lamps[Math.floor(rand() * 4)]; g.fillRect(k, y, 14, 20);
    }
    x += width;
  }
  g.fillStyle = '#0d1017'; g.fillRect(0, 640, 1600, 360);
  const lights = [[180, 600, '#ff4f7b'], [430, 590, '#ffcf7a'], [700, 610, '#59d3ff'], [960, 600, '#ffe3b0'], [1210, 590, '#ff8d5c'], [1440, 605, '#c28bff']];
  for (const [x, y, colour] of lights) {
    g.fillStyle = colour;
    g.beginPath(); g.arc(x, y, 30, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < 16; i++) { // broken reflections on wet road
      g.globalAlpha = 0.6 * (1 - i / 16);
      g.fillRect(x - 26 + rand() * 16, 660 + i * 20, 24 + rand() * 24, 9);
    }
    g.globalAlpha = 1;
  }
  return c;
}

/** A tiled pool floor, for water. */
export function tiles() {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = 1600; c.height = 1600;
  g.fillStyle = '#4f97ae'; g.fillRect(0, 0, 1600, 1600);
  let n = 11;
  const rand = () => (n = (n * 16807) % 2147483647) / 2147483647;
  for (let y = 0; y < 1600; y += 80) for (let x = 0; x < 1600; x += 80) {
    g.fillStyle = `hsl(${193 + rand() * 8} ${48 + rand() * 12}% ${66 + rand() * 9}%)`;
    g.beginPath(); g.roundRect(x + 2.5, y + 2.5, 75, 75, 5); g.fill();
  }
  return c;
}

/** A winter morning over a mountain range, for fogged glass by day. */
export function mountains() {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = 1600; c.height = 1000;
  const sky = g.createLinearGradient(0, 0, 0, 620);
  sky.addColorStop(0, '#7fa9cc'); sky.addColorStop(1, '#f3dfc6');
  g.fillStyle = sky; g.fillRect(0, 0, 1600, 1000);
  const ridge = (base, height, seed, color) => {
    g.fillStyle = color; g.beginPath(); g.moveTo(0, 1000);
    for (let x = 0; x <= 1600; x += 8) {
      const y = Math.abs(Math.sin(x * 0.0031 + seed)) * 0.6 + Math.abs(Math.sin(x * 0.0083 + seed * 2)) * 0.28 + Math.abs(Math.sin(x * 0.021 + seed * 3)) * 0.12;
      g.lineTo(x, base - y * height);
    }
    g.lineTo(1600, 1000); g.fill();
  };
  ridge(600, 330, 1.1, '#a9bccb'); ridge(660, 270, 2.6, '#6f8ba1'); ridge(740, 180, 4.2, '#3f5a6b');
  g.fillStyle = '#e9eef0'; g.fillRect(0, 740, 1600, 260);
  let n = 5;
  const rand = () => (n = (n * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 70; i++) { // dark firs along the snow
    const x = rand() * 1600, size = 40 + rand() * 80, y = 745 + rand() * 60;
    g.fillStyle = rand() < 0.5 ? '#23393a' : '#2e4a45';
    g.beginPath(); g.moveTo(x, y - size); g.lineTo(x + size * 0.26, y); g.lineTo(x - size * 0.26, y); g.fill();
  }
  return c;
}

/** Claude Monet, Water Lilies (public domain), for the water floor. Loads once, starting now. */
let lilies;
export function waterLilies() {
  if (!lilies) {
    const img = new Image();
    img.src = new URL('./water-lilies.jpg', import.meta.url).href;
    lilies = img.decode().then(() => img);
    lilies.image = img;
  }
  return lilies;
}
waterLilies();
