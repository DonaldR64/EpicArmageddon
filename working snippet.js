const Ranged = (msg) => {
//"!Ranged;@{selected|token_id};@{target|token_id};" + weapon.name;
    if (Phases[state.ID.phaseNumber] !== "Combat") {return};
    let Tag = msg.content.split(";");
    let refShooter = Units[Tag[1]];
    let refTarget = Units[Tag[2]];
    let weaponName = Tag[3];

    let shooterDetachment = Detachments[refShooter.detachmentID];
    let targetDetachment = Detachments[refTarget.detachmentID];

    //check cover for target detachment
    let coverBenefit = Cover(targetDetachment);

    //build los list
    let rangedInfo = {}; //object keys are shooterIDs, contains list of valid targets
    let notes = []; //info on conditions

    for (let i=0;i<shooterDetachment.unitIDs.length; i++) {
        let shooter = Units[shooterDetachment.unitIDs[i]];
        let weapon = shooter.weapons.find(e => e.name === weaponName);
        if (!weapon) {
            notes.push(shooter.name + ": No " + weaponName);
            continue;
        };
        if (weapon.fired) {
            notes.push(shooter.name + ": Already Fired " + weaponName);
            continue;
        }

        let targetIDs = [];
        for (let j=0;j<targetDetachment.unitIDs.length;j++) {
            let target = Units[targetDetachment.unitIDs[j]];
            let losResult = LOS(shooter,target);
//indirect in here
            if (losResult.los === false) {continue}
            let distance = losResult.distance;
            let arc = losResult.arc;
            if (distance > weapon.longRange) {continue};
            if (weapon.traits.includes("Arc")) {
                let traits = weapon.traits.split(",");
                let element = traits.find(e => e.includes("Arc")) ;
                if (element.includes(arc) === false) {
                    continue;
                }
            }
            targetIDs.push(target.id);
        }

        if (targetIDs.length === 0) {
            notes.push(shooter.name + ": No Targets in Weapon Range/Arc or LOS");
            continue;
        }

        //sort based on range, placing command at end
        targetIDs.sort((a,b) => {
            let unit1 = Units[a];
            let unit2 = Units[b];
            if (unit2.rank > unit1.rank) {return 1};
            if (unit2.rank < unit1.rank) {return -1};
            if (shooter.Distance(unit2) > shooter.Distance(unit1)) {return 1};
            if (shooter.Distance(unit2) < shooter.Distance(unit1)) {return -1};
            return 0;
        })

_.each(targetIDs, id => {
    log(Units[id].name);
})


        rangedInfo[shooter.id] = targetIDs;
    }

    log(rangedInfo)
    log(notes)
    //place the notes in the first line with weaponName being fired as a tip









}



const Cover = (detachment) => {
    let targetsWithCover = 0;
    let coverBenefit = false;

    for (let i=0;i<detachment.unitIDs.length;i++) {
        let target = Units[detachment.unitIDs[i]];
        let cover = HexMap[target.hexLabels[0]].cover[target.pc];
        if (cover === true) {targetsWithCover++};
    }
    if (targetsWithCover >= detachment.unitIDs.length/2) {
        coverBenefit = true;
    }

    return coverBenefit;
}