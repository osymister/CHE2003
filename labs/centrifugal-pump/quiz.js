/* Question banks for this lab. Each attempt draws n questions from the bank (see mountQuiz in assets/che2003.js). */
CHE.mountQuiz({
"pre": {
"el": "#q-pre",
"n": 10,
"bank": [
{
"q": "The pump speed is raised from 60 rps to 80 rps. By the affinity laws, the flow at a corresponding point is multiplied by:",
"o": [
"1.33",
"1.78",
"2.37",
"0.75"
],
"a": 0,
"w": "Q ∝ N, so Q₂/Q₁ = 80/60 = 1.33."
},
{
"q": "For the same change, 60 to 80 rps, the head at a corresponding point is multiplied by:",
"o": [
"1.33",
"1.78",
"2.37",
"1.15"
],
"a": 1,
"w": "H ∝ N², so (80/60)² = 1.78."
},
{
"q": "And the shaft power at a corresponding point is multiplied by:",
"o": [
"1.33",
"1.78",
"2.37",
"3.16"
],
"a": 2,
"w": "W ∝ N³, so (80/60)³ = 2.37."
},
{
"q": "With the bench regulating valve fully closed, a running centrifugal pump gives:",
"o": [
"Zero head and maximum flow",
"Maximum (shut-off) head, zero flow and its lowest power draw",
"Zero head and zero power",
"A pressure that rises until the pipe bursts"
],
"a": 1,
"w": "At shut-off the impeller still churns the liquid, so it holds its highest head with no flow. Power is lowest but not zero. It should not run like this for long, as the trapped water heats up."
},
{
"q": "Why must 0.076 bar be added to the measured pressure rise?",
"o": [
"To convert gauge to absolute pressure",
"The delivery gauge sits 0.780 m above the pump centre-line, and ρg × 0.78 m ≈ 0.076 bar",
"To allow for friction in the rotameter",
"To correct for the temperature of the water"
],
"a": 1,
"w": "The gauge reads lower than the pressure at the pump outlet by the hydrostatic head of the 0.78 m water column: 997 × 9.784 × 0.78 ≈ 7.6 kPa = 0.076 bar."
},
{
"q": "P₁ = −0.10 bar and P₂ = 20 psi (1.379 bar). After the 0.076 bar correction, the manometric head is about:",
"o": [
"14.1 m",
"15.9 m",
"13.2 m",
"21.4 m"
],
"a": 1,
"w": "ΔP = 1.379 + 0.076 − (−0.10) = 1.555 bar. Hₘ = 155 500 / (997 × 9.784) ≈ 15.9 m. Note the minus sign on a suction gauge reading below atmospheric."
},
{
"q": "ΔP = 1.5 bar and Q = 0.8 L/s. The hydraulic power is:",
"o": [
"1.2 W",
"12 W",
"120 W",
"1 200 W"
],
"a": 2,
"w": "Wₕ = ΔP · Q = 1.5 × 10⁵ Pa × 0.8 × 10⁻³ m³/s = 120 W."
},
{
"q": "The wattmeter reads 300 W and Wₕ = 100 W. With η_em = 0.85, the overall pump efficiency is:",
"o": [
"28 %",
"33 %",
"39 %",
"85 %"
],
"a": 2,
"w": "W_SH = 0.85 × 300 = 255 W, so ηₒ = 100 / 255 = 0.39."
},
{
"q": "After you open the regulating valve further, the speed display drops below the test speed. Why, and what do you do?",
"o": [
"The display is faulty; ignore it",
"The motor slows (slips) under the higher load; trim the speed control back to the test speed before reading",
"The pump is cavitating; close the valve",
"Speed does not matter for this test"
],
"a": 1,
"w": "An induction motor slows as its load rises. The characteristics are for constant speed, so restore the speed after every valve change."
},
{
"q": "Cavitation in a centrifugal pump happens when:",
"o": [
"The delivery pressure is too high",
"The pressure at the impeller eye falls to the vapour pressure of the liquid",
"The flow rate is zero",
"The motor is overloaded"
],
"a": 1,
"w": "Vapour bubbles form where the pressure is lowest, at the impeller eye, then collapse violently further on. That is why NPSH available must exceed NPSH required."
},
{
"q": "If the pump speed is halved, by the affinity laws the head at a corresponding point becomes",
"o": [
"a half",
"an eighth",
"a quarter",
"unchanged"
],
"a": 2,
"w": "H ∝ N², and (½)² = ¼."
},
{
"q": "A pressure rise of 1.00 bar of water (ρ = 997 kg/m³, g = 9.784 m/s²) is a manometric head of about",
"o": [
"10.3 m",
"1.0 m",
"102 m",
"0.10 m"
],
"a": 0,
"w": "H = Δp/(ρg) = 100 000/(997 × 9.784) ≈ 10.3 m."
},
{
"q": "The delivery gauge reads 7.5 psi. In bar this is about",
"o": [
"0.52 bar",
"0.075 bar",
"109 bar",
"0.34 bar"
],
"a": 0,
"w": "7.5 × 0.068 948 ≈ 0.52 bar."
},
{
"q": "Δp = 0.50 bar and Q = 0.30 L/s. The hydraulic power W_h is",
"o": [
"1.5 W",
"150 W",
"15 W",
"0.6 W"
],
"a": 2,
"w": "W_h = ΔpQ = 0.50 × 10⁵ × 0.30 × 10⁻³ = 15 W."
},
{
"q": "The shaft power W_SH is found from the wattmeter reading W_i as",
"o": [
"η_em × W_i",
"W_i/η_em",
"W_i − W_h",
"W_h/W_i"
],
"a": 0,
"w": "Equation (3): W_SH = η_em W_i with η_em = 0.85 assumed."
},
{
"q": "By the affinity laws, the shaft power at a corresponding point varies with speed as",
"o": [
"N",
"N³",
"N²",
"N⁵"
],
"a": 1,
"w": "Q ∝ N, H ∝ N², so W ∝ QH ∝ N³."
},
{
"q": "At constant speed, the pump's overall efficiency against flow",
"o": [
"rises to a maximum (the best efficiency point) and then falls",
"rises steadily",
"is constant",
"falls steadily from shut-off"
],
"a": 0,
"w": "Efficiency is zero at shut-off and at free delivery, with a peak between."
},
{
"q": "The sump is kept filled to within 20 to 50 mm of the top so that",
"o": [
"the pump inlet has enough suction head and does not draw air",
"the wattmeter reads correctly",
"the weir channel overflows",
"the delivery gauge is zeroed"
],
"a": 0,
"w": "A low sump level reduces suction head and invites air entrainment and cavitation."
}
]
},
"post": {
"el": "#q-post",
"n": 9,
"bank": [
{
"q": "At constant speed, as the flow rate rises, the manometric head:",
"o": [
"Rises steadily",
"Falls, slowly at first and then more steeply",
"Stays constant",
"Falls to zero at once"
],
"a": 1,
"w": "A centrifugal pump curve is nearly flat near shut-off and falls more steeply at high flow, roughly H = a + bQ − cQ²."
},
{
"q": "Over the range you tested, hydraulic power Wₕ against Q:",
"o": [
"Is zero at shut-off and rises, levelling off at the highest flows",
"Is highest at shut-off",
"Is constant",
"Falls steadily"
],
"a": 0,
"w": "Wₕ = ρgHₘQ is zero at Q = 0 and rises, but as Hₘ falls the curve flattens and would turn down near the maximum flow."
},
{
"q": "Your peak overall efficiency is probably only about 20 to 25 %. The main reason it is this low is:",
"o": [
"The wattmeter is wrong",
"Small pumps have large relative losses: leakage past the impeller, disc friction and hydraulic losses, and η_em is only an assumed value",
"Water is compressible",
"The flow is laminar"
],
"a": 1,
"w": "Small bench pumps have large relative losses, and this close-coupled pump is far from its best size. Using an assumed η_em = 0.85 also hides how the motor efficiency changes with load."
},
{
"q": "When you scale the best efficiency point from the lowest to the highest speed with the affinity laws, the efficiency your data give there is close to, but not exactly, the low-speed maximum. Why?",
"o": [
"The affinity laws are only exact for perfect similarity; Reynolds-number effects, fixed mechanical losses and reading error shift the efficiency slightly",
"The affinity laws do not apply to centrifugal pumps",
"Speed was not changed",
"Efficiency is always the same at every flow"
],
"a": 0,
"w": "The laws assume dynamic similarity. In a real pump, friction and leakage do not scale exactly with N, so efficiency usually rises a little with speed."
},
{
"q": "For a geometrically similar pump with a 1.15D impeller at the same speed, the flow and head at corresponding points change by:",
"o": [
"Q × 1.15, H × 1.15",
"Q × 1.52, H × 1.32",
"Q × 1.32, H × 1.52",
"Q × 2.01, H × 1.75"
],
"a": 1,
"w": "Q ∝ D³ = 1.15³ = 1.52 and H ∝ D² = 1.15² = 1.32. (For a trimmed impeller in the same casing, Q ∝ D is often used instead.)"
},
{
"q": "As Q increases at a fixed speed, the NPSH available at the pump inlet:",
"o": [
"Increases",
"Decreases, because the suction pressure falls with rising velocity and losses",
"Stays the same",
"Becomes negative at once"
],
"a": 1,
"w": "P₁ falls roughly with Q², and the gain in velocity head is smaller than the pressure fall, so NPSHₐ drops while NPSH required rises. Cavitation risk is greatest at high flow."
},
{
"q": "Which of your three flow measurements is the least precise?",
"o": [
"Timed volume in the measuring tank",
"Rotameter",
"V-notch scale on the weir channel",
"They are all equally precise"
],
"a": 2,
"w": "The V-notch scale is a crude indication: Q ∝ h^2.5, the scale is coarse and the level lags and ripples. The timed volume is the reference."
},
{
"q": "Why does the procedure put 60 to 70 % of the readings in the first half of the Δp range?",
"o": [
"Because the pump is unstable at high flow",
"Near shut-off the head changes little with flow, so the first half of Δp covers most of the flow range; this spreads the readings more evenly in Q",
"To save time",
"The rotameter only reads at low flow"
],
"a": 1,
"w": "The H-Q curve is flat at low flow, so equal steps in pressure would bunch the points at high flow and leave a gap at low flow."
},
{
"q": "To reduce the error in the timed flow rate, you should:",
"o": [
"Collect a larger volume and repeat the timing",
"Use the smallest volume possible",
"Time with the ball valve open",
"Read the sight glass from above"
],
"a": 0,
"w": "Reaction-time error is a fixed fraction of a second, so a longer collection time and a repeat timing make it relatively smaller."
},
{
"q": "The wattmeter reads 80 W and W_h = 15 W. With η_em = 0.85, η_o is about",
"o": [
"19 %",
"22 %",
"26 %",
"85 %"
],
"a": 1,
"w": "W_SH = 0.85 × 80 = 68 W; η_o = 15/68 ≈ 0.22."
},
{
"q": "At 60 rps the head at a point is 6.0 m. At 50 rps the corresponding head is about",
"o": [
"5.0 m",
"4.2 m",
"3.5 m",
"7.2 m"
],
"a": 1,
"w": "6.0 × (50/60)² ≈ 4.2 m."
},
{
"q": "The best efficiency flow is 0.25 L/s at 60 rps. At 45 rps it is about",
"o": [
"0.14 L/s",
"0.33 L/s",
"0.19 L/s",
"0.25 L/s"
],
"a": 2,
"w": "Q ∝ N: 0.25 × 45/60 ≈ 0.19 L/s."
},
{
"q": "Doubling the speed multiplies the shaft power at a corresponding point by",
"o": [
"2",
"8",
"4",
"16"
],
"a": 1,
"w": "W ∝ N³."
},
{
"q": "A run has η_o = 0.20 and W_SH = 60 W. The hydraulic power is",
"o": [
"12 W",
"300 W",
"60 W",
"3 W"
],
"a": 0,
"w": "W_h = η_o × W_SH = 0.20 × 60 = 12 W."
},
{
"q": "At high flow the manometric head falls away quickly because",
"o": [
"friction and shock losses inside the pump rise with flow",
"the motor speeds up",
"the suction gauge is wrong",
"the water gets colder"
],
"a": 0,
"w": "The ideal head falls with Q and internal losses grow with Q²."
}
]
}
});
