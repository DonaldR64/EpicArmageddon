const EA = (() => {
    const version = '2026.12.21';
    if (!state.EA) {state.EA = {}};

    const pageInfo = {};
    const rowLabels = ["A","B","C","D","E","F","G","H","I","J","K","L","M","N","O","P","Q","R","S","T","U","V","W","X","Y","Z","AA","AB","AC","AD","AE","AF","AG","AH","AI","AJ","AK","AL","AM","AN","AO","AP","AQ","AR","AS","AT","AU","AV","AW","AX","AY","AZ","BA","BB","BC","BD","BE","BF","BG","BH","BI"];

    const FormationMarkers = ["Plus-1d4::2006401","Minus-1d4::2006429","Plus-1d6::2006402","Minus-1d6::2006434","A::6001458","B::6001459","C::6001460","D::6001461","E::6001462","F::6001463","G::6001464","H::6001465","I::6001466","J::6001467","L::6001468","M::6001469","O::6001471","P::6001472","Q::6001473","R::6001474","S::6001475"];

    let Units = {};
    let Formations = {};
    let HexMap = {}; 
    let PlayerBoxes = ["",""];
    let strategyFlag = [false,false];
    let Craftworlds = ["Biel-Tan","Ulthwe","Iyanden","Saim-Hann","Exodites"];
    let AssaultInfo = {
        attacker: 2,
        attackerFormationIDs: [],
        attackerIDs: [],
        defenderFormationIDs: [],
        defenderIDs: [],
        criticals: [],
        supportingFormationIDs: [[],[]],
        supportingIDs:[[],[]],
        casualties: {}, //sorted by formationID,
        fxArray: [],
    }
    let commanderFlag = false;
    let intermingledIDs = [];
    let directFirePair = {
        shooterFormationID: "",
        targetFormationID: "",
    }


    let startTime;
    let HexSize, HexInfo, DIRECTIONS;

    //math constants
    const M = {
        f0: Math.sqrt(3),
        f1: Math.sqrt(3)/2,
        f2: 0,
        f3: 3/2,
        b0: Math.sqrt(3)/3,
        b1: -1/3,
        b2: 0,
        b3: 2/3,
    }


    const MoveMarkers = ["https://files.d20.io/images/344441274/R0eEVMFzhYmwv6rigIA7GA/thumb.png?1685718541","https://s3.amazonaws.com/files.d20.io/images/435360245/m3tKJi3Pqb_40g75O6ouSg/thumb.png?1743563856","https://s3.amazonaws.com/files.d20.io/images/435360246/pXI3HBrGMZ05ldDfH-zYCQ/thumb.png?1743563856","https://s3.amazonaws.com/files.d20.io/images/435360229/JKMY922qxhf0E3z1l10jQg/thumb.png?1743563856","https://s3.amazonaws.com/files.d20.io/images/435360228/YDGEQNR_qVFprdHJSjYNPg/thumb.png?1743563856","https://s3.amazonaws.com/files.d20.io/images/435360232/1TysQcieJ5zbgYvXV4pqiA/thumb.png?1743563857","https://s3.amazonaws.com/files.d20.io/images/435360240/KfCmoF5WyWTStCWOTPrkJg/thumb.png?1743563856","https://s3.amazonaws.com/files.d20.io/images/435360230/zjvzMFGWotZUORDeIVXrEw/thumb.png?1743563856","https://s3.amazonaws.com/files.d20.io/images/435360226/-TXBFvMfahwOIjXEuS0mTQ/thumb.png?1743563856","https://s3.amazonaws.com/files.d20.io/images/435360237/gEr7oP4z0ByUKTXpvSHYQQ/thumb.png?1743563856","https://s3.amazonaws.com/files.d20.io/images/435360241/2HAnTYlC0uVR6mqyMoaACA/thumb.png?1743563856","https://s3.amazonaws.com/files.d20.io/images/435360244/CDOLr8RkQ-pPhwjaOHTbEA/thumb.png?1743563856","https://s3.amazonaws.com/files.d20.io/images/435360243/023KSjjB8QHtrMNbuO3ENQ/thumb.png?1743563856","https://s3.amazonaws.com/files.d20.io/images/435360242/xx2msq4HjqRN5dUaPl0vfA/thumb.png?1743563857","https://s3.amazonaws.com/files.d20.io/images/435360236/L-iuGURhzreq2t2mKOj3Qg/thumb.png?1743563856","https://s3.amazonaws.com/files.d20.io/images/435360247/v2Y15K10F2qZK268wPzYyw/thumb.png?1743563856","https://s3.amazonaws.com/files.d20.io/images/435360239/SXny1fVCh5PeYxLGtnoPTA/thumb.png?1743563856","https://s3.amazonaws.com/files.d20.io/images/435360233/EdB3z27csNyykkc2lWTefw/thumb.png?1743563856","https://s3.amazonaws.com/files.d20.io/images/435360227/JpFvEVLKlKV6n6JsE8zrVg/thumb.png?1743563856","https://s3.amazonaws.com/files.d20.io/images/435360234/5b2XrhzPgfgjdoI5y97LnQ/thumb.png?174356385","https://s3.amazonaws.com/files.d20.io/images/435360238/_sWU7YtYJsWT1NZC-wb80Q/thumb.png?1743563857","https://s3.amazonaws.com/files.d20.io/images/435360231/n7HVTuMwWch59Aofq1v96w/thumb.png?1743563856","https://s3.amazonaws.com/files.d20.io/images/435360235/yVtSNUPJOkxq0n2_FknMcA/thumb.png?1743563856"];




    const DefineHexInfo = () => {
        HexSize = (70 * pageInfo.scale)/M.f0;
        if (pageInfo.type === "hex") {
            HexInfo = {
                size: HexSize,
                pixelStart: {
                    x: 35 * pageInfo.scale,
                    y: HexSize,
                },
                width: 70  * pageInfo.scale,
                height: pageInfo.scale*HexSize,
                xSpacing: 70 * pageInfo.scale,
                ySpacing: 3/2 * HexSize,
                directions: {
                    "Northeast": new Cube(1,-1,0),
                    "East": new Cube(1,0,-1),
                    "Southeast": new Cube(0,1,-1),
                    "Southwest": new Cube(-1,1,0),
                    "West": new Cube(-1,0,1),
                    "Northwest": new Cube(0,-1,1),
                },
                halfToggleX: 35 * pageInfo.scale,
                halfToggleY: 0,
            }
            DIRECTIONS = ["Northeast","East","Southeast","Southwest","West","Northwest"];
        } else if (pageInfo.type === "hexr") {
            //Hex H or Flat Topped
            HexInfo = {
                size: HexSize,
                pixelStart: {
                    x: HexSize,
                    y: 35 * pageInfo.scale,
                },
                width: pageInfo.scale*HexSize,
                height: 70  * pageInfo.scale,
                xSpacing: 3/2 * HexSize,
                ySpacing: 70 * pageInfo.scale,
                directions: {
                    "North": new Cube(0, -1, 1),
                    "Northeast": new Cube(1, -1, 0),
                    "Southeast": new Cube(1,0,-1),
                    "South": new Cube(0,1,-1),
                    "Southwest": new Cube(-1,1,0),
                    "Northwest": new Cube(-1,0,1),
                },
                halfToggleX: 0,
                halfToggleY: 35 * pageInfo.scale,
            }
            DIRECTIONS = ["North","Northeast","Southeast","South","Southwest","Northwest"];
        }
    }


    const SM = {
        reactor: "status_Core::7950364", 
        transport: "status_green",
        rally: "status_red",
    }; 

    let outputCard = {title: "",subtitle: "",faction: "",body: [],buttons: [],};

    const Factions = {
        "Neutral": {
            "image": "",
            "dice": "Neutral",
            "backgroundColour": "#FFFFFF",
            "titlefont": "Arial",
            "fontColour": "#0000ff",
            "borderColour": "#0000ff",
            "borderStyle": "5px ridge",
        },
        "Steel Legion": {
            "image": "https://files.d20.io/images/508648680/EUk1iSrBLuvC2W4Rh_UE0A/thumb.png?1795734625",
            "dice": "IG",
            "backgroundColour": "#ffffff",
            "titlefont": "Arial",
            "fontColour": "#000000",
            "borderColour": "#000000",
            "borderStyle": "5px groove",
            "strategy": 2,
        },
        "Collegia Titanica": {
            "image": "https://files.d20.io/images/507708819/hms3sPkiv0gTPDdmge7UaA/thumb.png?1794882695",
            "dice": "Loyalist",
            "backgroundColour": "#ffffff",
            "titlefont": "Arial",
            "fontColour": "#000000",
            "borderColour": "#BDB76B",
            "borderStyle": "5px groove",
            "strategy": 3,
        },
        "Blood Pact": {
            "image": "https://files.d20.io/images/507708996/EoMDSLLUFPULZ_dp--6xCg/thumb.png?1794882888",
            "dice": "Traitor",
            "backgroundColour": "#8b0000",
            "titlefont": "Arial",
            "fontColour": "#000000",
            "borderColour": "#000000",
            "borderStyle": "5px groove",
            "strategy": 1,

        },







    };


    //hill los will be based on rays
    //others as hex
    const AreaTerrain = {
        "#000000": {name: "Hill 1", level: 1},
        "#434343": {name: "Hill 2", level: 2},
        "#666666": {name: "Hill 3", level: 3},
        "#ff9900": {
            name: "Crops",
            terrainHeight: .5, 
            cover: {"Infantry": 6, "Vehicle": false}, 
            move: {"Infantry": 1, "Vehicle": 1, "War Engine": 1},
            los: "Obscures",  
            flammable: true,
            urban: false, 
        },



    }


    //hex los: Clear, Crops, Woods (2 hexes), Solid (Buildings etc)
    const HexTerrain = {
        "Woods": {
            name: "Woods",
            terrainHeight: 1, 
            cover: {"Infantry": 5, "Vehicle": false}, 
            move: {"Infantry": 1, "Vehicle": 2, "War Engine": 2},
            los: "Solid",
            flammable: true, 
            urban: false,        
        },
        "Light Trees": {
            name: "Light Trees",
            terrainHeight: 1, 
            cover: {"Infantry": 6, "Vehicle": false}, 
            move: {"Infantry": 1, "Vehicle": 2, "War Engine": 2},
            los: "Obscures",  
            flammable: true,
            urban: false,        
        },
        "Urban": {
            name: "Urban",
            terrainHeight: 1, 
            cover: {"Infantry": 4, "Vehicle": 5}, 
            move: {"Infantry": 1, "Vehicle": 2, "War Engine": 1000},
            los: "Solid",  
            flammable: true,
            urban: true,       
        },
        "Rough": {
            name: "Rough Ground",
            terrainHeight: 0, 
            cover: {"Infantry": 5, "Vehicle": 6}, 
            move: {"Infantry": 2, "Vehicle": 3, "War Engine": 3},
            los: "Normal", 
            flammable: false,
            urban: false,        
        },
        "Rubble": {
            name: "Rubble",
            terrainHeight: 0, 
            cover: {"Infantry": 5, "Vehicle": 6}, 
            move: {"Infantry": 2, "Vehicle": 3, "War Engine": 3},
            los: "Normal",
            flammable: false,
            urban: false,         
        },
        "BurntOut": {
            name: "BurntOut",
            terrainHeight: 0, 
            cover: {"Infantry":6, "Vehicle": false}, 
            move: {"Infantry": 1, "Vehicle": 1, "War Engine": 1},
            los: "Normal",
            flammable: false,
            urban: false,         
        },




        "Imperial Building 1": {
            name: "Imperial Building 1",
            terrainHeight: 1, 
            cover: {"Infantry": 4}, 
            move: {"Infantry": 1, "Vehicle": 1000, "War Engine": 1000},
            los: "Solid",   
            flammable: true,
            urban: true, 
        },
        "Imperial Building 2": {
            name: "Imperial Building 2",
            terrainHeight: 2, 
            cover: {"Infantry": 4}, 
            move: {"Infantry": 1, "Vehicle": 1000, "War Engine": 1000},
            los: "Solid",
            flammable: true,
            urban: true,          
        },

        "Water": {
            name: "Water",
            terrainHeight: 0, 
            cover: {"Infantry": false}, 
            move: {"Infantry": 1000, "Vehicle": 1000, "War Engine": 1000},
            los: "Normal", 
            flammable: false,
            urban: false,         
        },

    }

    function Shuffle(array) {
        const copy = [...array]; // Create a shallow copy to avoid mutating the original
        for (let i = copy.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1)); // Pick a random index from 0 to i
            [copy[i], copy[j]] = [copy[j], copy[i]]; // Swap elements
        }
        return copy;
    }






    //line line collision where line1 is pt1 and 2, line2 is pt 3 and 4
    const lineLine = (pt1,pt2,pt3,pt4) => {
        //calculate the direction of the lines
        uA = ( ((pt4.x-pt3.x)*(pt1.y-pt3.y)) - ((pt4.y-pt3.y)*(pt1.x-pt3.x)) ) / ( ((pt4.y-pt3.y)*(pt2.x-pt1.x)) - ((pt4.x-pt3.x)*(pt2.y-pt1.y)) );
        uB = ( ((pt2.x-pt1.x)*(pt1.y-pt3.y)) - ((pt2.y-pt1.y)*(pt1.x-pt3.x)) ) / ( ((pt4.y-pt3.y)*(pt2.x-pt1.x)) - ((pt4.x-pt3.x)*(pt2.y-pt1.y)) );
        if (uA >= 0 && uA <= 1 && uB >= 0 && uB <= 1) {
            intersection = {
                x: (pt1.x + (uA * (pt2.x-pt1.x))),
                y: (pt1.y + (uA * (pt2.y-pt1.y)))
            }
            return intersection;
        }
        return;
    }
   
 
    //polygon / line collisions where typically pt1 is shooter and pt2 is target
    const polyLine = (vertices,pt1,pt2) => {
        let len = (vertices.length - 1);
        let crossings = [];
        //go through each vertices, plus the next to create a line for checking intersection
        for (v=0;v<len;v++) {
            let pt3 = vertices[v];
            let pt4 = vertices[v+1];
            let point = lineLine(pt1,pt2,pt3,pt4);
            if (point) {
                crossings.push(point);
            }
        }
        return crossings;
    }







    //Classes
    class Point {
        constructor(x,y) {
            this.x = x;
            this.y = y;
        };
        toOffset() {
            let cube = this.toCube();
            let offset = cube.toOffset();
            return offset;
        };
        toCube() {
            let x = this.x - HexInfo.pixelStart.x;
            let y = this.y - HexInfo.pixelStart.y;
            let q,r;
            if (pageInfo.type === "hex") {
                q = (M.b0 * x + M.b1 * y) / HexInfo.size;
                r = (M.b3 * y) / HexInfo.size;
            } else if (pageInfo.type === "hexr") {
                q = (M.b3 * x) / HexInfo.size;
                r = (M.b1 * x + M.b0 * y) / HexInfo.size;
            }
            let cube = new Cube(q,r,-q-r).round();
            return cube;
        };
        distance(b) {
            return Math.sqrt(((this.x - b.x) * (this.x - b.x)) + ((this.y - b.y) * (this.y - b.y)));
        }
        label() {
            return this.toCube().label();
        }
    }

    class Offset {
        constructor(col,row) {
            this.col = col;
            this.row = row;
        }
        label() {
            let label = rowLabels[this.row] + (this.col + 1).toString();
            return label;
        }
        toCube() {
            let q,r;
            if (pageInfo.type === "hex") {
                q = this.col - (this.row - (this.row&1))/2;
                r = this.row;
            } else if (pageInfo.type === "hexr") {
                q = this.col;
                r = this.row - (this.col - (this.col&1))/2;
            }
            let cube = new Cube(q,r,-q-r);
            cube = cube.round(); 
            return cube;
        }
        toPoint() {
            let cube = this.toCube();
            let point = cube.toPoint();
            return point;
        }
    };

    class Cube {
        constructor(q,r,s) {
            this.q = q;
            this.r =r;
            this.s = s;
        }

        add(b) {
            return new Cube(this.q + b.q, this.r + b.r, this.s + b.s);
        }
        angle(b) {
            //angle between 2 hexes
            let origin = this.toPoint();
            let destination = b.toPoint();

            let x = Math.round(origin.x - destination.x);
            let y = Math.round(origin.y - destination.y);
            let phi = Math.atan2(y,x);
            phi = phi * (180/Math.PI);
            phi = Math.round(phi);
            phi -= 90;
            phi = Angle(phi);
            return phi;
        }        
        subtract(b) {
            return new Cube(this.q - b.q, this.r - b.r, this.s - b.s);
        }
        static direction(direction) {
            return HexInfo.directions[direction];
        }
        neighbour(direction) {
            //returns a hex (with q,r,s) for neighbour, specify direction eg. hex.neighbour("NE")
            return this.add(HexInfo.directions[direction]);
        }
        neighbours() {
            //all 6 neighbours
            let results = [];
            for (let i=0;i<DIRECTIONS.length;i++) {
                results.push(this.neighbour(DIRECTIONS[i]));
            }
            return results;
        }

        len() {
            return (Math.abs(this.q) + Math.abs(this.r) + Math.abs(this.s)) / 2;
        }
        distance(b) {
            return this.subtract(b).len();
        }
        lerp(b, t) {
            return new Cube(this.q * (1.0 - t) + b.q * t, this.r * (1.0 - t) + b.r * t, this.s * (1.0 - t) + b.s * t);
        }
        linedraw(b) {
            //returns array of hexes between this hex and hex 'b' excl. hex 'b'
            var N = this.distance(b);
            var a_nudge = new Cube(this.q + 1e-06, this.r + 1e-06, this.s - 2e-06);
            var b_nudge = new Cube(b.q + 1e-06, b.r + 1e-06, b.s - 2e-06);
            var results = [];
            var step = 1.0 / Math.max(N, 1);
            for (var i = 1; i < N; i++) {
                results.push(a_nudge.lerp(b_nudge, step * i).round());
            }
            return results;
        }

        linedraw2(b) {
            //returns array of hexes between this hex and hex 'b' incl. hex 'b', nudging other way from above 
            var N = this.distance(b);
            var a_nudge = new Cube(this.q - 1e-06, this.r - 1e-06, this.s + 2e-06);
            var b_nudge = new Cube(b.q - 1e-06, b.r - 1e-06, b.s + 2e-06);
            var results = [];
            var step = 1.0 / Math.max(N, 1);
            for (var i = 1; i < N; i++) {
                results.push(a_nudge.lerp(b_nudge, step * i).round());
            }
            return results;
        }
        label() {
            let offset = this.toOffset();
            let label = offset.label();
            return label;
        }
        radius(rad) {
            //returns array of hexes in radius rad
            //Not only is x + y + z = 0, but the absolute values of x, y and z are equal to twice the radius of the ring
            let results = [];
            let h;
            for (let i = 0;i <= rad; i++) {
                for (let j=-i;j<=i;j++) {
                    for (let k=-i;k<=i;k++) {
                        for (let l=-i;l<=i;l++) {
                            if((Math.abs(j) + Math.abs(k) + Math.abs(l) === i*2) && (j + k + l === 0)) {
                                h = new Cube(j,k,l);
                                results.push(this.add(h));
                            }
                        }
                    }
                }
            }
            return results;
        }

        ring(radius) {
            let results = [];
            let b = new Cube(-1 * radius,1 * radius,0);  //start at soutwest 
            let cube = this.add(b);
            for (let i=0;i<6;i++) {
                //for each direction
                for (let j=0;j<radius;j++) {
                    results.push(cube);
                    cube = cube.neighbour(DIRECTIONS[i]);
                }
            }
            return results;
        }

        round() {
            var qi = Math.round(this.q);
            var ri = Math.round(this.r);
            var si = Math.round(this.s);
            var q_diff = Math.abs(qi - this.q);
            var r_diff = Math.abs(ri - this.r);
            var s_diff = Math.abs(si - this.s);
            if (q_diff > r_diff && q_diff > s_diff) {
                qi = -ri - si;
            }
            else if (r_diff > s_diff) {
                ri = -qi - si;
            }
            else {
                si = -qi - ri;
            }
            return new Cube(qi, ri, si);
        }
        toPoint() {
            let x,y;
            if (pageInfo.type === "hex") {
                x = (M.f0 * this.q + M.f1 * this.r) * HexInfo.size;
                y = 3/2 * this.r * HexInfo.size;
            } else if (pageInfo.type === "hexr") {
                x = 3/2 * this.q * HexInfo.size;
                y = (M.f1 * this.q + M.f0 * this.r) * HexInfo.size;
            }
            x += HexInfo.pixelStart.x;
            y += HexInfo.pixelStart.y;
            let point = new Point(x,y);
            return point;
        }
        toOffset() {
            let col,row;
            if (pageInfo.type === "hex") {
                col = this.q + (this.r - (this.r&1))/2;
                row = this.r;
            } else if (pageInfo.type === "hexr") {
                col = this.q;
                row = this.r + (this.q - (this.q&1))/2;
            }
            let offset = new Offset(col,row);
            return offset;
        }
        whatDirection(b) {
            let delta = new Cube(b.q - this.q,b.r - this.r, b.s - this.s);
            let dir = "Unknown";
            let keys = Object.keys(HexInfo.directions);
            for (let i=0;i<6;i++) {
                let d = HexInfo.directions[keys[i]];
                if (d.q === delta.q && d.r === delta.r && d.s === delta.s) {
                    dir = keys[i];
                }
            }
            return dir
        }

     
    };

    class Hex {
        constructor(point) {
            this.centre = point;
            let offset = point.toOffset();
            this.offset = offset;
            this.tokenIDs = [];
            this.cube = offset.toCube();
            this.label = offset.label();

            this.terrain = ["Clear"];
            this.level = 0; //ground level
            this.height = 0; //height of terrain itself

            this.offboard = true;
            this.los = "Normal";
            this.cover = {"Infantry": false, "Vehicle": false};
            this.move = {"Infantry": 1, "Vehicle": 1, "War Engine": 1};

            this.road = false;
            this.rubble = false;
            this.fire = false;
            this.burntOut = false;
            this.flammable = false;
            this.urban = false;


            HexMap[this.label] = this;
        }


        Distance(b) {
            let dist = this.cube.distance(b.cube);
            return dist;
        }

        PlaceFire(comment = " starts ") {
            if (this.fire !== false) {return};
            if (this.burntOut !== false) {return};
            if (this.rubble !== false) {return};
            this.fire = CreateMarker(this,"Fire");
            outputCard.body.push("[hr]");
            outputCard.body.push("A Major Fire" + comment + "in Hex "+ label);
            for (let i=0;i<this.tokenIDs.length;i++) {
                let unit = Units[this.tokenIDs[i]];
                if (unit) {
                    outputCard.body.push(unit.name + " must retreat");
                }
            }
        }
        PlaceRubble() {
            if (this.fire !== false) {return};
            if (this.rubble !== false) {return};
            let fireToken = getObj("graphic",this.fire);
            if (fireToken) {fireToken.remove()};
            this.fire = false;
            this.rubble = CreateMarker(this,"Rubble");
            this.cover = HexTerrain.Rubble.cover;
            this.height = HexTerrain.Rubble.height;
            this.move = HexTerrain.Rubble.move;
            this.los = HexTerrain.Rubble.los;
            this.flammable = HexTerrain.Rubble.flammable;
            this.urban = HexTerrain.Rubble.urban;
            outputCard.body.push("[hr]");
            outputCard.body.push("Hex " + label + " turned to Rubble")
        }
        PlaceBurntOut() {
            if (this.burntOut !== false) {return};
            let fireToken = getObj("graphic",this.fire);
            if (fireToken) {fireToken.remove()};
            this.fire = false;
            this.burntOut = CreateMarker(this,"BurntOut");
            this.cover = HexTerrain.BurntOut.cover;
            this.height = HexTerrain.BurntOut.height;
            this.move = HexTerrain.BurntOut.move;
            this.los = HexTerrain.BurntOut.los;
            this.flammable = HexTerrain.BurntOut.flammable;
            this.urban = HexTerrain.BurntOut.urban;
        }






    }






    class Unit {
        constructor(id) {
            let token = getObj("graphic",id);
            if (!token) {return};
            let charID = token.get("represents");
            let char = getObj("character", charID); 
            if (!char) {return};
            let location = new Point(token.get("left"),token.get("top"));
            let hexLabel = location.label();
            let attributes = AttributeArray(char.id);  

            this.faction = attributes.faction || "Neutral";
            this.player = Player(this.faction);

            this.type = attributes.type;
            this.character = attributes.character === "1" ? true:false;
        
            this.speed = parseInt(attributes.speed);
            this.armour = parseInt(attributes.armour) || 7;
            this.cc = parseInt(attributes.cc) || 7;
            this.ff = parseInt(attributes.ff) || 7;
            this.init = parseInt(attributes.initiative);
            let s0 = attributes.special0 || "Nil";
            let s1 = attributes.special1 || "";
            let s2 = attributes.special2 || "";

            s0 = s0.replace(":",",").split(',').map(e => e.trim());
            s1 = s1.replace(":",",").split(",").map(e => e.trim());
            s2 = s2.replace(":",",").split(",").map(e => e.trim());
            this.special = [].concat(s0,s1,s2);
            this.critical = attributes.criticalhit;

            let dc = Element(this.special,"Damage Capacity") || "1";
            this.dc = parseInt(dc.replace(/[^\d]/g,""));

            let voidShields = Element(this.special,"Void Shields") || "0";
            this.voidShields = parseInt(voidShields.replace(/[^\d]/g,""));
            this.shieldRegen = this.voidShields > 0 ? true:false;
            

            this.height = (this.special.includes("Towering")) ? 1:0;
            this.large = (attributes.large === "1") ? true:false;
            this.unitSize = attributes.unitsize;


            let weapons = [];
            let maxRange = 0;
            this.barrageWeaponNames = []; 
            this.firstStrike = this.special.includes("First Strike") ? true:false;
            this.sniperWeaponNames = [];
            this.singleShotWeaponNames = [];
            this.directFire = false;
            this.indirectFire = false;

            for (let i=1;i<6;i++) {
                let equip = attributes["weapon" + i + "equipped"] || "Off";
                let wname = attributes["weapon" + i + "name"];
                if (equip === "Off") {continue};
                if (wname) {
                    wname = wname.trim();
                }
                if (!wname || wname === "") {
                    wname = attributes["weapon" + (i-1) + "name"];
                }
                let wnum = 1;
                if (wname.includes("x ")) {
                    wname = wname.split("x ");
                    wnum = wname[0].trim();
                    wname = wname[1].trim();
                }
                
                let wrange = attributes["weapon" + i + "range"]; //a # or FF or CC

                if (isNaN(wrange) === false) {
                    wrange = parseInt(wrange);
                    maxRange = Math.max(maxRange,wrange);
                    this.directFire = true;
                } else {
                    wrange = wrange.trim();
                }


                let wfp = attributes["weapon" + i + "fp"] || " ";
                if (wfp.includes("BP")) {
                    this.barrageWeaponNames.push(wname);
                }
                let wtraits = attributes["weapon" + i + "traits"] || " ";
                let wfx = attributes["weapon" + i + "fx"] || " ";
                let wsound = attributes["weapon" + i + "sound"] || " ";
                
                let warcs = [];
                if (wtraits.includes("Fixed Forward")) {
                    warcs.push("Fixed Forward");
                }
                if (wtraits.includes("Forward") && wtraits.includes("Fixed") === false) {
                    warcs.push("Forward");
                }
                if (wtraits.includes("Rear")) {
                    warcs.push("Rear");
                }
                if (wtraits.includes("Left")) {
                    warcs.push("Left")
                }
                if (wtraits.includes("Right")) {
                    warcs.push("Right")
                }
                if (wtraits.includes("First Strike") || wtraits.includes("Lightning Charge")) {
                    this.firstStrike = true;
                }

                if (wtraits.includes("Single Shot")) {
                    this.singleShotWeaponNames.push(wname);
                }
                if (wtraits.includes("Sniper")) {
                    this.sniperWeaponNames.push(wname);
                }
                if (wtraits.includes("Indirect")) {
                    this.indirectFire = true;
                }



                let weapon = {
                    name: wname,
                    number: wnum,
                    range: wrange,
                    arcs: warcs,
                    fp: wfp,
                    traits: wtraits,
                    fx: wfx,
                    sound: wsound,
                }

                weapons.push(weapon);
            }
//log(weapons)

            this.weapons = weapons;
            this.maxRange = maxRange;

            this.name = token.get("name");
            this.id = id;
            this.charName = attributes.displayname;
            this.charID = charID;
            this.token = token;

            this.hexLabels = [hexLabel]; //current location
            if (this.large) {
                let neighbours = HexMap[hexLabel].cube.neighbours();
                _.each(neighbours, cube => {
                    this.hexLabels.push(cube.label());
                })
            }

            this.startHexLabel = hexLabel;
            
            let formationID = "";
            if (state.EA.unitInfo[id]) {
                formationID = state.EA.unitInfo[id];
            }
            this.formationID = formationID;
            this.hits = []; //used during direct fire
            this.adjacent = 0; //used during CC
            this.usedWeapons = [];

            let transportID = Object.keys(state.EA.passengerID).find(key => state.EA.passengerID[key] === id) || "";

            this.moveType = this.type;
            if (this.type.includes("Vehicle")) {this.moveType = "Vehicle"};
            if (this.special.includes("Mounted")) {this.moveType = "Vehicle"};

            Units[id] = this;
            //log(this)

            _.each(this.hexLabels, hexLabel => {
                if (HexMap[hexLabel].tokenIDs.includes(this.id) === false) {
                    HexMap[hexLabel].tokenIDs.push(this.id);
                }
            })






        }


        Distance(b) {
            //is either a passenger - if so, get hexlabel for transport
            let hlAs = this.hexLabels;
            let hlBs = b.hexLabels;
            let trans1, trans2;
            if (this.token.get(SM.transport)) {
                trans1 = Units[this.transportID];
                if (trans1) {
                    hlAs = Units[this.transportID].hexLabels;
                }
            }
            if (b.token.get(SM.transport)) {
                trans2 = Units[b.transportID];
                if (trans2) {
                    hlBs = Units[b.transportID].hexLabels;
                }
            }

            //find closest distance
            let distance = 1000;
            _.each(hlAs, hlA => {
                _.each(hlBs, hlB => {
                    distance = Math.min(HexMap[hlA].Distance(HexMap[hlB]), distance);
                })
            })

            return distance;
        }

        HexDistance(hexLabel) {
            let distance = 1000;
            _.each(this.hexLabels, hexLabel2 => {
                distance = Math.min(HexMap[hexLabel2].Distance(HexMap[hexLabel]), distance);
            })
            return distance;
        }

        InterLabels(unit2) {
            let labels = [];
            _.each(this.hexLabels, hexLabel => {
                _.each(unit2.hexLabels, hexLabel2 => {
                    let labels1 = (HexMap[hexLabel].cube.linedraw(HexMap[hexLabel2].cube)).map(e => e.label());
                    let labels2 = (HexMap[hexLabel].cube.linedraw2(HexMap[hexLabel2].cube)).map(e => e.label());
                    labels = labels.concat(labels1, labels2);
                })
            })
            return labels;
        }


        MakeLeader(bm = 0) {
            let formation = Formations[this.formationID];
            let health = 0;
            _.each(formation.unitIDs, unitID => {
                health += Units[unitID].dc;
            })


            let auraColour = "#000000";
            if (formation.action === "Overwatch") {
                auraColour = "#9900ff";
            }
            if (!formation.action || formation.action === "") {
                auraColour = "#00ff00";
            }
            let oldAura = this.token.get("aura1_color");
            let oldOption = this.token.get("aura1_options");


            this.token.set({
                aura1_color: auraColour,
                aura1_opacity: 1,
                aura1_radius: 0.1,
                showplayers_aura1: true,
                aura1_options: "circleborder",
                bar3_value: bm,
                bar3_max: health,
                showplayers_bar3: true,
                aura1_options: (this.special.includes("Support")) ? "hexborder":"circleborder",
            })
            //below only happens if swapping
            if (formation.leaderID !== this.id) {
                let oldLeader = Units[formation.leaderID];
                if (oldLeader) {
                    oldLeader.token.set({
                        aura1_color: oldAura,
                        showplayers_bar3: false,
                        aura1_options: oldOption,
                    })
                }
            }
            formation.leaderID = this.id;
        }

        Destroy(lastHit,crossfire = false) {
            let passengerIDs = [];
            if (state.EA.passengerID[this.id]) {
                _.each(state.EA.passengerID[this.id], id => {
                    passengerIDs.push(id);
                })
            }

            let index = AssaultInfo.attackerIDs.indexOf(this.id);
            if (index > -1) {
                AssaultInfo.attackerIDs.splice(index,1);
            }
            index = AssaultInfo.defenderIDs.indexOf(this.id);
            if (index > -1) {
                AssaultInfo.defenderIDs.splice(index,1);
            }
            this.token.set("status_dead",true);
            this.token.set("layer","map");
            let formation = Formations[this.formationID]
            formation.RemoveUnit(this.id);//will also select new leader if needed in this routine
            let transportsHexLabel = this.hexLabels[0];
            let poppedUp = false;
            if (this.token.get("aura1_options") === "hexborder") {
                //overwatch fire against a popped up vehicle
                poppedUp = true;
            }

            _.each(this.hexLabels, hexLabel => {
                index = HexMap[hexLabel].tokenIDs.indexOf(this.id);
                if (index > -1) {
                    HexMap[hexLabel].tokenIDs.splice(index,1);
                }
            })

            delete Units[this.id];

            let passengerInfo = {
                casualties: [],
                bm: 0,
            }

            if (passengerIDs.length > 0) {
                _.each(passengerIDs, id => {
                    let passenger = Units[id];
                    let formID = passenger.formationID;
                    passenger.hits = [lastHit];
                    let transport = true;
                    if (poppedUp) {
                        transport = "Popped Up";
                    }


                    let result = passenger.Damage(crossfire,transport);
                    outputCard.body.push("P: " + passenger.name + ": " + result.finalStatus);
                    if (result.casualty === true) {
                        passengerInfo.casualties.push(formID)
                    } else {
                        // move passenger to transport location
                        MoveHex(transportsHexLabel,passenger);
                        passenger.token.set(SM.transport,false);
                        passenger.token.set("bar4_value",0);
                        passenger.token.set("bar4_max",0);
                        passenger.transportID = "";
                        passenger.startHexLabel = transportsHexLabel;
                    }
                    passengerInfo.bm += result.blastMarkers;
                })
            }

            return passengerInfo;
        }

        Arc(b) {
            let angle = HexMap[this.hexLabels[0]].cube.angle(HexMap[b.hexLabels[0]].cube);
            angle = Angle(angle - this.token.get("rotation"));
            let arcs = [];
            if (angle <= 45 || angle >= 315) {
                arcs.push("Fixed Forward");
            }
            if (angle <= 90 || angle >= 270) {
                arcs.push("Forward")
            }
            if (angle >= 90 && angle <= 270) {
                arcs.push("Rear");
            }
            if ((angle >= 0 && angle <= 180) || angle === 360) {
                arcs.push("Right");
            }
            if ((angle >= 180 && angle <= 360) || angle === 0) {
                arcs.push("Left");
            }
            return arcs;
        }


        Damage(crossfire = false,transported = false, assaulter = false) {
            //use unit.hits to see what weapon has hit, each entry being a hit to resolve
            //armour, terrain
            //if macro weapons left, need to apply to others in list
            //pass back a result with save rolls/info and final result

            //move MW hits to 'back'
            this.hits.sort((a,b) => {
                if (a.fp.includes("MW") && b.fp.includes("MW") === false) {
                    return 1;
                } else if (a.fp.includes("MW") === false && b.fp.includes("MW")) {
                    return -1;
                }
                return 0;
            })



            let hp = parseInt(this.token.get("bar1_value")) || 1;
            let startingHP = hp;
            let damageDone = 0;
            let blastMarkers = 0;
            let disrupt = false;
            let voidShields = parseInt(this.token.get("bar2_value")) || 0;
            let voidShieldsMax = parseInt(this.token.get("bar2_max")) || 0;

            let armourSave = this.armour;

            let hex = HexMap[this.hexLabels[0]];
            let coverSave = false;
            if (this.type === 'Infantry') {
                coverSave = hex.cover["Infantry"];
            }
            if (this.type.includes("Vehicle")) {
                coverSave = hex.cover["Vehicle"];
            }
            if (transported === true) {                
                coverSave = 6;
            }

            if (coverSave === false || assaulter === true) {
                coverSave = 7;
            } else {
                coverSave = parseInt(coverSave);
            }
            if (this.type === "Infantry" && (this.token.get("aura1_color") === "#9900ff" || this.token.get("aura1_color") === "#ff00ff") && assaulter === false) {
                coverSave = Math.min(coverSave,5);
            }
            let criticalText = [];

            let hitTips = "";
            let hit = 0;
            let lastHit;
            let shieldsDown = 0;


            if (transported === "Popped Up") {
                coverSave = 7;
                armourSave = 7;
            }

            do {
                let weapon = this.hits.shift();
                let weaponTips = "";
                lastHit = weapon;
                hit++;
                let weaponDamage = 1;
                if (weapon.traits.includes("Disrupt")) {
                    disrupt = true;
                }
                if (weapon.traits.includes("TK") && this.dc > 1) {
                    let tk = weapon.traits.split(",").find(e => e.includes("TK"));
                    let rnd = false;
                    if (tk.includes("D") || tk.includes("d")) {
                        rnd = true;
                    }
                    weaponDamage = tk.replace(/[^\d]/g,"") || 1;
                    if (rnd) {
                        weaponDamage = randomInteger(weaponDamage);
                    }
                    weaponTips += "<br>" + weaponDamage + " Damage";
                }

                if (voidShields > 0 && weapon.range !== "CC") {
                    let sd = Math.min(weaponDamage,voidShields);
                    weaponDamage -= sd;
                    let ss = (sd === 1) ? "":"s";
                    hitTips += hit + ": " + sd + " Shield" + ss + " Down" + "<br>";
                    voidShields -= sd;
                    this.token.set({
                        bar2_value: voidShields,
                        aura2_opacity: Math.min(voidShields/voidShieldsMax, 1),
                    })
                    shieldsDown += sd;
                }

                if (weaponDamage > 0) {
                    let save = armourSave;
                    let reinforcedSave = armourSave;
                    let which = "Armour: ";
                    let noSaveReason = (save > 6) ? "No Armour Save":"";
                    if (transported === "Popped Up") {
                        noSaveReason = "No Save due to Transport Popped Up";
                    }
                    let after = [];

                    if (coverSave < 7 && coverSave < armourSave) {
                        if (weapon.traits.includes("Ignore Cover") === false && weapon.fp.includes("MW") === false && weapon.traits.includes("TK") === false) {
                            save = Math.min(save,coverSave);
                            which = "Cover: ";
                        }
                        if (weapon.traits.includes("Ignore Cover") && save > 6) {
                            noSaveReason = "No Save due to Ignore Cover";
                        }
                    }
                    if (this.special.includes("Holofield")) {
                        saveRoll = randomInteger(6);
                        armourSave = save;
                        let save = 3;
                        which = "Holofield: ";
                    }

                    if (save < 7 && crossfire && this.special.includes("Thick Rear Armour") === false) {
                        save++;
                        reinforcedSave++;
                        if (save > 6) {
                            noSaveReason = "No Save due to Crossfire"
                        } else {
                            after.push("CF")
                        }
                    }
                    if (weapon.traits.includes("Sniper") && save < 7) {
                        save++;
                        reinforcedSave++
                        if (save > 6) {
                            if (which.includes("CF")) {
                                noSaveReason = "No Save due to Crossfire & Sniper";
                            } else {
                                noSaveReason = "No Save due to Sniper";
                            }
                        } else {
                            after.push("Sniper")
                        }
                    }

                    if (weapon.fp && weapon.fp.includes("MW") && this.special.includes("Reinforced Armour") === false && this.special.includes("Holofield") === false) {
                        save = 7;
                        noSaveReason = "No Save due to MW"
                    }
                    if (weapon.traits.includes("TK") && this.special.includes("Holofield") === false) {
                        save = 7;
                        noSaveReason = "No Save due to TK";
                    }

                    if (after.length > 0) {
                        after = " [" + after.toString() + "]";
                    } else {
                        after = "";
                    }

                    let saveRoll = randomInteger(6);
                    let failedSave = false;
                    let saveTips;
                    if (save > 6) {
                        saveTips = noSaveReason;
                    } else {
                        saveTips = which + saveRoll + " vs. " + save + "+" + after;
                    }

                    if (saveRoll < save) {

                        failedSave = true;

                        if (this.special.includes("Reinforced Armour")) {
                            if (weapon.fp.includes("MW") === false && weapon.traits.includes("TK") === false && weapon.traits.includes("Lance") === false) {
                                let saveRoll2 = randomInteger(6);
                                if (saveRoll2 >= reinforcedSave) {
                                    failedSave = false;
                                }
                                saveTips += "<br>Reinforced: " + saveRoll2 + " vs. " + reinforcedSave + "+";
                            }
                            if (weapon.fp.includes("MW") && weapon.traits.includes("TK") === false) {
                                saveTips += "<br>No Reinforced due to MW"
                            }
                            if (weapon.traits.includes("TK")) {
                                saveTips += "<br>No Reinforced due to TK"
                            }
                            if (weapon.traits.includes("Lance")) {
                                saveTips += "<br>No Reinforced due to Lance"
                            }
                        }

                        if (failedSave === true && this.special.find(e => e.includes("Invulnerable"))) {
                            let inRoll = randomInteger(6);
                            saveTips += "<br>Invulnerable: " + inRoll + " vs. 6";
                            if (inRoll === 6) {
                                failedSave = false;
                            }
                        }


                    } 

                    let hitTip = failedSave === true ? "Failed":"Saved";
                    let line = "";
                    if (hit > 1) {
                        line = "<br>-------------<br>"
                    }
                    hitTip = line + hit + ": " + hitTip + "<br>" + saveTips + weaponTips;
                    hitTips += hitTip;

                    if (failedSave) {
                        damageDone += weaponDamage;
                        hp -= weaponDamage;
                        if (this.type === "Super-Heavy Vehicle") {
                            if (randomInteger(6) === 6) {
                                if (hp > 0) {
                                    hp = 0;
                                    damageDone = startingHP;
                                }
                                criticalText.push("Destroyed");
                            }
                        }
                        if (this.type === "War Engine") {
                            if (randomInteger(6) === 6) {
                                criticalText.push(this.critical);
                                if (this.critical.includes("Destroyed")) {
                                    if (hp > 0) {
                                        hp = 0;
                                        damageDone = startingHP;
                                    }
                                }
                                if (this.critical.includes("Plasma Reactor Breach")) {
                                    let current = this.token.get(SM.reactor);
                                    if (current === false) {current = 0};
                                    if (current === true) {current = 1};
                                    current = parseInt(current) + 1;
                                    if (current === 1) {
                                        this.token.set(SM.reactor,true);
                                    } else {
                                        this.token.set(SM.reactor,current);
                                    }

                                }
                                if (this.critical.includes("Damage")) {
                                    hp--;
                                    damageDone++;
                                }
                            }
                        }
                    }
                }
            } while (this.hits.length > 0 && hp > 0);

            //check for unused macro hits
            if (hp < 0 && this.type !== "War Engine" && this.type !== "Super-Heavy Vehicle" && this.hits.length > 0) {
                _.each(this.hits, hit => {
                    if (hit.fp.includes("MW")) {
                        let targetList = hit.targetList;
                        for (let i=0;i<targetList.length;i++) {
                            let unit2 = Units[targetList[i]];
                            if (unit2.hits[0] !== "Resolved") {
                                unit2.hits.push(hit);
                                break;
                            }
                        }
                    }
                });
            }

            this.hits = ["Resolved"];
            damageDone = Math.min(startingHP, damageDone);
            if (this.special.includes("Expendable") === false) {
                blastMarkers = damageDone;
                if (disrupt && hp > 0) {
                    blastMarkers++;
                }
            }

            let result = {
                finalStatus: "",
                criticalText: criticalText, //for display
                criticals: [], //for calculations after damage
                blastMarkers: blastMarkers,
                casualty: (hp <= 0) ? true:false,
                passengerCasualties: [], //formationIDs of passengers
                damage: damageDone,
            }

            if (criticalText.length > 0) {
                if (criticalText.includes("Explosion")) {
                    let crit = {
                        type: "Explosion",
                        hexLabel: this.hexLabels[0],
                        radius: (this.large ? 3:2), 
                        hitOn: 6,
                    };
                    result.criticals.push(crit);
                }
            }

            let text = (hp <= 0) ? " Destroyed":(damageDone > 0) ? " " + damageDone + " Damage":" No Damage";

            if (shieldsDown > 0) {
                text = " " + shieldsDown + " Shields Down," + text;
            }
            

            result.finalStatus = '[' + text + '](#" class="showtip" title="' + hitTips + ')';
            
            if (hp <= 0) {
                let passInfo = this.Destroy(lastHit,crossfire);
                if (passInfo.casualties.length > 0) {result.passengerCasualties = passInfo.casualties};
                if (passInfo.bm > 0) {result.blastMarkers += passInfo.bm};
            } else if (damageDone > 0) {
                this.token.set("bar1_value",hp);
            }

            return result;
        }




    }

    class Formation {
        constructor(id,player = 2) {
            this.id = id;
            this.name = "";
            this.player = player;
            this.unitIDs = [];
            this.leaderID = "";
            this.farsight = false;
            this.action = "";
            this.faction = "";
            this.mixed = false;
            Formations[id] = this;

            log(this)
        }

        AddUnit(id) {
            this.unitIDs.push(id);
            this.faction = Units[id].faction;
        }

        SortOrder() {
            this.unitIDs.sort((a,b) => {
                if (Units[a].special.includes("Skimmer") && Units[b].special.includes("Skimmer") === false) {
                    return -1;
                } else if (Units[a].special.includes("Skimmer") === false && Units[b].special.includes("Skimmer")) {
                    return 1;
                } else if ((Units[a].special.includes("Leader") || Units[a].special.includes("Commander")) && Units[b].special.includes("Leader") === false &&  Units[b].special.includes("Commander") === false) {
                    return -1;
                } else if ((Units[b].special.includes("Leader") || Units[b].special.includes("Commander")) && Units[a].special.includes("Leader") === false &&  Units[a].special.includes("Commander") === false) {
                    return 1;
                }
            })
        }



        RemoveUnit(id) {
            let index = this.unitIDs.indexOf(id);
            if (index > -1) {
                let unit = Units[id];
                this.unitIDs.splice(index,1);
                let dc = unit.dc;
                let leader = Units[this.leaderID];
                let currentBM = parseInt(leader.token.get("bar3_value"));
                let max = parseInt(leader.token.get("bar3_max"));
                max -= dc
                leader.token.set("bar3_max",max);


                if (unit.special.includes("Farsight")) {
                    let fs = false;
                    for (let k=0;k<this.unitIDs.length;k++) {
                        if (Units[this.unitIDs[k]].special.includes("Farsight")) {
                            fs = true;
                            break;
                        }
                    }
                    this.farsight = fs;
                }
                if (this.leaderID === id && this.unitIDs.length > 0) {
                    this.leaderID = this.unitIDs[0];
                    Units[this.unitIDs[0]].MakeLeader(currentBM);
                }
                if (this.unitIDs.length === 0) {
                    let index = AssaultInfo.attackerFormationIDs.indexOf(this.id);
                    if (index > -1) {AssaultInfo.attackerFormationIDs.splice(index,1)};
                    index = AssaultInfo.defenderFormationIDs.indexOf(this.id);
                    if (index > -1) {AssaultInfo.defenderFormationIDs.splice(index,1)};
                    delete Formations[this.id];
                } else {
                    this.AddBM(0);
                    if (this.mixed) {
                        let types = [];
                        _.each(this.unitIDs, unitID => {
                            let unit4 = Units[unitID];
                            types.push(unit.type);
                        })
                        types = [...new Set(types)];
                        if (types.includes("War Engine") === false || types.length === 1) {
                            this.mixed = false;
                        }
                    }
                }
            }
        }


        Coherency() {
            if (this.unitIDs.length === 1) {
                return true;
            }
            //group units into clusters
            const n = this.unitIDs.length;
            const visited = new Array(n).fill(false);
            const clusters = [];

            for (let i = 0; i < n; i++) {
                if (visited[i]) continue;
                const cluster = [this.unitIDs[i]];
                visited[i] = true;
                // BFS
                const queue = [i];
                while (queue.length > 0) {
                    const curr = queue.shift();
                    for (let j = 0; j < n; j++) {
                        if (!visited[j] && Units[this.unitIDs[curr]].Distance(Units[this.unitIDs[j]]) <= ((Units[this.unitIDs[curr]].dc * 2) + 1)) {
                            visited[j] = true;
                            cluster.push(this.unitIDs[j]);
                            queue.push(j);
                        }
                    }
                }
                clusters.push(cluster);
            }
            if (clusters.length === 1) {
                return true;
            } else {
                return false;
            }
        }

        Break() {
            _.each(this.unitIDs, unitID => {
                let colour = (unitID === this.leaderID) ? "#ff0000":"#ff9900";
                Units[unitID].token.set({
                    bar3_value: 0,
                    aura1_color: colour,
                })
            })
        }

        Broken() {
            let leader = Units[this.leaderID];
            let broken = false;
            if (!leader) {
                if (this.unitIDs.length > 0) {
                    sendChat("","Error in Broken / Formation Leader");
                }
                return false;
            }
            broken = leader.token.get("aura1_color") === "#ff0000" ? true:false;
            return broken;
        }

        Casualties(casualties) {
            //additional units take hits as they rout, unit is broken
            let i = 0;
            do {    
                let unit = Units[this.unitIDs[i]];
                if (unit.special.includes("Fearless")) {
                    i++;
                } else {
                    let hp = parseInt(unit.token.get("bar1_value")) || 1;
                    hp--;
                    casualties--;
//critical hits in here also


                    if (hp === 0) {
                        outputCard.body.push(unit.name + " Routs")
                        unit.Destroy();
                    } else {
                        unit.token.set("bar1_value",hp);
                    }
                }
            } while (casualties > 0 && this && i < this.unitIDs.length);
        }

        AddBM(markers, winner = false) {
            //winner is if winner of an assault, as doesnt have to withdraw or take extra casualties
            if (this.Broken() && winner === false && markers > 0) {
                this.Casualties(markers);
                return;
            };
            if (this) {
                let leader = Units[this.leaderID];
                if (!leader) {
                    if (this.unitIDs.length > 0) {
                        sendChat("","Error in Formation");
                    }
                    return;
                }
                let bm = parseInt(leader.token.get("bar3_value"));
                let max = parseInt(leader.token.get("bar3_max"));

                bm += markers;
                if (bm >= max) {
                    this.Break();
                    outputCard.body.push("[B]" + this.name + " Breaks[/b]");
                    //check if all are fearless
                    let fearlessFormation = true;
                    for (let i=0;i<this.unitIDs.length;i++) {
                        let unit2 = Units[this.unitIDs[i]];
                        if (unit2.special.includes("Fearless") === false) {
                            fearlessFormation = false;
                            break;
                        }
                    }
                    if (fearlessFormation) {
                        outputCard.body.push("Fearless: The Formation[B]MAY CHOOSE[/b] to make a Withdrawal Move");
                    } else if (winner) {
                        outputCard.body.push("Assault Winner: It [B]MAY CHOOSE[/b] to make a Withdrawal Move");
                    } else {
                        outputCard.body.push("The Formation [B]MUST[/b] make a Withdrawal Move");
                    }
                } else {
                    leader.token.set("bar3_value",bm);
                }
            }
        }

        CurrentBM() {
            let leader = Units[this.leaderID];
            return parseInt(leader.token.get("bar3_value"));
        }

        Points() {
            let points = [];
            let len = this.unitIDs.length;
            for (let i=0;i<len;i++) {
                let unit = Units[this.unitIDs[i]];
                if (unit) {
                    let pt = new Point(unit.token.get("left"),unit.token.get("top"));
                    let hex = HexMap[pt.label()];
                    if (hex && hex.offboard === false) {
                        points.push(pt);
                    }
                }
            }
            return points;
        }

        PolyLabels() {
            //creates a list of all hex labels encompassed by the formation
            let unitCubes = [];
            _.each(this.unitIDs, unitID => {
                _.each(Units[unitID].hexLabels, hexLabel => {
                    unitCubes.push(HexMap[hexLabel].cube);
                })
            })
            let polyLabels = unitCubes.map(cube => cube.label());
            for (let i=0;i<unitCubes.length;i++) {
                let cube1 = unitCubes[i];
                for (let j=0;j<unitCubes.length;j++) {
                    let cube2 = unitCubes[j];
                    polyLabels.push(...cube1.linedraw(cube2).map(c => c.label()));
                    polyLabels.push(...cube1.linedraw2(cube2).map(c => c.label()));
                }
            }
            polyLabels = [...new Set(polyLabels)].sort();
            return polyLabels;
        }

        Regroup(priority = "Blast Markers") {
            let leader = Units[this.leaderID];
            let bm = parseInt(leader.token.get("bar3_value"));
            let roll1 = randomInteger(6);
            let roll2 = randomInteger(6);

            let highRoll = Math.max(roll1,roll2);
            let lowRoll = Math.min(roll1,roll2);
            //leaders, self-reliant
            let leaders = 0;
            let selfReliant = 0;

            _.each(this.unitIDs, unitID => {
                let unit = Units[unitID];
                if (unit.special.includes("Leader") || unit.special.includes("Supreme Commander")) {
                    leaders++;
                }
                let sr = unit.special.find(e => e.includes("Reliant"));
                if (sr) {
                    sr = sr.replace(/[^\d]/g,"") || 1;
                    selfReliant = Math.max(selfReliant,sr);
                }
            })
            
            let total = highRoll + leaders + selfReliant;
            let toBM = 0;
            let toShields = 0;

            //check if shields are in the mix
            let shieldsDown = 0;
            let shieldUnitIDs = [];
            _.each(this.unitIDs, unitID => {
                let unit = Units[unitID];
                if (unit.shieldRegen) {
                    shieldUnitIDs.push(unitID);
                    let down = parseInt(unit.token.get("bar2_max")) - parseInt(unit.token.get("bar2_value"));
                    shieldsDown += down;
                }
            })
            if (shieldsDown > 0) {
                if (priority === "Blast Markers") {
                    toBM = Math.min(total,bm);
                    toShields = Math.min(total - toBM, shieldsDown);
                } else {
                    toShields = Math.min(total,shieldsDown);
                    toBM = Math.min(total - toShields, bm);
                }
            } else {
                toBM = Math.min(total,bm);
            }

            //blast markers
            bm -= toBM;
            let tip = "Rolls: " + highRoll + "/" + lowRoll;
            if (leaders > 0) {
                tip += "<br>Leaders: " + leaders;
            }
            if (selfReliant > 0) {
                tip += "<br>Self-Reliant: " + selfReliant;
            }

            tip = '[' + total + '](#" class="showtip" title="' + tip + ')';
            outputCard.body.push("Result: " + tip);

            outputCard.body.push(toBM + " Blast Markers are Removed");
            leader.token.set("bar3_value",bm);

            //shields
            if (toShields > 0) {
                let each = Math.ceil(toShields/shieldUnitIDs.length);
                _.each(shieldUnitIDs, unitID => {
                    let unit = Units[unitID];
                    let shieldsMax = parseInt(unit.token.get("bar2_max"));
                    let shieldsCurrent = parseInt(unit.token.get("bar2_value"));
                    let used = Math.min(each, shieldsMax - shieldsCurrent);
                    let shieldsNew = shieldsCurrent + used;
                    unit.token.set({
                        bar2_value: shieldsNew,
                        aura2_opacity: Math.min(shieldsNew/shieldsMax, 1),
                    })
                    toShields -= used;
                    outputCard.body.push(unit.name + " regenerates " + used + " Shields");
                })
            }
        }

        Rally() {
            let leader = Units[this.leaderID];
            leader.token.set(SM.rally,false);
            let target = leader.init;
            let tip = "Initiative: " + target;
            let broken = this.Broken();
            if (broken) {
                target += 2;
                tip += "<br>Broken: -2";
            }
            if (EnemysNearby(this)) {
                target += 1;
                tip += "<br>Enemies within 12: -1";
            }
            let roll = randomInteger(6);
            SetupCard(this.name,"Rally",this.faction);
            let targetTip = '[' + target + '+](#" class="showtip" title="' + tip + ')'
            outputCard.body.push(DisplayDice(roll,Factions[this.faction].dice,24) + " vs. " + targetTip);
            if (roll >= target) {
                outputCard.body.push("Success!");
                let bm = 0;
                if (broken) {
                    outputCard.body.push("The Formation Rallies!");
                    _.each(this.unitIDs, unitID => {
                        let unit = Units[unitID];
                        bm += unit.dc;
                        unit.token.set("aura1_color","transparent");
                    })
                    leader.token.set("aura1_color","#000000");
                } else {
                    bm = parseInt(leader.token.get("bar3_value"));
                }
                let bmRemoved = Math.ceil(bm/2);
                bm = Math.max(0, bm - bmRemoved);
                leader.token.set("bar3_value",bm);
                let phrase = bmRemoved === 1 ? " is ":"s are "
                outputCard.body.push(bmRemoved + " blast marker" + phrase + "removed");
                outputCard.body.push("Formation has " + bm + " remaining");
            } else {
                outputCard.body.push("Failure");
                if (broken) {
                    outputCard.body.push("The Formation MUST make a Withdrawal Move");
                }
            }
        }




    }

    








    const DefineMap = () => {
        //offboard
        let tokens = findObjs({_pageid: Campaign().get("playerpageid"),_type: "graphic",_subtype: "token",layer: "map"});
        let map = tokens.find(e => e.get("name") === "Map");
        let cX = map.get("left");
        let cY = map.get("top");
        let x0 = cX - map.get("width")/2;
        let x1 = cX + map.get("width")/2;
        let y0 = cY - map.get("height")/2;
        let y1 = cY + map.get("height")/2;

        _.each(HexMap,hex => {
             if (hex.centre.x >= x0 && hex.centre.x <= x1 && hex.centre.y >= y0 && hex.centre.y <= y1) {hex.offboard = false};
        })

        //transport squares
        for (let i=0;i<2;i++) {
            let box = tokens.find(e => e.get("name") === "Player " + i + " Box");
            let point = new Point(box.get("left"),box.get("top"));
            PlayerBoxes[i] = point;
        }
    }


    const simpleObj = (o) => {
        let p = JSON.parse(JSON.stringify(o));
        return p;
    };

    const getCleanImgSrc = (imgsrc) => {
        let parts = imgsrc.match(/(.*\/images\/.*)(thumb|med|original|max)([^?]*)(\?[^?]+)?$/);
        if(parts) {
            return parts[1]+'thumb'+parts[3]+(parts[4]?parts[4]:`?${Math.round(Math.random()*9999999)}`);
        }
        return;
    };

    const tokenImage = (img) => {
        //modifies imgsrc to fit api's requirement for token
        img = getCleanImgSrc(img);
        img = img.replace("%3A", ":");
        img = img.replace("%3F", "?");
        img = img.replace("med", "thumb");
        return img;
    };

    const stringGen = () => {
        let text = "";
        let possible = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
        for (let i = 0; i < 6; i++) {
            text += possible.charAt(randomInteger(possible.length - 1));
        }
        return text;
    };

    const findCommonElements = (arr1,arr2) => {
        //iterates through array 1 and sees if array 2 has any of its elements
        //returns true if the arrays share an element
        return arr1.some(item => arr2.includes(item));
    };


    const DeepCopy = (variable) => {
        variable = JSON.parse(JSON.stringify(variable))
        return variable;
    };

    const PlaySound = (name) => {
        let sound = findObjs({type: "jukeboxtrack", title: name})[0];
        if (sound) {
            sound.set({playing: true,softstop:false});
        }
    };


    //Retrieve Values from character Sheet Attributes
    const Attribute = (character,attributename) => {
        //Retrieve Values from character Sheet Attributes
        let attributeobj = findObjs({type:'attribute',characterid: character.id, name: attributename})[0]
        let attributevalue = "";
        if (attributeobj) {
            attributevalue = attributeobj.get('current');
        }
        return attributevalue;
    };

    const AttributeArray = (characterID) => {
        let aa = {}
        let attributes = findObjs({_type:'attribute',_characterid: characterID});
        for (let j=0;j<attributes.length;j++) {
            let name = attributes[j].get("name")
            let current = attributes[j].get("current")   
            if (!current || current === "") {current = " "} 
            aa[name] = current;
            let max = attributes[j].get("max")   
            if (!max || max === "") {max = " "} 
            aa[name + "_max"] = max;
        }
        return aa;
    };

    const AttributeSet = (characterID,attributename,newvalue,max) => {
        if (!max) {max = false};
        let attributeobj = findObjs({type:'attribute',characterid: characterID, name: attributename})[0]
        if (attributeobj) {
            if (max === true) {
                attributeobj.set("max",newvalue)
            } else {
                attributeobj.set("current",newvalue)
            }
        } else {
            if (max === true) {
                createObj("attribute", {
                    name: attributename,
                    current: newvalue,
                    max: newvalue,
                    characterid: characterID,
                });            
            } else {
                createObj("attribute", {
                    name: attributename,
                    current: newvalue,
                    characterid: characterID,
                });            
            }
        }
    };

    const DeleteAttribute = (characterID,attributeName) => {
        let attributeObj = findObjs({type:'attribute',characterid: characterID, name: attributeName})[0]
        if (attributeObj) {
            attributeObj.remove();
        }
    }




    const ButtonInfo = (phrase,action,inline) => {
        //inline - has to be true in any buttons to have them in same line -  starting one to ending one
        if (!inline) {inline = false};
        let info = {
            phrase: phrase,
            action: action,
            inline: inline,
        }
        outputCard.buttons.push(info);
    };

    const SetupCard = (title,subtitle,faction) => {
        outputCard.title = title;
        outputCard.subtitle = subtitle;
        outputCard.faction = faction;
        outputCard.body = [];
        outputCard.buttons = [];
        outputCard.inline = [];
    };

    const DisplayDice = (roll,tablename,size) => {
        roll = roll.toString();
        let table = findObjs({type:'rollabletable', name: tablename})[0];
        if (!table) {
            table = findObjs({type:'rollabletable', name: "Neutral"})[0];
        }
        let obj = findObjs({type:'tableitem', _rollabletableid: table.id, name: roll })[0];        
        let avatar = obj.get('avatar');
        let out = "<img width = "+ size + " height = " + size + " src=" + avatar + "></img>";
        return out;
    };

    const Angle = (theta) => {
        while (theta < 0) {
            theta += 360;
        }
        while (theta >= 360) {
            theta -= 360;
        }
        return theta
    }   





    const RotatePoint = (cX,cY,angle, p) => {
        //cx, cy = coordinates of the centre of rotation
        //angle = clockwise rotation angle
        //p = point object
        let s = Math.sin(angle);
        let c = Math.cos(angle);
        // translate point back to origin:
        p.x -= cX;
        p.y -= cY;
        // rotate point
        let newX = p.x * c - p.y * s;
        let newY = p.x * s + p.y * c;
        // translate point back:
        p.x = Math.round(newX + cX);
        p.y = Math.round(newY + cY);
        return p;
    }


    const PrintCard = (id) => {
        let output = "";
        if (id) {
            let playerObj = findObjs({type: 'player',id: id})[0];
            let who = playerObj.get("displayname");
            output += `/w "${who}"`;
        } else {
            output += "/desc ";
        }

        if (!outputCard.faction || !Factions[outputCard.faction]) {
            outputCard.faction = "Neutral";
        }

        //start of card
        output += `<div style="display: table; border: ` + Factions[outputCard.faction].borderStyle + " " + Factions[outputCard.faction].borderColour + `; `;
        output += `background-color: #EEEEEE; width: 100%; text-align: center; `;
        output += `border-radius: 1px; border-collapse: separate; box-shadow: 5px 3px 3px 0px #aaa;;`;
        output += `"><div style="display: table-header-group; `;
        output += `background-color: ` + Factions[outputCard.faction].backgroundColour + `; `;
        output += `background-image: url(` + Factions[outputCard.faction].image + `), url(` + Factions[outputCard.faction].image + `); `;
        output += `background-position: left,right; background-repeat: no-repeat, no-repeat; background-size: contain, contain; align: center,center; `;
        output += `border-bottom: 2px solid #444444; "><div style="display: table-row;"><div style="display: table-cell; padding: 2px 2px; text-align: center;"><span style="`;
        output += `font-family: ` + Factions[outputCard.faction].titlefont + `; `;
        output += `font-style: normal; `;

        let titlefontsize = "1.4em";
        if (outputCard.title.length > 12) {
            titlefontsize = "1em";
        }

        

        output += `font-size: ` + titlefontsize + `; `;
        output += `line-height: 1.2em; font-weight: strong; `;
        output += `color: ` + Factions[outputCard.faction].fontColour + `; `;
        output += `text-shadow: none; `;
        output += `">`+ outputCard.title + `</span><br /><span style="`;
        output += `font-family: Arial; font-variant: normal; font-size: 13px; font-style: normal; font-weight: bold; `;
        output += `color: ` +  Factions[outputCard.faction].fontColour + `; `;
        output += `">` + outputCard.subtitle + `</span></div></div></div>`;

        //body of card
        output += `<div style="display: table-row-group; ">`;

        let inline = 0;

        for (let i=0;i<outputCard.body.length;i++) {
            let out = "";
            let line = outputCard.body[i];
            if (!line || line === "") {continue};
            if (line.includes("[INLINE")) {
                let end = line.indexOf("]");
                let substring = line.substring(0,end+1);
                let num = substring.replace(/[^\d]/g,"");
                if (!num) {num = 1};
                line = line.replace(substring,"");
                out += `<div style="display: table-row; background: #FFFFFF;; `;
                out += `"><div style="display: table-cell; padding: 0px 0px; font-family: Arial; font-style: normal; font-weight: normal; font-size: 14px; `;
                out += `"><span style="line-height: normal; color: #000000; `;
                out += `"> <div style='text-align: center; display:block;'>`;
                out += line + " ";

                for (let q=0;q<num;q++) {
                    let info = outputCard.inline[inline];
                    out += `<a style ="background-color: ` + Factions[outputCard.faction].backgroundColour + `; padding: 5px;`
                    out += `color: ` + Factions[outputCard.faction].fontColour + `; text-align: center; vertical-align: middle; border-radius: 5px;`;
                    out += `border-color: ` + Factions[outputCard.faction].borderColour + `; font-family: Tahoma; font-size: x-small; `;
                    out += `"href = "` + info.action + `">` + info.phrase + `</a>`;
                    inline++;                    
                }
                out += `</div></span></div></div>`;
            } else {
                line = line.replace(/\[hr(.*?)\]/gi, '<hr style="width:95%; align:center; margin:0px 0px 5px 5px; border-top:2px solid $1;">');
                line = line.replace(/\[\#([A-Fa-f0-9]{3}|[A-Fa-f0-9]{6})\](.*?)\[\/[\#]\]/g, "<span style='color: #$1;'>$2</span>"); // [#xxx] or [#xxxx]...[/#] for color codes. xxx is a 3-digit hex code
                line = line.replace(/\[[Uu]\](.*?)\[\/[Uu]\]/g, "<u>$1</u>"); // [U]...[/u] for underline
                line = line.replace(/\[[Bb]\](.*?)\[\/[Bb]\]/g, "<b>$1</b>"); // [B]...[/B] for bolding
                line = line.replace(/\[[Ii]\](.*?)\[\/[Ii]\]/g, "<i>$1</i>"); // [I]...[/I] for italics
                let lineBack,fontcolour;
                if (line.includes("[F]")) {
                    let ind1 = line.indexOf("[F]") + 3;
                    let ind2 = line.indexOf("[/f]");
                    let fac = line.substring(ind1,ind2);
                    if (Factions[fac]) {
                        lineBack = Factions[fac].backgroundColour;
                        fontcolour = Factions[fac].fontColour;
                    }
                    line = line.replace("[F]" + fac + "[/f]","");

                } else {
                    lineBack = (i % 2 === 0) ? "#D3D3D3": "#EEEEEE";
                    fontcolour = "#000000";
                }
                out += `<div style="display: table-row; background: ` + lineBack + `;; `;
                out += `"><div style="display: table-cell; padding: 0px 0px; font-family: Arial; font-style: normal; font-weight: normal; font-size: 14px; `;
                out += `"><span style="line-height: normal; color:` + fontcolour + `; `;
                out += `"> <div style='text-align: center; display:block;'>`;
                out += line + `</div></span></div></div>`;                
            }
            output += out;
        }

        //buttons
        if (outputCard.buttons.length > 0) {
            for (let i=0;i<outputCard.buttons.length;i++) {
                let info = outputCard.buttons[i];
                let inline = info.inline;
                if (i>0 && inline === false) {
                    output += '<hr style="width:95%; align:center; margin:0px 0px 5px 5px; border-top:2px solid $1;">';
                }
                let out = "";
                let borderColour = Factions[outputCard.faction].borderColour;
                
                if (inline === false || i===0) {
                    out += `<div style="display: table-row; background: #FFFFFF;; ">`;
                    out += `<div style="display: table-cell; padding: 0px 0px; font-family: Arial; font-style: normal; font-weight: normal; font-size: 14px; `;
                    out += `"><span style="line-height: normal; color: #000000; `;
                    out += `"> <div style='text-align: center; display:block;'>`;
                }
                if (inline === true) {
                    out += '<span>     </span>';
                }
                out += `<a style ="background-color: ` + Factions[outputCard.faction].backgroundColour + `; padding: 5px;`
                out += `color: ` + Factions[outputCard.faction].fontColour + `; text-align: center; vertical-align: middle; border-radius: 5px;`;
                out += `border-color: ` + borderColour + `; font-family: Tahoma; font-size: x-small; `;
                out += `"href = "` + info.action + `">` + info.phrase + `</a>`
                
                if (inline === false || i === (outputCard.buttons.length - 1)) {
                    out += `</div></span></div></div>`;
                }
                output += out;
            }

        }

        output += `</div></div><br />`;
        sendChat("",output);
        outputCard = {title: "",subtitle: "",faction: "",body: [],buttons: [],};
    }

    //related to building hex map
    const LoadPage = () => {
        //build Page Info and flesh out Hex Info
        pageInfo.page = getObj('page', Campaign().get("playerpageid"));
        pageInfo.name = pageInfo.page.get("name");
        pageInfo.scale = pageInfo.page.get("snapping_increment");
        pageInfo.width = pageInfo.page.get("width") * 70;
        pageInfo.height = pageInfo.page.get("height") * 70;
        pageInfo.type = pageInfo.page.get("grid_type");

    }

    const BuildMap = () => {
        startTime = Date.now();
        HexMap = {};

        let startX = HexInfo.pixelStart.x;
        let startY = HexInfo.pixelStart.y;
        let halfToggleX = HexInfo.halfToggleX;
        let halfToggleY = HexInfo.halfToggleY;
        if (pageInfo.type === "hex") {
            for (let j = startY; j <= pageInfo.height;j+=HexInfo.ySpacing){
                for (let i = startX;i<= pageInfo.width;i+=HexInfo.xSpacing) {
                    let point = new Point(i,j);     
                    let hex = new Hex(point);
                }
                startX += halfToggleX;
                halfToggleX = -halfToggleX;
            }
        } else if (pageInfo.type === "hexr") {
            for (let i=startX;i<=pageInfo.width;i+=HexInfo.xSpacing) {
                for (let j=startY;j<=pageInfo.height;j+=HexInfo.ySpacing) {
                    let point = new Point(i,j);     
                    let hex = new Hex(point);
                }
                startY += halfToggleY;
                halfToggleY = -halfToggleY;
            }
        }


        AddAreaTerrain();
        AddHexTerrain();
        AddRoads();
        AddTokens();       

        DefineMap();
        
        let elapsed = Date.now()-startTime;
        log("Hex Map Built in " + elapsed/1000 + " seconds");
    };


    const AddAreaTerrain = () => {
        let paths = findObjs({_pageid: Campaign().get("playerpageid"),_type: "pathv2",layer: "map",});
        _.each(paths,path => {
            let area = AreaTerrain[path.get("stroke").toLowerCase()];
            if (area) {
                let vertices = translatePoly(path);
                _.each(HexMap,hex => {
                    let test = pointInPolygon(hex.centre,vertices);
                    if (test) {
                        if (area.name.includes("Hill")) {
                            hex.level = area.level;
                            hex.terrain.push(area.name);
                        } else {
                            let index = hex.terrain.indexOf("Clear");
                            if (index > -1) {
                                hex.terrain[index] = area.name;
                            }
                            hex.height = area.terrainHeight;
                            hex.cover = area.cover;
                            hex.move = area.move;
                            hex.los = area.los;
                            hex.flammable = area.flammable;
                            hex.urban = area.urban;
                        }
                    }
                })
            }
        })


    }





    const AddHexTerrain = () => {
        let tokens = findObjs({
            _pageid: Campaign().get("playerpageid"),
            _type: "graphic",
            _subtype: "token",
            layer: "map",
        });
        _.each(tokens, token => {
            let terrain = HexTerrain[token.get("name")];
            if (terrain) {
                let c = new Point(token.get("left"), token.get("top"));
                let label = c.label();
                let hex = HexMap[label];
                if (hex) {
                    let index = hex.terrain.indexOf("Clear");
                    if (index > -1) {
                        hex.terrain[index] = terrain.name;
                    }                    
                    if (hex.terrain.includes("BurntOut") === false && hex.terrain.includes("Rubble") === false) {
                        hex.height = terrain.terrainHeight;
                        hex.cover = terrain.cover;
                        hex.move = terrain.move;
                        hex.los = terrain.los;
                        hex.flammable = terrain.flammable;
                        hex.urban = terrain.urban;
                    }
                    if (terrain === "Rubble") {
                        hex.rubble = token.id;
                    }
                    if (terrain === "BurntOut") {
                        hex.burntOut = token.id;
                    }
                    if (terrain === "Fire") {
                        hex.fire = token.id;
                    }
                }

            }
        })
    }

    AddRoads = () => {
        let paths = findObjs({_pageid: Campaign().get("playerpageid"),_type: "pathv2",layer: "map",});
        _.each(paths,path => {
            if (path.get("stroke").toLowerCase() === "#ffffff") {
                let vertices = translatePoly(path);
                for (let i=0;i<(vertices.length -1);i++) {
                    let pt1 = vertices[i];
                    let pt2 = vertices[i+1];
                    let hex1 = HexMap[pt1.label()];
                    let hex2 = HexMap[pt2.label()];
                    hex1.road = true;
                    hex2.road = true;
                    hex1.move = {"Infantry": 1, "Vehicle": 1, "War Engine": 1};
                    hex2.move = {"Infantry": 1, "Vehicle": 1, "War Engine": 1};
                    let interCubes = hex1.cube.linedraw(hex2.cube);
                    _.each(interCubes,cube => {
                        let hex3 = HexMap[cube.label()];
                        hex3.road = true;
                        hex1.move = {"Infantry": 1, "Vehicle": 1, "War Engine": 1};
                    })
                }
            }   
        })
    }




    const DrawLine = (pt1,pt2,colour = "#ff0000",type = "Deploy") => {
        let points = [[pt1.x,pt1.y],[pt2.x,pt2.y]];
        let x = (pt1.x + pt2.x)/2;
        let y = (pt1.y + pt2.y)/2;

        let layer = "foreground";
        if (type === "Deploy") {
            layer = "map";
        }

        let page = getObj('page',Campaign().get('playerpageid'));
        if(page) {
            let line = createObj('pathv2',{
                layer: layer,
                pageid: page.id,
                shape: "pol",
                stroke: colour,
                stroke_width: 7,
                x: x,
                y: y,
                points: JSON.stringify(points),
            });
            if (line) {
                toFront(line);
                if (type === "Deploy") {
                    state.EA.deployLines.push(line.get("id"))
                }
            }
        }
    }





     
    const AddTokens = () => {
        //add tokens on token layer to arrays
        Units = {};
        //create an array of all tokens
        let tokens = findObjs({
            _pageid: Campaign().get("playerpageid"),
            _type: "graphic",
            _subtype: "token",
            layer: "objects",
        });
   
        let s = 0;
        tokens.forEach((token) => {
            let formationID = state.EA.unitInfo[token.id];
            if (formationID) {
                let formation = Formations[formationID];
                if (!formation) {
                    let info = state.EA.formationInfo[formationID];
                    formation = new Formation(formationID);
                    formation.startingHealth = info.startingHealth;
                    formation.player = info.player;
                    formation.name = info.name;
                }
                let unit = new Unit(token.id);
                let leader = unit.token.get("bar3_max") > 0 ? true:false;
                formation.AddUnit(token.id);
                if (leader === true) {
                    formation.leaderID = token.id;
                }
                s++
            }
        });


        log(s + " Units added to Arrays");
    }





    const translatePoly = (poly) => {
        //translate points in a pathv2 polygon to map points
        let vertices = [];
        let points = JSON.parse(poly.get("points"));
        let centre = new Point(poly.get("x"), poly.get("y"));
        //covert path points from relative coords to actual map coords
        //define 'bounding box;
        let minX = Infinity,minY = Infinity, maxX = 0, maxY = 0;
        _.each(points,pt => {
            minX = Math.min(pt[0],minX);
            minY = Math.min(pt[1],minY);
            maxX = Math.max(pt[0],maxX);
            maxY = Math.max(pt[1],maxY);
        })
        //translate each point back based on centre of box
        let halfW = (maxX - minX)/2 + minX;
        let halfH = (maxY - minY)/2 + minY
        let zeroX = centre.x - halfW;
        let zeroY = centre.y - halfH;
        _.each(points,pt => {
            let x = Math.round(pt[0] + zeroX);
            let y = Math.round(pt[1] + zeroY);
            vertices.push(new Point(x,y));
        })
        return vertices;
    }



    const pointInPolygon = (point,vertices) => {
        //evaluate if point is in the polygon
        collision = false
        len = vertices.length - 1
        for (let c=0;c<len;c++) {
            vc = vertices[c];
            vn = vertices[c+1]
            if (((vc.y >= point.y && vn.y < point.y) || (vc.y < point.y && vn.y >= point.y)) && (point.x < (vn.x-vc.x)*(point.y-vc.y)/(vn.y-vc.y)+vc.x)) {
                collision = !collision
            }
        }
        return collision
    }


    const XHEX = (point) => {
        //makes a small group of points for checking around centre
        let points = [point];
        points.push(new Point(point.x - 20,point.y - 20));
        points.push(new Point(point.x + 20,point.y - 20));
        points.push(new Point(point.x + 20,point.y + 20));
        points.push(new Point(point.x - 20,point.y + 20));
        return points;
    }



    //game functions
    const ClearState = (msg) => {
        //clear arrays
        HexMap = {}; 
        Units = {};
        Formations = {};
        
        //clear token info
        let tokens = findObjs({
            _pageid: Campaign().get("playerpageid"),
            _type: "graphic",
            _subtype: "token",
            layer: "objects",
        })
    
        tokens.forEach((token) => {
            if (token.get("name").includes("Objective") === true) {return};

            token.set({
                name: "",
                tint_color: "transparent",
                aura1_color: "transparent",
                aura1_radius: 0,
                aura1_options: "circleborder",
                aura2_color: "transparent",
                aura2_options: "circleborder",
                aura2_radius: 0,
                showplayers_aura1: true,
                showplayers_aura2: true,
                showname: true,
                bar1_value: "",
                bar1_max: "",
                showplayers_bar1: false,
                bar2_value: "",
                bar2_max: "",
                showplayers_bar2: false, 
                bar3_value: "",
                bar3_max: "",
                bar4_value: "",
                bar4_max: "",
                showplayers_bar3: false, 
                gmnotes: "",
                statusmarkers: "",
                tooltip: "",
                rotation: 0,
            });                
        });
    
        state.EA = {
            turn: 0,
            playerIDs: ["",""], //playerID of player 0 or 1
            phase: "End",
            formationInfo: {}, //ref by formation ID, list of tokenIDs in formation
            unitInfo: {}, //ref by token ID, is the formationID of that token
            passengerID: {}, //ref by tokenID for the transport is the ID of the passengers
           
            factions: [[],[]],
            formations: [0,0],
            formationMarkers: [[],[]],
            strategy: [0,0],
            activations: [],
            deployLines: [],
            currentBarrage: "",
            lastFormationIDs: [],
            moveMarkers: [],
            currentFormationID: "",


        }
    

        CleanMap("All");
        BuildMap();

        sendChat("","Cleared State/Arrays");



    }

    const Player = (faction) => {
        let player = 2;
        if (state.EA.factions[0].includes(faction) || state.EA.factions[0].length === 0) {
            player = 0;
        } else if (state.EA.factions[1].includes(faction) || state.EA.factions[1].length === 0) {
            player = 1;
        } 
        return player;
    }

    const Element = (array,word) => {
        let element;
        for (let i=0;i<array.length;i++) {
            if (array[i].includes(word)) {
                element = array[i];
                break;
            }
        }
        return element;
    }



    const CleanMap = (type) => {
        let mapTokenArray = findObjs({_pageid: Campaign().get("playerpageid"),_type: "graphic",_subtype: "token",layer: "map",});
        //remove dead
        _.each(mapTokenArray,token => {
            let id = token.get("id");
            if (token.get("status_dead") === true) {
                token.remove();
            }
        });
        if (type) {
            if (type === "All") {
                list = ["Map Marker","Fire","Rubble","BurntOut"]; //names of tokens to remove
            } else {
                list = [type];
            }
            _.each(mapTokenArray,token => {
                if (list.includes(token.get("name"))) {
                    token.remove();
                }
            });
        }
        RemoveMoveMarkers();






    }


    const CreateBarrageTemplate = (hexLabel) => {
        let hex = HexMap[hexLabel];
        let img = getCleanImgSrc("https://files.d20.io/images/105823565/P035DS5yk74ij8TxLPU8BQ/thumb.png?1582679991");
        let newToken = createObj("graphic", {
            left: hex.centre.x,
            top: hex.centre.y,
            width: 70,
            height: 70,
            name: "Barrage",
            pageid: Campaign().get("playerpageid"),
            imgsrc: img,
            layer: "objects",
            represents: "-P7DQOYdtsmHhmS9zNZw",
            aura1_radius: 1,
            aura1_color: "#cfe2f3",
        })
        return newToken;
    }

    const CreateBarrage = (msg) => {
        //clear any existing templates
        _.each(state.EA.currentBarrage.templateIDs, id => {
            let token = getObj("graphic",id);
            if (token) {
                let template = Units[token.get("id")];
                token.remove();
                if (template) {
                    delete Units[template.id];
                }
            }
        })

        //creates barrage template(s) and data related to it
        let shooterID = msg.selected[0]._id;
        let weaponName = msg.content.split(";")[1];
        let shooter = Units[shooterID];
log(shooter.name)
        let shooterFormation = Formations[shooter.formationID];
        let totalBP = 0;
        let leader = Units[shooterFormation.leaderID];
        let bm = parseInt(leader.token.get("bar3_value"));
        let artWeapon = shooter.weapons.find(e => e.name === weaponName);   

        for (let i=0;i<shooterFormation.unitIDs.length;i++) {
            let unit = Units[shooterFormation.unitIDs[i]];
            if (unit.barrageWeapon) {
                let weapon = unit.weapons[unit.barrageWeapon];
                //if not same traits as initial selected, skip
                if (weapon.traits !== artWeapon.traits) {continue};
                if (bm > 0) {
                    if (bm >= unit.dc) {
                        bm -= unit.dc;
                        continue;
                    }
                    totalBP += parseInt(weapon.fp.replace(/[^\d]/g,""));
                }
            }
        }
        let templates = 1;
        if (totalBP > 3) {templates++};
        if (totalBP > 7) {templates++};
        let s = (templates === 1) ? "":"s";
        let templateIDs = [];

        for (let i=0;i<templates;i++) {
            let barrageToken = CreateBarrageTemplate(shooter.hexLabels[0]);
            templateIDs.push(barrageToken.get("id"));
            barrageToken.set("name","Template " + (i+1));
            new Unit(barrageToken.get("id"));
        }

        state.EA.currentBarrage = {
            formationID: shooter.formationID,
            artWeapon: artWeapon,
            templateIDs: templateIDs,
        }

        SetupCard("Barrage","",shooter.faction);
        outputCard.body.push("Place Barrage" + s);
        if (artWeapon.traits.includes("Indirect")) {    
            outputCard.body.push("Weapons can be fired Indirect, which will Double the Max Range, with a min. range of 12");
        } else {
            let closest = (templates === 1) ? " ":" closest "
            outputCard.body.push("All Artillery units must have Range and LOS to the"+ closest + "Template");
        }
        outputCard.body.push("Template" + s + " must placed to maximize the # of units hit");
        if (templates > 1) {
            outputCard.body.push("Templates must touch");
        }

        PrintCard();

    }






    const RollD6 = (msg) => {
        PlaySound("Dice");
        let roll = randomInteger(6);
        let playerID = msg.playerid;
        let player = 2;
        if (msg.selected) {
            let id = msg.selected[0]._id;
            if (id) {
                let unit = Units[id];
                if (unit) {
                    player = unit.player;
                    if (state.EA.playerIDs[player] === "") {
                        state.EA.playerIDs[player] = playerID;
                    }
                } else {
                    sendChat("","Click on one of your Units then select Roll again");
                    return;
                }
            }
        } else {
            player = state.EA.playerIDs.indexOf(playerID);
            if (player === -1) {
                sendChat("","Click on one of your Units then select Roll again");
                return;
            }
        }
        let faction = state.EA.factions[player][0] || "Neutral";
        if (strategyFlag[player] === true) {
            SetupCard("Strategy Roll","",faction);
            outputCard.body.push(DisplayDice(roll,Factions[faction].dice,40));
            let strat = Factions[faction].strategy;
            let result = roll + strat;
            outputCard.body.push("Strategy Rating: " + strat);
            outputCard.body.push("Result: " + result);
            PrintCard();
            strategyFlag[player] = false;
        } else {
            let res = "/direct " + DisplayDice(roll,Factions[faction].dice,40);
            sendChat("player|" + playerID,res);
        }
    }

    const NextPhase = () => {
        let turn = state.EA.turn;
        let phase = state.EA.phase;
        if (turn === 0) {
            //start of game things
            _.each(Units, unit => {
                unit.startHexLabel = unit.hexLabels[0];
            })

        }
//maybe checks for things like rallies being done, all unbroken formations activated etc

        let notDone = CheckRally("start");
        if (notDone) {
log(notDone)

            let token = getObj("graphic",notDone);
            sendPing(token.get("left"),token.get("top"), Campaign().get('playerpageid'), null, true); 
            SetupCard("Rallies","","Neutral");
            outputCard.body.push("At least one Rally not done");
            PrintCard();
            return;
        };

        phase = (phase === "End") ? "Strategy":"End";
        if (phase === "Strategy") {
            state.EA.turn++;
        }
        state.EA.phase = phase;
        switch(phase) {
            case 'Strategy':
                StrategyPhase();
                break;
            case 'End':
                EndPhase();
                break;
        }
    }

    const StrategyPhase = () => {
        SetupCard("Turn " + state.EA.turn,"Strategy Phase","Neutral");
        let higherStrat = state.EA.strategy[0] > state.EA.strategy[1] ? 0:1;
        if (state.EA.strategy[0] === state.EA.strategy[1]) {
            higherStrat = randomInteger(2) - 1;
        }
        let hsFaction = state.EA.factions[higherStrat][0];
        outputCard.body.push("Tunnellers then Teleporting Units are placed, alternating");
        outputCard.body.push("The " + hsFaction + " Player determines who places these first");
        outputCard.body.push("[hr]");
        outputCard.body.push("Both Players Then Roll a Dice");
        outputCard.body.push("Their Armies Strategy Rating will be added");
        outputCard.body.push("Highest Result Chooses who Activates first");
        outputCard.body.push("Ties go to the player who LOST the last Strategy Roll");
        outputCard.body.push("Or a Reroll if Turn 1");
        PrintCard();
        strategyFlag = [true,true];

        _.each(Formations,formation => {
            formation.action = "";
            _.each(formation.unitIDs, unitID =>  {
                let unit = Units[unitID];
                let dontTouch = ["#ff00ff","#9900ff","#ff0000","#ff9900"];
                if (dontTouch.includes(unit.token.get("aura1_color")) === false) {
                    if (unitID === formation.leaderID) {
                        unit.token.set("aura1_color","#00ff00");
                    } else {
                        unit.token.set("aura1_color","transparent");
                    }
                }
                let tt = unit.token.get("tooltip");
                if (tt.includes("Fired")) {
                    tt.replace("Fired","Reloading");
                    unit.token.set('tooltip',tt);
                }
                if (tt.includes("Reloading")) {
                    unit.token.set("tooltip","");
                }

            })
        })
        state.EA.activations = [];
        state.EA.lastFormationIDs = [];



    }

    const EndPhase = () => {
        LastFormation(state.EA.lastFormationIDs)
        ResolveCriticals();
        RegenShields();

        SetupCard("Turn " + state.EA.turn,"End Phase","Neutral");
        CheckFires();

        outputCard.body.push("Aircraft Make Disengagement Moves");
        CheckRally("end");
        outputCard.body.push("Rally Formations");
        outputCard.body.push("Remove any Daemons");
        outputCard.body.push("Check Victory Conditions");
        PrintCard();
    }

    const ResolveCriticals = () => {
        _.each(Units, unit => {
            //Plasma Reactor Breaches
            let current = unit.token.get(SM.reactor);
            current = (current === false) ? 0:(current === true) ? 1:parseInt(current);
            if (current > 0) {
                let damage = 0;
                let explosion = false;
                SetupCard(unit.name,"Reactor Breach",unit.faction);
                let word = current === 1 ? "The ": "A ";
                for (let i=0;i<current;i++) {
                    let roll = randomInteger(6);
                    if (roll === 1) {
                        explosion = true;
                        outputCard.body.push(word + " Breach Ruptures!");
                    } else if (roll > 3) {
                        outputCard.body.push("Servitors Repair " + word.toLowerCase() + "Reactor Breach");
                        current--;
                    } else if (roll > 1 && roll < 4) {
                        outputCard.body.push(word + " breach causes 1 point of Damage");
                        damage++;
                    }
                }
                let hp = parseInt(unit.token.get("bar1_value"));
                if (explosion === true || damage >= hp) {
                    outputCard.body.push("The Unit's Reactor Explodes!");
                    let lastHit = {name: "Reactor Breach", number: 1, fp: "MW", traits: "TK"}
                    unit.Destroy(lastHit);
                    PrintCard();
                    let critical = {
                        type: "Explosion",
                        hexLabel: unit.hexLabels[0],
                        radius: (unit.large ? 3:2), 
                        hitOn: 5,
                    }
                    Explosion(critical);
                } else {
                    hp -= damage;
                    current = Math.max(current,0);
                    unit.token.set("bar1_value",hp);
                    if (current === 0) {
                        unit.token.set(SM.reactor,false);
                    } else if (current === 1) {
                        unit.token.set(SM.reactor,true);
                    } else {
                        unit.token.set(SM.reactor,current);
                    }
                    PrintCard();
                }
            }
            //other criticals




        })




    }


    const CheckFires = () => {
        let line = false;
        _.each(HexMap, hex => {
            if (hex.fire !== false) {
                let neighbourCubes = hex.cube.neighbours();
                _.each(neighbourCubes, cube => {
                    let hex2 = HexMap[cube.label()];
                    if (hex2 && randomInteger(6) === 6 && hex2.flammable) {
                        line = true;
                        hex2.PlaceFire("spreads");
                    }
                })
                if (randomInteger(6) > 4) {
                    line = true;
                    outputCard.body.push("Fire Burns out in Hex " + hex.label);
                    if (hex.urban) {
                        hex.PlaceRubble();
                    } else {
                        hex.PlaceBurntOut();
                    }
                }


            }
        })
        if (line) {
            outputCard.body.push("[hr]");
        }
    }






    const Activate = (msg) => {
        RemoveMoveMarkers();
        CleanMap();
        let Tag = msg.content.split(";");
        let unit = Units[Tag[1]];
        let formation = Formations[unit.formationID];
        let leaderUnit = Units[formation.leaderID];
        let action = Tag[2];
        let popup = Tag[3] === "Yes" ? true:false;
        LastFormation(state.EA.lastFormationIDs);
        let errorMsg = [];

        let retained = false;
        let doubleRetain = false;
        if (leaderUnit.player === state.EA.activations[state.EA.activations.length - 1] && commanderFlag === false) {  
            retained = true;
            if (leaderUnit.player === state.EA.activations[state.EA.activations.length - 2]) {
                if (Craftworlds.includes(leaderUnit.faction)) {
                    _.each(Formations,formation => {
                        if (formation.player === leaderUnit.player && formation.farsight === true) {
                            doubleRetain = true;
                        }
                    })
                } 
                if (doubleRetain === false) {
                    errorMsg.push("Cannot Activate 3x in a row");
                }
            }
        } 

        if (leaderUnit.token.get("aura1_color") === "#000000") {
            errorMsg.push("Formation has activated this turn");
        }


        let initiative = leaderUnit.init;
        let blastMarkers = parseInt(leaderUnit.token.get("bar3_value"));

        let target = initiative;
        let tip = "Initiative: " + initiative + "+";
        if (blastMarkers > 0) {
            tip += "<br>Blast Markers -1";
            target++;
        }
        if ((retained === true && formation.farsight === false) || doubleRetain === true) {
            tip += "<br>Retained Initiative -1";
            target++;
        }

        let coherency = formation.Coherency();

        if ((action === "Sustained Fire" || action === "Overwatch") && coherency === false) {
            errorMsg.push("Formation not in Coherency, cannot take a " + action + " action");
        }

        if (formation.Broken()) {
            errorMsg.push("Formation is Broken and Cannot Activate");
        }
        if (action === "Engage" && commanderFlag && AssaultInfo.attackerFormationIDs.length > 2) {
            errorMsg.push("Too Many Formations Chosen, must run the Assault");
        }

        SetupCard("Activate",action,leaderUnit.faction);
        if (errorMsg.length > 0) {
            _.each(errorMsg,msg => {
                outputCard.body.push(msg);
            })
            PrintCard();
            return;
        }

        _.each(formation.unitIDs, id => {
            let unit = Units[id];
            let label = new Point(unit.token.get("left"),unit.token.get("top")).label();
            MoveHex(label,unit);
        })


        let roll = randomInteger(6);

        tip = '[' + target + '](#" class="showtip" title="' + tip + ')';

        if (commanderFlag === false) {
            outputCard.body.push(DisplayDice(roll,Factions[leaderUnit.faction].dice,32) + " vs. " + tip + "+");
        }

        if (roll >= target || commanderFlag) {
            if (action === "Advance") {
                outputCard.body.push("The Formation may make one Move and then Shoot");
            }
            if (action === "Engage") {
                outputCard.body.push("The Formation may make a Charge Move. After Any Overwatch fire, defenders may countercharge.");
                if (leaderUnit.special.includes("Commander") && commanderFlag === false) {
                    outputCard.body.push("Up to 2 other adjacent unactivated formations may join the Charge and Assault");
                    outputCard.body.push("They should activate and Engage after the Commander's Formation has finished Movement");
                    commanderFlag = true;
                }
                outputCard.body.push("Run the Assault after all units have charged/countercharged and any overwatch fire has been conducted");
                if (commanderFlag === false) {
                    AssaultInfo.attackerFormationIDs = [formation.id];
                } else {
                    AssaultInfo.attackerFormationIDs.push(formation.id);
                }
            }
            if (action === "Double") {
                outputCard.body.push("The Formation may make two Moves and then Shoot with a -1 modifier");
            }
            if (action === "March") {
                outputCard.body.push("The Formation make make 3 Moves");
            }
            if (action === "Marshal") {
                outputCard.body.push("The Formation may either Shoot with a -1 Modifier then Regroup or Move then Regroup");
                if (popup) {
                    outputCard.body.push("Skimmers may not Pop-up");
                    popup = false;
                }
            }
            if (action === "Overwatch") {
                outputCard.body.push("The Formation may not Move and Enters Overwatch");
            }
            if (action === "Sustained Fire") {
                outputCard.body.push("The Formation may not turn or Move, but can Shoot with a +1 modifier");
                outputCard.body.push("Skimmers may not Pop-up");
                popup = false;
            }
            if (coherency === false) {
                outputCard.body.push("As part of its move, the Formation must move into Coherency");
            }
        } else {
            outputCard.body.push("Failure. The Unit takes a Blast Marker");
            formation.AddBM(1);
            action = "Hold";
            if (formation.Broken() === false) {
                outputCard.body.push("The Unit must take a Hold Action");
                if (popup) {
                    outputCard.body.push("Skimmers may not Pop-up");
                    popup = false;
                }
                if (coherency === false) {
                    outputCard.body.push("As it is out of Coherency it must make a single Move and get into Coherency");
                } else {
                    outputCard.body.push("The Unit may do one of Move, Fire or Regroup");
                }
            }
        }
        formation.action = action;
        state.EA.currentFormationID = formation.id;

        if (action === "Overwatch") {
            leaderAura = "#9900ff";
            followAura = "#ff00ff";
        } else {
            leaderAura = "#0000ff";
            followAura = "#00ffff";
        }
        _.each(formation.unitIDs,unitID => {
            let unit = Units[unitID];
            let option = "circleborder";
            if ((unit.special.includes("Skimmer") && popup) || unit.special.includes("Support")) {
                option = "hexborder";
            }
            let move = unit.speed;
            if (action === "Overwatch" || action === "Sustained Fire") {
                move = 0;
            }
            if (action === "Double") {
                move *= 2;
            }
            if (action === "March") {
                move *= 3;
            }
            if (action === "Engage" && unit.special.includes("Infiltrator")) {
                move *= 2;
            }


            if (unitID === formation.leaderID) {
                unit.token.set({
                    aura1_color: leaderAura,
                    aura1_radius: 0.1,
                    aura1_opacity: 1,
                    aura1_options: option,
                    bar4_value: move,
                    bar4_max: move,
                })
            } else {
                unit.token.set({
                    aura1_color: followAura,
                    aura1_radius: 0.1,
                    aura1_opacity: 1,
                    aura1_options: option,
                    bar4_value: move,
                    bar4_max: move,
                })
            }
        })

        state.EA.lastFormationIDs = [formation.id];

        let remainingOpp = false;
        let remainingOwn = false;
        let oppPlayer = (leaderUnit.player === 0) ? 1:0;
        let oppFaction = state.EA.factions[oppPlayer][0];
        _.each(Formations,formation2 => {
            if (formation2.action === "" && formation2.Broken() === false) {
                if (formation2.player === formation.player) {
                    remainingOwn = true;
                } else {
                    remainingOpp = true;
                }
            }
        })

        if (remainingOwn === false && remainingOpp === true) {
            outputCard.body.push("[hr]");
            outputCard.body.push(leaderUnit.faction + " has no other Unbroken Formations to Activate");
            state.EA.activations = [];
        } else if (remainingOpp === true) {
            if (retained === false) {
                state.EA.activations = [leaderUnit.player];
            } else {
                state.EA.activations.push(leaderUnit.player);
            }
        } else if (remainingOwn === true) {
            outputCard.body.push("[hr]");
            outputCard.body.push(oppFaction + " has no other Unbroken Formations to Activate");
            state.EA.activations = [];
        } else {
            outputCard.body.push("[hr]");
            outputCard.body.push("Neither side has Unbroken Formations to Activate");
            outputCard.body.push("Select Next Phase when ready");
            state.EA.activations = [];
        }

        PrintCard();
        




    }


    const Explosion = (critical) => {
        //for plasma breach, feed a hitOn of 5
        spawnFx(HexMap[critical.hexLabel].centre.x,HexMap[critical.hexLabel].centre.y,"burst-fire");
        let labels = HexMap[critical.hexLabel].cube.radius(critical.radius).map(e => e.label());
        labels.splice(labels.indexOf(critical.hexLabel),1);
        let unitIDs = [];
        _.each(labels,label => {
            _.each(HexMap[label].tokenIDs, id => {
                unitIDs.push(id);
            })
        })

        unitIDs = [...new Set(unitIDs)]; //eliminate duplicates
        if (unitIDs.length === 0) {return};
        let explosionCriticals = [];
        let formationIDs = [];
        SetupCard("Plasma Core Explosion","","Neutral");
        _.each(unitIDs, id => {
            let unit = Units[id];
            if (randomInteger(6) >= critical.hitOn) {
                outputCard.body.push(unit.name + " is hit by the Explosion");
                unit.hits = [{name: "Explosion",fp: "AP/AT"}];
                let result = unit.Damage();
                if (result.casualty > 0) {formationIDs.push(unit.formationID)};
                outputCard.body.push(unit.name + ": " + result.finalStatus);
                if (result.criticalText.length > 0) {
                    let cs = result.criticalText.length === 1 ? "":"s";
                    outputCard.body.push("Critical Hit" + cs + ": " + result.criticalText.toString());
                    explosionCriticals.push(...result.criticals);
                }
            } else {
                outputCard.body.push(unit.name + " is missed");
            }
        })

        if (formationIDs.length > 0) {
            outputCard.body.push("[hr]");
            _.each(formationIDs, formID => {
                let formation = Formations[formID];
                formation.AddBM(0); //checks if breaks due to casualties as these explosions add no BMs
            })
        }

        PrintCard();
        //chained explosions
        if (explosionCriticals.length > 0) {
            _.each(explosionCriticals, critical => {
                if (critical.type === "Explosion") {
                    Explosion(critical);
                }
            })
        }
    } 


    const LoadUnload = (msg) => {
        let Tag = msg.content.split(";");
        let action = Tag[1];
        let transportUnitID = Tag[2];
        let transportUnit = Units[transportUnitID];
        let passengerUnitID = Tag[3]; //only in load
        let passengerUnit = Units[passengerUnitID];
        let passengerIDs = state.EA.passengerID[transportUnitID];

        let offboard = HexMap[transportUnit.hexLabels[0]].offboard

        SetupCard(transportUnit.name,action,transportUnit.faction);

        let errorMsgs = [];

        if (state.EA.currentFormationID !== transportUnit.formationID && state.EA.turn > 0 && offboard === false) {
            errorMsgs.push("Not the Active Formation");
        }

        let mp = parseInt(transportUnit.token.get("bar4_value"));
        let cost = Math.round(transportUnit.speed/2);
        if (state.EA.turn === 0) {cost = 0};
        if (mp < cost) {
            errorMsgs.push("Transport does not have enough Movement to " + action);
            errorMsgs.push("It takes 1/2 of a move (" + cost + " MP) to " + action);
        }
        if (action === "Load" && state.EA.turn > 0 && HexMap[passengerUnit.hexLabels[0]].offboard === false) {
            let transportCapacity = transportUnit.special.find(e => e.includes("Transport")) || "0";
            transportCapacity = parseInt(transportCapacity.replace(/[^\d]/g,""));
            let dist = passengerUnit.Distance(transportUnit);
            passengerMP = Math.round(passengerUnit.token.get("bar4_max"));
            let passCost = Math.round(passengerUnit.speed/2);
            let size = passengerUnit.special.find(e => e.includes("Size")) || "1";
            size =  parseInt(size.replace(/[^\d]/g,""));

            if (passengerMP < passCost) {
                errorMsgs.push("Passenger does not have enough Movement to Load");
            }
            if (dist > 1) {
                errorMsgs.push("Too Far Apart");
            }
            if (transportUnit.type !== "War Engine" && transportUnit.formationID !== passengerUnit.formationID) {
                errorMsgs.push("Can only Load Units from own Formation");
            }

            let passengerIDs = state.EA.passengerID[transportUnitID];
            let used = 0;
            _.each(passengerIDs,id => {
                let unit2 = Units[id];
                let unit2Size = unit2.special.find(e => e.includes("Size")) || "1";
                unit2Size =  parseInt(unit2Size.replace(/[^\d]/g,""));
                used += unit2Size;
            })
        
            if (used + size > transportCapacity) {
                errorMsg.push("Transport Capacity is Full");
            }
        }
        if (action === "Unload" && passengerIDs.length === 0) {
            errorMsg.push("No Passengers");
        };

        if (errorMsgs.length > 0) {
            _.each(errorMsgs, msg => {
                outputCard.body.push(msg);
            });
        } else {
            if (action === "Load") {
                transportUnit.token.set("bar4_value",(mp - cost));
                transportUnit.startHexLabel = transportUnit.hexLabels[0];
                passengerUnit.token.set("bar4_value",0);
                outputCard.body.push(passengerUnit.name + " is Loaded");
                //move passenger off map to square, update the state
                if (!state.EA.passengerID[transportUnitID]) {
                    state.EA.passengerID[transportUnitID] = [];
                }
                state.EA.passengerID[transportUnitID].push(passengerUnitID);
                let point =  PlayerBoxes[passengerUnit.player];
                let boxLabel = point.label();                
                MoveHex(boxLabel,passengerUnit);
                passengerUnit.transportID = transportUnitID;

                transportUnit.token.set(SM.transport,true);
                passengerUnit.token.set(SM.transport,true);
                //if passenger is a leader - if transport is in own formation transfer leadership to it
                //if not in own formation, see if others in own formation still on map
                let passFormation = Formations[passengerUnit.formationID];
                if (passengerUnit.id === passFormation.leaderID) {
                    if (passengerUnit.formationID === transportUnit.formationID) {
                        transportUnit.MakeLeader();
                    } else {
                        for (let j=0;j<passFormation.unitIDs.length;j++) {
                            let unit3 = Units[passFormation.unitIDs[j]];
                            if (unit3.token.get(SM.transport) === false) {
                                unit3.MakeLeader();
                                break;
                            }
                        }
                    }
                }
                
            }
            if (action === "Unload") {
                transportUnit.token.set("bar4_value",mp - cost);
                transportUnit.startHexLabel = transportUnit.hexLabels[0];
                toBack(transportUnit.token);
                let mp = transportUnit.large ? 3:2; //if large transport, extra mp
                _.each(passengerIDs, id => {    
                    let passenger = Units[id];
                    MoveHex(transportUnit.hexLabels[0],passenger);
                    passenger.token.set(SM.transport,false);
                    passenger.token.set("bar4_value",mp);
                    passenger.token.set("bar4_max",mp);
                    passenger.transportID = "";
                    passenger.startHexLabel = transportUnit.hexLabels[0];
                })
                outputCard.body.push("Unloaded Units must move off their Transport. They are subject to Overwatch");    
                state.EA.passengerID[transportUnitID] = [];   
                transportUnit.token.set(SM.transport,false);     
                if (tranportUnit.token.get("aura1_options") === "hexborder") {
                    tranportUnit.token.set("aura1_options","circleborder");
                    outputCard.body.push("The Skimmer Lands to Unload");
                }
            }
        }
        PrintCard();
    }






    const CheckLOS = (msg) => {
        startTime = Date.now();

        let Tag = msg.content.split(";");
        let unit1 = Units[Tag[1]];
        let unit2 = Units[Tag[2]];
        if (!unit1 || !unit2) {
            sendChat("","Invalid Units")
            return;
        }
        let losResult = LOS(unit1,unit2);

        SetupCard("LOS","",unit1.faction);
        let d = losResult.distance * 150;
        outputCard.body.push("Range: " + losResult.distance);

        outputCard.body.push("Target is in the " + losResult.arcs.toString() + " Arcs");


        if (losResult.los === true) {
            outputCard.body.push("There is LOS to the Target");
            if (losResult.obscured === true) {
                outputCard.body.push("Obscured: -1 to hit");
            }
            if (losResult.cover !== false) {
                outputCard.body.push("Cover: " + losResult.cover + "+");
            }
        } else {
            outputCard.body.push("No LOS To Target");
            outputCard.body.push("Blocked at: " + losResult.losBlocked);
        }



        PrintCard();

        let elapsed = Date.now()-startTime;
        log("Check LOS " + elapsed/1000 + " seconds");
    }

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

        outputCard.body.push("[" + colours[c] + "]" + targetFormation.name + "[/#]");

        if (formationLOS.infantryInCover) {
            outputCard.body.push("   Infantry in Cover");
        }
        if (formationLOS.vehiclesInCover) {
            outputCard.body.push("   Vehicles in Cover");
        }

        outputCard.body.push("   Avg. Range: " + formationLOS.averageRange);
        outputCard.body.push('   Shooters with LOS: ' + Object.keys(formationLOS.shooterInfo).length);


        let tc = HexMap[Units[targetFormation.leaderID].hexLabels[0]].centre;

        DrawLine(sc, tc, colours[c], "LOS");
        outputCard.body.push("[hr]");
        c++;
        if (c >= colours.length) {c=0};
    }

    PrintCard();
}







    const LOS = (shooter,target) => {
        let shooterHex = HexMap[shooter.hexLabels[0]];
        let targetHexes = target.hexLabels.map(e => HexMap[e]);
        let distance = shooter.Distance(target);

        let arcs = shooter.Arc(target);

        if (target.large) {
            //hexes with clear los to target hex
            let neighbours = targetHexes[0].cube.neighbours();
            let neighbourLabels = neighbours.map(cube => cube.label());
            targetHexes = [];
            _.each(neighbours,neighbour => {
                let hex = HexMap[neighbour.label()];
                let list = hex.cube.linedraw(shooterHex.cube);
                let listLabels = list.map(cube => cube.label());
                if (findCommonElements(neighbourLabels,listLabels) === false) {
                    targetHexes.push(hex);
                }
            })

        }

        let overwatch = (target.type === "Infantry" && (target.token.get("aura1_color") === "#9900ff" || target.token.get("aura1_color") === "#ff00ff")) ? true:false;



        let shooterHeight = shooterHex.level;
        if (shooter.special.includes("Towering")) {
            shooterHeight += 2;
        }
        let shooterPoppedUp = (shooter.token.get("aura1_options") === "hexborder") ? true:false;

        let targetHeights = [targetHexes[0].level];
        if (target.special.includes("Towering")) {
            targetHeights.push(targetHexes[0].level + 2);
        }

        let targetPoppedUp = (target.token.get("aura1_options") === "hexborder") ? true:false;

        let cover = false;
        if (target.type === "Infantry") {
            cover = targetHexes[0].cover["Infantry"];
            if (overwatch) {
                cover = Math.min(cover,5);
            }
        } else if (target.type.includes("Vehicle")) {
            cover = targetHexes[0].cover["Vehicle"];
        }



        let obscured = (cover === false) ? false:true;

        let los = false;
        let blockLabel; //label of hex where los is blocked

        if (shooter.type === "Aircraft" || target.type === "Aircraft" || shooter.type === "Spacecraft") {
            let result = {
                distance: distance,
                los: true,
                losBlocked: "",
                cover: cover,
                obscured: obscured,
                arcs: arcs,
            }
            return result;
        }

        let pt1 = new Point(0,shooterHeight);

        losLoop1:
        for (let a=0;a<targetHexes.length;a++) {
            let targetHex = targetHexes[a];
//log("Target Hex: " + targetHex.label)
            let interCubes = [shooterHex.cube.linedraw(targetHex.cube),shooterHex.cube.linedraw2(targetHex.cube)];
            let interLabels = [interCubes[0].map((e)=> e.label()), interCubes[1].map((e)=> e.label())];
            let len = interLabels[0].length;

            losLoop2:
            for (let j=0;j<targetHeights.length;j++) {
                let targetHeight = targetHeights[j];
//log("Target Height: " + targetHeight)
                let pt2 = new Point(distance,targetHeight);

                let blocked = 0;

                losLoop3:
                for (let side=0;side<2;side++) {
//log("Side: " + side)
                    for (let i=0;i<len;i++) {
                        //hex is closer to shooter than target for popup
                        //or hex is equal distance to target for popup
                        let terrainCloser = i < (len - i) ? true:false;
                        let terrainEqual = i === len - 1 ? true:false;

                        let label = interLabels[side][i];
                        let interHex = HexMap[label];
//log(i + ": " + label)
//log("Level: "+ interHex.level + " / Height: " + interHex.height)
                        let pt3 = new Point(i,0);
                        let pt4 = new Point(i,interHex.height);
                        if (interHex.level > shooterHeight && interHex.level > targetHeight) {
//log("Hill")
                            if (terrainCloser && shooterPoppedUp) {
                                //shooter popped up over terrain
                                //has LOS
                            } else if (terrainEqual && (shooterPoppedUp || targetPoppedUp)) {
                                obscured = true;
                            } else if (terrainCloser === false && targetPoppedUp) {
                                //target popped up over this terrain
                                //has LOS
                            } else {
                                blocked++;
                                blockLabel = label;
                                continue losLoop3;
                            }

                        }
                        let intersect = lineLine(pt1,pt2,pt3,pt4);
                        if (intersect) {
                            if (interHex.los === "Solid") {
//log("Solid")
                                if (terrainCloser && shooterPoppedUp) {
                                    //shooter popped up over terrain
                                    //has LOS
                                } else if (terrainEqual && (shooterPoppedUp || targetPoppedUp)) {
                                    obscured = true;
                                } else if (terrainCloser === false && targetPoppedUp) {
                                    //target popped up over this terrain
                                    //has LOS
                                } else {
                                    blocked++;
                                    blockLabel = label;
                                    continue losLoop3;
                                }
                            } else if (interHex.los === "Obscures" && target.type !== "War Engine") {
//log("Obscured")
                                if (terrainCloser && shooterPoppedUp) {
                                    //shooter popped up over terrain
                                    //has LOS
                                } else if (terrainCloser === false && targetPoppedUp) {
                                    //target popped up over this terrain
                                    //has LOS
                                } else {
                                    obscured = true;
                                }
                            }
                        }
                        
                        let tokenIDs = interHex.tokenIDs;
//large war engines - search neighbours 

                        for (let u2=0;u2<tokenIDs.length;u2++) {
                            let unit2 = Units[tokenIDs[u2]];
                            if (!unit2) {continue}
                            if (unit2.id === shooter.id || unit2.id === target.id) {continue};
                            if (unit2.type === "War Engine") {
                                let height = (unit2.special.includes("Towering")) ? 2:1;
                                pt4 = new Point(i, interHex.height + height);
                                let intersect = lineLine(pt1,pt2,pt3,pt4);
                                if (intersect) {
                                    if (terrainCloser && shooterPoppedUp) {
                                        //shooter popped up over war engine
                                        //has LOS
                                    } else if (terrainEqual && (shooterPoppedUp || targetPoppedUp)) {
                                        obscured = true;
                                    } else if (terrainCloser === false && targetPoppedUp) {
                                        //target popped up over war engine
                                        //has LOS
                                    } else {
                                        blocked++;
                                        blockLabel = label;
                                        continue losLoop3;
                                    }
//log("War Engine")
                                }
                            }
                            if ((unit2.type === "Armoured Vehicle" || unit2.type === "Super-Heavy Vehicle") && target.type === "Infantry" && i === (len-1)) {
                                //unit is sheltering behind a vehicle
                                obscured = true;
                            }
                        }
                    }
                }

                if (blocked < 2) {
                    if (blocked === 1) {
                        obscured = true;
                    } 
                    los = true;
                }

                if (obscured && los) {
                    break losLoop1; //if has los, only important to check if obscured
                }

                if (los) {
                    break losLoop2; //los to one height, no need to do others
                }
            }
        }

        let interCubes = [...new Set([...shooterHex.cube.linedraw(targetHexes[0].cube), ...shooterHex.cube.linedraw2(targetHexes[0].cube)])];
        let interLabels = interCubes.map(cube => cube.label());

        let result = {
            distance: distance,
            los: los,
            losBlocked: blockLabel,
            cover: cover,
            obscured: obscured,
            arcs: arcs,
            interLabels: interLabels,
        }
//log(shooter.name + " - " + target.name)
//log(result)
        return result;
    }


