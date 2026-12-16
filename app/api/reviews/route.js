import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

/* =====================================================================
   SETTINGS (Cost Optimized, Fast & Hard-Locked Model)
   ===================================================================== */
const MODEL = 'gemini-3.5-flash-lite'; // Hard-locked: sabse fast aur sasta model
const MAX_ROUNDS = 2;                   // 1 single call; fail hone par sirf 1 retry round
const CALL_TIMEOUT_MS = 12000;          // 12 second timeout
const MAX_OUTPUT_TOKENS = 560;          // 1 to 8 lines ke liye proper token cap
const HISTORY_SIZE = 120;               // Server memory: pichhle 120 reviews track honge
const RECENT_WINDOW = 25;               // Lagatar 25-50 reviews me pattern repeat nahi hoga

/* =====================================================================
   BUSINESS PACK  (Client: Arjit Mehandi & Tattoo Artist, Lucknow, UP)
   Verified Address: Vikas Khand 1, Patrakar Puram, Gomti Plaza,
                     near Prakash Fashion, Vikas Khand, Gomti Nagar,
                     Lucknow, Uttar Pradesh
   Verified Phone: +91 70421 72687 | Rating: 5.0★ (329 Reviews)
   Established: 2015 | Timings: Open 24 Hours | Category: Mehndi Designer
   100% Verified Services & Specialties Analyzed from Profile & Services List:
   1. Bridal, Engagement & Occasion Mehndi:
      - Bridal Mehndi (Full hands & legs) & Bridal Henna
      - Engagement Mehndi & Sangeet / Mehndi Ceremony Artist
      - Karwa Chauth Mehndi, Baby Shower Mehndi & Birthday/Kitty Party Mehndi
   2. Mehndi Design Styles:
      - Marwadi designs, Rajasthani Mehndi design, Arabic Mehndi design
      - Floral & engagement patterns, Simple Mehndi design
      - 3D Art Mehndi & Tattoo Style Mehndi
   3. Home Visit & Studio Convenience:
      - Mehndi Artist at Home & Home Visit Mehndi Artist in Lucknow
      - Studio sessions at Gomti Plaza, Patrakar Puram, Gomti Nagar (Open 24 Hours)
   4. Tattoo Work & Body Piercing:
      - Custom tattoo artist & studio work alongside henna art
      - Body piercing services with neat, hygienic care
   ===================================================================== */
const OWNER_NAME = process.env.OWNER_NAME || 'Arjit';
const SHOP_WORD = 'mehandi design, henna art, tattoo and piercing studio';
const PRODUCT_WORD = 'bridal mehandi (full hands & legs), engagement or sangeet mehandi, Karwa Chauth, baby shower or party mehandi, Marwadi, Rajasthani, Arabic, floral or 3D art mehandi, home visit service, a tattoo or body piercing';

// Mehndi, Tattoo & Piercing Category groups (MODEL_SERIES):
const MODEL_SERIES = [
  { n: 'bridal mehandi|bridal henna|full hands|legs|dulhan|shaadi',            w: 10, variants: [['Bridal Mehndi (Full Hands & Legs)', 5], ['Bridal Henna Design', 4]] },
  { n: 'engagement|sangeet|karwa chauth|baby shower|kitty party|birthday',     w: 9,  variants: [['Engagement & Sangeet Mehndi', 5], ['Karwa Chauth & Baby Shower Mehndi', 4]] },
  { n: 'marwadi|rajasthani|arabic|floral|simple mehandi|3d art|tattoo style',   w: 10, variants: [['Marwadi & Rajasthani Mehndi', 5], ['Arabic & Floral Mehndi', 4], ['3D Art & Tattoo Style Mehndi', 4]] },
  { n: 'home visit|mehandi at home|studio|24 hours|dark stain',                w: 8,  variants: [['Home Visit Mehndi Artist in Lucknow', 5], ['24-Hour Studio Session in Gomti Nagar', 3]] },
  { n: 'tattoo|tattoos|piercing|body piercing|ink',                              w: 8,  variants: [['Custom Tattoo Work', 5], ['Body Piercing Service', 4]] },
];

// Dedicated Local SEO Keywords covering Gomti Nagar, Patrakar Puram, Vikas Khand 1 & Lucknow
const SEO_KEYWORDS = [
  'best mehandi artist in Patrakar Puram Lucknow',
  'Arjit Mehandi and Tattoo Artist Lucknow',
  'bridal mehandi artist in Gomti Nagar Lucknow',
  'mehandi artist at home in Lucknow Uttar Pradesh',
  'best mehandi designer in Vikas Khand 1 Gomti Nagar',
  'Marwadi and Rajasthani mehandi in Lucknow',
  'Arabic and 3D art mehandi in Gomti Nagar Lucknow',
  'engagement and sangeet mehandi artist in Lucknow',
  'tattoo artist in Patrakar Puram Gomti Nagar Lucknow',
  'body piercing and tattoo studio in Lucknow',
  'Karwa Chauth and baby shower mehandi in Lucknow',
  'home visit mehandi artist in Gomti Nagar Lucknow',
  'trusted mehandi studio in Lucknow since 2015',
  'full hands and legs bridal mehandi in Lucknow',
  'best mehandi artist near Gomti Plaza Lucknow',
  'top rated mehandi and tattoo artist in Lucknow',
  'simple and floral mehandi in Patrakar Puram Lucknow',
  '24 hour mehandi and tattoo artist in Lucknow',
];

const KEYWORD_PLACEMENTS = [
  'in the first half of the review (never as the very first words)',
  'somewhere naturally in the middle of the review',
  'near the end of the review',
  'wherever it blends most naturally into a sentence',
];

