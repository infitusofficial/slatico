/**
 * Category, search keywords, and summary for every icon.
 *
 * Build-time only: `lib/catalog.ts` and the catalog generator import this file, the browser never does
 * (it receives the finished values through the generated catalog shards). An icon's category comes
 * from the first word of its name (`bell-plus` → `bell`) via CATEGORY_HEADS, unless NAME_OVERRIDES
 * names that exact icon. A name with no rule throws, so a new icon cannot silently land in a
 * catch-all category: add its first word to CATEGORY_HEADS (or an override) when you add the icon.
 */
import type { IconFamilyCategoryId } from "./icon-taxonomy";

type Heads = Readonly<Record<IconFamilyCategoryId, string>>;

/** Space-separated first words of icon names, per category. */
const CATEGORY_HEADS: Heads = {
  "actions-editing":
    "add bookmark check close compose copied copy cut delete double download edit flag minus move pin plus print redo refresh restore save search square star trash undo unpin upload x",
  "ai-automation": "ai automation magic mcp neural workflow",
  "alerts-status":
    "alert bell blocked fire help info loading no non offline page report siren smoking warning",
  "animals-pets":
    "beehive bird birdhouse butterfly cat crab dog fish jellyfish ladybug litter paw pet pig rabbit scratching shark starfish whale",
  "arrows-navigation": "arrow chevron chevrons corner u",
  "brands-logos": "",
  "buildings-places":
    "apartment area barn bridge building cabin city elevator factory for fountain garage igloo library lighthouse neighborhood office park property saved silo skyscraper sold stairs street tunnel vastu villa",
  "business-productivity":
    "assignment attendance ballot briefcase business calculator gavel goal interview job kanban leave meeting milestone offboarding onboarding org performance portfolio presentation project remote reviewed resume scales stamp target task todo top",
  "cloud-infrastructure": "cloud database globe load network router server wifi",
  "commerce-finance":
    "atm bag bank income loan barcode basket bill billable billing budget card cart cash cashback cheque coins contactless coupon credit crypto currency deposit discount donation dollar expense featured gift gold hot installment insurance interest investment invoice label loyalty mobile money mortgage payment payroll percent piggy pos pre price product promotion quick receipt refund rental sale savings shopping split store subscription tag tax transfer vending wallet wishlist withdraw",
  "communication-social":
    "at chat chats spam direct dislike email emergency emoji face feedback follower forward hashtag heart inbox like link-in-bio mail mailbox megaphone mention message missed news outbox phone pinned postcard rate reply rss screen send share social story support translate voice voicemail",
  "data-analytics":
    "analytics candlestick chart dashboard funnel gantt heatmap histogram kpi scatter stock trend trending treemap",
  "delivery-logistics":
    "awaiting box cargo cold conveyor delivered delivery dispatch drone express forklift fragile free global inventory keep locker lockers manifest open order package pallet parcel return shipping storage this track truck warehouse weighing",
  "design-creative":
    "align art aspect blur bold bring color constraints crayon crop crosshair design distribute easel ellipse eraser exposure eyedropper feather flip font frame group heading height highlighter indent italic lasso layers letter line measure outdent paint paragraph pen polygon quote rectangle rotate ruler saturation set stroke strikethrough text tone underline vignette wireframe",
  "developer-code":
    "api binary bug code component cron feature function git integration pipeline pull regex responsive terminal variable web",
  "devices-hardware":
    "app audio backspace gpu battery bluetooth caps charging chip command cpu desktop drive ethernet extension fax fitness flashlight headphones keyboard laptop mouse nfc option power printer projector ram satellite sd shift shredder signal sim smart smartphone smartwatch space speaker tab tablet tv usb vibrate vr walkie webcam",
  "fashion-beauty":
    "apparel backpack barber boot bow comb cosmetics dress earring eyewear handbag hanger hair jacket jersey lipstick nail necklace necktie perfume razor reading ring sewing size sneaker sock sunglasses t thread wedding wristwatch yarn",
  "files-documents":
    "archive attachment binder certificate clipboard contract document file folder lease log notebook notes scroll shared sticky spreadsheet terms unarchive",
  "food-drink":
    "avocado bakery cooking donut banana beer bento burger cake carrot cheese chef cherry chili cocktail coffee cookie corn cupcake drink dumpling egg food fries fruit frying grapes honey hotdog ice juice knife ladle lemon lollipop lunch meat measuring menu-card milk mug mushroom noodles oven pepper pizza popcorn popsicle pumpkin reserved restaurant rice rolling salad salt seafood soda spatula strawberry sushi table vegetable watermelon wheat whisk wine",
  "health-medical":
    "ambulance antibody patient awareness bandage blister blood body bone brain calorie cane capsule cough crutch dental doctor dropper first glucose hearing health hospital inhaler iv kidney lungs medical medicine meditation mri nurse ointment orthopedic otoscope period pill plaster pregnancy prescription pulse rapid root sanitary sanitizer scalpel sleep spa step stethoscope stomach stretcher surgeon surgical swab syringe telemedicine thermometer tooth toothbrush ultrasound urine uterus vaccine virus vital walker wheelchair",
  "home-living":
    "air baby balcony faucet stroller vacuum bathroom bathtub bed blender bookshelf broom bucket bulb candle ceiling chair citrus clothes compost crib curtain detergent diaper dining dishwasher door doorbell fence fireplace floor garden gas grill home house induction ironing jacuzzi kettle kitchen lamp lantern laundry light lightbulb living microwave mirror pacifier pressure refrigerator sauna shoe shower smoke soap sofa solar spray sprinkler tap thermostat toaster toilet towel twin wardrobe washing water watering",
  "interface-layout":
    "apps beta breadcrumb browser carousel checkbox click collapse column columns compare cursor drag expand external eye filter fullscreen grid layout link list maximize menu minimize more new panel picture pro qr queue resize rows scan select sidebar sort toggle tooltip window zoom",
  "maps-travel":
    "airplane attraction reception beach binoculars boarding campfire camping compass directions flight gps hotel island late location luggage map navigation passport region room route sandcastle signpost trolley",
  "media-entertainment":
    "boombox broadcast eject camera captions cassette cast cd clapperboard drum event fast flash film gallery image keyframe landscape live metronome microphone music pause photo piano play playlist podcast radio record reels repeat rewind shuffle skip slideshow stop ticket turntable video vinyl volume waveform",
  "nature-weather":
    "acorn cactus coral earthquake eco flame flood fog flower greenhouse hail hay humidity hurricane icicle lightning moon mountain night palm pine plant rain raindrops rainbow seashell seed snowflake snowman sprout storm sun sunrise sunset temperature tornado tree tsunami volcano waves wind windmill windsock",
  "people-accounts":
    "account admin avatar contacts id login logout owner role team user users",
  "science-education":
    "alphabet atom beaker chromosome blackboard book bunsen cell classroom comet constellation course dictionary dna enroll exam faq flashcards geography geometry graduation handbook homework knowledge lab magnet magnetic math microscope molecule observatory online pencil petri pipette planet prism protractor quiz rocket school scholarship science student teacher telescope test ufo mars mortar",
  "security-identity":
    "access captcha cctv data fingerprint firewall hacker incognito iris key lock malware otp password phishing police privacy safe secure session shield two unlock verified vpn vulnerability",
  "sports-leisure":
    "award badminton cricket kite balloon baseball basketball bowling boxing chess circus dart dice dumbbell ferris fireworks fishing football gamepad golf gym hockey horseshoe kettlebell leaderboard medal party playing podium protein puzzle punching roller rugby running scoreboard scuba shuttlecock skateboard sled snow spinning sports stadium surfboard swimming teddy tennis toy treadmill trophy volleyball weight whistle footsteps",
  "symbols-shapes":
    "alien birth crown crystal diamond diya evil female incense infinity palmistry prayer shape stars tarot zodiac",
  "system-settings": "auto brightness colorblind contrast dark fine settings sliders theme",
  "time-calendar":
    "alarm appointment calendar clock deadline hourglass history pocket reminder schedule stopwatch time timeline timer timesheet timetable",
  "tools-construction":
    "brick c construction crane hammer hand hard helmet hex ladder lawn maintenance multimeter pitchfork pliers rake screw screwdriver shovel spirit tape tractor valve wheelbarrow wrench",
  "transport-vehicles":
    "anchor bicycle bike brake bus cable headlight camper car electric engine ev ferry fuel license life lifebuoy oil parking pickup rickshaw road sailboat scooter seatbelt sedan ship spark speed speedometer steering submarine taxi tire tow traffic train van"
};

