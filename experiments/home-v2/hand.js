// A hand before the camera, as a pointer. MediaPipe's hand landmarker runs in the page: the video is read here,
// frame by frame, and never leaves the device (the library and its model are fetched once from their CDNs).
// startHand(video, onHand) asks for the camera, then calls onHand about thirty times a second with
//   { seen, x, y, pinch, size }  — x, y: where the palm is on the screen (mirrored, as in a mirror);
//   pinch: thumb and forefinger are together; size: how big the hand is in the picture (it grows as it comes nearer).
// It resolves to a function that stops the camera.
const VERSION = '0.10.14';
const LIB = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VERSION}`;
const MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

export async function startHand(video, onHand) {
  const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 640, height: 480 }, audio: false });
  let stopped = false, raf = 0, landmarker = null;
  const stop = () => { stopped = true; cancelAnimationFrame(raf); stream.getTracks().forEach(t => t.stop()); video.srcObject = null; landmarker?.close?.(); onHand({ seen: false }); };
  // nothing here may hang: a library or a model that does not arrive within its time counts as a failure, and the camera is let go
  const within = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timed out')), ms))]);
  try {
    video.srcObject = stream; video.muted = true; video.playsInline = true; await video.play();
    const { FilesetResolver, HandLandmarker } = await within(import(/* @vite-ignore */ `${LIB}/vision_bundle.mjs`), 15000);
    const files = await within(FilesetResolver.forVisionTasks(`${LIB}/wasm`), 15000);
    landmarker = await within(HandLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: MODEL, delegate: 'GPU' }, runningMode: 'VIDEO', numHands: 1 }), 25000);
  } catch (e) { stop(); throw e; }

  const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), unit = v => Math.min(1, Math.max(0, v));
  let sx = 0, sy = 0, ss = 0, had = false, pinch = false, lastT = -1, tick = 0;
  const loop = () => {
    if (stopped) return;
    raf = requestAnimationFrame(loop);
    if (++tick % 2 || video.readyState < 2 || video.currentTime === lastT) return;   // every other frame is plenty, and leaves time for the page
    lastT = video.currentTime;
    let hand = null;
    try { hand = landmarker.detectForVideo(video, performance.now()).landmarks?.[0] || null; } catch { return; }
    if (!hand) { if (had) { had = false; pinch = false; onHand({ seen: false }); } return; }
    // the palm: between the wrist and the knuckles. The middle 70% of the picture reaches the whole screen, so no stretching for the corners.
    const px = (hand[0].x + hand[5].x + hand[17].x) / 3, py = (hand[0].y + hand[5].y + hand[17].y) / 3;
    const x = unit(((1 - px) - 0.15) / 0.7) * innerWidth, y = unit((py - 0.15) / 0.7) * innerHeight, size = d(hand[0], hand[9]);
    const k = had ? 0.45 : 1;   // a little smoothing: a hand is never quite still
    sx += (x - sx) * k; sy += (y - sy) * k; ss += (size - ss) * (had ? 0.3 : 1); had = true;
    const gap = d(hand[4], hand[8]) / Math.max(size, 1e-4);   // thumb tip to forefinger tip, against the size of the hand
    if (!pinch && gap < 0.32) pinch = true; else if (pinch && gap > 0.5) pinch = false;   // two thresholds, so it does not flicker at the edge
    onHand({ seen: true, x: sx, y: sy, pinch, size: ss });
  };
  loop();
  return stop;
}
