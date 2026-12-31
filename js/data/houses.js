window.UKHouses = window.UKHouses || {};

window.UKHouses.FINISHES = {
  facade: [
    { id: 'red-brick', label: 'Heritage Red Brick', swatch: '#8a4432', base: '#837b70', palette: ['#83402f', '#8d4936', '#743628', '#96533d', '#633a31', '#7c3b2b', '#9c6046', '#874533'] },
    { id: 'buff-brick', label: 'London Buff Brick', swatch: '#bfa57a', base: '#a69880', palette: ['#c5ab7d', '#b89b6e', '#cfb78c', '#a88c60', '#c2a676', '#9d835c'] },
    { id: 'cotswold-stone', label: 'Cotswold Limestone', swatch: '#cbb78b', base: '#9e9278', palette: ['#d4c298', '#c6b385', '#deceaa', '#b8a478', '#cbb88c', '#bfae82'] },
    { id: 'cream-render', label: 'Warm Cream Render', swatch: '#e5dfd1', base: '#d9d2c3', palette: ['#e6e0d2', '#ded7c7', '#ebe5d8', '#d5cdbd'] }
  ],
  door: [
    { id: 'sage', label: 'Heritage Sage', hex: 0x829783, css: '#829783' },
    { id: 'anthracite', label: 'Anthracite Slate', hex: 0x282d33, css: '#282d33' },
    { id: 'natural-oak', label: 'Natural Oak', hex: 0xa27445, css: '#a27445' },
    { id: 'navy', label: 'Oxford Navy', hex: 0x26394f, css: '#26394f' }
  ],
  cabinet: [
    { id: 'sage-shaker', label: 'Sage Shaker', hex: 0x52655c, css: '#52655c' },
    { id: 'ivory-shaker', label: 'Chalk Ivory', hex: 0xefede6, css: '#efede6' },
    { id: 'navy-shaker', label: 'Midnight Navy', hex: 0x233447, css: '#233447' },
    { id: 'cashmere', label: 'Warm Cashmere', hex: 0xc2b6a6, css: '#c2b6a6' }
  ]
};

window.UKHouses.UPGRADES = [
  { id: 'ev-charger', name: '7kW Smart EV Wall Charger', category: 'Sustainability', price: 1150, desc: 'Tethered Type 2 charger mounted with dedicated RCBO circuit.', affects3D: 'evCharger' },
  { id: 'solar-pv', name: '4.2kW Solar PV + 5kWh Battery', category: 'Sustainability', price: 6850, desc: 'Flush-mounted monocrystalline roof panels with loft inverter.', affects3D: 'solarPanels' },
  { id: 'ufh', name: 'Wet Underfloor Heating (Ground)', category: 'Comfort', price: 3900, desc: 'Zoned thermostatic loops beneath engineered oak & porcelain.', affects3D: null },
  { id: 'bifold', name: 'Aluminium Bi-Fold Garden Doors', category: 'Glazing', price: 4200, desc: 'Powder-coated anthracite 4-panel folding doors with flush threshold.', affects3D: null },
  { id: 'wardrobes', name: 'Bespoke Fitted Wardrobes', category: 'Interior', price: 3100, desc: 'Floor-to-ceiling shaker joinery with soft-close internal drawers.', affects3D: null },
  { id: 'landscaping', name: 'Turf, Indian Sandstone Patio & Pergola', category: 'Exterior', price: 4600, desc: 'Full rear garden landscaping with outdoor lighting & timber pergola.', affects3D: null }
];

