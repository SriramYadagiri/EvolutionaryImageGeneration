let POP_SIZE = 500; // Has to be a multiple of 5 for createNextGeneration.
let MUTATION_RATE = 0.15;
let MAX_STEPS = 10;
let MAX_SHAPES = 1000;
let TARGET_RESOLUTION = 200;

let totalShapes = 0;
let pop;
let fullImg;
let smallImg;
let approximation;
let imgElement;
let recorder;
let errorMap;
let isReady = false;
let isPaused = false;

const SHAPE_TYPES = { Circle, Ellipse, Rectangle, Square, Triangle, Quad, Arc };
let objects = Object.values(SHAPE_TYPES);

async function setup() {
  fullImg = await loadImage(`./${select('#preset-input').value()}`);

  const canvas = createCanvas(fullImg.width, fullImg.height);
  canvas.parent("canvas-stage");
  background(255);

  imgElement = createImg(fullImg.canvas.toDataURL(), "Target Image");
  imgElement.parent("target-preview");

  initializeApproximation();
  setupControls();
  isReady = true;
  updateTargetDetails();
  updateProgressUI("Running");
  setLoading(false);
  startRecording();
}

function initializeApproximation() {
  smallImg = fullImg.get();
  smallImg.resize(TARGET_RESOLUTION, 0);
  smallImg.loadPixels();

  approximation = createGraphics(smallImg.width, smallImg.height);
  approximation.pixelDensity(1);
  approximation.background(255);
  errorMap = null;
}

function setupControls() {
  document.getElementById("apply-button").addEventListener("click", applySettings);
  document.getElementById("pause-button").addEventListener("click", togglePause);
  document.getElementById("reset-button").addEventListener("click", resetRun);
  document.getElementById("preset-input").addEventListener("change", changePreset);
  document.getElementById("upload-input").addEventListener("change", uploadImage);
  document.getElementById("download-button").addEventListener("click", downloadOutput);
}

function downloadOutput() {
  if (recorder) {
    saveSVG(recorder, "output.svg");
  }
}

function startRecording() {
  if (recorder) {
    recorder.end();
  }

  recorder = createShape();
  recorder.begin({draw: true});
  document.getElementById("download-button").disabled = true;
}

function setLoading(isLoading, message = "Loading target image…") {
  const overlay = document.getElementById("loading-overlay");
  document.getElementById("loading-message").textContent = message;
  overlay.classList.toggle("is-hidden", !isLoading);
}

function waitForPaint() {
  return new Promise(resolve => requestAnimationFrame(resolve));
}

function applySettings() {
  POP_SIZE = constrain(Math.round(Number(document.getElementById("population-input").value) / 5) * 5, 25, 2000);
  MUTATION_RATE = constrain(Number(document.getElementById("mutation-input").value), 0.01, 1);
  MAX_STEPS = constrain(Math.round(Number(document.getElementById("steps-input").value)), 1, 50);
  MAX_SHAPES = constrain(Math.round(Number(document.getElementById("shapes-input").value)), 10, 10000);
  TARGET_RESOLUTION = constrain(Math.round(Number(document.getElementById("resolution-input").value)), 50, 500);
  updateAllowedShapes();

  document.getElementById("population-input").value = POP_SIZE;
  document.getElementById("mutation-input").value = MUTATION_RATE;
  document.getElementById("steps-input").value = MAX_STEPS;
  document.getElementById("shapes-input").value = MAX_SHAPES;
  document.getElementById("resolution-input").value = TARGET_RESOLUTION;
  document.getElementById("download-button").disabled = true;

  resetRun();
}

function updateAllowedShapes() {
  const selectedNames = [...document.querySelectorAll('input[name="shape"]:checked')]
    .map(input => input.value);

  if (selectedNames.length === 0) {
    const circleInput = document.querySelector('input[name="shape"][value="Circle"]');
    circleInput.checked = true;
    objects = [Circle];
    return;
  }

  objects = selectedNames.map(name => SHAPE_TYPES[name]);
}

async function changePreset(event) {
  await loadTargetImage(`./${event.target.value}`);
}

