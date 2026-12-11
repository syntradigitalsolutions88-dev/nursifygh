QUESTIONS = [
    (
        "How often MUST a Nurse Assistant Preventive check and record the internal temperature of the CHPS compound vaccine refrigerator (Ice-Lined Refrigerator)?",
        "Check and plot vaccine fridge temperature TWICE daily—every morning and every afternoon, including weekends and public holidays—confirming the safe +2 C to +8 C zone so temperature excursions are caught early.",
        [
            ("Once a month during report submission", False),
            ("Twice daily (morning and afternoon), including weekends and holidays", True),
            ("Only during rainy season", False),
            ("Only when electricity goes out", False),
        ],
    ),
    (
        "Before packing frozen ice packs from the deep freezer directly into a vaccine carrier for an outreach clinic, what essential step prevents Pentavalent and PCV vials from freezing?",
        "Frozen ice packs emerge near -20 C. Leave them at room temperature ('conditioning') until droplets form on the surface and ice rattles slightly inside (~0 C) before placing them inside the carrier with vaccines.",
        [
            ("Pack rock-solid -20 C packs directly touching Pentavalent vials", False),
            ("Wrap vials in wet soaked cloth touching bare ice", False),
            ("Condition ice packs at room temperature until ice moves slightly inside before packing", True),
            ("Boil the ice packs in hot water first", False),
        ],
    ),
    (
        "Which Vaccine Vial Monitor (VVM) appearance confirms a vaccine vial is SAFE to administer (assuming expiry date and cold chain are intact)?",
        "A VVM inner square that is LIGHTER than the outer reference circle indicates acceptable cumulative heat exposure (Stage 1 or Stage 2). Equal colour (Stage 3) or darker (Stage 4) means discard immediately.",
        [
            ("Inner square lighter than the outer circle", True),
            ("Inner square identical colour to the outer circle", False),
            ("Inner square darker than the outer circle", False),
            ("Outer sticker completely peeled off and missing", False),
        ],
    ),
    (
        "Under the WHO/GHS Multi-Dose Vial Policy (MDVP), opened liquid multi-dose vials (such as OPV, Pentavalent, Td, and PCV) may be reused on subsequent days for up to:",
        "Opened preservative-containing liquid vials remain usable up to 28 days ONLY if un-expired, kept continuously at +2 C to +8 C, septum uncontaminated/dry, and VVM remains valid. Reconstituted BCG/MR/YF must be discarded within 6 hours.",
        [
            ("6 hours maximum for every vaccine", False),
            ("Up to 28 days if stored at +2 C to +8 C, uncontaminated, unexpired, with valid VVM", True),
            ("Up to 12 months at room temperature", False),
            ("Indefinitely until the bottle looks empty", False),
        ],
    ),
    (
        "On a child's Growth Monitoring & Promotion (GMP) chart in the Maternal and Child Health Record Book, a toddler's weight line stays completely FLAT for 2 consecutive monthly weighings. What does this signify?",
        "A flat or downward weight-for-age curve indicates growth faltering (early malnutrition or underlying illness like TB/worms/chronic diarrhoea). Assess feeding, screen for illness, counsel caregiver intensely, and schedule early follow-up or referral.",
        [
            ("Excellent healthy steady weight maintenance", False),
            ("Normal adult stabilization", False),
            ("Growth faltering requiring feeding assessment, illness screening, counseling, and follow-up", True),
            ("Automatic indication to stop breastfeeding immediately", False),
        ],
    ),
    (
        "A mother asks whether to give her healthy 3-month-old baby sips of plain drinking water during hot Harmattan afternoons in Berekum. What is the CORRECT guidance?",
        "Breastmilk is roughly 88% water and satisfies all hydration and nutritional needs for the first 6 months. Giving water introduces diarrhoea pathogens, reduces milk intake, and breaks exclusive breastfeeding.",
        [
            ("Give boiled warm water twice daily after breastfeeding", False),
            ("Give diluted sugar water when the baby cries", False),
            ("Substitute half-strength cow's milk at midday", False),
            ("Give breastmilk ONLY—no water or other fluids until 6 full months of age", True),
        ],
    ),
    (
        "At what age should a healthy infant begin receiving soft, nutrient-dense complementary foods alongside continued breastfeeding, and what Vitamin A capsule dose is given from 6 to 11 months?",
        "Exclusive breastfeeding ends at 6 completed months, when iron- and nutrient-rich complementary foods start while breastfeeding continues to 2 years and beyond. Vitamin A dose: 100,000 IU (blue capsule) at 6–11 months, then 200,000 IU (red capsule) every 6 months from 12–59 months.",
        [
            ("Complementary foods at 6 months; Vitamin A 100,000 IU (6–11 mo) then 200,000 IU every 6 mo (12–59 mo)", True),
            ("Solid kenkey at 2 months; Vitamin A 500,000 IU weekly", False),
            ("Complementary foods at 18 months; no Vitamin A needed", False),
            ("Water only from birth; Vitamin A given intravenously", False),
        ],
    ),
    (
        "Under Ghana's Malaria in Pregnancy guidelines, which client should NOT receive IPTp-SP (Sulfadoxine-Pyrimethamine) during antenatal outreach?",
        "SP is contraindicated in the FIRST trimester (folate antagonism/teratogenic risk) and in HIV-positive women taking daily cotrimoxazole prophylaxis (overlapping sulfonamide toxicity). Give SP starting in the second trimester (from 16 weeks/quickening) at least 4 weeks apart.",
        [
            ("A 24-week healthy primigravida with negative malaria RDT", False),
            ("A woman in her first trimester (<13 weeks) or on daily cotrimoxazole prophylaxis", True),
            ("A 28-week multigravida who received her previous SP 5 weeks ago", False),
            ("A 32-week mother sleeping under an ITN", False),
        ],
    ),
    (
        "For a healthy normal-weight newborn delivered at a rural facility, how long should the first routine bath be delayed to prevent life-threatening hypothermia?",
        "Wet newborns lose heat rapidly through evaporation and conduction, triggering hypoglycaemia and sepsis. Dry and place skin-to-skin immediately after birth, keep wrapped/hatted, and delay the first full bath for at least 24 hours.",
        [
            ("Bathe in cold water 5 minutes after delivery", False),
            ("Delay bathing for 1 full week always", False),
            ("Delay the first full bath for at least 24 hours after birth", True),
            ("Wash vigorously under a ceiling fan", False),
        ],
    ),
    (
        "During a postnatal home visit, the NAP sees a grandmother preparing ash and palm oil to dab onto a 3-day-old newborn's umbilical cord stump. What is the BEST education to give?",
        "Traditional substances (cow dung, ash, toothpaste, herbs) introduce Clostridium tetani spores causing fatal neonatal tetanus and omphalitis. Teach respectful clean, dry cord care (or GHS-recommended chlorhexidine 7.1% where supplied) and keeping the stump uncovered above the diaper.",
        [
            ("Encourage using clean wood ash to dry it faster", False),
            ("Explain politely that ash/oil risks deadly tetanus and demonstrate clean, dry cord care (or chlorhexidine)", True),
            ("Cover the stump tightly with dirty moist gauze", False),
            ("Apply crushed antibiotic powder from the market", False),
        ],
    ),
    (
        "A 5-week-old infant brought to a CHPS compound has a respiratory rate of 64 breaths/min (counted twice for a full minute), poor suckling, and axillary temperature of 35.1 C. What do these signs indicate?",
        "In young infants (<2 months), respiratory rate >=60 breaths/min, hypothermia (<35.5 C) or fever (>=37.5 C), poor feeding, and chest indrawing are CRITICAL newborn danger signs of Possible Serious Bacterial Infection (neonatal sepsis)—refer urgently after first-dose pre-referral antibiotics.",
        [
            ("Normal quiet infant breathing pattern", False),
            ("Simple teething discomfort", False),
            ("Mild nasal congestion treated with honey", False),
            ("Possible serious neonatal infection/sepsis requiring urgent hospital referral", True),
        ],
    ),
    (
        "How should a caregiver prepare a standard packet of WHO low-osmolarity Oral Rehydration Salts (ORS), and how long may the mixed solution be kept?",
        "Dissolve 1 complete sachet in exactly 1 LITRE (two standard 500 mL sachets/bottles) of clean safe drinking water—never dilute too much or too little. Keep covered and discard any unused solution after 24 hours.",
        [
            ("1 sachet in 1 litre of clean drinking water; discard unused solution after 24 hours", True),
            ("1 sachet in 200 mL tea; store for 5 days", False),
            ("1 sachet boiled strongly for 30 minutes in salt water", False),
            ("Half a sachet in dirty stream water for 3 days", False),
        ],
    ),
    (
        "If commercial ORS sachets are temporarily out of stock at a remote village, what are the safe proportions for homemade Salt-Sugar Solution (SSS)?",
        "Safe homemade SSS: 1 litre of clean safe drinking water + 6 level teaspoons of sugar + half (1/2) level teaspoon of salt. Always taste before giving—it should taste no saltier than tears to avoid hypernatraemic dehydration.",
        [
            ("1 litre water + 6 level tsp sugar + 3 heaped tbsp salt", False),
            ("1 litre clean water + 6 level tsp sugar + 1/2 level tsp salt (no saltier than tears)", True),
            ("500 mL water + 1 cup salt only", False),
            ("1 litre water + 10 tsp palm oil + 1 tsp pepper", False),
        ],
    ),
    (
        "When advising a rural household building a new Kumasi Ventilated Improved Pit (KVIP) or pit latrine, what is the minimum safe horizontal distance from a shallow drinking-water well or borehole?",
        "To prevent faecal groundwater contamination driving cholera and typhoid outbreaks, site pit latrines at least 30 metres (about 100 feet) away from and DOWNHILL/downstream of wells, boreholes, or springs.",
        [
            ("2 metres uphill beside the well", False),
            ("5 metres right inside the kitchen courtyard", False),
            ("At least 30 metres away and downhill from any well or borehole", True),
            ("Distance does not matter if covered with wood", False),
        ],
    ),
    (
        "Which option correctly captures the WHO Five Keys to Safer Food taught during market food-vendor hygiene checks?",
        "WHO Five Keys prevent foodborne illness: (1) Keep clean, (2) Separate raw and cooked food, (3) Cook thoroughly, (4) Keep food at safe temperatures (<5 C cold / >60 C hot), and (5) Use safe water and raw materials.",
        [
            ("Wash hands only at night and mix raw chicken with cooked salad", False),
            ("Leave cooked stew lukewarm at 30 C for 12 hours", False),
            ("Reheat food briefly just until slightly warm", False),
            ("Keep clean, separate raw/cooked, cook thoroughly, safe temperatures, and safe water/ingredients", True),
        ],
    ),
    (
        "What is the core strategy of Community-Led Total Sanitation (CLTS) aimed at achieving Open Defecation Free (ODF) villages?",
        "Instead of handing out free latrines or lecturing, CLTS uses participatory 'triggering' exercises (mapping defecation sites, feces-to-food demonstration) so villagers collectively recognize shame/disgust and construct and use their own latrines.",
        [
            ("Participatory triggering that empowers the community to analyze sanitation risks and build their own latrines", True),
            ("Waiting passively for central government contractors to build every house a toilet", False),
            ("Distributing antibiotics weekly to every household", False),
            ("Handing out printed English posters only", False),
        ],
    ),
    (
        "During rainy-season malaria prevention outreach, a family says 'We hung the ITN over the doorway as a curtain to keep mosquitoes outside.' What correction should the NAP give?",
        "Insecticide-Treated Nets (LLINs/ITNs) protect most effectively when tucked completely under the sleeping mattress EVERY night so sleepers breathe safely inside the insecticidal barrier—pair with clearing stagnant water in discarded tins/tires.",
        [
            ("Doorway curtains block 100% of malaria transmission", False),
            ("Sleep inside the tucked-in ITN every single night and eliminate stagnant mosquito breeding sites", True),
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
            ("Flush and scrub gently with soap and running water for 15 minutes, avoid immediate closure, and refer for rabies PEP", True),
            ("Wait 2 weeks to see if the dog falls ill before washing", False),
        ],
    ),
    (
        "In the GATHER approach to client-centered family planning counseling, what do the letters stand for?",
        "GATHER structures empathetic, non-coercive counseling: Greet warmly, Ask about client needs/reproductive goals, Tell accurately about options, Help client choose freely, Explain how to use/side effects, and Return/schedule follow-up.",
        [
            ("Guess, Advise, Threaten, Hurry, End, Reject", False),
            ("Give, Assess, Test, Hospitalize, Educate, Record", False),
            ("Group, Audit, Train, Handle, Evaluate, Report", False),
            ("Greet, Ask, Tell, Help, Explain, Return", True),
        ],
    ),
    (
        "Which symptom reported by a 32-week pregnant woman during an outreach home visit warrants IMMEDIATE same-day referral to a hospital?",
        "Severe persistent headache, blurred vision, epigastric pain, sudden facial/hand swelling, vaginal bleeding, fever, convulsions, leaking liquor, or reduced fetal movement are critical danger signs (e.g., severe pre-eclampsia/eclampsia/abruption) requiring urgent obstetric care.",
        [
            ("Severe headache with blurred vision and sudden swelling of face and hands", True),
            ("Mild ankle swelling after standing all day that resolves overnight", False),
            ("Occasional mild heartburn after spicy food", False),
            ("Slight painless uterine tightening twice in the evening", False),
        ],
    ),
    (
        "When tracing a patient who defaulted from TB DOT treatment or an infant who missed Pentavalent 3 during home visiting, what ethical rule protects the client's dignity?",
        "Maintain strict confidentiality and a respectful, non-judgmental tone. Never announce a client's TB/HIV status to neighbours or landlords—explore practical barriers (transport, side effects, clinic hours) to restore care.",
        [
            ("Announce the missed HIV/TB clinic visit loudly to neighbours so they pressure the patient", False),
            ("Approach discreetly and non-judgmentally, protect confidentiality, and help overcome practical barriers", True),
            ("Threaten immediate police arrest on the first missed day", False),
            ("Erase the client's name from the clinic register so completion rates look high", False),
        ],
    ),
    (
        "What simple, high-impact environmental measure drastically reduces airborne TB transmission inside a crowded rural clinic waiting bay?",
        "Natural cross-ventilation (opening opposite windows and doors), sunlight/UV air exchange, fast triage of coughing patients, and teaching cough etiquette (elbow/tissue + mask) rapidly dilute infectious droplet nuclei.",
        [
            ("Sealing all windows tightly shut with curtains drawn", False),
            ("Spraying sweet room freshener every 30 minutes", False),
            ("Maximizing natural cross-ventilation with open windows/doors, sunlight, and cough etiquette", True),
            ("Packing coughing patients closely beside newborns", False),
        ],
    ),
    (
        "During a suspected district cholera outbreak, which community-level action MOST rapidly prevents secondary deaths while waiting for hospital transport?",
        "Acute watery 'rice-water' diarrhoea kills via rapid shock within hours. Starting immediate aggressive ORS rehydration (oral rehydration corners), chlorinating drinking water, disinfecting vomit/stools, and reporting immediately save lives.",
        [
            ("Starting immediate ORS rehydration, safe water chlorination, strict hygiene, and urgent outbreak reporting", True),
            ("Restricting fluids to stop diarrhoea volume", False),
            ("Hiding suspected cases to avoid alarming tourists", False),
            ("Sharing leftover adult antibiotics blindly across healthy households", False),
        ],
    ),
    (
        "Why must CHPS outreach tally sheets (immunization, CWC, antenatal, outpatient) be completed accurately in real time before leaving the community?",
        "Timely, honest tallying eliminates recall errors, drives accurate vaccine stock forecasting and DHIMS2 national planning, and prevents dangerous under- or over-reporting of disease trends.",
        [
            ("Estimating numbers roughly from memory at the end of the month saves ink", False),
            ("Real-time tallying ensures accurate stock planning, DHIMS2 reporting, and reliable surveillance data", True),
            ("Inventing extra attendances raises facility funding legally", False),
            ("Registers only need updating once per year", False),
        ],
    ),
    (
        "At the end of a hands-on community nutrition demonstration showing mothers how to enrich infant porridge with groundnut paste and palm oil, how does the NAP verify learning actually occurred?",
        "Return demonstration (having 1 or 2 caregivers prepare or explain back the key steps in their own words) directly confirms comprehension and practical confidence far better than passive nodding.",
        [
            ("Asking 'Do you understand?' and ending immediately when everyone nods", False),
            ("Handing out written English textbooks to non-literate participants", False),
            ("Speaking louder during the final minute", False),
            ("Requesting return demonstration and teach-back questions in the local language", True),
        ],
    ),
]

