QUESTIONS = [
    (
        "A 15 kg child arrives at a district hospital in Ghana with convulsions, prostration, and a positive rapid diagnostic test for severe Plasmodium falciparum malaria. Per Ghana STG, what is the FIRST-dose intravenous artesunate calculation?",
        "Children weighing less than 20 kg receive 3.0 mg/kg IV artesunate (higher weight-based dose than the 2.4 mg/kg used in patients 20 kg and above) at 0, 12, and 24 hours, then daily until able to take a full 3-day oral ACT. For 15 kg: 3.0 x 15 = 45 mg.",
        [
            ("36 mg IV (2.4 mg/kg)", False),
            ("60 mg IV (4.0 mg/kg)", False),
            ("45 mg IV (3.0 mg/kg)", True),
            ("15 mg IV (1.0 mg/kg)", False),
        ],
    ),
    (
        "A chronic kidney disease patient on the Medical Ward has serum potassium of 6.8 mmol/L and tall peaked T waves on the cardiac monitor. Which medication should the nurse prepare FIRST to prevent lethal cardiac arrest?",
        "Peaked T waves signal imminent ventricular fibrillation from hyperkalaemia. IV calcium gluconate 10% immediately stabilizes the myocardial membrane within minutes, whereas insulin-dextrose and binding resins take longer to shift or eliminate potassium.",
        [
            ("Oral sodium polystyrene sulfonate", False),
            ("IV 10% calcium gluconate slowly over 2 to 5 minutes", True),
            ("IV 0.9% Normal Saline 2 L bolus", False),
            ("Oral furosemide 40 mg stat", False),
        ],
    ),
    (
        "Fifteen minutes after starting a packed red cell transfusion, a patient develops chills, severe lumbar back pain, tachycardia, and temperature of 39.0 C. What is the nurse's FIRST action?",
        "These are classic signs of acute haemolytic transfusion reaction from ABO incompatibility. Stopping the transfusion immediately prevents further antigen-antibody destruction; keep the IV patent with fresh 0.9% Normal Saline tubing and notify the physician and blood bank.",
        [
            ("Stop the transfusion immediately and keep the vein open with Normal Saline using new tubing", True),
            ("Slow the infusion rate by half and observe for 30 minutes", False),
            ("Administer oral paracetamol and complete the blood bag", False),
            ("Flush the existing blood tubing rapidly with 5% Dextrose", False),
        ],
    ),
    (
        "A 60 kg adult arrives at the Emergency Unit 2 hours after sustaining deep partial-thickness burns covering 40% TBSA in a gas explosion. Using the Parkland formula, how much Ringer's Lactate should be infused during the remaining 6 hours of the first 8-hour window?",
        "Parkland total = 4 mL x 60 kg x 40% = 9,600 mL over 24 hours. Half (4,800 mL) must be infused within the first 8 hours calculated from the TIME OF BURN, meaning 4,800 mL goes in over the remaining 6 hours.",
        [
            ("2,400 mL", False),
            ("9,600 mL", False),
            ("3,200 mL", False),
            ("4,800 mL", True),
        ],
    ),
    (
        "A 22-year-old man presents with Kussmaul breathing, fruity breath odour, RBS 28.4 mmol/L, ketonuria, and dry sunken eyes. Before initiating an IV regular insulin infusion for DKA, what is the nurse's highest priority intervention?",
        "Severe osmotic diuresis causes profound dehydration and shock in DKA. Restoring intravascular volume with isotonic 0.9% Normal Saline first (and checking serum potassium before insulin) prevents circulatory collapse and sudden hypokalaemia.",
        [
            ("Administer IV 50% dextrose immediately", False),
            ("Initiate rapid IV 0.9% Normal Saline resuscitation and verify baseline serum potassium", True),
            ("Give oral metformin 1,000 mg with water", False),
            ("Start sodium bicarbonate infusion routinely", False),
        ],
    ),
    (
        "Five minutes after receiving IV ceftriaxone, a patient develops generalized urticaria, audible inspiratory stridor, swollen lips, and BP 76/44 mmHg. Which drug and route must the nurse administer IMMEDIATELY?",
        "IM epinephrine (adrenaline 1:1,000) into the mid-anterolateral thigh is the sole first-line life-saving treatment for anaphylaxis, reversing bronchospasm and vasodilation. Antihistamines and steroids are secondary adjuncts and never replace epinephrine.",
        [
            ("IV hydrocortisone 200 mg", False),
            ("Oral cetirizine 10 mg", False),
            ("IM epinephrine (adrenaline) 1:1,000 into the anterolateral thigh", True),
            ("Subcutaneous heparin 5,000 IU", False),
        ],
    ),
    (
        "An adult with severe acute asthma who had loud bilateral wheezing 20 minutes ago suddenly becomes drowsy with a 'silent chest' on auscultation and SpO2 84%. How should the nurse interpret and prioritize this finding?",
        "A silent chest in status asthmaticus indicates minimal air movement and impending respiratory arrest, NOT improvement. Immediate high-flow oxygen, continuous nebulized bronchodilators, and emergency resuscitation team activation are mandatory.",
        [
            ("Impending respiratory arrest: activate emergency team, give high-flow oxygen, and escalate bronchodilators", True),
            ("Successful resolution of bronchospasm: downgrade monitoring to 4-hourly", False),
            ("Mild anxiety: reassure the patient and dim the lights", False),
            ("Simple dehydration: stop oxygen and give oral ORS", False),
        ],
    ),
    (
        "A 64-year-old hypertensive woman arrives with sudden right-sided weakness and slurred speech starting 90 minutes ago. Before administering aspirin for suspected ischaemic stroke, what two checks are MANDATORY?",
        "Severe hypoglycaemia closely mimics acute focal stroke, and giving aspirin in haemorrhagic stroke can be fatal. Capillary blood glucose and an urgent non-contrast CT head scan must precede antiplatelet or thrombolytic therapy.",
        [
            ("Serum cholesterol and chest X-ray", False),
            ("Urine dipstick and malaria RDT only", False),
            ("Abdominal ultrasound and stool occult blood", False),
            ("Capillary blood glucose and urgent non-contrast CT scan of the head", True),
        ],
    ),
    (
        "A doctor prescribes 1,000 mL of 0.9% Normal Saline to run over 8 hours using a standard macro-drip giving set calibrated at 20 drops/mL. What is the correct drip rate?",
        "Drip rate = (Volume x Drop factor) / Time in minutes = (1,000 x 20) / (8 x 60) = 20,000 / 480 = 41.67, rounded to 42 drops/min.",
        [
            ("21 drops/min", False),
            ("42 drops/min", True),
            ("63 drops/min", False),
            ("125 drops/min", False),
        ],
    ),
    (
        "Two weeks after starting first-line adult TB therapy (2RHZE/4RH) under Ghana's National TB Programme, a patient panics because their urine and tears turned reddish-orange. What is the appropriate nursing action?",
        "Rifampicin causes harmless reddish-orange discoloration of urine, sweat, saliva, and tears. Reassuring the patient prevents premature treatment interruption and multi-drug resistant TB (MDR-TB).",
        [
            ("Stop all anti-TB drugs immediately for suspected renal failure", False),
            ("Switch the patient straight to second-line injectables", False),
            ("Reassure the patient this is a harmless Rifampicin effect and emphasize completing full therapy", True),
            ("Restrict oral fluids completely for 48 hours", False),
        ],
    ),
    (
        "A 19-year-old with known Sickle Cell Disease presents with chest pain, fever 38.8 C, cough, SpO2 87%, and a new pulmonary infiltrate on chest X-ray. What is the PRIORITY diagnosis and nursing management?",
        "Fever, chest pain, hypoxia, and a new lung infiltrate define Acute Chest Syndrome—the leading cause of mortality in SCD. Priority care includes supplemental oxygen, incentive spirometry, IV antibiotics, cautious hydration, adequate analgesia, and preparing for transfusion.",
        [
            ("Uncomplicated VOC: send home with oral ibuprofen alone", False),
            ("Simple asthma: withhold oxygen and discharge after one puff", False),
            ("Mild URI: encourage ice-cold showers to reduce fever", False),
            ("Acute Chest Syndrome: administer oxygen, IV antibiotics, analgesia, and anticipate blood transfusion", True),
        ],
    ),
    (
        "A patient with decompensated left-sided heart failure sits gasping with pink frothy sputum, SpO2 85%, BP 168/98 mmHg, and bilateral basal crackles. Which immediate bedside position and action help MOST?",
        "High Fowler's position (legs dangling over the side if tolerated) decreases venous return (preload) and eases diaphragmatic excursion while high-flow oxygen and IV loop diuretics (furosemide) relieve pulmonary congestion.",
        [
            ("Place in high Fowler's position, give high-flow oxygen, and prepare prescribed IV furosemide", True),
            ("Place flat supine with legs elevated on three pillows", False),
            ("Rapidly infuse 1,500 mL Normal Saline over 30 minutes", False),
            ("Encourage brisk corridor ambulation", False),
        ],
    ),
    (
        "A patient on the Male Ward has been experiencing continuous generalized tonic-clonic convulsions for 6 minutes (status epilepticus). Which nursing action sequence is CORRECT?",
        "Airway protection, side-lying recovery positioning, checking blood glucose, and rapid IV benzodiazepine (diazepam/lorazepam) abort status epilepticus safely. Never insert padded spoons or fingers between teeth, which causes dental/airway injury.",
        [
            ("Insert a wooden tongue depressor forcefully between the teeth first", False),
            ("Protect airway/head, position on side, check glucose, give oxygen, and prepare IV diazepam", True),
            ("Restrain limbs firmly flat against the mattress until shaking stops", False),
            ("Wait 20 minutes to confirm seizure before calling the doctor", False),
        ],
    ),
    (
        "A patient hospitalized with typhoid fever on day 12 suddenly screams with severe abdominal pain, develops a rigid board-like abdomen, absent bowel sounds, and tachycardia of 130 bpm. What complication does this indicate?",
        "Sudden severe abdominal pain with board-like rigidity and shock during week 2 of typhoid signals ileal perforation causing peritonitis—a surgical emergency requiring NPO status, IV fluid resuscitation, broad-spectrum antibiotics, and urgent laparotomy.",
        [
            ("Normal convalescent hunger cramps", False),
            ("Mild antibiotic-associated constipation requiring oral laxative", False),
            ("Typhoid ileal perforation: keep NPO, start IV resuscitation, and alert the surgeon immediately", True),
            ("Urinary retention: encourage oral tea and observe tomorrow", False),
        ],
    ),
    (
        "A patient arrives vomiting bright red blood (hematemesis) with cold clammy skin, HR 128 bpm, and BP 82/48 mmHg. What is the nurse's FIRST intervention?",
        "Hypovolaemic shock from acute upper GI bleed demands immediate intravascular access via two large-bore (16G–18G) IV cannulas, isotonic crystalloid resuscitation, blood grouping and crossmatch, and strict vitals monitoring.",
        [
            ("Insert two large-bore IV lines, draw group/crossmatch, and infuse isotonic crystalloids", True),
            ("Give chilled milk orally to soothe the stomach ulcer", False),
            ("Insert a nasogastric tube only after giving oral antacids", False),
            ("Wait for endoscopic biopsy results before securing IV access", False),
        ],
    ),
    (
        "During Ghana's dry Harmattan season in Tamale, an adolescent presents with high fever, severe headache, photophobia, neck stiffness, and petechial rash. Which isolation precaution must be implemented immediately alongside empiric IV ceftriaxone?",
        "Suspected meningococcal cerebrospinal meningitis spreads via respiratory droplets. Place the patient on droplet precautions (surgical mask, spacing/isolation) immediately and avoid delaying empiric antibiotics while awaiting lumbar puncture.",
        [
            ("Contact precautions only without a mask", False),
            ("Standard hand hygiene only on an open crowded ward", False),
            ("Reverse protective neutropenic isolation", False),
            ("Droplet precautions immediately alongside prompt empiric IV antibiotics", True),
        ],
    ),
    (
        "Three days after pelvic surgery, a patient suddenly develops sharp pleuritic chest pain, acute dyspnoea, tachycardia, and SpO2 88%. What is the nurse's PRIORITY immediate action?",
        "Sudden hypoxia, pleuritic pain, and tachycardia post-operatively indicate suspected acute pulmonary embolism (PE). Sitting the patient upright, giving high-flow oxygen, and activating urgent medical review take precedence over routine leg massage (which can dislodge more clots!).",
        [
            ("Massage both calves vigorously to improve circulation", False),
            ("Elevate head of bed, administer high-flow oxygen, monitor vitals, and summon the doctor immediately", True),
            ("Help the patient walk to the restroom to ease anxiety", False),
            ("Document symptoms and wait for morning ward round", False),
        ],
    ),
    (
        "A diabetic patient on NPH insulin is diaphoretic, confused, slurring words, and unable to swallow safely; capillary RBS reads 2.1 mmol/L. What is the safest IMMEDIATE treatment?",
        "Never give oral fluids to a drowsy/confused patient because of severe aspiration risk. Administer IV 50% dextrose (or IM glucagon if no IV access) immediately and recheck blood glucose after 15 minutes.",
        [
            ("Give a sweet Milo drink orally through a straw", False),
            ("Administer regular insulin 10 units SC to stabilize cells", False),
            ("Administer IV 50% dextrose (or IM glucagon) and recheck RBS in 15 minutes", True),
            ("Place the patient flat and recheck glucose after 2 hours", False),
        ],
    ),
    (
        "A heart failure patient taking digoxin and furosemide reports nausea, blurred yellow-green visual halos, and has an apical pulse of 48 beats/min. What should the nurse do FIRST?",
        "Bradycardia (<60 bpm), nausea, and xanthopsia (yellow-green halos) are classic signs of digoxin toxicity, often precipitated by furosemide-induced hypokalaemia. Hold digoxin immediately, notify the prescriber, and check serum potassium and digoxin levels.",
        [
            ("Withhold digoxin, notify the prescriber, and check serum potassium and digoxin levels", True),
            ("Administer the scheduled digoxin dose with bananas", False),
            ("Double the furosemide dose to clear excess drug rapidly", False),
            ("Reassure the patient yellow vision is normal aging", False),
        ],
    ),
    (
        "During repositioning, a patient's chest tube (underwater seal drain) accidentally pulls completely out of the chest wall leaving an open sucking defect. What is the nurse's IMMEDIATE action?",
        "An open chest wound risks lethal tension pneumothorax. Covering immediately with a sterile occlusive/petroleum gauze dressing taped securely on THREE sides lets air escape during expiration while blocking air entry during inspiration.",
        [
            ("Push the unsterile chest tube straight back into the thorax", False),
            ("Leave the wound uncovered so the lung breathes directly", False),
            ("Tape an airtight dry towel firmly across all four sides", False),
            ("Apply a sterile occlusive dressing taped on three sides and notify the doctor immediately", True),
        ],
    ),
    (
        "A road traffic accident victim has severe respiratory distress, hypotension, distended neck veins, absent breath sounds on the left, and tracheal deviation to the RIGHT. What is the life-saving emergency intervention?",
        "Tracheal deviation away from the affected side with hypotension and distended neck veins defines tension pneumothorax. Do NOT wait for a chest X-ray—immediate needle decompression converts it to a simple pneumothorax and saves the patient's life.",
        [
            ("Wait in radiology for a STAT standing chest X-ray", False),
            ("Immediate emergency needle decompression followed by chest tube insertion", True),
            ("Administer IV morphine 10 mg and place flat", False),
            ("Start oral salbutamol syrup", False),
        ],
    ),
    (
        "A patient awaiting appendicectomy for acute RLQ pain suddenly says, 'My sharp pain completely disappeared,' but develops a temperature of 39.1 C, tachycardia, and spreading abdominal guarding. What should the nurse suspect?",
        "Sudden temporary relief of pain followed by spreading tenderness, guarding, and fever indicates appendiceal rupture (perforation) with impending generalized peritonitis—notify the surgeon immediately and maintain strict NPO.",
        [
            ("Spontaneous full cure ready for home discharge", False),
            ("Improved response to bed rest alone", False),
            ("Suspected appendiceal perforation requiring urgent surgical escalation", True),
            ("Minor indigestion requiring oral antacids", False),
        ],
    ),
    (
        "Six hours after a fiberglass cast is applied for a tibial fracture, a patient reports excruciating throbbing pain unrelieved by morphine, worsened severely by passive toe extension. What is the nurse's FIRST action?",
        "Pain out of proportion on passive stretch is the earliest, most sensitive sign of acute compartment syndrome (which causes permanent ischaemic necrosis within hours). Alert the orthopaedic team immediately to bivalve/split the cast and keep the limb at heart level.",
        [
            ("Notify the doctor immediately to bivalve the cast and keep the limb at heart level", True),
            ("Elevate the casted leg high above heart level and add more ice", False),
            ("Administer an extra double dose of morphine and sleep", False),
            ("Reassure the patient tightness lasts for two weeks", False),
        ],
    ),
    (
        "A patient admitted with acute kidney injury has urine output of 12 mL/hr for 3 consecutive hours, rising creatinine, Bibasal crackles, and BP 184/106 mmHg. Which nursing action is INAPPROPRIATE?",
        "Giving IV potassium or high-potassium foods during oliguria (<30 mL/hr) risks fatal hyperkalaemia. Strict input/output charting, reviewing nephrotoxic drugs (NSAIDs/aminoglycosides), fluid balance control, and escalation for dialysis are essential.",
        [
            ("Charting strict hourly input and output", False),
            ("Holding prescribed nephrotoxic NSAIDs pending prescriber review", False),
            ("Assessing lung sounds and oxygen saturation frequently", False),
            ("Encouraging bananas, oranges, and routine IV potassium supplements", True),
        ],
    ),
    (
        "An elderly woman from a CHPS referral presents with temperature 39.3 C, RR 28/min, altered mentation, HR 126 bpm, and BP 82/46 mmHg (suspected septic shock). Which bundle of actions belongs in the FIRST hour?",
        "Per international/GHS sepsis resuscitation guidelines (Hour-1 Bundle), obtaining blood cultures promptly (without delaying therapy), giving broad-spectrum IV antibiotics, measuring lactate if available, and infusing rapid isotonic crystalloids save lives.",
        [
            ("Oral paracetamol and waiting 12 hours for urine culture", False),
            ("Blood cultures, prompt broad-spectrum IV antibiotics, and rapid IV crystalloid resuscitation", True),
            ("Diuretic furosemide bolus to lower heart rate", False),
            ("Restricting IV fluids completely to 20 mL/hr", False),
        ],
    ),
]

