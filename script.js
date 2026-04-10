const TILE_SIZE = 3600;

const fileInput = document.getElementById('fileInput');
const densityInput = document.getElementById('density');
const densityValue = document.getElementById('densityValue');
const scaleInput = document.getElementById('scale');
const scaleValue = document.getElementById('scaleValue');
const generateBtn = document.getElementById('generateBtn');
const downloadBtn = document.getElementById('downloadBtn');
const previewCanvas = document.getElementById('previewCanvas');
const previewCtx = previewCanvas.getContext('2d');

const tileCanvas = document.createElement('canvas');
tileCanvas.width = TILE_SIZE;
tileCanvas.height = TILE_SIZE;
const tileCtx = tileCanvas.getContext('2d');

let clipartImage = null;
let exportReady = false;

const drawCheckerBackground = () => {
  const size = 30;
  for (let y = 0; y < previewCanvas.height; y += size) {
    for (let x = 0; x < previewCanvas.width; x += size) {
      const isDark = (x / size + y / size) % 2 === 0;
      previewCtx.fillStyle = isDark ? '#e9edf6' : '#f8faff';
      previewCtx.fillRect(x, y, size, size);
    }
  }
};

const syncLabels = () => {
  densityValue.textContent = densityInput.value;
  scaleValue.textContent = `${scaleInput.value}%`;
};

const fileToImage = (file) =>
  new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => reject(new Error('Could not read image. Please use another file.'));
    img.src = url;
  });

const drawWrappedImage = (ctx, img, x, y, w, h) => {
  const offsets = [
    [0, 0],
    [TILE_SIZE, 0],
    [-TILE_SIZE, 0],
    [0, TILE_SIZE],
    [0, -TILE_SIZE],
    [TILE_SIZE, TILE_SIZE],
    [TILE_SIZE, -TILE_SIZE],
    [-TILE_SIZE, TILE_SIZE],
    [-TILE_SIZE, -TILE_SIZE],
  ];

  for (const [dx, dy] of offsets) {
    ctx.drawImage(img, x + dx, y + dy, w, h);
  }
};

const generatePattern = () => {
  if (!clipartImage) return;

  const density = Number(densityInput.value);
  const baseScale = Number(scaleInput.value) / 100;
  const minDimension = Math.min(clipartImage.width, clipartImage.height);

  tileCtx.clearRect(0, 0, TILE_SIZE, TILE_SIZE);

  const itemCount = density * 3;

  for (let i = 0; i < itemCount; i += 1) {
    const scaleJitter = 0.65 + Math.random() * 0.9;
    const appliedScale = baseScale * scaleJitter;
    const width = (clipartImage.width / minDimension) * 220 * appliedScale;
    const height = (clipartImage.height / minDimension) * 220 * appliedScale;

    const x = Math.random() * TILE_SIZE;
    const y = Math.random() * TILE_SIZE;
    const rotation = (Math.random() - 0.5) * Math.PI * 0.8;

    const temp = document.createElement('canvas');
    temp.width = Math.ceil(width * 1.8);
    temp.height = Math.ceil(height * 1.8);
    const tctx = temp.getContext('2d');
    tctx.translate(temp.width / 2, temp.height / 2);
    tctx.rotate(rotation);
    tctx.drawImage(clipartImage, -width / 2, -height / 2, width, height);

    drawWrappedImage(tileCtx, temp, x - temp.width / 2, y - temp.height / 2, temp.width, temp.height);
  }

  drawCheckerBackground();

  const pattern = previewCtx.createPattern(tileCanvas, 'repeat');
  previewCtx.fillStyle = pattern;
  previewCtx.fillRect(0, 0, previewCanvas.width, previewCanvas.height);

  exportReady = true;
  downloadBtn.disabled = false;
};

const downloadPattern = () => {
  if (!exportReady) return;
  const link = document.createElement('a');
  link.download = 'seamless-pattern-12x12in-300dpi.png';
  link.href = tileCanvas.toDataURL('image/png');
  link.click();
};

fileInput.addEventListener('change', async (event) => {
  const [file] = event.target.files;
  if (!file) return;

  try {
    clipartImage = await fileToImage(file);
    generateBtn.disabled = false;
    exportReady = false;
    downloadBtn.disabled = true;
    drawCheckerBackground();
  } catch (error) {
    alert(error.message);
  }
});

densityInput.addEventListener('input', syncLabels);
scaleInput.addEventListener('input', syncLabels);
generateBtn.addEventListener('click', generatePattern);
downloadBtn.addEventListener('click', downloadPattern);

syncLabels();
drawCheckerBackground();
