QUESTIONS = [
    (
        "How often MUST a Nurse Assistant Preventive check and record the internal temperature of the CHPS compound vaccine refrigerator (Ice-Lined Refrigerator)?",
        "Check and plot vaccine fridge temperature TWICE daily—every morning and every afternoon, including weekends and public holidays—confirming the safe +2 C to +8 C zone so temperature excursions are caught early.",
        [
            ("Twice daily (morning and afternoon), including weekends and holidays", True),
            ("Once a month during report submission, only on weekdays", False),
            ("Only during the rainy season, when temperatures drop", False),
            ("Only when electricity goes out, otherwise no check required", False),
        ],
    ),
    (
        "Before packing frozen ice packs from the deep freezer directly into a vaccine carrier for an outreach clinic, what essential step prevents Pentavalent and PCV vials from freezing?",
        "Frozen ice packs emerge near -20 C. Leave them at room temperature ('conditioning') until droplets form on the surface and ice rattles slightly inside (~0 C) before placing them inside the carrier with vaccines.",
        [
            ("Pack rock-solid –20 °C packs directly against Pentavalent vials without a buffer", False),
            ("Wrap vials in a wet soaked cloth that touches bare ice before loading", False),
            ("Boil the ice packs in hot water first, then place them in the carrier", False),
            ("Let ice packs warm until ice shifts slightly before packing", True),
        ],
    ),
    (
        "Which Vaccine Vial Monitor (VVM) appearance confirms a vaccine vial is SAFE to administer (assuming expiry date and cold chain are intact)?",
        "A VVM inner square that is LIGHTER than the outer reference circle indicates acceptable cumulative heat exposure (Stage 1 or Stage 2). Equal colour (Stage 3) or darker (Stage 4) means discard immediately.",
        [
            ("Outer sticker completely peeled off and missing", False),
            ("Inner square identical colour to the outer circle", False),
            ("Inner square darker than the outer circle", False),
            ("Inner square lighter than the outer circle", True),
        ],
    ),
    (
        "Under the WHO/GHS Multi-Dose Vial Policy (MDVP), opened liquid multi-dose vials (such as OPV, Pentavalent, Td, and PCV) may be reused on subsequent days for up to:",
        "Opened preservative-containing liquid vials remain usable up to 28 days ONLY if un-expired, kept continuously at +2 C to +8 C, septum uncontaminated/dry, and VVM remains valid. Reconstituted BCG/MR/YF must be discarded within 6 hours.",
        [
            ("Use for only 6 hours maximum for any vaccine after opening, under any circumstances", False),
            ("Reuse up to 28 days if stored at +2 °C–+8 °C, uncontaminated", True),
            ("Store up to 12 months at room temperature and reuse as needed", False),
            ("Keep vial indefinitely until it appears empty, regardless of storage", False),
        ],
    ),
    (
        "On a child's Growth Monitoring & Promotion (GMP) chart in the Maternal and Child Health Record Book, a toddler's weight line stays completely FLAT for 2 consecutive monthly weighings. What does this signify?",
        "A flat or downward weight-for-age curve indicates growth faltering (early malnutrition or underlying illness like TB/worms/chronic diarrhoea). Assess feeding, screen for illness, counsel caregiver intensely, and schedule early follow-up or referral.",
        [
            ("Shows excellent healthy steady weight maintenance, no action required for the child", False),
            ("Reflects normal adult weight stabilization, not applicable to toddlers", False),
            ("Indicates growth faltering; assess feeding, illness, counsel and follow-up", True),
            ("Means breastfeeding must be stopped immediately and formula introduced without delay", False),
        ],
    ),
    (
        "A mother asks whether to give her healthy 3-month-old baby sips of plain drinking water during hot Harmattan afternoons in Berekum. What is the CORRECT guidance?",
        "Breastmilk is roughly 88% water and satisfies all hydration and nutritional needs for the first 6 months. Giving water introduces diarrhoea pathogens, reduces milk intake, and breaks exclusive breastfeeding.",
        [
            ("Give boiled warm water twice daily after breastfeeding, up to 100 ml each time and ensure the baby is fed before offering", False),
            ("Give diluted sugar water when the baby cries, about 30 ml per feed and ensure the baby is fed before offering", False),
            ("Substitute half-strength cow's milk at midday, 120 ml serving and ensure the baby receives adequate calories from other sources", False),
            ("Give breastmilk ONLY—no water or other fluids until the baby is six full months old", True),
        ],
    ),
    (
        "At what age should a healthy infant begin receiving soft, nutrient-dense complementary foods alongside continued breastfeeding, and what Vitamin A capsule dose is given from 6 to 11 months?",
        "Exclusive breastfeeding ends at 6 completed months, when iron- and nutrient-rich complementary foods start while breastfeeding continues to 2 years and beyond. Vitamin A dose: 100,000 IU (blue capsule) at 6–11 months, then 200,000 IU (red capsule) every 6 months from 12–59 months.",
        [
            ("Provide only water from birth; administer Vitamin A intravenously", False),
            ("Give solid kenkey at 2 months and Vitamin A 500,000 IU weekly", False),
            ("Introduce complementary foods at 18 months; no Vitamin A supplementation needed", False),
            ("Start complementary foods at 6 months; Vitamin A 100k IU then 200k IU", True),
        ],
    ),
    (
        "Under Ghana's Malaria in Pregnancy guidelines, which client should NOT receive IPTp-SP (Sulfadoxine-Pyrimethamine) during antenatal outreach?",
        "SP is contraindicated in the FIRST trimester (folate antagonism/teratogenic risk) and in HIV-positive women taking daily cotrimoxazole prophylaxis (overlapping sulfonamide toxicity). Give SP starting in the second trimester (from 16 weeks/quickening) at least 4 weeks apart.",
        [
            ("A 24-week primigravida with a negative malaria rapid test", False),
            ("A 28-week multigravida who received her last SP dose five weeks ago", False),
            ("First-trimester woman or on daily cotrimoxazole", True),
            ("A 32-week mother who consistently sleeps under an insecticide-treated net", False),
        ],
    ),
    (
        "For a healthy normal-weight newborn delivered at a rural facility, how long should the first routine bath be delayed to prevent life-threatening hypothermia?",
        "Wet newborns lose heat rapidly through evaporation and conduction, triggering hypoglycaemia and sepsis. Dry and place skin-to-skin immediately after birth, keep wrapped/hatted, and delay the first full bath for at least 24 hours.",
        [
            ("Give the newborn a cold-water bath five minutes after delivery", False),
            ("Delay bathing for a full week regardless of the infant’s condition", False),
            ("Delay the first full bath for at least 24 hours after birth", True),
            ("Wash the baby vigorously under a ceiling fan immediately after birth", False),
        ],
    ),
    (
        "During a postnatal home visit, the NAP sees a grandmother preparing ash and palm oil to dab onto a 3-day-old newborn's umbilical cord stump. What is the BEST education to give?",
        "Traditional substances (cow dung, ash, toothpaste, herbs) introduce Clostridium tetani spores causing fatal neonatal tetanus and omphalitis. Teach respectful clean, dry cord care (or GHS-recommended chlorhexidine 7.1% where supplied) and keeping the stump uncovered above the diaper.",
        [
            ("Encourage using clean wood ash to dry the stump faster, believing it prevents infection", False),
            ("Advise covering the cord tightly with a moist gauze pad that has not been sterilized", False),
            ("Explain politely that ash or oil can cause tetanus and demonstrate clean, dry cord care, preferably with chlorhexidine", True),
            ("Suggest applying the market-available powdered antibiotic directly onto the stump as a traditional remedy", False),
        ],
    ),
    (
        "A 5-week-old infant brought to a CHPS compound has a respiratory rate of 64 breaths/min (counted twice for a full minute), poor suckling, and axillary temperature of 35.1 C. What do these signs indicate?",
        "In young infants (<2 months), respiratory rate >=60 breaths/min, hypothermia (<35.5 C) or fever (>=37.5 C), poor feeding, and chest indrawing are CRITICAL newborn danger signs of Possible Serious Bacterial Infection (neonatal sepsis)—refer urgently after first-dose pre-referral antibiotics.",
        [
            ("Possible serious neonatal infection or sepsis requiring urgent referral to hospital", True),
            ("Simple teething discomfort that usually resolves without treatment", False),
            ("Mild nasal congestion that can be managed at home with a few drops of honey", False),
            ("Normal quiet breathing pattern typical of a healthy newborn without any intervention", False),
        ],
    ),
    (
        "How should a caregiver prepare a standard packet of WHO low-osmolarity Oral Rehydration Salts (ORS), and how long may the mixed solution be kept?",
        "Dissolve 1 complete sachet in exactly 1 LITRE (two standard 500 mL sachets/bottles) of clean safe drinking water—never dilute too much or too little. Keep covered and discard any unused solution after 24 hours.",
        [
            ("1 sachet ORS in 1 L clean water; throw away after 24 h", True),
            ("Mix 1 sachet with 200 mL tea and store for five days", False),
            ("Boil 1 sachet in salt water for 30 min before use, then drink", False),
            ("Use half a sachet in dirty stream water; keep for three days", False),
        ],
    ),
    (
        "If commercial ORS sachets are temporarily out of stock at a remote village, what are the safe proportions for homemade Salt-Sugar Solution (SSS)?",
        "Safe homemade SSS: 1 litre of clean safe drinking water + 6 level teaspoons of sugar + half (1/2) level teaspoon of salt. Always taste before giving—it should taste no saltier than tears to avoid hypernatraemic dehydration.",
        [
            ("1 L clean water + 6 level tsp sugar + 3 heaped tbsp salt", False),
            ("1 L clean water + 6 level tsp sugar + 1/2 level tsp salt", True),
            ("500 mL clean water + 1 heaped cup of coarse cooking salt", False),
            ("1 L clean water + 10 level tsp palm oil + 1 level tsp pepper", False),
        ],
    ),
    (
        "When advising a rural household building a new Kumasi Ventilated Improved Pit (KVIP) or pit latrine, what is the minimum safe horizontal distance from a shallow drinking-water well or borehole?",
        "To prevent faecal groundwater contamination driving cholera and typhoid outbreaks, site pit latrines at least 30 metres (about 100 feet) away from and DOWNHILL/downstream of wells, boreholes, or springs.",
        [
            ("At least 30 m away, downhill from any well or borehole", True),
            ("5 m inside kitchen courtyard", False),
            ("2 m uphill beside the well", False),
            ("Distance irrelevant if covered with wood", False),
        ],
    ),
    (
        "Which option correctly captures the WHO Five Keys to Safer Food taught during market food-vendor hygiene checks?",
        "WHO Five Keys prevent foodborne illness: (1) Keep clean, (2) Separate raw and cooked food, (3) Cook thoroughly, (4) Keep food at safe temperatures (<5 C cold / >60 C hot), and (5) Use safe water and raw materials.",
        [
            ("Wash hands only at night and mix raw chicken with already cooked salad", False),
            ("Leave cooked stew at 30 °C for 12 h before serving to patients", False),
            ("Keep clean, separate raw/cooked, cook thoroughly, use safe temps", True),
            ("Reheat food only until it is slightly warm, not hot enough to kill bacteria", False),
        ],
    ),
    (
        "What is the core strategy of Community-Led Total Sanitation (CLTS) aimed at achieving Open Defecation Free (ODF) villages?",
        "Instead of handing out free latrines or lecturing, CLTS uses participatory 'triggering' exercises (mapping defecation sites, feces-to-food demonstration) so villagers collectively recognize shame/disgust and construct and use their own latrines.",
        [
            ("Hand out printed English posters without community involvement", False),
            ("Wait for central-government contractors to build a toilet for each house", False),
            ("Distribute antibiotics weekly to every household regardless of need", False),
            ("Empower community to analyse risks and build latrines", True),
        ],
    ),
    (
        "During rainy-season malaria prevention outreach, a family says 'We hung the ITN over the doorway as a curtain to keep mosquitoes outside.' What correction should the NAP give?",
        "Insecticide-Treated Nets (LLINs/ITNs) protect most effectively when tucked completely under the sleeping mattress EVERY night so sleepers breathe safely inside the insecticidal barrier—pair with clearing stagnant water in discarded tins/tires.",
        [
            ("Sleep nightly under the ITN and eliminate breeding sites", True),
            ("Doorway curtains block 100 % of malaria transmission", False),
            ("Wash the ITN daily in hot boiling bleach to keep it bright", False),
            ("Use the net exclusively for fishing in local streams", False),
        ],
    ),
    (
        "A child runs into a CHPS compound 15 minutes after being bitten on the calf by an unvaccinated stray dog. What is the MOST critical immediate preventive first aid?",
        "Immediate thorough mechanical washing with soap and running clean water for a FULL 15 minutes flushes saliva and slashes rabies viral load dramatically. Avoid tight primary suturing (pushes virus deeper) and refer immediately for rabies vaccine/RIG and tetanus prophylaxis.",
        [
            ("Suture the bite tightly shut immediately and discharge home", False),
            ("Apply dry soil and pepper to stop bleeding", False),
            ("Wait 2 weeks to see if the dog falls ill before washing", False),
            ("Flush and scrub with soap and running water for 15 min, then refer for PEP", True),
        ],
    ),
    (
        "In the GATHER approach to client-centered family planning counseling, what do the letters stand for?",
        "GATHER structures empathetic, non-coercive counseling: Greet warmly, Ask about client needs/reproductive goals, Tell accurately about options, Help client choose freely, Explain how to use/side effects, and Return/schedule follow-up.",
        [
            ("Guess, Advise, Threaten, Hurry, End, Reject", False),
            ("Give, Assess, Test, Hospitalize, Educate, Record", False),
            ("Greet, Ask, Tell, Help, Explain, Return", True),
            ("Group, Audit, Train, Handle, Evaluate, Report", False),
        ],
    ),
    (
        "Which symptom reported by a 32-week pregnant woman during an outreach home visit warrants IMMEDIATE same-day referral to a hospital?",
        "Severe persistent headache, blurred vision, epigastric pain, sudden facial/hand swelling, vaginal bleeding, fever, convulsions, leaking liquor, or reduced fetal movement are critical danger signs (e.g., severe pre-eclampsia/eclampsia/abruption) requiring urgent obstetric care.",
        [
            ("Occasional mild heartburn after spicy food", False),
            ("Mild ankle swelling after standing all day that resolves overnight", False),
            ("Severe headache, blurred vision, sudden facial and hand swelling", True),
            ("Slight painless uterine tightening twice in the evening", False),
        ],
    ),
    (
        "When tracing a patient who defaulted from TB DOT treatment or an infant who missed Pentavalent 3 during home visiting, what ethical rule protects the client's dignity?",
        "Maintain strict confidentiality and a respectful, non-judgmental tone. Never announce a client's TB/HIV status to neighbours or landlords—explore practical barriers (transport, side effects, clinic hours) to restore care.",
        [
            ("Approach discreetly, protect confidentiality, help overcome barriers", True),
            ("Announce the missed visit loudly to neighbours so they pressure the patient", False),
            ("Threaten immediate police arrest on the first missed day", False),
            ("Erase the client’s name from the register so completion rates look high", False),
        ],
    ),
    (
        "What simple, high-impact environmental measure drastically reduces airborne TB transmission inside a crowded rural clinic waiting bay?",
        "Natural cross-ventilation (opening opposite windows and doors), sunlight/UV air exchange, fast triage of coughing patients, and teaching cough etiquette (elbow/tissue + mask) rapidly dilute infectious droplet nuclei.",
        [
            ("Seal all windows tightly shut and draw heavy curtains across the bay", False),
            ("Spray sweet-smelling room freshener every 30 minutes to mask odors", False),
            ("Pack coughing patients tightly beside newborns in the waiting area", False),
            ("Open windows for cross-ventilation and use cough etiquette", True),
        ],
    ),
    (
        "During a suspected district cholera outbreak, which community-level action MOST rapidly prevents secondary deaths while waiting for hospital transport?",
        "Acute watery 'rice-water' diarrhoea kills via rapid shock within hours. Starting immediate aggressive ORS rehydration (oral rehydration corners), chlorinating drinking water, disinfecting vomit/stools, and reporting immediately save lives.",
        [
            ("Sharing leftover adult antibiotics blindly across healthy households", False),
            ("Restricting fluids to stop diarrhoea volume", False),
            ("Hiding suspected cases to avoid alarming tourists", False),
            ("Starting immediate ORS rehydration, safe water chlorination, strict hygiene, and urgent outbreak reporting", True),
        ],
    ),
    (
        "Why must CHPS outreach tally sheets (immunization, CWC, antenatal, outpatient) be completed accurately in real time before leaving the community?",
        "Timely, honest tallying eliminates recall errors, drives accurate vaccine stock forecasting and DHIMS2 national planning, and prevents dangerous under- or over-reporting of disease trends.",
        [
            ("Estimating numbers from memory at month-end saves ink but compromises data quality", False),
            ("Updating registers only once per year is sufficient for planning purposes", False),
            ("Inventing extra attendances raises facility funding but violates legal standards", False),
            ("Real-time tallying ensures accurate stock, reporting and surveillance", True),
        ],
    ),
    (
        "At the end of a hands-on community nutrition demonstration showing mothers how to enrich infant porridge with groundnut paste and palm oil, how does the NAP verify learning actually occurred?",
        "Return demonstration (having 1 or 2 caregivers prepare or explain back the key steps in their own words) directly confirms comprehension and practical confidence far better than passive nodding.",
        [
            ("Return demonstration and teach-back in the local language", True),
            ("Distributing written English textbooks to non-literate participants", False),
            ("Speaking louder and faster during the final minute of the talk", False),
            ("Asking 'Do you understand?' and closing the session when mothers nod", False),
        ],
    ),
]

