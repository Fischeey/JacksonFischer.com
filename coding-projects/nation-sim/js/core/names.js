// js/names.js

// Large procedural name generation lists and generator logic for nations and provinces.

const COUNTRY_PREFIXES = [
    "Ael", "Ald", "Am", "Ar", "As", "Av", "Bael", "Bal", "Bar", "Bel", 
    "Ber", "Cal", "Cam", "Car", "Cel", "Cil", "Cor", "Dal", "Dan", "Dar", 
    "Del", "Dor", "Dra", "Dun", "Eal", "Ed", "El", "Em", "En", "Erl", 
    "Esh", "Ev", "Fael", "Fal", "Fen", "Fian", "Fion", "Gal", "Gar", "Gel", 
    "Gile", "Glin", "Gor", "Gow", "Hel", "Her", "Hial", "Hild", "Hov", "Hyl", 
    "Iar", "Id", "Il", "In", "Ior", "Is", "Iv", "Kael", "Kal", "Kan", 
    "Kel", "Ken", "Ker", "Khor", "Kian", "Kild", "Kith", "Kor", "Kran", "Kyl", 
    "Lael", "Lal", "Lar", "Lau", "Lav", "Len", "Leth", "Lin", "Lor", "Loth", 
    "Lyan", "Lys", "Mael", "Mal", "Mar", "Mel", "Mer", "Mid", "Mor", "Moth", 
    "Myr", "Nael", "Nar", "Nel", "Ner", "Nian", "Nid", "Nol", "Nor", "Nyth", 
    "Oal", "Od", "Ol", "Om", "Or", "Os", "Oth", "Ouv", "Oyl", "Pael", 
    "Pal", "Pen", "Per", "Pha", "Phar", "Phel", "Pol", "Por", "Pry", "Pyth", 
    "Rael", "Ral", "Ran", "Rar", "Rel", "Ren", "Rer", "Rin", "Ror", "Roth", 
    "Ryn", "Sael", "Sal", "San", "Sar", "Sel", "Sen", "Ser", "Sil", "Sion", 
    "Siv", "Sol", "Sor", "Soth", "Syl", "Tael", "Tal", "Tan", "Tar", "Tel", 
    "Tem", "Ten", "Ter", "Thal", "Thar", "Thel", "Ther", "Thil", "Thir", "Thor", 
    "Thra", "Thry", "Thur", "Til", "Tir", "Tol", "Tor", "Toth", "Trel", "Try", 
    "Tyl", "Ual", "Uar", "Uel", "Uen", "Uer", "Uil", "Uir", "Uis", "Uith", 
    "Ul", "Ull", "Un", "Uor", "Uos", "Uoth", "Ura", "Ure", "Uri", "Uro", 
    "Ury", "Usa", "Use", "Usi", "Uso", "Usy", "Vael", "Val", "Var", "Vel", 
    "Ven", "Ver", "Vian", "Vier", "Vig", "Vil", "Vin", "Vior", "Vith", "Vla", 
    "Vle", "Vli", "Vlo", "Vly", "Vor", "Voth", "Vra", "Vre", "Vri", "Vro", 
    "Vry", "Vyl", "Xael", "Xal", "Xar", "Xel", "Xen", "Xer", "Xil", "Xir", 
    "Xol", "Xor", "Xoth", "Xyl", "Yael", "Yal", "Yan", "Yar", "Yel", "Yen", 
    "Yer", "Yil", "Yir", "Yol", "Yor", "Yoth", "Yyl", "Zael", "Zal", "Zan", 
    "Zar", "Zel", "Zen", "Zer", "Zil", "Zir", "Zol", "Zor", "Zoth", "Zyl"
];

const COUNTRY_SUFFIXES = [
    "a", "ia", "ea", "a ea", "aria", "oria", "ania", "enia", "inia", "onía",
    "unía", "atria", "etria", "itria", "andra", "endra", "indria", "andra", "os", "as",
    "is", "es", "us", "ius", "eus", "ays", "eys", "oys", "ian", "ean",
    "ion", "iun", "orum", "arim", "erim", "irim", "orim", "urim", "ath", "eth",
    "ith", "oth", "uth", "asht", "esht", "isht", "osht", "usht", "or", "ar",
    "er", "ir", "ur", "and", "end", "ind", "ond", "und", "ane", "ene",
    "ine", "one", "une", "ahl", "ehl", "ihl", "ohl", "uhl", "ark", "erk",
    "irk", "ork", "urk", "ast", "est", "ist", "ost", "ust", "alt", "elt",
    "ilt", "olt", "ult", "ax", "ex", "ix", "ox", "ux", "ance", "ence",
    "ince", "once", "unce", "ia", "empire", "realm", "dominion", "confederacy", "kingdom", "reach"
];

