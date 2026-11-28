
//fp will be MW or AP3+/AT3+ or just an AP3+ or similar
//alter if priority chosen and has both AP and AT
if (priority === "All") {
    


} else {
    if (priority === "Infantry" && fp.includes("/")) {
        fp = fp.split("/");
        fp = fp.find(e => e.includes("AP"));
    }
    if (priority === "Armour" && fp.includes("/")) {
        fp = fp.split("/");
        fp = fp.find(e => e.includes("AT"));
    }
}
