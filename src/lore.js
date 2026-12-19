// Mined directly from 20 YouTube transcripts of @thedumbzone (433,026 words / 37.7 hours)
// Web-Only Uncensored Edition — Real Earlybird THC, Gameday TRT & Peptides, Cumulus BS, & Dumb Fucks!

export const LEVELS = [
  {
    level: 1,
    title: 'Garage Rookie',
    badge: '🎙️',
    subsReq: 0,
    harvestsReq: 0,
    upgradesReq: 0,
    needsDragonDen: false,
    perk: 'Starting High Atop Dan’s Garage',
    bonusCash: 0
  },
  {
    level: 2,
    title: '$6.90 Sub Hustler',
    badge: '💵',
    subsReq: 200,
    harvestsReq: 3,
    upgradesReq: 0,
    needsDragonDen: false,
    perk: '+$120 Bonus & +15% Harvest Cash',
    bonusCash: 120
  },
  {
    level: 3,
    title: 'DFW Heavyweight',
    badge: '🤠',
    subsReq: 550,
    harvestsReq: 8,
    upgradesReq: 2,
    needsDragonDen: false,
    perk: '+$250 Bonus & +20% Crop Speed',
    bonusCash: 250
  },
  {
    level: 4,
    title: 'Dragon Den Mogul',
    badge: '🐉',
    subsReq: 1200,
    harvestsReq: 14,
    upgradesReq: 4,
    needsDragonDen: true,
    perk: '+$500 Bonus & Faster Walk Speed',
    bonusCash: 500
  },
  {
    level: 5,
    title: 'PODCAST GOD',
    badge: '⚡',
    subsReq: 2500,
    harvestsReq: 20,
    upgradesReq: 6,
    needsDragonDen: true,
    perk: 'Golden Crown + Halo • 3× Harvests • John Deere Proof!',
    bonusCash: 1500
  }
];