const FormationLOS = (shooterFormation,targetFormation) => {

    let results = {
        shooterInfo: {},
        noTargets: true,
        infantryInCover: false,
        vehiclesInCover: false,
        averageRange: 0,
    }

    shooterNum = 0;

    for (let i=0;i<shooterFormation.unitIDs.length;i++) {
        let shooter = Units[shooterFormation.unitIDs[i]];
        if (!shooter) {continue};

        let info = {
            closest: 1000, //range of closest targets
            targetInfo: [], //targets arranged by priority set below
            infantryInCover: [],
            infantryInOpen: [],
            vehiclesInCover: [],
            vehiclesInOpen: [],

        }

        for (let j=0;j<targetFormation.unitIDs.length;j++) {
            let target = Units[targetFormation.unitIDs[j]];
            if (!target) {continue};
            let losResult = LOS(shooter,target);
            if (losResult.los === false && shooter.indirectFire === false) {continue};
log(shooter.name + " / " + target.name)
log(losResult)
            if (target.type === "Infantry") {
                if (losResult.obscured || losResult.cover) {
                    info.infantryInCover.push(target.id);
                    results.infantryInCover = true;
                } else {
                    info.infantryInOpen.push(target.id);
                }
            }
            if (target.type.includes("Vehicle")) {
                if (losResult.obscured || losResult.cover) {
                    info.vehiclesInCover.push(target.id);
                    results.vehiclesInCover = true;
                } else {
                    info.vehiclesInOpen.push(target.id);
                }
            }
            info.closest = Math.min(info.closest,losResult.distance);
            info.targetInfo.push({
                id: target.id,
                losResult: losResult,
            })
            results.noTargets = false;
        }//end target array
        results.shooterInfo[shooter.id] = info;
        results.averageRange += info.closest
        shooterNum++;
    }//end shooter array
    results.averageRange = Math.floor(results.averageRange/shooterNum);
    return results;
}











    const Crossfire = (shooterFormationID,targetFormationID) => {
        let targetFormation = Formations[targetFormationID];
        let polyLabels = targetFormation.PolyLabels();
        let shooterFormation = Formations[shooterFormationID];
        //find friendly formations to shooterFormation
        let result = false;
        let formKeys = Object.keys(Formations);
        crossLoop1:
        for (let i=0;i<formKeys.length;i++) {
            let formationID = formKeys[i];
            if (formationID === shooterFormationID || formationID === targetFormationID) {
                continue;
            }
            let formation2 = Formations[formationID];
            if (formation2.player !== shooterFormation.player) {continue};
            if (formation2.action === "March") {continue};
            if (formation2.Broken()) {continue};
            //check if distance from a shooter to a friendly is <18
            //then that friendly must have LOS to a target
            for (let j=0;j<shooterFormation.unitIDs.length;j++) {
                let unit1 = Units[shooterFormation.unitIDs[j]];
                for (let k=0;k<formation2.unitIDs.length;k++) {
                    let unit2 = Units[formation2.unitIDs[k]];
                    let distance = unit1.Distance(unit2);
                    if (distance > 18) {continue};
                    let interLabels = unit1.InterLabels(unit2);
                    for (let k=0;k<targetFormation.unitIDs.length;k++) {
                        let unit3 = Units[targetFormation.unitIDs[k]];
                        let losR = LOS(unit2,unit3);
                        if (losR.los === true && findCommonElements(interLabels,polyLabels)) {
                            result = true;
                            break crossLoop1;
                        }
                    }
                }
            }
        }
        return result;
    }

    const TerrainDamage = (info) => {
        if (info.length === 0) {return};
        let labels = {};
        for (let i=0;i<info.length;i++) {
            let label = info[i].label;
            if (!labels[label]) {
                labels[label] = {
                    label: label,
                    reg: 0,
                    mw: 0,
                }
            }
            if (info[i].fp.includes("MW")) {
                labels[label].mw++;
            } else {
                labels[label].reg++;
            }
        }

        _.each(labels, info => {
            let label = info.label;
            let hex = HexMap[label];
            let number = info.mw; //mw weapons auto get a roll
            for (let i=0;i < info.reg;i++) {
                let roll = randomInteger(3);
                if (roll === 3) {number++};
            }
            for (let i=0;i<number;i++) {
                let roll = randomInteger(6);
                if (roll === 5 && hex.urban && hex.rubble === false) {
                    hex.PlaceRubble();
                }
                if (roll === 6 && hex.flammable) {
                    hex.PlaceFire();
                }
            }
        })
    }





    const FormationInfo = (msg) => {
        if (!msg.selected) {return};
        let id = msg.selected[0]._id;
        let unit = Units[id];
        if (!unit) {return};
        let formation = Formations[unit.formationID];
        SetupCard(formation.name,"Formation Info",formation.faction);
        outputCard.body.push("Player: " + formation.player);
        PrintCard();
    }

    const CheckBarrage = (msg) => {
        //checks range, LOS etc
        let barrageID = msg.selected[0]._id;
        let barrageInfo = state.EA.currentBarrage;
        let artFormation = Formations[barrageInfo.formationID];
        let artWeapon = barrageInfo.artWeapon;
        let indirect = artWeapon.traits.includes("Indirect"); //weapon is capable of indirect fire

        SetupCard("Check Barrage","",artFormation.faction);
        let barrage = Units[barrageID];
        //artillery shooters sorted back to front
        artFormation.unitIDs.sort((a,b) => 
            Units[b].Distance(barrage) - Units[a].Distance(barrage)
        )
        let artLeader = Units[artFormation.leaderID];
        let blastMarkers = parseInt(artLeader.token.get("bar3_value"));


        for (let i=0;i<artFormation.unitIDs.length;i++) {
            let artUnit = Units[artFormation.unitIDs[i]];
            if (!artUnit.barrageWeapon) {continue};
            let weapon = artUnit.weapons[artUnit.barrageWeapon];
            let range = parseInt(weapon.range);
            if (weapon.traits !== artWeapon.traits) {continue};
            let losResult = LOS(artUnit,barrage);

            if (losResult.los && losResult.distance <= range) {
                if (blastMarkers > 0) {
                    blastMarkers--;
                    outputCard.body.push(artUnit.name + " is Suppressed");
                } else {
                    outputCard.body.push(artUnit.name + ": Direct Fire");
                }
                continue;
            }
            if (losResult.los === false && indirect === false) {
                outputCard.body.push(artUnit.name + " has no LOS");
                continue;
            }
            if (losResult.distance > range && indirect === false) {
                outputCard.body.push(artUnit.name + " lacks the Range");
                continue;
            }
            if (losResult.distance > (range*2) && indirect) {
                outputCard.body.push(artUnit.name + " lacks the Range");
                continue;
            }
            //below will only be checked if has no LOS but <= 2* range
            if (losResult.distance < 12) {
                outputCard.body.push(artUnit.name + " is too close to fire Indirectly");
                continue;
            }
            if (artFormation.action !== "Sustained Fire") {
                outputCard.body.push("This Formation is not on Sustained Fire and cannot fire Indirectly");
                break;
            }
            if (blastMarkers > 0) {
                blastMarkers--;
                outputCard.body.push(artUnit.name + " is Suppressed");
            } else {
                outputCard.body.push(artUnit.name + ": Indirect Fire");
            }
        }
        PrintCard();
    }











    const HexData = (msg) => {
        if (!msg.selected) {return};
        let id = msg.selected[0]._id;
        let tok = findObjs({_type:"graphic", id: id})[0];
        let point = new Point(tok.get("left"),tok.get("top"));
        let cube = point.toCube();
        let label = cube.label();
        let hex = HexMap[label];
//log(hex)
        SetupCard(label,"","Neutral");
        if (hex.offboard === true) {
            outputCard.body.push("Offboard");
        } else {
            outputCard.body.push("Terrain: " + hex.terrain);
            if (hex.road) {
                outputCard.body.push("Road Present");
            }
            outputCard.body.push("Infantry Cover: " + hex.cover.Infantry);
            outputCard.body.push("Vehicle Cover: " + hex.cover.Vehicle);
            outputCard.body.push("Infantry Move Cost: " + hex.move.Infantry);
            outputCard.body.push("Vehicle Move Cost: " + hex.move.Vehicle);
            outputCard.body.push("War Engine Move Cost: " + hex.move["War Engine"]);
        }
        PrintCard();
    }


    const SizeTokens = (msg) => {
        if (!msg.selected) {
            sendChat("","No Token Selected");
            return;
        };
        _.each(msg.selected,selected => {
            let token = findObjs({_type:"graphic", id: selected._id})[0];
            token.set({
                width: HexInfo.width,
                height: HexInfo.height * 2,
            });
        })
    }


    const CreateFormation = (msg) => {
        if (!msg.selected) {return};
        let Tag = msg.content.split(";");
        let player = parseInt(Tag[1]);    
        let formName = Tag[2];
        let formSize = Tag[3];
        let formName2 = formSize !== "Individual" ? formSize:"";
        formName += " " + formName2;

        let formationID = stringGen();
        let formation = new Formation(formationID,player);
        formation.name = formName;
        let nameList = {};
        if (state.EA.formations[player] === 0) {
            let fm = [...FormationMarkers];
            for (let i = fm.length - 1; i > 0; i--) {
                let j = Math.floor(Math.random() * (i + 1));
                [fm[i], fm[j]] = [fm[j], fm[i]];
            }            
            state.EA.formationMarkers[player] = fm;
        }
        let marker = state.EA.formationMarkers[player][state.EA.formations[player]];

        let types = [];


        _.each(msg.selected,selected => {
            let id = selected._id;
            let unit = new Unit(id);
            unit.player = player;
            types.push(unit.type);
            let name = unit.charName;
            name = name.replace(" Squad","").trim();
            name = name.replace(" Platoon","").trim();
            name = name.replace(" Plt","").trim();

            if (!nameList[name]) {
                nameList[name] = [id]
            } else {
                nameList[name].push(id);
            }
            state.EA.unitInfo[id] = formationID;
            unit.formationID = formationID;
            unit.token.set("statusmarkers","");
            if (msg.selected.length > 1) {
                unit.token.set("status_" + marker,true);
            }
            unit.token.set("disableSnapping",false);
            if (unit.dc > 1) {
                unit.token.set({
                    bar1_value: unit.dc,
                    bar1_max: unit.dc,
                    showplayers_bar1: true,
                });
            }
            if (unit.voidShields > 0) {
                unit.token.set({
                    bar2_value: unit.voidShields,
                    bar2_max: unit.voidShields,
                    showplayers_bar2: true,
                    aura2_color: "#ffff00",
                    aura2_opacity: 1,
                    aura2_radius: 0.25,
                    aura2_options: "circleborder",
                })
            }
            unit.token.set({
                bar4_value: 0,
                bar4_max: 0,
            })


            formation.AddUnit(id);


            AddAbilities(unit);
        })

        types = [...new Set(types)];
        if (types.includes("War Engine") && types.length > 1) {
            formation.mixed = true;
        }
        
        let unitNames = [" 1st "," 2nd "," 3rd "," 4th "," 5th "," 6th "," 7th "," 8th "," 9th "];
        let coNames = [" A Co/"," B Co/"," C Co/"," D Co/"," E Co/"];


        let names = Object.keys(nameList);
        for (let i=0;i<names.length;i++) {
            let name = names[i];
            let ids = nameList[name];
            let unitNum = 0;
            let coNum = 0;
            _.each(ids, id => {
                let unit = Units[id];
                let unitName;
                if (formSize === "Battalion") {
                    if (name.includes("HQ")) {
                        unitName = name + unit.unitSize;
                    } else {
                        unitName = name + coNames[coNum] + unitNames[unitNum] + unit.unitSize;
                        unitNum++;
                        if (unitNum > 2) {
                            unitNum = 0;
                            coNum++;
                        }
                    }
                } else if (formSize === "Company" || (formSize === "Battery") || formSize === "Squadron") {
                    if (name.includes("HQ")) {
                        unitName = name + unit.unitSize;
                    } else {
                        unitName = name + unitNames[unitNum] + unit.unitSize;
                        unitNum++;
                    }
                } else if (formSize === "Individual") {
                    unitName = name;
                }
                unit.name = unitName;
                unit.token.set("name",unitName);
            })


        }

        formation.SortOrder();
        Units[formation.unitIDs[0]].MakeLeader();

        state.EA.formationInfo[formationID] = {
            marker: marker,
            player: player,
            name: formName,
        }
        state.EA.formations[player]++;
        let faction = Units[formation.unitIDs[0]].faction;
        if (state.EA.factions[player].includes(faction) === false) {
            state.EA.factions[player].push(faction);
            if (state.EA.factions[player].length === 1) {
                state.EA.strategy[player] = Factions[faction].strategy;
            }
        }

        sendChat("",formName + " added to Player " + player);


    }





    const UnitInfo = (msg) => {
        let id = msg.selected[0]._id;
        let unit = Units[id];
        let formation = Formations[unit.formationID];
        if (!unit) {
            sendChat("","Not in Unit Array");
            return;
        }
        SetupCard(unit.name,formation.name,unit.faction);
        
        let hex = HexMap[unit.hexLabels[0]];
        if (hex.offboard === true) {
            outputCard.body.push("Offboard");
        } else {
            outputCard.body.push("Terrain: " + hex.terrain);
            if (hex.road === true) {
                outputCard.body.push("Road Present");
            }
            



        }

        outputCard.body.push("Movement Pts Left: " + unit.token.get("bar4_value"));
        log(unit.token)
        PrintCard();
    }




    const SummonToken = (cID,hexLabel,size = 70) => {
        size = size * pageInfo.scale;
        let centre = HexMap[hexLabel].centre;
        let character = getObj("character", cID);
        character.get('defaulttoken',function(defaulttoken){
            const dt = JSON.parse(defaulttoken);
            let img = dt.imgsrc;
            img = tokenImage(img);
            if(dt && img){
                dt.tint_color = "transparent";
                dt.aura1_color = "transparent";
                dt.aura1_radius = 0;
                dt.aura1_opacity = 1;
                dt.showplayers_aura1 = true;
                dt.aura1_options = "circleborder";
                dt.showname =  false;
                dt.disableSnapping = true;
                dt.disableTokenMenu =true;
                dt.imgsrc=img;
                dt.left=centre.x;
                dt.top=centre.y;
                dt.pageid = pageInfo.page.get('id');
                dt.layer = "objects";
                dt.width = size;
                dt.height = size;
                let newToken = createObj("graphic", dt);
                let newUnit = new Unit(newToken.get("id"));
                return newUnit;
            } else {
                sendChat('','/w gm Cannot create token for <b>'+character.get('name')+'</b>');
            }
        });
    }


