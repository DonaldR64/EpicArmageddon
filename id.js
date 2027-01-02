const ID = (() => {
    const version = '2026.12.26';
    if (!state.ID) {state.ID = {}};

    const pageInfo = {};
    const rowLabels = ["A","B","C","D","E","F","G","H","I","J","K","L","M","N","O","P","Q","R","S","T","U","V","W","X","Y","Z","AA","AB","AC","AD","AE","AF","AG","AH","AI","AJ","AK","AL","AM","AN","AO","AP","AQ","AR","AS","AT","AU","AV","AW","AX","AY","AZ","BA","BB","BC","BD","BE","BF","BG","BH","BI"];

    const FormationMarkers = ["Plus-1d4::2006401","Minus-1d4::2006429","Plus-1d6::2006402","Minus-1d6::2006434","A::6001458","B::6001459","C::6001460","D::6001461","E::6001462","F::6001463","G::6001464","H::6001465","I::6001466","J::6001467","L::6001468","M::6001469","O::6001471","P::6001472","Q::6001473","R::6001474","S::6001475"];

    let Units = {};
    let Detachments = {};
    let Formations = {};
    let HexMap = {}; 
    let PlayerBoxes = ["",""];
    const Phases = ["Order","Initiative","Movement","Suppression","Combat","End"];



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
        suppressed: "status_yellow",    
        shot: "status_Shell::5553215",
        attacker: "status_Fast::5868456",
        transport: "status_Plus-Transparent::2006399",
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
        "Turn": {
            "image": "",
            "backgroundColour": "#FFFFFF",
            "titlefont": "Arial",
            "fontColour": "#ff0000",
            "borderColour": "#ff0000",
            "borderStyle": "5px ridge",
        },



        "Dark Angels": {
            "image": "",
            "dice": "DarkAngels",
            "backgroundColour": "#005221",
            "titlefont": "Arial",
            "fontColour": "#ffffff",
            "borderColour": "#005221",
            "borderStyle": "5px groove",
        },
        "Traitor Militia": {
            "image": "",
            "dice": "Traitor",
            "backgroundColour": "#8b0000",
            "titlefont": "Arial",
            "fontColour": "#ffffff",
            "borderColour": "#8b0000",
            "borderStyle": "5px groove",
        },
        "Imperial Fists": {
            "image": "",
            "dice": "ImperialFists",
            "backgroundColour": "#f9a31a",
            "titlefont": "Arial",
            "fontColour": "#000000",
            "borderColour": "#f9a31a",
            "borderStyle": "5px groove",
        }






    };


    //hill los will be based on rays
    //others as hex
    const AreaTerrain = {
        "#000000": {name: "Hill 1", level: 1},
        "#434343": {name: "Hill 2", level: 2},
        "#666666": {name: "Hill 3", level: 3},
        "#ff9900": {
            name: "Crops",
            terrainHeight: 0, 
            cover: {1: true, 2: true, 3: false, 4: false}, 
            coverSave: 11,
            move: {foot: 1, wheels: 2, tracks: 1, "skimmer": 1, "flier": 1},
            los: true,  
            flammable: true,
            building: false, 
        },
    }


    //hex los: Clear, Crops, Woods (2 hexes), Solid (Buildings etc)
    const HexTerrain = {
        "Woods": {
            name: "Woods",
            terrainHeight: 2, 
            cover: {1: true, 2: true, 3: true, 4: true}, 
            coverSave: 8,
            move: {foot: 1, wheels: 2, tracks: 2},
            los: false,
            flammable: true, 
            building: false,  
        },
        "Light Trees": {
            name: "Light Trees",
            terrainHeight: 2, 
            cover: {1: true, 2: true, 3: true, 4: true}, 
            coverSave: 8,
            move: {foot: 1, wheels: 2, tracks: 2},
            los: false,
            flammable: true, 
            building: false,
        },
        "Wooden Building": {
            name: "Wooden Building",
            terrainHeight: 1, 
            cover: {1: true, 2: false, 3: false, 4: false}, 
            coverSave: 8,
            move: {foot: 1, wheels: 1000, tracks: 1000},
            los: false,
            flammable: true, 
            building: true,
        },
        "Rough": {
            name: "Rough Ground",
            terrainHeight: 0, 
            cover: {1: true, 2: true, 3: false, 4: false}, 
            coverSave: 8,
            move: {foot: 1, wheels: 3, tracks: 3},
            los: true,
            flammable: false, 
            building: false,
        },
        "Rubble": {
            name: "Rubble",
            terrainHeight: 0.5, 
            cover: {1: true, 2: true, 3: true, 4: true}, 
            coverSave: 8,
            move: {foot: 1, wheels: 3, tracks: 3},
            los: false,
            flammable: false, 
            building: false,
        },
        "BurntOut": {
            name: "BurntOut",
            terrainHeight: .5, 
            cover: {1: true, 2: true, 3: false, 4: false}, 
            coverSave: 11,
            move: {foot: 1, wheels: 3, tracks: 3},
            los: false,
            flammable: false, 
            building: false,
        },




        "Imperial Building 1": {
            name: "Imperial Building 1",
            terrainHeight: 1, 
            cover: {1: true, 2: false, 3: false, 4: false},
            coverSave: 6, 
            move: {foot: 1, wheels: 1000, tracks: 1000},
            los: false,
            flammable: true, 
            building: true,
        },
        "Imperial Building 2": {
            name: "Imperial Building 2",
            terrainHeight: 2, 
            cover: {1: true, 2: false, 3: false, 4: false}, 
            coverSave: 6, 
            move: {foot: 1, wheels: 1000, tracks: 1000},
            los: false,
            flammable: true, 
            building: true,
        },

        "Water": {
            name: "Water",
            terrainHeight: 0, 
            cover: {1: true, 2: false, 3: false, 4: false}, 
            coverSave: 11, 
            move: {foot: 1000, wheels: 1000, tracks: 1000},
            los: false,
            flammable: true, 
            building: true,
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
            this.los = true; //not blocked
            this.cover = {1: false, 2: false, 3: false, 4: false},  // by class
            this.coverSave = 11;
            this.move = {foot: 1, wheels: 1, tracks: 1}; //by movement type

            this.road = false;
            this.rubble = false;
            this.fire = false;
            this.burntOut = false;
            this.flammable = false;
            this.building = false;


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
            outputCard.body.push("A Major Fire" + comment + "in Hex "+ this.label);
            for (let i=0;i<this.tokenIDs.length;i++) {
                let unit = Units[this.tokenIDs[i]];
                if (unit) {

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
            outputCard.body.push("Hex " + label + " turned to Rubble");
            for (let i=0;i<this.tokenIDs.length;i++) {
                let unit = Units[this.tokenIDs[i]];
                if (unit) {

                }
            }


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

            let folderName = getCharacterFolderName(charID).toString();
            this.folderName = folderName;

            let location = new Point(token.get("left"),token.get("top"));
            let hexLabel = location.label();
            let attributes = AttributeArray(char.id);  

            this.faction = attributes.faction || "Neutral";
            this.player = Player(this.faction);

            if (state.ID.factions[this.player].includes(this.faction) === false) {
                state.ID.factions[this.player].push(this.faction);
            }


            this.type = attributes.type;
        
            this.move = parseInt(attributes.move);
            this.moveType = attributes.movetype;
            this.mp = 0;

            let armourInfo = attributes.armour.split("[");
            this.armourInfo = attributes.armour;
            this.armour = parseInt(armourInfo[0]) || 11;
            this.invuln = parseInt(armourInfo[1]) || 11;

            let cafInfo = attributes.caf.split("/") || [0,0];
            this.cafDice = parseInt(cafInfo[0]);
            this.cafMod = parseInt(cafInfo[1]);


            this.cc = parseInt(attributes.cc) || 11;
            this.ff = parseInt(attributes.ff) || 11;
            this.morale = parseInt(attributes.morale);
            let s0 = attributes.special0 || "Nil";
            let s1 = attributes.special1 || "";
            let upgrades = attributes.upgrades || "";
            s0 = s0.replace(":",",").split(',').map(e => e.trim()).filter(e => e !== "");
            if (s1) {
                s1 = s1.replace(":",",").split(",").map(e => e.trim())
            } else {
                s1 = [];
            }
            if (upgrades) {
                upgrades = upgrades.replace(":",",").split(",").map(e => e.trim());
            } else {
                upgrades = [];
            }
            let special = [].concat(s0,s1,upgrades);
            this.special = [...new Set(special)];

            this.fearLevel = 0;
            if (special.includes("Fear")) {fearLevel = 1};
            if (special.includes("Terror")) {fearLevel = 2};




            let rank = 0;
            let hq = Element(special,"HQ");
            if (hq) {rank = parseInt(hq.replace(/[^\d]/g,"")) + 1};
            if (this.special.find(e => e.includes("NCO"))) {
                rank = 1;
            }
            this.rank = rank;

            let dr = Element(this.special,"Damage Rating") || "1";
            this.dr = parseInt(dr.replace(/[^\d]/g,""));

            this.pc = parseInt(attributes.pc);

            let weapons = [];
            let ccWeaponNum = -1;

            for (let i=1;i<6;i++) {
                let equip = attributes["weapon" + i + "equipped"] || "Off";
                if (equip === "Off") {continue};
                let wname = attributes["weapon" + i + "name"];
                let wammo = attributes["weapon" + i + "ammo"] || "-";
                if (wname) {
                    wname = wname.trim();
                }
                if (!wname || wname === "") {
                    wname = attributes["weapon" + (i-1) + "name"];
                }
                
                let wrange = attributes["weapon" + i + "range"].toString(); //1 #, 2 # or CC

                if (wrange === "CC") {
                    wrange = [0,0];
                    ccWeaponNum = i-1;
                } else {
                    wrange = wrange.split("/");
                }

                let closeRange = wrange[0] || 0;
                let longRange = wrange[1] || closeRange;

                let wad = parseInt(attributes["weapon" + i + "ad"]) || 0;
                let tsm = parseInt(attributes["weapon" + i + "tsm"]) || 0;

                let wtraits = attributes["weapon" + i + "traits"] || " ";
                let wfx = attributes["weapon" + i + "fx"] || " ";
            
                let warc = attributes["weapon" + i + "arc"] || "360";


                let weapon = {
                    name: wname,
                    ammo: wammo,
                    closeRange: closeRange,
                    longRange: longRange,
                    dice: wad,
                    tsm: tsm,
                    arc: warc,
                    traits: wtraits,
                    fx: wfx,
                    fired: false,
                }

                weapons.push(weapon);
            }
log(weapons)

            this.weapons = weapons;
            this.ccWeaponNum = ccWeaponNum;

            this.name = token.get("name");
            this.id = id;
            this.charName = attributes.displayname;
            this.charID = charID;
            this.token = token;

            this.hexLabels = [hexLabel]; //current location

            this.startHexLabel = hexLabel;
            
            let detachmentID = "";
            let formationID = "";
            if (state.ID.unitInfo[id]) {
                detachmentID = state.ID.unitInfo[id].detachmentID;
                formationID = state.ID.unitInfo[id].formationID;
            }
            this.detachmentID = detachmentID;
            this.formationID = formationID;

            this.hits = []; //used during direct fire
            this.usedWeapons = [];

            let transportID = Object.keys(state.ID.passengerID).find(key => state.ID.passengerID[key] === id) || "";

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
    /*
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
    */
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
            labels = [...new Set(labels)];
            return labels;
        }


        Destroy() {
            
        }

        Arc(b) {
            let angle = HexMap[this.hexLabels[0]].cube.angle(HexMap[b.hexLabels[0]].cube);
            angle = Angle(angle - (this.token.get("rotation") + 45));
            let arc;
            if (angle <= 90 || angle >= 270) {
                arc = "Forward";
            } else {
                arc = "Rear";
            }
            return arc;
        }



        Damage() {
            
        }




    }

    class Detachment {
        constructor(id,player = 2, command = false, formationID) {
            this.id = id;
            this.player = player;
            this.name = "";
            this.unitIDs = [];
            this.leaderID = "";
            this.faction = "";
            this.pc = "";
            this.command = command;
            this.fearLevel = 0;
            this.flier = false;
            this.formationID = formationID;
            this.currentOrder = "";
            Detachments[id] = this;
        }

        AddUnit(id) {
            let unit = Units[id];
            if (unit) {
                this.unitIDs.push(id);
                this.pc = unit.pc;
                this.faction = unit.faction;
                if (unit.type === "Flier") {
                    this.flier = true;
                }
                this.fearLevel = Math.max(this.fearLevel, unit.fearLevel);
            } else {
                log("No Unit for " + id);
            }
        }

        OrderUnits() {
            this.unitIDs = this.unitIDs.sort((a,b) => {
                return Units[b].rank - Units[a].rank;
            })
            this.leaderID = this.unitIDs[0];

            //log("Leader: " + Units[this.leaderID].name)
        }

        Suppress(direction = true) {
            _.each(this.unitIDs, unitID => {
                Units[unitID].token.set(SM.suppressed,direction);
            })
        }

        QuerySuppressed() {
            let suppressed = false;
            if (Units[this.unitIDs[0]].token.get(SM.suppressed)) {
                suppressed = true;
            }
            return suppressed;
        }

        SetOrder(order) {
            let leader = Units[this.leaderID];
            if (!leader) {return}
            let aura = "transparent";

            if (order === "No Order") {
                aura = "#ffffff";
            }
            if (order === "Completed") {
                aura = "#000000";
            }
            if (order === "First Fire") {
                aura = "#ff0000";
            }
            if (order === "Charge") {
                aura = "#0000ff";
            }
            if (order === "Advance") {
                aura = "#00ff00";
            }
            if (order === "Fall Back") {
                aura = "#ffff00";
            }
            leader.token.set({
                aura1_color: aura,
                aura1_radius: 0.1,
                aura1_options: "circleborder",
                aura1_opacity: 1,
            })


        }

        GetOrder() {
            let leader = Units[this.leaderID];
            let aura = leader.token.get("aura1_color");
            let order = "";
            if (aura === "#ff0000") {order = "First Fire"};
            if (aura === "#0000ff") {order = "Charge"};
            if (aura === "#00ff00") {order = "Advance"};
            if (aura === "#ffff00") {order = "Fall Back"};
            if (aura === "#ffffff") {order = "No Order"};
            if (aura === "#000000") {order = "Completed"};
            return order;
        }



        RemoveUnit(id) {
    
        }


        Coherency() {
            if (this.unitIDs.length === 1) {
                return true;
            }
            let clusters = Clusters(this.unitIDs);
            if (clusters.length === 1) {
                return true;
            } else {
                return false;
            }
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

        MoraleCheck = (reason) => {
            let leader = Units[this.leaderID];
            let target = leader.morale;
            let tip = "<br>Morale: " + leader.morale + "+";
            if (this.QuerySuppressed()) {
                tip += "<br>Suppressed: -1";
                target += 1;
            }
            if (leader.special.includes("Stubborn") && reason === "Suppression") {
                tip += "<br>Stubborn +2";
                target -= 2;
            } 

            if (this.GetOrder() === "Fall Back") {
                if (this.Nearby(10)) {
                    tip += "<br>Fall Back with Enemy Nearby -2";
                    target += 2;
                }
            }

            let roll = randomInteger(10);
            tip = "Roll: " + roll + " vs. " + target + "+" + tip;
            let result;
            if (roll >= target || roll === 10) {
                result = '[Passes](#" class="showtip" title="' + tip + ')' + " the Morale Check";
            } else {
                result = '[Fails](#" class="showtip" title="' + tip + ')' + " the Morale Check";
            }  

            return result;
        }

        Nearby(distance, trait = "Nil", enemy = true) {
            let keys = object.keys(Detachments);
            let nearby = false;
            nearLoop1:
            for (let i=0;i<keys.length;i++) {
                let detachment2 = Detachments[keys[i]];
                if (enemy && detachment2.player === this.player) {continue};
                if (enemy === false && detachment2.player !== this.player) {continue};
                if (trait === "Pin" && detachment2.pc < this.pc) {continue};
                if (trait !== "Nil" && trait !== "Pin" && Units[detachment2.leaderID].special.includes(trait) === false) {continue};

                for (let j=0;j<this.unitIDs.length;j++) {
                    let unit1 = Units[this.unitIDs[j]];
                    for (let k=0;k<detachment2.unitIDs.length;k++) {
                        let unit2 = Units[detachment2.unitIDs[k]];
                        let dist = unit1.Distance(unit2);
                        if (dist <= distance) {
                            nearby = true;
                            break nearLoop1;
                        }
                    }
                }
            }
            return nearby;
        }






    }


    class Formation {
        constructor(id,name,player,breakpoint, vp) {
            this.id = id;
            this.name = name;
            this.player = player;
            this.detachmentIDs = [];
            this.commandDetachmentID = "";
            this.faction = "";
            this.breakpoint = breakpoint; ///
            this.vp = vp; //
            Formations[id] = this;
        }

        AddDetachment(id) {
            this.detachmentIDs.push(id);
            let detachment = Detachments[id];
            if (detachment.command) {
                this.commandDetachmentID = id;
            }
            this.faction = detachment.faction;
        }


    }




    

    const Clusters = (unitIDs, radius = 3) => {
        //group units into clusters
        const n = unitIDs.length;
        const visited = new Array(n).fill(false);
        const clusters = [];
        for (let i = 0; i < n; i++) {
            if (visited[i]) continue;
            const cluster = [unitIDs[i]];
            visited[i] = true;
            // BFS
            const queue = [i];
            while (queue.length > 0) {
                const curr = queue.shift();
                for (let j = 0; j < n; j++) {
                    if (!visited[j] && Units[unitIDs[curr]].Distance(Units[unitIDs[j]]) <= radius) {
                        visited[j] = true;
                        cluster.push(unitIDs[j]);
                        queue.push(j);
                    }
                }
            }
            clusters.push(cluster);
        }
        return clusters;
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
            table = findObjs({type:'rollabletable', name: "D10"})[0];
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
                            hex.coverSave = area.coverSave;
                            hex.move = area.move;
                            hex.los = area.los;
                            hex.flammable = area.flammable;
                            hex.building = area.building;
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
                        hex.coverSave = terrain.coverSave;
                        hex.move = terrain.move;
                        hex.los = terrain.los;
                        hex.flammable = terrain.flammable;
                        hex.building = terrain.building;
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
                    hex1.move = {foot: 1, wheels: 1, tracks: 1};
                    hex2.move = {foot: 1, wheels: 1, tracks: 1};
                    let interCubes = hex1.cube.linedraw(hex2.cube);
                    _.each(interCubes,cube => {
                        let hex3 = HexMap[cube.label()];
                        hex3.road = true;
                        hex3.move = {foot: 1, wheels: 1, tracks: 1};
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
                    state.ID.deployLines.push(line.get("id"))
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
            let id = token.id;
            let info = state.ID.unitInfo[id];
            if (info) {
                let formation = Formations[info.formationID];
                if (!formation) {
                    let formationInfo = state.ID.formationInfo[info.formationID];
                    formation = new Formation(formationInfo.id, formationInfo.name, formationInfo.player, formationInfo.breakpoint, formationInfo.vp);
                    formation.detachmentIDs = formationInfo.detachmentIDs;
                    formation.commandDetachmentID = formationInfo.commandDetachmentID;
                    formation.faction = formationInfo.faction;
                }
                let detachment = Detachments[info.detachmentID];
                if (!detachment) {
                    let detachmentInfo = state.ID.detachmentInfo[info.detachmentID];
                    detachment = new Detachment(info.detachmentID, detachmentInfo.player, detachmentInfo.command, detachmentInfo.formationID);
                    detachment.unitIDs = detachmentInfo.unitIDs;
                    detachment.faction = detachmentInfo.faction;
                    detachment.pc = detachmentInfo.pc;
                    detachment.name = detachmentInfo.name;
                }
                let unit = new Unit(id);
                s++;
            }

        });

        _.each(Detachments, detachment => {
            detachment.OrderUnits();
            detachment.leaderID = detachment.unitIDs[0];
        })
        log(s + " Units added to " + Object.keys(Detachments).length + " Detachments & " + Object.keys(Formations).length + " Formations");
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




    //game functions
    const ClearState = (msg) => {
        //clear arrays
        HexMap = {}; 
        Units = {};
        Detachments = {};
        Companies = {};
        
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
    
        state.ID = {
            turn: 0,
            playerIDs: ["",""], //playerID of player 0 or 1
            phaseNumber: 5,
            formationInfo: {}, //ref by formation ID, list of detachmentIDs in formation
            detachmentInfo: {}, //ref by detachment ID, list of unitIDs in formation
            unitInfo: {}, //ref by unitID (tokenID), has the detachment and formationIDs
            passengerID: {}, //ref by tokenID for the transport is the ID of the passengers
           
            factions: [[],[]],
            deployLines: [],
            moveMarkers: [],
            lastInitiative: 2,

        }
    

        CleanMap("All");
        BuildMap();

        sendChat("","Cleared State/Arrays");



    }

    const Player = (faction) => {
        let player = 2;
        if (state.ID.factions[0].includes(faction) || state.ID.factions[0].length === 0) {
            player = 0;
        } else if (state.ID.factions[1].includes(faction) || state.ID.factions[1].length === 0) {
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


    const InitiativeRoll = (msg) => {
        PlaySound("Dice");

        let roll = randomInteger(10);
        let playerID = msg.playerid;
        let player = 2;
        if (msg.selected) {
            let id = msg.selected[0]._id;
            if (id) {
                let unit = Units[id];
                if (unit) {
                    player = unit.player;
                    if (state.ID.playerIDs[player] === "") {
                        state.ID.playerIDs[player] = playerID;
                    }
                } else {
                    sendChat("","Click on one of your Units then select Roll again");
                    return;
                }
            }
        } else {
            player = state.ID.playerIDs.indexOf(playerID);
            if (player === -1) {
                sendChat("","Click on one of your Units then select Roll again");
                return;
            }
        }
        let faction = state.ID.factions[player][0] || "Neutral";
        SetupCard("Initiative","",faction);
        if (roll === 10) {
            outputCard.body.push(DisplayDice(roll,Factions[faction].dice,40));
        } else {
            outputCard.body.push(DisplayDice(roll,"D10",40));
        }
        PrintCard();
    }

    const NextPhase = (looped = false) => {
        let turn = state.ID.turn;
        let phaseNumber = state.ID.phaseNumber;

        if (turn === 0) {
            //start of game things
            _.each(Units, unit => {
                unit.startHexLabel = unit.hexLabels[0];
            })

        }

        phaseNumber++;
        if (phaseNumber > 5) {
            phaseNumber = 0;
            turn++;
            state.ID.turn = turn;
            SetupCard("Turn " + turn,"","Turn");
            PrintCard();
            StartOfTurn();


        }

        phase = Phases[phaseNumber];
        state.ID.phaseNumber = phaseNumber;

        SetupCard(phase + " Phase","Turn " + turn,"Neutral");

        switch(phase) {
            case 'Order':
                OrderPhase();
                break;
            case 'Initiative':
                InitiativePhase();
                break;
            case 'Movement':
                MovementPhase();
                break;
            case 'Suppression':
                SuppressionPhase();
                break;
            case 'Combat':
                CombatPhase();
                break;
            case 'End':
                EndPhase();
                break;
        }
        if (looped === false) {
            PrintCard();
        }
    }

    const InitiativePhase = () => {
        outputCard.body.push("Both Players Roll for Initiative");
        if (state.ID.turn === 1) {
            outputCard.body.push("Reroll Ties");
        } else {
            outputCard.body.push("Ties go to whoever lost the Initiative in the last Turn.");
        }
    }

    const MovementPhase = () => {
        outputCard.body.push("The Player with Initiative can choose to move first or second.");
        outputCard.body.push("Then Activation alternates");
        outputCard.body.push("Units with Fall Back Orders or Compulsory movement move first, then Ground Units then Fliers");
        outputCard.body.push("The player with Initiative can reserve a formation to move last");
    }
 
    const SuppressionPhase = () => {
        let used = false;
        _.each(Formations, formation => {
            let formationName = formation.name;
            let printName = true;
            for (let i=0;i<formation.detachmentIDs.length;i++) {
                let detachment = Detachments[formation.detachmentIDs[i]];
                if (detachment && detachment.QuerySuppressed()) {
                    used = true;
                    if (printName) {
                        outputCard.body.push("[hr]");
                        outputCard.body.push(detachment.faction + " " + formationName);
                        printName = false;
                    }
                    let result = detachment.MoraleCheck("Suppression");
                    outputCard.body.push(detachment.name + " " + result);
                    if (result.includes("Passes")) {
                        detachment.Suppress(false);
                    }
                }
            }
        })
        if (used === false) {
            NextPhase(true);
        }
    }

    const OrderPhase = () => {
        outputCard.body.push("Players place orders on eligible Detachments");
        outputCard.body.push("Formations without Orders will not move and will fire in the Advance Phase");
    }


    const CombatPhase = () => {
        outputCard.body.push("First Fire Formations go First");
        outputCard.body.push("Then Resolve Close Combats");
        outputCard.body.push("Then Advance Fire");
        outputCard.body.push("Finally Charge Fire");
        outputCard.body.push("In each segment, the Player with Initiative goes first");
    }

    const EndPhase = () => {
        outputCard.body.push("Check VP and Objectives")
        outputCard.body.push("Rally Formations with Fall Back");
        //repair, regeneration
        //check command and control

    }



    const SetPhase = (msg) => {
        let Tag = msg.content.split(";");
        let newPhaseNumber = parseInt(Tag[1]);
        let turn = state.ID.turn;
        SetupCard("Change Phase","Turn " + turn,"Neutral");
        state.ID.phaseNumber = newPhaseNumber;
        outputCard.body.push("Phase changed to " + Phases[newPhaseNumber] + " Phase");
        PrintCard();
    }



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

    transportUnit.token.set("bar4_value",tmp - cost);
    let dir;
    let rotation = Angle(transportUnit.token.get("rotation"));
    if (rotation > 330 || rotation <= 30) {dir = "South"};
    if (rotation > 30 || rotation <= 90) {dir = "Southwest"};
    if (rotation > 90 || rotation <= 150) {dir = "Northwest"};
    if (rotation > 150 || rotation <= 210) {dir = "North"};
    if (rotation > 210 || rotation <= 270) {dir = "Northeast"};
    if (rotation > 270 || rotation <= 330) {dir = "Southeast"};
    let newLabel = HexMap[transportUnit.hexLabels[0]].cube.neighbour(dir).label();    
    if (HexMap[newLabel].move[foot] === 1000) {
        errorMsg.push("Units cannot unload into that Hex");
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


    for (let i=0;i<dismounting.length;i++) {
        let dismounted = dismounting[i];
        MoveHex(dismounted,newLabel);
        let pmp = parseInt(dismounted.token.get("bar4_value"));
        dismounted.token.set("bar4_value",pmp - pCost);
        if (dismounted.id === Detachments[dismounted.detachmentID].leaderID) {
            toFront(dismounted);
        } else {
            toBack(dismounted);
        }
    }

    state.ID.passengerID[transportUnitID] = passengers;

    transportUnit.token.set(SM.transport,true);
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
        outputCard.body.push("Range: " + losResult.distance);
        outputCard.body.push("Target is in the " + unit1.Arc(unit2) + " Arc");

        if (losResult.los === true) {
            outputCard.body.push("There is LOS to the Target");
            let cover = HexMap[unit2.hexLabels[0]].cover[unit2.pc];
            let coverSave = (cover === true) ? HexMap[unit2.hexLabels[0]].coverSave:11;

            if (cover === true) {
                if (coverSave < 11) {
                    if (unit2.invuln >= coverSave) {
                        outputCard.body.push("Target has a Cover Save of " + coverSave + "+");
                    } else {
                        outputCard.body.push("Target's own Invuln. Save is better than Cover Save");
                    }
                }
            }
        } else {
            outputCard.body.push("No LOS To Target");
            outputCard.body.push("Blocked at: " + losResult.losBlocked);
        }



        PrintCard();

        let elapsed = Date.now()-startTime;
        log("Check LOS " + elapsed/1000 + " seconds");
    }



    const LOS = (shooter,target, artillery = false) => {
        let shooterHex = HexMap[shooter.hexLabels[0]];
        let targetHexes = target.hexLabels.map(e => HexMap[e]);
        let distance = shooter.Distance(target);

        let shooterHeight = shooterHex.level;
        let targetHeight = targetHexes[0].level;

        let los = false;
        let blockLabel; //label of hex where los is blocked

        if (shooter.type === "Flier" || target.type === "Flier") {
            let result = {
                distance: distance,
                los: true,
                losBlocked: "",
            }
            return result;
        }

        let pt1 = new Point(0,shooterHeight);
        let pt2 = new Point(distance,targetHeight);

        let a = shooterHex.cube.linedraw(targetHexes[0].cube).map(e => e.label());
        let b = shooterHex.cube.linedraw2(targetHexes[0].cube).map(e => e.label());
        let lineLabels = [...new Set(a.concat(b))];

        losLoop:
        for (let a=0;a<targetHexes.length;a++) {
            let targetHex = targetHexes[a];
//log("Target Hex: " + targetHex.label)
            let interCubes = [shooterHex.cube.linedraw(targetHex.cube),shooterHex.cube.linedraw2(targetHex.cube)];
            let interLabels = [interCubes[0].map((e)=> e.label()), interCubes[1].map((e)=> e.label())];
            let len = interLabels[0].length;
            let blocked = 0;

            for (let side=0;side<2;side++) {
//log("Side: " + side)
                losLoop1:
                for (let i=0;i<len;i++) {

                    let label = interLabels[side][i];
                    let interHex = HexMap[label];
//log(i + ": " + label)
//log("Level: "+ interHex.level + " / Height: " + interHex.height)
                    let pt3 = new Point(i,0);
                    let pt4 = new Point(i,interHex.height);
                    if (interHex.level > shooterHeight && interHex.level > targetHeight) {
//log("Hill")
                        blocked++;
                        blockLabel = label;
                        break losLoop1;
                    }

                    let intersect = lineLine(pt1,pt2,pt3,pt4);
                    if (intersect) {
                        if (interHex.los === false) {
//log("Terrain")
                            blocked++;
                            blockLabel = label;
                            break losLoop1;
                        }
                    }
                
                }
            }






            if (blocked < 2) {
                los = true;
                break losLoop;
            }
        }


        //check other detachments in way
        if (los === true) {
            let keys = Object.keys(Detachments);

            for (let i=0;i<keys.length;i++) {
                if (keys[i] !== target.detachmentID && keys[i] !== shooter.detachmentID) {
                    let detachment = Detachments[keys[i]];
                    if (detachment.pc < shooter.pc || detachment.pc < target.pc) {
                        continue;
                    }
                    let detLabels = detachment.PolyLabels();
                    let cross = findCommonElements(lineLabels,detLabels);
                    if (cross) {
                        los = false;
                        blockLabel = " Intervening Detachment";
                        break;
                    }
                }
            }
        }


        if (los === false && artillery) {
            //check los for any friendlies with recon
            //recon only needs LOS to one unit in target detachment
            //alt. one of other units in the artillery detachment has LOS to one of units in target detachment
            let keys = Object.keys(Units);
            let targetIDs = Detachments[target.detachmentID].unitIDs;
            reconLoop1:
            for (let u=0;u<keys.length;u++) {
                let unit = Units[keys[u]];
                if (unit.player !== shooter.player) {continue};
                if (unit.detachmentID === shooter.detachmentID || unit.traits.includes("Recon")) {
                    for (let w=0;w<targetIDs.length;w++) {
                        let target2 = Units[targetIDs[w]];
                        let los2 = LOS(unit,target2);
                        if (los2.los) {
                            los = true;
                            break reconLoop1;
                        }
                    }
                }
            }
            if (los === true) {
                //find closest unit in target detachment
                let closest = 1000;
                for (let u=0;u<targetIDs.length;u++) {
                    let targ = Units[targetIDs[u]];
                    let d = shooter.Distance(targ);
                    if (d < closest) {
                        closest = d;
                    }
                }
                distance = closest;
            }
        }




        let result = {
            distance: distance,
            los: los,
            losBlocked: blockLabel,
        }
//log(shooter.name + " - " + target.name)
//log(result)
        return result;
    }

    const GroupLOS = (msg) => {
        startTime = Date.now();

        let Tag = msg.content.split(";");
        let unit1 = Units[Tag[1]];
        let unit2 = Units[Tag[2]];
        if (!unit1 || !unit2) {
            sendChat("","Invalid Units")
            return;
        }
        let detachment1 = Detachments[unit1.detachmentID];
        let detachment2 = Detachments[unit2.detachmentID];

        let targetsWithCover = 0;
        let coverBenefit = Cover(detachment2);

        let shootersWithLOS = 0;
        for (let i=0;i<detachment1.unitIDs.length;i++) {
            let shooter = Units[detachment1.unitIDs[i]];
            for (let j=0;j<detachment2.unitIDs.length;j++) {
                let target = Units[detachment2.unitIDs[j]];
                let losResult = LOS(shooter,target);
                if (losResult.los) {
                    shootersWithLOS++;
                    break;
                }
            }
        }        
        
        SetupCard("Detachment LOS","",unit1.faction);

        if (shootersWithLOS === 0) {
            outputCard.body.push("No Shooters have LOS to ANY Target");
        } else {
            if (shootersWithLOS === detachment1.unitIDs.length) {
                shootersWithLOS = "All"
            }
            outputCard.body.push(shootersWithLOS + " Shooters have LOS to at least 1 Target");
            if (targetsWithCover > 0) {
                if (coverBenefit) {
                    outputCard.body.push("The Target Formation Benefits from -1 to Hit for Cover");
                } else {
                    outputCard.body.push("Not Enough of the Targets are in Cover to benefit from -1 to Hit");
                }
                outputCard.body.push("Targets in Cover may receive a Cover Save");
            }
        }


        PrintCard();
        let elapsed = Date.now()-startTime;
        log("Check LOS " + elapsed/1000 + " seconds");
    }





    const CreateFormation = (msg) => {
        if (!msg.selected) {return};
        let Tag = msg.content.split(";");
        let player = parseInt(Tag[1]);  
        let formationName = Tag[2]; 
        let breakpoint = Tag[3];
        let vp = Tag[4];

        let unitIDs = [];
        _.each(msg.selected, selected => {
            unitIDs.push(selected._id);
        })



        _.each(unitIDs, id => {
            let unit = new Unit(id);
            unit.player = player;
            let name = unit.charName;
            name = name.replace(" Squad","").trim();
            let titles = ["Decurion","Centurion"];
            let element = titles.find(e => name.includes(e));
            if (element) {name = element};

            unit.name = name;
            unit.token.set("name",name);
            unit.token.set("disableSnapping",false);
            if (unit.dr > 1) {
                unit.token.set({
                    bar1_value: unit.dr,
                    bar1_max: unit.dr,
                    showplayers_bar1: true,
                    disableTokenMenu: false,
                });
            } else {
                unit.token.set({
                    disableTokenMenu: true,
                });
            }
            unit.token.set("rotation",315);
            AddAbilities(unit);


        })

        let clusters = Clusters(unitIDs,1);
        let formationID = stringGen();

        let formation = new Formation(formationID,formationName,player, breakpoint, vp);

        let markers = DeepCopy(FormationMarkers);

        let faction;

        let detNames = ["1st","2nd","3rd","4th","5th","6th"]
        let detNum = 0;


        _.each(clusters, cluster => {
            let tokenNames = {};
            let detachmentID = stringGen();
            let command = false;
            let detachment = new Detachment(detachmentID,player,false,formationID);
            let marker;
            if (cluster.length > 0) {
                let pos = randomInteger(markers.length) - 1;
                marker = markers[pos];
                markers.splice(pos,1);
            }
            _.each(cluster, id => {
                detachment.AddUnit(id);
                let unit = Units[id];
                if (tokenNames[unit.token.get("name")]) {
                    tokenNames[unit.token.get("name")].push(id);
                } else {
                    tokenNames[unit.token.get("name")] = [id];
                }
                unit.token.set("status_" + marker,true);
                unit.detachmentID = detachmentID;
                unit.formationID = formationID;
                state.ID.unitInfo[id] = {
                    detachmentID: detachmentID,
                    formationID: formationID,
                }
            })

            let names = Object.keys(tokenNames);
            for (let i=0;i<names.length;i++) {
                let name = names[i];
                let ids = tokenNames[name];
                if (ids.length === 1) {continue};
                for (let j=0;j<ids.length;j++) {
                    let unit = Units[ids[j]];
                    let unitName = name + " " + (j+1);
                    unit.name = unitName;
                    unit.token.set("name",unitName);
                }
            }





            detachment.OrderUnits();
            let leader = Units[detachment.leaderID];
            if (leader.special.includes("HQ2") || leader.special.includes("HQ3")) {
                command = true;
            }

            let detName;
            if (command) {
                detName = "Command Detachment";
            } else {
                detName = detNames[detNum] + " " + leader.folderName;
                detNum++;
            }
            detachment.name = detName;

            state.ID.detachmentInfo[detachmentID] = {
                player: player,
                unitIDs: cluster,
                formationID: formationID,
                command: command,
                faction: detachment.faction,
                pc: detachment.pc,
                name: detName,
            }
            formation.AddDetachment(detachmentID);
            faction = detachment.faction;
            detachment.SetOrder("No Order");




        })



        state.ID.formationInfo[formationID] = {
            id: formationID,
            name: formationName,
            player: player,
            breakpoint: breakpoint,
            vp: vp,
            detachmentIDs: formation.detachmentIDs,
            commandDetachmentID: formation.commandDetachmentID,
            faction: faction,
        }


        sendChat("",formationName + " Created for Player " + player);


    }







    const UnitInfo = (msg) => {
        let id = msg.selected[0]._id;
        let unit = Units[id];
        if (!unit) {
            sendChat("","Not in Unit Array");
            return;
        }
        let hex = HexMap[unit.hexLabels[0]];


        SetupCard(unit.name,hex.label,unit.faction);
        
        if (hex.offboard === true) {
            outputCard.body.push("Offboard");
        } else {
            outputCard.body.push("Terrain: " + hex.terrain);
            if (hex.road === true) {
                outputCard.body.push("Road Present");
            }
        }

        let cover = HexMap[unit.hexLabels[0]].cover[unit.pc];
        let coverSave = (cover === true) ? HexMap[unit.hexLabels[0]].coverSave:11;
        if (cover === true) {
            outputCard.body.push("Terrain provides Cover to this Unit");
            if (coverSave < 11) {
                if (unit.invuln >= coverSave) {
                    outputCard.body.push("Unit has a Cover Save of " + coverSave + "+");
                } else {
                    outputCard.body.push("Unit's own Invuln.Save (" + unit.invuln + "+) is better than Cover Save of " + coverSave + "+");
                }
            }
        } else {
            outputCard.body.push("Terrain Does Not Provide Cover")
        }

        outputCard.body.push("[hr]");
        let detachment = Detachments[unit.detachmentID];
        let formation = Formations[unit.formationID];
        if (formation.detachmentIDs.length > 1) {
            outputCard.body.push(formation.name);
        }
        outputCard.body.push(detachment.name);


        log(unit)
        PrintCard();
    }




const Ranged = (msg) => {
//"!Ranged;@{selected|token_id};@{target|token_id};" + weapon.name;
    let Tag = msg.content.split(";");
    let refShooter = Units[Tag[1]];
    let refTarget = Units[Tag[2]];
    let weaponName = Tag[3];
    let phase = Phases[state.ID.phaseNumber];

    let weapon = DeepCopy(refShooter.weapons.find(e => e.name === weaponName));

    let shooterDetachment = Detachments[refShooter.detachmentID];
    let targetDetachment = Detachments[refTarget.detachmentID];

    SetupCard(shooterDetachment.name,"Ranged Fire",shooterDetachment.faction);

    let shooterOrder = shooterDetachment.GetOrder();
//infnatry with command to fire AA

    let errorMsg = [];
    if (weapon.traits.includes("Anti-Aircraft") === false &&weapon.traits.includes("AA") == false && targetDetachment.flier) {
        errorMsg.push("Not an AA Weapon");
    }
    if (phase === "Movement" && shooterOrder !== "First Fire" && weapon.traits.includes("Anti-Personnel") === false) {
        errorMsg.push("Not on First Fire");
    }
    if (phase === "Movement" && weapon.traits.includes("Artillery")) {
        errorMsg.push("Artillery cannnot fire on Overwatch")
    }
    if (shooterOrder === "Charge" && weapon.traits.includes("Heavy Macro")) {
        errorMsg.push("Heavy Macro Weapons cannot fire on Charge Orders");
    }



    if (errorMsg.length > 0) {
        _.each(errorMsg, msg => {
            outputCard.body.push(msg);
        })
        PrintCard();
        return;
    }



    //check cover for target detachment
    let coverBenefit = Cover(targetDetachment);
    if (weapon.traits.includes("Flamer") || weapon.traits.includes("Ignore Cover")) {
        coverBenefit = false;
    }

    //build los list
    let rangedInfo = {}; //object keys are shooterIDs, contains list of valid targets
    let notes = []; //info on conditions

    for (let i=0;i<shooterDetachment.unitIDs.length; i++) {
        let shooter = Units[shooterDetachment.unitIDs[i]];
        shooter.token.set(SM.shot,false);
        let w = shooter.weapons.find(e => e.name === weaponName);
        if (!w) {
            notes.push(shooter.name + ": No " + weaponName);
            continue;
        };
        if (w.fired) {
            notes.push(shooter.name + ": Already Fired " + weaponName);
            continue;
        }




        let artilleryLOS = false; //replace with a LOS

        let targetIDs = [];

        for (let j=0;j<targetDetachment.unitIDs.length;j++) {
            let target = Units[targetDetachment.unitIDs[j]];
            let artillery = (weapon.traits.includes("Artillery")) ? true:false;
            let losResult;
            if (artillery && artilleryLOS !== false) {
                losResult = artilleryLOS;
            } else {
                losResult = LOS(shooter,target,artillery);
                if (artillery) {
                    losResult = artilleryLOS;
                }
            }

            if (losResult.los === false) {continue}
            let distance = losResult.distance;
            let arc = shooter.Arc(target);
            if (weapon.traits.includes("Macro") && (shooterOrder === "Advance" || shooterOrder === "Charge")) {
                //heavy macro on charge screened out above
                weapon.shortRange /= 2;
                weapon.longRange /= 2;
            }

            if (distance > weapon.longRange) {continue};
            if (shooterDetachment.GetOrder() === "Charge" && distance > weapon.shortRange) {continue};
            if (weapon.arc !== "360" && weapon.arc !== arc) {continue};
            targetIDs.push(target.id);
        }

        if (targetIDs.length === 0) {
            notes.push(shooter.name + ": No Targets in Weapon Range/Arc or LOS");
            continue;
        }
        shooter.token.set(SM.shot,true);

        //sort based on range, placing command at end
        targetIDs.sort((a,b) => {
            let unit1 = Units[a];
            let unit2 = Units[b];
            if (unit2.rank > unit1.rank) {return -1};
            if (unit2.rank < unit1.rank) {return 1};
            if (shooter.Distance(unit2) > shooter.Distance(unit1)) {return -1};
            if (shooter.Distance(unit2) < shooter.Distance(unit1)) {return 1};
            return 0;
        })

        if (shooter.special.includes("Sniper")) {
            targetIDs = [refTarget.id];
        }

        rangedInfo[shooter.id] = targetIDs;
    }

    let weaponTip = "";
    _.each(notes, note => {
        weaponTip += note + "<br>";
    })
    if (weaponTip === "") {
        weaponTip = "All Fire";
    } 
    weaponTip = '[' + weaponName + '](#" class="showtip" title="' + weaponTip + ')';

    let ids = Object.keys(rangedInfo);
    let toHitMod = 0;
    let target = refShooter.ff;
    let hitTips = ["Base To Hit: " + target + "+"];

    if (coverBenefit) {
        hitTips.push("Target Formation in Cover -1");
        toHitMod++;
    }
    if (shooterDetachment.GetOrder() === "Charge" && weapon.traits.includes("Assault") === false && weapon.traits.includes("Flamer") === false) {
        hitTips.push("Shooters Charging -1");
        toHitMod++;
    }
    if (targetDetachment.GetOrder() === "Charge") {
        hitTips.push("Targets Charging -1");
        toHitMod++;
    }
    if (shooterDetachment.QuerySuppressed()) {
        hitTips.push("Shooters Suppressed -1");
        toHitMod++;
    }
    if (refTarget.special.includes("Hard to Hit")) {
        hitTips.push("Hard to Hit Targets -1");
        toHitMod++;
    }
    if (weapon.traits.includes("Flamer")) {
        hitTips.push("Flamer +1");
        toHitMod--;
    }

    //Fear and Terror for Overwatch or First Fire vs charging
    let fearLevel = targetDetachment.fearLevel - shooterDetachment.fearLevel;
    if (refShooter.special.includes("Indomitable") && fearLevel > 0) {
        fearLevel = Math.max(0, fearLevel - 1);
        hitTips.push("Indomitable reduces Fear/Terror");
    }
    if (refShooter.special.includes("Robotic") && fearLevel > 0) {
        hitTips.push("Robotic Ignores Fear/Terror");
        fearLevel = 0;
    }
    if (phase === "Movement" && fearLevel > 0) {
        toHitMod += fearLevel;
        let noun = fearLevel === 1 ? "Fear":"Terror";
        hitTips.push("Overwatch vs " + noun + " -" + fearLevel);
    }
    if (phase === "First Fire") {
//pinned by target


    }

    let closest = 1000;
    _.each(ids, id => {
        let unit1 = Units[id];
        _.each(rangedInfo[id], id2 => {
            let unit2 = Units[id2];
            let dist = unit1.Distance(unit2);
            if (dist < closest) {
                closest = dist;
            }
        })
    })

    //Command Units, Stealth Units
    let cu = false;
    let stealth = refTarget.special.includes("Stealth");
    if (targetDetachment.command && targetDetachment.pc < 3) {
        stealth = true;
        cu = true;
    }
    if (targetDetachment.GetOrder() === "First Fire" && refTarget.special.includes("Cameleoline")) {
        stealth = true;
    }
    if (stealth && closest > 10 && shooter.special.includes("Sniper") === false && targetDetachment.Nearby(10,"Recon") === false) {
        if (cu) {
            outputCard.body.push("Command Detachment Cannot be targetted at this Range");
        } else {
            outputCard.body.push("Target Detachment Cannot be targetted due to Stealth");
        }
        PrintCard();
        return;
    }
    if (targetDetachment.command && targetDetachment.pc > 2 && Nearby(10,"Pin",false)) {
        outputCard.body.push("Command Detachment Cannot be targetted at this Range");
        PrintCard();
        return;
    }

    if (closest > weapon.closeRange) {
        hitTips.push("Targets at Long Range -1");
        toHitMod++;
    }

    toHitMod = Math.max(-2,Math.min(2,toHitMod));

    target += toHitMod


    let totalShots = 0;
    let hitRolls = [];
    let missRolls = [];
    let targetInfo = {};
    _.each(targetDetachment.unitIDs, id => {
        targetInfo[id] = [];
    })

    let fxArray = {fx: weapon.fx, pairs: []};
    let hs = 0;
    let art = 0;

    for (let i=0;i<ids.length;i++) {
        let shooter = Units[ids[i]];
        let dice = weapon.dice;
        let hits = [];
        let targetIDs = rangedInfo[ids[i]];

        totalShots += dice;       

        do {
            let hitRoll = randomInteger(10);
            if (hitRoll === 10 && weapon.traits.includes("Artillery")) {
                dice++;
                totalShots++;
                art++;
            }
            if (weapon.traits.includes("Heat Seeking") && hitRoll < target) {
                hitRoll = randomInteger(10);
                hs++;
            }


            if (hitRoll >= target) {
                hitRolls.push(hitRoll);
                hits.push(hitRoll);
                if (weapon.traits.includes("Linked")) {
                    let element = Element(weapon.traits.split(","),"Linked");
                    element = parseInt(element.replace(/[^\d]/g,""));
                    for (let q=1;q<element;q++) {
                        hitRolls.push(hitRoll);
                    }
                }
            } else {
                missRolls.push(hitRoll);
            }
            let rndTarg = Units[targetIDs[randomInteger(targetIDs.length) - 1]];
            let fxPair = {startLabel: shooter.hexLabels[0], endLabel: rndTarg.hexLabels[0]}; 
            fxArray.pairs.push(fxPair);
            dice--;
        } while (dice > 0);

        //mark shooters weapon fired
        //assign hits

        if (targetIDs.length === 1) {
            let arc = Units[targetIDs[0]].Arc(shooter);
            for (let y=0;y<hits.length;y++) {
                let info = {arc: arc, roll: hits[y]};
                targetInfo[targetIDs[0]].push(info);
            }
        } else {
            //find spot where next hit goes
            let pos = 0;
            for (let t=0;t<(targetIDs.length - 1);t++) {
                if (targetInfo[targetIDs[t+1]] < targetInfo[targetIDs[t]]) {
                    pos = t+1;
                    break;
                }
            }
            for (let h=0;h<hits.length;h++) {
                let arc = Units[targetIDs[pos]].Arc(shooter);
                let info = {arc: arc, roll: hits[h]};
                targetInfo[targetIDs[pos]].push(info);
                pos++;
                if (pos >= targetIDs.length) {
                    pos = 0;
                }
            }
        } 
    }

    if (hs > 0) {
        let s = hs === 1 ? "":"s";
        hitTips.push(hs + " Reroll" + s + " from Heat-Seeking"); 
    }
    if (art > 0) {
        let s = art === 1 ? "":"s";
        hitTips.push(art + " Bonus Hit" + s);
    }

    let hitText;

    if (hitRolls.length > 0) {
        hitRolls.sort((a,b) => b-a).toString();
        let s = hitRolls.length === 1 ? "":"s";
        hitText = ", getting " +  hitRolls.length + " Hit" + s;
    } else {
        hitRolls = "None";
        hitText = ", Missing";
    }
    if (missRolls.length > 0) {
        missRolls.sort((a,b) => b-a).toString();
    } else {
        missRolls = "None";
    }

    let finalTip = "Hit Rolls: " + hitRolls
    finalTip += "<br>Miss Rolls: " + missRolls;
    finalTip += "<br>Target: " + target + "+";

    _.each(hitTips, tip => {
        finalTip += "<br>" + tip;
    })

    if (totalShots === 0) {
        outputCard.body.push("All Units with this Weapon lack Range/LOS or Arc");
        PrintCard();
        return;
    }

    let s2 = totalShots === 1 ? "":"s";

    let shotText = '[' + totalShots + '](#" class="showtip" title="' + finalTip + ')'

    outputCard.body.push("The Detachment fires " + weaponTip);

    outputCard.body.push(shotText + " Shot" + s2 + hitText);
    

    if (hitRolls.length > 0) {
        outputCard.body.push("[hr]");
        let targetIDs = Object.keys(targetInfo);
        for (let i=0;i<targetIDs.length;i++) {
            let target = Units[targetIDs[i]];
            let hits = targetInfo[targetIDs[i]];
            if (hits.length === 0) {continue};
            UnitDamage(target,hits,weapon);
        }
    }

    DirectFx(fxArray);

    PrintCard();
}

    const UnitDamage = (unit, hits, weapon) => {
log(unit.name)
log(hits)

        let dr = parseInt(unit.token.get("bar1_value")) || 1;
        //hits are by arc, roll
        let armour = parseInt(unit.armour);
        let invuln = parseInt(unit.invuln);
        let coverSave = 11;
        let hexCover = HexMap[unit.hexLabels[0]].cover[unit.pc];
        if (hexCover) {
            coverSave =  parseInt(HexMap[unit.hexLabels[0]].coverSave);
        }
        if (unit.special.includes("Cameleoline")) {
            coverSave = 8;
        }
        cs = false;
        let armourTip = "Armour: " + unit.armourInfo;
        if (coverSave < 11 && coverSave < invuln && weapon.traits.includes("Flamer") === false && weapon.traits.includes("Ignore Cover") === false) {
            armourTip += "<br>Cover Save: " + coverSave + "+";
            invuln = coverSave;
            cs = true;
        }
        if (weapon.tsm !== 0) {
            armourTip += "<br>Weapon: " + weapon.tsm;
        }
        if (weapon.traits.includes("Haywire") && unit.pc > 2) {
            armourTip += "<br>Haywire: -2"; 
            weapon.tsm -= 2;
        }
        if (weapon.traits.includes("Volkite") && unit.type === "Infantry") {
            armourTip += "<br>Volkite: -2"; 
            weapon.tsm -= 2;
        }
        if (weapon.traits.includes("Adrathic") && unit.type === "Infantry") {
            armourTip += "<br>Adrathic: -2"; 
            weapon.tsm -= 2;
        }

        if (weapon.traits.includes("Destroyer")) {
            armourTip += "<br>Destroyer - no Invul/Cover";
            invuln = 11;
        }



        let saveRolls = [];
        let damage = 0;
        for (let i=0;i<hits.length;i++) {
            let target = armour - parseInt(weapon.tsm);
            let add = "";
            if (hits[i].arc === "Rear" && unit.pc > 2) {
                target++;
                add = "r";
            }

            if (target > invuln) {
                target = invuln;
                add = (cs === true) ? "c":"i";
            }

            let saveRoll = randomInteger(10);
            if (unit.special.includes("Reinforced Armour") && weapon.traits.includes("Destroyer") === false) {
                let roll2 = randomInteger(10);
                saveRoll = Math.max(roll2, saveRoll);
                add = "/" + Math.min(roll2,saveRoll) + add;
            }

            saveRolls.push(saveRoll + add);

            if (saveRoll < target) {
                if (weapon.traits.includes("Destroyer")) {
                    element = Element(weapon.traits.split(","),"Destroyer");
                    damage += parseInt(element.replace(/[^\d]/g,""));
                    if (hits[i].roll === 10) {
                        damage++;
                    }
                } else {
                    damage++;
                }
            }

        }
        saveRolls.sort().reverse();

        armourTip += "<br>Save Rolls: " + saveRolls.toString();
        dr -= damage;
        let result = '[' + unit.name + '](#" class="showtip" title="' + armourTip + ')';

        let bit;
        if (damage === 0) {
            bit = "No Damage"
        } else if (dr > 0) {
            bit = damage + " Damage";
        } else {
            bit = (unit.type === "Infantry") ? "Killed":"Destroyed";
        }
        let s = hits.length === 1 ? "":"s";
        outputCard.body.push(result + ": " + hits.length + " Hit" + s + " - " + bit);
    }






const Cover = (detachment) => {

    let targetsWithCover = 0;
    let coverBenefit = false;

    for (let i=0;i<detachment.unitIDs.length;i++) {
        let target = Units[detachment.unitIDs[i]];
        let cover = HexMap[target.hexLabels[0]].cover[target.pc];
        if (target.special.includes("Cameleoline")) {cover = true};
        if (cover === true) {targetsWithCover++};
    }
    if (targetsWithCover >= detachment.unitIDs.length/2) {
        coverBenefit = true;
    }

    return coverBenefit;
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


    const DirectFx = (fxArray) => {

        const CreateFx = (num) => {
            let startLabel = pairs[num - 1].startLabel;
            let endLabel = pairs[num - 1].endLabel;
            let pt1 = HexMap[startLabel].centre;
            let pt2 = HexMap[endLabel].centre;

            let fxType =  findObjs({_type: "custfx", name: fxName})[0];
            if (fxType) {
                if (fxName === "CC") {
                    spawnFx(pt2.x,pt2.y,"pooling-blood");
                } else {
                    spawnFxBetweenPoints(pt1, pt2, fxType.id);
                }
            }
        }

        let fxName = fxArray.fx;
        let pairs = fxArray.pairs;
        pairs = Shuffle(pairs);
        let number = pairs.length;

        const ChainFire = () => {
            if (number > 0) {
                CreateFx(number);
                setTimeout(ChainFire,50);
                number--;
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


















    /**
     * Returns the name of the immediate folder containing the character,
     * or null if the character is at the root level (not in a folder).
     */
    function getCharacterFolderName(characterId) {
        const rawFolderData = Campaign().get('_journalfolder');
        if (!rawFolderData) return null;

        let journalTree;
        try {
            journalTree = JSON.parse(rawFolderData);
        } catch (e) {
            log('Error parsing _journalfolder: ' + e);
            return null;
        }

        function searchNodes(nodes, currentFolderName) {
            for (const node of nodes) {
                // If the node is a string, it is a Character or Handout ID
                if (typeof node === 'string') {
                    if (node === characterId) {
                        return currentFolderName;
                    }
                } 
                // If the node is an object, it is a subfolder: { n: "Folder Name", i: [items...] }
                else if (node && typeof node === 'object' && Array.isArray(node.i)) {
                    const found = searchNodes(node.i, node.n);
                    if (found !== undefined) {
                        return found;
                    }
                }
            }
            return undefined;
        }

        const result = searchNodes(journalTree, null);
        return result === undefined ? null : result;
    }


    const Order = (msg) => {
        if (Phases[state.ID.phaseNumber] !== "Order") {return};
        if (!msg.selected) {return};
        let playerID = msg.playerid;
        let playerObj = findObjs({type: 'player',id: playerID})[0];
        let who = playerObj.get("displayname");
        let id = msg.selected[0]._id;
        let order = msg.content.split(";")[1];
        let unit = Units[id];
        if (!unit) {return};
        let detachment = Detachments[unit.detachmentID];
        let currentOrder = detachment.GetOrder();
        if (currentOrder === "Fall Back") {
            sendChat("","Unable to give Detachment an Order due to Fall Back Condition");
            detachment.currentOrder = "Fall Back";
            return;
        }
        detachment.currentOrder = order;
        detachment.SetOrder("Completed");
        sendChat("System","/w " + who + " " + order + " Given");
    }

    const CheckOrders = (msg) => {
        let Tag = msg.content.split(";");
        let playerID = msg.playerid;
        let playerObj = findObjs({type: 'player',id: playerID})[0];
        let who = playerObj.get("displayname");
        let id = Tag[1];
        let unit = Units[id];

        if (!id || !unit) {
            return;
        };
        let detachment = Detachments[unit.detachmentID];
        let order = detachment.currentOrder || "No Order"
        sendChat("System","/w " + who + " " + order);
    }


    const Move = (msg) => {
        //done in move phase, reveals orders
        if (Phases[state.ID.phaseNumber] !== "Movement") {return};
        if (!msg.selected) {return};
        let id = msg.selected[0]._id;
        let unit = Units[id];
        if (!unit) {return};
        let detachment = Detachments[unit.detachmentID];
        let currentOrder = detachment.currentOrder;
        detachment.SetOrder(currentOrder);
        SetupCard(detachment.name,currentOrder,detachment.faction);
        let fraction = 0;
        if (currentOrder === "First Fire") {
            outputCard.body.push("The Detachment cannot move. Units may turn up to 45 degrees.");
        }
        if (currentOrder === "Advance") {
            fraction = 1;
            outputCard.body.push("The Detachment can move up to their move");
        }
        if (currentOrder === "Charge") {
            fraction = 2;
            outputCard.body.push("The Detachment can move up to 2x their move");
            outputCard.body.push("The Detachment may initiative Close Combat");
        }
        if (currentOrder === "Fall Back") {
            fraction = 2;
            outputCard.body.push("The Detachment can move 2x their move");
            outputCard.body.push("Movement must be away from opposing formations,towards the original Deployment Zone then the closest Table Edge");
        }

        _.each(detachment.unitIDs, unitID => {
            let unit = Units[unitID];
            unit.mp = unit.move * fraction;
        })
        PrintCard();
    }





    const StartOfTurn = () => {
        //reset auras
        _.each(Detachments, detachment => {
            let currentOrder = detachment.GetOrder();
            if (currentOrder !== "Fall Back") {
                detachment.SetOrder("No Order");
            }



        })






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
        
        AddAbility("Order","!Order;?{Order|First Fire|Advance|Charge}",unit.charID);
        AddAbility("Move","!Move",unit.charID);

        //ranged weapons
        let w = 1;
        for (let i=0;i<unit.weapons.length;i++) {
            if (i === unit.ccWeaponNum) {continue};
            let weapon = unit.weapons[i];
            abilityName = w + ": " + weapon.name;
            w++;
            action = "!Ranged;@{selected|token_id};@{target|token_id};" + weapon.name;
            AddAbility(abilityName,action,unit.charID);
        }

        //CC
        action = "!CC";
        AddAbility("0: Close Combat",action,unit.charID);


        //AddAbility("Waypoint","!SetWaypoint",unit.charID);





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






const aStar = (unit,goalHex,currentHex) => {
    RemoveMoveMarkers();
    return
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
            state.ID.moveMarkers.push(newToken.id);
        } 
    }


    const RemoveMoveMarkers = () => {
        let markers = state.ID.moveMarkers;
        _.each(markers,marker => {
            let token = getObj("graphic",marker);
            if (token) {token.remove()};
        })
        state.ID.moveMarkers = [];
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




const CloseCombat = (msg) => {
    if (!msg.selected) {return};
    let startTime = Date.now();

    let id = msg.selected[0]._id;
    let refUnit = Units[id];
    
    let unitHits = {};
    let detachmentIDs = [[],[]];
    let detachmentInfo = {}; //keys are detachmentID, is an array of opp detIDs

    //get all detachments involved in this CC, sort by player
    let toCheck = [id];
    let checked = [];
    while (toCheck.length > 0) {
        let id1 = toCheck.shift();
        let unit = Units[id1];
        checked.push(id1);
        if (detachmentIDs[unit.player].includes(unit.detachmentID) === false) {
            detachmentIDs[unit.player].push(unit.detachmentID);
        }
        let neighbourCubes = HexMap[unit.hexLabels[0]].cube.neighbours();
        _.each(neighbourCubes, cube => {
            let label = cube.label()
            let id2 = HexMap[label].tokenIDs[0];
            if (id2) {
                if (checked.includes(id2) === false && toCheck.includes(id2) === false) {
                    toCheck.push(id2);
                }
                let unit2 = Units[id2];
                if (unit2.player !== unit.player) {
                    if (!detachmentInfo[unit.detachmentID]) {
                        detachmentInfo[unit.detachmentID] = [];
                        _.each(Detachments[unit.detachmentID].unitIDs, unitID => {
                            unitHits[unitID] = [];
                        })
                    }
                    if (detachmentInfo[unit.detachmentID].includes(unit2.detachmentID) === false) {
                        detachmentInfo[unit.detachmentID].push(unit2.detachmentID);
                    }
                }
            }
        })
    } 

    //during attack rolls, can use checked array to see if unit can attack - ie. if not in checked, cant attack

    SetupCard("Close Combat","Attacks",refUnit.faction);

    if (Object.keys(detachmentInfo).length < 2) {
        outputCard.body.push("Detachment not in Close Combat");
        PrintCard();
        return;
    }

    let direction = (refUnit.player === 0) ? 1:-1;
    let start = (refUnit.player === 0) ? 0:1;
    let end = (refUnit.player === 0) ? 1:0;


    for (let p=start;direction === 1? p<=end:p>=end;p+=direction) {

        outputCard.body.push("[B]" + state.ID.factions[p] + "[/b]");

        for (let d=0;d<detachmentIDs[p].length;d++) {
            let detachment = Detachments[detachmentIDs[p][d]];
            let detLeader = Units[detachment.leaderID];
            let oppDetachmentIDs = detachmentInfo[detachment.id];
            let oppIDs = [];
            let oppFearLevel = 0;
            _.each(oppDetachmentIDs, detachmentID => {
                let det = Detachments[detachmentID];
                oppFearLevel = Math.max(oppFearLevel,det.fearLevel);
                _.each(det.unitIDs, unitID => {
                    oppIDs.push(unitID);
                })
            })

            let hitRolls = [];
            let missRolls = [];
            let bonusDice = 0;
            let target = Units[detachment.leaderID].cc;
            let hitTips = "";
            let hitMods = 0;
            if (detachment.GetOrder() === "Fall Back") {
                hitMods += 2;
                hitTips += "<br>Fall Back -2";
            }
            if (detachment.QuerySuppressed() && detachment.GetOrder() !== "Fall Back") {
                hitMods++;
                hitTips += "<br>Suppressed -1";
            }
            let fearLevel = oppFearLevel - detachment.fearLevel;
            if (detLeader.special.includes("Indomitable") && fearLevel > 0) {
                fearLevel = Math.max(0, fearLevel - 1);
                hitTips.push("Indomitable reduces Fear/Terror");
            }
            if (detLeader.special.includes("Robotic") && fearLevel > 0) {
                hitTips.push("Robotic Ignores Fear/Terror");
                fearLevel = 0;
            }
            if (fearLevel > 0) {
                hitMods += fearLevel;
                hitTips += "<br>Fear/Terror -" + fearLevel;
            }

            hitMods = Math.max(-2,Math.min(2,hitMods));

            for (let u=0;u<detachment.unitIDs.length;u++) {
                let unit = Units[detachment.unitIDs[u]];
log(unit.name)
                if (checked.includes(unit.id) === false) {continue};

                //sort oppIDs
                oppIDs.sort((a,b) => {
                    let unitA = Units[a];
                    let unitB = Units[b];
                    if (unitB.rank > unitA.rank) {return -1};
                    if (unitB.rank < unitA.rank) {return 1};
                    if (unit.Distance(unitB) > unit.Distance(unitA)) {return -1};
                    if (unit.Distance(unitB) < unit.Distance(unitA)) {return 1};
                    if (unitHits[unitB.id].length > unitHits[unitA.id].length) {return -1};
                    if (unitHits[unitB.id].length < unitHits[unitA.id].length) {return 1};
                    return 0;
                })

                let dice = unit.cafDice;
                let tsm = unit.cafMod;
                let pos = 0;
log(dice + "/" + tsm)
                while (dice > 0) {
                    let attRoll = randomInteger(10);
                    //let oppUnit = Units[oppIDs[pos]];

                    if (attRoll >= target) {
                        hitRolls.push(attRoll);
                        let wpn = {name: "CC Weapon", tsm: tsm};
                    /*
check hexes surrounding target for no friendly infantry
remove the wpn.tsm change, make arc rear ?

                        if (unit.type === "Infantry" && oppUnit.pc > 1) {
                            if (attRoll === 10) {
                                dice++;
                                bonusDice++;
                            };
                            wpn.tsm--;
                        }
                    */
                        unitHits[oppIDs[pos]].push(wpn);                        
                        pos++;
                    } else {
                        missRolls.push(attRoll);                        
                    }
                    dice--;
                }
            }

            let hitText,missTipText,hitTipText;

            if (hitRolls.length === 0) {
                hitTipText = "None";
                hitText = "No Hits";
            } else {
                hitTipText = hitRolls.sort().reverse().toString();
                let s = hitRolls.length === 1 ? "":"s";
                hitText = hitRolls.length + " hit" + s;
            }

            if (missRolls.length === 0) {
                missTipText = "None";
            } else {
                missTipText = missRolls.sort().reverse().toString();
            }

            let tip = "Hit Rolls: " + hitTipText;
            tip += "<br>Miss Rolls: " + missTipText;
            tip += "<br>Target: " + target + "+";
            tip += hitTips;
            if (bonusDice > 0) {
                tip += "<br>Infantry Bonus +" + bonusDice + " Attacks";
            }

            tip = '[' + detachment.name + '](#" class="showtip" title="' + tip + ')'
            outputCard.body.push(tip + " gets " + hitText);
        }

        outputCard.body.push("[hr]")
    }

    PrintCard();

    //unitHits will be an array of all units with hits on them to do saves etc
    //will need to run through detachments again, check if any of those units hit, etc
    log(unitHits)

    SetupCard("Close Combat","Damage",refUnit.faction);

    for (let p=start;direction === 1? p<=end:p>=end;p+=direction) {
        outputCard.body.push("[B]" + state.ID.factions[p] + "[/b]");

        for (let d=0;d<detachmentIDs[p].length;d++) {
            let detachment = Detachments[detachmentIDs[p][d]];
            for (let u=0;u<detachment.unitIDs.length;u++) {
                let unit = Units[detachment.unitIDs[u]];
                let hitInfo = unitHits[unit.id];
                



            }



        }

    }



    PrintCard();


    let elapsed = Date.now()-startTime;
    log("CC Resolved in " + elapsed/1000 + " seconds");
}






    const changeGraphic = (tok,prev) => {
        let unit = Units[tok.id];
        let newLabel = new Point(tok.get("left"),tok.get("top")).toCube().label();
        let prevLabel = new Point(prev.left,prev.top).toCube().label();
        if (unit && newLabel !== prevLabel) {
            let result = newLabel;

        /*
            if (state.ID.turn > 0) {
                result = aStar(unit,HexMap[newLabel],HexMap[prevLabel]);
            }
        */
            MoveHex(result,unit);
        }
        if ((tok.get("height") !== prev.height || tok.get("width") !== prev.width) && state.ID.turn !== 0) {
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
                log(state.ID);
                log("Detachments");
                log(Detachments);
                log("Formations");
                log(Formations);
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
            case '!UnitInfo':
                UnitInfo(msg);
                break;
            case '!CreateFormation':
                CreateFormation(msg);
                break;
            case '!GroupLOS':
                GroupLOS(msg);
                break;
            case '!SetPhase':
                SetPhase(msg);
                break;
            case '!Order':
                Order(msg);
                break;
            case '!CheckOrders':
                CheckOrders(msg);
                break;

            case '!NextPhase':
                NextPhase();
                break;
            case '!InitiativeRoll':
                InitiativeRoll(msg);
                break;
            case '!Move':
                Move(msg);
                break;

            case '!Ranged':
                Ranged(msg);
                break;

            case '!CC':
                CloseCombat(msg);
                break;
            
           
            case '!Load':
                Load(msg);
                break;
            case '!Unload':
                Unload(msg);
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
        log("===> Imperious Dominatus <===");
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


