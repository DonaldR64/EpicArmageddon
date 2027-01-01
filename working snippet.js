const Load = (msg) => {
    let Tag = msg.content.split(";");

    let transportUnitID = Tag[1];
    let transportUnit = Units[transportUnitID];
    let transportDetachment = Detachments[transportUnit.detachmentID];

    let passengerUnitID = Tag[2];
    let passengerUnit = Units[passengerUnitID];

    let passengerIDs = state.ID.passengerID[transportUnitID];
    let capacity = Element(passengerUnit.special,"Transport");
    capacity = parseInt(capacity.replace(/[^\d]/g,""));

    let offboard = HexMap[transportUnit.hexLabels[0]].offboard
    let distance = transportUnit.Distance(passengerUnit);

    let errorMsgs = [];

    let tmp = parseInt(transportUnit.token.get("bar4_value"));
    let pmp = parseInt(passengerUnit.token.get("bar4_value"));

    let cost = 2;
    if (transportDetachment.GetOrder() === "Charge") {
        cost = 4;
    }
    if (offboard) {cost = 0};

    if (tmp < cost) {
        errorMsgs.push("Transport does not have enough movement");
    }
    if (pmp < cost) {
        errorMsgs.push("Passenger does not have enough movement");
    }
    if (capacity - passengerIDs.length === 0) {
        errorMsgs.push("Transport is Full");
    }
    if (distance > 1 && offboard === false) {
        errorMsgs.push("Passenger has to be Adjacent");
    }

    if (errorMsgs.length > 0) {
        SetupCard(transportUnit.name,action,transportUnit.faction);
        _.each(errorMsgs, msg => {
            outputCard.body.push(msg);
        })
        PrintCard();
        return;
    }

    transportUnit.token.set("bar4_value",tmp - cost);
    passengerUnit.token.set("bar4_value",pmp - cost);

    let point =  PlayerBoxes[passengerUnit.player];
    let boxLabel = point.label();                
    MoveHex(boxLabel,passengerUnit);

    state.ID.passengerID[transportUnitID].push(passengerUnitID);

    transportUnit.token.set(SM.transport,true);
}


const Unload = (msg) => {
    if (!msg.selected) {return};
    let transportUnitID = msg.selected[0]._id;
    let transportUnit = Units[transportUnitID];
    let transportDetachment = Detachments[transportUnit.detachmentID];
    
    let passengerIDs = state.ID.passengerID[transportUnitID];

    let offboard = HexMap[transportUnit.hexLabels[0]].offboard

    let tmp = parseInt(transportUnit.token.get("bar4_value"));

    let cost = 2;
    if (transportDetachment.GetOrder() === "Charge") {
        cost = 4;
    }
    if (offboard) {cost = 0};

    let pCost = cost;
    if (transportUnit.special.includes("Assault Ramp")) {
        pCost = 0;
    }

    let errorMsgs = [];
    let passMsgs = [];

    if (tmp < cost) {
        errorMsgs.push("Transport does not have enough movement");
    }

    let dismounting = [];
    let passengers = [];
    _.each(passengerIDs, pID => {
        let passengerUnit = Units[pID];
        let pmp =  parseInt(passengerUnit.token.get("bar4_value"));
        if (pmp < pCost) {
            passMsgs.push(passengerUnit.name + " doesn't have enough movement");
            passengers.push(passengerUnit);
        } else {
            dismounting.push(passengerUnit);
        }
    })

    if (dismounting.length === 0) {
        errorMsgs.push("No Passengers have enough movement");
    }

    if (errorMsgs.length > 0 || passMsgs.length > 0) {
        SetupCard(transportUnit.name,action,transportUnit.faction);
        _.each(errorMsgs, msg => {
            outputCard.body.push(msg);
        })
        _.each(passMsgs, msg => {
            outputCard.body.push(msg);
        })
        PrintCard();
    }
    if (errorMsgs.length > 0) {return};

    transportUnit.token.set("bar4_value",tmp - cost);

    for (let i=0;i<dismounting.length;i++) {
        let dismounted = dismounting[i];
        MoveHex(dismounted,transportUnit.hexLabels[0]);
        toFront(dismounted);
        let pmp = parseInt(dismounted.token.get("bar4_value"));
        dismounted.token.set("bar4_value",pmp - pCost);
    }

    state.ID.passengerID[transportUnitID] = passengers;

    transportUnit.token.set(SM.transport,true);
}