const RegenShields = () => {
    _.each(Units, unit => {
        if (unit.shieldRegen) {
            let shields = parseInt(unit.token.get("bar2_value")) + 1;
            let shieldsMax = parseInt(unit.token.get("bar2_max"));
            let shieldsNew = Math.min(shieldsMax, shields);
            unit.token.set({
                bar2_value: shieldsNew,
                aura2_opacity: Math.min(shieldsNew/shieldsMax, 1),
            })
        }
    })
}




const FireBarrage = () => {
    let barrageInfo = state.EA.currentBarrage;
    let artFormation = Formations[barrageInfo.formationID];
    let artWeapon = barrageInfo.artWeapon;

    let templates = barrageInfo.templateIDs.map(id => Units[id]);
    //sort templates closest first
    templates.sort((a,b) => {
        let aDist = 1000;
        _.each(artFormation.unitID, unitID => {
            let unit2 = Units[unitID];
            let dist = a.Distance(unit2);
            if (dist < aDist) {
                aDist = dist;
            }
        });
        let bDist = 1000;
        _.each(artFormation.unitID, unitID => {
            let unit2 = Units[unitID];
            let dist = b.Distance(unit2);
            if (dist < bDist) {
                bDist = dist;
            }
        });
        if (aDist < bDist) {
            return -1;
        } else if (aDist > bDist) {
            return 1;
        }
        return 0;
    });
    let firstTemplate = templates[0];

    let available = 0;
    let indirect = false;
    SetupCard(artFormation.name,"",artFormation.faction);
    outputCard.body.push("[B]" + artWeapon.name + "[/b]");
    outputCard.body.push("[hr]");

    artFormation.unitIDs.sort((a,b) => 
        Units[b].Distance(firstTemplate) - Units[a].Distance(firstTemplate)
    )
    let artLeader = Units[artFormation.leaderID];
    let blastMarkers = parseInt(artLeader.token.get("bar3_value"));
    let coverLOS;

    //run through artUnits, check that have LOS/Range or Indirect, add up BP
    for (let i=0;i<artFormation.unitIDs.length;i++) {
        let artUnit = Units[artFormation.unitIDs[i]];
        if (!artUnit.barrageWeapon) {continue};
        let weapon = artUnit.weapons[artUnit.barrageWeapon];
        if (weapon.traits !== artWeapon.traits) {continue};
        let range = parseInt(weapon.range);
        let losResult = LOS(artUnit,firstTemplate);
        let distance = losResult.distance;

        if (losResult.los) {
            if (distance <= range) {
                if (blastMarkers > 0) {
                    blastMarkers--;
                } else {
                    coverLOS = losResult.cover;
                    available++;
                }
            } else if (distance >= 12 && distance <= range * 2) {
                if (blastMarkers > 0) {
                    blastMarkers--;
                } else {
                    indirect = true;
                    available++;
                }
            }
        } else if (distance >= 12 && distance <= range * 2) {
            if (blastMarkers > 0) {
                blastMarkers--;
            } else {
                indirect = true;
                available++;
            }
        }
    }

    //available is # of units that fire, extraBM is on top of auto 1, AT and AP are the toHit #s needed
    let totalBP = available * artWeapon.fp.replace(/[^\d]/g,"");
    let extraBM = 0;
    if (totalBP > 5) {extraBM++};
    if (totalBP > 9) {extraBM++};
    if (totalBP > 12) {extraBM++};
    if (totalBP > 15) {extraBM++};
    let AP = 6, AT = 6;
    if (totalBP === 2) {AP = 5};
    if (totalBP > 2) {AP = 4; AT = 5};
    outputCard.subtitle = "BP: " + totalBP;

    //create array of targets under all templates, remove duplicates, group by formation
    let targetIDs = [];
    let rad = 1;
    if (artWeapon.name === "Orbital Bombardment") {rad = 2};

    _.each(templates,template => {
        PlaySound(artWeapon.sound);
        FX("Blast",template.hexLabels[0],rad)
        let cubes = HexMap[template.hexLabels[0]].cube.radius(rad);
        _.each(cubes, cube => {
            let ids = HexMap[cube.label()].tokenIDs;
            _.each(ids,id => {
                if (id !== template.id) {
                    targetIDs.push(id);
                }
            })
        })
    })
    targetIDs = [...new Set(targetIDs)];
    //prevent artillery sniping
    //swaps a leader with another unit of same type that isnt in artillery barrage
    _.each(targetIDs, id => {
        let unit = Units[id];
        let formation = Formations[unit.formationID];
        let swapUnit;
        if (unit.id === formation.leaderID) {
            for (let t=0;t<formation.unitIDs.length;t++) {
                let unit2ID = formation.unitIDs[t];
                let unit2 = Units[unit2ID];
                if (unit2.type === unit.type && targetIDs.includes(unit2ID) === false) {
                    swapUnit = unit2;
                    break;
                }
            }
        }
        if (swapUnit) {
            let leader = Units[formation.leaderID];
            let newHexLabels = swapUnit.hexLabels;
            swapUnit.hexLabels = leader.hexLabels;
            swapUnit.token.set({
                left: HexMap[swapUnit.hexLabels[0]].centre.x,
                top: HexMap[swapUnit.hexLabels[0]].centre.y,
            })
            leader.hexLabels = newHexLabels;
            leader.token.set({
                left: HexMap[newHexLabels[0]].centre.x,
                top: HexMap[newHexLabels[0]].centre.y,
            })
            let index = targetIDs.indexOf(id);
            targetIDs[index] = swapUnit.id;
        }
    })

    let targetUnits = targetIDs.map(id => Units[id]);
    targetUnits.sort((a,b) => {
        if (a.formationID < b.formationID) {
            return -1;
        } else if (a.formationID > b.formationID) {
            return 1;
        } else {
            if (a.Distance(artLeader) < b.Distance(artLeader)) {
                return -1;
            } else if (a.Distance(artLeader) > b.Distance(artLeader)) {
                return 1;
            }
            return 0;
        }
    });





    //roll hits, apply damage (damage in class Unit)
    //modify to hit by cover, action (sustained, marshal etc), Ignore Cover,
    let targetFormation = Formations[targetUnits[0].formationID];
    targetFormation.AddBM((1 + extraBM));
    let crossfire = false;
    //crossfire for this formation
    if (indirect === false && artWeapon.name.includes("Orbital") === false) {
        crossfire = Crossfire(artFormation.id,targetFormation.id);
    }
    let casualtyBM = 0;
    let finalCriticals = [];


    for (let i=0;i<targetUnits.length;i++) {
        let unit = targetUnits[i];
        if (unit.formationID !== targetFormation.id) {
            outputCard.body.push("[hr]");
            let totalBM = 1 + extraBM + casualtyBM;
            if (crossfire && casualtyBM > 0) {
                totalBM++;
            }
            outputCard.body.push(targetFormation.name + " takes " + totalBM + " BMs");
            targetFormation.AddBM(totalBM);
            outputCard.body.push("[hr]")
            //new Formation and crossfire for new formation
            targetFormation = Formations[unit.formationID];
            if (indirect === false && artWeapon.name.includes("Orbital") === false) {
                crossfire = Crossfire(artFormation.id,targetFormation.id);
            }
            casualtyBM = 0;
        }
        if (unit.type === "Infantry" || unit.type === "Light Vehicle") {
            needed = AP;
        } else {
            needed = AT;
        }
        let tips = "<br>Base: " + needed + "+";
        if (artFormation.action === "Sustained Fire") {
            needed--;
            tips += "<br>Sustained Fire +1";
        }
        if (artFormation.action === "Marshal" || artFormation.action === "Double") {
            needed++;
            tips += "<br>" + artFormation.action + " -1";
        }

        let cover = false; 
        if (unit.type === "Infantry") {cover = HexMap[unit.hexLabels[0]].cover.Infantry};
        if (unit.type.includes("Vehicle")) {cover = HexMap[unit.hexLabels[0]].cover.Vehicle};
        if (indirect === false && cover === false) {
            cover = coverLOS;
        }

        if (cover && cover !== false) {
            if (artWeapon.traits.includes("Ignore Cover")) {
                tips += "<br>Ignores Cover";
            } else {
                needed++;
                tips += "<br>Cover -1";
            }
        }

        let attacks = 1;
        if (unit.type === "War Engine" && unit.large) {
            let centred = false;
            _.each(templates, template => {
                if (template.hexLabels[0] === unit.hexLabels[0]) {
                    centred = true;
                }
            })
            if (centred) {
                attacks = Math.ceil(unit.dc/2);
            }
        }

        let artRolls = [];
        let hits = 0;
    
        for (let att = 1; att <= attacks; att++) {
            let artRoll = randomInteger(6);
            artRolls.push(artRoll);
            if (artRoll >= needed) {
                hits++;
            }
        }
        let attTips = artRolls.toString() + " vs. " + needed + "+" + tips;

        unit.hits = [];
        if (hits === 0) {
            attTips = '[Missed](#" class="showtip" title="' + attTips + ')';
            outputCard.body.push(unit.name + ": " + attTips);
        } else {
            let noun = hits === 1 ? "Hit":hits + " Hits";
            attTips = '[' + noun + '](#" class="showtip" title="' + attTips + ')';
            for (let i=0;i<hits;i++) {
                unit.hits.push(artWeapon);
            }
            let result = unit.Damage(crossfire);
            outputCard.body.push(unit.name + ": " + attTips + " and " + result.finalStatus);
            if (result.casualty > 0) {casualtyBM++};
            finalCriticals.push(...result.criticals);
            if (result.criticalText.length > 0) {
                let cs = result.criticalText.length === 1 ? "":"s";
                outputCard.body.push("Critical Hit" + cs + ": " + result.criticalText.toString());
            }
        }
    }
    PrintCard();

    if (finalCriticals.length > 0) {
        _.each(finalCriticals, critical => {
            if (critical.type === "Explosion") {
                Explosion(critical);
            }
        })
    }






///disrupt

    _.each(templates, template => {
        template.token.remove();
        delete Units[template.id];
    })







}



    const Regroup = (msg) => {
        if (!msg.selected) {
            sendChat("","Need to Select a Unit");
            return;
        }
        let priority = msg.content.split(";")[1];
        let subtitle = "Regroup";
        if (state.EA.phase === "End") {
            priority = "Rally";
            subtitle = "Rally";
        }
        let id = msg.selected[0]._id;
        let unit = Units[id];
        let formation = Formations[unit.formationID];
        SetupCard(formation.name,subtitle,formation.faction);
        if (priority === "Rally") {
            formation.Rally();
        } else {
            formation.Regroup(priority);
        }
        PrintCard();
    }



    const DirectFX = (fxArray) => {

        const CreateFX = () => {
            let line = fxArray[lineNumber];
            let dx = randomInteger(71) - 26;
            let dy = randomInteger(71) - 26;
            let shooter = Units[line.shooterID];
            if (shooter) {
                let shooterLabel = shooter.hexLabels[0];
                let x = HexMap[shooterLabel].centre.x + dx;
                let y = HexMap[shooterLabel].centre.y + dy;
                let pt1 = new Point(x,y);
                let hexL = line.targetLabels[randomInteger(line.targetLabels.length) - 1];
                let pt2 = HexMap[hexL].centre;
                pt2.x += dx;
                pt2.y += dy;
                let fxName = line.weaponFX;

                let fxType =  findObjs({_type: "custfx", name: line.weaponFX})[0];
                if (fxType) {
                    if (fxName === "CC") {
                        spawnFx(pt2.x,pt2.y,"pooling-blood");
                    } else {
                        spawnFxBetweenPoints(pt1, pt2, fxType.id);
                    }
                }
            }


            lineNumber++;
            if (lineNumber >= end) {lineNumber = 0};
        }


        fxArray = Shuffle(fxArray);
_.each(fxArray, line => {
    let unit = Units[line.shooterID];
    if (unit) {
        log(unit.name + ": " + line.targetLabels.toString() + " / " + line.weaponFX)
    }
})



        let end = fxArray.length;
        let lineNumber = 0;

        let numShots = end * 3;

        const ChainFire = () => {
            if (numShots > 0) {
                CreateFX();
                setTimeout(ChainFire,50);
                numShots--
            }
        }

        ChainFire();
    }







    const FX = (type, hexLabel,rad = 1) => {
        if (type.includes("Blast")) {
            const CreateExplosion = () => {
                let labels = [hexLabel];
                labels.push(...(HexMap[hexLabel].cube.radius(rad).map(cube => cube.label())));
                label = labels[randomInteger(labels.length - 1)];

                let dx = randomInteger(71) - 36;
                let dy = randomInteger(71) - 36;
                let x = HexMap[label].centre.x + dx;
                let y = HexMap[label].centre.y + dy;
                spawnFx(x,y,"pooling-smoke");
            }

            let numExplosions = 10;

            const ChainExplosions = () => {
                if (numExplosions--) {
                    CreateExplosion();
                    setTimeout(ChainExplosions,500);
                }
            }

            ChainExplosions();
        }




    }





















    const TokenInfo = (msg) => {
        let id = msg.selected[0]._id;
        let token = getObj("graphic",id);
        log(token)
    }










    const AddAbility = (abilityName,action,characterID) => {
        createObj("ability", {
            name: abilityName,
            characterid: characterID,
            action: action,
            istokenaction: true,
        })
    }    


    const AddAbilities = (unit) => {
        let abilityName,action;
        let abilArray = findObjs({_type: "ability", _characterid: unit.charID});

        //clear old abilities
        for(let a=0;a<abilArray.length;a++) {
            abilArray[a].remove();
        } 
        
        //activate
        if (unit.special.includes("Skimmer")) {
            action = "!Activate;@{selected|token_id};?{Order|Advance|Engage|Double|March|Marshal|Overwatch|Sustained Fire};?{Popup if able|No|Yes}";
        } else {
            action = "!Activate;@{selected|token_id};?{Order|Advance|Engage|Double|March|Marshal|Overwatch|Sustained Fire}";
        }
        AddAbility("Activate",action,unit.charID);

        if (unit.special.find(e => e.includes("Transport"))){
            action = "!LoadUnload;Load;@{selected|token_id};@{target|token_id}";
            AddAbility("Load",action,unit.charID);
            action = "!LoadUnload;Unload;@{selected|token_id}";
            AddAbility("Unload",action,unit.charID);
        }
        if (unit.shieldRegen) {
            action = "!Regroup;?{Priority|Blast Markers|Shields}";
        } else {
            action = "!Regroup";
        }
        AddAbility("Regroup/Rally",action,unit.charID);

        action = "!Assault;One;@{selected|token_id};@{target|token_id}";
        AddAbility("Start Assault",action,unit.charID);

        if (unit.directFire) {
            action = "!DirectFire;@{selected|token_id};@{target|token_id};?{Priority|All|Armour|Infantry|War Engines};?{Ignore Units with Cover|None|All Units with Cover|Infantry with Cover|Vehicles with Cover}"
            AddAbility("Formation Fire",action,unit.charID);
        }
        if (unit.sniperWeaponNames.length > 0) {
            _.each(unit.sniperWeaponNames, name => {
                action = "!DirectFire;@{selected|token_id};@{target|token_id};All;None;Sniper";
                AddAbility(name,action,unit.charID);
            })
        }
        if (unit.singleShotWeaponNames.length > 0) {
            _.each(unit.singleShotWeaponNames, name => {
                action = "!DirectFire;@{selected|token_id};@{target|token_id};All;None;Single Shot";
                AddAbility(name,action,unit.charID);
            })
        }
        if (unit.barrageWeaponNames.length > 0) {
            _.each(unit.barrageWeaponNames, name => {
                action = "!CreateBarrage;" + name;
                AddAbility(name,action,unit.charID);
            })
        }

        AddAbility("Waypoint","!SetWaypoint",unit.charID);





    }

    const CreateMarker = (hex,type,layer = "map") => {
        let c = hex.centre;
        let width,height,deltaLeft,deltaTop,markerName;
        let rotation = 0;
        let img;
        if (type === "Fire") {
            img = "https://files.d20.io/images/444760310/hU74_47luSi2mkY1ejzjcQ/thumb.png?1749828980";
            width = 70;
            height = 80;
            deltaLeft = 0;
            deltaTop = 0;
            rotation = randomInteger(360);
            markerName = "Fire";
        }
        if (type === "BurntOut") {
            img = "https://files.d20.io/images/505755411/L0HHIoEj1V1X8s7v26a7qQ/thumb.avif?1793288319";
            width = 60;
            height = 70;
            deltaLeft = 0;
            deltaTop = 0;
            markerName = "BurntOut";
            rotation = randomInteger(360);
        }

        if (type === "Rubble") {
            img = "https://files.d20.io/images/77961532/DcvUgeQt27Ip3NMDRhL2bQ/thumb.png?1554150576";
            width = 70;
            height = 80;
            deltaLeft = 0;
            deltaTop = 0;
            rotation = randomInteger(360);
            markerName = "Rubble";
        }

        img = getCleanImgSrc(img);

        let newToken = createObj("graphic", {
            left: c.x + deltaLeft,
            top: c.y + deltaTop,
            rotation: rotation,
            width: width,
            height: height, 
            name: markerName,
            pageid: Campaign().get("playerpageid"),
            imgsrc: img,
            layer: layer,
        })

        if (newToken) {
            toFront(newToken);
        } 

        return newToken.id;
    }

    const MoveHex = (newLabel,unit) => {
        let newLabels = [newLabel];
        let newHex = HexMap[newLabel];
        if (unit.large) {
            let neighbours = HexMap[newLabel].cube.neighbours();
            _.each(neighbours, cube => {
                newLabels.push(cube.label())
            })
        }        
        _.each(unit.hexLabels,label => {
            let hex = HexMap[label];
            let index = hex.tokenIDs.indexOf(unit.id);
            if (index > -1) {
                hex.tokenIDs.splice(index,1);
            }
        })
        unit.hexLabels = newLabels;
        unit.token.set({
            left: newHex.centre.x,
            top: newHex.centre.y
        })
        _.each(newLabels,label => {
            let hex = HexMap[label];
            let index = hex.tokenIDs.indexOf(unit.id);
            if (index === -1) {
                hex.tokenIDs.push(unit.id);
            }
        })
    }



    const DirectFire = (msg) => {
        let Tag = msg.content.split(";");
        let shooterID = Tag[1];
        let targetID = Tag[2];
        let priority = Tag[3]; //All, Armour, Infantry or War Engines
        let ic = Tag[4]; //Ignore Units with Cover|None|All Units with Cover|Infantry with Cover|Vehicles with Cover
        let individualWeapon = Tag[5] ? Tag[5]:false;

        let terrainDamageInfo = []; //for fires


        let ignoreCover = {infantry: false, vehicles: false};
        if (ic.includes("All") || ic.includes("Infantry")) {
            ignoreCover.infantry = true;
        }
        if (ic.includes("All") || ic.includes("Vehicles")) {
            ignoreCover.vehicles = true;
        }

        let initialShooter = Units[shooterID];
        let initialTarget = Units[targetID];

        let shooterFormation = Formations[initialShooter.formationID];
        let targetFormation = Formations[initialTarget.formationID];
        _.each(targetFormation.unitIDs, unitID => {
            Units[unitID].hits = [];
        })
        let crossfire = Crossfire(shooterFormation.id,targetFormation.id);


        let results = FormationLOS(shooterFormation,targetFormation);

        SetupCard(shooterFormation.name,"Direct Fire",shooterFormation.faction);

        if (results.noTargets) {
            outputCard.body.push("None of the Shooters have a Target");
            PrintCard();
            return;
        }


        let shooterLeader = Units[shooterFormation.leaderID];
        let shooterBM = parseInt(shooterLeader.token.get("bar3_value"));

        let initialBM = false;
        let altAutocannon = true;

        let fxArray = [];
        let suppressedUnits = [];
        for (let i=0;i<shooterFormation.unitIDs.length;i++) {
            let shooter = Units[shooterFormation.unitIDs[i]];
            if (!shooter) {continue};

            let shooterInfo = results.shooterInfo[shooter.id];
            if (!shooterInfo) {continue};
            let targetInfo = shooterInfo.targetInfo;

            if (targetInfo.length === 0) {continue}; //no targets in LOS for this shooter
            let vehicleTargetIDs = []; 
            //a subarray used to prioritize MW fire towards vehicles
            //adds vehicles in open if ignoring those with cover
            _.each(targetInfo, tinfo => {
                if (Units[tinfo.id].type.includes("Vehicle")) {
                    if (ignoreCover.vehicles === false || shooterInfo.vehiclesInOpen.includes(tinfo.id)) {
                        vehicleTargetIDs.push(tinfo.id);
                    }
                }
            })


            if (shooterInfo.closest > shooter.maxRange) {continue}; //no targets in Range of any weapon
            if (shooterBM > 0) {
                if (shooterBM >= shooter.dc) {
                    shooterBM -= shooter.dc;           
                    suppressedUnits.push(shooter.name);
                    continue; //suppressed
                }
            }

            if (individualWeapon === "Sniper" && (shooter.sniperWeaponNames.length === 0 ||  shooter.id !== initialShooter.id)) {
                continue;
            }
            if (individualWeapon === "Single Shot" && (shooter.singleShotWeaponNames.length === 0 || shooter.id !== initialShooter.id)) {
                continue;
            }


            if (shooter.special.includes("One in every two units (rounding up) has an Autocannon")) {
                if (altAutocannon) {
                    //fires on every other, starting with first
                    altAutocannon = false;
                } else {
                    continue;
                }
            }

            for (let w=0;w<shooter.weapons.length;w++) {
                let weapon = DeepCopy(shooter.weapons[w]);
                let shots = weapon.number; //# of weapons firing, multiplies shots
                //range - skip if FF or CC, although FF at <=6 can place initial BM
                if (isNaN(weapon.range)) {
                    if (weapon.range === "FF" && shooterInfo.closest <= 6) {
                        initialBM = true;
                    }
                    continue;
                }

                if (weapon.traits.includes("Slow Firing")) {
                    let tooltip = shooter.token.get("tooltip");
                    if (tooltip.includes(weapon.name)) {
                        continue;
                    }
                }
                if (weapon.traits.includes("Single Shot")) {
                    let tooltip = shooter.token.get("tooltip");
                    if (tooltip.includes(weapon.name)) {
                        continue;
                    }
                }


                if (weapon.traits.includes("Sniper") && individualWeapon !== "Sniper") {
                    continue;
                }
                if (weapon.traits.includes("Sniper") === false && individualWeapon === "Sniper") {
                    continue
                }
                if (weapon.traits.includes("Single Shot") && individualWeapon !== "Single Shot") {
                    continue;
                }
                if (weapon.traits.includes("Single Shot") === false && individualWeapon === "Single Shot") {
                    continue;
                }


                //dissect weapon firepower, based on preference also
                //find closest target that fits FP with priority taken into account 

                let fp = weapon.fp;
                if (fp.includes("BP")) {continue};
                //first see if has a 2x or similar before firepower
                if (fp.includes("x")) {
                    fp = fp.split("x");
                    let num = parseInt(fp[0]);
                    shots = shots * num;
                    fp = fp[1];
                }            

                if (priority !== "All") {
                    if (priority === "Infantry" && fp.includes("/")) {
                        fp = fp.split("/");
                        fp = fp.find(e => e.includes("AP"));
                    }
                    if ((priority === "Armour" || priority === "War Engines") && fp.includes("/")) {
                        fp = fp.split("/");
                        fp = fp.find(e => e.includes("AT"));
                    }
                }
                //find targets that weapon has FP, arc, range to
                //and place into a sub array - miniList
                let miniList = []; 
                let targetIDs = targetInfo.map(e => e.id);
                let reinforcedIDs = targetInfo.filter(e => Units[e.id].special.includes("Reinforced Armour")).map(e => e.id);
                let backupList = []; //used for macro weapons

                for (let t=0;t<targetInfo.length;t++) {
                    let item = targetInfo[t];
                    let target = Units[item.id];


                    //out of range
                    if (item.losResult.distance > weapon.range) {continue};
                    //unit in cover
                    if (target.type === "Infantry" && shooterInfo.infantryInCover.includes(target.id) && weapon.traits.includes("Ignore Cover") === false && ignoreCover.infantry) {continue};
                    if (target.type.includes("Vehicle") && shooterInfo.vehiclesInCover.includes(target.id) && weapon.traits.includes("Ignore Cover") === false && ignoreCover.vehicles) {continue};
                    //arcs
                    if (weapon.arcs.length > 0 && findCommonElements(item.losResult.arcs,weapon.arcs) === false) {
                        continue;
                    }
                    //save MW for vehicles if there are any
                    if (target.type === "Infantry" && fp.includes("MW") && vehicleTargetIDs.length > 0) {
                        if (shooterInfo.infantryInCover.includes(target.id) && ignoreCover.infantry === false) {
                            //a valid infantry unit for macro weapon
                            backupList.push(target.id);
                        } 
                        continue;
                    };
                    //appropriate weapon for firepower
                    if (target.type === "Infantry" && fp.includes("AP") === false && fp.includes("MW") === false) {
                        continue;
                    }
                    if ((target.type.includes("Vehicle") || target.type === "War Engine") && fp.includes("AT") === false && fp.includes("MW") === false) {
                        continue;
                    }
                    //save ignore cover weapons for units in cover if any
                    if (target.type === "Infantry" && weapon.traits.includes("Ignore Cover") && shooterInfo.infantryInOpen.includes(target.id) && findCommonElements(shooterInfo.infantryInCover,targetIDs)) {
                        continue;
                    }
                    if (target.type === "Vehicle" && weapon.traits.includes("Ignore Cover") && shooterInfo.vehiclesInOpen.includes(target.id) && findCommonElements( shooterInfo.vehiclesInCover,targetIDs)) {
                        continue;
                    }
                    //save lance weapons for units with reinforced armour
                    if (target.type === "Vehicle" && weapon.traits.includes("Lance") && target.special.includes("Reinforced Armour") === false && reinforcedIDs.length > 0) {
                        continue;
                    }
                    if (priority === "War Engines" && target.type !== "War Engine" && targetFormation.mixed) {
                        continue;
                    }
                    if (priority !== "War Engines" && target.type === "War Engine" && targetFormation.mixed) {
                        continue;
                    }



    //fliers // aa also here


                    miniList.push(target.id);
                }

                if (individualWeapon === "Sniper" && miniList.includes(initialTarget.id)) {
                    miniList = [initialTarget.id];
                }

                if (miniList.length === 0) {
                    outputCard.body.push(shooter.name + " has no Targets with " + weapon.name);
                    continue;
                }
                //sorted on basis of # of hits and then character then distance
                miniList.sort((a,b) => {
                    if (Units[a].hits.length < Units[b].hits.length) {
                        return -1;
                    } else if (Units[a].hits.length > Units[b].hits.length) {
                        return 1;
                    } else if (Units[a].character === true && Units[b].character === false && Units[a].type === Units[b].type) {
                        return 1;
                    } else if (Units[a].character === false && Units[b].character === true && Units[a].type === Units[b].type) {
                        return -1;
                    } else if (Units[a].Distance(shooter) < Units[b].Distance(shooter)) {
                        return -1;
                    } else if (Units[a].Distance(shooter) > Units[b].Distance(shooter)) {
                        return 1;
                    }
                    return 0;
                })

                let fxInfo = {
                    shooterID: shooter.id,
                    targetLabels: miniList.map(e => Units[e].hexLabels[0]),
                    weaponFX: weapon.fx,
                }

                fxArray.push(fxInfo);


                let refTarget = Units[miniList[0]];

                if (shooterFormation.action !== "Sustained Fire") {
                    let angle = HexMap[shooter.hexLabels[0]].cube.angle(HexMap[refTarget.hexLabels[0]].cube);
                    shooter.token.set("rotation",angle);
                }


                let needed = 7;
                let fpType;
                if (fp.includes("MW")) {
                    needed = parseInt(fp.replace(/[^\d]/g,""));
                    weapon.targetList = [...new Set(...miniList,...backupList)]; //used to possibly transfer MW Hits
                    fpType = "MW";
                } else {
                    if (refTarget.type === "Infantry") {
                        fp = fp.split("/").find(e => e.includes("AP"));
                        needed = parseInt(fp.replace(/[^\d]/g,""));
                        fpType = "AP"
                    } else if (refTarget.type === "War Engine" || refTarget.type.includes("Armoured") || refTarget.type.includes("Super")) {
                        fp = fp.split("/").find(e => e.includes("AT"));
                        needed = parseInt(fp.replace(/[^\d]/g,""));
                        fpType = "AT"
                    } else if (refTarget.type === "Light Vehicle") {
                        if (ignoreCoverAP) {
                            fp = fp.split("/").find(e => e.includes("AT"));
                            needed = parseInt(fp.replace(/[^\d]/g,""));
                            fpType = "AT"
                        } else if (ignoreCoverAT) {
                            fp = fp.split("/").find(e => e.includes("AP"));
                            needed = parseInt(fp.replace(/[^\d]/g,""));
                            fpType = "AP"
                        } else {
                            let fpAT = fp.split("/").find(e => e.includes("AT"));
                            fpAT = parseInt(fpAT.replace(/[^\d]/g,""));
                            let fpAP = fp.split("/").find(e => e.includes("AP"));
                            fpAP = parseInt(fpAP.replace(/[^\d]/g,""));
                            if (fpAT <= fpAP) {
                                needed = fpAT;
                                fpType = "AT";
                            } else {
                                needed = fpAP;
                                fpType = "AP";
                            }
                        }
                    } else if (refTarget.type === "Aircraft") {
                        //fix


                    }
                }

                let mwmod = false;
                if (refTarget.type === "Infantry" && shooterInfo.infantryInCover.includes(refTarget.id)) {
                    mwmod = true;
                }
                if (refTarget.type.includes("Vehicle") && shooterInfo.vehiclesInCover.includes(refTarget.id)) {
                    mwmod = true;
                }


                let tip = "<br>Base: " + fpType + needed + "+";
                if (weapon.traits.includes("Ignore Cover") === false) {
                    if ((fpType === "AP" && shooterInfo.infantryInCover.length > 0 && ignoreCover.infantry === false) || (fpType === "AT" && shooterInfo.vehiclesInCover.length > 0 && ignoreCover.vehicles === false) || (fpType === "MW" && mwmod)) {
                        tip += "<br>Units in Cover -1";
                        needed++;
                    }
                }

                if (shooterFormation.action.includes("Double") || shooterFormation.action.includes("Marshal")) {
                    tip += "<br>" + shooterFormation.action + " -1";
                    needed++;
                }
                if (shooterFormation.action.includes("Sustained")) {
                    tip += "<br>" + shooterFormation.action + " +1";
                    needed--;
                }

                let hits = 0;
                initialBM = true;
                let hitRolls = [];
                for (let s=0;s<shots;s++) {
                    let hitRoll = randomInteger(6);
                    let hitRoll2 = randomInteger(6);
                    if (hitRoll >= needed && hitRoll !== 1) {
                        hits++;
                    }
                    if (needed > 6 && hitRoll === 6) {
                        if (needed === 7 && hitRoll2 > 3) {
                            hits++;
                            hitRoll = "6/" + hitRoll2;
                        }
                        if (needed === 8 && hitRoll2 > 4) {
                            hits++;
                            hitRoll = "6/" + hitRoll2;
                        }
                        if (needed === 9 && hitRoll2 === 6) {
                            hits++;
                            hitRoll = "6/6";
                        }
                    } 
                    hitRolls.push(hitRoll);
                }
                let s = hits === 1 ? "":"s";
                hitRolls.sort((a,b) => b-a);
                tip = "Rolls: " + hitRolls.toString() + " vs. " + needed + "+" + tip;
                if (hits === 0) {
                    tip = '[No](#" class="showtip" title="' + tip + ')';
                } else {
                    tip = '[' + hits + '](#" class="showtip" title="' + tip + ')';
                }
                outputCard.body.push(shooter.name + ": " + tip + " hit" + s + " with " + weapon.name);

                //apply hits to miniList
                let m = 0;
                for (let h=0;h<hits;h++) {
                    Units[miniList[m]].hits.push(weapon);
                    let hitInfo = {
                        label: Units[miniList[m]].hexLabels[0],
                        fp: weapon.fp,
                    }
                    terrainDamageInfo.push(hitInfo);
                    m++;
                    if (m >= miniList.length) {m = 0};
                }

                if (weapon.traits.includes("Slow Firing")) {
                    shooter.token.set("tooltip", weapon.name + " Fired");
                    shooter.token.set("show_tooltip",true);
                }

                if (weapon.traits.includes("Single Shot")) {
                    shooter.token.set("tooltip", weapon.name + " Used");
                    shooter.token.set("show_tooltip",true);
                }




            } //end weapons

        } //end shooterformation


        _.each(suppressedUnits, name => {
            outputCard.body.push(name + " is Suppressed");
        })

        let ldr = Units[shooterFormation.leaderID];
        if (ldr.token.get("aura1_color") === "#9900ff") {
            LastFormation(shooterFormation.id);            
        }



        let totalBlastMarkers = 0;
        let finalCriticals = []; //ones dealt with after all damage
        let casualties = false;
        let lineFlag = false;

        for (let i=0;i<targetFormation.unitIDs.length;i++) {
            let unit = Units[targetFormation.unitIDs[i]];
            if (unit.hits.length === 0) {continue};
            if (lineFlag === false) {
                lineFlag = true;
                outputCard.body.push("[hr]");
            }
            let result = unit.Damage(crossfire);
            totalBlastMarkers += result.blastMarkers;
            finalCriticals.push(...result.criticals);
            outputCard.body.push(unit.name + ": " + result.finalStatus);
            if (result.criticalText.length > 0) {
                let cs = result.criticalText.length === 1 ? "":"s";
                outputCard.body.push("Critical Hit" + cs + ": " + result.criticalText.toString());
            }
            if (result.casualty) {casualties = true};
        }

        if (crossfire && casualties === true) {
            totalBlastMarkers++;
        }

        outputCard.body.push("[hr]");

        let alreadyFiredAt = true; //stops waves of fire breaking a formation when technically they all happpen at once
        if (directFirePair.shooterFormationID !== shooterFormation.id || directFirePair.targetFormationID !== targetFormation.id) {
            totalBlastMarkers += initialBM;
            directFirePair = {
                shooterFormationID: shooterFormation.id,
                targetFormationID: targetFormation.id,
            }
            alreadyFiredAt = false;
        }
        
//log("AF: " + alreadyFiredAt)
//log(totalBlastMarkers)
//log(targetFormation.Broken())

        if (totalBlastMarkers > 0) {
            if (alreadyFiredAt && targetFormation.Broken()) {
                //no BMs added
            } else {
                outputCard.body.push("Blast Markers: " + totalBlastMarkers);
                targetFormation.AddBM(totalBlastMarkers);
            }
        }

        TerrainDamage(terrainDamageInfo)

        PrintCard();

        DirectFX(fxArray);
        
        if (finalCriticals.length > 0) {
            _.each(finalCriticals, critical => {
                if (critical.type === "Explosion") {
                    Explosion(critical);
                }
            })
        }
    }