/** Icons whose first word belongs to a different category than the rest of their family. */
const NAME_OVERRIDES: Readonly<Record<string, IconFamilyCategoryId>> = {
  "add-reaction": "communication-social",
  "alarm-siren": "alerts-status",
  "app-store": "devices-hardware",
  "app-update": "system-settings",
  "arrow-keys": "devices-hardware",
  "audio-mixer": "media-entertainment",
  "beach-ball": "sports-leisure",
  "check-circle": "alerts-status",
  "check-in": "maps-travel",
  "clock-tower": "buildings-places",
  "cloud-drizzle": "nature-weather",
  "cloud-fog": "nature-weather",
  "cloud-hail": "nature-weather",
  "cloud-moon": "nature-weather",
  "cloud-snow": "nature-weather",
  "cloud-sun": "nature-weather",
  "cloud-sun-rain": "nature-weather",
  "compare-products": "commerce-finance",
  "compass-drawing": "science-education",
  "cookie-settings": "system-settings",
  "corner-radius": "design-creative",
  "delete-account": "people-accounts",
  "edit-profile": "people-accounts",
  "eye-care": "health-medical",
  "eye-chart": "health-medical",
  "eye-drop": "health-medical",
  "eye-surgery": "health-medical",
  "face-id": "security-identity",
  "face-mask": "health-medical",
  "face-scan": "security-identity",
  "flag-finish": "sports-leisure",
  "flash-sale": "commerce-finance",
  "floor-plan": "buildings-places",
  "food-delivery": "delivery-logistics",
  "forward-10": "media-entertainment",
  "free-shipping": "delivery-logistics",
  "globe": "maps-travel",
  "globe-stand": "maps-travel",
  "hand-soap": "health-medical",
  "hand-truck": "delivery-logistics",
  "health-insurance": "commerce-finance",
  "heart-monitor": "health-medical",
  "heart-pulse": "health-medical",
  "home-insurance": "commerce-finance",
  "home-loan": "commerce-finance",
  "hot-air-balloon": "transport-vehicles",
  "ice-skate": "sports-leisure",
  "light-mode": "system-settings",
  "link-in-bio": "communication-social",
  "menu-card": "food-drink",
  "moon-flag": "science-education",
  "oil-barrel": "delivery-logistics",
  "online-store": "commerce-finance",
  "pin-post": "communication-social",
  "power-drill": "tools-construction",
  "qr-pay": "commerce-finance",
  "radio-tower": "devices-hardware",
  "report-bug": "developer-code",
  "report-card": "science-education",
  "rice-cooker": "home-living",
  "scan-document": "files-documents",
  "scan-pay": "commerce-finance",
  "screen-reader": "system-settings",
  "secure-chat": "communication-social",
  "secure-payment": "commerce-finance",
  "send-back": "design-creative",
  "shift-schedule": "time-calendar",
  "smart-home": "home-living",
  "snow-globe": "sports-leisure",
  "space-heater": "home-living",
  "space-station": "science-education",
  "stars": "symbols-shapes",
  "stop-sign": "alerts-status",
  "sun-moon": "system-settings",
  "tax-document": "files-documents",
  "top-hat": "fashion-beauty",
  "verified-property": "buildings-places",
  "video-call": "communication-social",
  "video-meeting": "communication-social",
  "video-message": "communication-social",
  "voice-assistant": "ai-automation",
  "water-bottle": "food-drink",
  "water-drop": "nature-weather",
  "water-intake": "health-medical",
  "x-ray": "health-medical"
};

