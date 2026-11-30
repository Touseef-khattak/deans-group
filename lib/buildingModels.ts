/* Massing models for the 3D building explorer ("Take hold of the building").
   Ported from Deans-development/src/components/sections/BuildingExplorer.tsx.
   Units are scene units (≈ px at scale 1); materials are painted in buildingTextures.ts. */

/** x/z = centre of footprint, w/d/h = size, m = wall material, y = base elevation, r = roof material */
export type Box = { x: number; z: number; w: number; d: number; h: number; m: string; y?: number; r?: string };
export type BuildingModel = { boxes: Box[]; /** zoom so small buildings fill the stage */ scale: number };

const B = (x: number, z: number, w: number, d: number, h: number, m: string, y = 0, r?: string): Box =>
  ({ x, z, w, d, h, m, y, r });

/* ---------- Deans Heights: peach blocks, terracotta cornice, green stair glazing ---------- */
const DH_H = 171; // ground + 8 floors @ 19
function dhBlock(x: number, z: number, w: number, d: number, glassAt = -0.22): Box[] {
  const top = DH_H + 8, cx = x - w / 2 + 12, cz = z + d / 2 - 12;
  return [
    B(x, z, w, d, DH_H, 'bld-dh'),
    B(x + w * glassAt, z + d / 2 + 2, 12, 4, DH_H + 6, 'bld-dh-glass'),      // glazed stair / lift shaft
    B(x, z, w + 6, d + 6, 8, 'bld-dh-trim', DH_H, 'bld-dh-roof'),           // terracotta cornice + solar roof
    B(cx, cz, 24, 24, 14, 'bld-dh', top, 'bld-dh-trim'),                    // corner tower cap
    B(cx, cz, 30, 30, 5, 'bld-dh-trim', top + 14, 'bld-dh-trim'),
    B(x + w * 0.22, z - d * 0.18, 26, 20, 14, 'bld-dh', top, 'bld-roof-concrete'), // lift machine room
  ];
}

/* ---------- Deans Complex: three cream towers with stacked balcony bays ---------- */
const DC_H = 176; // ground + 10 floors @ 16
function dcTower(x: number, z: number, w: number, d: number): Box[] {
  return [
    B(x, z, w, d, DC_H, 'bld-dc'),
    B(x - w * 0.27, z + d / 2 + 4, 24, 8, DC_H - 16, 'bld-dc-bay', 16),
    B(x + w * 0.27, z + d / 2 + 4, 24, 8, DC_H - 16, 'bld-dc-bay', 16),
    B(x - w / 2 - 4, z + d * 0.18, 8, 24, DC_H - 16, 'bld-dc-bay', 16),
    B(x + w / 2 + 4, z + d * 0.18, 8, 24, DC_H - 16, 'bld-dc-bay', 16),
    B(x, z, w + 4, d + 4, 6, 'bld-dc-trim', DC_H, 'bld-roof-concrete'),
    B(x, z - d * 0.2, 28, 22, 14, 'bld-dc', DC_H + 6, 'bld-roof-concrete'),
  ];
}

/* ---------- Deans Trade Centre: low mall, gold wave cladding, solar + chillers on roof ---------- */
const DTC_H = 92;
function dtcRoof(): Box[] {
  const out: Box[] = [];
  for (let i = 0; i < 5; i++) {   // solar canopies over the rooftop car park
    out.push(B(-88, -92 + i * 36, 196, 24, 3, 'bld-solar', DTC_H + 16, 'bld-solar'));
    out.push(B(-170, -92 + i * 36, 4, 4, 16, 'bld-dtc-white', DTC_H));
    out.push(B(-6, -92 + i * 36, 4, 4, 16, 'bld-dtc-white', DTC_H));
  }
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++)   // chiller units
    out.push(B(60 + j * 46, -86 + i * 40, 38, 28, 14, 'bld-hvac', DTC_H, 'bld-hvac-top'));
  return out;
}

/* ---------- Deans Apartments One: courtyard block, stone balconies, dark glass wing ---------- */
const AO_G = 22, AO_H = 102, AO_TOP = AO_G + AO_H;