QUESTIONS.extend([
    (
        "A patient on oral warfarin for deep vein thrombosis arrives bleeding heavily from the gums with an INR of 8.6. Which reversal agent should the nurse prepare immediately?",
        "Warfarin inhibits Vitamin K-dependent clotting factors (II, VII, IX, X). Stop warfarin immediately and administer Vitamin K (phytomenadione) alongside PCC or fresh frozen plasma if life-threatening bleeding is present.",
        [
            ("Protamine sulfate IV", False),
            ("Vitamin K (phytomenadione) and FFP/PCC for severe bleeding", True),
            ("Naloxone IV push", False),
            ("Flumazenil 0.5 mg IV", False),
        ],
    ),
    (
        "A patient receiving a continuous unfractionated heparin (UFH) IV infusion develops haematuria and an aPTT of 128 seconds (control 30 s). What is the nurse's PRIORITY action?",
        "An aPTT far above therapeutic range (1.5 to 2.5x control) with active bleeding signals heparin toxicity. Stop the heparin infusion immediately, notify the physician, and prepare the specific antidote protamine sulfate.",
        [
            ("Stop the heparin infusion immediately, notify the prescriber, and prepare protamine sulfate", True),
            ("Increase the infusion rate slightly to clear microclots", False),
            ("Give oral Vitamin K 10 mg and continue heparin", False),
            ("Switch directly to intramuscular aspirin", False),
        ],
    ),
    (
        "While inspecting a patient's underwater-seal chest drain system, the nurse observes continuous vigorous bubbling in the WATER-SEAL chamber during both inspiration and expiration. What does this indicate?",
        "Intermittent bubbling with coughing/expiration can be expected while lung air clears, whereas continuous vigorous bubbling in the water-seal chamber indicates an unwanted air leak in the tubing, connections, or insertion site.",
        [
            ("Complete lung re-expansion ready for immediate removal", False),
            ("Normal suction pressure control", False),
            ("An air leak in the drainage system requiring systematic check of connections and site", True),
            ("Blockage from thick blood clots inside the distal hose", False),
        ],
    ),
    (
        "A surgical patient presents with colicky abdominal pain, bilious vomiting, marked distension, absent flatus, and high-pitched tinkling bowel sounds. Which priority nursing bundle applies?",
        "These findings define mechanical small bowel obstruction. Maintain strict NPO, insert a nasogastric tube for decompression, initiate IV fluid and electrolyte replacement, chart strict I/O, and prepare for urgent surgical review.",
        [
            ("Encourage oral high-fibre meals and laxatives", False),
            ("Place strictly NPO, start IV fluids/electrolytes, insert NG tube for decompression, and notify surgeon", True),
            ("Apply vigorous abdominal massage", False),
            ("Give oral loperamide to stop bowel sounds", False),
        ],
    ),
    (
        "A head-injury patient develops BP 196/68 mmHg (widening pulse pressure), pulse 46 bpm, and irregular gasping respirations. What does this triad represent?",
        "Hypertension with widening pulse pressure, bradycardia, and irregular respirations make up Cushing's triad—a late ominous sign of severely raised intracranial pressure (ICP) and impending brainstem herniation requiring immediate emergency escalation.",
        [
            ("Early hypovolaemic shock", False),
            ("Benign recovery sleep pattern", False),
            ("Mild postoperative pain response", False),
            ("Cushing's triad indicating critically raised ICP and impending herniation", True),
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
            ("Test visual acuity on a Snellen chart", False),
            ("Assess airway and breathing immediately and prepare for oxygen/ventilatory support", True),
            ("Encourage supine rest and recheck in 4 hours", False),
        ],
    ),
    (
        "Once a unit of packed red blood cells leaves blood bank refrigeration, within what MAXIMUM timeframe must infusion START and FINISH?",
        "To minimize lethal bacterial proliferation at room temperature, blood transfusion must begin within 30 minutes of issue and finish completely within 4 hours using a dedicated blood filter set.",
        [
            ("Start within 2 hours and complete within 12 hours", False),
            ("Start within 30 minutes and complete within 4 hours", True),
            ("Start within 6 hours and complete within 8 hours", False),
            ("Warm on a radiator for 1 hour then run overnight", False),
        ],
    ),
    (
        "When correcting severe chronic hyponatraemia (serum Na+ 114 mmol/L) with IV saline, why must clinicians strictly limit the rise to no more than 8 to 10 mmol/L per 24 hours?",
        "Overly rapid correction of chronic hyponatraemia drags water abruptly out of brain cells, causing irreversible osmotic demyelination syndrome (central pontine myelinolysis) with quadriplegia or death.",
        [
            ("To prevent osmotic demyelination syndrome (central pontine myelinolysis)", True),
            ("To prevent acute hyperkalaemia within 10 minutes", False),
            ("Because sodium crystallizes inside veins", False),
            ("To induce compensatory metabolic acidosis", False),
        ],
    ),
    (
        "On checking a peripheral IV site running ceftriaxone, the nurse finds a red, warm, tender streak and palpable cord along the forearm vein. What is the CORRECT action?",
        "Erythema, warmth, tenderness, and a palpable venous cord define phlebitis. Stop the infusion immediately, remove the cannula cleanly, elevate and apply a warm compress, restart access at a new site on the opposite arm if possible, and document.",
        [
            ("Flush rapidly with 20 mL Normal Saline to clear the vein", False),
            ("Leave the cannula in place and slow the drip rate", False),
            ("Stop infusion, remove the cannula, apply warm compress, and resite IV access elsewhere", True),
            ("Tape ice packs tightly around the entire upper arm", False),
        ],
    ),
    (
        "A patient on first-line anti-TB therapy develops burning numbness and tingling in both feet caused by isoniazid (INH). Which vitamin prevents and treats this side effect?",
        "Isoniazid accelerates urinary excretion of pyridoxine (Vitamin B6), inducing dose-dependent peripheral neuropathy. Supplementation with oral pyridoxine prevents and resolves numbness effectively.",
        [
            ("Vitamin K", False),
            ("Vitamin B12", False),
            ("Folic acid alone", False),
            ("Pyridoxine (Vitamin B6)", True),
        ],
    ),
    (
        "Four weeks after starting 2RHZE anti-TB therapy, a patient complains of blurred vision and difficulty telling red traffic lights apart from green. Which drug is the culprit and what is the action?",
        "Ethambutol causes retrobulbar optic neuritis, classically presenting with loss of red-green colour discrimination and visual acuity. Hold ethambutol immediately and refer urgently to the physician to prevent permanent blindness.",
        [
            ("Pyrazinamide: double fluid intake only", False),
            ("Rifampicin: reassure it is harmless", False),
            ("Isoniazid: give oral antacids", False),
            ("Ethambutol: withhold immediately and notify the prescriber urgently", True),
        ],
    ),
    (
        "A 55-year-old man taking daily diclofenac for knee arthritis presents dizzy, pale, HR 118 bpm, passing black, tarry, foul-smelling stools (melaena). What is the nursing priority?",
        "Melaena indicates digested blood from an upper GI bleed (commonly NSAID-induced peptic ulcer). Immediately hold diclofenac, monitor orthostatic vitals, place large-bore IV access, draw CBC/crossmatch, and prepare PPI/endoscopic evaluation.",
        [
            ("Hold diclofenac, obtain large-bore IV access, monitor vitals, and send blood for CBC/crossmatch", True),
            ("Give oral iron syrup with an extra diclofenac tablet", False),
            ("Reassure that dark stools are caused by ripe bananas", False),
            ("Encourage spicy meals and discharge home", False),
        ],
    ),
    (
        "A cirrhotic patient admitted with confusion, slurred speech, and flapping hand tremor (asterixis) is diagnosed with hepatic encephalopathy. How does prescribed oral lactulose treat this condition?",
        "Lactulose acidifies the colon and traps ammonia (NH3) as non-absorbable ammonium (NH4+), clearing nitrogen toxins through stool. Titrate dosing to achieve 2 to 3 soft bowel movements daily.",
        [
            ("It binds bilirubin inside the liver ducts", False),
            ("It acidifies colonic contents, trapping ammonia for excretion (target 2 to 3 soft stools daily)", True),
            ("It directly stimulates hepatic regeneration overnight", False),
            ("It prevents gastrointestinal fluid absorption completely", False),
        ],
    ),
    (
        "A patient with acute pancreatitis presents with severe epigastric pain radiating straight through to the back, vomiting, and elevated serum lipase. Which care priority is CORRECT?",
        "Acute pancreatitis triggers severe third-spacing shock and premature pancreatic enzyme autodigestion. Maintain NPO to rest the pancreas, administer vigorous isotonic IV fluid resuscitation, control pain, and monitor electrolytes including calcium.",
        [
            ("Start a high-fat diet immediately to test digestion", False),
            ("Restrict all IV fluids to prevent diarrhoea", False),
            ("Maintain NPO status, give aggressive IV fluids, effective analgesia, and monitor electrolytes", True),
            ("Place the patient flat supine with knees strictly locked straight", False),
        ],
    ),
    (
        "A patient diagnosed with acute left lower-limb Deep Vein Thrombosis (DVT) asks for a deep calf massage to relieve aching pain. What is the nurse's safe response?",
        "Deep massage of a limb with DVT can dislodge the thrombus straight to the pulmonary arteries, triggering fatal pulmonary embolism. Maintain prescribed anticoagulation, elevate/rest safely per order, and educate firmly against massaging the calf.",
        [
            ("Massage both legs firmly for 10 minutes each shift", False),
            ("Apply forceful elastic tourniquets above the knee", False),
            ("Ask a relative to knead the painful knot vigorously", False),
            ("Explain firmly never to massage the calf because it risks dislodging a clot causing pulmonary embolism", True),
        ],
    ),
    (
        "A cocoa farmer arrives after accidental organophosphate pesticide ingestion with pinpoint pupils, profuse salivation, tearing, wheezing/bronchorrhoea, and bradycardia. Which emergency drug dries airway secretions and saves his life?",
        "Organophosphates inhibit acetylcholinesterase, causing lethal cholinergic crisis (SLUDGE/DUMBELS). After skin decontamination and airway suctioning, titrate high-dose IV atropine rapidly until bronchial secretions dry (atropinization); pralidoxime may also be given.",
        [
            ("IV atropine (alongside airway suction and decontamination)", True),
            ("IV neostigmine", False),
            ("IV furosemide", False),
            ("Oral paracetamol 1 g", False),
        ],
    ),
    (
        "A stab-wound victim develops hypotension (BP 74/48 mmHg), distended neck veins, and muffled distant heart sounds. What emergency condition does Beck's triad indicate?",
        "Hypotension, jugular venous distension, and muffled heart sounds define Beck's triad of acute cardiac tamponade—rapid fluid/blood trapping around the heart requiring immediate resuscitation and emergency pericardiocentesis.",
        [
            ("Simple superficial rib bruise", False),
            ("Acute cardiac tamponade requiring urgent pericardiocentesis", True),
            ("Tension pneumothorax exclusively", False),
            ("Mild vasovagal fainting", False),
        ],
    ),
    (
        "A patient with a T4 spinal cord injury suddenly develops a pounding headache, BP 214/120 mmHg, profuse sweating above the chest, and HR 48 bpm (autonomic dysreflexia). What is the FIRST bedside action?",
        "Autonomic dysreflexia causes fatal haemorrhagic stroke if untreated. Immediately elevate the head of bed to 90 degrees (sitting upright lowers BP via orthostasis), loosen tight clothing, then rapidly locate and relieve the noxious trigger—most commonly a kinked/blocked Foley catheter or faecal impaction.",
        [
            ("Lower the bed completely flat into Trendelenburg", False),
            ("Administer IV fluid bolus of 2 L Normal Saline", False),
            ("Sit the patient upright at 90 degrees immediately, loosen tight bands, then check catheter/bladder", True),
            ("Turn off BP monitoring until morning", False),
        ],
    ),
    (
        "A patient taking metformin for type 2 diabetes is scheduled for an IV iodinated contrast CT scan today. What medication safety instruction prevents lactic acidosis?",
        "Iodinated contrast can temporarily impair renal clearance, causing metformin accumulation and fatal lactic acidosis. Hold metformin at/before the procedure and for 48 hours after until renal function (creatinine/eGFR) is confirmed stable.",
        [
            ("Double the metformin dose immediately before contrast", False),
            ("Crush metformin into the contrast dye", False),
            ("Stop insulin permanently instead of metformin", False),
            ("Withhold metformin for the scan and 48 hours afterward until kidney function is verified", True),
        ],
    ),
    (
        "A chemotherapy patient with an absolute neutrophil count (ANC) of 0.3 x 10^9/L develops a single temperature of 38.4 C. How should the nurse respond?",
        "Fever >=38.3 C (or >=38.0 C sustained for 1 hour) in severe neutropenia is febrile neutropenia—an oncologic emergency because overwhelming sepsis progresses silently without pus. Draw blood cultures promptly and start empiric broad-spectrum IV antibiotics immediately; avoid rectal temperatures.",
        [
            ("Treat as an emergency: obtain blood cultures and start empiric broad-spectrum IV antibiotics immediately", True),
            ("Give oral paracetamol and send home for 48 hours", False),
            ("Confirm fever using a rectal thermometer and soap enema", False),
            ("Place fresh potted soil flowers beside the pillow for morale", False),
        ],
    ),
    (
        "Which daily foot-care instruction is MOST essential for preventing neuropathic ulcers and amputations in a Ghanaian patient with diabetes?",
        "Sensory neuropathy hides burns and micro-trauma. Teach daily visual inspection (using a mirror for soles), testing bathwater with elbow/wrist (never feet), drying carefully between toes, trimming nails straight across, and wearing closed protective shoes.",
        [
            ("Soak feet nightly in very hot water for 30 minutes", False),
            ("Test bathwater with elbow/wrist, inspect feet daily, trim nails straight across, and wear closed shoes", True),
            ("Walk barefoot indoors to harden foot calluses", False),
            ("Trim deep curved corners aggressively with a razor blade", False),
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
            ("'I sit down before placing a tablet under my tongue.'", False),
            ("'I seek urgent care if pain does not ease after three tablets 5 minutes apart.'", False),
            ("'I transfer all my nitroglycerin tablets into a clear plastic weekly organizer on the sunny windowsill.'", True),
        ],
    ),
    (
        "A patient who underwent open cholecystectomy 18 hours ago has shallow breathing, temperature 38.0 C, diminished bibasal breath sounds, and avoids coughing due to incisional pain. What is the FIRST-line nursing intervention?",
        "Post-op fever within the first 24 hours is classically atelectasis from splinted shallow breathing ('Wind' in the 5 Ws). Splint the incision with a pillow, administer prescribed analgesia, coach deep breathing/incentive spirometry, and promote early ambulation.",
        [
            ("Provide adequate analgesia, teach splinted coughing/deep breathing exercises, and encourage early ambulation", True),
            ("Restrict all movement flat in bed for 5 days", False),
            ("Withhold pain medication to encourage faster breathing", False),
            ("Apply ice packs over the throat immediately", False),
        ],
    ),
])
