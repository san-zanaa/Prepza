// CODATA 2018 values, NIST ArchiveASCII/allascii_2018.txt.
// The defining SI constants below are exact.
const h = 6.62607015e-34
const e = 1.602176634e-19
const k = 1.380649e-23
const NA = 6.02214076e23
const c0 = 299792458
const standardGravity = 9.80665
const atmosphere = 101325
const icePoint = 273.15

export const scientificConstants = [
  ["mp", "Proton mass", 1.67262192369e-27, "kg"],
  ["mn", "Neutron mass", 1.67492749804e-27, "kg"],
  ["me", "Electron mass", 9.1093837015e-31, "kg"],
  ["mμ", "Muon mass", 1.883531627e-28, "kg"],
  ["a0", "Bohr radius", 5.29177210903e-11, "m"],
  ["h", "Planck constant", h, "J·s"],
  ["μN", "Nuclear magneton", 5.0507837461e-27, "J/T"],
  ["μB", "Bohr magneton", 9.2740100783e-24, "J/T"],
  ["ħ", "Reduced Planck constant", h / (2 * Math.PI), "J·s"],
  ["α", "Fine-structure constant", 7.2973525693e-3, "1"],
  ["re", "Classical electron radius", 2.8179403262e-15, "m"],
  ["λc", "Electron Compton wavelength", 2.42631023867e-12, "m"],
  ["γp", "Proton gyromagnetic ratio", 2.6752218744e8, "s⁻¹·T⁻¹"],
  ["λcp", "Proton Compton wavelength", 1.32140985539e-15, "m"],
  ["λcn", "Neutron Compton wavelength", 1.31959090581e-15, "m"],
  ["R∞", "Rydberg constant", 10973731.56816, "m⁻¹"],
  ["u", "Atomic mass constant", 1.6605390666e-27, "kg"],
  ["μp", "Proton magnetic moment", 1.41060679736e-26, "J/T"],
  ["μe", "Electron magnetic moment", -9.2847647043e-24, "J/T"],
  ["μn", "Neutron magnetic moment", -9.6623651e-27, "J/T"],
  ["μμ", "Muon magnetic moment", -4.4904483e-26, "J/T"],
  ["F", "Faraday constant", NA * e, "C/mol"],
  ["e", "Elementary charge", e, "C"],
  ["NA", "Avogadro constant", NA, "mol⁻¹"],
  ["k", "Boltzmann constant", k, "J/K"],
  [
    "Vm",
    "Ideal gas molar volume (273.15 K, 1 atm)",
    (NA * k * icePoint) / atmosphere,
    "m³/mol",
  ],
  ["R", "Molar gas constant", NA * k, "J/(mol·K)"],
  ["c0", "Speed of light in vacuum", c0, "m/s"],
  ["c1", "First radiation constant", 2 * Math.PI * h * c0 ** 2, "W·m²"],
  ["c2", "Second radiation constant", (h * c0) / k, "m·K"],
  [
    "σ",
    "Stefan–Boltzmann constant",
    (2 * Math.PI ** 5 * k ** 4) / (15 * h ** 3 * c0 ** 2),
    "W/(m²·K⁴)",
  ],
  ["ε0", "Vacuum electric permittivity", 8.8541878128e-12, "F/m"],
  ["μ0", "Vacuum magnetic permeability", 1.25663706212e-6, "N/A²"],
  ["Φ0", "Magnetic flux quantum", h / (2 * e), "Wb"],
  ["g", "Standard acceleration of free fall", standardGravity, "m/s²"],
  ["G0", "Conductance quantum", (2 * e ** 2) / h, "S"],
  ["Z0", "Characteristic impedance of vacuum", 376.730313668, "Ω"],
  ["t", "Celsius zero point", icePoint, "K"],
  ["G", "Newtonian constant of gravitation", 6.6743e-11, "m³/(kg·s²)"],
  ["atm", "Standard atmosphere", atmosphere, "Pa"],
] as const

const inch = 0.0254
const foot = 12 * inch
const pound = 0.45359237
const poundForce = pound * standardGravity

// NIST SP 811 conventions: international foot, conventional mercury,
// mechanical horsepower, and the thermochemical calorie.
const unitPairs = [
  ["in", "cm", 2.54],
  ["ft", "m", 0.3048],
  ["yd", "m", 0.9144],
  ["mile", "km", 1.609344],
  ["n mile", "m", 1852],
  ["acre", "m²", 4046.8564224],
  ["gal(US)", "L", 231 * inch ** 3 * 1000],
  ["gal(UK)", "L", 4.54609],
  // IAU Resolution B2 (2012) and B1 (2015), expressed in kilometers.
  ["pc", "km", (648000 / Math.PI) * 149597870.7],
  ["km/h", "m/s", 5 / 18],
  ["oz", "g", (pound * 1000) / 16],
  ["lb", "kg", pound],
  ["atm", "Pa", atmosphere],
  ["mmHg", "Pa", (13595.1 * standardGravity) / 1000],
  ["hp", "kW", (550 * foot * poundForce) / 1000],
  ["kgf/cm²", "Pa", standardGravity * 10000],
  ["kgf·m", "J", standardGravity],
  ["lbf/in²", "kPa", poundForce / inch ** 2 / 1000],
  ["°F", "°C", 5 / 9, 32],
  ["J", "cal", 1 / 4.184],
] as const

export const conversions = unitPairs.flatMap(
  ([from, to, scale, offset = 0]) => [
    { from, to, convert: (value: number) => (value - offset) * scale },
    { from: to, to: from, convert: (value: number) => value / scale + offset },
  ]
)
