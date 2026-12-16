/* Question banks for this lab. Each attempt draws n questions from the bank (see mountQuiz in assets/che2003.js). */
window.CHE_QZ_CFG=({
"pre": {
"el": "#preQ",
"n": 8,
"bank": [
{
"q": "The Bourdon gauge reads 4 bar and atmospheric pressure is 1.013 bar. What absolute pressure do you use with the steam tables?",
"o": [
"4.000 bar",
"5.013 bar",
"2.987 bar",
"3.987 bar"
],
"a": 1,
"w": "A Bourdon gauge reads gauge pressure, so absolute = 4 + 1.013 = 5.013 bar."
},
{
"q": "Why must steam issue freely from the level cock before you close it?",
"o": [
"To check the heater works",
"To expel the air, so the space above the water holds only steam",
"To fill the thermometer pocket",
"To bring the gauge to zero"
],
"a": 1,
"w": "Air left inside adds its own partial pressure (Dalton’s law), so the gauge would read more than the saturation pressure at that temperature."
},
{
"q": "Why can the Clausius-Clapeyron equation be simplified to dp/dT = h_fg / (T·v_g)?",
"o": [
"Because h_g is much larger than h_f",
"Because v_g is much larger than v_f",
"Because steam is an ideal gas",
"Because T is in kelvin"
],
"a": 1,
"w": "v_g − v_f ≈ v_g, since saturated vapour occupies hundreds of times the volume of the liquid."
},
{
"q": "With h_fg in kJ/kg, v_g in m³/kg and T in K, h_fg / (T·v_g) comes out in:",
"o": [
"bar/K",
"kPa/K",
"Pa/K",
"kJ/K"
],
"a": 1,
"w": "kJ/m³ is the same as kPa, so the gradient is in kPa/K. Divide by 100 for bar/K."
},
{
"q": "From the steam tables, the saturation temperature at 5 bar absolute is closest to:",
"o": [
"100.0 °C",
"133.5 °C",
"151.8 °C",
"179.9 °C"
],
"a": 2,
"w": "Tsat at 0.5 MPa is 151.8 °C. 179.9 °C is the value at 10 bar."
},
{
"q": "When may you open the water level cock or remove the filler plug?",
"o": [
"Any time the heater is off",
"Only when the gauge reads zero",
"Whenever the safety valve has lifted",
"Once the temperature falls below 150 °C"
],
"a": 1,
"w": "Under pressure, superheated water flashes to steam and can spray-scald. Open them only at 0 bar gauge."
},
{
"q": "What is the highest pressure you take the boiler to in this experiment?",
"o": [
"10 bar gauge",
"17 bar gauge",
"18.5 bar gauge",
"25 bar gauge"
],
"a": 1,
"w": "17 bar gauge is the maximum working pressure. The safety valve is set at 18.5 ± 1 bar and is not part of the procedure."
},
{
"q": "Why are temperatures recorded with pressure both increasing and decreasing?",
"o": [
"The thermometer lags the steam, so the two errors are opposite and the mean cancels most of it",
"The steam tables only apply to cooling",
"The gauge only works in one direction",
"To double the heater power"
],
"a": 0,
"w": "Thermometer lag makes rising readings low and falling readings high, so the two runs bracket the true value."
},
{
"q": "The gauge reads 7 bar and the barometer gives 1.013 bar. From the steam table the saturation temperature is about",
"o": [
"165 °C",
"175 °C",
"100 °C",
"170 °C"
],
"a": 3,
"w": "p_abs = 8.013 bar; T_sat at 8 bar ≈ 170.4 °C."
},
{
"q": "While the boiler heats up, the thermometer in its pocket reads",
"o": [
"slightly high",
"exactly the saturation temperature",
"the air temperature",
"slightly low, because it lags behind"
],
"a": 3,
"w": "The pocket lags a changing temperature: low while heating, high while cooling."
},
{
"q": "Why is v_f neglected compared with v_g?",
"o": [
"v_f is negative",
"The liquid is incompressible",
"The steam tables do not list v_f",
"Saturated vapour occupies hundreds of times the volume of the liquid"
],
"a": 3,
"w": "At these pressures v_g is at least about 100 times v_f."
},
{
"q": "The maximum working temperature of the P5700 boiler is",
"o": [
"100 °C",
"170 °C",
"207 °C",
"300 °C"
],
"a": 2,
"w": "From the apparatus list: 17 bar gauge, 207 °C."
},
{
"q": "A Fortin barometer reads 760 mm Hg with its attached thermometer at 30 °C. The corrected pressure is about",
"o": [
"1.013 bar",
"1.004 bar",
"1.008 bar",
"1.018 bar"
],
"a": 2,
"w": "760 × (1 − 0.000163 × 30) = 756.3 mm; × 0.133322 kPa/mm = 100.8 kPa."
},
{
"q": "If air is left in the boiler, the gauge reads more than the steam's saturation pressure because",
"o": [
"air is denser than steam",
"the heater runs hotter",
"the air adds its own partial pressure (Dalton's law)",
"the gauge is calibrated for air"
],
"a": 2,
"w": "Total pressure = steam pressure + air partial pressure."
},
{
"q": "The thermometer pocket holds a little heat-transmitting fluid so that",
"o": [
"the thermometer cannot break",
"the thermometer is in good thermal contact with the boiler",
"the steam cannot escape",
"the reading is corrected for pressure"
],
"a": 1,
"w": "Good contact reduces the lag of the reading."
},
{
"q": "From the steam table at 10 bar abs (T = 179.89 °C, v_g = 0.1943 m³/kg, h_fg = 2014.4 kJ/kg), equation (3) gives dp/dT of about",
"o": [
"2.3 bar/K",
"0.023 bar/K",
"11 bar/K",
"0.23 bar/K"
],
"a": 3,
"w": "2014.4/(453.04 × 0.1943) ≈ 22.9 kPa/K = 0.229 bar/K."
}
]
},
"post": {
"el": "#postQ",
"n": 8,
"bank": [
{
"num": "ts"
},
{
"num": "cc"
},
{
"num": "ge"
},
{
"q": "Most of your increasing-pressure temperatures are below the steam table value. The most likely cause is:",
"o": [
"Thermometer lag while the temperature is rising",
"Heat loss through the lagging",
"Barometric pressure changing",
"The safety valve leaking"
],
"a": 0,
"w": "The thermometer in its pocket always trails a rising temperature. The decreasing-pressure readings err the other way."
},
{
"q": "A group closed the level cock before the air was expelled. Compared with the steam tables, their temperature at each gauge reading will be:",
"o": [
"Lower",
"Higher",
"The same",
"Unaffected below 5 bar"
],
"a": 0,
"w": "Part of each gauge reading is the partial pressure of the air, so the steam is at a lower saturation pressure and temperature than the gauge suggests."
},
{
"q": "Why does dp/dT rise steeply with pressure?",
"o": [
"v_g falls much faster than h_fg/T as pressure rises",
"h_fg rises with pressure",
"The gauge becomes less accurate",
"Air dissolves in the water"
],
"a": 0,
"w": "v_g drops from about 1.67 m³/kg at 1 bar to about 0.11 m³/kg at 18 bar, while h_fg falls only from 2256 to about 1910 kJ/kg."
},
{
"q": "Using 1 bar instead of a corrected barometer reading of 1.015 bar shifts every absolute pressure by 0.015 bar. Where does this matter most?",
"o": [
"At low gauge pressures",
"At high gauge pressures",
"Equally everywhere",
"Nowhere, because it cancels"
],
"a": 0,
"w": "0.015 bar is 0.75 % of 2 bar but under 0.1 % of 18 bar, and dp/dT is smallest at low pressure, so the temperature error is largest there too."
},
{
"q": "Which is the least likely source of error in this experiment?",
"o": [
"Errors in the published steam tables",
"Zero error in the Bourdon gauge",
"Parallax reading the thermometer",
"Air left in the boiler"
],
"a": 0,
"w": "Modern steam tables (IAPWS-IF97) are far more accurate than any reading you can take on this rig."
},
{
"q": "Using the table values at 9 and 11 bar abs (175.36 and 184.07 °C), the measured-style gradient at 10 bar is about",
"o": [
"0.11 bar/K",
"2.0 bar/K",
"0.46 bar/K",
"0.23 bar/K"
],
"a": 3,
"w": "2 bar/8.71 K ≈ 0.23 bar/K, matching the Clausius–Clapeyron value."
},
{
"q": "Equation (3) at 2 bar abs (T = 120.21 °C, v_g = 0.8857 m³/kg, h_fg = 2201.6 kJ/kg) gives dp/dT of about",
"o": [
"0.63 bar/K",
"0.0063 bar/K",
"0.23 bar/K",
"0.063 bar/K"
],
"a": 3,
"w": "2201.6/(393.36 × 0.8857) ≈ 6.3 kPa/K."
},
{
"q": "At 8 bar abs you read 169.5 °C heating and 171.3 °C cooling. The best estimate of the saturation temperature is",
"o": [
"169.5 °C",
"170.4 °C, the mean",
"171.3 °C",
"the larger of the two"
],
"a": 1,
"w": "The mean of heating and cooling cancels most of the thermometer lag."
},
{
"q": "Neglecting v_f makes the calculated dp/dT",
"o": [
"slightly high by about 10 %",
"exactly right",
"negative",
"slightly low, by well under 1 % at 10 bar"
],
"a": 3,
"w": "dp/dT = h_fg/(T(v_g − v_f)); using v_g alone gives a slightly larger denominator."
},
{
"q": "Why is the gradient found at several points rather than from one straight line?",
"o": [
"The gauge is non-linear",
"The p–T curve is not linear; its slope rises with pressure",
"The heater power changes",
"The barometer changes during the run"
],
"a": 1,
"w": "v_g falls steeply with pressure, so dp/dT rises."
}
]
}
});
CHE_QZ_CFG.post.num=k=>window.CHE_NUM?window.CHE_NUM(k):{};
CHE.mountQuiz(CHE_QZ_CFG);