export const CROPS = [
  {
    id: 'viewermail',
    key: '1',
    name: 'Viewer Mail',
    icon: '📬',
    cost: 10,
    reward: 28,
    subs: 14,
    growTime: 7,
    color: 0x3b82f6,
    accent: 0xffffff,
    tagline: 'VM Birthdays & Big Thursday Mailbag',
    harvestQuotes: [
      'Give the Dumb Fucks what they want! Viewer Mail harvested!',
      'Happy Birthday from Viewer Mail Birthdays!',
      'Big John emailed: can I still get carpet from the Dragon Den?'
    ]
  },
  {
    id: 'beeftuesday',
    key: '2',
    name: 'Beef Tuesday',
    icon: '🌶️',
    cost: 25,
    reward: 72,
    subs: 28,
    growTime: 10,
    color: 0xef4444,
    accent: 0xfacc15,
    tagline: "Dan's bullshit laundromat card & recycling beefs",
    harvestQuotes: [
      'Is this Beef Tuesday?! Fresh spicy complaints harvested!',
      "Dan's bullshit laundromat card rant just pulled huge numbers!",
      'Break down your fucking cardboard boxes!'
    ]
  },
  {
    id: 'cowboys',
    key: '3',
    name: 'Cowboys Corn',
    icon: '🏈',
    cost: 45,
    reward: 135,
    subs: 52,
    growTime: 13,
    color: 0x22c55e,
    accent: 0x92400e,
    tagline: 'Jerry Jones & Schotty postgame shitshow',
    harvestQuotes: [
      'Jerry postgame audio just went viral! Huge Cowboys harvest!',
      '50 minutes of Cowboys shitshow harvested — zero answers found!',
      'Offense tripped on its own dick again — subs are soaring!'
    ]
  },
  {
    id: 'deezpicks',
    key: '4',
    name: 'Deez Picks',
    icon: '🎃',
    cost: 75,
    reward: 270,
    bustReward: 35,
    subs: 85,
    growTime: 14,
    color: 0xf97316,
    accent: 0x111827,
    risky: true,
    tagline: 'Triple Play gamble — lose & wear the EARRING!',
    harvestQuotes: [
      'TRIPLE PLAY HIT!! High atop the standings, bitches!',
      'NO EARRING FOR YOU! Deez Picks cash-in!'
    ],
    bustQuotes: [
      'Shitty 1-and-9 weekend!! You are cursed with the GIANT GOLD EARRING!',
      'Tell that to the lady piercing your ear — Deez Picks BUST!'
    ]
  },
  {
    id: 'aubrey',
    key: '5',
    name: 'Aubrey Tree',
    icon: '🥅',
    cost: 125,
    reward: 375,
    subs: 130,
    growTime: 17,
    color: 0xeab308,
    accent: 0x1e3a8a,
    tagline: '65-yard bombs on The Brandon Aubrey Show',
    harvestQuotes: [
      'BOOM! 68-yarder straight through the uprights! The Brandon Aubrey Show!',
      'Still #1 in Opponent Starting Position! Massive harvest!'
    ]
  },
  {
    id: 'earlybird',
    key: '6',
    name: 'Earlybird THC',
    icon: '🌿',
    cost: 175,
    reward: 560,
    subs: 190,
    growTime: 19,
    color: 0x16a34a,
    accent: 0xa3e635,
    gummy: true,
    tagline: '2.5mg real THC — triggers Gummy Mode & slows Holly!',
    harvestQuotes: [
      '2.5 mills of REAL THC!! Not your grandpa’s CBD anymore, Blake!',
      'If you get drug tested at work, #1 quit that fucking job! Earlybird harvested!',
      'Taking the edge off with Earlybird THC! Holly’s John Deere just went slow-mo!'
    ]
  },
  {
    id: 'mbr',
    key: '7',
    name: 'MBR Melon',
    icon: '📼',
    cost: 240,
    reward: 820,
    subs: 260,
    growTime: 22,
    color: 0xfbbf24,
    accent: 0x7c3aed,
    tagline: 'Monthly Business Review golden audio vault',
    harvestQuotes: [
      'LEGENDARY MBR AUDIO MELON!! Best-of vault unlocked!',
      'Peace, love, treats, Dumb Fucks! Massive MBR haul!'
    ]
  }
];

export const GUMMY_THOUGHTS = [
  'Gummy thought: If women got morning wood, would it be called morning dew?',
  'Gummy thought: Why IS money laundering named after laundromats?',
  'Gummy thought: Peptide of the Month is literally the Bud of the Month Club.',
  'Gummy thought: If you get drug tested at work, #1 you should quit that job.',
  'Gummy thought: Every garage in DFW deserves a weed vending machine.',
  'Gummy thought: How the fuck did Cumulus think that TRO would hold up?',
  'Gummy thought: Not your grandpa’s CBD anymore — 2.5 mills of real THC!'
];

