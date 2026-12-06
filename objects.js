class Shape {
    constructor(x=0, y=0, a=0) {
        this.x = x;
        this.y = y;
        this.r = 0;
        this.g = 0;
        this.b = 0;
        this.a = a;
    }

    randomize() {
        this.x = random(1);
        this.y = random(1);
        this.a = random(30, 255);
    }

    mutate(mutationRate) {
        if (random(1) < mutationRate) this.x = constrain(this.x + randomGaussian(0, 0.1), 0, 1);
        if (random(1) < mutationRate) this.y = constrain(this.y + randomGaussian(0, 0.1), 0, 1);
        if (random(1) < mutationRate) this.a = constrain(this.a + randomGaussian(0, 30), 30, 255);
    }

    containsPoint() {
        return false;
    }

    prepareContains() {
        return () => false;
    }

}

class Quad extends Shape {
    constructor(x1, y1, x2, y2, x3, y3, x4, y4, a) {
        super(x1, y1, a);
        this.x2 = x2;
        this.y2 = y2;
        this.x3 = x3;
        this.y3 = y3;
        this.x4 = x4;
        this.y4 = y4;
    }

    randomize() {
        super.randomize();
        this.x2 = random(1);
        this.y2 = random(1);
        this.x3 = random(1);
        this.y3 = random(1);
        this.x4 = random(1);
        this.y4 = random(1);
    }

    mutate(mutationRate) {
        super.mutate(mutationRate);
        if (random(1) < mutationRate) this.x2 = constrain(this.x2 + randomGaussian(0, 0.1), 0, 1);
        if (random(1) < mutationRate) this.y2 = constrain(this.y2 + randomGaussian(0, 0.1), 0, 1);
        if (random(1) < mutationRate) this.x3 = constrain(this.x3 + randomGaussian(0, 0.1), 0, 1);
        if (random(1) < mutationRate) this.y3 = constrain(this.y3 + randomGaussian(0, 0.1), 0, 1);
        if (random(1) < mutationRate) this.x4 = constrain(this.x4 + randomGaussian(0, 0.1), 0, 1);
        if (random(1) < mutationRate) this.y4 = constrain(this.y4 + randomGaussian(0, 0.1), 0, 1);
    }

    clone() {
        return new Quad(this.x, this.y, this.x2, this.y2, this.x3, this.y3, this.x4, this.y4, this.a);
    }

    getBoundingBox(canvasWidth, canvasHeight) {
        const points = this.getPoints(canvasWidth, canvasHeight);
        const xs = points.map(point => point.x);
        const ys = points.map(point => point.y);
        return correctBoundingBox({
            x: Math.min(...xs),
            y: Math.min(...ys),
            width: Math.max(...xs) - Math.min(...xs),
            height: Math.max(...ys) - Math.min(...ys)
        }, canvasWidth, canvasHeight);
    }

    containsPoint(px, py, canvasWidth, canvasHeight) {
        return pointInPolygon(px, py, this.getPoints(canvasWidth, canvasHeight));
    }

    prepareContains(canvasWidth, canvasHeight) {
        const points = this.getPoints(canvasWidth, canvasHeight);
        return (px, py) => pointInPolygon(px, py, points);
    }

    getPoints(canvasWidth, canvasHeight) {
        return [
            { x: this.x * canvasWidth, y: this.y * canvasHeight },
            { x: this.x2 * canvasWidth, y: this.y2 * canvasHeight },
            { x: this.x3 * canvasWidth, y: this.y3 * canvasHeight },
            { x: this.x4 * canvasWidth, y: this.y4 * canvasHeight }
        ];
    }
}

class Circle extends Shape {
    constructor(x, y, radius, a) {
        super(x, y, a);
        this.radius = radius;
    }

    randomize() {
        super.randomize();
        const scale = getShapeScale();

        this.radius = random(scale);
    }

    mutate(mutationRate) {
        super.mutate(mutationRate);
        if (random(1) < mutationRate) this.radius = constrain(this.radius + randomGaussian(0, 0.15 * getShapeScale()), 0, 1);
    }

