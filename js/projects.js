// Project data: single source for the editorial view, grid view and case overlay.
// noLink hides "Ver caso completo" on projects without a page on masdemenoscopia.adrirodrigom12.es.
// Images live in assets/img (full) and assets/thumb (grid); names without extension.
window.CASE_BASE = 'https://masdemenoscopia.adrirodrigom12.es/proyectos/';

window.PROJECTS = [
  { slug: 'agromet', title: 'Agromet', cat: 'Campaña · Publicidad exterior', sub: 'De la tierra a tu corazón',
    desc: 'Una campaña para los agromercados de Tenerife. La fotografía del trabajo en el campo y una trama de signos se combinan en vallas, carteles y soportes urbanos.',
    cover: ['agromet-carteles', 1800, 1013], preview: { img: 'agromet-soportes' },
    gallery: ['agromet-carteles', 'agromet-valla', 'agromet-soportes'] },

  { slug: 'carnaval-tenerife-2027', title: 'Carnaval de Santa Cruz de Tenerife 2027', cat: 'Identidad visual para eventos', sub: 'Roma Eterna · Propuesta finalista',
    desc: 'Un busto clásico con nariz roja, un Coliseo convertido en escenario y un pedestal volcánico reúnen Roma y Tenerife en una imagen.',
    cover: ['carnaval-escenario', 1800, 1050], preview: { img: 'carnaval-cartel' },
    gallery: ['carnaval-cartel', 'carnaval-web', 'carnaval-marquesina', 'carnaval-flyer', 'carnaval-escenario', 'carnaval-camisetas'] },

  { slug: 'festival-emec', title: 'Festival EMEC', cat: 'Identidad cultural · Cartelería', sub: 'Castillo de San José · Lanzarote',
    desc: 'Un sistema gráfico para un festival en el Castillo de San José. Formas modulares, recortes y una paleta de rojos y ocres conectan la imagen principal con la programación.',
    cover: ['festival-emec-02', 1800, 1009], preview: { img: 'festival-emec-03' },
    gallery: ['festival-emec-02', 'festival-emec-01', 'festival-emec-03', 'festival-emec-04'] },

  { slug: 'nossa', title: 'NOSSA', cat: 'Identidad visual', sub: 'Odontología & salud integrativa', noLink: true,
    desc: 'Una identidad editorial y serena que parte de la idea de vínculo. Las dos eses enlazadas del nombre, el verde profundo y el gris mineral dan continuidad a vallas, carteles y papelería.',
    cover: ['nossa-valla', 1800, 1012], preview: { img: 'nossa-tarjeta' },
    gallery: ['nossa-valla', 'nossa-carteles', 'nossa-tarjeta', 'nossa-logo', 'nossa-cuadro', 'nossa-totebag', 'nossa-cartel'] },

  { slug: 'mojo', title: 'MOJO', cat: 'Diseño editorial', sub: 'Baobab Suites',
    desc: 'Una revista para mirar las islas desde la cultura, el territorio y la experiencia. Fotografía, ilustración y composición editorial con carácter propio.',
    cover: ['mojo-01', 1800, 1285], preview: { img: 'mojo-03' },
    gallery: ['mojo-01', 'mojo-03', 'mojo-02'] },

  { slug: 'la-laguna-geometrica', title: 'La Laguna geométrica', cat: 'Cartelería · Exploración visual', sub: 'Paisaje urbano',
    desc: 'Fragmentos arquitectónicos, planos de color y líneas geométricas construyen un cartel en el que la ciudad se reconoce por sus formas.',
    cover: ['la-laguna-geometrica', 1200, 1800], preview: null,
    gallery: ['la-laguna-geometrica'] },

  { slug: 'maarlab', title: 'MaarLab', cat: 'Identidad visual · Redes sociales', sub: 'Rethinking Tourism', noLink: true,
    desc: 'Identidad para un operador de venta directa especializado en experiencias turísticas. Un logotipo de trazo geométrico, degradados del amarillo al cian y una fotografía luminosa llevan la marca de la tecnología al viaje.',
    cover: ['maarlab-cover', 1800, 1012], preview: { video: 'maarlab-destacado' },
    gallery: ['maarlab-cover', { video: 'maarlab-reel' }, 'maarlab-id-01', 'maarlab-id-02', 'maarlab-id-03', 'maarlab-id-04', 'maarlab-feed',
      'maarlab-02', 'maarlab-04', 'maarlab-id-05'] },

  { slug: 'papagayo', title: 'Papagayo', cat: 'Cartelería · Diseño en movimiento', sub: 'Papagayo Tenerife', noLink: true,
    desc: 'Una imagen propia para cada fiesta: máscaras de selva y maquinaria en Kokom, serpientes en Follow, fruta cromada en Hijadefruta, dunas de luz en Freak & Chic, planetas en Essence y formas de neón en Piknik.',
    cover: ['papagayo-kokom-01', 1800, 1012], preview: { video: 'papagayo-la-loka' },
    gallery: ['papagayo-kokom-01', { video: 'papagayo-la-loka' }, 'papagayo-follow-01', 'papagayo-essence-carteles', 'papagayo-essence-02',
      'papagayo-freak-chic-01', 'papagayo-freak-chic-02', 'papagayo-hijadefruta-01', 'papagayo-hijadefruta-02', 'papagayo-piknik-carteles',
      'papagayo-piknik-02', 'papagayo-piknik-01', 'papagayo-follow-02', 'papagayo-kokom-02'] },

  { slug: 'dreamplace', title: 'Dreams', cat: 'Diseño editorial', sub: 'Dreamplace · Lanzarote',
    desc: 'Una publicación que reúne espacios, experiencias e historias. Imágenes amplias y una composición pausada dejan que cada lugar encuentre su espacio.',
    cover: ['dreams-01', 1800, 1183], preview: { img: 'dreams-03' },
    gallery: ['dreams-01', 'dreams-02', 'dreams-03'] },

  { slug: 'agricultura-canarias', title: 'Carteles del Área de Agricultura', cat: 'Cartelería institucional', sub: 'Gobierno de Canarias',
    desc: 'Carteles de formación del Área de Agricultura. La fotografía de cada tema se combina con una estructura común para identificar el curso y sus datos prácticos.',
    cover: ['agricultura-cursos', 1800, 1080], preview: null,
    gallery: ['agricultura-cursos'] },

  { slug: 'the-xow', title: 'The Xow', cat: 'Ilustración · Diseño en movimiento', sub: 'By Alex Xela', noLink: true,
    desc: 'Un corazón que mira desde un televisor, altavoces, caballitos de mar y un faro. Grabado antiguo, fotografía y geometría en rojo forman un collage que en vídeo se monta pieza a pieza y se adapta a cada invitado.',
    cover: ['the-xow-01', 1800, 1012], preview: { video: 'the-xow-cabecera' },
    gallery: ['the-xow-01', { video: 'the-xow-cabecera' }, { video: 'the-xow-invitado' }, 'the-xow-02'] },

  { slug: 'exotic', title: 'EXOTIC', cat: 'Diseño en movimiento', sub: 'Reel de presentación',
    desc: 'Trazos blancos se componen y se deshacen sobre planos de luz naranja y verde hasta revelar el nombre EXOTIC.',
    cover: ['exotic', 607, 1080], preview: { video: 'exotic' },
    gallery: [{ video: 'exotic' }] },

  { slug: 'turismo-de-canarias', title: 'Turismo de Canarias', cat: 'Diseño editorial · Información', sub: 'Plan estratégico',
    desc: 'El diseño editorial al servicio de la información. Texto, fotografía y gráficos para recorrer el territorio y leer sus datos con claridad.',
    cover: ['canarias-01', 1800, 1183], preview: { img: 'canarias-03' },
    gallery: ['canarias-01', 'canarias-02', 'canarias-03'] },

  { slug: 'altum', title: 'ALTUM', cat: 'Campaña · Publicidad exterior', sub: 'El cuidado que te mereces',
    desc: 'Una campaña sobre el cuidado y la prevención. Fotografía, planos geométricos y tipografía sostienen el mensaje en vallas, marquesinas y carteles.',
    cover: ['altum-valla', 1800, 1013], preview: { img: 'altum-marquesina' },
    gallery: ['altum-valla', 'altum-marquesina', 'altum-carteles'] },

  { slug: 'solart', title: 'SOLART', cat: 'Identidad visual para eventos', sub: 'Festival · Camouflage Edition',
    desc: 'Texturas de paisaje, imágenes fragmentadas y una paleta de amarillos y verdes apagados, desde la imagen principal hasta los carteles de programación.',
    cover: ['solart-01', 1800, 1008], preview: { img: 'solart-04' },
    gallery: ['solart-01', 'solart-03', 'solart-04', 'solart-02'] },

  { slug: 'sphere', title: 'Sphere', cat: 'Cartelería · Exploración 3D', sub: 'Forma, textura y color',
    desc: 'La esfera como punto de partida. Una serie de carteles que combina volúmenes, texturas y tipografía para explorar tensiones entre materia y color.',
    cover: ['sphere-01', 1125, 1800], preview: { img: 'sphere-03' },
    gallery: ['sphere-01', 'sphere-02', 'sphere-03'] },

  { slug: 'kronjop', title: 'Kronjop', cat: 'Identidad visual', sub: 'Sistema gráfico',
    desc: 'Un símbolo geométrico, fotografía en blanco y negro y titulares directos. Fondos claros y oscuros llevan el mismo lenguaje a carteles y piezas de campaña.',
    cover: ['kronjop-02', 1800, 1012], preview: { img: 'kronjop-05' },
    gallery: ['kronjop-02', 'kronjop-01', 'kronjop-03', 'kronjop-04', 'kronjop-05'] }
];