export const UPGRADES = [
  {
    id: 'plots_row2',
    label: '4 More Plots',
    sub: 'Unlock Middle Row',
    cost: 120,
    pos: [10.6, 0, 1.3],
    color: 0x22c55e
  },
  {
    id: 'hire_blake',
    label: 'Hire Blake',
    sub: 'Auto-Levels +25% Speed',
    cost: 180,
    pos: [-8.5, 0, -9.2],
    color: 0x3b82f6
  },
  {
    id: 'hire_henry',
    label: 'Intern Henry',
    sub: 'Auto-Harvests (No Mic)',
    cost: 240,
    pos: [8.8, 0, -9.2],
    color: 0xa855f7
  },
  {
    id: 'qualis_drone',
    label: 'Qualis Drone',
    sub: '"They Got Drones!" Auto-Waters',
    cost: 340,
    pos: [-13.2, 0, -3.5],
    color: 0x06b6d4
  },
  {
    id: 'earlybird_dispensary',
    label: 'Earlybird THC',
    sub: 'Weed Machine (+$15/s + Gummies)',
    cost: 380,
    pos: [13.6, 0, 12.5],
    color: 0x16a34a
  },
  {
    id: 'plots_row3',
    label: '4 Final Plots',
    sub: 'Full 12-Plot Farm',
    cost: 420,
    pos: [10.6, 0, -3.0],
    color: 0x22c55e
  },
  {
    id: 'zolis_stand',
    label: "Zoli's / Cane Rosso",
    sub: 'Wood Oven (+$12/s + Heal)',
    cost: 480,
    pos: [-13.2, 0, 2.5],
    color: 0xef4444
  },
  {
    id: 'sitin_chair',
    label: '$690 Sit-In Chair',
    sub: 'VIP Dumb Fucks Drop $690!',
    cost: 580,
    pos: [10.6, 0, 6.2],
    color: 0xf59e0b
  },
  {
    id: 'dragon_den',
    label: 'THE DRAGON DEN',
    sub: 'Gameday TRT Studio (2× Cash!)',
    cost: 900,
    pos: [0, 0, -9.5],
    color: 0xfacc15
  },
  {
    id: 'price_hike',
    label: '$6.90 → $9.60',
    sub: '"Thanks Bin Laden" (+40% All)',
    cost: 1200,
    pos: [12.0, 0, -8.5],
    color: 0xec4899
  },
  {
    id: 'fairlease_bow',
    label: 'FairLease Bow Car',
    sub: 'Big Red Bow (+$30/s & Speed)',
    cost: 1500,
    pos: [-13.2, 0, 8.5],
    color: 0xdc2626
  }
];

export const MOWER_QUOTES = [
  'Beep beep!! Coming through on my JOHN DEERE!!',
  'Dan!! Break down your fucking recycling boxes!!',
  'Get out of my mowing lane, Dumb Fuck!!',
  'Wait till I call CVS about this shitty lawn!!',
  'Steve Zahn would NEVER block my John Deere!!',
  'Eyes crossed, pedal down — MOWING THE YARD!!'
];

export const NPC_BANTER = {
  dan: [
    'Hello friends! Live to tape from high atop my garage.',
    'Watch out for Holly on her John Deere — eyes crossed and flying!',
    'Is this Beef Tuesday?! That laundromat card is total bullshit.',
    'Testosterone, whatever the fuck it is — Gameday Men’s Health!',
    'Still high atop the Deez Picks standings. Huh. Weird.',
    'Give the Dumb Fucks what they want! I want money.',
    'Pop a 2.5mg Earlybird THC gummy and take the edge off.',
    'Big red bows are in vogue at FairLease.org.'
  ],
  jake: [
    'What the fuck — can we curse? Yeah, we’re on the web!',
    'ACL surgery yesterday, Doc said 10%, dumb ass still rallied.',
    'No Puppet Productions applied for Cotton Bowl credentials. DENIED.',
    'This shit sucks. And it is a bad bit.',
    'The TRT juice works, man — no Mitchell Report for life!',
    'I will NEVER stop tweeting Chuck Cooperstein.',
    'JUMP over Holly’s John Deere for a stunt bonus!'
  ],
  blake: [
    'Checkin the levels! Keep those mics green, dammit!',
    'Here is Blake with that exact time.',
    'I am a straight NO guy to all of KT’s shitty fantasy leagues.',
    'Not your grandpa’s CBD anymore — Earlybird has real THC!'
  ],
  henry: [
    'Intern Henry is here as well. Still nowhere near a fucking mic.',
    'Uh... looks like our sit-in bailed after that Cowboys shitshow.',
    'Here is Intern Henry with his Birthday of the Day!',
    'I bowled a full game at the Christmas party. TC chickened out.'
  ],
  clayton: [
    'Foodie CK on the corner! Reddit and Discord are fighting again.',
    'Dan PLEASE stop playing full copyrighted songs — YouTube is gonna strike us!',
    'Popping a Zyn and watching the YouTube chat melt down.',
    'Fast-Foodie CK gives Zoli’s wood-fired pizza a 9.6 out of 10!'
  ],
  sirois: [
    'President of Fun checking in — sorry I’m late! Pass the Earlybirds!',
    'Team Dan & Mike: Stars and Scrubs!',
    'Wait, did we already start?! Sea Cow runs on Island Time!',
    'Cirque du Sirois live earring removal!'
  ],
  julie: [
    'Hello, I’m professional broadcaster Julie Dobbs! Don’t hug me.',
    'Live from Zoli’s Pizza — somebody grab me a slice!',
    'If you forgot how to use the 15-second rewind, that’s dumbzone.com!',
    'You guys are idiots and I love every second of it!'
  ],
  tc: [
    'Didn’t touch a bowling ball — too many people would see how bad I am.',
    'Go stream Treats! Jake and I worked way too hard on those sketches!',
    'It’s Just Banter, baby — professional version of talking.',
    'Why is Mike Sirois STILL not here yet?!'
  ]
};