const Assault = (msg) => {

    let Tag = msg.content.split(";");
    let part = Tag[1];
    startTime = Date.now();

    if (part === "One") {
        CleanMap();

        //determine initial combatants, check re intermingled, if so, popup and then feed back as "Two" otherwise go to next routine
        let attackerID = Tag[2];
        let defenderID = Tag[3];

        let attackerFormation = Formations[Units[attackerID].formationID];
        let defenderFormation = Formations[Units[defenderID].formationID];

        if (attackerFormation.player === defenderFormation.player) {
            sendChat("","Friendly Fire!!!");
            return;
        }


        //is it one of formations just activated
        if (AssaultInfo.attackerFormationIDs.includes(attackerFormation.id) === false) {
            sendChat("","Not part of Formation(s) activated");
            return;
        }

        //is someone in range of a defender
        let inRangeLOS = false;
        inRangeLoop:
        for (let i=0;i<AssaultInfo.attackerFormationIDs.length;i++) {
            let attFormation = Formations[AssaultInfo.attackerFormationIDs[i]];
            for (let j=0;j<attFormation.unitIDs.length;j++) {
                let attUnit = Units[attFormation.unitIDs[j]];
                for (let k=0;k<defenderFormation.unitIDs.length;k++) {
                    let defUnit = Units[defenderFormation.unitIDs[k]];
                    let los = LOS(defUnit,attUnit);
                    if (los.distance <= 6 && los) {
                        inRangeLOS = true;
                        break inRangeLoop;
                    }
                }
            }
        }
        if (inRangeLOS === false) {
            SetupCard("Failed Assault","",attackerFormation.faction);
            outputCard.body.push("No Attacker is within 6 hexes with LOS to a Defender");
            outputCard.body.push("The Assault Stalls");
            PrintCard();
            return;
        }

        AssaultInfo.attacker = attackerFormation.player;

        //look to see if any other defending formations are in CC, with any of attackers, if so, are auto added, not needing to see if intermingled
        AssaultInfo.defenderFormationIDs = [defenderFormation.id];
        let keys = Object.keys(Formations);

        _.each(AssaultInfo.attackerFormationIDs, attackerFormationID => {
            let attackerFormation = Formations[attackerFormationID];
            _.each(attackerFormation.unitIDs, unitID => {
                let unit1 = Units[unitID];
                _.each(Formations, formation => {
                    if (formation.player === defenderFormation.player && AssaultInfo.defenderFormationIDs.includes(formation.id) === false) {
                        for (let i=0;i<formation.unitIDs.length;i++) {
                            let unit2 = Units[formation.unitIDs[i]];
                            let dist = unit1.Distance(unit2);
                            if (dist < 2) {
                                AssaultInfo.defenderFormationIDs.push(formation.id);
                                break;
                            }
                        }
                    }
                })
            })
        })

        //check for intermingled
        intermingledIDs = [];
        intermingledLoop:
        for (let f=0;f<keys.length;f++) {
            let formation = Formations[keys[f]]
            if (formation.player === defenderFormation.player && AssaultInfo.defenderFormationIDs.includes(formation.id) === false) {
                for (let i=0;i<defenderFormation.unitIDs.length;i++) {
                    let unit1 = Units[defenderFormation.unitIDs[i]];
                    for (let j=0;j<formation.unitIDs.length;j++) {
                        let unit2 = Units[formation.unitIDs[j]];
                        let dist = unit1.Distance(unit2);
                        if (dist < 3) {
                            intermingledIDs.push(formation.id);
                            continue intermingledLoop;
                        }
                    }
                }
            }
        }

        if (intermingledIDs.length > 0) {
            SetupCard(attackerFormation.name,"",attackerFormation.faction);
            outputCard.body.push("There are Intermingled Defenders");
            _.each(intermingledIDs,id => {
                outputCard.body.push("[B]" + Formations[id].name + " is Intermingled[/b]");
            })
            outputCard.body.push("They may be included or not");
            outputCard.body.push("If included, units of the Intermingled formation may make Counter Charges")
            outputCard.body.push("Then Click Appropriate Button to Proceed with the Assault");
            ButtonInfo("Include and Continue","!Assault;Two;Include");
            ButtonInfo("Exclude and Continue","!Assault;Two;Exclude");
            PrintCard();
        } else {
            //onto part 3
            AssaultThree();
        }
    }
    if (part === "Two") {
        let choice = Tag[2];
        if (choice === "Include") {
            AssaultInfo.defenderFormationIDs.push(...intermingledIDs);
        }
        AssaultThree();
    }
}


