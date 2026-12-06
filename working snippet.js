
const AssaultThree = () => {
    //clear hits and adjacent
    //collect first strike ids
    //create master array of all units in fight
    let attacker = AssaultInfo.attacker;
    let defender = attacker === 0 ? 1:0;
    let firstStrikeIDs = [[],[]];
    AssaultInfo.defenderIDs = [];
    AssaultInfo.attackerIDs = [];
    _.each(AssaultInfo.defenderFormationIDs, formationID => {
        _.each(Formations[formationID].unitIDs, unitID => {
            Units[unitID].hits = [];
            Units[unitID].adjacent = 0;
            Units[unitID].usedWeapons = [];
            if (Units[unitID].firstStrikeCapable) {
                firstStrikeIDs[defender].push(unitID);
            }
            AssaultInfo.defenderIDs.push(unitID);
        })
    })
    _.each(AssaultInfo.attackerFormationIDs, formationID => {
        _.each(Formations[formationID].unitIDs, unitID => {
            Units[unitID].hits = [];
            Units[unitID].adjacent = 0;
            Units[unitID].usedWeapons = [];
            //check if is an 'Involved' unit - within 6 of a defender and has LOS 
            let involved = false;
            for (let i=0;i<AssaultInfo.defenderIDs.length;i++) {
                let unit2 = AssaultInfo.defenderIDs[i];
                let los = LOS(Units[unitID],unit2);
                if (los.los && los.distance <= 6) {
                    involved = true;
                    break;
                }
            }
            if (involved) {
                if (Units[unitID].firstStrikeCapable) {
                    firstStrikeIDs[attacker].push(unitID);
                }
                AssaultInfo.attackerIDs.push(unitID);
            }
        })
    })


    //first strikes
    if (firstStrikeIDs[attacker].length > 0 || firstStrikeIDs[defender].length > 0) {
        SetupCard("Assault - First Strikes","",state.EA.factions[attacker][0]);
        if (firstStrikeIDs[attacker].length > 0) {
            outputCard.body.push(Factions[attacker][0] + " - First Strike");
            AssaultAttacksLoop(firstStrikeIDs[attacker],true);
            outputCard.body.push("[hr]");
        }
        if (firstStrikeIDs[defender].length > 0) {
            outputCard.body.push(Factions[defender][0] + " - First Strike");
            AssaultAttacksLoop(firstStrikeIDs[defender],true);
            outputCard.body.push("[hr]");
        }
        outputCard.body.push("[hr]");
        AssaultDefenseLoop(attacker);
        outputCard.body.push("[hr]");
        AssaultDefenseLoop(defender);
        PrintCard();
        if (AssaultInfo.criticals.length > 0) {
            _.each(AssaultInfo.criticals, critical => {
                if (critical.type === "Explosion") {
                    Explosion(critical.hexLabel);
                }
            })
        }
        AssaultInfo.criticals = [];
    }
    //main combat
    SetupCard("Assault - Main Combat","",state.EA.factions[attacker][0]);
    AssaultAttacksLoop(AssaultInfo.attackerIDs)
    outputCard.body.push("[hr]");
    AssaultAttacksLoop(AssaultInfo.defenderIDs)
    outputCard.body.push("[hr]");
    outputCard.body.push("[hr]");
    AssaultDefenseLoop(attacker);
    outputCard.body.push("[hr]");
    AssaultDefenseLoop(defender);
    PrintCard();
    if (AssaultInfo.defenderIDs.length === 0 && AssaultInfo.attackerIDs.length > 0 || AssaultInfo.attackerIDs.length === 0) {
        EndAssault();
    } else {
        SupportingFire();
    }
}

