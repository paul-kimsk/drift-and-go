import * as THREE from 'three';

export const JET_SPECS = {
  f22: {
    id: 'f22',
    nameKr: 'F-22 랩터',
    nameEn: 'F-22 RAPTOR • STEALTH FIGHTER',
    cruiseSpeed: 132,    // ~475 km/h
    afterburnerSpeed: 200, // ~720 km/h
    turnRate: 1.05,
    wingtipX: 5.4,
    wingtipZ: -1.5,
    camDist: 14.2,
  },
  f35: {
    id: 'f35',
    nameKr: 'F-35 라이트닝 II',
    nameEn: 'F-35 LIGHTNING II • MULTIROLE STEALTH',
    cruiseSpeed: 122,    // ~440 km/h
    afterburnerSpeed: 185, // ~666 km/h
    turnRate: 1.25,      // Ultra nimble!
    wingtipX: 4.8,
    wingtipZ: -1.1,
    camDist: 13.5,
  },
  sr71: {
    id: 'sr71',
    nameKr: 'SR-71 블랙버드',
    nameEn: 'SR-71 BLACKBIRD • MACH 3.3 RECON',
    cruiseSpeed: 175,    // ~630 km/h
    afterburnerSpeed: 268, // ~965 km/h MACH 3!!
    turnRate: 0.82,
    wingtipX: 4.6,
    wingtipZ: -3.2,
    camDist: 17.0,
  },
  b2: {
    id: 'b2',
    nameKr: 'B-2 스피릿 폭격기',
    nameEn: 'B-2 SPIRIT • STEALTH FLYING WING',
    cruiseSpeed: 112,    // ~403 km/h
    afterburnerSpeed: 165, // ~594 km/h
    turnRate: 0.78,
    wingtipX: 8.2,
    wingtipZ: -2.6,
    camDist: 18.5,
  },
  b52: {
    id: 'b52',
    nameKr: '☢️ B-52 수직 핵폭격기',
    nameEn: 'B-52 STRATOFORTRESS • VERTICAL NUKE DROP',
    cruiseSpeed: 118,    // ~425 km/h heavy strategic bomber!
    afterburnerSpeed: 178, // ~640 km/h full throttle!
    turnRate: 0.74,
    wingtipX: 9.6,
    wingtipZ: -2.0,
    camDist: 20.5,
    verticalDrop: true,  // Drops nuclear bombs STRAIGHT DOWN vertically from bomb bay!
  },
  privatejet: {
    id: 'privatejet',
    nameKr: '👑 내 전용기 (VIP 프라이빗 제트)',
    nameEn: 'ROYAL VIP PRIVATE JET • G700 EDITION',
    cruiseSpeed: 138,      // ~497 km/h smooth luxury cruise!
    afterburnerSpeed: 215, // ~774 km/h supersonic VIP boost!
    turnRate: 1.12,        // Ultra smooth, stable handling!
    wingtipX: 7.6,
    wingtipZ: -1.6,
    camDist: 18.5,
    isPrivateJet: true,
  },
  policejet: {
    id: 'policejet',
    nameKr: '✈️🚨 경찰 비행기 (폴리스 인터셉터)',
    nameEn: 'POLICE INTERCEPTOR AIRCRAFT',
    cruiseSpeed: 120,
    afterburnerSpeed: 175,
    turnRate: 1.25,
    wingtipX: 5.8,
    wingtipZ: -1.4,
    camDist: 15.0,
  },
};

export const CAR_SPECS = {
  bugatti: {
    id: 'bugatti',
    nameKr: '부가티 시론',
    nameEn: 'BUGATTI CHIRON W16',
    defaultColor: '#0077ff',
    canFly: false,
    topSpeedNormal: 95,  // ~342 km/h
    topSpeedBoost: 118,  // ~425 km/h
    accelPower: 42,
    gears: 7,
    gearMaxSpeeds: [0, 22, 36, 52, 68, 84, 100, 118],
  },
  bentley: {
    id: 'bentley',
    nameKr: '벤틀리 컨티넨탈 GT',
    nameEn: 'BENTLEY CONTINENTAL GT W12',
    defaultColor: '#065f46', // British Racing Green!
    canFly: false,
    topSpeedNormal: 82,  // ~295 km/h
    topSpeedBoost: 102,  // ~367 km/h
    accelPower: 35,
    gears: 6,
    gearMaxSpeeds: [0, 20, 34, 49, 66, 84, 102],
  },
  rollsroyce: {
    id: 'rollsroyce',
    nameKr: '💎👑 롤스로이스 팬텀',
    nameEn: 'ROLLS-ROYCE PHANTOM VIII • V12',
    defaultColor: '#0b0f19', // Midnight Obsidian Black Two-Tone!
    canFly: false,
    topSpeedNormal: 86,  // ~310 km/h effortless 6.75L Twin-Turbo V12!
    topSpeedBoost: 108,  // ~389 km/h luxury Autobahn express!
    accelPower: 38,
    gears: 8,
    gearMaxSpeeds: [0, 18, 30, 44, 58, 72, 86, 98, 108],
  },
  tesla: {
    id: 'tesla',
    nameKr: '테슬라 로드스터 ✈️',
    nameEn: 'TESLA ROADSTER • FLYING EDITION',
    defaultColor: '#dc2626', // Signature Roadster Crimson Red!
    canFly: true,
    topSpeedNormal: 102, // ~367 km/h instant EV torque
    topSpeedBoost: 126,  // ~453 km/h SpaceX rocket boost!
    accelPower: 52,
    gears: 2,
    gearMaxSpeeds: [0, 58, 126],
  },
  tank: {
    id: 'tank',
    nameKr: '🪖 K2 흑표 탱크',
    nameEn: 'MAIN BATTLE TANK • 120MM CANNON',
    defaultColor: '#4b5b3a', // Military Olive Armor!
    canFly: false,
    isArmored: true,
    topSpeedNormal: 54,  // ~195 km/h turbo-charged drift tank!
    topSpeedBoost: 78,   // ~280 km/h nitro bulldozer tank!
    accelPower: 34,
    gears: 5,
    gearMaxSpeeds: [0, 15, 28, 42, 58, 78],
  },
  apc: {
    id: 'apc',
    nameKr: '🛡️ 8륜 장갑차 (K808)',
    nameEn: '8x8 ARMORED CARRIER • AMPHIBIOUS APC',
    defaultColor: '#4d5d43', // Tactical Military Olive Drab!
    canFly: false,
    isArmored: true,
    isAmphibious: true, // Real K808 APC swims smoothly across water with rear hydro-jets!
    topSpeedNormal: 72,
    topSpeedBoost: 98,
    accelPower: 42,
    gears: 6,
    gearMaxSpeeds: [0, 18, 34, 50, 68, 84, 98],
  },
  yacht: {
    id: 'yacht',
    nameKr: '🛥️ 럭셔리 슈퍼 요트',
    nameEn: 'SUPER YACHT • TWIN HYDRO-JET',
    defaultColor: '#f8fafc', // Gleaming Yacht Pearl White!
    canFly: false,
    isYacht: true,
    topSpeedNormal: 64,  // ~230 km/h high-speed luxury superyacht!
    topSpeedBoost: 96,   // ~345 km/h hydro-jet boost!
    accelPower: 38,
    gears: 4,
    gearMaxSpeeds: [0, 22, 44, 68, 96],
  },
  cybermonster: {
    id: 'cybermonster',
    nameKr: '🛻 사이버 몬스터 트럭',
    nameEn: 'CYBERTRUCK MONSTER • 66" TIRES',
    defaultColor: '#cbd5e1', // Brushed Stainless Steel Exoskeleton!
    canFly: false,
    isArmored: true,
    topSpeedNormal: 86,  // ~310 km/h beastly electric torque
    topSpeedBoost: 122,  // ~440 km/h rocket monster boost!
    accelPower: 68,
    gears: 6,
    gearMaxSpeeds: [0, 20, 40, 62, 84, 104, 122],
  },
  megamonster: {
    id: 'megamonster',
    nameKr: '🔥👑 5배 초대형 블랙불꽃 몬스터',
    nameEn: '5x TITAN BLACK FLAME PICKUP MONSTER TRUCK',
    defaultColor: '#0b0f19', // Sleek Jet Black with Blazing Side Flames!
    canFly: false,
    isArmored: true,
    topSpeedNormal: 92,
    topSpeedBoost: 132,
    accelPower: 72,
    gears: 6,
    gearMaxSpeeds: [0, 22, 44, 68, 92, 112, 132],
  },
  customcube: {
    id: 'customcube',
    nameKr: '🔫🔥 내 창작 8륜 큐브샷건 몬스터',
    nameEn: '8x8 CUSTOM 2x2x3 CUBE FRAME • GIANT SHOTGUN MONSTER',
    defaultColor: '#0b0f19', // Jet-Black & Flame 2x2x3 Cube Frame + 8 Monster Bus Wheels + Colossal Shotgun!
    canFly: false,
    isArmored: true,
    topSpeedNormal: 94,
    topSpeedBoost: 135,
    accelPower: 74,
    gears: 6,
    gearMaxSpeeds: [0, 24, 48, 72, 96, 116, 135],
  },
  militarycube: {
    id: 'militarycube',
    nameKr: '🪖🔫 밀리터리 무한궤도 큐브샷건',
    nameEn: 'MILITARY TRACKED CUBE SHOTGUN • CONVEYOR TREADS',
    defaultColor: '#4b5b3a', // Tactical Military Olive-Drab Camo — No Flames, Conveyor-Belt Tank Treads!
    canFly: false,
    isArmored: true,
    topSpeedNormal: 92,
    topSpeedBoost: 132,
    accelPower: 72,
    gears: 6,
    gearMaxSpeeds: [0, 22, 44, 68, 92, 112, 132],
  },
  railcube: {
    id: 'railcube',
    nameKr: '🛤️🚙 오프로드 레일 큐브카',
    nameEn: 'BLUE-WHITE CHECKERED OFF-ROAD TRACKED CUBE CAR',
    defaultColor: '#1d4ed8', // Vivid Royal Blue & Pure White Checkered Rectangle Cube Body + Black Rubber Trapezoid Tracks!
    canFly: false,
    isArmored: true,
    topSpeedNormal: 24.5, // ~88 normal cruise
    topSpeedBoost: 27.778, // EXACT 100 km/h full top speed!
    accelPower: 34,
    gears: 6,
    gearMaxSpeeds: [0, 6, 11, 16, 20, 24, 27.778],
  },
  onewheelcube: {
    id: 'onewheelcube',
    nameKr: '🟨 2m×2m×2m 골드 히든 1륜 큐브',
    nameEn: '2M × 2M × 2M SOLID GOLD HIDDEN 1-WHEEL CUBE',
    defaultColor: '#fbbf24',
    canFly: false,
    isArmored: false,
    topSpeedNormal: 72,
    topSpeedBoost: 105,
    accelPower: 58,
    gears: 6,
    gearMaxSpeeds: [0, 18, 36, 54, 72, 88, 105],
  },
  rectmonster: {
    id: 'rectmonster',
    nameKr: '🟦⬜ 4륜 블루·화이트 렉탱글 몬스터',
    nameEn: 'BLUE & WHITE 4x4 RECTANGLE MONSTER TRUCK',
    defaultColor: '#2563eb',
    canFly: false,
    isArmored: true,
    topSpeedNormal: 86,
    topSpeedBoost: 124,
    accelPower: 72,
    gears: 6,
    gearMaxSpeeds: [0, 20, 42, 64, 86, 106, 124],
  },
  rectcar: {
    id: 'rectcar',
    nameKr: '🟦⬜ 블루·화이트 렉탱글 카 (일반차)',
    nameEn: 'BLUE & WHITE RECTANGLE CAR • STREET VERSION',
    defaultColor: '#2563eb',
    canFly: false,
    isArmored: true,
    topSpeedNormal: 76,
    topSpeedBoost: 108,
    accelPower: 58,
    gears: 6,
    gearMaxSpeeds: [0, 18, 36, 56, 76, 94, 108],
  },
  monsterbike: {
    id: 'monsterbike',
    nameKr: '🌈🏍️ 틸팅 렉탱글 몬스터 바이크 (2륜·무지개)',
    nameEn: 'TILTING RECTANGLE MONSTER BIKE • 2x MONSTER WHEELS & RAINBOW LED',
    defaultColor: '#0f172a',
    canFly: false,
    isBike: true,
    isArmored: true,
    topSpeedNormal: 92,
    topSpeedBoost: 132,
    accelPower: 76,
    gears: 6,
    gearMaxSpeeds: [0, 22, 46, 70, 94, 114, 132],
  },
  rainbowmonster: {
    id: 'rainbowmonster',
    nameKr: '🌈🚗 무지개 LED 렉탱글 카 (일반휠)',
    nameEn: 'RAINBOW LED RECTANGLE CAR • NORMAL WHEELS & RAINBOW LED BOARDS',
    defaultColor: '#0f172a',
    canFly: false,
    isArmored: true,
    topSpeedNormal: 82,
    topSpeedBoost: 118,
    accelPower: 68,
    gears: 6,
    gearMaxSpeeds: [0, 20, 40, 62, 82, 100, 118],
  },
  rainbowtruck: {
    id: 'rainbowtruck',
    nameKr: '🌈🛻 무지개 LED 4륜 몬스터 트럭',
    nameEn: 'RAINBOW LED 4x4 RECTANGLE MONSTER TRUCK',
    defaultColor: '#0f172a',
    canFly: false,
    isArmored: true,
    topSpeedNormal: 90,
    topSpeedBoost: 128,
    accelPower: 76,
    gears: 6,
    gearMaxSpeeds: [0, 22, 44, 68, 90, 110, 128],
  },
  treasurevan: {
    id: 'treasurevan',
    nameKr: '🚐💎 보물 밴 ([9] 금·다이아·현금)',
    nameEn: 'TREASURE VAN • PRESS [9] FOR GOLD, DIAMONDS & CASH',
    defaultColor: '#1e3a8a',
    canFly: false,
    isArmored: false,
    topSpeedNormal: 72,
    topSpeedBoost: 104,
    accelPower: 52,
    gears: 6,
    gearMaxSpeeds: [0, 16, 34, 52, 70, 88, 104],
  },
  flatsolar: {
    id: 'flatsolar',
    nameKr: '☀️📐 평평한 태양광 6륜차 (라이트없음)',
    nameEn: 'FLAT SOLAR PANEL 6-WHEEL CAR • NO LIGHTS',
    defaultColor: '#f8fafc',
    canFly: false,
    isArmored: false,
    topSpeedNormal: 54,
    topSpeedBoost: 80,
    accelPower: 38,
    gears: 4,
    gearMaxSpeeds: [0, 16, 34, 54, 80],
  },
  synthwave: {
    id: 'synthwave',
    nameKr: '🤖⚡ 신스웨이브 배틀로봇 (은색 톱날 · 400km/h)',
    nameEn: 'SYNTHWAVE COMBAT ROBOT • SILVER SAW BLADE • 400 KM/H',
    defaultColor: '#0f172a',
    canFly: false,
    isArmored: true,
    topSpeedNormal: 57,
    topSpeedBoost: 57,
    accelPower: 72,
    gears: 6,
    gearMaxSpeeds: [0, 18, 36, 54, 72, 92, 112],
  },
  railsynth: {
    id: 'railsynth',
    nameKr: '⛓️🪚 납작 레일 신스웨이브 (은색 전기톱 · 5~9 손목 · 400km/h)',
    nameEn: 'FLAT RAIL SYNTHWAVE • SILVER WRIST CHAINSAW & [5-9] WRISTS',
    defaultColor: '#0f172a',
    canFly: false,
    isArmored: true,
    topSpeedNormal: 57,
    topSpeedBoost: 57,
    accelPower: 74,
    gears: 6,
    gearMaxSpeeds: [0, 18, 36, 54, 72, 92, 112],
  },
  railsynthpure: {
    id: 'railsynthpure',
    nameKr: '🤖🔥 레일 신스웨이브 (화염방사기[9] · 배기공격[4] · 톱 없음)',
    nameEn: 'RAIL SYNTHWAVE FLAME BOT • NO SAW · [9] FLAME GUNS · [4] EXHAUST',
    defaultColor: '#0f172a',
    canFly: false,
    isArmored: true,
    topSpeedNormal: 57,
    topSpeedBoost: 57,
    accelPower: 74,
    gears: 6,
    gearMaxSpeeds: [0, 18, 36, 54, 72, 92, 112],
  },
  synthcreative: {
    id: 'synthcreative',
    nameKr: '⚡🔨 신스웨이브 플리퍼·해머 (톱 없음 · [8] 플리퍼 · [9] 플라즈마 해머)',
    nameEn: 'SYNTHWAVE FLIPPER-HAMMER • NO SAW · [8] FLIPPER · [9] HAMMER',
    defaultColor: '#0f172a',
    canFly: false,
    isArmored: true,
    topSpeedNormal: 57,
    topSpeedBoost: 57,
    accelPower: 74,
    gears: 6,
    gearMaxSpeeds: [0, 18, 36, 54, 72, 92, 112],
  },
  tractor: {
    id: 'tractor',
    nameKr: '🚜🌾 농장 대형 트랙터',
    nameEn: 'HEAVY-DUTY FARM TRACTOR • HIGH-TORQUE DIESEL',
    defaultColor: '#15803d',
    canFly: false,
    isArmored: true,
    topSpeedNormal: 52,
    topSpeedBoost: 76,
    accelPower: 64,
    gears: 5,
    gearMaxSpeeds: [0, 14, 28, 42, 56, 76],
  },
  lawnmower: {
    id: 'lawnmower',
    nameKr: '🌿🚜 잔디깎이 (라이딩 모어)',
    nameEn: 'RIDING LAWNMOWER • SPINNING BLADE & GRASS SPRAY',
    defaultColor: '#dc2626',
    canFly: false,
    isArmored: false,
    topSpeedNormal: 46,
    topSpeedBoost: 72,
    accelPower: 54,
    gears: 4,
    gearMaxSpeeds: [0, 14, 28, 46, 72],
  },
  thrustssc: {
    id: 'thrustssc',
    nameKr: '🚀🔥 스러스트 SSC 세계최고속 제트카 (1,228km/h)',
    nameEn: 'THRUST SSC • WORLD FASTEST CAR (MACH 1.02 · 1,228 KM/H)',
    defaultColor: '#0f172a',
    canFly: false,
    isArmored: true,
    fuelBurnMult: 1.6,
    topSpeedNormal: 135, // ~948 km/h twin-turbofan cruise
    topSpeedBoost: 175,  // Exact 1,228 km/h (Mach 1.02) World Land Speed Record!
    accelPower: 115,
    gears: 7,
    gearMaxSpeeds: [0, 28, 56, 86, 115, 142, 160, 175],
  },
  solarcar: {
    id: 'solarcar',
    nameKr: '☀️🔋 6륜 태양광 솔라카',
    nameEn: '6-WHEELED SOLAR-PANELED CRUISER CAR',
    defaultColor: '#f8fafc',
    canFly: false,
    isArmored: false,
    fuelBurnMult: 0.0,   // 100% Self-Charging Solar Electric Power!
    topSpeedNormal: 18,  // Calm, relaxed ~126 km/h solar car cruise (slower & smoother!)
    topSpeedBoost: 27,   // ~190 km/h solar power boost!
    accelPower: 22,
    gears: 5,
    gearMaxSpeeds: [0, 6, 12, 18, 23, 27],
  },
  passengercar: {
    id: 'passengercar',
    nameKr: '🚗 일반 승용차',
    nameEn: 'NORMAL PASSENGER CAR • EVERYDAY 4-DOOR SEDAN',
    defaultColor: '#cbd5e1',
    canFly: false,
    topSpeedNormal: 58,
    topSpeedBoost: 76,
    accelPower: 34,
    gears: 6,
    gearMaxSpeeds: [0, 14, 28, 42, 54, 66, 76],
  },
  yamaha: {
    id: 'yamaha',
    nameKr: '🏍️💙 야마하 YZF-R1M 슈퍼바이크',
    nameEn: 'YAMAHA YZF-R1M • RACING BLUE SUPERBIKE',
    defaultColor: '#0047ab',
    canFly: false,
    isBike: true,
    topSpeedNormal: 112,
    topSpeedBoost: 145,
    accelPower: 82,
    gears: 6,
    gearMaxSpeeds: [0, 26, 52, 78, 102, 124, 145],
  },
  policecar: {
    id: 'policecar',
    nameKr: '🚓⚡ 람보르기니 레부엘토 경찰차',
    nameEn: 'LAMBORGHINI REVUELTO • POLICE INTERCEPTOR',
    defaultColor: '#f8fafc',
    canFly: false,
    isArmored: true,
    topSpeedNormal: 98,
    topSpeedBoost: 124,
    accelPower: 58,
    gears: 7,
    gearMaxSpeeds: [0, 22, 40, 58, 76, 94, 110, 124],
  },
  policebike: {
    id: 'policebike',
    nameKr: '🏍️👮 경찰 오토바이',
    nameEn: 'POLICE PURSUIT MOTORCYCLE',
    defaultColor: '#0f172a',
    canFly: false,
    topSpeedNormal: 82,
    topSpeedBoost: 108,
    accelPower: 56,
    gears: 6,
    gearMaxSpeeds: [0, 20, 38, 56, 74, 92, 108],
  },
  policeplane: {
    id: 'policeplane',
    nameKr: '✈️🚨 경찰 비행기',
    nameEn: 'POLICE PURSUIT AIRPLANE',
    defaultColor: '#f8fafc',
    canFly: true,
    isArmored: true,
    topSpeedNormal: 50,
    topSpeedBoost: 66.67,
    accelPower: 46,
    gears: 4,
    gearMaxSpeeds: [0, 20, 38, 52, 66.67],
  },
  limousine: {
    id: 'limousine',
    nameKr: '🎩🚘 시장님 리무진',
    nameEn: 'MAYOR VIP STRETCH LIMOUSINE',
    defaultColor: '#090d16',
    canFly: false,
    isArmored: true,
    topSpeedNormal: 72,
    topSpeedBoost: 98,
    accelPower: 44,
    gears: 6,
    gearMaxSpeeds: [0, 16, 32, 48, 64, 80, 98],
  },
  thiefcar: {
    id: 'thiefcar',
    nameKr: '🦹‍♂️🖤 도둑 블랙 스포츠카',
    nameEn: 'JET-BLACK GETAWAY THIEF CAR',
    defaultColor: '#05070b',
    canFly: false,
    topSpeedNormal: 86,
    topSpeedBoost: 112,
    accelPower: 55,
    gears: 6,
    gearMaxSpeeds: [0, 20, 38, 56, 74, 92, 112],
  },
  huracansto: {
    id: 'huracansto',
    nameKr: '🏎️🧡 람보르기니 우라칸 STO',
    nameEn: 'LAMBORGHINI HURACAN STO • V10 TRACK',
    defaultColor: '#0284c7',
    canFly: false,
    topSpeedNormal: 96,
    topSpeedBoost: 122,
    accelPower: 57,
    gears: 7,
    gearMaxSpeeds: [0, 22, 40, 58, 76, 94, 108, 122],
  },
  aventadorgold: {
    id: 'aventadorgold',
    nameKr: '🏆🏎️ 골든 람보르기니 아벤타도르',
    nameEn: '24K GOLDEN LAMBORGHINI AVENTADOR SVJ • V12',
    defaultColor: '#facc15',
    canFly: false,
    topSpeedNormal: 100,
    topSpeedBoost: 126,
    accelPower: 60,
    gears: 7,
    gearMaxSpeeds: [0, 24, 42, 60, 78, 96, 112, 126],
  },
  cybertruck: {
    id: 'cybertruck',
    nameKr: '📐 테슬라 사이버트럭',
    nameEn: 'TESLA CYBERTRUCK • CYBERBEAST TRI-MOTOR',
    defaultColor: '#d1d5db', // Authentic Brushed Stainless Steel!
    canFly: false,
    isArmored: true,
    topSpeedNormal: 92,  // ~331 km/h tri-motor Cyberbeast!
    topSpeedBoost: 118,  // ~425 km/h electric boost!
    accelPower: 52,
    gears: 2,
    gearMaxSpeeds: [0, 56, 118],
  },
  bmwi8: {
    id: 'bmwi8',
    nameKr: '⚡ BMW i8 쿠페',
    nameEn: 'BMW i8 • HYBRID SUPERCAR',
    defaultColor: '#f8fafc', // Crystal White + Electric i-Blue Accents!
    canFly: false,
    topSpeedNormal: 92,  // ~331 km/h hybrid surge
    topSpeedBoost: 118,  // ~425 km/h eDrive boost!
    accelPower: 47,
    gears: 6,
    gearMaxSpeeds: [0, 22, 40, 58, 76, 96, 118],
  },
  porsche911: {
    id: 'porsche911',
    nameKr: '🏎️ 포르쉐 911 카레라 S',
    nameEn: 'PORSCHE 911 CARRERA S (992)',
    defaultColor: '#dc2626', // Iconic Guards Red!
    canFly: false,
    topSpeedNormal: 96,  // ~345 km/h twin-turbo flat-6
    topSpeedBoost: 122,  // ~439 km/h Sport Plus PDK boost!
    accelPower: 49,
    gears: 8,
    gearMaxSpeeds: [0, 20, 34, 48, 62, 76, 90, 106, 122],
  },
  buggy: {
    id: 'buggy',
    nameKr: '🏜️ 오프로드 버기',
    nameEn: 'SAHARA DUNE BUGGY • V8',
    defaultColor: '#f97316', // Desert Rally Orange!
    canFly: false,
    topSpeedNormal: 78,  // ~281 km/h dune-shredding rally speed
    topSpeedBoost: 106,  // ~382 km/h desert turbo boost!
    accelPower: 48,
    gears: 5,
    gearMaxSpeeds: [0, 20, 38, 58, 82, 106],
  },
  motorcycle: {
    id: 'motorcycle',
    nameKr: '🏍️ 슈퍼 오토바이 (4,000km/h)',
    nameEn: 'HYPER-MACH SUPERBIKE • 4,000 KM/H',
    defaultColor: '#ef4444', // MotoGP Crimson Racing Red!
    canFly: false,
    isBike: true,
    topSpeedNormal: 260,      // Insane hyper-speed cruise!
    topSpeedBoost: 420,       // Rocket Mach-3 boost!
    speedDisplayScale: 2.646, // Rockets speedometer smoothly up to 4,000 KM/H!
    fuelBurnMult: 1.9,        // High-speed Superbike guzzles fuel much faster!
    accelPower: 145,
    gears: 8,
    gearMaxSpeeds: [0, 45, 90, 140, 195, 255, 315, 370, 420],
  },
  dirtbike: {
    id: 'dirtbike',
    nameKr: '🏁 오프로드 오토바이',
    nameEn: 'MX-450 OFF-ROAD DIRTBIKE',
    defaultColor: '#84cc16', // Neon Motocross Lime!
    canFly: false,
    isBike: true,
    topSpeedNormal: 82,  // ~295 km/h desert motocross speed
    topSpeedBoost: 110,  // ~396 km/h nitro dirt wheelie boost!
    accelPower: 54,
    gears: 5,
    gearMaxSpeeds: [0, 20, 40, 62, 86, 110],
  },
  drone: {
    id: 'drone',
    nameKr: '🛸 탑승형 드론',
    nameEn: 'RIDEABLE PASSENGER QUADCOPTER',
    defaultColor: '#38bdf8', // Futuristic Aero Cyan!
    canFly: true,
    isDrone: true,
    topSpeedNormal: 88,  // ~317 km/h sky-gliding drone
    topSpeedBoost: 120,  // ~432 km/h quad-turbine boost!
    accelPower: 54,
    gears: 2,
    gearMaxSpeeds: [0, 60, 120],
  },
  excavator: {
    id: 'excavator',
    nameKr: '🏗️ 포크레인 (굴삭기)',
    nameEn: 'HEAVY HYDRAULIC EXCAVATOR',
    defaultColor: '#eab308', // Construction Caterpillar Yellow!
    canFly: false,
    isArmored: true,
    topSpeedNormal: 46,  // ~165 km/h turbo construction crawler!
    topSpeedBoost: 70,   // ~252 km/h nitro excavator!
    accelPower: 32,
    gears: 4,
    gearMaxSpeeds: [0, 14, 28, 46, 70],
  },
  dumptruck: {
    id: 'dumptruck',
    nameKr: '🚚 초대형 덤프트럭',
    nameEn: 'HEAVY QUARRY DUMP TRUCK',
    defaultColor: '#f59e0b', // Industrial Amber Yellow!
    canFly: false,
    isArmored: true,
    topSpeedNormal: 58,  // ~208 km/h heavy V12 diesel haul!
    topSpeedBoost: 84,   // ~302 km/h turbo dump truck!
    accelPower: 34,
    gears: 5,
    gearMaxSpeeds: [0, 16, 30, 46, 64, 84],
  },
  amphibious: {
    id: 'amphibious',
    nameKr: '🚤 수륙양용 자동차',
    nameEn: 'AMPHIBIOUS HYDRO-SPORTS CAR',
    defaultColor: '#06b6d4', // Ocean Aqua Teal!
    canFly: false,
    isAmphibious: true,
    topSpeedNormal: 84,  // ~302 km/h land & sea speed!
    topSpeedBoost: 112,  // ~403 km/h hydro-jet boost!
    accelPower: 46,
    gears: 6,
    gearMaxSpeeds: [0, 20, 38, 56, 74, 92, 112],
  },
  rv: {
    id: 'rv',
    nameKr: '🚐 럭셔리 캠핑카 RV',
    nameEn: 'LUXURY MOTORHOME RV • [8+9] ENTER INSIDE',
    defaultColor: '#f8fafc', // Pearl White Camper with Gold Accent Stripe!
    canFly: false,
    isRV: true,
    topSpeedNormal: 66,  // ~238 km/h touring motorhome!
    topSpeedBoost: 92,   // ~331 km/h turbo RV highway cruiser!
    accelPower: 36,
    gears: 6,
    gearMaxSpeeds: [0, 18, 34, 50, 66, 80, 92],
  },
  pickup: {
    id: 'pickup',
    nameKr: '🛻 랩터 픽업트럭',
    nameEn: 'OFF-ROAD V8 PICKUP TRUCK',
    defaultColor: '#1d4ed8', // Ford Performance Velocity Blue!
    canFly: false,
    topSpeedNormal: 82,  // ~295 km/h supercharged V8 pickup!
    topSpeedBoost: 110,  // ~396 km/h nitro Raptor boost!
    accelPower: 46,
    gears: 6,
    gearMaxSpeeds: [0, 20, 38, 56, 74, 92, 110],
  },
  towercrane: {
    id: 'towercrane',
    nameKr: '🏗️ 타워크레인',
    nameEn: 'GIANT MOBILE TOWER CRANE • [6-9] CONTROL',
    defaultColor: '#eab308', // Construction Tower Crane Yellow!
    canFly: false,
    isArmored: true,
    topSpeedNormal: 38,  // Heavy mobile crawler crane!
    topSpeedBoost: 62,
    accelPower: 28,
    gears: 4,
    gearMaxSpeeds: [0, 12, 24, 38, 62],
  },
  customjet: {
    id: 'customjet',
    nameKr: '⚡🔥 제트 사이버 i8 (4,000km/h · 연료엔진)',
    nameEn: 'JET CYBER i8 • FUEL ENGINE • 4,000 KM/H',
    defaultColor: '#e2e8f0', // Stainless Cyber Silver + Neon Cyan i8 Glow!
    canFly: true,            // Flies smoothly with [SPACE] & [E]!
    topSpeedNormal: 260,     // Exact same speed as the Superbike (4,000 km/h)!
    topSpeedBoost: 420,
    speedDisplayScale: 2.646,
    fuelBurnMult: 1.9,       // Real high-output fuel engine (matches Superbike)!
    accelPower: 145,
    gears: 8,
    gearMaxSpeeds: [0, 45, 90, 140, 195, 255, 315, 370, 420],
  },
  hovercar: {
    id: 'hovercar',
    nameKr: '🛸 골드 에어 호버카',
    nameEn: 'GOLD WHEEL-LESS AIR HOVER CAR • FLY',
    defaultColor: '#facc15', // Gleaming Metallic Gold!
    canFly: true,            // Flies through the air with [Q/SPACE] & [E]!
    isAmphibious: true,      // Glides over water & land with ZERO wheels!
    topSpeedNormal: 118,     // ~425 km/h frictionless air-cushion cruise!
    topSpeedBoost: 168,      // ~605 km/h compressed-air turbo jet!
    accelPower: 64,
    gears: 3,
    gearMaxSpeeds: [0, 60, 118, 168],
  },
  gokart: {
    id: 'gokart',
    nameKr: '🏎️ 엔진 고카트',
    nameEn: '2-STROKE RACING ENGINE GO-KART',
    defaultColor: '#ef4444', // Racing Kart Red!
    canFly: false,
    isGoKart: true,
    noNitro: true,           // Pure engine Go-Kart — NO nitro boost!
    topSpeedNormal: 24,      // ~86 km/h realistic, easy-to-control go-kart!
    topSpeedBoost: 24,
    accelPower: 24,
    gears: 4,
    gearMaxSpeeds: [0, 8, 14, 19, 24],
  },
  jeep: {
    id: 'jeep',
    nameKr: '🚙 지프 랭글러 4x4',
    nameEn: 'JEEP WRANGLER RUBICON 4x4 OFF-ROAD',
    defaultColor: '#3f6212', // Iconic Tactical Army Olive Green!
    canFly: false,
    topSpeedNormal: 86,
    topSpeedBoost: 118,
    accelPower: 52,
    gears: 6,
    gearMaxSpeeds: [0, 20, 38, 56, 74, 96, 118],
  },
  monsterbus: {
    id: 'monsterbus',
    nameKr: '🚌 8륜 파란버스 몬스터',
    nameEn: '8x8 BLUE CITY BUS MONSTER TRUCK • BLACK COAL & CRUSH',
    defaultColor: '#1d4ed8', // Seoul Blue City Bus!
    canFly: false,
    isArmored: true,
    topSpeedNormal: 71.23,  // Exact 500 km/h normal driving speed! (71.23 * 1.95 * 3.6 = 500.0)
    topSpeedBoost: 142.46,  // Exact 1,000 km/h Nitro boost speed! (142.46 * 1.95 * 3.6 = 1,000.0)
    accelPower: 96,
    gears: 6,
    gearMaxSpeeds: [0, 35, 70, 105, 139, 208, 278],
  },
  trackedbus: {
    id: 'trackedbus',
    nameKr: '🚜 무한궤도 산악 몬스터',
    nameEn: 'ARMORED TRACKED MOUNTAIN MONSTER BUS • ALL-TERRAIN',
    defaultColor: '#0284c7', // Alpine Expedition Cobalt Blue!
    canFly: false,
    isArmored: true,
    topSpeedNormal: 92,
    topSpeedBoost: 132,
    accelPower: 72,
    gears: 6,
    gearMaxSpeeds: [0, 22, 44, 68, 92, 112, 132],
  },
  citybus: {
    id: 'citybus',
    nameKr: '🚌 2층 시티투어 버스',
    nameEn: 'DOUBLE-DECKER CITY TOUR BUS',
    defaultColor: '#dc2626', // Iconic Double-Decker Tour Bus Red!
    canFly: false,
    topSpeedNormal: 72,
    topSpeedBoost: 102,
    accelPower: 40,
    gears: 6,
    gearMaxSpeeds: [0, 16, 32, 48, 64, 82, 102],
  },
  taxi: {
    id: 'taxi',
    nameKr: '🚕 서울 총알 택시',
    nameEn: 'SEOUL EXPRESS TURBO TAXI',
    defaultColor: '#f97316', // Iconic Seoul International Taxi Orange!
    canFly: false,
    topSpeedNormal: 92,
    topSpeedBoost: 124,
    accelPower: 54,
    gears: 6,
    gearMaxSpeeds: [0, 22, 42, 62, 82, 104, 124],
  },
  dragracer: {
    id: 'dragracer',
    nameKr: '🏁 4x4 핑크·블루 V12 드래그 레이서',
    nameEn: '4x4 BIG-WHEEL PINK & BLUE V12 DRAG RACER • 1,400 KM/H',
    defaultColor: '#ec4899', // Neon Hot Pink + Electric Blue V12 Dragster!
    canFly: false,
    topSpeedNormal: 138, // ~969 km/h blistering dragster speed!
    topSpeedBoost: 205,  // ~1,440 km/h Nitro drag-strip rocket!
    accelPower: 158,     // Explosive 4x4 AWD V12 launch acceleration!
    gears: 7,
    gearMaxSpeeds: [0, 34, 68, 102, 138, 165, 188, 205],
  },
  f1car: {
    id: 'f1car',
    nameKr: '🏎️ F1 포뮬러 레이스카',
    nameEn: 'GRAND PRIX FORMULA 1 OPEN-WHEEL • DRS & PIT STOP',
    defaultColor: '#dc2626', // Iconic Scuderia F1 Racing Red!
    canFly: false,
    topSpeedNormal: 134, // ~940 km/h Grand Prix straightaway speed!
    topSpeedBoost: 190,  // ~1,334 km/h DRS + ERS Nitro!
    accelPower: 138,     // Razor-sharp F1 launch!
    gears: 8,
    gearMaxSpeeds: [0, 26, 52, 78, 104, 128, 152, 174, 190],
  },
  indoorquad: {
    id: 'indoorquad',
    nameKr: '🛵 실내용 4륜 오토바이',
    nameEn: 'INDOOR 4-WHEEL MINI QUAD • HOUSE OK!',
    defaultColor: '#38bdf8', // Clean Indoor Sky Blue!
    canFly: false,
    isIndoorAllowed: true,   // Allowed to drive freely INSIDE the 3-Story House!
    topSpeedNormal: 34,      // ~122 km/h snappy fast indoor quad!
    topSpeedBoost: 48,       // ~173 km/h zippy turbo boost!
    accelPower: 38,
    gears: 4,
    gearMaxSpeeds: [0, 12, 24, 36, 48],
  },
  airportcart: {
    id: 'airportcart',
    nameKr: '♿ 공항 전동 카트',
    nameEn: 'AIRPORT ELECTRIC MOBILITY CART • INDOOR OK!',
    defaultColor: '#f8fafc', // Clean Airport White & Sky Blue!
    canFly: false,
    isIndoorAllowed: true,   // Allowed to drive freely INSIDE the Mega Airport Terminal & House!
    topSpeedNormal: 26,
    topSpeedBoost: 42,
    accelPower: 26,
    gears: 3,
    gearMaxSpeeds: [0, 10, 26, 42],
  },
  hauler: {
    id: 'hauler',
    nameKr: '🚛 몬스터 트럭 수송 트럭',
    nameEn: 'HEAVY MONSTER TRUCK CARRIER • LOWBOY HAULER',
    defaultColor: '#dc2626', // Bold Hauler Red & Chrome!
    canFly: false,
    isArmored: true,
    topSpeedNormal: 64,
    topSpeedBoost: 92,
    accelPower: 34,
    gears: 6,
    gearMaxSpeeds: [0, 14, 28, 44, 62, 78, 92],
  },
};

function createCrackedGlassTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 256);

  const cx = 190;
  const cy = 140;

  ctx.strokeStyle = 'rgba(235, 248, 255, 0.92)';
  for (let i = 0; i < 24; i++) {
    const ang = (i / 24) * Math.PI * 2 + (Math.random() - 0.5) * 0.16;
    const len = 55 + Math.random() * 190;
    ctx.lineWidth = i % 3 === 0 ? 2.6 : 1.3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    let px = cx;
    let py = cy;
    const steps = 5;
    for (let s = 1; s <= steps; s++) {
      const jitter = (Math.random() - 0.5) * 14;
      px = cx + Math.cos(ang) * (len * (s / steps)) + jitter;
      py = cy + Math.sin(ang) * (len * (s / steps)) + jitter;
      ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  [22, 46, 78, 118].forEach((r, idx) => {
    ctx.lineWidth = idx === 0 ? 2.2 : 1.1;
    ctx.beginPath();
    for (let i = 0; i <= 20; i++) {
      const a = (i / 20) * Math.PI * 2;
      const rr = r + (Math.random() - 0.5) * 8;
      const x = cx + Math.cos(a) * rr;
      const y = cy + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  });

  const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 34);
  grad.addColorStop(0, 'rgba(255,255,255,0.85)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(cx - 40, cy - 40, 80, 80);

  return new THREE.CanvasTexture(c);
}

function makeDeformableBox(w, h, d, sx, sy, sz, mat) {
  const geo = new THREE.BoxGeometry(w, h, d, sx, sy, sz);
  const posAttr = geo.attributes.position;
  const orig = new Float32Array(posAttr.array.length);
  orig.set(posAttr.array);
  geo.userData.origPositions = orig;
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export class SportsCarModel {
  constructor(scene, paintHex = '#0077ff', carType = 'bugatti') {
    this.scene = scene;
    this.root = new THREE.Group();
    scene.add(this.root);

    this.bodyGroup = new THREE.Group();
    this.root.add(this.bodyGroup);

    this.carType = carType;
    this.spec = CAR_SPECS[carType] || CAR_SPECS.bugatti;
    this.jetType = 'f22';
    this.jetSpec = JET_SPECS.f22;
    this.crackTex = createCrackedGlassTexture();

    this.deformableMeshes = [];
    this.detachableParts = {};
    this.flyingDebris = [];
    this.detachedNames = new Set();

    this.health = { front: 100, rear: 100, left: 100, right: 100, engine: 100 };

    this.basePaintColor = new THREE.Color(paintHex);
    this.mudLevel = 0;       // 0..1 overall mud level (max of body & tire tread)
    this.bodyMudLevel = 0;   // 0..1 moderate, even mud on car body (Mountain only; 0 on monster trucks)
    this.tireMudLevel = 0;   // 0..1 mud on rubber tire tread bottom (Mountain only; sheds on asphalt!)
    this.waterSpotLevel = 0; // 0..1 accumulated rain water droplets & streaks on body/glass!
    this.bodyMudOverlayMats = [];
    this.tireMudOverlayMats = [];
    this.waterOverlayMats = [];
    this.tireMat = null;

    this.paintMat = new THREE.MeshPhysicalMaterial({
      color: paintHex,
      metalness: 0.68,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    this.secondaryMat = new THREE.MeshPhysicalMaterial({
      color: '#0e131f',
      metalness: 0.6,
      roughness: 0.24,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
    });
    this.carbonMat = new THREE.MeshStandardMaterial({
      color: '#151820',
      metalness: 0.48,
      roughness: 0.38,
    });
    this.darkTrimMat = new THREE.MeshStandardMaterial({
      color: '#0a0d14',
      metalness: 0.3,
      roughness: 0.72,
    });
    this.glassMat = new THREE.MeshPhysicalMaterial({
      color: '#091122',
      metalness: 0.25,
      roughness: 0.06,
      transmission: 0.28,
      clearcoat: 1.0,
    });
    this.chromeMat = new THREE.MeshStandardMaterial({
      color: '#f1f5f9',
      metalness: 0.96,
      roughness: 0.1,
    });

    this.wheels = [];
    this.frontWheelPivots = [];
    this.brakeCalipers = [];
    this.boostFlames = [];
    this.customBrakeMats = [];
    this.underbodyFlames = [];
    this.underbodyFireLight = null;
    this.smokeTankOrb = null;
    this.hoverThrusters = [];
    this.flightWings = [];
    this.activeWingBlade = null;
    this.tankTurret = null;
    this.droneRotors = [];
    this.excavatorJoints = null;
    this.jetGroup = null;
    this.jetAfterburners = [];
    this.jetLight = null;
    this.jetMorph = 0;
    this.airSuspY = 0;
    this.airSuspVy = 0;
    this.airSuspRoll = 0;
    this.airSuspRollVel = 0;
    this.airSuspPitch = 0;
    this.airSuspPitchVel = 0;
    this._prevSpeedForSusp = 0;
    this.rectSuspGroup = null;
    this.rectSuspLinks = [];
    this.monsterBikeWheelTiltGroup = null;
    this.monsterBikeHandlebar = null;
    this.monsterBikeServoHorn = null;
    this.monsterBikeTiltPistons = [];
    this.rainbowLightMats = [];
    this.rainbowRimMats = [];
    this.vanRearDoorL = null;
    this.vanRearDoorR = null;
    this.vanDoorOpenTimer = 0;
    this.flatSolarLightsGroup = null;
    this.synthwaveSpinner = null;
    this.railChainsawTeeth = [];
    this.railChainsawPhase = 0;
    this.railSynthJoints = null;
    this.railFlameGunCones = [];
    this.railRearGunFlash = null;
    this.synthFlipperArm = null;
    this.synthHammerArm = null;
    this.synthFlipperTimer = 0;
    this.synthHammerTimer = 0;
    this.tractorBeacon = null;
    this.lawnmowerBlade = null;

    this._buildCurrentCar();
    this._buildDirtAndWaterOverlay();
    this._buildFighterJetRig();
    this.root.scale.setScalar(1.0);
  }

  _isMonsterTruckNoMud() {
    return (
      this.carType === 'cybermonster' ||
      this.carType === 'megamonster' ||
      this.carType === 'customcube' ||
      this.carType === 'militarycube' ||
      this.carType === 'onewheelcube' ||
      this.carType === 'rectmonster' ||
      this.carType === 'rectcar' ||
      this.carType === 'monsterbike' ||
      this.carType === 'rainbowmonster' ||
      this.carType === 'rainbowtruck' ||
      this.carType === 'treasurevan' ||
      this.carType === 'thrustssc' ||
      this.carType === 'solarcar' ||
      this.carType === 'flatsolar' ||
      this.carType === 'synthwave' ||
      this.carType === 'railsynth' ||
      this.carType === 'railsynthpure' ||
      this.carType === 'synthcreative' ||
      this.carType === 'tractor' ||
      this.carType === 'lawnmower' ||
      this.carType === 'railcar' ||
      this.carType === 'cybertruck' ||
      this.carType === 'monsterbus' ||
      this.carType === 'trackedbus'
    );
  }

  _buildDirtAndWaterOverlay() {
    // 1. Even, moderate mud splatter texture for regular car bodies (speckles evenly spread, not overly heavy!)
    if (!SportsCarModel._mudTex) {
      const mc = document.createElement('canvas');
      mc.width = 256;
      mc.height = 256;
      const mctx = mc.getContext('2d');
      mctx.clearRect(0, 0, 256, 256);
      const cols = 8;
      const rows = 8;
      for (let gy = 0; gy < rows; gy++) {
        for (let gx = 0; gx < cols; gx++) {
          const baseX = ((gx + 0.5) / cols) * 256;
          const baseY = ((gy + 0.5) / rows) * 256;
          for (let k = 0; k < 3; k++) {
            const x = baseX + (Math.random() - 0.5) * 26;
            const y = baseY + (Math.random() - 0.5) * 26;
            const r = 2.2 + Math.random() * 5.8;
            mctx.fillStyle =
              k === 0
                ? 'rgba(110, 74, 38, 0.72)'
                : k === 1
                  ? 'rgba(136, 94, 52, 0.62)'
                  : 'rgba(84, 54, 28, 0.68)';
            mctx.beginPath();
            mctx.ellipse(x, y, r, r * (0.55 + Math.random() * 0.6), Math.random() * Math.PI, 0, Math.PI * 2);
            mctx.fill();
          }
        }
      }
      SportsCarModel._mudTex = new THREE.CanvasTexture(mc);
    }

    // 1b. Rubber tire tread mud texture (mud clinging ONLY to the rolling tire tread bottom, NOT sidewalls!)
    if (!SportsCarModel._tireTreadMudTex) {
      const tc = document.createElement('canvas');
      tc.width = 256;
      tc.height = 256;
      const tctx = tc.getContext('2d');
      tctx.clearRect(0, 0, 256, 256);
      tctx.fillStyle = 'rgba(105, 70, 38, 0.3)';
      tctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 160; i++) {
        const x = Math.random() * 256;
        const y = Math.random() * 256;
        const w = 6 + Math.random() * 20;
        const h = 3 + Math.random() * 10;
        tctx.fillStyle =
          i % 3 === 0
            ? 'rgba(124, 84, 44, 0.88)'
            : i % 3 === 1
              ? 'rgba(92, 60, 30, 0.86)'
              : 'rgba(150, 108, 62, 0.78)';
        tctx.beginPath();
        tctx.ellipse(x, y, w * 0.5, h * 0.5, (Math.random() - 0.5) * 0.5, 0, Math.PI * 2);
        tctx.fill();
      }
      SportsCarModel._tireTreadMudTex = new THREE.CanvasTexture(tc);
      SportsCarModel._tireTreadMudTex.wrapS = THREE.RepeatWrapping;
      SportsCarModel._tireTreadMudTex.wrapT = THREE.RepeatWrapping;
    }

    // 2. Procedural Rain Water-Spot & Streak Canvas Texture (for hood, roof & side panels!)
    if (!SportsCarModel._waterTex) {
      const wc = document.createElement('canvas');
      wc.width = 256;
      wc.height = 256;
      const wctx = wc.getContext('2d');
      wctx.clearRect(0, 0, 256, 256);
      for (let i = 0; i < 150; i++) {
        const x = Math.random() * 256;
        const y = Math.random() * 256;
        const r = 3 + Math.random() * 10;
        wctx.strokeStyle = 'rgba(224, 242, 254, 0.85)';
        wctx.lineWidth = 1.8;
        wctx.beginPath();
        wctx.arc(x, y, r, 0, Math.PI * 2);
        wctx.stroke();
        wctx.fillStyle = 'rgba(186, 230, 253, 0.45)';
        wctx.fill();
        if (i % 3 === 0) {
          wctx.fillStyle = 'rgba(224, 242, 254, 0.52)';
          wctx.fillRect(x - 1, y, 2.2, 12 + Math.random() * 18);
        }
      }
      SportsCarModel._waterTex = new THREE.CanvasTexture(wc);
    }

    this.bodyMudOverlayMats = [];
    this.tireMudOverlayMats = [];
    this.waterOverlayMats = [];

    const isBigBus = this.carType === 'monsterbus' || this.carType === 'trackedbus' || this.carType === 'citybus';
    const isCyberMonster = this.carType === 'cybermonster';
    const sideW = isBigBus ? 9.2 : isCyberMonster ? 5.2 : 4.2;
    const sideH = isBigBus ? 2.1 : isCyberMonster ? 1.15 : 0.88;
    const sideX = isBigBus ? 1.46 : isCyberMonster ? 1.24 : 1.09;
    const sideY = isBigBus ? 2.15 : isCyberMonster ? 1.65 : 0.72;

    // Light coat of mud ONLY on the left & right body sides for ALL vehicles including monster trucks (NO tire mud!)
    const bodyMudMat = new THREE.MeshBasicMaterial({
      map: SportsCarModel._mudTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      side: THREE.DoubleSide,
    });
    this.bodyMudOverlayMats.push(bodyMudMat);

    [-1, 1].forEach((side) => {
      const mPlane = new THREE.Mesh(new THREE.PlaneGeometry(sideW, sideH), bodyMudMat);
      mPlane.position.set(side * sideX, sideY, 0);
      mPlane.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      this.bodyGroup.add(mPlane);
    });

    // Rain water-spot / streak overlays on hood/roof & sides!
    const waterMat = new THREE.MeshBasicMaterial({
      map: SportsCarModel._waterTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.waterOverlayMats.push(waterMat);
    const roofW = isBigBus ? 2.55 : 1.85;
    const roofL = isBigBus ? 8.2 : 3.6;
    const roofY = isBigBus ? 3.88 : 1.24;
    const wTop = new THREE.Mesh(new THREE.PlaneGeometry(roofW, roofL), waterMat);
    wTop.rotation.x = -Math.PI / 2;
    wTop.position.set(0, roofY, 0);
    this.bodyGroup.add(wTop);
    [-1, 1].forEach((side) => {
      const wSide = new THREE.Mesh(new THREE.PlaneGeometry(sideW, sideH * 0.9), waterMat);
      wSide.position.set(side * (sideX + 0.02), sideY + (isBigBus ? 0.55 : 0.2), 0);
      wSide.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      this.bodyGroup.add(wSide);
    });
  }

  updateDirtAndWater(dt, onMountainDirt, onAsphalt, isRaining, speed) {
    // Mud, dust, AND water spots disabled on ALL vehicles per user request (always spotless & shiny!)
    if (this.mudLevel !== 0 || this.bodyMudLevel !== 0 || this.tireMudLevel !== 0 || this.waterSpotLevel !== 0) {
      this.mudLevel = 0;
      this.bodyMudLevel = 0;
      this.tireMudLevel = 0;
      this.waterSpotLevel = 0;
      this._applyDirtVisuals();
    }
  }

  washClean() {
    this.mudLevel = 0;
    this.bodyMudLevel = 0;
    this.tireMudLevel = 0;
    this.waterSpotLevel = 0;
    this._applyDirtVisuals();
  }

  _applyDirtVisuals() {
    // Zero mud/dust AND zero water stains on ALL vehicles (body & tires stay 100% spotless!)
    for (const mat of this.bodyMudOverlayMats) mat.opacity = 0;
    for (const mat of this.tireMudOverlayMats) mat.opacity = 0;
    for (const mat of this.waterOverlayMats) mat.opacity = 0;

    if (this.paintMat && this.basePaintColor) {
      this.paintMat.color.copy(this.basePaintColor);
      this.paintMat.roughness = 0.16;
      this.paintMat.clearcoat = 1.0;
    }

    if (this.tireMat) {
      this.tireMat.color.set('#111317');
      this.tireMat.roughness = 0.9;
    }
  }

  /**
   * Hot-swap the 3D car model cleanly between 'bugatti', 'bentley', and 'tesla'!
   */
  setCarType(carType, keepCustomColor = false) {
    this.carType = carType;
    this.spec = CAR_SPECS[carType] || CAR_SPECS.bugatti;
    this.jetType = 'f22';
    this.jetSpec = JET_SPECS.f22;
    if (!keepCustomColor) {
      this.basePaintColor = new THREE.Color(this.spec.defaultColor);
      this.paintMat.color.set(this.spec.defaultColor);
    }
    this.mudLevel = 0;
    this.waterSpotLevel = 0;

    // Clear old body & wheel meshes cleanly
    for (const d of this.flyingDebris) this.scene.remove(d.mesh);
    this.flyingDebris.length = 0;

    while (this.bodyGroup.children.length > 0) {
      this.bodyGroup.remove(this.bodyGroup.children[0]);
    }
    for (const w of this.wheels) {
      if (w.pivot && w.pivot.parent) w.pivot.parent.remove(w.pivot);
    }
    if (this.rectSuspGroup) {
      this.root.remove(this.rectSuspGroup);
      this.rectSuspGroup = null;
    }
    this.rectSuspLinks = [];
    if (this.monsterBikeWheelTiltGroup) {
      this.root.remove(this.monsterBikeWheelTiltGroup);
      this.monsterBikeWheelTiltGroup = null;
    }
    this.monsterBikeHandlebar = null;
    this.monsterBikeServoHorn = null;
    this.monsterBikeTiltPistons = [];
    this.rainbowLightMats = [];
    this.rectMonsterTailGroup = null;
    this.rectMonsterTailBlade = null;
    this.vanRearDoorL = null;
    this.vanRearDoorR = null;
    this.vanDoorOpenTimer = 0;
    this.flatSolarLightsGroup = null;
    this.synthwaveSpinner = null;
    this.railChainsawTeeth = [];
    this.railChainsawPhase = 0;
    this.railSynthJoints = null;
    this.railFlameGunCones = [];
    this.railRearGunFlash = null;
    this.synthFlipperArm = null;
    this.synthHammerArm = null;
    this.synthFlipperTimer = 0;
    this.synthHammerTimer = 0;
    this.railCubeCleats = [];
    this.railCubeRollers = [];
    this.tractorBeacon = null;
    this.lawnmowerBlade = null;
    this.bodyGroup.position.set(0, 0, 0);
    this.bodyGroup.rotation.set(0, 0, 0);
    this.wheels = [];
    this.frontWheelPivots = [];
    this.brakeCalipers = [];
    this.deformableMeshes = [];
    this.detachableParts = {};
    this.detachedNames.clear();
    this.boostFlames = [];
    this.customBrakeMats = [];
    this.underbodyFlames = [];
    this.underbodyFireLight = null;
    this.smokeTankOrb = null;
    this.hoverThrusters = [];
    this.flightWings = [];
    this.activeWingBlade = null;
    this.tankTurret = null;
    this.droneRotors = [];
    this.excavatorJoints = null;
    this.mechMode = false;
    this.mechMorph = 0;
    this.mechWalkPhase = 0;
    if (this.mechGroup) {
      this.root.remove(this.mechGroup);
      this.mechGroup = null;
    }
    if (this.parachuteGroup) {
      this.root.remove(this.parachuteGroup);
      this.parachuteGroup = null;
    }
    this.parachuteScale = 0;
    this.dragChuteGroup = null;
    this.dragChuteScale = 0;
    this.health = { front: 100, rear: 100, left: 100, right: 100, engine: 100 };

    this._buildCurrentCar();
    this._buildDirtAndWaterOverlay();
    this._applyDirtVisuals();
    this.root.scale.setScalar(1.0);
    if (this.carType === 'gokart') {
      this._buildGoKartMechRig();
    }
    if (this.carType === 'customjet') {
      this._buildParachuteRig();
    }
    if (this.carType === 'monsterbus' || this.carType === 'trackedbus') {
      this._buildMonsterBusSpecialRig();
    }
  }

  /**
   * 🔥🖤 3D UNDERBODY FLAME JETS ([7]) + PRESSURIZED SMOKE COLLECTION ORB ([9]/[8]) FOR MONSTER BUSES!
   */
  _buildMonsterBusSpecialRig() {
    this.rearFireOuterMat = new THREE.MeshBasicMaterial({
      color: '#ff4500',
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.rearFireInnerMat = new THREE.MeshBasicMaterial({
      color: '#fef08a',
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const outerConeGeo = new THREE.ConeGeometry(0.92, 5.4, 12, 1, true);
    outerConeGeo.rotateX(-Math.PI / 2); // Point straight BACKWARD (-Z)!
    outerConeGeo.translate(0, 0, -2.7);
    const innerConeGeo = new THREE.ConeGeometry(0.5, 3.6, 10, 1, true);
    innerConeGeo.rotateX(-Math.PI / 2);
    innerConeGeo.translate(0, 0, -1.8);

    // 4 roaring rear-facing flame jets shooting powerfully OUT THE BACK of the Monster Bus ([7] Orange / [6] Blue)!
    const jetCoords = [
      [-1.08, 2.25, -4.92, 0.04],
      [1.08, 2.25, -4.92, -0.04],
      [-0.58, 1.48, -4.95, 0.02],
      [0.58, 1.48, -4.95, -0.02],
    ];
    jetCoords.forEach(([x, y, z, yawOff]) => {
      const grp = new THREE.Group();
      grp.position.set(x, y, z);
      grp.rotation.y = yawOff;
      grp.add(new THREE.Mesh(outerConeGeo, this.rearFireOuterMat), new THREE.Mesh(innerConeGeo, this.rearFireInnerMat));
      grp.visible = false;
      this.bodyGroup.add(grp);
      this.underbodyFlames.push(grp);
    });

    this.underbodyFireLight = new THREE.PointLight('#ff5500', 0, 38);
    this.underbodyFireLight.position.set(0, 2.0, -6.8);
    this.bodyGroup.add(this.underbodyFireLight);

    // Smoke storage is fully internal inside the bus chassis/underbody (no external orb/balloon!)
    this.smokeTankOrb = null;
  }

  /**
   * 🪂 GIANT 3D RACING PARACHUTE FOR JET CYBER i8 ([U] Vertical Free-Fall -> [8] Deploy Parachute!)
   */
  _buildParachuteRig() {
    this.parachuteGroup = new THREE.Group();
    this.parachuteGroup.visible = false;
    this.parachuteGroup.scale.set(0.01, 0.01, 0.01);

    // Vibrant striped 3D Parachute Canopy Dome!
    const pc = document.createElement('canvas');
    pc.width = 512;
    pc.height = 256;
    const pctx = pc.getContext('2d');
    const stripeCols = ['#ef4444', '#f8fafc', '#38bdf8', '#facc15'];
    for (let i = 0; i < 16; i++) {
      pctx.fillStyle = stripeCols[i % stripeCols.length];
      pctx.fillRect(i * 32, 0, 32, 256);
    }
    const canopyMat = new THREE.MeshStandardMaterial({
      map: new THREE.CanvasTexture(pc),
      side: THREE.DoubleSide,
      roughness: 0.65,
    });
    const canopy = new THREE.Mesh(
      new THREE.SphereGeometry(4.4, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
      canopyMat
    );
    canopy.position.set(0, 5.4, 0);
    this.parachuteGroup.add(canopy);

    // 8 Taut Suspension Cords linking the Canopy Rim to the Jet Cyber i8 Roof!
    const cordMat = new THREE.MeshBasicMaterial({ color: '#e2e8f0' });
    for (let k = 0; k < 8; k++) {
      const ang = (k / 8) * Math.PI * 2;
      const topP = new THREE.Vector3(Math.cos(ang) * 4.2, 5.3, Math.sin(ang) * 4.2);
      const botP = new THREE.Vector3(Math.cos(ang) * 0.75, 1.05, Math.sin(ang) * 0.95);
      const len = topP.distanceTo(botP);
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, len, 5), cordMat);
      cord.position.copy(topP).add(botP).multiplyScalar(0.5);
      cord.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), topP.clone().sub(botP).normalize());
      this.parachuteGroup.add(cord);
    }

    this.root.add(this.parachuteGroup);
  }

  toggleMechMode() {
    if (this.carType !== 'gokart') return false;
    this.mechMode = !this.mechMode;
    return this.mechMode;
  }

  /**
   * 🤖 GIANT 3D GO-KART TRANSFORMER MECHA ROBOT ([P] Transform · [Shift] Twin Arm Plasma Lasers!)
   */
  _buildGoKartMechRig() {
    this.mechGroup = new THREE.Group();
    this.mechGroup.visible = false;
    this.mechGroup.scale.set(0.01, 0.01, 0.01);

    const armorRed = this.paintMat; // Matches Go-Kart red / custom paint!
    const darkFrame = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.78, roughness: 0.28 });
    const goldMat = new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.35, metalness: 0.85, roughness: 0.2 });
    const coreGlow = new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0ea5e9', emissiveIntensity: 2.8 });
    const visorGlow = new THREE.MeshBasicMaterial({ color: '#38bdf8' });

    // Armored Torso & Glowing Cyan Arc-Reactor Chest Core + Back Jet Thrusters
    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.55, 1.2), armorRed);
    torso.position.set(0, 3.15, 0);
    torso.castShadow = true;
    const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.85, 0.32), darkFrame);
    chestPlate.position.set(0, 3.25, 0.56);
    const arcCore = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 16), coreGlow);
    arcCore.rotation.x = Math.PI / 2;
    arcCore.position.set(0, 3.28, 0.7);
    const waist = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.6, 0.92), darkFrame);
    waist.position.set(0, 2.2, 0);
    const jetPack = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.15, 0.65), darkFrame);
    jetPack.position.set(0, 3.3, -0.78);
    // Shoulders
    [-1.25, 1.25].forEach((sx) => {
      const sh = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.65, 1.05), armorRed);
      sh.position.set(sx, 3.78, 0);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.14, 1.08), goldMat);
      trim.position.set(sx, 4.12, 0);
      this.mechGroup.add(sh, trim);
    });

    // Mecha Head with Glowing Visor & Golden V-Crest Antenna!
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.78, 0.85), armorRed);
    head.position.set(0, 4.42, 0.05);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.22, 0.14), visorGlow);
    visor.position.set(0, 4.46, 0.46);
    [-1, 1].forEach((side) => {
      const crest = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 0.08), goldMat);
      crest.position.set(side * 0.26, 4.82, 0.44);
      crest.rotation.z = side * 0.45;
      this.mechGroup.add(crest);
    });

    // Articulated Left & Right Striding Armored Legs!
    const makeMechLeg = (side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.56, 2.05, 0);
      const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.58, 1.05, 0.65), darkFrame);
      thigh.position.set(0, -0.52, 0);
      const shin = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.05, 0.78), armorRed);
      shin.position.set(0, -1.45, 0.04);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.34, 1.28), darkFrame);
      foot.position.set(0, -1.92, 0.22);
      const knee = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.32, 0.25), goldMat);
      knee.position.set(0, -1.0, 0.42);
      pivot.add(thigh, shin, foot, knee);
      this.mechGroup.add(pivot);
      return pivot;
    };
    this.mechLegL = makeMechLeg(-1);
    this.mechLegR = makeMechLeg(1);

    // Articulated Twin Laser Cannon Arms + 45m Blazing Plasma Laser Beams ([Shift]!)
    const laserOuterMat = new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const laserCoreMat = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const beamOuterGeo = new THREE.CylinderGeometry(0.24, 0.16, 46, 10, 1, true);
    beamOuterGeo.rotateX(Math.PI / 2);
    beamOuterGeo.translate(0, 0, 23);
    const beamCoreGeo = new THREE.CylinderGeometry(0.09, 0.06, 46, 8, 1, true);
    beamCoreGeo.rotateX(Math.PI / 2);
    beamCoreGeo.translate(0, 0, 23);

    const makeMechArm = (side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 1.38, 3.52, 0);
      const upper = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.92, 0.52), darkFrame);
      upper.position.set(0, -0.45, 0);
      const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.02, 0.62), armorRed);
      forearm.position.set(0, -1.32, 0.08);
      const cannonRing = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.32, 12), coreGlow);
      cannonRing.position.set(0, -1.85, 0.08);

      // Blazing Laser Beam shooting straight out of the arm cannon when arm raises forward!
      const beamGroup = new THREE.Group();
      beamGroup.position.set(0, -1.98, 0.08);
      beamGroup.rotation.x = Math.PI / 2;
      beamGroup.add(new THREE.Mesh(beamOuterGeo, laserOuterMat), new THREE.Mesh(beamCoreGeo, laserCoreMat));
      beamGroup.visible = false;

      pivot.add(upper, forearm, cannonRing, beamGroup);
      this.mechGroup.add(pivot);
      return { pivot, beamGroup };
    };
    const armL = makeMechArm(-1);
    const armR = makeMechArm(1);
    this.mechArmL = armL.pivot;
    this.mechArmR = armR.pivot;
    this.mechLaserL = armL.beamGroup;
    this.mechLaserR = armR.beamGroup;
    this.mechLaserLight = new THREE.PointLight('#38bdf8', 0, 32);
    this.mechLaserLight.position.set(0, 3.2, 3.2);

    this.mechGroup.add(torso, chestPlate, arcCore, waist, jetPack, head, visor, this.mechLaserLight);
    this.root.add(this.mechGroup);
  }

  setJetType(jetType) {
    this.jetType = jetType;
    this.jetSpec = JET_SPECS[jetType] || JET_SPECS.f22;
    if (this.jetGroup) {
      while (this.jetGroup.children.length > 0) {
        this.jetGroup.remove(this.jetGroup.children[0]);
      }
      this.jetAfterburners = [];
      this._populateFighterJetGeometry(this.jetType);
    }
  }

  _buildFighterJetRig() {
    this.jetGroup = new THREE.Group();
    this.jetGroup.visible = false;
    this.jetGroup.scale.set(0.01, 0.01, 0.01);
    this.root.add(this.jetGroup);
    this._populateFighterJetGeometry(this.jetType);
  }

  _addAfterburnersToJet(offsets, zPos, outerRadius, outerLen, outerCol, innerCol, darkMat) {
    const nozzleGeo = new THREE.CylinderGeometry(outerRadius * 0.9, outerRadius * 1.05, 0.75, 14);
    nozzleGeo.rotateX(Math.PI / 2);

    const abOuterGeo = new THREE.ConeGeometry(outerRadius, outerLen, 12, 1, true);
    abOuterGeo.rotateX(-Math.PI / 2);
    abOuterGeo.translate(0, 0, -outerLen / 2);
    const abInnerGeo = new THREE.ConeGeometry(outerRadius * 0.55, outerLen * 0.65, 10, 1, true);
    abInnerGeo.rotateX(-Math.PI / 2);
    abInnerGeo.translate(0, 0, -outerLen * 0.325);

    const abOuterMat = new THREE.MeshBasicMaterial({
      color: outerCol,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const abInnerMat = new THREE.MeshBasicMaterial({
      color: innerCol,
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.jetAbOuterMat = abOuterMat;
    this.jetAbInnerMat = abInnerMat;
    this.jetDefaultOuterCol = outerCol;
    this.jetDefaultInnerCol = innerCol;

    this.jetAfterburners = [];
    offsets.forEach((nx) => {
      const nozzle = new THREE.Mesh(nozzleGeo, darkMat);
      nozzle.position.set(nx, 0.88, zPos);
      this.jetGroup.add(nozzle);

      const ab = new THREE.Group();
      ab.position.set(nx, 0.88, zPos - 0.32);
      ab.add(new THREE.Mesh(abOuterGeo, abOuterMat), new THREE.Mesh(abInnerGeo, abInnerMat));
      this.jetGroup.add(ab);
      this.jetAfterburners.push(ab);
    });

    this.jetLight = new THREE.PointLight(outerCol, 18, 40);
    this.jetLight.position.set(0, 1.0, zPos - 1.6);
    this.jetGroup.add(this.jetLight);
  }

  _populateFighterJetGeometry(type) {
    const darkStealth = new THREE.MeshStandardMaterial({ color: '#0b0f19', metalness: 0.65, roughness: 0.38 });
    const canopyGold = new THREE.MeshPhysicalMaterial({
      color: '#fbbf24',
      emissive: '#0284c7',
      emissiveIntensity: 0.45,
      metalness: 0.88,
      roughness: 0.08,
      clearcoat: 1.0,
    });
    const navRedMat = new THREE.MeshBasicMaterial({ color: '#ef4444' });
    const navGreenMat = new THREE.MeshBasicMaterial({ color: '#22c55e' });

    if (type === 'policejet') {
      // ==================== ✈️🚨 POLICE INTERCEPTOR AIRCRAFT (전투기 기종!) ====================
      const whiteMat = new THREE.MeshPhysicalMaterial({ color: '#f8fafc', metalness: 0.35, roughness: 0.2, clearcoat: 0.9 });
      const navyMat = new THREE.MeshPhysicalMaterial({ color: '#0f172a', metalness: 0.55, roughness: 0.25, clearcoat: 0.85 });
      const blueMat = new THREE.MeshStandardMaterial({ color: '#2563eb', metalness: 0.4, roughness: 0.25 });
      const fus = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.82, 8.6, 14), whiteMat);
      fus.rotation.x = Math.PI / 2;
      fus.scale.set(1.25, 0.85, 1);
      fus.position.set(0, 1.0, 0.2);
      const belly = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.42, 7.2), navyMat);
      belly.position.set(0, 0.65, 0.0);
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.68, 2.8, 14), navyMat);
      nose.rotation.x = Math.PI / 2;
      nose.scale.set(1.25, 0.85, 1);
      nose.position.set(0, 1.0, 5.85);
      const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.62, 14, 10), canopyGold);
      canopy.scale.set(0.95, 0.62, 2.45);
      canopy.position.set(0, 1.56, 2.1);

      const mainWing = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.18, 2.55), whiteMat);
      mainWing.position.set(0, 0.96, -0.35);
      const stripeL = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.21, 2.6), blueMat);
      stripeL.position.set(-3.9, 0.96, -0.35);
      const stripeR = stripeL.clone();
      stripeR.position.x = 3.9;
      const tailWing = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.14, 1.3), navyMat);
      tailWing.position.set(0, 1.02, -3.7);
      const finL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.1, 1.75), navyMat);
      finL.position.set(-1.15, 1.95, -3.55);
      finL.rotation.z = 0.22;
      const finR = finL.clone();
      finR.position.x = 1.15;
      finR.rotation.z = -0.22;

      // Flashing Red & Blue Police Emergency Strobes on Wingtips + Dorsal Spine!
      this.policeJetRedMat = new THREE.MeshBasicMaterial({ color: '#ff1122' });
      this.policeJetBlueMat = new THREE.MeshBasicMaterial({ color: '#00b4ff' });
      const tipR = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), this.policeJetRedMat);
      tipR.position.set(-5.85, 1.0, -0.4);
      const tipB = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), this.policeJetBlueMat);
      tipB.position.set(5.85, 1.0, -0.4);
      const spineRed = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.22, 0.35), this.policeJetRedMat);
      spineRed.position.set(-0.34, 1.78, -0.1);
      const spineBlue = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.22, 0.35), this.policeJetBlueMat);
      spineBlue.position.set(0.34, 1.78, -0.1);

      this.jetGroup.add(fus, belly, nose, canopy, mainWing, stripeL, stripeR, tailWing, finL, finR, tipR, tipB, spineRed, spineBlue);
      this._addAfterburnersToJet([-0.68, 0.68], -4.25, 0.44, 3.6, '#38bdf8', '#ffffff', darkStealth);
      return;
    }

    if (type === 'sr71') {
      // ==================== SR-71 BLACKBIRD (MACH 3.3 TITANIUM RECON) ====================
      const blackMat = new THREE.MeshPhysicalMaterial({ color: '#111622', metalness: 0.72, roughness: 0.32, clearcoat: 0.45 });
      const redTrim = new THREE.MeshStandardMaterial({ color: '#dc2626', emissive: '#991b1b', emissiveIntensity: 0.4 });

      // Iconic ultra-long slender Mach 3 fuselage + razor needle nose!
      const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.74, 9.6, 12), blackMat);
      fuselage.rotation.x = Math.PI / 2;
      fuselage.scale.set(1.25, 0.72, 1);
      fuselage.position.set(0, 0.9, 0.2);
      fuselage.castShadow = true;

      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.62, 3.8, 12), blackMat);
      nose.rotation.x = Math.PI / 2;
      nose.scale.set(1.25, 0.72, 1);
      nose.position.set(0, 0.9, 6.8);

      // Chine side fairings running along the nose
      const chine = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 8.8), blackMat);
      chine.position.set(0, 0.84, 1.4);

      const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.56, 14, 10), canopyGold);
      canopy.scale.set(0.75, 0.55, 2.4);
      canopy.position.set(0, 1.28, 3.6);

      // Swept Double-Delta Rear Wings
      const wingShape = new THREE.Shape();
      wingShape.moveTo(0, 1.8);
      wingShape.lineTo(4.4, -3.2);
      wingShape.lineTo(4.1, -4.4);
      wingShape.lineTo(0, -4.1);
      wingShape.closePath();
      const wGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.12, bevelEnabled: false });
      wGeo.rotateX(Math.PI / 2);
      const rWing = new THREE.Mesh(wGeo, blackMat);
      rWing.position.set(0.4, 0.88, -0.4);
      const lWing = rWing.clone();
      lWing.scale.x = -1;
      lWing.position.x = -0.4;

      // Signature Wide-Spaced Twin Colossal J58 Turbo-Ramjet Engine Nacelles + Inlet Shock Cones!
      const nacGeo = new THREE.CylinderGeometry(0.62, 0.58, 5.4, 14);
      nacGeo.rotateX(Math.PI / 2);
      const coneGeo = new THREE.ConeGeometry(0.42, 1.6, 12);
      coneGeo.rotateX(Math.PI / 2);

      const tailShape = new THREE.Shape();
      tailShape.moveTo(0, 0);
      tailShape.lineTo(2.1, 0);
      tailShape.lineTo(1.2, 2.1);
      tailShape.lineTo(0.2, 2.1);
      tailShape.closePath();
      const tGeo = new THREE.ExtrudeGeometry(tailShape, { depth: 0.1, bevelEnabled: false });
      tGeo.rotateY(Math.PI / 2);

      [-2.35, 2.35].forEach((nx) => {
        const nac = new THREE.Mesh(nacGeo, blackMat);
        nac.position.set(nx, 0.88, -1.8);
        nac.castShadow = true;
        const spike = new THREE.Mesh(coneGeo, redTrim);
        spike.position.set(nx, 0.88, 1.35);
        // Iconic inward-canted Blackbird vertical tails mounted right on top of the engine nacelles!
        const fin = new THREE.Mesh(tGeo, blackMat);
        fin.position.set(nx, 1.35, -2.5);
        fin.rotation.z = Math.sign(nx) * 0.28;
        this.jetGroup.add(nac, spike, fin);
      });

      const navL = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), navRedMat);
      navL.position.set(-4.6, 0.88, -3.2);
      const navR = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), navGreenMat);
      navR.position.set(4.6, 0.88, -3.2);

      this.jetGroup.add(fuselage, nose, chine, canopy, rWing, lWing, navL, navR);
      this._addAfterburnersToJet([-2.35, 2.35], -4.55, 0.48, 5.8, '#a855f7', '#38bdf8', darkStealth);
      return;
    }

    if (type === 'b2') {
      // ==================== B-2 SPIRIT STEALTH FLYING WING BOMBER ====================
      const bomberMat = new THREE.MeshPhysicalMaterial({ color: '#1e2430', metalness: 0.6, roughness: 0.35, clearcoat: 0.4 });
      const b2Shape = new THREE.Shape();
      // Classic B-2 Sawtooth Flying Wing Boomerang Contour!
      b2Shape.moveTo(0, 3.4);
      b2Shape.lineTo(8.2, -1.8);
      b2Shape.lineTo(8.0, -2.9);
      b2Shape.lineTo(5.0, -1.8);
      b2Shape.lineTo(3.4, -2.9);
      b2Shape.lineTo(1.6, -1.7);
      b2Shape.lineTo(0, -2.8);
      b2Shape.lineTo(-1.6, -1.7);
      b2Shape.lineTo(-3.4, -2.9);
      b2Shape.lineTo(-5.0, -1.8);
      b2Shape.lineTo(-8.0, -2.9);
      b2Shape.lineTo(-8.2, -1.8);
      b2Shape.closePath();

      const wingGeo = new THREE.ExtrudeGeometry(b2Shape, { depth: 0.38, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.12 });
      wingGeo.rotateX(Math.PI / 2);
      const bodyWing = new THREE.Mesh(wingGeo, bomberMat);
      bodyWing.position.set(0, 1.1, 0);
      bodyWing.castShadow = true;

      // Central blended cockpit hump + iconic 4-pane wraparound stealth cockpit glass!
      const hump = new THREE.Mesh(new THREE.SphereGeometry(1.75, 16, 12), bomberMat);
      hump.scale.set(1.2, 0.46, 2.2);
      hump.position.set(0, 1.25, 0.65);

      const glassStrip = new THREE.Mesh(
        new THREE.BoxGeometry(2.1, 0.34, 0.85),
        new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.85, roughness: 0.1 })
      );
      glassStrip.position.set(0, 1.56, 1.85);
      glassStrip.rotation.x = 0.25;

      // Twin recessed stealth dorsal engine intakes
      [-1.9, 1.9].forEach((ix) => {
        const intake = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.45, 2.4), darkStealth);
        intake.position.set(ix, 1.28, 0.2);
        this.jetGroup.add(intake);
      });

      const navL = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), navRedMat);
      navL.position.set(-8.2, 0.95, -2.2);
      const navR = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), navGreenMat);
      navR.position.set(8.2, 0.95, -2.2);

      this.jetGroup.add(bodyWing, hump, glassStrip, navL, navR);
      this._addAfterburnersToJet([-1.8, 1.8], -2.1, 0.38, 3.6, '#38bdf8', '#ffffff', darkStealth);
      return;
    }

    if (type === 'privatejet') {
      // ==================== 👑 ROYAL VIP PRIVATE JET (BLACK & WHITE TWO-TONE G700 EDITION) ====================
      const pearlWhite = new THREE.MeshPhysicalMaterial({ color: '#f8fafc', metalness: 0.28, roughness: 0.14, clearcoat: 0.95 });
      const royalGold = new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.42, metalness: 0.85, roughness: 0.18 });
      const royalNavy = new THREE.MeshPhysicalMaterial({ color: '#090d16', metalness: 0.62, roughness: 0.16, clearcoat: 0.95 });
      const cabinWindowGlow = new THREE.MeshBasicMaterial({ color: '#fef08a' });
      const passSilhouette = new THREE.MeshBasicMaterial({ color: '#1e293b' });

      // Sleek Black-and-White Two-Tone Luxury Fuselage + Pointed Jet-Black Nose + Tapered Tail Cone!
      const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.92, 11.4, 20), pearlWhite);
      fuselage.rotation.x = Math.PI / 2;
      fuselage.position.set(0, 1.35, 0.2);
      fuselage.castShadow = true;

      const bellyBlack = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.72, 11.2), royalNavy);
      bellyBlack.position.set(0, 0.88, 0.2);
      this.jetGroup.add(bellyBlack);

      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.95, 3.4, 20), royalNavy);
      nose.rotation.x = Math.PI / 2;
      nose.position.set(0, 1.32, 7.55);

      const tailCone = new THREE.Mesh(new THREE.ConeGeometry(0.92, 3.2, 20), royalNavy);
      tailCone.rotation.x = -Math.PI / 2;
      tailCone.position.set(0, 1.38, -7.05);

      // Panoramic Dark Cockpit Windshield
      const cockpitGlass = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.42, 1.15), canopyGold);
      cockpitGlass.position.set(0, 1.72, 5.75);
      cockpitGlass.rotation.x = 0.3;

      // 24K Gold & Royal Navy Luxury Cheatline Stripes along both sides of the fuselage!
      [-1, 1].forEach((side) => {
        const goldStripe = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 11.2), royalGold);
        goldStripe.position.set(side * 0.95, 1.18, 0.2);
        const navyStripe = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 11.2), royalNavy);
        navyStripe.position.set(side * 0.94, 0.98, 0.2);
        this.jetGroup.add(goldStripe, navyStripe);

        // 6 Illuminated Oval Panoramic Cabin Windows (100% private — no passenger silhouettes!)
        for (let wz = -3.4; wz <= 3.6; wz += 1.4) {
          const win = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.62), cabinWindowGlow);
          win.position.set(side * 0.95, 1.56, wz);
          this.jetGroup.add(win);
        }
      });

      // Swept Luxury Wings + Tall Gold-Trimmed Upturned Winglets!
      const wingShape = new THREE.Shape();
      wingShape.moveTo(0, 1.6);
      wingShape.lineTo(7.4, -2.0);
      wingShape.lineTo(7.1, -2.85);
      wingShape.lineTo(0, -0.95);
      wingShape.closePath();
      const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.22, bevelEnabled: false });
      wingGeo.rotateX(Math.PI / 2);
      const rWing = new THREE.Mesh(wingGeo, pearlWhite);
      rWing.position.set(0.55, 0.98, 0.8);
      const lWing = rWing.clone();
      lWing.scale.x = -1;
      lWing.position.x = -0.55;

      [-7.6, 7.6].forEach((wx) => {
        const winglet = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.25, 0.95), royalGold);
        winglet.position.set(wx, 1.55, -1.6);
        winglet.rotation.z = wx < 0 ? 0.22 : -0.22;
        this.jetGroup.add(winglet);
      });

      // Twin Rear Fuselage-Mounted Rolls-Royce Style Turbofan Engines!
      [-1.55, 1.55].forEach((ex) => {
        const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.16, 0.95), pearlWhite);
        pylon.position.set(ex * 0.65, 1.62, -3.7);
        const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.46, 2.5, 16), royalNavy);
        pod.rotation.x = Math.PI / 2;
        pod.position.set(ex, 1.66, -3.8);
        const intakeRing = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.06, 8, 16), royalGold);
        intakeRing.position.set(ex, 1.66, -2.55);
        this.jetGroup.add(pylon, pod, intakeRing);
      });

      // Iconic Swept Luxury T-Tail + Golden VIP Crown Fin Accent!
      const vTail = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.25, 2.2), royalNavy);
      vTail.position.set(0, 3.05, -5.85);
      vTail.rotation.x = -0.35;
      const tailCrown = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.62, 1.8), royalGold);
      tailCrown.position.set(0, 3.65, -6.1);
      tailCrown.rotation.x = -0.35;
      const tTailHoriz = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.16, 1.15), pearlWhite);
      tTailHoriz.position.set(0, 4.45, -6.55);

      const navL = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), navRedMat);
      navL.position.set(-7.6, 2.15, -1.6);
      const navR = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), navGreenMat);
      navR.position.set(7.6, 2.15, -1.6);

      this.jetGroup.add(fuselage, nose, tailCone, cockpitGlass, rWing, lWing, vTail, tailCrown, tTailHoriz, navL, navR);
      this._addAfterburnersToJet([-1.55, 1.55], -5.2, 0.36, 3.2, '#facc15', '#38bdf8', darkStealth);
      return;
    }

    if (type === 'b52') {
      // ==================== ☢️ B-52 STRATOFORTRESS STRATEGIC VERTICAL NUKE BOMBER ====================
      const bomberMetal = new THREE.MeshPhysicalMaterial({ color: '#475569', metalness: 0.72, roughness: 0.28, clearcoat: 0.5 });
      const hazardYellow = new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.65, roughness: 0.3 });
      const bayGlowMat = new THREE.MeshStandardMaterial({ color: '#f97316', emissive: '#ef4444', emissiveIntensity: 1.8 });

      // Massive cylindrical strategic bomber fuselage
      const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.85, 11.2, 14), bomberMetal);
      fuselage.rotation.x = Math.PI / 2;
      fuselage.position.set(0, 1.25, 0.0);
      fuselage.castShadow = true;

      const noseCone = new THREE.Mesh(new THREE.SphereGeometry(0.92, 14, 10), bomberMetal);
      noseCone.scale.set(1, 0.92, 1.85);
      noseCone.position.set(0, 1.25, 5.55);

      const cockpit = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.45, 1.35), canopyGold);
      cockpit.position.set(0, 1.85, 4.35);
      cockpit.rotation.x = 0.22;

      // Radiation hazard stripe along top spine + glowing ventral bomb bay underneath!
      const spineStripe = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 7.6), hazardYellow);
      spineStripe.position.set(0, 2.18, 0.1);
      const bombBay = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.22, 4.2), bayGlowMat);
      bombBay.position.set(0, 0.36, 0.2);

      // Swept-back giant strategic bomber wings (19.2m wingspan!)
      const wingShape = new THREE.Shape();
      wingShape.moveTo(0, 1.8);
      wingShape.lineTo(9.4, -2.6);
      wingShape.lineTo(9.1, -3.5);
      wingShape.lineTo(0, -0.8);
      wingShape.closePath();
      const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.22, bevelEnabled: false });
      wingGeo.rotateX(Math.PI / 2);
      const rWing = new THREE.Mesh(wingGeo, bomberMetal);
      rWing.position.set(0.5, 1.62, 1.4);
      const lWing = rWing.clone();
      lWing.scale.x = -1;
      lWing.position.x = -0.5;

      // 4 Twin-Pod Underwing Jet Engines (8 total engines!)
      [-6.2, -3.2, 3.2, 6.2].forEach((px) => {
        const pod = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.52, 2.2), darkStealth);
        pod.position.set(px, 0.98, px === -6.2 || px === 6.2 ? -0.9 : 0.45);
        this.jetGroup.add(pod);
      });

      // Iconic Tall Vertical Tail Fin + Horizontal Stabilizers
      const vTail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.6, 2.4), bomberMetal);
      vTail.position.set(0, 3.05, -4.55);
      vTail.rotation.x = -0.22;
      const tailStripe = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.48, 2.1), hazardYellow);
      tailStripe.position.set(0, 4.0, -4.75);
      const hTail = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.16, 1.5), bomberMetal);
      hTail.position.set(0, 1.55, -4.85);

      const navL = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), navRedMat);
      navL.position.set(-9.6, 1.55, -2.0);
      const navR = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), navGreenMat);
      navR.position.set(9.6, 1.55, -2.0);

      this.jetGroup.add(fuselage, noseCone, cockpit, spineStripe, bombBay, rWing, lWing, vTail, tailStripe, hTail, navL, navR);
      this._addAfterburnersToJet([-6.2, -3.2, 3.2, 6.2], -2.2, 0.34, 3.4, '#f97316', '#fef08a', darkStealth);
      return;
    }

    if (type === 'f35') {
      // ==================== F-35 LIGHTNING II (SINGLE HUGE THRUSTER STEALTH) ====================
      const f35Mat = new THREE.MeshPhysicalMaterial({ color: '#475569', metalness: 0.72, roughness: 0.26, clearcoat: 0.55 });

      const fuselage = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.88, 5.8), f35Mat);
      fuselage.position.set(0, 0.92, 0.0);
      fuselage.castShadow = true;

      const accent = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.92, 4.4), this.paintMat);
      accent.position.set(0, 0.93, -0.2);

      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.82, 2.8, 8), f35Mat);
      nose.rotation.x = Math.PI / 2;
      nose.scale.set(1.0, 0.62, 1);
      nose.position.set(0, 0.9, 4.25);

      // F-35B Glowing Vertical VTOL Lift-Fan Door behind cockpit!
      const vtolVent = new THREE.Mesh(
        new THREE.CylinderGeometry(0.48, 0.48, 0.12, 16),
        new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0ea5e9', emissiveIntensity: 1.6 })
      );
      vtolVent.position.set(0, 1.38, 0.2);

      const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.74, 16, 12), canopyGold);
      canopy.scale.set(0.75, 0.6, 2.1);
      canopy.position.set(0, 1.44, 1.7);

      // Compact Angled Trapezoidal F-35 Stealth Wings
      const wingShape = new THREE.Shape();
      wingShape.moveTo(0, 1.5);
      wingShape.lineTo(4.3, -0.8);
      wingShape.lineTo(4.2, -1.8);
      wingShape.lineTo(0, -1.7);
      wingShape.closePath();
      const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.14, bevelEnabled: false });
      wingGeo.rotateX(Math.PI / 2);
      const rWing = new THREE.Mesh(wingGeo, f35Mat);
      rWing.position.set(0.65, 0.95, 0.3);
      const lWing = rWing.clone();
      lWing.scale.x = -1;
      lWing.position.x = -0.65;

      // Twin Canted V-Tails + Rear Elevators
      const tailShape = new THREE.Shape();
      tailShape.moveTo(0, 0);
      tailShape.lineTo(1.5, 0);
      tailShape.lineTo(0.7, 1.75);
      tailShape.lineTo(-0.1, 1.75);
      tailShape.closePath();
      const tailGeo = new THREE.ExtrudeGeometry(tailShape, { depth: 0.11, bevelEnabled: false });
      tailGeo.rotateY(Math.PI / 2);
      [-1, 1].forEach((side) => {
        const fin = new THREE.Mesh(tailGeo, f35Mat);
        fin.position.set(side * 0.85, 1.15, -1.7);
        fin.rotation.z = -side * 0.4;
        const elev = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.1, 1.05), f35Mat);
        elev.position.set(side * 1.45, 0.88, -2.6);
        elev.rotation.y = side * 0.32;
        this.jetGroup.add(fin, elev);
      });

      const navL = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), navRedMat);
      navL.position.set(-4.8, 0.92, -1.1);
      const navR = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), navGreenMat);
      navR.position.set(4.8, 0.92, -1.1);

      this.jetGroup.add(fuselage, accent, nose, vtolVent, canopy, rWing, lWing, navL, navR);
      // Iconic SINGLE MASSIVE F135 CENTRAL AFTERBURNER ENGINE!
      this._addAfterburnersToJet([0], -3.15, 0.56, 4.9, '#38bdf8', '#fef08a', darkStealth);
      return;
    }

    // ==================== F-22 RAPTOR (DEFAULT AIR SUPERIORITY STEALTH) ====================
    const stealthMat = new THREE.MeshPhysicalMaterial({ color: '#334155', metalness: 0.72, roughness: 0.28, clearcoat: 0.55 });
    const fuselage = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.78, 6.4), stealthMat);
    fuselage.position.set(0, 0.92, -0.2);
    fuselage.castShadow = true;

    const accentStripe = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.82, 5.2), this.paintMat);
    accentStripe.position.set(0, 0.93, -0.35);

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.82, 3.1, 8), stealthMat);
    nose.rotation.x = Math.PI / 2;
    nose.scale.set(1.0, 1.0, 0.52);
    nose.position.set(0, 0.88, 4.45);

    [-1, 1].forEach((side) => {
      const intake = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.55, 3.2), darkStealth);
      intake.position.set(side * 1.08, 0.82, 0.35);
      this.jetGroup.add(intake);
    });

    const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.76, 16, 12), canopyGold);
    canopy.scale.set(0.75, 0.62, 2.35);
    canopy.position.set(0, 1.44, 1.45);

    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 1.9);
    wingShape.lineTo(4.9, -1.6);
    wingShape.lineTo(4.6, -2.5);
    wingShape.lineTo(0, -1.8);
    wingShape.closePath();
    const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.14, bevelEnabled: false });
    wingGeo.rotateX(Math.PI / 2);

    const rightWing = new THREE.Mesh(wingGeo, stealthMat);
    rightWing.position.set(0.65, 0.95, 0.45);
    rightWing.castShadow = true;
    const leftWing = rightWing.clone();
    leftWing.scale.x = -1;
    leftWing.position.x = -0.65;

    const navRed = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), navRedMat);
    navRed.position.set(-5.4, 0.92, -1.5);
    const navGreen = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), navGreenMat);
    navGreen.position.set(5.4, 0.92, -1.5);

    const missileBodyGeo = new THREE.CylinderGeometry(0.08, 0.08, 2.1, 8);
    missileBodyGeo.rotateX(Math.PI / 2);
    const missileMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', metalness: 0.5, roughness: 0.3 });
    [-3.1, -1.9, 1.9, 3.1].forEach((mx) => {
      const m = new THREE.Mesh(missileBodyGeo, missileMat);
      m.position.set(mx, 0.72, -0.3);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.32, 6), navRedMat);
      tip.rotation.x = Math.PI / 2;
      tip.position.set(mx, 0.72, 0.9);
      this.jetGroup.add(m, tip);
    });

    const tailShape = new THREE.Shape();
    tailShape.moveTo(0, 0);
    tailShape.lineTo(1.75, 0);
    tailShape.lineTo(0.85, 1.95);
    tailShape.lineTo(-0.1, 1.95);
    tailShape.closePath();
    const tailGeo = new THREE.ExtrudeGeometry(tailShape, { depth: 0.12, bevelEnabled: false });
    tailGeo.rotateY(Math.PI / 2);

    [-1, 1].forEach((side) => {
      const fin = new THREE.Mesh(tailGeo, stealthMat);
      fin.position.set(side * 0.95, 1.15, -1.85);
      fin.rotation.z = -side * 0.36;
      const elev = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.1, 1.15), stealthMat);
      elev.position.set(side * 1.55, 0.88, -2.95);
      elev.rotation.y = side * 0.35;
      this.jetGroup.add(fin, elev);
    });

    this.jetGroup.add(fuselage, accentStripe, nose, canopy, rightWing, leftWing, navRed, navGreen);
    this._addAfterburnersToJet([-0.56, 0.56], -3.55, 0.4, 4.2, '#f97316', '#38bdf8', darkStealth);
  }

  getJetWingtipWorldPositions() {
    this.root.updateMatrixWorld(true);
    const wx = this.jetSpec ? this.jetSpec.wingtipX : 5.4;
    const wz = this.jetSpec ? this.jetSpec.wingtipZ : -1.5;
    return [
      new THREE.Vector3(-wx, 0.92, wz).applyMatrix4(this.root.matrixWorld),
      new THREE.Vector3(wx, 0.92, wz).applyMatrix4(this.root.matrixWorld),
    ];
  }

  setPaintColor(hex) {
    this.paintMat.color.set(hex);
  }

  _registerDeformable(mesh, zoneTag) {
    mesh.userData.zoneTag = zoneTag;
    this.deformableMeshes.push(mesh);
    return mesh;
  }

  _registerDetachable(name, koreanLabel, mesh) {
    this.detachableParts[name] = {
      name,
      koreanLabel,
      mesh,
      origPos: mesh.position.clone(),
      origRot: mesh.rotation.clone(),
      detached: false,
      bent: false,
    };
  }

  _buildCurrentCar() {
    if (this.carType === 'bentley') {
      this._buildBentleyBody();
    } else if (this.carType === 'rollsroyce') {
      this._buildRollsRoycePhantomBody();
    } else if (this.carType === 'tesla') {
      this._buildTeslaRoadsterBody();
    } else if (this.carType === 'tank') {
      this._buildBattleTankBody();
    } else if (this.carType === 'apc') {
      this._buildArmoredApcBody();
    } else if (this.carType === 'yacht') {
      this._buildLuxuryYachtBody();
    } else if (this.carType === 'cybermonster') {
      this._buildCyberMonsterBody();
    } else if (this.carType === 'megamonster') {
      this._buildMegaFlameMonsterBody();
    } else if (this.carType === 'customcube') {
      this._buildCustomCubeShotgunMonsterBody();
    } else if (this.carType === 'militarycube') {
      this._buildMilitaryTrackedCubeShotgunBody();
    } else if (this.carType === 'railcube') {
      this._buildRailCubeBody();
    } else if (this.carType === 'onewheelcube') {
      this._buildOneWheelCubeBody();
    } else if (this.carType === 'rectmonster') {
      this._buildRectMonsterBody();
    } else if (this.carType === 'rectcar') {
      this._buildRectCarBody();
    } else if (this.carType === 'monsterbike') {
      this._buildMonsterBikeBody();
    } else if (this.carType === 'rainbowmonster') {
      this._buildRainbowMonsterBody();
    } else if (this.carType === 'rainbowtruck') {
      this._buildRainbowTruckBody();
    } else if (this.carType === 'treasurevan') {
      this._buildTreasureVanBody();
    } else if (this.carType === 'flatsolar') {
      this._buildFlatSolarCarBody();
    } else if (this.carType === 'synthwave') {
      this._buildSynthwaveRobotBody();
    } else if (this.carType === 'railsynth') {
      this._buildRailSynthBody(false);
    } else if (this.carType === 'railsynthpure') {
      this._buildRailSynthBody(true);
    } else if (this.carType === 'synthcreative') {
      this._buildSynthCreativeBody();
    } else if (this.carType === 'tractor') {
      this._buildFarmTractorBody();
    } else if (this.carType === 'lawnmower') {
      this._buildLawnmowerBody();
    } else if (this.carType === 'thrustssc') {
      this._buildThrustSSCBody();
    } else if (this.carType === 'solarcar') {
      this._buildSolarCarBody();
    } else if (this.carType === 'railcar') {
      this._buildRailCarBody();
    } else if (this.carType === 'passengercar') {
      this._buildPassengerCarBody();
    } else if (this.carType === 'yamaha') {
      this._buildYamahaSuperbikeBody();
    } else if (this.carType === 'policecar') {
      this._buildPoliceCarBody();
    } else if (this.carType === 'policebike') {
      this._buildPoliceBikeBody();
    } else if (this.carType === 'policeplane') {
      this._buildPolicePlaneBody();
    } else if (this.carType === 'limousine') {
      this._buildMayorLimousineBody();
    } else if (this.carType === 'thiefcar') {
      this._buildThiefCarBody();
    } else if (this.carType === 'huracansto') {
      this._buildHuracanSTOBody();
    } else if (this.carType === 'aventadorgold') {
      this._buildGoldenAventadorBody();
    } else if (this.carType === 'cybertruck') {
      this._buildCybertruckBody();
    } else if (this.carType === 'bmwi8') {
      this._buildBmwI8Body();
    } else if (this.carType === 'porsche911') {
      this._buildPorsche911Body();
    } else if (this.carType === 'buggy') {
      this._buildOffroadBuggyBody();
    } else if (this.carType === 'motorcycle') {
      this._buildSuperbikeBody();
    } else if (this.carType === 'dirtbike') {
      this._buildOffroadDirtbikeBody();
    } else if (this.carType === 'drone') {
      this._buildRideableDroneBody();
    } else if (this.carType === 'excavator') {
      this._buildExcavatorBody();
    } else if (this.carType === 'dumptruck') {
      this._buildDumpTruckBody();
    } else if (this.carType === 'amphibious') {
      this._buildAmphibiousCarBody();
    } else if (this.carType === 'rv') {
      this._buildCampingRVBody();
    } else if (this.carType === 'pickup') {
      this._buildPickupTruckBody();
    } else if (this.carType === 'jeep') {
      this._buildJeepWranglerBody();
    } else if (this.carType === 'monsterbus') {
      this._buildMonsterBusBody();
    } else if (this.carType === 'trackedbus') {
      this._buildTrackedMountainBusBody();
    } else if (this.carType === 'citybus') {
      this._buildDoubleDeckerBusBody();
    } else if (this.carType === 'taxi') {
      this._buildSeoulTaxiBody();
    } else if (this.carType === 'dragracer') {
      this._buildDragRacerBody();
    } else if (this.carType === 'f1car') {
      this._buildFormula1Body();
    } else if (this.carType === 'towercrane') {
      this._buildTowerCraneBody();
    } else if (this.carType === 'customjet') {
      this._buildCustomJetCyberI8Body();
    } else if (this.carType === 'hovercar') {
      this._buildFutureHoverCarBody();
    } else if (this.carType === 'gokart') {
      this._buildEngineGoKartBody();
    } else if (this.carType === 'indoorquad') {
      this._buildIndoorQuadBikeBody();
    } else if (this.carType === 'airportcart') {
      this._buildAirportMobilityCartBody();
    } else if (this.carType === 'hauler') {
      this._buildMonsterHaulerBody();
    } else {
      this._buildChironBody();
    }
    this._buildWheels();
    this._buildCommonLightsAndExhaust();
  }

  // ==================== 🏎️ GRAND PRIX FORMULA 1 OPEN-WHEEL RACE CAR (F1 포뮬러카!) ====================
  _buildFormula1Body() {
    const goldMat = new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.75, roughness: 0.22 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.35 });
    const helmetMat = new THREE.MeshPhysicalMaterial({ color: '#38bdf8', metalness: 0.55, roughness: 0.12, clearcoat: 1.0 });
    const visorMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.92, roughness: 0.08 });
    const rainLedMat = new THREE.MeshStandardMaterial({ color: '#ff0028', emissive: '#ff0028', emissiveIntensity: 4.0 });

    // Ultra-low flat Carbon Underfloor Plank & Rear Venturi Diffuser!
    const floorPlank = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.08, 4.6), this.carbonMat);
    floorPlank.position.set(0, 0.22, -0.15);
    this.bodyGroup.add(floorPlank);

    // Razor-Sleek Narrow Formula 1 Monocoque Survival Cell + Long Needle Nose Cone!
    const tub = this._registerDeformable(makeDeformableBox(0.86, 0.54, 3.65, 4, 2, 8, this.paintMat), 'center');
    tub.position.set(0, 0.52, -0.05);
    const noseCone = this._registerDeformable(makeDeformableBox(0.46, 0.28, 2.05, 4, 2, 4, this.paintMat), 'front');
    noseCone.position.set(0, 0.42, 2.05);
    noseCone.rotation.x = 0.09;
    this.bodyGroup.add(tub, noseCone);

    // Sculpted Left & Right F1 Sidepods with Dark Carbon Cooling Inlets + Gold Racing Trim!
    [-0.72, 0.72].forEach((sx) => {
      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.46, 2.35), this.paintMat);
      pod.position.set(sx, 0.48, -0.35);
      const inlet = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.34, 0.16), this.darkTrimMat);
      inlet.position.set(sx, 0.5, 0.84);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.08, 2.36), goldMat);
      stripe.position.set(sx, 0.72, -0.35);
      this.bodyGroup.add(pod, inlet, stripe);
    });

    // Overhead Engine Cover Shark Fin + F1 Airbox Intake Scoop + Yellow T-Cam!
    const airbox = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 1.35), this.paintMat);
    airbox.position.set(0, 0.96, -0.82);
    const airHole = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.12), this.darkTrimMat);
    airHole.position.set(0, 1.02, -0.14);
    const sharkFin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 1.45), this.carbonMat);
    sharkFin.position.set(0, 0.96, -1.52);
    const tCamStem = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 0.1), this.carbonMat);
    tCamStem.position.set(0, 1.28, -0.32);
    const tCamBar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.07, 0.08), goldMat);
    tCamBar.position.set(0, 1.38, -0.32);
    this.bodyGroup.add(airbox, airHole, sharkFin, tCamStem, tCamBar);

    // Open Cockpit + Racing Driver Helmet + Carbon Safety HALO!
    const cockpitWell = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.18, 1.08), this.darkTrimMat);
    cockpitWell.position.set(0, 0.74, 0.18);
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), helmetMat);
    helmet.position.set(0, 0.94, 0.08);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.24), visorMat);
    visor.position.set(0, 0.95, 0.24);
    const haloPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.42, 8), this.carbonMat);
    haloPillar.position.set(0, 0.92, 0.65);
    haloPillar.rotation.x = -0.35;
    const haloArch = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.045, 8, 18, Math.PI), this.carbonMat);
    haloArch.rotation.x = Math.PI / 2;
    haloArch.position.set(0, 1.06, 0.26);
    this.bodyGroup.add(cockpitWell, helmet, visor, haloPillar, haloArch);

    // Exposed Carbon Double-Wishbone Suspension Arms linking monocoque to all 4 Open Wheels!
    [1.95, -1.68].forEach((wz) => {
      [-1, 1].forEach((side) => {
        [0.36, 0.56].forEach((wy) => {
          const arm = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.045, 0.12), this.carbonMat);
          arm.position.set(side * 0.66, wy, wz);
          this.bodyGroup.add(arm);
        });
      });
    });

    // Multi-Element Wide Carbon F1 Front Wing + Painted Endplates!
    const fWingGroup = new THREE.Group();
    fWingGroup.position.set(0, 0.26, 2.95);
    const fMain = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.06, 0.52), this.carbonMat);
    const fFlap = new THREE.Mesh(new THREE.BoxGeometry(2.32, 0.05, 0.26), this.paintMat);
    fFlap.position.set(0, 0.07, -0.14);
    fFlap.rotation.x = 0.22;
    [-1.18, 1.18].forEach((ex) => {
      const ep = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.62), whiteMat);
      ep.position.set(ex, 0.14, 0);
      fWingGroup.add(ep);
    });
    fWingGroup.add(fMain, fFlap);
    this.bodyGroup.add(fWingGroup);
    this._registerDetachable('frontBumper', 'F1 프론트 윙', fWingGroup);

    // Towering High-Downforce F1 DRS Rear Wing + Glowing Red Rear Rain Light!
    const rWingGroup = new THREE.Group();
    rWingGroup.position.set(0, 0.72, -2.32);
    const rPylon = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.62, 0.34), this.carbonMat);
    rPylon.position.set(0, 0.28, 0);
    const rBlade = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.08, 0.44), this.carbonMat);
    rBlade.position.set(0, 0.6, -0.06);
    const rDrs = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.07, 0.28), this.paintMat);
    rDrs.position.set(0, 0.74, -0.18);
    rDrs.rotation.x = 0.28;
    [-0.94, 0.94].forEach((ex) => {
      const ep = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.78, 0.62), whiteMat);
      ep.position.set(ex, 0.44, -0.08);
      rWingGroup.add(ep);
    });
    rWingGroup.add(rPylon, rBlade, rDrs);
    this.bodyGroup.add(rWingGroup);
    this._registerDetachable('spoiler', 'F1 DRS 리어 윙', rWingGroup);
    this.activeWingBlade = rDrs;

    const rainLed = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.08), rainLedMat);
    rainLed.position.set(0, 0.38, -2.42);
    this.bodyGroup.add(rainLed);
  }

  // ==================== 🏁 4x4 BIG-WHEEL PINK & BLUE V12 SUPERCHARGED DRAG RACER! ====================
  _buildDragRacerBody() {
    const blueMat = new THREE.MeshPhysicalMaterial({ color: '#0284c7', metalness: 0.65, roughness: 0.18, clearcoat: 1.0 });
    const neonBlueMat = new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.85, metalness: 0.5, roughness: 0.2 });
    const neonPinkMat = new THREE.MeshStandardMaterial({ color: '#f472b6', emissive: '#db2777', emissiveIntensity: 0.75, roughness: 0.25 });
    const engineMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.92, roughness: 0.16 });
    const headerGlowMat = new THREE.MeshStandardMaterial({ color: '#f97316', emissive: '#ea580c', emissiveIntensity: 1.6, metalness: 0.6, roughness: 0.22 });

    // Heavy-duty lifted 4x4 big-wheel chassis frame + beefy front & rear axles!
    const liftY = 0.46;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.36, 6.6), this.carbonMat);
    frame.position.set(0, 0.68 + liftY, 0.15);
    this.bodyGroup.add(frame);

    [2.48, -2.28].forEach((az) => {
      const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 3.3, 12), engineMat);
      axle.rotation.z = Math.PI / 2;
      axle.position.set(0, 1.08, az);
      this.bodyGroup.add(axle);
    });

    // Long sculpted Pink & Electric Blue two-tone dragster fuselage!
    const mainBody = this._registerDeformable(makeDeformableBox(1.96, 0.78, 6.75, 6, 3, 12, this.paintMat), 'center');
    mainBody.position.set(0, 1.16 + liftY, 0.15);
    mainBody.castShadow = true;
    this.bodyGroup.add(mainBody);

    // 🔥 Painted Hot-Rod Flame Decal Artwork along BOTH sides of the Pink & Blue V12 Drag Racer!
    if (!SportsCarModel._dragFlameTex) {
      const fc = document.createElement('canvas');
      fc.width = 512;
      fc.height = 128;
      const fctx = fc.getContext('2d');
      fctx.clearRect(0, 0, 512, 128);
      const grad = fctx.createLinearGradient(512, 64, 0, 64);
      grad.addColorStop(0, '#fef08a');
      grad.addColorStop(0.28, '#f97316');
      grad.addColorStop(0.68, '#ef4444');
      grad.addColorStop(1, 'rgba(236, 72, 153, 0.0)');
      fctx.fillStyle = grad;
      // Draw bold multi-tongue hot-rod flames streaming backwards across the side panel!
      fctx.beginPath();
      fctx.moveTo(512, 12);
      fctx.bezierCurveTo(380, 4, 300, 32, 195, 16);
      fctx.bezierCurveTo(260, 40, 210, 48, 95, 42);
      fctx.bezierCurveTo(190, 64, 150, 74, 32, 68);
      fctx.bezierCurveTo(155, 86, 185, 92, 115, 108);
      fctx.bezierCurveTo(250, 102, 340, 122, 512, 116);
      fctx.closePath();
      fctx.fill();
      // Bright yellow-white inner core flame tongues!
      fctx.fillStyle = '#fef9c3';
      fctx.beginPath();
      fctx.moveTo(512, 34);
      fctx.bezierCurveTo(420, 26, 360, 50, 265, 44);
      fctx.bezierCurveTo(340, 64, 295, 76, 200, 72);
      fctx.bezierCurveTo(320, 92, 410, 98, 512, 92);
      fctx.closePath();
      fctx.fill();
      SportsCarModel._dragFlameTex = new THREE.CanvasTexture(fc);
    }
    const sideFlameDecalMat = new THREE.MeshBasicMaterial({
      map: SportsCarModel._dragFlameTex,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    [-1, 1].forEach((side) => {
      const fDecal = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 0.72), sideFlameDecalMat);
      fDecal.position.set(side * 1.0, 1.18 + liftY, 0.45);
      fDecal.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      this.bodyGroup.add(fDecal);
    });

    // Electric Blue Lower Side Skirts & Side Aero Pods!
    [-1.02, 1.02].forEach((sx) => {
      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.44, 5.2), blueMat);
      pod.position.set(sx, 0.98 + liftY, 0.1);
      this.bodyGroup.add(pod);
    });

    // Tapered aerodynamic Pink & Blue dragster nose cone + wide blue carbon splitter!
    const nose = this._registerDeformable(makeDeformableBox(1.68, 0.54, 2.25, 4, 2, 4, blueMat), 'front');
    nose.position.set(0, 1.02 + liftY, 2.85);
    nose.rotation.x = 0.08;
    const splitter = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.12, 0.78), neonBlueMat);
    splitter.position.set(0, 0.66 + liftY, 3.78);
    this.bodyGroup.add(nose, splitter);
    this._registerDetachable('frontBumper', '프론트 드래그 스플리터', splitter);

    // Twin Electric Blue Racing Stripes running nose to tail over the Hot Pink body!
    [-0.28, 0.28].forEach((sx) => {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 6.7), neonBlueMat);
      stripe.position.set(sx, 1.57 + liftY, 0.2);
      this.bodyGroup.add(stripe);
    });

    // Sleek Rear-Set Aerodynamic Cockpit Canopy (Blue roof + tinted glass!)
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.7, 2.08), this.glassMat);
    cabin.position.set(0, 1.82 + liftY, -1.18);
    const roofCap = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.16, 1.68), blueMat);
    roofCap.position.set(0, 2.18 + liftY, -1.28);
    this.bodyGroup.add(cabin, roofCap);

    // 🔥 MONSTROUS EXPOSED CHROME V12 SUPERCHARGED ENGINE (6 LEFT + 6 RIGHT = 12 CYLINDERS + 12 ZOOMIE PIPES!)
    const v12Block = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.64, 2.18), engineMat);
    v12Block.position.set(0, 1.82 + liftY, 1.28);
    this.bodyGroup.add(v12Block);

    // 3D Side-Shooting Zoomie Exhaust Boost Flames (shoot OUT THE SIDES, NOT the back!)
    const sideFlameOuterGeo = new THREE.ConeGeometry(0.14, 1.45, 8, 1, true);
    sideFlameOuterGeo.translate(0, 0.72, 0);
    const sideFlameInnerGeo = new THREE.ConeGeometry(0.08, 0.95, 7, 1, true);
    sideFlameInnerGeo.translate(0, 0.48, 0);
    const sideFlameOuterMat = new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const sideFlameInnerMat = new THREE.MeshBasicMaterial({
      color: '#fef08a',
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    // Left & Right Angled V12 Cylinder Heads (6 cylinders per bank = V12!)
    [-1, 1].forEach((side) => {
      const headBank = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 2.15), blueMat);
      headBank.position.set(side * 0.56, 1.98 + liftY, 1.28);
      headBank.rotation.z = -side * 0.45;
      this.bodyGroup.add(headBank);

      // 6 Individual Chrome V12 Cylinder Caps + 6 Upward-Angled Side Zoomie Exhaust Headers + Side Boost Flames per side (12 total!)
      for (let i = 0; i < 6; i++) {
        const cz = 2.18 - i * 0.36;
        const cylCap = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.22, 8), this.chromeMat);
        cylCap.position.set(side * 0.64, 2.14 + liftY, cz);
        cylCap.rotation.z = -side * 0.45;

        const zp = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.96, 8), this.chromeMat);
        zp.position.set(side * 1.18, 1.56 + liftY, cz);
        zp.rotation.z = -side * 0.66;
        zp.rotation.x = -0.32;
        const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.12, 8), headerGlowMat);
        tip.position.set(side * 1.48, 1.92 + liftY, cz - 0.16);
        tip.rotation.z = -side * 0.66;
        tip.rotation.x = -0.32;

        // Blazing side exhaust flame shooting out the side zoomie header!
        const fGrp = new THREE.Group();
        fGrp.position.set(side * 1.5, 1.95 + liftY, cz - 0.18);
        fGrp.rotation.z = -side * 0.66;
        fGrp.rotation.x = -0.32;
        fGrp.add(new THREE.Mesh(sideFlameOuterGeo, sideFlameOuterMat), new THREE.Mesh(sideFlameInnerGeo, sideFlameInnerMat));
        fGrp.visible = false;
        this.boostFlames.push(fGrp);

        this.bodyGroup.add(cylCap, zp, tip, fGrp);
      }
    });

    // Towering Chrome V12 Twin-Blower Supercharger Scoop with Triple Neon-Pink Butterfly Intakes!
    const blowerScoop = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.4, 2.05), this.chromeMat);
    blowerScoop.position.set(0, 2.38 + liftY, 1.32);
    this.bodyGroup.add(blowerScoop);
    [-0.34, 0, 0.34].forEach((ix) => {
      const butterfly = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.14, 12), neonPinkMat);
      butterfly.rotation.x = Math.PI / 2;
      butterfly.position.set(ix, 2.38 + liftY, 2.36);
      this.bodyGroup.add(butterfly);
    });

    // Towering High-Downforce Blue & Pink Carbon Rear Drag Wing!
    const wingGroup = new THREE.Group();
    wingGroup.position.set(0, 1.54 + liftY, -2.95);
    [-0.82, 0.82].forEach((sx) => {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.38, 0.56), blueMat);
      strut.position.set(sx, 0.68, -0.05);
      strut.rotation.x = -0.18;
      wingGroup.add(strut);
    });
    const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.14, 0.82), this.carbonMat);
    wingBlade.position.set(0, 1.36, -0.18);
    wingBlade.rotation.x = 0.16;
    [-1.42, 1.42].forEach((ex) => {
      const endPlate = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.72, 1.02), neonPinkMat);
      endPlate.position.set(ex, 1.32, -0.18);
      wingGroup.add(endPlate);
    });
    wingGroup.add(wingBlade);
    this.bodyGroup.add(wingGroup);
    this._registerDetachable('spoiler', '초대형 드래그 리어 윙', wingGroup);

    // Rear Electric-Blue Drag Parachute Bag + Giant Deploying 3D Braking Parachute ([9] key pops it out & packs it back in!)
    const chutePack = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.54, 0.62), neonBlueMat);
    chutePack.position.set(0, 1.24 + liftY, -3.44);
    this.bodyGroup.add(chutePack);

    // 🪂 Trailing 3D Pink & Blue Drag-Strip Braking Parachute anchored directly inside the rear blue bag!
    const dragChuteGroup = new THREE.Group();
    dragChuteGroup.position.set(0, 1.24 + liftY, -3.72);
    dragChuteGroup.visible = false;
    dragChuteGroup.scale.set(0.01, 0.01, 0.01);

    const dcCanvas = document.createElement('canvas');
    dcCanvas.width = 512;
    dcCanvas.height = 256;
    const dctx = dcCanvas.getContext('2d');
    const dcCols = ['#ec4899', '#38bdf8', '#facc15', '#ffffff', '#ec4899', '#0284c7', '#f472b6', '#ffffff'];
    for (let s = 0; s < 8; s++) {
      dctx.fillStyle = dcCols[s];
      dctx.fillRect(s * 64, 0, 64, 256);
    }
    const dcTex = new THREE.CanvasTexture(dcCanvas);
    const dcCanopyGeo = new THREE.SphereGeometry(2.55, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.56);
    dcCanopyGeo.rotateX(-Math.PI / 2); // Open mouth faces forward (+Z) catching air, dome billows backward (-Z)!
    const dcCanopy = new THREE.Mesh(
      dcCanopyGeo,
      new THREE.MeshStandardMaterial({ map: dcTex, roughness: 0.55, side: THREE.DoubleSide })
    );
    dcCanopy.position.set(0, 0.45, -5.8);
    dragChuteGroup.add(dcCanopy);

    // 4 Articulated 2-Segment White Shroud Ropes (taut in air when moving -> sag ALL THE WAY TO THE FLOOR when stopped!)
    const lineMat = new THREE.MeshBasicMaterial({ color: '#f8fafc' });
    const unitRopeGeo = new THREE.CylinderGeometry(0.036, 0.036, 1, 6);
    const dragChuteRopes = [];
    [
      [-1.7, 1.65],
      [1.7, 1.65],
      [-1.7, -0.85],
      [1.7, -0.85],
    ].forEach(([lx, ly]) => {
      const seg1 = new THREE.Mesh(unitRopeGeo, lineMat);
      const seg2 = new THREE.Mesh(unitRopeGeo, lineMat);
      dragChuteGroup.add(seg1, seg2);
      dragChuteRopes.push({ seg1, seg2, lx, ly });
    });
    this.bodyGroup.add(dragChuteGroup);
    this.dragChuteGroup = dragChuteGroup;
    this.dragChuteCanopy = dcCanopy;
    this.dragChuteRopes = dragChuteRopes;
    this.dragChuteScale = 0;
    this.dragChuteDrop = 0;
    [-0.45, 0.45].forEach((wx) => {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.15, 8), this.chromeMat);
      bar.rotation.x = Math.PI / 2 - 0.24;
      bar.position.set(wx, 0.82 + liftY * 0.5, -4.05);
      const miniWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 12), neonPinkMat);
      miniWheel.rotation.z = Math.PI / 2;
      miniWheel.position.set(wx, 0.48, -5.02);
      this.bodyGroup.add(bar, miniWheel);
    });

    // Glowing Neon Blue Quad Front LED Headlights + Wide Pink-Red Rear Tailbar!
    const hlMat = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#38bdf8', emissiveIntensity: 4.5 });
    const tlMat = new THREE.MeshStandardMaterial({ color: '#ff1278', emissive: '#ec4899', emissiveIntensity: 3.8 });
    [-0.64, 0.64].forEach((hx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.16, 0.12), hlMat);
      hl.position.set(hx, 1.04 + liftY, 3.96);
      this.bodyGroup.add(hl);
    });
    const tailLed = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.16, 0.12), tlMat);
    tailLed.position.set(0, 1.22 + liftY, -3.24);
    this.bodyGroup.add(tailLed);
  }

  // ==================== 26. 🪖🔫 MILITARY TRACKED CONVEYOR-BELT CUBE SHOTGUN (밀리터리 무한궤도 큐브샷건 — NO FLAMES, NO WHEELS!) ====================
  _buildMilitaryTrackedCubeShotgunBody() {
    const oliveMat = new THREE.MeshStandardMaterial({ color: '#4b5b3a', roughness: 0.72, metalness: 0.25 });
    const darkCamo = new THREE.MeshStandardMaterial({ color: '#334026', roughness: 0.78, metalness: 0.22 });
    const gunmetal = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.78, roughness: 0.3 });
    const beltMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.92, metalness: 0.18 });
    const treadRibMat = new THREE.MeshStandardMaterial({ color: '#374151', metalness: 0.55, roughness: 0.65 });
    const brassAccent = new THREE.MeshStandardMaterial({ color: '#a3b18a', metalness: 0.45, roughness: 0.5 });
    const visorMat = new THREE.MeshBasicMaterial({ color: '#38bdf8' });
    const laserMat = new THREE.MeshBasicMaterial({ color: '#ef4444', transparent: true, opacity: 0.58 });

    // 1. MASSIVE LEFT & RIGHT CONVEYOR-BELT CATERPILLAR TANK TREADS (NO RUBBER WHEELS!)
    const roadWheelGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.95, 14);
    roadWheelGeo.rotateZ(Math.PI / 2);
    [-1.78, 1.78].forEach((tx) => {
      // Main thick rubberized conveyor belt loop hull
      const beltCore = new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.38, 6.4), beltMat);
      beltCore.position.set(tx, 0.72, 0);
      // Rounded front & rear caterpillar drive drums so it looks like a real continuous conveyor belt!
      [-3.15, 3.15].forEach((ez) => {
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.69, 0.69, 1.08, 16), beltMat);
        drum.rotation.z = Math.PI / 2;
        drum.position.set(tx, 0.72, ez);
        const sprocket = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.14, 10), gunmetal);
        sprocket.rotation.z = Math.PI / 2;
        sprocket.position.set(tx, 0.72, ez);
        this.bodyGroup.add(drum, sprocket);
      });
      // Visible metallic conveyor-belt cleats/ribs along top & bottom of the track!
      for (let rz = -2.8; rz <= 2.8; rz += 0.7) {
        const topRib = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.08, 0.22), treadRibMat);
        topRib.position.set(tx, 1.44, rz);
        const botRib = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.08, 0.22), treadRibMat);
        botRib.position.set(tx, 0.04, rz);
        this.bodyGroup.add(topRib, botRib);
      }
      // 5 Inner Armored Steel Roadwheels visible along the belt side!
      for (let wz = -2.2; wz <= 2.2; wz += 1.1) {
        const rw = new THREE.Mesh(roadWheelGeo, darkCamo);
        rw.position.set(tx + (tx > 0 ? 0.1 : -0.1), 0.56, wz);
        this.bodyGroup.add(rw);
      }
      // Military Olive-Drab Armored Track Side Skirt Fender
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.42, 6.9), oliveMat);
      skirt.position.set(tx, 1.48, 0);
      this.bodyGroup.add(beltCore, skirt);
    });

    // Armored Underbody Chassis Deck connecting left & right conveyor tracks
    const rail = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.35, 6.8), darkCamo);
    rail.position.set(0, 1.08, 0);
    this.bodyGroup.add(rail);

    // 2. EXTRA-LOW MILITARY OLIVE-DRAB ARMORED 2 x 2 x 3 CUBE FRAME (ZERO FLAMES!)
    const cubeHull = this._registerDeformable(makeDeformableBox(2.72, 2.05, 5.2, 4, 4, 5, oliveMat), 'center');
    cubeHull.position.set(0, 2.05, 0);
    cubeHull.castShadow = true;
    this.bodyGroup.add(cubeHull);

    // Tactical Dark-Camo Armored Cage Bars & Olive Side Armor Plates (NO FLAMES!)
    [[-1.38, 3.08], [1.38, 3.08], [-1.38, 1.04], [1.38, 1.04]].forEach(([ex, ey]) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 5.28), darkCamo);
      bar.position.set(ex, ey, 0);
      this.bodyGroup.add(bar);
    });
    [[-1.38, -2.62], [1.38, -2.62], [-1.38, 2.62], [1.38, 2.62]].forEach(([ex, ez]) => {
      const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.08, 0.14), darkCamo);
      vBar.position.set(ex, 2.05, ez);
      this.bodyGroup.add(vBar);
    });
    [-1.4, 1.4].forEach((sx) => {
      const armorPlate = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.25, 4.3), darkCamo);
      armorPlate.position.set(sx, 2.05, 0);
      const badge = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.45, 0.45), brassAccent);
      badge.position.set(sx, 2.15, 0.4);
      this.bodyGroup.add(armorPlate, badge);
    });

    // Armored Front Viewport + Tactical Headlights + Olive Exhaust Stacks
    const frontVisor = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.56, 0.14), visorMat);
    frontVisor.position.set(0, 2.52, 2.63);
    [-0.9, 0.9].forEach((hx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.26, 0.15), new THREE.MeshBasicMaterial({ color: '#fef08a' }));
      hl.position.set(hx, 1.56, 2.64);
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 2.1, 10), gunmetal);
      stack.position.set(hx * 1.15, 2.75, -2.75);
      this.bodyGroup.add(hl, stack);
    });
    this.bodyGroup.add(frontVisor);

    // 3. 🔫 COLOSSAL MILITARY AIMABLE TWIN-BARREL SHOTGUN TURRET (NO FLAMES — TACTICAL GUNMETAL & OLIVE!)
    const turret = new THREE.Group();
    turret.position.set(0, 3.1, 0.1);
    const turretBase = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.48, 0.52, 18), darkCamo);
    turretBase.position.y = 0.26;
    const turretRing = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.11, 10, 24), brassAccent);
    turretRing.rotation.x = Math.PI / 2;
    turretRing.position.y = 0.52;
    turret.add(turretBase, turretRing);

    const pitchGroup = new THREE.Group();
    pitchGroup.position.set(0, 0.92, 0);

    const receiver = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.96, 2.45), oliveMat);
    receiver.position.set(0, 0.2, 0.25);
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.88, 1.6), darkCamo);
    stock.position.set(0, -0.05, -1.65);
    const drumMag = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.78, 16), gunmetal);
    drumMag.rotation.z = Math.PI / 2;
    drumMag.position.set(0, -0.38, 0.65);

    const barrelGroup = new THREE.Group();
    [-0.28, 0.28].forEach((bx) => {
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 5.4, 16), gunmetal);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(bx, 0.38, 3.65);
      const muzzleRing = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.06, 8, 14), brassAccent);
      muzzleRing.position.set(bx, 0.38, 6.35);
      barrelGroup.add(barrel, muzzleRing);
    });
    const underTube = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 4.3, 12), darkCamo);
    underTube.rotation.x = Math.PI / 2;
    underTube.position.set(0, -0.06, 3.25);
    const pumpForeEnd = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.62, 2.05), darkCamo);
    pumpForeEnd.position.set(0, -0.06, 3.75);
    const laserBeam = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 18), laserMat);
    laserBeam.position.set(0, 0.72, 15.2);
    const muzzleFlash = new THREE.Mesh(
      new THREE.ConeGeometry(1.15, 2.8, 10),
      new THREE.MeshBasicMaterial({ color: '#fef08a', transparent: true, opacity: 0.92 })
    );
    muzzleFlash.rotation.x = Math.PI / 2;
    muzzleFlash.position.set(0, 0.38, 7.6);
    muzzleFlash.visible = false;

    barrelGroup.add(underTube, pumpForeEnd, laserBeam, muzzleFlash);
    pitchGroup.add(receiver, stock, drumMag, barrelGroup);
    turret.add(pitchGroup);
    this.bodyGroup.add(turret);

    this.cubeShotgunTurret = turret;
    this.cubeShotgunPitchGroup = pitchGroup;
    this.cubeShotgunBarrel = barrelGroup;
    this.cubeShotgunFlash = muzzleFlash;
    this.cubeShotgunYaw = 0;
    this.cubeShotgunPitch = 0;
    this.cubeShotgunRecoil = 0;
    this.cubeShotgunFlashTimer = 0;
  }

  // ==================== 25. 🔫🔥 CUSTOM 8-WHEEL 2x2x3 CUBE FRAME GIANT SHOTGUN MONSTER (내 창작 8륜 큐브샷건 몬스터!) ====================
  _buildCustomCubeShotgunMonsterBody() {
    const blackBody = new THREE.MeshPhysicalMaterial({ color: '#090d16', metalness: 0.58, roughness: 0.2, clearcoat: 0.92 });
    const steelMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.78, roughness: 0.28 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.92, roughness: 0.14 });
    const flameMat = new THREE.MeshStandardMaterial({ color: '#f97316', emissive: '#ef4444', emissiveIntensity: 1.15, roughness: 0.25 });
    const goldEdgeMat = new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ea580c', emissiveIntensity: 0.55, metalness: 0.8 });
    const visorMat = new THREE.MeshBasicMaterial({ color: '#38bdf8' });
    const laserMat = new THREE.MeshBasicMaterial({ color: '#ef4444', transparent: true, opacity: 0.58 });

    // 4 Heavy Solid Axles + Live-Connected Flame-Orange Suspension Struts anchored to the 8 Monster Wheels!
    this._buildMonsterTruckConnectedSuspension({
      axlesZ: [-3.15, -1.05, 1.05, 3.15],
      axleY: 1.18,
      axleLen: 3.68,
      axleRadius: 0.16,
      diffRadius: 0.25,
      shockX: 1.18,
      bodyShockX: 1.04,
      bodyShockY: 1.72,
      shockRadius: 0.105,
      coilColor: '#f97316',
      include4Link: false,
      includePanhard: false,
    });

    // Low-Slung Armored Underbody Chassis Rail sitting right between the 8 tires!
    const rail = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.28, 7.5), steelMat);
    rail.position.set(0, 1.02, 0);
    this.bodyGroup.add(rail);

    // 🦔 AUTOMATIC RETRACTABLE UNDERBODY STEEL SPIKES (Auto-deploys when cars approach + [E] instant drop!)
    const underSpikes = new THREE.Group();
    underSpikes.position.set(0, 0.94, 0);
    const spikePlate = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.12, 3.6), steelMat);
    underSpikes.add(spikePlate);
    const underSpikeGeo = new THREE.ConeGeometry(0.085, 0.48, 5);
    for (let sx = -1.05; sx <= 1.06; sx += 0.525) {
      for (let sz = -1.35; sz <= 1.36; sz += 0.675) {
        const sp = new THREE.Mesh(underSpikeGeo, chromeMat);
        sp.rotation.x = Math.PI; // Razor-sharp steel spikes pointing straight DOWN!
        sp.position.set(sx, -0.26, sz);
        underSpikes.add(sp);
      }
    }
    underSpikes.visible = false;
    this.bodyGroup.add(underSpikes);
    this.cubeUnderSpikes = underSpikes;
    this.cubeSpikeDeployTimer = 0;

    // Extra-Low Sleek Armored Black & Flame CUBE FRAME with Hollow Internal EOD Robot Bay in the Rear!
    const cubeHull = this._registerDeformable(makeDeformableBox(2.72, 2.05, 2.8, 4, 4, 3, blackBody), 'center');
    cubeHull.position.set(0, 2.05, 1.2);
    cubeHull.castShadow = true;
    this.bodyGroup.add(cubeHull);

    // Hollow Rear Internal EOD Robot Bay Walls, Roof & Floor (z = -2.60 .. -0.20, INSIDE the Cube Shotgun!)
    const bayWallL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.05, 2.4), blackBody);
    bayWallL.position.set(-1.27, 2.05, -1.4);
    const bayWallR = bayWallL.clone();
    bayWallR.position.x = 1.27;
    const bayRoof = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.18, 2.4), blackBody);
    bayRoof.position.set(0, 2.985, -1.4);
    const bayFloor = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.18, 2.4), steelMat);
    bayFloor.position.set(0, 1.115, -1.4);
    const bayLightL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 2.0), visorMat);
    bayLightL.position.set(-1.08, 2.86, -1.4);
    const bayLightR = bayLightL.clone();
    bayLightR.position.x = 1.08;
    this.bodyGroup.add(bayWallL, bayWallR, bayRoof, bayFloor, bayLightL, bayLightR);

    // Glowing Gold Cube Frame Cage Edges + Blazing Side Flame Panels!
    [[-1.38, 3.08], [1.38, 3.08], [-1.38, 1.04], [1.38, 1.04]].forEach(([ex, ey]) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 5.28), goldEdgeMat);
      bar.position.set(ex, ey, 0);
      this.bodyGroup.add(bar);
    });
    [[-1.38, -2.62], [1.38, -2.62], [-1.38, 2.62], [1.38, 2.62]].forEach(([ex, ez]) => {
      const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.08, 0.12), goldEdgeMat);
      vBar.position.set(ex, 2.05, ez);
      this.bodyGroup.add(vBar);
    });
    [-1.39, 1.39].forEach((fx) => {
      const flameMain = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 4.4), flameMat);
      flameMain.position.set(fx, 1.98, -0.15);
      const flameTop = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 3.1), goldEdgeMat);
      flameTop.position.set(fx, 2.42, -0.45);
      this.bodyGroup.add(flameMain, flameTop);
    });

    // Front Armored Visor Windshield + Twin Headlights + Clean Rear Chrome Exhaust Stacks (NO fire jets!)
    const frontVisor = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.62, 0.14), visorMat);
    frontVisor.position.set(0, 2.52, 2.63);
    [-0.9, 0.9].forEach((hx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.28, 0.15), new THREE.MeshBasicMaterial({ color: '#fef08a' }));
      hl.position.set(hx, 1.56, 2.64);
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 2.1, 10), chromeMat);
      stack.position.set(hx * 1.48, 2.75, -2.55);
      this.bodyGroup.add(hl, stack);
    });
    this.bodyGroup.add(frontVisor);

    // 🤖 STOWED 3D EOD BOMB DISPOSAL ROBOT PARKED RIGHT INSIDE THE CUBE SHOTGUN BAY ([8]+[9]+[0] 출동!)
    const stowedBot = new THREE.Group();
    stowedBot.position.set(0, 1.22, -1.5);
    const botTrackMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.85 });
    const botYellowMat = new THREE.MeshStandardMaterial({ color: '#eab308', metalness: 0.45, roughness: 0.35 });
    [-0.5, 0.5].forEach((tx) => {
      const tread = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.3, 1.24), botTrackMat);
      tread.position.set(tx, 0.16, 0);
      stowedBot.add(tread);
    });
    const botHull = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.36, 1.05), botYellowMat);
    botHull.position.set(0, 0.34, 0);
    const botTurret = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.22, 10), steelMat);
    botTurret.position.set(0, 0.6, 0.05);
    const botArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.82), botYellowMat);
    botArm.position.set(0, 0.78, -0.22);
    botArm.rotation.x = 0.32;
    const botBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), new THREE.MeshBasicMaterial({ color: '#ef4444' }));
    botBeacon.position.set(0.28, 0.62, 0.3);
    stowedBot.add(botHull, botTurret, botArm, botBeacon);
    this.bodyGroup.add(stowedBot);
    this.cubeStowedRobot = stowedBot;

    // 🚪 Motorized Rear Hatch / Deployment Ramp with Armored Glass Window (see robot inside; opens into ramp on deploy!)
    const hatchPivot = new THREE.Group();
    hatchPivot.position.set(0, 1.16, -2.58);
    const hatchFrameB = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.28, 0.12), steelMat);
    hatchFrameB.position.set(0, 0.14, 0);
    const hatchFrameT = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.22, 0.12), steelMat);
    hatchFrameT.position.set(0, 1.62, 0);
    const hatchFrameL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.72, 0.12), steelMat);
    hatchFrameL.position.set(-1.06, 0.88, 0);
    const hatchFrameR = hatchFrameL.clone();
    hatchFrameR.position.x = 1.06;
    const hatchGlass = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 1.24, 0.06),
      new THREE.MeshPhysicalMaterial({ color: '#38bdf8', transparent: true, opacity: 0.24, roughness: 0.1, metalness: 0.2 })
    );
    hatchGlass.position.set(0, 0.9, 0);
    const hatchStripe = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.1, 0.14), goldEdgeMat);
    hatchStripe.position.set(0, 0.28, -0.02);
    hatchPivot.add(hatchFrameB, hatchFrameT, hatchFrameL, hatchFrameR, hatchGlass, hatchStripe);
    this.bodyGroup.add(hatchPivot);
    this.cubeRobotHatch = hatchPivot;

    // 🔫 COLOSSAL ROOF-MOUNTED AIMABLE GIANT TWIN-BARREL PUMP SHOTGUN TURRET (y = 3.10)!
    const turret = new THREE.Group();
    turret.position.set(0, 3.1, 0.1);
    const turretBase = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.48, 0.52, 18), steelMat);
    turretBase.position.y = 0.26;
    const turretRing = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.11, 10, 24), goldEdgeMat);
    turretRing.rotation.x = Math.PI / 2;
    turretRing.position.y = 0.52;
    turret.add(turretBase, turretRing);

    const pitchGroup = new THREE.Group();
    pitchGroup.position.set(0, 0.92, 0);

    // Oversized Heavy Shotgun Receiver, Stock, Drum Magazine & Recoil Barrel Group!
    const receiver = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.96, 2.45), blackBody);
    receiver.position.set(0, 0.2, 0.25);
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.88, 1.6), steelMat);
    stock.position.set(0, -0.05, -1.65);
    const drumMag = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.78, 16), flameMat);
    drumMag.rotation.z = Math.PI / 2;
    drumMag.position.set(0, -0.38, 0.65);

    const barrelGroup = new THREE.Group();
    // Massive Twin Heavy Shotgun Barrels (5.4m LONG!) + Ribbed Orange Pump Fore-End + Laser Sight!
    [-0.28, 0.28].forEach((bx) => {
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 5.4, 16), chromeMat);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(bx, 0.38, 3.65);
      const muzzleRing = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.06, 8, 14), flameMat);
      muzzleRing.position.set(bx, 0.38, 6.35);
      barrelGroup.add(barrel, muzzleRing);
    });
    const underTube = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 4.3, 12), steelMat);
    underTube.rotation.x = Math.PI / 2;
    underTube.position.set(0, -0.06, 3.25);
    const pumpForeEnd = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.62, 2.05), flameMat);
    pumpForeEnd.position.set(0, -0.06, 3.75);
    const laserBeam = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 18), laserMat);
    laserBeam.position.set(0, 0.72, 15.2);
    const muzzleFlash = new THREE.Mesh(
      new THREE.ConeGeometry(1.15, 2.8, 10),
      new THREE.MeshBasicMaterial({ color: '#fef08a', transparent: true, opacity: 0.92 })
    );
    muzzleFlash.rotation.x = Math.PI / 2;
    muzzleFlash.position.set(0, 0.38, 7.6);
    muzzleFlash.visible = false;

    barrelGroup.add(underTube, pumpForeEnd, laserBeam, muzzleFlash);
    pitchGroup.add(receiver, stock, drumMag, barrelGroup);
    turret.add(pitchGroup);
    this.bodyGroup.add(turret);

    this.cubeShotgunTurret = turret;
    this.cubeShotgunPitchGroup = pitchGroup;
    this.cubeShotgunBarrel = barrelGroup;
    this.cubeShotgunFlash = muzzleFlash;
    this.cubeShotgunYaw = 0;
    this.cubeShotgunPitch = 0;
    this.cubeShotgunRecoil = 0;
    this.cubeShotgunFlashTimer = 0;
  }

  getCubeShotgunMuzzleWorld() {
    this.root.updateMatrixWorld(true);
    if (!this.cubeShotgunBarrel) {
      return {
        pos: new THREE.Vector3(0, 7.2, 6.5).applyMatrix4(this.root.matrixWorld),
        dir: new THREE.Vector3(0, 0, 1).transformDirection(this.root.matrixWorld).normalize(),
      };
    }
    const muzzleLocal = new THREE.Vector3(0, 0.38, 6.55);
    const pos = muzzleLocal.applyMatrix4(this.cubeShotgunBarrel.matrixWorld);
    const dir = new THREE.Vector3(0, 0, 1).transformDirection(this.cubeShotgunBarrel.matrixWorld).normalize();
    return { pos, dir };
  }

  getCubeShotgunEjectPortWorld() {
    this.root.updateMatrixWorld(true);
    const srcMat = this.cubeShotgunBarrel ? this.cubeShotgunBarrel.matrixWorld : this.root.matrixWorld;
    // Right-side receiver ejection port (driver's right = -X when facing +Z)
    const portLocal = this.cubeShotgunBarrel
      ? new THREE.Vector3(-0.85, 0.45, 0.55)
      : new THREE.Vector3(-1.2, 6.8, 1.0);
    const pos = portLocal.applyMatrix4(srcMat);
    const rightDir = new THREE.Vector3(-1, 0, 0).transformDirection(srcMat).normalize();
    const upDir = new THREE.Vector3(0, 1, 0).transformDirection(srcMat).normalize();
    const fwdDir = new THREE.Vector3(0, 0, 1).transformDirection(srcMat).normalize();
    return { pos, rightDir, upDir, fwdDir };
  }

  triggerCubeShotgunRecoil() {
    this.cubeShotgunRecoil = 1.0;
    this.cubeShotgunFlashTimer = 0.11;
  }

  setRobotDeployed(deployed) {
    if (this.cubeStowedRobot) {
      this.cubeStowedRobot.visible = !deployed;
    }
    if (this.cubeRobotHatch) {
      // Open rear hatch door downward into a deployment ramp while robot is deployed; close cleanly when stowed inside!
      this.cubeRobotHatch.rotation.x = deployed ? -Math.PI * 0.62 : 0;
    }
  }

  triggerCubeUnderSpikes() {
    this.cubeSpikeDeployTimer = 1.8;
    if (this.cubeUnderSpikes) {
      this.cubeUnderSpikes.visible = true;
    }
  }

  // ==================== 24. HEAVY MONSTER TRUCK TRANSPORTER / HAULER (몬스터 트럭 수송 트럭!) ====================
  _buildMonsterHaulerBody() {
    const paint = this.paintMat;
    const chromeMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.92, roughness: 0.16 });
    const deckMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.55, roughness: 0.6 });
    const hazardMat = new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.35, roughness: 0.35 });
    const cabGlass = new THREE.MeshPhysicalMaterial({ color: '#0f172a', metalness: 0.85, roughness: 0.15, transparent: true, opacity: 0.85 });
    const beaconMat = new THREE.MeshBasicMaterial({ color: '#f97316' });

    // 1. Massive Heavy-Duty Semi-Truck Tractor Cab (Front: z = +3.2 .. +6.8)
    const hood = this._registerDeformable(makeDeformableBox(2.55, 1.35, 2.1, 4, 2, 4, paint), 'front');
    hood.position.set(0, 1.55, 5.55);
    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.95, 1.05, 0.14), chromeMat);
    grille.position.set(0, 1.52, 6.62);
    const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.45, 0.36), chromeMat);
    bumper.position.set(0, 0.82, 6.68);
    const cab = this._registerDeformable(makeDeformableBox(2.65, 2.35, 2.4, 4, 3, 4, paint), 'center');
    cab.position.set(0, 2.18, 3.65);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.95, 0.12), cabGlass);
    windshield.position.set(0, 2.65, 4.86);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.22, 0.45), chromeMat);
    visor.position.set(0, 3.22, 4.95);
    // Twin Chrome Vertical Exhaust Stacks + Roof Amber Warning Beacons!
    [-1.42, 1.42].forEach((sx) => {
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 3.2, 10), chromeMat);
      stack.position.set(sx, 2.75, 2.55);
      const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.28, 10), beaconMat);
      beacon.position.set(sx * 0.62, 3.52, 3.8);
      this.bodyGroup.add(stack, beacon);
    });
    this.bodyGroup.add(hood, cab, grille, bumper, windshield, visor);

    // 2. Colossal Long Reinforced Lowboy Flatbed Trailer (z = -6.8 .. +2.6) + Rear Loading Ramp!
    const deck = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.36, 9.6), deckMat);
    deck.position.set(0, 1.05, -2.1);
    const gooseNeck = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.55, 1.8), deckMat);
    gooseNeck.position.set(0, 1.28, 2.55);
    // Yellow safety side rails & tie-down straps!
    [-1.72, 1.72].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.38, 9.5), hazardMat);
      rail.position.set(rx, 1.32, -2.1);
      this.bodyGroup.add(rail);
    });
    // Folded Rear Hydraulic Loading Ramp (tilted up behind trailer)
    const ramp = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.18, 2.2), deckMat);
    ramp.position.set(0, 1.72, -7.2);
    ramp.rotation.x = 0.72;
    this.bodyGroup.add(deck, gooseNeck, ramp);

    // 3. FULL 3D MONSTER TRUCK RIDING SECURELY ON TOP OF THE FLATBED TRAILER!
    const cargo = new THREE.Group();
    cargo.position.set(0, 1.24, -2.15);
    const cargoTireMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.9 });
    const cargoRimMat = new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.85, roughness: 0.2 });
    const cargoBodyMat = new THREE.MeshPhysicalMaterial({ color: '#090d16', metalness: 0.55, roughness: 0.2, clearcoat: 0.9 });
    const cargoFlameMat = new THREE.MeshStandardMaterial({ color: '#f97316', emissive: '#ef4444', emissiveIntensity: 0.85 });
    const cargoGlassMat = new THREE.MeshPhysicalMaterial({ color: '#38bdf8', metalness: 0.75, roughness: 0.15 });
    const cWheelGeo = new THREE.CylinderGeometry(0.88, 0.88, 0.68, 16);
    cWheelGeo.rotateZ(Math.PI / 2);
    const cRimGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.72, 12);
    cRimGeo.rotateZ(Math.PI / 2);
    [[-1.28, 1.52], [1.28, 1.52], [-1.28, -1.52], [1.28, -1.52]].forEach(([wx, wz]) => {
      const tw = new THREE.Mesh(cWheelGeo, cargoTireMat);
      tw.position.set(wx, 0.88, wz);
      const rm = new THREE.Mesh(cRimGeo, cargoRimMat);
      rm.position.set(wx, 0.88, wz);
      cargo.add(tw, rm);
    });
    // Monster Truck Chassis, Pickup Body, Roll Bar & Flame Stripes on the Trailer!
    const mChassis = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.55, 3.9), deckMat);
    mChassis.position.set(0, 1.55, 0);
    const mBody = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.85, 4.4), cargoBodyMat);
    mBody.position.set(0, 2.25, 0);
    const mCab = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.88, 1.85), cargoBodyMat);
    mCab.position.set(0, 3.05, 0.28);
    const mWind = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.65, 0.12), cargoGlassMat);
    mWind.position.set(0, 3.05, 1.22);
    [-1.1, 1.1].forEach((fx) => {
      const flame = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.32, 3.6), cargoFlameMat);
      flame.position.set(fx, 2.28, 0.1);
      cargo.add(flame);
    });
    cargo.add(mChassis, mBody, mCab, mWind);
    this.haulerCargoGroup = cargo;
    this.bodyGroup.add(cargo);
  }

  // ==================== 22. COMPACT INDOOR 4-WHEEL QUAD MOTORCYCLE (실내용 4륜 오토바이!) ====================
  _buildIndoorQuadBikeBody() {
    const paint = this.paintMat;
    const darkMat = this.darkTrimMat;
    const ledWhite = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#e0f2fe', emissiveIntensity: 3.8 });

    // Compact Sleek 4-Wheeled Indoor Electric ATV / Mini-Quad Body (fits cleanly through house rooms!)
    const frame = this._registerDeformable(makeDeformableBox(0.95, 0.34, 1.55, 4, 2, 4, paint), 'center');
    frame.position.set(0, 0.56, 0);
    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.28, 0.52), paint);
    nose.position.set(0, 0.68, 0.65);
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.12, 0.1), ledWhite);
    hl.position.set(0, 0.72, 0.92);

    // Mini ATV Saddle Seat + Upright Handlebars + Soft Rubber Front/Rear Bumpers!
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.76), darkMat);
    seat.position.set(0, 0.82, -0.15);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.55, 8), this.chromeMat);
    stem.position.set(0, 0.96, 0.38);
    stem.rotation.x = -0.25;
    const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.92, 8), darkMat);
    handlebar.rotation.z = Math.PI / 2;
    handlebar.position.set(0, 1.18, 0.32);

    this.bodyGroup.add(frame, nose, hl, seat, stem, handlebar);
  }

  // ==================== 23. AIRPORT ELECTRIC MOBILITY CART (공항 환자·교통약자용 전동 카트!) ====================
  _buildAirportMobilityCartBody() {
    const whiteMat = this.paintMat;
    const medBlue = new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.38, metalness: 0.25 });
    const medRed = new THREE.MeshBasicMaterial({ color: '#ef4444' });
    const seatMat = this.darkTrimMat;
    const ledWhite = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#e0f2fe', emissiveIntensity: 3.6 });

    const base = this._registerDeformable(makeDeformableBox(1.75, 0.45, 3.6, 4, 2, 5, whiteMat), 'center');
    base.position.set(0, 0.52, 0);
    const front = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.78, 0.75), medBlue);
    front.position.set(0, 0.96, 1.45);
    const hl = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.14, 0.1), ledWhite);
    hl.position.set(0, 0.98, 1.84);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.14, 0.08), medRed);
    crossH.position.set(0, 1.18, 1.84);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 0.08), medRed);
    crossV.position.set(0, 1.18, 1.84);

    [0.32, -0.92].forEach((sz) => {
      const s = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.28, 0.78), seatMat);
      s.position.set(0, 0.9, sz);
      const sb = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.65, 0.2), seatMat);
      sb.position.set(0, 1.28, sz - 0.32);
      this.bodyGroup.add(s, sb);
    });
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.14, 3.5), whiteMat);
    canopy.position.set(0, 2.35, -0.1);
    [[-0.82, 1.3], [0.82, 1.3], [-0.82, -1.55], [0.82, -1.55]].forEach(([px, pz]) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.75, 8), medBlue);
      post.position.set(px, 1.48, pz);
      this.bodyGroup.add(post);
    });
    const beacon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.16, 0.22, 10),
      new THREE.MeshBasicMaterial({ color: '#38bdf8' })
    );
    beacon.position.set(0, 2.52, 0.8);

    this.bodyGroup.add(base, front, hl, crossH, crossV, canopy, beacon);
  }

  // ==================== 21. RACING ENGINE GO-KART (엔진 고카트!) ====================
  _buildEngineGoKartBody() {
    const kartMat = this.paintMat;
    const darkMat = this.darkTrimMat;
    const chrome = this.chromeMat;

    // Low Tubular Go-Kart Floor Pan & Side Safety Bumpers
    const floorPan = this._registerDeformable(makeDeformableBox(1.38, 0.18, 2.35, 4, 2, 4, darkMat), 'center');
    floorPan.position.set(0, 0.3, 0);
    const noseFairing = this._registerDeformable(makeDeformableBox(1.18, 0.34, 0.82, 4, 2, 3, kartMat), 'front');
    noseFairing.position.set(0, 0.48, 0.92);
    noseFairing.rotation.x = 0.22;
    this._registerDetachable('frontBumper', '고카트 프론트 범퍼', noseFairing);

    // Side Aero Pods
    [-0.78, 0.78].forEach((sx) => {
      const pod = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 1.15), kartMat);
      pod.position.set(sx, 0.42, 0.05);
      this.bodyGroup.add(pod);
    });

    // Racing Bucket Seat + Exposed Steering Column & Wheel!
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.76, 0.22), darkMat);
    seat.position.set(0, 0.72, -0.26);
    seat.rotation.x = -0.22;
    const steerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.65, 8), chrome);
    steerCol.position.set(0, 0.76, 0.52);
    steerCol.rotation.x = 0.55;
    const steerWheel = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 8, 16), darkMat);
    steerWheel.position.set(0, 0.95, 0.36);
    steerWheel.rotation.x = -0.5;

    // Exposed Rear 2-Stroke Chrome Kart Engine + Cylinder Head + Chrome Expansion Exhaust Pipe!
    const engineBlock = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.44, 0.52), chrome);
    engineBlock.position.set(0.36, 0.58, -0.68);
    const airFilter = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.24, 10), new THREE.MeshStandardMaterial({ color: '#ef4444' }));
    airFilter.position.set(0.36, 0.9, -0.68);
    const exhaustPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 0.9, 10), chrome);
    exhaustPipe.rotation.x = Math.PI / 2;
    exhaustPipe.position.set(-0.28, 0.52, -0.92);

    this.bodyGroup.add(floorPan, noseFairing, seat, steerCol, steerWheel, engineBlock, airFilter, exhaustPipe);
  }

  // ==================== 20. GOLD WHEEL-LESS FUTURISTIC AIR HOVER CAR (골드 에어 호버카!) ====================
  _buildFutureHoverCarBody() {
    const goldPaint = this.paintMat; // Gleaming Metallic Gold!
    const darkTrim = this.secondaryMat;
    const airGlowMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0ea5e9',
      emissiveIntensity: 3.4,
    });
    const whiteLed = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: '#fef08a',
      emissiveIntensity: 4.2,
    });
    const airConeMat = new THREE.MeshBasicMaterial({
      color: '#bae6fd',
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    // Sleek Futuristic Sports-Car Silhouette Floating Above Ground (NO boat bow, ZERO wheels!)
    const lowerBody = this._registerDeformable(makeDeformableBox(2.16, 0.48, 4.75, 6, 2, 8, goldPaint), 'center');
    lowerBody.position.set(0, 0.88, 0);

    // Smooth Sloped Sports-Car Hood & Clean Flat Aero Front Bumper!
    const hood = this._registerDeformable(makeDeformableBox(1.98, 0.26, 1.55, 5, 2, 4, goldPaint), 'front');
    hood.position.set(0, 1.18, 1.48);
    hood.rotation.x = 0.14;
    const frontLedBar = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.1, 0.14), whiteLed);
    frontLedBar.position.set(0, 1.04, 2.38);

    // Sleek Sweeping Futuristic Glass Canopy & Rear Spoiler!
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.52, 2.05), darkTrim);
    cabin.position.set(0, 1.44, -0.1);
    const wind = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.08, 1.32), this.glassMat);
    wind.position.set(0, 1.48, 0.86);
    wind.rotation.x = 0.48;
    const rearWing = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.08, 0.36), goldPaint);
    rearWing.position.set(0, 1.46, -2.18);

    // Glowing Futuristic Air-Cushion Hover Ring Floating Under the Car!
    const hoverRing = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.11, 12, 32), airGlowMat);
    hoverRing.rotation.x = Math.PI / 2;
    hoverRing.scale.set(0.72, 1.42, 1.0);
    hoverRing.position.set(0, 0.5, 0.0);

    // 4 Continuous Downward Compressed-Air Hover Thruster Cones!
    const airJetGeo = new THREE.ConeGeometry(0.36, 0.62, 12, 1, true);
    [
      [-0.84, 0.3, 1.42],
      [0.84, 0.3, 1.42],
      [-0.84, 0.3, -1.42],
      [0.84, 0.3, -1.42],
    ].forEach(([tx, ty, tz]) => {
      const cone = new THREE.Mesh(airJetGeo, airConeMat);
      cone.position.set(tx, ty, tz);
      this.bodyGroup.add(cone);
    });

    // Twin Rear Compressed-Air Propulsion Ducts!
    [-0.62, 0.62].forEach((dx) => {
      const duct = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.075, 10, 20), airGlowMat);
      duct.position.set(dx, 1.02, -2.42);
      this.bodyGroup.add(duct);
    });

    this.bodyGroup.add(lowerBody, hood, frontLedBar, cabin, wind, rearWing, hoverRing);
  }

  // ==================== 19. CUSTOM DREAM CAR: FLYING JET-ENGINE CYBER i8 EV! ====================
  _buildCustomJetCyberI8Body() {
    // Sleek BMW i8 Frame + Stainless Cybertruck Electric Sheen + Giant Twin Jet Engines + Deployable Flight Wings!
    this._buildBmwI8Body();

    const turbineMetal = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.92, roughness: 0.16 });
    const glowRingMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0ea5e9',
      emissiveIntensity: 3.5,
    });
    const jetCoreMat = new THREE.MeshBasicMaterial({
      color: '#60a5fa',
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    // Replace rear exhaust area with MASSIVE Twin Aerospace Jet Turbine Engines!
    [-0.58, 0.58].forEach((jx) => {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 1.55, 16), turbineMetal);
      pod.rotation.x = Math.PI / 2;
      pod.position.set(jx, 0.86, -2.05);

      const glowRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.055, 10, 18), glowRingMat);
      glowRing.position.set(jx, 0.86, -2.82);

      const jetFlame = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.65, 12), jetCoreMat);
      jetFlame.rotation.x = -Math.PI / 2;
      jetFlame.position.set(jx, 0.86, -3.55);
      jetFlame.visible = false;
      this.boostFlames.push(jetFlame);

      this.bodyGroup.add(pod, glowRing, jetFlame);
    });

    // Cybertruck-style Full-Width White Front Electric Light Bar across the i8 nose!
    const cyberBar = new THREE.Mesh(
      new THREE.BoxGeometry(1.96, 0.08, 0.12),
      new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#e0f2fe', emissiveIntensity: 4.5 })
    );
    cyberBar.position.set(0, 0.78, 2.38);
    this.bodyGroup.add(cyberBar);

    // Deployable Swept Glowing Aero Flight Wings & Vertical Hover Thrusters (unfold when flying!)
    const wingMat = new THREE.MeshPhysicalMaterial({ color: '#cbd5e1', metalness: 0.85, roughness: 0.15, clearcoat: 1.0 });
    [-1, 1].forEach((side) => {
      const wg = new THREE.Group();
      wg.position.set(side * 1.02, 0.76, -0.25);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.09, 1.15), wingMat);
      blade.position.x = side * 1.22;
      const strip = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.06, 0.14), glowRingMat);
      strip.position.set(side * 1.22, 0.06, 0.5);
      wg.add(blade, strip);
      wg.scale.x = 0.01;
      this.bodyGroup.add(wg);
      this.flightWings.push({ group: wg, side });
    });

    const thrusterGeo = new THREE.ConeGeometry(0.22, 1.1, 10, 1, true);
    [
      [-0.9, 0.25, 1.2],
      [0.9, 0.25, 1.2],
      [-0.9, 0.25, -1.2],
      [0.9, 0.25, -1.2],
    ].forEach(([tx, ty, tz]) => {
      const jt = new THREE.Mesh(thrusterGeo, jetCoreMat);
      jt.position.set(tx, ty, tz);
      jt.visible = false;
      this.bodyGroup.add(jt);
      this.hoverThrusters.push(jt);
    });
  }

  // ==================== 18. GIANT MOBILE TOWER CRANE (타워크레인 — [6-9] CONTROL!) ====================
  _buildTowerCraneBody() {
    const yellowMat = this.paintMat;
    const redMat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.4, metalness: 0.35 });
    const steelMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.72, roughness: 0.32 });
    const concreteMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.85 });

    // Massive Steel Stabilizer Crawler Base
    [-1.45, 1.45].forEach((tx) => {
      const track = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.85, 4.8), steelMat);
      track.position.set(tx, 0.45, 0);
      this.bodyGroup.add(track);
    });
    const basePlatform = this._registerDeformable(makeDeformableBox(2.95, 0.55, 4.2, 4, 2, 4, yellowMat), 'center');
    basePlatform.position.set(0, 0.85, 0);
    this.bodyGroup.add(basePlatform);

    // Tall Steel Lattice Tower Mast rising 10 meters skyward!
    const mast = new THREE.Mesh(new THREE.BoxGeometry(1.45, 9.6, 1.45), yellowMat);
    mast.position.set(0, 5.6, 0);
    mast.castShadow = true;
    this.bodyGroup.add(mast);

    // Rotating Upper Crane Turret, Operator Glass Cab, Giant Jib & Hanging Hook!
    const craneTop = new THREE.Group();
    craneTop.position.set(0, 10.6, 0);

    const peak = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.6, 4), redMat);
    peak.position.y = 1.6;
    peak.rotation.y = Math.PI / 4;

    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.85, 1.85), this.glassMat);
    cab.position.set(1.25, -0.45, 0.8);

    // Pivotable Long Jib Boom ([6] raises/lowers jib, [9] rotates crane turret!)
    const boomPivot = new THREE.Group();
    const jib = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.05, 14.5), yellowMat);
    jib.position.set(0, 0.25, 4.2);
    const counterJib = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.15, 4.4), redMat);
    counterJib.position.set(0, 0.25, -3.4);
    const counterWeight = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.4, 2.2), concreteMat);
    counterWeight.position.set(0, 0.15, -4.8);
    boomPivot.add(jib, counterJib, counterWeight);

    // Hanging Steel Cable & Red Crane Hook Block ([7]/[8] swings & adjusts hook!)
    const stickPivot = new THREE.Group();
    stickPivot.position.set(0, -0.25, 9.2);
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 5.4, 8), steelMat);
    cable.position.y = -2.7;
    stickPivot.add(cable);

    const bucketPivot = new THREE.Group();
    bucketPivot.position.set(0, -5.4, 0);
    const hookBlock = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.72, 0.85), redMat);
    const steelBeam = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.36, 0.45), redMat);
    steelBeam.position.y = -0.65;
    bucketPivot.add(hookBlock, steelBeam);
    stickPivot.add(bucketPivot);
    boomPivot.add(stickPivot);

    craneTop.add(peak, cab, boomPivot);
    this.tankTurret = craneTop;
    this.excavatorJoints = {
      turret: craneTop,
      boomPivot,
      stickPivot,
      bucketPivot,
      boomAngle: 0,
      stickAngle: 0,
      bucketAngle: 0,
      turretAngle: 0,
      boomDir: 1,
      stickDir: 1,
      bucketDir: 1,
      turretDir: 1,
    };
    this.bodyGroup.add(craneTop);
  }

  // ==================== 17. OFF-ROAD V8 PICKUP TRUCK (픽업트럭) ====================
  _buildPickupTruckBody() {
    const paint = this.paintMat;
    const darkMat = this.darkTrimMat;
    const amberLed = new THREE.MeshStandardMaterial({
      color: '#f59e0b',
      emissive: '#f59e0b',
      emissiveIntensity: 3.4,
    });
    const whiteLed = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: '#e0f2fe',
      emissiveIntensity: 4.0,
    });

    // High-Clearance Truck Chassis & Wide Muscular Lower Body
    const chassis = this._registerDeformable(makeDeformableBox(2.26, 0.72, 5.4, 6, 3, 8, paint), 'center');
    chassis.position.set(0, 0.88, 0);
    this.bodyGroup.add(chassis);

    // Sculpted Pickup Hood & Bold Raptor-Style Front Grille with 3 Glowing Amber Marker Lights!
    const hood = this._registerDeformable(makeDeformableBox(2.08, 0.28, 1.65, 5, 2, 4, paint), 'front');
    hood.position.set(0, 1.32, 1.82);
    this._registerDetachable('hood', '픽업트럭 보닛', hood);

    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.56, 0.16), darkMat);
    grille.position.set(0, 0.98, 2.71);
    [-0.36, 0, 0.36].forEach((ax) => {
      const marker = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.18), amberLed);
      marker.position.set(ax, 1.16, 2.74);
      this.bodyGroup.add(marker);
    });
    [-0.86, 0.86].forEach((hx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.14), whiteLed);
      hl.position.set(hx, 1.02, 2.72);
      this.bodyGroup.add(hl);
    });

    // Double-Cab Pickup Crew Cabin + Wide Windshield + Rear Glass
    const cab = this._registerDeformable(makeDeformableBox(2.04, 0.86, 1.88, 4, 2, 4, paint), 'center');
    cab.position.set(0, 1.68, 0.24);
    const wind = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.68, 0.14), this.glassMat);
    wind.position.set(0, 1.68, 1.18);
    wind.rotation.x = 0.26;
    const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.56, 0.14), this.glassMat);
    rearGlass.position.set(0, 1.68, -0.7);

    // Open Rear Pickup Cargo Bed (Hollow Bed Walls + Tailgate + Black Sport Roll Bar + Roof LED Pods!)
    const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.14, 1.92), darkMat);
    bedFloor.position.set(0, 0.84, -1.72);
    const bedWallL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.54, 1.98), paint);
    bedWallL.position.set(-1.04, 1.16, -1.72);
    const bedWallR = bedWallL.clone();
    bedWallR.position.x = 1.04;
    const tailgate = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.56, 0.18), paint);
    tailgate.position.set(0, 1.16, -2.66);

    // Sport Chase Rack Roll Bar behind Cab + 4 Bright Off-Road LED Floodlights!
    [-0.88, 0.88].forEach((rx) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.92, 8), darkMat);
      post.position.set(rx, 1.72, -0.86);
      this.bodyGroup.add(post);
    });
    const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.86, 8), darkMat);
    topBar.rotation.z = Math.PI / 2;
    topBar.position.set(0, 2.16, -0.86);
    [-0.54, -0.18, 0.18, 0.54].forEach((lx) => {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.16, 10), whiteLed);
      pod.rotation.x = Math.PI / 2;
      pod.position.set(lx, 2.26, -0.84);
      this.bodyGroup.add(pod);
    });

    // Rugged Front & Rear Steel Off-Road Bumpers
    const frontBumper = this._registerDeformable(makeDeformableBox(2.32, 0.34, 0.42, 4, 2, 2, darkMat), 'front');
    frontBumper.position.set(0, 0.62, 2.78);
    this._registerDetachable('frontBumper', '픽업 스틸 범퍼', frontBumper);

    const rearBumper = this._registerDeformable(makeDeformableBox(2.3, 0.32, 0.36, 4, 2, 2, darkMat), 'rear');
    rearBumper.position.set(0, 0.62, -2.76);
    this._registerDetachable('rearBumper', '픽업 리어 범퍼', rearBumper);

    this.bodyGroup.add(
      hood,
      grille,
      cab,
      wind,
      rearGlass,
      bedFloor,
      bedWallL,
      bedWallR,
      tailgate,
      topBar,
      frontBumper,
      rearBumper
    );
  }

  // ==================== 16. LUXURY CAMPING MOTORHOME RV (WALKABLE INTERIOR!) ====================
  _buildCampingRVBody() {
    const rvWhite = this.paintMat; // Pearl White RV body
    const goldStripe = new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.65, roughness: 0.25 });
    const warmWindow = new THREE.MeshStandardMaterial({
      color: '#fef3c7',
      emissive: '#f59e0b',
      emissiveIntensity: 1.15,
      roughness: 0.15,
    });
    const awningMat = new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.6 });

    // Full-Length Class-A Luxury Motorhome Body (6.6m long, tall cozy cabin!)
    const cabinBody = this._registerDeformable(makeDeformableBox(2.42, 2.25, 6.45, 6, 3, 8, rvWhite), 'center');
    cabinBody.position.set(0, 1.65, -0.15);
    this.bodyGroup.add(cabinBody);

    // Panoramic RV Front Windshield & Sleek Sloped Nose
    const frontWind = new THREE.Mesh(new THREE.BoxGeometry(2.16, 1.05, 0.16), this.glassMat);
    frontWind.position.set(0, 2.02, 3.08);
    frontWind.rotation.x = 0.12;
    const frontGrille = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.55, 0.16), this.darkTrimMat);
    frontGrille.position.set(0, 1.0, 3.09);

    // Classic Gold/Navy Touring Stripes + Glowing Warm Cozy Cabin Windows!
    [-1, 1].forEach((side) => {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 6.2), goldStripe);
      stripe.position.set(side * 1.22, 1.15, -0.15);
      const winFront = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 1.65), warmWindow);
      winFront.position.set(side * 1.22, 1.95, 1.15);
      const winBack = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 1.85), warmWindow);
      winBack.position.set(side * 1.22, 1.95, -1.55);
      this.bodyGroup.add(stripe, winFront, winBack);
    });

    // Side Retractable Camping Awning Canopy + Roof AC Unit + Solar Panels!
    const awning = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 3.8), awningMat);
    awning.position.set(1.72, 2.55, -0.2);
    awning.rotation.z = -0.22;
    const acUnit = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.36, 1.45), this.darkTrimMat);
    acUnit.position.set(0, 2.95, 0.3);
    const solar = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 0.08, 2.1),
      new THREE.MeshStandardMaterial({ color: '#1e3a8a', metalness: 0.75, roughness: 0.2 })
    );
    solar.position.set(0, 2.82, -1.75);

    const frontBumper = this._registerDeformable(makeDeformableBox(2.44, 0.38, 0.4, 4, 2, 2, this.darkTrimMat), 'front');
    frontBumper.position.set(0, 0.65, 3.16);
    this._registerDetachable('frontBumper', '캠핑카 범퍼', frontBumper);

    this.bodyGroup.add(frontWind, frontGrille, awning, acUnit, solar, frontBumper);
  }

  // ==================== 12. RIDEABLE PASSENGER QUADCOPTER DRONE ====================
  _buildRideableDroneBody() {
    const bodyMat = this.paintMat;
    const carbonMat = this.carbonMat;
    const glowRingMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0ea5e9',
      emissiveIntensity: 2.8,
    });
    const bladeMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.7, roughness: 0.25 });

    // Sleek Egg-Shaped Futuristic Passenger Drone Pod + Glass Canopy!
    const pod = this._registerDeformable(makeDeformableBox(1.55, 0.72, 2.55, 4, 2, 5, bodyMat), 'center');
    pod.position.set(0, 1.05, 0);
    const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.92, 16, 12), this.glassMat);
    canopy.scale.set(0.84, 0.65, 1.38);
    canopy.position.set(0, 1.52, 0.12);
    this.bodyGroup.add(pod, canopy);

    // Twin Landing Skids underneath
    [-0.85, 0.85].forEach((sx) => {
      const skid = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.7, 8), carbonMat);
      skid.rotation.x = Math.PI / 2;
      skid.position.set(sx, 0.22, 0);
      const strutF = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.72, 6), carbonMat);
      strutF.position.set(sx * 0.82, 0.56, 0.75);
      const strutR = strutF.clone();
      strutR.position.z = -0.75;
      this.bodyGroup.add(skid, strutF, strutR);
    });

    // 4 Wide X-Frame Carbon Rotor Arms + Glowing Duct Rings + Fast Spinning Rotors!
    [
      [-1.95, 1.85],
      [1.95, 1.85],
      [-1.95, -1.85],
      [1.95, -1.85],
    ].forEach(([rx, rz]) => {
      const armLen = Math.hypot(rx, rz);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, armLen), carbonMat);
      arm.position.set(rx * 0.5, 1.15, rz * 0.5);
      arm.rotation.y = Math.atan2(rx, rz);
      this.bodyGroup.add(arm);

      const duct = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.08, 10, 22), glowRingMat);
      duct.rotation.x = Math.PI / 2;
      duct.position.set(rx, 1.24, rz);
      this.bodyGroup.add(duct);

      const rotorGroup = new THREE.Group();
      rotorGroup.position.set(rx, 1.26, rz);
      const b1 = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.04, 0.18), bladeMat);
      const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 1.56), bladeMat);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.16, 10), carbonMat);
      rotorGroup.add(b1, b2, hub);
      this.bodyGroup.add(rotorGroup);
      this.droneRotors.push(rotorGroup);
    });
  }

  // ==================== 13. HEAVY CONSTRUCTION EXCAVATOR (포크레인) ====================
  _buildExcavatorBody() {
    const yellowMat = this.paintMat; // Construction Caterpillar Yellow!
    const darkSteel = this.darkTrimMat;
    const beaconMat = new THREE.MeshStandardMaterial({
      color: '#f97316',
      emissive: '#fb923c',
      emissiveIntensity: 3.6,
    });

    // Heavy Steel Crawler Tracks Left & Right
    [-1.22, 1.22].forEach((tx) => {
      const track = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.84, 4.4), darkSteel);
      track.position.set(tx, 0.44, 0);
      track.castShadow = true;
      this.bodyGroup.add(track);
    });
    const baseDeck = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.45, 3.2), darkSteel);
    baseDeck.position.set(0, 0.65, 0);
    this.bodyGroup.add(baseDeck);

    // Rotating Upper Excavator House + Glass Operator Cab + Articulated Boom & Bucket!
    const upperHouse = new THREE.Group();
    upperHouse.position.set(0, 0.95, 0);

    const engineHouse = this._registerDeformable(makeDeformableBox(2.25, 1.15, 2.85, 4, 2, 4, yellowMat), 'center');
    engineHouse.position.set(0, 0.68, -0.55);
    const counterWt = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.05, 0.72), darkSteel);
    counterWt.position.set(0, 0.66, -2.05);

    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.65, 1.55), yellowMat);
    cab.position.set(-0.62, 1.25, 0.65);
    const cabGlass = new THREE.Mesh(new THREE.BoxGeometry(1.08, 1.1, 1.25), this.glassMat);
    cabGlass.position.set(-0.62, 1.38, 0.78);
    const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.26, 10), beaconMat);
    beacon.position.set(-0.62, 2.22, 0.55);

    // Nested Articulated Hydraulic Boom -> Stick -> Digging Bucket Joints ([6][7][8][9] when stopped!)
    const pinMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.85, roughness: 0.25 });
    const pinGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.56, 12);
    pinGeo.rotateZ(Math.PI / 2);

    // Joint 1: Main Boom Pivot (controlled by [6]!)
    const boomPivot = new THREE.Group();
    boomPivot.position.set(0.42, 1.05, 0.55);
    const boomPin = new THREE.Mesh(pinGeo, pinMat);
    const boom = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.48, 3.25), yellowMat);
    boom.position.set(0, 0.85, 1.38);
    boom.rotation.x = -0.55;
    boomPivot.add(boomPin, boom);

    // Joint 2: Middle Stick Arm Pivot attached to tip of Boom (controlled by [7]!)
    const stickPivot = new THREE.Group();
    stickPivot.position.set(0, 1.65, 2.75);
    const stickPin = new THREE.Mesh(pinGeo, pinMat);
    const stick = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 2.45), yellowMat);
    stick.position.set(0, -0.78, 0.92);
    stick.rotation.x = 0.72;
    stickPivot.add(stickPin, stick);
    boomPivot.add(stickPivot);

    // Joint 3: Steel Digging Bucket Pivot attached to tip of Stick (controlled by [8]!)
    const bucketPivot = new THREE.Group();
    bucketPivot.position.set(0, -1.55, 1.82);
    const bucketPin = new THREE.Mesh(pinGeo, pinMat);
    const bucket = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.85, 1.08), darkSteel);
    bucket.position.set(0, -0.32, 0.36);
    bucket.rotation.x = 0.32;
    // Steel digging teeth along the bucket lip!
    for (let t = -2; t <= 2; t++) {
      const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 6), pinMat);
      tooth.rotation.x = Math.PI / 2 + 0.3;
      tooth.position.set(t * 0.24, -0.66, 0.85);
      bucketPivot.add(tooth);
    }
    // 🪨 Heaped 3D Gravel / Dirt Load sitting INSIDE the digging bucket (visible when scooped!)
    const bucketLoadMat = new THREE.MeshStandardMaterial({ color: '#7c4a1e', roughness: 0.96 });
    const bucketLoadGroup = new THREE.Group();
    const mainClod = new THREE.Mesh(new THREE.DodecahedronGeometry(0.62, 1), bucketLoadMat);
    mainClod.scale.set(1.05, 0.72, 0.92);
    mainClod.position.set(0, -0.18, 0.48);
    const clodL = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), bucketLoadMat);
    clodL.position.set(-0.36, -0.12, 0.56);
    const clodR = new THREE.Mesh(new THREE.DodecahedronGeometry(0.34, 0), bucketLoadMat);
    clodR.position.set(0.34, -0.1, 0.52);
    const clodTop = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), bucketLoadMat);
    clodTop.position.set(0.04, 0.14, 0.45);
    bucketLoadGroup.add(mainClod, clodL, clodR, clodTop);
    bucketLoadGroup.visible = false;

    const bucketTipNode = new THREE.Object3D();
    bucketTipNode.position.set(0, -0.72, 0.92);
    bucketPivot.add(bucketPin, bucket, bucketLoadGroup, bucketTipNode);
    stickPivot.add(bucketPivot);

    upperHouse.add(engineHouse, counterWt, cab, cabGlass, beacon, boomPivot);
    this.tankTurret = upperHouse;
    this.excavatorJoints = {
      turret: upperHouse,
      boomPivot,
      stickPivot,
      bucketPivot,
      bucketTipNode,
      bucketLoadGroup,
      bucketLoadMat,
      hasLoad: false,
      loadType: 'dirt',
      loadColor: '#7c4a1e',
      autoAnim: null, // { mode: 'dig'|'dump', timer: 0 }
      boomAngle: 0,
      stickAngle: 0,
      bucketAngle: 0,
      turretAngle: 0,
      boomDir: 1,
      stickDir: 1,
      bucketDir: 1,
      turretDir: 1,
    };
    this.bodyGroup.add(upperHouse);
  }

  getExcavatorBucketWorldPos() {
    this.root.updateMatrixWorld(true);
    if (this.excavatorJoints && this.excavatorJoints.bucketTipNode) {
      const wp = new THREE.Vector3();
      this.excavatorJoints.bucketTipNode.getWorldPosition(wp);
      return wp;
    }
    return new THREE.Vector3(0, 0.6, 4.8).applyMatrix4(this.root.matrixWorld);
  }

  setExcavatorBucketLoad(hasLoad, colorHex = '#7c4a1e', loadType = 'dirt') {
    if (!this.excavatorJoints) return;
    this.excavatorJoints.hasLoad = !!hasLoad;
    this.excavatorJoints.loadType = loadType;
    this.excavatorJoints.loadColor = colorHex;
    if (this.excavatorJoints.bucketLoadMat) {
      this.excavatorJoints.bucketLoadMat.color.set(colorHex);
    }
    if (this.excavatorJoints.bucketLoadGroup) {
      this.excavatorJoints.bucketLoadGroup.visible = !!hasLoad;
    }
  }

  startExcavatorDigAnim(mode = 'dig') {
    if (!this.excavatorJoints) return;
    this.excavatorJoints.autoAnim = { mode, timer: 0 };
  }

  // ==================== 14. HEAVY QUARRY DUMP TRUCK (덤프트럭) ====================
  _buildDumpTruckBody() {
    const yellowMat = this.paintMat; // Heavy Quarry Yellow!
    const darkMat = this.darkTrimMat;
    const gravelMat = new THREE.MeshStandardMaterial({ color: '#78716c', roughness: 0.96 });

    // Armored Truck Chassis Frame
    const frame = this._registerDeformable(makeDeformableBox(2.45, 0.65, 5.8, 5, 2, 6, darkMat), 'center');
    frame.position.set(0, 0.95, 0);
    this.bodyGroup.add(frame);

    // Front Heavy Armored Cab + Wide Sloped Windshield
    const cab = this._registerDeformable(makeDeformableBox(2.35, 1.55, 1.85, 4, 2, 4, yellowMat), 'front');
    cab.position.set(0, 2.02, 1.95);
    const wind = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.78, 0.14), this.glassMat);
    wind.position.set(0, 2.24, 2.88);
    const grille = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.82, 0.16), darkMat);
    grille.position.set(0, 1.48, 2.9);

    // Giant Overhead Canopy Visor + Massive Angled Rear Dump Bed Filled with Quarry Rocks!
    const visor = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.24, 2.15), yellowMat);
    visor.position.set(0, 3.02, 1.92);
    const dumpBed = this._registerDeformable(makeDeformableBox(2.95, 1.52, 3.85, 5, 2, 5, yellowMat), 'rear');
    dumpBed.position.set(0, 2.18, -0.95);
    const rockHeap = new THREE.Mesh(new THREE.DodecahedronGeometry(1.45, 1), gravelMat);
    rockHeap.scale.set(0.95, 0.55, 1.25);
    rockHeap.position.set(0, 3.05, -0.95);

    const frontBumper = this._registerDeformable(makeDeformableBox(2.65, 0.45, 0.45, 4, 2, 2, darkMat), 'front');
    frontBumper.position.set(0, 0.98, 3.05);
    this._registerDetachable('frontBumper', '덤프 범퍼', frontBumper);

    this.bodyGroup.add(cab, wind, grille, visor, dumpBed, rockHeap, frontBumper);
  }

  // ==================== 15. AMPHIBIOUS HYDRO-SPORTS CAR (수륙양용 자동차 — Clean Sleek Car Front!) ====================
  _buildAmphibiousCarBody() {
    const aquaMat = this.paintMat; // Ocean Aqua Teal!
    const hullWhite = new THREE.MeshPhysicalMaterial({ color: '#f8fafc', metalness: 0.35, roughness: 0.22, clearcoat: 0.95 });
    const trimCyan = new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0ea5e9', emissiveIntensity: 1.5 });

    // Clean Sleek Sports-Car Amphibious Body (NO protruding boat bow!)
    const hull = this._registerDeformable(makeDeformableBox(2.14, 0.52, 4.72, 6, 2, 8, hullWhite), 'center');
    hull.position.set(0, 0.54, 0);

    // Sleek Upper Sports Car Hood + Waterproof Glass Canopy!
    const upperDeck = this._registerDeformable(makeDeformableBox(2.04, 0.38, 4.45, 5, 2, 6, aquaMat), 'center');
    upperDeck.position.set(0, 0.92, -0.02);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.52, 1.85), this.glassMat);
    cabin.position.set(0, 1.32, -0.1);
    const neonTrimL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 4.2), trimCyan);
    neonTrimL.position.set(-1.08, 0.82, -0.05);
    const neonTrimR = neonTrimL.clone();
    neonTrimR.position.x = 1.08;

    // Twin Rear Marine Hydro-Jet Thruster Nozzles!
    [-0.52, 0.52].forEach((px) => {
      const jet = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.55, 12), this.chromeMat);
      jet.rotation.x = Math.PI / 2;
      jet.position.set(px, 0.45, -2.5);
      this.bodyGroup.add(jet);
    });

    this.bodyGroup.add(hull, upperDeck, cabin, neonTrimL, neonTrimR);
  }

  // ==================== 22. ICONIC JEEP WRANGLER RUBICON 4x4 (지프 랭글러!) ====================
  /**
   * 🛤️🚙 PURE SOLID RECTANGULAR CUBE OFF-ROAD TRAPEZOID-TRACK CAR!
   * - Zero rubber tires, zero windows, zero rear lights, zero back spare tire!
   * - Sleek Jet-BLACK side panels & armor trim (NO yellow/blue!)
   * - True TRAPEZOID (사다리꼴) continuous animated off-road caterpillar tracks on both sides!
   */
  _buildRailCubeBody() {
    const paintMat = this.paintMat;
    const jetBlack = new THREE.MeshPhysicalMaterial({ color: '#0b0f19', metalness: 0.55, roughness: 0.28, clearcoat: 0.65 });
    const matteBlack = new THREE.MeshStandardMaterial({ color: '#0a0c10', metalness: 0.15, roughness: 0.92 });
    const rubberBeltMat = new THREE.MeshStandardMaterial({ color: '#07090d', metalness: 0.08, roughness: 0.96 });
    const rubberRibMat = new THREE.MeshStandardMaterial({ color: '#141821', metalness: 0.1, roughness: 0.94 });
    const darkGunmetal = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.72, roughness: 0.35 });
    const railSteel = new THREE.MeshStandardMaterial({ color: '#64748b', metalness: 0.85, roughness: 0.28 });
    const ledWhite = new THREE.MeshBasicMaterial({ color: '#ffffff' });

    // 🟦⬜ Crisp Blue & White Checkered Texture applied ONLY to the main rectangular cube body!
    const chkCanvas = document.createElement('canvas');
    chkCanvas.width = 256;
    chkCanvas.height = 256;
    const chkCtx = chkCanvas.getContext('2d');
    const sq = 32;
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        chkCtx.fillStyle = (x + y) % 2 === 0 ? '#1d4ed8' : '#ffffff';
        chkCtx.fillRect(x * sq, y * sq, sq, sq);
      }
    }
    const chkTexSide = new THREE.CanvasTexture(chkCanvas);
    chkTexSide.wrapS = THREE.RepeatWrapping;
    chkTexSide.wrapT = THREE.RepeatWrapping;
    chkTexSide.repeat.set(2, 1);
    const chkTexEnd = new THREE.CanvasTexture(chkCanvas);
    chkTexEnd.wrapS = THREE.RepeatWrapping;
    chkTexEnd.wrapT = THREE.RepeatWrapping;
    chkTexEnd.repeat.set(1, 1);
    const checkeredSideMat = new THREE.MeshPhysicalMaterial({ map: chkTexSide, roughness: 0.28, metalness: 0.12, clearcoat: 0.6 });
    const checkeredEndMat = new THREE.MeshPhysicalMaterial({ map: chkTexEnd, roughness: 0.28, metalness: 0.12, clearcoat: 0.6 });

    // 1. Crisp Pure Solid Rectangular Cube Main Chassis (Blue & White Checkered ONLY on the rectangular cube! Everything else stays black!)
    const lowerFrame = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.42, 5.25), matteBlack);
    lowerFrame.position.set(0, 0.86, 0);
    const mainCube = new THREE.Mesh(
      new THREE.BoxGeometry(2.36, 1.56, 5.15),
      [checkeredSideMat, checkeredSideMat, jetBlack, matteBlack, checkeredEndMat, checkeredEndMat]
    );
    mainCube.position.set(0, 1.82, 0);
    mainCube.castShadow = true;
    const roofPlate = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.16, 5.22), jetBlack);
    roofPlate.position.set(0, 2.64, 0);
    this.bodyGroup.add(lowerFrame, mainCube, roofPlate);

    // Lower Side Rock Sliders ONLY (so the Blue & White Checkered Rectangle Cube sides show cleanly!)
    [-1.18, 1.18].forEach((sx) => {
      const slider = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 3.2), matteBlack);
      slider.position.set(sx * 1.04, 0.88, 0);
      this.bodyGroup.add(slider);
    });

    // Armored Jet-BLACK Corner Bumpers (Front + Rear — NO yellow!)
    [2.72, -2.72].forEach((bz) => {
      const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.42, 0.36), jetBlack);
      bumper.position.set(0, 0.98, bz);
      this.bodyGroup.add(bumper);
    });

    // Roof Expedition Rack & Front White LED Lightbar + Headlights ONLY (Zero Rear Lights!)
    const rack = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.2, 3.4), matteBlack);
    rack.position.set(0, 2.8, -0.3);
    const ledBar = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.16, 0.18), ledWhite);
    ledBar.position.set(0, 2.8, 2.15);
    this.bodyGroup.add(rack, ledBar);

    // 🚨 Pop-Up Red & Blue Police Rescue Siren Lightbar on Roof (Activated with [6] key!)
    this.policeLightbarGroup = new THREE.Group();
    this.policeLightbarGroup.position.set(0, 3.04, 1.45);
    this.policeLightbarGroup.visible = false;
    const barBase = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.14, 0.42), jetBlack);
    this.sirenRedMat = new THREE.MeshBasicMaterial({ color: '#ff1e1e' });
    this.sirenBlueMat = new THREE.MeshBasicMaterial({ color: '#1d4ed8' });
    const redLens = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.24, 0.36), this.sirenRedMat);
    redLens.position.set(-0.46, 0.14, 0);
    const blueLens = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.24, 0.36), this.sirenBlueMat);
    blueLens.position.set(0.46, 0.14, 0);
    const centerWhite = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.34), ledWhite);
    centerWhite.position.set(0, 0.14, 0);
    this.sirenLight = new THREE.PointLight('#ff1e1e', 0, 22);
    this.sirenLight.position.set(0, 0.65, 0);
    this.policeLightbarGroup.add(barBase, redLens, blueLens, centerWhite, this.sirenLight);
    this.bodyGroup.add(this.policeLightbarGroup);

    // ⛷️⚡ Retractable Twin HEAVY-DUTY BRUSHED CHROME METAL SKIS underneath the Caterpillar Tracks ([3] Skiing Mode!)
    this.railCubeSkiGroup = new THREE.Group();
    const rcSkiMat = new THREE.MeshPhysicalMaterial({ color: '#e2e8f0', metalness: 0.96, roughness: 0.12, clearcoat: 1.0, clearcoatRoughness: 0.06 });
    const rcSkiTip = new THREE.MeshPhysicalMaterial({ color: '#94a3b8', metalness: 0.94, roughness: 0.16, clearcoat: 0.9 });
    const rcStrut = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.88, roughness: 0.24 });
    [-1.48, 1.48].forEach((sx) => {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.1, 6.4), rcSkiMat);
      blade.position.set(sx, 0.08, 0.15);
      const frontCurl = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.1, 1.15), rcSkiTip);
      frontCurl.position.set(sx, 0.36, 3.75);
      frontCurl.rotation.x = -0.52;
      const rearCurl = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.1, 0.72), rcSkiTip);
      rearCurl.position.set(sx, 0.24, -3.28);
      rearCurl.rotation.x = 0.42;
      const mountF = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.45), rcStrut);
      mountF.position.set(sx, 0.24, 1.4);
      const mountR = mountF.clone();
      mountR.position.z = -1.4;
      this.railCubeSkiGroup.add(blade, frontCurl, rearCurl, mountF, mountR);
    });
    this.railCubeSkiGroup.visible = false;
    this.bodyGroup.add(this.railCubeSkiGroup);
    [-0.82, 0.82].forEach((lx) => {
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.1), ledWhite);
      head.position.set(lx, 1.42, 2.58);
      this.bodyGroup.add(head);
    });

    // 🛤️ TRUE TRAPEZOID (사다리꼴) CONTINUOUS OFF-ROAD CATERPILLAR TRACKS (Retracts cleanly IN when [3] Skis deploy OUT!)
    this.railCubeTracksGroup = new THREE.Group();
    this.railCubeSkiMorph = 0;
    this.bodyGroup.add(this.railCubeTracksGroup);
    this.railCubeCleats = [];
    this.railCubeRollers = [];
    this._railTrackPhaseL = 0;
    this._railTrackPhaseR = 0;

    const trapShape = new THREE.Shape();
    trapShape.moveTo(-2.55, 1.04); // Rear-Top corner
    trapShape.lineTo(2.55, 1.04);  // Front-Top corner
    trapShape.lineTo(1.68, 0.12);  // Front-Bottom angled corner
    trapShape.lineTo(-1.68, 0.12); // Rear-Bottom angled corner
    trapShape.closePath();
    const trapGeo = new THREE.ExtrudeGeometry(trapShape, { depth: 0.62, bevelEnabled: false });
    // Rotate so 2D X -> world Z, 2D Y -> world Y, and extrude depth -> world X centered!
    trapGeo.translate(0, 0, -0.31);
    trapGeo.rotateY(-Math.PI / 2);

    const blackTrackCoverGeo = new THREE.ExtrudeGeometry(trapShape, { depth: 0.08, bevelEnabled: false });
    blackTrackCoverGeo.translate(0, 0, -0.04);
    blackTrackCoverGeo.rotateY(-Math.PI / 2);

    [-1.28, 1.28].forEach((tx) => {
      const trapCore = new THREE.Mesh(trapGeo, matteBlack);
      trapCore.position.set(tx, 0, 0);
      // Sleek black outer track side skirt framing the trapezoid!
      const sideSkirt = new THREE.Mesh(blackTrackCoverGeo, jetBlack);
      sideSkirt.scale.set(1, 0.84, 0.92);
      sideSkirt.position.set(tx + (tx > 0 ? 0.31 : -0.31), 0.08, 0);
      this.railCubeTracksGroup.add(trapCore, sideSkirt);

      // Large Raised Front & Rear Drive Sprockets at the top trapezoid corners + 4 Lower Road Rollers along the bottom edge!
      const rollerSpecs = [
        { z: -2.32, y: 0.82, r: 0.32, mat: darkGunmetal }, // Rear upper drive sprocket
        { z: 2.32, y: 0.82, r: 0.32, mat: darkGunmetal },  // Front upper idler sprocket
        { z: -1.45, y: 0.34, r: 0.26, mat: railSteel },
        { z: -0.48, y: 0.34, r: 0.26, mat: railSteel },
        { z: 0.48, y: 0.34, r: 0.26, mat: railSteel },
        { z: 1.45, y: 0.34, r: 0.26, mat: railSteel },
      ];
      rollerSpecs.forEach((rs) => {
        const roller = new THREE.Mesh(new THREE.CylinderGeometry(rs.r, rs.r, 0.68, 12), rs.mat);
        roller.rotation.z = Math.PI / 2;
        roller.position.set(tx, rs.y, rs.z);
        const hub = new THREE.Mesh(new THREE.CylinderGeometry(rs.r * 0.45, rs.r * 0.45, 0.72, 8), jetBlack);
        hub.rotation.z = Math.PI / 2;
        hub.position.set(tx, rs.y, rs.z);
        this.railCubeTracksGroup.add(roller, hub);
        this.railCubeRollers.push({ mesh: roller, side: tx > 0 ? 1 : -1 });
      });

      // 24 Animated Heavy BLACK RUBBER BELT Cleats continuously wrapping around the exact TRAPEZOID (사다리꼴) track loop!
      const numCleats = 24;
      for (let k = 0; k < numCleats; k++) {
        const cleat = new THREE.Mesh(
          new THREE.BoxGeometry(0.72, 0.1, 0.34),
          k % 2 === 0 ? rubberBeltMat : rubberRibMat
        );
        this.railCubeTracksGroup.add(cleat);
        this.railCubeCleats.push({ mesh: cleat, x: tx, side: tx > 0 ? 1 : -1, phase: k / numCleats });
      }
    });

    // Twin Straight Vertical Rear-Corner Chrome Exhaust Stacks (Zero Curve, Zero Bottom Exhausts!)
    [-1.08, 1.08].forEach((ex) => {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 2.05, 10), railSteel);
      pipe.position.set(ex, 2.05, -2.62);
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.11, 0.22, 10), jetBlack);
      tip.position.set(ex, 3.12, -2.62);
      this.bodyGroup.add(pipe, tip);
    });

    // Twin Front & Rear Jet-BLACK Steel Crossbars linking both trapezoid track housings!
    [2.64, -2.64].forEach((rz) => {
      const bogieArm = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.2, 0.26), jetBlack);
      bogieArm.position.set(0, 0.82, rz);
      this.bodyGroup.add(bogieArm);
    });
    this._updateRailCubeTracks(0);
  }

  _updateRailCubeTracks(leftDelta, rightDelta = leftDelta) {
    if (!this.railCubeCleats || this.railCubeCleats.length === 0) return;
    // Exact 4-segment TRAPEZOID (사다리꼴) closed loop vertices in (z, y):
    const pts = [
      { z: -2.55, y: 1.07 }, // 0: Rear-Top
      { z: 2.55, y: 1.07 },  // 1: Front-Top
      { z: 1.68, y: 0.08 },  // 2: Front-Bottom (angled slope!)
      { z: -1.68, y: 0.08 }, // 3: Rear-Bottom (flat ground contact)
    ];
    const segLens = [];
    let totalPerim = 0;
    for (let i = 0; i < 4; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % 4];
      const L = Math.hypot(b.z - a.z, b.y - a.y);
      segLens.push(L);
      totalPerim += L;
    }
    this._railTrackPhaseL = (((this._railTrackPhaseL || 0) + leftDelta / totalPerim) % 1 + 1) % 1;
    this._railTrackPhaseR = (((this._railTrackPhaseR || 0) + rightDelta / totalPerim) % 1 + 1) % 1;

    for (const c of this.railCubeCleats) {
      const basePhase = c.side > 0 ? this._railTrackPhaseL : this._railTrackPhaseR;
      let s = ((c.phase + basePhase) % 1) * totalPerim;
      let segIdx = 0;
      while (segIdx < 3 && s > segLens[segIdx]) {
        s -= segLens[segIdx];
        segIdx++;
      }
      const a = pts[segIdx];
      const b = pts[(segIdx + 1) % 4];
      const u = s / segLens[segIdx];
      const z = (a.z + (b.z - a.z) * u) * (c.scaleZ || 1);
      const y = (a.y + (b.y - a.y) * u) * (c.scaleY || 1);
      const ang = -Math.atan2((b.y - a.y) * (c.scaleY || 1), (b.z - a.z) * (c.scaleZ || 1));
      c.mesh.position.set(c.x, y, z);
      c.mesh.rotation.x = ang;
    }
    if (this.railCubeRollers) {
      for (const r of this.railCubeRollers) {
        const d = r.side > 0 ? leftDelta : rightDelta;
        r.mesh.rotation.x += d * 2.4;
      }
    }
  }

  _updateRailChainsaw(deltaPhase) {
    if (!this.railChainsawTeeth || this.railChainsawTeeth.length === 0) return;
    this.railChainsawPhase = (((this.railChainsawPhase || 0) + deltaPhase) % 1 + 1) % 1;
    for (const t of this.railChainsawTeeth) {
      const barLen = t.barLen;
      const rTip = t.halfH;
      const tipArc = Math.PI * rTip;
      const perim = barLen * 2 + tipArc * 2;
      const s = ((t.phase + this.railChainsawPhase) % 1) * perim;
      let y = 0;
      let z = t.barStart;
      let rotX = 0;
      if (s < barLen) {
        z = t.barStart + s;
        y = rTip;
        rotX = 0.25;
      } else if (s < barLen + tipArc) {
        const u = (s - barLen) / tipArc;
        const a = Math.PI / 2 - u * Math.PI;
        z = t.barStart + barLen + Math.cos(a) * rTip;
        y = Math.sin(a) * rTip;
        rotX = Math.PI / 2 - a + 0.25;
      } else if (s < barLen * 2 + tipArc) {
        const d = s - (barLen + tipArc);
        z = t.barStart + barLen - d;
        y = -rTip;
        rotX = Math.PI + 0.25;
      } else {
        const u = (s - (barLen * 2 + tipArc)) / tipArc;
        const a = -Math.PI / 2 - u * Math.PI;
        z = t.barStart + Math.cos(a) * rTip;
        y = Math.sin(a) * rTip;
        rotX = Math.PI / 2 - a + 0.25;
      }
      t.mesh.position.set(0, y, z);
      t.mesh.rotation.x = rotX;
    }
  }

  _buildJeepWranglerBody() {
    const bodyMat = this.paintMat; // Olive Green / Custom Paint!
    const darkMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.72, metalness: 0.35 });
    const steelMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.75, roughness: 0.32 });
    const hlGlow = new THREE.MeshStandardMaterial({ color: '#fef9c3', emissive: '#fef08a', emissiveIntensity: 3.5 });
    const barGlow = new THREE.MeshStandardMaterial({ color: '#e0f2fe', emissive: '#38bdf8', emissiveIntensity: 3.2 });
    const redMat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.45 });

    // Rugged High-Clearance Boxy Jeep Chassis Tub & Hood!
    const lowerTub = this._registerDeformable(makeDeformableBox(2.05, 0.76, 4.35, 6, 3, 8, bodyMat), 'center');
    lowerTub.position.set(0, 1.02, -0.05);
    const hood = this._registerDeformable(makeDeformableBox(1.88, 0.42, 1.65, 5, 2, 4, bodyMat), 'front');
    hood.position.set(0, 1.48, 1.25);
    this._registerDetachable('hood', '지프 보닛', hood);

    // Iconic 7-Slot Vertical Jeep Front Grille + Round LED Headlights!
    const grilleBase = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.68, 0.14), bodyMat);
    grilleBase.position.set(0, 1.28, 2.13);
    for (let s = -3; s <= 3; s++) {
      const slot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.48, 0.18), darkMat);
      slot.position.set(s * 0.19, 1.28, 2.15);
      this.bodyGroup.add(slot);
    }
    const hlGeo = new THREE.CylinderGeometry(0.17, 0.17, 0.12, 14);
    hlGeo.rotateX(Math.PI / 2);
    [-0.78, 0.78].forEach((hx) => {
      const hl = new THREE.Mesh(hlGeo, hlGlow);
      hl.position.set(hx, 1.32, 2.18);
      this.bodyGroup.add(hl);
    });

    // Heavy Steel Front Off-Road Winch Bumper + Red Tow Hooks
    const frontBumper = this._registerDeformable(makeDeformableBox(2.26, 0.34, 0.46, 5, 2, 2, steelMat), 'front');
    frontBumper.position.set(0, 0.82, 2.34);
    const bullBar = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.055, 8, 16, Math.PI), darkMat);
    bullBar.position.set(0, 1.02, 2.44);
    [-0.55, 0.55].forEach((tx) => {
      const hook = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.22), redMat);
      hook.position.set(tx, 0.96, 2.52);
      this.bodyGroup.add(hook);
    });
    this._registerDetachable('frontBumper', '지프 스틸 범퍼', frontBumper);

    // Wide Black Off-Road Wheel Fender Flares (4 corners!)
    [
      [-1.12, 1.48],
      [1.12, 1.48],
      [-1.12, -1.48],
      [1.12, -1.48],
    ].forEach(([fx, fz]) => {
      const flare = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 1.26), darkMat);
      flare.position.set(fx, 1.32, fz);
      this.bodyGroup.add(flare);
    });

    // Flat Upright Jeep Windshield + Exposed Black Roll Cage + Hardtop Roof + Roof LED Lightbar!
    const cabinGlass = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.72, 2.25), this.glassMat);
    cabinGlass.position.set(0, 1.82, -0.58);
    this._addWindshield(1.76, 0.72, 1.84, 0.56, -0.18);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.14, 2.42), darkMat);
    roof.position.set(0, 2.24, -0.62);
    const lightBar = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.12, 0.16), barGlow);
    lightBar.position.set(0, 2.36, 0.48);

    // Exposed Roll Cage Bars inside/around cabin
    [-0.86, 0.86].forEach((rx) => {
      const postF = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.92, 8), darkMat);
      postF.position.set(rx, 1.82, 0.5);
      const postR = postF.clone();
      postR.position.z = -1.78;
      this.bodyGroup.add(postF, postR);
    });

    // Iconic Full-Size Rear-Mounted Spare Off-Road Tire + Red Jerry Can!
    const spareGeo = new THREE.CylinderGeometry(0.54, 0.54, 0.36, 18);
    spareGeo.rotateX(Math.PI / 2);
    const spareTire = new THREE.Mesh(spareGeo, darkMat);
    spareTire.position.set(0, 1.38, -2.38);
    const spareRim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.39, 14), steelMat);
    spareRim.rotation.x = Math.PI / 2;
    spareRim.position.set(0, 1.38, -2.38);
    const jerryCan = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.52, 0.36), redMat);
    jerryCan.position.set(-0.78, 1.35, -2.26);

    const rearBumper = this._registerDeformable(makeDeformableBox(2.16, 0.32, 0.36, 4, 2, 2, steelMat), 'rear');
    rearBumper.position.set(0, 0.78, -2.28);
    this._registerDetachable('rearBumper', '지프 리어 범퍼', rearBumper);

    this.bodyGroup.add(
      lowerTub,
      hood,
      grilleBase,
      frontBumper,
      bullBar,
      cabinGlass,
      roof,
      lightBar,
      spareTire,
      spareRim,
      jerryCan,
      rearBumper
    );
    this._addSideMirrors(1.08, 1.56, 0.52);
  }

  // ==================== 23. 8-WHEEL BLUE CITY BUS MONSTER TRUCK (8륜 파란 도시버스 몬스터!) ====================
  _buildMonsterBusBody() {
    const busBlue = this.paintMat; // Iconic Seoul Blue City Bus (#1d4ed8)!
    const whiteMat = new THREE.MeshPhysicalMaterial({ color: '#f8fafc', metalness: 0.25, roughness: 0.35, clearcoat: 0.7 });
    const darkSteel = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.75, roughness: 0.32 });
    const springMat = new THREE.MeshStandardMaterial({ color: '#f97316', emissive: '#c2410c', emissiveIntensity: 0.45 });
    const hlMat = new THREE.MeshStandardMaterial({ color: '#fef9c3', emissive: '#fef08a', emissiveIntensity: 3.8 });
    const tlMat = new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#ff1e42', emissiveIntensity: 3.5 });

    // Heavy Lifted 8x8 Armored Steel Monster Frame + Live-Connected Axles & 8 Orange Coil-Over Suspension Shocks!
    const underFrame = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.52, 8.6), darkSteel);
    underFrame.position.set(0, 1.52, 0);
    this.bodyGroup.add(underFrame);

    this._buildMonsterTruckConnectedSuspension({
      axlesZ: [3.15, 1.05, -1.05, -3.15],
      axleY: 1.18,
      axleLen: 3.68,
      axleRadius: 0.15,
      diffRadius: 0.26,
      shockX: 1.32,
      bodyShockX: 1.08,
      bodyShockY: 1.98,
      shockRadius: 0.11,
      coilColor: '#f97316',
      include4Link: false,
      includePanhard: true,
      panhardBodyY: 1.66,
    });

    // Long Iconic Seoul Blue City Bus Main Body (Lifted High Above All 8 Monster Tires!)
    const lowerBus = this._registerDeformable(makeDeformableBox(2.58, 1.38, 9.2, 6, 3, 10, busBlue), 'center');
    lowerBus.position.set(0, 2.55, 0);
    const whiteStripe = new THREE.Mesh(new THREE.BoxGeometry(2.62, 0.24, 9.24), whiteMat);
    whiteStripe.position.set(0, 2.32, 0);
    const upperGlass = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.15, 8.85), this.glassMat);
    upperGlass.position.set(0, 3.76, 0);
    const busRoof = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.28, 9.15), whiteMat);
    busRoof.position.set(0, 4.46, 0);

    // Side Window Pillars & Bus Folding Doors!
    for (let pz = -3.6; pz <= 3.6; pz += 1.45) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(2.56, 1.16, 0.16), busBlue);
      pillar.position.set(0, 3.76, pz);
      this.bodyGroup.add(pillar);
    }
    // Rooftop White AC Units (classic City Bus look!)
    [-1.4, 1.6].forEach((az) => {
      const ac = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.36, 2.2), whiteMat);
      ac.position.set(0, 4.76, az);
      this.bodyGroup.add(ac);
    });

    // Glowing Orange LED Seoul City Bus Route Signboard ("472 강남 · 시내버스")
    const sc = document.createElement('canvas');
    sc.width = 512;
    sc.height = 96;
    const sctx = sc.getContext('2d');
    sctx.fillStyle = '#090d16';
    sctx.fillRect(0, 0, 512, 96);
    sctx.fillStyle = '#fb923c';
    sctx.font = '900 54px sans-serif';
    sctx.textAlign = 'center';
    sctx.textBaseline = 'middle';
    sctx.fillText('472  강남 · 시내버스', 256, 48);
    const routeBoard = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 0.42, 0.14),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc) })
    );
    routeBoard.position.set(0, 4.18, 4.58);

    // Front Bus Windshield + Headlights + Heavy Steel Bullbar Bumper + Taillights!
    this._addWindshield(2.38, 1.05, 3.56, 4.62, -0.05);
    [-0.92, 0.92].forEach((hx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.14), hlMat);
      hl.position.set(hx, 2.24, 4.64);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.14), tlMat);
      tl.position.set(hx, 2.38, -4.64);
      this.bodyGroup.add(hl, tl);
    });
    const frontBumper = this._registerDeformable(makeDeformableBox(2.68, 0.46, 0.48, 5, 2, 2, darkSteel), 'front');
    frontBumper.position.set(0, 1.94, 4.75);
    this._registerDetachable('frontBumper', '버스 범퍼', frontBumper);

    // Twin Towering Chrome Vertical Diesel Exhaust Stacks at the Rear (Belching Pitch-Black Coal Smoke!)
    [-1.08, 1.08].forEach((ex) => {
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.2, 10), this.chromeMat);
      stack.position.set(ex, 3.65, -4.76);
      this.bodyGroup.add(stack);
    });

    this.bodyGroup.add(lowerBus, whiteStripe, upperGlass, busRoof, routeBoard, frontBumper);
    this._addSideMirrors(1.42, 3.15, 4.55);
  }

  // ==================== 24. TRACKED MOUNTAIN MONSTER BUS (무한궤도 산악 몬스터 버스!) ====================
  _buildTrackedMountainBusBody() {
    const bodyBlue = this.paintMat; // Alpine Expedition Blue!
    const darkSteel = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.78, roughness: 0.32 });
    const rubberMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.94 });
    const hazardOrange = new THREE.MeshStandardMaterial({ color: '#f97316', emissive: '#c2410c', emissiveIntensity: 0.35, roughness: 0.4 });
    const whiteMat = new THREE.MeshPhysicalMaterial({ color: '#f8fafc', roughness: 0.35, clearcoat: 0.65 });
    const ledWhite = new THREE.MeshStandardMaterial({ color: '#fef9c3', emissive: '#fef08a', emissiveIntensity: 4.0 });
    const ledRed = new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#ff1e42', emissiveIntensity: 3.5 });

    // 1. 4 MASSIVE ALL-TERRAIN CATERPILLAR TRACK PODS (Left/Right Front & Rear Giant Mountain Treads!)
    const sprocketGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.98, 12);
    sprocketGeo.rotateZ(Math.PI / 2);
    const treadCleatGeo = new THREE.BoxGeometry(1.06, 0.12, 0.24);

    [
      { x: -1.85, z: 2.25 },
      { x: 1.85, z: 2.25 },
      { x: -1.85, z: -2.25 },
      { x: 1.85, z: -2.25 },
    ].forEach((pod) => {
      const pg = new THREE.Group();
      pg.position.set(pod.x, 0.95, pod.z);

      // Triangular heavy-duty Mattracks-style armored caterpillar track assembly!
      const lowerBelt = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.72, 3.35), rubberMat);
      lowerBelt.position.y = -0.35;
      lowerBelt.castShadow = true;
      const upperTri = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 1.35, 1.02, 4), rubberMat);
      upperTri.rotation.z = Math.PI / 2;
      upperTri.rotation.x = Math.PI / 4;
      upperTri.scale.set(1, 1.15, 0.85);
      upperTri.position.y = 0.08;
      const trackFrame = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.36, 2.55), hazardOrange);
      trackFrame.position.y = -0.1;

      // 4 Internal Drive Sprockets + Armored Steel Cleat Ridges along the belt!
      [-1.15, -0.38, 0.38, 1.15].forEach((wz) => {
        const sp = new THREE.Mesh(sprocketGeo, darkSteel);
        sp.position.set(0, -0.38, wz);
        pg.add(sp);
      });
      for (let cz = -1.5; cz <= 1.5; cz += 0.42) {
        const cleatBot = new THREE.Mesh(treadCleatGeo, darkSteel);
        cleatBot.position.set(0, -0.74, cz);
        const cleatTop = new THREE.Mesh(treadCleatGeo, darkSteel);
        cleatTop.position.set(0, 0.48, cz * 0.65);
        pg.add(cleatBot, cleatTop);
      }

      // Heavy Hydraulic Suspension Strut linking Track Pod up to the Monster Bus Chassis!
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.3, 8), hazardOrange);
      strut.position.set(pod.x > 0 ? -0.42 : 0.42, 0.85, 0);
      strut.rotation.z = pod.x > 0 ? 0.25 : -0.25;

      pg.add(lowerBelt, upperTri, trackFrame, strut);
      this.bodyGroup.add(pg);
    });

    // 2. Heavy Lifted Mountain Expedition Bus Chassis & Body!
    const underFrame = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.56, 8.2), darkSteel);
    underFrame.position.set(0, 1.65, 0);
    const lowerBus = this._registerDeformable(makeDeformableBox(2.6, 1.38, 8.8, 6, 3, 10, bodyBlue), 'center');
    lowerBus.position.set(0, 2.62, 0);
    const orangeStripe = new THREE.Mesh(new THREE.BoxGeometry(2.64, 0.26, 8.84), hazardOrange);
    orangeStripe.position.set(0, 2.38, 0);
    const upperGlass = new THREE.Mesh(new THREE.BoxGeometry(2.5, 1.12, 8.4), this.glassMat);
    upperGlass.position.set(0, 3.82, 0);
    const busRoof = new THREE.Mesh(new THREE.BoxGeometry(2.58, 0.28, 8.7), whiteMat);
    busRoof.position.set(0, 4.5, 0);

    // Armored Rooftop Expedition Rack + Blazing LED Off-Road Lightbar!
    const roofRack = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.28, 6.2), darkSteel);
    roofRack.position.set(0, 4.78, -0.3);
    const roofLightBar = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.18, 0.22), ledWhite);
    roofLightBar.position.set(0, 4.78, 3.95);

    // Glowing LED Destination Signboard ("🏔️ 산악 궤도 몬스터 8x8")
    const sc = document.createElement('canvas');
    sc.width = 512;
    sc.height = 96;
    const sctx = sc.getContext('2d');
    sctx.fillStyle = '#090d16';
    sctx.fillRect(0, 0, 512, 96);
    sctx.fillStyle = '#38bdf8';
    sctx.font = '900 48px sans-serif';
    sctx.textAlign = 'center';
    sctx.textBaseline = 'middle';
    sctx.fillText('🏔️ 산악 무한궤도 몬스터', 256, 48);
    const routeBoard = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.44, 0.14),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc) })
    );
    routeBoard.position.set(0, 4.22, 4.38);

    // Front Armored Mountain Plow Bumper + Windshield + Twin Rear Exhaust Stacks!
    this._addWindshield(2.36, 1.05, 3.6, 4.42, -0.05);
    const plowBumper = this._registerDeformable(makeDeformableBox(2.9, 0.65, 0.65, 5, 2, 2, hazardOrange), 'front');
    plowBumper.position.set(0, 1.98, 4.62);
    this._registerDetachable('frontBumper', '산악 범퍼', plowBumper);

    [-0.95, 0.95].forEach((hx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.14), ledWhite);
      hl.position.set(hx, 2.34, 4.44);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.14), ledRed);
      tl.position.set(hx, 2.42, -4.44);
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 3.2, 10), this.chromeMat);
      stack.position.set(hx * 1.15, 3.65, -4.56);
      this.bodyGroup.add(hl, tl, stack);
    });

    this.bodyGroup.add(underFrame, lowerBus, orangeStripe, upperGlass, busRoof, roofRack, roofLightBar, routeBoard, plowBumper);
    this._addSideMirrors(1.42, 3.2, 4.35);
  }

  // ==================== 25. DOUBLE-DECKER CITY TOUR BUS (2층 시티투어 버스!) ====================
  _buildDoubleDeckerBusBody() {
    const busRed = this.paintMat; // Iconic Double-Decker Red!
    const goldTrim = new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.65, roughness: 0.28 });
    const darkMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.55 });
    const hlMat = new THREE.MeshStandardMaterial({ color: '#fef9c3', emissive: '#fef08a', emissiveIntensity: 3.6 });
    const tlMat = new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#ff1e42', emissiveIntensity: 3.4 });

    // Lower Deck Chassis & Body
    const lowerDeck = this._registerDeformable(makeDeformableBox(2.46, 1.35, 8.2, 6, 3, 10, busRed), 'center');
    lowerDeck.position.set(0, 1.15, 0);
    const lowerGlass = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.92, 7.8), this.glassMat);
    lowerGlass.position.set(0, 1.98, 0);

    // Mid-Deck Divider Belt + Upper 2nd-Floor Panorama Deck!
    const midBelt = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.34, 8.24), goldTrim);
    midBelt.position.set(0, 2.55, 0);
    const upperBody = this._registerDeformable(makeDeformableBox(2.46, 0.65, 8.15, 5, 2, 8, busRed), 'center');
    upperBody.position.set(0, 3.0, 0);
    const upperGlass = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.05, 7.85), this.glassMat);
    upperGlass.position.set(0, 3.72, 0);
    const topRoof = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.24, 8.1), busRed);
    topRoof.position.set(0, 4.35, 0);

    // Window Pillars on Both Decks!
    for (let pz = -3.2; pz <= 3.2; pz += 1.6) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(2.48, 2.95, 0.16), busRed);
      p.position.set(0, 2.85, pz);
      this.bodyGroup.add(p);
    }

    // Glowing LED City Tour Signboard ("SEOUL 2층 시티투어")
    const sc = document.createElement('canvas');
    sc.width = 512;
    sc.height = 96;
    const sctx = sc.getContext('2d');
    sctx.fillStyle = '#0f172a';
    sctx.fillRect(0, 0, 512, 96);
    sctx.fillStyle = '#facc15';
    sctx.font = '900 48px sans-serif';
    sctx.textAlign = 'center';
    sctx.textBaseline = 'middle';
    sctx.fillText('🚌 2층 시티투어 버스', 256, 48);
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.42, 0.14),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc) })
    );
    sign.position.set(0, 2.56, 4.14);

    // Front Windshield + Bumper + Headlights & Taillights
    this._addWindshield(2.26, 0.92, 1.98, 4.12, -0.05);
    const bumperF = this._registerDeformable(makeDeformableBox(2.5, 0.36, 0.32, 4, 2, 2, darkMat), 'front');
    bumperF.position.set(0, 0.62, 4.18);
    this._registerDetachable('frontBumper', '버스 앞범퍼', bumperF);

    [-0.86, 0.86].forEach((hx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.12), hlMat);
      hl.position.set(hx, 0.96, 4.14);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.12), tlMat);
      tl.position.set(hx, 1.08, -4.14);
      this.bodyGroup.add(hl, tl);
    });

    this.bodyGroup.add(lowerDeck, lowerGlass, midBelt, upperBody, upperGlass, topRoof, sign, bumperF);
    this._addSideMirrors(1.36, 1.75, 4.02);
  }

  // ==================== 26. SEOUL EXPRESS TURBO TAXI (서울 총알 택시!) ====================
  _buildSeoulTaxiBody() {
    const taxiOrange = this.paintMat; // Iconic Seoul Taxi Orange (#f97316)!
    const darkMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.45 });

    // Checkered Black & White Taxi Side Stripe Canvas Texture!
    const cc = document.createElement('canvas');
    cc.width = 256;
    cc.height = 32;
    const cctx = cc.getContext('2d');
    for (let x = 0; x < 16; x++) {
      for (let y = 0; y < 2; y++) {
        cctx.fillStyle = (x + y) % 2 === 0 ? '#111827' : '#ffffff';
        cctx.fillRect(x * 16, y * 16, 16, 16);
      }
    }
    const checkerMat = new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(cc), roughness: 0.4 });

    // Sleek Modern 4-Door Sports Sedan Taxi Chassis!
    const lower = this._registerDeformable(makeDeformableBox(2.04, 0.68, 4.68, 6, 3, 8, taxiOrange), 'center');
    lower.position.set(0, 0.68, 0);
    const hood = this._registerDeformable(makeDeformableBox(1.9, 0.24, 1.48, 5, 2, 4, taxiOrange), 'front');
    hood.position.set(0, 1.05, 1.45);
    hood.rotation.x = 0.08;
    this._registerDetachable('hood', '택시 보닛', hood);

    const cabin = this._registerDeformable(makeDeformableBox(1.74, 0.56, 2.25, 4, 2, 5, this.glassMat), 'cabin');
    cabin.position.set(0, 1.32, -0.12);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.1, 2.02), taxiOrange);
    roof.position.set(0, 1.62, -0.14);

    // Side Checkered Taxi Stripes on Left & Right Doors!
    [-1.03, 1.03].forEach((sx) => {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.2, 3.65), checkerMat);
      stripe.position.set(sx, 0.72, -0.02);
      this.bodyGroup.add(stripe);
    });

    // Iconic Glowing Illuminated Rooftop "TAXI · 빈차" Light Sign!
    const tc = document.createElement('canvas');
    tc.width = 256;
    tc.height = 96;
    const tctx = tc.getContext('2d');
    tctx.fillStyle = '#fef08a';
    tctx.fillRect(0, 0, 256, 96);
    tctx.fillStyle = '#111827';
    tctx.font = '900 54px sans-serif';
    tctx.textAlign = 'center';
    tctx.textBaseline = 'middle';
    tctx.fillText('TAXI', 128, 48);
    const taxiSignTex = new THREE.CanvasTexture(tc);
    const taxiSignMat = new THREE.MeshStandardMaterial({
      map: taxiSignTex,
      emissiveMap: taxiSignTex,
      emissive: '#facc15',
      emissiveIntensity: 1.6,
    });
    const roofSign = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.26, 0.34), taxiSignMat);
    roofSign.position.set(0, 1.79, 0.05);

    // Red Glowing "빈차" Window LED Indicator on Front Windshield!
    const vacantLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.12, 0.06),
      new THREE.MeshBasicMaterial({ color: '#ef4444' })
    );
    vacantLed.position.set(0.42, 1.24, 1.08);

    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.28, 0.1), darkMat);
    grille.position.set(0, 0.62, 2.34);
    const frontBumper = this._registerDeformable(makeDeformableBox(2.06, 0.32, 0.34, 5, 2, 2, taxiOrange), 'front');
    frontBumper.position.set(0, 0.46, 2.3);
    this._registerDetachable('frontBumper', '택시 앞범퍼', frontBumper);
    const rearBumper = this._registerDeformable(makeDeformableBox(2.06, 0.32, 0.34, 5, 2, 2, taxiOrange), 'rear');
    rearBumper.position.set(0, 0.48, -2.32);
    this._registerDetachable('rearBumper', '택시 뒷범퍼', rearBumper);

    this._addWindshield(1.66, 0.72, 1.32, 1.0, -Math.PI * 0.28);
    this.bodyGroup.add(lower, hood, cabin, roof, roofSign, vacantLed, grille, frontBumper, rearBumper);
    this._addSideMirrors(1.06, 1.08, 0.68);
  }

  // ==================== 6. CYBERTRUCK MONSTER TRUCK (#1 DEFAULT!) ====================
  _buildCyberMonsterBody() {
    const steelMat = this.paintMat; // Brushed Stainless Steel!
    const darkSteel = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.72, roughness: 0.35 });
    const springMat = new THREE.MeshStandardMaterial({ color: '#f97316', emissive: '#c2410c', emissiveIntensity: 0.4, metalness: 0.6 });
    const whiteLedMat = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#e0f2fe', emissiveIntensity: 4.5 });
    const redLedMat = new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#ff1e42', emissiveIntensity: 3.8 });

    // Clean underside — ZERO suspension frames!

    this._buildMonsterTruckConnectedSuspension({
      axlesZ: [1.88, -1.88],
      axleY: 1.18,
      axleLen: 3.52,
      axleRadius: 0.14,
      diffRadius: 0.28,
      shockX: 1.24,
      bodyShockX: 1.02,
      bodyShockY: 2.02,
      shockRadius: 0.115,
      coilColor: '#38bdf8',
      include4Link: true,
      linkBodyY: 1.54,
      includePanhard: true,
      panhardBodyY: 1.68,
    });

    // Iconic Angular Stainless-Steel Tesla Cybertruck Lower Wedge Body (Lifted High!)
    const lowerBody = this._registerDeformable(makeDeformableBox(2.34, 0.76, 5.2, 6, 3, 8, steelMat), 'center');
    lowerBody.position.set(0, 2.25, 0);
    this.bodyGroup.add(lowerBody);

    // Sharp Triangular Cybertruck Exoskeleton Roof Profile (Extruded Wedge!)
    const wedgeShape = new THREE.Shape();
    wedgeShape.moveTo(-2.6, 0.0);   // Rear tailgate top
    wedgeShape.lineTo(0.25, 0.95);  // Sharp Cybertruck apex peak!
    wedgeShape.lineTo(2.6, -0.05);  // Sloped front hood nose!
    wedgeShape.lineTo(2.6, -0.25);
    wedgeShape.lineTo(-2.6, -0.25);
    wedgeShape.closePath();
    const wedgeGeo = new THREE.ExtrudeGeometry(wedgeShape, { depth: 2.14, bevelEnabled: false });
    wedgeGeo.translate(0, 0, -1.07);
    wedgeGeo.rotateY(-Math.PI / 2); // Align +X shape axis to +Z forward!
    const cyberRoof = new THREE.Mesh(wedgeGeo, steelMat);
    cyberRoof.position.set(0, 2.6, 0);
    cyberRoof.castShadow = true;
    this.bodyGroup.add(cyberRoof);

    // Tinted Armored Cybertruck Side Windows + Windshield
    const wind = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.08, 2.4), this.glassMat);
    wind.position.set(0, 3.06, 1.28);
    wind.rotation.x = 0.38;
    const bedCover = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.08, 2.5), darkSteel);
    bedCover.position.set(0, 3.02, -1.25);
    bedCover.rotation.x = -0.32;
    this.bodyGroup.add(wind, bedCover);

    // Signature Full-Width Cybertruck Front White LED Bar & Rear Red LED Bar!
    const frontLed = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.16, 0.18), whiteLedMat);
    frontLed.position.set(0, 2.52, 2.64);
    const rearLed = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.16, 0.18), redLedMat);
    rearLed.position.set(0, 2.5, -2.64);
    this.bodyGroup.add(frontLed, rearLed);

    // Armored Front Steel Bullbar Bumper (Detachable!)
    const bullbar = this._registerDeformable(makeDeformableBox(2.28, 0.45, 0.5, 5, 2, 2, darkSteel), 'front');
    bullbar.position.set(0, 1.92, 2.74);
    this.bodyGroup.add(bullbar);
    this._registerDetachable('frontBumper', '사이버 불바', bullbar);

    // Heavy Rear Bumper
    const rearBumper = this._registerDeformable(makeDeformableBox(2.28, 0.4, 0.38, 4, 2, 2, darkSteel), 'rear');
    rearBumper.position.set(0, 1.92, -2.68);
    this.bodyGroup.add(rearBumper);
    this._registerDetachable('rearBumper', '리어 범퍼', rearBumper);
  }

  // ==================== 6a-2. 5x GIANT BLACK FLAME PICKUP MONSTER TRUCK (5배 초대형 블랙불꽃 몬스터!) ====================
  _buildMegaFlameMonsterBody() {
    const blackMat = this.paintMat; // Glossy Jet Black Pickup Frame!
    const darkSteel = new THREE.MeshStandardMaterial({ color: '#111827', metalness: 0.72, roughness: 0.32 });
    const chrome = this.chromeMat;
    const ledWhite = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#fef08a', emissiveIntensity: 4.5 });
    const ledRed = new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#ff1e42', emissiveIntensity: 4.0 });
    const airBellowMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.72, metalness: 0.25 });
    const airCollarMat = new THREE.MeshStandardMaterial({ color: '#f97316', emissive: '#ea580c', emissiveIntensity: 0.75, metalness: 0.65 });

    // Procedural Blazing Racing Flame Side Decal Texture (Red -> Orange -> Bright Gold Flames!)
    if (!SportsCarModel._flameDecalTex) {
      const fc = document.createElement('canvas');
      fc.width = 512;
      fc.height = 192;
      const fctx = fc.getContext('2d');
      fctx.clearRect(0, 0, 512, 192);
      const drawFlameTongue = (startX, yMid, len, amp, color) => {
        fctx.fillStyle = color;
        fctx.beginPath();
        fctx.moveTo(startX, yMid - amp * 0.85);
        fctx.quadraticCurveTo(startX + len * 0.45, yMid - amp * 1.4, startX + len, yMid);
        fctx.quadraticCurveTo(startX + len * 0.45, yMid + amp * 1.15, startX, yMid + amp * 0.85);
        fctx.closePath();
        fctx.fill();
      };
      // Outer roaring crimson-red flame layer
      drawFlameTongue(0, 96, 470, 76, '#dc2626');
      drawFlameTongue(12, 52, 390, 42, '#ef4444');
      drawFlameTongue(12, 140, 410, 42, '#dc2626');
      // Middle bright orange flame layer
      drawFlameTongue(0, 96, 390, 54, '#f97316');
      drawFlameTongue(8, 62, 310, 28, '#fb923c');
      drawFlameTongue(8, 130, 325, 28, '#f97316');
      // Inner molten yellow-gold flame core
      drawFlameTongue(0, 96, 285, 32, '#facc15');
      drawFlameTongue(0, 96, 170, 16, '#fef9c3');
      SportsCarModel._flameDecalTex = new THREE.CanvasTexture(fc);
    }
    const flameMat = new THREE.MeshBasicMaterial({
      map: SportsCarModel._flameDecalTex,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      side: THREE.DoubleSide,
    });

    // Scale the Black Flame Pickup Truck Frame up to match the colossal 5x Giant Tires in authentic Monster Jam Titan proportions!
    const liftGroup = new THREE.Group();
    liftGroup.position.set(0, 3.6, 0);
    liftGroup.scale.set(3.2, 3.1, 3.2);
    this.bodyGroup.add(liftGroup);

    // Towering Live-Connected Solid Axles, Colossal Flame-Orange Coil-Over Shocks & 4-Link Bars!
    this._buildMonsterTruckConnectedSuspension({
      axlesZ: [6.6, -6.6],
      axleY: 5.9,
      axleLen: 11.6,
      axleRadius: 0.45,
      diffRadius: 0.85,
      shockX: 3.6,
      bodyShockX: 2.85,
      bodyShockY: 8.6,
      shockRadius: 0.38,
      coilColor: '#f97316',
      include4Link: true,
      linkBodyY: 7.4,
      linkBodyZ: 1.4,
      linkAxleX: 2.6,
      linkBodyX: 2.1,
      includePanhard: true,
      panhardBodyY: 7.9,
      panhardX: 3.2,
    });

    // Clean underside — ZERO suspension frames!
    // Muscular Jet-Black Pickup Truck Frame: Long Hood + Crew Cab + Open Pickup Cargo Bed!
    const lowerBody = this._registerDeformable(makeDeformableBox(2.38, 0.84, 5.4, 6, 3, 8, blackMat), 'center');
    lowerBody.position.set(0, 2.28, 0);
    const hood = this._registerDeformable(makeDeformableBox(2.26, 0.34, 1.8, 4, 2, 4, blackMat), 'front');
    hood.position.set(0, 2.8, 1.72);
    const blower = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.46, 0.88), chrome);
    blower.position.set(0, 3.16, 1.75);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(2.22, 1.05, 1.95), blackMat);
    cab.position.set(0, 3.18, 0.22);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.78, 0.12), this.glassMat);
    windshield.position.set(0, 3.22, 1.2);
    windshield.rotation.x = -0.22;
    const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.65, 0.12), this.glassMat);
    rearGlass.position.set(0, 3.22, -0.76);

    // Pickup Open Truck Bed Sides + Tailgate + Chrome Rollbar + Twin Vertical Exhaust Stacks!
    const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.16, 2.05), darkSteel);
    bedFloor.position.set(0, 2.45, -1.68);
    [-1.12, 1.12].forEach((bx) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.62, 2.05), blackMat);
      wall.position.set(bx, 2.82, -1.68);
      liftGroup.add(wall);
    });
    const tailgate = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.62, 0.16), blackMat);
    tailgate.position.set(0, 2.82, -2.66);

    // Chrome Rollbar & Twin Towering Chrome Exhaust Stacks behind the Cab + COLOSSAL Nitro Boost Flames!
    const megaFlameOuterMat = new THREE.MeshBasicMaterial({
      color: '#ff4500',
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const megaFlameInnerMat = new THREE.MeshBasicMaterial({
      color: '#fef08a',
      transparent: true,
      opacity: 0.98,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    // Giant roaring vertical stack flames (scaled up 3.2x inside liftGroup -> ~10m+ blazing fire pillars!)
    const stackFlameOutGeo = new THREE.ConeGeometry(0.36, 3.2, 12, 1, true);
    stackFlameOutGeo.translate(0, 1.6, 0);
    const stackFlameInGeo = new THREE.ConeGeometry(0.2, 2.2, 10, 1, true);
    stackFlameInGeo.translate(0, 1.1, 0);
    [-0.95, 0.95].forEach((rx) => {
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 1.9, 10), chrome);
      stack.position.set(rx, 3.55, -0.92);
      liftGroup.add(stack);

      const sf = new THREE.Group();
      sf.position.set(rx, 4.48, -0.92);
      sf.add(new THREE.Mesh(stackFlameOutGeo, megaFlameOuterMat), new THREE.Mesh(stackFlameInGeo, megaFlameInnerMat));
      sf.visible = false;
      liftGroup.add(sf);
      this.boostFlames.push(sf);
    });
    // Giant roaring REAR Nitro Boost Flames blasting backward from under the pickup tailgate (~14m long!)
    const rearMegaOutGeo = new THREE.ConeGeometry(0.48, 4.4, 12, 1, true);
    rearMegaOutGeo.rotateX(-Math.PI / 2);
    rearMegaOutGeo.translate(0, 0, -2.2);
    const rearMegaInGeo = new THREE.ConeGeometry(0.26, 3.0, 10, 1, true);
    rearMegaInGeo.rotateX(-Math.PI / 2);
    rearMegaInGeo.translate(0, 0, -1.5);
    [-0.72, 0.72].forEach((rx) => {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.6, 12), chrome);
      pipe.rotation.x = Math.PI / 2;
      pipe.position.set(rx, 1.95, -2.85);
      liftGroup.add(pipe);

      const rf = new THREE.Group();
      rf.position.set(rx, 1.95, -3.05);
      rf.add(new THREE.Mesh(rearMegaOutGeo, megaFlameOuterMat), new THREE.Mesh(rearMegaInGeo, megaFlameInnerMat));
      rf.visible = false;
      liftGroup.add(rf);
      this.boostFlames.push(rf);
    });
    const rollBarTop = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.0, 8), chrome);
    rollBarTop.rotation.z = Math.PI / 2;
    rollBarTop.position.set(0, 3.85, -0.92);

    // 🔥 BLAZING FLAME GRAPHICS ALONG BOTH LEFT & RIGHT SIDES OF THE BLACK PICKUP BODY!
    [-1, 1].forEach((side) => {
      const sideFlame = new THREE.Mesh(new THREE.PlaneGeometry(4.85, 0.92), flameMat);
      sideFlame.position.set(side * 1.21, 2.34, 0.25);
      sideFlame.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
      if (side < 0) sideFlame.scale.x = -1;
      liftGroup.add(sideFlame);
    });
    const hoodFlame = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.45), flameMat);
    hoodFlame.rotation.x = -Math.PI / 2;
    hoodFlame.rotation.z = -Math.PI / 2;
    hoodFlame.position.set(0, 2.99, 1.72);
    liftGroup.add(hoodFlame);

    // Aggressive Chrome Front Grille, Bright Headlights, Roof Lights & Taillights!
    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.56, 0.16), chrome);
    grille.position.set(0, 2.32, 2.72);
    [-0.85, 0.85].forEach((lx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.14), ledWhite);
      hl.position.set(lx, 2.42, 2.73);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.44, 0.14), ledRed);
      tl.position.set(lx * 1.15, 2.42, -2.72);
      liftGroup.add(hl, tl);
    });
    for (let k = -1.5; k <= 1.5; k += 1) {
      const roofLight = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), ledWhite);
      roofLight.position.set(k * 0.44, 3.95, -0.84);
      liftGroup.add(roofLight);
    }

    const frontBumper = this._registerDeformable(makeDeformableBox(2.42, 0.44, 0.44, 5, 2, 2, chrome), 'front');
    frontBumper.position.set(0, 1.92, 2.8);
    this._registerDetachable('frontBumper', '블랙불꽃 프론트 범퍼', frontBumper);

    const rearBumper = this._registerDeformable(makeDeformableBox(2.42, 0.4, 0.36, 4, 2, 2, chrome), 'rear');
    rearBumper.position.set(0, 1.92, -2.76);
    this._registerDetachable('rearBumper', '블랙불꽃 리어 범퍼', rearBumper);

    liftGroup.add(lowerBody, hood, blower, cab, windshield, rearGlass, bedFloor, tailgate, rollBarTop, grille, frontBumper, rearBumper);
  }

  // ==================== 🟨 2M × 2M × 2M SOLID GOLD CUBE WITH 1 HIDDEN WHEEL INSIDE (NO LIGHTS!) ====================
  _buildOneWheelCubeBody() {
    // Gleaming Metallic Solid Gold finish (100% solid from outside, one-way FrontSide so character's interior [C] view sees straight out & down at the spinning single wheel!)
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: '#facc15',
      emissive: '#713f12',
      emissiveIntensity: 0.08,
      metalness: 0.92,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      side: THREE.FrontSide,
    });
    // Sync with paintMat so the cube starts pure Metallic Gold!
    this.paintMat.color.set('#facc15');
    this.paintMat.metalness = 0.92;
    this.paintMat.roughness = 0.14;

    const S = 2.0;        // Exact 2.0m × 2.0m × 2.0m cube!
    const bottomY = 0.38; // Raised slightly higher off the ground so the thick hidden wheel rolls clearly underneath!
    const centerY = bottomY + S * 0.5; // 1.38m

    const cubeShell = new THREE.Group();
    const faceGeo = new THREE.PlaneGeometry(S, S);

    // 5 Outward-Facing One-Way Metallic Gold Panels (Top, Front, Back, Left, Right — open bottom!)
    const topFace = new THREE.Mesh(faceGeo, goldMat);
    topFace.position.set(0, bottomY + S, 0);
    topFace.rotation.x = -Math.PI / 2;

    const frontFace = new THREE.Mesh(faceGeo, goldMat);
    frontFace.position.set(0, centerY, S * 0.5);

    const backFace = new THREE.Mesh(faceGeo, goldMat);
    backFace.position.set(0, centerY, -S * 0.5);
    backFace.rotation.y = Math.PI;

    const rightFace = new THREE.Mesh(faceGeo, goldMat);
    rightFace.position.set(S * 0.5, centerY, 0);
    rightFace.rotation.y = Math.PI / 2;

    const leftFace = new THREE.Mesh(faceGeo, goldMat);
    leftFace.position.set(-S * 0.5, centerY, 0);
    leftFace.rotation.y = -Math.PI / 2;

    // Crisp Gold/Bronze Edge Wireframe Outline visible from both outside and inside cockpit view!
    const edgeWire = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(S + 0.008, S + 0.008, S + 0.008)),
      new THREE.LineBasicMaterial({ color: '#92400e', transparent: true, opacity: 0.65 })
    );
    edgeWire.position.set(0, centerY, 0);

    // Sleek Internal Structural Frame Beams connecting the cube roof to the central single-wheel fork (NO exhaust!)
    const strutMat = new THREE.MeshStandardMaterial({ color: '#ca8a04', metalness: 0.85, roughness: 0.28 });
    const topCrossX = new THREE.Mesh(new THREE.BoxGeometry(S - 0.1, 0.07, 0.09), strutMat);
    topCrossX.position.set(0, bottomY + S - 0.07, 0);
    const topCrossZ = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.07, S - 0.1), strutMat);
    topCrossZ.position.set(0, bottomY + S - 0.07, 0);
    const steeringColumn = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.64, 12), this.metalMat);
    steeringColumn.position.set(0, 2.02, 0);

    // 💡 FRONT HEADLIGHTS ONLY on the front face of the 2m Gold Cube (ZERO rear/brake/underglow lights, ZERO exhaust!)
    const frontHlBezelMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.7, roughness: 0.25 });
    const frontHlMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: '#e0f2fe',
      emissiveIntensity: 4.5,
      roughness: 0.1,
    });
    [-0.56, 0.56].forEach((hx) => {
      const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.18, 0.05), frontHlBezelMat);
      bezel.position.set(hx, bottomY + 0.72, S * 0.5 + 0.015);
      const lens = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.04), frontHlMat);
      lens.position.set(hx, bottomY + 0.72, S * 0.5 + 0.032);
      cubeShell.add(bezel, lens);
    });

    cubeShell.add(topFace, frontFace, backFace, rightFace, leftFace, edgeWire, topCrossX, topCrossZ, steeringColumn);
    this.bodyGroup.add(cubeShell);

    // 🛞 SLEEK NORMAL-CAR STYLE SINGLE WHEEL (Slightly Bigger, Does NOT Turn Left/Right — Pushes Down & Up to Jump!)
    const hiddenPivot = new THREE.Group();
    hiddenPivot.position.set(0, 0.87, 0);

    const forkL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.04, 0.16), this.metalMat);
    forkL.position.set(-0.36, 0.48, 0);
    const forkR = forkL.clone();
    forkR.position.x = 0.36;
    const forkCrown = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.12, 0.18), strutMat);
    forkCrown.position.set(0, 0.98, 0);
    const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.82, 12), this.metalMat);
    axle.rotation.z = Math.PI / 2;
    hiddenPivot.add(forkL, forkR, forkCrown, axle);

    const hiddenSpin = new THREE.Group();
    const tireMat = new THREE.MeshStandardMaterial({ color: '#14171d', roughness: 0.86, metalness: 0.08 });
    const sidewallMat = new THREE.MeshStandardMaterial({ color: '#1e242e', roughness: 0.72, metalness: 0.12 });
    const rimMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.92, roughness: 0.16 });
    const innerRimMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.75, roughness: 0.3 });
    const rotorMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.88, roughness: 0.28 });
    const caliperMat = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.32 });

    // Smooth street-car tire cylinder + subtle sidewall bevel rings (normal car tire look, slightly bigger!)
    const tireGeo = new THREE.CylinderGeometry(0.86, 0.86, 0.54, 32);
    tireGeo.rotateZ(Math.PI / 2);
    const tireMesh = new THREE.Mesh(tireGeo, tireMat);

    const sidewallGeo = new THREE.TorusGeometry(0.68, 0.14, 12, 28);
    sidewallGeo.rotateY(Math.PI / 2);
    const swL = new THREE.Mesh(sidewallGeo, sidewallMat);
    swL.position.x = -0.22;
    const swR = new THREE.Mesh(sidewallGeo, sidewallMat);
    swR.position.x = 0.22;

    // Glossy Alloy Rim Dish + Brake Rotor + 6 Sleek Car Spokes + Center Hub Cap
    const rimDrumGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.56, 24);
    rimDrumGeo.rotateZ(Math.PI / 2);
    const rimDrum = new THREE.Mesh(rimDrumGeo, innerRimMat);

    const rimLipGeo = new THREE.TorusGeometry(0.55, 0.045, 10, 28);
    rimLipGeo.rotateY(Math.PI / 2);
    const lipL = new THREE.Mesh(rimLipGeo, rimMat);
    lipL.position.x = -0.28;
    const lipR = new THREE.Mesh(rimLipGeo, rimMat);
    lipR.position.x = 0.28;

    const rotorGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.44, 20);
    rotorGeo.rotateZ(Math.PI / 2);
    const rotorMesh = new THREE.Mesh(rotorGeo, rotorMat);

    const hubGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.6, 16);
    hubGeo.rotateZ(Math.PI / 2);
    const hubMesh = new THREE.Mesh(hubGeo, rimMat);

    hiddenSpin.add(tireMesh, swL, swR, rimDrum, lipL, lipR, rotorMesh, hubMesh);
    for (let s = 0; s < 6; s++) {
      const ang = (s / 6) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.59, 0.08, 0.98), rimMat);
      spoke.rotation.x = ang;
      hiddenSpin.add(spoke);
    }

    const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.2), caliperMat);
    caliper.position.set(0.24, 0.24, -0.3);
    hiddenPivot.add(hiddenSpin, caliper);

    this.bodyGroup.add(hiddenPivot);
    this.hiddenOneWheelPivot = hiddenPivot;
    this.hiddenOneWheelSpin = hiddenSpin;
    this.cubeJumpAnimTimer = 0;

    // ✈️🔥 RETRACTABLE TWIN LEFT & RIGHT SIDE TURBOFAN JET ENGINES ([7] pops them out the LEFT & RIGHT sides — ZERO rear or bottom engines!)
    this.cubeJetMode = false;
    this.cubeJetMorph = 0;
    this.cubeJetEngines = [];
    this.cubeJetFlames = [];
    this.cubeJetFans = [];

    const jetShellMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.85, roughness: 0.22 });
    const jetGoldTrimMat = new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.92, roughness: 0.16 });
    const jetNozzleMat = new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.9, roughness: 0.25 });
    const jetRingGlowMat = new THREE.MeshBasicMaterial({ color: '#38bdf8' });
    const jetBlueOuterMat = new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.88 });
    const jetBlueCoreMat = new THREE.MeshBasicMaterial({ color: '#e0f2fe', transparent: true, opacity: 0.96 });

    const cubeJetGroup = new THREE.Group();
    [-1, 1].forEach((side) => {
      const pod = new THREE.Group();
      pod.position.set(side * 0.45, 1.38, -0.05);

      // Telescoping gold wing pylon sliding out the left & right sides of the 2m Gold Cube
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.24, 0.78), jetGoldTrimMat);
      pylon.position.set(-side * 0.38, 0, 0);

      // Sleek Cylindrical Side Turbofan Nacelle + Gold Intake Ring + Exhaust Nozzle + Cyan Glow Ring
      const nacelle = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.3, 1.9, 20), jetShellMat);
      nacelle.rotation.x = Math.PI / 2;
      const intakeRing = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.045, 10, 22), jetGoldTrimMat);
      intakeRing.position.set(0, 0, 0.94);
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.31, 0.38, 18), jetNozzleMat);
      nozzle.rotation.x = Math.PI / 2;
      nozzle.position.set(0, 0, -1.06);
      const glowRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.032, 8, 20), jetRingGlowMat);
      glowRing.position.set(0, 0, -1.24);

      // Spinning Front Turbofan Blades
      const fanGroup = new THREE.Group();
      fanGroup.position.set(0, 0, 0.88);
      const fanHub = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 10), jetGoldTrimMat);
      fanHub.rotation.x = Math.PI / 2;
      fanGroup.add(fanHub);
      for (let b = 0; b < 6; b++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.06, 0.025), jetNozzleMat);
        blade.rotation.z = (b / 6) * Math.PI;
        fanGroup.add(blade);
      }
      this.cubeJetFans.push(fanGroup);

      // Side Engine Afterburner Plasma Flame Cone (Outer Blue + Bright White Core!)
      const flameGroup = new THREE.Group();
      flameGroup.position.set(0, 0, -1.26);
      const outerCone = new THREE.Mesh(new THREE.ConeGeometry(0.25, 1.75, 14), jetBlueOuterMat.clone());
      outerCone.rotation.x = -Math.PI / 2;
      outerCone.position.z = -0.82;
      const innerCone = new THREE.Mesh(new THREE.ConeGeometry(0.13, 1.1, 12), jetBlueCoreMat.clone());
      innerCone.rotation.x = -Math.PI / 2;
      innerCone.position.z = -0.5;
      flameGroup.add(outerCone, innerCone);
      this.cubeJetFlames.push(flameGroup);

      pod.add(pylon, nacelle, intakeRing, nozzle, glowRing, fanGroup, flameGroup);
      cubeJetGroup.add(pod);
      this.cubeJetEngines.push({ pod, side });
    });
    cubeJetGroup.visible = false;
    this.bodyGroup.add(cubeJetGroup);
    this.cubeJetGroup = cubeJetGroup;
  }

  // ==================== 🟦⬜ 4-WHEEL BLUE & WHITE RECTANGLE MONSTER TRUCK (REAR & BACK LIGHTS ONLY) ====================
  _buildRectMonsterBody() {
    const blueMat = new THREE.MeshPhysicalMaterial({
      color: '#1d4ed8',
      metalness: 0.42,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const whiteMat = new THREE.MeshPhysicalMaterial({
      color: '#f8fafc',
      metalness: 0.16,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const skyAccentMat = new THREE.MeshPhysicalMaterial({
      color: '#38bdf8',
      metalness: 0.35,
      roughness: 0.22,
      clearcoat: 0.9,
    });
    const frameMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.82, roughness: 0.32 });
    const coilMat = new THREE.MeshStandardMaterial({ color: '#2563eb', metalness: 0.65, roughness: 0.25 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.95, roughness: 0.12 });

    const g = new THREE.Group();

    // Crisp Two-Tone Blue & White RECTANGLE Monolith Body (2.68m W × 1.54m H × 5.40m L — ZERO suspension frames!)
    const lowerWhiteRect = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.72, 5.4), whiteMat);
    lowerWhiteRect.position.set(0, 2.08, 0);
    lowerWhiteRect.castShadow = true;

    const midStripe = new THREE.Mesh(new THREE.BoxGeometry(2.71, 0.12, 5.42), skyAccentMat);
    midStripe.position.set(0, 2.48, 0);

    const upperBlueRect = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.72, 5.4), blueMat);
    upperBlueRect.position.set(0, 2.9, 0);
    upperBlueRect.castShadow = true;

    // Clean Top White Racing Twin Stripes along the Blue Rectangle Roof
    [-0.46, 0.46].forEach((rx) => {
      const topStripe = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 5.36), whiteMat);
      topStripe.position.set(rx, 3.27, 0);
      g.add(topStripe);
    });

    // 💡 Bright Glowing Front LED Headlights on the Front Face (+Z = +2.72)!
    const frontHlMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: '#e0f2fe',
      emissiveIntensity: 6.0,
      roughness: 0.1,
    });
    const frontBezel = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.34, 0.08), frameMat);
    frontBezel.position.set(0, 2.48, 2.7);
    g.add(frontBezel);
    [-0.84, 0.84].forEach((fx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.2, 0.08), frontHlMat);
      hl.position.set(fx, 2.48, 2.74);
      g.add(hl);
    });
    const frontDrlBar = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.055, 0.07), frontHlMat);
    frontDrlBar.position.set(0, 2.66, 2.74);
    g.add(frontDrlBar);

    // 💨 Twin Bold Chrome Rear Exhaust Pipes tucked cleanly under the rear rectangle!
    const boreMat = new THREE.MeshBasicMaterial({ color: '#090d16' });
    const pipeOuterGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.62, 16);
    pipeOuterGeo.rotateX(Math.PI / 2);
    const pipeBoreGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.1, 14);
    pipeBoreGeo.rotateX(Math.PI / 2);
    [-0.78, 0.78].forEach((ex) => {
      const pipe = new THREE.Mesh(pipeOuterGeo, chromeMat);
      pipe.position.set(ex, 1.66, -2.84);
      const bore = new THREE.Mesh(pipeBoreGeo, boreMat);
      bore.position.set(ex, 1.66, -3.13);
      g.add(pipe, bore);
    });

    // Crisp Rear Light Housing Frame (Strictly on the Rear Face at z = -2.70)
    const rearHousing = new THREE.Mesh(new THREE.BoxGeometry(2.58, 1.24, 0.06), frameMat);
    rearHousing.position.set(0, 2.58, -2.7);

    // 🪽 [9] RETRACTABLE ACTIVE REAR TAIL / AERO WING (slides UP & BACK out of the rear roof on [9]!)
    this.rectMonsterTailMorph = 0;
    const tailGroup = new THREE.Group();
    tailGroup.position.set(0, 3.24, -2.35);

    const strutL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 0.18), chromeMat);
    strutL.position.set(-0.78, -0.42, 0);
    const strutR = strutL.clone();
    strutR.position.x = 0.78;

    const bladePivot = new THREE.Group();
    bladePivot.position.set(0, 0.04, -0.08);
    const mainBlade = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.1, 0.56), blueMat);
    const bladeWhiteTrim = new THREE.Mesh(new THREE.BoxGeometry(2.98, 0.045, 0.2), whiteMat);
    bladeWhiteTrim.position.set(0, 0.045, -0.18);
    const bladeGlowStrip = new THREE.Mesh(
      new THREE.BoxGeometry(2.86, 0.04, 0.05),
      new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 4.5 })
    );
    bladeGlowStrip.position.set(0, 0.01, -0.28);
    [-1.48, 1.48].forEach((ex) => {
      const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, 0.72), whiteMat);
      endplate.position.set(ex, 0.04, -0.04);
      const endTrim = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.64), blueMat);
      endTrim.position.set(ex, 0.12, -0.04);
      bladePivot.add(endplate, endTrim);
    });
    bladePivot.add(mainBlade, bladeWhiteTrim, bladeGlowStrip);

    tailGroup.add(strutL, strutR, bladePivot);
    tailGroup.visible = false;
    this.rectMonsterTailGroup = tailGroup;
    this.rectMonsterTailBlade = bladePivot;

    g.add(lowerWhiteRect, midStripe, upperBlueRect, rearHousing, tailGroup);

    this.bodyGroup.add(g);
    this._buildRectConnectedSuspension(false);
  }

  // ==================== 🟦⬜ BLUE & WHITE RECTANGLE CAR (NORMAL STREET-CAR VERSION OF RECTMONSTER!) ====================
  _buildRectCarBody() {
    const blueMat = new THREE.MeshPhysicalMaterial({
      color: '#1d4ed8',
      metalness: 0.42,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const whiteMat = new THREE.MeshPhysicalMaterial({
      color: '#f8fafc',
      metalness: 0.16,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const skyAccentMat = new THREE.MeshPhysicalMaterial({
      color: '#38bdf8',
      metalness: 0.35,
      roughness: 0.22,
      clearcoat: 0.9,
    });
    const frameMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.82, roughness: 0.32 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.95, roughness: 0.12 });

    const g = new THREE.Group();

    // Crisp Two-Tone Blue & White RECTANGLE Street Body (2.26m W × 1.18m H × 4.94m L — ZERO suspension frames!)
    const lowerWhiteRect = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.56, 4.94), whiteMat);
    lowerWhiteRect.position.set(0, 0.72, 0);
    lowerWhiteRect.castShadow = true;

    const midStripe = new THREE.Mesh(new THREE.BoxGeometry(2.29, 0.1, 4.96), skyAccentMat);
    midStripe.position.set(0, 1.04, 0);

    const upperBlueRect = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.54, 4.94), blueMat);
    upperBlueRect.position.set(0, 1.36, 0);
    upperBlueRect.castShadow = true;

    // Clean Top White Racing Twin Stripes along the Blue Roof
    [-0.38, 0.38].forEach((rx) => {
      const topStripe = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.03, 4.9), whiteMat);
      topStripe.position.set(rx, 1.64, 0);
      g.add(topStripe);
    });

    // 💡 Bright Glowing Front LED Headlights + DRL Bar on the Front Face (+Z = +2.49)!
    const frontHlMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: '#e0f2fe',
      emissiveIntensity: 6.0,
      roughness: 0.1,
    });
    const frontBezel = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.28, 0.07), frameMat);
    frontBezel.position.set(0, 1.04, 2.47);
    g.add(frontBezel);
    [-0.72, 0.72].forEach((fx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.16, 0.07), frontHlMat);
      hl.position.set(fx, 1.04, 2.51);
      g.add(hl);
    });
    const frontDrlBar = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.045, 0.06), frontHlMat);
    frontDrlBar.position.set(0, 1.19, 2.51);
    g.add(frontDrlBar);

    // 💨 Twin Chrome Rear Exhaust Pipes tucked cleanly under the rear rectangle!
    const boreMat = new THREE.MeshBasicMaterial({ color: '#090d16' });
    const pipeOuterGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.46, 16);
    pipeOuterGeo.rotateX(Math.PI / 2);
    const pipeBoreGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.08, 14);
    pipeBoreGeo.rotateX(Math.PI / 2);
    [-0.64, 0.64].forEach((ex) => {
      const pipe = new THREE.Mesh(pipeOuterGeo, chromeMat);
      pipe.position.set(ex, 0.42, -2.56);
      const bore = new THREE.Mesh(pipeBoreGeo, boreMat);
      bore.position.set(ex, 0.42, -2.78);
      g.add(pipe, bore);
    });

    // Crisp Rear Light Housing Frame (Strictly on the Rear Face at z = -2.47)
    const rearHousing = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.98, 0.06), frameMat);
    rearHousing.position.set(0, 1.12, -2.47);

    // 🪽 [9] RETRACTABLE ACTIVE REAR TAIL / AERO WING (slides UP & BACK out of the rear roof on [9]!)
    this.rectMonsterTailMorph = 0;
    const tailGroup = new THREE.Group();
    tailGroup.position.set(0, 1.62, -2.18);

    const strutL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.68, 0.14), chromeMat);
    strutL.position.set(-0.66, -0.32, 0);
    const strutR = strutL.clone();
    strutR.position.x = 0.66;

    const bladePivot = new THREE.Group();
    bladePivot.position.set(0, 0.03, -0.06);
    const mainBlade = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.08, 0.44), blueMat);
    const bladeWhiteTrim = new THREE.Mesh(new THREE.BoxGeometry(2.46, 0.035, 0.16), whiteMat);
    bladeWhiteTrim.position.set(0, 0.035, -0.14);
    const bladeGlowStrip = new THREE.Mesh(
      new THREE.BoxGeometry(2.36, 0.03, 0.045),
      new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#38bdf8', emissiveIntensity: 4.5 })
    );
    bladeGlowStrip.position.set(0, 0.01, -0.22);
    [-1.22, 1.22].forEach((ex) => {
      const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.28, 0.58), whiteMat);
      endplate.position.set(ex, 0.03, -0.03);
      const endTrim = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.5), blueMat);
      endTrim.position.set(ex, 0.09, -0.03);
      bladePivot.add(endplate, endTrim);
    });
    bladePivot.add(mainBlade, bladeWhiteTrim, bladeGlowStrip);

    tailGroup.add(strutL, strutR, bladePivot);
    tailGroup.visible = false;
    this.rectMonsterTailGroup = tailGroup;
    this.rectMonsterTailBlade = bladePivot;

    g.add(lowerWhiteRect, midStripe, upperBlueRect, rearHousing, tailGroup);
    this.bodyGroup.add(g);
    this._buildRectConnectedSuspension(true);
  }

  // ==================== 🔩 SUSPENSION DISABLED (CLEAN RIGID FLEET — BOTTOM FRAMES KEPT INTACT!) ====================
  _buildRectConnectedSuspension() {
    this.rectSuspGroup = null;
    this.rectSuspLinks = [];
  }

  _updateRectConnectedSuspension() {
    return;
  }

  _buildMonsterTruckConnectedSuspension() {
    this.rectSuspGroup = null;
    this.rectSuspLinks = [];
  }

  // ==================== 🌈🏍️ TILTING RECTANGLE MONSTER BIKE (PURE RECTANGLE · 2x MONSTER WHEELS · ACTIVE TILT · TRUE RAINBOW LED BOARDS) ====================
  _buildMonsterBikeBody() {
    const bodyWhiteMat = new THREE.MeshPhysicalMaterial({
      color: '#f8fafc',
      metalness: 0.14,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    });
    const bodyDarkMat = new THREE.MeshPhysicalMaterial({
      color: '#0f172a',
      metalness: 0.52,
      roughness: 0.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const frameMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.85, roughness: 0.28 });
    const armMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.82, roughness: 0.24 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', metalness: 0.96, roughness: 0.1 });

    // 🌈 7 PURE, ULTRA-VIVID RAINBOW LED MATERIALS (toneMapped: false so ACESFilmic NEVER washes them out to white!)
    const rainbowHexes = ['#ff1744', '#ff6d00', '#ffea00', '#00e676', '#00b0ff', '#2962ff', '#d500f9'];
    this.rainbowLightMats = rainbowHexes.map(
      (hex) =>
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(hex),
          toneMapped: false,
        })
    );
    this.monsterBikeHandlebar = null;
    this.monsterBikeTiltPistons = [];

    const g = new THREE.Group();

    // 1. PURE, BOLD, UNMISTAKABLE RECTANGLE MONOLITH BODY (1.72m W × 1.44m H × 4.70m L — ZERO bike clutter on top!)
    const lowerWhiteRect = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.72, 4.7), bodyWhiteMat);
    lowerWhiteRect.position.set(0, 2.08, 0);
    lowerWhiteRect.castShadow = true;

    const upperDarkRect = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.72, 4.7), bodyDarkMat);
    upperDarkRect.position.set(0, 2.8, 0);
    upperDarkRect.castShadow = true;

    // Clean underside — ZERO suspension frames!
    g.add(lowerWhiteRect, upperDarkRect);

    this.monsterBikeServoHorn = null;

    // 5. 🌈 CRISP, EVENLY-SPACED 7-COLOR RAINBOW LED BOARDS ON ALL 4 SIDES + TOP BORDER OF THE RECTANGLE!
    const segCount = 7;

    // Front Full-Width Rainbow LED Board (z = +2.36)
    const frontBoard = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.52, 0.06), frameMat);
    frontBoard.position.set(0, 2.44, 2.36);
    g.add(frontBoard);
    const fSegW = 1.54 / segCount;
    for (let i = 0; i < segCount; i++) {
      const x = -0.77 + (i + 0.5) * fSegW;
      const seg = new THREE.Mesh(new THREE.BoxGeometry(fSegW - 0.015, 0.38, 0.055), this.rainbowLightMats[i]);
      seg.position.set(x, 2.44, 2.39);
      g.add(seg);
    }

    // Rear Full-Width Rainbow LED Board (z = -2.36)
    const rearBoard = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.52, 0.06), frameMat);
    rearBoard.position.set(0, 2.44, -2.36);
    g.add(rearBoard);
    for (let i = 0; i < segCount; i++) {
      const x = -0.77 + (i + 0.5) * fSegW;
      const seg = new THREE.Mesh(new THREE.BoxGeometry(fSegW - 0.015, 0.38, 0.055), this.rainbowLightMats[i]);
      seg.position.set(x, 2.44, -2.39);
      g.add(seg);
    }

    // Left & Right Full-Length Rainbow LED Boards flush along both flanks of the Rectangle (x = ±0.87)
    const sSegL = 4.48 / segCount;
    [-0.87, 0.87].forEach((sx) => {
      const sideFrame = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.44, 4.56), frameMat);
      sideFrame.position.set(sx, 2.44, 0);
      g.add(sideFrame);
      for (let i = 0; i < segCount; i++) {
        const z = 2.24 - (i + 0.5) * sSegL;
        const sideLed = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.32, sSegL - 0.025), this.rainbowLightMats[i]);
        sideLed.position.set(sx + (sx > 0 ? 0.018 : -0.018), 2.44, z);
        // Clean flush Rainbow LED strips along the Top Roof Edges too!
        const topLed = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, sSegL - 0.025), this.rainbowLightMats[i]);
        topLed.position.set(sx * 0.86, 3.17, z);
        g.add(sideLed, topLed);
      }
    });

    // 6. 💨 Twin Chrome Rear Exhaust Pipes tucked cleanly under the rear of the Rectangle
    const boreMat = new THREE.MeshBasicMaterial({ color: '#090d16' });
    const pipeGeo = new THREE.CylinderGeometry(0.095, 0.095, 0.48, 14);
    pipeGeo.rotateX(Math.PI / 2);
    const boreGeo = new THREE.CylinderGeometry(0.07, 0.07, 0.08, 12);
    boreGeo.rotateX(Math.PI / 2);
    [-0.44, 0.44].forEach((ex) => {
      const pipe = new THREE.Mesh(pipeGeo, chromeMat);
      pipe.position.set(ex, 1.72, -2.42);
      const bore = new THREE.Mesh(boreGeo, boreMat);
      bore.position.set(ex, 1.72, -2.65);
      g.add(pipe, bore);
    });

    this.bodyGroup.add(g);
  }

  // ==================== 🌈🚗 RAINBOW LED RECTANGLE CAR (NORMAL STREET WHEELS · NO SPRINGS · NO WHEEL/SUSP LEDs · PURE RAINBOW BOARDS!) ====================
  _buildRainbowMonsterBody() {
    const darkMat = new THREE.MeshPhysicalMaterial({
      color: '#0f172a',
      metalness: 0.52,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    });
    const whiteMat = new THREE.MeshPhysicalMaterial({
      color: '#f8fafc',
      metalness: 0.16,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    });
    const frameMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.85, roughness: 0.28 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', metalness: 0.96, roughness: 0.1 });

    // 🌈 7 PURE, ULTRA-VIVID RAINBOW LED MATERIALS STRICTLY FOR THE BODY LED BOARDS (toneMapped: false!)
    const rainbowHexes = ['#ff1744', '#ff6d00', '#ffea00', '#00e676', '#00b0ff', '#2962ff', '#d500f9'];
    this.rainbowLightMats = rainbowHexes.map(
      (hex) =>
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(hex),
          toneMapped: false,
        })
    );

    const g = new THREE.Group();

    // Pure Bold Street Rectangle Body (2.26m W × 1.18m H × 4.94m L — ZERO springs, ZERO suspension, ZERO bottom frames!)
    const lowerWhiteRect = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.56, 4.94), whiteMat);
    lowerWhiteRect.position.set(0, 0.72, 0);
    lowerWhiteRect.castShadow = true;

    const upperDarkRect = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.62, 4.94), darkMat);
    upperDarkRect.position.set(0, 1.31, 0);
    upperDarkRect.castShadow = true;
    g.add(lowerWhiteRect, upperDarkRect);

    // 🌈 EVENLY-SPACED 7-COLOR RAINBOW LED BOARDS ON FRONT, REAR, BOTH SIDES & TOP ROOF EDGES!
    const segCount = 7;

    // Front Rainbow LED Board (z = +2.48)
    const frontBoard = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.44, 0.06), frameMat);
    frontBoard.position.set(0, 1.04, 2.48);
    g.add(frontBoard);
    const fSegW = 2.02 / segCount;
    for (let i = 0; i < segCount; i++) {
      const x = -1.01 + (i + 0.5) * fSegW;
      const seg = new THREE.Mesh(new THREE.BoxGeometry(fSegW - 0.015, 0.32, 0.055), this.rainbowLightMats[i]);
      seg.position.set(x, 1.04, 2.51);
      g.add(seg);
    }

    // Rear Rainbow LED Board (z = -2.48)
    const rearBoard = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.44, 0.06), frameMat);
    rearBoard.position.set(0, 1.04, -2.48);
    g.add(rearBoard);
    for (let i = 0; i < segCount; i++) {
      const x = -1.01 + (i + 0.5) * fSegW;
      const seg = new THREE.Mesh(new THREE.BoxGeometry(fSegW - 0.015, 0.32, 0.055), this.rainbowLightMats[i]);
      seg.position.set(x, 1.04, -2.51);
      g.add(seg);
    }

    // Left & Right Full-Length Rainbow LED Boards + Top Roof Edge Rainbow Strips!
    const sSegL = 4.72 / segCount;
    [-1.14, 1.14].forEach((sx) => {
      const sideFrame = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.38, 4.8), frameMat);
      sideFrame.position.set(sx, 1.04, 0);
      g.add(sideFrame);
      for (let i = 0; i < segCount; i++) {
        const z = 2.36 - (i + 0.5) * sSegL;
        const sideLed = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.28, sSegL - 0.025), this.rainbowLightMats[i]);
        sideLed.position.set(sx + (sx > 0 ? 0.018 : -0.018), 1.04, z);
        const roofLed = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.04, sSegL - 0.025), this.rainbowLightMats[i]);
        roofLed.position.set(sx * 0.85, 1.64, z);
        g.add(sideLed, roofLed);
      }
    });

    // Twin Chrome Rear Exhaust Pipes tucked cleanly under the rear rectangle
    const boreMat = new THREE.MeshBasicMaterial({ color: '#090d16' });
    const pipeOuterGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.46, 16);
    pipeOuterGeo.rotateX(Math.PI / 2);
    const pipeBoreGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.08, 14);
    pipeBoreGeo.rotateX(Math.PI / 2);
    [-0.64, 0.64].forEach((ex) => {
      const pipe = new THREE.Mesh(pipeOuterGeo, chromeMat);
      pipe.position.set(ex, 0.42, -2.56);
      const bore = new THREE.Mesh(pipeBoreGeo, boreMat);
      bore.position.set(ex, 0.42, -2.78);
      g.add(pipe, bore);
    });

    // 🪽 [9] RETRACTABLE ACTIVE REAR TAIL WING with Rainbow Trailing Edge!
    this.rectMonsterTailMorph = 0;
    const tailGroup = new THREE.Group();
    tailGroup.position.set(0, 1.62, -2.18);
    const strutL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.68, 0.14), chromeMat);
    strutL.position.set(-0.66, -0.32, 0);
    const strutR = strutL.clone();
    strutR.position.x = 0.66;
    const bladePivot = new THREE.Group();
    bladePivot.position.set(0, 0.03, -0.06);
    const mainBlade = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.08, 0.44), darkMat);
    const wSeg = 2.36 / segCount;
    for (let i = 0; i < segCount; i++) {
      const rx = -1.18 + (i + 0.5) * wSeg;
      const strip = new THREE.Mesh(new THREE.BoxGeometry(wSeg - 0.012, 0.045, 0.06), this.rainbowLightMats[i]);
      strip.position.set(rx, 0.01, -0.22);
      bladePivot.add(strip);
    }
    [-1.22, 1.22].forEach((ex) => {
      const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.28, 0.58), whiteMat);
      endplate.position.set(ex, 0.03, -0.03);
      bladePivot.add(endplate);
    });
    bladePivot.add(mainBlade);
    tailGroup.add(strutL, strutR, bladePivot);
    tailGroup.visible = false;
    this.rectMonsterTailGroup = tailGroup;
    this.rectMonsterTailBlade = bladePivot;
    g.add(tailGroup);

    this.bodyGroup.add(g);
  }

  // ==================== 🌈🛻 BRAND-NEW RAINBOW LED 4-WHEEL RECTANGLE MONSTER TRUCK ====================
  _buildRainbowTruckBody() {
    const darkMat = new THREE.MeshPhysicalMaterial({
      color: '#0f172a',
      metalness: 0.52,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    });
    const whiteMat = new THREE.MeshPhysicalMaterial({
      color: '#f8fafc',
      metalness: 0.16,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    });
    const frameMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.85, roughness: 0.28 });
    const chromeMat = new THREE.MeshStandardMaterial({ color: '#f1f5f9', metalness: 0.96, roughness: 0.1 });

    // 🌈 7 PURE, ULTRA-VIVID RAINBOW LED MATERIALS STRICTLY ON THE RECTANGLE BODY (toneMapped: false!)
    const rainbowHexes = ['#ff1744', '#ff6d00', '#ffea00', '#00e676', '#00b0ff', '#2962ff', '#d500f9'];
    this.rainbowLightMats = rainbowHexes.map(
      (hex) =>
        new THREE.MeshBasicMaterial({
          color: new THREE.Color(hex),
          toneMapped: false,
        })
    );

    const g = new THREE.Group();

    // Pure Bold Rectangle Monster Truck Body (2.68m W × 1.54m H × 5.40m L — ZERO springs, ZERO suspension frames, ZERO wheel LEDs!)
    const lowerWhiteRect = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.72, 5.4), whiteMat);
    lowerWhiteRect.position.set(0, 2.08, 0);
    lowerWhiteRect.castShadow = true;

    const upperDarkRect = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.78, 5.4), darkMat);
    upperDarkRect.position.set(0, 2.86, 0);
    upperDarkRect.castShadow = true;
    g.add(lowerWhiteRect, upperDarkRect);

    // 🌈 EVENLY-SPACED 7-COLOR RAINBOW LED BOARDS ON FRONT, REAR, BOTH SIDES & TOP ROOF EDGES!
    const segCount = 7;

    // Front Full-Width Rainbow LED Board (z = +2.72)
    const frontBoard = new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.56, 0.06), frameMat);
    frontBoard.position.set(0, 2.48, 2.71);
    g.add(frontBoard);
    const fSegW = 2.42 / segCount;
    for (let i = 0; i < segCount; i++) {
      const x = -1.21 + (i + 0.5) * fSegW;
      const seg = new THREE.Mesh(new THREE.BoxGeometry(fSegW - 0.02, 0.42, 0.06), this.rainbowLightMats[i]);
      seg.position.set(x, 2.48, 2.74);
      g.add(seg);
    }

    // Rear Full-Width Rainbow LED Board (z = -2.72)
    const rearBoard = new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.56, 0.06), frameMat);
    rearBoard.position.set(0, 2.48, -2.71);
    g.add(rearBoard);
    for (let i = 0; i < segCount; i++) {
      const x = -1.21 + (i + 0.5) * fSegW;
      const seg = new THREE.Mesh(new THREE.BoxGeometry(fSegW - 0.02, 0.42, 0.06), this.rainbowLightMats[i]);
      seg.position.set(x, 2.48, -2.74);
      g.add(seg);
    }

    // Left & Right Full-Length Rainbow LED Boards + Top Roof Edge Rainbow Bars!
    const sSegL = 5.16 / segCount;
    [-1.36, 1.36].forEach((sx) => {
      const sideFrame = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.48, 5.24), frameMat);
      sideFrame.position.set(sx, 2.48, 0);
      g.add(sideFrame);
      for (let i = 0; i < segCount; i++) {
        const z = 2.58 - (i + 0.5) * sSegL;
        const sideLed = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.36, sSegL - 0.025), this.rainbowLightMats[i]);
        sideLed.position.set(sx + (sx > 0 ? 0.02 : -0.02), 2.48, z);
        const roofLed = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.045, sSegL - 0.025), this.rainbowLightMats[i]);
        roofLed.position.set(sx * 0.85, 3.27, z);
        g.add(sideLed, roofLed);
      }
    });

    // Twin Bold Chrome Rear Exhaust Pipes tucked cleanly under the rear rectangle
    const boreMat = new THREE.MeshBasicMaterial({ color: '#090d16' });
    const pipeOuterGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.62, 16);
    pipeOuterGeo.rotateX(Math.PI / 2);
    const pipeBoreGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.1, 14);
    pipeBoreGeo.rotateX(Math.PI / 2);
    [-0.78, 0.78].forEach((ex) => {
      const pipe = new THREE.Mesh(pipeOuterGeo, chromeMat);
      pipe.position.set(ex, 1.66, -2.84);
      const bore = new THREE.Mesh(pipeBoreGeo, boreMat);
      bore.position.set(ex, 1.66, -3.13);
      g.add(pipe, bore);
    });

    // 🪽 [9] RETRACTABLE ACTIVE REAR TAIL WING with Rainbow Trailing Edge!
    this.rectMonsterTailMorph = 0;
    const tailGroup = new THREE.Group();
    tailGroup.position.set(0, 3.24, -2.35);
    const strutL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 0.18), chromeMat);
    strutL.position.set(-0.78, -0.42, 0);
    const strutR = strutL.clone();
    strutR.position.x = 0.78;
    const bladePivot = new THREE.Group();
    bladePivot.position.set(0, 0.04, -0.08);
    const mainBlade = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.1, 0.56), darkMat);
    const wSeg = 2.86 / segCount;
    for (let i = 0; i < segCount; i++) {
      const rx = -1.43 + (i + 0.5) * wSeg;
      const strip = new THREE.Mesh(new THREE.BoxGeometry(wSeg - 0.015, 0.055, 0.07), this.rainbowLightMats[i]);
      strip.position.set(rx, 0.01, -0.28);
      bladePivot.add(strip);
    }
    [-1.48, 1.48].forEach((ex) => {
      const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, 0.72), whiteMat);
      endplate.position.set(ex, 0.04, -0.04);
      bladePivot.add(endplate);
    });
    bladePivot.add(mainBlade);
    tailGroup.add(strutL, strutR, bladePivot);
    tailGroup.visible = false;
    this.rectMonsterTailGroup = tailGroup;
    this.rectMonsterTailBlade = bladePivot;
    g.add(tailGroup);

    this.bodyGroup.add(g);
  }

  // ==================== 🚐💎 TREASURE VAN (NORMAL STREET VAN · [9] OPENS REAR DOORS & SHOOTS GOLD, DIAMONDS & CASH!) ====================
  triggerVanLootDoors() {
    this.vanDoorOpenTimer = 2.8;
  }

  _buildTreasureVanBody() {
    const vanBodyMat = this.paintMat; // Glossy Deep Royal Blue Van Body!
    const silverMat = new THREE.MeshPhysicalMaterial({
      color: '#e2e8f0',
      metalness: 0.45,
      roughness: 0.2,
      clearcoat: 0.9,
    });
    const goldAccentMat = new THREE.MeshStandardMaterial({
      color: '#facc15',
      emissive: '#ca8a04',
      emissiveIntensity: 0.35,
      metalness: 0.92,
      roughness: 0.15,
    });
    const darkMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.65, roughness: 0.38 });
    const chromeMat = this.chromeMat;
    const hlMat = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#fef9c3', emissiveIntensity: 5.0 });
    const tlMat = new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#ff1e42', emissiveIntensity: 3.6 });
    const vaultGlowMat = new THREE.MeshStandardMaterial({ color: '#fef08a', emissive: '#facc15', emissiveIntensity: 1.6 });

    const g = new THREE.Group();

    // 1. Sleek Modern Boxy Van Lower & Upper Cargo/Passenger Body (2.14m W × 2.02m H × 4.92m L)
    const lowerSide = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.72, 4.78), silverMat);
    lowerSide.position.set(0, 0.78, -0.04);
    lowerSide.castShadow = true;

    const mainCargo = new THREE.Mesh(new THREE.BoxGeometry(2.12, 1.32, 3.74), vanBodyMat);
    mainCargo.position.set(0, 1.72, -0.52);
    mainCargo.castShadow = true;

    // Gold Trim Stripe running cleanly along the van's beltline
    const goldBand = new THREE.Mesh(new THREE.BoxGeometry(2.17, 0.1, 4.82), goldAccentMat);
    goldBand.position.set(0, 1.15, -0.04);

    // Classic Van Sloped Front Nose, Hood & Wide Windshield
    const frontNose = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.78, 1.12), vanBodyMat);
    frontNose.position.set(0, 1.02, 1.92);
    frontNose.castShadow = true;

    const hoodSlope = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.18, 0.92), vanBodyMat);
    hoodSlope.position.set(0, 1.42, 1.88);
    hoodSlope.rotation.x = 0.24;

    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.88, 0.1), this.glassMat);
    windshield.position.set(0, 1.92, 1.54);
    windshield.rotation.x = -0.34;

    const roofCap = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.12, 3.88), silverMat);
    roofCap.position.set(0, 2.4, -0.44);

    // Subtle Roof Cargo Rails
    [-0.86, 0.86].forEach((rx) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 3.4), darkMat);
      rail.position.set(rx, 2.48, -0.48);
      g.add(rail);
    });

    // Tinted Side Windows + Sliding Van Door Seam & Chrome Handles
    [-1.08, 1.08].forEach((sx) => {
      const frontWin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.66, 0.96), this.glassMat);
      frontWin.position.set(sx, 1.9, 0.92);
      const midWin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.66, 1.24), this.glassMat);
      midWin.position.set(sx, 1.9, -0.36);
      const rearWin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.66, 1.05), this.glassMat);
      rearWin.position.set(sx, 1.9, -1.68);
      const handle1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.22), chromeMat);
      handle1.position.set(sx, 1.36, 0.68);
      const handle2 = handle1.clone();
      handle2.position.set(sx, 1.36, -0.68);
      g.add(frontWin, midWin, rearWin, handle1, handle2);
    });

    // Front Grille, Bumper & Bright LED Headlights
    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.36, 0.08), darkMat);
    grille.position.set(0, 0.96, 2.49);
    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.26, 0.22), darkMat);
    frontBumper.position.set(0, 0.56, 2.44);
    const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.26, 0.22), darkMat);
    rearBumper.position.set(0, 0.56, -2.44);
    [-0.78, 0.78].forEach((fx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.1), hlMat);
      hl.position.set(fx, 1.06, 2.48);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.58, 0.08), tlMat);
      tl.position.set(fx * 1.18, 1.22, -2.42);
      g.add(hl, tl);
    });

    // Glowing Golden Treasure Interior Backing behind the Double Rear Doors!
    const vaultBack = new THREE.Mesh(new THREE.BoxGeometry(1.78, 1.38, 0.08), vaultGlowMat);
    vaultBack.position.set(0, 1.56, -2.32);
    g.add(vaultBack);

    // 🚪 ANIMATED DOUBLE REAR VAN DOORS (Swing wide open on [9] as Gold, Diamonds & Cash burst out!)
    const doorPivotL = new THREE.Group();
    doorPivotL.position.set(-0.96, 1.54, -2.4);
    const doorLeafL = new THREE.Mesh(new THREE.BoxGeometry(0.94, 1.48, 0.09), vanBodyMat);
    doorLeafL.position.set(0.47, 0, 0);
    const doorWinL = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.56, 0.11), this.glassMat);
    doorWinL.position.set(0.47, 0.34, 0);
    const doorHandleL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 0.13), goldAccentMat);
    doorHandleL.position.set(0.84, -0.06, -0.04);
    doorPivotL.add(doorLeafL, doorWinL, doorHandleL);

    const doorPivotR = new THREE.Group();
    doorPivotR.position.set(0.96, 1.54, -2.4);
    const doorLeafR = new THREE.Mesh(new THREE.BoxGeometry(0.94, 1.48, 0.09), vanBodyMat);
    doorLeafR.position.set(-0.47, 0, 0);
    const doorWinR = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.56, 0.11), this.glassMat);
    doorWinR.position.set(-0.47, 0.34, 0);
    const doorHandleR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.2, 0.13), goldAccentMat);
    doorHandleR.position.set(-0.84, -0.06, -0.04);
    doorPivotR.add(doorLeafR, doorWinR, doorHandleR);

    this.vanRearDoorL = doorPivotL;
    this.vanRearDoorR = doorPivotR;

    g.add(lowerSide, mainCargo, goldBand, frontNose, hoodSlope, windshield, roofCap, grille, frontBumper, rearBumper, doorPivotL, doorPivotR);
    this.bodyGroup.add(g);
    this._addSideMirrors(1.14, 1.62, 1.42);
  }

  // ==================== ☀️📐 FLAT SOLAR PANEL 6-NORMAL-WHEELED CAR (100% FLAT · NO LIGHTS!) ====================
  _buildFlatSolarCarBody() {
    const whiteMat = new THREE.MeshPhysicalMaterial({
      color: '#f8fafc',
      metalness: 0.18,
      roughness: 0.18,
      clearcoat: 0.9,
    });
    const alumFrameMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.88, roughness: 0.22 });
    const darkEdgeMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.65, roughness: 0.35 });

    // Crisp High-Res Flat Crystalline Photovoltaic Solar Cell Grid Texture!
    const solCanvas = document.createElement('canvas');
    solCanvas.width = 512;
    solCanvas.height = 512;
    const sctx = solCanvas.getContext('2d');
    sctx.fillStyle = '#0f2557';
    sctx.fillRect(0, 0, 512, 512);
    for (let gx = 0; gx < 8; gx++) {
      for (let gy = 0; gy < 8; gy++) {
        sctx.fillStyle = (gx + gy) % 2 === 0 ? '#133172' : '#0d224f';
        sctx.fillRect(gx * 64 + 3, gy * 64 + 3, 58, 58);
      }
    }
    sctx.strokeStyle = '#94a3b8';
    sctx.lineWidth = 3;
    for (let i = 0; i <= 8; i++) {
      sctx.beginPath();
      sctx.moveTo(i * 64, 0);
      sctx.lineTo(i * 64, 512);
      sctx.stroke();
      sctx.beginPath();
      sctx.moveTo(0, i * 64);
      sctx.lineTo(512, i * 64);
      sctx.stroke();
    }
    sctx.strokeStyle = 'rgba(226,232,240,0.45)';
    sctx.lineWidth = 1;
    for (let i = 0; i < 16; i++) {
      const p = i * 32 + 16;
      sctx.beginPath();
      sctx.moveTo(p, 0);
      sctx.lineTo(p, 512);
      sctx.stroke();
    }
    const solTex = new THREE.CanvasTexture(solCanvas);
    solTex.wrapS = THREE.RepeatWrapping;
    solTex.wrapT = THREE.RepeatWrapping;
    solTex.repeat.set(2, 5);
    const solarPanelMat = new THREE.MeshPhysicalMaterial({
      map: solTex,
      color: '#ffffff',
      metalness: 0.52,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });

    const g = new THREE.Group();

    // 1. Sleek, Razor-Flat Rectangular Base Platform sitting cleanly over the 6 Normal Street Wheels (ZERO lights, ZERO dome!)
    const flatBase = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.28, 5.66), whiteMat);
    flatBase.position.set(0, 0.56, 0);
    flatBase.castShadow = true;

    // Brushed Aluminum Solar Panel Frame Rim around all 4 flat edges
    const alumBorder = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.08, 5.74), alumFrameMat);
    alumBorder.position.set(0, 0.72, 0);

    // 2. Massive 100% FLAT Photovoltaic Solar Panel Deck covering the entire top surface!
    const topSolarDeck = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.04, 5.56), solarPanelMat);
    topSolarDeck.position.set(0, 0.77, 0);

    // Thin clean dark trim bumper bars front & rear + [U]-toggleable LED Lights (OFF by default!)
    const frontTrim = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.12, 0.08), darkEdgeMat);
    frontTrim.position.set(0, 0.54, 2.84);
    const rearTrim = frontTrim.clone();
    rearTrim.position.z = -2.84;

    const uLightsGroup = new THREE.Group();
    const uFrontMat = new THREE.MeshBasicMaterial({ color: '#f0f9ff', toneMapped: false });
    const uRearMat = new THREE.MeshBasicMaterial({ color: '#ff1744', toneMapped: false });
    const uFrontBar = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.1, 0.07), uFrontMat);
    uFrontBar.position.set(0, 0.62, 2.86);
    const uRearBar = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.1, 0.07), uRearMat);
    uRearBar.position.set(0, 0.62, -2.86);
    uLightsGroup.add(uFrontBar, uRearBar);
    uLightsGroup.visible = false;
    this.flatSolarLightsGroup = uLightsGroup;
    g.add(uLightsGroup);

    // 3. [7] Flat Extendable Side Solar Wing Panels (slide out completely flat!)
    this.solarWings = [];
    this.solarWingMorph = 0;
    [-1, 1].forEach((side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * 1.15, 0.74, 0);
      const wingFrame = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.06, 4.4), alumFrameMat);
      wingFrame.position.set(side * 0.69, 0, 0);
      const wingPanel = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.03, 4.24), solarPanelMat);
      wingPanel.position.set(side * 0.69, 0.035, 0);
      pivot.add(wingFrame, wingPanel);
      pivot.visible = false;
      g.add(pivot);
      this.solarWings.push({ pivot, side });
    });

    g.add(flatBase, alumBorder, topSolarDeck, frontTrim, rearTrim);
    this.bodyGroup.add(g);
  }

  // ==================== 🤖⚡ SYNTHWAVE BATTLEBOT (4WD VERTICAL-SPINNER COMBAT ROBOT · HYPERSHOCK STYLE!) ====================
  _buildSynthwaveRobotBody() {
    const carbonMat = new THREE.MeshPhysicalMaterial({
      color: '#0f172a',
      metalness: 0.62,
      roughness: 0.24,
      clearcoat: 0.85,
    });
    const neonPinkMat = new THREE.MeshPhysicalMaterial({
      color: '#ec4899',
      emissive: '#db2777',
      emissiveIntensity: 0.65,
      metalness: 0.35,
      roughness: 0.18,
      clearcoat: 1.0,
    });
    const neonGreenMat = new THREE.MeshPhysicalMaterial({
      color: '#84cc16',
      emissive: '#65a30d',
      emissiveIntensity: 0.55,
      metalness: 0.35,
      roughness: 0.18,
      clearcoat: 1.0,
    });
    const cyanMat = new THREE.MeshStandardMaterial({ color: '#06b6d4', emissive: '#0891b2', emissiveIntensity: 0.8, metalness: 0.5 });
    const steelMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.94, roughness: 0.16 });
    const goldBladeMat = new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.45, metalness: 0.92, roughness: 0.18 });

    const g = new THREE.Group();

    // 1. Low-Profile Invertible Armored 4WD BattleBot Main Chassis (HyperShock / Synthwave silhouette!)
    const mainChassis = new THREE.Mesh(new THREE.BoxGeometry(2.32, 0.72, 3.35), carbonMat);
    mainChassis.position.set(0, 0.62, -0.1);
    mainChassis.castShadow = true;

    // Angled Synthwave Top Armor Deck with Neon Pink & Electric Green Racing Stripes!
    const topArmor = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.2, 2.86), neonPinkMat);
    topArmor.position.set(0, 1.02, -0.22);
    const greenCenterStripe = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.23, 2.9), neonGreenMat);
    greenCenterStripe.position.set(0, 1.03, -0.22);

    // Side Armor Rails & Wheel Guards
    [-1.22, 1.22].forEach((sx) => {
      const sideGuard = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.46, 3.25), neonGreenMat);
      sideGuard.position.set(sx, 0.62, -0.1);
      const cyanStrip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 2.8), cyanMat);
      cyanStrip.position.set(sx, 0.78, -0.1);
      g.add(sideGuard, cyanStrip);
    });

    // Twin Front Titanium Wedge Forks flanking the Vertical Spinner!
    [-0.78, 0.78].forEach((fx) => {
      const wedgeWall = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.52, 1.18), neonPinkMat);
      wedgeWall.position.set(fx, 0.48, 1.92);
      wedgeWall.rotation.x = 0.32;
      const titaniumTip = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.08, 0.95), steelMat);
      titaniumTip.position.set(fx, 0.16, 2.38);
      titaniumTip.rotation.x = 0.22;
      g.add(wedgeWall, titaniumTip);
    });

    // 2. 🪚⚡ SPINNING HIGH-SPEED CIRCULAR SAW BLADE in the Front Nose Slot!
    const spinnerPivot = this._createSynthwaveSawBlade(steelMat, goldBladeMat, neonPinkMat, neonGreenMat);
    spinnerPivot.position.set(0, 0.72, 2.04);
    this.synthwaveSpinner = spinnerPivot;

    // Rear BattleBot Power Switch LED & Roll Bar
    const rearBar = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.16, 0.26), cyanMat);
    rearBar.position.set(0, 0.88, -1.78);

    g.add(mainChassis, topArmor, greenCenterStripe, spinnerPivot, rearBar);
    this.bodyGroup.add(g);
  }

  // ==================== ⚡🔨 CREATIVE SAW-FREE SYNTHWAVE FLIPPER-HAMMER ([8] PNEUMATIC FLIPPER · [9] PLASMA HAMMER!) ====================
  _buildSynthCreativeBody() {
    const carbonMat = new THREE.MeshPhysicalMaterial({ color: '#0f172a', metalness: 0.62, roughness: 0.22, clearcoat: 0.9 });
    const violetMat = new THREE.MeshPhysicalMaterial({ color: '#7c3aed', emissive: '#6d28d9', emissiveIntensity: 0.6, metalness: 0.4, roughness: 0.18, clearcoat: 1.0 });
    const neonPinkMat = new THREE.MeshPhysicalMaterial({ color: '#ec4899', emissive: '#db2777', emissiveIntensity: 0.72, metalness: 0.35, roughness: 0.18, clearcoat: 1.0 });
    const cyanMat = new THREE.MeshStandardMaterial({ color: '#06b6d4', emissive: '#0891b2', emissiveIntensity: 0.95, metalness: 0.55 });
    const goldMat = new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.55, metalness: 0.9, roughness: 0.18 });
    const steelMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.94, roughness: 0.16 });

    const g = new THREE.Group();

    // 1. Sleek Low-Profile 4WD Synthwave Armored Chassis (ZERO Saw!)
    const mainChassis = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.72, 3.45), carbonMat);
    mainChassis.position.set(0, 0.62, -0.1);
    mainChassis.castShadow = true;
    const topDeck = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.18, 2.95), violetMat);
    topDeck.position.set(0, 1.02, -0.2);
    const centerStripe = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.21, 2.98), cyanMat);
    centerStripe.position.set(0, 1.03, -0.2);

    // Side Armor Guards with Neon Pink & Cyan Light Strips
    [-1.24, 1.24].forEach((sx) => {
      const sideGuard = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.46, 3.32), neonPinkMat);
      sideGuard.position.set(sx, 0.62, -0.1);
      const cyanStrip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 2.92), cyanMat);
      cyanStrip.position.set(sx, 0.8, -0.1);
      g.add(sideGuard, cyanStrip);
    });

    // Twin Front Titanium Wedge Forks (flanking the Pneumatic Flipper instead of a saw!)
    [-0.82, 0.82].forEach((fx) => {
      const wedgeWall = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.48, 1.15), violetMat);
      wedgeWall.position.set(fx, 0.46, 1.94);
      wedgeWall.rotation.x = 0.34;
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.08, 0.92), steelMat);
      tip.position.set(fx, 0.15, 2.38);
      tip.rotation.x = 0.22;
      g.add(wedgeWall, tip);
    });

    // 2. 🚀 PNEUMATIC BATTLEBOT FRONT FLIPPER RAMP ([8] — snaps up violently to launch cars sky-high!)
    const flipperPivot = new THREE.Group();
    flipperPivot.position.set(0, 0.72, 1.15);
    const flipperArm = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.16, 1.52), cyanMat);
    flipperArm.position.set(0, -0.18, 0.72);
    flipperArm.rotation.x = 0.28;
    const flipperLip = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.08, 0.56), goldMat);
    flipperLip.position.set(0, -0.44, 1.48);
    flipperLip.rotation.x = 0.14;
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.62, 12), steelMat);
    piston.position.set(0, -0.22, 0.42);
    flipperPivot.add(flipperArm, flipperLip, piston);
    this.synthFlipperArm = flipperPivot;

    // 3. 🔨⚡ GIANT GLOWING PLASMA SHOCKWAVE HAMMER ([9] — swings overhead to smash in front!)
    const hammerPivot = new THREE.Group();
    hammerPivot.position.set(0, 1.12, -0.55);
    const hAxle = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.84, 14), steelMat);
    hAxle.rotation.z = Math.PI / 2;
    const hShaft = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.25, 0.22), carbonMat);
    hShaft.position.set(0, 1.12, 0);
    const hShaftGlow = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.9, 0.08), neonPinkMat);
    hShaftGlow.position.set(0, 1.12, 0);
    const hHead = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.66, 1.15), neonPinkMat);
    hHead.position.set(0, 2.3, 0.15);
    const hFaceF = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.72, 0.18), cyanMat);
    hFaceF.position.set(0, 2.3, 0.72);
    const hSpikeB = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.68, 6), goldMat);
    hSpikeB.rotation.x = -Math.PI / 2;
    hSpikeB.position.set(0, 2.3, -0.68);
    hammerPivot.add(hAxle, hShaft, hShaftGlow, hHead, hFaceF, hSpikeB);
    hammerPivot.rotation.x = -0.65; // Cocked back ready to smash!
    this.synthHammerArm = hammerPivot;

    // Rear Neon Cyan Roll Bar & Twin Exhausts
    const rearBar = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.16, 0.26), cyanMat);
    rearBar.position.set(0, 0.9, -1.84);

    g.add(mainChassis, topDeck, centerStripe, flipperPivot, hammerPivot, rearBar);
    this.bodyGroup.add(g);
  }

  triggerSynthFlipper() {
    this.synthFlipperTimer = 0.55;
  }

  triggerSynthHammer() {
    this.synthHammerTimer = 0.62;
  }

  _createSynthwaveSawBlade(steelMat) {
    const spinnerPivot = new THREE.Group();
    const silverBladeMat = new THREE.MeshPhysicalMaterial({
      color: '#e5e7eb',
      metalness: 0.96,
      roughness: 0.14,
      clearcoat: 0.85,
    });
    const brightSilverToothMat = new THREE.MeshPhysicalMaterial({
      color: '#f8fafc',
      metalness: 0.98,
      roughness: 0.1,
      clearcoat: 1.0,
    });
    const darkSilverHubMat = new THREE.MeshStandardMaterial({
      color: '#94a3b8',
      metalness: 0.94,
      roughness: 0.2,
    });
    const axleShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.94, 12), darkSilverHubMat);
    axleShaft.rotation.z = Math.PI / 2;
    // Gleaming pure metallic SILVER circular saw disk!
    const sawDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.74, 0.12, 24), silverBladeMat);
    sawDisk.rotation.z = Math.PI / 2;
    // Metallic silver inner arbor hub ring
    const hubRing = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.16, 16), darkSilverHubMat);
    hubRing.rotation.z = Math.PI / 2;
    // 16 Razor-Sharp Pure Silver Saw Teeth around the entire circumference!
    const numTeeth = 16;
    for (let i = 0; i < numTeeth; i++) {
      const a = (i / numTeeth) * Math.PI * 2;
      const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.34, 4), brightSilverToothMat);
      const r = 0.82;
      tooth.position.set(0, Math.sin(a) * r, Math.cos(a) * r);
      tooth.rotation.x = Math.PI / 2 - a - 0.38;
      tooth.scale.set(0.65, 1.0, 1.0);
      spinnerPivot.add(tooth);
    }
    spinnerPivot.add(axleShaft, sawDisk, hubRing);
    return spinnerPivot;
  }

  // ==================== ⚡🛤️ FLAT RAIL SYNTHWAVE (isPureNoWrist=true -> NO wrist, NO chainsaw, front silver saw blade!) ====================
  _buildRailSynthBody(isPureNoWrist = false) {
    const carbonMat = new THREE.MeshPhysicalMaterial({ color: '#0b0f19', metalness: 0.58, roughness: 0.24, clearcoat: 0.85 });
    const matteBlack = new THREE.MeshStandardMaterial({ color: '#0a0c10', metalness: 0.18, roughness: 0.9 });
    const rubberBeltMat = new THREE.MeshStandardMaterial({ color: '#07090d', metalness: 0.08, roughness: 0.96 });
    const rubberRibMat = new THREE.MeshStandardMaterial({ color: '#171c26', metalness: 0.12, roughness: 0.92 });
    const neonPinkMat = new THREE.MeshPhysicalMaterial({
      color: '#ec4899',
      emissive: '#db2777',
      emissiveIntensity: 0.75,
      metalness: 0.35,
      roughness: 0.18,
      clearcoat: 1.0,
    });
    const neonGreenMat = new THREE.MeshPhysicalMaterial({
      color: '#84cc16',
      emissive: '#65a30d',
      emissiveIntensity: 0.65,
      metalness: 0.35,
      roughness: 0.18,
      clearcoat: 1.0,
    });
    const cyanMat = new THREE.MeshStandardMaterial({ color: '#06b6d4', emissive: '#0891b2', emissiveIntensity: 0.95, metalness: 0.5 });
    const steelMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.94, roughness: 0.16 });
    const goldBladeMat = new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.55, metalness: 0.92, roughness: 0.18 });

    const g = new THREE.Group();

    // 1. Razor-Flat Rectangular Synthwave Main Chassis!
    const flatBody = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.42, 4.55), carbonMat);
    flatBody.position.set(0, 0.54, 0);
    flatBody.castShadow = true;
    const flatTopPink = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.08, 4.25), neonPinkMat);
    flatTopPink.position.set(0, 0.77, -0.05);
    const flatCenterLime = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.095, 4.28), neonGreenMat);
    flatCenterLime.position.set(0, 0.775, -0.05);
    g.add(flatBody, flatTopPink, flatCenterLime);

    // Glowing Synthwave Cyan Side Perimeter Strips & Rear Bar
    [-1.19, 1.19].forEach((sx) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 4.42), cyanMat);
      strip.position.set(sx, 0.66, 0);
      g.add(strip);
    });
    const rearGlow = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.14, 0.16), cyanMat);
    rearGlow.position.set(0, 0.66, -2.28);
    g.add(rearGlow);

    // 💨 FOUR Compact Chrome Exhaust Pipes lined up cleanly across the BOTTOM REAR of the Flat Rail Synthwave!
    const smallPipeMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.9, roughness: 0.22 });
    const smallPipeDark = new THREE.MeshBasicMaterial({ color: '#05070a' });
    [-0.66, -0.22, 0.22, 0.66].forEach((ex) => {
      const smallExPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.072, 0.36, 12), smallPipeMat);
      smallExPipe.rotation.x = Math.PI / 2;
      smallExPipe.position.set(ex, 0.24, -2.38);
      const smallExBore = new THREE.Mesh(new THREE.CircleGeometry(0.055, 10), smallPipeDark);
      smallExBore.position.set(ex, 0.24, -2.565);
      smallExBore.rotation.y = Math.PI;
      g.add(smallExPipe, smallExBore);
    });

    // Twin Front Titanium Wedge Forks on the Nose!
    [-0.78, 0.78].forEach((fx) => {
      const wedgeWall = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.34, 0.95), neonPinkMat);
      wedgeWall.position.set(fx, 0.42, 2.52);
      wedgeWall.rotation.x = 0.28;
      const tip = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.07, 0.85), steelMat);
      tip.position.set(fx, 0.15, 2.94);
      tip.rotation.x = 0.18;
      g.add(wedgeWall, tip);
    });

    // 3. 🛤️ TWIN CONTINUOUS CATERPILLAR SIDE RAILS (Animated cleats & glowing Synthwave track rollers!)
    this.railCubeCleats = [];
    this.railCubeRollers = [];
    this._railTrackPhaseL = 0;
    this._railTrackPhaseR = 0;
    const trapShape = new THREE.Shape();
    trapShape.moveTo(-2.55, 1.04);
    trapShape.lineTo(2.55, 1.04);
    trapShape.lineTo(1.68, 0.12);
    trapShape.lineTo(-1.68, 0.12);
    trapShape.closePath();
    const trapGeo = new THREE.ExtrudeGeometry(trapShape, { depth: 0.52, bevelEnabled: false });
    trapGeo.translate(0, 0, -0.26);
    trapGeo.rotateY(-Math.PI / 2);

    [-1.44, 1.44].forEach((tx) => {
      const railCore = new THREE.Mesh(trapGeo, matteBlack);
      railCore.position.set(tx, 0, 0);
      railCore.scale.set(1, 0.74, 0.94);
      g.add(railCore);

      const rollerSpecs = [
        { z: -2.18, y: 0.62, r: 0.26, mat: neonPinkMat },
        { z: 2.18, y: 0.62, r: 0.26, mat: neonPinkMat },
        { z: -1.35, y: 0.28, r: 0.22, mat: cyanMat },
        { z: -0.45, y: 0.28, r: 0.22, mat: cyanMat },
        { z: 0.45, y: 0.28, r: 0.22, mat: cyanMat },
        { z: 1.35, y: 0.28, r: 0.22, mat: cyanMat },
      ];
      rollerSpecs.forEach((rs) => {
        const roller = new THREE.Mesh(new THREE.CylinderGeometry(rs.r, rs.r, 0.58, 12), rs.mat);
        roller.rotation.z = Math.PI / 2;
        roller.position.set(tx, rs.y, rs.z);
        g.add(roller);
        this.railCubeRollers.push({ mesh: roller, side: tx > 0 ? 1 : -1 });
      });

      const numCleats = 24;
      for (let k = 0; k < numCleats; k++) {
        const cleat = new THREE.Mesh(
          new THREE.BoxGeometry(0.62, 0.085, 0.3),
          k % 2 === 0 ? rubberBeltMat : rubberRibMat
        );
        g.add(cleat);
        this.railCubeCleats.push({ mesh: cleat, x: tx, side: tx > 0 ? 1 : -1, phase: k / numCleats, scaleY: 0.76, scaleZ: 0.94 });
      }
    });

    if (isPureNoWrist) {
      // 🤖🔥 Pure Tracked Rail Synthwave Flame Bot: ZERO saw blade, ZERO chainsaw, ZERO wrists!
      // Equipped with Quad Bottom Exhaust Attack ([4]) & Twin Rear-Edge Flame Guns ([9])!
      this.synthwaveSpinner = null;

      // 🔥🔫 TWIN REAR-EDGE FLAME GUNS (Left & Right back corners — Fire blazing jets with [9]!)
      const gunMetal = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.88, roughness: 0.25 });
      const nozzleBrass = new THREE.MeshStandardMaterial({ color: '#f97316', emissive: '#ea580c', emissiveIntensity: 0.65, metalness: 0.85, roughness: 0.22 });
      const flameOuterMat = new THREE.MeshBasicMaterial({ color: '#ff4500', transparent: true, opacity: 0.88 });
      const flameInnerMat = new THREE.MeshBasicMaterial({ color: '#fef08a', transparent: true, opacity: 0.96 });
      this.railFlameGunCones = [];
      [-1.12, 1.12].forEach((fx) => {
        const gunBody = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.72), gunMetal);
        gunBody.position.set(fx, 0.9, -2.08);
        const fuelCan = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.42, 10), neonPinkMat);
        fuelCan.position.set(fx, 1.08, -1.96);
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 0.62, 12), gunMetal);
        barrel.rotation.x = Math.PI / 2;
        barrel.position.set(fx, 0.9, -2.62);
        const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.095, 0.22, 12), nozzleBrass);
        nozzle.rotation.x = Math.PI / 2;
        nozzle.position.set(fx, 0.9, -2.96);

        // Live 3D roaring flame cone blasting backwards when [9] is held!
        const coneGrp = new THREE.Group();
        coneGrp.position.set(fx, 0.9, -3.08);
        const outerCone = new THREE.Mesh(new THREE.ConeGeometry(0.52, 4.6, 12), flameOuterMat);
        outerCone.rotation.x = -Math.PI / 2;
        outerCone.position.z = -2.3;
        const innerCone = new THREE.Mesh(new THREE.ConeGeometry(0.26, 3.1, 10), flameInnerMat);
        innerCone.rotation.x = -Math.PI / 2;
        innerCone.position.z = -1.55;
        coneGrp.add(outerCone, innerCone);
        coneGrp.visible = false;
        this.railFlameGunCones.push(coneGrp);
        g.add(gunBody, fuelCan, barrel, nozzle, coneGrp);
      });

      // 🔫 NORMAL FRONT-MIDDLE GUN mounted right at the FRONT MIDDLE between the twin wedge forks (Fires bullets forward with [8]!)
      const fGunReceiver = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.26, 0.82), gunMetal);
      fGunReceiver.position.set(0, 0.84, 2.02);
      const fGunAmmoBox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.3), cyanMat);
      fGunAmmoBox.position.set(0.25, 0.78, 2.02);
      const fGunBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.072, 0.92, 12), steelMat);
      fGunBarrel.rotation.x = Math.PI / 2;
      fGunBarrel.position.set(0, 0.86, 2.78);
      const fGunMuzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.068, 0.16, 12), gunMetal);
      fGunMuzzle.rotation.x = Math.PI / 2;
      fGunMuzzle.position.set(0, 0.86, 3.24);
      const fGunFlash = new THREE.Mesh(
        new THREE.ConeGeometry(0.24, 0.74, 8),
        new THREE.MeshBasicMaterial({ color: '#fde047', transparent: true, opacity: 0.95 })
      );
      fGunFlash.rotation.x = Math.PI / 2;
      fGunFlash.position.set(0, 0.86, 3.66);
      fGunFlash.visible = false;
      this.railRearGunFlash = fGunFlash;
      g.add(fGunReceiver, fGunAmmoBox, fGunBarrel, fGunMuzzle, fGunFlash);

      this.railSynthJoints = null;
      this.bodyGroup.add(g);
      this._updateRailCubeTracks(0);
      return;
    }

    // 4. 🦾 LOWERED ARTICULATED 5-JOINT ROBOTIC ARM & TURNING WRISTS (Live-Controlled by Keys [5], [6], [7], [8], [9]!)
    const baseJoint = new THREE.Group();
    baseJoint.position.set(0, 0.74, 0.15);
    const turretPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.64, 0.18, 16), carbonMat);
    turretPedestal.position.y = 0.09;
    const turretRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.055, 8, 20), cyanMat);
    turretRing.rotation.x = Math.PI / 2;
    turretRing.position.y = 0.18;
    baseJoint.add(turretPedestal, turretRing);

    const shoulderJoint = new THREE.Group();
    shoulderJoint.position.set(0, 0.22, 0);
    const shoulderDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.54, 14), neonPinkMat);
    shoulderDrum.rotation.z = Math.PI / 2;
    const lowerArm = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.74, 0.26), carbonMat);
    lowerArm.position.set(0, 0.36, 0.14);
    lowerArm.rotation.x = 0.36;
    const lowerStripe = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.6, 0.09), neonPinkMat);
    lowerStripe.position.set(0, 0.36, 0.14);
    lowerStripe.rotation.x = 0.36;
    shoulderJoint.add(shoulderDrum, lowerArm, lowerStripe);
    baseJoint.add(shoulderJoint);

    const elbowJoint = new THREE.Group();
    elbowJoint.position.set(0, 0.68, 0.28);
    const elbowDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.46, 14), neonGreenMat);
    elbowDrum.rotation.z = Math.PI / 2;
    const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.68, 0.22), carbonMat);
    upperArm.position.set(0, 0.22, 0.28);
    upperArm.rotation.x = 0.92;
    const upperStripe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.56, 0.08), neonGreenMat);
    upperStripe.position.set(0, 0.22, 0.28);
    upperStripe.rotation.x = 0.92;
    elbowJoint.add(elbowDrum, upperArm, upperStripe);
    shoulderJoint.add(elbowJoint);

    const wristPitchJoint = new THREE.Group();
    wristPitchJoint.position.set(0, 0.42, 0.56);
    const wristHub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.42, 14), cyanMat);
    wristHub.rotation.z = Math.PI / 2;
    wristPitchJoint.add(wristHub);
    elbowJoint.add(wristPitchJoint);

    const wristRollJoint = new THREE.Group();
    wristRollJoint.position.set(0, 0, 0.26);
    const silverBarMat = new THREE.MeshPhysicalMaterial({
      color: '#e5e7eb',
      metalness: 0.96,
      roughness: 0.14,
      clearcoat: 0.9,
    });
    const brightSilverToothMat = new THREE.MeshPhysicalMaterial({
      color: '#f8fafc',
      metalness: 0.98,
      roughness: 0.1,
      clearcoat: 1.0,
    });
    const darkSilverMat = new THREE.MeshStandardMaterial({
      color: '#94a3b8',
      metalness: 0.92,
      roughness: 0.22,
    });

    // ⛓️🪚 EXTRA-LONG (2.65m) METALLIC SILVER CHAINSAW MOUNTED EXCLUSIVELY ON FLAT RAIL SYNTHWAVE'S WRIST!
    const wristCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.34, 14), darkSilverMat);
    wristCuff.rotation.x = Math.PI / 2;
    const motorHousing = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.38, 0.62), darkSilverMat);
    motorHousing.position.set(0, 0, 0.36);
    const motorStripe = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.1, 0.48), cyanMat);
    motorStripe.position.set(0, 0.08, 0.36);
    const topHandle = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 8, 16, Math.PI), silverBarMat);
    topHandle.position.set(0, 0.2, 0.34);

    // Long gleaming silver chainsaw guide bar (extends 2.65m out from the wrist!)
    const barLen = 2.65;
    const guideBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, barLen), silverBarMat);
    guideBar.position.set(0, 0, 0.66 + barLen * 0.5);
    const barGroove = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.12, barLen - 0.35), darkSilverMat);
    barGroove.position.set(0, 0, 0.66 + barLen * 0.5);
    const noseTip = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.09, 16), silverBarMat);
    noseTip.rotation.z = Math.PI / 2;
    noseTip.position.set(0, 0, 0.66 + barLen);
    const noseHub = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.11, 12), darkSilverMat);
    noseHub.rotation.z = Math.PI / 2;
    noseHub.position.set(0, 0, 0.66 + barLen);

    wristRollJoint.add(wristCuff, motorHousing, motorStripe, topHandle, guideBar, barGroove, noseTip, noseHub);

    // 28 Animated Razor-Sharp Pure Silver Chainsaw Teeth racing continuously around the entire 2.65m bar!
    this.railChainsawTeeth = [];
    this.railChainsawPhase = 0;
    const numChainTeeth = 28;
    for (let i = 0; i < numChainTeeth; i++) {
      const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.22, 4), brightSilverToothMat);
      tooth.scale.set(0.65, 1.0, 1.0);
      wristRollJoint.add(tooth);
      this.railChainsawTeeth.push({ mesh: tooth, phase: i / numChainTeeth, barStart: 0.66, barLen, halfH: 0.19 });
    }
    this._updateRailChainsaw(0);
    wristPitchJoint.add(wristRollJoint);

    g.add(baseJoint);
    this.railSynthJoints = {
      base: baseJoint,
      shoulder: shoulderJoint,
      elbow: elbowJoint,
      wristPitch: wristPitchJoint,
      wristRoll: wristRollJoint,
      t6: 0,
      t7: 0,
      t8: 0,
    };

    this.bodyGroup.add(g);
    this._updateRailCubeTracks(0);
  }

  // ==================== 🚜🌾 HEAVY-DUTY FARM TRACTOR (BIG REAR LUG WHEELS · SMALL FRONT WHEELS · DIESEL STACK · GLASS CAB!) ====================
  _buildFarmTractorBody() {
    const tractorGreen = this.paintMat; // Iconic Agricultural Tractor Green (#15803d)!
    const tractorYellow = new THREE.MeshPhysicalMaterial({
      color: '#facc15',
      metalness: 0.28,
      roughness: 0.22,
      clearcoat: 0.85,
    });
    const darkIron = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.78, roughness: 0.38 });
    const chromeMat = this.chromeMat;
    const hlMat = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#fef08a', emissiveIntensity: 5.5 });
    const tlMat = new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#ff1e42', emissiveIntensity: 3.8 });
    const beaconMat = new THREE.MeshStandardMaterial({ color: '#f59e0b', emissive: '#f97316', emissiveIntensity: 4.5 });

    const g = new THREE.Group();

    // 1. Heavy Cast-Iron Tractor Engine Block & Front Ballast Counterweights
    const engineFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.72, 3.65), darkIron);
    engineFrame.position.set(0, 0.96, 0.32);
    const frontWeights = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.56, 0.42), darkIron);
    frontWeights.position.set(0, 0.92, 2.48);

    // 2. Classic Long Green Diesel Hood with Yellow Racing Stripe & Black Front Mesh Grille!
    const hood = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.96, 2.38), tractorGreen);
    hood.position.set(0, 1.66, 1.06);
    hood.castShadow = true;
    const hoodYellowStripe = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.14, 2.4), tractorYellow);
    hoodYellowStripe.position.set(0, 1.72, 1.06);
    const frontGrille = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.74, 0.1), darkIron);
    frontGrille.position.set(0, 1.62, 2.26);

    // Dual Round Tractor Headlights on Front Hood Sides
    [-0.74, 0.74].forEach((hx) => {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.22, 12), darkIron);
      pod.rotation.x = Math.PI / 2;
      pod.position.set(hx, 1.56, 2.18);
      const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.06, 12), hlMat);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(hx, 1.56, 2.29);
      g.add(pod, lens);
    });

    // 3. 💨 Tall Vertical Black & Chrome Diesel Exhaust Smokestack on the Right Side of the Hood!
    const stackLower = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 1.55, 12), darkIron);
    stackLower.position.set(0.76, 2.24, 0.72);
    const stackTip = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.082, 0.65, 12), chromeMat);
    stackTip.position.set(0.76, 3.22, 0.72);
    stackTip.rotation.z = -0.18;

    // 4. Tall Panoramic Glass ROPS Tractor Cabin perched over the Huge Rear Lug Wheels!
    const cabFloor = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.24, 1.82), darkIron);
    cabFloor.position.set(0, 1.56, -0.96);
    const cabGlass = new THREE.Mesh(new THREE.BoxGeometry(1.76, 1.46, 1.68), this.glassMat);
    cabGlass.position.set(0, 2.4, -0.96);
    // 4 Green Corner ROPS Pillars
    [-0.86, 0.86].forEach((px) => {
      [-1.78, -0.14].forEach((pz) => {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.52, 0.14), tractorGreen);
        pillar.position.set(px, 2.4, pz);
        g.add(pillar);
      });
    });
    const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.22, 2.02), tractorGreen);
    cabRoof.position.set(0, 3.22, -0.96);
    cabRoof.castShadow = true;
    const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.08, 2.06), tractorYellow);
    roofTrim.position.set(0, 3.16, -0.96);

    // Rotating Amber Rooftop Warning Beacon!
    const beaconGroup = new THREE.Group();
    beaconGroup.position.set(0, 3.46, -0.96);
    const beaconBulb = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.24, 12), beaconMat);
    beaconGroup.add(beaconBulb);
    this.tractorBeacon = beaconGroup;

    // Wide Arched Rear Tractor Fenders & Taillights
    [-1.24, 1.24].forEach((fx) => {
      const fender = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 1.72), tractorGreen);
      fender.position.set(fx, 2.22, -1.18);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.1), tlMat);
      tl.position.set(fx, 2.18, -2.06);
      g.add(fender, tl);
    });

    // Heavy Rear 3-Point Tractor Hitch & Drawbar
    const rearHitch = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.36, 0.62), darkIron);
    rearHitch.position.set(0, 0.88, -2.18);

    g.add(engineFrame, frontWeights, hood, hoodYellowStripe, frontGrille, stackLower, stackTip, cabFloor, cabGlass, cabRoof, roofTrim, beaconGroup, rearHitch);
    this.bodyGroup.add(g);
  }

  // ==================== 🌿🚜 RIDING LAWNMOWER (RED ENGINE HOOD · YELLOW MOWER DECK · SPINNING BLADE · GRASS CATCHER BAG!) ====================
  _buildLawnmowerBody() {
    const mowerRed = this.paintMat; // Classic Bright Riding Lawnmower Red (#dc2626)!
    const deckYellow = new THREE.MeshPhysicalMaterial({
      color: '#facc15',
      metalness: 0.35,
      roughness: 0.25,
      clearcoat: 0.8,
    });
    const darkMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.65, roughness: 0.4 });
    const seatMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.85, metalness: 0.05 });
    const bagMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.92, metalness: 0.02 });
    const chromeMat = this.chromeMat;
    const hlMat = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#fef08a', emissiveIntensity: 5.0 });
    const tlMat = new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#ff1e42', emissiveIntensity: 3.2 });

    const g = new THREE.Group();

    const footDeck = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.14, 1.95), darkMat);
    footDeck.position.set(0, 0.44, 0.05);

    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.56, 1.15), mowerRed);
    hood.position.set(0, 0.78, 0.68);
    hood.castShadow = true;
    const grille = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.42, 0.08), darkMat);
    grille.position.set(0, 0.76, 1.26);
    const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.1, 0.12), chromeMat);
    frontBumper.position.set(0, 0.46, 1.32);
    [-0.26, 0.26].forEach((hx) => {
      const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.06, 12), hlMat);
      hl.rotation.x = Math.PI / 2;
      hl.position.set(hx, 0.86, 1.28);
      g.add(hl);
    });

    const muffler = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.42, 10), chromeMat);
    muffler.rotation.z = Math.PI / 2;
    muffler.position.set(-0.56, 0.62, 0.78);

    const steerCol = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.68, 10), darkMat);
    steerCol.position.set(0, 1.02, 0.18);
    steerCol.rotation.x = -0.45;
    const steerWheel = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.032, 8, 18), seatMat);
    steerWheel.position.set(0, 1.3, 0.04);
    steerWheel.rotation.x = 1.12;

    const rearFenderBody = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.32, 0.92), mowerRed);
    rearFenderBody.position.set(0, 0.68, -0.58);
    rearFenderBody.castShadow = true;
    const seatBase = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.14, 0.54), seatMat);
    seatBase.position.set(0, 0.96, -0.48);
    const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.56, 0.12), seatMat);
    seatBack.position.set(0, 1.24, -0.72);
    seatBack.rotation.x = -0.14;

    const bagFrame = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.66, 0.68), bagMat);
    bagFrame.position.set(0, 0.92, -1.26);
    const bagTop = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.72), darkMat);
    bagTop.position.set(0, 1.26, -1.26);
    [-0.48, 0.48].forEach((tx) => {
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.06), tlMat);
      tl.position.set(tx, 0.72, -1.06);
      g.add(tl);
    });

    const mowerDeck = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.8, 0.22, 18), deckYellow);
    mowerDeck.position.set(0, 0.25, 0.06);
    const dischargeChute = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.18, 0.42), darkMat);
    dischargeChute.position.set(0.86, 0.26, 0.06);
    dischargeChute.rotation.z = -0.22;

    const bladePivot = new THREE.Group();
    bladePivot.position.set(0, 0.16, 0.06);
    const blade1 = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.035, 0.14), chromeMat);
    const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.035, 1.42), chromeMat);
    bladePivot.add(blade1, blade2);
    this.lawnmowerBlade = bladePivot;

    g.add(footDeck, hood, grille, frontBumper, muffler, steerCol, steerWheel, rearFenderBody, seatBase, seatBack, bagFrame, bagTop, mowerDeck, dischargeChute, bladePivot);
    this.bodyGroup.add(g);
  }

  // ==================== 🚀🔥 THRUST SSC — WORLD FASTEST LAND VEHICLE (1,228 KM/H · MACH 1.02 TWIN-JET CAR) ====================
  _buildThrustSSCBody() {
    const matteBlackMat = new THREE.MeshPhysicalMaterial({
      color: '#111827',
      metalness: 0.55,
      roughness: 0.24,
      clearcoat: 0.75,
    });
    const gunmetalMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.85, roughness: 0.25 });
    const titaniumMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.94, roughness: 0.16 });
    const redAccentMat = new THREE.MeshPhysicalMaterial({ color: '#dc2626', metalness: 0.4, roughness: 0.2, clearcoat: 0.9 });
    const goldAccentMat = new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.85, roughness: 0.2 });
    const canopyMat = new THREE.MeshPhysicalMaterial({ color: '#020617', metalness: 0.92, roughness: 0.05, clearcoat: 1.0 });
    const hlMat = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#e0f2fe', emissiveIntensity: 6.5 });
    const burnerGlowMat = new THREE.MeshStandardMaterial({
      color: '#fb923c',
      emissive: '#f97316',
      emissiveIntensity: 4.5,
      roughness: 0.2,
    });
    const outerFlameMat = new THREE.MeshBasicMaterial({
      color: '#f97316',
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const innerFlameMat = new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    // Side Livery Canvas ("THRUST SSC · MACH 1.02 · 1,228 KM/H")
    const sscCanvas = document.createElement('canvas');
    sscCanvas.width = 512;
    sscCanvas.height = 128;
    const sctx = sscCanvas.getContext('2d');
    sctx.fillStyle = '#0f172a';
    sctx.fillRect(0, 0, 512, 128);
    sctx.fillStyle = '#dc2626';
    sctx.fillRect(0, 92, 512, 16);
    sctx.fillStyle = '#facc15';
    sctx.fillRect(0, 108, 512, 8);
    sctx.fillStyle = '#f8fafc';
    sctx.font = 'italic 900 46px sans-serif';
    sctx.textAlign = 'center';
    sctx.textBaseline = 'middle';
    sctx.fillText('THRUST SSC', 256, 42);
    sctx.fillStyle = '#38bdf8';
    sctx.font = 'bold 24px sans-serif';
    sctx.fillText('MACH 1.02 · 1,228 KM/H', 256, 76);
    const sscLogoMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sscCanvas) });

    const g = new THREE.Group();

    // 1. Long Central Supersonic Dart Fuselage + Pointed Mach-1 Nosecone
    const centerHull = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.92, 7.6), matteBlackMat);
    centerHull.position.set(0, 0.86, 0.1);
    centerHull.castShadow = true;

    const noseConeGeo = new THREE.ConeGeometry(0.68, 3.1, 20);
    noseConeGeo.rotateX(Math.PI / 2);
    const noseCone = new THREE.Mesh(noseConeGeo, matteBlackMat);
    noseCone.scale.set(0.95, 0.72, 1.0);
    noseCone.position.set(0, 0.78, 5.42);

    const pitotProbe = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 1.15, 10), titaniumMat);
    pitotProbe.rotation.x = Math.PI / 2;
    pitotProbe.position.set(0, 0.78, 7.45);

    const noseStripe = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 5.6), redAccentMat);
    noseStripe.position.set(0, 1.33, 1.4);

    // Fighter-Jet Bubble Cockpit Canopy
    const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.56, 18, 14), canopyMat);
    canopy.scale.set(0.92, 0.68, 2.35);
    canopy.position.set(0, 1.38, 0.85);

    // Front Supersonic LED Laser Headlamp Bar tucked under the nose
    const frontLed = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.08, 0.14), hlMat);
    frontLed.position.set(0, 0.64, 4.45);

    // Sleek Delta Wing Bridge connecting Twin Rolls-Royce Spey 202 Jet Pods to Center Fuselage
    const wingBridge = new THREE.Mesh(new THREE.BoxGeometry(3.35, 0.34, 4.4), gunmetalMat);
    wingBridge.position.set(0, 0.82, 0.2);

    // 2. TWIN MASSIVE ROLLS-ROYCE SPEY 202 TURBOFAN JET ENGINE NACELLES (Left & Right!)
    this.thrustSscFans = [];
    this.thrustSscFlames = [];
    [-1.12, 1.12].forEach((nx) => {
      const pod = new THREE.Group();
      pod.position.set(nx, 1.02, -0.15);

      const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.52, 6.2, 24), matteBlackMat);
      shell.rotation.x = Math.PI / 2;
      shell.castShadow = true;

      const intakeLip = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.065, 12, 24), titaniumMat);
      intakeLip.position.set(0, 0, 3.08);

      const intakeDark = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.25, 20), canopyMat);
      intakeDark.rotation.x = Math.PI / 2;
      intakeDark.position.set(0, 0, 2.92);

      // Spinning Front Jet Compressor Fan
      const fan = new THREE.Group();
      fan.position.set(0, 0, 2.98);
      const spinner = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.3, 12), titaniumMat);
      spinner.rotation.x = Math.PI / 2;
      fan.add(spinner);
      for (let b = 0; b < 8; b++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.08, 0.03), titaniumMat);
        blade.rotation.z = (b / 8) * Math.PI;
        fan.add(blade);
      }
      this.thrustSscFans.push(fan);

      // Side Red/Gold Supersonic Stripes + Branding Plaque
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 4.8), redAccentMat);
      stripe.position.set(nx > 0 ? 0.56 : -0.56, 0.1, 0);
      const plaque = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.62), sscLogoMat);
      plaque.rotation.y = nx > 0 ? Math.PI / 2 : -Math.PI / 2;
      plaque.position.set(nx > 0 ? 0.575 : -0.575, 0.02, 0.35);

      // Rear Afterburner Exhaust Nozzle + Glowing Ring + Twin Supersonic Mach-Diamond Flame Cones!
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 0.72, 20), gunmetalMat);
      nozzle.rotation.x = Math.PI / 2;
      nozzle.position.set(0, 0, -3.42);
      const burnerCore = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.12, 18), burnerGlowMat);
      burnerCore.rotation.x = Math.PI / 2;
      burnerCore.position.set(0, 0, -3.72);

      const flameGroup = new THREE.Group();
      flameGroup.position.set(0, 0, -3.76);
      const outerCone = new THREE.Mesh(new THREE.ConeGeometry(0.42, 3.6, 16, 1, true), outerFlameMat.clone());
      outerCone.rotation.x = -Math.PI / 2;
      outerCone.position.z = -1.75;
      const innerCone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 2.3, 14, 1, true), innerFlameMat.clone());
      innerCone.rotation.x = -Math.PI / 2;
      innerCone.position.z = -1.1;
      flameGroup.add(outerCone, innerCone);
      this.thrustSscFlames.push(flameGroup);

      pod.add(shell, intakeLip, intakeDark, fan, stripe, plaque, nozzle, burnerCore, flameGroup);
      g.add(pod);
    });

    // 3. Iconic Tall Swept Supersonic Tail Fin + Horizontal Stabilizer!
    const tailBoom = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.72, 2.4), matteBlackMat);
    tailBoom.position.set(0, 0.92, -4.45);
    const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.15, 1.95), matteBlackMat);
    tailFin.position.set(0, 2.1, -4.65);
    tailFin.rotation.x = -0.34;
    const finRedStripe = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.34, 1.75), redAccentMat);
    finRedStripe.position.set(0, 2.75, -4.85);
    finRedStripe.rotation.x = -0.34;
    const finGoldStripe = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.14, 1.75), goldAccentMat);
    finGoldStripe.position.set(0, 2.48, -4.78);
    finGoldStripe.rotation.x = -0.34;
    const hStab = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.12, 0.95), gunmetalMat);
    hStab.position.set(0, 2.02, -4.95);

    g.add(centerHull, noseCone, pitotProbe, noseStripe, canopy, frontLed, wingBridge, tailBoom, tailFin, finRedStripe, finGoldStripe, hStab);
    this.bodyGroup.add(g);
  }

  // ==================== ☀️🔋 6-WHEELED SOLAR-PANELED CRUISER CAR (NORMAL CAR WHEELS & CALM SOLAR SPEED) ====================
  _buildSolarCarBody() {
    const whiteShellMat = new THREE.MeshPhysicalMaterial({
      color: '#f8fafc',
      metalness: 0.24,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    });
    const silverTrimMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.85, roughness: 0.22 });
    const darkTrimMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.65, roughness: 0.35 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#0c192c',
      metalness: 0.88,
      roughness: 0.06,
      clearcoat: 1.0,
    });
    const hlMat = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#e0f2fe', emissiveIntensity: 5.2 });
    const solarGlowMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0ea5e9',
      emissiveIntensity: 3.2,
    });

    // High-Detail Deep-Blue Photovoltaic Solar Cell Array Texture!
    const solCanvas = document.createElement('canvas');
    solCanvas.width = 512;
    solCanvas.height = 512;
    const sctx = solCanvas.getContext('2d');
    sctx.fillStyle = '#0f2557';
    sctx.fillRect(0, 0, 512, 512);
    // Individual crystalline silicon cells + silver busbars
    for (let gx = 0; gx < 8; gx++) {
      for (let gy = 0; gy < 8; gy++) {
        sctx.fillStyle = (gx + gy) % 2 === 0 ? '#133172' : '#0d224f';
        sctx.fillRect(gx * 64 + 3, gy * 64 + 3, 58, 58);
      }
    }
    sctx.strokeStyle = '#94a3b8';
    sctx.lineWidth = 3;
    for (let i = 0; i <= 8; i++) {
      sctx.beginPath();
      sctx.moveTo(i * 64, 0);
      sctx.lineTo(i * 64, 512);
      sctx.stroke();
      sctx.beginPath();
      sctx.moveTo(0, i * 64);
      sctx.lineTo(512, i * 64);
      sctx.stroke();
    }
    sctx.strokeStyle = 'rgba(226,232,240,0.45)';
    sctx.lineWidth = 1;
    for (let i = 0; i < 32; i++) {
      sctx.beginPath();
      sctx.moveTo(i * 16, 0);
      sctx.lineTo(i * 16, 512);
      sctx.stroke();
    }
    const solarTex = new THREE.CanvasTexture(solCanvas);
    solarTex.wrapS = THREE.RepeatWrapping;
    solarTex.wrapT = THREE.RepeatWrapping;
    solarTex.repeat.set(2, 3);
    const solarPanelMat = new THREE.MeshPhysicalMaterial({
      map: solarTex,
      metalness: 0.55,
      roughness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });

    const g = new THREE.Group();

    // 1. Sleek 6-Wheel Aerodynamic Low-Slung Solar Cruiser Body (6.1m long across 3 normal-wheel axles!)
    const lowerChassis = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.34, 6.05), darkTrimMat);
    lowerChassis.position.set(0, 0.48, 0);

    const mainDeck = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.44, 5.9), whiteShellMat);
    mainDeck.position.set(0, 0.84, 0);
    mainDeck.castShadow = true;

    const frontSlope = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.3, 1.35), whiteShellMat);
    frontSlope.position.set(0, 0.78, 3.05);
    frontSlope.rotation.x = 0.24;

    const rearTaper = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.32, 1.15), whiteShellMat);
    rearTaper.position.set(0, 0.84, -3.05);
    rearTaper.rotation.x = -0.18;

    // Sculpted Teardrop Aerodynamic Glass Cabin Canopy
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.62, 2.65), glassMat);
    cabin.position.set(0, 1.34, 0.45);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.56, 1.0), glassMat);
    windshield.position.set(0, 1.24, 1.98);
    windshield.rotation.x = 0.52;
    const cabinRoofTrim = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.1, 2.72), whiteShellMat);
    cabinRoofTrim.position.set(0, 1.66, 0.45);

    // 2. MASSIVE CRYSTALLINE SOLAR PANEL ARRAYS covering Roof, Front Hood & Long Rear Solar Deck!
    const roofSolarFrame = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.07, 2.7), silverTrimMat);
    roofSolarFrame.position.set(0, 1.72, 0.42);
    const roofSolar = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.04, 2.58), solarPanelMat);
    roofSolar.position.set(0, 1.76, 0.42);

    const rearSolarFrame = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.08, 2.45), silverTrimMat);
    rearSolarFrame.position.set(0, 1.12, -1.92);
    const rearSolar = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.04, 2.34), solarPanelMat);
    rearSolar.position.set(0, 1.16, -1.92);

    const hoodSolarFrame = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.06, 1.15), silverTrimMat);
    hoodSolarFrame.position.set(0, 1.07, 2.35);
    hoodSolarFrame.rotation.x = 0.1;
    const hoodSolar = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.04, 1.05), solarPanelMat);
    hoodSolar.position.set(0, 1.1, 2.35);
    hoodSolar.rotation.x = 0.1;

    // 3. ☀️ [7] FOLDABLE SIDE SOLAR WING ARRAYS (unfold left & right to capture extra sunlight!)
    this.solarWingMorph = 0;
    this.solarWings = [];
    [-1, 1].forEach((side) => {
      const wingPivot = new THREE.Group();
      wingPivot.position.set(side * 1.2, 1.1, -1.75);
      const wingFrame = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.06, 2.3), silverTrimMat);
      wingFrame.position.set(side * 0.72, 0, 0);
      const wingCell = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.04, 2.18), solarPanelMat);
      wingCell.position.set(side * 0.72, 0.035, 0);
      wingPivot.add(wingFrame, wingCell);
      wingPivot.visible = false;
      g.add(wingPivot);
      this.solarWings.push({ pivot: wingPivot, side });
    });

    // Sleek Cyan Solar-Charge Side Light Strips + Front LED Headlights + Rear Tail Strip
    [-1.23, 1.23].forEach((sx) => {
      const chargeBar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.07, 5.2), solarGlowMat);
      chargeBar.position.set(sx, 0.88, 0);
      g.add(chargeBar);
    });
    [-0.78, 0.78].forEach((fx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.1, 0.12), hlMat);
      hl.position.set(fx, 0.84, 3.62);
      g.add(hl);
    });
    const rearTailBar = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 0.08), this.taillightMat || new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#ff1122', emissiveIntensity: 2.5 }));
    rearTailBar.position.set(0, 0.94, -3.56);

    g.add(
      lowerChassis,
      mainDeck,
      frontSlope,
      rearTaper,
      cabin,
      windshield,
      cabinRoofTrim,
      roofSolarFrame,
      roofSolar,
      rearSolarFrame,
      rearSolar,
      hoodSolarFrame,
      hoodSolar,
      rearTailBar
    );
    this.bodyGroup.add(g);
  }

  toggleCubeJetMode() {
    this.cubeJetMode = !this.cubeJetMode;
    return this.cubeJetMode;
  }

  triggerCubeWheelJump() {
    this.cubeJumpAnimTimer = 0.55;
  }

  // ==================== 🚄⚡ JAPAN L0 SERIES SCMAGLEV JET TRAIN (603 KM/H, LOW STANCE, SMOOTH ROUNDED ENDS, FRONT + BACK CAR ONLY!) ====================
  _buildRailCarBody() {
    const l0WhiteMat = new THREE.MeshPhysicalMaterial({
      color: '#f8fafc',
      metalness: 0.24,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    });
    const l0BlueMat = new THREE.MeshPhysicalMaterial({
      color: '#0047ab',
      metalness: 0.48,
      roughness: 0.18,
      clearcoat: 0.95,
    });
    const l0CyanGlowMat = new THREE.MeshStandardMaterial({
      color: '#38bdf8',
      emissive: '#0284c7',
      emissiveIntensity: 1.45,
      roughness: 0.18,
      metalness: 0.45,
    });
    const silverMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.85, roughness: 0.18 });
    const darkSteelMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.78, roughness: 0.3 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: '#060a12', metalness: 0.94, roughness: 0.05, clearcoat: 1.0 });
    const cabinGlowWinMat = new THREE.MeshStandardMaterial({
      color: '#0f172a',
      emissive: '#38bdf8',
      emissiveIntensity: 0.65,
      roughness: 0.12,
      metalness: 0.78,
    });
    const hlMat = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#e0f2fe', emissiveIntensity: 6.5 });
    const tlMat = new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#ff1122', emissiveIntensity: 5.0 });
    const jetHousingMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.88, roughness: 0.22 });
    const jetCoreMat = new THREE.MeshStandardMaterial({
      color: '#e0f2fe',
      emissive: '#38bdf8',
      emissiveIntensity: 4.5,
      roughness: 0.15,
    });
    const flameOuterMat = new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.85,
    });
    const flameInnerMat = new THREE.MeshBasicMaterial({
      color: '#fef08a',
      transparent: true,
      opacity: 0.95,
    });

    // Authentic Japan JR Central L0 Series SCMaglev Side Branding Texture ("JR L0 · SCMAGLEV 603 km/h")
    const l0Canvas = document.createElement('canvas');
    l0Canvas.width = 512;
    l0Canvas.height = 128;
    const lctx = l0Canvas.getContext('2d');
    lctx.fillStyle = '#f8fafc';
    lctx.fillRect(0, 0, 512, 128);
    lctx.fillStyle = '#0047ab';
    lctx.fillRect(0, 78, 512, 34);
    lctx.fillStyle = '#38bdf8';
    lctx.fillRect(0, 112, 512, 16);
    lctx.fillStyle = '#0047ab';
    lctx.font = 'italic 900 54px sans-serif';
    lctx.textAlign = 'center';
    lctx.textBaseline = 'middle';
    lctx.fillText('JR L0 MAGLEV', 256, 40);
    lctx.fillStyle = '#ffffff';
    lctx.font = '800 22px sans-serif';
    lctx.fillText('JAPAN 603 KM/H JET', 256, 95);
    const l0LogoMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(l0Canvas) });

    // Helper: Smooth Rounded Ellipsoidal L0 Aerodynamic Nose/Tail Dome (ZERO pointy cones!)
    const buildSmoothRoundedNose = (dirSign) => {
      const ng = new THREE.Group();
      // Single seamless smooth aerodynamic rounded L0 dome (no pointy cone, no separate round ball!)
      const domeGeo = new THREE.SphereGeometry(1.36, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.5);
      domeGeo.rotateX(dirSign > 0 ? Math.PI / 2 : -Math.PI / 2);
      const dome = new THREE.Mesh(domeGeo, l0WhiteMat);
      dome.scale.set(1.01, 0.62, 3.45);
      dome.position.set(0, 1.06, 0);

      const blueWrapGeo = new THREE.SphereGeometry(1.375, 28, 14, 0, Math.PI * 2, Math.PI * 0.18, Math.PI * 0.32);
      blueWrapGeo.rotateX(dirSign > 0 ? Math.PI / 2 : -Math.PI / 2);
      const blueWrap = new THREE.Mesh(blueWrapGeo, l0BlueMat);
      blueWrap.scale.set(1.02, 0.34, 3.35);
      blueWrap.position.set(0, 0.72, 0);

      const chin = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.24, 3.4), darkSteelMat);
      chin.position.set(0, 0.36, dirSign * 1.9);

      const visorGeo = new THREE.SphereGeometry(1.16, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.48);
      visorGeo.rotateX(dirSign > 0 ? Math.PI / 2 : -Math.PI / 2);
      const visor = new THREE.Mesh(visorGeo, glassMat);
      visor.scale.set(0.96, 0.44, 1.85);
      visor.position.set(0, 1.54, dirSign * 0.45);

      const lampMat = dirSign > 0 ? hlMat : tlMat;
      [-0.84, 0.84].forEach((lx) => {
        const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.56), lampMat);
        lamp.position.set(lx, 0.96, dirSign * 3.15);
        lamp.rotation.y = dirSign * (lx < 0 ? -0.32 : 0.32);
        ng.add(lamp);
      });

      ng.add(dome, blueWrap, chin, visor);
      return ng;
    };

    // Helper: Supersonic Jet Booster Engine Pod with Animated Glowing Afterburner Flame!
    this.railCarJetFlames = [];
    const buildJetEnginePod = (scale = 1.0) => {
      const pod = new THREE.Group();
      const bodyGeo = new THREE.CylinderGeometry(0.34 * scale, 0.42 * scale, 2.55 * scale, 18);
      bodyGeo.rotateX(Math.PI / 2);
      const body = new THREE.Mesh(bodyGeo, jetHousingMat);
      const intakeGeo = new THREE.TorusGeometry(0.35 * scale, 0.055 * scale, 10, 20);
      const intake = new THREE.Mesh(intakeGeo, silverMat);
      intake.position.z = 1.28 * scale;
      const nozzleGeo = new THREE.CylinderGeometry(0.3 * scale, 0.4 * scale, 0.55 * scale, 18);
      nozzleGeo.rotateX(Math.PI / 2);
      const nozzle = new THREE.Mesh(nozzleGeo, darkSteelMat);
      nozzle.position.z = -1.45 * scale;
      const core = new THREE.Mesh(new THREE.CircleGeometry(0.27 * scale, 16), jetCoreMat);
      core.rotation.y = Math.PI;
      core.position.z = -1.73 * scale;
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.45 * scale, 0.22 * scale, 1.35 * scale), l0BlueMat);
      pylon.position.set(0, 0, 0.1 * scale);

      const flameGroup = new THREE.Group();
      flameGroup.position.set(0, 0, -1.72 * scale);
      const outerGeo = new THREE.ConeGeometry(0.3 * scale, 2.8 * scale, 16);
      outerGeo.rotateX(-Math.PI / 2);
      outerGeo.translate(0, 0, -1.4 * scale);
      const outerCone = new THREE.Mesh(outerGeo, flameOuterMat);
      const innerGeo = new THREE.ConeGeometry(0.17 * scale, 1.75 * scale, 14);
      innerGeo.rotateX(-Math.PI / 2);
      innerGeo.translate(0, 0, -0.88 * scale);
      const innerCone = new THREE.Mesh(innerGeo, flameInnerMat);
      flameGroup.add(outerCone, innerCone);
      this.railCarJetFlames.push(flameGroup);

      pod.add(body, intake, nozzle, core, pylon, flameGroup);
      return pod;
    };

    const g = new THREE.Group();
    this.railCarFrontGroup = new THREE.Group();
    this.railCarRearPivot = new THREE.Group();
    this.railCarRearPivot.position.set(0, 0, -4.65);

    // 1. FRONT CAR (Low-Slung Sleek L0 Series Lead Car — NO tall pantograph, hugs the rails!)
    const leadUnder = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.26, 8.8), darkSteelMat);
    leadUnder.position.set(0, 0.36, 0.1);
    const leadMagGlowL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 8.6), l0CyanGlowMat);
    leadMagGlowL.position.set(-1.38, 0.34, 0.1);
    const leadMagGlowR = leadMagGlowL.clone();
    leadMagGlowR.position.x = 1.38;

    const leadSkirt = new THREE.Mesh(new THREE.BoxGeometry(2.78, 0.44, 8.6), l0BlueMat);
    leadSkirt.position.set(0, 0.72, 0.0);
    const leadBody = new THREE.Mesh(new THREE.BoxGeometry(2.74, 1.02, 8.4), l0WhiteMat);
    leadBody.position.set(0, 1.44, -0.1);
    const leadRoofGeo = new THREE.CylinderGeometry(1.22, 1.36, 8.4, 20, 1, false, -Math.PI * 0.5, Math.PI);
    leadRoofGeo.rotateZ(Math.PI / 2);
    leadRoofGeo.rotateY(Math.PI / 2);
    const leadRoof = new THREE.Mesh(leadRoofGeo, l0WhiteMat);
    leadRoof.scale.set(1.0, 0.32, 1.0);
    leadRoof.position.set(0, 1.92, -0.1);

    const leadBlueStripe = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 8.5), l0CyanGlowMat);
    leadBlueStripe.position.set(0, 1.02, -0.05);

    const frontNose = buildSmoothRoundedNose(1);
    frontNose.position.set(0, 0, 4.1);

    [-1.385, 1.385].forEach((sx) => {
      const sideSign = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.62), l0LogoMat);
      sideSign.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
      sideSign.position.set(sx, 1.06, 1.65);
      const winBand = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.44, 6.4), cabinGlowWinMat);
      winBand.position.set(sx, 1.56, -0.75);
      this.railCarFrontGroup.add(sideSign, winBand);
    });

    // Twin Sleek Side-Mounted Jet Booster Engines on the Front Car!
    [-1.66, 1.66].forEach((jx) => {
      const pod = buildJetEnginePod(0.88);
      pod.position.set(jx, 1.05, -2.6);
      this.railCarFrontGroup.add(pod);
    });

    this.railCarFrontGroup.add(
      leadUnder,
      leadMagGlowL,
      leadMagGlowR,
      leadSkirt,
      leadBody,
      leadRoof,
      leadBlueStripe,
      frontNose
    );

    // 2. ARTICULATED LOW ACCORDION GANGWAY + BACK / LAST CAR ONLY (Strictly 2 Cars Total: Front + Back!)
    const bellows = new THREE.Mesh(new THREE.BoxGeometry(2.38, 1.62, 0.95), darkSteelMat);
    bellows.position.set(0, 1.14, -0.2);

    const rearUnder = new THREE.Mesh(new THREE.BoxGeometry(2.74, 0.26, 8.6), darkSteelMat);
    rearUnder.position.set(0, 0.36, -4.95);
    const rearMagGlowL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 8.4), l0CyanGlowMat);
    rearMagGlowL.position.set(-1.38, 0.34, -4.95);
    const rearMagGlowR = rearMagGlowL.clone();
    rearMagGlowR.position.x = 1.38;

    const rearSkirt = new THREE.Mesh(new THREE.BoxGeometry(2.78, 0.44, 8.6), l0BlueMat);
    rearSkirt.position.set(0, 0.72, -4.95);
    const rearBody = new THREE.Mesh(new THREE.BoxGeometry(2.74, 1.02, 8.6), l0WhiteMat);
    rearBody.position.set(0, 1.44, -4.95);
    const rearRoof = new THREE.Mesh(leadRoofGeo, l0WhiteMat);
    rearRoof.scale.set(1.0, 0.32, 1.02);
    rearRoof.position.set(0, 1.92, -4.95);
    const rearStripe = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 8.64), l0CyanGlowMat);
    rearStripe.position.set(0, 1.02, -4.95);

    const rearTailNose = buildSmoothRoundedNose(-1);
    rearTailNose.position.set(0, 0, -9.2);

    [-1.385, 1.385].forEach((sx) => {
      const rearWin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.44, 7.2), cabinGlowWinMat);
      rearWin.position.set(sx, 1.56, -4.95);
      const rearSign = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.62), l0LogoMat);
      rearSign.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
      rearSign.position.set(sx, 1.06, -4.95);
      this.railCarRearPivot.add(rearWin, rearSign);
    });

    // Twin Giant Rear Turbojet Thruster Engines on the Back/Last Car for 603+ km/h Maglev Blast!
    [-1.68, 1.68].forEach((jx) => {
      const pod = buildJetEnginePod(1.08);
      pod.position.set(jx, 1.08, -8.35);
      this.railCarRearPivot.add(pod);
    });

    const steelWheelMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.92, roughness: 0.18 });
    const wheelGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.18, 18);
    wheelGeo.rotateZ(Math.PI / 2);

    this.railCarWheels = [];
    const addBogie = (parent, wz, worldZ) => {
      const bogie = new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.24, 1.25), darkSteelMat);
      bogie.position.set(0, 0.28, wz);
      parent.add(bogie);
      [-1.12, 1.12].forEach((wx) => {
        const pivot = new THREE.Group();
        pivot.position.set(wx, 0.26, wz);
        const spin = new THREE.Group();
        const wMesh = new THREE.Mesh(wheelGeo, steelWheelMat);
        spin.add(wMesh);
        pivot.add(spin);
        parent.add(pivot);
        this.railCarWheels.push({ pivot, spinGroup: spin, front: false, localPos: new THREE.Vector3(wx, 0.26, worldZ) });
      });
    };
    addBogie(this.railCarFrontGroup, 2.8, 2.8);
    addBogie(this.railCarFrontGroup, -2.8, -2.8);
    addBogie(this.railCarRearPivot, -2.2, -6.85);
    addBogie(this.railCarRearPivot, -7.8, -12.45);

    this.railCarRearPivot.add(
      bellows,
      rearUnder,
      rearMagGlowL,
      rearMagGlowR,
      rearSkirt,
      rearBody,
      rearRoof,
      rearStripe,
      rearTailNose
    );

    g.add(this.railCarFrontGroup, this.railCarRearPivot);
    this.bodyGroup.add(g);
  }

  // ==================== 🚗 NORMAL PASSENGER CAR (EVERYDAY 4-DOOR FAMILY SEDAN!) ====================
  _buildPassengerCarBody() {
    const paint = this.paintMat;
    const trim = this.darkTrimMat;
    const glass = this.glassMat;
    const chrome = this.chromeMat;
    const hlMat = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#fef9c3', emissiveIntensity: 3.4 });
    const tlMat = new THREE.MeshStandardMaterial({ color: '#dc2626', emissive: '#ef4444', emissiveIntensity: 3.0 });

    const lowerBody = this._registerDeformable(makeDeformableBox(1.88, 0.56, 4.46, 4, 2, 8, paint), 'center');
    lowerBody.position.set(0, 0.64, 0.0);

    const hood = this._registerDeformable(makeDeformableBox(1.82, 0.16, 1.38, 4, 2, 4, paint), 'front');
    hood.position.set(0, 0.96, 1.44);
    hood.rotation.x = 0.06;
    const trunk = this._registerDeformable(makeDeformableBox(1.82, 0.16, 1.05, 4, 2, 3, paint), 'rear');
    trunk.position.set(0, 0.98, -1.62);
    trunk.rotation.x = -0.04;

    const cabinRoof = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.1, 1.88), paint);
    cabinRoof.position.set(0, 1.46, -0.14);
    const cabinCore = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.54, 2.02), glass);
    cabinCore.position.set(0, 1.18, -0.12);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.58, 0.1), glass);
    windshield.position.set(0, 1.18, 0.92);
    windshield.rotation.x = -0.58;
    const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.56, 0.1), glass);
    rearGlass.position.set(0, 1.18, -1.16);
    rearGlass.rotation.x = 0.56;

    [-0.82, 0.82].forEach((sx) => {
      const bPillar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.54, 0.12), trim);
      bPillar.position.set(sx, 1.18, -0.1);
      const aPillar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.58, 0.09), paint);
      aPillar.position.set(sx, 1.18, 0.88);
      aPillar.rotation.x = -0.58;
      const cPillar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.56, 0.14), paint);
      cPillar.position.set(sx, 1.18, -1.12);
      cPillar.rotation.x = 0.55;
      const hFront = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.2), chrome);
      hFront.position.set(sx > 0 ? 0.95 : -0.95, 0.84, 0.25);
      const hRear = hFront.clone();
      hRear.position.z = -0.68;
      this.bodyGroup.add(bPillar, aPillar, cPillar, hFront, hRear);
    });

    const fBumper = new THREE.Group();
    const fBar = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.34, 0.22), paint);
    fBar.position.set(0, 0.44, 2.26);
    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.28, 0.12), trim);
    grille.position.set(0, 0.62, 2.24);
    const grilleBar = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.045, 0.14), chrome);
    grilleBar.position.set(0, 0.64, 2.25);
    const plateF = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.04), new THREE.MeshBasicMaterial({ color: '#f8fafc' }));
    plateF.position.set(0, 0.42, 2.38);
    [-0.68, 0.68].forEach((lx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.14), hlMat);
      hl.position.set(lx, 0.72, 2.24);
      fBumper.add(hl);
    });
    fBumper.add(fBar, grille, grilleBar, plateF);
    this._registerDetachable('frontBumper', '프론트 범퍼', fBumper);

    const rBumper = new THREE.Group();
    const rBar = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.34, 0.2), paint);
    rBar.position.set(0, 0.44, -2.26);
    const plateR = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.04), new THREE.MeshBasicMaterial({ color: '#f8fafc' }));
    plateR.position.set(0, 0.66, -2.26);
    [-0.68, 0.68].forEach((lx) => {
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.16, 0.12), tlMat);
      tl.position.set(lx, 0.78, -2.24);
      rBumper.add(tl);
    });
    rBumper.add(rBar, plateR);
    this._registerDetachable('rearBumper', '리어 범퍼', rBumper);

    this._addSideMirrors(1.04, 1.02, 0.62, paint);
    this.bodyGroup.add(lowerBody, hood, trunk, cabinRoof, cabinCore, windshield, rearGlass, fBumper, rBumper);
  }

  // ==================== 🏍️💙 YAMAHA YZF-R1M RACING BLUE SUPERBIKE ====================
  _buildYamahaSuperbikeBody() {
    const yamahaBlue = this.paintMat;
    const carbon = this.carbonMat;
    const silverMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.85, roughness: 0.18 });
    const ohlinsGold = new THREE.MeshStandardMaterial({ color: '#eab308', metalness: 0.9, roughness: 0.16 });
    const ledDrlMat = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#e0f2fe', emissiveIntensity: 5.5 });
    const titaniumMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.92, roughness: 0.22 });

    const yCanvas = document.createElement('canvas');
    yCanvas.width = 256;
    yCanvas.height = 96;
    const yctx = yCanvas.getContext('2d');
    yctx.fillStyle = '#0047ab';
    yctx.fillRect(0, 0, 256, 96);
    yctx.fillStyle = '#0f172a';
    yctx.fillRect(0, 62, 256, 34);
    yctx.fillStyle = '#ffffff';
    yctx.font = 'italic 900 38px sans-serif';
    yctx.textAlign = 'center';
    yctx.textBaseline = 'middle';
    yctx.fillText('YAMAHA', 128, 32);
    yctx.fillStyle = '#38bdf8';
    yctx.font = '900 24px sans-serif';
    yctx.fillText('YZF-R1M', 128, 79);
    const yamahaDecalMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(yCanvas) });

    const mainFairing = this._registerDeformable(makeDeformableBox(0.68, 0.64, 1.92, 4, 2, 6, yamahaBlue), 'center');
    mainFairing.position.set(0, 0.84, 0.12);
    const bellyPan = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.26, 1.48), carbon);
    bellyPan.position.set(0, 0.44, 0.08);
    const fuelTank = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.36, 0.92), silverMat);
    fuelTank.position.set(0, 1.18, 0.16);
    fuelTank.rotation.x = 0.14;
    const tankBlueCap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.88), yamahaBlue);
    tankBlueCap.position.set(0, 1.19, 0.16);
    tankBlueCap.rotation.x = 0.14;

    const noseCowling = this._registerDeformable(makeDeformableBox(0.62, 0.42, 0.82, 3, 2, 3, yamahaBlue), 'front');
    noseCowling.position.set(0, 1.02, 1.06);
    noseCowling.rotation.x = 0.34;
    this._registerDetachable('frontBumper', 'R1M 프론트 카울', noseCowling);

    const ramAir = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.24), carbon);
    ramAir.position.set(0, 0.94, 1.44);
    [-0.21, 0.21].forEach((ex) => {
      const drl = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.055, 0.14), ledDrlMat);
      drl.position.set(ex, 1.04, 1.46);
      drl.rotation.z = ex < 0 ? -0.26 : 0.26;
      const proj = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), ledDrlMat);
      proj.position.set(ex * 0.92, 0.94, 1.45);
      const winglet = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.04, 0.36), carbon);
      winglet.position.set(ex * 2.15, 0.96, 0.96);
      winglet.rotation.z = ex < 0 ? 0.22 : -0.22;
      this.bodyGroup.add(drl, proj, winglet);
    });

    [-0.352, 0.352].forEach((sx) => {
      const decal = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 0.38), yamahaDecalMat);
      decal.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
      decal.position.set(sx, 0.86, 0.32);
      this.bodyGroup.add(decal);
    });

    const windscreen = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.055, 0.58), this.glassMat);
    windscreen.position.set(0, 1.32, 0.94);
    windscreen.rotation.x = 0.66;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.7), carbon);
    seat.position.set(0, 1.06, -0.58);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.22, 0.86), yamahaBlue);
    tail.position.set(0, 1.16, -1.1);
    tail.rotation.x = -0.28;
    const tailCowl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.48), silverMat);
    tailCowl.position.set(0, 1.24, -1.06);
    tailCowl.rotation.x = -0.22;

    [-0.18, 0.18].forEach((fx) => {
      const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 1.06, 10), ohlinsGold);
      fork.position.set(fx, 0.84, 1.12);
      fork.rotation.x = -0.34;
      this.bodyGroup.add(fork);
    });
    const frontFender = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.52), carbon);
    frontFender.position.set(0, 0.78, 1.18);
    frontFender.rotation.x = 0.2;
    const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.88, 8), carbon);
    handlebar.rotation.z = Math.PI / 2;
    handlebar.position.set(0, 1.24, 0.76);
    const muffler = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.1, 0.96, 12), titaniumMat);
    muffler.rotation.x = Math.PI / 2 - 0.28;
    muffler.position.set(0.32, 0.64, -0.84);
    const mufflerTip = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.076, 0.14, 12), carbon);
    mufflerTip.rotation.x = Math.PI / 2 - 0.28;
    mufflerTip.position.set(0.32, 0.78, -1.3);

    this.bodyGroup.add(
      mainFairing,
      bellyPan,
      fuelTank,
      tankBlueCap,
      noseCowling,
      ramAir,
      windscreen,
      seat,
      tail,
      tailCowl,
      frontFender,
      handlebar,
      muffler,
      mufflerTip
    );
  }

  // ==================== 🚓⚡ LAMBORGHINI REVUELTO POLICE INTERCEPTOR ====================
  _buildPoliceCarBody() {
    const whiteMat = this.paintMat;
    const carbonMat = new THREE.MeshPhysicalMaterial({ color: '#0b0f19', metalness: 0.7, roughness: 0.22, clearcoat: 0.9 });
    const poliziaBlue = new THREE.MeshPhysicalMaterial({ color: '#0284c7', metalness: 0.45, roughness: 0.2, clearcoat: 0.95 });
    const darkGlass = new THREE.MeshPhysicalMaterial({ color: '#090d16', metalness: 0.92, roughness: 0.06, clearcoat: 1.0 });
    const yLedWhite = new THREE.MeshBasicMaterial({ color: '#e0f2fe' });
    const yLedRed = new THREE.MeshBasicMaterial({ color: '#ff1e42' });
    const v12Gold = new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.85, roughness: 0.25 });

    // Ultra-Low Razor-Sharp Lamborghini Revuelto Wedge Body!
    const lowerWedge = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.48, 4.95), whiteMat);
    lowerWedge.position.set(0, 0.56, 0);
    const carbonSplitter = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.14, 5.05), carbonMat);
    carbonSplitter.position.set(0, 0.34, 0.02);
    const frontNose = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.26, 1.85), poliziaBlue);
    frontNose.position.set(0, 0.72, 1.58);
    frontNose.rotation.x = 0.16;
    const blueSideL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.38, 3.1), poliziaBlue);
    blueSideL.position.set(-1.19, 0.62, 0.1);
    const blueSideR = blueSideL.clone();
    blueSideR.position.x = 1.19;
    // Deep Sculpted Side Air Intakes (Signature Revuelto Blade!)
    const intakeL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.44, 1.45), carbonMat);
    intakeL.position.set(-1.14, 0.68, -0.72);
    const intakeR = intakeL.clone();
    intakeR.position.x = 1.14;

    // Low Angular Fighter-Jet Supercar Cockpit Canopy
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.48, 2.05), darkGlass);
    cabin.position.set(0, 1.04, 0.05);
    const roofCap = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.12, 1.38), carbonMat);
    roofCap.position.set(0, 1.3, -0.15);

    // Exposed Mid-Rear V12 Hybrid Engine Cover + High-Mounted Twin Hex Center Exhausts!
    const engineDeck = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.22, 1.65), carbonMat);
    engineDeck.position.set(0, 0.92, -1.55);
    const v12Block = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.18, 1.05), v12Gold);
    v12Block.position.set(0, 1.02, -1.48);
    [-0.24, 0.24].forEach((ex) => {
      const hexPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.35, 6), carbonMat);
      hexPipe.rotation.x = Math.PI / 2;
      hexPipe.position.set(ex, 0.88, -2.42);
      this.bodyGroup.add(hexPipe);
    });

    // Active Carbon Fiber Rear Wing + Rear Diffuser
    const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(2.28, 0.09, 0.44), carbonMat);
    wingBlade.position.set(0, 1.24, -2.28);
    [-0.7, 0.7].forEach((sx) => {
      const strut = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.22), carbonMat);
      strut.position.set(sx, 1.04, -2.24);
      this.bodyGroup.add(strut);
    });

    // Iconic Lamborghini Revuelto Y-Shaped Front LED DRLs & Rear Y-Taillights!
    [-0.86, 0.86].forEach((side) => {
      const sign = Math.sign(side);
      const yStem = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.07, 0.08), yLedWhite);
      yStem.position.set(side, 0.68, 2.48);
      const yUp = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.08), yLedWhite);
      yUp.position.set(side + sign * 0.12, 0.76, 2.48);
      yUp.rotation.z = sign * 0.65;
      const yDown = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.08), yLedWhite);
      yDown.position.set(side + sign * 0.12, 0.6, 2.48);
      yDown.rotation.z = -sign * 0.65;
      const rStem = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.08), yLedRed);
      rStem.position.set(side, 0.78, -2.48);
      const rUp = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.07, 0.08), yLedRed);
      rUp.position.set(side + sign * 0.12, 0.86, -2.48);
      rUp.rotation.z = sign * 0.65;
      this.bodyGroup.add(yStem, yUp, yDown, rStem, rUp);
    });

    // Low-Profile Aerodynamic Flashing Red & Blue Police Interceptor Lightbar (Audio siren remains Rail Cube-only!)
    this.policeFleetRedMat = new THREE.MeshBasicMaterial({ color: '#ff1e1e' });
    this.policeFleetBlueMat = new THREE.MeshBasicMaterial({ color: '#00b4ff' });
    const barBase = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.08, 0.3), carbonMat);
    barBase.position.set(0, 1.38, -0.15);
    const barR = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.18, 0.28), this.policeFleetRedMat);
    barR.position.set(-0.33, 1.48, -0.15);
    const barB = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.18, 0.28), this.policeFleetBlueMat);
    barB.position.set(0.33, 1.48, -0.15);

    this.bodyGroup.add(
      lowerWedge, carbonSplitter, frontNose, blueSideL, blueSideR, intakeL, intakeR,
      cabin, roofCap, engineDeck, v12Block, wingBlade, barBase, barR, barB
    );
  }

  // ==================== 🏍️👮 POLICE PURSUIT MOTORCYCLE ====================
  _buildPoliceBikeBody() {
    const blackMat = this.paintMat;
    const whiteMat = new THREE.MeshPhysicalMaterial({ color: '#f8fafc', metalness: 0.35, roughness: 0.2, clearcoat: 0.9 });
    const darkGlass = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.85, roughness: 0.12 });
    const chrome = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.9, roughness: 0.15 });

    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.56, 2.05), blackMat);
    frame.position.set(0, 0.72, 0);
    const tank = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.42, 0.85), whiteMat);
    tank.position.set(0, 1.06, 0.3);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.22, 0.82), blackMat);
    seat.position.set(0, 0.98, -0.45);
    const fairing = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.74, 0.72), whiteMat);
    fairing.position.set(0, 1.08, 0.98);
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.56, 0.08), darkGlass);
    windshield.position.set(0, 1.56, 1.12);
    windshield.rotation.x = -0.35;
    const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.08, 8), chrome);
    handlebar.rotation.z = Math.PI / 2;
    handlebar.position.set(0, 1.28, 0.75);
    // Twin White Police Side Saddlebags
    const bagL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.44, 0.74), whiteMat);
    bagL.position.set(-0.44, 0.74, -0.68);
    const bagR = bagL.clone();
    bagR.position.x = 0.44;
    const exhaustL = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 1.1, 8), chrome);
    exhaustL.rotation.x = Math.PI / 2;
    exhaustL.position.set(-0.34, 0.42, -0.58);
    const exhaustR = exhaustL.clone();
    exhaustR.position.x = 0.34;

    // Flashing Front Red/Blue Pursuit Strobes + Tall Rear Strobe Mast
    this.policeFleetRedMat = new THREE.MeshBasicMaterial({ color: '#ff1e1e' });
    this.policeFleetBlueMat = new THREE.MeshBasicMaterial({ color: '#00b4ff' });
    const fRed = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.14), this.policeFleetRedMat);
    fRed.position.set(-0.28, 1.16, 1.38);
    const fBlue = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.14), this.policeFleetBlueMat);
    fBlue.position.set(0.28, 1.16, 1.38);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.95, 8), chrome);
    pole.position.set(0, 1.38, -1.06);
    const topStrobe = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), this.policeFleetBlueMat);
    topStrobe.position.set(0, 1.92, -1.06);

    this.bodyGroup.add(frame, tank, seat, fairing, windshield, handlebar, bagL, bagR, exhaustL, exhaustR, fRed, fBlue, pole, topStrobe);
  }

  // ==================== ✈️🚨 POLICE PURSUIT AIRPLANE (FLYABLE!) ====================
  _buildPolicePlaneBody() {
    const whiteMat = this.paintMat;
    const navyMat = new THREE.MeshPhysicalMaterial({ color: '#0f172a', metalness: 0.45, roughness: 0.24, clearcoat: 0.9 });
    const blueStripe = new THREE.MeshStandardMaterial({ color: '#2563eb', metalness: 0.35, roughness: 0.3 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: '#1e293b', metalness: 0.9, roughness: 0.08, clearcoat: 1.0 });
    const chrome = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.9, roughness: 0.15 });
    const tireMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.88 });

    // Sleek Fuselage & Nose Cone
    const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.48, 7.8, 14), whiteMat);
    fuselage.rotation.x = Math.PI / 2;
    fuselage.position.set(0, 1.48, -0.2);
    const belly = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.46, 5.8), navyMat);
    belly.position.set(0, 1.08, 0.0);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.76, 1.85, 14), navyMat);
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, 1.48, 4.62);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.72, 2.45), glassMat);
    canopy.position.set(0, 2.18, 0.65);

    // Wide Swept Wings + Police Blue Markings
    const mainWing = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.2, 2.15), whiteMat);
    mainWing.position.set(0, 1.45, 0.45);
    const wingStripeL = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.22, 2.2), blueStripe);
    wingStripeL.position.set(-4.1, 1.45, 0.45);
    const wingStripeR = wingStripeL.clone();
    wingStripeR.position.x = 4.1;
    const tailWing = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.16, 1.15), whiteMat);
    tailWing.position.set(0, 1.62, -3.55);
    const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.1, 1.55), navyMat);
    tailFin.position.set(0, 2.52, -3.45);

    // Spinning Front Propeller!
    this.policePlaneProp = new THREE.Group();
    this.policePlaneProp.position.set(0, 1.48, 5.58);
    const propHub = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.48, 10), chrome);
    propHub.rotation.x = Math.PI / 2;
    const blade1 = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.22, 0.08), navyMat);
    const blade2 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.85, 0.08), navyMat);
    this.policePlaneProp.add(propHub, blade1, blade2);

    // Tricycle Landing Gear Wheels
    [[-1.6, 0.5], [1.6, 0.5], [0, 3.0]].forEach(([lx, lz]) => {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.95, 6), chrome);
      strut.position.set(lx, 0.78, lz);
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 10), tireMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(lx, 0.32, lz);
      this.bodyGroup.add(strut, wheel);
    });

    // Flashing Red & Blue Wingtip + Roof Emergency Strobes!
    this.policeFleetRedMat = new THREE.MeshBasicMaterial({ color: '#ff1e1e' });
    this.policeFleetBlueMat = new THREE.MeshBasicMaterial({ color: '#00b4ff' });
    const tipRed = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), this.policeFleetRedMat);
    tipRed.position.set(-5.7, 1.52, 0.45);
    const tipBlue = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 8), this.policeFleetBlueMat);
    tipBlue.position.set(5.7, 1.52, 0.45);
    const tailStrobe = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), this.policeFleetRedMat);
    tailStrobe.position.set(0, 3.65, -3.55);

    this.bodyGroup.add(
      fuselage, belly, nose, canopy, mainWing, wingStripeL, wingStripeR,
      tailWing, tailFin, this.policePlaneProp, tipRed, tipBlue, tailStrobe
    );
  }

  // ==================== 🎩🚘 MAYOR VIP STRETCH LIMOUSINE ====================
  _buildMayorLimousineBody() {
    const blackMat = this.paintMat;
    const goldMat = new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.35, metalness: 0.88, roughness: 0.18 });
    const vipGlass = new THREE.MeshPhysicalMaterial({ color: '#0b0f19', metalness: 0.92, roughness: 0.06, clearcoat: 1.0 });
    const chrome = new THREE.MeshStandardMaterial({ color: '#f1f5f9', metalness: 0.92, roughness: 0.12 });
    const redCarpet = new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.7 });

    // Ultra-Long 8.4m Presidential/Mayor Stretch Chassis!
    const lower = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.76, 8.4), blackMat);
    lower.position.set(0, 0.72, 0);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.74, 5.45), blackMat);
    cabin.position.set(0, 1.42, -0.45);
    const vipWindows = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.56, 5.15), vipGlass);
    vipWindows.position.set(0, 1.4, -0.45);
    const hood = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.24, 2.25), blackMat);
    hood.position.set(0, 1.12, 2.95);
    const goldSideL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 8.2), goldMat);
    goldSideL.position.set(-1.19, 0.74, 0);
    const goldSideR = goldSideL.clone();
    goldSideR.position.x = 1.19;
    const grill = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.52, 0.14), chrome);
    grill.position.set(0, 0.82, 4.22);
    const ornament = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), goldMat);
    ornament.position.set(0, 1.38, 4.02);
    const roofCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.32, 8), goldMat);
    roofCrown.position.set(0, 1.94, 0.4);

    // Twin Front Fender Mayor VIP Flags (Gold poles + Red & Gold Flags!)
    [-1.08, 1.08].forEach((fx) => {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 6), goldMat);
      pole.position.set(fx, 1.52, 3.65);
      const flag = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.34, 0.54), redCarpet);
      flag.position.set(fx, 1.82, 3.38);
      this.bodyGroup.add(pole, flag);
    });

    this.bodyGroup.add(lower, cabin, vipWindows, hood, goldSideL, goldSideR, grill, ornament, roofCrown);
  }

  // ==================== 🦹‍♂️🖤 JET-BLACK THIEF GETAWAY CAR ====================
  _buildThiefCarBody() {
    const blackMat = this.paintMat;
    const darkTint = new THREE.MeshPhysicalMaterial({ color: '#05070b', metalness: 0.95, roughness: 0.06, clearcoat: 1.0 });
    const redAccent = new THREE.MeshBasicMaterial({ color: '#ef4444' });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.26, 0.74, 4.95), blackMat);
    chassis.position.set(0, 0.68, 0);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.62, 2.3), darkTint);
    cabin.position.set(0, 1.3, -0.2);
    const hood = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.22, 1.65), blackMat);
    hood.position.set(0, 1.06, 1.5);
    hood.rotation.x = 0.1;
    const spoiler = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 0.48), blackMat);
    spoiler.position.set(0, 1.34, -2.28);
    const stripeL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 4.7), redAccent);
    stripeL.position.set(-1.14, 0.66, 0);
    const stripeR = stripeL.clone();
    stripeR.position.x = 1.14;

    this.bodyGroup.add(chassis, cabin, hood, spoiler, stripeL, stripeR);
  }

  // ==================== 🏎️🧡 LAMBORGHINI HURACAN STO (V10 SUPER TROFEO OMOLOGATA!) ====================
  _buildHuracanSTOBody() {
    const stoBlue = this.paintMat; // Signature Blu Laufey!
    const stoOrange = new THREE.MeshPhysicalMaterial({ color: '#f97316', metalness: 0.35, roughness: 0.2, clearcoat: 0.95 });
    const carbonMat = new THREE.MeshPhysicalMaterial({ color: '#0b0f19', metalness: 0.65, roughness: 0.24, clearcoat: 0.85 });
    const darkGlass = new THREE.MeshPhysicalMaterial({ color: '#090d16', metalness: 0.92, roughness: 0.06, clearcoat: 1.0 });
    const ledWhite = new THREE.MeshBasicMaterial({ color: '#e0f2fe' });
    const ledRed = new THREE.MeshBasicMaterial({ color: '#ff1e42' });

    // Razor-Low Huracan STO Wedge Body + Orange Aero Accents!
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.48, 4.78), stoBlue);
    body.position.set(0, 0.56, 0);
    const frontSplitter = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.14, 0.72), stoOrange);
    frontSplitter.position.set(0, 0.34, 2.2);
    const sideSkirtL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 3.6), stoOrange);
    sideSkirtL.position.set(-1.18, 0.36, 0);
    const sideSkirtR = sideSkirtL.clone();
    sideSkirtR.position.x = 1.18;
    const cofangoHood = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.24, 1.72), stoBlue);
    cofangoHood.position.set(0, 0.72, 1.48);
    cofangoHood.rotation.x = 0.15;
    // Dual Cofango Front Hood Aero Louvers
    [-0.52, 0.52].forEach((vx) => {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.62), carbonMat);
      vent.position.set(vx, 0.85, 1.56);
      vent.rotation.x = 0.15;
      this.bodyGroup.add(vent);
    });

    // Sleek Cabin + Signature STO Roof Air Scoop & Central Dorsal Shark Fin!
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.48, 2.0), darkGlass);
    cabin.position.set(0, 1.04, 0.06);
    const roofScoop = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.95), stoOrange);
    roofScoop.position.set(0, 1.36, -0.35);
    const sharkFin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.46, 1.45), stoOrange);
    sharkFin.position.set(0, 1.24, -1.42);
    const rearDeck = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.2, 1.55), carbonMat);
    rearDeck.position.set(0, 0.9, -1.48);

    // Massive STO Carbon Swan-Neck Rear GT Wing w/ Orange Endplates!
    const gtWing = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.1, 0.48), carbonMat);
    gtWing.position.set(0, 1.36, -2.26);
    [-1.18, 1.18].forEach((ex) => {
      const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, 0.56), stoOrange);
      endplate.position.set(ex, 1.36, -2.26);
      this.bodyGroup.add(endplate);
    });
    [-0.62, 0.62].forEach((sx) => {
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.48, 0.22), carbonMat);
      pylon.position.set(sx, 1.1, -2.22);
      this.bodyGroup.add(pylon);
    });

    // Dual Center V10 Exhaust Pipes + Sharp Headlights/Taillights
    [-0.22, 0.22].forEach((ex) => {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.34, 10), carbonMat);
      pipe.rotation.x = Math.PI / 2;
      pipe.position.set(ex, 0.62, -2.42);
      this.bodyGroup.add(pipe);
    });
    [-0.82, 0.82].forEach((hx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.1, 0.08), ledWhite);
      hl.position.set(hx, 0.68, 2.41);
      const tl = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.11, 0.08), ledRed);
      tl.position.set(hx, 0.78, -2.41);
      this.bodyGroup.add(hl, tl);
    });

    this.bodyGroup.add(body, frontSplitter, sideSkirtL, sideSkirtR, cofangoHood, cabin, roofScoop, sharkFin, rearDeck, gtWing);
  }

  // ==================== 🏆🏎️ 24K GOLDEN LAMBORGHINI AVENTADOR SVJ (V12!) ====================
  _buildGoldenAventadorBody() {
    const goldMirror = new THREE.MeshPhysicalMaterial({
      color: '#ffd700',
      emissive: '#92400e',
      emissiveIntensity: 0.22,
      metalness: 0.96,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    });
    const carbonMat = new THREE.MeshPhysicalMaterial({ color: '#0b0f19', metalness: 0.65, roughness: 0.22, clearcoat: 0.85 });
    const darkGlass = new THREE.MeshPhysicalMaterial({ color: '#090d16', metalness: 0.94, roughness: 0.05, clearcoat: 1.0 });
    const v12Red = new THREE.MeshStandardMaterial({ color: '#dc2626', metalness: 0.6, roughness: 0.25 });
    const ledWhite = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const ledRed = new THREE.MeshBasicMaterial({ color: '#ff1e42' });

    // Wide, Ultra-Low Razor-Sharp Aventador V12 Wedge Body in Gleaming 24K Gold!
    const mainWedge = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.46, 5.08), goldMirror);
    mainWedge.position.set(0, 0.54, 0);
    const carbonBottom = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.14, 5.16), carbonMat);
    carbonBottom.position.set(0, 0.32, 0.02);
    const frontNose = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.24, 1.92), goldMirror);
    frontNose.position.set(0, 0.7, 1.62);
    frontNose.rotation.x = 0.15;

    // Iconic Aventador Hexagonal Front Intakes & Deep Side Scissor-Door Blades!
    [-0.78, 0.78].forEach((ix) => {
      const intake = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.24, 0.18), carbonMat);
      intake.position.set(ix, 0.48, 2.52);
      const sideScoop = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.42, 1.55), carbonMat);
      sideScoop.position.set(Math.sign(ix) * 1.18, 0.66, -0.78);
      this.bodyGroup.add(intake, sideScoop);
    });

    // Sleek Angular Fighter-Canopy Cockpit + Gold Roof Spine
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.45, 2.1), darkGlass);
    cabin.position.set(0, 1.0, 0.06);
    const goldRoof = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.1, 1.4), goldMirror);
    goldRoof.position.set(0, 1.24, -0.14);

    // Slatted V12 Rear Engine Bay Louvers + Glowing Crimson V12 Manifold!
    const engineBay = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.2, 1.75), carbonMat);
    engineBay.position.set(0, 0.88, -1.58);
    const v12Manifold = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.18, 1.15), v12Red);
    v12Manifold.position.set(0, 0.96, -1.52);
    for (let i = 0; i < 3; i++) {
      const louver = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.06, 0.16), goldMirror);
      louver.position.set(0, 1.04 - i * 0.04, -1.1 - i * 0.42);
      louver.rotation.x = 0.18;
      this.bodyGroup.add(louver);
    }

    // SVJ Carbon-and-Gold Active Rear Wing + Iconic Central Quad Exhaust!
    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.1, 0.48), goldMirror);
    wing.position.set(0, 1.28, -2.36);
    [-1.2, 1.2].forEach((ex) => {
      const ep = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.56), carbonMat);
      ep.position.set(ex, 1.28, -2.36);
      this.bodyGroup.add(ep);
    });
    [-0.68, 0.68].forEach((sx) => {
      const st = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.22), carbonMat);
      st.position.set(sx, 1.05, -2.3);
      this.bodyGroup.add(st);
    });
    const exhaustSurround = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.22, 0.18), carbonMat);
    exhaustSurround.position.set(0, 0.56, -2.56);

    // Signature Y-Shaped White DRLs & Triple-Arrow Red Taillights!
    [-0.88, 0.88].forEach((side) => {
      const sgn = Math.sign(side);
      const yMain = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 0.08), ledWhite);
      yMain.position.set(side, 0.66, 2.55);
      const yFork = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.08), ledWhite);
      yFork.position.set(side + sgn * 0.14, 0.73, 2.55);
      yFork.rotation.z = sgn * 0.6;
      const tailMain = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.11, 0.08), ledRed);
      tailMain.position.set(side, 0.76, -2.55);
      this.bodyGroup.add(yMain, yFork, tailMain);
    });

    this.bodyGroup.add(mainWedge, carbonBottom, frontNose, cabin, goldRoof, engineBay, v12Manifold, wing, exhaustSurround);
  }

  // ==================== 6b. REGULAR TESLA CYBERTRUCK (일반 사이버트럭!) ====================
  _buildCybertruckBody() {
    const steelMat = this.paintMat; // Authentic Brushed Stainless Steel!
    const darkTrim = new THREE.MeshStandardMaterial({ color: '#111827', metalness: 0.35, roughness: 0.72 });
    const whiteLedMat = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#e0f2fe', emissiveIntensity: 4.5 });
    const redLedMat = new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#ff1e42', emissiveIntensity: 3.8 });

    // Standard-Height Sleek Angular Stainless-Steel Cybertruck Lower Body (NOT lifted monster!)
    const lowerBody = this._registerDeformable(makeDeformableBox(2.2, 0.66, 5.1, 6, 3, 8, steelMat), 'center');
    lowerBody.position.set(0, 0.86, 0);
    this.bodyGroup.add(lowerBody);

    // Matte Black Lower Skid Rocker Panels & Trapezoidal Cybertruck Wheel Arches!
    const rocker = new THREE.Mesh(new THREE.BoxGeometry(2.24, 0.2, 4.9), darkTrim);
    rocker.position.set(0, 0.5, 0);
    this.bodyGroup.add(rocker);
    [-1, 1].forEach((side) => {
      [1.62, -1.58].forEach((wz) => {
        const arch = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.32, 1.28), darkTrim);
        arch.position.set(side * 1.12, 0.84, wz);
        this.bodyGroup.add(arch);
      });
    });

    // Iconic Sharp Triangular Stainless-Steel Wedge Roof Profile!
    const wedgeShape = new THREE.Shape();
    wedgeShape.moveTo(-2.55, 0.0);   // Rear tailgate top
    wedgeShape.lineTo(0.22, 0.88);   // Iconic Cybertruck roof peak!
    wedgeShape.lineTo(2.55, -0.04);  // Sloped front hood nose
    wedgeShape.lineTo(2.55, -0.2);
    wedgeShape.lineTo(-2.55, -0.2);
    wedgeShape.closePath();
    const wedgeGeo = new THREE.ExtrudeGeometry(wedgeShape, { depth: 2.04, bevelEnabled: false });
    wedgeGeo.translate(0, 0, -1.02);
    wedgeGeo.rotateY(-Math.PI / 2);
    const cyberRoof = new THREE.Mesh(wedgeGeo, steelMat);
    cyberRoof.position.set(0, 1.18, 0);
    cyberRoof.castShadow = true;
    this.bodyGroup.add(cyberRoof);

    // Armored Sloped Windshield, Side Glass Windows & Ribbed Vault Tonneau Bed Cover!
    const wind = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.07, 2.3), this.glassMat);
    wind.position.set(0, 1.62, 1.24);
    wind.rotation.x = 0.37;
    const bedCover = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.07, 2.42), darkTrim);
    bedCover.position.set(0, 1.56, -1.24);
    bedCover.rotation.x = -0.31;
    // Side window strips
    [-1, 1].forEach((side) => {
      const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 2.1), this.glassMat);
      sideGlass.position.set(side * 1.03, 1.46, 0.15);
      this.bodyGroup.add(sideGlass);
    });
    this.bodyGroup.add(wind, bedCover);

    // Signature Full-Width Cybertruck Front White LED Lightbar & Rear Red LED Tailbar!
    const frontLed = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.11, 0.14), whiteLedMat);
    frontLed.position.set(0, 1.1, 2.57);
    const rearLed = new THREE.Mesh(new THREE.BoxGeometry(2.16, 0.11, 0.14), redLedMat);
    rearLed.position.set(0, 1.14, -2.57);
    this.bodyGroup.add(frontLed, rearLed);

    // Angular Matte-Black Front & Rear Bumpers (Detachable!)
    const frontBumper = this._registerDeformable(makeDeformableBox(2.2, 0.34, 0.34, 5, 2, 2, darkTrim), 'front');
    frontBumper.position.set(0, 0.62, 2.62);
    this.bodyGroup.add(frontBumper);
    this._registerDetachable('frontBumper', '사이버트럭 앞범퍼', frontBumper);

    const rearBumper = this._registerDeformable(makeDeformableBox(2.2, 0.34, 0.32, 4, 2, 2, darkTrim), 'rear');
    rearBumper.position.set(0, 0.62, -2.6);
    this.bodyGroup.add(rearBumper);
    this._registerDetachable('rearBumper', '사이버트럭 뒷범퍼', rearBumper);

    this._addSideMirrors(1.14, 1.26, 0.92);
  }

  // ==================== 6c. 8x8 ARMORED PERSONNEL CARRIER (K808 8륜 장갑차!) ====================
  _buildArmoredApcBody() {
    const armorMat = this.paintMat;
    const darkArmor = new THREE.MeshStandardMaterial({ color: '#1f2937', metalness: 0.55, roughness: 0.5 });
    const gunSteel = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.78, roughness: 0.3 });
    const ledMat = new THREE.MeshStandardMaterial({ color: '#fef9c3', emissive: '#fde047', emissiveIntensity: 3.6 });

    // Heavy Sloped 8x8 Armored Hull (K808 White Tiger / Stryker APC!)
    const hull = this._registerDeformable(makeDeformableBox(2.55, 1.28, 6.2, 6, 3, 8, armorMat), 'center');
    hull.position.set(0, 1.38, 0);
    const noseGlacis = this._registerDeformable(makeDeformableBox(2.42, 0.85, 1.45, 4, 2, 3, armorMat), 'front');
    noseGlacis.position.set(0, 1.18, 3.35);
    noseGlacis.rotation.x = 0.36;
    const roofDeck = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.25, 5.4), armorMat);
    roofDeck.position.set(0, 2.08, -0.15);

    // Armored Bulletproof Periscope Visors & Tactical Headlights
    const visor = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.26, 0.16), this.glassMat);
    visor.position.set(0, 1.78, 3.05);
    [-0.92, 0.92].forEach((hx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.14), ledMat);
      hl.position.set(hx, 1.32, 3.92);
      this.bodyGroup.add(hl);
    });

    // Side Armor Reactive Plates & Rear Amphibious Twin Hydro-Jet Shrouds!
    [-1.34, 1.34].forEach((sx) => {
      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.68, 5.6), darkArmor);
      plate.position.set(sx, 1.46, 0);
      this.bodyGroup.add(plate);
    });
    [-0.62, 0.62].forEach((jx) => {
      const hydro = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.55, 10), darkArmor);
      hydro.rotation.x = Math.PI / 2;
      hydro.position.set(jx, 0.92, -3.28);
      this.bodyGroup.add(hydro);
    });

    // Rotating 30mm Unmanned Autocannon Turret (tracks steering just like Tank Turret!)
    const turret = new THREE.Group();
    turret.position.set(0, 2.28, 0.55);
    const tBody = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.62, 1.72), armorMat);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.09, 2.65, 10), gunSteel);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.08, 1.85);
    const optics = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.34), darkArmor);
    optics.position.set(0.42, 0.42, 0.45);
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 2.2, 6), darkArmor);
    antenna.position.set(-0.52, 1.2, -0.58);
    turret.add(tBody, barrel, optics, antenna);
    this.tankTurret = turret;

    this.bodyGroup.add(hull, noseGlacis, roofDeck, visor, turret);
  }

  // ==================== 7. BMW i8 HYBRID SUPERCAR ====================
  _buildBmwI8Body() {
    const iBlueMat = new THREE.MeshStandardMaterial({
      color: '#0ea5e9',
      emissive: '#0284c7',
      emissiveIntensity: 1.5,
      metalness: 0.7,
      roughness: 0.2,
    });
    const blackBelt = this.secondaryMat;

    // Wide Low Sculpted Hybrid Monocoque Chassis
    const chassis = this._registerDeformable(makeDeformableBox(2.04, 0.48, 4.65, 6, 2, 8, this.paintMat), 'center');
    chassis.position.set(0, 0.56, 0);
    this.bodyGroup.add(chassis);

    // Gloss-Black Center Hood "Black Belt" V-Stripe (Classic BMW i8 Signature!)
    const hood = this._registerDeformable(makeDeformableBox(1.88, 0.26, 1.55, 5, 2, 4, this.paintMat), 'front');
    hood.position.set(0, 0.86, 1.42);
    hood.rotation.x = 0.15;
    const blackBeltHood = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.08, 1.65), blackBelt);
    blackBeltHood.position.set(0, 0.99, 1.42);
    blackBeltHood.rotation.x = 0.15;
    this.bodyGroup.add(hood, blackBeltHood);
    this._registerDetachable('hood', 'i8 보닛', hood);

    // Sweeping Black-Glass Teardrop Cabin
    const cabin = this._registerDeformable(makeDeformableBox(1.54, 0.48, 2.0, 4, 2, 5, blackBelt), 'center');
    cabin.position.set(0, 1.12, -0.05);
    const wind = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.08, 1.25), this.glassMat);
    wind.position.set(0, 1.15, 0.85);
    wind.rotation.x = 0.48;
    this.bodyGroup.add(cabin, wind);

    // Iconic Floating Aerodynamic Flying-Buttress C-Pillar Side Blades + Glowing i-Blue Trim!
    [-1, 1].forEach((side) => {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.36, 2.05), this.paintMat);
      blade.position.set(side * 0.96, 0.96, -1.02);
      blade.rotation.x = -0.14;
      const blueSkirt = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 2.6), iBlueMat);
      blueSkirt.position.set(side * 1.05, 0.42, 0.0);
      const blueBlade = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, 1.5), iBlueMat);
      blueBlade.position.set(side * 1.06, 0.82, -0.95);
      this.bodyGroup.add(blade, blueSkirt, blueBlade);
    });

    // Signature BMW Glowing i-Blue Twin Kidney Grilles!
    [-0.32, 0.32].forEach((gx) => {
      const kidneyFrame = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.24, 0.12), iBlueMat);
      kidneyFrame.position.set(gx, 0.62, 2.38);
      const kidneyCore = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.15), this.darkTrimMat);
      kidneyCore.position.set(gx, 0.62, 2.4);
      this.bodyGroup.add(kidneyFrame, kidneyCore);
    });

    const frontBumper = this._registerDeformable(makeDeformableBox(2.06, 0.34, 0.42, 5, 2, 2, blackBelt), 'front');
    frontBumper.position.set(0, 0.42, 2.32);
    this.bodyGroup.add(frontBumper);
    this._registerDetachable('frontBumper', 'i8 프론트 범퍼', frontBumper);

    const rearBumper = this._registerDeformable(makeDeformableBox(2.08, 0.42, 0.45, 5, 2, 2, blackBelt), 'rear');
    rearBumper.position.set(0, 0.54, -2.3);
    const rearBlueBar = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 0.1), iBlueMat);
    rearBlueBar.position.set(0, 0.72, -2.52);
    this.bodyGroup.add(rearBumper, rearBlueBar);
    this._registerDetachable('rearBumper', 'i8 리어 디퓨저', rearBumper);
  }

  // ==================== 8. PORSCHE 911 CARRERA S (992) ====================
  _buildPorsche911Body() {
    const redLightBar = new THREE.MeshStandardMaterial({
      color: '#ef4444',
      emissive: '#ff1e42',
      emissiveIntensity: 3.8,
    });
    const frogEyeLed = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: '#fef9c3',
      emissiveIntensity: 4.0,
    });

    // Iconic Wide-Haunch 911 Carrera S Lower Body
    const chassis = this._registerDeformable(makeDeformableBox(1.98, 0.52, 4.52, 6, 2, 8, this.paintMat), 'center');
    chassis.position.set(0, 0.58, 0);
    this.bodyGroup.add(chassis);

    // Muscular Wide Rear 911 Haunches (Wider in the rear!)
    [-1, 1].forEach((side) => {
      const haunch = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.48, 1.85), this.paintMat);
      haunch.position.set(side * 0.96, 0.76, -1.1);
      const frontFender = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 1.35), this.paintMat);
      frontFender.position.set(side * 0.88, 0.84, 1.42);
      // Iconic Round Frog-Eye Porsche 911 Headlight Pods!
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.21, 0.28, 16), frogEyeLed);
      pod.rotation.x = Math.PI / 2 - 0.32;
      pod.position.set(side * 0.74, 0.88, 2.02);
      this.bodyGroup.add(haunch, frontFender, pod);
    });

    // Classic Sloped 911 Frunk Hood
    const hood = this._registerDeformable(makeDeformableBox(1.52, 0.24, 1.48, 4, 2, 4, this.paintMat), 'front');
    hood.position.set(0, 0.84, 1.42);
    hood.rotation.x = 0.16;
    this.bodyGroup.add(hood);
    this._registerDetachable('hood', '911 프론트 후드', hood);

    // Iconic Sloping Fastback Teardrop Greenhouse Roofline!
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.46, 1.55), this.paintMat);
    roof.position.set(0, 1.15, 0.05);
    const wind = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.08, 1.1), this.glassMat);
    wind.position.set(0, 1.14, 0.82);
    wind.rotation.x = 0.56;
    const fastbackGlass = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.1, 1.65), this.glassMat);
    fastbackGlass.position.set(0, 1.08, -1.12);
    fastbackGlass.rotation.x = -0.38;
    this.bodyGroup.add(roof, wind, fastbackGlass);

    // Active Deployable Carrera S Rear Ducktail Spoiler!
    const spoiler = new THREE.Group();
    spoiler.position.set(0, 0.94, -2.02);
    const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.09, 0.42), this.paintMat);
    spoiler.add(wingBlade);
    this.activeWingBlade = wingBlade;
    this.bodyGroup.add(spoiler);
    this._registerDetachable('spoiler', '911 액티브 스포일러', spoiler);

    // Signature 992 Full-Width Glowing Red LED Tail Light Bar + Quad Sport Exhausts!
    const lightBar = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.11, 0.12), redLightBar);
    lightBar.position.set(0, 0.82, -2.28);
    this.bodyGroup.add(lightBar);

    const frontBumper = this._registerDeformable(makeDeformableBox(1.96, 0.34, 0.38, 4, 2, 2, this.darkTrimMat), 'front');
    frontBumper.position.set(0, 0.42, 2.24);
    this.bodyGroup.add(frontBumper);
    this._registerDetachable('frontBumper', '911 프론트 범퍼', frontBumper);

    const rearBumper = this._registerDeformable(makeDeformableBox(2.04, 0.42, 0.4, 4, 2, 2, this.darkTrimMat), 'rear');
    rearBumper.position.set(0, 0.48, -2.24);
    this.bodyGroup.add(rearBumper);
    this._registerDetachable('rearBumper', '911 리어 범퍼', rearBumper);
  }

  // ==================== 9. SAHARA OFF-ROAD DUNE BUGGY ====================
  _buildOffroadBuggyBody() {
    const cageMat = this.paintMat; // Bright Desert Rally Orange tubular cage!
    const darkMat = this.darkTrimMat;
    const springMat = new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.4 });
    const ledMat = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#fef08a', emissiveIntensity: 4.5 });

    // Rugged Skid-Plate Desert Chassis Tub
    const tub = this._registerDeformable(makeDeformableBox(1.52, 0.42, 3.6, 5, 2, 6, darkMat), 'center');
    tub.position.set(0, 0.72, -0.05);
    this.bodyGroup.add(tub);

    // Sloped Desert Nose Cone & Hood Panel
    const nose = this._registerDeformable(makeDeformableBox(1.22, 0.34, 1.35, 4, 2, 4, cageMat), 'front');
    nose.position.set(0, 0.94, 1.35);
    nose.rotation.x = 0.22;
    this.bodyGroup.add(nose);
    this._registerDetachable('hood', '버기 노즈 패널', nose);

    // Open Tubular Desert Roll Cage!
    const barGeoV = new THREE.CylinderGeometry(0.065, 0.065, 1.12, 8);
    const barGeoL = new THREE.CylinderGeometry(0.065, 0.065, 2.15, 8);
    barGeoL.rotateX(Math.PI / 2);
    const barGeoW = new THREE.CylinderGeometry(0.065, 0.065, 1.36, 8);
    barGeoW.rotateZ(Math.PI / 2);

    [-0.66, 0.66].forEach((side) => {
      const aPillar = new THREE.Mesh(barGeoV, cageMat);
      aPillar.position.set(side, 1.35, 0.72);
      aPillar.rotation.x = -0.35;
      const bPillar = new THREE.Mesh(barGeoV, cageMat);
      bPillar.position.set(side, 1.38, -0.82);
      bPillar.rotation.x = 0.22;
      const topRail = new THREE.Mesh(barGeoL, cageMat);
      topRail.position.set(side, 1.82, -0.05);
      this.bodyGroup.add(aPillar, bPillar, topRail);
    });
    const roofFrontBar = new THREE.Mesh(barGeoW, cageMat);
    roofFrontBar.position.set(0, 1.82, 0.65);
    const roofRearBar = new THREE.Mesh(barGeoW, cageMat);
    roofRearBar.position.set(0, 1.82, -0.75);
    this.bodyGroup.add(roofFrontBar, roofRearBar);

    // 4 Roof-Mounted Off-Road LED Rally Floodlights!
    [-0.45, -0.15, 0.15, 0.45].forEach((lx) => {
      const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.18, 10), ledMat);
      pod.rotation.x = Math.PI / 2;
      pod.position.set(lx, 1.96, 0.72);
      this.bodyGroup.add(pod);
    });

    // Exposed Racing Bucket Seat inside Open Roll Cage!
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.85, 0.22), new THREE.MeshStandardMaterial({ color: '#ef4444' }));
    seat.position.set(0, 1.18, -0.32);
    seat.rotation.x = -0.18;
    this.bodyGroup.add(seat);

    // Exposed Rear Twin-Turbo V8 Dune Engine + Twin Chrome Exhaust Stacks!
    const engBlock = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 1.1), this.chromeMat);
    engBlock.position.set(0, 1.12, -1.45);
    this.bodyGroup.add(engBlock);

    // Wide Long-Travel Desert A-Arms (ZERO springs!)
    [
      [-1.12, 1.48],
      [1.12, 1.48],
      [-1.18, -1.48],
      [1.18, -1.48],
    ].forEach(([sx, sz]) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.1, 0.22), darkMat);
      arm.position.set(sx * 0.72, 0.65, sz);
      this.bodyGroup.add(arm);
    });

    // Front Tubular Desert Skid Bar
    const bullbar = this._registerDeformable(makeDeformableBox(1.65, 0.34, 0.34, 4, 2, 2, darkMat), 'front');
    bullbar.position.set(0, 0.78, 2.02);
    this.bodyGroup.add(bullbar);
    this._registerDetachable('frontBumper', '버기 프론트 가드', bullbar);
  }

  // ==================== 10. HYPERSPORT SUPERBIKE MOTORCYCLE ====================
  _buildSuperbikeBody() {
    const fairingMat = this.paintMat; // Gloss Racing Red/Custom Paint!
    const darkMat = this.darkTrimMat;
    const ledMat = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#38bdf8', emissiveIntensity: 3.8 });

    // Sleek Aerodynamic Superbike Fairing & Sculpted Fuel Tank
    const mainFairing = this._registerDeformable(makeDeformableBox(0.68, 0.64, 1.95, 4, 2, 6, fairingMat), 'center');
    mainFairing.position.set(0, 0.86, 0.12);
    const fuelTank = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.34, 0.92), fairingMat);
    fuelTank.position.set(0, 1.18, 0.18);
    fuelTank.rotation.x = 0.14;
    const noseCowling = this._registerDeformable(makeDeformableBox(0.58, 0.42, 0.78, 3, 2, 3, fairingMat), 'front');
    noseCowling.position.set(0, 1.02, 1.05);
    noseCowling.rotation.x = 0.36;
    this._registerDetachable('frontBumper', '프론트 카울', noseCowling);

    // Clear Tinted Racing Bubble Windscreen + Sharp Dual LED Eye Strip
    const windscreen = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.56), this.glassMat);
    windscreen.position.set(0, 1.32, 0.92);
    windscreen.rotation.x = 0.68;
    const ledEye = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.09, 0.12), ledMat);
    ledEye.position.set(0, 1.04, 1.44);

    // Swept Racing Seat & Sharp MotoGP Tail Section
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.72), darkMat);
    seat.position.set(0, 1.06, -0.58);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.24, 0.85), fairingMat);
    tail.position.set(0, 1.14, -1.08);
    tail.rotation.x = -0.26;

    // Inverted Gold Front Forks + Clip-On Handlebars + Rear Swingarm & Titanium Exhaust!
    const forkMat = new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.88, roughness: 0.2 });
    [-0.18, 0.18].forEach((fx) => {
      const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.05, 8), forkMat);
      fork.position.set(fx, 0.84, 1.12);
      fork.rotation.x = -0.34;
      this.bodyGroup.add(fork);
    });
    const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.92, 8), darkMat);
    handlebar.rotation.z = Math.PI / 2;
    handlebar.position.set(0, 1.24, 0.76);

    const muffler = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.095, 0.95, 10), this.chromeMat);
    muffler.rotation.x = Math.PI / 2 - 0.24;
    muffler.position.set(0.32, 0.62, -0.82);

    this.bodyGroup.add(mainFairing, fuelTank, noseCowling, windscreen, ledEye, seat, tail, handlebar, muffler);
  }

  // ==================== 11. OFF-ROAD MOTOCROSS DIRTBIKE ====================
  _buildOffroadDirtbikeBody() {
    const mxMat = this.paintMat; // Bright Neon Motocross Lime/Custom Paint!
    const darkMat = this.darkTrimMat;
    const goldFork = new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.85, roughness: 0.22 });
    const whitePlate = new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.4 });

    // Slim Tall Motocross Frame & Exposed Engine Block
    const engine = this._registerDeformable(makeDeformableBox(0.44, 0.56, 1.15, 3, 2, 4, this.chromeMat), 'center');
    engine.position.set(0, 0.82, 0.0);
    const frameBody = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.34, 1.55), mxMat);
    frameBody.position.set(0, 1.22, -0.05);

    // Iconic High-Clearance Motocross Front Beak Fender & Number Plate!
    const highFender = this._registerDeformable(makeDeformableBox(0.28, 0.08, 0.88, 3, 2, 3, mxMat), 'front');
    highFender.position.set(0, 1.22, 1.28);
    highFender.rotation.x = -0.14;
    this._registerDetachable('frontBumper', '오프로드 흙받이', highFender);

    const numPlate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.1), whitePlate);
    numPlate.position.set(0, 1.48, 0.95);
    numPlate.rotation.x = 0.24;

    // Long Flat Motocross Dirt Seat & High Swept Rear Tail Fender
    const dirtSeat = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 1.12), darkMat);
    dirtSeat.position.set(0, 1.38, -0.35);
    const rearFender = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.86), mxMat);
    rearFender.position.set(0, 1.38, -1.18);
    rearFender.rotation.x = -0.22;

    // Extra-Long-Travel Motocross Inverted Front Forks + Wide Crossbar Handlebars!
    [-0.17, 0.17].forEach((fx) => {
      const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.28, 8), goldFork);
      fork.position.set(fx, 0.98, 1.08);
      fork.rotation.x = -0.32;
      this.bodyGroup.add(fork);
    });
    const wideBar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.18, 8), darkMat);
    wideBar.rotation.z = Math.PI / 2;
    wideBar.position.set(0, 1.62, 0.82);

    // High-Mount Off-Road Exhaust Silencer!
    const dirtPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.95, 10), this.chromeMat);
    dirtPipe.rotation.x = Math.PI / 2 - 0.18;
    dirtPipe.position.set(0.28, 1.14, -0.78);

    this.bodyGroup.add(engine, frameBody, highFender, numPlate, dirtSeat, rearFender, wideBar, dirtPipe);
  }

  // ==================== 5. LUXURY 3D SUPER YACHT ([M] KEY SUMMON!) ====================
  _buildLuxuryYachtBody() {
    const hullWhite = this.paintMat; // Gleaming white fiberglass clearcoat!
    const navyStripe = new THREE.MeshPhysicalMaterial({ color: '#0c4a6e', metalness: 0.65, roughness: 0.2, clearcoat: 0.9 });
    const goldTrim = new THREE.MeshStandardMaterial({ color: '#facc15', metalness: 0.88, roughness: 0.2 });
    const teakWood = new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.78 });

    // Main Wide Sculpted Super Yacht Hull
    const hullMain = this._registerDeformable(makeDeformableBox(2.85, 1.05, 6.2, 6, 3, 8, hullWhite), 'center');
    hullMain.position.set(0, 0.56, -0.35);
    this.bodyGroup.add(hullMain);

    // Pointed Deep-V Luxury Yacht Bow (detachable front prow!)
    const bowGroup = new THREE.Group();
    bowGroup.position.set(0, 0.62, 3.85);
    const bowCone = new THREE.Mesh(new THREE.ConeGeometry(1.62, 3.2, 4), hullWhite);
    bowCone.rotation.x = Math.PI / 2;
    bowCone.rotation.y = Math.PI / 4;
    bowCone.scale.set(1.24, 0.72, 1.0);
    const bowDeck = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.08, 1.9), teakWood);
    bowDeck.position.set(0, 0.52, -0.55);
    bowGroup.add(bowCone, bowDeck);
    this.bodyGroup.add(bowGroup);
    this._registerDetachable('frontBumper', '요트 선수(뱃머리)', bowGroup);

    // Navy & Gold Racing Waterline Stripes down both sides of the hull
    const stripeNavy = new THREE.Mesh(new THREE.BoxGeometry(2.92, 0.26, 6.1), navyStripe);
    stripeNavy.position.set(0, 0.44, -0.35);
    const stripeGold = new THREE.Mesh(new THREE.BoxGeometry(2.94, 0.08, 6.1), goldTrim);
    stripeGold.position.set(0, 0.64, -0.35);
    this.bodyGroup.add(stripeNavy, stripeGold);

    // Warm Teakwood Rear Swim Platform & Stern Lounge Deck
    const sternDeck = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.24, 1.75), teakWood);
    sternDeck.position.set(0, 0.48, -3.7);
    this.bodyGroup.add(sternDeck);
    this._registerDetachable('rearBumper', '후면 수영 데크', sternDeck);

    // Sleek Lower Bridge Cabin with Wraparound Tinted Glass
    const cabin = this._registerDeformable(makeDeformableBox(2.26, 0.92, 3.55, 4, 2, 5, this.glassMat), 'cabin');
    cabin.position.set(0, 1.48, -0.35);
    const cabinRoof = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.16, 3.65), hullWhite);
    cabinRoof.position.set(0, 1.98, -0.45);
    this.bodyGroup.add(cabin, cabinRoof);

    // Upper Flybridge Sundeck + Captain's Lounge + Sweeping Radar Arch!
    const flyLounge = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.42, 1.85), hullWhite);
    flyLounge.position.set(0, 2.24, -0.65);
    const flyWindscreen = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.34, 0.14), this.glassMat);
    flyWindscreen.position.set(0, 2.48, 0.24);
    flyWindscreen.rotation.x = -0.35;

    // Iconic Sweeping Yacht Radar Arch + Satcom Dome!
    const archL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.15, 0.45), hullWhite);
    archL.position.set(-0.98, 2.52, -1.35);
    archL.rotation.x = -0.25;
    const archR = archL.clone();
    archR.position.x = 0.98;
    const archTop = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.16, 0.45), hullWhite);
    archTop.position.set(0, 3.06, -1.48);
    const satDome = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), hullWhite);
    satDome.position.set(0, 3.32, -1.48);
    this.bodyGroup.add(flyLounge, flyWindscreen, archL, archR, archTop, satDome);
    this._registerDetachable('spoiler', '요트 레이더 아치', archTop);

    // Chrome Bow Safety Handrails + Red/Green Maritime Navigation Lights
    [-1, 1].forEach((side) => {
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.8, 6), this.chromeMat);
      rail.rotation.x = Math.PI / 2;
      rail.position.set(side * 1.25, 1.24, 1.6);
      const navLight = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 8, 8),
        new THREE.MeshBasicMaterial({ color: side < 0 ? '#ef4444' : '#22c55e' })
      );
      navLight.position.set(side * 1.2, 1.65, 1.35);
      this.bodyGroup.add(rail, navLight);
    });

    this.crackedWindshield = new THREE.Mesh(
      new THREE.PlaneGeometry(0.01, 0.01),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
    );
    this.bodyGroup.add(this.crackedWindshield);
  }

  // ==================== 4. HEAVY 3D MAIN BATTLE TANK (K2 / ABRAMS!) ====================
  _buildBattleTankBody() {
    const armorMat = this.paintMat; // Olive drab (or player's chosen camo paint!)
    const trackMat = new THREE.MeshStandardMaterial({ color: '#181b20', roughness: 0.92, metalness: 0.3 });
    const gunMetal = new THREE.MeshStandardMaterial({ color: '#272c35', metalness: 0.78, roughness: 0.35 });
    const darkArmor = new THREE.MeshStandardMaterial({ color: '#2b3324', roughness: 0.8 });

    // Massive Heavy Armored Hull Chassis
    const hull = this._registerDeformable(makeDeformableBox(2.55, 0.85, 5.1, 6, 3, 8, armorMat), 'center');
    hull.position.set(0, 0.85, 0);
    this.bodyGroup.add(hull);

    // Sloped Glacis Front Armor Plate (detachable heavy bumper shield!)
    const frontArmor = this._registerDeformable(makeDeformableBox(2.58, 0.56, 0.9, 5, 2, 3, armorMat), 'front');
    frontArmor.position.set(0, 0.78, 2.75);
    frontArmor.rotation.x = 0.35;
    this.bodyGroup.add(frontArmor);
    this._registerDetachable('frontBumper', '전면 복합장갑판', frontArmor);

    // Rear Engine Exhaust Louvers & Armor Grille
    const rearArmor = this._registerDeformable(makeDeformableBox(2.52, 0.74, 0.55, 5, 2, 2, darkArmor), 'rear');
    rearArmor.position.set(0, 0.86, -2.7);
    this.bodyGroup.add(rearArmor);
    this._registerDetachable('rearBumper', '후면 엔진 장갑', rearArmor);

    // Wide Heavy Caterpillar Treads + Side Reactive Armor Skirts!
    [-1, 1].forEach((side) => {
      const tread = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.82, 5.45), trackMat);
      tread.position.set(side * 1.48, 0.44, 0);
      tread.castShadow = true;

      const skirt = this._registerDeformable(
        makeDeformableBox(0.18, 0.52, 5.3, 2, 2, 8, armorMat),
        side < 0 ? 'left' : 'right'
      );
      skirt.position.set(side * 1.84, 0.72, 0);

      // 6 Armored Road Wheels per side visible under treads!
      const rwGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.72, 12);
      rwGeo.rotateZ(Math.PI / 2);
      for (let w = -2.1; w <= 2.15; w += 0.84) {
        const rw = new THREE.Mesh(rwGeo, gunMetal);
        rw.position.set(side * 1.48, 0.35, w);
        this.bodyGroup.add(rw);
      }

      this.bodyGroup.add(tread, skirt);
    });

    // ROTATING HEAVY ARMORED TURRET + LONG 120mm TANK CANNON BARREL!
    const turretGroup = new THREE.Group();
    turretGroup.position.set(0, 1.38, -0.15);
    this.tankTurret = turretGroup;

    const turretBody = this._registerDeformable(makeDeformableBox(2.15, 0.68, 2.75, 5, 3, 5, armorMat), 'cabin');
    turretBody.position.set(0, 0.34, 0);

    // Angled Turret Front Cheek Armor
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.62, 0.7), armorMat);
    cheek.position.set(0, 0.32, 1.48);

    // Commander Cupola Hatch & Glowing Thermal Periscope Optics!
    const cupola = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.28, 12), darkArmor);
    cupola.position.set(-0.48, 0.76, -0.35);
    const optics = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.24, 0.32),
      new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0ea5e9', emissiveIntensity: 1.5 })
    );
    optics.position.set(0.54, 0.78, 0.62);

    // Whip Radio Antenna
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 2.4, 6), gunMetal);
    antenna.position.set(-0.78, 1.85, -1.05);

    // ICONIC 120MM SMOOTHBORE TANK CANNON BARREL + BORE EVACUATOR + MUZZLE BRAKE!
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 4.6, 12), gunMetal);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.38, 3.6);
    barrel.castShadow = true;

    const evacuator = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.85, 12), darkArmor);
    evacuator.rotation.x = Math.PI / 2;
    evacuator.position.set(0, 0.38, 3.2);

    const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.42), gunMetal);
    muzzle.position.set(0, 0.38, 5.85);

    turretGroup.add(turretBody, cheek, cupola, optics, antenna, barrel, evacuator, muzzle);
    this.bodyGroup.add(turretGroup);
    this._registerDetachable('hood', '포탑 상부 해치', cupola);

    // Dummy cracked windshield hidden inside optics so damage code stays seamless
    this.crackedWindshield = new THREE.Mesh(
      new THREE.PlaneGeometry(0.01, 0.01),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0 })
    );
    this.bodyGroup.add(this.crackedWindshield);
  }

  // ==================== 1. BUGATTI CHIRON ====================
  _buildChironBody() {
    const underFrame = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.2, 4.5), this.darkTrimMat);
    underFrame.position.set(0, 0.32, 0);
    this.bodyGroup.add(underFrame);

    // Exposed Mid-Rear W16 Engine Bay
    const w16Group = new THREE.Group();
    w16Group.position.set(0, 0.84, -1.15);
    const w16Block = new THREE.Mesh(
      new THREE.BoxGeometry(1.12, 0.34, 1.38),
      new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.85, roughness: 0.28 })
    );
    const centerSpineIntake = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.22, 1.32),
      new THREE.MeshStandardMaterial({ color: '#0ea5e9', emissive: '#0284c7', emissiveIntensity: 0.65 })
    );
    centerSpineIntake.position.set(0, 0.22, 0);
    w16Group.add(w16Block, centerSpineIntake);
    this.bodyGroup.add(w16Group);

    const frontTub = this._registerDeformable(makeDeformableBox(2.14, 0.48, 2.05, 6, 3, 7, this.paintMat), 'front');
    frontTub.position.set(0, 0.62, 0.95);
    const rearTub = this._registerDeformable(makeDeformableBox(2.24, 0.56, 2.05, 6, 3, 7, this.secondaryMat), 'rear');
    rearTub.position.set(0, 0.68, -0.96);
    const leftSide = this._registerDeformable(makeDeformableBox(0.22, 0.48, 3.85, 3, 3, 10, this.secondaryMat), 'left');
    leftSide.position.set(-1.12, 0.64, -0.04);
    const rightSide = this._registerDeformable(makeDeformableBox(0.22, 0.48, 3.85, 3, 3, 10, this.secondaryMat), 'right');
    rightSide.position.set(1.12, 0.64, -0.04);
    this.bodyGroup.add(frontTub, rearTub, leftSide, rightSide);

    // Signature Chiron Chrome C-Line Arches
    [-1, 1].forEach((side) => {
      const cPts = [
        new THREE.Vector3(side * 1.15, 0.44, -0.95),
        new THREE.Vector3(side * 1.19, 0.46, 0.42),
        new THREE.Vector3(side * 1.12, 0.84, 0.56),
        new THREE.Vector3(side * 0.96, 1.24, 0.25),
        new THREE.Vector3(side * 0.88, 1.32, -0.58),
        new THREE.Vector3(side * 1.06, 1.04, -1.25),
      ];
      const cLine = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cPts), 20, 0.045, 7, false), this.chromeMat);
      this.bodyGroup.add(cLine);
    });

    const hood = this._registerDeformable(makeDeformableBox(1.82, 0.14, 1.54, 6, 2, 6, this.paintMat), 'front');
    hood.position.set(0, 0.89, 1.34);
    hood.rotation.x = 0.11;
    const hoodSpine = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 1.52), this.chromeMat);
    hoodSpine.position.set(0, 0.08, 0);
    hood.add(hoodSpine);
    this.bodyGroup.add(hood);
    this._registerDetachable('hood', '프론트 본넷', hood);

    const frontBumper = this._registerDeformable(makeDeformableBox(2.18, 0.46, 0.56, 7, 3, 3, this.paintMat), 'front');
    frontBumper.position.set(0, 0.49, 2.15);
    const horseshoeOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.26, 0.12, 16), this.chromeMat);
    horseshoeOuter.rotation.x = Math.PI / 2;
    horseshoeOuter.scale.set(1.0, 1.0, 1.28);
    horseshoeOuter.position.set(0, -0.02, 0.26);
    const horseshoeInner = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.22, 0.135, 16), this.darkTrimMat);
    horseshoeInner.rotation.x = Math.PI / 2;
    horseshoeInner.scale.set(1.0, 1.0, 1.24);
    horseshoeInner.position.set(0, -0.02, 0.265);
    const badge = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.065, 0.04, 12),
      new THREE.MeshStandardMaterial({ color: '#dc2626', emissive: '#991b1b', emissiveIntensity: 0.4 })
    );
    badge.rotation.x = Math.PI / 2;
    badge.position.set(0, 0.24, 0.32);
    const splitter = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.06, 0.44), this.carbonMat);
    splitter.position.set(0, -0.23, 0.14);
    frontBumper.add(horseshoeOuter, horseshoeInner, badge, splitter);
    this.bodyGroup.add(frontBumper);
    this._registerDetachable('frontBumper', '호스슈 앞 범퍼', frontBumper);

    const rearBumper = this._registerDeformable(makeDeformableBox(2.26, 0.56, 0.5, 7, 3, 3, this.secondaryMat), 'rear');
    rearBumper.position.set(0, 0.56, -2.14);
    const diffuser = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.22, 0.22), this.carbonMat);
    diffuser.position.set(0, -0.19, -0.2);
    rearBumper.add(diffuser);
    this.bodyGroup.add(rearBumper);
    this._registerDetachable('rearBumper', '리어 디퓨저 범퍼', rearBumper);

    const cabin = this._registerDeformable(makeDeformableBox(1.58, 0.46, 1.72, 4, 3, 5, this.glassMat), 'cabin');
    cabin.position.set(0, 1.12, 0.05);
    const roof = this._registerDeformable(makeDeformableBox(1.5, 0.09, 1.25, 4, 2, 4, this.paintMat), 'cabin');
    roof.position.set(0, 1.37, -0.02);
    const dorsalFin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 2.35), this.chromeMat);
    dorsalFin.position.set(0, 0.06, -0.58);
    roof.add(dorsalFin);
    this.bodyGroup.add(cabin, roof);

    this._addWindshield(1.52, 0.88, 1.12, 0.96, -Math.PI * 0.35);

    // Active Rear Aero Wing
    const spoilerGroup = new THREE.Group();
    spoilerGroup.position.set(0, 1.04, -2.08);
    const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.07, 0.44), this.paintMat);
    wingBlade.position.set(0, 0.22, -0.02);
    this.activeWingBlade = wingBlade;
    const strutL = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.28, 0.16), this.chromeMat);
    strutL.position.set(-0.54, 0.08, 0);
    const strutR = strutL.clone();
    strutR.position.x = 0.54;
    spoilerGroup.add(wingBlade, strutL, strutR);
    this.bodyGroup.add(spoilerGroup);
    this._registerDetachable('spoiler', '액티브 리어 윙', spoilerGroup);

    this._addSideMirrors(1.1, 0.98, 0.62);
  }

  // ==================== 2b. 💎👑 ROLLS-ROYCE PHANTOM VIII (롤스로이스 팬텀 — Two-Tone, Pantheon Grille, Spirit of Ecstasy & Starlight Roof!) ====================
  _buildRollsRoycePhantomBody() {
    const silverTwoTone = new THREE.MeshPhysicalMaterial({
      color: '#dce2ec',
      metalness: 0.72,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: '#facc15',
      emissive: '#a16207',
      emissiveIntensity: 0.25,
      metalness: 0.96,
      roughness: 0.14,
    });
    const creamLeather = new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.6 });
    const grilleGlowMat = new THREE.MeshBasicMaterial({ color: '#e0f2fe', transparent: true, opacity: 0.38 });
    const starLedMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const rubyTailMat = new THREE.MeshStandardMaterial({
      color: '#be123c',
      emissive: '#ff0028',
      emissiveIntensity: 1.1,
      roughness: 0.18,
    });
    if (this.customBrakeMats) this.customBrakeMats.push(rubyTailMat);

    // Long Flagship Limousine Underbody Frame (5.55m wheelbase chassis!)
    const underFrame = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.24, 5.45), this.darkTrimMat);
    underFrame.position.set(0, 0.38, 0);
    this.bodyGroup.add(underFrame);

    // 6.75L Twin-Turbo V12 Engine Block hidden beneath the long stately hood
    const v12 = new THREE.Mesh(
      new THREE.BoxGeometry(1.06, 0.44, 1.48),
      new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.85, roughness: 0.25 })
    );
    v12.position.set(0, 0.72, 1.65);
    this.bodyGroup.add(v12);

    // Regal Long Slab-Sided Phantom Body (Midnight Black lower paint + Chrome sills + Hand-Painted Gold Coachline!)
    const mainBody = this._registerDeformable(makeDeformableBox(2.18, 0.76, 4.95, 6, 4, 10, this.paintMat), 'center');
    mainBody.position.set(0, 0.84, 0);
    mainBody.castShadow = true;
    const leftSide = this._registerDeformable(makeDeformableBox(0.18, 0.7, 4.88, 3, 3, 10, this.paintMat), 'left');
    leftSide.position.set(-1.12, 0.84, 0);
    const rightSide = this._registerDeformable(makeDeformableBox(0.18, 0.7, 4.88, 3, 3, 10, this.paintMat), 'right');
    rightSide.position.set(1.12, 0.84, 0);
    this.bodyGroup.add(mainBody, leftSide, rightSide);

    // Lower Chrome Rocker Trim, Hand-Painted Gold Coachline Pinstripe & Center-Meeting Coach ("Suicide") Door Handles!
    [-1, 1].forEach((side) => {
      const sill = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 4.4), this.chromeMat);
      sill.position.set(side * 1.22, 0.5, 0);
      const coachLine = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.035, 4.65), goldMat);
      coachLine.position.set(side * 1.22, 1.12, 0.02);
      // Iconic Phantom Rear-Hinged Coach Door Handles meeting right at the B-pillar!
      const handleF = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.24), this.chromeMat);
      handleF.position.set(side * 1.23, 1.04, 0.02);
      const handleR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.24), this.chromeMat);
      handleR.position.set(side * 1.23, 1.04, -0.34);
      const bPillarTrim = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.62, 0.14), this.chromeMat);
      bPillarTrim.position.set(side * 1.08, 1.54, -0.16);
      this.bodyGroup.add(sill, coachLine, handleF, handleR, bPillarTrim);
    });

    // Majestic Long Two-Tone Brushed Satin-Silver Hood (Flat Regal Phantom Nose!)
    const hood = this._registerDeformable(makeDeformableBox(1.94, 0.18, 2.08, 6, 2, 6, silverTwoTone), 'front');
    hood.position.set(0, 1.24, 1.66);
    hood.rotation.x = 0.02;
    this.bodyGroup.add(hood);
    this._registerDetachable('hood', '롤스로이스 투톤 본넷', hood);

    // Monumental Upright Front Fascia + ILLUMINATED CHROME PANTHEON GRILLE + GOLDEN SPIRIT OF ECSTASY!
    const frontBumper = this._registerDeformable(makeDeformableBox(2.24, 0.78, 0.52, 7, 3, 3, this.paintMat), 'front');
    frontBumper.position.set(0, 0.82, 2.62);
    const grilleFrameT = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.1, 0.16), this.chromeMat);
    grilleFrameT.position.set(0, 0.44, 0.24);
    const grilleFrameB = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.08, 0.16), this.chromeMat);
    grilleFrameB.position.set(0, -0.34, 0.24);
    const grilleFrameL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.82, 0.16), this.chromeMat);
    grilleFrameL.position.set(-0.49, 0.05, 0.24);
    const grilleFrameR = grilleFrameL.clone();
    grilleFrameR.position.x = 0.49;
    const grilleBack = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.74, 0.06), this.darkTrimMat);
    grilleBack.position.set(0, 0.05, 0.2);
    const grilleGlow = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.07), grilleGlowMat);
    grilleGlow.position.set(0, 0.05, 0.22);
    frontBumper.add(grilleFrameT, grilleFrameB, grilleFrameL, grilleFrameR, grilleBack, grilleGlow);
    // 11 Gleaming Vertical Chrome Pantheon Temple Grille Vanes!
    for (let v = -5; v <= 5; v++) {
      const vane = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.72, 0.14), this.chromeMat);
      vane.position.set(v * 0.082, 0.05, 0.26);
      frontBumper.add(vane);
    }
    // Lower Wide Chrome Intake Trim & RR Badge
    const lowerIntakeTrim = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.06, 0.12), this.chromeMat);
    lowerIntakeTrim.position.set(0, -0.34, 0.25);
    const rrBadge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.06), this.chromeMat);
    rrBadge.position.set(0, 0.36, 0.32);
    frontBumper.add(lowerIntakeTrim, rrBadge);

    // 🗽✨ SCULPTED 3D GOLDEN SPIRIT OF ECSTASY ("환희의 여신상") HOOD ORNAMENT!
    const spiritGroup = new THREE.Group();
    spiritGroup.position.set(0, 0.52, 0.24);
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.06, 12), this.chromeMat);
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.16, 8), goldMat);
    torso.position.set(0, 0.1, 0.02);
    torso.rotation.x = 0.22;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), goldMat);
    head.position.set(0, 0.2, 0.045);
    [-1, 1].forEach((ws) => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.13, 0.2), goldMat);
      wing.position.set(ws * 0.045, 0.14, -0.06);
      wing.rotation.y = ws * 0.28;
      wing.rotation.x = 0.3;
      spiritGroup.add(wing);
    });
    spiritGroup.add(plinth, torso, head);
    frontBumper.add(spiritGroup);

    this.bodyGroup.add(frontBumper);
    this._registerDetachable('frontBumper', '팬텀 판테온 그릴 범퍼', frontBumper);

    // Stately Executive Cabin Greenhouse + Brushed Satin-Silver Two-Tone Roof + Thick Privacy C-Pillars!
    const cabinGlass = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.64, 2.38), this.glassMat);
    cabinGlass.position.set(0, 1.54, -0.32);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.12, 2.32), silverTwoTone);
    roof.position.set(0, 1.88, -0.34);
    roof.castShadow = true;
    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.64, 0.1), this.glassMat);
    windshield.position.set(0, 1.52, 0.88);
    windshield.rotation.x = -0.34;
    const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.58, 0.1), this.glassMat);
    rearGlass.position.set(0, 1.52, -1.52);
    rearGlass.rotation.x = 0.36;
    // Signature Thick Privacy C-Pillars + Satin-Silver A-Pillars + Chrome Window Surround!
    [-1, 1].forEach((side) => {
      const aPillar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.68, 0.12), silverTwoTone);
      aPillar.position.set(side * 0.94, 1.54, 0.84);
      aPillar.rotation.x = -0.34;
      const cPillar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.64, 0.56), this.paintMat);
      cPillar.position.set(side * 0.94, 1.54, -1.26);
      const winChrome = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 2.34), this.chromeMat);
      winChrome.position.set(side * 1.0, 1.24, -0.32);
      this.bodyGroup.add(aPillar, cPillar, winChrome);
    });
    // Cream Leather Executive Seats + ✨ TWINKLING STARLIGHT HEADLINER CEILING inside the Cabin!
    [-0.44, 0.44].forEach((sx) => {
      const seatF = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.48, 0.48), creamLeather);
      seatF.position.set(sx, 1.24, 0.25);
      const seatR = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.52, 0.52), creamLeather);
      seatR.position.set(sx, 1.26, -0.82);
      this.bodyGroup.add(seatF, seatR);
    });
    for (let sx = -0.7; sx <= 0.71; sx += 0.35) {
      for (let sz = -1.2; sz <= 0.45; sz += 0.4) {
        const star = new THREE.Mesh(new THREE.SphereGeometry(0.022, 4, 4), starLedMat);
        star.position.set(sx + ((Math.round(sz * 10) % 2) * 0.08), 1.8, sz);
        this.bodyGroup.add(star);
      }
    }
    this.bodyGroup.add(cabinGlass, roof, windshield, rearGlass);

    // Sweeping Luxury Fastback Rear Trunk Deck + Chrome-Framed Ruby Jewel Vertical Taillights!
    const trunk = this._registerDeformable(makeDeformableBox(2.02, 0.24, 1.24, 5, 2, 4, this.paintMat), 'rear');
    trunk.position.set(0, 1.22, -2.12);
    trunk.rotation.x = -0.05;
    const rearBumper = this._registerDeformable(makeDeformableBox(2.22, 0.72, 0.46, 7, 3, 3, this.paintMat), 'rear');
    rearBumper.position.set(0, 0.8, -2.62);
    const rearChromeBar = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.06, 0.08), this.chromeMat);
    rearChromeBar.position.set(0, -0.26, -0.22);
    rearBumper.add(rearChromeBar);
    [-0.86, 0.86].forEach((tx) => {
      const tlFrame = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.1), this.chromeMat);
      tlFrame.position.set(tx, 0.14, -0.22);
      const tlJewel = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.12), rubyTailMat);
      tlJewel.position.set(tx, 0.14, -0.23);
      rearBumper.add(tlFrame, tlJewel);
    });
    this.bodyGroup.add(trunk, rearBumper);
    this._registerDetachable('rearBumper', '팬텀 리어 범퍼', rearBumper);

    this._addSideMirrors(1.18, 1.18, 0.78);
  }

  // ==================== 2. BENTLEY CONTINENTAL GT ====================
  _buildBentleyBody() {
    // Regal, long-hood British Luxury Grand Tourer Silhouette!
    const underFrame = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.22, 4.75), this.darkTrimMat);
    underFrame.position.set(0, 0.36, 0);
    this.bodyGroup.add(underFrame);

    // Front W12 Engine Block hidden under long hood
    const w12 = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.4, 1.2),
      new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.8, roughness: 0.3 })
    );
    w12.position.set(0, 0.68, 1.45);
    this.bodyGroup.add(w12);

    const mainBody = this._registerDeformable(makeDeformableBox(2.14, 0.62, 4.15, 6, 4, 10, this.paintMat), 'center');
    mainBody.position.set(0, 0.72, 0);
    const leftSide = this._registerDeformable(makeDeformableBox(0.2, 0.56, 4.1, 3, 3, 10, this.paintMat), 'left');
    leftSide.position.set(-1.08, 0.72, 0);
    const rightSide = this._registerDeformable(makeDeformableBox(0.2, 0.56, 4.1, 3, 3, 10, this.paintMat), 'right');
    rightSide.position.set(1.08, 0.72, 0);

    // Chrome side body beltline trim
    const trimL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 3.6), this.chromeMat);
    trimL.position.set(-1.19, 0.54, 0);
    const trimR = trimL.clone();
    trimR.position.x = 1.19;
    this.bodyGroup.add(mainBody, leftSide, rightSide, trimL, trimR);

    // Long sculpted Bentley Hood + Iconic Chrome "Flying B" Winged Hood Ornament!
    const hood = this._registerDeformable(makeDeformableBox(1.86, 0.16, 1.78, 6, 2, 6, this.paintMat), 'front');
    hood.position.set(0, 1.06, 1.38);
    hood.rotation.x = 0.05;
    const flyingBBase = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.18), this.chromeMat);
    flyingBBase.position.set(0, 0.12, 0.78);
    const flyingBWings = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.12), this.chromeMat);
    flyingBWings.position.set(0, 0.16, 0.76);
    hood.add(flyingBBase, flyingBWings);
    this.bodyGroup.add(hood);
    this._registerDetachable('hood', '벤틀리 롱 본넷', hood);

    // ICONIC BENTLEY LARGE CHROME MATRIX MESH GRILLE FRONT BUMPER!
    const frontBumper = this._registerDeformable(makeDeformableBox(2.18, 0.58, 0.54, 7, 3, 3, this.paintMat), 'front');
    frontBumper.position.set(0, 0.62, 2.3);
    const matrixFrame = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.44, 0.12), this.chromeMat);
    matrixFrame.position.set(0, 0.02, 0.25);
    const matrixMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.96, 0.36, 0.135),
      new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.9, roughness: 0.28 })
    );
    matrixMesh.position.set(0, 0.02, 0.255);
    const lowerChrome = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.07, 0.1), this.chromeMat);
    lowerChrome.position.set(0, -0.22, 0.26);
    frontBumper.add(matrixFrame, matrixMesh, lowerChrome);
    this.bodyGroup.add(frontBumper);
    this._registerDetachable('frontBumper', '벤틀리 크롬 그릴 범퍼', frontBumper);

    // Elegant Bentley Rear Bumper with Chrome Trim
    const rearBumper = this._registerDeformable(makeDeformableBox(2.18, 0.58, 0.52, 7, 3, 3, this.paintMat), 'rear');
    rearBumper.position.set(0, 0.62, -2.3);
    const rearChrome = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.07, 0.1), this.chromeMat);
    rearChrome.position.set(0, -0.15, -0.25);
    rearBumper.add(rearChrome);
    this.bodyGroup.add(rearBumper);
    this._registerDetachable('rearBumper', '벤틀리 리어 범퍼', rearBumper);

    // Grand Tourer Fastback Cabin & Plush Roof
    const cabin = this._registerDeformable(makeDeformableBox(1.74, 0.54, 2.02, 4, 3, 5, this.glassMat), 'cabin');
    cabin.position.set(0, 1.24, -0.32);
    const roof = this._registerDeformable(makeDeformableBox(1.66, 0.1, 1.5, 4, 2, 4, this.paintMat), 'cabin');
    roof.position.set(0, 1.53, -0.34);
    this.bodyGroup.add(cabin, roof);

    this._addWindshield(1.66, 0.86, 1.26, 0.72, -Math.PI * 0.28);

    // Subtle Luxury Lip Spoiler
    const lip = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.09, 0.24), this.carbonMat);
    lip.position.set(0, 1.04, -2.28);
    this.bodyGroup.add(lip);
    this._registerDetachable('spoiler', '리어 립 스포일러', lip);

    this._addSideMirrors(1.12, 1.1, 0.54);
  }

  // ==================== 3. TESLA ROADSTER (FLYING SPACEX EDITION!) ====================
  _buildTeslaRoadsterBody() {
    // Ultra-sleek futuristic aerodynamic electric hypercar wedge!
    const underFrame = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.18, 4.42), this.darkTrimMat);
    underFrame.position.set(0, 0.32, 0);
    this.bodyGroup.add(underFrame);

    // Glowing Futuristic Electric Battery Pack Core under chassis
    const batteryCore = new THREE.Mesh(
      new THREE.BoxGeometry(1.3, 0.14, 2.2),
      new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0ea5e9', emissiveIntensity: 1.4 })
    );
    batteryCore.position.set(0, 0.34, 0);
    this.bodyGroup.add(batteryCore);

    const mainBody = this._registerDeformable(makeDeformableBox(2.08, 0.46, 3.8, 6, 3, 10, this.paintMat), 'center');
    mainBody.position.set(0, 0.58, -0.02);
    const leftSide = this._registerDeformable(makeDeformableBox(0.2, 0.44, 3.82, 3, 3, 10, this.paintMat), 'left');
    leftSide.position.set(-1.05, 0.58, -0.02);
    const rightSide = this._registerDeformable(makeDeformableBox(0.2, 0.44, 3.82, 3, 3, 10, this.paintMat), 'right');
    rightSide.position.set(1.05, 0.58, -0.02);
    this.bodyGroup.add(mainBody, leftSide, rightSide);

    // Smooth Grille-less Sloped Roadster Frunk Hood
    const hood = this._registerDeformable(makeDeformableBox(1.86, 0.12, 1.62, 6, 2, 6, this.paintMat), 'front');
    hood.position.set(0, 0.84, 1.28);
    hood.rotation.x = 0.13;
    // Iconic silver Tesla "T" nose emblem
    const tBar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.05), this.chromeMat);
    tBar.position.set(0, 0.07, 0.72);
    const tStem = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.18), this.chromeMat);
    tStem.position.set(0, 0.07, 0.64);
    hood.add(tBar, tStem);
    this.bodyGroup.add(hood);
    this._registerDetachable('hood', '로드스터 프렁크', hood);

    // Razor-sharp aerodynamic front splitter bumper (no grille!)
    const frontBumper = this._registerDeformable(makeDeformableBox(2.1, 0.4, 0.56, 7, 3, 3, this.paintMat), 'front');
    frontBumper.position.set(0, 0.46, 2.08);
    const splitter = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.06, 0.45), this.carbonMat);
    splitter.position.set(0, -0.2, 0.16);
    frontBumper.add(splitter);
    this.bodyGroup.add(frontBumper);
    this._registerDetachable('frontBumper', '에어로 앞 범퍼', frontBumper);

    const rearBumper = this._registerDeformable(makeDeformableBox(2.12, 0.52, 0.48, 7, 3, 3, this.paintMat), 'rear');
    rearBumper.position.set(0, 0.56, -2.06);
    const diffuser = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.24, 0.24), this.carbonMat);
    diffuser.position.set(0, -0.18, -0.2);
    rearBumper.add(diffuser);
    this.bodyGroup.add(rearBumper);
    this._registerDetachable('rearBumper', '스페이스X 디퓨저 범퍼', rearBumper);

    // Sleek Panoramic Glass Targa Bubble Canopy!
    const cabin = this._registerDeformable(makeDeformableBox(1.56, 0.44, 1.88, 4, 3, 5, this.glassMat), 'cabin');
    cabin.position.set(0, 1.06, -0.05);
    const targaArch = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.12, 0.22), this.paintMat);
    targaArch.position.set(0, 1.28, -0.68);
    this.bodyGroup.add(cabin, targaArch);

    this._addWindshield(1.52, 0.9, 1.05, 0.94, -Math.PI * 0.36);

    // DEPLOYABLE SPACEX FLIGHT WINGS (smoothly slide out from sides when flying!)
    const wingMat = new THREE.MeshPhysicalMaterial({
      color: '#1e293b',
      metalness: 0.7,
      roughness: 0.22,
      clearcoat: 0.8,
    });
    const wingEdgeMat = new THREE.MeshBasicMaterial({ color: '#38bdf8' });
    [-1, 1].forEach((side) => {
      const wg = new THREE.Group();
      wg.position.set(side * 0.65, 0.52, -0.25);
      const blade = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.08, 1.15), wingMat);
      blade.position.x = side * 0.9;
      const tipLight = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 1.16), wingEdgeMat);
      tipLight.position.x = side * 1.82;
      wg.add(blade, tipLight);
      wg.scale.x = 0.01; // Retracted cleanly while driving on road!
      this.bodyGroup.add(wg);
      this.flightWings.push({ group: wg, side });
    });

    // 4 VERTICAL SPACEX COLD-GAS HOVER THRUSTER PLUMES UNDERNEATH CAR!
    const thrusterGeo = new THREE.ConeGeometry(0.24, 1.65, 10, 1, true);
    thrusterGeo.translate(0, -0.82, 0);
    const thrusterMat = new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    [
      [-0.92, 0.28, 1.25],
      [0.92, 0.28, 1.25],
      [-0.92, 0.28, -1.25],
      [0.92, 0.28, -1.25],
    ].forEach(([tx, ty, tz]) => {
      const jet = new THREE.Mesh(thrusterGeo, thrusterMat);
      jet.position.set(tx, ty, tz);
      jet.visible = false;
      this.bodyGroup.add(jet);
      this.hoverThrusters.push(jet);
    });

    // Active Rear Aero Wing
    const spoilerGroup = new THREE.Group();
    spoilerGroup.position.set(0, 0.96, -2.02);
    const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.07, 0.36), this.carbonMat);
    wingBlade.position.set(0, 0.18, 0);
    this.activeWingBlade = wingBlade;
    spoilerGroup.add(wingBlade);
    this.bodyGroup.add(spoilerGroup);
    this._registerDetachable('spoiler', '에어로 리어 윙', spoilerGroup);

    this._addSideMirrors(1.06, 0.92, 0.62);
  }

  _addWindshield(w, h, y, z, rotX) {
    const windshield = new THREE.Mesh(new THREE.PlaneGeometry(w, h), this.glassMat);
    windshield.position.set(0, y, z);
    windshield.rotation.x = rotX;
    this.bodyGroup.add(windshield);

    this.crackedWindshield = new THREE.Mesh(
      new THREE.PlaneGeometry(w + 0.01, h + 0.01),
      new THREE.MeshBasicMaterial({
        map: this.crackTex,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    this.crackedWindshield.position.set(0, y + 0.01, z + 0.015);
    this.crackedWindshield.rotation.x = rotX;
    this.bodyGroup.add(this.crackedWindshield);

    // 3D Animated Windshield Wipers mounted along the bottom windshield edge ([K] toggle!)
    this.wipers = [];
    this.wiperPhase = 0;
    const wiperMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.5, metalness: 0.4 });
    [-0.36, 0.36].forEach((wx) => {
      const pivot = new THREE.Group();
      pivot.position.set(wx, y - 0.14, z + 0.22);
      pivot.rotation.x = rotX;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.56, 0.03), wiperMat);
      blade.position.set(0, 0.26, 0.02);
      pivot.add(blade);
      this.bodyGroup.add(pivot);
      this.wipers.push(pivot);
    });
  }

  toggleWipers() {
    this.wipersOn = !this.wipersOn;
    return this.wipersOn;
  }

  _addSideMirrors(x, y, z) {
    const mirrorL = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, 0.2), this.paintMat);
    mirrorL.position.set(-x, y, z);
    this.bodyGroup.add(mirrorL);
    this._registerDetachable('mirrorL', '좌측 사이드미러', mirrorL);

    const mirrorR = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, 0.2), this.paintMat);
    mirrorR.position.set(x, y, z);
    this.bodyGroup.add(mirrorR);
    this._registerDetachable('mirrorR', '우측 사이드미러', mirrorR);
  }

  _buildWheels() {
    if (this.carType === 'railcar' && this.railCarWheels && this.railCarWheels.length > 0) {
      this.wheels = this.railCarWheels;
      return;
    }
    if (this.carType === 'onewheelcube' && this.hiddenOneWheelPivot && this.hiddenOneWheelSpin) {
      // Single larger normal-car-style wheel locked straight (front: false -> rolls forward/backward, NEVER turns left/right!)
      this.wheels = [
        {
          pivot: this.hiddenOneWheelPivot,
          spinGroup: this.hiddenOneWheelSpin,
          front: false,
          localPos: new THREE.Vector3(0, 0.87, 0),
        },
      ];
      return;
    }
    this.tireMat = null;
    // Tracked / Hull / Skids vehicles have no road tires (virtual contact points for particles/wake)
    if (
      this.carType === 'tank' ||
      this.carType === 'yacht' ||
      this.carType === 'excavator' ||
      this.carType === 'towercrane' ||
      this.carType === 'drone' ||
      this.carType === 'hovercar' ||
      this.carType === 'trackedbus' ||
      this.carType === 'militarycube' ||
      this.carType === 'railcube' ||
      this.carType === 'railsynth' ||
      this.carType === 'railsynthpure' ||
      this.carType === 'policeplane'
    ) {
      const xOff = this.carType === 'yacht' ? 1.2 : 1.48;
      const zOff = this.carType === 'yacht' ? 2.6 : 1.8;
      this.wheels = [
        { pivot: new THREE.Group(), spinGroup: new THREE.Group(), front: true, localPos: new THREE.Vector3(-xOff, 0.02, zOff) },
        { pivot: new THREE.Group(), spinGroup: new THREE.Group(), front: true, localPos: new THREE.Vector3(xOff, 0.02, zOff) },
        { pivot: new THREE.Group(), spinGroup: new THREE.Group(), front: false, localPos: new THREE.Vector3(-xOff, 0.02, -zOff) },
        { pivot: new THREE.Group(), spinGroup: new THREE.Group(), front: false, localPos: new THREE.Vector3(xOff, 0.02, -zOff) },
      ];
      return;
    }

    const isMegaWheel = this.carType === 'megamonster';
    const isMonster =
      this.carType === 'cybermonster' ||
      isMegaWheel ||
      this.carType === 'monsterbus' ||
      this.carType === 'customcube' ||
      this.carType === 'rectmonster' ||
      this.carType === 'rainbowtruck';
    const isMonsterBus = this.carType === 'monsterbus' || this.carType === 'customcube';
    const isApc = this.carType === 'apc';
    const isCityBus = this.carType === 'citybus';
    const isHauler = this.carType === 'hauler';
    const isDump = this.carType === 'dumptruck';
    const isDragRacer = this.carType === 'dragracer';
    const isF1 = this.carType === 'f1car';
    const isBuggy = this.carType === 'buggy';
    const isCybertruck = this.carType === 'cybertruck';
    const isRailCube = this.carType === 'railcube';
    const isPickup = this.carType === 'pickup' || this.carType === 'jeep' || isCybertruck || isRailCube;
    const isKart = this.carType === 'gokart';
    const isIndoorQuad = this.carType === 'indoorquad' || this.carType === 'airportcart';
    const isBike =
      this.carType === 'motorcycle' ||
      this.carType === 'dirtbike' ||
      this.carType === 'policebike' ||
      this.carType === 'yamaha' ||
      this.carType === 'monsterbike';

    const tireRadius = isMegaWheel
      ? 5.9 // EXACT 5x the current monster truck wheel radius (1.18 * 5 = 5.9m -> 11.8m TALL TIRES!)
      : isMonster || this.carType === 'monsterbike'
        ? 1.18
        : isDump
          ? 0.66
          : isDragRacer
            ? 1.08 // MASSIVE 4x4 BIG WHEELS on the Pink & Blue V12 Drag Racer!
          : isF1
            ? 0.44 // Wide open-wheel F1 Pirelli racing slicks!
          : isCityBus || isApc || isHauler || isRailCube
            ? 0.62
            : isBuggy || isPickup
              ? 0.54
            : isKart || isIndoorQuad
              ? 0.25
              : this.carType === 'dirtbike'
                ? 0.46
                : this.carType === 'motorcycle' || this.carType === 'yamaha'
                  ? 0.4
                  : 0.4;
    const tireWidth = isMegaWheel
      ? 3.2 // Colossal wide 5x monster treads!
      : this.carType === 'monsterbike'
        ? 0.78 // Chunky Giant Monster Bike Tires!
      : isMonster
        ? 0.94
        : isDragRacer
          ? 0.88 // Giant wide 4x4 drag-strip monster slicks!
        : isF1
          ? 0.48 // Fat F1 soft-compound slick tires!
        : isDump
          ? 0.54
          : isBuggy || isPickup || isApc || isHauler
            ? 0.46
            : isKart || isIndoorQuad
              ? 0.24
              : this.carType === 'dirtbike'
                ? 0.22
                : this.carType === 'motorcycle' || this.carType === 'yamaha'
                  ? 0.28
                  : 0.36;

    const tireGeo = new THREE.CylinderGeometry(tireRadius, tireRadius, tireWidth, 22);
    tireGeo.rotateZ(Math.PI / 2);
    const tireMat = new THREE.MeshStandardMaterial({ color: '#111317', roughness: 0.9 });
    this.tireMat = tireMat;

    const rimRadius = tireRadius * 0.66;
    const rimGeo = new THREE.CylinderGeometry(rimRadius, rimRadius, tireWidth + 0.02, 16);
    rimGeo.rotateZ(Math.PI / 2);
    const rimMat = new THREE.MeshStandardMaterial({
      color: this.carType === 'lawnmower' ? '#fef9c3' : this.carType === 'tractor' ? '#facc15' : this.carType === 'synthcreative' ? '#06b6d4' : this.carType === 'synthwave' ? '#84cc16' : this.carType === 'rectmonster' ? '#2563eb' : isMonster ? '#f97316' : this.carType === 'yamaha' ? '#0047ab' : this.carType === 'tesla' ? '#1e293b' : '#e2e8f0',
      metalness: 0.9,
      roughness: 0.18,
    });

    const spokeGeo = new THREE.BoxGeometry(tireWidth + 0.035, rimRadius * 1.75, 0.06);
    const caliperColor = this.carType === 'bugatti' || this.carType === 'bmwi8' ? '#0077ff' : '#ef4444';
    const caliperMat = new THREE.MeshStandardMaterial({
      color: caliperColor,
      emissive: '#ff4500',
      emissiveIntensity: 0.05,
    });

    let configs;
    if (isBike) {
      const zF = this.carType === 'monsterbike' ? 1.84 : this.carType === 'dirtbike' ? 1.24 : 1.16;
      const zR = this.carType === 'monsterbike' ? -1.84 : this.carType === 'dirtbike' ? -1.16 : -1.08;
      // 2 real centerline wheels (plus 2 virtual rear contacts for drift particle parity)
      configs = [
        { x: 0, y: tireRadius, z: zF, front: true },
        { x: 0, y: tireRadius, z: zR, front: false },
      ];
    } else if (isApc) {
      // 🛡️ 8x8 Armored Personnel Carrier (4 Axles, 8 Heavy Military Tires!)
      const xPos = 1.38;
      configs = [
        { x: -xPos, y: tireRadius, z: 2.25, front: true },
        { x: xPos, y: tireRadius, z: 2.25, front: true },
        { x: -xPos, y: tireRadius, z: 0.78, front: true },
        { x: xPos, y: tireRadius, z: 0.78, front: true },
        { x: -xPos, y: tireRadius, z: -0.78, front: false },
        { x: xPos, y: tireRadius, z: -0.78, front: false },
        { x: -xPos, y: tireRadius, z: -2.25, front: false },
        { x: xPos, y: tireRadius, z: -2.25, front: false },
      ];
    } else if (isHauler) {
      // 🚛 10 HEAVY SEMI-TRUCK + LOWBOY TRAILER WHEELS!
      const xPos = 1.48;
      configs = [
        { x: -xPos, y: tireRadius, z: 5.55, front: true },
        { x: xPos, y: tireRadius, z: 5.55, front: true },
        { x: -xPos, y: tireRadius, z: 2.85, front: false },
        { x: xPos, y: tireRadius, z: 2.85, front: false },
        { x: -xPos, y: tireRadius, z: -2.4, front: false },
        { x: xPos, y: tireRadius, z: -2.4, front: false },
        { x: -xPos, y: tireRadius, z: -4.2, front: false },
        { x: xPos, y: tireRadius, z: -4.2, front: false },
        { x: -xPos, y: tireRadius, z: -5.9, front: false },
        { x: xPos, y: tireRadius, z: -5.9, front: false },
      ];
    } else if (this.carType === 'solarcar' || this.carType === 'flatsolar') {
      // ☀️🔋 6 NORMAL CAR WHEELS across 3 axles (2 Front + 2 Middle + 2 Rear!)
      const xPos = this.carType === 'flatsolar' ? 1.18 : 1.24;
      configs = [
        { x: -xPos, y: tireRadius, z: 2.15, front: true },
        { x: xPos, y: tireRadius, z: 2.15, front: true },
        { x: -xPos, y: tireRadius, z: 0.0, front: false },
        { x: xPos, y: tireRadius, z: 0.0, front: false },
        { x: -xPos, y: tireRadius, z: -2.15, front: false },
        { x: xPos, y: tireRadius, z: -2.15, front: false },
      ];
    } else if (this.carType === 'lawnmower') {
      // 🌿 Riding Lawnmower Wheels: 2 Small Front Turf Tires + 2 Wider Rear Turf Tires!
      configs = [
        { x: -0.62, y: 0.3, z: 0.92, front: true, r: 0.3, w: 0.24 },
        { x: 0.62, y: 0.3, z: 0.92, front: true, r: 0.3, w: 0.24 },
        { x: -0.74, y: 0.44, z: -0.66, front: false, r: 0.44, w: 0.36 },
        { x: 0.74, y: 0.44, z: -0.66, front: false, r: 0.44, w: 0.36 },
      ];
    } else if (this.carType === 'tractor') {
      // 🚜 Authentic Heavy Farm Tractor Wheels: 2 SMALLER Front Steerable Tires + 2 MASSIVE Rear Lug Tires!
      configs = [
        { x: -1.04, y: 0.56, z: 1.72, front: true, r: 0.56, w: 0.42 },
        { x: 1.04, y: 0.56, z: 1.72, front: true, r: 0.56, w: 0.42 },
        { x: -1.32, y: 1.05, z: -1.18, front: false, r: 1.05, w: 0.68 },
        { x: 1.32, y: 1.05, z: -1.18, front: false, r: 1.05, w: 0.68 },
      ];
    } else if (this.carType === 'synthwave' || this.carType === 'synthcreative') {
      // 🤖⚡ Synthwave BattleBot & Creative Flipper-Hammer: 4 Chunky Exposed 4WD Combat Wheels!
      configs = [
        { x: -1.48, y: 0.56, z: 1.24, front: true, r: 0.56, w: 0.46 },
        { x: 1.48, y: 0.56, z: 1.24, front: true, r: 0.56, w: 0.46 },
        { x: -1.48, y: 0.56, z: -1.24, front: false, r: 0.56, w: 0.46 },
        { x: 1.48, y: 0.56, z: -1.24, front: false, r: 0.56, w: 0.46 },
      ];
    } else if (isMonsterBus) {
      // 🚌 8 MASSIVE 80" MONSTER TIRES across 4 axles (4 left + 4 right = 8 GIANT WHEELS!)
      const xPos = 1.84;
      configs = [
        { x: -xPos, y: tireRadius, z: 3.15, front: true },
        { x: xPos, y: tireRadius, z: 3.15, front: true },
        { x: -xPos, y: tireRadius, z: 1.05, front: true },
        { x: xPos, y: tireRadius, z: 1.05, front: true },
        { x: -xPos, y: tireRadius, z: -1.05, front: false },
        { x: xPos, y: tireRadius, z: -1.05, front: false },
        { x: -xPos, y: tireRadius, z: -3.15, front: false },
        { x: xPos, y: tireRadius, z: -3.15, front: false },
      ];
    } else {
      const zFront = isMegaWheel ? 6.6 : isMonster ? 1.88 : this.carType === 'thrustssc' ? 2.85 : (this.carType === 'rectcar' || this.carType === 'rainbowmonster' || this.carType === 'treasurevan') ? 1.56 : isCityBus ? 2.55 : isDragRacer ? 2.48 : isF1 ? 1.95 : isDump ? 2.05 : isPickup ? 1.72 : isBuggy ? 1.54 : isIndoorQuad ? 0.62 : isKart ? 0.88 : this.carType === 'rollsroyce' ? 1.72 : this.carType === 'bentley' ? 1.54 : 1.42;
      const zRear = isMegaWheel ? -6.6 : isMonster ? -1.88 : this.carType === 'thrustssc' ? -3.65 : (this.carType === 'rectcar' || this.carType === 'rainbowmonster' || this.carType === 'treasurevan') ? -1.56 : isCityBus ? -2.45 : isDragRacer ? -2.28 : isF1 ? -1.68 : isDump ? -1.65 : isPickup ? -1.68 : isBuggy ? -1.52 : isIndoorQuad ? -0.62 : isKart ? -0.84 : this.carType === 'rollsroyce' ? -1.68 : this.carType === 'bentley' ? -1.52 : -1.4;
      const xPos = isMegaWheel ? 5.8 : isMonster ? 1.76 : this.carType === 'thrustssc' ? 1.78 : (this.carType === 'rectcar' || this.carType === 'rainbowmonster') ? 1.14 : this.carType === 'treasurevan' ? 1.12 : isDragRacer ? 1.72 : isF1 ? 1.24 : isCityBus ? 1.28 : isDump ? 1.45 : isPickup ? 1.24 : isBuggy ? 1.24 : isIndoorQuad ? 0.58 : isKart ? 0.82 : this.carType === 'rollsroyce' ? 1.14 : this.carType === 'tesla' ? 1.08 : 1.12;
      configs = [
        { x: -xPos, y: tireRadius, z: zFront, front: true },
        { x: xPos, y: tireRadius, z: zFront, front: true },
        { x: -xPos, y: tireRadius, z: zRear, front: false },
        { x: xPos, y: tireRadius, z: zRear, front: false },
      ];
    }

    configs.forEach((cfg) => {
      const pivot = new THREE.Group();
      pivot.position.set(cfg.x, cfg.y, cfg.z);

      const spinGroup = new THREE.Group();
      const wRadius = cfg.r || tireRadius;
      const wWidth = cfg.w || tireWidth;
      const wRimR = wRadius * 0.66;
      const curTireGeo = cfg.r ? (() => { const g = new THREE.CylinderGeometry(wRadius, wRadius, wWidth, 22); g.rotateZ(Math.PI / 2); return g; })() : tireGeo;
      const curRimGeo = cfg.r ? (() => { const g = new THREE.CylinderGeometry(wRimR, wRimR, wWidth + 0.02, 16); g.rotateZ(Math.PI / 2); return g; })() : rimGeo;
      const curSpokeGeo = cfg.r ? new THREE.BoxGeometry(wWidth + 0.035, wRimR * 1.75, 0.06) : spokeGeo;
      const tire = new THREE.Mesh(curTireGeo, tireMat);
      tire.castShadow = true;
      const rim = new THREE.Mesh(curRimGeo, rimMat);

      if (this.carType === 'rectmonster' || this.carType === 'rectcar' || this.carType === 'rainbowmonster' || this.carType === 'rainbowtruck' || this.carType === 'cybertruck') {
        // 📐 Real Tesla Cybertruck 7-Spoke Angular Geometric Matte-Black Aero Wheel Cover!
        const sideSign = cfg.x >= 0 ? 1 : -1;
        const coverX = sideSign * (tireWidth * 0.5 + 0.025);
        const aeroMat = new THREE.MeshStandardMaterial({ color: '#14171f', metalness: 0.42, roughness: 0.52 });
        const ribMat = new THREE.MeshStandardMaterial({ color: '#242936', metalness: 0.58, roughness: 0.38 });
        const hubMat = new THREE.MeshStandardMaterial({ color: '#334155', metalness: 0.72, roughness: 0.28 });

        const aeroPlateGeo = new THREE.CylinderGeometry(rimRadius * 1.18, rimRadius * 1.18, 0.075, 7);
        aeroPlateGeo.rotateZ(Math.PI / 2);
        const aeroPlate = new THREE.Mesh(aeroPlateGeo, aeroMat);
        aeroPlate.position.x = coverX;

        const hubCapGeo = new THREE.CylinderGeometry(rimRadius * 0.34, rimRadius * 0.42, 0.11, 7);
        hubCapGeo.rotateZ(Math.PI / 2);
        const hubCap = new THREE.Mesh(hubCapGeo, hubMat);
        hubCap.position.x = coverX + sideSign * 0.02;

        spinGroup.add(tire, rim, aeroPlate, hubCap);
        for (let k = 0; k < 7; k++) {
          const ang = (k / 7) * Math.PI * 2;
          const ribLen = tireRadius * 0.96 - rimRadius * 0.28;
          const rib = new THREE.Mesh(new THREE.BoxGeometry(0.085, ribLen, tireRadius * 0.14), ribMat);
          const midR = rimRadius * 0.28 + ribLen * 0.5;
          rib.position.set(coverX + sideSign * 0.022, Math.cos(ang) * midR, Math.sin(ang) * midR);
          rib.rotation.x = ang;
          // Crisp dark angular wedge lug extending slightly onto the outer tire sidewall!
          const lug = new THREE.Mesh(new THREE.BoxGeometry(0.09, tireRadius * 0.2, tireRadius * 0.22), aeroMat);
          const lugR = tireRadius * 0.88;
          lug.position.set(coverX + sideSign * 0.015, Math.cos(ang) * lugR, Math.sin(ang) * lugR);
          lug.rotation.x = ang;
          spinGroup.add(rib, lug);
        }
      } else {
        for (let k = 0; k < 5; k++) {
          const spoke = new THREE.Mesh(curSpokeGeo, rimMat);
          spoke.rotation.x = (k * Math.PI) / 5;
          spinGroup.add(spoke);
        }
        spinGroup.add(tire, rim);
      }
      pivot.add(spinGroup);

      if (!isBike) {
        const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.16), caliperMat.clone());
        caliper.position.set(cfg.x > 0 ? -0.05 : 0.05, 0.04, -0.14);
        pivot.add(caliper);
        this.brakeCalipers.push(caliper.material);
      }

      if (this.carType === 'monsterbike') {
        if (!this.monsterBikeWheelTiltGroup) {
          this.monsterBikeWheelTiltGroup = new THREE.Group();
          this.root.add(this.monsterBikeWheelTiltGroup);
        }
        this.monsterBikeWheelTiltGroup.add(pivot);
      } else {
        this.root.add(pivot);
      }
      this.wheels.push({
        pivot,
        spinGroup,
        front: cfg.front,
        tireRadius,
        tireWidth,
        localPos: new THREE.Vector3(cfg.x, 0.02, cfg.z),
      });
      if (cfg.front) this.frontWheelPivots.push(pivot);
    });
  }

  _buildCommonLightsAndExhaust() {
    this.hlLeftMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      emissive: '#e0f2fe',
      emissiveIntensity: 3.8,
    });
    this.hlRightMat = this.hlLeftMat.clone();

    const isBike =
      this.carType === 'motorcycle' ||
      this.carType === 'dirtbike' ||
      this.carType === 'policebike' ||
      this.carType === 'yamaha' ||
      this.carType === 'monsterbike';
    const hasCustomFrontLights =
      isBike ||
      this.carType === 'passengercar' ||
      this.carType === 'cybermonster' ||
      this.carType === 'megamonster' ||
      this.carType === 'customcube' ||
      this.carType === 'militarycube' ||
      this.carType === 'onewheelcube' ||
      this.carType === 'rectmonster' ||
      this.carType === 'rectcar' ||
      this.carType === 'monsterbike' ||
      this.carType === 'rainbowmonster' ||
      this.carType === 'rainbowtruck' ||
      this.carType === 'treasurevan' ||
      this.carType === 'thrustssc' ||
      this.carType === 'solarcar' ||
      this.carType === 'flatsolar' ||
      this.carType === 'synthwave' ||
      this.carType === 'railsynth' ||
      this.carType === 'railsynthpure' ||
      this.carType === 'synthcreative' ||
      this.carType === 'tractor' ||
      this.carType === 'lawnmower' ||
      this.carType === 'railcar' ||
      this.carType === 'cybertruck' ||
      this.carType === 'monsterbus' ||
      this.carType === 'trackedbus' ||
      this.carType === 'citybus' ||
      this.carType === 'jeep' ||
      this.carType === 'dragracer' ||
      this.carType === 'f1car' ||
      this.carType === 'porsche911' ||
      this.carType === 'buggy' ||
      this.carType === 'drone' ||
      this.carType === 'hovercar' ||
      this.carType === 'excavator' ||
      this.carType === 'towercrane' ||
      this.carType === 'dumptruck' ||
      this.carType === 'pickup' ||
      this.carType === 'gokart' ||
      this.carType === 'indoorquad' ||
      this.carType === 'airportcart' ||
      this.carType === 'yacht' ||
      this.carType === 'tank' ||
      this.carType === 'apc';

    if (this.carType === 'rollsroyce') {
      // Signature Rolls-Royce Phantom Rectangular Laser Headlights with Crisp White DRL Frames!
      [-1, 1].forEach((side) => {
        const mat = side < 0 ? this.hlLeftMat : this.hlRightMat;
        const housing = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.19, 0.1), this.darkTrimMat);
        housing.position.set(side * 0.82, 0.94, 2.86);
        const drlRing = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.15, 0.08), mat);
        drlRing.position.set(0, 0, 0.03);
        housing.add(drlRing);
        this.bodyGroup.add(housing);
      });
    } else if (this.carType === 'bentley') {
      // Iconic Bentley Quad Round Crystal Headlights!
      const hlGeoBig = new THREE.CylinderGeometry(0.15, 0.15, 0.08, 16);
      hlGeoBig.rotateX(Math.PI / 2);
      const hlGeoSmall = new THREE.CylinderGeometry(0.1, 0.1, 0.08, 14);
      hlGeoSmall.rotateX(Math.PI / 2);
      [-1, 1].forEach((side) => {
        const mat = side < 0 ? this.hlLeftMat : this.hlRightMat;
        const big = new THREE.Mesh(hlGeoBig, mat);
        big.position.set(side * 0.72, 0.78, 2.54);
        const small = new THREE.Mesh(hlGeoSmall, mat);
        small.position.set(side * 0.96, 0.78, 2.5);
        this.bodyGroup.add(big, small);
      });
    } else if (this.carType === 'tesla' || this.carType === 'bmwi8' || this.carType === 'customjet') {
      // Razor-sharp Futuristic Slanted LED Headlights!
      [-1, 1].forEach((side) => {
        const mat = side < 0 ? this.hlLeftMat : this.hlRightMat;
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.075, 0.12), mat);
        blade.position.set(side * 0.72, 0.68, 2.3);
        blade.rotation.z = -side * 0.14;
        this.bodyGroup.add(blade);
      });
    } else if (!hasCustomFrontLights) {
      // Bugatti Chiron Quad-Eye LEDs
      [-1, 1].forEach((side) => {
        const housing = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.14, 0.14), this.darkTrimMat);
        housing.position.set(side * 0.74, 0.71, 2.34);
        this.bodyGroup.add(housing);
        const mat = side < 0 ? this.hlLeftMat : this.hlRightMat;
        for (let q = 0; q < 4; q++) {
          const led = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.075, 0.06), mat);
          led.position.set(-0.2 + q * 0.135, 0, 0.06);
          housing.add(led);
        }
      });
    }

    this.headlightSpot = new THREE.SpotLight('#e0f2fe', 38, 82, Math.PI * 0.28, 0.62, 1.25);
    this.headlightSpot.position.set(0, 0.88, 2.2);
    const hlTarget = new THREE.Object3D();
    hlTarget.position.set(0, 0.1, 24);
    this.bodyGroup.add(this.headlightSpot, hlTarget);
    this.headlightSpot.target = hlTarget;

    // Taillights & Dedicated Bright Red [Space] Brake Lights + High-Mount 3rd Brake Strip!
    this.taillightMat = new THREE.MeshStandardMaterial({
      color: '#b91c1c',
      emissive: '#ff0022',
      emissiveIntensity: 1.0,
    });
    this.brakeLampMat = new THREE.MeshStandardMaterial({
      color: '#7f1d1d',
      emissive: '#ff0022',
      emissiveIntensity: 0.25,
      roughness: 0.18,
    });
    // Reset per-car light arrays cleanly on every car rebuild
    this.brakeHalos = [];
    this.reverseHalos = [];
    this.turnLeftHalos = [];
    this.turnRightHalos = [];
    this.turnLeftMat = null;
    this.turnRightMat = null;
    this.reverseLampMat = null;
    this.turnLeftLight = null;
    this.turnRightLight = null;
    this.reversePointLight = null;

    const tailZ = isBike ? -1.45 : this.carType === 'dragracer' ? -3.12 : this.carType === 'rollsroyce' ? -2.85 : this.carType === 'bentley' ? -2.55 : this.carType === 'tesla' ? -2.31 : -2.38;
    const lampY = isBike ? 0.95 : this.carType === 'rollsroyce' ? 0.94 : 0.82;

    if (isBike && this.carType !== 'monsterbike') {
      // Sleek compact motorcycle tail LED integrated directly on the bike tail — NO orange/white lights!
      const bikeTail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.08), this.taillightMat);
      bikeTail.position.set(0, this.carType === 'dirtbike' ? 1.38 : 1.18, -1.46);
      this.bodyGroup.add(bikeTail);
    } else if (!isBike && this.carType !== 'rollsroyce' && this.carType !== 'railcube' && this.carType !== 'onewheelcube' && this.carType !== 'rectmonster' && this.carType !== 'rectcar' && this.carType !== 'rainbowmonster' && this.carType !== 'rainbowtruck' && this.carType !== 'flatsolar' && this.carType !== 'thrustssc' && this.carType !== 'railcar' && (!hasCustomFrontLights || this.carType === 'bmwi8')) {
      const tailBar = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.095, 0.1), this.taillightMat);
      tailBar.position.set(0, 0.82, tailZ);
      this.bodyGroup.add(tailBar);
    }

    // 🟦⬜ Blue & White Rectangle Monster Truck:
    // - 1st FULL LINE AT TOP: Bright Red Brake Lights (y = 3.12)
    // - OUTER LEFT & RIGHT EDGES: Bright Orange Edge Lights (x = ±1.20)
    // - INNER CENTER: Bright White Back / Reverse Lights!
    if (this.carType === 'rectmonster' || this.carType === 'rectcar') {
      const isStreetRect = this.carType === 'rectcar';
      const rZ = isStreetRect ? -2.51 : -2.74;
      const topY = isStreetRect ? 1.54 : 3.12;
      const edgeY = isStreetRect ? 1.04 : 2.46;
      const edgeX = isStreetRect ? 1.02 : 1.2;
      const revY = isStreetRect ? 0.86 : 2.24;
      const revX = isStreetRect ? 0.42 : 0.48;
      // 1st Line at the TOP of the rear face -> Brake Lights!
      const topBrakeLine = new THREE.Mesh(new THREE.BoxGeometry(isStreetRect ? 2.14 : 2.54, isStreetRect ? 0.12 : 0.15, 0.08), this.brakeLampMat);
      topBrakeLine.position.set(0, topY, rZ);
      const topTailAccent = new THREE.Mesh(new THREE.BoxGeometry(isStreetRect ? 2.1 : 2.5, 0.055, 0.085), this.taillightMat);
      topTailAccent.position.set(0, topY, rZ - 0.005);
      this.bodyGroup.add(topBrakeLine, topTailAccent);

      // Outer Left (+X) & Right (-X) EDGES -> Controllable Orange Blinkers ([7] Left / [8] Right)!
      this.turnLeftMat = new THREE.MeshStandardMaterial({
        color: '#78350f',
        emissive: '#ff8c00',
        emissiveIntensity: 0.06,
        roughness: 0.16,
      });
      this.turnRightMat = new THREE.MeshStandardMaterial({
        color: '#78350f',
        emissive: '#ff8c00',
        emissiveIntensity: 0.06,
        roughness: 0.16,
      });
      const edgeOrangeL = new THREE.Mesh(new THREE.BoxGeometry(isStreetRect ? 0.14 : 0.18, isStreetRect ? 0.68 : 0.88, 0.08), this.turnLeftMat);
      edgeOrangeL.position.set(edgeX, edgeY, rZ);
      const edgeOrangeR = new THREE.Mesh(new THREE.BoxGeometry(isStreetRect ? 0.14 : 0.18, isStreetRect ? 0.68 : 0.88, 0.08), this.turnRightMat);
      edgeOrangeR.position.set(-edgeX, edgeY, rZ);
      this.turnLeftLight = new THREE.PointLight('#ff8c00', 0, 14);
      this.turnLeftLight.position.set(edgeX, edgeY, rZ - 0.4);
      this.turnRightLight = new THREE.PointLight('#ff8c00', 0, 14);
      this.turnRightLight.position.set(-edgeX, edgeY, rZ - 0.4);
      this.bodyGroup.add(edgeOrangeL, edgeOrangeR, this.turnLeftLight, this.turnRightLight);

      // Clean White Back / Reverse Lights (OFF normally, blaze bright WHITE ONLY when backing up!)
      this.reverseLampMat = new THREE.MeshStandardMaterial({
        color: '#475569',
        emissive: '#ffffff',
        emissiveIntensity: 0.05,
        roughness: 0.14,
      });
      [-revX, revX].forEach((rx) => {
        const backLight = new THREE.Mesh(new THREE.BoxGeometry(isStreetRect ? 0.46 : 0.56, isStreetRect ? 0.14 : 0.18, 0.08), this.reverseLampMat);
        backLight.position.set(rx, revY, rZ);
        this.bodyGroup.add(backLight);
      });

      this.reversePointLight = new THREE.PointLight('#ffffff', 0, 16);
      this.reversePointLight.position.set(0, revY, rZ - 0.4);
      this.bodyGroup.add(this.reversePointLight);
      if (this.headlightSpot) {
        this.headlightSpot.position.set(0, isStreetRect ? 1.04 : 2.48, isStreetRect ? 2.55 : 2.78);
        this.headlightSpot.intensity = 42;
      }
    }

    // Rear crimson brake glow PointLight ([Space] lights up red brake lights cleanly on every car!)
    this.brakePointLight = new THREE.PointLight('#ff1122', 0, 15);
    this.brakePointLight.position.set(0, lampY + 0.12, tailZ - 0.45);
    this.bodyGroup.add(this.brakePointLight);

    // 💎👑 FLUSH ORANGE TURN SIGNALS ([8] Left / [9] Right) & WHITE REVERSE LIGHTS ([S]/[↓]) — ONLY ON ROLLS-ROYCE PHANTOM!
    // Built 100% FLUSH inside the Phantom's rear bumper right next to the red ruby brake lights (ZERO sticking out!)
    if (this.carType === 'rollsroyce') {
      const tightHaloGeo = new THREE.SphereGeometry(0.14, 8, 6);
      const brakeBarCenter = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.055, 0.05), this.brakeLampMat);
      brakeBarCenter.position.set(0, 1.32, -2.74);
      this.bodyGroup.add(brakeBarCenter);

      this.turnLeftMat = new THREE.MeshStandardMaterial({
        color: '#78350f',
        emissive: '#ff8c00',
        emissiveIntensity: 0.06,
        roughness: 0.18,
      });
      this.turnRightMat = new THREE.MeshStandardMaterial({
        color: '#78350f',
        emissive: '#ff8c00',
        emissiveIntensity: 0.06,
        roughness: 0.18,
      });
      this.reverseLampMat = new THREE.MeshStandardMaterial({
        color: '#64748b',
        emissive: '#ffffff',
        emissiveIntensity: 0.05,
        roughness: 0.15,
      });
      const orangeHaloMat = new THREE.MeshBasicMaterial({
        color: '#ff9500',
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const revHaloMat = new THREE.MeshBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      // Rear Phantom Taillight Cluster (all 100% flush at z = -2.855, strictly inside ±1.02 body width!):
      // Red Ruby Jewel at x = ±0.86 -> Orange Blinker RIGHT NEXT TO Red at x = ±0.65 -> White Reverse RIGHT NEXT TO Orange at x = ±0.50!
      // (+X = Left [8], -X = Right [9])
      const rearOrangeGeo = new THREE.BoxGeometry(0.14, 0.28, 0.045);
      const rearWhiteGeo = new THREE.BoxGeometry(0.12, 0.24, 0.045);
      const frontOrangeGeo = new THREE.BoxGeometry(0.38, 0.06, 0.045);

      const blRL = new THREE.Mesh(rearOrangeGeo, this.turnLeftMat);
      blRL.position.set(0.65, 0.94, -2.855);
      const blRR = new THREE.Mesh(rearOrangeGeo, this.turnRightMat);
      blRR.position.set(-0.65, 0.94, -2.855);

      // Flush front orange turn signal strip cleanly tucked directly under each laser headlight!
      const blFL = new THREE.Mesh(frontOrangeGeo, this.turnLeftMat);
      blFL.position.set(0.82, 0.81, 2.885);
      const blFR = new THREE.Mesh(frontOrangeGeo, this.turnRightMat);
      blFR.position.set(-0.82, 0.81, 2.885);

      // Flush white reverse lights right next to the orange blinkers on the rear bumper!
      [-0.5, 0.5].forEach((rx) => {
        const revLens = new THREE.Mesh(rearWhiteGeo, this.reverseLampMat);
        revLens.position.set(rx, 0.94, -2.855);
        const revH = new THREE.Mesh(tightHaloGeo, revHaloMat);
        revH.position.set(rx, 0.94, -2.89);
        revH.visible = false;
        this.bodyGroup.add(revLens, revH);
        this.reverseHalos.push(revH);
      });

      // Tight flush orange halos right on the lenses (never protruding out of the car!)
      [
        [0.65, 0.94, -2.89],
        [0.82, 0.81, 2.91],
      ].forEach(([hx, hy, hz]) => {
        const hL = new THREE.Mesh(tightHaloGeo, orangeHaloMat);
        hL.position.set(hx, hy, hz);
        hL.visible = false;
        this.bodyGroup.add(hL);
        this.turnLeftHalos.push(hL);
      });
      [
        [-0.65, 0.94, -2.89],
        [-0.82, 0.81, 2.91],
      ].forEach(([hx, hy, hz]) => {
        const hR = new THREE.Mesh(tightHaloGeo, orangeHaloMat);
        hR.position.set(hx, hy, hz);
        hR.visible = false;
        this.bodyGroup.add(hR);
        this.turnRightHalos.push(hR);
      });

      this.turnLeftLight = new THREE.PointLight('#ff8c00', 0, 12);
      this.turnLeftLight.position.set(0.85, 0.96, -2.95);
      this.turnRightLight = new THREE.PointLight('#ff8c00', 0, 12);
      this.turnRightLight.position.set(-0.85, 0.96, -2.95);
      this.reversePointLight = new THREE.PointLight('#ffffff', 0, 14);
      this.reversePointLight.position.set(0, 0.94, -3.15);
      this.bodyGroup.add(blFL, blRL, blFR, blRR, this.turnLeftLight, this.turnRightLight, this.reversePointLight);
    }

    // Exhaust / SpaceX Booster Nozzles + Flames (dragracer shoots exhaust from its 12 SIDE zoomie pipes, NOT the back!)
    const pipeOffsets = isBike || this.carType === 'dragracer' || this.carType === 'railcube' || this.carType === 'onewheelcube' || this.carType === 'rectmonster' || this.carType === 'rectcar' || this.carType === 'rainbowmonster' || this.carType === 'rainbowtruck' || this.carType === 'thrustssc' || this.carType === 'solarcar' || this.carType === 'flatsolar' || this.carType === 'railcar'
      ? []
      : this.carType === 'f1car'
        ? [0]
      : this.carType === 'bugatti'
        ? [-0.36, -0.14, 0.14, 0.36]
        : this.carType === 'bentley' || this.carType === 'rollsroyce'
          ? [-0.68, 0.68]
          : hasCustomFrontLights
            ? []
            : [-0.42, 0, 0.42];

    const pipeGeo = new THREE.BoxGeometry(0.16, 0.11, 0.28);
    pipeOffsets.forEach((px) => {
      const pipe = new THREE.Mesh(pipeGeo, this.chromeMat);
      pipe.position.set(px, 0.35, tailZ);
      this.bodyGroup.add(pipe);
    });

    const outerConeGeo = new THREE.ConeGeometry(0.16, 2.05, 10, 1, true);
    outerConeGeo.rotateX(-Math.PI / 2);
    outerConeGeo.translate(0, 0, -1.02);
    const innerConeGeo = new THREE.ConeGeometry(0.09, 1.35, 8, 1, true);
    innerConeGeo.rotateX(-Math.PI / 2);
    innerConeGeo.translate(0, 0, -0.68);

    const outerFlameMat = new THREE.MeshBasicMaterial({
      color: this.carType === 'tesla' ? '#38bdf8' : this.carType === 'bentley' ? '#f97316' : '#38bdf8',
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const innerFlameMat = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.96,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    pipeOffsets.forEach((px) => {
      const fGroup = new THREE.Group();
      fGroup.position.set(px, 0.35, tailZ - 0.1);
      fGroup.add(new THREE.Mesh(outerConeGeo, outerFlameMat), new THREE.Mesh(innerConeGeo, innerFlameMat));
      fGroup.visible = false;
      this.bodyGroup.add(fGroup);
      this.boostFlames.push(fGroup);
    });

    this.boostLight = new THREE.PointLight('#38bdf8', 0, 22);
    this.boostLight.position.set(0, 0.6, tailZ - 0.7);
    this.bodyGroup.add(this.boostLight);

    this.underglowLight = new THREE.PointLight('#0ea5e9', 2.6, 8.2);
    this.underglowLight.position.set(0, 0.24, 0);
    this.bodyGroup.add(this.underglowLight);
  }

  applyImpactDamage(worldImpactPoint, worldImpactNormal, impactSpeed, carVelocity) {
    // 🛡️ Monster Bus, 5x Black Flame Monster, 5x Cube Shotgun Monster, 4x4 Drag Racer, AND VIP Private Jet are 100% indestructible!
    if (
      this.carType === 'monsterbus' ||
      this.carType === 'megamonster' ||
      this.carType === 'customcube' ||
      this.carType === 'militarycube' ||
      this.carType === 'onewheelcube' ||
      this.carType === 'rectmonster' ||
      this.carType === 'rectcar' ||
      this.carType === 'monsterbike' ||
      this.carType === 'rainbowmonster' ||
      this.carType === 'rainbowtruck' ||
      this.carType === 'treasurevan' ||
      this.carType === 'thrustssc' ||
      this.carType === 'solarcar' ||
      this.carType === 'flatsolar' ||
      this.carType === 'synthwave' ||
      this.carType === 'railsynth' ||
      this.carType === 'railsynthpure' ||
      this.carType === 'synthcreative' ||
      this.carType === 'tractor' ||
      this.carType === 'lawnmower' ||
      this.carType === 'railcar' ||
      this.carType === 'dragracer' ||
      (this.jetModeActive && this.jetType === 'privatejet')
    ) {
      return { zone: 'none', damageDealt: 0, detachedPart: null };
    }
    if (impactSpeed < 3.5) return { zone: 'none', damageDealt: 0, detachedPart: null };

    this.root.updateMatrixWorld(true);
    const invMat = new THREE.Matrix4().copy(this.root.matrixWorld).invert();
    const localPoint = worldImpactPoint.clone().applyMatrix4(invMat);
    const localNormal = worldImpactNormal.clone().transformDirection(invMat).normalize();

    let zone = 'front';
    if (Math.abs(localPoint.z) > Math.abs(localPoint.x) * 1.15) {
      zone = localPoint.z >= 0 ? 'front' : 'rear';
    } else {
      zone = localPoint.x < 0 ? 'left' : 'right';
    }

    const severity = THREE.MathUtils.clamp((impactSpeed - 3.0) / 28.0, 0.12, 1.0);
    const armorMult = this.spec && this.spec.isArmored ? 0.35 : 1.0; // Heavy Tank takes 65% less damage!
    const dmgPoints = Math.round(severity * 42 * armorMult);

    this.health[zone] = Math.max(0, this.health[zone] - dmgPoints);
    if (zone === 'front' || zone === 'rear') {
      this.health.engine = Math.max(0, this.health.engine - Math.round(dmgPoints * 0.65));
    } else {
      this.health.engine = Math.max(0, this.health.engine - Math.round(dmgPoints * 0.18));
    }

    const deformRadius = 1.2 + severity * 0.95;
    const maxDent = 0.26 + severity * 0.44;
    const vTmp = new THREE.Vector3();

    for (const mesh of this.deformableMeshes) {
      if (!mesh.visible) continue;
      const geo = mesh.geometry;
      const posAttr = geo.attributes.position;
      const orig = geo.userData.origPositions;
      let modified = false;

      for (let i = 0; i < posAttr.count; i++) {
        vTmp.set(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i));
        vTmp.applyMatrix4(mesh.matrix);
        const dist = vTmp.distanceTo(localPoint);
        if (dist < deformRadius) {
          const falloff = Math.pow(1 - dist / deformRadius, 1.5);
          const push = falloff * maxDent;

          const noiseX = Math.sin(i * 12.7) * 0.18 * push;
          const noiseY = (Math.cos(i * 19.3) * 0.22 + 0.12) * push;
          const noiseZ = Math.sin(i * 7.1) * 0.18 * push;

          let nx = posAttr.getX(i) + localNormal.x * push + noiseX;
          let ny = posAttr.getY(i) + localNormal.y * push + noiseY;
          let nz = posAttr.getZ(i) + localNormal.z * push + noiseZ;

          const ox = orig[i * 3];
          const oy = orig[i * 3 + 1];
          const oz = orig[i * 3 + 2];
          const dx = nx - ox;
          const dy = ny - oy;
          const dz = nz - oz;
          const totalDisp = Math.hypot(dx, dy, dz);
          const cap = 0.56;
          if (totalDisp > cap) {
            const s = cap / totalDisp;
            nx = ox + dx * s;
            ny = oy + dy * s;
            nz = oz + dz * s;
          }

          posAttr.setXYZ(i, nx, ny, nz);
          modified = true;
        }
      }

      if (modified) {
        posAttr.needsUpdate = true;
        geo.computeVertexNormals();
      }
    }

    if (this.health.front < 72 && this.crackedWindshield) {
      this.crackedWindshield.material.opacity = THREE.MathUtils.clamp((72 - this.health.front) / 55, 0.25, 0.95);
    }

    if (zone === 'front' && this.health.front < 65) {
      if (localPoint.x <= 0.25) {
        this.hlLeftMat.emissiveIntensity = 0.05;
        this.hlLeftMat.color.set('#1e293b');
      }
      if (localPoint.x >= -0.25) {
        this.hlRightMat.emissiveIntensity = 0.05;
        this.hlRightMat.color.set('#1e293b');
      }
      if (this.health.front < 30) {
        this.headlightSpot.intensity = 6;
      }
    }

    let detachedLabel = null;
    const tryBendOrDetach = (partKey, bendHp, detachHp, hpVal) => {
      const p = this.detachableParts[partKey];
      if (!p || p.detached) return;
      if (hpVal <= detachHp) {
        this._detachPart(p, carVelocity, worldImpactNormal, impactSpeed);
        detachedLabel = p.koreanLabel;
      } else if (hpVal <= bendHp && !p.bent) {
        p.bent = true;
        if (partKey === 'hood') {
          p.mesh.rotation.x = -0.24;
          p.mesh.position.y += 0.14;
        } else if (partKey === 'frontBumper' || partKey === 'rearBumper') {
          p.mesh.rotation.z = (Math.random() > 0.5 ? 1 : -1) * 0.12;
          p.mesh.position.y -= 0.08;
        } else if (partKey === 'spoiler') {
          p.mesh.rotation.z = 0.18;
        }
      }
    };

    if (zone === 'front') {
      tryBendOrDetach('frontBumper', 75, 42, this.health.front);
      if (!detachedLabel) tryBendOrDetach('hood', 55, 22, this.health.front);
    } else if (zone === 'rear') {
      tryBendOrDetach('rearBumper', 75, 42, this.health.rear);
      if (!detachedLabel) tryBendOrDetach('spoiler', 65, 32, this.health.rear);
    } else if (zone === 'left') {
      tryBendOrDetach('mirrorL', 85, 62, this.health.left);
    } else if (zone === 'right') {
      tryBendOrDetach('mirrorR', 85, 62, this.health.right);
    }

    return { zone, damageDealt: dmgPoints, detachedPart: detachedLabel };
  }

  _detachPart(partObj, carVel, impactNormal, impactSpeed) {
    partObj.detached = true;
    partObj.mesh.visible = false;
    this.detachedNames.add(partObj.koreanLabel);

    const clone = partObj.mesh.clone();
    clone.visible = true;
    const wp = new THREE.Vector3();
    const wq = new THREE.Quaternion();
    partObj.mesh.getWorldPosition(wp);
    partObj.mesh.getWorldQuaternion(wq);
    clone.position.copy(wp);
    clone.quaternion.copy(wq);
    this.scene.add(clone);

    const launchVel = carVel
      .clone()
      .multiplyScalar(0.55)
      .addScaledVector(impactNormal, -Math.min(14, impactSpeed * 0.45));
    launchVel.y = 4.5 + Math.random() * 5.5;
    launchVel.x += (Math.random() - 0.5) * 6;
    launchVel.z += (Math.random() - 0.5) * 6;

    this.flyingDebris.push({
      mesh: clone,
      vel: launchVel,
      angVel: new THREE.Vector3(
        (Math.random() - 0.5) * 11,
        (Math.random() - 0.5) * 11,
        (Math.random() - 0.5) * 11
      ),
      life: 10.0,
      groundY: wp.y - 0.5,
    });
  }

  repairAll() {
    this.health = { front: 100, rear: 100, left: 100, right: 100, engine: 100 };
    this.detachedNames.clear();

    for (const mesh of this.deformableMeshes) {
      const geo = mesh.geometry;
      const posAttr = geo.attributes.position;
      const orig = geo.userData.origPositions;
      posAttr.array.set(orig);
      posAttr.needsUpdate = true;
      geo.computeVertexNormals();
    }

    Object.values(this.detachableParts).forEach((p) => {
      p.detached = false;
      p.bent = false;
      p.mesh.visible = true;
      p.mesh.position.copy(p.origPos);
      p.mesh.rotation.copy(p.origRot);
    });

    if (this.crackedWindshield) this.crackedWindshield.material.opacity = 0;
    this.hlLeftMat.emissiveIntensity = 3.8;
    this.hlLeftMat.color.set('#ffffff');
    this.hlRightMat.emissiveIntensity = 3.8;
    this.hlRightMat.color.set('#ffffff');
    this.headlightSpot.intensity = 38;

    for (const d of this.flyingDebris) {
      this.scene.remove(d.mesh);
    }
    this.flyingDebris.length = 0;
  }

  getOverallHealth() {
    const h = this.health;
    return Math.round((h.front + h.rear + h.left + h.right + h.engine) / 5);
  }

  getEngineWorldPos() {
    const zPos = this.carType === 'rollsroyce' ? 1.65 : this.carType === 'bentley' ? 1.45 : -1.15;
    return new THREE.Vector3(0, 1.02, zPos).applyMatrix4(this.root.matrixWorld);
  }

  getWheelWorldPositions() {
    this.root.updateMatrixWorld(true);
    if (this.carType === 'onewheelcube') {
      // Contact points right under the single hidden center wheel inside the 2m × 2m × 2m gold cube!
      return [
        new THREE.Vector3(-0.16, 0.05, 0.24).applyMatrix4(this.root.matrixWorld),
        new THREE.Vector3(0.16, 0.05, 0.24).applyMatrix4(this.root.matrixWorld),
        new THREE.Vector3(-0.16, 0.05, -0.24).applyMatrix4(this.root.matrixWorld),
        new THREE.Vector3(0.16, 0.05, -0.24).applyMatrix4(this.root.matrixWorld),
      ];
    }
    if (this.wheels.length === 2) {
      // Motorcycle / Dirtbike narrow centerline tire contacts for smoke & desert sand spray!
      return [
        new THREE.Vector3(-0.08, 0.08, 1.18).applyMatrix4(this.root.matrixWorld),
        new THREE.Vector3(0.08, 0.08, 1.18).applyMatrix4(this.root.matrixWorld),
        new THREE.Vector3(-0.08, 0.08, -1.12).applyMatrix4(this.root.matrixWorld),
        new THREE.Vector3(0.08, 0.08, -1.12).applyMatrix4(this.root.matrixWorld),
      ];
    }
    if (this.wheels.length < 4) {
      // Luxury Yacht hull contact points (bow L/R, stern L/R for wake spray!)
      return [
        new THREE.Vector3(-1.15, 0.22, 2.4).applyMatrix4(this.root.matrixWorld),
        new THREE.Vector3(1.15, 0.22, 2.4).applyMatrix4(this.root.matrixWorld),
        new THREE.Vector3(-1.15, 0.22, -3.2).applyMatrix4(this.root.matrixWorld),
        new THREE.Vector3(1.15, 0.22, -3.2).applyMatrix4(this.root.matrixWorld),
      ];
    }
    return this.wheels.map((w) => w.localPos.clone().applyMatrix4(this.root.matrixWorld));
  }

  getSawBladeWorldInfo() {
    this.root.updateMatrixWorld(true);
    if (this.carType === 'railsynth' && this.railSynthJoints && this.railSynthJoints.wristRoll) {
      const wr = this.railSynthJoints.wristRoll;
      wr.updateMatrixWorld(true);
      const midPos = new THREE.Vector3(0, 0, 1.95).applyMatrix4(wr.matrixWorld);
      const tipPos = new THREE.Vector3(0, 0, 3.25).applyMatrix4(wr.matrixWorld);
      const basePos = new THREE.Vector3(0, 0, 0.65).applyMatrix4(wr.matrixWorld);
      const dir = tipPos.clone().sub(basePos).normalize();
      const quat = new THREE.Quaternion();
      wr.getWorldQuaternion(quat);
      const eul = new THREE.Euler().setFromQuaternion(quat, 'YXZ');
      return { pos: midPos, tipPos, dir, tiltX: THREE.MathUtils.clamp(eul.x, -0.75, 0.75), tiltZ: THREE.MathUtils.clamp(eul.z, -0.75, 0.75) };
    }
    if ((this.carType === 'synthwave' || this.carType === 'railsynthpure') && this.synthwaveSpinner) {
      this.synthwaveSpinner.updateMatrixWorld(true);
      const pos = new THREE.Vector3().setFromMatrixPosition(this.synthwaveSpinner.matrixWorld);
      const dir = new THREE.Vector3(0, 0, 1).applyQuaternion(this.root.quaternion).normalize();
      return { pos, tipPos: pos, dir, tiltX: 0, tiltZ: 0 };
    }
    return null;
  }

  getExhaustWorldPositions() {
    this.root.updateMatrixWorld(true);
    if (this.carType === 'monsterbike') {
      const m = this.bodyGroup ? this.bodyGroup.matrixWorld : this.root.matrixWorld;
      return [
        new THREE.Vector3(-0.44, 1.72, -2.68).applyMatrix4(m),
        new THREE.Vector3(0.44, 1.72, -2.68).applyMatrix4(m),
      ];
    }
    if (this.carType === 'motorcycle' || this.carType === 'dirtbike' || this.carType === 'yamaha') {
      return [new THREE.Vector3(0.3, 0.72, -1.28).applyMatrix4(this.root.matrixWorld)];
    }
    if (this.carType === 'dragracer') {
      // Exhaust shoots strictly from the LEFT & RIGHT SIDE V12 zoomie pipes (NOT the back!)
      const m = this.bodyGroup ? this.bodyGroup.matrixWorld : this.root.matrixWorld;
      return [
        new THREE.Vector3(-1.55, 2.42, 1.9).applyMatrix4(m),
        new THREE.Vector3(1.55, 2.42, 1.9).applyMatrix4(m),
        new THREE.Vector3(-1.55, 2.42, 0.7).applyMatrix4(m),
        new THREE.Vector3(1.55, 2.42, 0.7).applyMatrix4(m),
      ];
    }
    if (this.carType === 'megamonster') {
      return [
        new THREE.Vector3(-2.3, 9.6, -9.8).applyMatrix4(this.root.matrixWorld),
        new THREE.Vector3(2.3, 9.6, -9.8).applyMatrix4(this.root.matrixWorld),
        new THREE.Vector3(-3.04, 17.5, -2.95).applyMatrix4(this.root.matrixWorld),
        new THREE.Vector3(3.04, 17.5, -2.95).applyMatrix4(this.root.matrixWorld),
      ];
    }
    if (this.carType === 'rollsroyce') {
      return [
        new THREE.Vector3(-0.68, 0.35, -2.9).applyMatrix4(this.root.matrixWorld),
        new THREE.Vector3(0.68, 0.35, -2.9).applyMatrix4(this.root.matrixWorld),
      ];
    }
    if (this.carType === 'customcube') {
      const m = this.bodyGroup ? this.bodyGroup.matrixWorld : this.root.matrixWorld;
      return [
        new THREE.Vector3(-1.33, 3.82, -2.55).applyMatrix4(m),
        new THREE.Vector3(1.33, 3.82, -2.55).applyMatrix4(m),
      ];
    }
    if (this.carType === 'thrustssc') {
      const m = this.bodyGroup ? this.bodyGroup.matrixWorld : this.root.matrixWorld;
      return [
        new THREE.Vector3(-1.12, 1.02, -3.95).applyMatrix4(m),
        new THREE.Vector3(1.12, 1.02, -3.95).applyMatrix4(m),
      ];
    }
    if (this.carType === 'rectcar' || this.carType === 'rainbowmonster') {
      const m = this.bodyGroup ? this.bodyGroup.matrixWorld : this.root.matrixWorld;
      return [
        new THREE.Vector3(-0.64, 0.42, -2.82).applyMatrix4(m),
        new THREE.Vector3(0.64, 0.42, -2.82).applyMatrix4(m),
      ];
    }
    if (this.carType === 'rectmonster' || this.carType === 'rainbowtruck') {
      const m = this.bodyGroup ? this.bodyGroup.matrixWorld : this.root.matrixWorld;
      return [
        new THREE.Vector3(-0.78, 1.66, -3.18).applyMatrix4(m),
        new THREE.Vector3(0.78, 1.66, -3.18).applyMatrix4(m),
      ];
    }
    if (this.carType === 'railsynth' || this.carType === 'railsynthpure') {
      const m = this.bodyGroup ? this.bodyGroup.matrixWorld : this.root.matrixWorld;
      return [
        new THREE.Vector3(-0.66, 0.24, -2.56).applyMatrix4(m),
        new THREE.Vector3(-0.22, 0.24, -2.56).applyMatrix4(m),
        new THREE.Vector3(0.22, 0.24, -2.56).applyMatrix4(m),
        new THREE.Vector3(0.66, 0.24, -2.56).applyMatrix4(m),
      ];
    }
    if (this.carType === 'lawnmower') {
      const m = this.bodyGroup ? this.bodyGroup.matrixWorld : this.root.matrixWorld;
      return [new THREE.Vector3(-0.78, 0.62, 0.78).applyMatrix4(m)];
    }
    if (this.carType === 'tractor') {
      const m = this.bodyGroup ? this.bodyGroup.matrixWorld : this.root.matrixWorld;
      return [new THREE.Vector3(0.76, 3.56, 0.72).applyMatrix4(m)];
    }
    if (this.carType === 'onewheelcube' || this.carType === 'solarcar' || this.carType === 'flatsolar' || this.carType === 'railcar') {
      // Zero exhaust on the 2m Gold Cube, 6-Wheeled Solar Car & Electric Maglev Train!
      return [];
    }
    if (this.carType === 'railcube') {
      const m = this.bodyGroup ? this.bodyGroup.matrixWorld : this.root.matrixWorld;
      return [
        new THREE.Vector3(-1.08, 3.22, -2.62).applyMatrix4(m),
        new THREE.Vector3(1.08, 3.22, -2.62).applyMatrix4(m),
      ];
    }
    if (this.carType === 'monsterbus' || this.carType === 'trackedbus' || this.carType === 'militarycube') {
      return [
        new THREE.Vector3(-1.08, 2.25, -4.85).applyMatrix4(this.root.matrixWorld),
        new THREE.Vector3(1.08, 2.25, -4.85).applyMatrix4(this.root.matrixWorld),
      ];
    }
    return [
      new THREE.Vector3(-0.34, 0.35, -2.48).applyMatrix4(this.root.matrixWorld),
      new THREE.Vector3(0.34, 0.35, -2.48).applyMatrix4(this.root.matrixWorld),
    ];
  }

  updateVisuals(dt, state) {
    if (this.jetGroup && this.jetType === 'policejet') {
      const flashRed = Math.floor(performance.now() * 0.011) % 2 === 0;
      if (this.policeJetRedMat) this.policeJetRedMat.color.set(flashRed ? '#ff1122' : '#450a0a');
      if (this.policeJetBlueMat) this.policeJetBlueMat.color.set(flashRed ? '#0c1e4a' : '#00b4ff');
    }
    if (this.carType === 'policecar' || this.carType === 'policebike' || this.carType === 'policeplane') {
      const flashRed = Math.floor(performance.now() * 0.011) % 2 === 0;
      if (this.policeFleetRedMat) this.policeFleetRedMat.color.set(flashRed ? '#ff1122' : '#450a0a');
      if (this.policeFleetBlueMat) this.policeFleetBlueMat.color.set(flashRed ? '#0c1e4a' : '#00b4ff');
      if (this.carType === 'policeplane' && this.policePlaneProp) {
        this.policePlaneProp.rotation.z += dt * (24 + Math.abs(state.speed || 0) * 0.8);
      }
    }
    if (this.carType === 'railcube' && this.policeLightbarGroup) {
      const sirenOn = !!state.policeSiren;
      this.policeLightbarGroup.visible = sirenOn;
      if (sirenOn) {
        const flashRed = Math.floor(performance.now() * 0.011) % 2 === 0;
        if (this.sirenRedMat) this.sirenRedMat.color.set(flashRed ? '#ff1122' : '#450a0a');
        if (this.sirenBlueMat) this.sirenBlueMat.color.set(flashRed ? '#0c1e4a' : '#00b4ff');
        if (this.sirenLight) {
          this.sirenLight.color.set(flashRed ? '#ff1122' : '#00b4ff');
          this.sirenLight.intensity = 22;
        }
      } else if (this.sirenLight) {
        this.sirenLight.intensity = 0;
      }
    }
    if (this.carType === 'railcube' && this.railCubeSkiGroup) {
      // Smoothly retract the black rubber caterpillar rails UP & IN while deploying the twin 3D alpine skis DOWN & OUT!
      const targetSki = state.railCubeSkiMode ? 1 : 0;
      this.railCubeSkiMorph = THREE.MathUtils.lerp(this.railCubeSkiMorph || 0, targetSki, Math.min(1, dt * 10));
      const m = this.railCubeSkiMorph;
      this.railCubeSkiGroup.visible = m > 0.04;
      this.railCubeSkiGroup.position.y = (1 - m) * 0.68;
      this.railCubeSkiGroup.scale.set(1, Math.max(0.05, m), Math.max(0.05, m));
      if (this.railCubeTracksGroup) {
        this.railCubeTracksGroup.visible = m < 0.94;
        this.railCubeTracksGroup.position.y = m * 0.75;
        this.railCubeTracksGroup.scale.set(1 - m * 0.35, Math.max(0.08, 1 - m * 0.88), 1);
      }
    }
    if ((this.carType === 'railcube' || this.carType === 'railsynth' || this.carType === 'railsynthpure') && this.railCubeCleats && this.railCubeCleats.length > 0) {
      const fwd = state.forwardSpeed !== undefined ? state.forwardSpeed : state.speed || 0;
      // Differential caterpillar track movement: when pivoting at 0 km/h, left & right rubber belts roll in OPPOSITE directions!
      const yawSpin = (state.yawRate || 0) * 1.9;
      this._updateRailCubeTracks((fwd - yawSpin) * dt, (fwd + yawSpin) * dt);
    }
    // 🦾 Animate Flat Rail Synthwave 5-Joint Robotic Arm & Turning Wrists ([5], [6], [7], [8], [9])!
    if (this.carType === 'railsynth' && this.railSynthJoints) {
      const j = this.railSynthJoints;
      if (state.key5) j.base.rotation.y += 2.6 * dt;
      if (state.key6) {
        j.t6 += 2.4 * dt;
        j.shoulder.rotation.x = Math.sin(j.t6) * 0.95;
      }
      if (state.key7) {
        j.t7 += 2.8 * dt;
        j.elbow.rotation.x = Math.sin(j.t7) * 1.15;
      }
      if (state.key8) {
        j.t8 += 3.2 * dt;
        j.wristPitch.rotation.x = Math.sin(j.t8) * 1.25;
      }
      if (state.key9) j.wristRoll.rotation.z += 4.6 * dt;
    }
    if (this.brakePointLight && this.carType === 'railcube') {
      this.brakePointLight.intensity = 0;
    }

    // Smooth 3D Car <-> Supersonic Stealth Fighter Jet Transformation!
    const targetMorph = state.jetMode ? 1 : 0;
    this.jetMorph = THREE.MathUtils.lerp(this.jetMorph, targetMorph, Math.min(1, dt * 8));

    if (this.jetGroup) {
      const showJet = this.jetMorph > 0.04;
      this.jetGroup.visible = showJet;
      if (showJet) {
        const s = Math.max(0.01, this.jetMorph);
        this.jetGroup.scale.set(s, s, s);
        // Dramatic fighter jet banking roll when turning!
        const bankRoll = THREE.MathUtils.clamp(-state.steerAngle * 0.95, -0.68, 0.68);
        this.jetGroup.rotation.z = THREE.MathUtils.lerp(this.jetGroup.rotation.z, bankRoll, Math.min(1, dt * 9));

        // Roaring Twin Afterburner Flames (turns Electric Plasma Blue when [7] Blue Jet Fire is ON!)
        const blueJet = !!state.jetBlueFire;
        if (this.jetAbOuterMat && this.jetAbInnerMat) {
          this.jetAbOuterMat.color.set(blueJet ? '#0284c7' : this.jetDefaultOuterCol || '#f97316');
          this.jetAbInnerMat.color.set(blueJet ? '#e0f2fe' : this.jetDefaultInnerCol || '#38bdf8');
        }
        const abScale = (blueJet ? 1.48 : 1.0) * (state.boosting ? 1.55 : 0.72 + Math.min(0.55, state.speed * 0.005));
        this.jetAfterburners.forEach((ab) => {
          const flick = 0.85 + Math.random() * 0.4;
          ab.scale.set(0.95 + Math.random() * 0.16, 0.95 + Math.random() * 0.16, abScale * flick);
        });
        if (this.jetLight) {
          this.jetLight.color.set(blueJet ? '#38bdf8' : this.jetDefaultOuterCol || '#f97316');
          this.jetLight.intensity = (blueJet ? 1.45 : 1.0) * (state.boosting ? 24 + Math.random() * 8 : 10 + Math.random() * 4);
        }
      }
      // Shrink car body & wheels smoothly away when transformed into Fighter Jet OR Go-Kart Mecha Robot!
      const targetMech = !state.jetMode && this.mechMode && this.carType === 'gokart' ? 1 : 0;
      this.mechMorph = THREE.MathUtils.lerp(this.mechMorph || 0, targetMech, Math.min(1, dt * 8));

      if (this.mechGroup) {
        const showMech = this.mechMorph > 0.04;
        this.mechGroup.visible = showMech;
        if (showMech) {
          const ms = Math.max(0.01, this.mechMorph);
          this.mechGroup.scale.set(ms, ms, ms);
          // Stride mecha legs dynamically while moving!
          if (Math.abs(state.forwardSpeed) > 0.8) {
            this.mechWalkPhase += dt * Math.min(16, 5 + Math.abs(state.forwardSpeed) * 0.22);
            const swing = Math.sin(this.mechWalkPhase) * 0.58;
            this.mechLegL.rotation.x = swing;
            this.mechLegR.rotation.x = -swing;
          } else {
            this.mechLegL.rotation.x = THREE.MathUtils.lerp(this.mechLegL.rotation.x, 0, Math.min(1, dt * 10));
            this.mechLegR.rotation.x = THREE.MathUtils.lerp(this.mechLegR.rotation.x, 0, Math.min(1, dt * 10));
          }
          // Aim BOTH mecha laser arms forward & fire twin plasma beams when [Shift] is held!
          const firingLaser = !!state.mechLaser && this.mechMorph > 0.7;
          const targetArmPitch = firingLaser ? -Math.PI / 2 : -0.22 + Math.sin(this.mechWalkPhase) * 0.2;
          this.mechArmL.rotation.x = THREE.MathUtils.lerp(this.mechArmL.rotation.x, targetArmPitch, Math.min(1, dt * 14));
          this.mechArmR.rotation.x = THREE.MathUtils.lerp(
            this.mechArmR.rotation.x,
            firingLaser ? -Math.PI / 2 : -0.22 - Math.sin(this.mechWalkPhase) * 0.2,
            Math.min(1, dt * 14)
          );
          if (this.mechLaserL && this.mechLaserR) {
            this.mechLaserL.visible = firingLaser;
            this.mechLaserR.visible = firingLaser;
            if (firingLaser) {
              const pulse = 0.85 + Math.random() * 0.45;
              this.mechLaserL.scale.set(pulse, pulse, 1);
              this.mechLaserR.scale.set(pulse, pulse, 1);
            }
          }
          if (this.mechLaserLight) {
            this.mechLaserLight.intensity = firingLaser ? 18 + Math.random() * 8 : 0;
          }
        }
      }

      const morphMax = Math.max(this.jetMorph, this.mechMorph || 0);
      const carVis = morphMax < 0.78;
      this.bodyGroup.visible = carVis;
      const carScale = Math.max(0.01, 1 - morphMax * 0.9);
      this.bodyGroup.scale.set(carScale, carScale, carScale);
      for (const w of this.wheels) {
        w.pivot.visible = carVis;
      }
    }

    // Animate 3D Rear Drag-Strip Braking Parachute popping out of the Rear Blue Bag ([9] key!)
    // When the car STOPS while the parachute is out, BOTH the canopy AND all 4 ropes drop all the way down onto the floor!
    if (this.dragChuteGroup) {
      const targetDC = state.dragChuteOpen && !state.jetMode ? 1 : 0;
      this.dragChuteScale = THREE.MathUtils.lerp(this.dragChuteScale || 0, targetDC, Math.min(1, dt * 8.5));
      const visDC = this.dragChuteScale > 0.03;
      this.dragChuteGroup.visible = visDC;
      if (visDC) {
        const s = Math.max(0.01, this.dragChuteScale);
        // 0 = fully inflated in high wind; 1 = car stopped -> canopy & ropes drop ALL THE WAY down to the floor!
        const windFactor = THREE.MathUtils.clamp((state.speed || 0) / 8.0, 0, 1);
        const targetDrop = 1 - windFactor;
        this.dragChuteDrop = THREE.MathUtils.lerp(this.dragChuteDrop || 0, targetDrop, Math.min(1, dt * 4.5));
        const d = this.dragChuteDrop;
        const flutter = 1 + Math.sin(performance.now() * 0.028) * (0.05 * windFactor);

        this.dragChuteGroup.scale.set(s, s, s);
        this.dragChuteGroup.rotation.set(0, Math.sin(performance.now() * 0.008) * (0.08 * windFactor), 0);

        const floorLocalY = -1.56; // Directly touches the asphalt floor right behind the car!
        if (this.dragChuteCanopy) {
          this.dragChuteCanopy.position.set(0, THREE.MathUtils.lerp(0.45, floorLocalY + 0.14, d), THREE.MathUtils.lerp(-5.8, -5.2, d));
          this.dragChuteCanopy.scale.set(flutter, THREE.MathUtils.lerp(flutter, 0.16, d), 1);
          this.dragChuteCanopy.rotation.x = THREE.MathUtils.lerp(Math.sin(performance.now() * 0.011) * 0.05, -0.12, d);
        }

        if (this.dragChuteRopes && this.dragChuteRopes.length > 0) {
          const upAxis = new THREE.Vector3(0, 1, 0);
          const p0 = new THREE.Vector3(0, 0, 0); // Rear blue bag exit
          const pMid = new THREE.Vector3();
          const pEnd = new THREE.Vector3();
          const segVec = new THREE.Vector3();
          for (const r of this.dragChuteRopes) {
            // Midpoint drops straight down onto the asphalt floor (y = floorLocalY) when stopped!
            pMid.set(
              r.lx * THREE.MathUtils.lerp(0.42, 0.28, d),
              THREE.MathUtils.lerp(r.ly * 0.45, floorLocalY, d),
              THREE.MathUtils.lerp(-2.5, -1.85, d)
            );
            // Rim anchor drops flat onto the floor at the collapsed canopy!
            pEnd.set(
              r.lx * THREE.MathUtils.lerp(1.0, 0.85, d),
              THREE.MathUtils.lerp(r.ly, floorLocalY + 0.05, d),
              THREE.MathUtils.lerp(-5.6, -5.0, d)
            );

            // Segment 1: Bag -> Floor Midpoint
            segVec.subVectors(pMid, p0);
            const len1 = Math.max(0.01, segVec.length());
            r.seg1.position.copy(p0).add(pMid).multiplyScalar(0.5);
            r.seg1.scale.set(1, len1, 1);
            r.seg1.quaternion.setFromUnitVectors(upAxis, segVec.normalize());

            // Segment 2: Floor Midpoint -> Collapsed Canopy Rim (lies flat along the bottom!)
            segVec.subVectors(pEnd, pMid);
            const len2 = Math.max(0.01, segVec.length());
            r.seg2.position.copy(pMid).add(pEnd).multiplyScalar(0.5);
            r.seg2.scale.set(1, len2, 1);
            r.seg2.quaternion.setFromUnitVectors(upAxis, segVec.normalize());
          }
        }
      }
    }

    // Animate 3D Racing Parachute Canopy on Jet Cyber i8 ([8] key!)
    if (this.parachuteGroup) {
      const targetP = state.parachuteOpen ? 1 : 0;
      this.parachuteScale = THREE.MathUtils.lerp(this.parachuteScale || 0, targetP, Math.min(1, dt * 7.5));
      const vis = this.parachuteScale > 0.04;
      this.parachuteGroup.visible = vis;
      if (vis) {
        const s = Math.max(0.01, this.parachuteScale);
        this.parachuteGroup.scale.set(s, s, s);
        const sway = Math.sin(performance.now() * 0.0035) * 0.08;
        this.parachuteGroup.rotation.z = sway;
      }
    }

    // Animate 3D Windshield Wipers when turned on ([K] key)!
    if (this.wipers && this.wipers.length > 0) {
      if (this.wipersOn) {
        this.wiperPhase += dt * 4.8;
        const sweep = Math.sin(this.wiperPhase) * 0.72;
        this.wipers.forEach((wp) => {
          wp.rotation.z = sweep;
        });
      } else {
        this.wipers.forEach((wp) => {
          wp.rotation.z = THREE.MathUtils.lerp(wp.rotation.z, -0.78, Math.min(1, dt * 8));
        });
      }
    }

    const isBike = !!(this.spec && this.spec.isBike);
    const isMonsterAirSusp =
      this.carType === 'cybermonster' ||
      this.carType === 'megamonster' ||
      this.carType === 'customcube' ||
      this.carType === 'militarycube' ||
      this.carType === 'monsterbus' ||
      this.carType === 'trackedbus' ||
      this.carType === 'rectmonster' ||
      this.carType === 'rectcar' ||
      this.carType === 'rainbowtruck';
    // 🏎️ Sleek Lowered Ride Height: Jet Cyber i8 sits extra low (-0.26m), 1m×1m×1m Cube sits flush at 0!
    const baseRideDropY =
      this.carType === 'onewheelcube' || this.carType === 'railcar' || this.carType === 'monsterbike'
        ? 0.0
        : this.carType === 'rectcar' || this.carType === 'rainbowmonster'
          ? -0.02
        : this.carType === 'customjet'
          ? -0.26
          : isMonsterAirSusp
            ? -0.14
            : isBike || this.carType === 'yacht' || this.carType === 'drone' || this.carType === 'hovercar'
              ? -0.08
              : -0.13;
    // ⛰️🛞 [7] Off-Road Mode: Smooth high-clearance suspension lift & plush long-travel trail bounce!
    const targetOffroad = !state.jetMode && !state.flying && !!state.offroadMode ? 1 : 0;
    this.offroadMorph = THREE.MathUtils.lerp(this.offroadMorph || 0, targetOffroad, Math.min(1, dt * 7.5));
    const offroadLiftY = this.offroadMorph * (isMonsterAirSusp ? 0.48 : 0.62);
    const offroadBounce =
      this.offroadMorph > 0.05 && state.speed > 1.5
        ? Math.sin(performance.now() * 0.014) * Math.min(0.11, state.speed * 0.0024) * this.offroadMorph
        : 0;
    if (isMonsterAirSusp) {
      // 🧱 Rigid zero-suspension ride across all monster & rectangle cars (keeps [2]/[3] hydraulic lift on rectmonster/rectcar/rainbowtruck!)
      const isHardRect = this.carType === 'rectmonster' || this.carType === 'rectcar' || this.carType === 'rainbowtruck';
      const targetRectLift = isHardRect && !state.jetMode ? (state.rectMonsterLift || 0) : 0;
      this.rectMonsterLiftY = THREE.MathUtils.lerp(this.rectMonsterLiftY || 0, targetRectLift, Math.min(1, dt * 8.5));
      this.airSuspY = 0;
      this.airSuspVy = 0;
      this.airSuspRoll = 0;
      this.airSuspPitch = 0;
      this.bodyGroup.position.y = baseRideDropY + offroadLiftY + (isHardRect ? this.rectMonsterLiftY : 0);
      this.bodyGroup.rotation.z = 0;
      this.bodyGroup.rotation.x = 0;
    } else if (this.carType === 'rainbowmonster') {
      // 🌈🚗 100% Rigid Rainbow LED Rectangle Car — ZERO suspension bounce, roll, or pitch!
      this.bodyGroup.position.y = baseRideDropY;
      this.bodyGroup.rotation.z = 0;
      this.bodyGroup.rotation.x = 0;
    } else if (this.carType === 'treasurevan') {
      // 🚐💎 Smooth normal van body + animated Double Rear Loot Doors when [9] is pressed!
      this.bodyGroup.position.y = -0.06;
      this.bodyGroup.rotation.z = 0;
      this.bodyGroup.rotation.x = 0;
      if (this.vanDoorOpenTimer > 0) this.vanDoorOpenTimer = Math.max(0, this.vanDoorOpenTimer - dt);
      const targetDoorAng = this.vanDoorOpenTimer > 0 ? 1.88 : 0;
      if (this.vanRearDoorL) {
        this.vanRearDoorL.rotation.y = THREE.MathUtils.lerp(this.vanRearDoorL.rotation.y, -targetDoorAng, Math.min(1, dt * 10));
      }
      if (this.vanRearDoorR) {
        this.vanRearDoorR.rotation.y = THREE.MathUtils.lerp(this.vanRearDoorR.rotation.y, targetDoorAng, Math.min(1, dt * 10));
      }
    } else if (this.carType === 'monsterbike') {
      // 🌈🏍️ ACTIVE FULL-BIKE TILTING (Both Giant Monster Wheels + Rectangular Bike Body tilt together around the road contact patch!)
      this.bodyGroup.position.y = offroadLiftY + offroadBounce;
      const steerLean = -state.steerAngle * 0.95;
      const latLean = -(state.lateralAccel || 0) * 0.014;
      const targetTilt = THREE.MathUtils.clamp(steerLean + latLean, -0.68, 0.68);
      const targetPitch = THREE.MathUtils.clamp(-state.longitudinalAccel * 0.0042, -0.08, 0.08);
      this.bodyGroup.rotation.z = THREE.MathUtils.lerp(this.bodyGroup.rotation.z, targetTilt, Math.min(1, dt * 11));
      this.bodyGroup.rotation.x = THREE.MathUtils.lerp(this.bodyGroup.rotation.x, targetPitch, Math.min(1, dt * 11));
      if (this.monsterBikeWheelTiltGroup) {
        this.monsterBikeWheelTiltGroup.rotation.z = this.bodyGroup.rotation.z;
        this.monsterBikeWheelTiltGroup.rotation.x = this.bodyGroup.rotation.x * 0.3;
      }
      if (this.monsterBikeHandlebar) {
        this.monsterBikeHandlebar.rotation.y = THREE.MathUtils.lerp(
          this.monsterBikeHandlebar.rotation.y,
          state.steerAngle * 0.75,
          Math.min(1, dt * 14)
        );
      }
      if (this.monsterBikeServoHorn) {
        this.monsterBikeServoHorn.rotation.z = -this.bodyGroup.rotation.z * 1.4;
      }
      if (this.monsterBikeTiltPistons && this.monsterBikeTiltPistons.length > 0) {
        const tiltNorm = this.bodyGroup.rotation.z / 0.68;
        this.monsterBikeTiltPistons.forEach((p) => {
          p.rod.position.y = -0.22 + p.side * tiltNorm * 0.14;
          p.group.rotation.z = -tiltNorm * 0.25;
        });
      }
    } else if (this.carType === 'railcar') {
      // Strictly hug the curving Maglev guideway (never lift off the rails!)
      this.bodyGroup.position.y = 0;
      const targetBank = THREE.MathUtils.clamp(-(state.lateralAccel || 0) * 0.0055, -0.1, 0.1);
      this.bodyGroup.rotation.z = THREE.MathUtils.lerp(this.bodyGroup.rotation.z, targetBank, Math.min(1, dt * 10));
      this.bodyGroup.rotation.x = 0;
    } else {
      this.bodyGroup.position.y = baseRideDropY + offroadLiftY + offroadBounce;
      const targetRoll = isBike
        ? THREE.MathUtils.clamp(-state.steerAngle * 0.72, -0.58, 0.58)
        : THREE.MathUtils.clamp(-state.lateralAccel * 0.0068, -0.09, 0.09);
      const targetPitch = THREE.MathUtils.clamp(-state.longitudinalAccel * 0.0038, -0.065, 0.065);
      this.bodyGroup.rotation.z = THREE.MathUtils.lerp(this.bodyGroup.rotation.z, targetRoll, Math.min(1, dt * 12));
      this.bodyGroup.rotation.x = THREE.MathUtils.lerp(this.bodyGroup.rotation.x, targetPitch, Math.min(1, dt * 12));
    }

    // Spin Synthwave BattleBot High-Speed Vertical Weapon Spinner & Tractor Amber Warning Beacon!
    if (this.synthwaveSpinner) {
      const spinSpd = state.engineOff ? 0 : state.boosting ? 68 : 38 + Math.min(24, (state.speed || 0) * 0.45);
      this.synthwaveSpinner.rotation.x -= spinSpd * dt;
    }
    if (this.railChainsawTeeth && this.railChainsawTeeth.length > 0 && !state.engineOff && state.railChainsawOn) {
      this._updateRailChainsaw((state.boosting ? 4.2 : 2.6) * dt);
    }
    // 🔥🔫 Animate Twin Rear-Edge Flame Guns ([9]) & Normal Rear Gun Muzzle Flash ([8]) on Rail Synthwave Flame Bot!
    if (this.railFlameGunCones && this.railFlameGunCones.length > 0) {
      const fireOn = this.carType === 'railsynthpure' && !!state.key9 && !state.jetMode;
      this.railFlameGunCones.forEach((cg, idx) => {
        cg.visible = fireOn;
        if (fireOn) {
          const sxy = 0.85 + Math.random() * 0.45;
          const sz = 0.9 + Math.random() * 0.65;
          cg.scale.set(sxy, sxy, sz);
          cg.rotation.z = Math.sin(performance.now() * 0.04 + idx) * 0.25;
        }
      });
    }
    if (this.railRearGunFlash) {
      const gunFiring = this.carType === 'railsynthpure' && !!state.key8 && !state.jetMode;
      this.railRearGunFlash.visible = gunFiring && Math.random() > 0.3;
      if (this.railRearGunFlash.visible) {
        const s = 0.75 + Math.random() * 0.55;
        this.railRearGunFlash.scale.set(s, s, 0.8 + Math.random() * 0.6);
      }
    }
    // 🚀🔨 Animate Creative Saw-Free Synthwave Flipper ([8]) & Plasma Hammer ([9])!
    if (this.synthFlipperArm) {
      if (this.synthFlipperTimer > 0) {
        this.synthFlipperTimer = Math.max(0, this.synthFlipperTimer - dt);
        const u = 1 - this.synthFlipperTimer / 0.55;
        // Fast explosive flip upward, smooth hydraulic return!
        const ang = u < 0.25 ? -(u / 0.25) * 1.42 : -1.42 * (1 - (u - 0.25) / 0.75);
        this.synthFlipperArm.rotation.x = ang;
      } else {
        this.synthFlipperArm.rotation.x = THREE.MathUtils.lerp(this.synthFlipperArm.rotation.x, 0, Math.min(1, dt * 10));
      }
    }
    if (this.synthHammerArm) {
      if (this.synthHammerTimer > 0) {
        this.synthHammerTimer = Math.max(0, this.synthHammerTimer - dt);
        const u = 1 - this.synthHammerTimer / 0.62;
        // Violent overhead smash forward to +1.48 rad, then smoothly cocks back to -0.65 rad!
        const ang = u < 0.28 ? -0.65 + (u / 0.28) * 2.13 : 1.48 - ((u - 0.28) / 0.72) * 2.13;
        this.synthHammerArm.rotation.x = ang;
      } else {
        this.synthHammerArm.rotation.x = THREE.MathUtils.lerp(this.synthHammerArm.rotation.x, -0.65, Math.min(1, dt * 8));
      }
    }
    if (this.tractorBeacon) {
      this.tractorBeacon.rotation.y += dt * 8.0;
    }
    if (this.lawnmowerBlade) {
      const bladeSpd = state.engineOff ? 0 : 38 + Math.min(24, (state.speed || 0) * 0.6);
      this.lawnmowerBlade.rotation.y += bladeSpd * dt;
    }
    // Spin Rideable Quadcopter Drone Rotors at high speed!
    if (this.droneRotors && this.droneRotors.length > 0) {
      const spinRate = state.flying || state.boosting ? 36 : 18;
      this.droneRotors.forEach((r, idx) => {
        r.rotation.y += (idx % 2 === 0 ? 1 : -1) * spinRate * dt;
      });
    }

    // ☀️ Animate Foldable Side Solar Wing Arrays on 6-Wheeled Solar Cars ([7])!
    if ((this.carType === 'solarcar' || this.carType === 'flatsolar') && this.solarWings) {
      const targetWing = state.solarWingsOpen && !state.jetMode ? 1 : 0;
      this.solarWingMorph = THREE.MathUtils.lerp(this.solarWingMorph || 0, targetWing, Math.min(1, dt * 7.5));
      const vis = this.solarWingMorph > 0.02;
      this.solarWings.forEach((w) => {
        w.pivot.visible = vis;
        if (vis) {
          w.pivot.scale.set(Math.max(0.05, this.solarWingMorph), 1, 1);
          w.pivot.rotation.z = w.side * (1 - this.solarWingMorph) * 1.1;
        }
      });
    }

    // 🚀🔥 Animate ThrustSSC Twin Rolls-Royce Spey 202 Jet Fans & Supersonic Afterburner Flames!
    if (this.carType === 'thrustssc') {
      const spdNorm = THREE.MathUtils.clamp((state.speed || 0) / 140, 0, 1.4);
      const fanSpin = (22 + spdNorm * 45) * dt;
      if (this.thrustSscFans) {
        this.thrustSscFans.forEach((f) => { f.rotation.z += fanSpin; });
      }
      if (this.thrustSscFlames) {
        const active = !state.engineOff && (state.boosting || state.throttle > 0.1 || spdNorm > 0.12);
        const flicker = 0.85 + Math.random() * 0.45;
        const lenScale = state.boosting ? 1.75 * flicker : (0.55 + spdNorm * 0.85) * flicker;
        this.thrustSscFlames.forEach((fg) => {
          fg.visible = active;
          if (active) fg.scale.set(0.92 + Math.random() * 0.16, 0.92 + Math.random() * 0.16, lenScale);
        });
      }
    }

    // 🚄🔥 Animate Japan L0 Maglev Jet Booster Flames & Articulated Back Car Curving!
    if (this.carType === 'railcar') {
      const spdNorm = THREE.MathUtils.clamp((state.speed || 0) / 145, 0, 1.35);
      const boostExtra = state.boosting ? 0.65 : 0;
      const flicker = 0.88 + Math.sin(performance.now() * 0.045) * 0.16;
      if (this.railCarJetFlames && this.railCarJetFlames.length > 0) {
        const lenScale = (0.28 + spdNorm * 1.15 + boostExtra) * flicker;
        const radScale = 0.72 + spdNorm * 0.35 + (state.boosting ? 0.25 : 0);
        this.railCarJetFlames.forEach((fg) => {
          fg.visible = (state.speed || 0) > 1.5 || !!state.boosting;
          fg.scale.set(radScale, radScale, lenScale);
        });
      }
      if (this.railCarRearPivot) {
        const curveBend = THREE.MathUtils.clamp(-(state.yawRate || 0) * 0.14, -0.22, 0.22);
        this.railCarRearPivot.rotation.y = THREE.MathUtils.lerp(
          this.railCarRearPivot.rotation.y,
          curveBend,
          Math.min(1, dt * 10)
        );
      }
    }

    // Tank Turret tracks steering; Excavator Hydraulic Joints bend smoothly with [6][7][8][9] OR automated Dig/Dump cycle!
    if (this.excavatorJoints) {
      const ej = this.excavatorJoints;
      if (ej.autoAnim) {
        ej.autoAnim.timer += dt;
        const t = ej.autoAnim.timer;
        if (ej.autoAnim.mode === 'dig') {
          if (t < 0.32) {
            // Dip boom & stick down to dig deep into the gravel/dirt!
            ej.boomAngle = 0.56;
            ej.stickAngle = -0.35;
            ej.bucketAngle = -0.55;
          } else if (t < 0.72) {
            // Curl bucket closed & hoist full gravel/dirt scoop up!
            ej.boomAngle = -0.28;
            ej.stickAngle = 0.32;
            ej.bucketAngle = 0.88;
          } else {
            ej.autoAnim = null;
          }
        } else {
          // Dump: reach forward & tip bucket wide open to pour gravel/dirt onto the floor!
          if (t < 0.42) {
            ej.boomAngle = 0.12;
            ej.stickAngle = -0.45;
            ej.bucketAngle = -0.95;
          } else if (t < 0.72) {
            ej.boomAngle = -0.12;
            ej.stickAngle = 0.05;
            ej.bucketAngle = 0.0;
          } else {
            ej.autoAnim = null;
          }
        }
      } else {
        const allowManual = state.speed < 8.5;
        if (allowManual) {
          if (state.key6) {
            ej.boomAngle += ej.boomDir * 1.45 * dt;
            if (ej.boomAngle > 0.65) { ej.boomAngle = 0.65; ej.boomDir = -1; }
            else if (ej.boomAngle < -0.55) { ej.boomAngle = -0.55; ej.boomDir = 1; }
          }
          if (state.key7) {
            ej.stickAngle += ej.stickDir * 1.75 * dt;
            if (ej.stickAngle > 0.85) { ej.stickAngle = 0.85; ej.stickDir = -1; }
            else if (ej.stickAngle < -0.75) { ej.stickAngle = -0.75; ej.stickDir = 1; }
          }
          if (state.key8) {
            ej.bucketAngle += ej.bucketDir * 2.2 * dt;
            if (ej.bucketAngle > 1.05) { ej.bucketAngle = 1.05; ej.bucketDir = -1; }
            else if (ej.bucketAngle < -0.95) { ej.bucketAngle = -0.95; ej.bucketDir = 1; }
          }
          if (state.key9) {
            ej.turretAngle += ej.turretDir * 1.65 * dt;
            if (ej.turretAngle > 1.35) { ej.turretAngle = 1.35; ej.turretDir = -1; }
            else if (ej.turretAngle < -1.35) { ej.turretAngle = -1.35; ej.turretDir = 1; }
          }
        }
      }
      ej.boomPivot.rotation.x = THREE.MathUtils.lerp(ej.boomPivot.rotation.x, ej.boomAngle, Math.min(1, dt * 12));
      ej.stickPivot.rotation.x = THREE.MathUtils.lerp(ej.stickPivot.rotation.x, ej.stickAngle, Math.min(1, dt * 12));
      ej.bucketPivot.rotation.x = THREE.MathUtils.lerp(ej.bucketPivot.rotation.x, ej.bucketAngle, Math.min(1, dt * 14));
      ej.turret.rotation.y = THREE.MathUtils.lerp(ej.turret.rotation.y, ej.turretAngle, Math.min(1, dt * 10));
    } else if ((this.carType === 'customcube' || this.carType === 'militarycube') && this.cubeShotgunTurret) {
      // 🔫 Aimable Giant Roof Shotgun Turret: hold [8]/[9] left/right or [6]/[7] up/down; auto-returns smoothly to straight normal when released!
      if (state.key8) {
        this.cubeShotgunYaw = THREE.MathUtils.clamp((this.cubeShotgunYaw || 0) + 2.0 * dt, -1.45, 1.45);
      } else if (state.key9) {
        this.cubeShotgunYaw = THREE.MathUtils.clamp((this.cubeShotgunYaw || 0) - 2.0 * dt, -1.45, 1.45);
      } else {
        this.cubeShotgunYaw = THREE.MathUtils.lerp(this.cubeShotgunYaw || 0, 0, Math.min(1, dt * 7));
      }
      if (state.key6) {
        this.cubeShotgunPitch = THREE.MathUtils.clamp((this.cubeShotgunPitch || 0) - 1.4 * dt, -0.55, 0.35);
      } else if (state.key7) {
        this.cubeShotgunPitch = THREE.MathUtils.clamp((this.cubeShotgunPitch || 0) + 1.4 * dt, -0.55, 0.35);
      } else {
        this.cubeShotgunPitch = THREE.MathUtils.lerp(this.cubeShotgunPitch || 0, 0, Math.min(1, dt * 7));
      }
      const targetTurretYaw = (this.cubeShotgunYaw || 0) + state.steerAngle * 0.45;
      this.cubeShotgunTurret.rotation.y = THREE.MathUtils.lerp(this.cubeShotgunTurret.rotation.y, targetTurretYaw, Math.min(1, dt * 10));
      if (this.cubeShotgunPitchGroup) {
        this.cubeShotgunPitchGroup.rotation.x = THREE.MathUtils.lerp(this.cubeShotgunPitchGroup.rotation.x, this.cubeShotgunPitch || 0, Math.min(1, dt * 10));
      }
      if (this.cubeShotgunRecoil > 0) {
        this.cubeShotgunRecoil = Math.max(0, this.cubeShotgunRecoil - dt * 5.2);
      }
      if (this.cubeShotgunBarrel) {
        this.cubeShotgunBarrel.position.z = -(this.cubeShotgunRecoil || 0) * 1.6;
      }
      if (this.cubeShotgunFlashTimer > 0) {
        this.cubeShotgunFlashTimer = Math.max(0, this.cubeShotgunFlashTimer - dt);
        if (this.cubeShotgunFlash) this.cubeShotgunFlash.visible = true;
      } else if (this.cubeShotgunFlash) {
        this.cubeShotgunFlash.visible = false;
      }
      // 🦔 Automatically extend & retract the sharp Underbody Steel Spikes beneath the Cube Shotgun!
      if (this.cubeUnderSpikes) {
        if (this.cubeSpikeDeployTimer > 0) {
          this.cubeSpikeDeployTimer = Math.max(0, this.cubeSpikeDeployTimer - dt);
          this.cubeUnderSpikes.visible = true;
          this.cubeUnderSpikes.position.y = THREE.MathUtils.lerp(this.cubeUnderSpikes.position.y, 0.34, Math.min(1, dt * 16));
        } else {
          this.cubeUnderSpikes.position.y = THREE.MathUtils.lerp(this.cubeUnderSpikes.position.y, 0.94, Math.min(1, dt * 10));
          if (this.cubeUnderSpikes.position.y > 0.9) this.cubeUnderSpikes.visible = false;
        }
      }
    } else if (this.tankTurret) {
      this.tankTurret.rotation.y = THREE.MathUtils.lerp(this.tankTurret.rotation.y, state.steerAngle * 0.72, Math.min(1, dt * 5));
    }

    // 🌊 Amphibious Water Transformation: wheels tilt diagonally + rear marine propeller slides out & spins on true amphibious vehicles ONLY!
    const isAmphibWater =
      !state.flying &&
      !state.jetMode &&
      !!state.isOnWater &&
      (!!(this.spec && this.spec.isAmphibious) ||
        (this.carType === 'monsterbus' && state.busDriveMode === 'amphibious'));
    this.amphibMorph = THREE.MathUtils.lerp(this.amphibMorph || 0, isAmphibWater ? 1 : 0, Math.min(1, dt * 6));

    const wheelSpin = (state.forwardSpeed / 0.4) * dt;
    const offW = 1 + (this.offroadMorph || 0) * 0.28;
    const offR = 1 + (this.offroadMorph || 0) * 0.22;
    for (const w of this.wheels) {
      // 🔥 Standing Burnout (Brake + Accel held together): car stops in place while rear wheels spin furiously!
      if (state.burnout) {
        w.spinGroup.rotation.x += w.front ? 0 : 44 * dt;
      } else {
        w.spinGroup.rotation.x += wheelSpin;
      }
      w.spinGroup.scale.set(offW, offR, offR);
      if (this.carType === 'flatsolar' && Math.abs(state.crabSteerAngle || 0) > 0.01) {
        w.pivot.rotation.y = state.crabSteerAngle;
      } else if (w.front) {
        w.pivot.rotation.y = state.steerAngle * 0.58;
      } else {
        w.pivot.rotation.y = 0;
      }
      // Tilt wheels horizontal in Flight Mode, OR tilt diagonally (~40°) in Amphibious Water Mode!
      const targetWheelTilt = state.flying
        ? (w.localPos.x < 0 ? 1.15 : -1.15)
        : isAmphibWater
          ? (w.localPos.x < 0 ? 0.68 : -0.68)
          : 0;
      w.pivot.rotation.z = THREE.MathUtils.lerp(w.pivot.rotation.z, targetWheelTilt, Math.min(1, dt * 6.5));
    }

    // Deployable Spinning 3D Rear Marine Propeller (slides out from rear stern on water!)
    if (!this.amphibPropGroup || this.amphibPropGroup.parent !== this.bodyGroup) {
      const pg = new THREE.Group();
      const metalMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.85, roughness: 0.22 });
      const bronzeMat = new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.82, roughness: 0.2, emissive: '#92400e', emissiveIntensity: 0.2 });
      const shroudMat = new THREE.MeshStandardMaterial({ color: '#0284c7', metalness: 0.6, roughness: 0.28 });

      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.35, 12), metalMat);
      shaft.rotation.x = Math.PI / 2;
      shaft.position.z = -0.35;
      const shroud = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.075, 10, 20), shroudMat);
      shroud.position.z = -0.95;

      const rotor = new THREE.Group();
      rotor.position.z = -0.95;
      const hub = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 12), bronzeMat);
      hub.rotation.x = -Math.PI / 2;
      rotor.add(hub);
      for (let b = 0; b < 4; b++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.46, 0.05), bronzeMat);
        const ang = (b / 4) * Math.PI * 2;
        blade.position.set(Math.cos(ang) * 0.26, Math.sin(ang) * 0.26, 0);
        blade.rotation.z = ang - Math.PI / 2;
        blade.rotation.y = 0.42;
        rotor.add(blade);
      }

      pg.add(shaft, shroud, rotor);
      pg.visible = false;
      this.bodyGroup.add(pg);
      this.amphibPropGroup = pg;
      this.amphibPropRotor = rotor;
    }

    if (this.amphibPropGroup) {
      const showProp = this.amphibMorph > 0.03;
      this.amphibPropGroup.visible = showProp;
      if (showProp) {
        const cfg =
          this.carType === 'megamonster'
            ? { zBase: -8.6, zOut: -2.4, y: 3.4, s: 2.8 }
            : this.carType === 'monsterbus' || this.carType === 'customcube'
              ? { zBase: -4.6, zOut: -1.35, y: 1.45, s: 1.55 }
              : this.carType === 'apc'
                ? { zBase: -3.1, zOut: -0.95, y: 0.95, s: 1.15 }
                : { zBase: -2.1, zOut: -0.82, y: 0.62, s: 0.95 };
        this.amphibPropGroup.position.set(0, cfg.y, cfg.zBase + cfg.zOut * this.amphibMorph);
        const sc = Math.max(0.05, cfg.s * this.amphibMorph);
        this.amphibPropGroup.scale.set(sc, sc, sc);
        if (this.amphibPropRotor) {
          this.amphibPropRotor.rotation.z += (14 + Math.abs(state.forwardSpeed) * 0.95) * dt;
        }
      }
    }

    // Deploy Tesla Roadster SpaceX Flight Wings & Vertical Hover Thrusters!
    const targetWingScale = state.flying ? 1.0 : 0.01;
    for (const fw of this.flightWings) {
      fw.group.scale.x = THREE.MathUtils.lerp(fw.group.scale.x, targetWingScale, Math.min(1, dt * 7));
    }
    for (const jet of this.hoverThrusters) {
      jet.visible = !!state.flying;
      if (state.flying) {
        const s = 0.8 + Math.random() * 0.55;
        jet.scale.set(0.9 + Math.random() * 0.2, s, 0.9 + Math.random() * 0.2);
      }
    }

    if (this.activeWingBlade && this.detachableParts.spoiler && !this.detachableParts.spoiler.detached) {
      const brakingHard = (state.braking || state.handbrake) && state.speed > 12 && !state.flying;
      const targetWingY = brakingHard ? 0.36 : state.speed > 26 ? 0.26 : 0.16;
      const targetWingPitch = brakingHard ? 0.58 : state.boosting ? 0.06 : 0.14;
      this.activeWingBlade.position.y = THREE.MathUtils.lerp(this.activeWingBlade.position.y, targetWingY, Math.min(1, dt * 8));
      this.activeWingBlade.rotation.x = THREE.MathUtils.lerp(this.activeWingBlade.rotation.x, targetWingPitch, Math.min(1, dt * 8));
    }

    // 🔴 [Space] & Braking: Blast bright crimson Brake Lights + Glowing Red Halos + Road Light!
    const braking = (state.braking || state.handbrake) && !state.flying;
    this.taillightMat.emissiveIntensity = braking ? 12.0 : 1.0;
    if (this.brakeLampMat) {
      this.brakeLampMat.color.set(braking ? '#ff1e38' : '#7f1d1d');
      this.brakeLampMat.emissiveIntensity = braking ? 13.0 : 0.2;
    }
    if (this.brakeHalos) {
      for (const h of this.brakeHalos) h.visible = braking;
    }
    if (this.customBrakeMats && this.customBrakeMats.length > 0) {
      for (const bm of this.customBrakeMats) {
        bm.emissiveIntensity = braking ? 12.0 : 1.0;
      }
    }
    if (this.brakePointLight) {
      this.brakePointLight.intensity = braking && this.carType !== 'railcube' ? 18.0 : 0;
    }
    this.brakeCalipers.forEach((m) => {
      m.emissiveIntensity = braking && Math.abs(state.speed) > 6 ? 2.8 : 0.05;
    });

    // ⚪ Going Back / Reverse Key ([S] / [↓]): Blast bright WHITE Reverse Lights + White Rear Road Light!
    const reversing = !!state.reversing && !state.flying;
    if (this.reverseLampMat) {
      this.reverseLampMat.color.set(reversing ? '#ffffff' : '#64748b');
      this.reverseLampMat.emissiveIntensity = reversing ? 13.0 : 0.05;
    }
    if (this.reverseHalos) {
      for (const h of this.reverseHalos) h.visible = reversing;
    }
    if (this.reversePointLight) {
      this.reversePointLight.intensity = reversing ? 16.0 : 0;
    }

    // ◀️▶️ [8] Left (+X) / [9] Right (-X) Bright Orange Turn Signal Flash + Glowing Orange Halos!
    const leftBlink = !!(state.turnBlinkOn && (state.turnSignal === 'left' || state.turnSignal === 'hazard'));
    const rightBlink = !!(state.turnBlinkOn && (state.turnSignal === 'right' || state.turnSignal === 'hazard'));
    if (this.turnLeftMat) {
      this.turnLeftMat.color.set(leftBlink ? '#ffa500' : '#78350f');
      this.turnLeftMat.emissiveIntensity = leftBlink ? 12.0 : 0.06;
    }
    if (this.turnRightMat) {
      this.turnRightMat.color.set(rightBlink ? '#ffa500' : '#78350f');
      this.turnRightMat.emissiveIntensity = rightBlink ? 12.0 : 0.06;
    }
    if (this.turnLeftHalos) {
      for (const h of this.turnLeftHalos) h.visible = leftBlink;
    }
    if (this.turnRightHalos) {
      for (const h of this.turnRightHalos) h.visible = rightBlink;
    }
    if (this.turnLeftLight) this.turnLeftLight.intensity = leftBlink ? 15.0 : 0;
    if (this.turnRightLight) this.turnRightLight.intensity = rightBlink ? 15.0 : 0;

    const jetBlueOnCar = !!(state.jetBlueFire && this.carType === 'customjet' && !state.jetMode);
    if (state.boosting || state.flying || jetBlueOnCar) {
      const flicker = 0.9 + Math.random() * 0.58;
      this.boostFlames.forEach((f) => {
        f.visible = true;
        if (jetBlueOnCar && f.material && f.material.color) {
          f.material.color.set('#38bdf8');
        }
        f.scale.set(
          (jetBlueOnCar ? 1.25 : 0.95) + Math.random() * 0.24,
          (jetBlueOnCar ? 1.25 : 0.95) + Math.random() * 0.24,
          flicker * (jetBlueOnCar ? 1.55 : state.boosting ? 1.35 : 0.85)
        );
      });
      this.boostLight.color.set(jetBlueOnCar ? '#38bdf8' : '#38bdf8');
      this.boostLight.intensity = jetBlueOnCar ? 18 + Math.random() * 7 : state.boosting ? 13 + Math.random() * 7 : 7;
      this.underglowLight.color.set('#38bdf8');
      this.underglowLight.intensity = 5.2;
    } else {
      this.boostFlames.forEach((f) => (f.visible = false));
      this.boostLight.intensity = 0;
      const modeGlows = {
        sport: ['#ef4444', 4.6],
        eco: ['#22c55e', 3.4],
        climb: ['#f59e0b', 4.0],
        amphibious: ['#06b6d4', 4.8],
      };
      if (this.carType === 'monsterbus' && state.busDriveMode && modeGlows[state.busDriveMode]) {
        const [col, inten] = modeGlows[state.busDriveMode];
        this.underglowLight.color.set(col);
        this.underglowLight.intensity = inten;
      } else {
        this.underglowLight.color.set('#0077ff');
        const isBusNoBlueGlow = this.carType === 'monsterbus' || this.carType === 'trackedbus' || this.carType === 'onewheelcube' || this.carType === 'rectmonster' || this.carType === 'rectcar';
        this.underglowLight.intensity = isBusNoBlueGlow ? 0 : 2.4;
      }
    }
    // 🟦⬜ Blue & White Rectangle Monster & Street Car: Bright Front Headlights + Top Brake Bar + [7]/[8] Orange Blinkers + [9] Active Rear Tail!
    if (this.carType === 'rectmonster' || this.carType === 'rectcar') {
      const isStreetRect = this.carType === 'rectcar';
      if (this.headlightSpot) {
        this.headlightSpot.position.set(0, isStreetRect ? 1.04 : 2.48, isStreetRect ? 2.55 : 2.78);
        this.headlightSpot.intensity = 42;
      }
      if (this.underglowLight) this.underglowLight.intensity = 0;
      if (this.brakePointLight) {
        this.brakePointLight.position.set(0, isStreetRect ? 1.54 : 3.12, isStreetRect ? -2.92 : -3.15);
        this.brakePointLight.intensity = braking ? 22.0 : 4.5;
      }
      if (this.rectMonsterTailGroup) {
        const targetTail = state.rectMonsterTailOpen && !state.jetMode ? 1 : 0;
        this.rectMonsterTailMorph = THREE.MathUtils.lerp(this.rectMonsterTailMorph || 0, targetTail, Math.min(1, dt * 8.5));
        const vis = this.rectMonsterTailMorph > 0.02;
        this.rectMonsterTailGroup.visible = vis;
        if (vis) {
          const m = this.rectMonsterTailMorph;
          if (isStreetRect) {
            this.rectMonsterTailGroup.position.set(0, 1.62 + m * 0.62, -2.18 - m * 0.32);
          } else {
            this.rectMonsterTailGroup.position.set(0, 3.24 + m * 0.85, -2.35 - m * 0.42);
          }
          if (this.rectMonsterTailBlade) {
            const targetPitch = braking ? 0.48 : state.boosting ? 0.04 : 0.16;
            this.rectMonsterTailBlade.rotation.x = THREE.MathUtils.lerp(
              this.rectMonsterTailBlade.rotation.x,
              targetPitch,
              Math.min(1, dt * 10)
            );
          }
        }
      }
    }
    // 🌈🏍️ Animate Flowing TRUE-RAINBOW LED Boards on Tilting Rectangle Bike, Rainbow Rectangle Street Car & Rainbow Monster Truck!
    if ((this.carType === 'monsterbike' || this.carType === 'rainbowmonster' || this.carType === 'rainbowtruck') && this.rainbowLightMats && this.rainbowLightMats.length > 0) {
      const nowSec = performance.now() * 0.001;
      const baseHue = (nowSec * 0.28) % 1.0;
      for (let i = 0; i < this.rainbowLightMats.length; i++) {
        const h = (baseHue + i / this.rainbowLightMats.length) % 1.0;
        this.rainbowLightMats[i].color.setHSL(h, 1.0, 0.52);
      }
      const isRm = this.carType === 'rainbowmonster';
      const isRt = this.carType === 'rainbowtruck';
      if (this.headlightSpot) {
        this.headlightSpot.position.set(0, isRm ? 1.04 : isRt ? 2.48 : 2.44, isRm ? 2.55 : isRt ? 2.82 : 2.45);
        this.headlightSpot.color.setHSL(baseHue, 0.85, 0.65);
        this.headlightSpot.intensity = 46;
      }
      if (this.underglowLight) {
        this.underglowLight.color.setHSL((baseHue + 0.33) % 1.0, 1.0, 0.5);
        this.underglowLight.intensity = state.boosting ? 8.5 : 5.8;
      }
      if (this.brakePointLight) {
        this.brakePointLight.position.set(0, isRm ? 1.04 : isRt ? 2.48 : 2.44, isRm ? -2.9 : isRt ? -3.1 : -2.65);
        this.brakePointLight.color.setHSL(braking ? 0.0 : (baseHue + 0.66) % 1.0, 1.0, 0.5);
        this.brakePointLight.intensity = braking ? 22.0 : 8.5;
      }
      if ((isRm || isRt) && this.rectMonsterTailGroup) {
        const targetTail = state.rectMonsterTailOpen && !state.jetMode ? 1 : 0;
        this.rectMonsterTailMorph = THREE.MathUtils.lerp(this.rectMonsterTailMorph || 0, targetTail, Math.min(1, dt * 8.5));
        const vis = this.rectMonsterTailMorph > 0.02;
        this.rectMonsterTailGroup.visible = vis;
        if (vis) {
          const m = this.rectMonsterTailMorph;
          if (isRt) {
            this.rectMonsterTailGroup.position.set(0, 3.24 + m * 0.85, -2.35 - m * 0.42);
          } else {
            this.rectMonsterTailGroup.position.set(0, 1.62 + m * 0.62, -2.18 - m * 0.32);
          }
          if (this.rectMonsterTailBlade) {
            const targetPitch = braking ? 0.48 : state.boosting ? 0.04 : 0.16;
            this.rectMonsterTailBlade.rotation.x = THREE.MathUtils.lerp(this.rectMonsterTailBlade.rotation.x, targetPitch, Math.min(1, dt * 10));
          }
        }
      }
    }
    // ☀️📐 Flat Solar 6-Wheel Car: NO lights by default, EXCEPT when toggled ON with [U]!
    if (this.carType === 'flatsolar') {
      const uOn = !!state.flatSolarLightsOn;
      if (this.flatSolarLightsGroup) this.flatSolarLightsGroup.visible = uOn;
      if (this.headlightSpot) {
        this.headlightSpot.position.set(0, 0.72, 2.9);
        this.headlightSpot.intensity = uOn ? 48 : 0;
      }
      if (this.brakePointLight) this.brakePointLight.intensity = uOn ? (braking ? 18 : 6) : 0;
      if (this.underglowLight) this.underglowLight.intensity = uOn ? 3.2 : 0;
      if (this.boostLight) this.boostLight.intensity = 0;
    } else if (state.extraHighBeams && this.headlightSpot) {
      this.headlightSpot.intensity = Math.max(this.headlightSpot.intensity, 65);
    }
    // 🟨 Gold 2m Cube: FRONT headlights stay ON, while rear brake light, underglow & boost glow stay OFF!
    // + Animate hydraulic wheel DOWN -> UP spring-kick motion when jumping!
    if (this.carType === 'onewheelcube') {
      if (this.headlightSpot) this.headlightSpot.position.set(0, 1.1, 1.08);
      if (this.brakePointLight) this.brakePointLight.intensity = 0;
      if (this.underglowLight) this.underglowLight.intensity = 0;
      if (this.boostLight) this.boostLight.intensity = 0;
      if (this.hiddenOneWheelPivot) {
        let targetWheelY = 0.87;
        if (this.cubeJumpAnimTimer > 0) {
          this.cubeJumpAnimTimer = Math.max(0, this.cubeJumpAnimTimer - dt);
          const elapsedJump = 0.55 - this.cubeJumpAnimTimer;
          if (elapsedJump < 0.16) {
            // Phase 1: Wheel shoots DOWN to push off the ground!
            const p = elapsedJump / 0.16;
            targetWheelY = THREE.MathUtils.lerp(0.87, 0.34, p);
          } else if (elapsedJump < 0.38) {
            // Phase 2: Wheel retracts UP back into the gold cube as the cube launches into the air!
            const p = (elapsedJump - 0.16) / 0.22;
            targetWheelY = THREE.MathUtils.lerp(0.34, 1.04, p);
          } else {
            // Phase 3: Settle smoothly back to resting height!
            const p = (elapsedJump - 0.38) / 0.17;
            targetWheelY = THREE.MathUtils.lerp(1.04, 0.87, p);
          }
        }
        this.hiddenOneWheelPivot.position.y = THREE.MathUtils.lerp(
          this.hiddenOneWheelPivot.position.y,
          targetWheelY,
          Math.min(1, dt * 24)
        );
      }
      // ✈️🔥 Animate [7] Retractable Left & Right Side Jet Engines sliding OUT & firing plasma afterburners!
      if (this.cubeJetGroup && this.cubeJetEngines) {
        const targetJet = this.cubeJetMode ? 1 : 0;
        this.cubeJetMorph = THREE.MathUtils.lerp(this.cubeJetMorph || 0, targetJet, Math.min(1, dt * 8.5));
        const jm = this.cubeJetMorph;
        this.cubeJetGroup.visible = jm > 0.03;
        if (jm > 0.03) {
          for (const eng of this.cubeJetEngines) {
            eng.pod.position.x = eng.side * (0.45 + 0.96 * jm);
            const sc = Math.max(0.05, jm);
            eng.pod.scale.set(sc, sc, sc);
          }
          for (const fan of this.cubeJetFans) {
            fan.rotation.z += dt * (24 + Math.abs(state.speed || 0) * 0.6);
          }
          const thrustScale = (state.boosting ? 1.6 : 1.0) + Math.random() * 0.35;
          for (const fl of this.cubeJetFlames) {
            fl.visible = jm > 0.35;
            fl.scale.set(0.95 + Math.random() * 0.18, 0.95 + Math.random() * 0.18, thrustScale * jm);
          }
        }
      }
    }

    // 🔥💙 Animate Monster Bus 3D Rear Flame Jets ([7] Orange Fire / [6] Blue Plasma Fire!)
    if (this.underbodyFlames && this.underbodyFlames.length > 0) {
      const blueOn = !!state.blueFire && !state.jetMode;
      const orangeOn = !!state.underbodyFire && !state.jetMode;
      const fireOn = blueOn || orangeOn;
      if (fireOn && this.rearFireOuterMat && this.rearFireInnerMat) {
        if (blueOn) {
          this.rearFireOuterMat.color.set('#0284c7');
          this.rearFireInnerMat.color.set('#e0f2fe');
        } else {
          this.rearFireOuterMat.color.set('#ff4500');
          this.rearFireInnerMat.color.set('#fef08a');
        }
      }
      this.underbodyFlames.forEach((fg, idx) => {
        fg.visible = fireOn;
        if (fireOn) {
          const sxy = 0.9 + Math.random() * 0.36;
          const sz = 0.95 + Math.random() * 0.72;
          fg.scale.set(sxy, sxy, sz);
          fg.rotation.z = Math.sin(performance.now() * 0.03 + idx) * 0.12;
        }
      });
      if (this.underbodyFireLight) {
        this.underbodyFireLight.color.set(blueOn ? '#38bdf8' : '#ff5500');
        this.underbodyFireLight.intensity = fireOn ? 26 + Math.random() * 14 : 0;
      }
    }

    if (this.health.front < 65 && this.health.front > 20) {
      if (Math.random() < 0.08) {
        this.hlRightMat.emissiveIntensity = Math.random() > 0.5 ? 2.6 : 0.1;
      }
    }

    for (let i = this.flyingDebris.length - 1; i >= 0; i--) {
      const d = this.flyingDebris[i];
      d.life -= dt;
      d.vel.y -= 24 * dt;
      d.mesh.position.addScaledVector(d.vel, dt);
      d.mesh.rotation.x += d.angVel.x * dt;
      d.mesh.rotation.y += d.angVel.y * dt;
      d.mesh.rotation.z += d.angVel.z * dt;

      if (d.mesh.position.y < d.groundY) {
        d.mesh.position.y = d.groundY;
        d.vel.y *= -0.42;
        d.vel.x *= 0.72;
        d.vel.z *= 0.72;
        d.angVel.multiplyScalar(0.75);
      }

      if (d.life <= 0) {
        this.scene.remove(d.mesh);
        this.flyingDebris.splice(i, 1);
      }
    }
  }
}

/**
 * 🚛 Parked Empty Monster Hauler Semi-Truck with Lowered Rear Loading Ramp!
 * Stays parked on the road after unloading the Monster Truck so the player can drive back & reload with [E]!
 */
export function createEmptyParkedHauler(paintHex = '#dc2626') {
  const g = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({ color: paintHex, metalness: 0.45, roughness: 0.22, clearcoat: 0.9 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.92, roughness: 0.16 });
  const deckMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.55, roughness: 0.6 });
  const hazardMat = new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#ca8a04', emissiveIntensity: 0.45, roughness: 0.35 });
  const cabGlass = new THREE.MeshPhysicalMaterial({ color: '#0f172a', metalness: 0.85, roughness: 0.15, transparent: true, opacity: 0.85 });
  const beaconMat = new THREE.MeshBasicMaterial({ color: '#f97316' });
  const tireMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.9 });
  const rimMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.85, roughness: 0.22 });

  // Tractor Cab
  const hood = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.35, 2.1), paint);
  hood.position.set(0, 1.55, 5.55);
  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.95, 1.05, 0.14), chromeMat);
  grille.position.set(0, 1.52, 6.62);
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.45, 0.36), chromeMat);
  bumper.position.set(0, 0.82, 6.68);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.65, 2.35, 2.4), paint);
  cab.position.set(0, 2.18, 3.65);
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.95, 0.12), cabGlass);
  windshield.position.set(0, 2.65, 4.86);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.22, 0.45), chromeMat);
  visor.position.set(0, 3.22, 4.95);
  [-1.42, 1.42].forEach((sx) => {
    const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 3.2, 10), chromeMat);
    stack.position.set(sx, 2.75, 2.55);
    const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.28, 10), beaconMat);
    beacon.position.set(sx * 0.62, 3.52, 3.8);
    g.add(stack, beacon);
  });

  // Empty Lowboy Flatbed Trailer + Glowing Guide Ring
  const deck = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.36, 9.6), deckMat);
  deck.position.set(0, 1.05, -2.1);
  const gooseNeck = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.55, 1.8), deckMat);
  gooseNeck.position.set(0, 1.28, 2.55);
  [-1.72, 1.72].forEach((rx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.38, 9.5), hazardMat);
    rail.position.set(rx, 1.32, -2.1);
    g.add(rail);
  });

  // Lowered Hydraulic Rear Loading Ramp touching the ground smoothly!
  const ramp = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.18, 3.6), deckMat);
  ramp.position.set(0, 0.54, -8.45);
  ramp.rotation.x = -0.32;
  const rampStripeL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 3.5), hazardMat);
  rampStripeL.position.set(-1.55, 0.56, -8.45);
  rampStripeL.rotation.x = -0.32;
  const rampStripeR = rampStripeL.clone();
  rampStripeR.position.x = 1.55;

  // Glowing Yellow Reload Marker Ring behind the lowered ramp!
  const reloadRing = new THREE.Mesh(
    new THREE.RingGeometry(2.2, 2.9, 24),
    new THREE.MeshBasicMaterial({ color: '#facc15', side: THREE.DoubleSide })
  );
  reloadRing.rotation.x = -Math.PI / 2;
  reloadRing.position.set(0, 0.12, -11.2);

  // 10 Semi-Truck & Lowboy Trailer Wheels
  const wGeo = new THREE.CylinderGeometry(0.58, 0.58, 0.46, 14);
  wGeo.rotateZ(Math.PI / 2);
  const rGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.49, 10);
  rGeo.rotateZ(Math.PI / 2);
  [5.55, 2.85, -2.4, -4.2, -5.9].forEach((wz) => {
    [-1.48, 1.48].forEach((wx) => {
      const w = new THREE.Mesh(wGeo, tireMat);
      w.position.set(wx, 0.58, wz);
      const r = new THREE.Mesh(rGeo, rimMat);
      r.position.set(wx, 0.58, wz);
      g.add(w, r);
    });
  });

  g.add(hood, grille, bumper, cab, windshield, visor, deck, gooseNeck, ramp, rampStripeL, rampStripeR, reloadRing);
  return g;
}
