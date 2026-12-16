/* Question banks for this lab. Each attempt draws n questions from the bank (see mountQuiz in assets/che2003.js). */
CHE.mountQuiz({
"pre": {
"el": "#q-pre",
"n": 8,
"bank": [
{
"q": "A ball falls at terminal velocity when",
"o": [
"its weight equals buoyancy plus drag",
"drag is zero",
"buoyancy equals its weight",
"it reaches the bottom of the tube"
],
"a": 0,
"w": "At terminal velocity there is no net force: weight = buoyancy + drag (equation 1)."
},
{
"q": "Stokes' law gives the viscosity as",
"o": [
"μ = 18u<sub>t</sub>/(d²gρ<sub>p</sub>)",
"μ = d²g(ρ<sub>p</sub> − ρ)/(18u<sub>t</sub>)",
"μ = d g ρ uₜ/18",
"μ = ρvd"
],
"a": 1,
"w": "Substituting F<sub>D</sub> = 3πμdu<sub>t</sub> into the force balance gives equation (2)."
},
{
"q": "Stokes' law is valid only when the particle Reynolds number is",
"o": [
"between 1 and 1000",
"above 2000",
"below about 0.3",
"exactly 1"
],
"a": 2,
"w": "Stokes' law assumes creeping flow (equation 3). At higher Re<sub>p</sub> inertia adds drag."
},
{
"q": "If Re<sub>p</sub> is too large, the viscosity calculated from Stokes' law is",
"o": [
"too low, so use a bigger ball",
"unaffected",
"negative",
"too high, so use a smaller or lighter ball"
],
"a": 3,
"w": "Extra inertial drag slows the ball, and equation (2) interprets the slower fall as a higher viscosity."
},
{
"q": "The Faxén wall correction is needed because",
"o": [
"the tube walls slow the ball, so the raw viscosity is too high",
"the walls speed the ball up",
"the walls change the liquid density",
"the ball rotates"
],
"a": 0,
"w": "Equation (4) multiplies μ<sub>Stokes</sub> by a factor below 1, larger for larger d/D."
},
{
"q": "Fall times should be between 5 and 60 s because",
"o": [
"Stokes' law fails above 5 s",
"short times give a large timing error, and very long ones waste time",
"the bath cannot hold temperature for 60 s",
"the ball dissolves"
],
"a": 1,
"w": "A ±0.1 s reaction error is 2 % of 5 s but only 0.2 % of 50 s."
},
{
"q": "The ball must already be at terminal velocity when it passes mark A because",
"o": [
"Stokes' law only applies to accelerating balls",
"the stopwatch starts automatically",
"uₜ = L/t assumes a constant speed between the marks",
"the wall correction needs it"
],
"a": 2,
"w": "If the ball is still accelerating, the measured mean speed is too low and μ too high."
},
{
"q": "According to equation (5), a plot that should give a straight line is",
"o": [
"μ against T in °C",
"μ against 1/T in °C",
"ln μ against T",
"ln μ against 1/T, with T in kelvin"
],
"a": 3,
"w": "μ = μ<sub>0</sub> exp(E<sub>a</sub>/RT), so ln μ = ln μ<sub>0</sub> + (E<sub>a</sub>/R)(1/T)."
},
{
"q": "The Faxén wall factor uses β = d/D. A 3.175 mm ball in the 40 mm tube has β of about",
"o": [
"0.79",
"12.6",
"0.0079",
"0.079"
],
"a": 3,
"w": "β = 3.175/40 = 0.079."
},
{
"q": "The liquid is so viscous that a nylon ball takes over 60 s to fall. You should",
"o": [
"use a denser ball such as glass or steel",
"use a lighter ball",
"time over a longer distance",
"heat the liquid without recording the temperature"
],
"a": 0,
"w": "A larger density difference (ρ_p − ρ) gives a higher terminal velocity and a shorter fall time."
},
{
"q": "A ball falls 200 mm between the marks in 10.0 s. Its terminal velocity is",
"o": [
"0.020 m/s",
"2.0 m/s",
"0.20 m/s",
"0.050 m/s"
],
"a": 0,
"w": "u_t = L/t = 0.200/10.0 = 0.020 m/s."
},
{
"q": "The viscosity of a liquid such as glycerol, as the temperature rises,",
"o": [
"falls, roughly following μ = μ₀·exp(E_a/RT)",
"rises",
"stays constant",
"falls linearly to zero at the boiling point"
],
"a": 0,
"w": "Equation (5): higher T makes the exponent smaller, so μ falls."
},
{
"q": "At the same liquid and material, doubling the ball diameter in the Stokes region multiplies u_t by",
"o": [
"2",
"8",
"4",
"½"
],
"a": 2,
"w": "From equation (2), u_t = d²g(ρ_p − ρ)/(18μ), so u_t ∝ d²."
},
{
"q": "The buoyancy force on the ball equals",
"o": [
"the weight of liquid the ball displaces",
"the weight of the ball",
"the drag force",
"zero once the ball moves steadily"
],
"a": 0,
"w": "Archimedes: buoyancy = ρ g × (ball volume)."
},
{
"q": "Why is the ball released on the axis of the tube?",
"o": [
"It falls faster there",
"The wall effect is smallest and the fall is straight",
"The marks are only visible there",
"It removes the need for the Faxén correction"
],
"a": 1,
"w": "A ball near the wall is slowed more and may drift; the Faxén factor assumes a ball on the axis."
},
{
"q": "In a low-viscosity liquid you choose a PTFE or nylon ball rather than steel because",
"o": [
"a smaller density difference gives a longer fall time and a lower Re_p",
"they are cheaper",
"they have no buoyancy",
"they are not affected by temperature"
],
"a": 0,
"w": "Slower falls are easier to time and keep the run in the Stokes region."
},
{
"q": "A design uses a 14 mm steel ball in a 250 mL measuring cylinder of 37 mm bore. The main problems are",
"o": [
"none: a bigger ball is easier to time",
"β = d/D ≈ 0.38, beyond the range of the Faxén correction, and in thin liquids Re<sub>p</sub> is far above the Stokes limit",
"the ball is too light to sink",
"the cylinder is too tall"
],
"a": 1,
"w": "Keep β below about 0.1 and Re<sub>p</sub> below about 0.3: a small ball in a wide tube."
}
]
},
"post": {
"el": "#q-post",
"n": 6,
"bank": [
{
"q": "A 3.175 mm steel ball (7850 kg/m³) falls 200 mm in 7.80 s through a liquid of 1260 kg/m³. Ignoring the wall, μ is about",
"o": [
"0.71 Pa·s",
"1.41 Pa·s",
"2.82 Pa·s",
"0.141 Pa·s"
],
"a": 1,
"w": "uₜ = 0.200/7.80 = 0.0256 m/s; μ = (0.003175)² × 9.81 × 6590 / (18 × 0.0256) ≈ 1.41 Pa·s."
},
{
"q": "For the same run, Re<sub>p</sub> is about",
"o": [
"7, so Stokes' law fails",
"700",
"0.07, so Stokes' law holds",
"0.0007"
],
"a": 2,
"w": "Re<sub>p</sub> = 1260 × 0.0256 × 0.003175 / 1.41 ≈ 0.073."
},
{
"q": "Stokes' law gives 1.00 Pa·s with d/D = 0.10. After the Faxén correction the viscosity is about",
"o": [
"1.26 Pa·s",
"1.00 Pa·s",
"0.90 Pa·s",
"0.79 Pa·s"
],
"a": 3,
"w": "Factor = 1 − 0.2104 + 0.00209 − 0.0000095 ≈ 0.792."
},
{
"q": "Your ln μ against 1/T plot has a slope of 6000 K. The activation energy for viscous flow is about",
"o": [
"50 kJ/mol",
"6.0 kJ/mol",
"722 J/mol",
"0.72 kJ/mol"
],
"a": 0,
"w": "E<sub>a</sub> = slope × R = 6000 × 8.314 ≈ 49.9 kJ/mol."
},
{
"q": "Your repeat drops at one condition differ by ±0.3 s on a 6 s fall time. The uncertainty this gives in μ is about",
"o": [
"±0.5 %",
"±5 %",
"±50 %",
"±0.05 %"
],
"a": 1,
"w": "μ ∝ t (uₜ = L/t), so a 5 % spread in t gives about 5 % in μ."
},
{
"q": "As the glycerol content of the mixture rises, the viscosity",
"o": [
"falls steeply",
"stays about constant",
"rises very steeply",
"rises in proportion to mass fraction"
],
"a": 2,
"w": "Glycerol is about 1400 times more viscous than water at 20 °C, and mixture viscosity rises steeply with glycerol content."
},
{
"q": "A 2.00 mm glass ball (2500 kg/m³) falls 200 mm in 20.0 s through glycerol (1260 kg/m³). Ignoring the wall, μ is about",
"o": [
"2.7 Pa·s",
"0.027 Pa·s",
"0.27 Pa·s",
"0.54 Pa·s"
],
"a": 2,
"w": "u_t = 0.010 m/s; μ = (0.002)² × 9.81 × 1240/(18 × 0.010) = 0.27 Pa·s."
},
{
"q": "For that run (μ ≈ 0.27 Pa·s) Re_p is about",
"o": [
"9, so Stokes' law fails",
"0.9, on the limit",
"0.09, so Stokes' law holds",
"90, in the Newton region"
],
"a": 2,
"w": "Re_p = ρu_t d/μ = 1260 × 0.010 × 0.002/0.27 ≈ 0.093."
},
{
"q": "With d/D = 0.05 the Faxén factor (1 − 2.104β + 2.09β³ − 0.95β⁵) is about",
"o": [
"0.90",
"0.79",
"0.95",
"1.05"
],
"a": 0,
"w": "1 − 0.105 + 0.0003 ≈ 0.895."
},
{
"q": "The steel ball gives a higher apparent viscosity than the nylon ball in the same liquid. The most likely reason is",
"o": [
"the steel ball's Re_p is too high, so inertia adds drag",
"steel is magnetic",
"the nylon ball is too dense",
"the liquid is shear-thickening at low speed"
],
"a": 0,
"w": "Fast, heavy balls leave the Stokes region; equation (2) then reads the extra drag as extra viscosity."
},
{
"q": "Your fall times are 1 % uncertain and the ball diameter is 1 % uncertain. The diameter alone adds about what uncertainty to μ?",
"o": [
"1 %",
"0.5 %",
"4 %",
"2 %"
],
"a": 3,
"w": "μ ∝ d², so the relative error doubles."
},
{
"q": "At 30 °C the same ball falls faster than at 25 °C. The calculated viscosity is therefore",
"o": [
"higher",
"the same",
"negative",
"lower"
],
"a": 3,
"w": "μ ∝ 1/u_t from equation (2); a faster fall means a lower viscosity."
},
{
"q": "You dropped a 14 mm steel ball in the 250 mL cylinder and the corrected viscosity came out far from the reference. The best fix is",
"o": [
"apply the Faxén correction twice",
"use a small ball (1/16 to 1/8 in) in the 40 mm tube, or a wider container",
"time over a longer distance",
"raise the bath temperature"
],
"a": 1,
"w": "Equations (2) and (4) only hold for small β and low Re<sub>p</sub>; timing more carefully cannot fix a model that does not apply."
}
]
}
});
