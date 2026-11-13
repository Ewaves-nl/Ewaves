// RDW driving-licence rules for two-wheelers (https://www.rdw.nl/het-rijbewijs/over-het-rijbewijs/rijbewijscategorieen).
// Single source for licence ages and kW limits shown in site code.
export const RDW_LICENCES_URL = "https://www.rdw.nl/het-rijbewijs/over-het-rijbewijs/rijbewijscategorieen";

export const LICENCES = {
  AM: { minAge: 16 },
  A1: { minAge: 18, maxKw: 11, kwPerKgBelow: 0.1 },
  A2: { minAge: 20, maxKw: 35, kwPerKgMax: 0.2 },
  A: { minAge: 21, code80BelowAge: 24, a2YearsToSkipCode80: 2 },
} as const;

const nl = (n: number) => String(n).replace(".", ",");

export const AM_LINE = `Rijbewijs AM, minimumleeftijd ${LICENCES.AM.minAge} jaar`;
export const A1_LINE = `A1 vanaf ${LICENCES.A1.minAge} jaar: elektrische motor tot ${LICENCES.A1.maxKw} kW en minder dan ${nl(LICENCES.A1.kwPerKgBelow)} kW per kg`;
export const A2_LINE = `A2 vanaf ${LICENCES.A2.minAge} jaar: tot ${LICENCES.A2.maxKw} kW en max. ${nl(LICENCES.A2.kwPerKgMax)} kW per kg`;
export const A_LINE = `Rijbewijs A vanaf ${LICENCES.A.minAge} jaar; ben je jonger dan ${LICENCES.A.code80BelowAge} en heb je nog geen ${LICENCES.A.a2YearsToSkipCode80} jaar A2, dan krijg je eerst code 80 (alleen A1/A2-motoren)`;