QUESTIONS.extend([
    (
        "Among routine EPI vaccines stored in a Ghanaian CHPS compound, which vaccine is MOST sensitive to heat degradation?",
        "Oral Polio Vaccine (OPV) is the most heat-sensitive routine EPI vaccine (followed by Measles-Rubella, Yellow Fever, and BCG). Monitor VVM strictly and use Stage 2 vials before Stage 1 vials.",
        [
            ("Tetanus-diphtheria (Td)", False),
            ("Oral Polio Vaccine (OPV)", True),
            ("Hepatitis B monovalent", False),
            ("Inactivated Polio Vaccine (IPV)", False),
        ],
    ),
    (
        "Two unopened Measles-Rubella vials sit inside the fridge: Vial A expires in December 2027 with a VVM inner square slightly darkened (Stage 2), while Vial B expires in March 2027 with a crisp white VVM (Stage 1). Which vial should be used FIRST?",
        "Normally follow First-Expiry-First-Out (FEFO), EXCEPT when a vial shows greater cumulative heat exposure (Stage 2 VVM)—use the Stage 2 vial first before it reaches unusable Stage 3, provided it has not expired.",
        [
            ("Use Vial A (Stage 2, still valid) FIRST to prevent heat-exposure wastage", True),
            ("Discard both immediately", False),
            ("Freeze Vial A overnight to turn its VVM white again", False),
            ("Save Vial A for next year's campaign", False),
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
            ("Buried shallowly beside the school football field", False),
            ("Left unlocked inside a classroom cupboard", False),
            ("Carried back sealed to the health facility for approved incineration/disposal", True),
            ("Emptied into the market plastic rubbish heap", False),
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
            ("Chin touches breast, mouth wide open, lower lip turned outward, more areola visible above", True),
            ("Only the tip of the nipple sits pinched inside closed lips", False),
            ("Lower lip tucked inward making loud smacking clicking noises", False),
            ("Baby's chin pulled far back from the breast", False),
        ],
    ),
    (
        "When advising a mother of a 7-month-old infant on complementary feeding, which meal characteristic best prevents stunting and anaemia?",
        "Thick, nutrient-dense mashed foods enriched with protein/iron (groundnut paste, beans, mashed fish/egg, dark leafy greens, orange-fleshed foods) fed 2 to 3 times daily alongside breastmilk fuel rapid brain and body growth—thin watery porridge fills tiny stomachs with minimal calories.",
        [
            ("Watery plain starch koko diluted heavily with plain sugar water once daily", False),
            ("Thick mashed enriched meals (protein, greens, oil/groundnut) fed 2–3x daily alongside breastmilk", True),
            ("Carbonated soft drinks with plain white bread crusts", False),
            ("Stopping breastmilk completely at month 7", False),
        ],
    ),
    (
        "During community nutrition screening, a toddler shows severe visible muscle wasting ('baggy pants' loose skin folds, ribs prominent, wizened 'old-man' face), alert irritable mood, and NO oedema. Which form of SAM is this?",
        "Severe energy + protein deficit without oedema defines Marasmus. Kwashiorkor features bilateral pitting oedema, moon face, apathetic miserable mood, sparse reddish hair, and flaky paint dermatosis.",
        [
            ("Kwashiorkor", False),
            ("Obesity", False),
            ("Marasmus", True),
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
            ("Wearing shoes outdoors, using latrines, handwashing with soap, and washing raw produce", True),
            ("Walking barefoot daily on damp farm fields", False),
            ("Taking antibiotics every weekend blindly", False),
            ("Avoiding drinking clean boiled water", False),
        ],
    ),
    (
        "After adding standard chlorine water-purification tablets (e.g., Aquatabs) to a bucket of clear household water, how long must the family wait before drinking?",
        "Chlorine disinfection requires at least 30 minutes of contact time in covered clear water to reliably inactivate bacteria and enteric viruses before safe consumption.",
        [
            ("Drink immediately within 10 seconds", False),
            ("Wait at least 30 minutes before drinking", True),
            ("Boil the chlorinated water dry for 2 hours", False),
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
            ("Sleep, Avoid flies, Filter water, Eat fruit", False),
            ("Salt, Alcohol, Fever, Exercise", False),
            ("Sterilize, Amputate, Freeze, Evaluate", False),
            ("Surgery, Antibiotics, Facial cleanliness, Environmental improvement", True),
        ],
    ),
    (
        "Children living near a slow-moving freshwater dam present with painless terminal blood in urine (haematuria). Which NTD prevention message targets the root transmission cycle?",
        "Urinary schistosomiasis (Bilharzia, Schistosoma haematobium) spreads when skin touches snail-infested contaminated freshwater containing cercariae. Stop wading/swimming in stagnant river water, use piped/borehole water, avoid urinating/defecating near water, and participate in praziquantel MDA.",
        [
            ("Avoid wading/bathing in stagnant snail-infested freshwater, stop urinating near water, and take praziquantel", True),
            ("Spray mosquito coils over bedroom pillows", False),
            ("Eat raw river snails regularly to build immunity", False),
            ("Avoid drinking safe borehole water", False),
        ],
    ),
    (
        "A 16-year-old girl shyly visits the CHPS compound asking about contraception. What attitude upholds Adolescent Sexual and Reproductive Health (ASRH) standards?",
        "Youth-friendly services guarantee privacy, confidentiality, respect, accurate unbiased counseling, and zero scolding/shaming—driving safe uptake rather than pushing teens toward unsafe hidden options.",
        [
            ("Scolding her loudly in front of adult mothers", False),
            ("Ensuring privacy, confidentiality, respect, and non-judgmental accurate counseling", True),
            ("Calling her school headmaster immediately without consent", False),
            ("Refusing to answer questions because she is under 18", False),
        ],
    ),
    (
        "A woman starting the 3-month injectable contraceptive (DMPA) asks whether experiencing lighter periods or temporary absence of bleeding (amenorrhoea) means 'dirty blood is poisoning her womb.' How should the NAP reassure her?",
        "DMPA thins the uterine lining harmlessly—reduced bleeding or amenorrhoea is a normal expected side effect, NOT trapped harmful blood. Pre-counseling prevents fear-driven discontinuation and unintended pregnancy.",
        [
            ("Advise drinking strong herbal laxatives monthly to flush the womb", False),
            ("Tell her she has become permanently infertile", False),
            ("Explain accurately that amenorrhoea occurs harmlessly from a thinned womb lining, not trapped blood", True),
            ("Stop contraception immediately without backup protection", False),
        ],
    ),
    (
        "During a school health talk on Menstrual Hygiene Management (MHM) for upper-primary girls, which advice promotes dignity and prevents urogenital infections?",
        "Change clean sanitary pads (or properly washed/sun-dried reusable cloth pads) every 4 to 6 hours (more often on heavy days), wash externally with clean water/mild soap, wrap and dispose discreetly in covered bins, and stay in school confidently.",
        [
            ("Keep one pad worn continuously for 18 hours", False),
            ("Wash deeply inside the vagina daily with harsh antiseptic bleach", False),
            ("Skip school completely every month", False),
            ("Change clean pads every 4–6 hours, practice external soap-water hygiene, and dispose safely", True),
        ],
    ),
    (
        "At a community NCD screening stand, an adult shows BP 148/94 mmHg after rushing on foot from the farm. What is the BEST next step?",
        "A single rushing BP reading can be transiently elevated. Have the client rest quietly seated for 5 to 10 minutes with arm supported and legs uncrossed, recheck BP properly, counsel low-salt diets (cut excess bouillon cubes/salted fish), and refer for formal confirmation if persistently >=140/90 mmHg.",
        [
            ("Rest seated 5–10 min, recheck accurately, give low-salt lifestyle advice, and refer if persistently high", True),
            ("Tell him immediately he will suffer a stroke tonight", False),
            ("Prescribe oral antihypertensives yourself on the roadside", False),
            ("Ignore readings below 200/120 mmHg completely", False),
        ],
    ),
    (
        "To confer long-term maternal and neonatal tetanus protection across future pregnancies, how many total properly spaced doses of Tetanus-Diphtheria (Td) vaccine complete a woman's standard schedule?",
        "Five properly spaced Td doses (Td1 first contact, Td2 +4 wks, Td3 +6 mo, Td4 +1 yr, Td5 +1 yr) protect women throughout their childbearing years and pass protective transplacental antibodies to newborns.",
        [
            ("One single dose at age 40", False),
            ("Five properly spaced Td doses (Td1 through Td5)", True),
            ("Ten monthly doses", False),
            ("Two doses spaced 1 day apart", False),
        ],
    ),
    (
        "Which task falls OUTSIDE the safe approved scope of a volunteer Community Health Volunteer (CHV) supporting a CHPS zone?",
        "CHVs play vital roles in mobilization, home visits, nutrition/WASH education, reporting births/deaths/disease rumours, and linking clients to CHOs. Independent diagnosis and dispensing of injectable or broad-spectrum prescription antibiotics belong to licensed clinicians.",
        [
            ("Mobilizing mothers for monthly CWC outreach", False),
            ("Recording community births and alerting the CHO about newborn danger signs", False),
            ("Independently diagnosing adults and administering unprescribed IV/IM antibiotics", True),
            ("Demonstrating proper handwashing with tippy-taps", False),
        ],
    ),
    (
        "Why does Social and Behavior Change Communication (SBCC) using role-play, local FM radio drama, and trusted peer champions outperform one-way English lectures in changing health habits?",
        "Behavior change depends on norms, trust, perceived risk, and self-efficacy. Participatory culturally resonant formats address real local barriers and engage emotions and practical action steps in the audience's native language.",
        [
            ("Because lectures are illegal in public halls", False),
            ("Because English pamphlets automatically eliminate illiteracy", False),
            ("Because rural residents refuse to listen to nurses", False),
            ("Because participatory local-language formats engage real beliefs, norms, and practical skills", True),
        ],
    ),
    (
        "A CHPS zone targets 400 infants under 1 year annually (monthly target ~33 infants). If only 18 received Pentavalent 3 in March and the cumulative red line on the EPI Monitoring Chart lags below target, what should the NAP do?",
        "The monthly immunization monitoring chart immediately exposes unimmunized pockets ('high access/high dropout' vs 'low access'). Review the register, trace defaulters via CHVs, adjust outreach clinic timing/sites to market/farming schedules, and close coverage gaps.",
        [
            ("Trace defaulters with CHVs, verify vaccine stock, and optimize outreach sites/times to close the gap", True),
            ("Erase March's line and rewrite 35 infants", False),
            ("Cancel April's CWC clinic to save transport fuel", False),
            ("Ignore the chart until next year's national audit", False),
        ],
    ),
    (
        "During an outreach waste-management check, a villager says 'I throw leftover cooking scraps and plastics together behind my kitchen wall.' What practical household waste tip prevents both flies/rodents and mosquito breeding?",
        "Separating organic scraps (composting/buried pit covered with soil) from non-biodegradable plastics/tins (collecting cleanly in covered bins or recycling/removal) eliminates fly maggots, rodent burrows, and water-holding plastic mosquito breeding sites.",
        [
            ("Leave wet food uncovered next to drinking barrels", False),
            ("Separate organic compost from dry plastics/tins inside covered bins to stop flies, rodents, and puddles", True),
            ("Pile tin cans right beside open stagnant drainage", False),
            ("Dump waste straight into the village borehole stream", False),
        ],
    ),
    (
        "Which clean, low-cost handwashing device is widely promoted by NAPs at rural households and schools lacking piped running water?",
        "A Tippy-Tap uses a suspended perforated jerrycan tilted by a foot pedal over a soapy net and gravel soakaway pit—delivering running water hygienically while saving water and preventing re-contamination of shared tap handles.",
        [
            ("A shared bucket where ten children dip dirty hands simultaneously", False),
            ("Wiping dusty hands on a common dry apron", False),
            ("A Tippy-Tap foot-operated jerrycan station with soap and soakaway pit", True),
            ("Dipping fingers briefly inside a cooking pot", False),
        ],
    ),
    (
        "When closing a community health education session on exclusive breastfeeding, which measurable indicator confirms immediate community readiness rather than just polite applause?",
        "Evaluating specific verifiable commitments—such as mothers stating one exact breastfeeding advantage, demonstrating proper attachment on a doll, and naming the next CWC date—proves actionable knowledge transfer.",
        [
            ("Loud clapping at the end of the talk", False),
            ("Attendance count exceeding 50 chairs", False),
            ("Zero questions asked by the audience", False),
            ("Caregivers demonstrating attachment skills and recalling key warning signs/clinic dates accurately", True),
        ],
    ),
])

