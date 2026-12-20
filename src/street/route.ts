type V = [number, number, number];

export type Stop = {
  /** Name of the section on the page, see data-stop */
  id: string;
  /** Camera on arrival, and where it has drifted to when the section ends */
  pos: V;
  to?: V;
  look: V;
  lookTo?: V;
  /** 0 is sunset, 1 is night */
  night: number;
  /** Centre of the place. Wide screens keep it beside the panel, narrow ones in the middle. */
  mid: number;
  /** 1 when a panel covers the lower part of a narrow screen */
  cap: number;
  /** Where Marina stands */
  marina: V;
  /** Where Marina stands along the street on a narrow screen, if somewhere else */
  marinaNarrow?: number;
  greet?: boolean;
  lamp: { pos: V; color: number; power: number };
};

const PAVEMENT = 0.22;

/** The walk, from sunset to the stars. */
export const route: Stop[] = [
  {
    id: "top",
    pos: [-7.6, 7.8, 34.5],
    look: [12, 9.9, 0],
    night: 0,
    mid: 13,
    cap: 0,
    marina: [2.6, PAVEMENT, 6.1],
    marinaNarrow: 10.4,
    greet: true,
    lamp: { pos: [0, 3, 7], color: 0xffc27a, power: 0 },
  },
  {
    id: "n-negm-cartilla",
    pos: [-6.5, 3.8, 21.5],
    to: [-4.4, 3.7, 20.5],
    look: [-3.9, 2.6, 0],
    lookTo: [-3.6, 2.6, 0],
    night: 0.16,
    mid: 0,
    cap: 1,
    marina: [2.5, PAVEMENT, 6.1],
    greet: true,
    lamp: { pos: [0.5, 3.2, 7], color: 0xffc27a, power: 40 },
  },
  {
    id: "negmcinema",
    pos: [10.4, 4, 27],
    to: [13, 4.2, 26],
    look: [13, 4.4, 0],
    lookTo: [13.5, 4.4, 0],
    night: 0.66,
    mid: 18,
    cap: 1,
    marina: [20.6, PAVEMENT, 6.5],
    lamp: { pos: [18, 4, 8.4], color: 0xff9a6a, power: 90 },
  },
  {
    id: "kanban-dashboard",
    pos: [28.6, 5.6, 29],
    to: [31, 5.8, 28],
    look: [31, 5.8, 0],
    lookTo: [31.4, 5.8, 0],
    night: 0.95,
    mid: 36.5,
    cap: 1,
    marina: [41.4, PAVEMENT, 6.1],
    lamp: { pos: [36.5, 4, 8], color: 0xbcd0ff, power: 80 },
  },
  {
    id: "about",
    pos: [30.5, 18.6, 21],
    to: [32.2, 19.2, 20],
    look: [32.2, 19.6, 0],
    lookTo: [32.4, 19.8, 0],
    night: 1,
    mid: 36.5,
    cap: 1,
    marina: [43.2, PAVEMENT, 6.1],
    lamp: { pos: [36.5, 24, 5], color: 0xffe2b0, power: 50 },
  },
  {
    id: "stack",
    pos: [54.4, 2, 21],
    look: [56.4, 1.6, 0],
    night: 1,
    mid: 58,
    cap: 1,
    marina: [64.35, PAVEMENT, 1.6],
    lamp: { pos: [57, 2, 7], color: 0xffe0b0, power: 46 },
  },
  {
    id: "approach",
    pos: [53, 3.6, 22],
    to: [55, 3.8, 21.5],
    look: [54.6, 3.8, 0],
    lookTo: [55.2, 3.8, 0],
    night: 1,
    mid: 58,
    cap: 1,
    marina: [60.6, PAVEMENT, 6.1],
    lamp: { pos: [58, 3.4, 8.4], color: 0xffd09a, power: 70 },
  },
  {
    id: "experience",
    pos: [70.4, 3.8, 20.5],
    to: [72.6, 4, 20],
    look: [74.8, 3.6, 0],
    lookTo: [75.2, 3.6, 0],
    night: 1,
    mid: 77.4,
    cap: 1,
    marina: [78.6, PAVEMENT, 5.6],
    lamp: { pos: [77.4, 4, 7.6], color: 0xffd09a, power: 80 },
  },
  {
    id: "certificates",
    pos: [85.6, 4.8, 25.5],
    to: [88, 5, 24.5],
    look: [89, 5.2, 0],
    lookTo: [89.6, 5.2, 0],
    night: 1,
    mid: 94,
    cap: 1,
    marina: [98, PAVEMENT, 6.1],
    lamp: { pos: [94, 5, 9], color: 0xffe6c0, power: 95 },
  },
  {
    id: "contact",
    pos: [113.4, 6.4, 48],
    look: [116, 13.4, -10],
    night: 1,
    mid: 122,
    cap: 0,
    marina: [122, 2.9, 26],
    marinaNarrow: 117.6,
    greet: true,
    lamp: { pos: [120, 7, 33], color: 0xffd9a8, power: 95 },
  },
];
