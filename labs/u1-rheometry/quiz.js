/* Question banks for this lab. Each attempt draws n questions from the bank (see mountQuiz in assets/che2003.js). */
CHE.mountQuiz({
"pre": {
"el": "#q-pre",
"n": 8,
"bank": [
{
"q": "A concentric-cylinder viscometer measures directly",
"o": [
"torque and rotational speed",
"shear stress and shear rate",
"viscosity and density",
"pressure and flow rate"
],
"a": 0,
"w": "τ and γ̇ are calculated from torque and speed with equations (1) and (2)."
},
{
"q": "The shear stress at the bob is",
"o": [
"Γ/(πR<sub>i</sub>L)",
"Γ/(2πR<sub>i</sub>²L)",
"2πR<sub>i</sub>²L/Γ",
"ΓΩ"
],
"a": 1,
"w": "Equation (1): the torque divided by the bob surface area 2πR<sub>i</sub>L and the lever arm R<sub>i</sub>."
},
{
"q": "A speed of 60 rpm is an angular speed Ω of",
"o": [
"60 rad/s",
"1 rad/s",
"6.28 rad/s",
"377 rad/s"
],
"a": 2,
"w": "Ω = 2π × 60/60 = 2π ≈ 6.28 rad/s."
},
{
"q": "In the Herschel–Bulkley model, τ<sub>y</sub> is",
"o": [
"the consistency index",
"the flow index",
"the apparent viscosity at high shear",
"the yield stress: the intercept of the flow curve on the stress axis"
],
"a": 3,
"w": "The material does not flow until τ exceeds τ<sub>y</sub>."
},
{
"q": "A Bingham plastic has",
"o": [
"a yield stress and n = 1",
"no yield stress and n &lt; 1",
"no yield stress and n &gt; 1",
"τ<sub>y</sub> = 0 and n = 1"
],
"a": 0,
"w": "See the model table: straight-line flow curve with an intercept τ<sub>y</sub>."
},
{
"q": "A shear-thickening (dilatant) fluid has",
"o": [
"τ<sub>y</sub> = 0 and n &lt; 1",
"τ<sub>y</sub> = 0 and n &gt; 1",
"τ<sub>y</sub> &gt; 0 and n = 1",
"n = 0"
],
"a": 1,
"w": "Its flow curve is concave towards the stress axis."
},
{
"q": "Equation (2) for the shear rate is exact only for",
"o": [
"a shear-thinning liquid",
"a Bingham plastic",
"a Newtonian liquid",
"any liquid in a wide gap"
],
"a": 2,
"w": "For non-Newtonian liquids the Krieger correction is needed; in this narrow gap the error is small."
},
{
"q": "Readings below 0.25 mN·m are discarded because",
"o": [
"they are over range",
"they damage the bob",
"the sample is not at temperature",
"they are below the reliable range of the torque sensor"
],
"a": 3,
"w": "See the apparatus list: 0 to 50 mN·m, reliable above 0.25 mN·m."
},
{
"q": "The annular gap of the viscometer (R_o − R_i) is",
"o": [
"13.56 mm",
"26.06 mm",
"1.06 mm",
"0.106 mm"
],
"a": 2,
"w": "13.56 − 12.50 = 1.06 mm."
},
{
"q": "A narrow gap between bob and cup is used because",
"o": [
"it needs less sample only",
"the shear rate is then nearly uniform across the gap",
"it removes the need to measure torque",
"it makes every fluid Newtonian"
],
"a": 1,
"w": "Equation (2) assumes the shear rate barely changes across the gap, which needs R_o close to R_i."
},
{
"q": "At 60 rpm (Ω = 6.28 rad/s), equation (2) gives a shear rate of about",
"o": [
"6.3 s⁻¹",
"42 s⁻¹",
"84 s⁻¹",
"167 s⁻¹"
],
"a": 2,
"w": "γ̇ = 2ΩR_o²/(R_o² − R_i²) = 2 × 6.28 × 183.9/27.6 ≈ 84 s⁻¹."
},
{
"q": "The apparent viscosity μ_a at a given shear rate is",
"o": [
"dτ/dγ̇ only for yield-stress fluids",
"τ/γ̇",
"τ × γ̇",
"Γ/Ω"
],
"a": 1,
"w": "μ_a = τ/γ̇; for a Newtonian fluid it equals μ at every shear rate."
},
{
"q": "For a Newtonian fluid, a plot of τ against γ̇ is",
"o": [
"a curve that flattens off",
"a straight line through the origin with slope μ",
"a straight line with a positive intercept",
"a horizontal line"
],
"a": 1,
"w": "τ = μγ̇."
},
{
"q": "For a power-law fluid τ = Kγ̇ⁿ, the apparent viscosity is",
"o": [
"Kγ̇ⁿ",
"K/n",
"Kγ̇ⁿ⁻¹",
"nKγ̇"
],
"a": 2,
"w": "μ_a = τ/γ̇ = Kγ̇ⁿ/γ̇."
},
{
"q": "The torque reading goes off the 50 mN·m scale. You should",
"o": [
"raise the speed",
"record 50 mN·m",
"lower the speed",
"use a wider gap"
],
"a": 2,
"w": "Torque rises with shear rate; drop the speed to keep readings within range."
},
{
"q": "Which sample should give the same apparent viscosity at every speed?",
"o": [
"1 % CMC",
"Ketchup",
"99 % glycerol",
"45 % cornstarch"
],
"a": 2,
"w": "Glycerol is Newtonian; the others are shear-thinning, yield-stress or shear-thickening."
}
]
},
"post": {
"el": "#q-post",
"n": 6,
"bank": [
{
"q": "Torque 2.00 mN·m on a bob with R<sub>i</sub> = 12.5 mm and L = 37.5 mm gives a shear stress of about",
"o": [
"5.4 Pa",
"54 Pa",
"543 Pa",
"0.54 Pa"
],
"a": 1,
"w": "τ = 0.00200 / (2π × 0.0125² × 0.0375) ≈ 54.3 Pa."
},
{
"q": "A log–log plot of τ against γ̇ for a sample without yield stress is a straight line of slope 0.45. The sample is",
"o": [
"shear-thickening with n = 0.45",
"Newtonian",
"shear-thinning with n = 0.45",
"a Bingham plastic"
],
"a": 2,
"w": "For a power-law fluid the log–log slope is n."
},
{
"q": "K = 2.0 Pa·sⁿ and n = 0.5. The apparent viscosity at 100 s⁻¹ is",
"o": [
"20 Pa·s",
"2.0 Pa·s",
"0.02 Pa·s",
"0.20 Pa·s"
],
"a": 3,
"w": "μ<sub>a</sub> = Kγ̇<sup>n−1</sup> = 2.0 × 100<sup>−0.5</sup> = 0.20 Pa·s."
},
{
"q": "Ketchup must be shaken before it pours. The parameter of equation (3) that explains this is",
"o": [
"the yield stress τ<sub>y</sub>",
"the flow index n",
"the consistency K",
"the bob radius"
],
"a": 0,
"w": "Below τ<sub>y</sub> the ketchup does not flow; shaking applies a stress above it."
},
{
"q": "Applying the Krieger correction to a shear-thinning sample makes the shear rates at the bob",
"o": [
"somewhat lower",
"somewhat higher",
"unchanged",
"zero"
],
"a": 1,
"w": "For a shear-thinning liquid the true shear rate at the bob is higher than the Newtonian formula gives."
},
{
"q": "When the jacket temperature of a CMC sample is raised, the consistency index K",
"o": [
"rises",
"does not change",
"falls",
"becomes negative"
],
"a": 2,
"w": "Viscosity and consistency fall as temperature rises."
},
{
"q": "Glycerol (μ = 1.41 Pa·s) at γ̇ ≈ 84 s⁻¹ should give a torque of about",
"o": [
"43 mN·m",
"4.3 mN·m",
"0.43 mN·m",
"118 mN·m"
],
"a": 1,
"w": "τ = 1.41 × 84 ≈ 118 Pa; Γ = τ × 2πR_i²L = 118 × 2π × 0.0125² × 0.0375 ≈ 4.3 × 10⁻³ N·m."
},
{
"q": "A Herschel–Bulkley fit for ketchup gives τ_y = 15 Pa, K = 5.0 Pa·sⁿ and n = 0.40. At 100 s⁻¹, τ is about",
"o": [
"31.5 Pa",
"21.3 Pa",
"515 Pa",
"46.5 Pa"
],
"a": 3,
"w": "τ = 15 + 5.0 × 100^0.40 = 15 + 5.0 × 6.31 ≈ 46.5 Pa."
},
{
"q": "The 45 % cornstarch sample shows apparent viscosity rising with speed. It is",
"o": [
"shear-thinning",
"Newtonian",
"a Bingham plastic",
"shear-thickening"
],
"a": 3,
"w": "Rising μ_a with γ̇ means n greater than 1 (dilatant)."
},
{
"q": "Unknown X gives τ = 0.050γ̇ with zero intercept at all speeds. It is",
"o": [
"shear-thinning with K = 0.050",
"a Bingham plastic with τ_y = 0.050 Pa",
"Newtonian with μ = 50 mPa·s",
"shear-thickening"
],
"a": 2,
"w": "A straight line through the origin means Newtonian; the slope is μ = 0.050 Pa·s."
},
{
"q": "For 1 % CMC with K = 0.55 Pa·sⁿ and n = 0.62, the apparent viscosity at 10 s⁻¹ is about",
"o": [
"0.23 Pa·s",
"0.55 Pa·s",
"1.3 Pa·s",
"0.13 Pa·s"
],
"a": 0,
"w": "μ_a = Kγ̇ⁿ⁻¹ = 0.55 × 10^(−0.38) ≈ 0.55 × 0.417 ≈ 0.23 Pa·s."
},
{
"q": "Doubling the speed from 60 to 120 rpm changes the shear rate from equation (2) to",
"o": [
"about 42 s⁻¹",
"about 167 s⁻¹, double",
"about 84 s⁻¹, unchanged",
"about 335 s⁻¹, four times"
],
"a": 1,
"w": "γ̇ is proportional to Ω for a fixed geometry."
}
]
}
});
