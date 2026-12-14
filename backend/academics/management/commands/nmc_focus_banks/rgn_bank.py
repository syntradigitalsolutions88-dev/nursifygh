QUESTIONS = [
    (
        "A 15 kg child arrives at a district hospital in Ghana with convulsions, prostration, and a positive rapid diagnostic test for severe Plasmodium falciparum malaria. Per Ghana STG, what is the FIRST-dose intravenous artesunate calculation?",
        "Children weighing less than 20 kg receive 3.0 mg/kg IV artesunate (higher weight-based dose than the 2.4 mg/kg used in patients 20 kg and above) at 0, 12, and 24 hours, then daily until able to take a full 3-day oral ACT. For 15 kg: 3.0 x 15 = 45 mg.",
        [
            ("45 mg IV (3.0 mg/kg)", True),
            ("60 mg IV (4.0 mg/kg)", False),
            ("36 mg IV (2.4 mg/kg)", False),
            ("15 mg IV (1.0 mg/kg)", False),
        ],
    ),
    (
        "A chronic kidney disease patient on the Medical Ward has serum potassium of 6.8 mmol/L and tall peaked T waves on the cardiac monitor. Which medication should the nurse prepare FIRST to prevent lethal cardiac arrest?",
        "Peaked T waves signal imminent ventricular fibrillation from hyperkalaemia. IV calcium gluconate 10% immediately stabilizes the myocardial membrane within minutes, whereas insulin-dextrose and binding resins take longer to shift or eliminate potassium.",
        [
            ("Oral sodium polystyrene sulfonate 15 g", False),
            ("Oral furosemide 40 mg stat dose", False),
            ("IV 0.9% saline 2 L rapid infusion", False),
            ("IV calcium gluconate 10% 10 mL over 2–5 min", True),
        ],
    ),
    (
        "Fifteen minutes after starting a packed red cell transfusion, a patient develops chills, severe lumbar back pain, tachycardia, and temperature of 39.0 C. What is the nurse's FIRST action?",
        "These are classic signs of acute haemolytic transfusion reaction from ABO incompatibility. Stopping the transfusion immediately prevents further antigen-antibody destruction; keep the IV patent with fresh 0.9% Normal Saline tubing and notify the physician and blood bank.",
        [
            ("Stop transfusion, keep line open with saline", True),
            ("Reduce the infusion rate by half and monitor the patient for 30 minutes", False),
            ("Administer oral paracetamol 1 g and finish the blood bag", False),
            ("Flush the existing tubing rapidly with 5% dextrose solution", False),
        ],
    ),
    (
        "A 60 kg adult arrives at the Emergency Unit 2 hours after sustaining deep partial-thickness burns covering 40% TBSA in a gas explosion. Using the Parkland formula, how much Ringer's Lactate should be infused during the remaining 6 hours of the first 8-hour window?",
        "Parkland total = 4 mL x 60 kg x 40% = 9,600 mL over 24 hours. Half (4,800 mL) must be infused within the first 8 hours calculated from the TIME OF BURN, meaning 4,800 mL goes in over the remaining 6 hours.",
        [
            ("4,800 mL", True),
            ("9,600 mL", False),
            ("3,200 mL", False),
            ("2,400 mL", False),
        ],
    ),
    (
        "A 22-year-old man presents with Kussmaul breathing, fruity breath odour, RBS 28.4 mmol/L, ketonuria, and dry sunken eyes. Before initiating an IV regular insulin infusion for DKA, what is the nurse's highest priority intervention?",
        "Severe osmotic diuresis causes profound dehydration and shock in DKA. Restoring intravascular volume with isotonic 0.9% Normal Saline first (and checking serum potassium before insulin) prevents circulatory collapse and sudden hypokalaemia.",
        [
            ("Administer IV 50% dextrose immediately as a bolus", False),
            ("Begin routine sodium bicarbonate infusion without further assessment", False),
            ("Give oral metformin 1 g with water per protocol", False),
            ("Start rapid IV saline and check serum K⁺", True),
        ],
    ),
    (
        "Five minutes after receiving IV ceftriaxone, a patient develops generalized urticaria, audible inspiratory stridor, swollen lips, and BP 76/44 mmHg. Which drug and route must the nurse administer IMMEDIATELY?",
        "IM epinephrine (adrenaline 1:1,000) into the mid-anterolateral thigh is the sole first-line life-saving treatment for anaphylaxis, reversing bronchospasm and vasodilation. Antihistamines and steroids are secondary adjuncts and never replace epinephrine.",
        [
            ("Administer IV hydrocortisone 200 mg as a bolus dose", False),
            ("Provide oral cetirizine 10 mg for allergic reaction", False),
            ("Give IM epinephrine 1:1000 into thigh immediately", True),
            ("Give subcutaneous heparin 5,000 IU for anticoagulation", False),
        ],
    ),
    (
        "An adult with severe acute asthma who had loud bilateral wheezing 20 minutes ago suddenly becomes drowsy with a 'silent chest' on auscultation and SpO2 84%. How should the nurse interpret and prioritize this finding?",
        "A silent chest in status asthmaticus indicates minimal air movement and impending respiratory arrest, NOT improvement. Immediate high-flow oxygen, continuous nebulized bronchodilators, and emergency resuscitation team activation are mandatory.",
        [
            ("Dehydration – stop oxygen, offer oral rehydration solution, monitor vitals", False),
            ("Bronchospasm resolved – downgrade monitoring to every 4 hours", False),
            ("Mild anxiety – reassure patient, dim lights, continue current therapy", False),
            ("Impending respiratory arrest – call emergency, give high-flow O₂, increase bronchodilators", True),
        ],
    ),
    (
        "A 64-year-old hypertensive woman arrives with sudden right-sided weakness and slurred speech starting 90 minutes ago. Before administering aspirin for suspected ischaemic stroke, what two checks are MANDATORY?",
        "Severe hypoglycaemia closely mimics acute focal stroke, and giving aspirin in haemorrhagic stroke can be fatal. Capillary blood glucose and an urgent non-contrast CT head scan must precede antiplatelet or thrombolytic therapy.",
        [
            ("Request serum cholesterol profile and chest X-ray prior to therapy", False),
            ("Check capillary glucose and obtain urgent head CT", True),
            ("Order abdominal ultrasound and stool occult blood test before aspirin", False),
            ("Perform urine dipstick and malaria rapid test only before giving aspirin", False),
        ],
    ),
    (
        "A doctor prescribes 1,000 mL of 0.9% Normal Saline to run over 8 hours using a standard macro-drip giving set calibrated at 20 drops/mL. What is the correct drip rate?",
        "Drip rate = (Volume x Drop factor) / Time in minutes = (1,000 x 20) / (8 x 60) = 20,000 / 480 = 41.67, rounded to 42 drops/min.",
        [
            ("21 drops/min", False),
            ("63 drops/min", False),
            ("42 drops/min", True),
            ("125 drops/min", False),
        ],
    ),
    (
        "Two weeks after starting first-line adult TB therapy (2RHZE/4RH) under Ghana's National TB Programme, a patient panics because their urine and tears turned reddish-orange. What is the appropriate nursing action?",
        "Rifampicin causes harmless reddish-orange discoloration of urine, sweat, saliva, and tears. Reassuring the patient prevents premature treatment interruption and multi-drug resistant TB (MDR-TB).",
        [
            ("Immediately discontinue all anti-TB drugs and arrange renal function tests", False),
            ("Switch to second-line injectable regimen without further evaluation", False),
            ("Restrict oral fluids for 48 hours and monitor urine output closely", False),
            ("Reassure patient: harmless Rifampicin effect, finish therapy", True),
        ],
    ),
    (
        "A 19-year-old with known Sickle Cell Disease presents with chest pain, fever 38.8 C, cough, SpO2 87%, and a new pulmonary infiltrate on chest X-ray. What is the PRIORITY diagnosis and nursing management?",
        "Fever, chest pain, hypoxia, and a new lung infiltrate define Acute Chest Syndrome—the leading cause of mortality in SCD. Priority care includes supplemental oxygen, incentive spirometry, IV antibiotics, cautious hydration, adequate analgesia, and preparing for transfusion.",
        [
            ("Uncomplicated vaso-occlusive crisis: provide oral analgesics, maintain hydration, arrange outpatient follow-up, no IV therapy required", False),
            ("Acute chest syndrome: O₂, IV antibiotics, analgesia, transfusion", True),
            ("Mild upper respiratory infection: encourage fluid intake, antipyretics, monitor temperature, and provide comfort measures without oxygen or antibiotics", False),
            ("Bronchial asthma exacerbation: give bronchodilator, assess peak flow, consider steroids, and observe before discharge", False),
        ],
    ),
    (
        "A patient with decompensated left-sided heart failure sits gasping with pink frothy sputum, SpO2 85%, BP 168/98 mmHg, and bilateral basal crackles. Which immediate bedside position and action help MOST?",
        "High Fowler's position (legs dangling over the side if tolerated) decreases venous return (preload) and eases diaphragmatic excursion while high-flow oxygen and IV loop diuretics (furosemide) relieve pulmonary congestion.",
        [
            ("Encourage brisk corridor ambulation to improve ventilation", False),
            ("Place flat supine with legs elevated on three pillows for comfort", False),
            ("Rapidly infuse 1,500 mL normal saline over 30 minutes to expand preload", False),
            ("Place in high Fowler’s position, give high-flow oxygen, prepare IV furosemide", True),
        ],
    ),
    (
        "A patient on the Male Ward has been experiencing continuous generalized tonic-clonic convulsions for 6 minutes (status epilepticus). Which nursing action sequence is CORRECT?",
        "Airway protection, side-lying recovery positioning, checking blood glucose, and rapid IV benzodiazepine (diazepam/lorazepam) abort status epilepticus safely. Never insert padded spoons or fingers between teeth, which causes dental/airway injury.",
        [
            ("Insert a wooden tongue depressor forcefully between the teeth first", False),
            ("Restrain limbs firmly flat against the mattress until shaking stops", False),
            ("Protect airway/head, position on side, check glucose, give oxygen, and prepare IV diazepam", True),
            ("Wait 20 minutes to confirm seizure before calling the doctor", False),
        ],
    ),
    (
        "A patient hospitalized with typhoid fever on day 12 suddenly screams with severe abdominal pain, develops a rigid board-like abdomen, absent bowel sounds, and tachycardia of 130 bpm. What complication does this indicate?",
        "Sudden severe abdominal pain with board-like rigidity and shock during week 2 of typhoid signals ileal perforation causing peritonitis—a surgical emergency requiring NPO status, IV fluid resuscitation, broad-spectrum antibiotics, and urgent laparotomy.",
        [
            ("Typhoid ileal perforation: NPO, IV fluids, alert surgeon urgently", True),
            ("Mild antibiotic-associated constipation: give oral laxative, monitor stool output, and continue current antibiotics", False),
            ("Normal convalescent hunger cramps: offer small meals, encourage ambulation, and reassess pain later", False),
            ("Urinary retention: encourage oral tea, monitor bladder volume, and plan catheterization the following day", False),
        ],
    ),
    (
        "A patient arrives vomiting bright red blood (hematemesis) with cold clammy skin, HR 128 bpm, and BP 82/48 mmHg. What is the nurse's FIRST intervention?",
        "Hypovolaemic shock from acute upper GI bleed demands immediate intravascular access via two large-bore (16G–18G) IV cannulas, isotonic crystalloid resuscitation, blood grouping and crossmatch, and strict vitals monitoring.",
        [
            ("Insert a nasogastric tube only after giving oral antacids", False),
            ("Give chilled milk orally to soothe the stomach ulcer", False),
            ("Insert two large-bore IV lines, draw group/crossmatch, and infuse isotonic crystalloids", True),
            ("Wait for endoscopic biopsy results before securing IV access", False),
        ],
    ),
    (
        "During Ghana's dry Harmattan season in Tamale, an adolescent presents with high fever, severe headache, photophobia, neck stiffness, and petechial rash. Which isolation precaution must be implemented immediately alongside empiric IV ceftriaxone?",
        "Suspected meningococcal cerebrospinal meningitis spreads via respiratory droplets. Place the patient on droplet precautions (surgical mask, spacing/isolation) immediately and avoid delaying empiric antibiotics while awaiting lumbar puncture.",
        [
            ("Apply contact precautions only, no mask required", False),
            ("Perform standard hand hygiene on a busy open ward", False),
            ("Use neutropenic isolation without additional measures", False),
            ("Implement droplet precautions immediately and start IV ceftriaxone", True),
        ],
    ),
    (
        "Three days after pelvic surgery, a patient suddenly develops sharp pleuritic chest pain, acute dyspnoea, tachycardia, and SpO2 88%. What is the nurse's PRIORITY immediate action?",
        "Sudden hypoxia, pleuritic pain, and tachycardia post-operatively indicate suspected acute pulmonary embolism (PE). Sitting the patient upright, giving high-flow oxygen, and activating urgent medical review take precedence over routine leg massage (which can dislodge more clots!).",
        [
            ("Massage both calves vigorously to improve circulation without further assessment", False),
            ("Raise bed head, give O2, monitor vitals, call doctor", True),
            ("Assist the patient to ambulate to the bathroom to relieve anxiety", False),
            ("Document the findings and wait for the morning ward round before any intervention", False),
        ],
    ),
    (
        "A diabetic patient on NPH insulin is diaphoretic, confused, slurring words, and unable to swallow safely; capillary RBS reads 2.1 mmol/L. What is the safest IMMEDIATE treatment?",
        "Never give oral fluids to a drowsy/confused patient because of severe aspiration risk. Administer IV 50% dextrose (or IM glucagon if no IV access) immediately and recheck blood glucose after 15 minutes.",
        [
            ("Offer sweetened Milo drink by straw orally", False),
            ("Give IV 50% dextrose, recheck glucose in 15 min", True),
            ("Give regular insulin 10 U subcutaneously to stabilise", False),
            ("Lay patient flat and repeat glucose after two hours", False),
        ],
    ),
    (
        "A heart failure patient taking digoxin and furosemide reports nausea, blurred yellow-green visual halos, and has an apical pulse of 48 beats/min. What should the nurse do FIRST?",
        "Bradycardia (<60 bpm), nausea, and xanthopsia (yellow-green halos) are classic signs of digoxin toxicity, often precipitated by furosemide-induced hypokalaemia. Hold digoxin immediately, notify the prescriber, and check serum potassium and digoxin levels.",
        [
            ("Increase furosemide dose to hasten drug clearance", False),
            ("Administer scheduled digoxin with bananas as instructed", False),
            ("Hold digoxin, alert prescriber, check K⁺ and digoxin level", True),
            ("Reassure patient that yellow-green halos are normal ageing", False),
        ],
    ),
    (
        "During repositioning, a patient's chest tube (underwater seal drain) accidentally pulls completely out of the chest wall leaving an open sucking defect. What is the nurse's IMMEDIATE action?",
        "An open chest wound risks lethal tension pneumothorax. Covering immediately with a sterile occlusive/petroleum gauze dressing taped securely on THREE sides lets air escape during expiration while blocking air entry during inspiration.",
        [
            ("Place sterile occlusive dressing taped three sides and call doctor", True),
            ("Leave wound uncovered to allow direct lung exposure", False),
            ("Secure a dry towel airtight on all four sides of the site", False),
            ("Insert the unsterile tube back into the thorax forcefully", False),
        ],
    ),
    (
        "A road traffic accident victim has severe respiratory distress, hypotension, distended neck veins, absent breath sounds on the left, and tracheal deviation to the RIGHT. What is the life-saving emergency intervention?",
        "Tracheal deviation away from the affected side with hypotension and distended neck veins defines tension pneumothorax. Do NOT wait for a chest X-ray—immediate needle decompression converts it to a simple pneumothorax and saves the patient's life.",
        [
            ("Wait in radiology for a STAT standing chest X-ray before intervention", False),
            ("Administer IV morphine 10 mg and place the patient flat", False),
            ("Needle decompression then chest tube insertion", True),
            ("Start oral salbutamol syrup and monitor respiratory rate", False),
        ],
    ),
    (
        "A patient awaiting appendicectomy for acute RLQ pain suddenly says, 'My sharp pain completely disappeared,' but develops a temperature of 39.1 C, tachycardia, and spreading abdominal guarding. What should the nurse suspect?",
        "Sudden temporary relief of pain followed by spreading tenderness, guarding, and fever indicates appendiceal rupture (perforation) with impending generalized peritonitis—notify the surgeon immediately and maintain strict NPO.",
        [
            ("Complete resolution allowing discharge without further care", False),
            ("Patient responding well to rest and analgesia alone", False),
            ("Suspected appendiceal perforation needing urgent surgery", True),
            ("Mild dyspepsia manageable with antacids and diet", False),
        ],
    ),
    (
        "Six hours after a fiberglass cast is applied for a tibial fracture, a patient reports excruciating throbbing pain unrelieved by morphine, worsened severely by passive toe extension. What is the nurse's FIRST action?",
        "Pain out of proportion on passive stretch is the earliest, most sensitive sign of acute compartment syndrome (which causes permanent ischaemic necrosis within hours). Alert the orthopaedic team immediately to bivalve/split the cast and keep the limb at heart level.",
        [
            ("Elevate leg well above heart and apply extra ice packs continuously", False),
            ("Notify doctor to bivalve cast and keep limb at heart level", True),
            ("Give an additional high dose of morphine and monitor sleep", False),
            ("Reassure patient that pain will subside within two weeks of casting", False),
        ],
    ),
    (
        "A patient admitted with acute kidney injury has urine output of 12 mL/hr for 3 consecutive hours, rising creatinine, Bibasal crackles, and BP 184/106 mmHg. Which nursing action is INAPPROPRIATE?",
        "Giving IV potassium or high-potassium foods during oliguria (<30 mL/hr) risks fatal hyperkalaemia. Strict input/output charting, reviewing nephrotoxic drugs (NSAIDs/aminoglycosides), fluid balance control, and escalation for dialysis are essential.",
        [
            ("Chart strict hourly input and output measurements for fluid balance", False),
            ("Encouraging bananas, oranges, and routine IV potassium supplements", True),
            ("Assess lung sounds and continuously monitor oxygen saturation", False),
            ("Hold prescribed nephrotoxic NSAIDs pending prescriber review", False),
        ],
    ),
    (
        "An elderly woman from a CHPS referral presents with temperature 39.3 C, RR 28/min, altered mentation, HR 126 bpm, and BP 82/46 mmHg (suspected septic shock). Which bundle of actions belongs in the FIRST hour?",
        "Per international/GHS sepsis resuscitation guidelines (Hour-1 Bundle), obtaining blood cultures promptly (without delaying therapy), giving broad-spectrum IV antibiotics, measuring lactate if available, and infusing rapid isotonic crystalloids save lives.",
        [
            ("Blood cultures, IV antibiotics, and rapid IV crystalloid", True),
            ("Oral paracetamol and waiting 12 hours for a urine culture result", False),
            ("Diuretic furosemide bolus to lower the heart rate and reduce preload", False),
            ("Restricting IV fluids completely to 20 mL/hr to avoid fluid overload", False),
        ],
    ),
]

