// Deep-dive case studies. Each entry gets a real page at /work/<slug>/.
// To add one: add an entry here AND copy any folder in /work/ to /work/<slug>/
// (only the <title>, description and data-slug change).
// Any section left empty renders as a placeholder prompt in dev; the live site
// skips it. Drafts (status: 'draft') are only viewable in dev.

export const caseStudySections = [
  {key: 'question', label: 'Question', prompt: 'The one-line inquiry behind the piece. What did you want to find out?'},
  {key: 'context', label: 'Context', prompt: 'Precedents, references, and why this matters now. Who has explored this before, and what were they missing?'},
  {key: 'process', label: 'Process', prompt: 'Sketches, prototypes, and dead ends. What did you try first, what broke, and what changed your mind?'},
  {key: 'system', label: 'System', prompt: 'How it works: inputs, pipeline, interaction loop. One diagram belongs here.'},
  {key: 'outcome', label: 'Outcome', prompt: 'What the finished piece does, where it was shown, and how people responded.'},
  {key: 'next', label: 'Reflection & next questions', prompt: 'What you learned, and the research question this opens up next.'},
];

// Static URLs so Vite bundles only these files.
const img = url => url.href;

const ne = {
  water: img(new URL('../../images/natural-expressions/water-demo.mp4', import.meta.url)),
  waterRoom: img(new URL('../../images/natural-expressions/water-whisper-room.mp4', import.meta.url)),
  waterRoomPoster: img(new URL('../../images/natural-expressions/water-whisper-room.jpg', import.meta.url)),
  waterDraft: img(new URL('../../images/natural-expressions/water.mp4', import.meta.url)),
  waterDraftPoster: img(new URL('../../images/natural-expressions/water.jpg', import.meta.url)),
  waterPoster: img(new URL('../../images/natural-expressions/water-demo.jpg', import.meta.url)),
  ice: img(new URL('../../images/natural-expressions/ice.mp4', import.meta.url)),
  icePoster: img(new URL('../../images/natural-expressions/ice.jpg', import.meta.url)),
  sand: img(new URL('../../images/natural-expressions/sand-projection.mp4', import.meta.url)),
  sandDraft: img(new URL('../../images/natural-expressions/sand.mp4', import.meta.url)),
  sandDraftPoster: img(new URL('../../images/natural-expressions/sand.jpg', import.meta.url)),
  sandPoster: img(new URL('../../images/natural-expressions/sand-demo.jpg', import.meta.url)),
  windowHand: img(new URL('../../images/natural-expressions/window-3688.mp4', import.meta.url)),
  windowHandPoster: img(new URL('../../images/natural-expressions/window-3688.jpg', import.meta.url)),
  windowHeart: img(new URL('../../images/natural-expressions/window-3686.mp4', import.meta.url)),
  windowHeartPoster: img(new URL('../../images/natural-expressions/window-3686.jpg', import.meta.url)),
  film: '/films/natural-effects-film.mp4',
  filmPoster: '/films/natural-effects-film.jpg',
};

// Shared by the selected-work feature and the case-study introduction.
export const naturalMedia = [
  {id: 'water', title: 'Water', interaction: 'Voice becomes ripples', kind: 'Sound & emotion', poster: ne.waterPoster,
    description: 'Exploring how the emotion in a voice can become the movement of water.'},
  {id: 'sand', title: 'Sand', interaction: 'Sketches become a story', kind: 'Drawing & projection', poster: ne.sandPoster,
    description: 'An agent draws from learned sketches, turning sand into a projected storyline.'},
  {id: 'ice', title: 'Ice', interaction: 'Touch becomes fractured objects', kind: 'Touch & resistance', poster: ne.icePoster,
    description: 'Contact builds simulated pressure, leaving traces and spreading cracks through ice.'},
];


export const softMatterTagline = '2D/3D Typefaces designed from everyday objects. Objects turned into fonts. Fonts then turned back into objects.';