const AssaultThree = () => {
    PlaySound("Assault");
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
            let unit = Units[unitID];
            if (unit) {
                if (unit.firstStrike) {
                    firstStrikeIDs[unit.player].push(unit.id);
                }
                AssaultInfo.defenderIDs.push(unitID);
            }
        })
    })
    _.each(AssaultInfo.attackerFormationIDs, formationID => {
        _.each(Formations[formationID].unitIDs, unitID => {
            let unit = Units[unitID];
            if (unit) {
                //check if is an 'Involved' unit - within 6 of a defender and has LOS 
                let involved = false;
                for (let i=0;i<AssaultInfo.defenderIDs.length;i++) {
                    let unit2 = Units[AssaultInfo.defenderIDs[i]];
                    let los = LOS(unit,unit2);
                    if (los.los && los.distance <= 6) {
                        involved = true;
                        break;
                    }
                }
                if (involved) {
                    if (unit.firstStrike) {
                        firstStrikeIDs[attacker].push(unitID);
                    }
                    AssaultInfo.attackerIDs.push(unitID);
                }
            }
        })
    })
    ClearHits();

    let bothResults = ["None","None"];
    //first strikes
    if (firstStrikeIDs[attacker].length > 0 || firstStrikeIDs[defender].length > 0) {
        SetupCard("Assault - First Strikes","",state.EA.factions[attacker][0]);
        if (firstStrikeIDs[attacker].length > 0) {
            outputCard.body.push("[B]Attackers[/b]");
            bothResults[attacker] = AssaultAttacksLoop(firstStrikeIDs[attacker],true);
        }
        if (firstStrikeIDs[defender].length > 0) {
            outputCard.body.push("[B]Defenders[/b]");
            if (bothResults[attacker] !== "None") {outputCard.body.push("[hr]")};
            bothResults[defender] = AssaultAttacksLoop(firstStrikeIDs[defender],true);
        }
        if (bothResults[defender] === "Hits") {
            outputCard.body.push("[hr]");
            outputCard.body.push("[B]Attacker Saves[/b]");
            AssaultDefenseLoop(attacker);
        }
        if (bothResults[attacker] === "Hits") {
            outputCard.body.push("[hr]");
            outputCard.body.push("[B]Defender Saves[/b]");
            AssaultDefenseLoop(defender);
        }
        if (bothResults[attacker] !== "None" || bothResults[defender] !== "None") {
            PrintCard();
            if (AssaultInfo.criticals.length > 0) {
                _.each(AssaultInfo.criticals, critical => {
                    if (critical.type === "Explosion") {
                        Explosion(critical);
                    }
                })
            }
            AssaultInfo.criticals = [];
        }
    }




    bothResults = ["None","None"];
    ClearHits();
    //main combat
    SetupCard("Assault - Main Combat","",state.EA.factions[attacker][0]);
    outputCard.body.push("[B]Attackers[/b]");
    bothResults[attacker] = AssaultAttacksLoop(AssaultInfo.attackerIDs);
    outputCard.body.push("[B]Defenders[/b]");
    bothResults[defender] = AssaultAttacksLoop(AssaultInfo.defenderIDs);
    if (bothResults[defender] === "Hits") {
        outputCard.body.push("[hr]");
        outputCard.body.push("[B]Attacker Saves[/b]");
        AssaultDefenseLoop(attacker);
    }
    if (bothResults[attacker] === "Hits") {
        outputCard.body.push("[hr]");
        outputCard.body.push("[B]Defender Saves[/b]");
        AssaultDefenseLoop(defender);
    }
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
    ClearHits();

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

    AssaultInfo.supportingFormationIDs[0] = [...new Set(AssaultInfo.supportingFormationIDs[0])];
    AssaultInfo.supportingFormationIDs[1] = [...new Set(AssaultInfo.supportingFormationIDs[1])];

    let bothResults = ["None","None"];


    if (AssaultInfo.supportingIDs[0].length > 0 || AssaultInfo.supportingIDs[1].length > 0) {
        SetupCard("Supporting Fire","",state.EA.factions[attacker][0]);
        if (AssaultInfo.supportingIDs[attacker].length > 0) {
            outputCard.body.push("[B]Attackers Supporting Fire[/b]");
            bothResults[attacker] = AssaultAttacksLoop(AssaultInfo.supportingIDs[attacker]);
        }
        if (AssaultInfo.supportingIDs[defender].length > 0) {
            outputCard.body.push("[hr]");
            outputCard.body.push("[B]Defenders Supporting Fire[/b]");
            bothResults[defender] = AssaultAttacksLoop(AssaultInfo.supportingIDs[defender]);
        }
        if (bothResults[defender] === "Hits") {
            outputCard.body.push("[hr]");
            outputCard.body.push("[B]Attacker Saves[/b]");
            AssaultDefenseLoop(attacker);
        }
        if (bothResults[attacker] === "Hits") {
            outputCard.body.push("[hr]");
            outputCard.body.push("[B]Defender Saves[/b]");
            AssaultDefenseLoop(defender);
        }
        PrintCard();
        if (AssaultInfo.criticals.length > 0) {
            _.each(AssaultInfo.criticals, critical => {
                if (critical.type === "Explosion") {
                    Explosion(critical);
                }
            })
        }
        AssaultInfo.criticals = [];
    } 
    EndAssault();
}