QUESTIONS.extend([
    (
        "Before reconstituting a freeze-dried Measles-Rubella or BCG vaccine vial at an outreach clinic, which diluent rule MUST be strictly enforced?",
        "Always use the exact manufacturer-matched diluent supplied WITH that vaccine, cooled to +2 C to +8 C beforehand (warm diluent causes thermal shock killing live vaccine virus!). Mixing vaccines with the wrong drug/diluent (e.g., pancuronium or insulin) causes fatal immunization tragedies.",
        [
            ("Use plain boiled tap water if diluent runs low", False),
            ("Use ONLY the matching manufacturer diluent chilled to +2 C to +8 C prior to mixing", True),
            ("Use any spare sterile fluid sitting on the injection tray", False),
            ("Heat the diluent in direct sunlight before shaking", False),
        ],
    ),
    (
        "A 10-month-old infant received Pentavalent 1 at 6 weeks and then missed clinics for 8 months. How should the NAP catch up the child's vaccination schedule?",
        "NEVER restart an interrupted immunization series from dose 1! Immune memory persists; simply continue with the next overdue dose (Pentavalent 2 today) and space remaining doses using minimum recommended intervals.",
        [
            ("Continue with the next overdue dose without restarting the entire series", True),
            ("Restart completely back at BCG and Pentavalent 1", False),
            ("Refuse all future vaccines because the child is overdue", False),
            ("Give Pentavalent 2 and 3 inside the same syringe simultaneously", False),
        ],
    ),
    (
        "Inside an EPI vaccine refrigerator, why is a 30-Day Temperature Recorder (30DTR / Fridge-tag) placed in the middle basket beside vaccines?",
        "A 30DTR continuously logs temperature history including overnight, weekend, and power-cut excursions—alerting staff immediately if heat (>+8 C for 10 hrs) or freezing (<-0.5 C for 1 hr) alarms trigger, which manual spot checks twice daily can easily miss.",
        [
            ("To play background music during clinics", False),
            ("To charge staff mobile phones safely", False),
            ("To continuously log hidden overnight/weekend heat or freeze excursions and raise alarms", True),
            ("To automatically sterilize syringes inside the fridge", False),
        ],
    ),
    (
        "Why is Ghana's integrated Maternal and Child Health Record Book (MCHRB) kept directly by the MOTHER rather than locked permanently inside a clinic cabinet?",
        "A home-based integrated record empowers mothers to track antenatal visits, birth plans, immunizations, growth curves, nutrition advice, and danger signs—ensuring seamless continuity if she delivers or seeks urgent care at ANY facility across Ghana.",
        [
            ("To save clinic cupboard space only", False),
            ("To hide poor attendance statistics from supervisors", False),
            ("To restrict mothers from reading their own test results", False),
            ("To empower families and maintain continuity of care across any health facility visited", True),
        ],
    ),
    (
        "Under WHO's 2016 positive-pregnancy-experience ANC model adopted in Ghana, what minimum number of antenatal contacts is recommended for a normal uncomplicated pregnancy?",
        "Shifting up from the older 4-visit FANC model, the updated WHO guideline recommends at least 8 ANC contacts (first contact in trimester 1 before 12 weeks) to reduce stillbirths, detect pre-eclampsia/anaemia earlier, and strengthen counseling.",
        [
            ("At least 8 contacts starting before 12 weeks", True),
            ("2 contacts total (booking and labour)", False),
            ("1 contact at 38 weeks only", False),
            ("16 mandatory inpatient admissions", False),
        ],
    ),
    (
        "Following an uncomplicated birth in Ghana, which schedule captures the four recommended routine postnatal check-up windows?",
        "Most maternal and newborn deaths cluster in the first week! Routine PNC contacts occur within 24 hours of birth, on Day 3 (48–72 hours), between Days 7 and 14, and at Week 6 postpartum.",
        [
            ("Only once at 12 months postpartum", False),
            ("Within 24 hrs, Day 3 (48–72 hrs), Days 7–14, and Week 6 postpartum", True),
            ("Every 6 months starting after year 1", False),
            ("Only if the mother complains of bleeding", False),
        ],
    ),
    (
        "A nursing mother returning to market trading asks how to safely store freshly hand-expressed breastmilk for her 4-month-old baby without a refrigerator at home. What advice is safe?",
        "Freshly expressed breastmilk placed in a clean, tightly covered food-grade container kept in the coolest shaded corner of the room stays safe roughly 4 to 6 hours (up to 4 days if refrigerated at <=4 C). Feed with a clean open cup—avoid hard-to-clean feeding bottles.",
        [
            ("Store in an open rusty mug on a sunny window ledge for 3 days", False),
            ("Mix immediately with cold river water", False),
            ("Keep tightly covered in a cool shaded spot (up to ~4–6 hrs) and feed via clean open cup", True),
            ("Boil breastmilk vigorously twice daily", False),
        ],
    ),
    (
        "To meet minimum dietary diversity standards for a 10-month-old Ghanaian infant starting complementary meals, daily nutrition should combine:",
        "Drawing regularly from diverse food groups—grains/roots, legumes/nuts (groundnuts/beans), animal-source foods (fish/egg/meat), vitamin-A-rich fruits/vegetables (pawpaw/mango/kontomire), and healthy oils—guards against stunting, wasting, and micronutrient gaps.",
        [
            ("Plain white starch porridge morning, noon, and night", False),
            ("Sweet biscuits dissolved in plain water", False),
            ("Salty instant noodles exclusively", False),
            ("Multiple food groups daily including protein/iron sources, staples, dark greens/fruits, and healthy fat", True),
        ],
    ),
    (
        "Which storage and cooking tip preserves iodine inside iodized salt used to prevent goitre and impaired child brain development?",
        "Iodine volatilizes/evaporates with heat, light, moisture, and air. Keep iodized salt sealed inside a dark airtight container away from stoves, and add it near the END of cooking rather than boiling vigorously for an hour.",
        [
            ("Store in a tightly closed dark dry container and add near the end of cooking", True),
            ("Spread salt uncovered on sunny outdoor trays to dry", False),
            ("Boil salt hard for 90 minutes before dropping soup ingredients", False),
            ("Rinse salt briefly under running tap water", False),
        ],
    ),
    (
        "Which local Ghanaian meal pairing best enhances dietary iron absorption to prevent anaemia in adolescent girls and pregnant women?",
        "Dark leafy greens (kontomire), beans, dried fish/herring, and liver supply iron; pairing with Vitamin C-rich fresh tomato, lime, orange, or pawpaw boosts intestinal absorption markedly while avoiding tea/coffee right beside the meal.",
        [
            ("Plain white rice washed down with strong black tea", False),
            ("Kontomire/beans/fish stew paired with fresh citrus or pawpaw (Vitamin C)", True),
            ("Carbonated soft drink with plain crackers", False),
            ("Skipping lunch daily to save appetite", False),
        ],
    ),
    (
        "Under Ghana's routine Child Welfare Clinic nutrition programme, starting at what age do young children receive semi-annual preventive deworming (albendazole/mebendazole)?",
        "Preventive deworming starts at 12 months (1 year) and continues every 6 months up to 59 months (and through basic school-age campaigns) to reduce intestinal worm burden, stunting, and iron-deficiency anaemia.",
        [
            ("At birth alongside BCG", False),
            ("At 2 months of age", False),
            ("Starting at 12 months, every 6 months (12–59 months)", True),
            ("Only after turning 18 years old", False),
        ],
    ),
    (
        "Which household water-storage habit keeps clean treated drinking water safe from re-contamination inside a rural compound?",
        "Dipping dirty handheld cups straight inside open water drums reintroduces E. coli and cholera. Store water in a narrow-mouthed, tightly covered clean container fitted with a tap or dedicated long-handled ladle hung cleanly off the floor.",
        [
            ("Leaving the drum wide open so children scoop with unwashed tin cups", False),
            ("Storing inside unwashed empty pesticide jerrycans", False),
            ("Keeping dirty goats drinking from the same basin", False),
            ("Using a narrow-mouthed covered vessel with a tap or dedicated clean long-handled ladle", True),
        ],
    ),
    (
        "In food-hygiene teaching, what is the 'Temperature Danger Zone' where food-poisoning bacteria multiply fastest inside cooked rice or stew?",
        "Most pathogenic bacteria multiply exponentially between 5 C and 60 C (41 F to 140 F). Keep cold foods <5 C, hot foods >60 C, and avoid leaving cooked foods sitting lukewarm past 2 hours.",
        [
            ("5 C to 60 C", True),
            ("-20 C to -5 C", False),
            ("80 C to 100 C", False),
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
            ("Storing food in tight rat-proof containers, patching holes, clearing brush, and covering refuse", True),
            ("Leaving food scraps open overnight indoors", False),
        ],
    ),
    (
        "In rural homes cooking daily over smoky indoor firewood or charcoal stoves, which health improvement follows switching to ventilated outdoor cooking or improved clean cookstoves?",
        "Fine smoke particulates (PM2.5) irritate airways severely, doubling childhood pneumonia deaths and driving chronic lung disease (COPD) and low birthweight in mothers. Ventilation and clean stoves sharply cut acute respiratory infections.",
        [
            ("Higher rates of childhood pneumonia", False),
            ("Increased carbon monoxide headaches", False),
            ("Complete elimination of malaria", False),
            ("Lower rates of childhood pneumonia, COPD in women, and eye irritation", True),
        ],
    ),
    (
        "A school health club wants to prevent tramadol, shisha, and alcohol misuse among junior high students. Which primary-prevention strategy works best?",
        "Fear-only scolding rarely changes teen behavior. Peer-led interactive clubs building refusal/life skills, correcting false myths (e.g., 'shisha is safe water vapour'), and creating positive sports/mentorship alternatives yield stronger protection.",
        [
            ("Peer-led life-skills and refusal-training clubs paired with accurate myth-busting and youth activities", True),
            ("Showing graphic terrifying posters silently once a year", False),
            ("Expelling students without ever discussing peer pressure", False),
            ("Teaching that shisha contains zero nicotine or tar", False),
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
            ("Halving daily food intake to keep delivery weight below 1.5 kg", False),
            ("Avoiding all protein foods completely", False),
            ("Adding one extra nutritious meal daily in pregnancy (and extra nutritious snacks/meal while lactating)", True),
            ("Drinking only sweet energy sodas", False),
        ],
    ),
    (
        "A postpartum mother asks to rely strictly on the Lactational Amenorrhoea Method (LAM) for pregnancy prevention. All THREE criteria must hold simultaneously EXCEPT:",
        "LAM is >98% effective ONLY when: (1) baby is under 6 months old, (2) mother has NOT had menstrual bleeding return (after day 56 postpartum), AND (3) mother is EXCLUSIVELY/fully breastfeeding day and night (no long gaps >4h day / >6h night). Once ANY criterion ends, start another method immediately.",
        [
            ("Infant is less than 6 months old", False),
            ("Menses have NOT resumed postpartum", False),
            ("Exclusive/nearly exclusive breastfeeding day and night", False),
            ("Infant is already eating mashed solid food twice daily at 8 months", True),
        ],
    ),
    (
        "Why is male-partner involvement actively promoted during antenatal counseling and birth-preparedness planning at Ghanaian CHPS compounds?",
        "Engaging fathers builds shared emotional support, eliminates delays in saving funds/arranging emergency transport, promotes ANC attendance and facility delivery, and reinforces shared infant nutrition and family planning choices.",
        [
            ("Because men share birth-preparedness decisions, emergency transport/savings, and supportive care", True),
            ("Because husbands are legally required to forbid clinic visits", False),
            ("To discourage women from speaking during consultations", False),
            ("To replace skilled birth attendants completely", False),
        ],
    ),
    (
        "Which set captures the core elements of a Birth Preparedness and Complication Readiness (BPCR) plan reviewed with every expectant family?",
        "Agreeing ahead on: chosen facility & skilled birth attendant, emergency danger signs, saved cash, reliable transport, a birth companion, clean delivery essentials, and identifying a compatible emergency blood donor prevents the deadly 'Three Delays.'",
        [
            ("Waiting until labour convulsions begin to borrow fare", False),
            ("Facility choice, danger signs, savings, transport plan, birth companion, and potential blood donor", True),
            ("Choosing an untrained neighbour without referral links", False),
            ("Packing herbal concoctions to induce labour rapidly at home", False),
        ],
    ),
    (
        "In syndromic STI preventive counseling, what do the '4 Cs' stand for?",
        "Effective STI control stops reinfection cycles via: Compliance (finish full course), Condoms (consistent correct use), Contact tracing (notify and treat sexual partner(s) too!), and Counseling (education/HIV testing).",
        [
            ("Call, Cancel, Charge, Close", False),
            ("Clean, Boil, Freeze, Cover", False),
            ("Compliance, Condoms, Contact/partner tracing, and Counseling", True),
            ("Cure, Conceal, Ignore, Discharge", False),
        ],
    ),
    (
        "Which planning choice boosts attendance and active engagement during a rural community health durbar on malaria or hypertension?",
        "Schedule outside peak farming, market, or religious hours; invite the Chief/Queen Mother to open briefly; use lively local-language visuals/role-play; keep talks concise; and reserve generous time for questions and demonstrations.",
        [
            ("Holding a 3-hour English lecture during peak Friday market trading", False),
            ("Excluding local elders to surprise residents", False),
            ("Reading dense spreadsheet printouts silently", False),
            ("Scheduling outside peak farm/market hours with elders' support, visual local-language demos, and Q&A", True),
        ],
    ),
    (
        "During a day-4 postnatal home visit, which newborn eye or umbilical finding demands IMMEDIATE hospital referral rather than home observation?",
        "Thick yellow pus with swollen red eyelids (ophthalmia neonatorum) or foul discharge/spreading redness around the umbilicus (omphalitis) rapidly progresses to blindness or fatal sepsis—refer urgently to hospital immediately.",
        [
            ("Thick yellow eye discharge with swollen lids OR foul spreading redness/pus around the cord", True),
            ("A clean dry darkening cord stump with zero redness", False),
            ("Occasional mild sneezing clearing nasal milk", False),
            ("Soft yellowish seedy breastfed stool twice daily", False),
        ],
    ),
])