window.UKHouses.HOUSES = [
  {
    id: 'plots-5-6',
    plotBadge: 'Plots 5 & 6 · Default Model',
    title: 'The Meadowbrook Pair',
    subtitle: 'Traditional Semi-Detached Brick Homes',
    type: 'Semi-Detached',
    bedrooms: 3,
    bathrooms: 2.5,
    areaSqFt: 1248,
    areaSqM: 116,
    price: 545000,
    location: 'Meadowbrook Green, Woking, Surrey GU21',
    status: 'Available — Show Home Open',
    epc: 'A (92)',
    councilTax: 'Band E (Est.)',
    tenure: 'Freehold',
    completion: 'Q3 2026',
    parking: '2 Allocated Bays + EV Ready',
    brochureImage: 'assets/plots56-brochure.jpg',
    brochureCaption: 'Original Brochure Elevation & Ground / First Floor Map (Plots 5 & 6)',
    defaultFinishes: { facade: 'red-brick', door: 'sage', cabinet: 'sage-shaker', solarPanels: false, evCharger: false },
    summary: 'A symmetrical pair of traditional red-brick semi-detached family homes featuring projecting bay windows, arched recessed porches, slate pitched roofs and spacious open-plan kitchen/dining/living areas opening onto private rear patios.',
    buyerGuidance: [
      'Both Plot 5 (left) and Plot 6 (right) share an identical 1,248 sq ft handed layout with independent private side access.',
      'Ground floor study at the front can be specified pre-completion as a formal dining room, playroom or accessible ground-floor guest suite.',
      'Click "Walk inside" or pick any room below to step inside and check furniture proportions, daylight and sightlines.'
    ],
    quickPresets: [
      'Convert front Study into a Dining Snug with pocket doors',
      'Add extra double USB-C sockets to Kitchen island & Bed 1',
      'Specify Plot 5 (West-facing garden) with EV wallbox'
    ],
    plots: ['Plot 5 (Left Handed)', 'Plot 6 (Right Handed)'],
    floors: [
      {
        name: 'Ground Floor',
        rooms: [
          { name: 'Kitchen / Dining / Living', dimsMetric: '5896 × 5624 mm', dimsImp: "19'4\" × 18'6\"", roomIndex: 1 },
          { name: 'Living Room Zone', dimsMetric: '5624 × 3841 mm', dimsImp: "18'6\" × 12'7\"", roomIndex: 1 },
          { name: 'Study', dimsMetric: '3375 × 2400 mm', dimsImp: "11'1\" × 7'11\"", roomIndex: 2 },
          { name: 'Entrance Hall & WC', dimsMetric: '4100 × 1200 mm', dimsImp: "13'5\" × 3'11\"", roomIndex: 0 }
        ]
      },
      {
        name: 'First Floor',
        rooms: [
          { name: 'Bedroom 1 (Master)', dimsMetric: '3250 × 3229 mm', dimsImp: "10'8\" × 10'7\"", roomIndex: 5 },
          { name: 'En-suite Shower Room', dimsMetric: '2100 × 1650 mm', dimsImp: "6'11\" × 5'5\"", roomIndex: 6 },
          { name: 'Bedroom 2', dimsMetric: '3831 × 3200 mm', dimsImp: "12'7\" × 10'6\"", roomIndex: 8 },
          { name: 'Bedroom 3', dimsMetric: '3831 × 2329 mm', dimsImp: "12'7\" × 7'8\"", roomIndex: 9 },
          { name: 'Family Bathroom', dimsMetric: '2150 × 1950 mm', dimsImp: "7'1\" × 6'5\"", roomIndex: 7 }
        ]
      }
    ],
    rooms3D: [
      ['Plot 5: Hall', -1, 1.8, 3.8, 0, 0],
      ['Plot 5: Kitchen & Living', -1, 2.2, 0.1, 0, 0.35],
      ['Plot 5: Study', -1, 2.8, 3.3, 0, 1.9],
      ['Plot 5: WC', -1, 3.3, 1.7, 0, 1.57],
      ['Plot 5: Landing', -1, 2.4, 0, 1, 0],
      ['Plot 5: Bedroom 1', -1, 2.9, -1.7, 1, -0.6],
      ['Plot 5: En-suite', -1, 4.0, -3.1, 1, 1.0],
      ['Plot 5: Bathroom', -1, 3.9, -0.8, 1, 1.2],
      ['Plot 5: Bedroom 2', -1, 3.0, 1.9, 1, 2.3],
      ['Plot 5: Bedroom 3', -1, 1.8, 3.1, 1, 3.6],
      ['Plot 6: Hall', 1, 1.8, 3.8, 0, 0],
      ['Plot 6: Kitchen & Living', 1, 2.2, 0.1, 0, 0.35],
      ['Plot 6: Study', 1, 2.8, 3.3, 0, 1.9],
      ['Plot 6: WC', 1, 3.3, 1.7, 0, 1.57],
      ['Plot 6: Landing', 1, 2.4, 0, 1, 0],
      ['Plot 6: Bedroom 1', 1, 2.9, -1.7, 1, -0.6],
      ['Plot 6: En-suite', 1, 4.0, -3.1, 1, 1.0],
      ['Plot 6: Bathroom', 1, 3.9, -0.8, 1, 1.2],
      ['Plot 6: Bedroom 2', 1, 3.0, 1.9, 1, 2.3],
      ['Plot 6: Bedroom 3', 1, 1.8, 3.1, 1, 3.6]
    ]
  },
  {
    id: 'plot-1-oakridge',
    plotBadge: 'Plot 1 · 5-Bed Detached',
    title: 'The Oakridge Detached',
    subtitle: 'Red Brick 5-Bed Family House with Double Garage & Sun Room',
    type: 'Detached',
    bedrooms: 5,
    bathrooms: 3.5,
    areaSqFt: 1920,
    areaSqM: 178,
    price: 765000,
    location: 'Meadowbrook Green, Woking, Surrey GU21',
    status: 'Available — Customisable Pre-Completion',
    epc: 'A (93)',
    councilTax: 'Band F (Est.)',
    tenure: 'Freehold',
    completion: 'Q4 2026',
    parking: 'Integral Double Garage + Wide Paved Drive',
    brochureImage: 'assets/model2-brochure.jpg',
    brochureCaption: 'Original Exterior Photo & Ground / First Floor Plan (5-Bed Detached)',
    defaultFinishes: { facade: 'red-brick', door: 'anthracite', cabinet: 'ivory-shaker', solarPanels: false, evCharger: true },
    summary: 'A substantial two-storey British red-brick detached residence with terracotta tiled roof, ground & first-floor projecting bay windows, wide integral double garage, rear Sun Room, separate Family Room, Living Room, and five first-floor bedrooms with twin en-suites.',
    buyerGuidance: [
      'First floor spans approx. 80.4 sq m (865 sq ft) with twin front-bay bedrooms each enjoying private en-suite shower rooms.',
      'Ground floor provides separate Living Room, Family Room, rear Sun Room and direct internal doorway into the integral double garage.',
      'Use "Walk inside" or click any room below to inspect the ground-floor flow and upstairs landing.'
    ],
    quickPresets: [
      'Add electric insulated sectional roller door with smart app control',
      'Open kitchen wall to create open-plan Kitchen / Sun Room diner',
      'Specify anthracite EV charger on paved driveway flank wall'
    ],
    plots: ['Plot 1 (South-Facing Front Drive)'],
    floors: [
      {
        name: 'Ground Floor',
        rooms: [
          { name: 'Kitchen & Breakfast Room', dimsMetric: '4500 × 3700 mm', dimsImp: "14'9\" × 12'2\"", roomIndex: 3 },
          { name: 'Living Room (Front Bay)', dimsMetric: '4500 × 3600 mm', dimsImp: "14'9\" × 11'10\"", roomIndex: 1 },
          { name: 'Family Room', dimsMetric: '3600 × 3500 mm', dimsImp: "11'10\" × 11'6\"", roomIndex: 2 },
          { name: 'Sun Room', dimsMetric: '3000 × 2800 mm', dimsImp: "9'10\" × 9'2\"", roomIndex: 4 },
          { name: 'Integral Double Garage', dimsMetric: '5400 × 4500 mm', dimsImp: "17'9\" × 14'9\"", roomIndex: 5 }
        ]
      },
      {
        name: 'First Floor (80.4 sq m / 865 sq ft)',
        rooms: [
          { name: 'Master Bedroom & En-suite', dimsMetric: '4600 × 3700 mm', dimsImp: "15'1\" × 12'2\"", roomIndex: 7 },
          { name: 'Bedroom 2 (Front Bay & En-suite)', dimsMetric: '4500 × 3600 mm', dimsImp: "14'9\" × 11'10\"", roomIndex: 8 },
          { name: 'Bedroom 3 (Rear Left)', dimsMetric: '3600 × 3400 mm', dimsImp: "11'10\" × 11'2\"", roomIndex: 9 },
          { name: 'Bedroom 4 (Rear Center)', dimsMetric: '2800 × 2400 mm', dimsImp: "9'2\" × 7'10\"", roomIndex: 10 },
          { name: 'Bedroom 5 (Rear Right)', dimsMetric: '2800 × 2500 mm', dimsImp: "9'2\" × 8'2\"", roomIndex: 11 },
          { name: 'Family Bathroom', dimsMetric: '2400 × 2100 mm', dimsImp: "7'10\" × 6'11\"", roomIndex: 12 }
        ]
      }
    ],
    rooms3D: [
      ['Entrance Hall & WC', 1, -0.45, 2.2, 0, 0],
      ['Living Room (Front Bay)', 1, -3.5, 1.5, 0, -0.5],
      ['Family Room', 1, -3.5, -2.2, 0, -0.2],
      ['Kitchen & Dining', 1, 3.1, -1.9, 0, 0.3],
      ['Sun Room', 1, -0.45, -3.6, 0, 0],
      ['Integral Garage', 1, 3.1, 1.7, 0, 3.14],
      ['First Floor Landing', 1, 0.4, 0.3, 1, 0],
      ['Master Bedroom', 1, 3.6, 1.6, 1, 2.4],
      ['Bedroom 2 (En-suite)', 1, -3.6, 1.6, 1, -2.4],
      ['Bedroom 3', 1, -3.6, -2.3, 1, -0.3],
      ['Bedroom 4', 1, -0.65, -2.5, 1, 0.2],
      ['Bedroom 5', 1, 4.1, -2.5, 1, 0.5],
      ['Family Bathroom', 1, 1.8, -2.3, 1, 0]
    ]
  },
  {
    id: 'plot-2-cotswold',
    plotBadge: 'Plot 2 · Cotswold Manor',
    title: 'The Cotswold Manor',
    subtitle: 'Stone & Cream Render Country Home with Sun Room & Void Hall',
    type: 'Country Stone',
    bedrooms: 4,
    bathrooms: 3.5,
    areaSqFt: 2140,
    areaSqM: 199,
    price: 860000,
    location: 'Meadowbrook Green, Woking, Surrey GU21',
    status: 'Available — Bespoke Country Spec',
    epc: 'A (94)',
    councilTax: 'Band G (Est.)',
    tenure: 'Freehold',
    completion: 'Q1 2027',
    parking: 'Gravel Courtyard Drive (4 Vehicles)',
    brochureImage: 'assets/model3-brochure.jpg',
    brochureCaption: 'Original Country Facade & Ground / First Floor Architectural Plan',
    defaultFinishes: { facade: 'cotswold-stone', door: 'natural-oak', cabinet: 'sage-shaker', solarPanels: false, evCharger: true },
    summary: 'An architect-designed British country home pairing a honey Cotswold-limestone projecting gable with warm cream render, sage-green timber casement windows, a stone-pillared oak entrance porch, single-storey vaulted Sun Room with roof lights, Utility wing, and a double-height galleried Hall Void.',
    buyerGuidance: [
      'Double-height Void above the Entrance Hall floods both ground and first-floor landings with natural daylight.',
      'Left single-storey Sun Room features twin roof lights and garden-facing glazing; right wing houses Utility & W.C.',
      'Principal bedroom suite spans full depth on the west wing with dedicated En-suite and Walk-in Wardrobe.'
    ],
    quickPresets: [
      'Add bespoke oak staircase balustrade overlooking Hall Void',
      'Include underfloor heating across Kitchen, Dining & Sun Room',
      'Specify Cotswold stone garden walling & lavender borders'
    ],
    plots: ['Plot 2 (Meadow Edge Country Plot)'],
    floors: [
      {
        name: 'Ground Floor',
        rooms: [
          { name: 'Kitchen (Island Hub)', dimsMetric: '5200 × 4100 mm', dimsImp: "17'1\" × 13'5\"", roomIndex: 3 },
          { name: 'Sitting Room', dimsMetric: '4300 × 4200 mm', dimsImp: "14'1\" × 13'9\"", roomIndex: 1 },
          { name: 'Dining Room', dimsMetric: '4200 × 4100 mm', dimsImp: "13'9\" × 13'5\"", roomIndex: 2 },
          { name: 'Sun Room (Skylit Wing)', dimsMetric: '4200 × 3700 mm', dimsImp: "13'9\" × 12'2\"", roomIndex: 4 },
          { name: 'Study', dimsMetric: '3350 × 3200 mm', dimsImp: "11'0\" × 10'6\"", roomIndex: 5 },
          { name: 'Utility & W.C.', dimsMetric: '3600 × 2700 mm', dimsImp: "11'10\" × 8'10\"", roomIndex: 6 }
        ]
      },
      {
        name: 'First Floor',
        rooms: [
          { name: 'Master Bedroom (Rear West)', dimsMetric: '4300 × 4200 mm', dimsImp: "14'1\" × 13'9\"", roomIndex: 8 },
          { name: 'Walk-in Wardrobe & En-suite', dimsMetric: '4200 × 3300 mm', dimsImp: "13'9\" × 10'10\"", roomIndex: 9 },
          { name: 'Bedroom 2 (Rear East)', dimsMetric: '3400 × 3250 mm', dimsImp: "11'2\" × 10'8\"", roomIndex: 10 },
          { name: 'Bedroom 3 (Front East)', dimsMetric: '3400 × 3250 mm', dimsImp: "11'2\" × 10'8\"", roomIndex: 11 },
          { name: 'Galleried Landing & Bath', dimsMetric: '3600 × 2600 mm', dimsImp: "11'10\" × 8'6\"", roomIndex: 7 }
        ]
      }
    ],
    rooms3D: [
      ['Entrance Hall & Void', 1, 0.2, 2.2, 0, 0],
      ['Sitting Room', 1, -3.1, 2.0, 0, 2.7],
      ['Dining Room', 1, -3.1, -2.0, 0, 0.3],
      ['Kitchen & Island', 1, 1.5, -2.0, 0, -0.3],
      ['Sun Room Wing', 1, -6.4, -0.8, 0, -1.57],
      ['Front Study', 1, 3.3, 2.0, 0, -2.6],
      ['Utility & WC', 1, 5.8, -1.6, 0, 1.57],
      ['Galleried Landing', 1, 0.2, -0.4, 1, 3.14],
      ['Master Bedroom', 1, -3.1, -2.0, 1, 0.3],
      ['Walk-in Wardrobe & En-suite', 1, -3.1, 2.0, 1, 2.8],
      ['Bedroom 2', 1, 3.3, -2.0, 1, -0.4],
      ['Bedroom 3', 1, 3.3, 2.0, 1, -2.6]
    ]
  }
];
