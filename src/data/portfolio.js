import {naturalMedia,softMatterMedia,softMatterTagline} from './case-studies.js';
import deskmate from '../../images/deskmate/frontpage.mp4';
import dirtyFilm from '../../images/dirty-window/film.mp4';
import dirtyFilmPoster from '../../images/dirty-window/film.jpg';
import soundDictionariesPoster from '../../images/sound-dictionaries/pronunciation-demo.jpg';
import dictionaryDemo from '../../images/sound-dictionaries/pronunciation-demo.mp4';
import dataCenterVJ from '../../images/live-visuals/data-center-2036.mp4';
import dataCenterPoster from '../../images/live-visuals/data-center-2036.jpg';
import dataCenter3D from '../../images/live-visuals/data-center-2036-3d.mp4';
import dataCenter3DPoster from '../../images/live-visuals/data-center-2036-3d.jpg';
import hauntedPortal from '../../images/live-visuals/haunted-portal.mp4';
import hauntedPortalPoster from '../../images/live-visuals/haunted-portal.jpg';
import laundromatCard from '../../images/soft-matter/laundromat-card.mp4';
import laundromatCardPoster from '../../images/soft-matter/laundromat-card.jpg';
import bubbleDiariesCard from '../../images/bubble-diaries/card.mp4';
import bubbleDiariesCardPoster from '../../images/bubble-diaries/card.jpg';
import butterflyCard from '../../images/living-butterfly/card.mp4';
import butterflyCardPoster from '../../images/living-butterfly/card.jpg';
import butterflyFilm from '../../images/living-butterfly/house-demo.mp4';
import butterflyFilmPoster from '../../images/living-butterfly/house-demo.jpg';
import butterflyCompare from '../../images/living-butterfly/monarch-specimen-and-generated.jpg';
import butterflyWings from '../../images/living-butterfly/wings.mp4';

