class Individual {
    constructor(targetImg, shape = null) {
        this.targetImg = targetImg;
        this.shape = shape ? shape.clone() : null;
        this.fitness = null;

        if (!this.shape) {
            this.generateRandomShape();
        }
    }

    generateRandomShape() {
        let type = random(objects);
        this.shape = new type();
        this.shape.randomize();
    }

    calculateFitness(approximation) {
        const shape = this.shape;
        const width = approximation.width;
        const height = approximation.height;

        const boundingBox = shape.getBoundingBox(width, height);
        const contains = shape.prepareContains(width, height);

        const alpha = shape.a / 255;
        const invAlpha = 1 - alpha;

        let sumR = 0, sumG = 0, sumB = 0;
        let sumSquared = 0;
        let errorBefore = 0;
        let size = 0;

        const target = this.targetImg.pixels;
        const current = approximation.pixels;

        for (let y = boundingBox.y; y < boundingBox.y + boundingBox.height; y++) {
            for (let x = boundingBox.x; x < boundingBox.x + boundingBox.width; x++) {

                if (!contains(x + 0.5, y + 0.5)) {
                    continue;
                }

                size++;

                const index = (y * width + x) * 4;

                const tr = target[index];
                const tg = target[index + 1];
                const tb = target[index + 2];

                const pr = current[index];
                const pg = current[index + 1];
                const pb = current[index + 2];

                // Required contribution from the new shape
                const dr = tr - invAlpha * pr;
                const dg = tg - invAlpha * pg;
                const db = tb - invAlpha * pb;

                sumR += dr;
                sumG += dg;
                sumB += db;

                sumSquared += dr * dr + dg * dg + db * db;

                errorBefore += errorMap[y * width + x];
            }
        }

        if (size === 0 || alpha === 0) {
            this.fitness = 0;
            return;
        }

        // Calculate optimal RGB values
        const denominator = size * alpha;

        shape.r = constrain(sumR / denominator, 0, 255);
        shape.g = constrain(sumG / denominator, 0, 255);
        shape.b = constrain(sumB / denominator, 0, 255);

        // Premultiplied RGB values
        const r = alpha * shape.r;
        const g = alpha * shape.g;
        const b = alpha * shape.b;

        // Calculate resulting error without another pixel loop
        const errorAfter = sumSquared
            - 2 * (r * sumR + g * sumG + b * sumB)
            + size * (r * r + g * g + b * b);

        this.fitness = errorBefore - errorAfter;
    }

    mutate(mutationRate) {
        this.shape.mutate(mutationRate);
    }
}