    clone() {
        return new Circle(this.x, this.y, this.radius, this.a);
    }

    getBoundingBox(canvasWidth, canvasHeight) {
        const radius = this.radius *
            min(canvasWidth, canvasHeight);

        const cx = this.x * canvasWidth;
        const cy = this.y * canvasHeight;

        return correctBoundingBox({
            x: cx - radius,
            y: cy - radius,
            width: radius * 2,
            height: radius * 2
        }, canvasWidth, canvasHeight);
    }

    containsPoint(px, py, canvasWidth, canvasHeight) {
        const cx = this.x * canvasWidth;
        const cy = this.y * canvasHeight;
        const radius = this.radius * min(canvasWidth, canvasHeight);
        const dx = px - cx;
        const dy = py - cy;

        return dx * dx + dy * dy <= radius * radius;
    }

    prepareContains(canvasWidth, canvasHeight) {
        const cx = this.x * canvasWidth;
        const cy = this.y * canvasHeight;
        const radius = this.radius * min(canvasWidth, canvasHeight);
        const radiusSquared = radius * radius;

        return (px, py) => {
            const dx = px - cx;
            const dy = py - cy;
            return dx * dx + dy * dy <= radiusSquared;
        };
    }
}

class Ellipse extends Shape {
    constructor(x, y, width, height, a) {
        super(x, y, a);
        this.width = width;
        this.height = height;
    }

    randomize() {
        super.randomize();
        const scale = getShapeScale();

        this.width = random(scale);
        this.height = random(scale);
    }

    mutate(mutationRate) {
        super.mutate(mutationRate);
        const scale = getShapeScale();

        if (random(1) < mutationRate) this.width = constrain(this.width + randomGaussian(0, 0.15 * scale), 0, 1);
        if (random(1) < mutationRate) this.height = constrain(this.height + randomGaussian(0, 0.15 * scale), 0, 1);
    }

    clone() {
        return new Ellipse(this.x, this.y, this.width, this.height, this.a);
    }

    getBoundingBox(canvasWidth, canvasHeight) {
        return correctBoundingBox({
            x: (this.x - this.width / 2) * canvasWidth,
            y: (this.y - this.height / 2) * canvasHeight,
            width: this.width * canvasWidth,
            height: this.height * canvasHeight
        }, canvasWidth, canvasHeight);
    }

    containsPoint(px, py, canvasWidth, canvasHeight) {
        const rx = (this.width * canvasWidth) / 2;
        const ry = (this.height * canvasHeight) / 2;

        if (rx === 0 || ry === 0) {
            return false;
        }

        const local = {
            x: px - this.x * canvasWidth,
            y: py - this.y * canvasHeight
        };

        return (local.x * local.x) / (rx * rx) + (local.y * local.y) / (ry * ry) <= 1;
    }

    prepareContains(canvasWidth, canvasHeight) {
        const cx = this.x * canvasWidth;
        const cy = this.y * canvasHeight;
        const rx = (this.width * canvasWidth) / 2;
        const ry = (this.height * canvasHeight) / 2;

        if (rx === 0 || ry === 0) {
            return () => false;
        }

        const inverseRxSquared = 1 / (rx * rx);
        const inverseRySquared = 1 / (ry * ry);

        return (px, py) => {
            const dx = px - cx;
            const dy = py - cy;
            return dx * dx * inverseRxSquared + dy * dy * inverseRySquared <= 1;
        };
    }
}

class Square extends Shape {
    constructor(x, y, size, a) {
        super(x, y, a);
        this.size = size;
    }

    randomize() {
        super.randomize();
        const scale = getShapeScale();
        this.size = random(scale);
    }

    mutate(mutationRate) {
        super.mutate(mutationRate);
        const scale = getShapeScale();
        if (random(1) < mutationRate) this.size = constrain(this.size + randomGaussian(0, 0.15 * scale), 0, 1);
    }

    clone() {
        return new Square(this.x, this.y, this.size, this.a);
    }

