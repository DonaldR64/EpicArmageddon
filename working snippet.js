const GroupLOS = (msg) => {
    let id = msg.selected[0]._id;
    let shooter = Units[id];
    let shooterFormation = Formations[shooter.formationID];

    SetupCard("LOS Check","",shooter.faction);

    let sc = HexMap[Units[shooterFormation.leaderID].hexLabels[0]].centre;

    let colours = ["#000000","#ff0000","#ff80ed","#00ffff","#ffffff","#008080","#ffd700","#0000ff","#ffa500","#40e0d0","#b0e0e6","#d3ffce","#ff7373","#bada55","#666666","#800000","#00ff00","#fff68f","#800080","#ff00ff","#065535"];
    let c = 0;

    let keys = Object.keys(Formations);
    for (let i=0;i<keys.length;i++) {
        let targetFormation = Formations[keys[i]];
        if (targetFormation.player === shooterFormation.player) {continue};
        let formationLOS = FormationLOS(shooterFormation,targetFormation);
        if (formationLOS.noTargets) {continue};

        outputCard.body.push("[" + colours[c] + "]&#9632;[/#]" + targetFormation.name + " in LOS");

        if (formationLOS.infantryInCover) {
            outputCard.body.push("   Infantry in Cover");
        }
        if (formationLOS.vehiclesInCover) {
            outputCard.body.push("   Vehicles in Cover");
        }

        outputCard.body.push("   Avg. Range: " + formationLOS.averageRange);

        let tc = HexMap[Units[targetFormation.leaderID].hexLabels[0]].centre;

        DrawLine(sc, tv, colours[c], "LOS");
        outputCard.body.push("[hr]");
        c++;
        if (c >= colours.length) {c=0};
    }

    PrintCard();
}