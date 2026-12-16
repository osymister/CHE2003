/* Question banks for this lab. Each attempt draws n questions from the bank (see mountQuiz in assets/che2003.js). */
CHE.mountQuiz({
"pre": {
"el": "#q-pre",
"n": 8,
"bank": [
{
"q": "The Venturi inlet is 25.4 mm and its throat 15.9 mm. How does the throat velocity compare with the inlet velocity?",
"o": [
"About 1.6 times",
"About 2.55 times",
"About 4 times",
"The same"
],
"a": 1,
"w": "Continuity: V₂/V₁ = A₁/A₂ = (25.4/15.9)² ≈ 2.55."
},
{
"q": "Flow through a differential meter is proportional to what power of the manometer differential Δh?",
"o": [
"Δh¹",
"Δh²",
"Δh^½",
"Δh^⅓"
],
"a": 2,
"w": "Q = Cd A₂ √(2gΔh/(1−(A₂/A₁)²)), so Q ∝ √Δh. Doubling the flow quadruples Δh."
},
{
"q": "Why is the orifice Cd (about 0.6) much lower than the Venturi Cd (about 0.98)?",
"o": [
"The orifice bore is larger",
"The jet contracts to a vena contracta smaller than the bore and loses energy in eddies",
"Water is compressed at the orifice",
"The orifice tappings are further apart"
],
"a": 1,
"w": "The sharp edge makes the jet contract below the bore area, and the sudden expansion after it dissipates energy. The Venturi guides the flow smoothly."
},
{
"q": "The weigh beam has a 3:1 lever ratio. You hang the weight stamped 13.6 kg. How much water is collected between the two beam rises?",
"o": [
"4.53 kg",
"13.6 kg",
"27.2 kg",
"40.8 kg"
],
"a": 1,
"w": "The stamped values already allow for the 3:1 ratio, so the water collected is 13.6 kg. The weight itself has a mass of about 4.53 kg."
},
{
"q": "Water at 27 °C (ν ≈ 0.86 × 10⁻⁶ m²/s) flows at 0.5 m/s in the 25.4 mm inlet. The flow is:",
"o": [
"Laminar, Re ≈ 1 500",
"Turbulent, Re ≈ 14 800",
"Turbulent, Re ≈ 148 000",
"Laminar, Re ≈ 5 900"
],
"a": 1,
"w": "Re = VD/ν = 0.5 × 0.0254 / 0.86×10⁻⁶ ≈ 14 800, well above about 4 000, so turbulent."
},
{
"q": "A manometer difference of 250 mm of water is a pressure difference of about:",
"o": [
"0.25 kPa",
"2.44 kPa",
"24.5 kPa",
"250 Pa"
],
"a": 1,
"w": "Δp = ρgΔh = 997 × 9.784 × 0.25 ≈ 2 440 Pa."
},
{
"q": "Why do you set h₁ to about 350 mm with the air valve at the highest flow?",
"o": [
"To calibrate the rotameter",
"So that all eight levels stay on the 0 to 380 mm scale over the whole range",
"To remove the need for a zero reading",
"To raise the pump pressure"
],
"a": 1,
"w": "At full flow the levels are spread furthest apart. Placing h₁ near the top of the scale keeps h₂ above zero, and at lower flows every level moves towards the middle."
},
{
"q": "A rotameter works on which principle?",
"o": [
"Constant area, the pressure drop varies with flow",
"Variable area: the float rises until the annular gap passes the flow at a nearly constant pressure drop",
"A spinning turbine counts the flow",
"A magnetic field measures velocity"
],
"a": 1,
"w": "The tube is tapered, so the higher the float, the larger the annulus. The float settles where the pressure difference across it balances its weight."
},
{
"q": "The orifice is 22.2 mm in a 50.8 mm pipe. The area ratio A₂/A₁ is about",
"o": [
"0.44",
"2.29",
"0.19",
"0.04"
],
"a": 2,
"w": "A₂/A₁ = (22.2/50.8)² = 0.437² ≈ 0.19."
},
{
"q": "13.6 kg of water (ρ = 997 kg/m³) is collected in 40.0 s. The actual flow rate is about",
"o": [
"0.34 L/s",
"3.4 L/s",
"0.11 L/s",
"1.02 L/s"
],
"a": 0,
"w": "Q = m/(ρt) = 13.6/(997 × 40.0) = 3.41 × 10⁻⁴ m³/s."
},
{
"q": "If the flow through the Venturi is doubled, the manometer differential Δh becomes",
"o": [
"four times larger",
"twice as large",
"half as large",
"unchanged"
],
"a": 0,
"w": "Q ∝ √Δh, so Δh ∝ Q²."
},
{
"q": "A coefficient of discharge greater than 1",
"o": [
"is normal for a Venturi",
"means the flow is laminar",
"is physically impossible, so it points to a reading error",
"means the orifice is too small"
],
"a": 2,
"w": "C_d compares actual with ideal flow; real flow cannot exceed the ideal."
},
{
"q": "To raise all eight manometer levels together, you",
"o": [
"release air through the air valve",
"admit air through the air valve",
"close the supply valve",
"open the weigh tank drain"
],
"a": 0,
"w": "Releasing air lowers the manifold pressure on the water columns, so they rise."
},
{
"q": "The zero-flow reading of the eight tubes is taken so that",
"o": [
"the weigh tank can be tared",
"the rotameter float settles",
"scale offsets between tubes can be removed",
"the temperature can be read"
],
"a": 2,
"w": "With no flow every level should agree; any difference is an offset."
},
{
"q": "The rotameter is called a variable-area meter because",
"o": [
"its tube has a fixed throat",
"the float rises until the annular gap passes the flow at a nearly constant pressure drop",
"the manometer reading varies with area",
"it measures velocity at one point"
],
"a": 1,
"w": "The gap area changes with float height; the pressure drop across the float stays nearly constant."
},
{
"q": "The flow regime in this apparatus is judged from",
"o": [
"the rotameter reading alone",
"the weigh tank time",
"the orifice C_d",
"Re = V₁D₁/ν based on the 25.4 mm inlet"
],
"a": 3,
"w": "The manual defines Re with the inlet velocity and diameter."
}
]
},
"post": {
"el": "#q-post",
"n": 8,
"bank": [
{
"q": "A 2 % error in Δh produces roughly what error in the calculated flow rate?",
"o": [
"4 %",
"2 %",
"1 %",
"0.5 %"
],
"a": 2,
"w": "Q ∝ Δh^½, so the relative error halves: 1 %."
},
{
"q": "Your Cd values scatter most at the lowest flows. The main reason is:",
"o": [
"Laminar flow at low flow",
"Δh is small there, so a 1 to 2 mm reading error is a large fraction of it",
"The weigh tank is less accurate at low flow",
"Temperature rises at low flow"
],
"a": 1,
"w": "At low flow Δh may be only 10 to 30 mm, so reading and offset errors of a millimetre or two matter. That is why the zero-flow reading helps."
},
{
"q": "A run gives a Venturi Cd of 1.03. What is the most likely explanation?",
"o": [
"The Venturi creates energy",
"An error in reading Δh or in timing the weigh tank",
"The flow became laminar",
"The orifice is blocked"
],
"a": 1,
"w": "Cd cannot exceed 1 physically. A Δh read too low, or a weigh-tank time that is too short (stopping the watch early), inflates it."
},
{
"q": "On the graph of Q against √Δh through the origin, the slope equals:",
"o": [
"Cd",
"Cd A₂ √(2g/(1−(A₂/A₁)²))",
"A₂/A₁",
"√(2g)"
],
"a": 1,
"w": "Rearranging the meter equation, Cd = slope / (A₂ √(2g/(1−(A₂/A₁)²))). Watch the units if Δh is in mm."
},
{
"q": "Across the gradual enlargement h₄ is higher than h₃, yet energy is lost. How?",
"o": [
"The manometer is faulty",
"The velocity falls, so static head rises; the loss is the ideal rise minus the measured rise",
"Energy is added by the pump",
"Friction raises pressure"
],
"a": 1,
"w": "Bernoulli predicts a static head rise of (V₃² − V₄²)/2g. The measured rise is smaller, and the shortfall is the head loss Kₑ V₁²/2g."
},
{
"q": "For a large cooling-water line where pumping cost matters, the better choice is:",
"o": [
"Orifice plate, because it is cheap to install",
"Venturi meter, because its permanent loss is small",
"Either, since losses are equal",
"Neither can measure water"
],
"a": 1,
"w": "Running cost follows permanent head loss. Your data should show the orifice losing several times more head than the Venturi."
},
{
"q": "Your rotameter calibration graph is close to a straight line. Why?",
"o": [
"The float is weightless",
"In a linearly tapered tube the annular area grows almost in proportion to float height, at a nearly constant pressure drop",
"The flow is laminar",
"The scale is logarithmic"
],
"a": 1,
"w": "With a near-constant pressure drop the flow is roughly proportional to the annular area, which grows almost linearly with height in a gently tapered tube."
},
{
"q": "Why are the head losses expressed as multiples of V₁²/2g?",
"o": [
"To make them larger",
"It gives dimensionless loss coefficients that stay nearly constant with flow in turbulent flow",
"Because V₁ is the throat velocity",
"To include the pump head"
],
"a": 1,
"w": "In turbulent flow, losses scale with the velocity head, so K = h/(V²/2g) is roughly constant and can be compared across flows and fittings."
},
{
"q": "Δh = 200 mm across the Venturi and the weigh tank gives Q = 0.42 L/s. C_d is about",
"o": [
"0.60",
"0.98",
"1.10",
"0.75"
],
"a": 1,
"w": "Ideal Q = A₂√(2gΔh/(1 − 0.392²)) ≈ 1.986 × 10⁻⁴ × 2.15 ≈ 0.427 L/s; C_d = 0.42/0.427 ≈ 0.98."
},
{
"q": "At Q = 0.40 L/s the velocity V₁ in the 25.4 mm inlet is about",
"o": [
"0.20 m/s",
"0.79 m/s",
"1.97 m/s",
"7.9 m/s"
],
"a": 1,
"w": "A₁ = π(0.0254)²/4 = 5.07 × 10⁻⁴ m²; V₁ = 0.40 × 10⁻³/5.07 × 10⁻⁴ ≈ 0.79 m/s."
},
{
"q": "The Venturi loss h₁ − h₃ is 30 mm when V₁²/2g is 100 mm. The loss is",
"o": [
"3.3 velocity heads",
"30 velocity heads",
"0.03 velocity heads",
"0.30 inlet velocity heads"
],
"a": 3,
"w": "30/100 = 0.30."
},
{
"q": "If the flow is halved in turbulent flow, the bend loss h_b becomes about",
"o": [
"half its value",
"a quarter of its value",
"the same",
"twice its value"
],
"a": 1,
"w": "K stays nearly constant and the velocity head falls by 4."
},
{
"q": "The orifice loses far more head than the Venturi because",
"o": [
"the orifice pipe is longer",
"the jet expands suddenly after the vena contracta and dissipates energy in eddies",
"the orifice has a higher C_d",
"the water is warmer at the orifice"
],
"a": 1,
"w": "The Venturi's gentle diffuser recovers most of the pressure; the orifice does not."
},
{
"q": "At a low flow, Δh = 15 mm and you misread it by 1 mm. The error in Q is about",
"o": [
"7 %",
"1 %",
"3 %",
"15 %"
],
"a": 2,
"w": "1/15 ≈ 6.7 % in Δh, halved for Q because Q ∝ √Δh."
}
]
}
});