const HEAD_TO_CATEGORY: ReadonlyMap<string, IconFamilyCategoryId> = new Map(
  (Object.entries(CATEGORY_HEADS) as [IconFamilyCategoryId, string][]).flatMap(([category, heads]) =>
    heads
      .split(" ")
      .filter(Boolean)
      .map((head) => [head, category] as const)
  )
);

/** Logos are a single family, recognised by their `-logo` suffix. */
const LOGO_SUFFIX = "-logo";

export function resolveIconCategory(name: string): IconFamilyCategoryId {
  if (name.endsWith(LOGO_SUFFIX)) return "brands-logos";
  const override = NAME_OVERRIDES[name];
  if (override) return override;
  const category = HEAD_TO_CATEGORY.get(name.split("-")[0]!);
  if (!category) {
    throw new Error(
      `Icon "${name}" has no category. Add "${name.split("-")[0]}" to CATEGORY_HEADS, or the full name to NAME_OVERRIDES, in apps/website/src/data/icon-semantics.ts.`
    );
  }
  return category;
}

/** What each category's icons are used for; fills the summary sentence. */
const CATEGORY_USE: Readonly<Record<IconFamilyCategoryId, string>> = {
  "actions-editing": "actions such as creating, editing, saving, and removing content",
  "ai-automation": "AI features, assistants, and automated workflows",
  "alerts-status": "notifications, warnings, and status messages",
  "animals-pets": "animals, wildlife, and pet-related features",
  "arrows-navigation": "direction, movement, and navigation controls",
  "brands-logos": "referencing a brand or service",
  "buildings-places": "buildings, property, and landmarks",
  "business-productivity": "work, planning, and team processes",
  "cloud-infrastructure": "cloud services, hosting, and networking",
  "commerce-finance": "shopping, payments, and finance",
  "communication-social": "messaging, calls, and social features",
  "data-analytics": "charts, metrics, and reporting",
  "delivery-logistics": "shipping, orders, and fulfillment",
  "design-creative": "design tools, drawing, and text formatting",
  "developer-code": "development tools, code, and version control",
  "devices-hardware": "devices, peripherals, and hardware settings",
  "fashion-beauty": "clothing, accessories, and beauty products",
  "files-documents": "files, folders, and documents",
  "food-drink": "food, drinks, and cooking",
  "health-medical": "healthcare, medicine, and wellbeing",
  "home-living": "household items, furniture, and appliances",
  "interface-layout": "interface components and layout controls",
  "maps-travel": "maps, locations, and travel",
  "media-entertainment": "media playback, photos, and entertainment",
  "nature-weather": "weather, plants, and natural scenes",
  "people-accounts": "people, profiles, and account management",
  "science-education": "learning, science, and education",
  "security-identity": "security, authentication, and privacy",
  "sports-leisure": "sports, games, and leisure",
  "symbols-shapes": "shapes, symbols, and cultural motifs",
  "system-settings": "settings, themes, and display options",
  "time-calendar": "time, dates, and scheduling",
  "tools-construction": "tools, repairs, and construction work",
  "transport-vehicles": "vehicles, transport, and roads"
};