export const BUILDING_MODELS: Record<string, BuildingModel> = {
  heights: { scale: 1.1, boxes: [
    ...dhBlock(-150, -18, 78, 70), ...dhBlock(-68, -30, 78, 70, 0.22), ...dhBlock(14, -18, 78, 70),
    ...dhBlock(96, -30, 78, 70, 0.22), ...dhBlock(172, 20, 70, 104, -0.2),
  ] },
  complex: { scale: 1.1, boxes: [
    ...dcTower(-114, -20, 96, 84), ...dcTower(0, -20, 96, 84), ...dcTower(114, -20, 96, 84),
    B(0, -20, 340, 80, 16, 'bld-dc-shop', 0, 'bld-roof-concrete'),          // shared podium
    B(0, 14, 58, 3, 9, 'bld-sign-gold', DC_H + 6),                          // "DEANS / COMPLEX" roof sign
    B(0, 14, 50, 3, 12, 'bld-sign-red', DC_H + 15),
    B(0, 88, 330, 36, 28, 'bld-dc-hall', 0, 'bld-roof-concrete'),           // arcaded banquet hall
  ] },
  'trade-centre': { scale: 1.15, boxes: [
    B(0, 0, 400, 240, DTC_H, 'bld-dtc', 0, 'bld-roof-concrete'),
    B(-138, 122, 116, 4, 62, 'bld-dtc-gold', 20), B(138, 122, 116, 4, 62, 'bld-dtc-gold', 20),
    B(-48, 122, 58, 4, 30, 'bld-dtc-louver', 42), B(48, 122, 58, 4, 30, 'bld-dtc-louver', 42),
    B(-80, 123, 12, 6, DTC_H + 8, 'bld-dtc-glass'), B(80, 123, 12, 6, DTC_H + 8, 'bld-dtc-glass'),
    B(0, 123, 34, 6, DTC_H + 4, 'bld-dtc-white'),
    B(202, 60, 4, 110, 62, 'bld-dtc-gold', 20),                              // side-elevation gold return
    B(40, 78, 150, 44, 24, 'bld-dtc-white', DTC_H, 'bld-roof-concrete'),    // rooftop pavilion
    ...dtcRoof(),
  ] },
  'apartments-one': { scale: 1.5, boxes: [
    B(0, 0, 210, 150, AO_G, 'bld-ao-shop', 0, 'bld-lawn'),
    B(0, 48.5, 210, 53, AO_H, 'bld-ao-white', AO_G, 'bld-roof-concrete'),
    B(0, -48.5, 210, 53, AO_H, 'bld-ao-white', AO_G, 'bld-roof-concrete'),
    B(-67.5, 0, 75, 44, AO_H, 'bld-ao-white', AO_G, 'bld-roof-concrete'),
    B(67.5, 0, 75, 44, AO_H, 'bld-ao-white', AO_G, 'bld-roof-concrete'),
    B(-97, 0, 22, 158, AO_H + 6, 'bld-ao-glass', AO_G - 2, 'bld-ao-frame'), // curtain-wall wing
    B(-38, 78, 30, 6, AO_H, 'bld-ao-stone', AO_G), B(22, 78, 30, 6, AO_H, 'bld-ao-stone', AO_G),
    B(80, 78, 30, 6, AO_H, 'bld-ao-stone', AO_G),
    B(108, -34, 6, 30, AO_H, 'bld-ao-stone', AO_G), B(108, 34, 6, 30, AO_H, 'bld-ao-stone', AO_G),
    B(10, 77, 194, 4, 8, 'bld-ao-frame', AO_TOP - 4, 'bld-ao-frame'),
    B(10, -77, 194, 4, 8, 'bld-ao-frame', AO_TOP - 4, 'bld-ao-frame'),
    B(107, 0, 4, 150, 8, 'bld-ao-frame', AO_TOP - 4, 'bld-ao-frame'),
    B(50, -48, 44, 32, 14, 'bld-ao-white', AO_TOP, 'bld-roof-concrete'),
    B(-40, 48, 60, 34, 3, 'bld-ao-frame', AO_TOP + 14, 'bld-ao-frame'),     // roof pergola
  ] },
  'medicine-center': { scale: 1.6, boxes: [
    B(0, -5, 220, 160, 92, 'bld-mc-white', 0, 'bld-roof-concrete'),
    B(0, 77, 220, 4, 34, 'bld-mc-shop'),
    B(0, 81, 226, 6, 12, 'bld-mc-sign', 32, 'bld-mc-sign'),
    B(0, 77, 150, 4, 48, 'bld-mc-wood', 44),
    B(-88, 78, 26, 6, 48, 'bld-mc-white', 44), B(88, 78, 26, 6, 48, 'bld-mc-white', 44),
    B(0, 76, 104, 3, 12, 'bld-mc-logo', 92),                                // parapet sign
    B(0, 94, 200, 22, 6, 'bld-mc-step', 0, 'bld-mc-step'),                  // front steps
    B(0, -34, 124, 76, 28, 'bld-mc-white', 92, 'bld-roof-concrete'),        // rooftop annexe
    B(-48, 5, 28, 4, 28, 'bld-ao-glass', 92),
    B(78, -56, 22, 22, 12, 'bld-hvac', 92, 'bld-hvac-top'),
  ] },
};