export const softMatterMedia = [
  {title:'Purl',kind:'Knitted yarn',image:img(new URL('../../images/soft-matter/card-purl.jpg',import.meta.url)),text:'A knitting grid turns every curve into stepped, chunky stitches.'},
  {title:'Ganache',kind:'Piped chocolate',image:img(new URL('../../images/soft-matter/card-ganache.jpg',import.meta.url)),text:'Each stroke is one squeeze of piped chocolate, with a thinning tail and the odd drip.'},
  {title:'Nacre',kind:'Strung pearls',image:img(new URL('../../images/soft-matter/card-nacre.jpg',import.meta.url)),text:'A joined script of pearls knotted on silk: large pearls for downstrokes, seed pearls for hairlines.'},
  {title:'Picot',kind:'Lace ribbon',image:img(new URL('../../images/soft-matter/card-picot.jpg',import.meta.url)),text:'Thick strokes open into lace mesh and flowers; thin strokes narrow to a thread.'},
];

// Bubble Diaries. Text source: super-duper-umbrella/spiritual-pet/PORTFOLIO.md
const bd = {
  film: img(new URL('../../images/bubble-diaries/film.mp4', import.meta.url)),
  filmPoster: img(new URL('../../images/bubble-diaries/film.jpg', import.meta.url)),
  pop: img(new URL('../../images/bubble-diaries/pop.mp4', import.meta.url)),
  popPoster: img(new URL('../../images/bubble-diaries/pop.jpg', import.meta.url)),
  flow: [img(new URL('../../images/bubble-diaries/flow-1-code.jpg', import.meta.url)), img(new URL('../../images/bubble-diaries/flow-2-scan.jpg', import.meta.url)),
    img(new URL('../../images/bubble-diaries/flow-3-choose.jpg', import.meta.url)), img(new URL('../../images/bubble-diaries/flow-4-charm.jpg', import.meta.url))],
  wall: img(new URL('../../images/bubble-diaries/wall.jpg', import.meta.url)),
  caseHanging: img(new URL('../../images/bubble-diaries/case-hanging.jpg', import.meta.url)),
  caseAnatomy: img(new URL('../../images/bubble-diaries/case-anatomy.gif', import.meta.url)),
};

// Living Butterfly Sketch. Text source: the "Living Butterfly Sketch — case study copy" doc (Dec 2026).
const lb = {
  film: img(new URL('../../images/living-butterfly/house-demo.mp4', import.meta.url)),
  filmPoster: img(new URL('../../images/living-butterfly/house-demo.jpg', import.meta.url)),
  monarch: img(new URL('../../images/living-butterfly/monarch-specimen-and-generated.jpg', import.meta.url)),
  lab: img(new URL('../../images/living-butterfly/lab-review.jpg', import.meta.url)),
  space: img(new URL('../../images/living-butterfly/space-0118.jpg', import.meta.url)),
  spaceClip: img(new URL('../../images/living-butterfly/space-clip.mp4', import.meta.url)),
  spaceClipPoster: img(new URL('../../images/living-butterfly/space-clip.jpg', import.meta.url)),
  house: img(new URL('../../images/living-butterfly/card.mp4', import.meta.url)),   // the butterfly house, recorded (lab/record-house.html)
  housePoster: img(new URL('../../images/living-butterfly/card.jpg', import.meta.url)),
};
const houseUrl = '/artwork/living-butterfly/flight.html?count=32';