// Topics: id, prompt text, aur check regex — 100% matched to Arjit Mehandi & Tattoo Artist
const TOPICS = {
  location: {
    id: 'location',
    text: 'the convenient Lucknow studio location: easy to spot at Gomti Plaza near Prakash Fashion in Vikas Khand 1, Patrakar Puram, Gomti Nagar, Lucknow, Uttar Pradesh',
    must: /lucknow|gomti nagar|patrakar puram|vikas khand|gomti plaza|prakash fashion|uttar pradesh|location|studio/i,
  },
  bridal_mehandi: {
    id: 'bridal_mehandi',
    text: 'intricate Bridal Mehndi (full hands & legs) and bridal henna: fine detailing, delicate motifs and rich, deep stain that looked gorgeous for wedding ceremonies and photos',
    must: /bridal|dulhan|wedding|henna|mehandi|mehndi|hands|legs|stain|colour|color|intricate|detail/i,
  },
  engagement_occasions: {
    id: 'engagement_occasions',
    text: 'engagement, sangeet, Karwa Chauth, baby shower and party mehandi: clean, stylish patterns suited for engagement, sangeet/mehandi ceremony, Karwa Chauth, baby shower and birthday/kitty parties',
    must: /engagement|sangeet|karwa chauth|baby shower|birthday|kitty party|ceremony|occasion|festive|mehandi|mehndi/i,
  },
  design_styles_3d: {
    id: 'design_styles_3d',
    text: 'versatile mehandi styles: authentic Marwadi and Rajasthani designs, flowing Arabic patterns, delicate floral & simple designs, plus 3D art mehandi and tattoo-style mehandi',
    must: /marwadi|rajasthani|arabic|floral|simple|3d|tattoo style|design|designs|pattern|patterns|mehandi|mehndi/i,
  },
  home_visit_service: {
    id: 'home_visit_service',
    text: 'convenient home visit and at-home mehandi service: artist comes to home in Lucknow comfortably for brides, families and group events without travel stress',
    must: /home|home visit|at home|visit|convenient|comfortable|family|event|mehandi|mehndi/i,
  },
  tattoo_piercing: {
    id: 'tattoo_piercing',
    text: 'tattoo work and body piercing: neat, steady tattoo artwork and clean, careful body piercing done with hygiene and patience',
    must: /tattoo|tattoos|piercing|body piercing|ink|design|clean|hygien|steady|artist/i,
  },
  stain_neatness: {
    id: 'stain_neatness',
    text: 'fine linework and dark lasting henna stain: crisp strokes, neat spacing and deep colour development that stayed vibrant',
    must: /stain|colour|color|dark|neat|fine|line|lines|detail|detailing|finish|work/i,
  },
  artist_behaviour: {
    id: 'artist_behaviour',
    text: 'polite, patient artist and smooth coordination: Arjit and team listen to custom design ideas patiently, keep calm during long bridal sittings and stay punctual',
    must: /arjit|artist|team|patient|polite|friendly|helpful|punctual|on time|calm|behaviour|behav/i,
  },
  repeat: {
    id: 'repeat',
    text: 'trusted Lucknow artist since 2015: families in Gomti Nagar and Patrakar Puram keep coming back for weddings, festivals, home visits and tattoos',
    must: /again|regular|always|often|repeat|family|recommend|2015|years|trust|trusted/i,
  },
};