QUESTIONS.extend([
    (
        "Among routine EPI vaccines stored in a Ghanaian CHPS compound, which vaccine is MOST sensitive to heat degradation?",
        "Oral Polio Vaccine (OPV) is the most heat-sensitive routine EPI vaccine (followed by Measles-Rubella, Yellow Fever, and BCG). Monitor VVM strictly and use Stage 2 vials before Stage 1 vials.",
        [
            ("Tetanus-diphtheria (Td)", False),
            ("Hepatitis B monovalent", False),
            ("Oral Polio Vaccine (OPV)", True),
            ("Inactivated Polio Vaccine (IPV)", False),
        ],
    ),
    (
        "Two unopened Measles-Rubella vials sit inside the fridge: Vial A expires in December 2027 with a VVM inner square slightly darkened (Stage 2), while Vial B expires in March 2027 with a crisp white VVM (Stage 1). Which vial should be used FIRST?",
        "Normally follow First-Expiry-First-Out (FEFO), EXCEPT when a vial shows greater cumulative heat exposure (Stage 2 VVM)—use the Stage 2 vial first before it reaches unusable Stage 3, provided it has not expired.",
        [
            ("Attempt to freeze Vial A overnight in hopes that the VVM will revert to a white Stage 1 appearance", False),
            ("Discard both vials immediately because any VVM change indicates the product is unsafe for use", False),
            ("Use Vial A (Stage 2, still valid) first to avoid waste", True),
            ("Reserve Vial A for a future campaign next year, even though it is already within its usable period", False),
        ],
    ),
    (
        "Electricity cuts out across a district town for 12 hours at a clinic using a mains-powered vaccine fridge. What is the FIRST smart cold-chain action?",
        "Keep the refrigerator door strictly CLOSED—a well-maintained Ice-Lined Refrigerator keeps safe +2 C to +8 C holdover temperatures for many hours when shut. Record the time of outage and monitor the thermometer; if approaching +8 C or prolonged failure, transfer vaccines to a conditioned cold box or district backup store.",
        [
            ("Open the door every 10 minutes to wave cool air inside", False),
            ("Keep the door firmly shut, log outage time/temp, and relocate to a conditioned cold box if near +8 C", True),
            ("Move all vaccines onto a sunny outdoor veranda", False),
            ("Pour cold tap water inside vaccine trays", False),
        ],
    ),
    (
        "After finishing an outreach immunization clinic in a rural primary school, where MUST the filled yellow sharps safety box go?",
        "NEVER abandon, dump, bury loosely, or burn used needles behind a schoolyard where barefoot children can step on contaminated sharps. Carry sealed safety boxes safely BACK to the parent facility for approved high-temperature incineration.",
        [
            ("Bury the filled box shallowly beside the school football field, assuming soil will neutralize the waste", False),
            ("Leave the unlocked box inside a classroom cupboard, trusting students not to tamper with it", False),
            ("Carry the sealed yellow sharps box back to the health facility for approved incineration or disposal", True),
            ("Empty the contents into the market’s general plastic rubbish heap, mixing sharps with regular trash", False),
        ],
    ),
    (
        "A mother calls the day after her baby received Pentavalent 2 saying the thigh is slightly red and the baby felt mildly warm overnight. How does this differ from a serious AEFI requiring immediate reporting?",
        "Mild localized soreness, redness, or low-grade fever within 24–48 hours is an expected minor reaction managed with breastfeeds, cool damp cloth, and paracetamol per weight. Serious AEFIs (anaphylaxis, high fever >39 C, seizures, abscess, inconsolable screaming >3 hrs, floppy hypotonic episode) require immediate care and official AEFI reporting.",
        [
            ("Tell the mother never to return for any future vaccines", False),
            ("Advise applying hot palm oil and pepper to the thigh", False),
            ("Ignore high fever or seizures as harmless expected reactions", False),
            ("Reassure about mild expected reactions while teaching red flags of serious AEFI needing urgent care", True),
        ],
    ),
    (
        "Which breastfeeding observation confirms GOOD infant attachment on the mother's breast?",
        "Four classic WHO signs of good attachment: (1) Chin touching the breast, (2) Mouth wide open, (3) Lower lip turned outward, and (4) More areola visible ABOVE the baby's upper lip than below the lower lip—preventing cracked nipples and poor milk transfer.",
        [
            ("Only nipple tip pinched inside closed lips, no areola visible", False),
            ("Chin on breast, mouth wide, lower lip outward, areola seen", True),
            ("Lower lip tucked inward with loud smacking noises, nipple pinched", False),
            ("Chin pulled far back from breast, mouth tight, lip tucked inward", False),
        ],
    ),
    (
        "When advising a mother of a 7-month-old infant on complementary feeding, which meal characteristic best prevents stunting and anaemia?",
        "Thick, nutrient-dense mashed foods enriched with protein/iron (groundnut paste, beans, mashed fish/egg, dark leafy greens, orange-fleshed foods) fed 2 to 3 times daily alongside breastmilk fuel rapid brain and body growth—thin watery porridge fills tiny stomachs with minimal calories.",
        [
            ("Thick mashed enriched meals 2–3× daily", True),
            ("Diluted starch koko with sugar water", False),
            ("Carbonated drinks with white bread", False),
            ("Stop breastmilk at 7 months", False),
        ],
    ),
    (
        "During community nutrition screening, a toddler shows severe visible muscle wasting ('baggy pants' loose skin folds, ribs prominent, wizened 'old-man' face), alert irritable mood, and NO oedema. Which form of SAM is this?",
        "Severe energy + protein deficit without oedema defines Marasmus. Kwashiorkor features bilateral pitting oedema, moon face, apathetic miserable mood, sparse reddish hair, and flaky paint dermatosis.",
        [
            ("Marasmus", True),
            ("Obesity", False),
            ("Kwashiorkor", False),
            ("Rickets exclusively", False),
        ],
    ),
    (
        "A pregnant woman taking daily oral Iron and Folic Acid (IFA) tablets says she swallows them every morning with strong hot black tea. What simple nutrition tip boosts iron absorption?",
        "Tannins in tea/coffee and calcium in milk sharply block non-haem iron absorption. Advise swallowing IFA tablets with Vitamin C-rich foods (orange, lime, mango, pawpaw) or plain water, separating tea/milk by 1 to 2 hours.",
        [
            ("Continue taking iron with hot tea and milk together", False),
            ("Crush tablets inside porridge with cocoa powder", False),
            ("Stop iron tablets if stools turn harmless dark grey-green", False),
            ("Take IFA with Vitamin C-rich citrus fruits/plain water and space tea or coffee apart by 1–2 hours", True),
        ],
    ),
    (
        "To eliminate soil-transmitted helminth (hookworm, roundworm) anaemia in rural farming communities, which prevention package complements periodic deworming (albendazole/mebendazole)?",
        "Hookworm larvae penetrate bare feet from faecally contaminated soil while roundworm eggs are swallowed from dirty hands/produce. Combining closed shoes, latrine use (no open defecation), handwashing with soap, and washing fruits/vegetables breaks reinfection.",
        [
            ("Drink only boiled water but ignore footwear and sanitation measures", False),
            ("Walk barefoot daily on damp fields and skip hand-washing", False),
            ("Take antibiotics every weekend without any hygiene changes", False),
            ("Wear shoes, use latrines, wash hands with soap, clean raw produce", True),
        ],
    ),
    (
        "After adding standard chlorine water-purification tablets (e.g., Aquatabs) to a bucket of clear household water, how long must the family wait before drinking?",
        "Chlorine disinfection requires at least 30 minutes of contact time in covered clear water to reliably inactivate bacteria and enteric viruses before safe consumption.",
        [
            ("Drink immediately within 10 seconds", False),
            ("Boil the chlorinated water dry for 2 hours", False),
            ("Wait at least 30 minutes before drinking", True),
            ("Store uncovered outdoors for 3 days", False),
        ],
    ),
    (
        "Which mosquito vector transmits Yellow Fever and Dengue by biting aggressively during DAYTIME and breeding in discarded flowerpots, gutters, and old car tires?",
        "Aedes aegypti bites primarily during daytime (dawn/dusk/day) and breeds in small artificial clean-water containers around homes. Anopheles (malaria) bites mostly at night inside/around homes and breeds in natural sunlit stagnant pools.",
        [
            ("Anopheles gambiae", False),
            ("Housefly (Musca domestica)", False),
            ("Aedes aegypti", True),
            ("Tsetse fly", False),
        ],
    ),
    (
        "In the WHO SAFE strategy aimed at eliminating blinding Trachoma, what do the letters SAFE stand for?",
        "S = Surgery (for trichiasis inturned eyelashes), A = Antibiotics (mass azithromycin), F = Facial cleanliness (washing away infectious eye/nose discharge), and E = Environmental improvement (water access & latrines controlling flies).",
        [
            ("Sleep hygiene, Avoiding houseflies, Filtered water, Eating fresh fruit", False),
            ("Salt intake, Alcohol avoidance, Fever monitoring, Exercise promotion", False),
            ("Surgery, Antibiotics, Facial cleanliness, Environmental improvement", True),
            ("Sterilization, Amputation procedures, Freeze therapy, Early evaluation", False),
        ],
    ),
    (
        "Children living near a slow-moving freshwater dam present with painless terminal blood in urine (haematuria). Which NTD prevention message targets the root transmission cycle?",
        "Urinary schistosomiasis (Bilharzia, Schistosoma haematobium) spreads when skin touches snail-infested contaminated freshwater containing cercariae. Stop wading/swimming in stagnant river water, use piped/borehole water, avoid urinating/defecating near water, and participate in praziquantel MDA.",
        [
            ("Avoid drinking safe borehole water", False),
            ("Spray mosquito coils over bedroom pillows", False),
            ("Eat raw river snails regularly to build immunity", False),
            ("Avoid wading/bathing in stagnant snail-infested freshwater, stop urinating near water, and take praziquantel", True),
        ],
    ),
    (
        "A 16-year-old girl shyly visits the CHPS compound asking about contraception. What attitude upholds Adolescent Sexual and Reproductive Health (ASRH) standards?",
        "Youth-friendly services guarantee privacy, confidentiality, respect, accurate unbiased counseling, and zero scolding/shaming—driving safe uptake rather than pushing teens toward unsafe hidden options.",
        [
            ("Offer private, confidential, respectful, non-judgmental counseling", True),
            ("Scold her loudly in front of other mothers during the clinic session", False),
            ("Report her to the school principal without her permission and discuss her case with the principal", False),
            ("Refuse to answer any questions because she is under the legal age of consent", False),
        ],
    ),
    (
        "A woman starting the 3-month injectable contraceptive (DMPA) asks whether experiencing lighter periods or temporary absence of bleeding (amenorrhoea) means 'dirty blood is poisoning her womb.' How should the NAP reassure her?",
        "DMPA thins the uterine lining harmlessly—reduced bleeding or amenorrhoea is a normal expected side effect, NOT trapped harmful blood. Pre-counseling prevents fear-driven discontinuation and unintended pregnancy.",
        [
            ("Explain amenorrhoea is a harmless thinning of the uterine lining, not trapped blood", True),
            ("Tell her the injection has made her permanently infertile and she cannot conceive again", False),
            ("Recommend she drink strong herbal laxatives each month to flush the womb of \"dirty blood\"", False),
            ("Advise her to stop the injectable immediately and use no backup contraception", False),
        ],
    ),
    (
        "During a school health talk on Menstrual Hygiene Management (MHM) for upper-primary girls, which advice promotes dignity and prevents urogenital infections?",
        "Change clean sanitary pads (or properly washed/sun-dried reusable cloth pads) every 4 to 6 hours (more often on heavy days), wash externally with clean water/mild soap, wrap and dispose discreetly in covered bins, and stay in school confidently.",
        [
            ("Wear a single pad continuously for 18 hours without changing, regardless of leakage", False),
            ("Insert harsh bleach solution deep into the vagina daily for internal cleansing", False),
            ("Change pads every 4–6 hours, wash externally with soap-water, and discard", True),
            ("Skip school entirely each month to avoid any menstrual discomfort or embarrassment", False),
        ],
    ),
    (
        "At a community NCD screening stand, an adult shows BP 148/94 mmHg after rushing on foot from the farm. What is the BEST next step?",
        "A single rushing BP reading can be transiently elevated. Have the client rest quietly seated for 5 to 10 minutes with arm supported and legs uncrossed, recheck BP properly, counsel low-salt diets (cut excess bouillon cubes/salted fish), and refer for formal confirmation if persistently >=140/90 mmHg.",
        [
            ("Ignore the reading and discharge him, noting that values below 200/120 mmHg need no action", False),
            ("Warn him he will suffer a stroke tonight and advise he avoid all physical activity thereafter", False),
            ("Prescribe oral antihypertensives on the spot without assessment, advising he take them immediately", False),
            ("Rest seated 5–10 min, re-measure BP accurately, advise low-salt diet, and refer if still high", True),
        ],
    ),
    (
        "To confer long-term maternal and neonatal tetanus protection across future pregnancies, how many total properly spaced doses of Tetanus-Diphtheria (Td) vaccine complete a woman's standard schedule?",
        "Five properly spaced Td doses (Td1 first contact, Td2 +4 wks, Td3 +6 mo, Td4 +1 yr, Td5 +1 yr) protect women throughout their childbearing years and pass protective transplacental antibodies to newborns.",
        [
            ("A single dose given at age 40 is sufficient for lifelong immunity", False),
            ("Five properly spaced Td doses (Td1-Td5) give long-term protection", True),
            ("Ten monthly doses are required to achieve adequate protection", False),
            ("Two doses given one day apart provide complete immunity", False),
        ],
    ),
    (
        "Which task falls OUTSIDE the safe approved scope of a volunteer Community Health Volunteer (CHV) supporting a CHPS zone?",
        "CHVs play vital roles in mobilization, home visits, nutrition/WASH education, reporting births/deaths/disease rumours, and linking clients to CHOs. Independent diagnosis and dispensing of injectable or broad-spectrum prescription antibiotics belong to licensed clinicians.",
        [
            ("Mobilizing mothers for monthly community-based child welfare outreach", False),
            ("Recording community births and alerting the CHO about newborn danger signs", False),
            ("Demonstrating proper handwashing technique using tippy-tap stations", False),
            ("Diagnosing and giving unprescribed IV/IM antibiotics", True),
        ],
    ),
    (
        "Why does Social and Behavior Change Communication (SBCC) using role-play, local FM radio drama, and trusted peer champions outperform one-way English lectures in changing health habits?",
        "Behavior change depends on norms, trust, perceived risk, and self-efficacy. Participatory culturally resonant formats address real local barriers and engage emotions and practical action steps in the audience's native language.",
        [
            ("Because one-way English lectures are legally banned in public halls", False),
            ("Because English pamphlets automatically eliminate illiteracy", False),
            ("Local-language participatory formats engage real beliefs", True),
            ("Because rural residents categorically refuse to listen to any nurse", False),
        ],
    ),
    (
        "A CHPS zone targets 400 infants under 1 year annually (monthly target ~33 infants). If only 18 received Pentavalent 3 in March and the cumulative red line on the EPI Monitoring Chart lags below target, what should the NAP do?",
        "The monthly immunization monitoring chart immediately exposes unimmunized pockets ('high access/high dropout' vs 'low access'). Review the register, trace defaulters via CHVs, adjust outreach clinic timing/sites to market/farming schedules, and close coverage gaps.",
        [
            ("Cancel April's CWC clinic entirely to save transport fuel for other activities", False),
            ("Erase March's red line and rewrite the count as 35 infants to meet target", False),
            ("Trace defaulters with CHVs, verify stock, and optimize outreach to close the gap", True),
            ("Ignore the chart and wait until next year's national EPI audit is conducted", False),
        ],
    ),
    (
        "During an outreach waste-management check, a villager says 'I throw leftover cooking scraps and plastics together behind my kitchen wall.' What practical household waste tip prevents both flies/rodents and mosquito breeding?",
        "Separating organic scraps (composting/buried pit covered with soil) from non-biodegradable plastics/tins (collecting cleanly in covered bins or recycling/removal) eliminates fly maggots, rodent burrows, and water-holding plastic mosquito breeding sites.",
        [
            ("Leave wet food scraps uncovered right next to drinking barrels", False),
            ("Separate organics from dry waste in covered bins", True),
            ("Pile tin cans and plastics right beside open stagnant drainage", False),
            ("Dump waste straight into the village borehole stream daily", False),
        ],
    ),
    (
        "Which clean, low-cost handwashing device is widely promoted by NAPs at rural households and schools lacking piped running water?",
        "A Tippy-Tap uses a suspended perforated jerrycan tilted by a foot pedal over a soapy net and gravel soakaway pit—delivering running water hygienically while saving water and preventing re-contamination of shared tap handles.",
        [
            ("A Tippy-Tap foot-operated jerrycan with soap", True),
            ("Wiping dusty hands on a common dry apron after work", False),
            ("A shared bucket where ten children dip dirty hands simultaneously", False),
            ("Dipping fingers briefly inside a shared cooking pot", False),
        ],
    ),
    (
        "When closing a community health education session on exclusive breastfeeding, which measurable indicator confirms immediate community readiness rather than just polite applause?",
        "Evaluating specific verifiable commitments—such as mothers stating one exact breastfeeding advantage, demonstrating proper attachment on a doll, and naming the next CWC date—proves actionable knowledge transfer.",
        [
            ("Audience gave loud applause at the conclusion of the session, showing enthusiasm", False),
            ("Caregivers demonstrate attachment skills and recall warnings", True),
            ("No audience members asked questions, suggesting passive participation only", False),
            ("Attendance count exceeded the 50-seat capacity of the venue, indicating high turnout", False),
        ],
    ),
])

