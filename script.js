let labeledFaceDescriptors = []; // Store embeddings
let faceMatcher;
const maxDescriptorDistance = 0.6;

async function startVideo() {
  const video = document.getElementById('video');
  const stream = await navigator.mediaDevices.getUserMedia({ video: true });
  video.srcObject = stream;
}

// Load face-api models
async function loadModels() {
  await faceapi.nets.tinyFaceDetector.loadFromUri('/models');
  await faceapi.nets.faceRecognitionNet.loadFromUri('/models');
  await faceapi.nets.faceLandmark68Net.loadFromUri('/models');
}

async function captureFace(name) {
  const video = document.getElementById('video');
  const detection = await faceapi.detectSingleFace(video, new faceapi.TinyFaceDetectorOptions()).withFaceLandmarks().withFaceDescriptor();

  if (!detection) {
    alert('No face detected!');
    return;
  }

  const descriptor = detection.descriptor;
  labeledFaceDescriptors.push(new faceapi.LabeledFaceDescriptors(name, [descriptor]));
  faceMatcher = new faceapi.FaceMatcher(labeledFaceDescriptors, maxDescriptorDistance);
  document.getElementById('result').innerText = `${name} registered successfully!`;
}

async function recognizeFace() {
  const video = document.getElementById('video');
  const detection = await faceapi.detectSingleFace(video, new faceapi.TinyFaceDetectorOptions()).withFaceLandmarks().withFaceDescriptor();

  if (!detection) {
    document.getElementById('result').innerText = 'No face detected!';
    return;
  }

  const bestMatch = faceMatcher.findBestMatch(detection.descriptor);
  document.getElementById('result').innerText = bestMatch.toString();
}

// Event listeners
document.getElementById('registerBtn').addEventListener('click', () => {
  const name = document.getElementById('personName').value;
  if (!name) return alert('Enter a name first!');
  captureFace(name);
});

document.getElementById('recognizeBtn').addEventListener('click', recognizeFace);

// Initialize
loadModels().then(startVideo);
