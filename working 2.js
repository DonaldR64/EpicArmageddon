//ids - ids to run through
//first strike true/false
const AssaultAttacksLoop = (ids,fs = false) => {
    assaultLoop1:
    for (let f=0;f<ids.length;f++) {
        let unit = Units[ids[f]];
        let targetIDs = [];
        if (unit.player === AssaultInfo.attacker) {
            targetIDs = DeepCopy(AssaultInfo.defenderIDs);
        } else {
            targetIDs = DeepCopy(AssaultInfo.attackerIDs);
        }
        //sorted by hits then distance
        targetIDs.sort((a,b) => {
            if (Units[a].hits.length < Units[b].hits.length) {
                return -1;
            } else if (Units[a].hits.length > Units[b].hits.length) {
                return 1;
            } else if (Units[a].Distance(unit) < Units[b].Distance(unit)) {
                return -1;
            } else if (Units[a].Distance(unit) > Units[b].Distance(unit)) {
                return 1;
            }
            return 0;
        });
        let ccTargetIDs = [];
        let ffTargetIDs = [];
        for (let t=0;t<targetIDs.length;t++) {
            let losResult = LOS(unit,Units[targetIDs[t]]);
            if (losResult.distance === 1) {
                ccTargetIDs.push(targetIDs[t]);
            };
            if (losResult.distance > 6) {break}; //any others after this will be out of range
            if (losResult.los === true) {
                ffTargetIDs.push(targetIDs[t]);
            };
        }
        //combat type and needed, narrow targetIDs
        let combatType = "FF";
        let needed = unit.ff;
        targetIDs = ffTargetIDs;
        if (losResult.distance < 2 && targetUnit.type !== "Support" && unit.type !== "Support") {
            //skimmers ?
            combatType = "CC";
            needed = unit.cc;
            targetIDs = ccTargetIDs;
        }
        if (targetIDs.length === 0) {
            outputCard.body.push(unit.name + ": No Targets");
            continue assaultLoop1;
        }

        let hits = 0;
        let weapons = [];
        let ranged = false;
        for (let w=0;w<unit.weapons.length;w++) {
            let weapon = unit.weapons[w];
            if (isNaN(weapon.range) === false) {
                ranged = weapon.name; //has a ranged weapon
            }
            if (fs && weapon.traits.includes("First Strike") === false) {
                continue;
            }
            if (weapon.range !== combatType) {
                continue;
            }
            weapons.push(weapon);
        }
        if (weapons.length === 0) {
            if (combatType === "CC") {
                weapons = [{name: "Assault Weapons", number: 1, traits: " "}];
            } else if (combatType === "FF" && ranged !== false) {
                weapons = [ranged];
            }
        }
        if (weapons.length === 0) {
            outputCard.body.push(unit.name + ": No Targets");
            continue assaultLoop1;
        }


        let targetNum = 0;
        for (let w=0;w<weapons.length;w++) {
            let weapon = DeepCopy(weapons[w]);
            weapon.targetList = [...targetIDs]; //used to possibly transfer MW Hits
            let rolls = [];
            for (let i=0;i<weapon.number;i++) {
                let roll = randomInteger(6);
                rolls.push(roll);
                if (roll >= needed) {
                    hits++;
                    Units[targetIDs[targetNum]].hits.push(weapon);
                    targetNum++;
                    if (targetNum >= (targetIDs.length)) {
                        targetNum = 0;
                    }
                }
            }
            rolls.sort().reverse();
            let s = (hits === 1) ? "":"s";
            let phrase = (hits > 0) ? hits + s + " Hits":"Misses"; 
            let tip = rolls.toString + " vs. " + needed + "+";
            tip += "<br>" + combatType;
            tip = '[' + phrase + '](#" class="showtip" title="' + tip + ')';
            line = unit.name + ": " + phrase + " with " + weapon.name;
            outputCard.body.push(line);
        }
    }
}

const AssaultDefenseLoop = (player) => {
    let assaulter = (player === AssaultInfo.attacker) ? true:false; //loses cover save in assault
    _.each(Units, unit => {
        if (unit.player === player && unit.hits.length > 0 && unit.hits[0] !== "Resolved") {
            let formID = unit.formationID;
            let result = unit.Damage(false,false,assaulter);

            ///need to sort casualties into formations
            if (result.casualty) {
                if (AssaultInfo.casualties[formID]) {
                    AssaultInfo.casualties[formID]++;
                } else {
                    AssaultInfo.casualties[formID] = 1;
                }
            }
            if (result.passengerCasualties.length > 0) {
                _.each(result.passengerCasualties, fID => {
                    if (AssaultInfo.casualties[fID]) {
                        AssaultInfo.casualties[fID]++;
                    } else {
                        AssaultInfo.casualties[fID] = 1;
                    }
                })
            }

            AssaultInfo.criticals.push(...result.criticals);
            outputCard.body.push(unit.name + ": " + result.finalStatus);
            if (result.criticalText.length > 0) {
                let cs = result.criticalText.length === 1 ? "":"s";
                outputCard.body.push("Critical Hit" + cs + ": " + result.criticalText.toString());
            }
            unit.hits = [];
        }
    })
}

const EndAssault = () => {
    //check defender and attacker ID lengths first
    if (AssaultInfo.defenderIDs.length === 0 && AssaultInfo.attackerIDs.length > 0) {
        AttackersWin("Defenders Destroyed");
    } else if (AssaultInfo.attackerIDs.length === 0) {
        DefendersWin("Attackers Destroyed");
    } else {
        Contested();
    }
}