const PROVINCE_PREFIXES = [
    "Alto", "Bajo", "Nord", "Sud", "East", "West", "Grand", "Petit", "Nova", "Vieux",
    "Aet", "Ak", "Al", "Am", "An", "Ap", "Ar", "As", "At", "Av",
    "Az", "Bal", "Ban", "Bar", "Bas", "Baz", "Bel", "Ben", "Ber", "Bes",
    "Bez", "Cal", "Can", "Car", "Cas", "Cat", "Cav", "Caz", "Cel", "Cen",
    "Cer", "Ces", "Cez", "Dal", "Dan", "Dar", "Das", "Daz", "Del", "Den",
    "Der", "Des", "Dez", "Eal", "Ean", "Ear", "Eas", "Eaz", "El", "Em",
    "En", "Ep", "Er", "Es", "Et", "Ev", "Ex", "Ez", "Fal", "Fan",
    "Far", "Fas", "Faz", "Fel", "Fen", "Fer", "Fes", "Fez", "Gal", "Gan",
    "Gar", "Gas", "Gaz", "Gel", "Gen", "Ger", "Ges", "Gez", "Hal", "Han",
    "Har", "Has", "Haz", "Hel", "Hen", "Her", "Hes", "Hez", "Kal", "Kan",
    "Kar", "Kas", "Kaz", "Kel", "Ken", "Ker", "Kes", "Kez", "Lal", "Lan",
    "Lar", "Las", "Laz", "Lel", "Len", "Ler", "Les", "Lez", "Mal", "Man",
    "Mar", "Mas", "Maz", "Mel", "Men", "Mer", "Mes", "Mez", "Nal", "Nan",
    "Nar", "Nas", "Naz", "Nel", "Nen", "Ner", "Nes", "Nez", "Pal", "Pan",
    "Par", "Pas", "Paz", "Pel", "Pen", "Per", "Pes", "Pez", "Ral", "Ran",
    "Rar", "Ras", "Raz", "Rel", "Ren", "Rer", "Res", "Rez", "Sal", "San",
    "Sar", "Sas", "Saz", "Sel", "Sen", "Ser", "Ses", "Sez", "Tal", "Tan",
    "Tar", "Tas", "Taz", "Tel", "Ten", "Ter", "Tes", "Tez", "Val", "Van",
    "Var", "Vas", "Vaz", "Vel", "Ven", "Ver", "Ves", "Vez", "Zal", "Zan",
    "Zar", "Zas", "Zaz", "Zel", "Zen", "Zer", "Zes", "Zez"
];

const PROVINCE_SUFFIXES = [
    "vale", "reach", "shire", "march", "field", "wood", "forest", "hills", "peaks", "mount",
    "basin", "valley", "glen", "bay", "coast", "shore", "reach", "gate", "watch", "hold",
    "fort", "port", "haven", "ford", "bridge", "cross", "meet", "junction", "pass", "gap",
    "land", "realm", "domain", "province", "district", "canton", "sector", "zone", "territory", "state",
    "vile", "garde", "mont", "bourg", "ville", "cité", "stan", "grad", "burg", "heim",
    "dorf", "ton", "ham", "wick", "worth", "stow", "fold", "lea", "moor", "fen"
];

// Shuffle helper for randomness without repeats
function shuffleArray(array) {
    let arr = [...array];
    for (let i = arr.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

let shuffledCountryNames = [];
let shuffledProvinceNames = [];

export function initNameGenerator() {
    let countryPool = [];
    // Generate hundreds of unique country combinations
    for (let p of COUNTRY_PREFIXES) {
        for (let s of COUNTRY_SUFFIXES) {
            let name = p + s;
            // Capitalize nicely
            name = name.charAt(0).toUpperCase() + name.slice(1).toLowerCase();
            countryPool.push(name);
        }
    }

    let provincePool = [];
    // Generate hundreds of unique province combinations
    for (let p of PROVINCE_PREFIXES) {
        for (let s of PROVINCE_SUFFIXES) {
            let name = p + " " + s;
            name = name.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
            provincePool.push(name);
        }
    }

    // Add standalone variations to ensure enormous variety
    COUNTRY_PREFIXES.forEach(p => {
        let name = p.charAt(0).toUpperCase() + p.slice(1).toLowerCase();
        countryPool.push(name);
    });

    PROVINCE_PREFIXES.forEach(p => {
        let name = p.charAt(0).toUpperCase() + p.slice(1).toLowerCase();
        provincePool.push(name);
    });

    shuffledCountryNames = shuffleArray(countryPool);
    shuffledProvinceNames = shuffleArray(provincePool);
}

export function getUniqueCountryName(index) {
    if (shuffledCountryNames.length === 0) {
        initNameGenerator();
    }
    return shuffledCountryNames[index % shuffledCountryNames.length] || `Nation ${index + 1}`;
}

export function getUniqueProvinceName(nationIndex, provinceIndex) {
    if (shuffledProvinceNames.length === 0) {
        initNameGenerator();
    }
    let globalIndex = nationIndex * 50 + provinceIndex;
    return shuffledProvinceNames[globalIndex % shuffledProvinceNames.length] || `Province ${provinceIndex + 1}`;
}