const CATEGORY_KEYWORDS: Readonly<Record<IconFamilyCategoryId, readonly string[]>> = {
  "actions-editing": ["action", "control"],
  "ai-automation": ["artificial intelligence", "assistant"],
  "alerts-status": ["status", "notification"],
  "animals-pets": ["animal", "wildlife"],
  "arrows-navigation": ["direction", "pointer"],
  "brands-logos": ["brand", "logo", "company"],
  "buildings-places": ["building", "architecture"],
  "business-productivity": ["work", "office"],
  "cloud-infrastructure": ["hosting", "network"],
  "commerce-finance": ["money", "payment"],
  "communication-social": ["message", "social"],
  "data-analytics": ["data", "report"],
  "delivery-logistics": ["shipping", "logistics"],
  "design-creative": ["design", "creative"],
  "developer-code": ["developer", "programming"],
  "devices-hardware": ["device", "hardware"],
  "fashion-beauty": ["style", "wear"],
  "files-documents": ["file", "document"],
  "food-drink": ["food", "meal"],
  "health-medical": ["health", "medical"],
  "home-living": ["home", "household"],
  "interface-layout": ["interface", "layout"],
  "maps-travel": ["travel", "trip"],
  "media-entertainment": ["media", "entertainment"],
  "nature-weather": ["nature", "weather"],
  "people-accounts": ["person", "account"],
  "science-education": ["science", "learning"],
  "security-identity": ["security", "protection"],
  "sports-leisure": ["sport", "game"],
  "symbols-shapes": ["symbol", "shape"],
  "system-settings": ["settings", "preferences"],
  "time-calendar": ["time", "schedule"],
  "tools-construction": ["tool", "repair"],
  "transport-vehicles": ["vehicle", "transport"]
};

