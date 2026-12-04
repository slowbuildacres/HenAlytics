// ============================================================================
// SUPPLY PICKS — a short, curated list of homestead gear worth buying
// ----------------------------------------------------------------------------
// More › Supplies shows these. The bar for getting on this list: a brand with
// a long track record, gear experienced homesteaders (and extension services,
// for canning and bees) actually recommend, and solid reviews. No no-name
// drop-ship brands. No prices here (they change); the shop page has them.
//
// Each pick:
//   id       stable key (also used by the app_config "hide" list)
//   group    one of PICK_GROUPS ids
//   hobbies  hobby type ids it relates to (data.hobbies[].type), for the
//            "Picked for you" section
//   name, brand, why (one honest line, our words)
//   shop     a SHOPS id in src/shopLinks.js
//   url      plain https product page (or the shop's search page when a
//            product page couldn't be checked). Affiliate tracking is added
//            at runtime from app_config, never stored here.
//
// URLs were checked in December 2026. A product page that later moves just
// lands on the shop's "not found" page, so prefer search URLs for anything
// that is re-listed often.
// ============================================================================

export const PICK_GROUPS = [
  { id: "laying", title: "Laying flock" },
  { id: "hatching", title: "Hatching & chicks" },
  { id: "meat", title: "Meat birds & processing" },
  { id: "livestock", title: "Goats, sheep & dairy" },
  { id: "fencing", title: "Fencing & water" },
  { id: "bees", title: "Bees" },
  { id: "garden", title: "Garden & seed starting" },
  { id: "maple", title: "Maple syrup" },
  { id: "canning", title: "Canning" },
  { id: "preserving", title: "Freeze drying & dehydrating" },
  { id: "kitchen", title: "Kitchen, ferments & soap" },
  { id: "pets", title: "Dogs & barn cats" },
];

const amazon = (q) => `https://www.amazon.com/s?k=${encodeURIComponent(q).replace(/%20/g, "+")}`;

const LAYERS = ["egg_layers"];
const BIRDS = ["egg_layers", "meat_chickens"];
const HATCH = ["incubator", "egg_layers", "meat_chickens"];
const STOCK = ["goats", "sheep", "cows", "pigs", "horses"];

