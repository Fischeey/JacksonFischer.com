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
    window.open("http://jacksonfischer.com","_self");
}
function codingprojects() {
    window.open("http://jacksonfischer.com/coding-projects/index-codeproj.html","_self");
}
function ficlio() {
    window.open("http://jacksonfischer.com/coding-projects/ficlio/index-ficlio.html","_self");
}
function design() {
    window.open("http://jacksonfischer.com/3dDesign/index-design.html","_self");
}

function woodworking() {
    window.open("http://jacksonfischer.com/woodworking/index-wood.html","_self");
}
function resume() {
    window.open("http://jacksonfischer.com/resume/index-resume.html","_self");
}
function nationsim() {
    window.open("http://jacksonfischer.com/coding-projects/nation-sim/index-nationsim.html","_self");
}
// function secret() {
//     window.open("http://x.jacksonfischer.com","_self");
// }

// function toString(letters) {
//     str = "";
//     letters.forEach(char => {
//         str += char;
//     });
//     return str;
// }
// let randomLet = true
// let letters = ["a","a","a","a","a","a","a","a"]
// let abc = ["a","b","c","d","e","f","g","h","i","j","k","l","m","n","o","p","q","r","s","t","u","v","w","x","y","z",]
// function x() {
//     for (let i = 0; i < 8; i++) {
//         curLet = 0;
//         curLet = Math.floor(Math.random() * 8);
//         letters[curLet] = abc[Math.floor(Math.random() * 26)]
//         document.getElementById("Page-Select4").innerHTML = toString(letters);
//     }
//     window.setTimeout(x, 30);
//   }
