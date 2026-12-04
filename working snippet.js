
const AssaultThree = () => {
    //clear hits and adjacent
    //collect first strike ids
    let firstStrikeIDs = [];
    _.each(AssaultInfo.attackerFormationIDs, formationID => {
        _.each(Formations[formationID].unitIDs, unitID => {
            Units[unitID].hits = [];
            Units[unitID].adjacent = 0;
            if (Units[unitID].firstStrikeCapable) {
                firstStrikeIDs.push(unitID);
            }
        })
    })
    _.each(AssaultInfo.defenderFormationIDs, formationID => {
        _.each(Formations[formationID].unitIDs, unitID => {
            Units[unitID].hits = [];
            Units[unitID].adjacent = 0;
            if (Units[unitID].firstStrikeCapable) {
                firstStrikeIDs.push(unitID);
            }
        })
    })

    //run through any units with First Strike, these all happen first but simultaneously
    //have to check if appropriate target for the weapon with first strike
    //if weapon also has extra attack, dont mark unit done




























}