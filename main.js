let down = false;
function MenuDropdown() {
    console.log("menu dropdown")
    if(down){
        console.log("hidden")
        document.getElementById("MenuDropdown").style.marginTop = "-310px";
       // document.getElementById("MenuDropdown").style.visibility = "hidden";
        down = false;
    } else {
        console.log("visible")
        document.getElementById("MenuDropdown").style.marginTop = "0px";
        // document.getElementById("MenuDropdown").style.visibility = "visible";
        down = true;
    }
}


function home() {
    window.open("/index.html", "_self");
}
function codingprojects() {
    window.open("/coding-projects/index-codeproj.html", "_self");
}
function ficlio() {
    window.open("/coding-projects/ficlio/index-ficlio.html", "_self");
}
function design() {
    window.open("/3dDesign/index-design.html", "_self");
}
function woodworking() {
    window.open("/woodworking/index-wood.html", "_self");
}
function resume() {
    window.open("/resume/index-resume.html", "_self");
}
function nationsim() {
    window.open("/coding-projects/nation-sim/index-nationsim.html", "_self");
}
function curler() {
    window.open("/coding-projects/curler/index-curler.html", "_self");
}
function drone() {
    window.open("/coding-projects/drone-sim/index-drone.html", "_self");
}
