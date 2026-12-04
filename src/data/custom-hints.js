/*
 * Hand-picked hints for the series that come up most on stage.
 *
 * Every other anime gets its three most relevant characters as hints
 * (src/lib/hints.js). Curated entries exist to add variety — signature
 * objects and features — and must meet the same bar:
 *   - `text`  Dutch, short, and clearly drawable in 60 seconds.
 *   - `query` English image search that names the show ("One Piece Luffy
 *             straw hat"). It powers the "Meer referenties" link.
 *   - `image` the AniList portrait of the character the hint belongs to, so
 *             the reference picture actually shows what is meant. `file` is
 *             relative to the AniList character image base (see
 *             CHARACTER_IMAGE_BASE in src/lib/hints.js).
 *     OR
 *   - `icon`  a lucide icon name (registered in HintIcon.jsx): a clean line
 *             drawing of the object — "draw it like this".
 *
 * `also` lists MAL ids of sequels/films that share the hints, so "Attack on
 * Titan Final Season" from the search results gets the same three.
 *
 * To add a series: add an entry below (icon hints are quickest), run
 * `npm test` (it validates every entry) and commit. Only add objects you are
 * sure appear in the show — a wrong hint costs the drawer the round.
 */

/**
 * @typedef {object} CuratedHint
 * @property {string} text
 * @property {string} query
 * @property {{ name: string, file: string }} [image]
 * @property {string} [icon]
 */

/**
 * @typedef {object} CuratedSeries
 * @property {number} mal_id       MyAnimeList id (stable key).
 * @property {string} title        For humans reading this file.
 * @property {string} searchName   How the show is named in every query.
 * @property {number[]} [also]     Sequels/films that share these hints.
 * @property {[CuratedHint, CuratedHint, CuratedHint]} hints
 */

const NARUTO = { name: "Naruto Uzumaki", file: "b17-phjcWCkRuIhu.png" };
const GOKU = { name: "Goku", file: "246-wsRRr6z1kii8.png" };
const ICHIGO = { name: "Ichigo Kurosaki", file: "b5-a7bkJgjhhigE.png" };
const JINWOO = { name: "Sung Jinwoo", file: "b129928-BCEjVaP0AQSw.png" };

/** Object hint drawn as an icon. */
const thing = (text, query, icon) => ({ text, query, icon });