    getBoundingBox(canvasWidth, canvasHeight) {
        const side = this.size * min(canvasWidth, canvasHeight);
        return correctBoundingBox({
            x: this.x * canvasWidth - side / 2,
            y: this.y * canvasHeight - side / 2,
            width: side,
            height: side
        }, canvasWidth, canvasHeight);
    }

    containsPoint(px, py, canvasWidth, canvasHeight) {
        const halfSize = (this.size * min(canvasWidth, canvasHeight)) / 2;
        const local = {
            x: px - this.x * canvasWidth,
            y: py - this.y * canvasHeight
        };

        return Math.abs(local.x) <= halfSize && Math.abs(local.y) <= halfSize;
    }

    prepareContains(canvasWidth, canvasHeight) {
        const cx = this.x * canvasWidth;
        const cy = this.y * canvasHeight;
        const halfSize = (this.size * min(canvasWidth, canvasHeight)) / 2;

        return (px, py) =>
            Math.abs(px - cx) <= halfSize && Math.abs(py - cy) <= halfSize;
    }
}

class Triangle extends Shape {
    constructor(x1, y1, x2, y2, x3, y3, a) {
        super(x1, y1, a);
        this.x2 = x2;
        this.y2 = y2;
        this.x3 = x3;
        this.y3 = y3;
    }

    randomize() {
        super.randomize();
        this.x2 = random(1);
        this.y2 = random(1);
        this.x3 = random(1);
        this.y3 = random(1);
    }

    mutate(mutationRate) {
        super.mutate(mutationRate);
        const scale = getShapeScale();

        if (random(1) < mutationRate) this.x2 = constrain(this.x2 + randomGaussian(0, 0.1 * scale), 0, 1);
        if (random(1) < mutationRate) this.y2 = constrain(this.y2 + randomGaussian(0, 0.1 * scale), 0, 1);
        if (random(1) < mutationRate) this.x3 = constrain(this.x3 + randomGaussian(0, 0.1 * scale), 0, 1);
        if (random(1) < mutationRate) this.y3 = constrain(this.y3 + randomGaussian(0, 0.1 * scale), 0, 1);
    }

    clone() {
        return new Triangle(this.x, this.y, this.x2, this.y2, this.x3, this.y3, this.a);
    }

    getBoundingBox(canvasWidth, canvasHeight) {
        const points = [
            { x: this.x * canvasWidth, y: this.y * canvasHeight },
            { x: this.x2 * canvasWidth, y: this.y2 * canvasHeight },
            { x: this.x3 * canvasWidth, y: this.y3 * canvasHeight }
        ];
        const xs = points.map(point => point.x);
        const ys = points.map(point => point.y);
        return correctBoundingBox({
            x: Math.min(...xs),
            y: Math.min(...ys),
            width: Math.max(...xs) - Math.min(...xs),
            height: Math.max(...ys) - Math.min(...ys)
        }, canvasWidth, canvasHeight);
    }

    containsPoint(px, py, canvasWidth, canvasHeight) {
        const points = [
            { x: this.x * canvasWidth, y: this.y * canvasHeight },
            { x: this.x2 * canvasWidth, y: this.y2 * canvasHeight },
            { x: this.x3 * canvasWidth, y: this.y3 * canvasHeight }
        ];
        return pointInPolygon(px, py, points);
    }

    prepareContains(canvasWidth, canvasHeight) {
        const points = [
            { x: this.x * canvasWidth, y: this.y * canvasHeight },
            { x: this.x2 * canvasWidth, y: this.y2 * canvasHeight },
            { x: this.x3 * canvasWidth, y: this.y3 * canvasHeight }
        ];

        return (px, py) => pointInPolygon(px, py, points);
    }
}

class Rectangle extends Shape {
    constructor(x, y, width, height, a) {
        super(x, y, a);
        this.width = width;
        this.height = height;
    }

    randomize() {
        super.randomize();
        const scale = getShapeScale();
        this.width = random(scale);
        this.height = random(scale);
    }