const artworkAssets=import.meta.glob('../../images/art-paintings/*',{eager:true,query:'?url',import:'default'});
const paintings=[
  {
    "title": "Night Times",
    "category": "art",
    "file": "amberber_edward_hopper_painting_depicting_a_building_with_two_n_ad1fa9c4-5847-4918-822f-bbbab1a80937.png"
  },
  {
    "title": "Cloud House",
    "category": "art",
    "file": "amberber_a_surrealist_house_constructed_entirely_of_billowing_7b7428e2-6860-4ad0-80fa-fc25d93e6e35_0 (1).png"
  },
  {
    "title": "Spring",
    "category": "art",
    "file": "spring.jpeg",
    "series": "The Seasons"
  },
  {
    "title": "Summer",
    "category": "art",
    "file": "summer.jpeg",
    "series": "The Seasons"
  },
  {
    "title": "Autumn",
    "category": "art",
    "file": "autumn.jpeg",
    "series": "The Seasons"
  },
  {
    "title": "Winter",
    "category": "art",
    "file": "winter.jpeg",
    "series": "The Seasons"
  },
  {
    "title": "Feather Bicycle",
    "category": "art",
    "file": "amberber_dreamcore_surrealist_vintage_bicycle_constructed_ent_866176a6-b66e-4faa-b0d8-7f7c0fd2f855_3.png"
  },
  {
    "title": "Feather Throne",
    "category": "art",
    "file": "amberber_httpss.mj.runkFqjjPAJUpw_dreamcore_surrealist_armcha_f7b9c177-225a-44ac-a5da-59f36f1b8123_1 (1).png"
  },
  {
    "title": "Dissolve",
    "category": "art",
    "file": "amberber_generate_--v_6.1_e52a4fb6-c6a1-478f-a855-fe2250fb5002_3.png"
  },
  {
    "title": "Highway",
    "category": "art",
    "file": "amberber_edward_hopper_painting_depicting_a_guy_driving_in_his__48175de5-bd7b-4eac-9f6a-a5fb59c7dcd0.png"
  },
  {
    "title": "Late Night Terminal",
    "category": "art",
    "file": "amberber_httpss.mj.run7whEF-4sqiM_same_scene_and_setting_but__83e6ffd3-c957-44cf-972b-0345a8932674_1.png"
  },
  {
    "title": "Floating Island",
    "category": "art",
    "file": "amberber_Generate_--v_7_dac14766-df20-4d4c-8f44-a00456f696fe_1.png"
  },
  {
    "title": "Signal",
    "category": "art",
    "file": "amberber_generate_a_--v_6.1_a5217ea3-c8e6-4864-9627-d9e73eb3f2eb_2.png"
  }
].map(({file,...item})=>({...item,image:artworkAssets['../../images/art-paintings/'+file]}));
const interactiveAssets=import.meta.glob('../../images/art-interactive/*.mp4',{eager:true,query:'?url',import:'default'});
// (a film kept only in storage, not in the repo, is named with new URL(): the glob finds only files that are here)
const interactive=[
  {title:'Ferrari',video:new URL('../../images/art-interactive/ferrari.mp4',import.meta.url).href,poster:new URL('../../images/art-interactive/ferrari-poster.jpg',import.meta.url).href,sound:true},
  {title:'The Persistence of Taste',video:new URL('../../images/art-interactive/the-persistence-of-taste.mp4',import.meta.url).href,poster:new URL('../../images/art-interactive/the-persistence-of-taste-poster.jpg',import.meta.url).href,sound:true},
  {title:'Places to Be',video:interactiveAssets['../../images/art-interactive/places_to_be.mp4'],description:'Interactive installation, 2025.'},
  {title:'Cloud Croissant',video:interactiveAssets['../../images/art-interactive/cloud-croissant.mp4']},
  {title:'Mirror — Central Park, Summer',video:interactiveAssets['../../images/art-interactive/mirror-central-park-summer.mp4']},
  {title:'Calligramme — Le Pont Mirabeau',video:interactiveAssets['../../images/art-interactive/calligramme.mp4'],description:'Interactive poem, 2025.'},
  {title:'Looping Chapel',video:hauntedPortal,poster:hauntedPortalPoster},   // in the Sketchbook now, no longer on Work (its project, haunted-portal, stays below)
  {title:'Infinite Gallery',video:new URL('../../images/infinite-gallery/frontpage.mp4',import.meta.url).href,description:'A 3D funnel for showcasing artwork or consumer products.'},
  {title:'Birth Crystal',image:new URL('../../images/birth-crystal/frontpage.png',import.meta.url).href,description:'Procedural 3D crystals generated from birthdates.'},
].map(item=>({...item,category:'art',group:'interactive'}));
const selectedPaintings=['Feather Bicycle','Cloud House','Feather Throne','Spring','Summer','Autumn','Winter'];
const photographyAssets=import.meta.glob('../../images/photography/*',{eager:true,query:'?url',import:'default'});
const photography=[
  '5440944_5440944-R2-008-2A.jpg',
  'AFCA7DE1-FF42-476D-AE10-76B1267CB4FF.JPG',
  'DSCF0253.jpg',
  'P1000133_lab.JPG',
  'P1000219_lab.JPG',
].map(file=>({title:file,image:photographyAssets['../../images/photography/'+file],category:'art',group:'photography'}));
const sketchGroups=[
  {id:'coding',title:'Creative Coding',description:'Moving visuals, generative forms, and interactive experiments.'},
  {id:'ai',title:'AI Art',description:'Images and material explorations made with generative AI.'},
  {id:'drawing',title:'Drawings and Paintings',description:'Studies in color, texture, and mark-making.'},
];
const sketchNotes={
  'Ferrari':['coding',''],
  'The Persistence of Taste':['coding',''],
  'Calligramme — Le Pont Mirabeau':['coding','A poem explored as an interactive image.'],
  'Looping Chapel':['coding','A sound visualization of a medieval chapel on a loop.'],
  'Places to Be':['coding','An experiment in interactive installation.'],
  'Cloud Croissant':['coding','A study in an unexpected form.'],
  'Mirror — Central Park, Summer':['coding','A moving study of reflection and place.'],
  'Infinite Gallery':['coding','Artwork arranged within a continuous 3D space.'],
  'Birth Crystal':['coding','A birthdate translated into a procedural 3D crystal.'],
  'Feather Bicycle':['ai','An imagined object made from an unexpected material.'],
  'Feather Throne':['ai','A study of softness, structure, and an imagined chair.'],
  'Cloud House':['ai','An architectural form imagined in clouds.'],
};
// Roughly when each piece was made, shown as "Apr 2025". Leave a title out to show no date.
const sketchDates={
  'Ferrari':'Oct 2026',
  'The Persistence of Taste':'Jul 2026',
  'Places to Be':'Dec 2025',
  'Cloud Croissant':'Jun 2026',
  'Mirror — Central Park, Summer':'Jun 2026',
  'Calligramme — Le Pont Mirabeau':'Apr 2026',
  'Infinite Gallery':'Jan 2026',
  'Birth Crystal':'Nov 2025',
  'Feather Bicycle':'Sep 2025',
  'Cloud House':'Sep 2025',
  'Feather Throne':'Sep 2025',
  'Spring':'Aug 2024','Summer':'Aug 2024','Autumn':'Aug 2024','Winter':'Aug 2024',
};
const items=[...interactive,...selectedPaintings.map(title=>({...paintings.find(item=>item.title===title),group:'paintings'}))].map(item=>{
  const [theme,exploration]=sketchNotes[item.title]||['drawing','A seasonal study in color and atmosphere.'];
  return {...item,theme,exploration,date:sketchDates[item.title]||''};
});
const projects=[
  {id:'natural-effects',title:'Natural Effects as the New Brush',tagline:'Voice becomes ripples. Sketches become a story. Touch becomes fractured objects.',page:'/work/natural-expressions/'},   // opens the full case study
  {id:'soft-matter',title:'Soft Matter',tagline:softMatterTagline,page:'/work/soft-matter/',images:softMatterMedia.map(item=>item.image)},
  {id:'bubble-diaries',title:'Bubble Diaries',tagline:'A touch diary worn as a bag charm.',page:'/work/bubble-diaries/',video:bubbleDiariesCard,poster:bubbleDiariesCardPoster},
  // The piece itself runs in its chapters: a `live` media item is a page on this site (the hatch, the butterfly house), shown in place of a video.
  // Its files are not in this repo: the deploy copies them from ambershen/super-duper-umbrella (see deploy.yml).
  {id:'living-butterfly',title:'Living Butterfly Sketch',kind:'ARTIFICIAL EVOLUTION · INTERACTIVE ART',
    tagline:'An ongoing generation of butterflies, hatched from a study of real species: nearly 4 million so far. Draw a sketch to hatch your own.',
    summary:['Living Butterfly Sketch is an ongoing generation of butterflies, hatched from a study of real species, their patterns and how they evolve. So far there are nearly 4,000,000 butterflies, created from 80 species, 94 more individual specimens, and the crosses of 1,943 related pairs. My goal is to create 100 million butterflies for this project.'],
    film:{video:butterflyFilm,poster:butterflyFilmPoster},
    hideHero:true,video:butterflyCard,poster:butterflyCardPoster,
    sections:[
      {title:'Each butterfly originates from a real museum specimen',
        text:'I built the generative butterfly library from the real colours and layouts of living butterfly wings. New butterflies arise as they do in nature: two related species cross, and each region of the wing is inherited whole from one parent. The generated patterns are labelled by hand and then studied by the model to improve the generation. With these combinations, applied to all of the roughly 20,000 butterfly species known today, the system could produce more than 20 billion artificial butterflies.',
        media:[{image:butterflyCompare,alt:'A monarch butterfly specimen photograph beside the monarch generated from it',caption:'A monarch specimen (left; The University of Texas at Austin, via GBIF, CC0) and the monarch generated from it (right).'},
               {video:butterflyWings,alt:'Generated butterflies beating their wings, one species after another'}]},
      {title:'Hatch your own',
        text:'Every visitor can choose to “hatch a butterfly”: they make a sketch, and we match it against the existing pieces.',
        media:[{live:'/artwork/living-butterfly/index.html?embed=panel',alt:'Living Butterfly Sketch: hatch your own butterfly'}]},
      {title:'The butterfly house',
        text:'I then bring these butterflies together and let them paint the traces of their wings as they move. Each kind carries its own brush, so a glider leaves long sweeps and a flutterer short dabs, forming a unique painting every second. The piece can be projected as an artwork, and together with hatching their own butterflies, the audience can interact with the butterflies and the ephemeral painting.',
        media:[{live:'/artwork/living-butterfly/flight.html?count=32',alt:'The butterfly house'}]},
      // In the space: Amber's photographs of the house projected in a room (Dec 2026). The words are drawn from the
      // butterfly repo's own notes (flight.js, the three-projector commit). Presence is left out until the room senses people.
      {title:'In the space',
        text:'The butterfly house leaves the screen for a room, projected across a whole wall. One wall can be spread over several projectors: each shows its own part, corner-pinned to the wall, masked, and blended at the edges where it meets the next. A hundred butterflies drawn at random from the edition wander within about a screen’s height of where they are, so a wide wall stays evenly filled.',
        grid:true,
        media:[{image:new URL('../../images/living-butterfly/space-0118.jpg',import.meta.url).href,alt:'Butterflies and their painted trails projected across the wall of a dark room, above a long table set with flowers'},
               {image:new URL('../../images/living-butterfly/space-0116.jpg',import.meta.url).href,alt:'The projected wall from further back, sofas beneath it'},
               {image:new URL('../../images/living-butterfly/space-0122.jpg',import.meta.url).href,alt:'The wall from the side of the table, a butterfly leaving a long pale trail'},
               {video:new URL('../../images/living-butterfly/space-clip.mp4',import.meta.url).href,poster:new URL('../../images/living-butterfly/space-clip.jpg',import.meta.url).href,alt:'A moment of the wall in motion'}]}
    ]},
  // TRAE and Macroscope: their Work tiles open the companies' own sites (`href` on the cards). The decks below are still served at #work/trae and #work/macroscope, but nothing links to them.
  // TRAE and Macroscope have no case study: one sentence and a deck of slides, the best first. `flash` is the Work tile (the pictures in quick cuts).
  // A slide: `label`, `r` (the width over the height it is shown at; a film or picture wider than that is cropped), and an image or a silent film.
  {id:'trae',title:'TRAE',kind:'BRAND DESIGN · PRODUCT MARKETING',tagline:'I worked on brand and marketing design: launch videos, marketing visuals, and generative video experiments for technical concepts.',
    hideHero:true,image:new URL('../../images/trae/cover/solo-launch.jpg',import.meta.url).href,
    flash:[{video:new URL('../../images/trae/cover/solo-launch.mp4',import.meta.url).href,poster:new URL('../../images/trae/cover/solo-launch.jpg',import.meta.url).href},
      new URL('../../images/trae/cover/thanksgiving.jpg',import.meta.url).href,
      new URL('../../images/trae/cover/max-mode.jpg',import.meta.url).href,
      new URL('../../images/trae/cover/pixel-partners.jpg',import.meta.url).href,
      new URL('../../images/trae/cover/anniversary.jpg',import.meta.url).href,
      new URL('../../images/trae/cover/builder-log.jpg',import.meta.url).href],
    deck:[
      {label:'Launch video',r:1.778,video:new URL('../../images/trae/solo-launch.mp4',import.meta.url).href,poster:new URL('../../images/trae/solo-launch.jpg',import.meta.url).href},
      {label:'Marketing visual',r:1.648,video:new URL('../../images/trae/thanksgiving.mp4',import.meta.url).href,poster:new URL('../../images/trae/thanksgiving.jpg',import.meta.url).href},
      {label:'Generative video',r:1.778,video:new URL('../../images/trae/max-mode.mp4',import.meta.url).href,poster:new URL('../../images/trae/max-mode.jpg',import.meta.url).href},
      {label:'Brand system',r:1.415,video:new URL('../../images/trae/pixel-partners.mp4',import.meta.url).href,poster:new URL('../../images/trae/pixel-partners.jpg',import.meta.url).href},
      {label:'Marketing visual',r:0.5625,video:new URL('../../images/trae/anniversary.mp4',import.meta.url).href,poster:new URL('../../images/trae/anniversary.jpg',import.meta.url).href},
      {label:'Launch video',r:1.778,video:new URL('../../images/trae/solo-free.mp4',import.meta.url).href,poster:new URL('../../images/trae/solo-free.jpg',import.meta.url).href},
      {label:'Marketing visual',r:1.778,image:new URL('../../images/trae/builder-log.jpg',import.meta.url).href},
      {label:'Marketing visual',r:1,video:new URL('../../images/trae/call-for-stories.mp4',import.meta.url).href,poster:new URL('../../images/trae/call-for-stories.jpg',import.meta.url).href},
    ]},
  {id:'macroscope',title:'Macroscope',kind:'BRAND DESIGN · GTM',tagline:'I worked on brand and marketing design, and built a system of reusable components across experiences, using multimodal agents.',
    hideHero:true,image:new URL('../../images/macroscope/cover/ad-astra.jpg',import.meta.url).href,
    flash:[{video:new URL('../../images/macroscope/cover/ad-astra.mp4',import.meta.url).href,poster:new URL('../../images/macroscope/cover/ad-astra.jpg',import.meta.url).href},
      new URL('../../images/macroscope/cover/landing.jpg',import.meta.url).href,
      new URL('../../images/macroscope/cover/blog-expanding-detection-mode.jpg',import.meta.url).href,
      new URL('../../images/macroscope/cover/event-2.jpg',import.meta.url).href,
      new URL('../../images/macroscope/cover/blog-introducing-murmur-thumbnail.jpg',import.meta.url).href,
      new URL('../../images/macroscope/cover/event-3.jpg',import.meta.url).href,
      new URL('../../images/macroscope/cover/blog-detection-mode-dial.jpg',import.meta.url).href],
    deck:[
      {label:'Campaign film',r:1,video:new URL('../../images/macroscope/ad-astra.mp4',import.meta.url).href,poster:new URL('../../images/macroscope/ad-astra.jpg',import.meta.url).href},
      {label:'Landing page',r:1.6,image:new URL('../../images/macroscope/landing.jpg',import.meta.url).href},
      {label:'Motion graphics',r:0.75,video:new URL('../../images/macroscope/murmur-fleet.mp4',import.meta.url).href,poster:new URL('../../images/macroscope/murmur-fleet.jpg',import.meta.url).href},
      {label:'Blog visual',r:1.778,image:new URL('../../images/macroscope/blog-expanding-detection-mode.jpg',import.meta.url).href},
      {label:'Event',r:1,image:new URL('../../images/macroscope/event-2.jpg',import.meta.url).href},
      {label:'Motion graphics',r:0.75,video:new URL('../../images/macroscope/murmur-director.mp4',import.meta.url).href,poster:new URL('../../images/macroscope/murmur-director.jpg',import.meta.url).href},
      {label:'Blog visual',r:1.778,image:new URL('../../images/macroscope/blog-introducing-murmur-thumbnail.jpg',import.meta.url).href},
      {label:'Event',r:1,image:new URL('../../images/macroscope/event-3.jpg',import.meta.url).href},
      {label:'Blog visual',r:1.778,image:new URL('../../images/macroscope/blog-detection-mode-dial.jpg',import.meta.url).href},
      {label:'Event',r:1,image:new URL('../../images/macroscope/event-1.jpg',import.meta.url).href},
    ]},
  {id:'haunted-portal',title:'Looping Chapel',kind:'SOUND VISUALIZATION',tagline:'A sound visualization of a medieval chapel on a loop.',
    tech:['Blender','WebGL','Web Audio'],video:hauntedPortal,poster:hauntedPortalPoster,
    made:'The chapel, its doors and fog are a 3D scene in Blender, rendered as a 24-second loop. A WebGL and Web Audio layer then lights that video live: low frequencies drive the stained-glass glow, and sharp sounds flash along the architecture.'},
  {id:'data-center',title:'2036 Data Center',kind:'3D · SOUND VISUALIZATION',tagline:'A 3D sound visualization: a rave inside an abandoned AI data center in 2036.',
    video:dataCenterVJ,poster:dataCenterPoster,sound:true,
    studies:[{title:'The rave',kind:'Sound visualization',description:'The building’s windows light up with the music.',video:dataCenterVJ,poster:dataCenterPoster,sound:true},
      {title:'The building in 3D',kind:'3D · Spatial study',description:'An orbit around the data center’s form, lighting, and atmosphere.',video:dataCenter3D,poster:dataCenter3DPoster,sound:true}]},
  {id:'live-visuals',title:'Live Visuals / VJ',tagline:'Imagined spaces, sound, and moving images.',
    summary:'Visual experiments in sound, atmosphere, and imagined spaces.',
    image:dataCenterPoster,
    studies:[{title:'Data Center, 2036',kind:'VJ · Rave concept',
      description:'A rave inside an abandoned AI data center in 2036.',
      video:dataCenterVJ,poster:dataCenterPoster,sound:true},
      {title:'Data Center in 3D',kind:'3D · Spatial study',
        description:'An orbit around the data center’s form, lighting, and atmosphere.',
        video:dataCenter3D,poster:dataCenter3DPoster,sound:true}]},
  {id:'sound-dictionaries',title:'Sound Dictionaries',tagline:'Using a model as a learning partner.',video:dictionaryDemo,poster:soundDictionariesPoster,sound:true,
    film:{video:dictionaryDemo,poster:soundDictionariesPoster},   // the demo, at the top of its reading
    sections:[
      {title:'What if a dictionary could speak—and listen?',text:'Sound Dictionaries explores the model as a learning experience. I design the relationship between a learner, a voice, and an interface: how a word is heard, how a character responds, and what makes someone want to speak again.'},
      {title:'It begins with a physical book.',text:'The product design begins with the familiar objects we use to learn: dictionaries and notebooks. A cover gives each book a character; a page creates a focused place to read and listen. Dictionaries hold words to practise. Notebooks open those words into situations and conversations.'},
      {title:'The voice is part of the interface.',text:'With Fish Audio, I design voices and direct their delivery. Pronunciation can move from a whole word to individual syllables and back again. Pace, pauses, and character become design decisions that shape how a learner listens and responds. The model gives the page a voice, and gives that voice a particular way of teaching.'},
      {title:'A word becomes a conversation.',text:'A croissant starts as an entry in a dictionary. In a Paris notebook, it becomes something to ask a baker for. The learner can listen, try a reply, ask for a slower repetition, or turn to a hint. These guided exchanges connect the sound of a word with the experience of using it.'},
      {title:'Designing AI as a learning partner.',text:'This project explores how an AI model can be designed as a learning partner for people, introducing a new educational experience through voice, character, and conversation. I shape how that partner speaks, listens, and responds, bringing reading, listening, and speaking into a shared learning experience.'}
    ],
    live:'https://sound-dictionaries.vercel.app',links:[{label:'View on GitHub',url:'https://github.com/ambershen/sound-dictionaries'}]},
  // Dirty Window: the terminal-panel version (ambershen/dirty-window at cd01fa3, Feb 2026: window touch, weather, doodling, photo booth), built and kept at /artwork/dirty-window/. The words are Amber's own: the old page's line, and the post that announced it.
  {id:'dirty-window',title:'Dirty Window',tagline:'The most satisfying window you’ll ever clean. Part game, part meditation.',
    summary:['i’m excited to announce that I just made a very boring app.','you can now wipe a dirty window. you can apply splash effects. and you can even control how dirty it gets.','Dirty Window is the initial project that inspired me to build [Natural Effects](/work/#natural-effects).'],
    film:{video:dirtyFilm,poster:dirtyFilmPoster},video:dirtyFilm,poster:dirtyFilmPoster,live:'/artwork/dirty-window/'},
  {id:'deskmate',title:'DeskMate',tagline:'A social map for working together.',video:deskmate,
    sections:[
      {title:'It began with a saved list.',text:'I kept a list of places I liked to work from, but that personal curation was difficult to search and share. DeskMate grew from a simple need: make it easier to find a place that fits the way you want to work, and connect with people to work alongside.'},
      {title:'Designing a social map.',text:'I think of DeskMate as a social map, bringing places and people into the same context. Location gives someone a starting point; the atmosphere of a place and the possibility of company give them reasons to choose it. The design question is how to make those relationships easy to understand and act on.'},
      {title:'Making personal curation useful.',text:'The product brings together curated coworking spots, places shared by the community, and recommendations based on personal preferences. My focus is how these pieces support a decision: discovering somewhere promising, understanding whether it fits, and choosing where to spend a working day. Sharing a hidden gem lets one person’s experience become useful to someone else.'},
      {title:'From discovery to connection.',text:'The goal is to help people move from browsing a map to making a plan to work together. I approach the product through that journey: what someone needs to know, what they can do next, and how each interaction brings them closer to a place and people they want to spend time with.'}
    ],live:'https://desk-mate.ai'},
  {id:'printed-earrings',title:'3D-Printed Earrings',kind:'ARTS & CRAFTS',tagline:'From a photograph to something I can wear.',
    image:new URL('../../images/printed-earrings/pair.jpg',import.meta.url).href,hideHero:true,
    sections:[
      {title:'It began with a photograph.',text:'I photographed a cluster of leaves on the street, drawn to their shape and the way sunlight fell across them.',image:new URL('../../images/printed-earrings/leaf.jpg',import.meta.url).href,alt:'The original photograph of leaves and sunlight on the pavement.'},
      {title:'Light becomes a fold.',text:'I simplified the leaf shapes into a more architectural form, translating lines of light into folds and sharp edges. AI-assisted sketches helped me develop the asymmetric pair and its different views.',image:new URL('../../images/printed-earrings/design.png',import.meta.url).href,alt:'Design study of the asymmetric earrings with folded surfaces.'},
      {title:'Giving the drawing dimension.',text:'I brought the design views into Rodin to generate and refine a 3D model, developing the folds and openings into a form I could print.',image:new URL('../../images/printed-earrings/model.png',import.meta.url).href,alt:'An angled preview of the three-dimensional earring model.'},
      {title:'Something I can hold—and wear.',text:'3D printing made the digital form tangible. The asymmetric pair still needed a little polishing after printing: a photograph had become my first piece of jewelry.',image:new URL('../../images/printed-earrings/in-hand.jpg',import.meta.url).href,alt:'Hands holding the physical 3D-printed earring.'}
    ]},
];
export {projects, items, sketchGroups, sketchDates};

