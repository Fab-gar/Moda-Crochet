export const products = [
  {
    id: 'p1',
    slug: 'tote-nube',
    name: 'Tote Nube',
    price: 48,
    category: 'Bolsos',
    tone: 'ph--sand',
    image: import.meta.env.BASE_URL + 'img/bolso-1.webp',
    stock: 6,
    featured: true,
    description:
      'Tote tejido a mano en algodón peinado, con asas resistentes y un punto que cae suave. Cabe lo justo para el día a día sin perder forma.',
    details: { material: 'Algodón peinado 100%', medidas: '38 × 36 cm', cuidado: 'Lavado a mano en frío' },
  },
  {
    id: 'p2',
    slug: 'cruzado-oliva',
    name: 'Cruzado Oliva',
    price: 39,
    category: 'Bolsos',
    tone: 'ph--sage',
    image: import.meta.env.BASE_URL + 'img/bolso-2.webp',
    stock: 4,
    featured: true,
    description:
      'Bolso cruzado de tirador regulable en tono oliva. Interior forrado con bolsillo interior para el móvil.',
    details: { material: 'Algodón y lino', medidas: '24 × 20 cm', cuidado: 'Limpiar con paño húmedo' },
  },
  {
    id: 'p3',
    slug: 'chaleco-crema',
    name: 'Chaleco Crema',
    price: 72,
    category: 'Prendas',
    tone: 'ph--sand',
    image: import.meta.env.BASE_URL + 'img/prenda-1.jpg',
    stock: 3,
    featured: true,
    description:
      'Chaleco de punto abierto, capa perfecta sobre camisas y vestidos. Se cierra con dos botones de madera natural.',
    details: { material: 'Lana merina extrafina', medidas: 'Tallas S – L', cuidado: 'Lavado a mano, secado en plano' },
  },
  {
    id: 'p4',
    slug: 'jersey-hoja',
    name: 'Jersey Hoja',
    price: 95,
    category: 'Prendas',
    tone: 'ph--sage',
    image: import.meta.env.BASE_URL + 'img/prenda-2.jpg',
    stock: 2,
    featured: true,
    description:
      'Jersey oversized con textura de hoja en el cuerpo y mangas ligeramente acampanadas. Pieza de temporada fría.',
    details: { material: 'Lana y alpaca', medidas: 'Tallas S – XL', cuidado: 'Lavado a mano en frío' },
  },
  {
    id: 'p5',
    slug: 'bufanda-rio',
    name: 'Bufanda Río',
    price: 32,
    category: 'Accesorios',
    tone: 'ph--blue',
    image: import.meta.env.BASE_URL + 'img/accesorio-1.jpg',
    stock: 8,
    featured: false,
    description:
      'Bufanda larga de punto suave con flecos trenzados a mano. Nuestro accesorio más versátil.',
    details: { material: 'Acrílico premium y lana', medidas: '180 × 22 cm', cuidado: 'Lavado a mano' },
  },
  {
    id: 'p6',
    slug: 'gorro-luna',
    name: 'Gorro Luna',
    price: 28,
    category: 'Accesorios',
    tone: 'ph--dark',
    image: import.meta.env.BASE_URL + 'img/accesorio-2.jpg',
    stock: 10,
    featured: false,
    description:
      'Gorro de media caña con ribete doble, abrigador sin pesar. Disponible en tonos neutros de la casa.',
    details: { material: 'Lana virgen', medidas: 'Talla única elástica', cuidado: 'Lavado a mano' },
  },
  {
    id: 'p7',
    slug: 'mantita-nido',
    name: 'Mantita Nido',
    price: 38,
    category: 'Hogar',
    tone: 'ph--sand',
    image: import.meta.env.BASE_URL + 'img/prenda-8.jpg',
    stock: 3,
    featured: false,
    description:
      'Mantita de bebé o decorativa con granos de trigo tejidos alrededor del borde. Un clásico de regalo.',
    details: { material: 'Algodón orgánico', medidas: '80 × 80 cm', cuidado: 'Lavadora suave' },
  },
  {
    id: 'p8',
    slug: 'clutch-mar',
    name: 'Clutch Mar',
    price: 42,
    category: 'Bolsos',
    tone: 'ph--blue',
    image: import.meta.env.BASE_URL + 'img/bolso-1.webp',
    stock: 5,
    featured: false,
    description:
      'Clutch rígido con cierre imantado y cadena desmontable para llevarla a mano o al hombro.',
    details: { material: 'Algodón reforzado', medidas: '26 × 16 cm', cuidado: 'Limpiar con paño seco' },
  },
  {
    id: 'p9',
    slug: 'top-onda',
    name: 'Top Onda',
    price: 54,
    category: 'Prendas',
    tone: 'ph--sage',
    image: import.meta.env.BASE_URL + 'img/prenda-3.jpg',
    stock: 4,
    featured: false,
    description:
      'Top de tirantes con ondas tejidas en relieve. Ideal para primavera y verano, sobre todo en tonos tierra.',
    details: { material: 'Algodón mercerizado', medidas: 'Tallas S – M', cuidado: 'Lavado a mano, secado en plano' },
  },
  {
    id: 'p10',
    slug: 'cojin-punto',
    name: 'Cojín Punto',
    price: 45,
    category: 'Hogar',
    tone: 'ph--blue',
    image: import.meta.env.BASE_URL + 'img/prenda-11.jpg',
    stock: 6,
    featured: false,
    description:
      'Funda de cojín con textura de puntos clásicos y cierre invisible. Relleno no incluido.',
    details: { material: 'Lana gruesa', medidas: '45 × 45 cm', cuidado: 'Lavado a mano' },
  },
  {
    id: 'p11',
    slug: 'faja-sol',
    name: 'Faja Sol',
    price: 36,
    category: 'Accesorios',
    tone: 'ph--sand',
    image: import.meta.env.BASE_URL + 'img/accesorio-1.jpg',
    stock: 7,
    featured: false,
    description:
      'Faja ancha de cintura con lazo, tejida en espiga. Sirve de cinturón o de detalle sobre abrigos.',
    details: { material: 'Lana y acrílico', medidas: 'Ajustable 70 – 100 cm', cuidado: 'Lavado a mano' },
  },
  {
    id: 'p12',
    slug: 'manta-alba',
    name: 'Manta Alba',
    price: 110,
    category: 'Hogar',
    tone: 'ph--sage',
    image: import.meta.env.BASE_URL + 'img/prenda-6.jpg',
    stock: 2,
    featured: false,
    description:
      'Manta de sofá en punto musgo con borde festoneado. La pieza más laboriosa de la colección de hogar.',
    details: { material: 'Algodón reciclado', medidas: '130 × 170 cm', cuidado: 'Lavado suave' },
  },
]