    mutate(mutationRate) {
        super.mutate(mutationRate);
        const scale = getShapeScale();
        if (random(1) < mutationRate) this.width = constrain(this.width + randomGaussian(0, 0.15 * scale), 0, 1);
        if (random(1) < mutationRate) this.height = constrain(this.height + randomGaussian(0, 0.15 * scale), 0, 1);
    }

    clone() {
        return new Rectangle(this.x, this.y, this.width, this.height, this.a);
    }

    getBoundingBox(canvasWidth, canvasHeight) {
        return correctBoundingBox({
            x: this.x * canvasWidth - (this.width * canvasWidth) / 2,
            y: this.y * canvasHeight - (this.height * canvasHeight) / 2,
            width: this.width * canvasWidth,
            height: this.height * canvasHeight
        }, canvasWidth, canvasHeight);
    }

    containsPoint(px, py, canvasWidth, canvasHeight) {
        const local = {
            x: px - this.x * canvasWidth,
            y: py - this.y * canvasHeight
        };

        return Math.abs(local.x) <= (this.width * canvasWidth) / 2 &&
            Math.abs(local.y) <= (this.height * canvasHeight) / 2;
    }

    prepareContains(canvasWidth, canvasHeight) {
        const cx = this.x * canvasWidth;
        const cy = this.y * canvasHeight;
        const halfWidth = (this.width * canvasWidth) / 2;
        const halfHeight = (this.height * canvasHeight) / 2;

        return (px, py) =>
            Math.abs(px - cx) <= halfWidth && Math.abs(py - cy) <= halfHeight;
    }
}

class Arc extends Shape {
    constructor(x, y, width, height, startAngle, endAngle, chord, a) {
        super(x, y, a);
        this.width = width;
        this.height = height;
        this.startAngle = startAngle;
        this.endAngle = endAngle;
        this.chord = chord;
    }

    randomize() {
        super.randomize();
        const scale = getShapeScale();

        this.width = random(scale);
        this.height = random(scale);
        this.startAngle = random(TWO_PI);
        this.endAngle = random(TWO_PI);
        this.chord = random([true, false]);
    }

    mutate(mutationRate) {
        super.mutate(mutationRate);
        const scale = getShapeScale();
        if (random(1) < mutationRate) this.width = constrain(this.width + randomGaussian(0, 0.15 * scale), 0, 1);
        if (random(1) < mutationRate) this.height = constrain(this.height + randomGaussian(0, 0.15 * scale), 0, 1);
        if (random(1) < mutationRate) this.startAngle += randomGaussian(0, PI/8 * scale);
        if (random(1) < mutationRate) this.endAngle += randomGaussian(0, PI/8 * scale);
        if (random(1) < mutationRate) this.chord = !this.chord;
    }

    clone() {
        return new Arc(this.x, this.y, this.width, this.height, this.startAngle, this.endAngle, this.chord, this.a);
    }

    getBoundingBox(canvasWidth, canvasHeight) {
        return correctBoundingBox({
            x: (this.x - this.width / 2) * canvasWidth,
            y: (this.y - this.height / 2) * canvasHeight,
            width: this.width * canvasWidth,
            height: this.height * canvasHeight
        }, canvasWidth, canvasHeight);
    }

    containsPoint(px, py, canvasWidth, canvasHeight) {
        const rx = (this.width * canvasWidth) / 2;
        const ry = (this.height * canvasHeight) / 2;

        if (rx === 0 || ry === 0) {
            return false;
        }

        const local = {
            x: px - this.x * canvasWidth,
            y: py - this.y * canvasHeight
        };
        const normalizedX = local.x / rx;
        const normalizedY = local.y / ry;

        if (normalizedX * normalizedX + normalizedY * normalizedY > 1) {
            return false;
        }

        const angle = normalizeAngle(Math.atan2(normalizedY, normalizedX));
        if (this.chord) {
            return isOnArcSideOfChord(normalizedX, normalizedY, this.startAngle, this.endAngle);
        }

        return isAngleInSweep(angle, this.startAngle, this.endAngle);
    }

