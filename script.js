let labeledFaceDescriptors = []; // Store embeddings
let faceMatcher;
const maxDescriptorDistance = 0.6;

// Start video stream
async function startVideo() {
  const video = document.getElementById('video');
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: {} });
    video.srcObject = stream;
    return new Promise(resolve => {
      video.onloadedmetadata = () => {
        video.play();
        resolve();
      };
    });
  } catch (err) {
    alert("Error accessing camera: " + err);
  }
}

// Load face-api models
async function loadModels() {
  await faceapi.nets.tinyFaceDetector.loadFromUri('models');
  await faceapi.nets.faceRecognitionNet.loadFromUri('models');
  await faceapi.nets.faceLandmark68Net.loadFromUri('models');
}

// Capture face and register
async function captureFace(name) {
  const video = document.getElementById('video');
  const detection = await faceapi
    .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions({ inputSize: 160 }))
    .withFaceLandmarks()
    .withFaceDescriptor();

  if (!detection) {
    alert('No face detected! Make sure your face is visible in the camera.');
    return;
  }

  const descriptor = detection.descriptor;
  labeledFaceDescriptors.push(new faceapi.LabeledFaceDescriptors(name, [descriptor]));
  faceMatcher = new faceapi.FaceMatcher(labeledFaceDescriptors, maxDescriptorDistance);
  document.getElementById('result').innerText = `${name} registered successfully!`;
}

// Recognize face
async function recognizeFace() {
  const video = document.getElementById('video');

  if (!faceMatcher) {
    document.getElementById('result').innerText = 'No registered faces yet!';
    return;
  }

  const detection = await faceapi
    .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions({ inputSize: 160 }))
    .withFaceLandmarks()
    .withFaceDescriptor();

  if (!detection) {
    document.getElementById('result').innerText = 'No face detected!';
    return;
  }

  const bestMatch = faceMatcher.findBestMatch(detection.descriptor);
  document.getElementById('result').innerText = `Recognized: ${bestMatch.toString()}`;
}

// Event listeners
document.getElementById('registerBtn').addEventListener('click', () => {
  const name = document.getElementById('personName').value.trim();
  if (!name) return alert('Enter a name first!');
  captureFace(name);
});

document.getElementById('recognizeBtn').addEventListener('click', recognizeFace);

// Initialize: load models first, then start video
loadModels().then(startVideo);