QUESTIONS.extend([
    (
        "A patient on oral warfarin for deep vein thrombosis arrives bleeding heavily from the gums with an INR of 8.6. Which reversal agent should the nurse prepare immediately?",
        "Warfarin inhibits Vitamin K-dependent clotting factors (II, VII, IX, X). Stop warfarin immediately and administer Vitamin K (phytomenadione) alongside PCC or fresh frozen plasma if life-threatening bleeding is present.",
        [
            ("Protamine sulfate IV to counteract heparin anticoagulation", False),
            ("Naloxone IV push for opioid overdose reversal", False),
            ("Vitamin K (phytomenadione) and FFP/PCC for severe bleeding", True),
            ("Flumazenil 0.5 mg IV as reversal for benzodiazepine toxicity", False),
        ],
    ),
    (
        "A patient receiving a continuous unfractionated heparin (UFH) IV infusion develops haematuria and an aPTT of 128 seconds (control 30 s). What is the nurse's PRIORITY action?",
        "An aPTT far above therapeutic range (1.5 to 2.5x control) with active bleeding signals heparin toxicity. Stop the heparin infusion immediately, notify the physician, and prepare the specific antidote protamine sulfate.",
        [
            ("Stop heparin, notify prescriber, prepare protamine", True),
            ("Increase the infusion rate slightly to help clear microclots", False),
            ("Give oral Vitamin K 10 mg and continue the heparin infusion", False),
            ("Switch directly to intramuscular aspirin 300 mg immediately", False),
        ],
    ),
    (
        "While inspecting a patient's underwater-seal chest drain system, the nurse observes continuous vigorous bubbling in the WATER-SEAL chamber during both inspiration and expiration. What does this indicate?",
        "Intermittent bubbling with coughing/expiration can be expected while lung air clears, whereas continuous vigorous bubbling in the water-seal chamber indicates an unwanted air leak in the tubing, connections, or insertion site.",
        [
            ("Lung fully re-expanded; ready for drain removal", False),
            ("Suction pressure is normal; no abnormal bubbling", False),
            ("Air leak in the system; check connections and insertion site", True),
            ("Clot obstruction in distal tubing causing blockage", False),
        ],
    ),
    (
        "A surgical patient presents with colicky abdominal pain, bilious vomiting, marked distension, absent flatus, and high-pitched tinkling bowel sounds. Which priority nursing bundle applies?",
        "These findings define mechanical small bowel obstruction. Maintain strict NPO, insert a nasogastric tube for decompression, initiate IV fluid and electrolyte replacement, chart strict I/O, and prepare for urgent surgical review.",
        [
            ("Encourage oral high-fibre meals and give laxatives", False),
            ("Apply vigorous abdominal massage to relieve obstruction", False),
            ("NPO, start IV fluids, insert NG tube, notify surgeon", True),
            ("Give oral loperamide to suppress bowel sounds", False),
        ],
    ),
    (
        "A head-injury patient develops BP 196/68 mmHg (widening pulse pressure), pulse 46 bpm, and irregular gasping respirations. What does this triad represent?",
        "Hypertension with widening pulse pressure, bradycardia, and irregular respirations make up Cushing's triad—a late ominous sign of severely raised intracranial pressure (ICP) and impending brainstem herniation requiring immediate emergency escalation.",
        [
            ("Early hypovolaemic shock causing tachycardia", False),
            ("Cushing's triad: raised ICP, risk of herniation", True),
            ("Mild postoperative pain response with bradycardia", False),
            ("Benign recovery sleep pattern with normal vitals", False),
        ],
    ),
    (
        "Twelve hours after a total thyroidectomy, a patient reports tingling around the lips and fingertips and develops carpal spasm when the BP cuff inflates (Trousseau's sign). Which drug must be immediately ready at the bedside?",
        "Parathyroid injury or inadvertent removal during thyroidectomy causes acute hypocalcaemia, progressing rapidly to laryngospasm and tetany. Keep IV 10% calcium gluconate and emergency airway/tracheostomy equipment ready.",
        [
            ("IV 10% calcium gluconate", True),
            ("IV potassium chloride bolus", False),
            ("Oral levothyroxine double dose", False),
            ("IM insulin regular 10 units", False),
        ],
    ),
    (
        "A patient with known Myasthenia Gravis arrives with weak cough, shallow breathing, slurred speech, and inability to swallow saliva. What is the FIRST nursing priority?",
        "Respiratory muscle failure in myasthenic crisis kills rapidly from hypoxia and aspiration. Assessing airway patency, oxygenation, and preparing for endotracheal intubation/ventilatory support take absolute priority before diagnostic testing.",
        [
            ("Give oral pyridostigmine tablets with a full cup of water", False),
            ("Assess airway and prepare for ventilatory support", True),
            ("Test visual acuity on a Snellen chart before any intervention", False),
            ("Encourage supine rest and recheck the patient in 4 hours", False),
        ],
    ),
    (
        "Once a unit of packed red blood cells leaves blood bank refrigeration, within what MAXIMUM timeframe must infusion START and FINISH?",
        "To minimize lethal bacterial proliferation at room temperature, blood transfusion must begin within 30 minutes of issue and finish completely within 4 hours using a dedicated blood filter set.",
        [
            ("Start within 2 h and complete within 12 h", False),
            ("Start within 6 h and complete within 8 h", False),
            ("Start infusion within 30 min and finish within 4 h", True),
            ("Warm on a radiator for 1 h then run overnight", False),
        ],
    ),
    (
        "When correcting severe chronic hyponatraemia (serum Na+ 114 mmol/L) with IV saline, why must clinicians strictly limit the rise to no more than 8 to 10 mmol/L per 24 hours?",
        "Overly rapid correction of chronic hyponatraemia drags water abruptly out of brain cells, causing irreversible osmotic demyelination syndrome (central pontine myelinolysis) with quadriplegia or death.",
        [
            ("To prevent acute hyperkalaemia within 10 minutes of correction", False),
            ("To prevent osmotic demyelination syndrome", True),
            ("Because sodium crystallizes inside the veins during infusion", False),
            ("To induce a compensatory metabolic acidosis as a protective mechanism", False),
        ],
    ),
    (
        "On checking a peripheral IV site running ceftriaxone, the nurse finds a red, warm, tender streak and palpable cord along the forearm vein. What is the CORRECT action?",
        "Erythema, warmth, tenderness, and a palpable venous cord define phlebitis. Stop the infusion immediately, remove the cannula cleanly, elevate and apply a warm compress, restart access at a new site on the opposite arm if possible, and document.",
        [
            ("Flush rapidly with 20 mL Normal Saline to clear the vein as per protocol", False),
            ("Stop infusion, remove cannula, apply warm compress, start IV", True),
            ("Leave the cannula in place and slow the drip rate while monitoring for further signs", False),
            ("Tape ice packs tightly around the entire upper arm and reassess pain frequently", False),
        ],
    ),
    (
        "A patient on first-line anti-TB therapy develops burning numbness and tingling in both feet caused by isoniazid (INH). Which vitamin prevents and treats this side effect?",
        "Isoniazid accelerates urinary excretion of pyridoxine (Vitamin B6), inducing dose-dependent peripheral neuropathy. Supplementation with oral pyridoxine prevents and resolves numbness effectively.",
        [
            ("Pyridoxine (Vitamin B6) supplement", True),
            ("Give vitamin B12 injection as the sole therapy", False),
            ("Administer folic acid alone without additional vitamins", False),
            ("Provide vitamin K orally as the only treatment", False),
        ],
    ),
    (
        "Four weeks after starting 2RHZE anti-TB therapy, a patient complains of blurred vision and difficulty telling red traffic lights apart from green. Which drug is the culprit and what is the action?",
        "Ethambutol causes retrobulbar optic neuritis, classically presenting with loss of red-green colour discrimination and visual acuity. Hold ethambutol immediately and refer urgently to the physician to prevent permanent blindness.",
        [
            ("Pyrazinamide: increase fluid intake only, no medication change required", False),
            ("Ethambutol: withhold immediately and notify prescriber urgently", True),
            ("Isoniazid: give oral antacids and continue therapy as scheduled", False),
            ("Rifampicin: reassure patient it is harmless and maintain current dosing", False),
        ],
    ),
    (
        "A 55-year-old man taking daily diclofenac for knee arthritis presents dizzy, pale, HR 118 bpm, passing black, tarry, foul-smelling stools (melaena). What is the nursing priority?",
        "Melaena indicates digested blood from an upper GI bleed (commonly NSAID-induced peptic ulcer). Immediately hold diclofenac, monitor orthostatic vitals, place large-bore IV access, draw CBC/crossmatch, and prepare PPI/endoscopic evaluation.",
        [
            ("Provide spicy meals, encourage oral intake, and discharge home today", False),
            ("Give oral iron syrup and add another diclofenac tablet for pain control", False),
            ("Reassure patient that dark stools are due to bananas and no further action required", False),
            ("Hold diclofenac, start large-bore IV, monitor vitals, send labs", True),
        ],
    ),
    (
        "A cirrhotic patient admitted with confusion, slurred speech, and flapping hand tremor (asterixis) is diagnosed with hepatic encephalopathy. How does prescribed oral lactulose treat this condition?",
        "Lactulose acidifies the colon and traps ammonia (NH3) as non-absorbable ammonium (NH4+), clearing nitrogen toxins through stool. Titrate dosing to achieve 2 to 3 soft bowel movements daily.",
        [
            ("Lactulose binds bilirubin within hepatic ducts, preventing jaundice progression", False),
            ("Lactulose directly stimulates liver cell regeneration within hours of dosing", False),
            ("Lactulose acidifies colon, trapping ammonia for excretion", True),
            ("Lactulose blocks all gastrointestinal fluid absorption, eliminating diarrhea", False),
        ],
    ),
    (
        "A patient with acute pancreatitis presents with severe epigastric pain radiating straight through to the back, vomiting, and elevated serum lipase. Which care priority is CORRECT?",
        "Acute pancreatitis triggers severe third-spacing shock and premature pancreatic enzyme autodigestion. Maintain NPO to rest the pancreas, administer vigorous isotonic IV fluid resuscitation, control pain, and monitor electrolytes including calcium.",
        [
            ("Start a high-fat oral diet immediately to assess pancreatic exocrine function despite ongoing pain and vomiting", False),
            ("Keep NPO, give IV fluids, analgesia, monitor electrolytes", True),
            ("Restrict all intravenous fluids to a minimal amount to prevent possible diarrhoea, even if dehydration signs appear", False),
            ("Place the patient supine with legs extended and knees locked, avoiding any movement", False),
        ],
    ),
    (
        "A patient diagnosed with acute left lower-limb Deep Vein Thrombosis (DVT) asks for a deep calf massage to relieve aching pain. What is the nurse's safe response?",
        "Deep massage of a limb with DVT can dislodge the thrombus straight to the pulmonary arteries, triggering fatal pulmonary embolism. Maintain prescribed anticoagulation, elevate/rest safely per order, and educate firmly against massaging the calf.",
        [
            ("Massage both legs firmly for 10 minutes each shift", False),
            ("Apply forceful elastic tourniquets above knee", False),
            ("Ask relative to knead painful knot vigorously", False),
            ("Never massage calf; risk clot dislodgement", True),
        ],
    ),
    (
        "A cocoa farmer arrives after accidental organophosphate pesticide ingestion with pinpoint pupils, profuse salivation, tearing, wheezing/bronchorrhoea, and bradycardia. Which emergency drug dries airway secretions and saves his life?",
        "Organophosphates inhibit acetylcholinesterase, causing lethal cholinergic crisis (SLUDGE/DUMBELS). After skin decontamination and airway suctioning, titrate high-dose IV atropine rapidly until bronchial secretions dry (atropinization); pralidoxime may also be given.",
        [
            ("IV furosemide to reduce fluid overload", False),
            ("IV neostigmine to increase cholinesterase activity", False),
            ("IV atropine with suction and decontamination", True),
            ("Oral paracetamol 1 g for pain relief", False),
        ],
    ),
    (
        "A stab-wound victim develops hypotension (BP 74/48 mmHg), distended neck veins, and muffled distant heart sounds. What emergency condition does Beck's triad indicate?",
        "Hypotension, jugular venous distension, and muffled heart sounds define Beck's triad of acute cardiac tamponade—rapid fluid/blood trapping around the heart requiring immediate resuscitation and emergency pericardiocentesis.",
        [
            ("Acute cardiac tamponade needing urgent pericardiocentesis", True),
            ("Simple superficial rib bruise without hemodynamic effect", False),
            ("Tension pneumothorax presenting with unilateral breath sounds", False),
            ("Mild vasovagal fainting with transient hypotension", False),
        ],
    ),
    (
        "A patient with a T4 spinal cord injury suddenly develops a pounding headache, BP 214/120 mmHg, profuse sweating above the chest, and HR 48 bpm (autonomic dysreflexia). What is the FIRST bedside action?",
        "Autonomic dysreflexia causes fatal haemorrhagic stroke if untreated. Immediately elevate the head of bed to 90 degrees (sitting upright lowers BP via orthostasis), loosen tight clothing, then rapidly locate and relieve the noxious trigger—most commonly a kinked/blocked Foley catheter or faecal impaction.",
        [
            ("Lower bed completely flat into Trendelenburg", False),
            ("Administer IV fluid bolus of 2 L Normal Saline", False),
            ("Turn off BP monitoring until morning", False),
            ("Sit upright 90°, loosen bands, check bladder", True),
        ],
    ),
    (
        "A patient taking metformin for type 2 diabetes is scheduled for an IV iodinated contrast CT scan today. What medication safety instruction prevents lactic acidosis?",
        "Iodinated contrast can temporarily impair renal clearance, causing metformin accumulation and fatal lactic acidosis. Hold metformin at/before the procedure and for 48 hours after until renal function (creatinine/eGFR) is confirmed stable.",
        [
            ("Double the usual metformin dose immediately before the contrast study to improve glucose control", False),
            ("Crush the metformin tablets and mix them into the iodinated contrast solution before injection", False),
            ("Discontinue insulin therapy permanently and rely solely on metformin for all future glycemic management", False),
            ("Withhold metformin for the scan and 48 hours afterward until kidney function is verified", True),
        ],
    ),
    (
        "A chemotherapy patient with an absolute neutrophil count (ANC) of 0.3 x 10^9/L develops a single temperature of 38.4 C. How should the nurse respond?",
        "Fever >=38.3 C (or >=38.0 C sustained for 1 hour) in severe neutropenia is febrile neutropenia—an oncologic emergency because overwhelming sepsis progresses silently without pus. Draw blood cultures promptly and start empiric broad-spectrum IV antibiotics immediately; avoid rectal temperatures.",
        [
            ("Start IV broad-spectrum antibiotics after obtaining cultures", True),
            ("Give oral paracetamol, monitor, and discharge the patient after 48 h observation", False),
            ("Recheck temperature with a rectal probe and wait 2 h before any treatment", False),
            ("Place fresh potted flowers on the bedside table to improve morale", False),
        ],
    ),
    (
        "Which daily foot-care instruction is MOST essential for preventing neuropathic ulcers and amputations in a Ghanaian patient with diabetes?",
        "Sensory neuropathy hides burns and micro-trauma. Teach daily visual inspection (using a mirror for soles), testing bathwater with elbow/wrist (never feet), drying carefully between toes, trimming nails straight across, and wearing closed protective shoes.",
        [
            ("Soak feet nightly in very hot water for 30 minutes to improve circulation", False),
            ("Inspect feet daily, trim nails straight, test water temperature, wear shoes", True),
            ("Walk barefoot indoors to toughen the skin and reduce ulcer risk", False),
            ("Trim nails with a razor blade into deep curved corners to prevent overgrowth", False),
        ],
    ),
    (
        "A patient receiving IV gentamicin for severe gram-negative sepsis requires close serial monitoring primarily for which two serious toxicities?",
        "Aminoglycosides (gentamicin, amikacin, streptomycin) accumulate in renal tubules and inner-ear hair cells, causing nephrotoxicity (rising creatinine, falling urine output) and ototoxicity (tinnitus, vertigo, hearing loss).",
        [
            ("Severe hypoglycaemia and alopecia", False),
            ("Orange urine and gingival hyperplasia", False),
            ("Nephrotoxicity and ototoxicity", True),
            ("Cough and angioedema", False),
        ],
    ),
    (
        "During morning medication teaching, which statement by a patient prescribed sublingual glyceryl trinitrate (nitroglycerin) for angina requires IMMEDIATE correction?",
        "Sublingual GTN degrades quickly with moisture, heat, and light and must stay in its original dark glass bottle—NOT clear plastic pillboxes. Take 1 tablet under the tongue sitting down; repeat q5 min up to 3 doses, seeking emergency care if pain persists after the first dose/15 min.",
        [
            ("'I keep my tablets in their original dark amber bottle away from heat.'", False),
            ("'I transfer all my nitroglycerin tablets into a clear plastic weekly organizer on the sunny windowsill.'", True),
            ("'I seek urgent care if pain does not ease after three tablets 5 minutes apart.'", False),
            ("'I sit down before placing a tablet under my tongue.'", False),
        ],
    ),
    (
        "A patient who underwent open cholecystectomy 18 hours ago has shallow breathing, temperature 38.0 C, diminished bibasal breath sounds, and avoids coughing due to incisional pain. What is the FIRST-line nursing intervention?",
        "Post-op fever within the first 24 hours is classically atelectasis from splinted shallow breathing ('Wind' in the 5 Ws). Splint the incision with a pillow, administer prescribed analgesia, coach deep breathing/incentive spirometry, and promote early ambulation.",
        [
            ("Apply ice packs over throat immediately", False),
            ("Restrict all movement flat in bed for 5 days", False),
            ("Withhold pain medication to encourage faster breathing", False),
            ("Give analgesia, teach splinted cough, encourage ambulation", True),
        ],
    ),
])