// The Work grid, in reading order. `project` and `part` are what a card opens; `links` are the direct ways in.
// Add a Water, Sand or Ice link here as {label:'Try',url:'…'}. `home:true` also shows the card on the home page.
const [water,sand,ice]=naturalMedia;
// A card's label row: `theme` is the application (what the piece is for) and `form` is its main technology theme. Cards without them still show `meta`.
export const workCards=[
  {project:'living-butterfly',title:'Living Butterfly Sketch',theme:'Interactive installation',form:'Generative evolution',line:'An ongoing generation of butterflies, hatched from a study of real species: nearly 4 million so far. Draw a sketch to hatch your own.',loop:butterflyCard,thumb:butterflyCardPoster,links:[{label:'Access',url:'/artwork/living-butterfly/'},{label:'Butterfly house',url:'/artwork/living-butterfly/flight.html?count=32'}]},
  {project:'bubble-diaries',title:'Bubble Diaries',theme:'Customizable wearable',form:'Tangible journaling',line:'A touch diary worn as a bag charm: pop bubbles over your own photo, and each day of popping becomes a brick in a wall.',loop:bubbleDiariesCard,thumb:bubbleDiariesCardPoster,links:[]},
  {project:'natural-effects',part:'water',home:true,title:'Natural Effects: Water',theme:'Meditative interaction',form:'Sound & emotion',line:'Can water carry the emotion in a voice? Speech is read for emotion, and the reading sets how ripples gather, spread and settle.',tile:'water',thumb:water.poster,links:[{label:'Access',url:'https://water-whisper-room.vercel.app/'},{label:'Code',url:'https://github.com/ambershen/natural-effect'}]},
  {project:'natural-effects',part:'sand',home:true,title:'Natural Effects: Sand',theme:'Projected storytelling',form:'Agent-assisted drawing',line:'Sand as an infinite canvas for storytelling: an agent draws from learned sketches and tells art history in projected marks.',tile:'sand',thumb:sand.poster,links:[{label:'Access',url:'https://naturaleffects.vercel.app/?mode=sand'},{label:'Code',url:'https://github.com/ambershen/natural-effect'}]},
  {project:'natural-effects',part:'ice',home:true,title:'Natural Effects: Ice',theme:'Touch interface',form:'Physical simulation',line:'A physical simulation of ice: friction leaves faint marks, and sustained pressure grows cracks that stay.',tile:'ice',thumb:ice.poster,links:[{label:'Access',url:'https://naturaleffects.vercel.app/?mode=ice'},{label:'Code',url:'https://github.com/ambershen/natural-effect'}]},
  {project:'dirty-window',title:'Dirty Window',meta:'2025 · three.js · Hand gestures',line:'The most satisfying window you’ll ever clean. Part game, part meditation.',loop:dirtyFilm,thumb:dirtyFilmPoster,links:[{label:'Try',url:'/artwork/dirty-window/'}]},
  {project:'soft-matter',home:true,title:'Soft Matter',theme:'Open-source typefaces',form:'Generative 3D typography',line:softMatterTagline,loop:laundromatCard,thumb:laundromatCardPoster,links:[{label:'Try',url:'https://softmatter.vercel.app/#laundromat'}]},
  // Looping Chapel lives in the Sketchbook now (the interactive list above); uncomment to put it back on Work
  // {project:'haunted-portal',title:'Looping Chapel',meta:'2026 · Blender · WebGL · Web Audio',line:'A sound visualization of a medieval chapel on a loop.',links:[{label:'Watch',url:'#work/haunted-portal'}]},
  {project:'data-center',home:true,title:'2036 Data Center',meta:'2026 · 3D · Sound visualization',line:'A 3D sound visualization: a rave inside an abandoned AI data center in 2036.',links:[{label:'Watch',url:'#work/data-center'}]},
  {project:'sound-dictionaries',home:true,title:'Sound Dictionaries',theme:'Model as Learning Partner',form:'Product',line:'Exploring new ways of learning with AI voices: hear a word, say it back, then use it in a conversation.',links:[{label:'Access',url:'https://sound-dictionaries.vercel.app'},{label:'Code',url:'https://github.com/ambershen/sound-dictionaries'}]},
  {project:'trae',title:'TRAE',meta:'Brand design · Product marketing',line:'Launch videos, marketing visuals, and generative video experiments.',flash:true,href:'https://www.trae.ai/',read:false,links:[]},   // read:false: no ways in shown on Work
  {project:'macroscope',title:'Macroscope',meta:'Brand design · GTM',line:'Brand and marketing design, and a system of reusable components.',flash:true,href:'https://macroscope.com/',read:false,links:[]},
  {project:'deskmate',title:'DeskMate',meta:'2026 · Product design',line:'A map of places to work and people to work beside.',links:[{label:'Try',url:'https://desk-mate.ai'}]},
  {project:'printed-earrings',title:'3D-Printed Earrings',meta:'Arts & crafts',line:'A photograph of leaves, turned into a 3D model and printed as a pair of earrings.',image:new URL('../../images/printed-earrings/pair.jpg',import.meta.url).href,links:[]},
];
