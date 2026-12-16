/* Question banks for this lab. Each attempt draws n questions from the bank (see mountQuiz in assets/che2003.js). */
CHE.mountQuiz({
"pre": {
"el": "#q-pre",
"n": 8,
"bank": [
{
"q": "Water with ν = 0.85 × 10⁻⁶ m²/s flows at 0.5 m/s through the 3.0 mm test pipe. The Reynolds number and regime are:",
"o": [
"Re ≈ 176, laminar",
"Re ≈ 1 760, laminar",
"Re ≈ 17 600, turbulent",
"Re ≈ 5 900, turbulent"
],
"a": 1,
"w": "Re = VD/ν = 0.5 × 0.003 / 0.85×10⁻⁶ ≈ 1 760, below about 2 000, so laminar."
},
{
"q": "In fully developed laminar flow, the head loss h<sub>f</sub> is proportional to:",
"o": [
"V",
"V^1.75",
"V²",
"√V"
],
"a": 0,
"w": "Poiseuille: i = 32νV/(gD²), so h<sub>f</sub> ∝ V. On a log i–log V plot the laminar slope is 1."
},
{
"q": "With the Darcy equation written as h<sub>f</sub> = 4fLV²/(2gD), the laminar friction factor is:",
"o": [
"f = 64/Re",
"f = 16/Re",
"f = 0.079/Re^¼",
"f = 32/Re"
],
"a": 1,
"w": "Equating 32νV/(gD²) with 4fV²/(2gD) gives f = 8ν/(VD) × 2 = 16/Re. The Darcy factor λ = 4f is 64/Re."
},
{
"q": "Why are the pressure tappings about 45 diameters from the inlet and 40 from the outlet?",
"o": [
"To make the manometer lines shorter",
"So entrance and exit effects die out and the flow between the tappings is fully developed",
"To raise the Reynolds number",
"So the needle valve does not affect the flow rate"
],
"a": 1,
"w": "Near the inlet the velocity profile is still developing and the loss per metre is higher. Placing tappings away from both ends measures only fully developed pipe friction."
},
{
"q": "On the water–mercury U-tube, 1 mm of mercury differential equals 12.6 mm of water, not 13.6 mm, because:",
"o": [
"Mercury expands with temperature",
"Both limbs have water above the mercury, so the effective density difference is (13.6 − 1)",
"The scale is in inches",
"The pipe is horizontal"
],
"a": 1,
"w": "The manometer balances mercury against water: Δp = (ρ<sub>Hg</sub> − ρ<sub>w</sub>) g Δh<sub>Hg</sub>, so Δh<sub>water</sub> = (13.6 − 1) Δh<sub>Hg</sub> = 12.6 Δh<sub>Hg</sub>."
},
{
"q": "Before taking readings, both limbs of the manometer read differently with no flow. You should:",
"o": [
"Record the difference and carry on",
"Bleed the air from the tubes again until the limbs agree",
"Open the needle valve fully",
"Switch to the mercury manometer"
],
"a": 1,
"w": "With no flow there is no friction loss, so a difference means trapped air. Air bubbles give false and sluggish readings, so bleed again."
},
{
"q": "The procedure starts at full flow and closes the needle valve in stages. Why reduce the flow rather than increase it?",
"o": [
"It saves water",
"The change from turbulent to laminar on falling flow happens reliably near Re ≈ 2000, while on rising flow it depends on disturbances",
"The pump cannot start against a closed valve",
"The temperature stays constant"
],
"a": 1,
"w": "On rising flow laminar flow can persist to much higher Re if the supply is quiet. On falling flow the transition is reproducible at about Re = 2000."
},
{
"q": "150 mL is collected in 30 s from the 3.0 mm pipe. The mean velocity is about:",
"o": [
"0.071 m/s",
"0.21 m/s",
"0.71 m/s",
"7.1 m/s"
],
"a": 2,
"w": "Q = 150×10⁻⁶ / 30 = 5.0×10⁻⁶ m³/s. A = π(0.003)²/4 = 7.07×10⁻⁶ m². V = Q/A ≈ 0.71 m/s."
},
{
"q": "60 mL is collected in 30 s from the 3.0 mm pipe. The mean velocity is about",
"o": [
"0.71 m/s",
"2.8 m/s",
"0.28 m/s",
"0.028 m/s"
],
"a": 2,
"w": "Q = 2.0 × 10⁻⁶ m³/s; A = π(0.003)²/4 = 7.07 × 10⁻⁶ m²; V = 0.28 m/s."
},
{
"q": "The hydraulic gradient i is",
"o": [
"h_f/L",
"V/L",
"L/h_f",
"h_f × L"
],
"a": 0,
"w": "i = head loss per unit length of pipe."
},
{
"q": "Part B uses the mercury U-tube rather than the water manometer because",
"o": [
"mercury is easier to read",
"the water manometer is only for air",
"the turbulent head losses are too large for the ±250 mm water manometer",
"Part B is laminar"
],
"a": 2,
"w": "The manual isolates the water manometer in Part B for this reason."
},
{
"q": "With h_f = 4fLV²/(2gD), the Darcy (Moody) friction factor equals",
"o": [
"f",
"f/4",
"16/f",
"4f"
],
"a": 3,
"w": "Fanning f is a quarter of the Darcy factor."
},
{
"q": "By f = 16/Re, the laminar Fanning friction factor at Re = 1000 is",
"o": [
"0.064",
"0.016",
"0.16",
"16"
],
"a": 1,
"w": "16/1000 = 0.016."
},
{
"q": "The water temperature is recorded because",
"o": [
"ν changes with temperature, which changes Re",
"the manometer scale expands",
"the pipe diameter changes noticeably",
"mercury boils near 30 °C"
],
"a": 0,
"w": "Viscosity of water falls about 2 % per °C."
},
{
"q": "In laminar flow, doubling the velocity multiplies the head loss by",
"o": [
"4",
"3.4",
"2",
"1"
],
"a": 2,
"w": "h_f ∝ V in laminar flow (Poiseuille)."
},
{
"q": "The Reynolds number used in this exercise is",
"o": [
"Re = VL/ν",
"Re = h_f/L",
"Re = VD/ν",
"Re = ρV/D"
],
"a": 2,
"w": "D is the 3.0 mm pipe bore."
}
]
},
"post": {
"el": "#q-post",
"n": 8,
"bank": [
{
"q": "On your log i–log V graph the turbulent points have a slope of about 1.75. This tells you:",
"o": [
"The pipe is very rough",
"h<sub>f</sub> ∝ V^1.75, as expected for a smooth pipe in the Blasius range",
"The flow is laminar",
"The manometer was misread"
],
"a": 1,
"w": "Smooth pipes give n ≈ 1.75 (Blasius). Very rough pipes or very high Re approach n = 2."
},
{
"q": "Your laminar i/V slope is 5 % above the Poiseuille value 32ν/(gD²). The most likely single cause is:",
"o": [
"g is not 9.81",
"The real bore is slightly less than 3.0 mm",
"The flow was turbulent",
"The cylinder was too large"
],
"a": 1,
"w": "For a measured Q, i ∝ Q/D⁴ in laminar flow, so a bore just 1.3 % below 3.0 mm raises the slope by about 5 %. Bore tolerance matters a lot in a 3 mm tube."
},
{
"q": "Near the transition the manometer kept jumping between two levels. The reason is:",
"o": [
"Air in the lines",
"The flow switches between laminar and turbulent (intermittent puffs), and turbulent flow has a higher loss",
"The pump was cavitating",
"The thermometer was wrong"
],
"a": 1,
"w": "In the transition zone turbulent puffs come and go. Each puff raises the friction loss, so the differential flickers. Average over time, and expect scatter there."
},
{
"q": "Reducing the flow, your points leave the laminar line at about Re = 2 100. A classmate who increased the flow found laminar flow up to 3 200. This is because:",
"o": [
"One of you made an error",
"Laminar flow can persist above Re 2000 on rising flow in a quiet system; the lower critical Re is found on falling flow",
"The pipe changed diameter",
"Mercury was used"
],
"a": 1,
"w": "The upper critical Re depends on disturbances and can be much higher. The lower critical Re, about 2000, is the reliable one, which is why the procedure reduces the flow. (The extrapolated laminar and turbulent lines cross lower, near Re = 1 200, so read the critical Re where the points leave the laminar line.)"
},
{
"q": "A Part B run reads h₁ + h₂ = 300 mm of mercury. The friction head loss is:",
"o": [
"300 mm water",
"3.78 m water",
"4.08 m water",
"23.8 mm water"
],
"a": 1,
"w": "h<sub>f</sub> = 300 × 12.6 = 3 780 mm = 3.78 m of water. The water manometer (±250 mm) could never show this, which is why it is isolated in Part B."
},
{
"q": "By Blasius, the Fanning friction factor at Re = 10 000 is:",
"o": [
"0.0079",
"0.0316",
"0.0016",
"0.079"
],
"a": 0,
"w": "f = 0.079 / 10 000^¼ = 0.079 / 10 = 0.0079. The Darcy factor would be 4f = 0.0316."
},
{
"q": "The water warmed from 26 °C to 28 °C during your runs, but you used ν at 26 °C for all of them. Your Re for the last runs is:",
"o": [
"About 4 % too low",
"About 4 % too high",
"Exactly right",
"About 40 % too low"
],
"a": 0,
"w": "ν falls from about 0.873 to 0.836 × 10⁻⁶ m²/s, about 4 %. Using the 26 °C value overstates ν, so Re = VD/ν comes out about 4 % low. Record θ for each run."
},
{
"q": "Your laminar points lie on f = 16/Re but the turbulent points lie slightly above the Blasius line. A reasonable explanation is:",
"o": [
"The test pipe is not perfectly smooth, so turbulent f is a little higher",
"Laminar flow theory is wrong",
"The cylinder overflowed",
"Mercury density is 12.6"
],
"a": 0,
"w": "Laminar friction does not depend on roughness, but turbulent friction does. Small roughness or tolerances raise turbulent f slightly above the smooth-pipe Blasius line."
},
{
"q": "Poiseuille's law (h_f = 32νLV/(gD²)) for ν = 0.85 × 10⁻⁶ m²/s, L = 524 mm, V = 0.5 m/s, D = 3.0 mm gives h_f of about",
"o": [
"8.1 mm water",
"810 mm water",
"40 mm water",
"81 mm water"
],
"a": 3,
"w": "32 × 0.85 × 10⁻⁶ × 0.524 × 0.5/(9.784 × 9 × 10⁻⁶) ≈ 0.081 m."
},
{
"q": "A Part B reading of 50 mm of mercury is a friction head loss of",
"o": [
"680 mm water",
"50 mm water",
"4.0 mm water",
"630 mm water"
],
"a": 3,
"w": "50 × 12.6 = 630 mm water."
},
{
"q": "By Blasius (f = 0.079Re^−0.25), the Fanning friction factor at Re = 5000 is about",
"o": [
"0.0094",
"0.0032",
"0.038",
"0.079"
],
"a": 0,
"w": "5000^0.25 ≈ 8.41; 0.079/8.41 ≈ 0.0094."
},
{
"q": "In smooth-pipe turbulent flow (h_f ∝ V^1.75), doubling V multiplies h_f by about",
"o": [
"3.4",
"2",
"4",
"1.75"
],
"a": 0,
"w": "2^1.75 ≈ 3.36."
},
{
"q": "On a log i – log V plot, the laminar points have a slope of about",
"o": [
"1",
"1.75",
"2",
"0.5"
],
"a": 0,
"w": "i ∝ V in laminar flow."
},
{
"q": "Laminar flow persisted well above Re = 2000 as you increased the flow because",
"o": [
"the supply was quiet, so disturbances that trigger transition were small",
"the manometer was wrong",
"the water got colder",
"Re cannot exceed 2000 in a 3 mm pipe"
],
"a": 0,
"w": "With increasing flow, transition depends on how disturbance-free the supply is."
}
]
}
});