export const EVIL_CAT_QUOTES = [
  'Meow!! No podcasts outside company time — corporate policy!!',
  'Hiss!! You guys technically resigned, meow!!',
  'I’m taking down your YouTube stream, Dumb Fucks! Meow!',
  'Bodhi hates me? Good! Corporate radio forever, hiss!'
];

export const SIROIS_LATE_QUOTES = [
  'Sorry I’m late!! Traffic on 35 — Sea Cow runs on Fun Time!',
  'Wait, did we already start?! My alarm didn’t go off!',
  'I’m here!! Did Cumulus already leave?! I totally had your back!',
  'Fashionably late! President of Fun never arrives on time!',
  'My bad guys — stopped for tacos & lost my sunglasses!'
];

export const VIEWER_MAIL_EMAILS = [
  {
    id: 'carpet',
    from: 'BigJohn_DFW@dumbmail.com',
    subject: 'Can I still get Dragon Den carpet??',
    body: 'Guys, now that you’re upgrading studios, can I buy a ripped-up square of carpet from the Dragon Den? Will pay cash.',
    choices: [
      {
        label: 'Sell him a stained 2×2 square ($90)',
        subs: 50,
        cash: 90,
        reply: 'Sold! Big John venmoed $90 for authentic garage carpet — subs love the hustle!'
      },
      {
        label: 'Ask live if he’s gonna sleep on it',
        subs: 75,
        cash: 25,
        reply: 'Dan & Jake roasted Big John for 12 minutes straight! Huge Viewer Mail clip (+75 Subs)!'
      },
      {
        label: 'Mail him a random Home Depot swatch',
        subs: 38,
        cash: 45,
        reply: 'Shady bit, decent laughs! +38 Subs & +$45!'
      }
    ]
  },
  {
    id: 'gummy_dew',
    from: 'Alex_Boxman@420df.com',
    subject: 'Gummy Thought (2.5mg Earlybird)',
    body: 'Dear Boxman — I popped two Earlybirds. If women got the equivalent of morning wood, would it be called morning dew?',
    choices: [
      {
        label: 'Read it live & plug Earlybird 2.5mg THC 🌿',
        subs: 80,
        cash: 40,
        gummy: true,
        reply: 'ALL-TIMER GUMMY THOUGHT!! Listeners are crying laughing (+80 Subs + Gummy Mode)!'
      },
      {
        label: 'Tell Blake to slam the "Shitty Bit" drop',
        subs: 42,
        cash: 15,
        reply: 'Blake hammered the drop — classic Dumb Zone banter (+42 Subs)!'
      },
      {
        label: 'Debate anatomy with Dan for 15 minutes',
        subs: 68,
        cash: 20,
        reply: 'Nobody learned anything, everybody subscribed! +68 Subs!'
      }
    ]
  },
  {
    id: 'laundromat',
    from: 'PlanoP1_69@beefmail.com',
    subject: 'Laundromat Card Scam!!',
    body: 'Dan, my laundromat made me pay $5 just for a plastic reload card before I could wash my underwear. Is this Beef Tuesday?!',
    choices: [
      {
        label: 'Unleash a 15-min Beef Tuesday rant 🌶️',
        subs: 78,
        cash: 30,
        reply: 'Dan went nuclear on bullshit plastic cards! Viral Beef Tuesday clip (+78 Subs)!'
      },
      {
        label: 'Ask Jake if that’s money laundering',
        subs: 88,
        cash: 20,
        reply: 'Jake owned up to thinking money laundering happens at laundromats! INSTANT CLASSIC (+88 Subs)!'
      },
      {
        label: 'Tell him to break down his boxes too',
        subs: 48,
        cash: 15,
        reply: 'Holly approves this message. +48 Subs!'
      }
    ]
  },
  {
    id: 'cottonbowl',
    from: 'TowelCartGuy@cottonbowl.org',
    subject: 'Secret Cotton Bowl Credentials?',
    body: 'Heard No Puppet Productions got DENIED by the Cotton Bowl. I drive the laundry cart — want me to sneak you in?',
    choices: [
      {
        label: 'Send Intern Henry (with no microphone)',
        subs: 85,
        cash: 25,
        reply: 'Henry got tackled at Gate B with zero audio! Best segment of the week (+85 Subs)!'
      },
      {
        label: 'Demand official press box access anyway',
        subs: 60,
        cash: 30,
        reply: 'Denied a second time live on air — Dumb Fucks are eating it up (+60 Subs)!'
      },
      {
        label: 'Rage-tweet Chuck Cooperstein instead',
        subs: 55,
        cash: 20,
        reply: 'Jake vows NEVER to stop tweeting Coop. +55 Subs!'
      }
    ]
  },
  {
    id: 'sitin_bail',
    from: 'CowboysDoomer@jerryworld.net',
    subject: 'Can I bail on my $690 Sit-In?!',
    body: 'The Cowboys just blew a 21-point lead. I’m scheduled to sit in tomorrow but I’m physically ill. Please let me reschedule!',
    choices: [
      {
        label: 'Reschedule him after a backup QB game',
        subs: 75,
        cash: 45,
        reply: 'Schedule by happiness! Listeners loved the compassion (+75 Subs & +$45)!'
      },
      {
        label: 'Non-refundable — bring Zoli’s pizza!',
        subs: 55,
        cash: 95,
        reply: 'He showed up sad with two pies! +55 Subs & +$95!'
      },
      {
        label: 'Give his chair to Mike Sirois',
        subs: 65,
        cash: 30,
        reply: 'Sirois showed up 40 minutes late to the free chair! +65 Subs!'
      }
    ]
  },
  {
    id: 'reddit_troll',
    from: 'AngryRedditor99@reddit.com',
    subject: 'There are only 5 people in Discord',
    body: 'Show fell off!! Zero sports charts, too much Blake, and why did you hike subs from $6.90 to $9.60?!',
    choices: [
      {
        label: 'Crown him Donkey of the Day live 🐴',
        subs: 84,
        cash: 35,
        reply: 'Publicly dunked on him for 10 minutes — Discord went WILD (+84 Subs)!'
      },
      {
        label: 'Have Foodie CK pop a Zyn & ban him',
        subs: 64,
        cash: 25,
        reply: 'Clayton handled the front lines in 4 seconds flat (+64 Subs)!'
      },
      {
        label: 'Say "Thanks a lot, Bin Laden" & move on',
        subs: 58,
        cash: 30,
        reply: 'Short, petty, pure Dan McDowell (+58 Subs)!'
      }
    ]
  },
  {
    id: 'vm_birthday',
    from: 'ForkliftSteve@dfwmail.com',
    subject: 'VM Birthday Shoutout for Dave!',
    body: 'It’s my buddy Dave’s 40th birthday! He listens to The Dumb Zone on a forklift. Drop him a quick birthday shoutout!',
    choices: [
      {
        label: 'Shout him out + "Quit if they drug test!"',
        subs: 82,
        cash: 40,
        reply: 'Dave honked the forklift horn on video! Viral clip (+82 Subs)!'
      },
      {
        label: 'Let Intern Henry read it from 15ft away',
        subs: 68,
        cash: 20,
        reply: 'Barely audible, 100% authentic Dumb Zone (+68 Subs)!'
      },
      {
        label: 'Just hit the "Don’t Hug Me" drop',
        subs: 48,
        cash: 25,
        reply: 'Julie Dobbs approved! +48 Subs!'
      }
    ]
  },
  {
    id: 'holly_mower',
    from: 'SouthlakeNeighbor@nextdoor.com',
    subject: 'WHO IS MOWING AT 7 AM?!',
    body: 'Your wife just roared past my mailbox on a green John Deere smiling with her eyes crossed. Also Dan, break down your boxes!',
    choices: [
      {
        label: 'Defend Holly — she’s old school! 🚜',
        subs: 90,
        cash: 30,
        reply: 'Holly honked the John Deere outside the studio window! Hall-of-Fame email (+90 Subs)!'
      },
      {
        label: 'Blame Steve Zahn immediately',
        subs: 68,
        cash: 25,
        reply: 'Classic McDowell deflection (+68 Subs)!'
      },
      {
        label: 'Offer him a free 2.5mg Earlybird gummy',
        subs: 62,
        cash: 35,
        gummy: true,
        reply: 'Neighbor chilled right out! +62 Subs & Gummy Mode!'
      }
    ]
  }
];