QUESTIONS.extend([
    (
        "A head-injury patient opens his eyes only to painful pressure (E2), makes incomprehensible moaning sounds (V2), and withdraws his arm from pain (M4). What is his Glasgow Coma Scale (GCS) score and priority airway action?",
        "GCS = E2 + V2 + M4 = 8/15. A GCS of 8 or lower indicates severe brain injury with loss of protective airway reflexes ('GCS 8, intubate')—protect the cervical spine and prepare urgently for endotracheal intubation and airway support.",
        [
            ("GCS 8/15 – prepare urgent airway protection and intubation", True),
            ("GCS 10/15 – observe hourly on a general ward without immediate intervention", False),
            ("GCS 6/15 – discharge home with oral paracetamol for pain", False),
            ("GCS 12/15 – place patient flat with routine monitoring only", False),
        ],
    ),
    (
        "A doctor prescribes 750 mg IV cefuroxime. The vial contains 1.5 g of cefuroxime reconstituted to a total volume of 15 mL. How many millilitres should the nurse draw up?",
        "Convert 1.5 g to 1,500 mg. Dose formula: (750 mg / 1,500 mg) x 15 mL = 0.5 x 15 mL = 7.5 mL.",
        [
            ("3.75 mL", False),
            ("15 mL", False),
            ("5.0 mL", False),
            ("7.5 mL", True),
        ],
    ),
    (
        "An arterial blood gas from a patient with severe sepsis shows pH 7.22, PaCO2 40 mmHg, and HCO3- 16 mmol/L. How is this acid-base disorder interpreted?",
        "Low pH (<7.35) denotes acidaemia. Because HCO3- is low (<22 mmol/L) while PaCO2 remains within normal range (35–45 mmHg), this is uncompensated metabolic acidosis—commonly driven by lactic acidosis, DKA, or kidney failure.",
        [
            ("Uncompensated respiratory alkalosis", False),
            ("Uncompensated respiratory acidosis", False),
            ("Fully compensated metabolic alkalosis", False),
            ("Uncompensated metabolic acidosis", True),
        ],
    ),
    (
        "During an ambulatory peritoneal dialysis exchange, the patient notices the drained effluent bag is suddenly cloudy and reports mild diffuse abdominal cramps. What is the nurse's FIRST priority?",
        "Cloudy peritoneal dialysate is the cardinal early sign of peritonitis—the most common serious complication of peritoneal dialysis. Obtain a sterile effluent sample for cell count/Gram stain/culture, notify the nephrologist immediately, and anticipate intraperitoneal antibiotics.",
        [
            ("Collect sterile culture, alert nephrologist, ready antibiotics", True),
            ("Warm the next dialysis bag in boiling water before use", False),
            ("Stop all future fluid exchanges permanently without medical review", False),
            ("Discard the cloudy bag immediately and tell the patient to ignore it", False),
        ],
    ),
    (
        "Which bedside safety rule MUST be posted above the bed of a chronic kidney disease patient who has a mature arteriovenous (AV) fistula in the left forearm?",
        "Compression or venipuncture can thrombose or rupture the life-sustaining dialysis fistula. Never measure blood pressure, draw blood, or insert IV cannulas in the fistula arm; assess patency daily by feeling for a buzzing thrill and listening for a rushing bruit.",
        [
            ("Perform routine blood draws exclusively from the fistula vein each shift", False),
            ("Wrap tight elastic bandages firmly around the fistula each night", False),
            ("No BP cuff, IV or draw on left arm; check fistula daily", True),
            ("Sleep directly on the left arm to maintain compression overnight", False),
        ],
    ),
    (
        "A nurse accidentally sustains a hollow-bore needle-stick injury from a patient with unknown HIV status. What is the CORRECT immediate sequence for Post-Exposure Prophylaxis (PEP)?",
        "Wash the puncture gently with soap and running water immediately—never squeeze harshly or scrub with bleach. Report at once to the IPC/PEP focal person for baseline testing and start antiretroviral PEP ideally within 1 to 2 hours (maximum 72 hours) for 28 days.",
        [
            ("Squeeze forcefully until pale, soak in pure bleach, and report next month", False),
            ("Wash gently with soap and running water, report immediately, and initiate PEP within 72 hours (ideally <2 hrs)", True),
            ("Wait 2 weeks for HIV symptoms before seeking medical review", False),
            ("Start PEP for only 3 days after washing with dry tissue", False),
        ],
    ),
    (
        "Two days after severe closed head trauma, a patient passes 8 litres of pale dilute urine daily (specific gravity 1.002) with intense thirst and serum sodium climbing to 156 mmol/L. Which condition fits best?",
        "Deficiency of antidiuretic hormone (ADH) after pituitary/brain trauma causes central Diabetes Insipidus—excessive dilute polyuria driving hypernatraemia and dehydration. Monitor hourly I/O, serum sodium, and daily weights while preparing desmopressin and careful hypotonic fluid replacement.",
        [
            ("Syndrome of Inappropriate ADH (SIADH)", False),
            ("Central Diabetes Insipidus", True),
            ("Acute oliguric renal failure", False),
            ("Type 2 diabetes mellitus exclusively", False),
        ],
    ),
    (
        "A patient with untreated Graves' disease admitted with pneumonia develops fever 39.8 C, HR 158 bpm, severe agitation, and profuse vomiting (thyroid storm). Which antipyretic is strictly AVOIDED?",
        "Aspirin (salicylates) displaces thyroid hormone (T4) from serum binding proteins, sharply spiking free circulating hormone and worsening fatal thyroid storm. Use paracetamol and physical cooling alongside beta-blockers and antithyroid therapy.",
        [
            ("Oral/IV paracetamol", False),
            ("Aspirin (salicylates)", True),
            ("Prescribed propranolol", False),
            ("Tepid sponging and cooling blankets", False),
        ],
    ),
    (
        "A patient taking high-dose oral prednisolone for 2 years abruptly stops her tablets and arrives confused, vomiting, BP 70/42 mmHg, with hyponatraemia, hyperkalaemia, and hypoglycaemia. What emergency is occurring?",
        "Sudden withdrawal of chronic steroids suppresses the HPA axis, causing acute adrenal (Addisonian) crisis. Immediate IV hydrocortisone, rapid isotonic 0.9% Normal Saline resuscitation, and IV dextrose correction prevent lethal cardiovascular collapse.",
        [
            ("Acute adrenal crisis; give IV hydrocortisone, saline and dextrose", True),
            ("Thyroid storm; give propylthiouracil, beta-blocker and iodine", False),
            ("Cushing’s syndrome; taper steroids and add ketoconazole therapy", False),
            ("Chronic hypothyroidism; start levothyroxine and monitor TSH levels", False),
        ],
    ),
    (
        "A 62-year-old woman presents with sudden agonizing right eye pain, blurred vision with rainbow halos around lamps, nausea, a fixed mid-dilated pupil, and a rock-hard eyeball. What ophthalmic emergency is suspected?",
        "Acute angle-closure glaucoma rapidly causes irreversible optic nerve blindness within hours. Notify ophthalmology urgently to lower intraocular pressure (acetazolamide, timolol, pilocarpine); strictly avoid anticholinergic/mydriatic drops like atropine.",
        [
            ("Acute angle-closure glaucoma; refer urgently, avoid mydriatics", True),
            ("Allergic conjunctivitis; use antihistamine drops and cool compresses", False),
            ("Mild dry-eye syndrome; treat with lubricating drops and warm compresses", False),
            ("Presbyopia causing reading blur; prescribe reading glasses", False),
        ],
    ),
    (
        "A patient reports a sudden painless dark 'curtain' descending across his left visual field preceded by bright flashes of light and dozens of new black floaters. What is the priority nursing action?",
        "Flashes, new floaters, and a painless curtain shadow are classic signs of acute retinal detachment. Protect visual rest, prevent straining/Valsalva, keep positioning as directed by the ophthalmologist, and escalate immediately for urgent surgical repair.",
        [
            ("Retinal detachment suspected; avoid strain, request urgent review", True),
            ("Encourage vigorous eye rubbing and heavy lifting to improve vision", False),
            ("Irrigate the eye forcefully with soapy water before assessment", False),
            ("Schedule a routine optometry appointment in six months", False),
        ],
    ),
    (
        "A teenager arrives 3 hours after intentionally swallowing 24 tablets of 500 mg paracetamol (12 g total). Which specific antidote prevents fulminant hepatic necrosis?",
        "N-acetylcysteine (NAC) restores hepatic glutathione reserves to neutralize the toxic paracetamol metabolite NAPQI—most effective when started within 8 hours of ingestion guided by timed serum paracetamol levels.",
        [
            ("Flumazenil", False),
            ("N-acetylcysteine (NAC)", True),
            ("Protamine sulfate", False),
            ("Naloxone", False),
        ],
    ),
    (
        "During an acute Sickle Cell vaso-occlusive pain crisis, which bedside measure is CONTRAINDICATED because it worsens sickling and severe pain?",
        "Cold compresses/ice packs induce local vasoconstriction, slowing capillary flow and triggering further red-cell sickling. Use warm compresses, aggressive hydration, scheduled adequate analgesia (avoiding pethidine/meperidine), and oxygen if hypoxic.",
        [
            ("Applying warm compresses to affected limbs to relieve pain", False),
            ("Applying ice packs directly over painful joints", True),
            ("Encouraging oral and IV hydration to improve sickling", False),
            ("Monitoring SpO₂ and giving supplemental oxygen if hypoxic", False),
        ],
    ),
    (
        "An unvaccinated labourer with a deep rusty nail puncture wound develops severe jaw stiffness (trismus), arched back spasms (opisthotonus), and risus sardonicus. Which environmental measure helps prevent lethal laryngospasm?",
        "In tetanus, even slight noise, bright light, or sudden touch triggers exhausting generalized spasms and asphyxia. Nurse the patient in a quiet, dark, low-stimulation room with emergency airway/suction ready while giving TIG, metronidazole, muscle relaxants, and wound care.",
        [
            ("Bright, noisy environment with flashing lights and frequent clapping checks performed by staff", False),
            ("Routine unassisted oral feeding continued throughout spasmodic episodes despite risk", False),
            ("Daily icy shower baths prescribed to toughen patient muscles during recovery period", False),
            ("Quiet, dim room with airway equipment ready", True),
        ],
    ),
    (
        "Near the end of a rapid 2-unit packed red cell transfusion, an elderly heart-failure patient develops worsening dyspnoea, BP 184/106 mmHg, jugular venous distension, and diffuse crackles. What reaction is occurring?",
        "Transfusion-Associated Circulatory Overload (TACO) presents with acute fluid overload and hypertension (unlike TRALI, which typically shows hypotension and non-cardiogenic oedema). Stop/pause the transfusion, sit upright, give high-flow O2, and prepare IV furosemide.",
        [
            ("Acute anaphylactic reaction presenting with urticaria, bronchospasm and rapid cardiovascular collapse after transfusion", False),
            ("Delayed haemolytic reaction developing days later with falling hemoglobin and rising bilirubin after transfusion", False),
            ("Cold-agglutinin disease causing delayed hemolysis and renal impairment following exposure to cold temperatures", False),
            ("Transfusion-Associated Circulatory Overload (TACO)", True),
        ],
    ),
    (
        "Ten days after starting cotrimoxazole, a patient develops fever, painful oral/genital ulcerations, red eyes, and blistering sheets of skin peeling off on gentle rubbing (positive Nikolsky sign). What is the FIRST priority?",
        "Stevens-Johnson Syndrome / Toxic Epidermal Necrolysis (SJS/TEN) is a life-threatening mucocutaneous drug reaction. Stop the suspected drug immediately and manage like a major burn—strict IPC, fluid/electrolyte replacement, sterile non-adherent dressings, analgesia, and ophthalmic protection.",
        [
            ("Rechallenge with a double dose of cotrimoxazole tomorrow to confirm drug causality", False),
            ("Stop the offending drug immediately and initiate burn-style fluid, skin, eye, and IPC care", True),
            ("Wrap tightly in adhesive plastic tape to protect denuded skin from further trauma", False),
            ("Pop blisters roughly with dry cotton swabs to relieve discomfort and prevent infection", False),
        ],
    ),
    (
        "A 4-year-old boy arrives with abrupt high fever, muffled voice, drooling saliva, tripod sitting posture, and soft stridor (suspected acute epiglottitis). Which action is strictly FORBIDDEN?",
        "Inserting a tongue depressor, throat swab, or harsh oral exam can trigger instant total laryngospasm and fatal airway obstruction. Keep the child calm on the caregiver's lap, give blow-by oxygen if tolerated, and summon anaesthesia/ENT urgently for controlled intubation.",
        [
            ("Keeping the child calm upright in the caregiver's lap", False),
            ("Monitoring oxygen saturation continuously", False),
            ("Alerting anaesthesia/ENT immediately for controlled airway securing", False),
            ("Examining the throat vigorously with a wooden tongue depressor", True),
        ],
    ),
    (
        "A trapped room-fire survivor arrives awake with facial burns, singed nasal hairs, black soot in sputum, and a hoarse voice. What is the HIGHEST immediate priority?",
        "Facial burns, singed vibrissae, soot, and hoarseness signal inhalation thermal airway injury—rapid mucosal swelling can completely occlude the larynx within minutes. Prepare for early prophylactic endotracheal intubation and give 100% humidified oxygen.",
        [
            ("Keep patient supine without supplemental oxygen until SpO₂ falls to 75 % before intervening", False),
            ("Apply broad-spectrum antibiotic cream over facial burns first and observe the airway tomorrow", False),
            ("Give oral cold water to soothe the hoarse voice while monitoring for delayed airway edema", False),
            ("Prepare early prophylactic intubation and give 100% oxygen", True),
        ],
    ),
    (
        "Six hours after transurethral resection of the prostate (TURP), continuous bladder irrigation (CBI) stops draining, the outflow turns bright red with clots, and the patient complains of intense lower abdominal spasms. What should the nurse do?",
        "Clot obstruction causes painful bladder distension and stretches the prostatic capsule causing severe bleeding. Check tubing for kinks first, notify the surgeon, and perform gentle sterile manual irrigation per protocol—while watching for TUR syndrome (hyponatraemia, confusion).",
        [
            ("Open the irrigation inflow fully, flooding the bladder despite the blockage", False),
            ("Remove the three-way catheter yourself without notifying the surgical team", False),
            ("Inspect tubing for kinks, alert surgeon, and perform gentle manual clot irrigation", True),
            ("Administer high-dose oral sedatives and leave the irrigation system untouched throughout the night", False),
        ],
    ),
    (
        "Following a high-level cervical spine injury (C5), a trauma patient has BP 76/44 mmHg, warm dry pink extremities, and heart rate 46 bpm. Which shock type explains these vital signs?",
        "Neurogenic shock destroys sympathetic vasoconstrictor and cardioaccelerator outflow, creating hypotension with WARM dry skin and paradoxical BRADYCARDIA—unlike hypovolaemic shock, which presents with cold clammy skin and tachycardia.",
        [
            ("Hypovolaemic haemorrhagic shock from acute blood loss with cold, clammy extremities", False),
            ("Septic warm shock exclusively characterized by high cardiac output and vasodilation", False),
            ("Anaphylactic shock due to massive histamine release causing vasodilation and bronchospasm", False),
            ("Neurogenic shock (loss of sympathetic tone)", True),
        ],
    ),
    (
        "Using the adult Wallace Rule of Nines, what is the estimated Total Body Surface Area (TBSA) burned if a patient sustains partial-thickness burns to the entire anterior trunk, entire left arm, and anterior surface of the right leg?",
        "Anterior trunk = 18%; entire left arm = 9%; anterior right leg = 9%. Total TBSA = 18% + 9% + 9% = 36%.",
        [
            ("27%", False),
            ("45%", False),
            ("36%", True),
            ("18%", False),
        ],
    ),
    (
        "During a mass-casualty bus crash START triage, an unresponsive victim is NOT breathing initially; after a simple jaw-thrust airway manoeuvre, the patient begins breathing spontaneously at 16/min. Which triage tag colour applies?",
        "Under START triage, if an initially apnoeic casualty resumes breathing after repositioning the airway, tag RED (Immediate)—requiring life-saving intervention now. Only victims who remain apnoeic after airway opening are tagged BLACK (Expectant/Deceased).",
        [
            ("GREEN (Walking wounded/Minor)", False),
            ("BLACK (Deceased/Expectant)", False),
            ("RED (Immediate priority)", True),
            ("YELLOW (Delayed stable)", False),
        ],
    ),
    (
        "A farmer in northern Ghana bitten by a carpet viper (Echis ocellatus) 6 hours ago arrives oozing blood from his gums and IV site; his blood fails to clot after 20 minutes in a clean dry glass tube (20WBCT). What is the definitive treatment?",
        "A non-clotting 20-Minute Whole Blood Clotting Test (20WBCT) confirms systemic venom-induced consumption coagulopathy. Administer appropriate antivenom (effective against Echis ocellatus) immediately alongside resuscitation, airway readiness for anaphylaxis, and tetanus prophylaxis.",
        [
            ("Discharge home with oral paracetamol and cold compresses", False),
            ("Infuse IV heparin immediately", False),
            ("Apply a tight rope tourniquet above the knee", False),
            ("Give IV antivenom promptly with resuscitation and anaphylaxis precautions", True),
        ],
    ),
    (
        "Which positioning and instruction best prepare a patient safely for a bedside diagnostic thoracentesis?",
        "Sitting upright leaning forward over a pillow on a bedside table spreads posterior intercostal spaces cleanly for needle access. Instruct the patient NOT to move, cough, or breathe deeply suddenly during insertion to minimize pneumothorax or lung laceration.",
        [
            ("Place patient flat supine with knees locked, instruct deep coughing throughout procedure", False),
            ("Position patient prone face-down at foot of bed, no breathing instructions", False),
            ("Lay patient side-lying on affected side, hold breath for three minutes during needle", False),
            ("Seat upright, lean forward on table, remain still, avoid coughing", True),
        ],
    ),
    (
        "A patient collapses suddenly on the ward and the cardiac monitor displays chaotic, disorganized irregular wavy oscillations (Ventricular Fibrillation) with NO palpable carotid pulse. What is the FIRST electrical intervention?",
        "Pulseless VT and VF are shockable cardiac-arrest rhythms requiring immediate high-quality CPR and UNSYNCHRONIZED defibrillation as soon as pads are applied (plus IV epinephrine per ACLS cycle). Synchronized cardioversion fails in VF because there are no discrete R waves.",
        [
            ("Immediate CPR and unsynchronized defibrillation", True),
            ("Synchronized cardioversion at 20 Joules", False),
            ("IV atropine 0.6 mg stat alone", False),
            ("Waiting 5 minutes for a formal 12-lead ECG printout", False),
        ],
    ),
])

