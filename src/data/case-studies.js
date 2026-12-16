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
      {specimens:softMatterMedia,compact:true}
    ]},
    chapters:[],links:[]
  },
  {
    slug: 'natural-expressions', // Keep the existing public URL.
    title: 'Natural Effects as the New Brush',
    year: '2026',
    medium: 'Creative coding · Interactive materials',
    status: 'in-progress',
    thumb: ne.waterPoster,
    cover: false,
    materials: naturalMedia,
    opening: {
      title: 'What if natural materials became a language for interaction?',
      toc: 'The inquiry',
      blocks: [
        'Natural Effects explores how the familiar behavior of a material can become a way to express something.',
        {loops: [{video: ne.film, poster: ne.filmPoster}], caption: 'Five materials, each opened from its own folder: fog, ice, snow, sand and water.'},
        'How can natural materials become a new canvas for self-expression, and how can that canvas be handed on?',
      ],
    },
    gallery: [],
    sections: {},
    chapters: [
      {key: 'drawing', label: 'It began with a drawing.', toc: 'The drawing', blocks: [
        'I drew on a fogged window and watched the moisture gradually change the mark. Nature became a temporary canvas: a surface to draw on, with its own texture, movement, and sense of time.',
        {loops: [{video: ne.windowHeart, poster: ne.windowHeartPoster}], caption: 'Drawing on a fogged window — the starting point.'},
        'The window left me with a question: what makes a material feel like itself on a screen, and can that feeling be described precisely enough for someone else to rebuild it? I studied five materials (water, ice, fog, sand and snow), each tied to a place, and recorded how each one looks, answers to touch, makes a sound and recovers, including the versions that felt wrong.',
      ]},
      {key: 'water', label: 'Water', toc: 'Water · Voice', material: true, blocks: [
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
        {loops: [
          {video: img(new URL('../../images/natural-expressions/water-space-room.mp4', import.meta.url)), poster: img(new URL('../../images/natural-expressions/water-space-room.jpg', import.meta.url)), alt: 'The water moving on the wall of the empty room'},
          {video: img(new URL('../../images/natural-expressions/water-space-people.mp4', import.meta.url)), poster: img(new URL('../../images/natural-expressions/water-space-people.jpg', import.meta.url)), alt: 'People in the room under the moving water'},
        ]},
        {image: img(new URL('../../images/natural-expressions/water-space-0131.jpg', import.meta.url)), narrow: true, alt: 'Water ripples projected across the end wall of a long room, over a table set with flowers'},
      ]},
      {key: 'sand', label: 'Sand', toc: 'Sand · Storytelling', material: true, blocks: [
        {lead: 'From a temporary canvas to an infinite canvas'},
        'The story began with a drawing on a fogged window: a fleeting mark on a canvas that nature would eventually take back. I captured that temporary, ephemeral canvas and carried the idea into sand. Through sound and projected imagery, it becomes an infinite canvas for visuals and stories, able to hold another drawing, another rhythm, and another story.',
        'I choose to tell art history through the agent’s act of drawing. Brush simulation gives the canvas its material behavior; BPM-driven visuals give it rhythm. The storyteller agent interprets artistic references and styles as sketches in the sand, making the audiovisual gallery a story told through marks.',
        {experience: {
          label: 'The interaction', video: ne.sand, poster: ne.sandPoster,
          caption: 'Sand — drawing demonstration.',
          actions: [
            {title: 'Establish the rhythm', text: 'BPM provides the foundation for the beat visualization, connecting the music to movement on the sand.', phase: 'Beat visualization'},
            {title: 'Draw a story', text: 'A storyteller agent draws sketches into the surface, informed by artistic learning and styles.', phase: 'Storyteller agent'},
            {title: 'Watch the gallery unfold', text: 'Rhythm and drawing come together as an audiovisual sand gallery, exploring different artistic styles.', phase: 'Sand gallery visualization'},
          ],
          link: {label: 'Try the sand surface', url: 'https://naturaleffects.vercel.app/?mode=sand'},
        }},
        {interaction: {input: 'Music / BPM and artistic styles', mapping: 'Beat visualization and storyteller agent', output: 'An audiovisual sand gallery'}},
        {context: {
          title: 'A canvas for images and sound',
          paragraphs: [
            'Early drawings on stone and cave walls remind me that an image begins with a material. Sand carries that relationship into a surface that can be drawn, erased, and drawn again.',
            'The temporary canvas becomes infinite through the images and sound it can carry. Sound gives the drawing a rhythm; projected imagery gives it a shared space. Each drawing can become part of a continuing audiovisual gallery.',
          ],
          references: [
            {label: 'Blombos drawing · Natural History Museum', url: 'https://www.nhm.ac.uk/discover/news/2018/september/the-oldest-drawing-ever-found-is-a-stone-hashtag.html'},
            {label: 'Mineral pigments · Lascaux', url: 'https://archeologie.culture.gouv.fr/lascaux/en/raw-materials'},
          ],
        }},
        {development: {
          title: 'From a sand brush to a gallery',
          intro: 'The process starts with the temporary canvas and expands what it can hold: simulated material, musical rhythm, and agent-led stories, composed across artistic styles.',
          stages: [
            {title: 'Simulate the sand brush', text: 'I began with movement, brush shape, and gravity: a stroke displaces sand into a groove with raised edges. This initial simulation became the drawing tool for the gallery. I later exported the sand brush as a reusable skill, so its material behavior could carry into other experiments.', media: {video: ne.sandDraft, poster: ne.sandDraftPoster, caption: 'Early sand study — testing the brush and the marks it leaves.'}},
            {title: 'Map music to the brush', text: 'BPM sets the pace of strokes and the scrolling canvas. Beats trigger new marks; volume and bass change simulated pressure and brush width. Drops introduce broader strokes, while quieter passages draw calmer patterns. Together, these mappings give the drawing a rhythm and a changing weight.'},
            {title: 'Create the storyteller agent', text: 'I prototype the storyteller in Claude Code with skills for building a motif library, shaping a story, and composing connected scenes. The agent combines existing motifs with its own SVG strokes, then reviews rendered previews. These composed scenes become a scroll that the music brings to life.'},
            {title: 'Compose the sand gallery', text: 'Combine the material, beat visualization, and agent-led drawing into an audiovisual gallery. Different artistic styles shape the sketches and the character of each visualization.'},
          ],
        }},
      ]},
      {key: 'ice', label: 'Ice', toc: 'Ice · Touch', material: true, blocks: [
        {lead: 'From a gentle touch to a growing fracture'},
        'Ice makes effort visible. A light movement, repeated rubbing, and a sustained press each leave a different kind of mark, from a faint impression to a fractured surface.',
        {experience: {
          label: 'The interaction', video: ne.ice, poster: ne.icePoster,
          caption: 'Ice prototype — faint friction marks, accumulated contact, and irregular fractures. Touch duration acts as a pressure proxy.',
          actions: [
            {title: 'Glide across', text: 'An ordinary movement leaves a soft, damp impression. It does not immediately break the ice.'},
            {title: 'Rub and retrace', text: 'Slow, repeated passes build a faint mark through the frost. The trace gradually fades as the surface refrosts.'},
            {title: 'Hold, then release', text: 'Near-stationary contact builds simulated load. Jagged cracks grow, accompanied by short fracture sounds. Growth stops on release; the damage remains.'},
          ],
          link: {label: 'Try the ice prototype', url: 'https://naturaleffects.vercel.app/?mode=ice'},
        }},
        {interaction: {input: 'Touchscreen or mouse contact', mapping: 'Motion, retracing, and contact duration', output: 'Faint marks and fractured ice'}},
        {development: {
          title: 'Developing the ice brush',
          intro: 'The iterations focused on separating the sensation of writing from the sensation of breaking, so every touch does not produce the same response.',
          stages: [
            {title: 'Establish the material', text: 'Ice references guided a gray-white surface, cloudy frost, and connected irregular plates. Shared jagged boundaries let neighboring pieces fit together as seams open.'},
            {title: 'Give friction a memory', text: 'Bright scratches and loose particles were replaced by faint, accumulated rubbing. Slow passes contribute more than fast ones; retracing increases visibility within a low opacity ceiling.'},
            {title: 'Separate pressure from movement', text: 'Near-stationary contact builds load, while ordinary slow writing stays separate. Cracks branch over time. Continuous rubbing audio and sparse fracture events replace short, repeatedly triggered sounds.'},
          ],
          decision: {title: 'Effort comes from accumulation, not delay.', text: 'The contact tracks immediately. Resistance comes from how slowly a mark builds and how load accumulates before a fracture. Ordinary touch uses dwell as a pressure proxy, not a force sensor.'},
        }},
        {note: 'Ongoing exploration · Temperature', text: 'I am exploring temperature as another input: how could warmth trigger or change the fractures? Adding a temperature sensor is the next step in testing this interaction.'},
      ]},
      {key: 'tools', label: 'From a brush to a framework', toc: 'From brush to framework', blocks: [
        {lead: 'A material study can become something other people build with.'},
        'Once the five materials existed, I assembled each one into a skill: instructions a coding agent reads before it builds. A skill holds the material’s starter code (one JavaScript file with no dependencies, for mouse, touch and pen), a demo page, its sounds, and a written study of how the material looks, answers touch and recovers, including the versions I rejected, so an agent starts from what the studies found instead of from nothing. Two more skills work across all five: natural motion, which turns touch, a mouse or hands seen by a camera (MediaPipe) into one steady stroke, and temporary canvas, the fogged window as a principle: drawing and storytelling on surfaces that slowly forget. Together they are an open framework under the MIT licence, installed in Claude Code or Codex. Water also has a piece of its own, [Water Whisper Room](https://ambershen.world/work/#water-whisper-room).',
        {embed: {url: '/artwork/natural-effects/', title: 'Natural Effects: water, ice, fog, sand and snow, live'}},
        {link: {text: 'Touch, drag or hold on each material above. The gallery adds looks, sliders and sound, and writes the request for your coding agent.', label: 'Explore the Natural Effect skills', url: 'https://github.com/ambershen/natural-effect', more: {label: 'Try the materials', url: 'https://naturaleffects.vercel.app/'}}},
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