// Frontend arjit-mehandi-tattoo-lucknow/app/page.js ke exact short chip labels (strict isolation + compact fit)
const CHIPS = {
  'All': {
    id: 'chip_all',
    text: 'overall mehandi design, bridal & occasion henna, home visit and tattoo/piercing experience at Arjit Mehandi & Tattoo Artist in Lucknow',
    must: /mehandi|mehndi|henna|tattoo|piercing|design|lucknow|gomti nagar|patrakar puram|stain|artist/i,
  },
  'Bridal Mehndi': {
    id: 'chip_bridal_mehandi',
    text: 'intricate bridal mehandi (full hands & legs) and bridal henna with fine detailing and rich colour',
    must: /bridal|dulhan|wedding|henna|mehandi|mehndi|hands|legs|stain/i,
    forbid: /tattoo|piercing|body piercing|baby shower|kitty party|arabic|rajasthani/i,
    strictRule: 'Focus strictly on Bridal Mehndi (full hands & legs) and Bridal Henna. Do NOT mention tattoos, body piercing, baby shower, kitty party, Arabic, or Rajasthani styles.',
    personas: [
      'a bride from Gomti Nagar Lucknow who got full hands and legs bridal mehandi done here, glowing and heartfelt tone',
      'a family member of a Lucknow bride praising the intricate bridal henna detailing and deep colour stain, warm and appreciative tone',
    ],
    buyerLines: [
      'You got bridal mehandi on full hands and legs done here.',
      'You ordered bridal henna for a wedding in Lucknow.',
    ],
    openers: [
      'start with getting bridal mehandi done at Arjit Mehandi & Tattoo Artist in Lucknow',
      'start with how intricate the bridal henna detailing looked across full hands and legs',
    ],
    middleFlows: [
      'highlight the fine bridal motifs, neat linework and rich dark stain that stood out in wedding photos',
    ],
    seoKeywords: [
      'bridal mehandi artist in Gomti Nagar Lucknow',
      'full hands and legs bridal mehandi in Lucknow',
      'best mehandi artist in Patrakar Puram Lucknow',
      'Arjit Mehandi and Tattoo Artist Lucknow',
    ],
  },
  'Engagement & Sangeet': {
    id: 'chip_engagement_sangeet',
    text: 'stylish engagement mehandi and sangeet / mehandi ceremony designs',
    must: /engagement|sangeet|ceremony|mehandi|mehndi|occasion/i,
    forbid: /tattoo|piercing|body piercing|baby shower|karwa chauth|kitty party/i,
    strictRule: 'Focus strictly on Engagement Mehndi and Sangeet / Mehndi Ceremony designs. Do NOT mention tattoos, body piercing, Karwa Chauth, baby shower, or kitty party.',
    personas: [
      'a bride-to-be in Lucknow who got engagement and sangeet mehandi done here, excited and happy with the neat patterns',
      'a sister or relative attending a sangeet mehandi function in Gomti Nagar, upbeat and genuine tone',
    ],
    buyerLines: [
      'You got engagement and sangeet ceremony mehandi done here.',
      'You booked mehandi for an engagement celebration in Lucknow.',
    ],
    openers: [
      'start with getting engagement or sangeet mehandi done at Arjit Mehandi & Tattoo Artist',
      'start with how neat and flattering the mehandi design looked for the engagement / sangeet ceremony',
    ],
    middleFlows: [
      'mention the clean patterns, comfortable sitting and nice colour stain for the engagement and sangeet event',
    ],
    seoKeywords: [
      'engagement and sangeet mehandi artist in Lucknow',
      'best mehandi artist in Patrakar Puram Lucknow',
      'Arjit Mehandi and Tattoo Artist Lucknow',
    ],
  },
  'Karwa Chauth & Occasions': {
    id: 'chip_occasions',
    text: 'festive Karwa Chauth mehandi, baby shower mehandi and birthday / kitty party mehandi',
    must: /karwa chauth|baby shower|birthday|kitty party|festive|mehandi|mehndi/i,
    forbid: /tattoo|piercing|body piercing|bridal/i,
    strictRule: 'Focus strictly on Karwa Chauth mehandi, Baby Shower mehandi, or Birthday / Kitty Party mehandi. Do NOT mention bridal mehandi, tattoos, or body piercing.',
    personas: [
      'a woman in Lucknow getting Karwa Chauth or baby shower mehandi done, warm and happy with the neat design and timely work',
      'a host or guest at a birthday or kitty party in Gomti Nagar enjoying clean festive mehandi designs',
    ],
    buyerLines: [
      'You got Karwa Chauth / baby shower mehandi applied here.',
      'You had festive mehandi done for a baby shower or kitty party in Lucknow.',
    ],
    openers: [
      'start with getting festive mehandi for Karwa Chauth, baby shower or a party in Lucknow',
      'start with how clean and timely the mehandi work was for your special occasion',
    ],
    middleFlows: [
      'highlight the neat motifs, patient sitting and pleasant experience for the occasion',
    ],
    seoKeywords: [
      'Karwa Chauth and baby shower mehandi in Lucknow',
      'best mehandi designer in Vikas Khand 1 Gomti Nagar',
      'Arjit Mehandi and Tattoo Artist Lucknow',
    ],
  },
  'Marwadi & Rajasthani': {
    id: 'chip_marwadi_rajasthani',
    text: 'traditional Marwadi and Rajasthani mehandi designs with fine ethnic detailing',
    must: /marwadi|rajasthani|traditional|mehandi|mehndi|design/i,
    forbid: /tattoo|piercing|body piercing|arabic|3d/i,
    strictRule: 'Focus strictly on Marwadi and Rajasthani mehandi designs. Do NOT mention Arabic, 3D art mehandi, tattoos, or body piercing.',
    personas: [
      'a client in Lucknow who loves traditional Marwadi and Rajasthani mehandi patterns and was impressed by the fine ethnic detailing',
    ],
    buyerLines: [
      'You got traditional Marwadi and Rajasthani mehandi designed here.',
    ],
    openers: [
      'start with choosing Marwadi or Rajasthani mehandi at Arjit Mehandi & Tattoo Artist in Lucknow',
      'start with how authentic and detailed the Marwadi / Rajasthani patterns looked',
    ],
    middleFlows: [
      'highlight the intricate traditional motifs, clean spacing and rich stain on the Marwadi and Rajasthani designs',
    ],
    seoKeywords: [
      'Marwadi and Rajasthani mehandi in Lucknow',
      'best mehandi artist in Patrakar Puram Lucknow',
      'Arjit Mehandi and Tattoo Artist Lucknow',
    ],
  },
  'Arabic, Floral & Simple': {
    id: 'chip_arabic_floral_simple',
    text: 'graceful Arabic mehandi, floral patterns and clean simple mehandi designs',
    must: /arabic|floral|simple|mehandi|mehndi|design|pattern/i,
    forbid: /tattoo|piercing|body piercing|marwadi|rajasthani|3d/i,
    strictRule: 'Focus strictly on Arabic mehandi, Floral designs, or Simple mehandi designs. Do NOT mention Marwadi, Rajasthani, 3D art mehandi, tattoos, or body piercing.',
    personas: [
      'a shopper in Patrakar Puram / Gomti Nagar Lucknow who got neat Arabic, floral or simple mehandi done, crisp and satisfied tone',
    ],
    buyerLines: [
      'You got an Arabic, floral or simple mehandi design applied here.',
    ],
    openers: [
      'start with getting an Arabic, floral or simple mehandi design in Gomti Nagar Lucknow',
      'start with how clean and graceful the floral / Arabic mehandi looked',
    ],
    middleFlows: [
      'mention the smooth flowing strokes, neat finish and comfortable sitting for Arabic, floral or simple mehandi',
    ],
    seoKeywords: [
      'simple and floral mehandi in Patrakar Puram Lucknow',
      'Arabic and 3D art mehandi in Gomti Nagar Lucknow',
      'Arjit Mehandi and Tattoo Artist Lucknow',
    ],
  },
  '3D & Tattoo Style Mehndi': {
    id: 'chip_3d_tattoo_mehandi',
    text: 'creative 3D art mehandi and tattoo-style mehandi designs with crisp shading',
    must: /3d|tattoo style|mehandi|mehndi|design|shading|art/i,
    forbid: /body piercing|marwadi|rajasthani|bridal/i,
    strictRule: 'Focus strictly on 3D Art Mehndi and Tattoo Style Mehndi designs. Do NOT mention permanent body piercing, bridal full-legs, or Marwadi/Rajasthani.',
    personas: [
      'a trend-conscious client in Lucknow who tried 3D art mehandi or tattoo-style mehandi and loved the distinct look',
    ],
    buyerLines: [
      'You tried 3D art mehandi / tattoo-style mehandi here.',
    ],
    openers: [
      'start with trying 3D art or tattoo-style mehandi at Arjit Mehandi & Tattoo Artist',
      'start with how creative and crisp the 3D / tattoo-style mehandi pattern looked',
    ],
    middleFlows: [
      'highlight the detailed shading and clean strokes of the 3D art or tattoo-style mehandi',
    ],
    seoKeywords: [
      'Arabic and 3D art mehandi in Gomti Nagar Lucknow',
      'Arjit Mehandi and Tattoo Artist Lucknow',
      'best mehandi designer in Vikas Khand 1 Gomti Nagar',
    ],
  },
  'Home Visit Service': {
    id: 'chip_home_visit',
    text: 'convenient home visit and at-home mehandi artist service across Lucknow',
    must: /home|home visit|at home|visit|mehandi|mehndi|convenient|comfortable/i,
    forbid: /tattoo|piercing|body piercing/i,
    strictRule: 'Focus strictly on Home Visit / Mehndi Artist at Home service in Lucknow. Do NOT mention tattoos or body piercing.',
    personas: [
      'a Lucknow family that booked a home visit mehandi artist for a wedding or festival function, relieved by the punctuality and convenience at home',
    ],
    buyerLines: [
      'You booked a home visit mehandi artist in Lucknow for a family function.',
    ],
    openers: [
      'start with booking a home visit mehandi artist from Arjit Mehandi & Tattoo Artist in Lucknow',
      'start with how convenient it was having the mehandi artist visit your home on time',
    ],
    middleFlows: [
      'mention how smoothly the home visit went with punctual arrival, neat designs and comfortable family atmosphere at home',
    ],
    seoKeywords: [
      'mehandi artist at home in Lucknow Uttar Pradesh',
      'home visit mehandi artist in Gomti Nagar Lucknow',
      'Arjit Mehandi and Tattoo Artist Lucknow',
    ],
  },
  'Tattoo & Body Piercing': {
    id: 'chip_tattoo_piercing',
    text: 'custom tattoo artwork and clean, hygienic body piercing services in Lucknow',
    must: /tattoo|tattoos|piercing|body piercing|ink|hygien|clean/i,
    forbid: /bridal|karwa chauth|baby shower|marwadi|rajasthani/i,
    strictRule: 'Focus strictly on Tattoo work and/or Body Piercing services. Do NOT mention bridal mehandi, Karwa Chauth, baby shower, or Marwadi/Rajasthani mehandi.',
    personas: [
      'a client in Lucknow who got a custom tattoo or body piercing done here and appreciated the hygiene, steady hand and friendly guidance',
    ],
    buyerLines: [
      'You got a tattoo or body piercing done at Arjit Mehandi & Tattoo Artist.',
    ],
    openers: [
      'start with visiting Arjit Mehandi & Tattoo Artist in Gomti Nagar for a tattoo or body piercing',
      'start with how clean, hygienic and steady the tattoo / piercing work felt',
    ],
    middleFlows: [
      'highlight the careful hygiene, steady precision and patient guidance during the tattoo or body piercing session',
    ],
    seoKeywords: [
      'tattoo artist in Patrakar Puram Gomti Nagar Lucknow',
      'body piercing and tattoo studio in Lucknow',
      'Arjit Mehandi and Tattoo Artist Lucknow',
    ],
  },
  'Gomti Nagar Lucknow': {
    id: 'chip_location',
    text: 'convenient studio at Gomti Plaza near Prakash Fashion in Vikas Khand 1, Patrakar Puram, Gomti Nagar, Lucknow',
    must: /lucknow|gomti nagar|patrakar puram|vikas khand|gomti plaza|prakash fashion|location|studio/i,
  },
};

