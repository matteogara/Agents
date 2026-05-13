const AGENT_COUNT = 500;
const SIMULATION_PADDING = 20;

let agents = [];
let agentImage;

function preload() {
  agentImage = loadImage("img/mouse-cursor-symbol-on-transparent-background-free-png.png");
}

function setup() {
  createCanvas(window.innerWidth, window.innerHeight);

  noStroke();
  angleMode(DEGREES);
  imageMode(CENTER);

  for (let i = 0; i < AGENT_COUNT; i++) {
    agents.push(new Agent(createVector(random(0, width), random(0, height)), random(0, 360), agentImage));
  }

  agents[0].debug = true;
}

function draw() {
  background(220, 220, 220);

  agents.forEach((agent) => {
    agent.update();
    agent.display();
  });
}