export const SPONSOR_DEALS = [
  {
    id: 'deal_qualis',
    name: 'Qualis Roofing',
    icon: '🛸',
    subsReq: 100,
    cooldown: 28,
    tagline: '"They’ve got roof drones, baby!"',
    pitches: [
      {
        label: 'Hype up their roof-inspecting DRONES!',
        cash: 155,
        subs: 25,
        result: 'Qualis loved the drone hype! Check cleared for +$155!'
      },
      {
        label: 'Ad-lib a terrible jingle on the spot',
        cash: 115,
        subs: 40,
        result: 'Awful jingle, hilarious radio — Qualis paid +$115 & fans loved it!'
      }
    ]
  },
  {
    id: 'deal_zolis',
    name: "Zoli's / Cane Rosso",
    icon: '🍕',
    subsReq: 180,
    cooldown: 32,
    tagline: 'Pilf Catering wood-fired pizza oven!',
    pitches: [
      {
        label: 'Pitch a Live Remote Show from Zoli’s (+1 ❤️)',
        cash: 225,
        subs: 35,
        heal: true,
        result: 'Zoli’s booked the remote & sent hot pies! +$225 & +1 ❤️!'
      },
      {
        label: 'Have Foodie CK rate the crust 9.6/10',
        cash: 185,
        subs: 45,
        heal: true,
        result: 'Foodie CK crushed the food read! +$185 & +1 ❤️!'
      }
    ]
  },
  {
    id: 'deal_earlybird',
    name: 'Earlybird THC Gummies',
    icon: '🌿',
    subsReq: 300,
    cooldown: 35,
    tagline: '"2.5 mills of REAL THC — not your grandpa’s CBD!"',
    pitches: [
      {
        label: '"If you get drug tested, quit that fucking job!"',
        cash: 340,
        subs: 55,
        gummy: true,
        result: 'Earlybird sales EXPLODED!! +$340 Cash + Gummy Mode!'
      },
      {
        label: 'Read a live Gummy Thought mid-spot',
        cash: 280,
        subs: 70,
        gummy: true,
        result: 'Peak stoner podcasting! +$280 Cash & +70 Subs!'
      }
    ]
  },
  {
    id: 'deal_community',
    name: 'Community Mechanical',
    icon: '❄️',
    subsReq: 520,
    cooldown: 38,
    tagline: '"Cold in the D! Ask for Travis!"',
    pitches: [
      {
        label: 'Tell DFW to sign up for Preventative Maintenance',
        cash: 450,
        subs: 45,
        result: 'Travis wired the sponsorship check! +$450 Cash!'
      },
      {
        label: 'Joke that even Brandon Aubrey uses them',
        cash: 390,
        subs: 65,
        result: 'All-Pro kicker endorsement worked like magic! +$390 Cash!'
      }
    ]
  },
  {
    id: 'deal_fairlease',
    name: 'FairLease.org',
    icon: '🎀',
    subsReq: 850,
    cooldown: 42,
    tagline: '"Lease in December & get a nice Big Red Bow!"',
    pitches: [
      {
        label: 'Promise a giant Big Red Bow on every lease!',
        cash: 640,
        subs: 65,
        speed: true,
        result: 'FairLease deal closed!! +$640 Cash + Speed Boost!'
      },
      {
        label: 'Roast shady car dealerships for 5 minutes',
        cash: 560,
        subs: 85,
        speed: true,
        result: 'FairLease loved it! +$560 Cash & +85 Subs!'
      }
    ]
  },
  {
    id: 'deal_gameday',
    name: "Gameday Men's Health",
    icon: '💉',
    subsReq: 1200,
    cooldown: 45,
    tagline: '"Testosterone, whatever the fuck it is — TRT & Peptides!"',
    pitches: [
      {
        label: 'Call Peptide of the Month "Bud of the Month Club"',
        cash: 950,
        subs: 110,
        heal: true,
        result: 'MASSIVE GAMEDAY DEAL!! +$950 Cash, +110 Subs & Full Juice!'
      },
      {
        label: '"The juice works — no Mitchell Report for life!"',
        cash: 820,
        subs: 140,
        heal: true,
        result: 'Studio naming rights renewed!! +$820 Cash & +140 Subs!'
      }
    ]
  }
];