QUESTIONS.extend([
    (
        "Before reconstituting a freeze-dried Measles-Rubella or BCG vaccine vial at an outreach clinic, which diluent rule MUST be strictly enforced?",
        "Always use the exact manufacturer-matched diluent supplied WITH that vaccine, cooled to +2 C to +8 C beforehand (warm diluent causes thermal shock killing live vaccine virus!). Mixing vaccines with the wrong drug/diluent (e.g., pancuronium or insulin) causes fatal immunization tragedies.",
        [
            ("Use plain boiled tap water if diluent runs low", False),
            ("Use any spare sterile fluid sitting on the injection tray", False),
            ("Use ONLY the matching manufacturer diluent chilled to +2 C to +8 C prior to mixing", True),
            ("Heat the diluent in direct sunlight before shaking", False),
        ],
    ),
    (
        "A 10-month-old infant received Pentavalent 1 at 6 weeks and then missed clinics for 8 months. How should the NAP catch up the child's vaccination schedule?",
        "NEVER restart an interrupted immunization series from dose 1! Immune memory persists; simply continue with the next overdue dose (Pentavalent 2 today) and space remaining doses using minimum recommended intervals.",
        [
            ("Give the next overdue dose without restarting the series", True),
            ("Restart the entire schedule beginning with BCG and Pentavalent 1", False),
            ("Refuse all future vaccines because the child is overdue for immunisation", False),
            ("Administer Pentavalent doses 2 and 3 together in a single syringe", False),
        ],
    ),
    (
        "Inside an EPI vaccine refrigerator, why is a 30-Day Temperature Recorder (30DTR / Fridge-tag) placed in the middle basket beside vaccines?",
        "A 30DTR continuously logs temperature history including overnight, weekend, and power-cut excursions—alerting staff immediately if heat (>+8 C for 10 hrs) or freezing (<-0.5 C for 1 hr) alarms trigger, which manual spot checks twice daily can easily miss.",
        [
            ("Log hidden overnight temperature excursions to trigger alarms", True),
            ("Charge staff mobile phones safely using the refrigerator’s power outlet", False),
            ("Play background music during clinics to improve staff morale", False),
            ("Automatically sterilise syringes placed inside the refrigerator during storage", False),
        ],
    ),
    (
        "Why is Ghana's integrated Maternal and Child Health Record Book (MCHRB) kept directly by the MOTHER rather than locked permanently inside a clinic cabinet?",
        "A home-based integrated record empowers mothers to track antenatal visits, birth plans, immunizations, growth curves, nutrition advice, and danger signs—ensuring seamless continuity if she delivers or seeks urgent care at ANY facility across Ghana.",
        [
            ("Save clinic cupboard space only by storing the record book in the mother’s possession", False),
            ("Hide poor attendance statistics from supervisors by keeping records private", False),
            ("Restrict mothers from reading their own test results to control information flow", False),
            ("Empower families and ensure care continuity across facilities", True),
        ],
    ),
    (
        "Under WHO's 2016 positive-pregnancy-experience ANC model adopted in Ghana, what minimum number of antenatal contacts is recommended for a normal uncomplicated pregnancy?",
        "Shifting up from the older 4-visit FANC model, the updated WHO guideline recommends at least 8 ANC contacts (first contact in trimester 1 before 12 weeks) to reduce stillbirths, detect pre-eclampsia/anaemia earlier, and strengthen counseling.",
        [
            ("16 mandatory inpatient admissions", False),
            ("2 contacts total (booking and labour)", False),
            ("1 contact at 38 weeks only", False),
            ("At least 8 contacts starting before 12 weeks", True),
        ],
    ),
    (
        "Following an uncomplicated birth in Ghana, which schedule captures the four recommended routine postnatal check-up windows?",
        "Most maternal and newborn deaths cluster in the first week! Routine PNC contacts occur within 24 hours of birth, on Day 3 (48–72 hours), between Days 7 and 14, and at Week 6 postpartum.",
        [
            ("Only once during a scheduled visit at 12 months postpartum", False),
            ("Within 24 hrs, Day 3 (48-72 hrs), Days 7-14, and Week 6", True),
            ("Every 6 months starting after the child reaches one year old", False),
            ("Only when the mother returns complaining of heavy bleeding", False),
        ],
    ),
    (
        "A nursing mother returning to market trading asks how to safely store freshly hand-expressed breastmilk for her 4-month-old baby without a refrigerator at home. What advice is safe?",
        "Freshly expressed breastmilk placed in a clean, tightly covered food-grade container kept in the coolest shaded corner of the room stays safe roughly 4 to 6 hours (up to 4 days if refrigerated at <=4 C). Feed with a clean open cup—avoid hard-to-clean feeding bottles.",
        [
            ("Keep covered in a cool shaded spot for up to 4–6 hrs", True),
            ("Mix immediately with cold river water, then refrigerate for 24 hrs", False),
            ("Store in an open rusty mug on a sunny window ledge for 3 days", False),
            ("Boil breastmilk vigorously twice daily, then cool before use", False),
        ],
    ),
    (
        "To meet minimum dietary diversity standards for a 10-month-old Ghanaian infant starting complementary meals, daily nutrition should combine:",
        "Drawing regularly from diverse food groups—grains/roots, legumes/nuts (groundnuts/beans), animal-source foods (fish/egg/meat), vitamin-A-rich fruits/vegetables (pawpaw/mango/kontomire), and healthy oils—guards against stunting, wasting, and micronutrient gaps.",
        [
            ("Multiple food groups daily: protein, staples, greens, fat", True),
            ("Sweet biscuits dissolved in plain water, no nutrients", False),
            ("Salty instant noodles exclusively, no vegetables or protein", False),
            ("Plain white starch porridge morning, noon, and night, no variety", False),
        ],
    ),
    (
        "Which storage and cooking tip preserves iodine inside iodized salt used to prevent goitre and impaired child brain development?",
        "Iodine volatilizes/evaporates with heat, light, moisture, and air. Keep iodized salt sealed inside a dark airtight container away from stoves, and add it near the END of cooking rather than boiling vigorously for an hour.",
        [
            ("Rinse salt briefly under running tap water, then dry", False),
            ("Spread salt uncovered on sunny outdoor trays to dry", False),
            ("Boil salt hard for 90 minutes before dropping soup ingredients", False),
            ("Store in a tightly closed dark dry container, add near cooking end", True),
        ],
    ),
    (
        "Which local Ghanaian meal pairing best enhances dietary iron absorption to prevent anaemia in adolescent girls and pregnant women?",
        "Dark leafy greens (kontomire), beans, dried fish/herring, and liver supply iron; pairing with Vitamin C-rich fresh tomato, lime, orange, or pawpaw boosts intestinal absorption markedly while avoiding tea/coffee right beside the meal.",
        [
            ("Plain white rice washed down with strong black tea, no iron boost", False),
            ("Kontomire/beans/fish stew with fresh citrus or pawpaw", True),
            ("Carbonated soft drink with plain crackers, no vitamin C", False),
            ("Skipping lunch daily to save appetite, no iron source", False),
        ],
    ),
    (
        "Under Ghana's routine Child Welfare Clinic nutrition programme, starting at what age do young children receive semi-annual preventive deworming (albendazole/mebendazole)?",
        "Preventive deworming starts at 12 months (1 year) and continues every 6 months up to 59 months (and through basic school-age campaigns) to reduce intestinal worm burden, stunting, and iron-deficiency anaemia.",
        [
            ("At birth alongside BCG, before any growth milestones", False),
            ("At 2 months of age, before solid foods introduced", False),
            ("Starting at 12 months, every 6 months (12–59 months)", True),
            ("Only after turning 18 years old, beyond child welfare scope", False),
        ],
    ),
    (
        "Which household water-storage habit keeps clean treated drinking water safe from re-contamination inside a rural compound?",
        "Dipping dirty handheld cups straight inside open water drums reintroduces E. coli and cholera. Store water in a narrow-mouthed, tightly covered clean container fitted with a tap or dedicated long-handled ladle hung cleanly off the floor.",
        [
            ("Leave the drum wide open for children to scoop with unwashed cups", False),
            ("Use a narrow-mouthed covered vessel with a tap or clean ladle", True),
            ("Keep dirty goats drinking from the same basin", False),
            ("Store inside unwashed empty pesticide jerrycans", False),
        ],
    ),
    (
        "In food-hygiene teaching, what is the 'Temperature Danger Zone' where food-poisoning bacteria multiply fastest inside cooked rice or stew?",
        "Most pathogenic bacteria multiply exponentially between 5 C and 60 C (41 F to 140 F). Keep cold foods <5 C, hot foods >60 C, and avoid leaving cooked foods sitting lukewarm past 2 hours.",
        [
            ("80 C to 100 C", False),
            ("-20 C to -5 C", False),
            ("5 C to 60 C", True),
            ("0 C strictly", False),
        ],
    ),
    (
        "Why does clearing silt and stagnant trash from choked street gutters sharply reduce urban vector-borne disease?",
        "Choked gutters collect slow-moving nutrient-rich stagnant pools breeding Culex mosquitoes (nuisance biting/filariasis) and nearby Aedes/Anopheles pockets alongside rodents—environmental drainage cuts breeding permanently.",
        [
            ("Dry clean soil attracts double the mosquito swarms", False),
            ("Flowing clean drains prevent stagnant breeding pools for mosquitoes and discourage rodents", True),
            ("Gutters kill chlorine tablets instantly", False),
            ("Trash dumps purify rain runoff naturally", False),
        ],
    ),
    (
        "Which practical home intervention reduces risk of rodent-borne diseases such as Lassa fever and leptospirosis?",
        "Deny rats food, water, and shelter: seal grains in metal/tight-lidded containers, clear dense weeds around outer walls, patch floor/wall holes, sweep crumbs promptly, and dispose of waste in covered bins.",
        [
            ("Stacking uncovered maize sacks right beside sleeping mats", False),
            ("Piling brushwood against kitchen windows", False),
            ("Store food in tight, rat-proof containers and seal trash", True),
            ("Leaving food scraps open overnight indoors", False),
        ],
    ),
    (
        "In rural homes cooking daily over smoky indoor firewood or charcoal stoves, which health improvement follows switching to ventilated outdoor cooking or improved clean cookstoves?",
        "Fine smoke particulates (PM2.5) irritate airways severely, doubling childhood pneumonia deaths and driving chronic lung disease (COPD) and low birthweight in mothers. Ventilation and clean stoves sharply cut acute respiratory infections.",
        [
            ("Using ventilated stoves paradoxically raises childhood pneumonia rates.", False),
            ("Improved cookstoves increase carbon-monoxide headaches among users.", False),
            ("Ventilated cooking reduces pneumonia, COPD, and eye irritation.", True),
            ("Switching to outdoor cooking completely eliminates malaria transmission.", False),
        ],
    ),
    (
        "A school health club wants to prevent tramadol, shisha, and alcohol misuse among junior high students. Which primary-prevention strategy works best?",
        "Fear-only scolding rarely changes teen behavior. Peer-led interactive clubs building refusal/life skills, correcting false myths (e.g., 'shisha is safe water vapour'), and creating positive sports/mentorship alternatives yield stronger protection.",
        [
            ("Teach that shisha contains no nicotine or tar whatsoever.", False),
            ("Display graphic, terrifying posters silently once each school year.", False),
            ("Expel any student caught using substances without discussing peer pressure.", False),
            ("Peer-led life-skills clubs with refusal training and myth-busting.", True),
        ],
    ),
    (
        "Which roadside prevention trio addresses the highest-impact causes of fatal road-traffic injuries among young adults in Ghanaian towns?",
        "Correctly fastened crash helmets for motorbike/okada riders and pillions, seatbelts for all vehicle occupants, safe speed/no drunk driving, and reflective pedestrian crossings prevent severe traumatic brain injury and death.",
        [
            ("Driving faster at night without headlights", False),
            ("Fastened motorbike helmets, seatbelts, zero drunk driving, and safe pedestrian crossings", True),
            ("Carrying four passengers unhelmeted on one bike", False),
            ("Crossing highways while reading mobile phones", False),
        ],
    ),
    (
        "What basic daily nutritional addition supports healthy fetal growth during pregnancy and sustains milk volume during exclusive breastfeeding?",
        "Advise ONE extra small healthy meal daily during pregnancy (and roughly two extra healthy snacks/one extra nutritious meal daily while breastfeeding) built from locally affordable balanced staples, proteins, greens, and fluids.",
        [
            ("Add an extra nutritious meal each day in pregnancy and lactation", True),
            ("Avoid eliminating all protein foods from the diet throughout gestation and breastfeeding periods", False),
            ("Reduce overall food intake by half in an attempt to keep maternal weight gain below 1.5 kg", False),
            ("Consume only sweetened energy sodas as the primary source of daily calories", False),
        ],
    ),
    (
        "A postpartum mother asks to rely strictly on the Lactational Amenorrhoea Method (LAM) for pregnancy prevention. All THREE criteria must hold simultaneously EXCEPT:",
        "LAM is >98% effective ONLY when: (1) baby is under 6 months old, (2) mother has NOT had menstrual bleeding return (after day 56 postpartum), AND (3) mother is EXCLUSIVELY/fully breastfeeding day and night (no long gaps >4h day / >6h night). Once ANY criterion ends, start another method immediately.",
        [
            ("Infant remains strictly less than 6 months of age", False),
            ("Infant eats mashed solid food twice daily at 8 months", True),
            ("Exclusive or nearly exclusive breastfeeding day and night", False),
            ("Normal menstrual bleeding has not resumed postpartum", False),
        ],
    ),
    (
        "Why is male-partner involvement actively promoted during antenatal counseling and birth-preparedness planning at Ghanaian CHPS compounds?",
        "Engaging fathers builds shared emotional support, eliminates delays in saving funds/arranging emergency transport, promotes ANC attendance and facility delivery, and reinforces shared infant nutrition and family planning choices.",
        [
            ("Because husbands are legally required to forbid clinic visits and enforce traditional practices", False),
            ("Because men share birth-preparation decisions, transport, savings, and supportive care", True),
            ("To discourage women from speaking during consultations and limit decision-making entirely", False),
            ("To replace skilled birth attendants completely and rely solely on traditional healers", False),
        ],
    ),
    (
        "Which set captures the core elements of a Birth Preparedness and Complication Readiness (BPCR) plan reviewed with every expectant family?",
        "Agreeing ahead on: chosen facility & skilled birth attendant, emergency danger signs, saved cash, reliable transport, a birth companion, clean delivery essentials, and identifying a compatible emergency blood donor prevents the deadly 'Three Delays.'",
        [
            ("Facility choice, danger signs, savings, transport plan, birth companion, and potential blood donor", True),
            ("Waiting until labour convulsions begin to borrow fare and seek emergency transport", False),
            ("Choosing an untrained neighbour without referral links, formal training, or health facility access", False),
            ("Packing herbal concoctions to induce labour rapidly at home and avoid formal care", False),
        ],
    ),
    (
        "In syndromic STI preventive counseling, what do the '4 Cs' stand for?",
        "Effective STI control stops reinfection cycles via: Compliance (finish full course), Condoms (consistent correct use), Contact tracing (notify and treat sexual partner(s) too!), and Counseling (education/HIV testing).",
        [
            ("Call, Cancel, Charge, Close, and Coordinate with local health workers", False),
            ("Compliance, Condoms, Contact/partner tracing, and Counseling", True),
            ("Clean, Boil, Freeze, Cover, and Check for contamination", False),
            ("Cure, Conceal, Ignore, Discharge, and Conceal symptoms", False),
        ],
    ),
    (
        "Which planning choice boosts attendance and active engagement during a rural community health durbar on malaria or hypertension?",
        "Schedule outside peak farming, market, or religious hours; invite the Chief/Queen Mother to open briefly; use lively local-language visuals/role-play; keep talks concise; and reserve generous time for questions and demonstrations.",
        [
            ("Scheduling outside peak farm/market hours with elders' support, visual local-language demos, and Q&A", True),
            ("Excluding local elders to surprise residents and holding a surprise midnight session with no prior notice", False),
            ("Reading dense spreadsheet printouts silently for an entire afternoon and ignoring community questions", False),
            ("Holding a 3-hour English lecture during peak Friday market trading and reading dense spreadsheets", False),
        ],
    ),
    (
        "During a day-4 postnatal home visit, which newborn eye or umbilical finding demands IMMEDIATE hospital referral rather than home observation?",
        "Thick yellow pus with swollen red eyelids (ophthalmia neonatorum) or foul discharge/spreading redness around the umbilicus (omphalitis) rapidly progresses to blindness or fatal sepsis—refer urgently to hospital immediately.",
        [
            ("Occasional mild sneezing that clears milk-filled nasal secretions without other signs", False),
            ("A clean, dry cord stump that is darkening normally with no redness or discharge", False),
            ("Thick yellow eye discharge with swollen lids or foul cord pus", True),
            ("Soft, yellowish, seedy-looking breast-fed stool passed twice daily, which is normal", False),
        ],
    ),
])