export const categories = ['Bolsos', 'Prendas', 'Accesorios', 'Hogar']

export const encargos = [
  {
    n: '01',
    title: 'Prendas a medida',
    text: 'Jerseys, chalecos y vestidos tejidos según tus medidas y el color que elijas de nuestra paleta.',
  },
  {
    n: '02',
    title: 'Bolsos personalizados',
    text: 'Diseñamos juntas el modelo, el tamaño y los detalles: forro, botones y tipo de asa.',
  },
  {
    n: '03',
    title: 'Regalos con historia',
    text: 'Piezas únicas para aniversarios u ocasiones especiales, con opción de incluir una nota escrita a mano.',
  },
  {
    n: '04',
    title: 'Colaboraciones',
    text: 'Series cortas para tiendas y marcas que buscan producto artesanal con identidad propia.',
  },
]

export const encargoProcess = [
  {
    step: 'Consulta',
    text: 'Nos cuentas la idea, el uso que le darás y tu presupuesto. Respondemos en 24 h.',
  },
  {
    step: 'Muestra de punto',
    text: 'Te enviamos fotos y una muestra física del punto y el color antes de empezar.',
  },
  {
    step: 'Elaboración',
    text: 'Tejemos a mano tu pieza y te avisamos del avance con fotos intermedias.',
  },
  {
    step: 'Entrega',
    text: 'Empaque de algodón reutilizable y envío a todo Uruguay en 3 – 7 días.',
  },
]