const ALL_TOPICS = [
  'location', 'bridal_mehandi', 'engagement_occasions', 'design_styles_3d',
  'home_visit_service', 'tattoo_piercing', 'stain_neatness',
  'artist_behaviour', 'repeat',
];

// Neutral supporting topics safe to pair with ANY service chip
const SUPPORTING_TOPICS = [
  'location', 'stain_neatness', 'artist_behaviour', 'repeat',
];

// Socio-Economic Class Matrix (Gomti Nagar, Patrakar Puram, Vikas Khand & Lucknow brides/clients)
const PERSONAS = [
  { id: 'lucknow_bride', cls: 'upper', text: 'a bride or family member in Gomti Nagar Lucknow who got bridal mehandi (full hands & legs) done, glowing and heartfelt tone' },
  { id: 'patrakar_local', cls: 'mass', text: 'a local resident from Patrakar Puram / Vikas Khand Lucknow, speaks plain and natural, short sentences, a little loose grammar is fine' },
  { id: 'home_visit_host', cls: 'upper', text: 'a family hosting a wedding, sangeet or festival at home in Lucknow who booked home visit mehandi service, warm and appreciative tone' },
  { id: 'tattoo_client', cls: 'middle', text: 'a young client in Lucknow who got a tattoo or body piercing done and praised the hygiene, neatness and friendly artist' },
  { id: 'occasion_guest', cls: 'middle', text: 'someone getting engagement, Karwa Chauth, baby shower or party mehandi in Gomti Nagar, pleased with the design and stain' },
  { id: 'blunt', cls: 'mass', text: 'a straightforward no-nonsense client, few words, says only what mattered about neatness, stain and behaviour' },
];

const WRITING_STYLES = [
  'neat spelling and proper grammar',
  'casual WhatsApp-style typing, relaxed',
  'all small letters, casual typing, no capital letters',
  'simple and direct everyday typing',
];

const HINGLISH_LEVELS = [
  'mostly Hindi words, only a few English words like bridal mehandi, engagement, sangeet, home visit, tattoo, piercing, design, stain',
  'half Hindi, half English words',
  'Hindi grammar but many common English words mixed in',
];

const OPENERS = [
  'start with the service you got (bridal mehandi, engagement/sangeet mehandi, Karwa Chauth/baby shower mehandi, Marwadi/Rajasthani/Arabic design, home visit, tattoo or piercing)',
  'start with visiting Arjit Mehandi & Tattoo Artist at Gomti Plaza in Patrakar Puram, Gomti Nagar, Lucknow',
  'start with how fine and neat the mehandi linework or tattoo/piercing looked',
  'start with booking a home visit mehandi artist in Lucknow for your family event',
  'start with how rich and dark the henna stain turned out',
  'start in the middle of a thought, casually',
  'start with your plain verdict in your own words',
];

const MIDDLE_FLOWS = [
  'mention the fine detailing across full hands and legs or clean patterns for engagement, sangeet, Karwa Chauth and baby shower',
  'highlight the choice of Marwadi, Rajasthani, Arabic, floral, simple or 3D art mehandi styles',
  'describe the convenience of home visit service in Lucknow or clean, hygienic tattoo and body piercing work',
  'talk about the polite, patient behaviour of Arjit and the team and smooth coordination',
];

const ENDINGS = [
  'end with a small heartfelt thanks to Arjit and the team',
  'end by saying you would recommend Arjit Mehandi & Tattoo Artist in Gomti Nagar Lucknow',
  'end by saying you will definitely call them again for future functions',
  'end with a short plain remark about loving the final result',
  'end with one line about it being a trusted mehandi and tattoo spot in Patrakar Puram Lucknow',
  'just stop naturally after your last point, no wrap-up line',
];

const BUYER_LINES = [
  'You got bridal mehandi on full hands and legs done here.',
  'You booked engagement and sangeet ceremony mehandi in Lucknow.',
  'You had a home visit mehandi artist come for a family celebration.',
  'You got a custom tattoo or body piercing done here.',
  'You got Marwadi, Arabic or 3D art mehandi for a festive occasion.',
];

// 3 length-varied tone samples per language (short, medium, long feel ke liye)
const EXAMPLES = {
  ENGLISH: [
    'Loved the fine bridal mehandi detailing and dark stain at Arjit Mehandi and Tattoo Artist in Lucknow.',
    'Booked mehandi at Gomti Plaza in Patrakar Puram Gomti Nagar for an engagement function, neat patterns, patient artist and great stain.',
    'Visited Arjit Mehandi and Tattoo Artist in Vikas Khand 1, Patrakar Puram, Gomti Nagar for bridal and sangeet mehandi and was really happy with the work. The designs had crisp detailing across hands and legs, the artist stayed calm and patient through a long sitting, and the henna stain came out rich and even. Super convenient spot in Lucknow for weddings, home visits and tattoos.',
  ],
  HINGLISH: [
    'gomti nagar lucknow me bridal mehandi ka design aur colour stain dono bahut achha aaya.',
    'patrakar puram me Gomti Plaza ke paas se engagement aur sangeet ke liye mehandi karwayi thi, kaam bahut safai se hua aur artist ka behaviour bhi polite tha.',
    'vikas khand 1 patrakar puram gomti nagar me Arjit Mehandi and Tattoo Artist se family function ke liye mehandi karwayi thi aur experience kaafi badhiya raha. Bridal aur occasion designs me safai achhi thi, artist ne bina kisi jaldi ke aaram se kaam kiya aur rang bhi gehra chadha, Lucknow me mehandi aur tattoo ke liye achhi jagah hai.',
  ],
};

/* =====================================================================
   ENGINE  (Master Length Rotation + Single-Keyword Selection + Strict Alignment)
   ===================================================================== */
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const chance = (p) => Math.random() < p;
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);
const countWords = (t) => t.trim().split(/\s+/).filter(Boolean).length;

function pickWeighted(items) {
  const total = items.reduce((s, i) => s + i.w, 0);
  let r = Math.random() * total;
  for (const i of items) {
    if ((r -= i.w) <= 0) return i;
  }
  return items[0];
}

function pickModel(recentModels) {
  const flat = [];
  for (const sr of MODEL_SERIES) {
    const total = sr.variants.reduce((a, v) => a + v[1], 0);
    for (const [name, vw] of sr.variants) {
      if (recentModels.includes(name)) continue;
      flat.push({ name, series: sr.n, w: sr.w * (vw / total) });
    }
  }
  return pickWeighted(flat.length ? flat : [{ name: MODEL_SERIES[0].variants[0][0], series: MODEL_SERIES[0].n, w: 1 }]);
}