export const SOUNDBOARD_DROPS = {
  nopuppet: {
    text: 'NO PUPPET!! NO PUPPET!!',
    chat: 'JakeKemp_ACL: "No puppet! You\'re the puppet!"',
    color: '#ffe066'
  },
  curse: {
    text: 'WHAT THE FUCK — CAN WE CURSE?!',
    chat: 'Origin Video: "What the fuck — can we curse? Yeah we probably can!"',
    color: '#fb7185'
  },
  gummy: {
    text: '🌿 GUMMY THOUGHT (2.5MG THC)',
    chat: 'Earlybird THC: "Not your grandpa\'s CBD — 2.5 mills of REAL THC!"',
    color: '#86efac'
  },
  badbit: {
    text: '🚨 SHITTY BAD BIT!! 🚨',
    chat: 'DanMcDowell: "Count the bad bits — that is a fucking bad bit."',
    color: '#ff6b6b'
  },
  donthug: {
    text: "DON'T HUG ME.",
    chat: 'Soundboard: "Don\'t hug me. Now on to today\'s program."',
    color: '#7dd3fc'
  },
  cottonbowl: {
    text: 'COTTON BOWL CREDENTIAL: DENIED ❌',
    chat: 'JakeKemp_ACL: "No Puppet Productions submitted a Cotton Bowl request. Officially denied."',
    color: '#f87171'
  },
  treats: {
    text: 'PEACE, LOVE, TREATS, DUMB FUCKS! 🎬',
    chat: 'Treats Special: "Our dads really worked hard on this, so you better like them!"',
    color: '#46e878'
  }
};