const SupportingFire = () => {
    //check if any formations in 6 of an enemy
    //ignore if broken or marched
    let keys = Object.keys(Formations);
    let attacker = AssaultInfo.attacker;
    let defender = attacker === 0 ? 1:0;    
    AssaultInfo.supportingFormationIDs = [[],[]];
    AssaultInfo.supportingIDs = [[],[]];

    sfLoop:
    for (let i=0;i<keys.length;i++) {
        let formation = Formations[keys[i]];
        if (AssaultInfo.attackerFormationIDs.includes(formation.id)) {continue};
        if (AssaultInfo.defenderFormationIDs.includes(formation.id)) {continue};
        if (formation.Broken()) {continue};
        if (formation.action === "March") {continue};
        for (let j=0;j<formation.unitIDs.length;j++) {
            let unit1 = Units[formation.unitIDs[j]];
            if (formation.player === attacker) {
                for (let k=0;k<AssaultInfo.defenderIDs.length;k++) {
                    let unit2 = Units[AssaultInfo.defenderIDs[k]];
                    let dist = unit2.Distance(unit1);
                    if (dist > 6) {continue};
                    let los = LOS(unit1,unit2);
                    if (los.los) {
                        AssaultInfo.supportingFormationIDs[formation.player].push(formation.id);
                        AssaultInfo.supportingIDs[formation.player].push(unit1.id);
                        break;
                    }
                }
            } else {
                for (let k=0;k<AssaultInfo.attackerIDs.length;k++) {
                    let unit2 = Units[AssaultInfo.attackerIDs[k]];
                    let dist = unit2.Distance(unit1);
                    if (dist > 6) {continue};
                    let los = LOS(unit1,unit2);
                    if (los.los) {
                        AssaultInfo.supportingFormationIDs[formation.player].push(formation.id);
                        AssaultInfo.supportingIDs[formation.player].push(unit1.id);
                        break;
                    }
                }
            }
        }
    }
    if (AssaultInfo.supportingIDs[0].length > 0 || AssaultInfo.supportingIDs[1].length > 0) {
        SetupCard("Supporting Fire","",state.EA.factions[attacker][0]);
        if (AssaultInfo.supportingIDs[attacker].length > 0) {
            outputCard.body.push(Factions[attacker][0] + " - Supporting Fire");
            AssaultAttacksLoop(AssaultInfo.supportingIDs[attacker]);
            outputCard.body.push("[hr]");
        }
        if (AssaultInfo.supportingIDs[defender].length > 0) {
            outputCard.body.push(Factions[defender][0] + " - Supporting Fire");
            AssaultAttacksLoop(AssaultInfo.supportingIDs[defender]);
            outputCard.body.push("[hr]");
        }
        outputCard.body.push("[hr]");
        AssaultDefenseLoop(attacker);
        outputCard.body.push("[hr]");
        AssaultDefenseLoop(defender);
        PrintCard();
        if (AssaultInfo.criticals.length > 0) {
            _.each(AssaultInfo.criticals, critical => {
                if (critical.type === "Explosion") {
                    Explosion(critical.hexLabel);
                }
            })
        }
        AssaultInfo.criticals = [];
    }
    EndAssault();
}

const AttackersWin = (info) => {
    let attacker = AssaultInfo.attacker;
    let defender = attacker === 0 ? 1:0;
    SetupCard("Attackers Win","",state.EA.factions[attacker][0]);
    if (info === "Defenders Destroyed") {
        outputCard.body.push("All Defenders Destroyed");
    } else {
        let per = Math.max(Math.ceil(info/AssaultInfo.defenderFormationIDs.length),1);
        for (let i=0;i<AssaultInfo.defenderFormationIDs.length;i++) {
            let formation = Formations[AssaultInfo.defenderFormationIDs[i]];
            let casualties = Math.min(per,info);
            if (casualties > 0) {
                formation.Casualties(casualties);
                info -= casualties;
            }
        }
        _.each(AssaultInfo.defenderFormationIDs, formationID => {
            let formation = Formations[AssaultInfo.defenderFormationIDs[formationID]];
            if (formation) {
                formation.AddBM(30);
            }
        })
    }
    let supportingFormationIDs = AssaultInfo.supportingFormationIDs[defender];
    if (supportingFormationIDs.length > 0) {
        outputCard.body.push("Supporting Formations gain 1 Blast Marker");
        _.each(supportingFormationIDs, formID => {
            let formation = Formations[formID];
            formation.AddBM(1);
        })
    }
    //attackers take BMs
    _.each(AssaultInfo.attackerFormationIDs, formID => {
        let formation = Formations[formID];
        if (formation) {
            let bm = AssaultInfo.casualties[formID] || 0;
            formation.AddBM(0,true);
        }
    })
    outputCard.body.push("Attacking Units may consolidate");
    PrintCard();
    ClearAssaultInfo();
}

const DefendersWin = (info) => {
    let attacker = AssaultInfo.attacker;
    let defender = attacker === 0 ? 1:0;
    SetupCard("Defenders Win","",state.EA.factions[defender][0]);
    if (info === "Attackers Destroyed") {
        outputCard.body.push("All Initial Attackers Destroyed");
        info = 0; //could be non-engaged attackers, this sees that they break but take no casualties
    } 
    let per = 0; //per formation casualties
    if (AssaultInfo.attackerFormationIDs.length > 0) {
        per = Math.max(Math.ceil(info/AssaultInfo.attackerFormationIDs.length),1);
    }
    for (let i=0;i<AssaultInfo.attackerFormationIDs.length;i++) {
        let formation = Formations[AssaultInfo.attackerFormationIDs[i]];
        let casualties = Math.min(per,info);
        if (casualties > 0) {
            formation.Casualties(casualties);
            info -= casualties;
        }
    }
    //break remaining formations
    _.each(AssaultInfo.attackerFormationIDs, formationID => {
        let formation = Formations[AssaultInfo.attackerFormationIDs[formationID]];
        if (formation) {
            formation.AddBM(30);
        }
    })
    let supportingFormationIDs = AssaultInfo.supportingFormationIDs[attacker];
    if (supportingFormationIDs.length > 0) {
        outputCard.body.push("Supporting Formations gain 1 Blast Marker");
        _.each(supportingFormationIDs, formID => {
            let formation = Formations[formID];
            formation.AddBM(1);
        })
    }
    //defenders take BMs
    _.each(AssaultInfo.defenderFormationIDs, formID => {
        let formation = Formations[formID];
        if (formation) {
            let bm = AssaultInfo.casualties[formID] || 0;
            formation.AddBM(0,true);
        }
    })
    outputCard.body.push("Defending Units may consolidate");
    PrintCard();
    ClearAssaultInfo();
}