/* ---- Master Dynamic Length System (1 to 8 Lines · Forced Tier Rotation) ---- */
const LENGTHS = [
  {
    w: 11,
    lines: 1,
    bucket: 'short',
    min: 9,
    max: 15,
    rule: 'STRICTLY ONE short line (1 crisp sentence, 10 to 15 words total). Be super brief and direct.',
  },
  {
    w: 20,
    lines: 2,
    bucket: 'short',
    min: 16,
    max: 24,
    rule: 'STRICTLY TWO short lines (1 to 2 crisp sentences, 17 to 23 words total). Keep it short and punchy.',
  },
  {
    w: 15,
    lines: 3,
    bucket: 'medium',
    min: 26,
    max: 35,
    rule: 'THREE lines (2 natural sentences, 27 to 34 words total).',
  },
  {
    w: 16,
    lines: 4,
    bucket: 'medium',
    min: 37,
    max: 47,
    rule: 'FOUR lines (3 sentences, 38 to 46 words total).',
  },
  {
    w: 11,
    lines: 5,
    bucket: 'medium',
    min: 49,
    max: 60,
    rule: 'FIVE lines (3 to 4 sentences, 50 to 59 words total).',
  },
  {
    w: 12,
    lines: 6,
    bucket: 'long',
    min: 62,
    max: 74,
    rule: 'SIX detailed lines (4 sentences, 63 to 73 words total). Share concrete details about the design, stain/neatness, artist patience and Gomti Nagar Lucknow experience.',
  },
  {
    w: 9,
    lines: 7,
    bucket: 'long',
    min: 75,
    max: 88,
    rule: 'SEVEN detailed lines (4 to 5 sentences, 76 to 87 words total). Tell the full experience from booking in Lucknow to design detailing, sitting comfort, stain/finish and polite service.',
  },
  {
    w: 6,
    lines: 8,
    bucket: 'long',
    min: 89,
    max: 105,
    rule: 'EIGHT rich lines (5 to 6 sentences, 90 to 103 words total). Write a thorough heartfelt review covering the occasion, design style or tattoo/piercing service, neatness & stain, artist behaviour and overall satisfaction in Lucknow.',
  },
];

const SERVER_LENGTHS = [];

function chooseLength(recent, minLines = 1) {
  const history = recent.length ? recent : SERVER_LENGTHS;
  const lastEntries = history.filter((r) => r && r.lines).slice(-3);
  const lastLines = lastEntries.map((r) => r.lines);
  const lastBucket = lastEntries.length
    ? lastEntries[lastEntries.length - 1].bucket ||
      (lastEntries[lastEntries.length - 1].lines <= 2
        ? 'short'
        : lastEntries[lastEntries.length - 1].lines <= 5
          ? 'medium'
          : 'long')
    : null;
  const recentBuckets = lastEntries.slice(-2).map(
    (r) => r.bucket || (r.lines <= 2 ? 'short' : r.lines <= 5 ? 'medium' : 'long')
  );

  let pool = LENGTHS.filter((x) => x.lines >= minLines);

  if (lastBucket) {
    const diffBucket = pool.filter((x) => x.bucket !== lastBucket);
    if (diffBucket.length) pool = diffBucket;
  }

  if (recentBuckets.length === 2 && recentBuckets[0] !== recentBuckets[1]) {
    const thirdBucket = pool.filter((x) => !recentBuckets.includes(x.bucket));
    if (thirdBucket.length && chance(0.82)) {
      pool = thirdBucket;
    }
  }

  const freshLines = pool.filter((x) => !lastLines.includes(x.lines));
  if (freshLines.length) pool = freshLines;

  return pickWeighted(pool);
}

function choosePersona(recent) {
  const lastVoices = recent.map((r) => r.voice).filter(Boolean).slice(-12);
  const lastClass = recent.map((r) => r.cls).filter(Boolean).slice(-2);

  let pool = PERSONAS.filter((v) => !lastVoices.includes(v.id));
  if (lastClass.length === 2 && lastClass[0] === lastClass[1]) {
    const diffClass = pool.filter((v) => v.cls !== lastClass[1]);
    if (diffClass.length) pool = diffClass;
  }
  return pick(pool.length ? pool : PERSONAS);
}

function chooseTopic(recent) {
  const last = recent.map((r) => r.topic).filter(Boolean).slice(-12);
  const pool = ALL_TOPICS.filter((t) => !last.includes(t));
  return TOPICS[pick(pool.length ? pool : ALL_TOPICS)];
}

// Single-keyword selection only: sirf chuna hua 1 keyword hi process hoga
function chosenChips(body) {
  const labels = Array.isArray(body.selectedChips) ? body.selectedChips : [];
  const valid = labels.filter((l) => typeof l === 'string' && CHIPS[l]).slice(0, 1);
  return valid.map((l) => ({ label: l, ...CHIPS[l] }));
}

function chooseFrom(list, key, recent, n = 8) {
  const last = recent.map((r) => r[key]).filter((v) => v !== undefined && v !== null).slice(-n);
  const pool = list.filter((x) => !last.includes(x));
  return pick(pool.length ? pool : list);
}

const SERVER_KWS = [];

function chooseKeyword(recent, allowedList = SEO_KEYWORDS) {
  let used = recent.map((r) => r.seo).filter(Boolean).slice(-15);
  if (!used.length) used = SERVER_KWS.slice(-15);
  const pool = allowedList.filter((k) => !used.includes(k));
  return pick(pool.length ? pool : allowedList);
}

const BANNED_OPENINGS = [
  'Great', 'Best', 'Amazing', 'Excellent', 'Highly recommend', 'Bhai', 'Superb', 'Awesome', 'The staff here',
  'Outstanding', 'Fantastic', 'Wonderful', 'Perfect', 'Must visit', 'Trust me',
];

const AI_PHRASES = /seamless|hassle[- ]free|top[- ]notch|look no further|go-to|game[- ]changer|one[- ]stop|unparalleled|exceptional|impeccable|commendable|must[- ]visit|highly recommended|hands down|truly|delighted|kudos|—|–/i;

const DANGLING = new Set([
  'to', 'aur', 'ki', 'ke', 'ka', 'se', 'me', 'mein', 'par', 'pe', 'ko', 'toh',
  'and', 'but', 'the', 'a', 'an', 'of', 'in', 'on', 'for', 'with', 'at', 'that',
  'so', 'if', 'or', 'because', 'jo', 'jab', 'agar', 'lekin', 'ya', 'jaise', 'kyunki',
]);

const HINDI_WORDS = new Set([
  'hai', 'hain', 'nahi', 'nahin', 'bahut', 'bohot', 'bhot', 'mera', 'meri', 'mere', 'mujhe', 'hume',
  'aur', 'ki', 'ke', 'ka', 'ko', 'se', 'par', 'pe', 'tha', 'thi', 'kiya', 'mila', 'mil', 'gaya', 'gayi',
  'liya', 'wala', 'wale', 'jo', 'kaafi', 'accha', 'acha', 'achha', 'sach', 'yahan', 'yaha', 'kar', 'karke', 'raha',
  'rahe', 'rahi', 'laga', 'lagi', 'bilkul', 'ekdum', 'sab', 'kuch', 'koi', 'phir', 'fir', 'bhi', 'toh', 'lekin',
  'isliye', 'abhi', 'dekh', 'dekha', 'diya', 'dikhaya', 'samjhaya', 'sahi', 'rang', 'haath', 'aap', 'aapne',
  'paise', 'kam', 'jyada', 'zyada', 'badhiya', 'mast', 'yaar', 'mein', 'yeh', 'ye', 'woh', 'wo', 'ne', 'hu', 'hun', 'tak', 'wahan', 'sabse',
]);