QUESTIONS.extend([
    (
        'Opened multi-dose LIQUID vaccines containing preservatives (such as Td, Pentavalent, OPV, and PCV) may be reused in subsequent immunization sessions for up to how long—provided ALL safety conditions hold?',
        'Under the WHO Multi-Dose Vial Policy (MDVP), valid opened liquid multi-dose vials may be used up to 28 days ONLY if: not expired, stored continuously at +2 C to +8 C, VVM remains valid (Stage 1/2), septum never submerged in water, and aseptic technique used every time. Reconstituted BCG/MR/YF ALWAYS discard after 6 hours!',
        [
            ("Up to 12 months after opening, provided the vial remains sealed and refrigerated", False),
            ("Up to 28 days under proper cold chain, valid VVM, intact septum, and aseptic technique", True),
            ("Reuse is allowed until the rubber cap physically splits or becomes damaged", False),
            ("Up to 28 days also applies to reconstituted BCG and Measles-Rubella vaccines under the same conditions", False),
        ],
    ),
    (
        "During outreach packing, the NAP removes frozen ice packs straight out of the deep freezer (-18 C) and sets them out briefly before placing Pentavalent and PCV inside the vaccine carrier. Why is this 'conditioning' essential?",
        "Freshly frozen ice packs sit far below zero and can freeze-destroy aluminum-adjuvanted freeze-sensitive vaccines (Penta, PCV, Td, IPV) touching them directly. Let ice packs stand ('sweat') at room temperature until ice moves/sloshes gently inside (~0 C) before packing.",
        [
            ("Warm packs to ~0 °C so freeze-sensitive vaccines won’t freeze during outreach", True),
            ("To melt the packs completely so the carrier temperature stays at +25 °C throughout the trip", False),
            ("To use the melt water for disinfecting the interior walls of the vaccine carrier before loading", False),
            ("Because frozen packs become twice as heavy, making the carrier difficult to transport", False),
        ],
    ),
    (
        'Before drawing up an Oral Polio Vaccine dose, the NAP spots a Vaccine Vial Monitor (VVM) whose inner square is now DARKER than the surrounding outer circle (Stage 4). What MUST be done even if expiry date reads 2028?',
        'A Stage 3 (same color) or Stage 4 (darker inner square) VVM proves cumulative heat exposure has degraded potency completely. Quarantine and DISCARD immediately—never administer, regardless of future printed expiry date.',
        [
            ("Use the vial immediately on the first baby in line despite the VVM indicating Stage 4", False),
            ("Freeze the vial overnight in an attempt to restore the original VVM colour change", False),
            ("Discard the vial; Stage 4 VVM vials must not be used", True),
            ("Double the number of oral drops administered to each infant to compensate for reduced potency", False),
        ],
    ),
    (
        "When reviewing a 9-month-old infant's Weight-for-Age growth curve inside the Maternal and Child Health Record Book (MCHRB), which pattern signals early 'growth faltering' requiring immediate counseling?",
        'Even BEFORE dropping into the red severe-underweight band, a line staying completely FLAT (no weight gain over 2 consecutive weighings) or sloping DOWNWARD flags inadequate feeding or hidden illness—act promptly rather than waiting!',
        [
            ("Steadily climbing parallel to the green median curve", False),
            ("Weight rising by 300 g each month", False),
            ("Crossing upward above the lower dotted line", False),
            ("Flat line or downward dip over consecutive months", True),
        ],
    ),
    (
        'During outreach nutrition screening of children aged 6 to 59 months with a colour-coded Mid-Upper Arm Circumference (MUAC) tape, what does a RED reading (<11.5 cm) indicate?',
        'Standard MUAC cut-offs: Red (<11.5 cm) = Severe Acute Malnutrition (SAM, urgent OTP/SC referral); Yellow (11.5 to <12.5 cm) = Moderate Acute Malnutrition (MAM, nutrition support/counseling); Green (>=12.5 cm) = Normal.',
        [
            ("Moderate chronic stunting requiring yearly height checks", False),
            ("Excess childhood weight indicating high obesity risk", False),
            ("Healthy normal childhood growth requiring routine review", False),
            ("Severe Acute Malnutrition (SAM) needing urgent referral", True),
        ],
    ),
    (
        'How does a health worker accurately screen a toddler for bilateral pitting oedema (a hallmark sign of Kwashiorkor) during a Child Welfare Clinic?',
        'Press firmly yet gently with BOTH thumbs directly on the TOP (dorsum) of BOTH feet simultaneously for 3 full seconds, then lift thumbs—visible symmetrical indentations confirm bilateral pitting oedema (SAM regardless of MUAC score!).',
        [
            ("Pinch both earlobes firmly for 30 seconds for slow recoil", False),
            ("Tap the lower abdomen lightly with one finger for dullness", False),
            ("Press thumbs on top of both feet for 3 seconds for dents", True),
            ("Measure surface skin warmth along both calves for 3 seconds", False),
        ],
    ),
    (
        'During scorching dry Harmattan weather in northern Ghana, a grandmother insists a healthy 3-month-old baby must drink extra sips of boiled plain water daily between breastfeeds. What is the accurate evidence-based counseling?',
        'Breastmilk consists of roughly 88% clean water and supplies ALL hydration an infant needs during the first 6 months—even in hot dry climates! Adding water fills tiny stomachs, cuts breastmilk intake/production, and introduces deadly diarrhoea pathogens.',
        [
            ("Give half a cup of sweetened tea twice daily, then check weight gain", False),
            ("Add river water strictly during afternoon heat, then monitor for fever", False),
            ("Replace afternoon breastfeeds with diluted cow milk, then observe for diarrhea", False),
            ("Exclusive breastfeeding alone meets hydration for 0–6 mo", True),
        ],
    ),
    (
        'For a healthy 15-month-old toddler still breastfeeding, what daily feeding frequency supports optimal physical growth and brain development?',
        'Children aged 12–23 months should continue frequent breastfeeding (up to 2 years and beyond!) alongside 3 to 4 nutrient-dense mashed/chopped family meals PLUS 1 to 2 healthy nutritious snacks every day using patient responsive feeding.',
        [
            ("One bowl of plain thin porridge once daily, then add a fruit puree", False),
            ("3–4 family meals plus 1–2 snacks daily with breastfeeding", True),
            ("Stop all meals once walking starts, then rely only on breastmilk", False),
            ("Six sugary bottled soft drinks daily, then monitor blood sugar spikes", False),
        ],
    ),
    (
        'How much Oral Rehydration Salts (ORS) solution and Zinc sulfate should a mother give a 14-month-old child with acute watery diarrhoea (no severe dehydration) under home Plan A?',
        'Replace fluid losses with ~100–200 mL ORS after every loose stool (discard leftover ORS after 24 hrs!), continue breastfeeding/feeding, and give oral ZINC 20 mg once daily for 10 to 14 FULL days (10 mg/day if <6 mo)—even after diarrhoea stops!',
        [
            ("Give Zinc 20 mg daily for 10–14 days but omit ORS, rely on breastmilk only", False),
            ("Give Zinc 20 mg daily for 10–14 days and ORS after each loose stool, fresh batch every 24 h", True),
            ("Give Zinc 10 mg daily for 5 days and ORS only when vomiting occurs, fresh batch every 48 h", False),
            ("Give Zinc 20 mg daily for 10–14 days and ORS after each loose stool, but use old batch after 24 h", False),
        ],
    ),
    (
        'In a remote farming hamlet where ORS sachets are temporarily out of stock, what exact safe ratio makes emergency homemade Sugar-Salt Solution (SSS)?',
        'Wash hands first, then dissolve EXACTLY 6 level teaspoons of sugar and 1/2 level teaspoon of table salt into 1 full litre of clean safe drinking water—it should taste no saltier than human tears (excess salt causes fatal hypernatraemia!).',
        [
            ("1 L water + 6 level tablespoons salt + 1 teaspoon sugar, then boil for 5 min", False),
            ("1 L clean water + 6 level teaspoons sugar + ½ level teaspoon salt", True),
            ("2 cups water + 1 full cup table salt, then add a pinch of pepper", False),
            ("1 L rainwater + crushed chili pepper + sugar, then stir until dissolved", False),
        ],
    ),
    (
        'What care rule stops a child from losing weight rapidly during and right after an episode of acute diarrhoea?',
        'Starving a sick child worsens mucosal injury and drives stunting/marasmus. Continue breastfeeding MORE often, keep offering soft energy-rich meals throughout illness, and give ONE extra catch-up meal daily for 2 weeks after recovery.',
        [
            ("Continue feeding soft nutritious meals and more frequent breastfeeds, plus an extra catch-up meal for 2 weeks after", True),
            ("Feed plain clear tea strictly for 1 week", False),
            ("Fast completely until stool stops for 3 days", False),
            ("Give adult laxatives to clean the intestines", False),
        ],
    ),
    (
        'When advising families on washing and drying Long-Lasting Insecticidal Nets (LLINs) to protect malaria efficacy over years, which drying instruction is vital?',
        'Harsh UV sunlight rapidly breaks down pyrethroid insecticide bonded into the net fibres, and bleach ruins the coating. Wash gently with mild soap (no bleach/hot boiling) and ALWAYS dry hung neatly inside the SHADE.',
        [
            ("Bleach heavily and dry flat under blistering midday sun", False),
            ("Wash gently with mild soap, no bleach, dry in shade", True),
            ("Use only once and burn after 30 days", False),
            ("Boil in salty water weekly", False),
        ],
    ),
    (
        'Which simple tool created alongside Community Health Volunteers maps out households with pregnant women, unimmunized babies, boreholes, refuse dumps, and distant hamlets inside a CHPS zone?',
        'A participatory Community Spot/Resource Map makes hidden pockets of unreached children, high-risk mothers, and sanitation hazards visible at a glance—guiding fair monthly outreach planning.',
        [
            ("Individual hospital ICU flowsheet", False),
            ("Community resource/spot map", True),
            ("Blood-bank compatibility matrix", False),
            ("Personal bank statement", False),
        ],
    ),
    (
        'When conducting home-visit outreach to trace a mother whose baby missed Pentavalent 3 two months ago, which communication attitude restores clinic return best?',
        'Shaming or scolding pushes families further away! Greet warmly, listen empathetically to real barriers (transport fare, long queues, fear of minor fever, partner permission), correct myths kindly, and schedule a convenient catch-up clinic or outreach visit.',
        [
            ("Scold loudly in front of neighbours for neglecting her child", False),
            ("Leave zero contact details and walk off", False),
            ("Threaten to arrest her immediately at the village gate", False),
            ("Listen empathetically to barriers, reassure politely, and agree on a convenient catch-up plan", True),
        ],
    ),
    (
        "Which integrated package underpins Ghana's Prevention of Mother-to-Child Transmission (PMTCT) of HIV programme?",
        'Early ANC HIV testing, prompt lifelong maternal Antiretroviral Therapy (ART) maintaining viral suppression, safe skilled delivery, infant ARV prophylaxis, exclusive breastfeeding while adherent to maternal ART, and Early Infant Diagnosis (EID) slash vertical transmission dramatically.',
        [
            ("Waiting until active labour pains begin before offering HIV tests", False),
            ("Stopping maternal antiretroviral therapy during pregnancy and birth", False),
            ("Feeding unboiled cow milk and raw water right from the first day", False),
            ("Early testing, ART, safe birth, prophylaxis, safe feeding, EID", True),
        ],
    ),
    (
        "During a women's fellowship talk on early breast-cancer detection, when is the BEST monthly window for a menstruating woman to perform Breast Self-Awareness / Examination?",
        'About 7 to 10 days after menstruation starts (just after period ends), hormonal breast swelling and tenderness are lowest—making unusual firm lumps, skin dimpling, nipple retraction, or bloody discharge much easier to notice early.',
        [
            ("During heavy painful PMS swelling 1 day before menses", False),
            ("About 7 to 10 days after the menstrual period begins (when breasts are least tender/swollen)", True),
            ("Never check until pain prevents sleeping", False),
            ("Once every 5 years after menopause only", False),
        ],
    ),
    (
        'What fluoride toothbrushing recommendation helps parents protect primary-school children from dental caries without fluorosis?',
        'Brush twice daily (morning and especially bedtime!) using a small pea-sized smear of fluoride toothpaste, coach children to SPIT out foam rather than swallow, and limit sticky sugary snacks/sodas between meals.',
        [
            ('Brush twice daily with a pea-sized smear of fluoride toothpaste, spit out, and limit sugary snacks', True),
            ('Swallow a full ribbon of adult paste after every meal', False),
            ('Rinse teeth strictly with sweetened cola', False),
            ('Wait until permanent adult teeth fall out before brushing', False),
        ],
    ),
    (
        'Which household poison-prevention rule directly stops fatal kerosene, bleach, and pesticide ingestions among curious toddlers?',
        "Store ALL hazardous liquids, medicines, and farm chemicals high/locked out of children's reach inside ORIGINAL clearly labeled containers—NEVER decant poisonous kerosene or weedicide into familiar soda or mineral-water bottles!",
        [
            ("Keep weedicide in clear mineral-water bottles beside the kitchen bench", False),
            ("Pour bleach straight inside soup bowls for easy mopping", False),
            ("Store chemicals locked/high out of reach in original labeled containers—never inside drink bottles", True),
            ("Leave loose brightly coloured tablets on low stools", False),
        ],
    ),
    (
        'During a primary-school screening visit, a pupil constantly squints, rubs his eyes, leans closely over notebooks, and misreads blackboard letters. What is the BEST action?',
        "Uncorrected refractive error or eye infection often masquerades as poor academic effort or 'laziness.' Flag politely to the teacher and parents and refer promptly for formal visual-acuity testing and eye care.",
        [
            ("Advise him to improve handwriting before assessment", False),
            ("Refer pupil for eye assessment promptly", True),
            ("Move him to the back row until he improves", False),
            ("Pour salt water into both eyes to clear vision", False),
        ],
    ),
    (
        'According to the WHO NCD prevention framework, which four shared modifiable behaviors drive most heart disease, stroke, diabetes, chronic lung disease, and major cancers?',
        "Curbing the 'Big Four'—tobacco use, harmful alcohol consumption, unhealthy diets (excess salt/sugar/trans fats), and physical inactivity—dramatically slashes preventable adult NCD deaths nationwide.",
        [
            ("Tobacco, alcohol, diet, inactivity", True),
            ("Mosquitoes, roundworms, blackflies, snails", False),
            ("Vaccination, handwashing, breastfeeding, clean water", False),
            ("Cold wind, wet hair, spicy ginger, early sleep", False),
        ],
    ),
    (
        'Why must immunization tally sheets and clinic registers be marked IMMEDIATELY as each client receives service—never reconstructed from memory at month-end?',
        'Real-time point-of-service tallying prevents recall drift, duplicated counts, missing defaulters, and distorted DHIMS-2 district indicators—safeguarding accurate vaccine ordering and national resource allocation.',
        [
            ("Because ink fades completely after 24 hours", False),
            ("So clinics can guess bigger numbers at year-end", False),
            ("To hide low turnout days from supervisors", False),
            ("To guarantee accurate, timely DHIMS-2 data, reliable stock forecasting, and clean defaulter tracking", True),
        ],
    ),
    (
        'When referring a critically ill newborn from a rural CHPS compound to the district hospital, which detail is MOST vital on the written referral slip?',
        'A crisp, complete referral form prevents lethal duplication or blind guessing at hospital: include patient ID/age, brief key findings & vitals, exact pre-referral drug/dose/time given, clear reason for referral, and escort/contact phone.',
        [
            ('Only the name of the village Chief', False),
            ('Patient ID/age, key findings/vitals, exact pre-referral treatments with dose and time, reason for referral, and contact details', True),
            ("A blank slip with 'Please see patient' only", False),
            ("Only the mother's favourite food preference", False),
        ],
    ),
    (
        'Which home-safety habit sharply reduces severe scalding burns among crawling infants inside busy Ghanaian compound kitchens?',
        'Place cooking pots securely on elevated stable stoves with handles turned INWARD away from edges, create a safe kid-free zone around hot charcoal coalpots/frying oil, and test bathwater temperature with elbow/wrist before placing a child inside.',
        [
            ("Setting bubbling soup pots directly onto low doorway mats", False),
            ("Elevating hot stoves, turning pot handles inward, blocking cooking zones, and testing bathwater first", True),
            ("Testing toddler bathwater using your toe after sitting baby inside", False),
            ("Letting toddlers pour boiling tea independently to practice", False),
        ],
    ),
    (
        'When planning monthly rural CWC outreach sites with CHVs, which scheduling habit minimizes missed mothers during farming and market seasons?',
        'Aligning outreach clinic dates/hours outside peak market trading days and heavy morning farm rush—and rotating convenient community landmarks (church yards, schools, shades)—cuts travel barriers and slashes EPI dropouts.',
        [
            ("Schedule visits outside peak farm/market times", True),
            ("Cancel sites abruptly without notifying elders", False),
            ("Refuse to inform mothers of next outreach date", False),
            ("Book only during peak market hours 10 km away", False),
        ],
    ),
    (
        'Which measurable outcome best proves a community WASH and nutrition programme achieved lasting behavior change rather than just short-term activity?',
        'Process outputs count flyers handed out or durbars held; true sustained impact shows rising real behaviors and health outcomes—e.g., homes actively maintaining stocked tippy-taps, functional ODF latrines, improved exclusive breastfeeding rates, and declining under-5 diarrhoea/stunting.',
        [
            ("Sustained latrine use, higher exclusive breastfeeding, lower under-5 diarrhoea", True),
            ("Total bottles of mineral water served to guests at launch, number of guests, and duration of service", False),
            ("Length of speeches delivered during opening day, number of volunteers, and total minutes of community outreach activities", False),
            ("Number of printed posters stacked inside the clinic cupboard, total pages, and color contrast ratio", False),
        ],
    ),
])
