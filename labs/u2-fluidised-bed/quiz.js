/* Question banks for this lab. Each attempt draws n questions from the bank (see mountQuiz in assets/che2003.js). */
window.CHE_QZ_CFG=({
"pre": {
"el": "#preQ",
"n": 8,
"bank": [
{"q":"The superficial velocity U in a packed or fluidised bed is","o":["the velocity of the water between the particles","the volumetric flow rate divided by the cross-sectional area of the empty column","the terminal velocity of one particle","the velocity of the bed surface"],"a":1,"w":"U = Q/A. The interstitial velocity is larger, U/ε."},
{"q":"In the laminar region of a packed bed, the Ergun equation says the pressure drop is","o":["proportional to U","proportional to U²","independent of U","proportional to 1/U"],"a":0,"w":"The 150 μU(1 − ε)²/(ε³d²) term dominates at low Reynolds number; this is the Carman–Kozeny form."},
{"q":"Once the bed is fully fluidised, raising the flow further","o":["raises the pressure drop in proportion to U²","leaves the pressure drop almost constant while the bed expands","makes the pressure drop fall to zero","packs the bed tighter"],"a":1,"w":"The bed's buoyant weight per area, m g(1 − ρ/ρ<sub>p</sub>)/A, is all the fluid has to support."},
{"q":"The minimum fluidising velocity U<sub>mf</sub> is where","o":["the drag on the particles just supports their buoyant weight","the particles reach their terminal velocity","the water first flows through the bed","the bed height is greatest"],"a":0,"w":"Above it the bed expands; well above the terminal velocity the particles are carried out."},
{"q":"How does U<sub>mf</sub> change if larger or denser particles are used?","o":["It falls","It rises","It does not change","It depends only on the column diameter"],"a":1,"w":"A heavier particle needs more drag to support it."},
{"q":"The voidage ε of a bed is","o":["the volume of particles divided by the bed volume","the volume of the spaces between particles divided by the total bed volume","the mass of water divided by the mass of beads","the bed height divided by the column height"],"a":1,"w":"Random packings of spheres have ε of about 0.36 to 0.42."},
{"q":"With the carbon tetrachloride manometer (water above the CCl₄), the pressure drop across the bed is","o":["ρ<sub>m</sub> g (h<sub>1</sub> − h<sub>2</sub>)","(ρ<sub>m</sub> − ρ) g (h<sub>1</sub> − h<sub>2</sub>), with ρ<sub>m</sub> = 1600 kg/m³ and ρ the water density","ρ g (h<sub>1</sub> − h<sub>2</sub>)","(ρ<sub>m</sub> + ρ) g (h<sub>1</sub> − h<sub>2</sub>)"],"a":1,"w":"Both limbs carry water above the manometer fluid, so only the density difference counts: 600 kg/m³ for CCl₄, 12 600 kg/m³ for mercury."},
{"q":"Why is U<sub>mf</sub> best read from the decreasing-flow data?","o":["The rotameter is more accurate going down","A freshly packed bed needs extra force to break up, which gives a pressure-drop overshoot on the way up","The water is warmer at the end","The bed height cannot be read going up"],"a":1,"w":"Coming down, the bed settles into a loose packing at ε<sub>mf</sub> and the curve is reproducible."},
{"q":"Why must the bed temperature be recorded?","o":["The glass beads expand","Water viscosity changes by about 2 % per °C, which changes the pressure drop and U<sub>mf</sub>","The rotameter only works at 20 °C","It is not needed"],"a":1,"w":"The viscous term of the Ergun equation is proportional to μ."},
{"q":"What happens if the flow is raised above the particles' terminal velocity?","o":["The bed collapses","The particles are carried out of the top of the column","The pressure drop doubles","Nothing changes"],"a":1,"w":"This is pneumatic or hydraulic conveying, not fluidisation."},
{"q":"For a 0.165 kg bed of glass beads (ρ<sub>p</sub> = 2500 kg/m³) in water, in a column of 26.6 mm bore (A = 5.56 × 10⁻⁴ m²), the fluidised pressure drop is about","o":["175 Pa","1.75 kPa","17.5 kPa","2.9 kPa"],"a":1,"w":"0.165 × 9.81 × (1 − 1000/2500)/5.56 × 10⁻⁴ ≈ 1750 Pa, close to 300 mm on the CCl₄ manometer."},
{"q":"Why is the pump started with the control valve closed?","o":["To prime the rotameter","So the bed is not hit by a sudden surge that can blow it up the column or disturb the packing","To warm the water","To calibrate the manometer"],"a":1,"w":"Open the valve slowly in small steps."}
]
},
"post": {
"el": "#postQ",
"n": 8,
"bank": [
{"num":"dpw"},
{"num":"umax"},
{"num":"emax"},
{"num":"e0"},
{"num":"umf"},
{"q":"Your fluidised pressure drop is a little above m g(1 − ρ/ρ<sub>p</sub>)/A. The most likely reason is","o":["wall friction and the drag of the bed on the column","the beads are lighter than stated","the manometer has mercury in it","the water is too cold"],"a":0,"w":"Small excesses of a few per cent are normal; much larger ones suggest the bed is not fully fluidised or a tapping is blocked."},
{"q":"On increasing flow the pressure drop rose above the bed weight per area just before the bed fluidised, then fell back. This is because","o":["the rotameter stuck","the tapped bed was interlocked and needed extra force to break up","the pump surged","air entered the manometer"],"a":1,"w":"On decreasing flow there is no overshoot."},
{"q":"The Ergun equation with d = 4 mm and ψ = 1 predicts a smaller fixed-bed pressure drop than you measured. Which change brings it closer?","o":["Use a sphericity below 1, so ψd is smaller","Use a larger particle diameter","Ignore the (1 − ε)² term","Use the column diameter instead of d"],"a":0,"w":"Real glass beads are not perfect spheres, and a spread of sizes packs more tightly and raises the resistance."},
{"q":"Draining the bed to measure the voidage also collects water held below the distributor. The voidage you calculate is","o":["too high","too low","unaffected","negative"],"a":0,"w":"Measure the hold-up of the empty column and subtract it, or calculate ε from the bed mass, density and height instead."},
{"q":"The rig has a CCl₄ manometer and a mercury manometer across the bed. Why switch to mercury at high flow?","o":["Mercury reads more precisely at every flow","Near fluidisation the bed needs about 1.75 kPa, which is about 300 mm of CCl₄ and runs the CCl₄ manometer off its scale; mercury reads the same pressure as about 14 mm","Mercury is required by the Ergun equation","The CCl₄ evaporates at high flow"],"a":1,"w":"CCl₄ gives 8.5 times the reading of mercury for the same ΔP, so use it while it stays on scale, and mercury beyond that."},
{"q":"In particulate liquid fluidisation the bed expansion follows U/u<sub>i</sub> = ε<sup>n</sup>. A plot of log U against log ε should be","o":["a straight line of slope n","a horizontal line","a curve with a maximum","a straight line of slope −1"],"a":0,"w":"n is about 2.4 to 4.8, falling as the particle Reynolds number rises."}
]
}
});
CHE_QZ_CFG.post.num=k=>window.CHE_NUM?window.CHE_NUM(k):{};
CHE.mountQuiz(CHE_QZ_CFG);
