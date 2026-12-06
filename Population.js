class Population {
    constructor(size, targetImg) {
        this.size = size;
        this.targetImg = targetImg;
        this.individuals = [];
        for (let i = 0; i < this.size; i++) {
            this.individuals.push(new Individual(this.targetImg));
        }
    }

    evaluate(approximation) {
        for (let individual of this.individuals) {
            if (individual.fitness === null) {
                individual.calculateFitness(approximation);
            }
        }
    }

    invalidateFitness() {
        for (let individual of this.individuals) {
            individual.fitness = null;
        }
    }

    sortByFitness() {
        this.individuals.sort((a, b) => b.fitness - a.fitness);
    }

    createNextGeneration(mutationRate) {
        this.sortByFitness();
        let newIndividuals = [];
    
        for (let i = 0; i < POP_SIZE/5; i++) {
            let parent = this.individuals[i];
            newIndividuals.push(parent);

            for (let j = 0; j < 4; j++) {
                let child = new Individual(this.targetImg, parent.shape);
                child.mutate(mutationRate);
                newIndividuals.push(child);
            }
        }

        this.individuals = newIndividuals;
    }
}
