
const AssaultThree = () => {
    //clear hits and adjacent
    _.each(AssaultInfo.attackerFormationIDs, formationID => {
        _.each(Formations[formationID].unitIDs, unitID => {
            Units[unitID].hits = [];
            Units[unitID].adjacent = 0;
        })
    })
    _.each(AssaultInfo.defenderFormationIDs, formationID => {
        _.each(Formations[formationID].unitIDs, unitID => {
            Units[unitID].hits = [];
            Units[unitID].adjacent = 0;
        })
    })


    



























}