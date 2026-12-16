/* Question banks for this lab. Each attempt draws n questions from the bank (see mountQuiz in assets/che2003.js). */
window.CHE_QZ_CFG=({
"pre": {
"el": "#preQ",
"n": 8,
"bank": [
{"q":"A Brookfield viscometer measures","o":["the time for a ball to fall a set distance","the torque needed to turn a spindle at a set speed in the sample","the pressure drop along a capillary","the height a liquid climbs a tube"],"a":1,"w":"A calibrated spring measures the viscous drag torque on the spindle; the display shows it as a percentage of full scale."},
{"q":"On a Brookfield LV, the viscosity in cP is","o":["% torque × the spindle multiplier, which gives the shear stress","% torque × a factor that depends on both the spindle and the speed","the % torque itself","% torque divided by the speed in rpm"],"a":1,"w":"Factor = full scale at 60 rpm × 60/(100 N). % torque × factor is a viscosity, not a shear stress."},
{"q":"Spindle LV-2 has a full scale of 500 cP at 60 rpm. What is its full scale at 6 rpm?","o":["50 cP","500 cP","5000 cP","3000 cP"],"a":2,"w":"Full scale is inversely proportional to speed: 500 × 60/6 = 5000 cP."},
{"q":"Brookfield recommends keeping readings between","o":["0 and 10 % torque","10 and 100 % torque","50 and 150 % torque","any value, as long as the display is steady"],"a":1,"w":"The accuracy is ±1 % of full scale, so a 5 % reading can be 20 % in error. Above 100 % the display shows EEEE."},
{"q":"Water is about 1 cP. With spindle LV-1 at 60 rpm (full scale 100 cP), the reading would be about","o":["1 %, too low to use; the UL adapter is needed","10 %, just usable","50 %","100 %"],"a":0,"w":"The UL adapter has a full scale of 10 cP at 60 rpm, so water reads about 10 to 17 % at 60 to 100 rpm."},
{"q":"If a reading is too low (under 10 %), you should","o":["use a smaller spindle or a slower speed","use a larger spindle or a faster speed","raise the bath temperature","record it anyway"],"a":1,"w":"A larger spindle or a faster speed gives a smaller full scale, so the same viscosity reads a higher percentage."},
{"q":"A Newtonian liquid measured at several speeds on one spindle gives","o":["the same viscosity at every speed","a viscosity that falls as the speed rises","a viscosity that rises as the speed rises","no reading above 10 rpm"],"a":0,"w":"The torque is proportional to speed, so % × factor is constant."},
{"q":"For a shear-thinning (pseudoplastic) sample, the apparent viscosity on the Brookfield","o":["is the same at every speed","falls as the spindle speed rises","rises as the spindle speed rises","depends only on the spindle"],"a":1,"w":"So always report the spindle, speed and temperature with an apparent viscosity."},
{"q":"Why must the spindle be lowered to the groove on its shaft?","o":["The factors assume that immersion depth","It stops the spindle wobbling","It keeps the sample warm","It sets the speed"],"a":0,"w":"A shallower or deeper spindle changes the wetted area and so the torque."},
{"q":"How does the viscosity of glycerol change from 20 °C to 30 °C?","o":["It roughly halves","It rises by about 10 %","It stays the same","It falls by about 1 %"],"a":0,"w":"Glycerol is very temperature-sensitive: about 1.41 Pa·s at 20 °C and 0.61 Pa·s at 30 °C. Control the temperature."},
{"q":"Palmolive dishwashing liquid and palm oil are","o":["the same sample","different: one is a surfactant solution in water, the other a vegetable oil","both Newtonian with the same viscosity","both too thin to measure"],"a":1,"w":"Say exactly what each sample is, including its concentration."},
{"q":"For a power-law fluid, the slope of log(% torque) against log N on one spindle gives","o":["the consistency K","the flow index n","the yield stress","the viscosity at 1 rpm"],"a":1,"w":"In any fixed geometry the torque is proportional to Nⁿ."}
]
},
"post": {
"el": "#postQ",
"n": 8,
"bank": [
{"num":"fs"},
{"num":"gly"},
{"num":"water"},
{"num":"n"},
{"q":"Your glycerol reading on LV-2 at 60 rpm showed EEEE. The best next step is","o":["slow the motor to 30 rpm or less, or change to LV-3","speed up to 100 rpm","change to the UL adapter","record 100 %"],"a":0,"w":"A slower speed or a smaller spindle raises the full scale."},
{"q":"The flow index you found for xanthan gum is well below 1. This means","o":["it is shear-thickening","it is strongly shear-thinning: the apparent viscosity falls steeply with speed","it is Newtonian","it has a yield stress only"],"a":1,"w":"Xanthan solutions typically have n of 0.2 to 0.4."},
{"q":"A student wrote τ = % torque × multiplier for the Brookfield. What is wrong?","o":["Nothing","% torque × factor is a viscosity in cP; the shear stress needs a defined shear rate, as with the UL adapter, τ = μ × 1.223 N","The multiplier should be divided","Torque has no units"],"a":1,"w":"With disc spindles the shear rate is not uniform, so a single τ is not defined."},
{"q":"Why did the readings at 0.3 rpm take much longer to settle?","o":["The motor is weaker","The spindle has to turn a few times before the spring and flow are steady, and at 0.3 rpm one turn takes 200 s","The bath was off","The display is slower at low speed"],"a":1,"w":"Wait at least two or three revolutions at low speeds."},
{"q":"Your apparent viscosity of the dishwashing liquid on LV-2 differs from a friend's on LV-3 at the same speed. The most likely reason is","o":["one of you made an error","the liquid is shear-thinning and the two spindles shear it at different rates","the factors are wrong","the temperatures were the same"],"a":1,"w":"For non-Newtonian liquids, compare only at the same spindle, speed and temperature."},
{"q":"A plot of ln μ against 1/T (T in kelvin) for glycerol is a straight line. Its slope gives","o":["the flow index","E/R in the Andrade (Arrhenius) equation μ = A e<sup>E/RT</sup>","the full scale","the shear rate"],"a":1,"w":"For glycerol E is about 60 kJ/mol."},
{"q":"For water a student proposed spindle LV-1 at 12 rpm. Expect","o":["about 50 % torque","about 0.2 % torque: useless; use the UL adapter at 60 to 100 rpm","EEEE","exactly 10 %"],"a":1,"w":"Full scale for LV-1 at 12 rpm is 500 cP, so 1 cP is 0.2 %."}
]
}
});
CHE_QZ_CFG.post.num=k=>window.CHE_NUM?window.CHE_NUM(k):{};
CHE.mountQuiz(CHE_QZ_CFG);