export const caseStudies = [
  {
    slug: 'living-butterfly',
    title: 'Living Butterfly Sketch',
    year: '2026',
    medium: 'Generative system · Human–AI labelling · Projected installation',
    tagline: 'Evolving nature’s patterns through human–AI co-creation with a generative system.',
    status: 'in-progress',
    thumb: lb.filmPoster,
    cover: false,
    opening: {
      title: 'Every butterfly here begins as a real one.',
      blocks: [
        'Living Butterfly Sketch is an ongoing collection of generated butterflies. Each one descends from a museum specimen, and new ones are made the way two related species cross in nature.',
        'So far there are nearly 4 million, from 80 species, 94 additional specimens, and the crosses of 1,943 related pairs.',
        'This project asks how a generative system can stay faithful to nature and still be open to people shaping it.',
        {video: lb.film, poster: lb.filmPoster},
      ],
    },
    gallery: [],
    sections: {},
    chapters: [
      {key: 'made', label: 'How is a new butterfly made?', toc: 'The study · Marking · Crossing', blocks: [
        'A butterfly wing follows rules. The veins come first, markings sit in the cells between them, and bands run parallel to the outer edge. I studied these rules from the plates of Seitz’s Die Gross-Schmetterlinge der Erde, now in the public domain, and from specimen photographs that museums share through [GBIF](https://www.gbif.org/).',
        'A model reads each photograph and describes the wing in a small vocabulary: ground colour, bands, margins, rows of spots, veins, rays.',
        'The system crosses only related species: two from the same subfamily, or from the same family when no closer partner exists.',
        {image: lb.monarch, alt: 'A monarch butterfly specimen photograph beside the monarch generated from it', caption: 'A monarch specimen (left; The University of Texas at Austin, via GBIF, CC0) and the monarch generated from it (right).'},
      ]},
      {key: 'lab', label: 'The Butterfly Lab', toc: 'Labelling', blocks: [
        'Before a new source specimen is used for breeding, I label and verify its reading by hand. In the Butterfly Lab, each model reading is shown beside its source photograph and is either approved or returned with an annotation.',
        'The model proposes a description; human labels serve as ground truth for what counts as each species.',
        'The model’s misreadings turned out to be the most useful part. Each rejected reading pointed to something the vocabulary could not yet say: forewings and hindwings built on different plans, streaks running along the cells, margins that have lost their scales. Each became a new word (hindwing, rays, glass), and the species were read again.',
        {image: lb.lab, alt: 'The Butterfly Lab: a Graphium sarpedon specimen photograph beside the butterfly drawn from the model’s reading, with its colours, patterns and description', caption: 'The Butterfly Lab: a specimen, the butterfly drawn from the model’s reading, and the reading itself.'},
        'Any vision model can read a specimen with this system. What carries the work is the vocabulary, and the verification-in-the-loop that keeps extending it. I co-created with AI to turn nature’s rules into a new visual generation.',
      ]},
      {key: 'brush', label: 'Flight becomes a brush', toc: 'The new brush', blocks: [
        'In the butterfly house, the butterflies fly across a dark wall and paint as they go. Each drags a flat brush behind it, its bristles coloured from a band across its own wing. Pressure follows speed, and a dry brush skips.',
        'The house is written in WebGL2 and GLSL shaders. The bristles shed fibres, which are GPU particles.',
        {embed: {url: houseUrl, title: 'The butterfly house', ratio: '16 / 9', open: houseUrl}},
      ]},
      {key: 'space', label: 'In the space', toc: 'In the space', blocks: [
        'The butterfly house is also an immersive installation. The butterflies respond to how people move. Hurry, and the ones near you scatter. Stand still for a while, and one comes to land on you, until you move again.',
        'Zhuangzi once dreamed he was a butterfly. When he woke, he could not tell whether he was Zhuang Zhou who had dreamed of a butterfly, or a butterfly dreaming it was Zhuang Zhou ([Zhuangzi, ch. 2](https://ctext.org/zhuangzi/adjustment-of-controversies)). This room recreates the feeling of that dream. The visitor’s movement and the butterflies’ flight become one painting, and it is hard to tell who is dreaming whom.',
        {photos: [
          {video: lb.spaceClip, poster: lb.spaceClipPoster, alt: 'A moment of the wall in motion'},
          {image: lb.space, alt: 'Butterflies and their painted trails projected across the wall of a dark room, above a long table set with flowers'},
        ]},
      ]},
      {key: 'enter', label: 'The Butterfly House', toc: 'The Butterfly House', blocks: [
        'The butterflies across this portfolio come from Living Butterfly Sketch as well. The butterfly you hatch on the home page, the pointer that follows you, and the butterflies that fly beside each project are drawn from the same collection.',
        {door: {label: 'Enter the Butterfly House', url: houseUrl, video: lb.house, poster: lb.housePoster}},
      ]},
    ],
    links: [],
  },
  {
    slug:'soft-matter',title:'Soft Matter',year:'2026',medium:'Type design · Creative coding · 3D printing',
    tagline:softMatterTagline,status:'published',cover:false,gallery:[],sections:{},
    showCredits:false,
    opening:{blocks:[
      'The 3D typeface becomes a physical object, one you can wear: a necklace printed from the letters.',
      {image:img(new URL('../../images/soft-matter/necklace.jpg',import.meta.url)),narrow:true,alt:'SOFT MATTER in dark, dripping 3D-printed letters, strung on a gold chain as a necklace'},
      'All four Soft Matter typefaces are part of the commons under the SIL Open Font License. Each family comes in five weights. You can download the OpenType fonts or export the material lettering as PNGs and glyph packs.',
      {link:{label:'Download fonts',url:'https://softmatter.vercel.app/#typefaces',more:{label:'View on GitHub',url:'https://github.com/ambershen/softmatter'}}},
      {loops:[{video:img(new URL('../../images/soft-matter/flavors-3d.mp4',import.meta.url)),poster:img(new URL('../../images/soft-matter/flavors-3d.jpg',import.meta.url))}],caption:'Ganache in motion'},
      {specimens:softMatterMedia,compact:true},
      {door:{label:'Open Soft Matter',url:'https://softmatter.vercel.app/',video:img(new URL('../../images/soft-matter/laundromat-card.mp4',import.meta.url)),poster:img(new URL('../../images/soft-matter/laundromat-card.jpg',import.meta.url))}},   // the laundromat film, at the end
    ]},
    chapters:[],links:[]
  },
  {
    slug: 'natural-expressions', // Keep the existing public URL.
    // Text source: the "Natural Effects — case study copy" doc (Dec 2026). Each material carries its own live window
    // (/artwork/natural-effects/?only=<id>). The long water chapter is Water Whisper Room's reading (?parts=water) only.
    title: 'Natural Effects',
    year: '2026',
    medium: 'Creative coding · Interactive materials',
    tagline: 'Turning the physics of natural materials into new ways to draw, speak and touch.',
    status: 'in-progress',
    thumb: ne.waterPoster,
    cover: false,
    materials: naturalMedia,
    materialNav: false,   // each material has its own window in its section instead
    demo: false,          // no link under the title
    opening: {
      title: 'Nature keeps making temporary canvases.',
      blocks: [
        'Natural Effects began on a rainy drive. Watching the windshield wipers, I wondered whether an interface could answer the body the same way. That leads to [Dirty Window](https://ambershen.world/work/#dirty-window).',
        'This project asks how the physical behaviour of a material can become a way to interact with a screen. I studied three states of matter: liquid, vapour and solid.',
        {loops: [{video: ne.windowHeart, poster: ne.windowHeartPoster, alt: 'A heart drawn on a fogged window'}]},
      ],
    },
    gallery: [],
    sections: {},
    chapters: [
      {key: 'water', label: 'Water', toc: 'Water · Ripples', material: true, only: 'full', blocks: [
        'Water studies propagation. A voice, a hand in front of the camera, a key or a touch sets off ripples that spread, overlap and settle. Speech is tagged with emotion, so the feeling in a voice decides how its ripples move.',
        {embed: {url: '/artwork/natural-effects/index.html?only=water', title: 'Water, live: drag, tap or curl a stroke'}},
        'Learn more at [Water Whisper Room](https://ambershen.world/work/#water-whisper-room).',
      ]},
      {key: 'water', label: 'Water', toc: 'Water · Voice', material: true, only: 'solo', title: 'Water Whisper Room', blocks: [   // (title: its own, when shown on its own)
        {lead: 'Where inner emotions become visible'},
        'I use the voice of water to retell human emotions. Spoken words become ripples that gather, spread, and gradually settle. The water gives a feeling its own movement and duration, making an inner emotion visible on a surface we can respond to.',
        {experience: {
          label: 'The meditative water experience', video: ne.waterRoom, poster: ne.waterRoomPoster,
          text: 'We built a meditative, whispering room with water ripples. Each word falls as a ripple. The feeling in your voice decides how the ripples gather, spread, and settle. You can also interact with the water through hand movement, tracked by MediaPipe.',
          actions: [],
        }},
        {context: {
          title: 'Water as a visual echo',
          paragraphs: [
            'An [acoustic echo](https://ethz.ch/en/campus/getting-to-know/discover/culture/acoustic-mirrors/background-physics.html) happens when sound reflects from a surface and returns to the listener. Here, I use echo as a visual metaphor: a voice leaves a response in water. Its spreading and settling suggest how a feeling can linger after someone has finished speaking.',
            '[Monet’s water studies](https://www.metmuseum.org/art/collection/search/437137) and Bill Viola’s [The Reflecting Pool](https://www.mcba.ch/en/collection/the-reflecting-pool-from-the-reflecting-pool-collected-work-1977-80/) offer points of reference for water as a surface of reflection. My exploration brings that surface into a conversation: a person speaks, and water retells the emotion through movement.',
          ],
          references: [],
        }},
        {development: {
          title: 'Developing water as an emotional translator',
          intro: 'I began with the material and its movement, then introduced spoken language. These studies move from a surface we can disturb to a surface that can retell what we feel.',
          stages: [
            {title: 'Simulate water and ripple movement', text: 'I first built a water surface and explored how ripples respond to a mouse, camera tracking, and a touchscreen. Propagation, overlapping waves, and gradual decay let a gesture continue through the material after contact ends.', media: {video: ne.waterDraft, poster: ne.waterDraftPoster, caption: 'Early water study — exploring the surface and ripple movement before the emotion mapping.'}},
            {title: 'Tag speech with emotion', text: 'Fish Audio’s speech-to-text model returns more than words. It tags the transcript with how each phrase was said, and gives the timing of every word. A delighted line comes back as “[excited] Wait, wait, wait! Is that a puppy?” and a quiet one as “[whisper] I love you.” These tags are what the water reads.'},
            {title: 'Map emotions to ripples', text: 'I translate seven major emotions (joy, calm, love, sadness, anger, fear, and surprise) into splashes, rings, drops, and trembles. Each word falls at the moment it was spoken, and the loudness of the voice sets the size of its ripple.'},
            {title: 'Let the feeling travel through water as you speak', text: 'An in-browser emotion reading model, emotion2vec-web-distill, listens while you are still talking and reads the voice about every three quarters of a second. The feeling starts to travel through the water before the phrase ends. The fuller reading from Fish Audio arrives after the pause and refines it.'},
          ],
        }},
        // In the space: the water room (ambershen/water-room, Dec 2026), photographed in the room by Amber. The words
        // follow that repository's README and Amber's own description of the two layers.
        {lead: 'In the space'},
        'The water also fills a room. One microphone listens, and the water moves in two layers.',
        'Everything the microphone hears, people talking, music, footsteps, keeps the water gently in motion, like a sound visualizer. A voice up close is different: only someone speaking near the microphone, clearly louder than the room, is heard as a voice.',
        'The two layers can be balanced against each other, so the water answers to the room it is in.',
        {link: {label: 'The version for sound-visual installations', url: 'https://water-room-nine.vercel.app/'}},
        {photos: [   // the room as a still (left), and moving with its own sound (right), both upright
          {image: img(new URL('../../images/natural-expressions/water-space-0131.jpg', import.meta.url)), alt: 'Water ripples projected across the end wall of a long room, over a table set with flowers'},
          {video: img(new URL('../../images/natural-expressions/water-space-party.mp4', import.meta.url)), poster: img(new URL('../../images/natural-expressions/water-space-party.jpg', import.meta.url)), sound: true, alt: 'People at a party in the water room'},
        ]},
        {lead: 'The Water Whisper Room'},
        {door: {title: 'Enter the Water Whisper Room', url: 'https://water-whisper-room.vercel.app/', video: img(new URL('../../images/natural-expressions/water-ripple.mp4', import.meta.url)), poster: img(new URL('../../images/natural-expressions/water-ripple.jpg', import.meta.url))}},   // no words: the ripple alone
      ]},
      {key: 'sand', label: 'Sand', toc: 'Sand · The brush', material: true, blocks: [
        'A sand mark is temporary. I wanted to see whether the canvas could become infinite instead: a surface that keeps scrolling and keeps holding the next drawing. Music sets the pace. Each beat starts a new mark, and the volume and bass change the pressure and width of the brush.',
        {embed: {url: '/artwork/natural-effects/index.html?only=sand', title: 'Sand, live: draw a groove'}},
        'Then the agent draws. I built a storyteller agent with its own initial ways of drawing, plus skills for building a library of motifs, shaping a story and composing connected scenes. It draws scenes from art history as strokes in the sand, checks each rendered preview, and the music carries them along the scroll as an audiovisual gallery.',
        {video: ne.sand, poster: ne.sandPoster, caption: 'The storyteller agent drawing the sand gallery.'},
      ]},
      {key: 'snow-fog', label: 'Snow and fog', toc: 'Snow and fog', material: true, blocks: [
        'Similarly, from sand I made snow and fog. Each forgets in its own way: falling snow covers the prints, and moisture clouds the glass again. Both can lie over a working page, so digging or wiping reveals the links beneath.',
        {embed: {url: '/artwork/natural-effects/index.html?only=snow,fog', title: 'Snow and fog, live: dig, write or wipe'}},
      ]},
      {key: 'ice', label: 'Ice', toc: 'Ice · Pressure', material: true, blocks: [
        'Ice studies pressure. A light glide leaves a soft, damp impression. Rubbing the same place builds a faint mark that frosts over again. Holding still builds load until cracks branch out with a short fracture sound, and when the finger lifts, the cracks stop growing but stay.',
        {embed: {url: '/artwork/natural-effects/index.html?only=ice', title: 'Ice, live: slide to rub, hold still to crack'}},
        {note: 'Open question', small: true, text: 'A hand on real ice brings two things at once: pressure and warmth. If the ice moved off the screen onto another physical surface, such as a wooden board, with sensors for pressure and temperature, could the same fracture be felt again? And how would warmth change the way it breaks?'},
      ]},
      {key: 'tools', label: 'An open framework', toc: 'Open source', blocks: [
        'I decomposed the materials in two steps:',
        {items: [
          {title: 'Reusable components', text: ' that simulate how nature answers touch, such as the ripple of water and the pressure of ice.'},
          {title: 'Agent Skills for design', text: ', composed from those components to build new interactions.'},
        ], ordered: true},
        {door: {label: 'Explore the Natural Effect skills', url: 'https://github.com/ambershen/natural-effect', video: img(new URL('../../images/natural-expressions/natural-effects-cover.mp4', import.meta.url)), poster: img(new URL('../../images/natural-expressions/natural-effects-cover.jpg', import.meta.url))}},
      ]},
    ],
    links: [{label: 'Try the material prototypes', url: 'https://naturaleffects.vercel.app/'}, {label: 'Agent skills on GitHub', url: 'https://github.com/ambershen/natural-effect'}],
  },
  {
    slug: 'birth-crystal',
    listed: false, // kept for Amber OS; not shown as work
    title: 'Birth Crystal',
    year: '2025',
    medium: 'Procedural 3D · Web',
    tagline: 'Procedural crystals generated from birthdates.',
    status: 'draft',
    cover: {image: img(new URL('../../images/birth-crystal/frontpage.png', import.meta.url))},
    gallery: [img(new URL('../../images/birth-crystal/1st.png', import.meta.url)), img(new URL('../../images/birth-crystal/2nd.png', import.meta.url)), img(new URL('../../images/birth-crystal/3rd.png', import.meta.url))],
    sections: {},
    links: [],
  },
  {
    slug: 'calligramme',
    listed: false, // kept for Amber OS; not shown as work
    title: 'Calligramme — Le Pont Mirabeau',
    year: '2025',
    medium: 'Interactive poem · Code',
    tagline: 'A programmatic homage to Apollinaire.',
    status: 'draft',
    cover: {video: img(new URL('../../images/art-interactive/calligramme.mp4', import.meta.url))},
    gallery: [],
    sections: {},
    links: [],
  },
  {
    slug: 'places-to-be',
    listed: false, // kept for Amber OS; not shown as work
    title: 'Places to Be',
    year: '2025',
    medium: 'Interactive installation',
    tagline: 'An installation about the places we carry with us.', // PLACEHOLDER
    status: 'draft',
    cover: {video: img(new URL('../../images/art-interactive/places_to_be.mp4', import.meta.url))},
    gallery: [],
    sections: {},
    links: [],
  },
  {
    slug: 'consensus-sunset',
    listed: false, // kept for Amber OS; not shown as work
    title: 'Consensus Sunset',
    year: '2026',
    medium: 'Installation · ML pipeline · In development',
    tagline: '1,000 sunsets averaged into one machine-mediated sky.',
    status: 'in-progress',
    cover: null,
    gallery: [],
    sections: {},
    links: [],
  },
  {
    slug: 'bubble-diaries',
    title: 'Bubble Diaries',
    year: '2026',
    medium: 'Tangible interface · Embedded graphics · Wearable',
    tagline: 'A touch diary worn as a bag charm.',
    status: 'in-progress',
    thumb: bd.filmPoster,
    cover: false,
    opening: {
      title: 'It began with wanting something to fidget with.',
      blocks: [
        'Popping bubble wrap is one of the few gestures that feels the same at every age. It is also something people do to settle themselves. In a small 1992 study, students reported feeling calmer and less tired after popping a sheet of it ([Dillon, 1992](https://pubmed.ncbi.nlm.nih.gov/1529063/)), though a 1994 follow-up did not find lower anxiety. Karlesky and Isbister describe this kind of fidgeting as embodied self-regulation: managing attention and emotion with the hands ([Understanding Fidget Widgets, 2016](https://doi.org/10.1145/2971485.2971557)). I wondered whether that gesture, repeated over weeks, could say something a written diary does not.',
        {loops: [{video: bd.film, poster: bd.filmPoster}]},
      ],
    },
    gallery: [],
    sections: {},
    chapters: [
      {key: 'question', label: 'What if a diary could be kept by touching an object?', toc: 'The inquiry', blocks: [
        'Most mood diaries start with a question: how do you feel? I often do not know, and answering the question itself changes the answer. Bubble Diaries removes the verbal interaction. It keeps only what the hand did: how much, how fast, at what hour.',
        'There is a reason to leave the question out. In an fMRI study, putting a feeling into words changed the brain’s response to it: labelling an emotion lowered amygdala activity ([Lieberman et al., 2007](https://pubmed.ncbi.nlm.nih.gov/17576282/)).',
        'So, can a record of touch be read back as a diary, without the person ever naming an emotion?',
      ]},
      {key: 'bubble', label: 'The bubble', toc: 'The bubble · Touch', blocks: [
        {lead: 'A surface that gives before it breaks'},
        'A film of soft bubbles drifts across the whole screen, over a photo you choose. Each bubble bends the picture underneath like a lens. A tap pops one, a sweep pops a row, and a held finger lets colour from the photo seep into a bubble and stay.',
        'The bubbles are computed live on the charm itself: an ESP32-S3 microcontroller board with a 2.8-inch touch screen, running firmware written in C++. Twenty bubbles move as soft bodies that push against each other, drawn at 23 frames a second.',
        {experience: {
          label: 'The interaction', video: bd.pop, poster: bd.popPoster,
          caption: 'Popping on the charm.',
          actions: [],
        }},
        {context: {
          title: 'An interaction sized for a pocket',
          paragraphs: [
            'I was looking for an interaction that could live naturally on a very small device. An ESP32 has a small fraction of a phone’s computing power, so the effect had to cost almost nothing to draw and still be beautiful and inviting enough that you want to reach out and press it. Bubbles fit: a few soft shapes over one picture, and a gesture everyone already knows. The reference at the back of my mind was Radical Atoms, from Hiroshi Ishii’s Tangible Media Group ([Ishii, Lakatos, Bonanni and Labrune, 2012](https://tangible.media.mit.edu/project/radical-atoms/)): material that responds to us. A screen cannot change its shape, so the picture behind the glass has to behave like a material instead.',
          ],
          references: [],
        }},
      ]},
      {key: 'picture', label: 'Bag charm, so make it fashion', toc: 'Make it fashion', blocks: [
        'A bag charm is worn, so it has to look like something you chose. Two things turn the bare board into one: what is on the screen, and what is around it.',
        'On the screen is a photo of your own, printed in a style that suits something hung on a bag.',
        'Around it, for now, is a white scrunchie.',
        {experience: {
          label: 'Changing the picture', images: bd.flow,
          caption: 'The code on the charm, scanning it, choosing a print style on the phone, and the new picture on the charm.',
          actions: [],
        }},
        'Swipe up on the charm at any time to start again with another photo.',
      ]},
      {key: 'diary', label: 'Each day becomes a brick', toc: 'The diary · Wall', blocks: [
        'I was inspired by the GitHub contribution graph, where a year of small acts becomes a visible shape. The other half of the idea is LEGO: each day is a brick, and the bricks build something. Seven columns are the days of the week; weeks stack upward, twelve at a time.',
        'The reading of each day is built the same way as the wall, from counts. A day keeps a small record: how many bubbles were popped, in which three-hour stretch, how many in quick succession, and for how many minutes. I defined four kinds of day by the manner of popping (quiet, steady, burst, and drizzle) and wrote plain rules to tell them apart. Then I gave the same counts to Jev, TypeSafe’s System One model, and asked it to choose among my four kinds. The model never invents a category, and it never sees a photo or a date. Where the rules and the model disagree, I read the day myself and change the rule or the definition. On 51 sample days they agreed on 44, and the seven differences showed me which rule to fix next.',
        {experience: {
          label: 'How a day becomes a brick', image: bd.wall,
          caption: 'The wall on the charm. The days shown here are sample data.',
          actions: [
            {title: 'Height', text: 'The minutes in which any popping happened.'},
            {title: 'Stripes', text: 'How many bubbles were popped.'},
            {title: 'Darkness', text: 'The share popped at night, between 21:00 and 03:00.'},
            {title: 'Studs, cap, window', text: 'Studs mark the three-hour stretches that were active, a bright cap marks many fast pops, and a window marks colour still being kept.'},
          ],
        }},
      ]},
      {key: 'wearing', label: 'From prototype to something you can wear', toc: 'Ongoing', blocks: [
        {lead: 'Ongoing'},
        'The prototype runs on a bare board with a USB cable. The work now is to make it a permanent wearable: something that can hang on a bag all day.',
        'The first part is the case: I 3D printed one for it. It is two white halves that screw together around the board, shaped like a cluster of bubbles. The smallest bubble is the loop that makes it a bag charm: a ring or a clasp goes through it and onto the bag.',
        {image: bd.caseHanging, caption: 'A render of the case, front and back.'},
        'The second part is power: connecting a battery so the charm runs without a cable. The case already leaves room for one behind the board, a flat lithium cell up to 6 mm thick.',
        {image: bd.caseAnatomy, narrow: true, caption: 'Inside, from the bottom: four screws, back half, battery cell, board and screen, front frame.'},
      ]},
    ],
    links: [],
  },
];
