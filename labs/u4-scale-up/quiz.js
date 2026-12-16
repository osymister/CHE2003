/* Question banks for this lab. Each attempt draws n questions from the bank (see mountQuiz in assets/che2003.js). */
CHE.mountQuiz({
"pre": {
"el": "#qpre",
"n": 8,
"bank": [
{
"q": "The power number is defined as",
"o": [
"W/(ρN³D⁵)",
"W/(ρN²D³)",
"W/(μN²D³)",
"W/(ρND²)"
],
"a": 0,
"w": "Equation (1), with N in rev/s and D the impeller diameter."
},
{
"q": "The impeller Reynolds number uses",
"o": [
"the tank diameter and tip speed",
"the impeller diameter D and velocity ND",
"the liquid height and ND",
"the baffle width"
],
"a": 1,
"w": "Re = ρND²/μ."
},
{
"q": "Two tanks are geometrically similar when",
"o": [
"they hold the same volume",
"they run at the same speed",
"every length ratio such as D/Dₜ and H/Dₜ is the same",
"they use the same liquid"
],
"a": 2,
"w": "Geometric similarity is the one criterion that can always be kept."
},
{
"q": "Scaling up at constant W/V in turbulent flow, the speed in the large tank is",
"o": [
"N<sub>B</sub> = N<sub>A</sub>(D<sub>A</sub>/D<sub>B</sub>)",
"N<sub>B</sub> = N<sub>A</sub>(D<sub>A</sub>/D<sub>B</sub>)²",
"N<sub>B</sub> = N<sub>A</sub>",
"N<sub>B</sub> = N<sub>A</sub>(D<sub>A</sub>/D<sub>B</sub>)<sup>2/3</sup>"
],
"a": 3,
"w": "W/V ∝ N³D² when Np is constant."
},
{
"q": "Keeping the tip speed πND constant on scale-up is chosen for",
"o": [
"shear-sensitive products, to keep the maximum shear the same",
"the shortest mixing time",
"dynamic similarity",
"the lowest capital cost"
],
"a": 0,
"w": "See the scale-up table."
},
{
"q": "In turbulent flow in a baffled tank, the power number",
"o": [
"is proportional to 1/Re",
"is constant",
"is proportional to Re",
"is zero"
],
"a": 1,
"w": "So W ∝ ρN³D⁵."
},
{
"q": "In the turbulent regime the mixing time θ<sub>95</sub>",
"o": [
"is independent of N",
"rises with N",
"varies as 1/N, since Nθ<sub>95</sub> is constant",
"depends only on the liquid density"
],
"a": 2,
"w": "Equation (3)."
},
{
"q": "The bearing friction torque Γ<sub>dry</sub> is measured so that",
"o": [
"the tank can be filled",
"the speed can be calibrated",
"the baffles can be removed",
"it can be subtracted from the measured torque before calculating W"
],
"a": 3,
"w": "W = 2πN(Γ − Γ<sub>dry</sub>), equation (2)."
},
{
"q": "Water (997 kg/m³, 0.89 mPa·s) in Tank A (D = 0.0667 m) at 400 rpm has an impeller Reynolds number of about",
"o": [
"33, laminar",
"3.3 × 10⁴, turbulent",
"330, transitional",
"3.3 × 10⁶, turbulent"
],
"a": 1,
"w": "Re = ρND²/μ = 997 × 6.67 × 0.0667²/0.00089 ≈ 3.3 × 10⁴."
},
{
"q": "In the standard geometry, the impeller in Tank B (D_t = 0.45 m) has a diameter of",
"o": [
"0.45 m",
"0.045 m",
"0.225 m",
"0.15 m"
],
"a": 3,
"w": "D = D_t/3 = 0.15 m."
},
{
"q": "At constant tip speed, with N_A = 400 rpm and D_B/D_A = 2.25, N_B is about",
"o": [
"400 rpm",
"178 rpm",
"79 rpm",
"233 rpm"
],
"a": 1,
"w": "N_B = N_A(D_A/D_B) = 400/2.25 ≈ 178 rpm."
},
{
"q": "In the standard tank geometry the liquid height H is",
"o": [
"D_t/3",
"twice D_t",
"equal to the tank diameter D_t",
"set by the impeller speed"
],
"a": 2,
"w": "H = D_t, D = D_t/3, C = D_t/3, baffles D_t/10."
},
{
"q": "The baffles in Tank B (D_t = 0.45 m) are",
"o": [
"150 mm wide",
"4.5 mm wide",
"45 mm wide",
"450 mm wide"
],
"a": 2,
"w": "Baffle width = D_t/10."
},
{
"q": "Two tanks are kinematically similar when",
"o": [
"only their length ratios are the same",
"velocity ratios at corresponding points are the same",
"they use the same liquid",
"they run at the same speed"
],
"a": 1,
"w": "Kinematic similarity is about velocities; dynamic similarity is about force ratios."
},
{
"q": "In turbulent flow with Np constant, the power per unit volume W/V is proportional to",
"o": [
"N²D³",
"ND",
"N³D²",
"N³D⁵"
],
"a": 2,
"w": "W ∝ N³D⁵ and V ∝ D³, so W/V ∝ N³D²."
},
{
"q": "Why is the friction check run with the tank empty?",
"o": [
"To warm the motor",
"To measure the bearing torque Γ_dry that must be subtracted",
"To find Np in air",
"To calibrate the conductivity probe"
],
"a": 1,
"w": "Equation (2): W = 2πN(Γ − Γ_dry)."
}
]
},
"post": {
"el": "#qpost",
"n": 6,
"bank": [
{
"q": "Tank A runs at N<sub>A</sub> = 400 rpm with D<sub>B</sub>/D<sub>A</sub> = 2.25. For constant W/V, N<sub>B</sub> is about",
"o": [
"178 rpm",
"233 rpm",
"79 rpm",
"400 rpm"
],
"a": 1,
"w": "400 × 2.25<sup>−2/3</sup> = 400 × 0.582 ≈ 233 rpm."
},
{
"q": "For constant Re, N<sub>B</sub> is about",
"o": [
"178 rpm",
"233 rpm",
"79 rpm",
"900 rpm"
],
"a": 2,
"w": "400/2.25² = 79 rpm."
},
{
"q": "Keeping N constant (400 rpm) in Tank B raises W/V by a factor of about",
"o": [
"2.25",
"11.4",
"1",
"5.1"
],
"a": 3,
"w": "W/V ∝ N³D², so (2.25)² ≈ 5.1."
},
{
"q": "You scaled up at constant W/V. Compared with Tank A, the mixing time in Tank B is",
"o": [
"longer",
"shorter",
"the same",
"zero"
],
"a": 0,
"w": "Nθ is constant and N falls, so θ rises as D<sup>2/3</sup>."
},
{
"q": "At 300 rpm with torque 0.110 N·m and Γ<sub>dry</sub> = 0.008 N·m, the power is about",
"o": [
"3.5 W",
"3.2 W",
"32 W",
"0.32 W"
],
"a": 1,
"w": "W = 2π × 5 × 0.102 ≈ 3.2 W."
},
{
"q": "Some scale-up rules could not be run in Tank B because",
"o": [
"they need a smaller impeller",
"they break geometric similarity",
"they need a speed above the drive's 350 rpm limit",
"they need a different liquid"
],
"a": 2,
"w": "Constant N at 400 rpm is above the 350 rpm limit of the Tank B drive."
},
{
"q": "By equation (3), a Rushton turbine (Np = 5.0, D_t/D = 3) in Tank A at 400 rpm has θ₉₅ of about",
"o": [
"27 s",
"0.24 s",
"68 s",
"4.1 s"
],
"a": 3,
"w": "Nθ₉₅ = 5.2 × 5.0^(−1/3) × 9 ≈ 27.4; θ₉₅ = 27.4/6.67 ≈ 4.1 s."
},
{
"q": "The Rushton turbine (Np = 5.0) in water in Tank A at 400 rpm draws about",
"o": [
"19 W",
"0.19 W",
"1.9 W",
"5.0 W"
],
"a": 2,
"w": "W = NpρN³D⁵ = 5.0 × 997 × 6.67³ × 0.0667⁵ ≈ 1.9 W."
},
{
"q": "Tank A holds about 6.3 L. At 1.9 W the power per unit volume is about",
"o": [
"31 W/m³",
"3100 W/m³",
"1.9 W/m³",
"310 W/m³"
],
"a": 3,
"w": "W/V = 1.9/0.0063 ≈ 310 W/m³."
},
{
"q": "At the same speed in the same tank, the pitched-blade turbine (Np ≈ 1.3) draws what fraction of the Rushton's power?",
"o": [
"about a quarter",
"about the same",
"about four times as much",
"about a tenth"
],
"a": 0,
"w": "In turbulent flow W ∝ Np, so 1.3/5.0 ≈ 0.26."
},
{
"q": "Constant Re and constant W/V cannot both be kept on scale-up with the same liquid because",
"o": [
"Re has no units",
"W/V depends on the baffles only",
"the large tank is not geometrically similar",
"they need different speeds in the large tank"
],
"a": 3,
"w": "Constant Re needs N_B ∝ D⁻², constant W/V needs N_B ∝ D^(−2/3)."
},
{
"q": "Your turbulent Np values from Tanks A and B are the same. This confirms",
"o": [
"the tanks are geometrically similar and both runs are fully turbulent",
"the bearing friction was zero",
"the mixing times are equal",
"the liquid was laminar"
],
"a": 0,
"w": "A given geometry has a single power curve; in the turbulent region Np is constant."
}
]
}
});