/** Extra search words for common name parts. Each line is `word: synonym synonym`. */
const WORD_SYNONYMS: Readonly<Record<string, readonly string[]>> = Object.fromEntries(
  `
add: create new plus
alert: warning attention caution
arrow: direction pointer
award: prize achievement
bag: shopping purchase
bank: finance money
battery: power charge energy
bell: notification ring reminder alarm
blocked: forbidden denied stop
book: read library
bookmark: save favorite
box: package parcel
bug: issue defect debug
building: office architecture
bus: transit public transport
calendar: date schedule event planner
camera: photo picture capture
car: auto vehicle drive
card: payment billing
cart: shopping checkout basket
cash: money payment
chart: graph statistics report
chat: message conversation talk
check: done success verified tick approved
chevron: arrow caret direction
clock: time hour watch
close: dismiss exit cancel
cloud: storage online sync
code: programming developer source
copy: duplicate clone
currency: money exchange
dashboard: overview analytics panel
database: storage data records
delete: remove erase trash bin
delivery: shipping courier send
document: paper file text
download: save get import
edit: pencil modify change write
email: mail inbox message
face: emoji expression smiley
file: document paper
filter: refine funnel sort
folder: directory files
globe: world internet web earth
heart: love like favorite
help: question support assist
home: house main start
hospital: clinic medical emergency
info: information details about
key: access password unlock
location: pin place gps position
lock: secure private protected padlock
mail: email letter inbox envelope
map: navigation location guide
medical: health doctor clinic
menu: navigation list hamburger
message: chat text communication
music: audio song sound
off: disabled mute disable
open: unlocked expanded
payment: pay checkout billing
phone: call telephone mobile
photo: picture image
pin: pinned location mark
play: start video audio
plus: add new create
power: energy electric
price: cost amount tag
remove: delete minus take away
search: find lookup magnifier query
secure: safe protected locked
send: deliver submit paper plane
server: hosting backend rack
settings: preferences configuration gear options
share: send export social
shield: protection security guard defense
shopping: store buy purchase
star: favorite rating highlight
store: shop retail market
sync: refresh update synchronize
tag: label price category
time: clock duration schedule
timer: countdown stopwatch
trash: delete bin garbage remove
trend: growth analytics statistics
truck: delivery shipping lorry
upload: send export publish
user: person profile account member
users: people team group
video: movie film clip
wallet: money balance payment
warning: alert caution danger
wifi: wireless internet network signal
x: close cancel remove cross
zoom: magnify scale enlarge
`
    .trim()
    .split("\n")
    .map((line) => {
      const [word, rest] = line.split(": ");
      return [word!, rest!.split(" ")] as const;
    })
);

export interface IconSemantics {
  readonly categoryId: IconFamilyCategoryId;
  readonly keywords: readonly string[];
  readonly summary: string;
}

const MAX_KEYWORDS = 14;

export function toTitle(name: string): string {
  return name
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export function getIconSemantics(name: string): IconSemantics {
  const categoryId = resolveIconCategory(name);
  const words = name.split("-").filter(Boolean);
  const keywords = [
    ...new Set([
      ...words,
      ...words.flatMap((word) =>
        categoryId === "nature-weather" && word === "cloud" ? ["weather", "sky"] : (WORD_SYNONYMS[word] ?? [])
      ),
      ...CATEGORY_KEYWORDS[categoryId]
    ])
  ].slice(0, MAX_KEYWORDS);

  const title = toTitle(name.endsWith(LOGO_SUFFIX) ? name.slice(0, -LOGO_SUFFIX.length) : name);
  const summary =
    categoryId === "brands-logos"
      ? `${title} logo. The mark belongs to its owner and is not covered by the Slatico license.`
      : `${title} icon for ${CATEGORY_USE[categoryId]}.`;

  return { categoryId, keywords, summary };
}
