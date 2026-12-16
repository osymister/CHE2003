/* Question banks for this lab. Each attempt draws n questions from the bank (see mountQuiz in assets/che2003.js). */
CHE.mountQuiz({
"pre": {
"el": "#q-pre",
"n": 8,
"bank": [
{
"q": "Permeate flux is",
"o": [
"volume filtered per unit membrane area per unit time",
"mass of cake per unit area",
"pressure per unit area",
"total volume filtered"
],
"a": 0,
"w": "J = (1/A) dV/dt, usually in L m⁻² h⁻¹ (LMH)."
},
{
"q": "In the resistances-in-series model, raising the permeate viscosity μ at fixed ΔP makes the flux",
"o": [
"rise",
"fall",
"stay the same",
"oscillate"
],
"a": 1,
"w": "J = ΔP/(μ(R<sub>m</sub> + R<sub>c</sub>)), equation (1)."
},
{
"q": "The membrane resistance R<sub>m</sub> is found from",
"o": [
"the turbidity of the permeate",
"the retentate volume",
"the clean-water flux: R<sub>m</sub> = ΔP/(μJ<sub>w</sub>)",
"the slope of t/V against V"
],
"a": 2,
"w": "With clean water there is no cake, so equation (2) applies."
},
{
"q": "In a constant-pressure dead-end run, a plot of t/V against V gives",
"o": [
"R<sub>m</sub> from the slope and α from the intercept",
"the flux directly",
"the rejection",
"α from the slope and R<sub>m</sub> from the intercept"
],
"a": 3,
"w": "Equation (3): slope μαc/(2A²ΔP), intercept μR<sub>m</sub>/(AΔP)."
},
{
"q": "A compressible cake is one whose specific resistance α",
"o": [
"rises with pressure",
"is independent of pressure",
"falls with pressure",
"is zero"
],
"a": 0,
"w": "α = α<sub>0</sub>ΔP<sup>s</sup> with s &gt; 0."
},
{
"q": "In crossflow filtration the flux levels off because",
"o": [
"the membrane pores open up",
"the feed sweeps the surface and stops the cake growing",
"the pressure falls to zero",
"the feed is diluted"
],
"a": 1,
"w": "Shear removes deposit, so a steady cake thickness is reached."
},
{
"q": "Concentration factor is defined as",
"o": [
"V<sub>permeate</sub>/V<sub>feed</sub>",
"1 − c<sub>p</sub>/c<sub>f</sub>",
"V<sub>feed</sub>/V<sub>retentate</sub>",
"V<sub>retentate</sub>/V<sub>feed</sub>"
],
"a": 2,
"w": "Equation (4). V<sub>permeate</sub>/V<sub>feed</sub> is the recovery."
},
{
"q": "The effective area of the dead-end cell is",
"o": [
"50 cm²",
"47 cm²",
"500 cm²",
"17.3 cm²"
],
"a": 3,
"w": "A 47 mm disc gives 17.3 cm² effective area; the crossflow cassette is 50 cm²."
},
{
"q": "10 mL of permeate is collected in 60 s through the 17.3 cm² dead-end cell. The flux is about",
"o": [
"5.8 LMH",
"347 LMH",
"34.7 LMH",
"578 LMH"
],
"a": 1,
"w": "J = 0.010 L/(17.3 × 10⁻⁴ m² × 1/60 h) ≈ 347 L m⁻² h⁻¹."
},
{
"q": "Water at 30 °C instead of 25 °C, at the same pressure, gives a clean-water flux that is",
"o": [
"about 10 % lower",
"the same",
"about 50 % higher",
"about 10 % higher"
],
"a": 3,
"w": "Viscosity falls about 2 % per °C, and J ∝ 1/μ."
},
{
"q": "An incompressible cake has a compressibility s of",
"o": [
"1",
"between 1 and 2",
"0",
"infinity"
],
"a": 2,
"w": "α = α₀ΔPˢ; s = 0 means α does not change with pressure."
},
{
"q": "In the dead-end plot of t/V against V, the intercept gives",
"o": [
"the specific cake resistance α",
"the compressibility s",
"the membrane resistance R_m",
"the rejection"
],
"a": 2,
"w": "The intercept of equation (3) is μR_m/(AΔP)."
},
{
"q": "Rejection is calculated as",
"o": [
"c_p/c_f",
"1 − c_p/c_f",
"V_permeate/V_feed",
"V_feed/V_retentate"
],
"a": 1,
"w": "Equation (4), using permeate and feed turbidity."
},
{
"q": "For clean water, doubling ΔP makes the flux",
"o": [
"stay the same",
"double",
"halve",
"rise four times"
],
"a": 1,
"w": "With no cake, J = ΔP/(μR_m)."
},
{
"q": "Raising the crossflow velocity makes the steady crossflow flux",
"o": [
"fall",
"stay the same",
"drop to zero",
"rise, because the deposit is thinner"
],
"a": 3,
"w": "More shear sweeps away deposited solids."
},
{
"q": "Changing to a 0.10 µm membrane from a 0.45 µm membrane makes the clean-water flux",
"o": [
"higher",
"the same",
"negative",
"lower, because R_m is higher"
],
"a": 3,
"w": "Smaller pores give a higher membrane resistance."
}
],
"title": "Pre-lab quiz"
},
"post": {
"el": "#q-post",
"n": 6,
"bank": [
{
"q": "Clean water at 1.0 bar gives 600 LMH at 25 °C (μ = 0.89 mPa·s). R<sub>m</sub> is about",
"o": [
"6.7 × 10⁸ m⁻¹",
"6.7 × 10¹¹ m⁻¹",
"1.7 × 10¹¹ m⁻¹",
"6.7 × 10¹⁴ m⁻¹"
],
"a": 1,
"w": "J = 600/3.6 × 10⁻⁶ = 1.67 × 10⁻⁴ m/s; R<sub>m</sub> = 10⁵ / (0.00089 × 1.67 × 10⁻⁴) ≈ 6.7 × 10¹¹ m⁻¹."
},
{
"q": "At the same pressure and feed, your crossflow flux stays well above your dead-end flux after a few minutes because",
"o": [
"crossflow uses a larger pore size",
"dead-end runs are at a lower temperature",
"the crossflow shear limits the cake thickness",
"crossflow has no membrane resistance"
],
"a": 2,
"w": "In dead-end mode the cake grows with every litre filtered."
},
{
"q": "Your α at 2 bar is 1.37 times α at 1 bar. The compressibility s is about",
"o": [
"1.37",
"0.137",
"2.0",
"0.45"
],
"a": 3,
"w": "s = ln(1.37)/ln(2) ≈ 0.45."
},
{
"q": "In crossflow at high TMP the flux stops rising with pressure. This is",
"o": [
"the limiting flux, set by back-transport of solids from the membrane",
"a sign the membrane has burst",
"caused by the pump stopping",
"the clean-water flux"
],
"a": 0,
"w": "Above the limiting flux extra pressure only builds more deposit."
},
{
"q": "2.0 L of feed gives 1.5 L of permeate. The recovery and concentration factor are",
"o": [
"25 % and 1.33",
"75 % and 4.0",
"75 % and 1.33",
"50 % and 2.0"
],
"a": 1,
"w": "Recovery = 1.5/2.0; retentate = 0.5 L, so CF = 2.0/0.5 = 4.0."
},
{
"q": "Feed turbidity 120 NTU, permeate 3 NTU. The rejection is",
"o": [
"2.5 %",
"40 %",
"97.5 %",
"100 %"
],
"a": 2,
"w": "Rejection = 1 − 3/120 = 0.975."
},
{
"q": "2.0 L of feed gives a recovery of 60 %. The concentration factor is",
"o": [
"1.67",
"0.6",
"2.5",
"1.2"
],
"a": 2,
"w": "Permeate 1.2 L, retentate 0.8 L; CF = 2.0/0.8 = 2.5."
},
{
"q": "For an incompressible cake, halving ΔP makes the slope of t/V against V",
"o": [
"halve",
"stay the same",
"rise four times",
"double"
],
"a": 3,
"w": "The slope μαc/(2A²ΔP) is proportional to 1/ΔP."
},
{
"q": "Your dead-end flux keeps falling during a run because",
"o": [
"the membrane pores open up",
"the pressure rises",
"the temperature falls",
"the cake resistance grows with the volume filtered"
],
"a": 3,
"w": "R_c = αcV/A grows as V increases."
},
{
"q": "To raise the limiting flux in crossflow, the most effective change is to",
"o": [
"increase the crossflow velocity",
"increase the TMP further",
"use a bigger feed tank",
"lower the temperature"
],
"a": 0,
"w": "The limiting flux is set by back-transport of solids, which rises with surface shear."
},
{
"q": "Clean water at 2.0 bar gives 1100 LMH, at 1.0 bar 550 LMH. This shows",
"o": [
"the membrane itself is not compressed over this range",
"the membrane is fouled",
"the cake is compressible",
"the temperature changed"
],
"a": 0,
"w": "Flux proportional to ΔP means R_m is constant."
},
{
"q": "Permeate turbidity 1 NTU, feed 100 NTU. The rejection is",
"o": [
"1 %",
"0.99 %",
"90 %",
"99 %"
],
"a": 3,
"w": "1 − 1/100 = 0.99."
}
],
"title": "Post-lab quiz"
}
});
