/*
 * Drawable things per AniList tag/genre.
 *
 * Why: players who do not know an anime cannot draw its characters from a
 * name. They need *things* — a volleyball for Haikyuu!!, a guitar for Bocchi
 * the Rock!, a pirate flag for One Piece. AniList tags are voted on per show
 * and the catalog only keeps tags with a rank of 60%+, so a tag here is a
 * real property of that anime, not a genre-level guess.
 *
 * Rules for an entry:
 *   - The object must fit (nearly) every show carrying the tag. When a tag
 *     is too broad to promise one object ("super power", "philosophy"), it is
 *     left out on purpose — a wrong hint is worse than no hint.
 *   - `text`  Dutch, short, and drawable in a few seconds.
 *   - `term`  English. The reference search becomes "<show title> <term>",
 *             so Google shows *that anime's* version of the object.
 *   - `icon`  lucide-react icon name: a clean line drawing of the object,
 *             shown as "draw it like this". Registered in
 *             src/components/player/HintIcon.jsx.
 *   - `generic: true` for broad tags (school, travel, magic…). They still
 *             count, but a specific thing (a katana, a volleyball) is shown
 *             first because it points at the anime far more clearly.
 *
 * Keys are lowercase. Genres (Music, Mecha, Mahou Shoujo) live here too.
 * The build script reads the keys to decide which tags to keep per anime.
 */