export const CODEX_ENTRIES = [
  {
    title: '🚜 Holly McDowell on Her John Deere',
    body: 'Dan’s wife Holly loves mowing the yard on her green & yellow John Deere riding lawn mower — smiling wide, eyes crossed, zero brakes. Dodge or vault over her for +$25!',
    stat: 'Verbatim DZ 11-20-26 & 11-30-26'
  },
  {
    title: '🌿 Earlybird THC & Gummy Thoughts',
    body: 'Not your grandpa’s CBD anymore: 2.5mg of real THC! Plant Earlybird THC or buy the Weed Vending Machine to trigger Gummy Mode (heals ❤️, slows Holly’s John Deere, drops Gummy Thoughts). "If you get drug tested at work, #1 quit that job!"',
    stat: 'Verbatim DZ 8-5-26, 11-25-26 & 12-18-26'
  },
  {
    title: '💉 Gameday Men’s Health TRT & Dragon Den',
    body: '"Testosterone, whatever the fuck it is!" — Upgraded from Dan’s garage to the downtown Gameday Men’s Health Studio ("The Dragon Den") with Sermorelin Peptide of the Month ("like the Bud of the Month Club") & ripped-up carpet squares.',
    stat: '60+ Dragon Den / TRT & Peptide hits'
  },
  {
    title: '⚡ Cumulus (Evil Lightning Storm Boss)',
    body: 'In 2023 Dan & Jake fought Cumulus/Susquehanna over a bullshit non-compete cease-and-desist — winning when a federal judge denied the TRO. Cumulus rolls in hurling 3D lightning bolts & C&D papers — smash TRO DENIED for +$110!',
    stat: '2023 Origin Lore + Lawyer Roundtables'
  },
  {
    title: '🕒 Mike Sirois (Always Shows Up Late)',
    body: 'The "President of Fun" (Sea Cow) never arrives on time — strolling up the driveway 30+ seconds after the show starts or right after Cumulus raids end, tossing belated Fun Bonuses & excuses!',
    stat: 'Stars & Scrubs • Fun Friday Regular'
  },
  {
    title: 'Jake’s ACL Surgery Rally',
    body: 'Jake Kemp had ACL surgery on Dec 16, 2026 ("Doc said 10%") and still rallied onto the Dec 17 episode wearing his blue knee brace alongside Mike Sirois.',
    stat: '55 ACL / 37 surgery mentions'
  },
  {
    title: 'DeeZ Picks & The Earring Curse',
    body: 'Weekly NFL/Cowboys Triple Play contest with Dan & Sirois, Jake & TC, and Blake & KT. Finish last and wear a giant gold earring from the Super Bowl until the Hall of Fame Game.',
    stat: '70 triple play / 34 earring hits'
  },
  {
    title: 'Intern Henry (Not Near a Fucking Mic)',
    body: 'Introduced almost every episode as "Intern Henry is here as well, not near a mic" — tracks sit-in reschedules after Cowboys losses and drops Birthday of the Day.',
    stat: '130 Henry / 21 Intern Henry hits'
  },
  {
    title: 'Cotton Bowl Credential: DENIED',
    body: 'Revealed on DZ 12-17-26: No Puppet Productions officially submitted a media credential request to the Cotton Bowl. Immediately denied.',
    stat: 'Verbatim DZ 12-17-26'
  },
  {
    title: '😼 Evil Cat (Bodhi Hates Him!)',
    body: 'Sneaky corporate-jacketed caricature Cat villain who prowls onto Dan’s yard hissing non-compete rules and sabotaging cash/subs — Ghost Bodhi goes ballistic barking at him from his memorial bench until you boot Cat off the farm (+$95)!',
    stat: 'Arch-Nemesis of Bodhi & No Puppet'
  },
  {
    title: '🥛🚚 Sarah Hepola’s Milk Truck',
    body: 'Rolls cheerfully up Dan’s driveway from time to time — honk honk! Walk over and press E to grab fresh milk for +$60 Cash, +25 Subs, and a full ❤️ Morale heal!',
    stat: 'Guest Star Cameo • Free Milk Delivery'
  },
  {
    title: '🎙️ Julie Dobbs, TC Fleming & Clayton',
    body: 'Professional broadcaster Julie Dobbs ("Don’t hug me"), IJB/Treats co-creator TC Fleming (refuses to touch a bowling ball), and Foodie CK hang out around the yard dropping show banter!',
    stat: 'Live from Zoli’s & The Dragon Den'
  },
  {
    title: 'Kip (The Licker) & RIP Bodhi',
    body: 'Dan’s dogs from the garage-broadcast days — Kip follows you around licking your ankles (-$4) until you pet him for +1 ❤️ and a 10s Zoomies speed boost!',
    stat: '24 Kip hits across 10/20 eps'
  }
];
