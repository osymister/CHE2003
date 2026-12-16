/* Question banks for this lab. Each attempt draws n questions from the bank (see mountQuiz in assets/che2003.js). */
CHE.mountQuiz({
"pre": {
"el": "#q-pre",
"n": 8,
"bank": [
{
"q": "Newton's law of viscosity states that the shear stress τ<sub>yx</sub> is proportional to",
"o": [
"the velocity gradient du/dy",
"the absolute velocity u",
"the pressure gradient",
"the fluid density"
],
"a": 0,
"w": "τ<sub>yx</sub> = −μ du/dy (equation 1). The constant of proportionality is the dynamic viscosity."
},
{
"q": "Kinematic viscosity ν = μ/ρ acts as",
"o": [
"a mass flow rate",
"a momentum diffusivity, in m²/s",
"a shear rate, in s⁻¹",
"a pressure, in Pa"
],
"a": 1,
"w": "ν has units of m²/s and sets how fast momentum diffuses through the fluid, as in equation (2)."
},
{
"q": "In start-up flow between plates, the only time scale in the problem is",
"o": [
"B/U",
"ν/B²",
"B²/ν",
"μ/ρ"
],
"a": 2,
"w": "Equation (2) contains only ν and the gap B, so time scales with B²/ν and u/U depends only on tν/B²."
},
{
"q": "If the gap between the plates is doubled, the time to reach steady flow becomes",
"o": [
"twice as long",
"the same",
"half as long",
"four times longer"
],
"a": 3,
"w": "The time scale is B²/ν, so doubling B multiplies it by 4."
},
{
"q": "Glycerol (ν ≈ 1.1 × 10⁻³ m²/s) and water (ν ≈ 1.0 × 10⁻⁶ m²/s) are started from rest in the same gap. Which reaches steady Couette flow first?",
"o": [
"Glycerol",
"Water",
"Both together",
"Neither ever reaches steady flow"
],
"a": 0,
"w": "Glycerol has about 1000 times the momentum diffusivity, so tν/B² reaches 0.5 about 1000 times sooner."
},
{
"q": "At steady state in plane Couette flow (no pressure gradient), the wall shear stress is",
"o": [
"μB/U",
"μU/B",
"U/(μB)",
"μU²/B"
],
"a": 1,
"w": "The profile is linear, u = Uy/B, so τ<sub>w</sub> = μU/B (equation 3)."
},
{
"q": "A power-law fluid has a flow behaviour index n = 0.6. It is",
"o": [
"shear-thickening (dilatant)",
"Newtonian",
"shear-thinning (pseudoplastic)",
"a Bingham plastic"
],
"a": 2,
"w": "For n &lt; 1 the apparent viscosity μ<sub>a</sub> = Kγ̇<sup>n−1</sup> falls as the shear rate rises."
},
{
"q": "For pressure-driven flow of a power-law fluid between fixed plates, a log–log plot of q against −dp/dx has a slope of",
"o": [
"n",
"1",
"2",
"1/n"
],
"a": 3,
"w": "Equation (6): q ∝ (−dp/dx)<sup>1/n</sup>."
},
{
"q": "The SI unit of dynamic viscosity μ is",
"o": [
"m²/s",
"N/m",
"kg/m³",
"Pa·s"
],
"a": 3,
"w": "τ = −μ du/dy, so μ = Pa ÷ s⁻¹ = Pa·s."
},
{
"q": "The SI unit of kinematic viscosity ν is",
"o": [
"m²/s",
"Pa·s",
"kg/(m·s²)",
"s⁻¹"
],
"a": 0,
"w": "ν = μ/ρ = (kg m⁻¹ s⁻¹)/(kg m⁻³) = m²/s, the units of a diffusivity."
},
{
"q": "Glycerol has μ = 1.41 Pa·s and ρ = 1260 kg/m³. Its kinematic viscosity is about",
"o": [
"1.78 × 10³ m²/s",
"1.41 × 10⁻³ m²/s",
"1.12 × 10⁻³ m²/s",
"8.9 × 10⁻⁴ m²/s"
],
"a": 2,
"w": "ν = μ/ρ = 1.41/1260 = 1.12 × 10⁻³ m²/s."
},
{
"q": "Water (ν = 1.0 × 10⁻⁶ m²/s) is started in a 10 mm gap. Using tν/B² ≈ 0.5, it reaches steady flow after about",
"o": [
"0.5 s",
"50 s",
"5 s",
"500 s"
],
"a": 1,
"w": "t ≈ 0.5B²/ν = 0.5 × (0.010)²/1.0 × 10⁻⁶ = 50 s."
},
{
"q": "At steady state in plane Couette flow (no pressure gradient) the velocity profile is",
"o": [
"a parabola",
"uniform across the gap",
"a straight line from 0 at the fixed plate to U at the moving plate",
"zero everywhere except at the moving plate"
],
"a": 2,
"w": "With no pressure gradient the shear stress is the same across the gap, so du/dy is constant."
},
{
"q": "Pressure-driven flow of a Newtonian fluid between two fixed plates has a velocity profile that is",
"o": [
"linear",
"flat across the gap",
"fastest at the walls",
"parabolic, fastest at the centre"
],
"a": 3,
"w": "The shear stress varies linearly across the gap, so the velocity is a parabola."
},
{
"q": "For Newtonian pressure-driven flow, q = B³/(12μ)(−dp/dx). Doubling the gap B at the same pressure gradient multiplies q by",
"o": [
"2",
"4",
"8",
"16"
],
"a": 2,
"w": "q ∝ B³, and 2³ = 8."
},
{
"q": "A cornstarch suspension has n ≈ 1.45. It is",
"o": [
"shear-thickening (dilatant)",
"shear-thinning (pseudoplastic)",
"Newtonian",
"a Bingham plastic"
],
"a": 0,
"w": "n greater than 1 means the apparent viscosity rises with shear rate."
},
{
"q": "The minus sign in τ = −μ du/dy means that momentum is transferred",
"o": [
"from slower fluid to faster fluid",
"only at the walls",
"from faster-moving fluid to slower-moving fluid",
"in the direction of flow"
],
"a": 2,
"w": "Momentum diffuses down the velocity gradient, as heat flows down a temperature gradient."
}
]
},
"post": {
"el": "#q-post",
"n": 6,
"bank": [
{
"q": "Your Part A plot of τ<sub>w</sub> against U/B is a straight line through the origin. Its slope is",
"o": [
"the kinematic viscosity ν",
"the dynamic viscosity μ",
"the gap B",
"the density ρ"
],
"a": 1,
"w": "From equation (3), τ<sub>w</sub> = μ(U/B)."
},
{
"q": "A wall shear stress of 14.1 Pa is read with U = 0.10 m/s and B = 10 mm. The viscosity is",
"o": [
"0.141 Pa·s",
"14.1 Pa·s",
"1.41 Pa·s",
"0.0141 Pa·s"
],
"a": 2,
"w": "μ = τ<sub>w</sub>B/U = 14.1 × 0.010 / 0.10 = 1.41 Pa·s, the value for glycerol at 20 °C."
},
{
"q": "When you plot u/U against tν/B² for water and glycerol at both gaps, the curves",
"o": [
"stay four separate curves",
"are all straight lines",
"cross at tν/B² = 1",
"collapse onto one curve"
],
"a": 3,
"w": "u/U depends only on tν/B² and the probe position, so the four start-up runs fall on one curve."
},
{
"q": "Your log q against log(−dp/dx) for CMC has a slope of 1.6. The flow index n is about",
"o": [
"0.62",
"1.6",
"2.6",
"0.38"
],
"a": 0,
"w": "The slope is 1/n, so n = 1/1.6 ≈ 0.62."
},
{
"q": "Compared with glycerol under the same conditions, the steady velocity profile of CMC between fixed plates is",
"o": [
"exactly parabolic",
"flatter than a parabola",
"more sharply peaked",
"linear"
],
"a": 1,
"w": "Its viscosity is low near the walls (high shear) and high near the centre, so the profile flattens towards plug flow."
},
{
"q": "Newton's law of viscosity fails when",
"o": [
"the fluid is a gas",
"the flow is steady",
"the viscosity depends on the shear rate",
"the plates are far apart"
],
"a": 2,
"w": "Non-Newtonian liquids have an apparent viscosity that depends on γ̇, which τ = μₐ(γ̇)γ̇ allows for."
},
{
"q": "Glycerol (ν ≈ 1.1 × 10⁻³ m²/s) in the 10 mm gap reaches steady flow after about",
"o": [
"0.05 s",
"50 s",
"5 s",
"0.5 ms"
],
"a": 0,
"w": "t ≈ 0.5B²/ν = 0.5 × 1.0 × 10⁻⁴/1.1 × 10⁻³ ≈ 0.045 s."
},
{
"q": "Glycerol (μ = 1.41 Pa·s) is sheared with U = 0.20 m/s and B = 10 mm. The steady wall shear stress is",
"o": [
"0.028 Pa",
"28.2 Pa",
"2.82 Pa",
"282 Pa"
],
"a": 1,
"w": "τ_w = μU/B = 1.41 × 0.20/0.010 = 28.2 Pa."
},
{
"q": "Water (μ = 1.0 × 10⁻³ Pa·s) with U = 0.10 m/s and B = 10 mm gives a steady wall shear stress of",
"o": [
"10 Pa",
"1 Pa",
"0.1 Pa",
"0.01 Pa"
],
"a": 3,
"w": "τ_w = 1.0 × 10⁻³ × 0.10/0.010 = 0.010 Pa."
},
{
"q": "For CMC (n ≈ 0.62), doubling −dp/dx multiplies the flow q by about",
"o": [
"3.1",
"2",
"1.5",
"4"
],
"a": 0,
"w": "q ∝ (−dp/dx)^(1/n) = 2^(1/0.62) = 2^1.61 ≈ 3.1. A Newtonian fluid would give 2."
},
{
"q": "In your start-up runs the fluid next to the moving plate speeds up first because",
"o": [
"the pressure gradient acts there first",
"momentum diffuses into the fluid from the moving wall",
"the fluid there has a lower viscosity",
"the fluid there is denser"
],
"a": 1,
"w": "The wall drags the adjacent layer, which drags the next one: viscous diffusion of momentum."
},
{
"q": "Halving B at the same −dp/dx for glycerol cut q to 1/8. This confirms that",
"o": [
"q is proportional to B",
"the flow is turbulent",
"the viscosity changed with the gap",
"q is proportional to B³ for a Newtonian fluid"
],
"a": 3,
"w": "q = B³/(12μ)(−dp/dx), and (1/2)³ = 1/8."
},
{
"q": "Compared with the Newtonian parabola, the pressure-driven profile of a shear-thickening fluid (n above 1) is",
"o": [
"flatter, like a plug",
"exactly the same",
"more pointed at the centre",
"zero at the centre"
],
"a": 2,
"w": "As n rises the profile sharpens; n below 1 flattens it."
}
]
}
});