const AttackersWin = (delta) => {
    let attacker = AssaultInfo.attacker;
    let defender = attacker === 0 ? 1:0;
    outputCard.title = state.EA.factions[attacker][0] + " Wins";
    outputCard.faction = state.EA.factions[attacker][0];
log(AssaultInfo)

    if (delta === "Defenders Destroyed" || AssaultInfo.defenderIDs.length === 0) {
        outputCard.body.push("[B]All Defenders Destroyed[/b]");
    } else {
        let casualtiesPer = Math.ceil(delta/AssaultInfo.defenderFormationIDs.length);
        for (let i=0;i<AssaultInfo.defenderFormationIDs.length;i++) {
            let formation = Formations[AssaultInfo.defenderFormationIDs[i]];
            if (formation) {
                let c = Math.min(casualtiesPer, delta);
                formation.Casualties(c);
                delta -= c;
                if (delta === 0) {break};
            }
        }
        if (AssaultInfo.defenderIDs.length === 0) {
            outputCard.body.push("[B]All Defenders Destroyed[/b]");
        } else {
            for (let i=0;i<AssaultInfo.defenderFormationIDs.length;i++) {
                let formation = Formations[AssaultInfo.defenderFormationIDs[i]];
                if (formation) {
                    formation.AddBM(30);
                }
            }
        }

    }
    outputCard.body.push("[hr]");
    let supportingFormationIDs = AssaultInfo.supportingFormationIDs[defender];
    if (supportingFormationIDs.length > 0) {
        outputCard.body.push("Supporting Formations gain 1 Blast Marker");
        _.each(supportingFormationIDs, formID => {
            let formation = Formations[formID];
            formation.AddBM(1);
        })
        outputCard.body.push("[hr]");
    }
    //attackers take BMs
    _.each(AssaultInfo.attackerFormationIDs, formID => {
        let formation = Formations[formID];
        if (formation) {
            let bm = AssaultInfo.casualties[formID] || 0;
            formation.AddBM(bm,true);
            if (formation.Broken()) {
                outputCard.body.push("[hr]");
            }
        }
    })
    outputCard.body.push("Attacking Units may consolidate up to 2 Hexes");
    PrintCard();
    ClearAssaultInfo();
}

