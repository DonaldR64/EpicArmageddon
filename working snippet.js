
const CloseCombat = (msg) => {
    if (!msg.selected) {return};
    let id = msg.selected[0]._id;
    let refUnit = Units[id];
    
    let detachmentIDs = [[],[]];
    let detachmentInfo = {}; //keys are detachmentID, is an array of opp detIDs

    //get all detachments involved in this CC, sort by player
    let toCheck = [id];
    let checked = [];
    while (toCheck.length > 0) {
        let id1 = toCheck.shift();
        let unit = Units[id1];
        checked.push(id1);
        if (detachmentIDs[unit.player].includes(unit.detachmentID) === false) {
            detachmentIDs[unit.player].push(unit.detachmentID);
        }
        let neighbourCubes = HexMap[unit.hexLabels[0]].cube.neighbours();
        _.each(neighbourCubes, cube => {
            let label = cube.label()
            let id2 = HexMap[label].tokenIDs[0];
            if (id2) {
                if (checked.includes(id2) === false && toCheck.includes(id2) === false) {
                    toCheck.push(id2);
                }
                let unit2 = Units[id2];
                if (unit2.player !== unit.player) {
                    if (!detachmentInfo[unit.detachmentID]) {
                        detachmentInfo[unit.detachmentID] = [];
                    }
                    if (detachmentInfo[unit.detachmentID].includes(unit2.detachmentID) === false) {
                        detachmentInfo[unit.detachmentID].push(unit2.detachmentID);
                    }
                }
            }
        })
    } 

    //during attack rolls, can use checked array to see if unit can attack - ie. if not in checked, cant attack

    SetupCard("Close Combat","",refUnit.faction);

    let direction = (refUnit.player === 0) ? 1:-1;
    let start = (refUnit.player === 0) ? 0:1;
    let end = (refUnit.player === 0) ? 1:0;

    let unitHits = {};

    for (let p=start;direction === 1? p<=end:p>=end;p+=direction) {
        for (let d=0;d<detachmentIDs[p].length;d++) {
            let detachment = Detachments[detachmentIDs[p][d]];

            let oppDetachmentIDs = detachmentInfo[detachment.id];
            let oppIDs = [];
            _.each(oppDetachmentIDs, detachmentID => {
                let det = Detachments[detachmentID];
                _.each(det.unitIDs, unitID => {
                    oppIDs.push(unitID);
                })
            })

            let hitRolls = [];
            let missRolls = [];
            let bonusDice = 0;
            let target = Units[detachment.leaderID].cc;

            for (let u=0;i<detachment.unitIDs.length;i++) {
                let unit = Units[detachment.unitIDs[u]];
                if (checked.includes(unit.id) === false) {continue};

                //sort oppIDs
                oppIDs.sort((a,b) => {
                    let unitA = Units[a];
                    let unitB = Units[b];
                    if (unitB.rank > unitA.rank) {return -1};
                    if (unitB.rank < unitA.rank) {return 1};
                    if (unit.Distance(unitB) > unit.Distance(unitA)) {return -1};
                    if (unit.Distance(unitB) < unit.Distance(unitA)) {return 1};
                    if (unitHits[unitB.id].length > unitHits[unitA.id].length) {return -1};
                    if (unitHits[unitB.id].length < unitHits[unitA.id].length) {return 1};
                    return 0;
                })

                let dice = unit.cafDice;
                let tsm = unit.cafMod;
                let pos = 0;

                while (dice > 0) {
                    let attRoll = randomInteger(10);
                    let oppUnit = Units[oppIDs[pos]];

                    if (attRoll >= target) {
                        hitRolls.push(attRoll);
                        let wpn = {name: "CC Weapon", tsm: tsm};
                        if (unit.type === "Infantry" && oppUnit.pc > 1) {
                            if (attRoll === 10) {
                                dice++;
                                bonusDice++;
                            };
                            wpn.tsm--;
                        }
                        unitHits[oppUnit.id].push(wpn);                        
                        pos++;
                        dice--;
                    } else {
                        missRolls.push(attRoll);
                    }
                }
            }

            let hitText,missText,word;

            if (hitRolls.length === 0) {
                hitText = "None";
                word = "No";
            } else {
                hitText = hitRolls.sort().reverse().toString();
                word = hitRolls.length;
            }

            if (missRolls.length === 0) {
                missText = "None";
            } else {
                missText = missRolls.sort().reverse().toString();
            }

            let tip = "Hit Rolls: " + hitText;
            tip += "<br>Miss Rolls: " + missText;
            tip += "<br>Target: " + target + "+";
            if (bonusDice > 0) {
                tip += "<br>Infantry Bonus +" + bonusDice + " Attacks";
            }

            word = '[' + word + '](#" class="showtip" title="' + tip + ')'
            outputCard.body.push(detachment.faction + " " + detachment.name + " gets " + word + " hits");
        }

        outputCard.body.push("[hr]")
    }

    //unitHits will be an array of all units with hits on them to do saves etc
    //will need to run through detachments again, check if any of those units hit, etc
    log(unitHits)


    PrintCard();



}