// Project data: single source for the editorial view, grid view and case overlay.
// Images live in assets/img (full) and assets/thumb (grid); names without extension.
window.CASE_BASE = 'https://masdemenoscopia.adrirodrigom12.es/proyectos/';

window.PROJECTS = [
  { slug: 'masdemenos', title: 'MASDEMENOS', cat: 'Estrategia · Identidad · Caso 00', sub: 'La marca propia',
    desc: 'La marca propia como primer territorio para decidir qué suma y qué resta. Estrategia, identidad y activación desde Tenerife.',
    cover: ['msd-1', 1800, 1013], preview: { video: 'universo-v2' },
    gallery: ['msd-1', 'msd-3', 'msd-4', 'msd-2', 'retrato'] },

  { slug: 'carnaval-tenerife-2027', title: 'Carnaval 2027', cat: 'Identidad visual para eventos', sub: 'Roma Eterna · Propuesta finalista',
    desc: 'Un busto clásico con nariz roja, un Coliseo convertido en escenario y un pedestal volcánico reúnen Roma y Tenerife en una imagen.',
    cover: ['carnaval-1', 1800, 1050], preview: { img: 'carnaval-2' },
    gallery: ['carnaval-1', 'carnaval-2', 'carnaval-3', 'carnaval-4', 'carnaval-5'] },

  { slug: 'agromet', title: 'Agromet', cat: 'Campaña · Publicidad exterior', sub: 'De la tierra a tu corazón',
    desc: 'Una campaña para los agromercados de Tenerife. La fotografía del trabajo en el campo y una trama de signos se combinan en vallas, carteles y soportes urbanos.',
    cover: ['agromet-1', 1800, 1013], preview: { img: 'agromet-3' },
    gallery: ['agromet-1', 'agromet-2', 'agromet-3'] },

  { slug: 'festival-emec', title: 'Festival EMEC', cat: 'Identidad cultural · Cartelería', sub: 'Castillo de San José · Lanzarote',
    desc: 'Un sistema gráfico para un festival en el Castillo de San José. Formas modulares, recortes y una paleta de rojos y ocres conectan la imagen principal con la programación.',
    cover: ['emec-1', 1800, 1009], preview: { img: 'emec-4' },
    gallery: ['emec-1', 'emec-2', 'emec-3', 'emec-4'] },

  { slug: 'sphere', title: 'Sphere', cat: 'Cartelería · Exploración 3D', sub: 'Forma, textura y color',
    desc: 'La esfera como punto de partida. Una serie de carteles que combina volúmenes, texturas y tipografía para explorar tensiones entre materia y color.',
    cover: ['sphere-1', 1125, 1800], preview: { img: 'sphere-3' },
    gallery: ['sphere-1', 'sphere-2', 'sphere-3', 'sphere-4', 'sphere-5'] },

  { slug: 'mojo', title: 'MOJO', cat: 'Diseño editorial', sub: 'Baobab Suites',
    desc: 'Una revista para mirar las islas desde la cultura, el territorio y la experiencia. Fotografía, ilustración y composición editorial con carácter propio.',
    cover: ['mojo-1', 1800, 1285], preview: { img: 'mojo-2' },
    gallery: ['mojo-1', 'mojo-2', 'mojo-3', 'mojo-4'] },

  { slug: 'kronjop', title: 'Kronjop', cat: 'Identidad visual', sub: 'Sistema gráfico',
    desc: 'Un símbolo geométrico, fotografía en blanco y negro y titulares directos. Fondos claros y oscuros llevan el mismo lenguaje a carteles y piezas de campaña.',
    cover: ['kronjop-1', 1800, 1011], preview: { img: 'kronjop-5' },
    gallery: ['kronjop-1', 'kronjop-2', 'kronjop-3', 'kronjop-4', 'kronjop-5'] },

  { slug: 'exotic', title: 'EXOTIC', cat: 'Diseño en movimiento', sub: 'Reel de presentación',
    desc: 'Trazos blancos se componen y se deshacen sobre planos de luz naranja y verde hasta revelar el nombre EXOTIC.',
    cover: ['exotic-poster', 720, 1280], preview: { video: 'exotic' },
    gallery: [{ video: 'exotic' }] },

  { slug: 'solart', title: 'SOLART', cat: 'Identidad visual para eventos', sub: 'Festival · Camouflage Edition',
    desc: 'Texturas de paisaje, imágenes fragmentadas y una paleta de amarillos y verdes apagados, desde la imagen principal hasta los carteles de programación.',
    cover: ['solart-1', 1800, 1008], preview: { img: 'solart-4' },
    gallery: ['solart-1', 'solart-2', 'solart-3', 'solart-4'] },

  { slug: 'altum', title: 'ALTUM', cat: 'Campaña · Publicidad exterior', sub: 'El cuidado que te mereces',
    desc: 'Una campaña sobre el cuidado y la prevención. Fotografía, planos geométricos y tipografía sostienen el mensaje en vallas, marquesinas y carteles.',
    cover: ['altum-1', 1800, 1013], preview: { img: 'altum-2' },
    gallery: ['altum-1', 'altum-2', 'altum-3'] },

  { slug: 'la-laguna-geometrica', title: 'La Laguna', cat: 'Cartelería · Exploración visual', sub: 'Paisaje urbano',
    desc: 'Fragmentos arquitectónicos, planos de color y líneas geométricas construyen un cartel en el que la ciudad se reconoce por sus formas.',
    cover: ['laguna-1', 1200, 1800], preview: null,
    gallery: ['laguna-1'] },

  { slug: 'dreamplace', title: 'Dreams', cat: 'Diseño editorial', sub: 'Dreamplace · Lanzarote',
    desc: 'Una publicación que reúne espacios, experiencias e historias. Imágenes amplias y una composición pausada dejan que cada lugar encuentre su espacio.',
    cover: ['dreams-1', 1800, 1183], preview: { img: 'dreams-4' },
    gallery: ['dreams-1', 'dreams-2', 'dreams-3', 'dreams-4', 'dreams-5', 'dreams-6'] },

  { slug: 'monsters-3d', title: 'Monsters', cat: 'Personajes · Exploración 3D', sub: 'Toys',
    desc: 'Una familia de personajes en 3D: volúmenes suaves, materiales táctiles y fondos de color plano.',
    cover: ['toys-1', 1280, 800], preview: { img: 'toys-5' },
    gallery: ['toys-1', 'toys-2', 'toys-3', 'toys-4', 'toys-5', 'toys-6'], noLink: true },

  { slug: 'turismo-de-canarias', title: 'Turismo de Canarias', cat: 'Diseño editorial · Información', sub: 'Plan estratégico',
    desc: 'El diseño editorial al servicio de la información. Texto, fotografía y gráficos para recorrer el territorio y leer sus datos con claridad.',
    cover: ['turismo-1', 1800, 1183], preview: { img: 'turismo-3' },
    gallery: ['turismo-1', 'turismo-2', 'turismo-3', 'turismo-4'] },

  { slug: 'concept-art', title: 'Concept Art', cat: 'Dirección de arte · Imagen generativa', sub: 'Concept art & movimiento',
    desc: 'Geometría, materia y elementos naturales se transforman en composiciones inesperadas. La imagen generativa y el movimiento amplían cada idea.',
    cover: ['concept-1', 1009, 1800], preview: { video: 'concept-v1' },
    gallery: ['concept-1', 'concept-2', 'concept-3', 'concept-4', 'universo-1', 'universo-2', 'universo-3', { video: 'universo-v1' }] },

  { slug: 'agricultura-canarias', title: 'Agricultura', cat: 'Cartelería institucional', sub: 'Gobierno de Canarias',
    desc: 'Carteles de formación del Área de Agricultura. La fotografía de cada tema se combina con una estructura común para identificar el curso y sus datos prácticos.',
    cover: ['agricultura-1', 1800, 1080], preview: null,
    gallery: ['agricultura-1'] }
];
