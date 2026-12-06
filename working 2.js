
const AssaultAttacksLoop = (ids,fs = false) => {
    for (let f=0;f<ids.length;f++) {
        let unit = Units[ids[f]];
        let weapons = [];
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
            let target = Units[targetIDs[t]];
            let distance = unit.Distance(target);
            if (distance > 6) {break};
            if (distance === 1) {
                ccTargetIDs.push(target.id);
                if (unit.type !== "War Engine") {
                    ffTargetIDs.push(target.id);
                }
            } else {
                losResult = LOS(unit,target);
                if (losResult.los) {
                    ffTargetIDs.push(targetIDs[t]);
                }
            }
        }
        if (ccTargetIDs.length === 0 && ffTargetIDs.length === 0) {
            outputCard.body.push(unit.name + ": No Targets");
            continue;
        }

        let ffAtt, ccAtt;
        let totalAtt = unit.dc;
        //war engines get 1 attack per DC, split
        if (unit.type === "War Engine" || unit.type === "Super-Heavy Vehicle") {
            totalAtt = unit.dc;
            ffAtt = 0;
            ccAtt = 0;
            //split attacks based on targets, and cc/ff #s
            if (ccTargetIDs.length === 0) {
                ffAtt = totalAtt;
            } else if (ffTargetIDs.length === 0) {
                ccAtt = totalAtt;
            } else {
                if (unit.cc < unit.ff) {
                    ccAtt = Math.min(ccTargetIDs.length * 2, totalAtt);
                    ffAtt = totalAtt - ccAtt;
                } else if (unit.cc === unit.ff) {
                    ccAtt = Math.min(ccTargetIDs.length,totalAtt);
                    ffAtt = totalAtt - ccAtt;
                } else {
                    ffAtt = Math.min(totalAtt,ffTargetIDs.length * 2);
                    ccAtt = Math.min(totalAtt - ffAtt, ccTargetIDs.length * 2);
                    ffAtt += totalAtt - ffAtt - ccAtt;
                }
            }
            if (ccAtt > 0) {
                let weapon = {name: "Assault Weapons", number: ccAtt, traits: " "}
                weapons.push(weapon);
            }
            if (ffAtt > 0) {
                let weapon = {name: "Small Arms", number: ffAtt, traits: " "}
                weapons.push(weapon);
            }


        }

        let ranged = false;
        for (let w=0;w<unit.weapons.length;w++) {
            let weapon = DeepCopy(unit.weapons[w]);
            if (isNaN(weapon.range)) {ranged = weapon.name};
            //above line adds a ranged FF if has a ranged weapon, as not all units do
            if (fs && weapon.traits.includes("First Strike") === false) {continue};
            if (ccTargetIDs.length > 0 && weapon.range === "CC") {
                weapons.push(weapon);
            } else if (ccTargetIDs.length === 0 && weapon.range === "FF") {
                weapon.push(weapon);
            }
        }

        if (weapons.length === 0) {
            if (ccTargetIDs.length > 0) {
                weapons.push({name: "Assault Weapons", number: 1, traits: " "});
            } else if (ranged !== false) {
                weapons.push({name: ranged, number: ffAtt, traits: " "});
            }
        }


        let targetNum = 0;
        for (let w=0;w<weapons.length;w++) {
            let weapon = DeepCopy(weapons[w]);
            weapon.targetList = [...targetIDs]; //used to possibly transfer MW Hits
            let rolls = [];
            let needed = 10;
            if (weapon.range === "CC") {
                needed = unit.cc;
            } else if (weapon.range === "FF") {
                needed = unit.ff
            }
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

            ///need to sort casualties into formations, uses damageDone as each damge to war engine counts as a casualty
            if (AssaultInfo.casualties[formID]) {
                AssaultInfo.casualties[formID] += result.damageDone;
            } else {
                AssaultInfo.casualties[formID] = result.damageDone;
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