/** @type {Record<string, { text: string, term: string, icon: string, generic?: boolean }>} */
export const DRAWABLE_TAGS = {
    // Sports
    volleyball: { text: "Een volleybal", term: "volleyball", icon: "Volleyball" },
    basketball: { text: "Een basketbal met netje", term: "basketball", icon: "Volleyball" },
    baseball: { text: "Een honkbal met knuppel", term: "baseball bat", icon: "Volleyball" },
    football: { text: "Een voetbal", term: "soccer ball", icon: "Volleyball" },
    swimming: { text: "Een zwembril", term: "swimming", icon: "Waves" },
    boxing: { text: "Een paar bokshandschoenen", term: "boxing gloves", icon: "HandFist" },
    athletics: { text: "Een finishvlag", term: "running race", icon: "Flag" },
    archery: { text: "Pijl en boog", term: "bow and arrow", icon: "Target" },
    fitness: { text: "Een halter", term: "workout", icon: "Dumbbell" },
    cars: { text: "Een raceauto", term: "car", icon: "Car" },
    motorcycles: { text: "Een motor", term: "motorcycle", icon: "Motorbike" },
    "outdoor activities": { text: "Een tent", term: "camping tent", icon: "Tent" },

    // Music & performance
    band: { text: "Een elektrische gitaar", term: "guitar", icon: "Guitar" },
    "rock music": { text: "Een elektrische gitaar", term: "guitar", icon: "Guitar" },
    "classical music": { text: "Een piano", term: "piano", icon: "Piano" },
    music: { text: "Muzieknoten", term: "music", icon: "Music", generic: true },
    idol: { text: "Een microfoon", term: "idol microphone", icon: "Mic" },
    acting: { text: "Twee theatermaskers", term: "theater stage", icon: "Drama" },
    "musical theater": { text: "Twee theatermaskers", term: "theater stage", icon: "Drama" },

    // Weapons & fighting
    swordplay: { text: "Een zwaard", term: "sword", icon: "Sword" },
    samurai: { text: "Een katana", term: "katana", icon: "Sword" },
    ninja: { text: "Een shuriken", term: "shuriken", icon: "Star" },
    spearplay: { text: "Een speer", term: "spear", icon: "Swords" },
    guns: { text: "Een pistool", term: "gun", icon: "Crosshair" },
    "martial arts": { text: "Een gebalde vuist", term: "martial arts", icon: "HandFist" },
    war: { text: "Een explosie", term: "battle explosion", icon: "Bomb", generic: true },
    military: { text: "Een militaire medaille", term: "military uniform", icon: "Medal", generic: true },
    assassins: { text: "Een dolk", term: "assassin dagger", icon: "Sword" },

    // Fantasy & supernatural
    magic: { text: "Een magische cirkel", term: "magic circle", icon: "Sparkles", generic: true },
    "mahou shoujo": { text: "Een toverstaf met ster", term: "magical girl wand", icon: "WandSparkles" },
    witch: { text: "Een heksenhoed", term: "witch hat", icon: "WandSparkles" },
    fairy: { text: "Feeënvleugels", term: "fairy", icon: "Sparkles" },
    dragons: { text: "Een vuurspuwende draak", term: "dragon", icon: "Flame" },
    medieval: { text: "Een kasteel", term: "castle", icon: "Castle", generic: true },
    isekai: { text: "Een zwaard en schild", term: "sword and shield", icon: "Shield", generic: true },
    dungeon: { text: "Een schatkist", term: "dungeon treasure chest", icon: "Box" },
    elf: { text: "Spitse elfenoren", term: "elf ears", icon: "Ear" },
    angels: { text: "Engelenvleugels met halo", term: "angel wings", icon: "Feather" },
    ghost: { text: "Een spook", term: "ghost", icon: "Ghost" },
    exorcism: { text: "Een papieren talisman", term: "exorcism talisman", icon: "ScrollText" },
    curses: { text: "Een papieren talisman", term: "curse talisman", icon: "ScrollText" },
    vampire: { text: "Een vleermuis voor de volle maan", term: "vampire", icon: "Moon" },
    werewolf: { text: "Een huilende wolf bij volle maan", term: "werewolf", icon: "Moon" },
    zombie: { text: "Een zombiehand uit de grond", term: "zombie", icon: "Hand" },
    skeleton: { text: "Een schedel", term: "skeleton", icon: "Skull" },
    alchemy: { text: "Een transmutatiecirkel", term: "alchemy circle", icon: "Hexagon" },
    mermaid: { text: "Een zeemeerminstaart", term: "mermaid", icon: "Fish" },
    nekomimi: { text: "Kattenoren", term: "cat ears", icon: "Cat" },
    kemonomimi: { text: "Dierenoren", term: "animal ears", icon: "Cat" },

    // Sci-fi & tech
    space: { text: "Een raket", term: "spaceship", icon: "Rocket" },
    "space opera": { text: "Een ruimteschip", term: "spaceship", icon: "Rocket" },
    robots: { text: "Een robot", term: "robot", icon: "Bot" },
    "real robot": { text: "Een gigantische robot", term: "mecha robot", icon: "Bot" },
    "super robot": { text: "Een gigantische robot", term: "mecha robot", icon: "Bot" },
    mecha: { text: "Een gigantische robot", term: "mecha robot", icon: "Bot" },
    cyborg: { text: "Een mechanische arm", term: "mechanical arm", icon: "Cog" },
    steampunk: { text: "Tandwielen", term: "steampunk gears", icon: "Cog" },
    "artificial intelligence": { text: "Een robothoofd", term: "AI robot", icon: "Bot" },
    "video games": { text: "Een gamecontroller", term: "video game", icon: "Gamepad2" },
    "virtual world": { text: "Een VR-bril", term: "virtual reality headset", icon: "Glasses" },
    "time manipulation": { text: "Een zandloper", term: "time", icon: "Hourglass" },
    "time loop": { text: "Een zandloper", term: "time loop", icon: "Hourglass" },
    astronomy: { text: "Een telescoop", term: "telescope", icon: "Telescope" },
    "software development": { text: "Een laptop", term: "programming laptop", icon: "Laptop" },

    // Travel, places & vehicles
    pirates: { text: "Een piratenvlag met doodshoofd", term: "pirate flag", icon: "Skull" },
    vikings: { text: "Een vikingschip", term: "viking ship", icon: "Sailboat" },
    ships: { text: "Een zeilschip", term: "ship", icon: "Sailboat" },
    trains: { text: "Een trein", term: "train", icon: "TrainFront" },
    aviation: { text: "Een vliegtuig", term: "airplane", icon: "Plane" },
    travel: { text: "Een landkaart", term: "travel map", icon: "Map", generic: true },
    desert: { text: "Een woestijnzon", term: "desert", icon: "Sun", generic: true },
    snowscape: { text: "Een sneeuwvlok", term: "snow", icon: "Snowflake", generic: true },
    coastal: { text: "Golven aan zee", term: "sea", icon: "Waves", generic: true },
    circus: { text: "Een circustent", term: "circus tent", icon: "Tent" },

    // Everyday life & jobs
    school: { text: "Een schooltas", term: "school uniform", icon: "Backpack", generic: true },
    teacher: { text: "Een schoolbord", term: "classroom blackboard", icon: "Presentation", generic: true },
    food: { text: "Een bord met eten", term: "food", icon: "UtensilsCrossed" },
    restaurant: { text: "Een koksmuts", term: "chef", icon: "ChefHat" },
    medicine: { text: "Een stethoscoop", term: "doctor", icon: "Stethoscope" },
    photography: { text: "Een camera", term: "camera", icon: "Camera" },
    drawing: { text: "Een potlood en schetsboek", term: "drawing manga", icon: "Pencil" },
    writing: { text: "Pen en papier", term: "writing letter", icon: "PenLine" },
    detective: { text: "Een vergrootglas", term: "detective", icon: "Search" },
    police: { text: "Een politiebadge", term: "police", icon: "Shield" },
    espionage: { text: "Een zonnebril van een spion", term: "spy", icon: "Glasses" },
    gambling: { text: "Dobbelstenen", term: "gambling", icon: "Dice5" },
    "card battle": { text: "Een speelkaart", term: "card game", icon: "Spade" },
    economics: { text: "Een stapel munten", term: "money", icon: "Coins", generic: true },
    bar: { text: "Een cocktailglas", term: "bar", icon: "Wine" },
    fashion: { text: "Een mooie jurk", term: "fashion outfit", icon: "Shirt", generic: true },
    cats: { text: "Een kat", term: "cat", icon: "Cat" },
    dogs: { text: "Een hond", term: "dog", icon: "Dog" },
};

/** Drawable thing for a tag or genre name (any case), or null. */
export const drawableForTag = (tag) => DRAWABLE_TAGS[tag?.toLowerCase()] ?? null;
