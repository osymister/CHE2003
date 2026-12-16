/* Question banks for this lab. Each attempt draws n questions from the bank (see mountQuiz in assets/che2003.js). */
CHE.mountQuiz({
"pre": {
"el": "#q-pre",
"n": 8,
"bank": [
{
"q": "At terminal velocity a falling particle's weight is balanced by",
"o": [
"buoyancy plus drag",
"drag alone",
"buoyancy alone",
"the wall force"
],
"a": 0,
"w": "The force balance gives equation (2) for C<sub>D</sub>."
},
{
"q": "For a sphere in the Stokes region (Reₚ below about 0.3) the drag coefficient is",
"o": [
"0.44",
"24/Reₚ",
"18.5/Re<sup>0.6</sup>",
"64/Reₚ"
],
"a": 1,
"w": "0.44 is the Newton region value."
},
{
"q": "In the Newton region the drag coefficient of a sphere is",
"o": [
"24/Reₚ",
"proportional to Reₚ",
"about 0.44, independent of Reₚ",
"zero"
],
"a": 2,
"w": "About 1000 &lt; Reₚ &lt; 2 × 10⁵."
},
{
"q": "The volume-equivalent diameter is found from",
"o": [
"the fall time",
"the caliper length",
"the drag curve",
"the particle mass and density: (6m/πρ<sub>p</sub>)<sup>1/3</sup>"
],
"a": 3,
"w": "Equation (4)."
},
{
"q": "The Stokes diameter is the diameter of a sphere of the same density that",
"o": [
"has the same terminal velocity in the Stokes region",
"has the same volume",
"has the same surface area",
"just fits in the column"
],
"a": 0,
"w": "Equation (5)."
},
{
"q": "Sphericity ψ is",
"o": [
"the particle's volume divided by its mass",
"the surface area of the volume-equivalent sphere divided by the particle's actual surface area",
"always greater than 1",
"the ratio d/D of particle to column"
],
"a": 1,
"w": "ψ = 1 for a sphere and below 1 for other shapes."
},
{
"q": "The time between the marks is converted to terminal velocity by",
"o": [
"u<sub>t</sub> = 1.0 m / time",
"u<sub>t</sub> = 0.200 m / time",
"u<sub>t</sub> = 0.600 m / mean time",
"u<sub>t</sub> = 0.800 m / time"
],
"a": 2,
"w": "The marks are 200 and 800 mm below the surface, 600 mm apart."
},
{
"q": "Hand timing (about ±0.1 s) matters most for",
"o": [
"particles with long fall times",
"the glycerol solutions only",
"spheres only",
"particles with short fall times"
],
"a": 3,
"w": "0.1 s is a large fraction of a short time."
},
{
"q": "A particle takes 12.0 s to pass the 600 mm between the marks. Its terminal velocity is",
"o": [
"0.050 m/s",
"0.020 m/s",
"7.2 m/s",
"0.50 m/s"
],
"a": 0,
"w": "u_t = 0.600/12.0 = 0.050 m/s."
},
{
"q": "A glass particle (2500 kg/m³) of mass 0.10 g has a volume-equivalent diameter of about",
"o": [
"4.2 mm",
"3.4 mm",
"2.1 mm",
"5.4 mm"
],
"a": 0,
"w": "V = 1.0 × 10⁻⁴/2500 = 4.0 × 10⁻⁸ m³; d_v = (6V/π)^(1/3) ≈ 4.24 mm."
},
{
"q": "For any particle that is not a sphere, the sphericity ψ is",
"o": [
"exactly 1",
"less than 1",
"greater than 1",
"zero"
],
"a": 1,
"w": "The sphere has the least surface for its volume, so ψ = 1 only for a sphere."
},
{
"q": "The free-falling diameter is found",
"o": [
"by trial from the standard drag curve",
"from the caliper reading",
"from equation (5) at any Re_p",
"from the mass only"
],
"a": 0,
"w": "Outside the Stokes region C_D depends on Re_p, so d and u_t must be matched by trial."
},
{
"q": "In the Stokes region at Re_p = 0.10, C_D is",
"o": [
"0.44",
"24",
"2.4",
"240"
],
"a": 3,
"w": "C_D = 24/Re_p = 240."
},
{
"q": "You record the liquid temperature before each set because",
"o": [
"the stopwatch drifts with temperature",
"the particles expand noticeably",
"the column height changes",
"glycerol viscosity changes strongly with temperature"
],
"a": 3,
"w": "A few degrees can change glycerol viscosity by many percent."
},
{
"q": "Why must the particle already be at terminal velocity at the upper mark?",
"o": [
"So it misses the wall",
"So the stopwatch can start",
"So the liquid temperature stays constant",
"u_t = 0.600 m/time assumes a constant speed between the marks"
],
"a": 3,
"w": "If it is still accelerating, the measured velocity is too low."
},
{
"q": "Particles that are large compared with the 100 mm column fall too slowly because",
"o": [
"the column wall adds drag",
"they have less buoyancy",
"they are always in the Stokes region",
"glycerol is shear-thickening"
],
"a": 0,
"w": "Keep d/D small to avoid the wall effect."
}
],
"title": "Pre-lab quiz"
},
"post": {
"el": "#q-post",
"n": 6,
"bank": [
{
"q": "A sphere takes 4.00 s between the marks. Its terminal velocity is",
"o": [
"0.200 m/s",
"0.150 m/s",
"0.250 m/s",
"0.0667 m/s"
],
"a": 1,
"w": "0.600/4.00 = 0.150 m/s."
},
{
"q": "A point plots at Reₚ = 0.05 on the drag curve. It is in",
"o": [
"the Newton region",
"the intermediate region",
"the Stokes region",
"turbulent flow"
],
"a": 2,
"w": "Reₚ below about 0.3."
},
{
"q": "A flat disc falls more slowly than a sphere of the same mass and material because",
"o": [
"it is less dense",
"it has a larger volume",
"buoyancy is higher",
"its lower sphericity gives more drag for its volume"
],
"a": 3,
"w": "Low ψ means more drag, so its Stokes and free-falling diameters are smaller than d<sub>v</sub>."
},
{
"q": "For a non-spherical particle, compared with d<sub>v</sub>, its Stokes diameter is usually",
"o": [
"smaller",
"larger",
"exactly equal",
"undefined"
],
"a": 0,
"w": "It falls more slowly than its volume-equivalent sphere."
},
{
"q": "The glycerol solutions are used for small and light particles mainly to",
"o": [
"speed them up",
"slow them so Reₚ is low and the timing is long enough",
"raise their density",
"avoid wall effects entirely"
],
"a": 1,
"w": "Higher viscosity gives longer fall times and Stokes-region flow."
},
{
"q": "At Reₚ = 300 you should report the",
"o": [
"Stokes diameter from equation (5)",
"caliper diameter only",
"free-falling diameter, found from the standard drag curve",
"sphericity only"
],
"a": 2,
"w": "Equation (5) is valid only at low Reₚ."
},
{
"q": "A 3.00 mm glass sphere (2500 kg/m³) falls at 0.30 m/s in water (998 kg/m³, 0.89 mPa·s). Its Re_p is about",
"o": [
"1000, near the Newton region",
"10, intermediate",
"0.1, Stokes",
"100 000"
],
"a": 0,
"w": "Re_p = 998 × 0.30 × 0.003/0.00089 ≈ 1010."
},
{
"q": "For the same sphere, equation (2) gives C_D of about",
"o": [
"0.66",
"0.44",
"24",
"6.6"
],
"a": 0,
"w": "C_D = 4 × 9.81 × 0.003 × 1502/(3 × 998 × 0.30²) ≈ 0.66."
},
{
"q": "A sand grain (2650 kg/m³) falls at 2.0 mm/s in glycerol solution of 1220 kg/m³ and 0.10 Pa·s. Its Stokes diameter is about",
"o": [
"5.1 mm",
"0.051 mm",
"0.51 mm",
"0.26 mm"
],
"a": 2,
"w": "d_St = √(18 × 0.10 × 0.0020/(9.81 × 1430)) ≈ 5.1 × 10⁻⁴ m."
},
{
"q": "Compared with its d_v, a cube's free-falling diameter is",
"o": [
"larger",
"the same",
"smaller",
"zero"
],
"a": 2,
"w": "With ψ below 1 the cube has more drag than its equal-volume sphere, falls slower and matches a smaller sphere."
},
{
"q": "Five or more drops are timed for fast particles because",
"o": [
"fast particles are rarer",
"the column gets warmer",
"fast particles are in the Stokes region",
"the ±0.1 s hand-timing error is a larger fraction of a short time"
],
"a": 3,
"w": "Averaging more drops reduces the random timing error."
},
{
"q": "A non-spherical particle's point lies above the standard sphere curve on the C_D–Re_p plot because",
"o": [
"it falls faster than a sphere",
"its density is lower",
"it has more drag than a sphere of the same d_v",
"the curve is for discs"
],
"a": 2,
"w": "Low sphericity means higher C_D at the same Re_p."
}
],
"title": "Post-lab quiz"
}
});