export const SUPPLY_PICKS = [
  // ---- Laying flock --------------------------------------------------------
  { id: "grandpas-feeder", group: "laying", hobbies: BIRDS, name: "Automatic treadle feeder (20 lb)", brand: "Grandpa's Feeders",
    why: "Galvanized steel and built to last; the step-on lid helps keep rats and wild birds out of the feed.",
    shop: "tractor_supply", url: "https://www.tractorsupply.com/tsc/product/grandpas-feeders-the-original-and-genuine-automatic-chicken-feeder-standard-20lb-2382554" },
  { id: "kh-heated-waterer", group: "laying", hobbies: BIRDS, name: "Thermo-Poultry heated waterer (2.5 gal)", brand: "K&H Pet Products",
    why: "Thermostat-controlled, so water stays liquid all winter without a heat lamp near the bedding.",
    shop: "tractor_supply", url: "https://www.tractorsupply.com/tsc/product/k-h-manufacturing-thermo-poultry-waterer-heated-25-gal-gray-60w-1240720" },
  { id: "brinsea-chicksafe", group: "laying", hobbies: LAYERS, name: "ChickSafe Advanced automatic coop door kit", brand: "Brinsea",
    why: "Opens and closes on light level or a timer, with a door that locks down against diggers and raccoons.",
    shop: "my_pet_chicken", url: "https://www.mypetchicken.com/products/brinsea-advanced-automatic-chicken-coop-door-opener-and-door-kit" },
  { id: "vetericyn-poultry", group: "laying", hobbies: BIRDS, name: "Plus Poultry Care spray", brand: "Vetericyn",
    why: "Safe, sting-free wound spray for pecking injuries and scrapes; a staple in every flock first-aid kit.",
    shop: "tractor_supply", url: "https://www.tractorsupply.com/tsc/product/vetericyn-plus-poultry-care-1133618" },
  { id: "henlay-cartons", group: "laying", hobbies: ["egg_layers", "farmstand"], name: "Jumbo egg cartons (dozen)", brand: "Henlay",
    why: "Sturdy pulp cartons sized for big farm eggs, so lids close without cracking anything.",
    shop: "my_pet_chicken", url: "https://www.mypetchicken.com/products/henlay-jumbo-egg-cartons" },

  // ---- Hatching & chicks -----------------------------------------------------
  { id: "nurture-right-360", group: "hatching", hobbies: HATCH, name: "Nurture Right 360 incubator (22 eggs)", brand: "Harris Farms",
    why: "Thousands of happy reviews: a clear 360-degree view, auto turning and steady temperature at a fair price.",
    shop: "tractor_supply", url: "https://www.tractorsupply.com/tsc/product/harris-farms-nurture-right-360-1292133" },
  { id: "brinsea-maxi-24", group: "hatching", hobbies: HATCH, name: "Maxi 24 Advance incubator", brand: "Brinsea",
    why: "The incubator long-time hatchers trust for even heat and reliable hatch rates, year after year.",
    shop: "my_pet_chicken", url: "https://www.mypetchicken.com/products/maxi-24-advance-incubator-24-eggs" },
  { id: "brinsea-mini-ii", group: "hatching", hobbies: HATCH, name: "Mini II Advance incubator (7 eggs)", brand: "Brinsea",
    why: "Small, precise and easy to clean; great for a first hatch, kids or a few special eggs.",
    shop: "my_pet_chicken", url: "https://www.mypetchicken.com/products/mini-ii-advance-incubator-7-eggs" },
  { id: "hatching-time-ct60", group: "hatching", hobbies: HATCH, name: "CT60 SH cabinet incubator & hatcher", brand: "Hatching Time",
    why: "For bigger or staggered hatches: separate setter and hatcher sections with alarms, and strong owner reviews.",
    shop: "hatching_time", url: "https://hatchingtime.com/products/ct60-sh-egg-incubator-setter-hatcher" },
  { id: "brinsea-ecoglow", group: "hatching", hobbies: HATCH, name: "EcoGlow Safety 600 brooder plate", brand: "Brinsea",
    why: "Chicks huddle under it like a hen; far safer than a heat lamp and uses a fraction of the power.",
    shop: "tractor_supply", url: "https://www.tractorsupply.com/tsc/product/brinsea-ecoglow-safety-600-chick-brooder-ushd611c-1380267" },

  // ---- Meat birds & processing --------------------------------------------
  { id: "yardbird-plucker", group: "meat", hobbies: ["meat_chickens"], name: "Chicken plucker (20 in)", brand: "Yardbird",
    why: "Plucks a scalded bird clean in under a minute; the go-to for backyard processing days.",
    shop: "tractor_supply", url: "https://www.tractorsupply.com/tsc/product/yardbird-chicken-plucker-1168778" },
  { id: "processing-cone", group: "meat", hobbies: ["meat_chickens"], name: "Processing cone (chicken size)", brand: "Hatching Time",
    why: "Holds the bird calm and still for a quick, humane dispatch; washable and won't rust.",
    shop: "hatching_time", url: "https://hatchingtime.com/products/chicken-killing-cone" },
  { id: "victorinox-boning", group: "meat", hobbies: ["meat_chickens", "rabbits", "hunting"], name: "Fibrox Pro 6 in boning knife", brand: "Victorinox",
    why: "Holds an edge, easy to sharpen and grippy when wet; the knife most home butchers reach for.",
    shop: "amazon", url: amazon("Victorinox Fibrox Pro 6 inch boning knife") },

  // ---- Goats, sheep & dairy -------------------------------------------------
  { id: "hoof-shears", group: "livestock", hobbies: ["goats", "sheep"], name: "Footrot / hoof trimming shears", brand: "Burgon & Ball",
    why: "Sharp, adjustable-tension shears from a Sheffield toolmaker with centuries of history; quick, clean trims.",
    shop: "tractor_supply", url: "https://www.tractorsupply.com/tsc/product/producers-pride-burgon-ball-eze-trim-foot-trimmer-with-adjustable-tension-1019748" },
  { id: "udderly-ez", group: "livestock", hobbies: ["goats", "sheep", "cows"], name: "Hand milker", brand: "Udderly EZ",
    why: "A simple hand-pump milker that keeps milk clean and saves your hands, loved by small goat dairies.",
    shop: "premier1", url: "https://www.premier1supplies.com/p/udderly-ez-milker" },

  // ---- Fencing & water ------------------------------------------------------
  { id: "electronet", group: "fencing", hobbies: ["goats", "sheep", "pigs"], name: "ElectroNet 9/35/12 electric netting", brand: "Premier 1",
    why: "The portable fence rotational grazers swear by; sets up in minutes and keeps goats and sheep in.",
    shop: "premier1", url: "https://www.premier1supplies.com/p/electronet-9-35-12-electric-netting" },
  { id: "poultrynet", group: "fencing", hobbies: BIRDS, name: "PoultryNet Plus 12/48/3 netting", brand: "Premier 1",
    why: "Electric poultry netting that stops foxes, dogs and raccoons, so birds can free range safely.",
    shop: "premier1", url: "https://www.premier1supplies.com/p/poultrynet-plus-12-48-3-electric-netting" },
  { id: "gallagher-s12", group: "fencing", hobbies: [...STOCK, "egg_layers"], name: "S12 solar fence energizer", brand: "Gallagher",
    why: "A self-contained solar charger from the fencing name farmers trust; ideal for netting or a small paddock.",
    shop: "tractor_supply", url: "https://www.tractorsupply.com/tsc/product/gallagher-solar-energizer-s12-2228782" },
  { id: "rubbermaid-tank", group: "fencing", hobbies: STOCK, name: "Structural foam stock tank (100 gal)", brand: "Rubbermaid",
    why: "Nearly indestructible; it shrugs off kicks, sun and hard freezes for decades.",
    shop: "tractor_supply", url: "https://www.tractorsupply.com/tsc/product/rubbermaid-structural-foam-stock-tanks-100-gal-capacity-2229901" },
  { id: "drainplug-deicer", group: "fencing", hobbies: STOCK, name: "Drain-plug de-icer for Rubbermaid tanks", brand: "Farm Innovators",
    why: "Fits the tank's drain hole, so animals can't play with it and the cord stays out of reach.",
    shop: "tractor_supply", url: "https://www.tractorsupply.com/tsc/product/farm-innovators-drainplug-deicer-for-rubbermaid-stock-tanks-2170487" },

  // ---- Bees -----------------------------------------------------------------
  { id: "mann-lake-hive", group: "bees", hobbies: ["bees"], name: "10-frame complete beehive (assembled)", brand: "Mann Lake",
    why: "Standard Langstroth parts from one of the biggest US bee suppliers, so everything fits later gear.",
    shop: "tractor_supply", url: "https://www.tractorsupply.com/tsc/product/mann-lake-10-frame-complete-beehive-2504108" },
  { id: "mann-lake-jacket", group: "bees", hobbies: ["bees"], name: "Vented beekeeping jacket with veil", brand: "Mann Lake",
    why: "Mesh body keeps you cool in summer inspections while still stopping stings.",
    shop: "tractor_supply", url: "https://www.tractorsupply.com/tsc/product/mann-lake-vented-beekeeping-jacket-with-veil-2515938" },
  { id: "mann-lake-smoker", group: "bees", hobbies: ["bees"], name: "Premium metal smoker", brand: "Mann Lake",
    why: "A sturdy metal smoker from a long-time bee supplier that stays lit through a full inspection.",
    shop: "tractor_supply", url: "https://www.tractorsupply.com/tsc/product/mann-lake-premimum-metal-beekeeping-smoker-2515913" },
  { id: "varroa-easycheck", group: "bees", hobbies: ["bees"], name: "Varroa EasyCheck mite tester", brand: "Veto-pharma",
    why: "Extension services say to count mites, not guess; this makes alcohol washes quick and clean.",
    shop: "amazon", url: amazon("Varroa EasyCheck mite tester") },
  { id: "mann-lake-extractor", group: "bees", hobbies: ["bees"], name: "3-frame stainless honey extractor", brand: "Mann Lake",
    why: "Food-grade stainless hand-crank extractor sized right for a few hives.",
    shop: "tractor_supply", url: "https://www.tractorsupply.com/tsc/product/mann-lake-3-frame-metal-honey-extractor-hand-crank-2515926" },

  // ---- Garden & seed starting -------------------------------------------------
  { id: "jump-start-mat", group: "garden", hobbies: ["garden"], name: "Jump Start seedling heat mat", brand: "Hydrofarm",
    why: "Warms trays a few degrees for faster, more even germination; a long-time grower favorite.",
    shop: "amazon", url: amazon("Hydrofarm Jump Start seedling heat mat") },
  { id: "bootstrap-1020", group: "garden", hobbies: ["garden"], name: "Heavy-duty 1020 trays", brand: "Bootstrap Farmer",
    why: "Thick trays that last for years instead of cracking after one season like flimsy ones.",
    shop: "true_leaf", url: "https://www.trueleafmarket.com/products/bootstrap-farmer-1020-trays-drain-holes" },
  { id: "ladbrooke-blocker", group: "garden", hobbies: ["garden"], name: "Mini 4 soil blocker", brand: "Ladbrooke",
    why: "Makes plastic-free seedling blocks that transplant without shock; made in England for decades.",
    shop: "amazon", url: amazon("Ladbrooke soil blocker") },
  { id: "rogue-hoe", group: "garden", hobbies: ["garden"], name: "Field hoe", brand: "Rogue Hoe",
    why: "Made in the USA from recycled disc-harrow steel; sharp, tough and a joy for weeding.",
    shop: "amazon", url: amazon("Rogue Hoe garden hoe") },
  { id: "rain-bird-drip", group: "garden", hobbies: ["garden"], name: "Landscape & garden drip kit", brand: "Rain Bird",
    why: "Puts water at the roots and off the leaves, cutting disease and your watering time.",
    shop: "amazon", url: amazon("Rain Bird drip irrigation kit garden") },

  // ---- Maple syrup -------------------------------------------------------------
  { id: "tap-my-trees-kit", group: "maple", hobbies: ["maple_syrup"], name: "Metal bucket starter kit", brand: "Tap My Trees",
    why: "Classic covered buckets, spiles and hooks: everything to tap your first trees.",
    shop: "tractor_supply", url: "https://www.tractorsupply.com/tsc/product/tap-my-trees-metal-bucket-starter-kit-1110482" },
  { id: "lehmans-maple-kit", group: "maple", hobbies: ["maple_syrup"], name: "Maple syrup finishing kit", brand: "Lehman's",
    why: "Hydrometer, test cup, thermometer and filters, so your syrup is finished right and won't spoil.",
    shop: "lehmans", url: "https://www.lehmans.com/products/maple-syrup-processing-kit" },

  // ---- Canning ------------------------------------------------------------------
  { id: "all-american-921", group: "canning", hobbies: ["canning"], name: "921 pressure canner (21.5 qt)", brand: "All American",
    why: "Made in the USA with a metal-to-metal seal: no gasket to replace, built to hand down.",
    shop: "lehmans", url: "https://www.lehmans.com/products/all-american-21-1-2-qt-pressure-canner-cooker-usa" },
  { id: "presto-23", group: "canning", hobbies: ["canning"], name: "23 qt pressure canner", brand: "Presto",
    why: "The affordable dial-gauge canner most people start with (get the gauge tested yearly); also a water-bath canner.",
    shop: "amazon", url: amazon("Presto 01781 23 quart pressure canner") },
  { id: "victorio-steam", group: "canning", hobbies: ["canning"], name: "Steam canner", brand: "Victorio",
    why: "Extension-approved for high-acid recipes; heats fast and uses a fraction of a water bath's water.",
    shop: "amazon", url: amazon("Victorio steam canner") },
  { id: "ball-jars", group: "canning", hobbies: ["canning", "fermentation"], name: "Wide mouth quart jars (12)", brand: "Ball",
    why: "The standard tested recipes are written for, and they last for years of reuse.",
    shop: "tractor_supply", url: "https://www.tractorsupply.com/tsc/product/ball-wide-mouth-quart-jar-pack-of-12-4412835" },
  { id: "ball-utensils", group: "canning", hobbies: ["canning"], name: "Canning utensil set", brand: "Ball",
    why: "Jar lifter, funnel and headspace tool: the three things that make canning safer and less messy.",
    shop: "tractor_supply", url: "https://www.tractorsupply.com/tsc/product/ball-canning-utensil-set-6065343" },

  // ---- Freeze drying & dehydrating --------------------------------------------
  { id: "harvest-right-medium", group: "preserving", hobbies: ["freeze_drying"], name: "Medium home freeze dryer", brand: "Harvest Right",
    why: "The home freeze dryer with the longest track record and a big owner community for help.",
    shop: "tractor_supply", url: "https://www.tractorsupply.com/tsc/product/harvest-right-5-tray-medium-black-freeze-dryer-with-premier-pump-mylar-starter-kit-2280751" },
  { id: "excalibur-9", group: "preserving", hobbies: ["dehydrating", "garden", "tea"], name: "9-tray dehydrator", brand: "Excalibur",
    why: "Rear fan dries every tray evenly with no rotating; people run them for decades.",
    shop: "amazon", url: amazon("Excalibur 9 tray dehydrator") },

  // ---- Kitchen, ferments & soap ---------------------------------------------------
  { id: "ohio-crock", group: "kitchen", hobbies: ["fermentation"], name: "1 gallon stoneware crock", brand: "Ohio Stoneware",
    why: "USA-made, lead-free crock for sauerkraut and pickles, the way it's been done for a century.",
    shop: "lehmans", url: "https://www.lehmans.com/products/1-gallon-numbered-stoneware-crock" },
  { id: "escali-scale", group: "kitchen", hobbies: ["sourdough", "baking", "soap", "salve"], name: "Primo digital scale", brand: "Escali",
    why: "Accurate to the gram for sourdough and soap recipes; simple, sealed and long-lasting.",
    shop: "amazon", url: amazon("Escali Primo digital kitchen scale") },

  // ---- Dogs & barn cats ---------------------------------------------------------------
  { id: "kh-thermal-bowl", group: "pets", hobbies: ["dogs", "cats"], name: "Thermal-Bowl heated water bowl", brand: "K&H Pet Products",
    why: "Keeps outdoor water from freezing for livestock guardians and barn cats; low wattage.",
    shop: "chewy", url: "https://www.chewy.com/kh-pet-products-thermal-bowl-outdoor/dp/54450" },
  { id: "kh-kitty-house", group: "pets", hobbies: ["cats"], name: "Outdoor heated kitty house", brand: "K&H Pet Products",
    why: "A weatherproof, heated shelter that barn cats actually use through the winter.",
    shop: "chewy", url: "https://www.chewy.com/kh-pet-products-outdoor-heated-kitty/dp/128066" },
  { id: "kong-extreme", group: "pets", hobbies: ["dogs"], name: "KONG Extreme", brand: "KONG",
    why: "The toughest rubber KONG makes; stands up to big working dogs and stuffs with food to keep them busy.",
    shop: "chewy", url: "https://www.chewy.com/kong-extreme-dog-toy/dp/38495" },
  { id: "furminator", group: "pets", hobbies: ["dogs"], name: "Undercoat deShedding tool (long hair)", brand: "FURminator",
    why: "Pulls out the thick undercoat on Pyrenees-type guardians before it mats.",
    shop: "chewy", url: "https://www.chewy.com/dp/269737" },
];