const DefendersWin = (delta) => {
    let attacker = AssaultInfo.attacker;
    let defender = attacker === 0 ? 1:0;
    outputCard.title = state.EA.factions[defender][0] + " Wins";
    outputCard.faction = state.EA.factions[defender][0];
    if (delta === "Attackers Destroyed") {
        outputCard.body.push("[B]All Initial Attackers Destroyed[/b]");
        delta = 0; //could be non-engaged attackers, this sees that they break but take no casualties
        outputCard.body.push("[hr]");
    } 
    
    if (delta !== "Attackers Destroyed" && AssaultInfo.attackerIDs.length === 0) {
        outputCard.body.push("[B]All Attackers Destroyed[/b]");
        delta = 0;
        outputCard.body.push("[hr]");
    }

    if (delta > 0) {
        let casualtiesPer = Math.ceil(delta/AssaultInfo.attackerFormationIDs.length);
        for (let i=0;i<AssaultInfo.attackerFormationIDs.length;i++) {
            let formation = Formations[AssaultInfo.attackerFormationIDs[i]];
            if (formation) {
                let c = Math.min(casualtiesPer, delta);
                formation.Casualties(c);
                delta -= c;
                if (delta === 0) {break};
            }
        }
        if (AssaultInfo.attackerIDs.length === 0) {
            outputCard.body.push("[B]All Attackers Destroyed[/b]");
        } else {
            for (let i=0;i<AssaultInfo.attackerFormationIDs.length;i++) {
                let formation = Formations[AssaultInfo.attackerFormationIDs[i]];
                if (formation) {
                    formation.AddBM(30);
                }
            }
        }
        outputCard.body.push("[hr]");
    }

    let supportingFormationIDs = AssaultInfo.supportingFormationIDs[attacker];
    if (supportingFormationIDs.length > 0) {
        outputCard.body.push("Supporting Formations gain 1 Blast Marker");
        _.each(supportingFormationIDs, formID => {
            let formation = Formations[formID];
            formation.AddBM(1);
        })
        outputCard.body.push("[hr]");
    }
    //defenders take BMs
    _.each(AssaultInfo.defenderFormationIDs, formID => {
        let formation = Formations[formID];
        if (formation) {
            let bm = AssaultInfo.casualties[formID] || 0;
            formation.AddBM(bm,true);
        }
        outputCard.body.push("[hr]");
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
    let attackerNumber, defenderNumber, attackerInspiring, defenderInspiring;

    _.each(AssaultInfo.attackerFormationIDs, formationID => {
        let formation = Formations[formationID];
        _.each(formation.unitIDs, unitID => {
            let unit = Units[unitID];
            attackerNumber += unit.dc;
            if (unit.special.includes("Inspiring")) {
                attackerInspiring++;
            }
        })
        if (formation.Broken()) {
            attackerBM = attackerNumber;
        } else {
            attackerBM = parseInt(Units[formation.leaderID].token.get("bar3_value")) || 0;
        }
    })
    _.each(AssaultInfo.defenderFormationIDs, formationID => {
        let formation = Formations[formationID];
        _.each(formation.unitIDs, unitID => {
            let unit = Units[unitID];
            defenderNumber += unit.dc;
            if (unit.special.includes("Inspiring")) {
                defenderInspiring++;
            }
        })
        if (formation.Broken()) {
            defenderBM = defenderNumber;
        } else {
            defenderBM = parseInt(Units[formation.leaderID].token.get("bar3_value")) || 0;
        }
    })
    if (attackerNumber > defenderNumber && attackerNumber <= 2 * defenderNumber) {
        attackerTotal ++
        attTip += "<br>More Units +1";
    };
    if (defenderNumber > attackerNumber && defenderNumber <= 2 * attackerNumber) {
        defenderTotal ++
        defTip += "<br>More Units +1";
    };
    if (attackerNumber > 2 * defenderNumber) {
        attackerTotal ++
        attTip += "<br>More than 2x Units +2";
    };
    if (defenderNumber >= 2 * attackerNumber) {
        defenderTotal ++
        defTip += "<br>More than 2x Units +2";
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
        defTip += "<br>Fewer Blast Markers +1";
    }
    if (attackerInspiring > 0) {
        attackerTotal += attackerInspiring;
        attTip += "<br>Inspiring +" + attackerInspiring;
    }
    if (defenderInspiring > 0) {
        defenderTotal += defenderInspiring;
        defTip += "<br>Inspiring +" + defenderInspiring;
    }




    let delta = attackerTotal - defenderTotal;

    attTip = '[' + attackerTotal + '](#" class="showtip" title="' + attTip + ')';
    defTip = '[' + defenderTotal + '](#" class="showtip" title="' + defTip + ')';

    SetupCard("Tie!","","Neutral");
    outputCard.body.push("Attacker: " + attTip);
    outputCard.body.push("Defender: " + defTip);
    outputCard.body.push("[hr]");

    if (delta > 0) {
        AttackersWin(delta);
    } else if (delta < 0) {
        DefendersWin(Math.abs(delta));
    } else {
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
        fxArray: [],
    }

    LastFormation(AssaultInfo.attackerFormationIDs); //changes their auras to be black or transparent
    //by default, defenders are either left untouched or are routed

    let elapsed = Date.now()-startTime;
    log("Assault took " + elapsed/1000 + " seconds");
}

const LastFormation = (formationIDs) => {
    _.each(formationIDs, formationID => {
    let lastFormation = Formations[formationID];
        if (lastFormation) {
            _.each(lastFormation.unitIDs, unitID => {
                let unit = Units[unitID];
                let a1option = (unit.special.includes("Support")) ? "hexborder":"circleborder";
                unit.startHexLabel = unit.hexLabels[0];
                unit.token.set("bar4_value",0);

                if (unit.token.get("aura1_color") === "#00ffff" || unit.token.get("aura1_color") === "#ff00ff") {
                    unit.token.set({
                        aura1_color: "transparent",
                        aura1_options: a1option,
                    })
                } else if (unit.token.get("aura1_color") === "#0000ff" || unit.token.get("aura1_color") === "#9900ff") {
                    unit.token.set({
                        aura1_color: "#000000",
                        aura1_options: a1option,
                    })
                }
            })
        }
    }) 

    directFirePair = {
        shooterFormationID: "",
        targetFormationID: "",
    }
}

const ClearHits = () => {
    _.each(AssaultInfo.attackerIDs, id => {
        let unit = Units[id];
        if (unit) {
            unit.hits = [];
        }
    })
    _.each(AssaultInfo.defenderIDs, id => {
        let unit = Units[id];
        if (unit) {
            unit.hits = [];
        }
    })
}


const CheckRally = (phase) => {
    let notDone; //checks if all rallied
    _.each(Formations, formation => {
        let leader = Units[formation.leaderID];
        if (leader) {
            if (phase === "end") {
                let broken = formation.Broken();
                let bm = parseInt(leader.token.get("bar3_value"));
                if (broken || bm > 0) {
                    leader.token.set(SM.rally,true);
                }
            }
            if (phase === "start") {
                if (leader.token.get(SM.rally)) {
                    notDone = leader.id;
                }
            }
        }
    })
    return notDone;
}




const AssaultAttacksLoop = (ids,fs = false) => {
    let results = "None";
    let totalHits = 0;

    for (let f=0;f<ids.length;f++) {
        let unit = Units[ids[f]];
        if (!unit) {continue};
        let weapons = [];
        let targetIDs = [];
        if (unit.player === AssaultInfo.attacker) {
            targetIDs = DeepCopy(AssaultInfo.defenderIDs);
        } else {
            targetIDs = DeepCopy(AssaultInfo.attackerIDs);
        }
        //sorted by hits then distance then character
        targetIDs.sort((a,b) => {
            if (Units[a].hits.length < Units[b].hits.length) {
                return -1;
            } else if (Units[a].hits.length > Units[b].hits.length) {
                return 1;
            } else if (Units[a].Distance(unit) < Units[b].Distance(unit)) {
                return -1;
            } else if (Units[a].Distance(unit) > Units[b].Distance(unit)) {
                return 1;
            } else if (Units[a].character === true && Units[b].character === false && Units[a].type === Units[b].type) {
                return 1;
            } else if (Units[a].character === false && Units[b].character === true && Units[a].type === Units[b].type) {
                return -1;
            }
            return 0;
        });
        let ccTargetIDs = [];
        let ffTargetIDs = [];
        let attPoppedUp = false;
        if (unit.special.includes("Support")) {
            attPoppedUp = true;
        }
        if (unit.special.includes("Skimmer") && unit.cc >= unit.ff) {
            attPoppedUp = true;
        }

        for (let t=0;t<targetIDs.length;t++) {
            let target = Units[targetIDs[t]];
            if (!target) {continue};
            let distance = unit.Distance(target);
            let poppedUp = attPoppedUp === true ? true:false;
            if (target.special.includes("Support")) {
                poppedUp = true;
            }
            if (target.special.includes("Skimmer") && target.cc >= target.ff) {
                poppedUp = true;
            }

            if (distance > 6) {break};
            if (distance < 2 && poppedUp === false) {
                ccTargetIDs.push(target.id);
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
                let weapon = {name: "Assault Weapons", number: ccAtt, traits: " ", range: "CC", fp: " "}
                weapons.push(weapon);
            }
            if (ffAtt > 0) {
                let weapon = {name: "Small Arms", number: ffAtt, traits: " ", range: "FF", fp: " "}
                weapons.push(weapon);
            }


        }

        let ranged = false;
        let eaWeapons = [];

log("CC " + ccTargetIDs.length)
log("FF " + ffTargetIDs.length)

        for (let w=0;w<unit.weapons.length;w++) {
            let weapon = DeepCopy(unit.weapons[w]);
            if (unit.player === AssaultInfo.attacker && weapon.traits.includes("Lightning Charge")) {
                weapon.traits += ", First Strike";
            }
            if (unit.special.includes("First Strike")) {
                weapon.traits += ", First Strike";
            }
            if (isNaN(weapon.range) === false) {ranged = weapon.name};
            //above line adds a ranged FF if has a ranged weapon, as not all units do
            if (ccTargetIDs.length > 0 && weapon.range === "CC") {
                if (weapon.traits.includes("Extra")) {
                    eaWeapons.push(weapon);
                } else {
                    weapons.push(weapon);
                }
            } else if (ccTargetIDs.length === 0 && weapon.range === "FF") {
                if (weapon.traits.includes("Extra")) {
                    eaWeapons.push(weapon);
                } else {
                    weapons.push(weapon);
                }            
            }
        }

        if (weapons.length === 0 && fs === false) {
            if (ccTargetIDs.length > 0) {
                weapons.push({name: "Assault Weapons", number: 1, traits: " ", range: "CC", fp: " "});
            } else if (ranged !== false) {
                weapons.push({name: ranged, number: 1, traits: " ", range: "FF", fp: " ", fx: "Black"});
            }
        }

log(weapons)
log(eaWeapons)
        if (eaWeapons.length > 0) {
            if (weapons.length === 0) {
                weapons = eaWeapons;
            } else {
                weapons = new Array(...weapons,...eaWeapons);
            }
        }
log("Weapons " + weapons.length)





        let targetNum = 0;
        for (let w=0;w<weapons.length;w++) {
            let weapon = weapons[w];
            if (fs && weapon.traits.includes("First Strike") === false) {continue};
            if (fs === false && weapon.traits.includes("First Strike")) {continue};

            let hits = 0;
            let rolls = [];
            let needed = 10;
            if (weapon.range === "CC") {
                needed = unit.cc;
                weapon.fx = "CC";
                weapon.targetList = [...ccTargetIDs];
            } else if (weapon.range === "FF") {
                needed = unit.ff
                weapon.targetList = [...ffTargetIDs];
            }
            let number = weapon.number.toString();
            if (number.includes("D") || number.includes("d")) {
                number = randomInteger(number.replace(/[^\d]/g,""));
            } else {
                number = [parseInt(number)];
            }

            for (let i=0;i<number;i++) {
                let roll = randomInteger(6);
                rolls.push(roll);
                if (roll >= needed) {
                    hits++;
                    Units[weapon.targetList[targetNum]].hits.push(weapon);
                    targetNum++;
                    if (targetNum >= (weapon.targetList.length)) {
                        targetNum = 0;
                    }
                }
            }
            rolls.sort().reverse();
            let s = (hits === 1) ? "":"s";
            let phrase = (hits > 0) ? hits + " Hit" + s:"Misses"; 
            let tip = rolls.toString() + " vs. " + weapon.range + " " + needed + "+"
            tip = '[' + phrase + '](#" class="showtip" title="' + tip + ')';
            line = tip + " with " + weapon.name;
            if (w === 0) {
                line = unit.name + ": " + line;
            } else {
                line = "and " + line;
            }
            outputCard.body.push(line);
            if (hits > 0) {
                results = "Hits";
            } else if (results === "None") {
                results = "Misses";
            }
            totalHits += hits;

            let fxInfo = {
                shooterID: unit.id,
                targetLabels: weapon.targetList.map(e => Units[e].hexLabels[0]),
                weaponFX: weapon.fx,
            }
            AssaultInfo.fxArray.push(fxInfo);

        }
    }
    outputCard.body.push("[B]Total Hits: " + totalHits + "[/b]");
    return results;
}

const AssaultDefenseLoop = (player) => {
    let assaulter = (player === AssaultInfo.attacker) ? true:false; //loses cover save in assault
log("ADL, Player = " + player)
    _.each(Units, unit => {
log(unit.name)
log(unit.hits)
        if (unit.player === player && unit.hits.length > 0 && unit.hits[0] !== "Resolved") {
            let formID = unit.formationID;
            let result = unit.Damage(false,false,assaulter);
log(result)
            ///need to sort casualties into formations, uses damageDone as each damge to war engine counts as a casualty
            if (AssaultInfo.casualties[formID]) {
                AssaultInfo.casualties[formID] += result.damage;
            } else {
                AssaultInfo.casualties[formID] = result.damage;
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
        }
    })
}

const EndAssault = () => {
    commanderFlag = false;
    DirectFX(AssaultInfo.fxArray)
    AssaultInfo.fxArray = [];
    //check defender and attacker ID lengths first
    if (AssaultInfo.defenderIDs.length === 0 && AssaultInfo.attackerIDs.length > 0) {
        AttackersWin("Defenders Destroyed");
    } else if (AssaultInfo.attackerIDs.length === 0) {
        DefendersWin("Attackers Destroyed");
    } else {
        Contested();
    }
}


const aStar = (unit,goalHex,currentHex) => {
    RemoveMoveMarkers();
    if (unit.name.includes("Template")) {return goalHex.label};
    let startHex = HexMap[unit.startHexLabel];
    if (goalHex.offboard || startHex.offboard) {return goalHex.label};
    let movePoints = parseInt(unit.token.get("bar4_max"));
    if (movePoints === 0) {return currentHex.label};
    let totalDistance = goalHex.Distance(startHex);

    let nodes = 1;
    let explored = [];
    let frontier = [{
        label: startHex.label,
        cost: 0,
        estimate: totalDistance,
    }]

    while (frontier.length > 0) {
        //sort paths in frontier by cost,lowest cost first
        //choose lowest cost path from the frontier
        //if more than one, choose one with highest cost       
        frontier.sort(function(a,b) {
            return a.estimate - b.estimate || b.cost - a.cost; //2nd part used if estimates are same
        })
        let node = frontier.shift();
        let nodeHex = HexMap[node.label];
        nodes++
        //add this node to explored paths
        explored.push(node);
//log("Explored")
//log(explored)
        //if this node reaches goal, end loop
        if (node.label === goalHex.label) {
            break;
        }
//log("Node: " + node.label);
        //generate possible next steps
        let next = HexMap[node.label].cube.neighbours(); // will be cubes
        //for each possible next step
        for (let i=0;i<next.length;i++) {
            //calculate the cost of the next step 
            //by adding the step's cost to the node's cost

///// if large - check surrounding hexes, use highest cost




            let stepCube = next[i];
            let stepHexLabel = stepCube.label();
            if (stepHexLabel === undefined) {continue}; 

//log("stepHexLabel: " + stepHexLabel);
            let stepHex = HexMap[stepHexLabel];
            if (!stepHex) {continue};
            if (stepHex.offboard === true) {continue};

            let stepHexCost = stepHex.move[unit.moveType];
//log(stepHex)
//log(unit.moveType)
//log(stepHexCost)
            if (stepHex.rubble !== false || stepHex.burntOut !== false) {
                stepHexCost = HexTerrain.Rubble[moveType];
            }
            if (stepHex.fire !== false) {
                stepHexCost = 1000;
            }
            let elevationChange = Math.max(0,stepHex.level - nodeHex.level);
            stepHexCost += elevationChange;

            if (elevationChange > 1) {
                stepHexCost = 1000;
            }

            if (stepHex.road && stepHex.rubble === false && stepHex.fire === false && stepHex.burntOut === false) {stepHexCost = 1};

            if (unit.special.includes("Walker")) {
                stepHexCost = Math.max(stepHexCost - 1, 1);
            }

            if (unit.special.includes("Support")) {
                stepHexCost = 1; //always popped up
            }
            if (unit.special.includes("Jump Jets") && stepHex.label !== goalHex.label) {
                stepHexCost = 1; //can jump over
            }
            if (this.token.get("aura1_options") === "hexborder" && stepHex.label !== goalHex.label) {
                stepHexCost = 1; // popped up
            }

            
            _.each(stepHex.tokenIDs, tokenID => {
                let unit2 = Units[tokenID];
                if (unit2.player === unit.player && stepHex.label !== goalHex.label) {
                    if (unit2.type !== "Infantry" && unit.special.includes("Skimmer") === false && unit.special.includes("Support") === false && unit.special.includes("Jump Jets") === false) {
                        stepHexCost = 1000;
                    }
                } else {
                    stepHexCost = 1000;
                }
            })

            let cost = stepHexCost + node.cost;
//log("Cost: " + cost);
            //check if this step has already been explored
            let isExplored = (explored.find(e=> {
                return e.label === stepHexLabel
            }));
            if (isExplored) {
                if (cost < isExplored.cost) {
                    let dif = isExplored.cost - cost;
                    isExplored.cost -= dif;
                    isExplored.estimate -= dif;
                }
            }
            //avoid repeated nodes during the calculation of neighbours
            let isFrontier = (frontier.find(e=> {
                return e.label === stepHexLabel;
            }));
            if (isFrontier) {
                if (cost < isFrontier.cost) {
                    let dif = isFrontier.cost - cost;
                    isFrontier.cost -= dif;
                    isFrontier.estimate -= dif;
                }
            }

            //if this step has not been explored
            if (!isExplored && !isFrontier) {
                let est = cost + stepHex.Distance(goalHex);
                //add the step to the frontier, using the cost and distance
                frontier.push({
                    label: stepHex.label,
                    cost: cost,
                    estimate: est,
                });
            }
        }
    }


 //log(explored)

        //If there are no paths left to explore or hit target hex
        if (explored.length > 0) {
            array = [];
            results = [];
            explored.sort((a,b) => {
                return b.cost - a.cost;
            })
            let last = explored.shift(); //end hex
            array.push(last);
            let finished = explored.length > 0 ? false:true;

            while (finished === false) {
                let lowestCost = last.cost;
                let current = 0;
                for (let i=0;i<explored.length;i++) {
                    let next = explored[i];
                    if (HexMap[next.label].Distance(HexMap[last.label]) === 1 && next.cost < lowestCost) {
                        lowestCost = next.cost;
                        current = i;
                    }
                }
                last = explored[current];
                explored.splice(current,1);
                array.push(last);
                if (last.label === unit.startHexLabel) {
                    finished = true;
                }
            }
            array.reverse();
            //will be an array of route from start to end, possibly more than movepoints

//log(array)

            //run through array, stop when reach units movement points
            //place marker showing cost per hex
            //might stop before end
            let prevNodeLabel;
            for (let i=0;i<array.length;i++) {
                let node = array[i];
                if (node.cost > movePoints) {
                    break;
                }
                //place marker showing nodeCost ie. cost for that hex
                if (node.cost > 0) {
                    CreateMoveMarker(node.label,node.cost,prevNodeLabel);
                }
                prevNodeLabel = node.label;
                results.push(node);
            }

            //move unit back to last hex in results
            let lastNode = results[results.length - 1];
            let lastHex = HexMap[lastNode.label];
            let angle = startHex.cube.angle(lastHex.cube);
            unit.token.set({
                rotation: angle,
            })
            let remainingMove = movePoints - lastNode.cost;
            unit.token.set("bar4_value",remainingMove);
            return lastNode.label;
        } else {
            sendChat("","No Path");
            return false;
        }





}


    const CreateMoveMarker = (label,cost,lastLabel) => {
        let hex = HexMap[label];
        let lastHex = HexMap[lastLabel];
        let c1 = hex.centre;
        let c2 = lastHex.centre;
        let x = Math.round((c1.x + c2.x)/2);
        let y = Math.round((c1.y + c2.y)/2);

        let img = getCleanImgSrc(MoveMarkers[cost]);
        let newToken = createObj("graphic", {
            left: x,
            top: y,
            width: 25,
            height: 25, 
            name: "Map Marker",
            pageid: Campaign().get("playerpageid"),
            imgsrc: getCleanImgSrc(MoveMarkers[cost]),
            layer: "map",
        })

        if (newToken) {
            toFront(newToken);
            state.EA.moveMarkers.push(newToken.id);
        } 
    }

    const EnemysNearby = (formation) => {
        let nearby = false;
        let unitIDs = Object.keys(Units);
        enLoop1:
        for (let i=0;i<formation.unitIDs.length;i++) {
            let unit1 = Units[formation.unitIDs[i]];
            for (let j=0;j<unitIDs.length;j++) {
                let unit2 = Units[unitIDs[j]];
                if (unit2.player === unit1.player) {continue};
                let distance = unit1.Distance(unit2);
                if (distance <= 12) {
                    nearby = true;
                    break enLoop1;
                }
            }
        }
        return nearby;
    }



    const RemoveMoveMarkers = () => {
        let markers = state.EA.moveMarkers;
        _.each(markers,marker => {
            let token = getObj("graphic",marker);
            if (token) {token.remove()};
        })
        state.EA.moveMarkers = [];
    }

    const SetWaypoint = (msg) => {
        if (!msg.selected) {return};
        let unit = Units[msg.selected[0]._id];
        if (!unit) {return};
        unit.startHexLabel = unit.hexLabels[0];
        let mp = parseInt(unit.token.get("bar4_value"));
        unit.token.set("bar4_max",mp);
        sendChat("","Waypoint Set");
    }








    const changeGraphic = (tok,prev) => {
        let unit = Units[tok.id];
        let newLabel = new Point(tok.get("left"),tok.get("top")).toCube().label();
        let prevLabel = new Point(prev.left,prev.top).toCube().label();
        if (unit && newLabel !== prevLabel && state.EA.turn > 0) {
            let result = aStar(unit,HexMap[newLabel],HexMap[prevLabel]);
            MoveHex(result,unit);
        }
        if ((tok.get("height") !== prev.height || tok.get("width") !== prev.width) && state.EA.turn !== 0) {
            tok.set({
                height: prev.height,
                width: prev.width,
            })
        }

    }



    const destroyGraphic = (tok,prev) => {
        if (tok.get('subtype') === "token") {
            let id = tok.id;
            let unit = Formations[id];
            if (unit) {
                delete Formations[id];
            }
            let pt = new Point(tok.get("left"),tok.get("top"));
            let cube = pt.toCube();
            let label = cube.label();
            let hex = HexMap[label]
            let index = hex.tokenIDs.indexOf(id);
            if (index > -1) {
                hex.tokenIDs.splice(index,1);
            }





        }
    }






    const handleInput = (msg) => {
        if (msg.type !== "api") {
            return;
        }
        let args = msg.content.split(";");
        log(args);
    
        switch(args[0]) {
            case '!Dump':   
                log(pageInfo);
                log(PlayerBoxes);
                log("STATE");
                log(state.EA);
                log("Formations");
                log(Formations);
                log(findObjs({type: "custfx"}))
                break;
            case '!ClearState':
                ClearState(msg);
                break;
            case '!TokenInfo':
                TokenInfo(msg);
                break;
            case '!CheckLOS':
                CheckLOS(msg);
                break;
            case '!HexData':
                HexData(msg);
                break;
            case '!UnitInfo':
                UnitInfo(msg);
                break;
            case '!CreateFormation':
                CreateFormation(msg);
                break;
            case '!NextPhase':
                NextPhase();
                break;
            case '!RollD6':
                RollD6(msg);
                break;
            case '!Activate':
                Activate(msg);
                break;
            case '!GroupLOS':
                GroupLOS(msg);
                break;
            case '!FormationInfo':
                FormationInfo(msg);
                break;
            case '!CreateBarrage':
                CreateBarrage(msg);
                break;
            case '!CheckBarrage':
                CheckBarrage(msg);
                break;
            case '!FireBarrage':
                FireBarrage(msg);
                break;
            case '!Regroup':
                Regroup(msg);
                break;
            case '!DirectFire':
                DirectFire(msg);
                break;
            case '!LoadUnload':
                LoadUnload(msg);
                break;
            case '!Assault':
                Assault(msg);
                break;
            case '!SetWaypoint':
                SetWaypoint(msg);
                break;

        }
    };



    const registerEventHandlers = () => {
        on('chat:message', handleInput);
        on('change:graphic',changeGraphic);
        //on('destroy:graphic',destroyGraphic);
    };
    on('ready', () => {
        log("===> Epic Armageddon <===");
        log("===> Software Date: " + version + " <===")
        LoadPage();
        DefineHexInfo();
        BuildMap();
        registerEventHandlers();
        sendChat("","API Ready at " + new Date().toLocaleTimeString("en-US", {timeZone: "America/Toronto"}) + " EST");
        log("On Ready Done")
    });
    return {
        // Public interface here
    };






})();


