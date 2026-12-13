const aStar = (unit,goalHex,note = "") => {

    //RemoveMoveMarkers();

    let startHex = HexMap[unit.hexLabels[0]];
    let movePoints = parseInt(unit.token.get("bar4_value"));


    let totalDistance = goalHex.Distance(startHex);

    let nodes = 1;
    let explored = [];
    let frontier = [{
        label: startHex.label,
        cost: 0,
        estimate: totalDistance,
    }]

    while (frontier.length > 0) {
        //sort paths in frontier by cost,lowest cost first
        //choose lowest cost path from the frontier
        //if more than one, choose one with highest cost       
        frontier.sort(function(a,b) {
            return a.estimate - b.estimate || b.cost - a.cost; //2nd part used if estimates are same
        })
        let node = frontier.shift();
        let nodeHex = HexMap[node.label];
        nodes++
        //add this node to explored paths
        explored.push(node);
//log("Explored")
//log(explored)
        //if this node reaches goal, end loop
        if (node.label === goalHex.label) {
            break;
        }
//log("Node: " + node.label);
        //generate possible next steps
        let next = HexMap[node.label].cube.neighbours(); // will be cubes
        //for each possible next step
        for (let i=0;i<next.length;i++) {
            //calculate the cost of the next step 
            //by adding the step's cost to the node's cost
            let stepCube = next[i];
            let stepHexLabel = stepCube.label();
            if (stepHexLabel === undefined) {continue}; 

//log("stepHexLabel: " + stepHexLabel);
            let stepHex = HexMap[stepHexLabel];
            if (!stepHex) {continue};
            if (stepHex.offboard === true) {continue};

            let stepHexCost = 1;

            //movecost based on unit, if impassable, make the cost 1000
            //check if another unit, etc here also

            if (stepHex.elevation > nodeHex.elevation && unit.special.includes("Skimmer") === false && unit.special.includes("Support") === false) {
                stepHexCost += 1;
            }


            let cost = stepHexCost + node.cost;
//log("Cost: " + cost);
            //check if this step has already been explored
            let isExplored = (explored.find(e=> {
                return e.label === stepHexLabel
            }));
            if (isExplored) {
                if (cost < isExplored.cost) {
                    let dif = isExplored.cost - cost;
                    isExplored.cost -= dif;
                    isExplored.estimate -= dif;
                }
            }
            //avoid repeated nodes during the calculation of neighbours
            let isFrontier = (frontier.find(e=> {
                return e.label === stepHexLabel;
            }));
            if (isFrontier) {
                if (cost < isFrontier.cost) {
                    let dif = isFrontier.cost - cost;
                    isFrontier.cost -= dif;
                    isFrontier.estimate -= dif;
                }
            }

            //if this step has not been explored
            if (!isExplored && !isFrontier) {
                let est = cost + stepHex.distance(goalHex);
                //add the step to the frontier, using the cost and distance
                frontier.push({
                    label: stepHex.label,
                    cost: cost,
                    estimate: est,
                });
            }
        }
    }















}