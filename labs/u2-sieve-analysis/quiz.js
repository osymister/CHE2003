/* Question banks for this lab. Each attempt draws n questions from the bank (see mountQuiz in assets/che2003.js). */
window.CHE_QZ_CFG=({
"pre": {
"el": "#preQ",
"n": 8,
"bank": [
{"q":"Why is the sample reduced with a riffle splitter rather than scooped from the top of the bag?","o":["Scooping is slower","Fine and coarse grains segregate in the bag, so a scoop is not representative","The splitter dries the sample","The splitter removes the dust"],"a":1,"w":"Quartering and riffle splitting give each grain the same chance of ending up in the test portion."},
{"q":"How are the sieves arranged in the nest?","o":["Smallest aperture at the top, pan at the bottom","Largest aperture at the top, pan at the bottom","Any order, because the masses are added up anyway","Pan at the top so nothing is lost"],"a":1,"w":"Each sieve then retains the grains that are too big for it but passed the one above."},
{"q":"Why is the aggregate oven-dried before it is weighed and sieved?","o":["So the masses are of aggregate only, and damp fines do not stick together or to the mesh","To make it lighter to carry","To kill organisms in the sand","Dry sand is more dense"],"a":0,"w":"The sheet says the sample is dried to constant mass."},
{"q":"The cumulative percent passing a sieve is","o":["the mass on that sieve divided by the initial mass","100 minus the cumulative percent retained on that sieve","the mass in the pan divided by the initial mass","100 minus the percent retained on that sieve alone"],"a":1,"w":"Cumulative retained adds the mass on that sieve and every sieve above it."},
{"q":"The fineness modulus (FM) of a fine aggregate is","o":["the mean grain size in mm","the sum of the cumulative percentages retained on the standard sieves, divided by 100","the percent passing the 0.150 mm sieve","the ratio of coarse to fine aggregate"],"a":1,"w":"FM = Σ cumulative % retained ÷ 100. A larger FM means a coarser material."},
{"q":"A sand with FM below about 2.3 is","o":["very fine, and usually uneconomical because it raises the water demand","very coarse, and gives harsh mixes","ideal for all concrete","not a sand at all"],"a":0,"w":"The sheet gives 2.3 to 3.1 as the useful range."},
{"q":"What is the aperture of a No. 4 sieve?","o":["4 mm","0.425 mm","4.75 mm","2.36 mm"],"a":2,"w":"No. 4 is 4.75 mm; No. 8 is 2.36 mm; No. 16 is 1.18 mm."},
{"q":"If far more sample than the sheet asks for is put on the sieves,","o":["the results are more accurate","the sieves overload: grains cannot reach the mesh, undersize stays behind and the sample looks too coarse","the pan overflows but the percentages are unchanged","only the mass loss changes"],"a":1,"w":"ASTM C136 limits the mass on each sieve for this reason."},
{"q":"If the nest is shaken for too short a time,","o":["the cumulative percent passing comes out too low on the finer sieves","nothing changes once the grains are on the sieves","more mass is lost","the fineness modulus comes out too small"],"a":0,"w":"Undersize grains left on a sieve are counted as retained, so the material looks coarser and FM is too high."},
{"q":"The mass loss on the data sheet is","o":["the mass in the pan","the initial mass minus the total of all the masses retained, pan included","the mass retained on the top sieve","the difference between the fine and coarse samples"],"a":1,"w":"It checks that nothing was spilled, and should be a small fraction of a per cent."},
{"q":"Why are the sieves brushed before the test?","o":["To polish the mesh","To remove grains left in the mesh by earlier tests, which would add mass to this one","To measure the aperture","To warm the sieves"],"a":1,"w":"Trapped grains can make the mass loss come out negative."},
{"q":"Grading curves are plotted on semi-log paper because","o":["the masses are small","the standard apertures form a geometric series, roughly halving from one sieve to the next","percent passing is always logarithmic","it makes the curve straight for every sample"],"a":1,"w":"On a log size axis the sieves are evenly spaced."}
]
},
"post": {
"el": "#postQ",
"n": 8,
"bank": [
{"num":"fm"},
{"num":"p118"},
{"num":"p95"},
{"num":"fmc"},
{"q":"A class worked out the FM of its coarse aggregate as 2.90 using only the 25, 19, 9.5, 4.75 and 2.36 mm sieves. What went wrong?","o":["Nothing: coarse aggregate always has an FM near 3","FM must be summed over the standard series down to 0.150 mm; the coarse aggregate's real FM was nearer 7","They should have divided by 50","FM cannot be found for a coarse aggregate"],"a":1,"w":"Grains in the pan pass every finer sieve, so the cumulative % retained at 2.36 mm is repeated for 1.18, 0.600, 0.300 and 0.150 mm. Typical gravel has FM of 6 to 8."},
{"q":"A class held 1.25 kg of stone on a 200 mm diameter 9.5 mm sieve. The ASTM C136 limit is 2.5 × 9.5 × 0.0285 ≈ 0.68 kg. What should they have done?","o":["Nothing; the limit is only advice","Sieved that fraction in two or more portions, or used a larger sieve","Shaken for one minute only","Removed the 19 mm sieve"],"a":1,"w":"An overloaded sieve holds back grains that should pass."},
{"q":"Most of a coarse aggregate sits between 9.5 and 19 mm, with almost nothing between 2.36 and 9.5 mm. It is","o":["well graded","gap graded (poorly graded)","a fine aggregate","dense graded"],"a":1,"w":"Missing intermediate sizes leave voids that need more cement paste to fill."},
{"q":"The mass loss comes out as −0.001 kg. The most likely cause is","o":["the scale was too accurate","grains from an earlier test were trapped in a sieve and weighed with this sample","the oven was too hot","the shaker ran too long"],"a":1,"w":"Brush the sieves before the test."},
{"q":"A sand's cumulative percent passing is below the lower specification limit at 1.18 and 0.630 mm. The sand is","o":["finer than the specification there","coarser than the specification there","exactly on specification","too wet"],"a":1,"w":"Less passing means more is retained, so the sand is coarse at those sizes."},
{"q":"Using a coarse, gap-graded aggregate in concrete is likely to give","o":["a denser, stronger mix with less cement","a harsh mix with more voids, more bleeding and segregation, and a higher paste demand","no change in workability","a mix that cannot set"],"a":1,"w":"Uniformly graded mixtures pack better and need less paste."},
{"q":"Why is the mass retained recorded on each sieve, rather than only the mass in the pan?","o":["The pan mass alone cannot give the size distribution","It is quicker","The pan is too small to weigh","It reduces the mass loss"],"a":0,"w":"Each sieve gives one point on the grading curve."},
{"q":"Repeating the test on a second split of the same bulk gives slightly different results, mostly on the coarse sieves. Why?","o":["The scale drifts","A coarse fraction contains only a few stones, so one stone more or less changes its percentage noticeably","The sieves wear out between tests","The sand absorbs water"],"a":1,"w":"Sampling error falls as the number of grains rises; fine sand has millions of grains per fraction."}
]
}
});
CHE_QZ_CFG.post.num=k=>window.CHE_NUM?window.CHE_NUM(k):{};
CHE.mountQuiz(CHE_QZ_CFG);
