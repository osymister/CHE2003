/* Question banks for this lab. Each attempt draws n questions from the bank (see mountQuiz in assets/che2003.js). */
CHE.mountQuiz({
"pre": {
"el": "#qpre",
"n": 8,
"bank": [
{
"q": "In the laminar regime (Re below about 10) the power number varies as",
"o": [
"K<sub>p</sub>/Re",
"a constant",
"Re",
"Re<sup>0.5</sup>"
],
"a": 0,
"w": "Slope −1 on log–log axes."
},
{
"q": "In laminar flow the power drawn is",
"o": [
"proportional to density",
"independent of liquid density",
"proportional to Re²",
"zero"
],
"a": 1,
"w": "W = K<sub>p</sub>μN²D³."
},
{
"q": "Baffles are fitted to stop",
"o": [
"the impeller from turning",
"heat loss",
"solid-body swirl and vortexing",
"the tracer from mixing"
],
"a": 2,
"w": "They turn tangential flow into axial and radial circulation and raise the power draw."
},
{
"q": "A Rushton turbine is",
"o": [
"an axial-flow impeller with one loop",
"a close-clearance anchor",
"a propeller",
"a radial-flow impeller with two circulation loops"
],
"a": 3,
"w": "Its jet hits the wall and splits above and below the impeller."
},
{
"q": "A pitched-blade turbine or marine propeller produces",
"o": [
"axial flow, with a single circulation loop",
"radial flow with two loops",
"no circulation",
"only swirl"
],
"a": 0,
"w": "They pump down the axis and up the walls."
},
{
"q": "The turbulent power number is highest for",
"o": [
"the marine propeller, about 0.35",
"the Rushton turbine, about 5.0",
"the pitched-blade turbine, about 1.3",
"all are equal"
],
"a": 1,
"w": "See the power-curve values in the Theory."
},
{
"q": "θ<sub>95</sub> is the time for the probe reading to",
"o": [
"reach 95 % of the tank height",
"fall to 5 %",
"stay within ±5 % of its final value",
"rise by 95 µS/cm"
],
"a": 2,
"w": "Measured after the tracer pulse."
},
{
"q": "In transitional flow, Nθ<sub>95</sub>",
"o": [
"is constant",
"falls to zero",
"is independent of the impeller",
"rises as 1/Re"
],
"a": 3,
"w": "So viscous liquids take very long to mix."
},
{
"q": "Water (997 kg/m³, 0.89 mPa·s) in the lab tank (D = 0.10 m) at 300 rpm has Re of about",
"o": [
"56, transitional",
"560, transitional",
"5.6 × 10⁴, turbulent",
"5.6, laminar"
],
"a": 2,
"w": "Re = 997 × 5.0 × 0.10²/0.00089 ≈ 5.6 × 10⁴."
},
{
"q": "Glucose syrup (1400 kg/m³, 4.8 Pa·s) in the same tank at 300 rpm has Re of about",
"o": [
"1.5 × 10⁴, turbulent",
"15, just above the laminar range",
"1500, transitional",
"0.15, laminar"
],
"a": 1,
"w": "Re = 1400 × 5.0 × 0.10²/4.8 ≈ 15."
},
{
"q": "In W = 2πN(Γ − Γ_dry), the speed N must be in",
"o": [
"rev/s",
"rpm",
"rad/s",
"m/s"
],
"a": 0,
"w": "With N in rev/s, 2πN is the angular speed in rad/s."
},
{
"q": "The turbulent power number of a three-blade marine propeller is about",
"o": [
"5.0",
"1.3",
"0.35",
"24"
],
"a": 2,
"w": "Typical turbulent Np: Rushton 5.0, pitched blade about 1.3, propeller about 0.35."
},
{
"q": "In the laminar regime, the power drawn depends on",
"o": [
"ρ, N and D but not on μ",
"ρ only",
"the baffles only",
"μ, N and D but not on ρ"
],
"a": 3,
"w": "W = K_pμN²D³."
},
{
"q": "Without baffles, water stirred at high speed",
"o": [
"mixes faster than with baffles",
"stays still",
"becomes laminar",
"swirls, forms a surface vortex and may draw air down"
],
"a": 3,
"w": "Baffles stop the solid-body swirl."
},
{
"q": "In the turbulent regime, doubling the speed makes θ₉₅",
"o": [
"twice as long",
"the same",
"four times as long",
"half as long"
],
"a": 3,
"w": "Nθ₉₅ is constant, so θ₉₅ ∝ 1/N."
},
{
"q": "The θ₉₅ mixing time ends when the probe reading",
"o": [
"stays within ±5 % of its final value",
"first reaches its final value",
"reaches 95 % of the tracer injected",
"starts to rise"
],
"a": 0,
"w": "That is the definition used in this exercise."
}
]
},
"post": {
"el": "#qpost",
"n": 6,
"bank": [
{
"q": "On your log–log plot of Np against Re, the laminar region has a slope of about",
"o": [
"0",
"−1",
"+1",
"−2"
],
"a": 1,
"w": "Np = K<sub>p</sub>/Re."
},
{
"q": "At high Re the unbaffled tank drew less power than the baffled tank because",
"o": [
"the liquid was cooler",
"the torque meter was not zeroed",
"the liquid swirled with the impeller and a vortex formed",
"the impeller was smaller"
],
"a": 2,
"w": "The impeller works against moving liquid."
},
{
"q": "Removing the baffles made little difference in glucose syrup because",
"o": [
"syrup is denser",
"baffles only work with propellers",
"the speed was too high",
"at low Re there is little swirl to suppress"
],
"a": 3,
"w": "In laminar flow viscous forces dominate and no vortex forms."
},
{
"q": "With the Rushton turbine in glycerol, mixing times were very long because",
"o": [
"at low Re the flow stays near the impeller and Nθ rises as 1/Re",
"the tracer was too dilute",
"the probe was faulty",
"the tank was unbaffled"
],
"a": 0,
"w": "See the Theory on mixing time."
},
{
"q": "A laminar point gives Np = 7.0 at Re = 10 for one impeller. Its K<sub>p</sub> is about",
"o": [
"0.7",
"70",
"7.0",
"700"
],
"a": 1,
"w": "K<sub>p</sub> = Np × Re = 70."
},
{
"q": "To blend two low-viscosity liquids at least power cost, the best choice is usually",
"o": [
"the Rushton turbine",
"an unbaffled tank with a Rushton turbine",
"an axial-flow impeller such as the pitched-blade turbine or propeller",
"any impeller at the highest speed"
],
"a": 2,
"w": "Low-Np axial impellers pump more liquid per unit power."
},
{
"q": "At 300 rpm the torque is 0.050 N·m and Γ_dry = 0.005 N·m. The power is about",
"o": [
"1.4 W",
"14 W",
"0.14 W",
"1.6 W"
],
"a": 0,
"w": "W = 2π × 5.0 × 0.045 ≈ 1.41 W."
},
{
"q": "That 1.4 W run in water (D = 0.10 m, 300 rpm) gives Np of about 1.1. The impeller is most likely the",
"o": [
"Rushton turbine",
"pitched-blade turbine",
"marine propeller",
"none of them, Np must be 5"
],
"a": 1,
"w": "Np = 1.41/(997 × 5.0³ × 0.10⁵) ≈ 1.1, closest to the pitched blade's 1.3."
},
{
"q": "By equation (3), the Rushton turbine (Np = 5.0) in the lab tank at 300 rpm mixes in about",
"o": [
"27 s",
"1.1 s",
"55 s",
"5.5 s"
],
"a": 3,
"w": "Nθ₉₅ ≈ 27.4; θ₉₅ = 27.4/5.0 ≈ 5.5 s."
},
{
"q": "At the same speed in the same baffled tank, equation (3) says the shortest mixing time comes from the",
"o": [
"Rushton turbine",
"marine propeller",
"pitched-blade turbine",
"all three equally"
],
"a": 0,
"w": "Nθ₉₅ ∝ Np^(−1/3), so the highest Np mixes in the fewest revolutions."
},
{
"q": "In the laminar regime, doubling the speed multiplies the power by",
"o": [
"8",
"2",
"4",
"16"
],
"a": 2,
"w": "W = K_pμN²D³ ∝ N²."
},
{
"q": "For gas dispersion, the better choice is the",
"o": [
"Rushton turbine, for its high local shear",
"marine propeller",
"unbaffled tank",
"lowest speed possible"
],
"a": 0,
"w": "High-Np radial impellers give the shear needed to break up gas bubbles."
}
]
}
});
