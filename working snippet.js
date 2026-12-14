const aStar = (unit,goalHex,note = "") => {

    //RemoveMoveMarkers();

    let startHex = HexMap[unit.startHexLabel];
    let movePoints = parseInt(unit.token.get("bar4_max"));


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

///// if large - check surrounding hexes, use highest cost




            let stepCube = next[i];
            let stepHexLabel = stepCube.label();
            if (stepHexLabel === undefined) {continue}; 

//log("stepHexLabel: " + stepHexLabel);
            let stepHex = HexMap[stepHexLabel];
            if (!stepHex) {continue};
            if (stepHex.offboard === true) {continue};

            let stepHexCost = stepHex.move(unit.moveType);

            //movecost based on unit, if impassable, make the cost 1000
            //check if another unit, etc here also
            let elevationChange = Math.max(0,stepHex.elevation - nodeHex.elevation);
            stepHexCost += elevationChange;
            if (elevationChange > 1) {
                stepHexCost += 1000;
            }
            if (stepHex.road) {stepHexCost = 1};
            if (stepHexCost !== 1000 && unit.special.includes("Walker")) {
                stepHexCost = 1;
            }

            if ((unit.special.includes("Skimmer") || unit.special.includes("Support") || unit.special.includes("Jump Jets")) && stepHex.label !== goalHex.label) {
                stepHexCost = 1;
            }
            
            _.each(stepHex.tokenIDs, tokenID => {
                let unit2 = Units[tokenID];
                if (unit2.player === unit.player && stepHex.label !== goalHex.label) {
                    if (unit2.type !== "Infantry" && unit.special.includes("Skimmer") === false && unit.special.includes("Support") === false && unit.special.includes("Jump Jets") === false) {
                        stepHexCost = 1000;
                    }
                } else {
                    stepHexCost = 1000;
                }
            })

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

////////////

 //log(explored)
        //If there are no paths left to explore or hit target hex
        if (explored.length > 0) {
            array = [];
            results = [];
            explored.sort((a,b) => {
                return b.cost - a.cost;
            })
            let last = explored.shift(); //end hex
            array.push(last);
            let finished = explored.length > 0 ? false:true;

            while (finished === false) {
                let lowestCost = last.cost;
                let current = 0;
                for (let i=0;i<explored.length;i++) {
                    let next = explored[i];
                    if (HexMap[next.label].cube.distance(HexMap[last.label].cube) === 1 && next.cost < lowestCost) {
                        lowestCost = next.cost;
                        current = i;
                    }
                }
                last = explored[current];
                explored.splice(current,1);
                array.push(last);
                if (last.label === startHex.label) {
                    finished = true;
                }
            }
            array.reverse();
            //will be an array of route from start to end, possibly more than movepoints

log(array)

            //run through array, stop when reach units movement points
            //place marker showing cost per hex
            //might stop before end
            let prevNodeLabel;
            for (let i=0;i<array.length;i++) {
                let node = array[i];
                if (node.cost > totalMove) {
                    break;
                }
                //place marker showing nodeCost ie. cost for that hex
                if (node.cost > 0) {
                    //CreateMoveMarker(node.label,node.cost,prevNodeLabel);
                }
                prevNodeLabel = node.label;
                results.push(node);
            }

            //move unit back to last hex in results
            let lastNode = results[results.length - 1];
            let lastHex = HexMap[lastNode.label];
            unit.token.set({
                left: lastHex.centre.x,
                top: lastHex.centre.y,
            })
            unit.hexLabels = [lastHex.label];
            if (unit.large) {
                let neighbours = HexMap[lastHex.label].cube.neighbours();
                _.each(neighbours, cube => {
                    unit.hexLabels.push(cube.label());
                })
            }
            let remainingMove = totalMove - lastNode.cost;
            unit.token.set("bar4_value",remainingMove);

        } else {
            sendChat("","No Path");
        }













}