    prepareContains(canvasWidth, canvasHeight) {
        const cx = this.x * canvasWidth;
        const cy = this.y * canvasHeight;
        const rx = (this.width * canvasWidth) / 2;
        const ry = (this.height * canvasHeight) / 2;

        if (rx === 0 || ry === 0) {
            return () => false;
        }

        const inverseRxSquared = 1 / (rx * rx);
        const inverseRySquared = 1 / (ry * ry);
        const start = normalizeAngle(this.startAngle);
        const end = normalizeAngle(this.endAngle);

        if (this.chord) {
            const startX = Math.cos(this.startAngle);
            const startY = Math.sin(this.startAngle);
            const endX = Math.cos(this.endAngle);
            const endY = Math.sin(this.endAngle);
            const midpointAngle = normalizeAngle(this.startAngle +
                normalizeAngle(this.endAngle - this.startAngle) / 2);
            const midpointX = Math.cos(midpointAngle);
            const midpointY = Math.sin(midpointAngle);
            const edgeX = endX - startX;
            const edgeY = endY - startY;
            const midpointCross = edgeX * (midpointY - startY) -
                edgeY * (midpointX - startX);

            return (px, py) => {
                const normalizedX = (px - cx) / rx;
                const normalizedY = (py - cy) / ry;

                if (normalizedX * normalizedX + normalizedY * normalizedY > 1) {
                    return false;
                }

                const chordCross = edgeX * (normalizedY - startY) -
                    edgeY * (normalizedX - startX);
                return chordCross === 0 || Math.sign(chordCross) === Math.sign(midpointCross);
            };
        }

        return (px, py) => {
            const dx = px - cx;
            const dy = py - cy;

            if (dx * dx * inverseRxSquared + dy * dy * inverseRySquared > 1) {
                return false;
            }

            const angle = normalizeAngle(Math.atan2(dy / ry, dx / rx));
            return start <= end
                ? angle >= start && angle <= end
                : angle >= start || angle <= end;
        };
    }
}

function correctBoundingBox(boundingBox, canvasWidth, canvasHeight) {
    boundingBox.x = constrain(floor(boundingBox.x), 0, canvasWidth - 1);
    boundingBox.y = constrain(floor(boundingBox.y), 0, canvasHeight - 1);
    boundingBox.width = constrain(floor(boundingBox.width), 0, canvasWidth - boundingBox.x);
    boundingBox.height = constrain(floor(boundingBox.height), 0, canvasHeight - boundingBox.y);

    return boundingBox;
}

function pointInPolygon(px, py, points) {
    let inside = false;

    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const current = points[i];
        const previous = points[j];
        const crossesEdge =
            (current.y > py) !== (previous.y > py) &&
            px < ((previous.x - current.x) * (py - current.y)) /
                (previous.y - current.y) + current.x;

        if (crossesEdge) {
            inside = !inside;
        }
    }

    return inside;
}

function normalizeAngle(angle) {
    return ((angle % TWO_PI) + TWO_PI) % TWO_PI;
}

function isAngleInSweep(angle, startAngle, endAngle) {
    const start = normalizeAngle(startAngle);
    const end = normalizeAngle(endAngle);

    return start <= end
        ? angle >= start && angle <= end
        : angle >= start || angle <= end;
}

function isOnArcSideOfChord(x, y, startAngle, endAngle) {
    const startX = Math.cos(startAngle);
    const startY = Math.sin(startAngle);
    const endX = Math.cos(endAngle);
    const endY = Math.sin(endAngle);
    const midpointAngle = normalizeAngle(startAngle +
        normalizeAngle(endAngle - startAngle) / 2);
    const midpointX = Math.cos(midpointAngle);
    const midpointY = Math.sin(midpointAngle);

    const chordCross = (endX - startX) * (y - startY) -
        (endY - startY) * (x - startX);
    const midpointCross = (endX - startX) * (midpointY - startY) -
        (endY - startY) * (midpointX - startX);

    return chordCross === 0 || Math.sign(chordCross) === Math.sign(midpointCross);
}
