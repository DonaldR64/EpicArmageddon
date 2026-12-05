
const AssaultThree = () => {
    //clear hits and adjacent
    //collect first strike ids
    let firstStrikeIDs = [];
    _.each(AssaultInfo.attackerFormationIDs, formationID => {
        _.each(Formations[formationID].unitIDs, unitID => {
            Units[unitID].hits = [];
            Units[unitID].adjacent = 0;
            Units[unitID].usedWeapons = [];
            if (Units[unitID].firstStrikeCapable) {
                firstStrikeIDs.push(unitID);
            }
            AssaultInfo.attackerIDs.push(unitID);
        })
    })
    _.each(AssaultInfo.defenderFormationIDs, formationID => {
        _.each(Formations[formationID].unitIDs, unitID => {
            Units[unitID].hits = [];
            Units[unitID].adjacent = 0;
            Units[unitID].usedWeapons = [];
            if (Units[unitID].firstStrikeCapable) {
                firstStrikeIDs.push(unitID);
            }
            AssaultInfo.defenderIDs.push(unitID);
        })
    })

    if (firstStrikeIDs.length > 0) {
        SetupCard("Assault - First Strikes","",state.EA.factions[attacker][0]);
        AssaultAttacksLoop(firstStrikeIDs,true);
        outputCard.body.push("[hr]");
        AssaultDefenseLoop(AssaultInfo.attacker);
        let defender = AssaultInfo.attacker === 0 ? 1:0;
        AssaultDefenseLoop(defender);
        PrintCard();
    }


























}