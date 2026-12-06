
const AssaultThree = () => {
    //clear hits and adjacent
    //collect first strike ids
    //create master array of all units in fight
    let attacker = AssaultInfo.attacker;
    let defender = attacker === 0 ? 1:0;
    let firstStrikeIDs = [[],[]];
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
    sfLoop:
    for (let i=0;i<keys.length;i++) {
        let formation = Formations[keys[i]];
        if (AssaultInfo.attackerFormationIDs.includes(formation.id)) {continue};
        if (AssaultInfo.defenderFormationIDs.includes(formation.id)) {continue};
        if (formation.Broken()) {continue};
        if (formation.action === "March") {continue};
        for (let j=0;j<formation.unitIDs.length;j++) {
            let unit1 = Units[formation.unitIDs[j]];
            if (formation.player === AssaultInfo.attacker) {
                for (let k=0;k<AssaultInfo.defenderIDs.length;k++) {
                    let unit2 = Units[AssaultInfo.defenderIDs[k]];
                    let los = LOS(unit1,unit2);
                    if (los.los && los.distance <= 6) {
                        AssaultInfo.supportingFormationIDs[formation.player].push(formation.id);
                        continue sfLoop;
                    }
                }
            }
        }
    }








}