const Contested = () => {
    //rolls
    let attacker = AssaultInfo.attacker;
    let defender = attacker === 0 ? 1:0;
    let attackerRolls = [randomInteger(6),randomInteger(6)].sort().reverse();
    let defenderRolls = [randomInteger(6),randomInteger(6)].sort().reverse();
    let attackerTotal = attackerRolls[0];
    let defenderTotal = defenderRolls[0];
    let attTip = "Rolls: " + attackerRolls.toString();
    let defTip = "Rolls: " + defenderRolls.toString();

    //kills
    let attackerKills = 0;
    let defenderKills = 0;
    let keys = Object.keys(AssaultInfo.casualties);
    for (let i=0;i<keys.length;i++) {
        let formation = Formations[keys[i]];
        if (formation.player === attacker) {
            defenderKills += AssaultInfo.casualties[keys[i]];
        }
        if (formation.player === defender) {
            attackerKills += AssaultInfo.casualties[keys[i]];
        }
    }
    attackerTotal += attackerKills;
    defenderTotal += defenderKills;
    attTip += "<br>Kills: +" + attackerKills;
    defTip += "<br>Kills: +" + defenderKills;

    //numbers remaining and blast markers
    let attackerBM = 0;
    let defenderBM = 0;
    let attackerNumber = 0;
    let defenderNumber = 0;

    _.each(AssaultInfo.attackerFormationIDs, formationID => {
        let formation = Formations[formationID];
        _.each(formation.unitIDs, unitID => {
            let unit = Units[unitID];
            if (unit.id === formation.leaderID) {
                if (formation.Broken()) {
                    attackerBM += formation.unitIDs.length;
                } else {
                    attackerBM += parseInt(unit.token.get("bar3_value"));
                }
            }
            attackerNumber += unit.dc;
        })
    })
    _.each(AssaultInfo.defenderFormationIDs, formationID => {
        let formation = Formations[formationID];
        _.each(formation.unitIDs, unitID => {
            let unit = Units[unitID];
            if (unit.id === formation.leaderID) {
                if (formation.Broken()) {
                    defenderBM += formation.unitIDs.length;
                } else {
                    defenderBM += parseInt(unit.token.get("bar3_value"));
                }
            }
            attackerNumber += unit.dc;
        })
    })
    if (attackerNumber > defenderNumber) {
        attackerTotal ++
        attTip += "<br>More Units +1";
    };
    if (defenderNumber > attackerNumber) {
        defenderTotal ++
        defTip += "<br>More Units +1";
    };
    if (attackerNumber > 2 * defenderNumber) {
        attackerTotal ++
        attTip += "<br>2x More Units +1";
    };
    if (defenderNumber > 2 * attackerNumber) {
        defenderTotal ++
        defTip += "<br>2x More Units +1";
    };
    if (attackerBM === 0) {
        attackerTotal++;
        attTip += "<br>No Blast Markers +1";
    }
    if (defenderBM === 0) {
        defenderTotal++;
        defTip += "<br>No Blast Markers +1";
    }
    if (attackerBM < defenderBM) {
        attackerTotal++;
        attTip += "<br>Fewer Blast Markers +1";
    }
    if (defenderBM < attackerBM) {
        defenderTotal++;
        attTip += "<br>Fewer Blast Markers +1";
    }

    let delta = attackerTotal - defenderTotal;


    if (delta > 0) {
        AttackersWin(delta);
    } else if (delta < 0) {
        DefendersWin(Math.abs(delta));
    } else {
        SetupCard("Tie!","","Neutral");
        let attTip = '[' + attackerTotal + '](#" class="showtip" title="' + attTip + ')';
        let defTip = '[' + defenderTotal + '](#" class="showtip" title="' + defTip + ')';
        outputCard.body.push("Attacker: " + attTip);
        outputCard.body.push("Defender: " + defTip);
        outputCard.body.push("[hr]");
        outputCard.body.push("Both Sides Units may make Counter-Charge Moves");
        outputCard.body.push("Then Fight another Assault Round");
        PrintCard();
    }
}


const ClearAssaultInfo = () => {
    AssaultInfo = {
        attacker: 2,
        attackerFormationIDs: [],
        attackerIDs: [],
        defenderFormationIDs: [],
        defenderIDs: [],
        criticals: [],
        supportingFormationIDs: [[],[]],
        supportingIDs:[[],[]],
        casualties: {}, //sorted by formationID,
    }
}