/** @type {CuratedSeries[]} */
export const CUSTOM_HINTS = [
    {
        mal_id: 20,
        title: "Naruto",
        also: [1735],
        searchName: "Naruto",
        hints: [
            { text: "Naruto's oranje jumpsuit", query: "Naruto Uzumaki orange jumpsuit", image: NARUTO },
            { text: "Hoofdband met het Konoha-blad", query: "Naruto Konoha leaf headband", image: NARUTO },
            {
                text: "Kakashi's masker",
                query: "Naruto Kakashi Hatake mask",
                image: { name: "Kakashi Hatake", file: "b85-mkVBh2yjxjmx.png" },
            },
        ],
    },
    {
        mal_id: 21,
        title: "One Piece",
        searchName: "One Piece",
        hints: [
            {
                text: "Luffy's strohoed",
                query: "One Piece Luffy straw hat",
                image: { name: "Monkey D. Luffy", file: "b40-MNypXsxSRb1R.png" },
            },
            {
                text: "Zoro met drie zwaarden",
                query: "One Piece Zoro three swords",
                image: { name: "Roronoa Zoro", file: "b62-S7oAeA9WInjV.png" },
            },
            {
                text: "Chopper, het rendier met de roze hoed",
                query: "One Piece Chopper pink hat",
                image: { name: "Tony Tony Chopper", file: "b309-H64NhbJ2ywIQ.jpg" },
            },
        ],
    },
    {
        mal_id: 1535,
        title: "Death Note",
        searchName: "Death Note",
        hints: [
            {
                text: "Het zwarte Death Note-schrift",
                query: "Death Note notebook",
                image: { name: "Light Yagami", file: "b80-26EhwSsSqQ50.png" },
            },
            {
                text: "Ryuk die een appel eet",
                query: "Death Note Ryuk apple",
                image: { name: "Ryuk", file: "b75-IkEpzO21LgFy.jpg" },
            },
            {
                text: "L, gehurkt op een stoel",
                query: "Death Note L crouching on chair",
                image: { name: "L Lawliet", file: "b71-1W4panC53vfs.png" },
            },
        ],
    },
    {
        mal_id: 813,
        title: "Dragon Ball Z",
        searchName: "Dragon Ball Z",
        hints: [
            { text: "Goku's stekelhaar", query: "Dragon Ball Z Goku spiky hair", image: GOKU },
            {
                text: "Vegeta's scouter",
                query: "Dragon Ball Z Vegeta scouter",
                image: { name: "Vegeta", file: "b913-NIFkKazWM8VO.png" },
            },
            {
                text: "Piccolo met zijn antennes",
                query: "Dragon Ball Z Piccolo",
                image: { name: "Piccolo", file: "b914-KuS8AWjqBrqa.jpg" },
            },
        ],
    },
    {
        mal_id: 5114,
        title: "Fullmetal Alchemist: Brotherhood",
        searchName: "Fullmetal Alchemist",
        hints: [
            {
                text: "Edward's metalen arm",
                query: "Fullmetal Alchemist Edward Elric automail arm",
                image: { name: "Edward Elric", file: "b11-TA5Nuk7EDUZG.jpg" },
            },
            {
                text: "Alphonse, het lege harnas",
                query: "Fullmetal Alchemist Alphonse Elric armor",
                image: { name: "Alphonse Elric", file: "b12-tCKu8yK5kFL5.jpg" },
            },
            {
                text: "Roy Mustang's vuurhandschoen",
                query: "Fullmetal Alchemist Roy Mustang glove",
                image: { name: "Roy Mustang", file: "b68-moBLY2WO2am3.png" },
            },
        ],
    },
    {
        mal_id: 269,
        title: "Bleach",
        searchName: "Bleach",
        hints: [
            { text: "Ichigo's enorme zwaard", query: "Bleach Ichigo Zangetsu sword", image: ICHIGO },
            { text: "Ichigo's Hollow-masker", query: "Bleach Ichigo hollow mask", image: ICHIGO },
            {
                text: "Rukia in zwarte Shinigami-kimono",
                query: "Bleach Rukia Kuchiki shinigami",
                image: { name: "Rukia Kuchiki", file: "b6-25WoBeWMZXBc.png" },
            },
        ],
    },
    {
        mal_id: 11061,
        title: "Hunter x Hunter",
        searchName: "Hunter x Hunter",
        hints: [
            {
                text: "Gon's hengel",
                query: "Hunter x Hunter Gon fishing rod",
                image: { name: "Gon Freecss", file: "b30-lyFExKyDhefc.jpg" },
            },
            {
                text: "Killua's witte stekelhaar",
                query: "Hunter x Hunter Killua Zoldyck",
                image: { name: "Killua Zoldyck", file: "b27-Z5O02kQUydpT.jpg" },
            },
            {
                text: "Kurapika's kettingen",
                query: "Hunter x Hunter Kurapika chains",
                image: { name: "Kurapika", file: "b28-ivA7UGnfE40a.png" },
            },
        ],
    },
    {
        mal_id: 16498,
        title: "Attack on Titan",
        also: [25777, 35760, 38524, 40028, 48583],
        searchName: "Attack on Titan",
        hints: [
            {
                text: "3D-manoeuvreuitrusting",
                query: "Attack on Titan ODM gear",
                image: { name: "Levi", file: "b45627-CR68RyZmddGG.png" },
            },
            {
                text: "Mikasa's rode sjaal",
                query: "Attack on Titan Mikasa red scarf",
                image: { name: "Mikasa Ackerman", file: "b40881-F3gr1PkreDvj.png" },
            },
            {
                text: "Embleem met de Vleugels der Vrijheid",
                query: "Attack on Titan Wings of Freedom emblem",
                image: { name: "Eren Yeager", file: "b40882-dsj7IP943WFF.jpg" },
            },
        ],
    },
    {
        mal_id: 31964,
        title: "My Hero Academia",
        also: [33486, 36456],
        searchName: "My Hero Academia",
        hints: [
            {
                text: "All Might's twee haarlokken",
                query: "My Hero Academia All Might",
                image: { name: "All Might", file: "b89224-K6KEuQAuYKzq.jpg" },
            },
            {
                text: "Deku's groene krullen",
                query: "My Hero Academia Deku Izuku Midoriya",
                image: { name: "Izuku Midoriya", file: "b89028-8w1I9o1ISHMg.png" },
            },
            {
                text: "Todoroki: half wit, half rood haar",
                query: "My Hero Academia Shoto Todoroki",
                image: { name: "Shouto Todoroki", file: "b89220-KNBwaVFAR8FD.png" },
            },
        ],
    },
    {
        mal_id: 38000,
        title: "Demon Slayer",
        also: [40456, 47778],
        searchName: "Demon Slayer",
        hints: [
            {
                text: "Tanjiro's geblokte haori",
                query: "Demon Slayer Tanjiro checkered haori",
                image: { name: "Tanjiro Kamado", file: "b126071-BTNEc1nRIv68.png" },
            },
            {
                text: "Nezuko's bamboe mondstuk",
                query: "Demon Slayer Nezuko bamboo muzzle",
                image: { name: "Nezuko Kamado", file: "b127518-NRlq1CQ1v1ro.png" },
            },
            {
                text: "Inosuke's zwijnenkop",
                query: "Demon Slayer Inosuke boar mask",
                image: { name: "Inosuke Hashibira", file: "n129130-SJC0Kn1DU39E.jpg" },
            },
        ],
    },
    {
        mal_id: 40748,
        title: "Jujutsu Kaisen",
        also: [48561, 51009],
        searchName: "Jujutsu Kaisen",
        hints: [
            {
                text: "Gojo's blinddoek",
                query: "Jujutsu Kaisen Satoru Gojo blindfold",
                image: { name: "Satoru Gojo", file: "b127691-9zqh1xpIubn7.png" },
            },
            {
                text: "Sukuna's tekens op het gezicht",
                query: "Jujutsu Kaisen Sukuna face markings",
                image: { name: "Ryomen Sukuna", file: "b133701-rCQuDpHr3UZL.png" },
            },
            {
                text: "Itadori's roze stekelhaar",
                query: "Jujutsu Kaisen Yuji Itadori",
                image: { name: "Yuji Itadori", file: "b127212-FVm2tD0erQ5B.png" },
            },
        ],
    },
    {
        mal_id: 44511,
        title: "Chainsaw Man",
        searchName: "Chainsaw Man",
        hints: [
            {
                text: "Pochita, het kettingzaag-hondje",
                query: "Chainsaw Man Pochita",
                image: { name: "Pochita", file: "b170266-bBXPkNJnd3mg.png" },
            },
            {
                text: "Power's rode hoorns",
                query: "Chainsaw Man Power horns",
                image: { name: "Power", file: "b137079-6yLEUYR3bmpr.png" },
            },
            {
                text: "Makima's ringvormige ogen",
                query: "Chainsaw Man Makima eyes",
                image: { name: "Makima", file: "b137080-UHcynYNjb5ZU.png" },
            },
        ],
    },
    {
        mal_id: 50265,
        title: "Spy x Family",
        also: [50602],
        searchName: "Spy x Family",
        hints: [
            {
                text: "Anya's haarhoorntjes",
                query: "Spy x Family Anya Forger hair",
                image: { name: "Anya Forger", file: "b138100-4Li0tWRCa5bQ.png" },
            },
            {
                text: "Loid Forger in pak",
                query: "Spy x Family Loid Forger",
                image: { name: "Loid Forger", file: "b138101-7NCB0Md8zA6G.png" },
            },
            {
                text: "Yor als Thorn Princess",
                query: "Spy x Family Yor Forger Thorn Princess",
                image: { name: "Yor Forger", file: "b138102-ZOAu9jI2d5ke.png" },
            },
        ],
    },
    {
        mal_id: 52991,
        title: "Frieren: Beyond Journey's End",
        searchName: "Frieren",
        hints: [
            {
                text: "Frieren's spitse elfenoren",
                query: "Frieren elf ears",
                image: { name: "Frieren", file: "b176754-PCnpqIOkjhFk.png" },
            },
            {
                text: "Fern's lange paarse haar",
                query: "Frieren Fern",
                image: { name: "Fern", file: "b183965-uGFohBjlFoTp.png" },
            },
            {
                text: "Himmel de held",
                query: "Frieren Himmel the hero",
                image: { name: "Himmel", file: "b184311-wQFySqYXEqf1.png" },
            },
        ],
    },
    {
        mal_id: 52299,
        title: "Solo Leveling",
        searchName: "Solo Leveling",
        hints: [
            { text: "Jinwoo's twee dolken", query: "Solo Leveling Sung Jinwoo daggers", image: JINWOO },
            { text: "Het blauwe systeemvenster", query: "Solo Leveling system window", image: JINWOO },
            {
                text: "Cha Hae-In met haar zwaard",
                query: "Solo Leveling Cha Hae-In",
                image: { name: "Cha Hae-In", file: "b138789-AhE8m0LWjE7E.png" },
            },
        ],
    },
    {
        mal_id: 30276,
        title: "One-Punch Man",
        searchName: "One Punch Man",
        hints: [
            thing("Een gebalde vuist", "One Punch Man Saitama punch", "HandFist"),
            thing("Saitama's kale hoofd", "One Punch Man Saitama bald", "Smile"),
            thing("Een boodschappentas", "One Punch Man Saitama grocery bag", "ShoppingBag"),
        ],
    },
    {
        mal_id: 22319,
        title: "Tokyo Ghoul",
        searchName: "Tokyo Ghoul",
        hints: [
            thing("Kaneki's masker met ritssluiting", "Tokyo Ghoul Kaneki mask", "VenetianMask"),
            thing("Een rood ghoul-oog", "Tokyo Ghoul kakugan eye", "Eye"),
            thing("Een kop koffie (café Anteiku)", "Tokyo Ghoul Anteiku coffee", "Coffee"),
        ],
    },
    {
        mal_id: 28851,
        title: "A Silent Voice",
        searchName: "A Silent Voice",
        hints: [
            thing("Een notitieboekje", "A Silent Voice Shoko notebook", "BookOpen"),
            thing("Een hoorapparaat", "A Silent Voice hearing aid", "Ear"),
            thing("Karpers onder een brug", "A Silent Voice bridge koi fish", "Fish"),
        ],
    },
    {
        mal_id: 11757,
        title: "Sword Art Online",
        searchName: "Sword Art Online",
        hints: [
            thing("Kirito's twee zwaarden", "Sword Art Online Kirito dual swords", "Swords"),
            thing("Een VR-helm (NerveGear)", "Sword Art Online NerveGear", "Glasses"),
            thing("Een zwevend kasteel (Aincrad)", "Sword Art Online Aincrad castle", "Castle"),
        ],
    },
    {
        mal_id: 32281,
        title: "Your Name.",
        searchName: "Your Name",
        hints: [
            thing("Een komeet met een staart", "Your Name comet", "Star"),
            thing("Een rood gevlochten koordje", "Your Name red braided cord", "Ribbon"),
            thing("Een naam geschreven op een hand", "Your Name writing on hand", "Hand"),
        ],
    },
    {
        mal_id: 37779,
        title: "The Promised Neverland",
        searchName: "Promised Neverland",
        hints: [
            thing("Een nummer getatoeëerd in de nek", "Promised Neverland neck number", "Hash"),
            thing("Een hoge muur", "Promised Neverland wall", "BrickWall"),
            thing("Het weeshuis", "Promised Neverland Grace Field House", "House"),
        ],
    },
    {
        mal_id: 32182,
        title: "Mob Psycho 100",
        searchName: "Mob Psycho 100",
        hints: [
            thing("Dimple, het groene spookje", "Mob Psycho 100 Dimple", "Ghost"),
            thing("Een teller die naar 100% loopt", "Mob Psycho 100 percent", "Gauge"),
            thing("Mob's bloempotkapsel", "Mob Psycho 100 Mob haircut", "Smile"),
        ],
    },
    {
        mal_id: 31240,
        title: "Re:Zero",
        searchName: "Re Zero",
        hints: [
            thing("Puck, het katachtige geestje", "Re Zero Puck", "Cat"),
            thing("Een appel", "Re Zero Subaru apple", "Apple"),
            thing("Rem's kogel aan een ketting", "Re Zero Rem morning star", "Link"),
        ],
    },
    {
        mal_id: 24833,
        title: "Assassination Classroom",
        searchName: "Assassination Classroom",
        hints: [
            thing("Koro-sensei's grote smiley-gezicht", "Assassination Classroom Koro sensei", "Smile"),
            thing("Een halve maan", "Assassination Classroom crescent moon", "Moon"),
            thing("Een schoolbord", "Assassination Classroom class 3-E", "Presentation"),
        ],
    },
    {
        mal_id: 23273,
        title: "Your Lie in April",
        searchName: "Your Lie in April",
        hints: [
            thing("Een piano", "Your Lie in April piano", "Piano"),
            thing("Kersenbloesems", "Your Lie in April cherry blossoms", "Flower2"),
            thing("Een viool", "Your Lie in April Kaori violin", "Music"),
        ],
    },
    {
        mal_id: 31043,
        title: "ERASED",
        searchName: "Erased",
        hints: [
            thing("Een besneeuwd dorp", "Erased anime snow", "Snowflake"),
            thing("Een zandloper (terug in de tijd)", "Erased Revival time", "Hourglass"),
            thing("Een pizzabezorgscooter", "Erased Satoru pizza delivery", "Motorbike"),
        ],
    },
    {
        mal_id: 9253,
        title: "Steins;Gate",
        searchName: "Steins Gate",
        hints: [
            thing("Een magnetron", "Steins Gate phone microwave", "Microwave"),
            thing("Een groene gel-banaan", "Steins Gate gel banana", "Banana"),
            thing("Een reageerbuis", "Steins Gate future gadget lab", "FlaskConical"),
        ],
    },
    {
        mal_id: 34572,
        title: "Black Clover",
        searchName: "Black Clover",
        hints: [
            thing("Een toverboek (grimoire)", "Black Clover grimoire", "BookOpen"),
            thing("Een klavertje vijf", "Black Clover five leaf clover", "Clover"),
            thing("Asta's grote zwarte zwaard", "Black Clover Asta sword", "Sword"),
        ],
    },
    {
        mal_id: 20583,
        title: "Haikyu!!",
        searchName: "Haikyuu",
        hints: [
            thing("Een volleybal", "Haikyuu volleyball", "Volleyball"),
            thing("Een kraai", "Haikyuu Karasuno crow", "Bird"),
            thing("Een volleybalnet", "Haikyuu volleyball net", "Grid3x3"),
        ],
    },
    {
        mal_id: 37450,
        title: "Rascal Does Not Dream of Bunny Girl Senpai",
        searchName: "Bunny Girl Senpai",
        hints: [
            thing("Konijnenoortjes", "Bunny Girl Senpai bunny ears", "Rabbit"),
            thing("Een treintje langs de zee", "Bunny Girl Senpai Enoden train", "TrainFront"),
            thing("Golven aan het strand", "Bunny Girl Senpai beach", "Waves"),
        ],
    },
    {
        mal_id: 38691,
        title: "Dr. Stone",
        searchName: "Dr Stone",
        hints: [
            thing("Een stenen standbeeld", "Dr Stone petrified statue", "PersonStanding"),
            thing("Een reageerbuis", "Dr Stone Senku science", "FlaskConical"),
            thing("Een gloeilamp", "Dr Stone light bulb", "Lightbulb"),
        ],
    },
    {
        mal_id: 37521,
        title: "Vinland Saga",
        searchName: "Vinland Saga",
        hints: [
            thing("Een vikingschip", "Vinland Saga viking ship", "Sailboat"),
            thing("Thorfinn's twee dolken", "Vinland Saga Thorfinn daggers", "Swords"),
            thing("Een korenveld", "Vinland Saga farm wheat", "Wheat"),
        ],
    },
    {
        mal_id: 33352,
        title: "Violet Evergarden",
        searchName: "Violet Evergarden",
        hints: [
            thing("Een typemachine", "Violet Evergarden typewriter", "Keyboard"),
            thing("Een brief in een envelop", "Violet Evergarden letter", "Mail"),
            thing("Een groene broche", "Violet Evergarden emerald brooch", "Gem"),
        ],
    },
    {
        mal_id: 4224,
        title: "Toradora!",
        searchName: "Toradora",
        hints: [
            thing("Taiga's houten zwaard", "Toradora Taiga wooden sword", "Sword"),
            thing("Een bento-lunchbox", "Toradora Ryuuji bento", "UtensilsCrossed"),
            thing("Een kerstboom", "Toradora Christmas", "TreePine"),
        ],
    },
    {
        mal_id: 20507,
        title: "Noragami",
        searchName: "Noragami",
        hints: [
            thing("Een munt van 5 yen", "Noragami five yen coin", "Coins"),
            thing("Yato's trainingspak", "Noragami Yato tracksuit", "Shirt"),
            thing("Een telefoonnummer op een muur", "Noragami Yato phone number graffiti", "Phone"),
        ],
    },
    {
        mal_id: 1575,
        title: "Code Geass",
        searchName: "Code Geass",
        hints: [
            thing("Het rode Geass-teken in een oog", "Code Geass geass eye", "Eye"),
            thing("Zero's zwarte masker", "Code Geass Zero mask", "VenetianMask"),
            thing("Een schaakstuk (de koning)", "Code Geass Lelouch chess king", "Crown"),
        ],
    },
    {
        mal_id: 35849,
        title: "Darling in the Franxx",
        searchName: "Darling in the Franxx",
        hints: [
            thing("Zero Two's rode hoorntjes", "Darling in the Franxx Zero Two horns", "Triangle"),
            thing("Een lolly", "Darling in the Franxx Zero Two candy", "Candy"),
            thing("Een gigantische robot", "Darling in the Franxx Strelizia", "Bot"),
        ],
    },
    {
        mal_id: 30,
        title: "Neon Genesis Evangelion",
        searchName: "Evangelion",
        hints: [
            thing("Een paarse robot met een hoorn", "Evangelion EVA Unit 01", "Bot"),
            thing("Shinji's koptelefoon", "Evangelion Shinji SDAT headphones", "Headphones"),
            thing("Een kruisvormige explosie", "Evangelion cross explosion", "Cross"),
        ],
    },
    {
        mal_id: 38671,
        title: "Fire Force",
        searchName: "Fire Force",
        hints: [
            thing("Een brandweerhelm", "Fire Force firefighter helmet", "HardHat"),
            thing("Vlammen uit voeten", "Fire Force Shinra flames", "Flame"),
            thing("Shinra's duivelse grijns", "Fire Force Shinra devil smile", "Smile"),
        ],
    },
    {
        mal_id: 14719,
        title: "JoJo's Bizarre Adventure",
        searchName: "JoJo",
        hints: [
            thing("Het stenen masker", "JoJo stone mask", "VenetianMask"),
            thing("Een stervormige moedervlek", "JoJo Joestar star birthmark", "Star"),
            thing("Dreigende ゴゴゴ-letters", "JoJo menacing sound effect", "Type"),
        ],
    },
    {
        mal_id: 199,
        title: "Spirited Away",
        searchName: "Spirited Away",
        hints: [
            thing("No-Face, de zwarte geest met wit masker", "Spirited Away No Face", "Ghost"),
            thing("Een badhuis", "Spirited Away bathhouse", "Landmark"),
            thing("Een trein over het water", "Spirited Away train on water", "TrainFront"),
        ],
    },
    {
        mal_id: 1,
        title: "Cowboy Bebop",
        searchName: "Cowboy Bebop",
        hints: [
            thing("Een ruimteschip", "Cowboy Bebop Swordfish II", "Rocket"),
            thing("Ein, de corgi", "Cowboy Bebop Ein corgi", "Dog"),
            thing("Een saxofoon (jazz)", "Cowboy Bebop jazz saxophone", "Music"),
        ],
    },
    {
        mal_id: 37430,
        title: "That Time I Got Reincarnated as a Slime",
        searchName: "Tensura",
        hints: [
            thing("Een blauwe slijmbal", "Tensura Rimuru slime", "Droplet"),
            thing("Een draak (Veldora)", "Tensura Veldora dragon", "Flame"),
            thing("Shizu's masker", "Tensura Shizu mask", "VenetianMask"),
        ],
    },
    {
        mal_id: 28223,
        title: "Death Parade",
        searchName: "Death Parade",
        hints: [
            thing("Een cocktailbar", "Death Parade Quindecim bar", "Wine"),
            thing("Een dartbord", "Death Parade darts", "Target"),
            thing("Een bowlingbal", "Death Parade bowling", "Circle"),
        ],
    },
    {
        mal_id: 35790,
        title: "The Rising of the Shield Hero",
        searchName: "Shield Hero",
        hints: [
            thing("Een groen schild", "Shield Hero Naofumi shield", "Shield"),
            thing("Raphtalia's wasbeeroortjes", "Shield Hero Raphtalia", "Cat"),
            thing("Filo, de grote vogel", "Shield Hero Filo bird", "Bird"),
        ],
    },
    {
        mal_id: 9919,
        title: "Blue Exorcist",
        searchName: "Blue Exorcist",
        hints: [
            thing("Blauwe vlammen", "Blue Exorcist blue flames", "Flame"),
            thing("Een zwaard in een rode hoes", "Blue Exorcist Kurikara sword", "Sword"),
            thing("Een sleutel", "Blue Exorcist key", "Key"),
        ],
    },
    {
        mal_id: 34933,
        title: "Kakegurui",
        searchName: "Kakegurui",
        hints: [
            thing("Speelkaarten", "Kakegurui cards", "Spade"),
            thing("Dobbelstenen", "Kakegurui dice", "Dice5"),
            thing("Gloeiende rode ogen", "Kakegurui Yumeko red eyes", "Eye"),
        ],
    },
    {
        mal_id: 42249,
        title: "Tokyo Revengers",
        searchName: "Tokyo Revengers",
        hints: [
            thing("Een motor", "Tokyo Revengers motorcycle", "Motorbike"),
            thing("Een lange bendejas", "Tokyo Revengers Toman uniform", "Shirt"),
            thing("Een zandloper (terug in de tijd)", "Tokyo Revengers time leap", "Hourglass"),
        ],
    },
    {
        mal_id: 6547,
        title: "Angel Beats!",
        searchName: "Angel Beats",
        hints: [
            thing("Engelenvleugels", "Angel Beats Kanade wings", "Feather"),
            thing("Een elektrische gitaar", "Angel Beats Girls Dead Monster guitar", "Guitar"),
            thing("Een bord mapo tofu", "Angel Beats mapo tofu", "Soup"),
        ],
    },
    {
        mal_id: 10620,
        title: "The Future Diary",
        searchName: "Future Diary",
        hints: [
            thing("Een mobiele telefoon", "Future Diary Yuno phone", "Smartphone"),
            thing("Een bijl", "Future Diary Yuno axe", "Axe"),
            thing("Een dagboek", "Future Diary diary", "BookOpen"),
        ],
    },
    {
        mal_id: 31478,
        title: "Bungo Stray Dogs",
        searchName: "Bungo Stray Dogs",
        hints: [
            thing("Een boek", "Bungo Stray Dogs book", "BookOpen"),
            thing("Een witte tijger", "Bungo Stray Dogs white tiger", "Cat"),
            thing("Verband om de armen (Dazai)", "Bungo Stray Dogs Dazai bandages", "Bandage"),
        ],
    },
    {
        mal_id: 42310,
        title: "Cyberpunk: Edgerunners",
        searchName: "Cyberpunk Edgerunners",
        hints: [
            thing("Een neonstad", "Cyberpunk Edgerunners Night City", "Building2"),
            thing("Een mechanische arm", "Cyberpunk Edgerunners cyberware arm", "Cog"),
            thing("De maan", "Cyberpunk Edgerunners Lucy moon", "Moon"),
        ],
    },
    {
        mal_id: 28121,
        title: "Is It Wrong to Try to Pick Up Girls in a Dungeon?",
        searchName: "DanMachi",
        hints: [
            thing("Hestia's blauwe lint", "DanMachi Hestia ribbon", "Ribbon"),
            thing("Een dolk", "DanMachi Hestia knife", "Sword"),
            thing("Een hoge toren", "DanMachi Babel tower", "Landmark"),
        ],
    },
    {
        mal_id: 9989,
        title: "Anohana",
        searchName: "Anohana",
        hints: [
            thing("Een witte zomerjurk", "Anohana Menma dress", "Shirt"),
            thing("Een geheime boomhut", "Anohana secret base", "TreePine"),
            thing("Een vuurpijl", "Anohana rocket firework", "Rocket"),
        ],
    },
    {
        mal_id: 11111,
        title: "Another",
        searchName: "Another anime",
        hints: [
            thing("Een ooglapje", "Another anime Mei eyepatch", "Eye"),
            thing("Een paraplu", "Another anime umbrella", "Umbrella"),
            thing("Een klaslokaal", "Another anime classroom", "Presentation"),
        ],
    },
    {
        mal_id: 2001,
        title: "Gurren Lagann",
        searchName: "Gurren Lagann",
        hints: [
            thing("Een boor", "Gurren Lagann core drill", "Drill"),
            thing("Kamina's puntige zonnebril", "Gurren Lagann Kamina sunglasses", "Glasses"),
            thing("Een robot met een gezicht", "Gurren Lagann Lagann robot", "Bot"),
        ],
    },
    {
        mal_id: 6702,
        title: "Fairy Tail",
        searchName: "Fairy Tail",
        hints: [
            thing("Happy, de blauwe kat met vleugels", "Fairy Tail Happy", "Cat"),
            thing("Vuur uit de mond", "Fairy Tail Natsu fire", "Flame"),
            thing("Natsu's geblokte sjaal", "Fairy Tail Natsu scarf", "Shirt"),
        ],
    },
    {
        mal_id: 431,
        title: "Howl's Moving Castle",
        searchName: "Howl's Moving Castle",
        hints: [
            thing("Een lopend kasteel", "Howl's Moving Castle castle", "Castle"),
            thing("Calcifer, het vuurdemonnetje", "Howl's Moving Castle Calcifer", "Flame"),
            thing("Een vogel", "Howl's Moving Castle Howl bird", "Bird"),
        ],
    },
    {
        mal_id: 33255,
        title: "The Disastrous Life of Saiki K.",
        searchName: "Saiki K",
        hints: [
            thing("Een groene bril", "Saiki K glasses", "Glasses"),
            thing("Een koffiegelei-dessert", "Saiki K coffee jelly", "CakeSlice"),
            thing("Antennes op het hoofd", "Saiki K antennas", "Zap"),
        ],
    },
    {
        mal_id: 38826,
        title: "Weathering With You",
        searchName: "Weathering With You",
        hints: [
            thing("Een zon tussen de regenwolken", "Weathering With You sunshine", "Sun"),
            thing("Een paraplu", "Weathering With You umbrella", "Umbrella"),
            thing("Regen", "Weathering With You rain", "CloudRain"),
        ],
    },
    {
        mal_id: 10087,
        title: "Fate/Zero",
        searchName: "Fate Zero",
        hints: [
            thing("De heilige graal", "Fate Zero holy grail", "Trophy"),
            thing("Een zwaard (Excalibur)", "Fate Zero Saber Excalibur", "Sword"),
            thing("Rode tekens op een hand", "Fate Zero command seals", "Hand"),
        ],
    },
    {
        mal_id: 54492,
        title: "The Apothecary Diaries",
        searchName: "Apothecary Diaries",
        hints: [
            thing("Kruiden", "Apothecary Diaries Maomao herbs", "Leaf"),
            thing("Een medicijnflesje", "Apothecary Diaries medicine", "FlaskConical"),
            thing("Een paleis", "Apothecary Diaries imperial palace", "Landmark"),
        ],
    },
    {
        mal_id: 52034,
        title: "Oshi no Ko",
        searchName: "Oshi no Ko",
        hints: [
            thing("Een ster in het oog", "Oshi no Ko star eyes", "Star"),
            thing("Een microfoon", "Oshi no Ko Ai microphone", "Mic"),
            thing("Een baby", "Oshi no Ko babies", "Baby"),
        ],
    },
    {
        mal_id: 49596,
        title: "Blue Lock",
        searchName: "Blue Lock",
        hints: [
            thing("Een voetbal", "Blue Lock soccer ball", "Volleyball"),
            thing("Een doel", "Blue Lock goal", "Target"),
            thing("Een blauw slot", "Blue Lock logo", "Lock"),
        ],
    },
    {
        mal_id: 33206,
        title: "Miss Kobayashi's Dragon Maid",
        searchName: "Dragon Maid",
        hints: [
            thing("Een draak", "Dragon Maid Tohru dragon", "Flame"),
            thing("Een dienstmeisjesuniform", "Dragon Maid maid outfit", "Shirt"),
            thing("Een laptop", "Dragon Maid Kobayashi programmer", "Laptop"),
        ],
    },
];

/** Curated series for a MAL id (or one of its `also` sequels), or null. */
export const findCustomHint = (malId) =>
    CUSTOM_HINTS.find((series) => series.mal_id === malId || series.also?.includes(malId)) ?? null;