QUESTIONS.extend([
    (
        "A patient with Parkinson's disease stabilized on levodopa-carbidopa asks why his severe trembling worsens whenever he eats a large meat-heavy stew immediately with his tablets. Which dietary counseling point is accurate?",
        'Dietary large neutral amino acids from high-protein meals compete directly with levodopa for intestinal absorption and transport across the blood-brain barrier. Take levodopa 30 to 60 minutes before protein-rich meals (or redistribute protein mainly to the evening meal).',
        [
            ("Always take levodopa with a full glass of milk and a serving of roasted beef", False),
            ("Take levodopa 30–60 min before or after high-protein meals", True),
            ("Stop levodopa permanently whenever any tremor, even mild, reappears", False),
            ("Replace levodopa with metoclopramide to speed its gastrointestinal uptake", False),
        ],
    ),
    (
        'A hospitalized smoker with small-cell lung carcinoma presents with mild confusion, serum sodium 120 mmol/L, concentrated urine (high osmolality), and NO peripheral oedema or dehydration. Which management priority fits Syndrome of Inappropriate ADH (SIADH)?',
        'Excess ADH causes water retention and dilutional hyponatraemia with concentrated urine. Core management centers on strict fluid restriction (e.g., 800–1,000 mL/day), careful sodium monitoring (never raising Na+ >8–10 mmol/L in 24 hrs), seizure precautions, and treating the underlying tumour or trigger.',
        [
            ("Encourage unlimited water intake at bedside and observe for hyponatremia", False),
            ("Infuse 4 L of 5% dextrose rapidly to correct sodium deficit and monitor for seizures", False),
            ("Administer high-dose desmopressin nasal spray and monitor serum sodium levels closely", False),
            ("Restrict fluids, monitor Na+, and keep seizure precautions", True),
        ],
    ),
    (
        'Six hours after a closed tibial shaft fracture is immobilized in a plaster cast, the patient develops agonizing pain uncontrolled by morphine and severe sharp pain when the nurse passively stretches his toes. What is the FIRST priority?',
        'Pain out of proportion to injury and pain on passive stretch are the earliest hallmark signs of acute compartment syndrome—loss of pulses and pallor appear LATE after irreversible necrosis! Immediately notify the surgeon to split/bivalve the cast and all padding down to skin, keep the limb at HEART level (not elevated high), and prepare for emergency fasciotomy.',
        [
            ("Elevate leg tightly above shoulder and give sleeping pills", False),
            ("Wait for loss of distal pulses before calling surgeon", False),
            ("Wrap extra tight elastic crepe around the cast", False),
            ("Alert surgeon to bivalve cast, keep limb at heart level, prepare fasciotomy", True),
        ],
    ),
    (
        'Forty-eight hours after sustaining a mid-shaft femur fracture in a road crash, a previously alert young man becomes acutely confused, hypoxic (SpO2 84%), tachycardic, and develops fine petechial spots across his chest and axillae. Which complication is occurring?',
        'The classic triad of hypoxaemia, neurological confusion, and upper-body petechial rash 24 to 72 hours after long-bone fracture identifies Fat Embolism Syndrome (FES). Administer high-flow oxygen, support haemodynamics/ventilation, notify the team urgently, and stabilize the fracture early.',
        [
            ("Fat embolism: high-flow O₂, supportive ventilation, urgent care", True),
            ("Late-stage anaphylaxis to plaster of Paris, with hypotension and bronchospasm", False),
            ("Acute osteomyelitis presenting with fever, localized pain, and elevated inflammatory markers", False),
            ("Simple dehydration from fasting, with dry mucous membranes and tachycardia", False),
        ],
    ),
    (
        'A patient with suspected pheochromocytoma (catecholamine-secreting adrenal tumour) awaits surgical resection with BP spikes of 230/130 mmHg. Why MUST alpha-adrenergic blockade precede beta-blockade during preoperative preparation?',
        'Starting a beta-blocker alone blocks vasodilatory beta-2 receptors while leaving alpha-1 vasoconstriction completely unopposed, triggering lethal hypertensive crisis and pulmonary oedema. Establish alpha-blockade (e.g., phenoxybenzamine/doxazosin) FIRST, and NEVER deeply palpate the abdomen.',
        [
            ("Beta-blockers precipitate severe renal failure unless combined with diuretics", False),
            ("Alpha-blockers dissolve adrenal tumours without need for surgery, which is inaccurate", False),
            ("Beta-blockade alone leaves alpha-1 vasoconstriction unchecked", True),
            ("Deep abdominal palpation is required first to rupture the tumour", False),
        ],
    ),
    (
        'A heart-failure patient taking oral digoxin and furosemide complains of nausea, blurred vision with yellow-green halos around light bulbs, and a pulse of 46 bpm. Which electrolyte imbalance most strongly precipitates this toxicity?',
        'Hypokalaemia (commonly driven by loop/thiazide diuretics like furosemide) allows digoxin to bind more avidly to myocardial Na+/K+-ATPase pumps, precipitating lethal digoxin toxicity and arrhythmias even at normal serum digoxin levels. Hold digoxin, check K+, Mg2+, renal function, and digoxin level immediately.',
        [
            ("Hypokalaemia (low serum potassium)", True),
            ("Marked hypercalcaemia can worsen cardiac rhythm but is not the primary trigger here", False),
            ("Mild hyponatraemia alone is insufficient to cause the described digoxin signs", False),
            ("Elevated serum vitamin B12 levels do not precipitate digoxin toxicity and are irrelevant", False),
        ],
    ),
    (
        "Three months after starting lisinopril (ACE inhibitor) for hypertension, a Ghanaian patient wakes up with rapidly swelling lips, tongue, and a hoarse voice. What is the nurse's IMMEDIATE action?",
        'ACE-inhibitor angioedema (bradykinin-mediated) can obstruct the airway rapidly and does NOT respond reliably to standard antihistamines alone. Secure the airway urgently (call resuscitation/ENT), give oxygen, stop lisinopril permanently, and document ACE-inhibitor allergy clearly.',
        [
            ("Give an additional lisinopril tablet with warm tea and observe for 30 minutes", False),
            ("Treat as airway emergency, discontinue lisinopril permanently, and call senior immediately", True),
            ("Reassure patient that swelling will resolve in two weeks and advise no further action", False),
            ("Discharge patient with advice to take paracetamol and schedule routine follow-up", False),
        ],
    ),
    (
        'When teaching an adult suspecting Pulmonary TB how to collect a valid morning sputum sample for GeneXpert/AFB microscopy in a Ghanaian clinic, which instruction produces the highest diagnostic yield?',
        'Deep bronchial secretions coughed up FIRST thing in the morning before breakfast (rinsing mouth briefly with plain water only—no mouthwash) yield far more bacilli than watery saliva. Collect outdoors or in a well-ventilated sputum booth away from crowds.',
        [
            ("Spit thin clear saliva after gargling strong antiseptic mouthwash, lowering detection", False),
            ("Collect the sample inside a crowded closed waiting bay, which reduces yield", False),
            ("Cough deeply into a sterile container at first morning breath", True),
            ("Wait until late evening after drinking heavy soup, which dilutes the specimen", False),
        ],
    ),
    (
        'A Ghanaian male student with known Glucose-6-Phosphate Dehydrogenase (G6PD) deficiency develops sudden jaundice, dark cola-coloured urine, pallor, and low haemoglobin 3 days after taking an antimalarial course containing primaquine. What mechanism caused this crisis?',
        'G6PD protects red blood cells from oxidative stress. Oxidant triggers (primaquine, dapsone, high-dose cotrimoxazole/sulfonamides, fava beans, naphthalene mothballs) induce rapid intravascular haemolysis—stop the offending agent immediately, hydrate aggressively to protect kidneys, and monitor Hb for transfusion.',
        [
            ("Vitamin K deficiency bleeding", False),
            ("Acute intravascular haemolysis triggered by oxidative drug stress", True),
            ("Normal benign rifampicin urine staining", False),
            ("Severe iron overload toxicity", False),
        ],
    ),
    (
        'Two weeks after an untreated Group A beta-haemolytic streptococcal sore throat, a 9-year-old child presents with fever, migratory swollen painful knees and elbows, and a new soft systolic heart murmur. Which condition must be recognized early?',
        'Acute Rheumatic Fever follows untreated strep throat via autoimmune cross-reactivity affecting heart valves, joints, brain (Sydenham chorea), and skin (Jones criteria). Prompt eradication with penicillin, anti-inflammatory care, and long-term secondary benzathine penicillin prophylaxis prevent chronic rheumatic heart disease.',
        [
            ("Acute rheumatic fever; early treatment prevents valve damage", True),
            ("Acute bacterial meningitis presents with neck stiffness and requires lumbar puncture", False),
            ("Juvenile type 1 diabetes onset is characterised by polyuria and ketoacidosis", False),
            ("Acute sickle-cell stroke demands emergent neuro-imaging and transfusion", False),
        ],
    ),
    (
        'Ten days after recovering from impetigo skin sores, a 7-year-old boy presents with puffy eyelids (periorbital oedema), tea/cola-coloured urine, mild hypertension (134/88 mmHg), and low urine output. Which renal condition fits best?',
        'Acute Post-Streptococcal Glomerulonephritis (PSGN) reflects immune-complex trapping inside glomeruli causing haematuria, oliguria, fluid retention, and hypertension. Monitor daily weight, strict I/O, BP, sodium/fluid limits, and renal function—most children recover fully with supportive care.',
        [
            ("Uncomplicated urinary tract cystitis", False),
            ("Acute post-streptococcal glomerulonephritis", True),
            ("Nephrotic syndrome with heavy proteinuria", False),
            ("Renal stone colic causing flank pain", False),
        ],
    ),
    (
        'Which hallmark laboratory and clinical triad specifically characterizes Nephrotic Syndrome in contrast to acute nephritic syndrome?',
        'Glomerular basement-membrane leakiness in nephrotic syndrome causes massive proteinuria (>3.5 g/day in adults), severe hypoalbuminaemia, hyperlipidaemia, and dramatic generalized oedema (anasarca)—prioritize daily weights, skin integrity, IPC against infection, sodium restriction, and prescribed steroids/ACEi.',
        [
            ("Massive proteinuria, hypoalbuminaemia, hyperlipidaemia, oedema", True),
            ("Markedly elevated serum albumin with dehydration and no protein loss", False),
            ("Complete absence of oedema with hypercalcaemia and normal urine", False),
            ("Mild haematuria only with normal albumin and lipid levels", False),
        ],
    ),
    (
        "A 4-week-old firstborn boy develops forceful projectile non-bilious vomiting right after every feed, stays ravenously hungry afterward, and has a small firm 'olive-shaped' mass palpable in the right upper quadrant. What acid-base abnormality is expected?",
        'Hypertrophic pyloric stenosis blocks gastric outlet emptying without reaching bile ducts—losing copious gastric HCl and chloride causes hypochloraemic, hypokalaemic metabolic alkalosis. Correct fluids/electrolytes BEFORE surgical pyloromyotomy.',
        [
            ("Hypochloraemic, hypokalaemic metabolic alkalosis", True),
            ("Hyperchloraemic metabolic acidosis from bicarbonate loss", False),
            ("Acute respiratory acidosis due to hypoventilation", False),
            ("Severe hyperkalaemic renal failure with metabolic acidosis", False),
        ],
    ),
    (
        "A 9-month-old infant suddenly pulls both knees tightly to the abdomen screaming in intermittent colicky waves, vomits, has a tender 'sausage-shaped' abdominal mass, and passes red mucoid 'currant-jelly' stool. What condition requires urgent surgical review?",
        'Intussusception occurs when a proximal bowel segment telescopes into a distal segment, cutting off blood supply (venous congestion produces classic currant-jelly stool). Keep NPO, establish IV access/NG decompression, and expedite pneumatic/hydrostatic enema reduction or surgery.',
        [
            ("Intussusception needing urgent reduction", True),
            ("Simple infantile colic managed with gripe water", False),
            ("Uncomplicated lactose intolerance treated with dietary change", False),
            ("Normal teething diarrhoea that resolves spontaneously", False),
        ],
    ),
    (
        "While bathing a healthy-looking 3-year-old girl, a nurse discovers a smooth firm unilateral abdominal mass on the left flank (suspected Wilms' tumour / nephroblastoma). What critical bedside precaution MUST be placed immediately?",
        "Avoid ALL unnecessary abdominal palpation! Mechanical pressure can rupture the fragile tumour capsule, seeding malignant cells into the peritoneal cavity and causing dangerous intra-abdominal bleeding. Post a 'DO NOT PALPATE ABDOMEN' sign above the bed and alert paediatrics urgently.",
        [
            ("Allow multiple students to examine the mass deeply each shift", False),
            ("Massage gently with warm oil in an attempt to shrink the swelling", False),
            ("Place a “Do Not Palpate Abdomen” sign to avoid tumour rupture", True),
            ("Administer forceful warm-water enemas immediately for decompression", False),
        ],
    ),
    (
        'A patient admitted with suspected meningococcal meningitis (fever, stiff neck, petechial rash) begins IV ceftriaxone right away. How long must DROPLET precautions be maintained after effective antibiotic therapy starts?',
        'Droplet transmission risk for Neisseria meningitidis persists until the patient completes 24 hours of effective antimicrobial therapy. Maintain surgical mask/eye protection within 1–2 metres and trace close contacts for chemoprophylaxis (e.g., ciprofloxacin or rifampicin).',
        [
            ("Isolation stopped once fever resolves and patient feels better", False),
            ("Airborne isolation required for the duration of hospital stay", False),
            ("24 h droplet precautions after effective antibiotics", True),
            ("Precautions lifted after a single dose of paracetamol", False),
        ],
    ),
    (
        "A patient's generalized tonic-clonic seizure continues uninterrupted past 5 minutes (status epilepticus). After securing airway/oxygen, which medication class is FIRST-line AND what bedside capillary test must never be missed?",
        'Seizures lasting >=5 minutes risk irreversible neuronal injury and hypoxia. Give first-line IV/IM/buccal/rectal benzodiazepine (lorazepam or diazepam) immediately AND check capillary blood glucose right away—hypoglycaemia causes refractory seizures reversible immediately with dextrose!',
        [
            ("Give a benzodiazepine and check bedside glucose", True),
            ("Crush oral phenytoin tablets in cold water for rapid effect", False),
            ("Wait 20 minutes to see if the seizure stops on its own", False),
            ("Administer IV insulin before any glucose check", False),
        ],
    ),
    (
        'A patient with acute pericarditis reports sharp substernal chest pain worsened sharply when lying flat or taking a deep breath, and RELIEVED by sitting upright leaning forward. Which classic auscultation finding supports this diagnosis?',
        'Inflamed pericardial layers rubbing together produce a high-pitched scratchy leathery pericardial friction rub (often best heard at the left sternal border leaning forward at end-expiration). Treat pain/inflammation with NSAIDs and colchicine, while watching closely for cardiac tamponade.',
        [
            ("Wheezing limited to the lower extremities", False),
            ("Muffled abdomen with absent bowel sounds throughout", False),
            ("Pericardial friction rub heard on auscultation", True),
            ("High-pitched systolic bruit heard over the carotid only", False),
        ],
    ),
    (
        'A hospitalized patient with severe chronic COPD exacerbation is drowsy with SpO2 83% on room air. What target oxygen saturation range prevents worsening hypercapnic respiratory failure?',
        'Excessive high-flow uncontrolled oxygen in chronic CO2 retainers worsens V/Q mismatch and blunts hypoxic respiratory drive, precipitating dangerous CO2 narcosis. Titrate controlled oxygen (e.g., Venturi mask) to target SpO2 88% to 92%, checking serial ABGs.',
        [
            ("Give 100 % O₂ via non-rebreather mask regardless of COPD", False),
            ("Aim for SpO₂ 70-75 % to induce sleep in severe COPD", False),
            ("Withhold all oxygen even if SpO₂ falls below 65 %", False),
            ("Target SpO₂ 88-92 % with titrated oxygen and ABG monitoring", True),
        ],
    ),
    (
        'After a blunt chest road crash, a casualty exhibits severe dyspnoea, BP 72/44 mmHg, distended neck veins, absent breath sounds on the RIGHT chest, and the trachea visibly deviated to the LEFT. What immediate life-saving procedure is required BEFORE sending for chest X-ray?',
        'Tension pneumothorax traps pressurized air collapsing the lung and kinking great veins, killing rapidly—NEVER delay for X-ray! Perform immediate needle thoracostomy (decompression) on the affected right side (2nd ICS midclavicular or 4th–5th ICS anterior axillary line), followed promptly by underwater-seal chest tube insertion.',
        [
            ("Send patient for a routine upright X-ray before any action", False),
            ("Give large IV fluid boluses without chest intervention", False),
            ("Begin CPR only after completing intubation", False),
            ("Perform right-sided needle thoracostomy now", True),
        ],
    ),
    (
        "A patient with longstanding epigastric ulcer pain develops abrupt agonizing generalized abdominal pain, a silent 'board-like' rigid abdomen, and HR 128 bpm. Upright chest X-ray shows free air under the diaphragm. What happened?",
        'Pneumoperitoneum plus rigid board-like peritonitis signifies a perforated peptic ulcer leaking gastric acid/contents into the peritoneal cavity. Maintain strict NPO, insert NG tube, administer aggressive IV crystalloids and broad-spectrum IV antibiotics, and expedite emergency surgery.',
        [
            ("Perforated ulcer: NPO, NG tube, IV fluids, antibiotics, surgery", True),
            ("Constipation managed with high-fiber diet and laxatives over several weeks", False),
            ("Uncomplicated urinary tract infection treated with a short course of oral antibiotics", False),
            ("Mild dyspepsia treated with antacids alone without further investigation", False),
        ],
    ),
    (
        'Forty-eight hours after fresh surgical tracheostomy formation, the patient coughs violently and completely dislodges the tracheostomy tube out onto the bedsheets. What is the safest IMMEDIATE response?',
        'Within the first 5 to 7 days, the fresh stoma tract is immature and easily collapses or forms a false passage if blindly jammed. Call emergency airway/anaesthesia help IMMEDIATELY, provide oxygen via face mask AND over the stoma/bag-valve-mask as needed, keep the patient calm—avoid blind forceful reinsertion.',
        [
            ("Jam the dislodged tube blindly deep into the neck tract", False),
            ("Seal the fresh neck opening tightly with thick waterproof tape", False),
            ("Call airway help, give mask O₂, do not force tube insertion", True),
            ("Leave the bedside calmly to fetch coffee before acting", False),
        ],
    ),
    (
        'A cirrhotic patient begins vomiting large volumes of bright-red blood from ruptured oesophageal varices. Alongside rapid large-bore IV access and airway protection, which IV medication lowers portal venous pressure?',
        'Terlipressin or octreotide (somatostatin analogue) induces splanchnic vasoconstriction, rapidly lowering portal venous pressure and slowing acute variceal haemorrhage while preparing urgent endoscopic band ligation plus prophylactic IV antibiotics (e.g., ceftriaxone).',
        [
            ("Oral aspirin 300 mg chewed to lower portal venous pressure and improve bleeding", False),
            ("IV octreotide or terlipressin (alongside resuscitation, antibiotics, and urgent endoscopy)", True),
            ("IV heparin bolus infusion to prevent clotting and reduce portal pressure", False),
            ("Subcutaneous adrenaline into the abdomen to constrict vessels and reduce portal pressure", False),
        ],
    ),
    (
        "A surgeon asks the staff nurse to explain the surgical risks, alternatives, and complications of a complex bowel resection and obtain the patient's informed consent signature. What is the nurse's proper legal role?",
        'The clinician PERFORMING the procedure (surgeon/physician) holds the legal duty to explain diagnosis, procedure, material risks, benefits, and alternatives so consent is truly informed. The nurse acts as witness to verify identity/voluntary signature and alerts the surgeon if the patient still has unanswered questions.',
        [
            ("Explain surgical complications alone to save the surgeon’s time", False),
            ("Sign on behalf of a conscious adult patient who is nervous", False),
            ("Proceed with pre-op sedation before consent is discussed", False),
            ("Witness surgeon’s explanation and sign the patient’s consent", True),
        ],
    ),
    (
        'In a nursing research study testing whether structured discharge teaching cuts 30-day readmissions, researchers obtain p = 0.03 (alpha = 0.05) and reject the null hypothesis. If in truth the teaching had ZERO effect, which statistical error occurred?',
        'Rejecting a TRUE null hypothesis (claiming a real difference exists when none truly exists—a false positive) is a Type I error (probability bounded by alpha, e.g., 0.05). Failing to reject a FALSE null hypothesis (false negative) is a Type II error (beta).',
        [
            ("Selection bias", False),
            ("Type II error (beta / false negative)", False),
            ("Type I error (alpha / false positive)", True),
            ("Zero statistical error", False),
        ],
    ),
])