const KW_STOP_WORDS = new Set([
  'arjit', 'mehandi', 'mehndi', 'tattoo', 'artist', 'lucknow', 'gomti', 'nagar',
  'patrakar', 'puram', 'vikas', 'khand', 'plaza', 'uttar', 'pradesh', 'best', 'near', 'in', 'and', 'for',
]);

/* ------------------ Memory & 120-Review Anti-Repetition ------------------ */
const HISTORY = [];
const HITS = new Map();

const openingOf = (text) => text.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/).filter(Boolean).slice(0, 3).join(' ');
const wordSet = (t) =>
  new Set(
    t
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !KW_STOP_WORDS.has(w))
  );

function tooSimilar(text, recentOpenings) {
  const open = openingOf(text);
  if (recentOpenings.includes(open)) return true;
  const ws = wordSet(text);
  for (const h of HISTORY) {
    if (h.open === open) return true;
    if (ws.size < 7 || h.ws.size < 7) continue;
    let inter = 0;
    for (const w of ws) if (h.ws.has(w)) inter++;
    const union = ws.size + h.ws.size - inter || 1;
    if (inter / union > 0.36) return true;
  }
  return false;
}

function remember(text) {
  HISTORY.push({ open: openingOf(text), ws: wordSet(text) });
  while (HISTORY.length > HISTORY_SIZE) HISTORY.shift();
}

function rateLimited(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const arr = (HITS.get(ip) || []).filter((t) => now - t < 5 * 60 * 1000);
  arr.push(now);
  HITS.set(ip, arr);
  if (HITS.size > 2000) {
    for (const [k, v] of HITS) if (!v.some((t) => now - t < 5 * 60 * 1000)) HITS.delete(k);
  }
  return arr.length > 35;
}

/* ------------------ Auto-Repair & Cleaning Pipeline ------------------ */
function scrubRobotic(text) {
  const startedUpper = /^[A-Z]/.test(text);
  let t = text
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\btruly\s+/gi, '')
    .replace(/\bseamless(ly)?\b/gi, (m, ly) => (ly ? 'smoothly' : 'smooth'))
    .replace(/\bhassle[- ]free\b/gi, 'easy')
    .replace(/\btop[- ]notch\b/gi, 'very good')
    .replace(/\bexceptional(ly)?\b/gi, (m, ly) => (ly ? 'very' : 'very good'))
    .replace(/\bimpeccabl(e|y)\b/gi, (m, e) => (e === 'y' ? 'very well' : 'very good'))
    .replace(/\bcommendable\b/gi, 'good')
    .replace(/\bunparalleled\b/gi, 'very good')
    .replace(/\bgo-to\b/gi, 'favourite')
    .replace(/\bgame[- ]changer\b/gi, 'big plus')
    .replace(/\bone[- ]stop\b/gi, 'complete')
    .replace(/\bmust[- ]visit\b/gi, 'worth visiting')
    .replace(/\bhighly recommended\b/gi, 'recommended')
    .replace(/\bhands down,?\s*/gi, '')
    .replace(/\bdelighted\b/gi, 'happy')
    .replace(/\bkudos( to)?\b/gi, (m, to) => (to ? 'thanks to' : 'thanks'));
  t = t.replace(/\s{2,}/g, ' ').replace(/\s+([.,])/g, '$1').trim();
  if (startedUpper && /^[a-z]/.test(t)) t = t[0].toUpperCase() + t.slice(1);
  return t;
}

