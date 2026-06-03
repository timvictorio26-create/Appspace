// "View in your space" AR handoff using Google <model-viewer>.
// Accepts the same params as viewer.html:
//   ?file=<url>&name=<name>   — shared model hosted on GitHub Pages
//   ?id=<uuid>                — local model stored in IndexedDB on this device
// model-viewer drives native AR: WebXR (Chrome/Android), Scene Viewer
// (Android) and Quick Look (iOS, when a USDZ is available).
import { getModel } from './db.js';

const mv = document.getElementById('mv');
const titleEl = document.getElementById('ar-place-title');
const hintEl = document.getElementById('ar-place-hint');
const errorEl = document.getElementById('ar-place-error');
const progressBar = document.getElementById('ar-progress');
const progressFill = progressBar ? progressBar.querySelector('.ar-progress-fill') : null;

const params = new URLSearchParams(window.location.search);
const modelId = params.get('id');
const modelFile = params.get('file');
const modelName = params.get('name');

const MIME = {
  glb: 'model/gltf-binary',
  gltf: 'model/gltf+json',
  obj: 'text/plain',
  stl: 'application/octet-stream'
};

function showError(msg) {
  errorEl.textContent = msg;
  errorEl.classList.remove('hidden');
  hintEl.classList.add('hidden');
}

function setTitle(name) {
  titleEl.textContent = name || 'Model';
  document.title = `ARViewer - ${name || 'Model'}`;
}

async function init() {
  // Shared model — point model-viewer straight at the hosted file.
  if (modelFile) {
    const ext = modelFile.split('.').pop().toLowerCase();
    if (ext !== 'glb' && ext !== 'gltf') {
      showError('AR placement supports GLB/GLTF models. Open this one in the 3D viewer instead.');
      setTitle(modelName);
      return;
    }
    setTitle(modelName);
    mv.src = modelFile;
    return;
  }

  // Local model — pull the bytes out of IndexedDB and hand model-viewer a blob URL.
  if (modelId) {
    try {
      const model = await getModel(modelId);
      if (!model) {
        showError('Model not found on this device. It may have been saved on another phone — open the shared QR link instead.');
        return;
      }
      setTitle(model.name);
      if (model.fileExt !== 'glb' && model.fileExt !== 'gltf') {
        showError('AR placement supports GLB/GLTF models. Open this one in the 3D viewer instead.');
        return;
      }
      const blob = new Blob([model.fileData], { type: MIME[model.fileExt] || 'application/octet-stream' });
      mv.src = URL.createObjectURL(blob);
    } catch (err) {
      showError('Failed to load model from this device.');
    }
    return;
  }

  showError('No model specified.');
  setTitle('No model');
}

mv.addEventListener('progress', (e) => {
  const pct = Math.round((e.detail.totalProgress || 0) * 100);
  if (progressFill) progressFill.style.width = pct + '%';
  if (progressBar && e.detail.totalProgress === 1) progressBar.classList.add('hide');
});

mv.addEventListener('error', () => {
  showError('Could not load this 3D model. It may still be deploying — try again in a minute.');
});

mv.addEventListener('ar-status', (e) => {
  if (e.detail.status === 'failed') {
    showError('AR is not available on this device/browser. You can still rotate and inspect the model here.');
  } else if (e.detail.status === 'session-started') {
    hintEl.classList.add('hidden');
  }
});

init();