async function uploadImage(event) {
  const file = event.target.files[0];
  event.target.value = "";

  if (!file) return;

  const imageUrl = URL.createObjectURL(file);
  try {
    await loadTargetImage(imageUrl, "Loading uploaded image…");
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
}

async function loadTargetImage(source, loadingMessage = "Loading target image…") {
  const wasRunning = !isPaused;
  isReady = false;
  noLoop();
  setLoading(true, loadingMessage);
  updateProgressUI("Loading image");
  await waitForPaint();

  try {
    fullImg = await loadImage(source);
    resizeCanvas(fullImg.width, fullImg.height);
    background(255);
    imgElement.elt.src = fullImg.canvas.toDataURL();
    totalShapes = 0;
    initializeApproximation();
    startRecording();
    updateTargetDetails();
    isReady = true;
    updateProgressUI(wasRunning ? "Running" : "Paused");

    if (wasRunning) {
      loop();
    }
  } catch (error) {
    console.error("Could not load target image", error);
    isReady = true;
    updateProgressUI("Could not load image");

    if (wasRunning) {
      loop();
    }
  } finally {
    setLoading(false);
  }
}

function togglePause() {
  if (!isReady) return;

  isPaused = !isPaused;
  if (isPaused) {
    noLoop();
    updateProgressUI("Paused");
  } else {
    loop();
    updateProgressUI("Running");
  }
}

function resetRun() {
  if (!isReady) return;

  totalShapes = 0;
  background(255);
  initializeApproximation();
  startRecording();
  updateTargetDetails();
  updateProgressUI(isPaused ? "Paused" : "Running");

  if (!isPaused) {
    loop();
  }
}

function updateTargetDetails() {
  document.getElementById("target-resolution").textContent =
    `${fullImg.width} × ${fullImg.height} px`;
}

function updateProgressUI(status) {
  const percent = MAX_SHAPES === 0 ? 0 : (totalShapes / MAX_SHAPES) * 100;
  document.getElementById("progress-bar").style.width = `${percent}%`;
  document.getElementById("shape-counter").textContent =
    `${totalShapes.toLocaleString()} / ${MAX_SHAPES.toLocaleString()} shapes`;
  document.getElementById("progress-text").textContent =
    `${Math.floor(percent)}% complete · ${totalShapes.toLocaleString()} selected shapes`;
  document.getElementById("run-state-text").textContent = status;
  document.getElementById("pause-button").textContent = isPaused ? "Resume" : "Pause";
}

function drawShape(ctx, shape) {
  ctx.fill(shape.r, shape.g, shape.b, shape.a);
  ctx.noStroke();

  if (shape instanceof Ellipse) {
    ctx.ellipse(shape.x * ctx.width, shape.y * ctx.height, shape.width * ctx.width, shape.height * ctx.height);
  } else if (shape instanceof Circle) {
    ctx.circle(shape.x * ctx.width, shape.y * ctx.height, shape.radius * min(ctx.width, ctx.height) * 2);
  } else if (shape instanceof Rectangle) {
    const rectWidth = shape.width * ctx.width;
    const rectHeight = shape.height * ctx.height;
    ctx.rect(shape.x * ctx.width - rectWidth / 2, shape.y * ctx.height - rectHeight / 2, rectWidth, rectHeight);
  } else if (shape instanceof Quad) {
    ctx.quad(
      shape.x * ctx.width, shape.y * ctx.height,
      shape.x2 * ctx.width, shape.y2 * ctx.height,
      shape.x3 * ctx.width, shape.y3 * ctx.height,
      shape.x4 * ctx.width, shape.y4 * ctx.height
    );
  } else if (shape instanceof Arc) {
    ctx.arc(shape.x * ctx.width, shape.y * ctx.height, shape.width * ctx.width, shape.height * ctx.height, shape.startAngle, shape.endAngle, shape.chord ? CHORD : PIE);
  } else if (shape instanceof Square) {
    const side = shape.size * min(ctx.width, ctx.height);
    ctx.square(shape.x * ctx.width - side / 2, shape.y * ctx.height - side / 2, side);
  } else if (shape instanceof Triangle) {
    ctx.triangle(
      shape.x * ctx.width, shape.y * ctx.height,
      shape.x2 * ctx.width, shape.y2 * ctx.height,
      shape.x3 * ctx.width, shape.y3 * ctx.height
    );
  }
}

function updateErrorMap() {
    const target = smallImg.pixels;
    const current = approximation.pixels;

    const n = approximation.width * approximation.height;

    if (!errorMap) {
        errorMap = new Float32Array(n);
    }

    for (let i = 0; i < n; i++) {
        const index = i * 4;

        const dr = target[index] - current[index];
        const dg = target[index + 1] - current[index + 1];
        const db = target[index + 2] - current[index + 2];

        errorMap[i] = dr * dr + dg * dg + db * db;
    }
}

function getShapeScale() {
    return 0.025 + 0.975 * Math.exp(-totalShapes / 300);
}

function draw() {
  if (!isReady || isPaused) return;

  if (totalShapes >= MAX_SHAPES) {
    recorder.end()
    document.getElementById("download-button").disabled = false;

    noLoop();
    updateProgressUI("Complete");
    return;
  }

  pop = new Population(POP_SIZE, smallImg);
  approximation.loadPixels();
  updateErrorMap();

  for (let step = 0; step < MAX_STEPS; step++) {
    pop.evaluate(approximation);
    pop.createNextGeneration(MUTATION_RATE);
  }

  pop.evaluate(approximation);
  pop.sortByFitness();

  let bestIndividual = pop.individuals[0];
  //console.log("Best fitness:", bestIndividual.fitness);
  //console.log("Best genes:", bestIndividual.genes);
  
  if (bestIndividual.fitness > 0) {
    drawShape(window, bestIndividual.shape);
    drawShape(approximation, bestIndividual.shape);

    totalShapes++;
    updateProgressUI("Running");
  } else {
    isPaused = true;
    noLoop();
    updateProgressUI("No improving shape found");
  }
}