function cleanReview(text, useFullStop) {
  let t = text
    .replace(/[*#]/g, '')
    .replace(/^["'`\s]+|["'`\s]+$/g, '')
    .replace(/\s*\n+\s*/g, ' ')
    .replace(/[—–]/g, ', ');

  if (useFullStop) {
    t = t
      .replace(/!+/g, '.')
      .replace(/\.{2,}|…/g, '.')
      .replace(/\s+([.,])/g, '$1')
      .replace(/\.(?=[A-Za-z])/g, '. ')
      .replace(/\.\s*\./g, '.')
      .replace(/,\s*\./g, '.');
  } else {
    t = t
      .replace(/!+/g, ',')
      .replace(/\.{2,}|…/g, ' ')
      .replace(/\.\s+/g, ', ')
      .replace(/\.+$/g, '');
  }

  return t
    .replace(/,\s*,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function fixCutOff(text) {
  let parts = text.trim().replace(/[,\-\s]+$/g, '').split(/\s+/);
  while (parts.length > 5) {
    const last = parts[parts.length - 1].toLowerCase().replace(/[^a-z]/g, '');
    if (!DANGLING.has(last)) break;
    parts.pop();
    parts = parts.join(' ').replace(/[,\-\s]+$/g, '').split(/\s+/);
  }
  return parts.join(' ');
}

function trimToLimit(text, maxWords, stillOk) {
  const m = text.match(/^([\s\S]*?)([\s\uFE0F\u200D\p{Extended_Pictographic}]*)$/u);
  const core = m ? m[1].trim() : text;
  const tail = m ? m[2].trim() : '';
  const sentences = core.split(/(?<=[.,])\s+/).filter(Boolean);

  while (countWords(sentences.join(' ')) > maxWords && sentences.length > 2) {
    let removed = false;
    for (let i = sentences.length - 1; i >= 1; i--) {
      const test = sentences.filter((_, j) => j !== i).join(' ');
      if (!stillOk(test)) continue;
      sentences.splice(i, 1);
      removed = true;
      break;
    }
    if (!removed) break;
  }
  const out = sentences.join(' ');
  return tail ? `${out} ${tail}` : out;
}

function finalizeReview(text, useFullStop) {
  const m = text.match(/^([\s\S]*?)([\s\p{Extended_Pictographic}\uFE0F\u200D]*)$/u);
  let core = (m ? m[1] : text).replace(/[,;:\-\s]+$/g, '').trim();
  const tail = (m ? m[2] : '').replace(/\s+/g, '');

  if (useFullStop) {
    if (!/\.$/.test(core)) core += '.';
  } else {
    core = core.replace(/\.+$/g, '').trim();
  }
  return tail ? `${core} ${tail}` : core;
}

function looksCutOff(text) {
  const last = text.split(/\s+/).pop().toLowerCase().replace(/[^a-z]/g, '');
  return DANGLING.has(last) || /[,\-]$/.test(text.trim());
}

function hindiCount(text) {
  return text.toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter((w) => HINDI_WORDS.has(w)).length;
}

function languageOk(text, language, words) {
  const h = hindiCount(text);
  if (language === 'HINGLISH') return h >= Math.max(2, Math.floor(words * 0.18));
  return h <= 2;
}

function startsBanned(text) {
  const t = text.trim().toLowerCase();
  return BANNED_OPENINGS.some((b) => t.startsWith(b.toLowerCase()));
}

/* ------------------ Compressed Prompt Builder (Length-Aware + Strict Alignment) ------------------ */
function buildPrompt(body, recent) {
  const language = body.language === 'HINGLISH' ? 'HINGLISH' : 'ENGLISH';
  const businessName = String(body.businessName || 'Arjit Mehandi & Tattoo Artist').slice(0, 120);
  const category = String(body.category || 'MEHNDI DESIGNER, HENNA ART, TATTOO & PIERCING IN LUCKNOW').slice(0, 200);
  const description = String(
    body.description ||
      'Mehndi designer and tattoo studio established in 2015 at Vikas Khand 1, Patrakar Puram, Gomti Plaza, near Prakash Fashion, Gomti Nagar, Lucknow, Uttar Pradesh (open 24 hours), offering Bridal Mehndi (full hands & legs), Bridal Henna, Engagement & Sangeet / Mehndi Ceremony mehandi, Karwa Chauth, Baby Shower & Birthday/Kitty Party mehandi, Marwadi, Rajasthani, Arabic, floral & simple designs, 3D art & tattoo-style mehandi, home visit service, tattoo work and body piercing.'
  ).slice(0, 600);
  const city = String(body.city || 'Gomti Nagar, Lucknow, Uttar Pradesh').slice(0, 120);

  const recentModels = recent.map((r) => r.model).filter(Boolean).slice(-6);
  const chips = chosenChips(body);
  const activeChip = chips[0] || null;
  const isServiceChip = Boolean(activeChip && activeChip.strictRule);

  const length = chooseLength(recent, 1);
  const isShort = length.bucket === 'short';
  const isLong = length.bucket === 'long';

  const picked = !isServiceChip && !isShort && chance(0.58) ? pickModel(recentModels) : null;
  const model = picked ? picked.name : null;

  const persona = isServiceChip
    ? { id: `chip_${activeChip.id}`, cls: 'middle', text: pick(activeChip.personas) }
    : choosePersona(recent);

  const primaryTopic = activeChip
    ? { id: activeChip.id, text: activeChip.text, must: activeChip.must, forbid: activeChip.forbid || null }
    : chooseTopic(recent);
  const extraChips = [];

  let bonusTopic = null;
  let secondBonusTopic = null;
  if (length.lines >= 4 && (isLong || chance(0.65))) {
    const bonusPool = isServiceChip ? SUPPORTING_TOPICS : ALL_TOPICS;
    const recentTopics = recent.map((r) => r.topic).filter(Boolean).slice(-12);
    const freshPool = bonusPool.filter((t) => t !== primaryTopic.id && !recentTopics.includes(t));
    const candidateKey = pick(freshPool.length ? freshPool : bonusPool.filter((t) => t !== primaryTopic.id));
    if (candidateKey && TOPICS[candidateKey]) bonusTopic = TOPICS[candidateKey];

    if (isLong) {
      const secondPool = SUPPORTING_TOPICS.filter(
        (t) => t !== primaryTopic.id && (!bonusTopic || t !== bonusTopic.id)
      );
      const secondKey = pick(secondPool);
      if (secondKey && TOPICS[secondKey]) secondBonusTopic = TOPICS[secondKey];
    }
  }

  const opener = isServiceChip
    ? pick(activeChip.openers)
    : chooseFrom(OPENERS, 'opener', recent, 9);
  const middleFlow = isServiceChip
    ? pick(activeChip.middleFlows)
    : chooseFrom(MIDDLE_FLOWS, 'mid', recent, 5);
  const ending = chooseFrom(ENDINGS, 'ending', recent, 5);

  const hasSpellingSlip = chance(0.10);
  const style = hasSpellingSlip
    ? 'casual WhatsApp typing with 1 or 2 natural human spelling slips (like real clients typing fast on phone)'
    : pick(WRITING_STYLES);
  const useFullStop = chance(0.80);
  const hinglishLevel = pick(HINGLISH_LEVELS);
  const buyerLine = isShort
    ? ''
    : isServiceChip
      ? pick(activeChip.buyerLines) + ' '
      : length.lines >= 3 && chance(0.5)
        ? pick(BUYER_LINES) + ' '
        : '';

  const mentionName = length.lines >= 3 && chance(0.45);
  const mentionArtist = length.lines >= 4 && (primaryTopic.id === 'artist_behaviour' ? chance(0.65) : chance(0.28));
  const artistLabel = OWNER_NAME;
  const useEmoji = chance(0.08);

  const includeSeo = length.lines >= 2;
  const seo = chooseKeyword(recent, isServiceChip ? activeChip.seoKeywords : SEO_KEYWORDS);
  const kwPlacement = pick(KEYWORD_PLACEMENTS);

  const languageBlock =
    language === 'HINGLISH'
      ? `LANGUAGE: HINGLISH = Hindi sentences typed in Roman/English letters like a Lucknow / UP client on WhatsApp. Level: ${hinglishLevel}. Hindi grammar (hai, tha, kiya, mila, nahi, bahut, aur, ke liye). Mehandi/tattoo/SEO words can stay in English. Never write a full English sentence. No Devanagari.`
      : `LANGUAGE: Simple natural Indian English. Do not use Hindi words.`;

  const examples = shuffle(EXAMPLES[language]).map((e) => `- ${e}`).join('\n');

  const punctuationRule = useFullStop
    ? `- FULL STOPS: End every sentence with a full stop (.) and end the review with a full stop (.). No exclamation marks or dashes.`
    : `- NO FULL STOPS: Do NOT use a full stop (.) anywhere. Use commas, "aur"/"and", or natural flow.`;

  const prompt = `${languageBlock}

You are ${persona.text}. ${buyerLine}You used this ${SHOP_WORD} for ${isServiceChip ? activeChip.text : PRODUCT_WORD} and are writing a Google Maps review.
Business: ${businessName} (${city}) | ${category}
About: ${description}

Tone samples (feel only, never copy words/structure):
${examples}

THIS REVIEW:
- TARGET LENGTH (CRITICAL — DO NOT IGNORE): ${length.rule} You MUST stay strictly within ${length.min} to ${length.max} words.
- Main topic: ${primaryTopic.text}.
${isServiceChip ? `- STRICT SERVICE BOUNDARY: ${activeChip.strictRule}` : ''}
${bonusTopic ? `- Also weave in a natural mention of ${bonusTopic.text}.` : '- Keep it focused strictly on the main topic.'}
${secondBonusTopic ? `- Since this is a longer review, also naturally touch on ${secondBonusTopic.text}.` : ''}
- Style: ${style}.
- Opening: ${opener}.
${length.lines >= 4 ? `- Middle flow: ${middleFlow}.` : ''}
${length.lines >= 3 ? `- Ending: ${ending}.` : '- Stop immediately after the short point — no extra wrap-up sentence.'}
${includeSeo ? `- SEO KEYWORD (MANDATORY): Naturally include the phrase "${seo}" ${kwPlacement}.` : '- Keep it ultra-brief; no need to force a long keyword phrase.'}
${mentionName ? `- Mention "Arjit Mehandi & Tattoo Artist" or "Arjit Mehandi" once naturally.` : '- Do not repeat the full studio name.'}
${model ? `- You may mention ${model}.` : ''}
${mentionArtist ? `- Mention "${artistLabel}" once naturally.` : '- Do not name any person.'}
${useEmoji ? '- One emoji at the very end is allowed.' : '- No emojis.'}

RULES:
- ONE single paragraph. No line breaks, bullets, or title.
${punctuationRule}
- Never start with: ${BANNED_OPENINGS.join(', ')}.
- Sound like a real human client praising from the heart, not an ad. No hashtags, slogans, keyword stuffing, or heavy marketing words.
- SERVICE ACCURACY: Only mention services from Arjit Mehandi & Tattoo Artist's profile & services list (Bridal Mehndi / full hands & legs & bridal henna, Engagement & Sangeet / Mehndi Ceremony mehandi, Karwa Chauth, Baby Shower & Birthday/Kitty Party mehandi, Marwadi, Rajasthani, Arabic, floral & simple designs, 3D art & tattoo-style mehandi, home visit service, tattoo work and body piercing in Gomti Nagar / Patrakar Puram Lucknow).
- No fake facts: no other studio names, no exact rupee charges, no fake discount percentages.
- Complete thought only. Output ONLY the review text.`;

  return { prompt, length, persona, topic: primaryTopic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop };
}

async function callGemini(apiKey, payload, signal) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    }
  );
  const data = await res.json();
  return { res, data };
}

/* ------------------ Single-Shot Attempt + Auto-Repair ------------------ */
async function attempt(apiKey, body, recent, signal, strict = true) {
  const built = buildPrompt(body, recent);
  const { prompt, length, persona, topic, extraChips, opener, middleFlow, ending, seo, model, language, useFullStop } = built;

  const payload = {
    contents: [{ role: 'user', parts: [{ text: `Write the review for ${body.businessName || 'Arjit Mehandi & Tattoo Artist'} now.` }] }],
    systemInstruction: { parts: [{ text: prompt }] },
    generationConfig: {
      temperature: 1.0,
      topP: 0.95,
      maxOutputTokens: MAX_OUTPUT_TOKENS,
    },
  };

  try {
    const { res, data } = await callGemini(apiKey, payload, signal);
    if (!res.ok) return { ok: false, error: data?.error?.message || 'Gemini API request failed.' };

    const candidate = data.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    const raw = parts.filter((p) => !p.thought).map((p) => p.text || '').join('');
    const usage = data.usageMetadata;

    if (!raw.trim()) return { ok: false, error: 'Empty response from Gemini.' };
    if (candidate?.finishReason === 'MAX_TOKENS') return { ok: false, error: 'Response was cut off.' };

    let review = scrubRobotic(raw);
    review = fixCutOff(cleanReview(review, useFullStop));
    if (looksCutOff(review)) return { ok: false, error: 'Review ended mid-sentence.' };

    const stillOk = (t) => topic.must.test(t) && extraChips.every((c) => c.must.test(t));

    let words = countWords(review);
    if (words > length.max + 4) {
      review = trimToLimit(review, length.max + 2, stillOk);
      words = countWords(review);
    }

    review = finalizeReview(review, useFullStop);
    words = countWords(review);

    const maxPad = length.bucket === 'short' ? (strict ? 3 : 6) : (strict ? 7 : 14);
    const minFactor = length.bucket === 'long' ? (strict ? 0.82 : 0.72) : (strict ? 0.78 : 0.68);
    const maxAllowed = length.max + maxPad;
    const minAllowed = Math.max(7, Math.floor(length.min * minFactor));

    if (words > maxAllowed) return { ok: false, error: 'Review too long for target length.' };
    if (words < minAllowed) return { ok: false, error: 'Review too short for target length.' };
    if (/[\u0900-\u097F]/.test(review)) return { ok: false, error: 'Devanagari used.' };
    if (AI_PHRASES.test(review)) return { ok: false, error: 'Robotic phrase used.' };
    if (startsBanned(review)) return { ok: false, error: 'Banned opening used.' };
    if (!languageOk(review, language, words)) return { ok: false, error: 'Wrong language style.' };
    if (!topic.must.test(review)) return { ok: false, error: 'Review missed the selected topic.' };
    if (topic.forbid && topic.forbid.test(review)) return { ok: false, error: 'Review mentioned an unrelated service.' };
    if (extraChips.some((c) => !c.must.test(review))) return { ok: false, error: 'Review missed a selected keyword.' };

    const recentOpenings = recent.map((r) => r.open).filter(Boolean);
    if (tooSimilar(review, recentOpenings)) return { ok: false, error: 'Too similar to an earlier review.' };

    return {
      ok: true,
      review,
      usage,
      meta: {
        lines: length.lines,
        bucket: length.bucket,
        voice: persona.id,
        cls: persona.cls,
        topic: topic.id,
        opener,
        mid: middleFlow,
        ending,
        seo,
        model: model || null,
        open: openingOf(review),
      },
    };
  } catch (e) {
    return {
      ok: false,
      error: e?.name === 'AbortError' ? 'Request timed out.' : e?.message || 'Request failed.',
    };
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'API Key not configured.' }, { status: 500 });
    }
    if (rateLimited(request)) {
      return NextResponse.json({ error: 'Too many requests. Please wait a minute.' }, { status: 429 });
    }

    const recent = (Array.isArray(body.recentLengths) ? body.recentLengths : [])
      .filter((r) => r && typeof r === 'object')
      .slice(-RECENT_WINDOW);

    let lastError = 'Failed to generate review draft.';

    for (let round = 0; round < MAX_ROUNDS; round++) {
      const strict = round === 0;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), CALL_TIMEOUT_MS);

      const result = await attempt(apiKey, body, recent, controller.signal, strict);
      clearTimeout(timer);

      if (result.ok) {
        remember(result.review);
        SERVER_KWS.push(result.meta.seo);
        while (SERVER_KWS.length > SEO_KEYWORDS.length) SERVER_KWS.shift();
        SERVER_LENGTHS.push({ lines: result.meta.lines, bucket: result.meta.bucket });
        while (SERVER_LENGTHS.length > RECENT_WINDOW) SERVER_LENGTHS.shift();

        if (result.usage) {
          console.log(
            `[API Cost] ${MODEL} | In: ${result.usage.promptTokenCount} | Out: ${result.usage.candidatesTokenCount} | Total: ${result.usage.totalTokenCount}`
          );
        }
        return NextResponse.json({ review: result.review, meta: result.meta });
      }
      lastError = result.error;
    }

    throw new Error(lastError);
  } catch (error) {
    console.error('API Review Generation Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate review draft.' },
      { status: 500 }
    );
  }
}
