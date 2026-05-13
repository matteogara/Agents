class Agent {
  constructor(POSITION = createVector(0, 0), ANGLE = 45, TEXTURE) {
    this.position = POSITION;
    this.color = color(0, 0, 0);
    this.angle = ANGLE;
    this.smoothAngle = ANGLE;
    this.speed = 3;
    this.separationRadius = 30;
    this.alignmentRadius = 250;
    this.cohesionRadius = 250;
    this.debug = false;
    this.separationStrength = 0.1;
    this.alignmentStrength = 0.1;
    this.cohesionStrength = 0.15;
    this.mouseRepulsionStrength = 0.5;
    this.mouseRepulsionRadius = 300;
    this.texture = TEXTURE;
  }

  update() {
    // Find neighbour agents for each rule
    const separationNeighbours = this.findNeighbourAgents(this.separationRadius);
    const alignmentNeighbours = this.findNeighbourAgents(this.alignmentRadius);
    const cohesionNeighbours = this.findNeighbourAgents(this.cohesionRadius);

    // Separation
    this.applySeparation(separationNeighbours);

    // Alignment
    this.applyAlignment(alignmentNeighbours);

    // Cohesion
    this.applyCohesion(cohesionNeighbours);

    // Compute mouse repulsion
    this.applyMouseRepulsion();

    // Compute smooth angle
    this.smoothAngle = lerp(this.smoothAngle, this.angle, 0.08);

    // Update position
    const directionalSpeed = createVector(0, this.speed).rotate(this.smoothAngle);
    this.position.add(directionalSpeed);

    // Canvas borders
    this.checkCanvasBorders();
  }

  display() {
    push();
    translate(this.position);

    if (this.debug) {
      push();
      rotate(this.angle);
      stroke(0);
      line(0, 0, 0, 200);
      pop();
    }

    rotate(this.smoothAngle);

    if (this.debug) {
      noFill();
      stroke(255, 0, 0);
      circle(0, 0, this.separationRadius * 2.0);
      stroke(0, 255, 0);
      circle(0, 0, this.alignmentRadius * 2.0);
      stroke(0, 0, 255);
      circle(0, 0, this.cohesionRadius * 2.0);
    }

    // fill(this.color);
    // triangle(0, 20, -10, -20, 10, -20);

    image(this.texture, 0, 0);

    pop();
  }

  checkCanvasBorders() {
    // Try turning away from the borders

    if (this.position.x < -SIMULATION_PADDING) {
      this.position.x = width + SIMULATION_PADDING;
    } else if (this.position.x > width + SIMULATION_PADDING) {
      this.position.x = -SIMULATION_PADDING;
    }

    if (this.position.y < -SIMULATION_PADDING) {
      this.position.y = height + SIMULATION_PADDING;
    } else if (this.position.y > height + SIMULATION_PADDING) {
      this.position.y = -SIMULATION_PADDING;
    }
  }

  findNeighbourAgents(radius) {
    const neighbours = [];

    if (radius === undefined) {
      return neighbours;
    }

    agents.forEach((agent) => {
      if (agent != this) {
        const dist = this.position.dist(agent.position);
        if (dist < radius) {
          neighbours.push(agent);
        }
      }
    });

    return neighbours;
  }

  applySeparation(neighbours) {
    if (neighbours.length === 0) {
      return;
    }

    const averagePosition = createVector(0, 0);
    neighbours.forEach((agent) => {
      averagePosition.add(agent.position);
    });
    averagePosition.mult(1 / neighbours.length);

    // Create a vector pointing away from neighbours (from average position to this agent)
    const awayVector = p5.Vector.sub(this.position, averagePosition);

    // Get the angle of the away vector (in DEGREES)
    const awayAngle = awayVector.heading();

    // Calculate the difference between current direction and away direction
    let angleDifference = awayAngle - this.angle;

    // Normalize angle difference to [-180, 180] (working in DEGREES)
    while (angleDifference > 180) angleDifference -= 360;
    while (angleDifference < -180) angleDifference += 360;

    // Turn towards the away direction to separate from neighbours
    this.angle += angleDifference * this.separationStrength;
  }

  applyAlignment(neighbours) {
    if (neighbours.length === 0) {
      return;
    }

    // Calculate average angle of neighbours
    let averageAngle = 0;
    neighbours.forEach((agent) => {
      averageAngle += agent.angle;
    });
    averageAngle /= neighbours.length;

    // Calculate the difference between current direction and average direction
    let angleDifference = averageAngle - this.angle;

    // Normalize angle difference to [-180, 180] (working in DEGREES)
    while (angleDifference > 180) angleDifference -= 360;
    while (angleDifference < -180) angleDifference += 360;

    // Turn towards the average direction of neighbours
    this.angle += angleDifference * this.alignmentStrength;
  }

  applyCohesion(neighbours) {
    if (neighbours.length === 0) {
      return;
    }

    const averagePosition = createVector(0, 0);
    neighbours.forEach((agent) => {
      averagePosition.add(agent.position);
    });
    averagePosition.mult(1 / neighbours.length);

    // Create a vector pointing towards the average position
    const towardVector = p5.Vector.sub(averagePosition, this.position);

    // Get the angle of the toward vector (in DEGREES)
    const towardAngle = towardVector.heading();

    // Calculate the difference between current direction and toward direction
    let angleDifference = towardAngle - this.angle;

    // Normalize angle difference to [-180, 180] (working in DEGREES)
    while (angleDifference > 180) angleDifference -= 360;
    while (angleDifference < -180) angleDifference += 360;

    // Turn towards the average position of neighbours
    this.angle += angleDifference * this.cohesionStrength;
  }

  applyMouseRepulsion() {
    const mousePosition = createVector(mouseX, mouseY);
    const distanceToMouse = this.position.dist(mousePosition);

    if (distanceToMouse > this.mouseRepulsionRadius) {
      return;
    }

    const awayVector = p5.Vector.sub(this.position, mousePosition);
    const awayAngle = awayVector.heading();

    const forwardHeading = createVector(0, 1).rotate(this.angle).heading();
    let angleDifference = awayAngle - forwardHeading;
    while (angleDifference > 180) angleDifference -= 360;
    while (angleDifference < -180) angleDifference += 360;

    const proximityFactor = map(distanceToMouse, this.mouseRepulsionRadius, 0, 0, 1, true);
    this.angle += angleDifference * this.mouseRepulsionStrength * proximityFactor;
  }
}
