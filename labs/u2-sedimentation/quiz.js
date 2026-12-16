/* Question banks for this lab. Each attempt draws n questions from the bank (see mountQuiz in assets/che2003.js). */
CHE.mountQuiz({
"pre": {
"el": "#q-pre",
"n": 8,
"bank": [
{
"q": "A concentrated, flocculated slurry settling in a cylinder shows",
"o": [
"a sharp sludge line falling at a constant rate at first (zone settling)",
"no interface, only gradual clearing",
"particles all at their own velocities",
"no settling at all"
],
"a": 0,
"w": "The slurry settles as one mass, so a clear interface forms (zone settling)."
},
{
"q": "A dilute suspension of discrete particles settles",
"o": [
"as a single mass with a sharp interface",
"selectively, each particle at its own velocity, with no sharp interface",
"only after flocculation",
"upwards"
],
"a": 1,
"w": "This is selective settling; it is sampled with a pipette instead of read from an interface."
},
{
"q": "In the pipette method, the concentration at depth h after time t contains only particles with",
"o": [
"u<sub>t</sub> &gt; h/t",
"u<sub>t</sub> = 0",
"u<sub>t</sub> &lt; h/t",
"d larger than the pipette tip"
],
"a": 2,
"w": "Every particle faster than h/t has already fallen past the sampling point."
},
{
"q": "The nominal residence time of a 40 L tank fed at 4 L/min is",
"o": [
"160 min",
"0.1 min",
"36 min",
"10 min"
],
"a": 3,
"w": "tₕ = V/Q = 40/4 = 10 min (equation 3)."
},
{
"q": "A measured mean residence time t<sub>m</sub> well below t<sub>h</sub> indicates",
"o": [
"dead (stagnant) volume",
"perfect plug flow",
"a tracer that is too concentrated",
"an evaporating tank"
],
"a": 0,
"w": "The active volume fraction is t<sub>m</sub>/t<sub>h</sub>."
},
{
"q": "The Morrill dispersion index t<sub>90</sub>/t<sub>10</sub> is",
"o": [
"0 for plug flow",
"1 for plug flow and about 22 for a fully mixed tank",
"22 for plug flow",
"always 1"
],
"a": 1,
"w": "A narrow RTD gives t<sub>90</sub> ≈ t<sub>10</sub>."
},
{
"q": "In an ideal (Hazen) settling tank, a particle is fully removed if its settling velocity is at least",
"o": [
"the horizontal flow velocity",
"the tank depth",
"the overflow rate Q/A",
"the Stokes velocity of the largest particle"
],
"a": 2,
"w": "Equation (5): u<sub>0</sub> = Q/A. Tank depth drops out."
},
{
"q": "The main job of the inlet baffle is to",
"o": [
"raise the overflow rate",
"compress the sludge",
"heat the water",
"break the inlet jet and spread the flow over the full cross-section"
],
"a": 3,
"w": "Spreading the flow reduces short-circuiting and dead zones."
},
{
"q": "A tracer test gives t_m = 8.0 min in a tank with t_h = 10 min. The active volume fraction is",
"o": [
"1.25",
"0.20, so 80 % is dead",
"0.80, so 80 % is dead",
"0.80, so about 20 % of the volume is dead"
],
"a": 3,
"w": "Active fraction = t_m/t_h = 8.0/10 = 0.80."
},
{
"q": "In an ideal Hazen tank, particles with u_t equal to half the overflow rate are removed in the fraction",
"o": [
"0 %",
"50 %",
"100 %",
"25 %"
],
"a": 1,
"w": "Particles slower than u₀ are removed in the fraction u_t/u₀ = 0.5."
},
{
"q": "By Stokes' law, doubling the particle diameter multiplies its settling velocity by",
"o": [
"4",
"2",
"8",
"√2"
],
"a": 0,
"w": "u_t ∝ d² in equation (2)."
},
{
"q": "The pipette tip is 200 mm below the surface and a sample is taken after 10 min. The cut-off settling velocity h/t is",
"o": [
"3.3 mm/s",
"20 mm/min",
"0.033 mm/s",
"0.33 mm/s"
],
"a": 3,
"w": "h/t = 200 mm/600 s = 0.33 mm/s. Every particle faster than this has passed the tip."
},
{
"q": "The conductivity probe reads 925 µS/cm above background. With 1850 µS/cm per g/L, the NaCl concentration is",
"o": [
"2.0 g/L",
"0.50 g/L",
"1.7 g/L",
"0.05 g/L"
],
"a": 1,
"w": "925/1850 = 0.50 g/L."
},
{
"q": "Why do you run the tank for 3t_h before taking settling-efficiency samples?",
"o": [
"To heat the water to 25 °C",
"So the outlet concentration has reached steady state",
"To wash out the salt tracer only",
"Because the pump needs to warm up"
],
"a": 1,
"w": "After about three residence times the tank contents have been replaced and the outlet is steady."
},
{
"q": "Why log outlet conductivity for at least three nominal residence times?",
"o": [
"Because the probe needs time to warm up",
"To measure the background only",
"To catch the long tail of the tracer curve from slow and dead zones",
"Because the tracer reacts with the water"
],
"a": 2,
"w": "Missing the tail gives a mean residence time that is too short."
},
{
"q": "In zone settling, when the sludge line reaches the compression zone it",
"o": [
"speeds up",
"disappears",
"rises again",
"slows down as the sludge consolidates"
],
"a": 3,
"w": "The interface falls at a constant rate at first, then slows in compression."
},
{
"q": "For uniform particles in hindered settling, the Richardson–Zaki equation says the interface velocity is",
"o": [
"u = u<sub>t</sub> ε<sup>n</sup>, with ε = 1 − φ",
"u = u<sub>t</sub> φ<sup>n</sup>",
"u = u<sub>t</sub>/ε",
"independent of concentration"
],
"a": 0,
"w": "n is about 4.65 at low Reynolds number. Plotting against φ instead of ε does not give a straight line on log axes."
},
{
"q": "To make 1 L of a 10 % by volume suspension of glass beads (ρ<sub>p</sub> = 2500 kg/m³) you need",
"o": [
"25 g",
"100 g",
"250 g",
"2500 g"
],
"a": 2,
"w": "m = φρ<sub>p</sub>V = 0.10 × 2500 × 0.001 = 0.25 kg."
}
],
"title": "Pre-lab quiz"
},
"post": {
"el": "#q-post",
"n": 6,
"bank": [
{
"q": "From your batch test, the initial settling rate of a slurry is",
"o": [
"the final sludge height",
"the slope of the straight part of the interface height–time curve",
"the height at t = 0",
"the curvature in the compression zone"
],
"a": 1,
"w": "The interface falls at a constant rate before compression sets in."
},
{
"q": "A slurry of 40 g/L settles initially at 2.0 mm/min. The solids flux is",
"o": [
"20 g m⁻² min⁻¹",
"8 g m⁻² min⁻¹",
"80 g m⁻² min⁻¹ (0.080 kg m⁻² min⁻¹)",
"800 g m⁻² min⁻¹"
],
"a": 2,
"w": "G = cu = 40 kg/m³ × 0.0020 m/min = 0.080 kg m⁻² min⁻¹."
},
{
"q": "With the inlet baffle fitted, your tracer curve should show",
"o": [
"an earlier first appearance",
"no change",
"a mean residence time of zero",
"a later first appearance and a mean residence time closer to tₕ"
],
"a": 3,
"w": "The baffle reduces short-circuiting (later first arrival) and dead volume (t<sub>m</sub> nearer t<sub>h</sub>)."
},
{
"q": "The tank is 800 mm × 200 mm in plan and fed at 4.8 L/min. The overflow rate is about",
"o": [
"0.50 mm/s",
"5.0 mm/s",
"0.050 mm/s",
"30 mm/s"
],
"a": 0,
"w": "Q = 8.0 × 10⁻⁵ m³/s, A = 0.16 m², Q/A = 5.0 × 10⁻⁴ m/s."
},
{
"q": "Your measured settling efficiency is well below the Hazen prediction. The most likely reason is",
"o": [
"the feed was too dilute",
"short-circuiting and dead zones cut the real residence time of much of the flow",
"the particles were too dense",
"the balance was not tared"
],
"a": 1,
"w": "Hazen assumes ideal flow; your tracer data show the tank is not ideal."
},
{
"q": "Inlet solids 1.20 g/L, outlet 0.42 g/L. The settling efficiency is",
"o": [
"35 %",
"42 %",
"65 %",
"78 %"
],
"a": 2,
"w": "η = (1.20 − 0.42)/1.20 = 0.65 (equation 6)."
},
{
"q": "Silica (2650 kg/m³) particles of 20 µm in water at 25 °C (μ = 0.89 mPa·s) settle by Stokes' law at about",
"o": [
"0.40 mm/s",
"4.0 mm/s",
"0.040 mm/s",
"40 mm/s"
],
"a": 0,
"w": "u_t = 9.81 × (20 × 10⁻⁶)² × 1650/(18 × 0.89 × 10⁻³) ≈ 4.0 × 10⁻⁴ m/s."
},
{
"q": "A run gives t_m = 7.5 min with t_h = 10 min. The dead volume is about",
"o": [
"75 % of the tank",
"7.5 % of the tank",
"25 % of the tank",
"none"
],
"a": 2,
"w": "Active fraction = 0.75, so about 25 % is dead."
},
{
"q": "Fitting the baffle cut the Morrill index from 4.2 to 2.6. This means the flow became",
"o": [
"closer to plug flow, with less short-circuiting",
"more mixed",
"faster to short-circuit",
"unchanged"
],
"a": 0,
"w": "The Morrill index is 1 for ideal plug flow; a lower value means a narrower spread of residence times."
},
{
"q": "In your batch tests, the more concentrated slurries settled more slowly at first because",
"o": [
"the particles are smaller",
"the water is colder",
"the cylinder is taller",
"settling is hindered by the liquid displaced upward through the slurry"
],
"a": 3,
"w": "At high solids content the particles settle as a mass and must push the displaced liquid up between them."
},
{
"q": "The pipette concentration ratio is 0.35 at a cut-off Stokes diameter of 15 µm. This means",
"o": [
"35 % are coarser than 15 µm",
"35 % by mass of the solids are finer than 15 µm",
"the particles are all 15 µm",
"35 % of the water has left"
],
"a": 1,
"w": "Only particles slower than h/t, i.e. finer than the cut-off, are still at the pipette depth."
},
{
"q": "The tank's measured efficiency rose when the flow was lowered. This is expected because",
"o": [
"the overflow rate Q/A falls, so slower particles are captured",
"the tank gets deeper",
"the particles get bigger",
"the tracer is diluted"
],
"a": 0,
"w": "Lower u₀ = Q/A means more particles have u_t at or above u₀."
},
{
"q": "A 1 L measuring cylinder has a 50 mm bore. The suspension in it stands about",
"o": [
"300 mm high",
"509 mm high",
"1000 mm high",
"127 mm high"
],
"a": 1,
"w": "H = 4V/(πD²) = 4 × 0.001/(π × 0.05²) = 0.509 m. Use the measured height, not an assumed one."
},
{
"q": "Your plot of log u against log ε for the glass beads is a straight line of slope 4.4. This means",
"o": [
"n = 4.4, close to the low-Reynolds-number value of 4.65",
"the beads are flocculated",
"u<sub>t</sub> = 4.4 mm/s",
"the cylinder is too narrow"
],
"a": 0,
"w": "The intercept at ε = 1 (log ε = 0) gives u<sub>t</sub>."
}
],
"title": "Post-lab quiz"
}
});
