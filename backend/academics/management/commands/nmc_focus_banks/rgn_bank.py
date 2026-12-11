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

QUESTIONS.extend([
    (
        "A head-injury patient opens his eyes only to painful pressure (E2), makes incomprehensible moaning sounds (V2), and withdraws his arm from pain (M4). What is his Glasgow Coma Scale (GCS) score and priority airway action?",
        "GCS = E2 + V2 + M4 = 8/15. A GCS of 8 or lower indicates severe brain injury with loss of protective airway reflexes ('GCS 8, intubate')—protect the cervical spine and prepare urgently for endotracheal intubation and airway support.",
        [
            ("GCS 10/15: observe hourly on a general ward", False),
            ("GCS 8/15: severe injury requiring urgent airway protection/intubation preparation", True),
            ("GCS 6/15: discharge home with oral paracetamol", False),
            ("GCS 12/15: place completely flat with no monitoring", False),
        ],
    ),
    (
        "A doctor prescribes 750 mg IV cefuroxime. The vial contains 1.5 g of cefuroxime reconstituted to a total volume of 15 mL. How many millilitres should the nurse draw up?",
        "Convert 1.5 g to 1,500 mg. Dose formula: (750 mg / 1,500 mg) x 15 mL = 0.5 x 15 mL = 7.5 mL.",
        [
            ("3.75 mL", False),
            ("15 mL", False),
            ("7.5 mL", True),
            ("5.0 mL", False),
        ],
    ),
    (
        "An arterial blood gas from a patient with severe sepsis shows pH 7.22, PaCO2 40 mmHg, and HCO3- 16 mmol/L. How is this acid-base disorder interpreted?",
        "Low pH (<7.35) denotes acidaemia. Because HCO3- is low (<22 mmol/L) while PaCO2 remains within normal range (35–45 mmHg), this is uncompensated metabolic acidosis—commonly driven by lactic acidosis, DKA, or kidney failure.",
        [
            ("Uncompensated metabolic acidosis", True),
            ("Uncompensated respiratory acidosis", False),
            ("Fully compensated metabolic alkalosis", False),
            ("Uncompensated respiratory alkalosis", False),
        ],
    ),
    (
        "During an ambulatory peritoneal dialysis exchange, the patient notices the drained effluent bag is suddenly cloudy and reports mild diffuse abdominal cramps. What is the nurse's FIRST priority?",
        "Cloudy peritoneal dialysate is the cardinal early sign of peritonitis—the most common serious complication of peritoneal dialysis. Obtain a sterile effluent sample for cell count/Gram stain/culture, notify the nephrologist immediately, and anticipate intraperitoneal antibiotics.",
        [
            ("Discard the cloudy bag immediately and tell the patient to ignore it", False),
            ("Warm the next dialysis bag in boiling water", False),
            ("Stop all future fluid exchanges permanently without medical review", False),
            ("Collect a sterile sample for culture, notify the nephrologist promptly, and prepare intraperitoneal antibiotics", True),
        ],
    ),
    (
        "Which bedside safety rule MUST be posted above the bed of a chronic kidney disease patient who has a mature arteriovenous (AV) fistula in the left forearm?",
        "Compression or venipuncture can thrombose or rupture the life-sustaining dialysis fistula. Never measure blood pressure, draw blood, or insert IV cannulas in the fistula arm; assess patency daily by feeling for a buzzing thrill and listening for a rushing bruit.",
        [
            ("Perform routine blood draws exclusively from the fistula vein", False),
            ("No BP cuffs, IV lines, or venipuncture on the left arm; check thrill and bruit daily", True),
            ("Wrap tight elastic bandages firmly around the fistula overnight", False),
            ("Sleep directly on the left arm to maintain compression", False),
        ],
    ),
    (
        "A nurse accidentally sustains a hollow-bore needle-stick injury from a patient with unknown HIV status. What is the CORRECT immediate sequence for Post-Exposure Prophylaxis (PEP)?",
        "Wash the puncture gently with soap and running water immediately—never squeeze harshly or scrub with bleach. Report at once to the IPC/PEP focal person for baseline testing and start antiretroviral PEP ideally within 1 to 2 hours (maximum 72 hours) for 28 days.",
        [
            ("Wash gently with soap and running water, report immediately, and initiate PEP within 72 hours (ideally <2 hrs)", True),
            ("Squeeze forcefully until pale, soak in pure bleach, and report next month", False),
            ("Wait 2 weeks for HIV symptoms before seeking medical review", False),
            ("Start PEP for only 3 days after washing with dry tissue", False),
        ],
    ),
    (
        "Two days after severe closed head trauma, a patient passes 8 litres of pale dilute urine daily (specific gravity 1.002) with intense thirst and serum sodium climbing to 156 mmol/L. Which condition fits best?",
        "Deficiency of antidiuretic hormone (ADH) after pituitary/brain trauma causes central Diabetes Insipidus—excessive dilute polyuria driving hypernatraemia and dehydration. Monitor hourly I/O, serum sodium, and daily weights while preparing desmopressin and careful hypotonic fluid replacement.",
        [
            ("Syndrome of Inappropriate ADH (SIADH)", False),
            ("Acute oliguric renal failure", False),
            ("Central Diabetes Insipidus", True),
            ("Type 2 diabetes mellitus exclusively", False),
        ],
    ),
    (
        "A patient with untreated Graves' disease admitted with pneumonia develops fever 39.8 C, HR 158 bpm, severe agitation, and profuse vomiting (thyroid storm). Which antipyretic is strictly AVOIDED?",
        "Aspirin (salicylates) displaces thyroid hormone (T4) from serum binding proteins, sharply spiking free circulating hormone and worsening fatal thyroid storm. Use paracetamol and physical cooling alongside beta-blockers and antithyroid therapy.",
        [
            ("Oral/IV paracetamol", False),
            ("Tepid sponging and cooling blankets", False),
            ("Prescribed propranolol", False),
            ("Aspirin (salicylates)", True),
        ],
    ),
    (
        "A patient taking high-dose oral prednisolone for 2 years abruptly stops her tablets and arrives confused, vomiting, BP 70/42 mmHg, with hyponatraemia, hyperkalaemia, and hypoglycaemia. What emergency is occurring?",
        "Sudden withdrawal of chronic steroids suppresses the HPA axis, causing acute adrenal (Addisonian) crisis. Immediate IV hydrocortisone, rapid isotonic 0.9% Normal Saline resuscitation, and IV dextrose correction prevent lethal cardiovascular collapse.",
        [
            ("Thyroid storm", False),
            ("Acute Addisonian (adrenal) crisis requiring IV hydrocortisone, Normal Saline, and dextrose", True),
            ("Cushing's syndrome from excess cortisol", False),
            ("Chronic stable hypothyroidism", False),
        ],
    ),
    (
        "A 62-year-old woman presents with sudden agonizing right eye pain, blurred vision with rainbow halos around lamps, nausea, a fixed mid-dilated pupil, and a rock-hard eyeball. What ophthalmic emergency is suspected?",
        "Acute angle-closure glaucoma rapidly causes irreversible optic nerve blindness within hours. Notify ophthalmology urgently to lower intraocular pressure (acetazolamide, timolol, pilocarpine); strictly avoid anticholinergic/mydriatic drops like atropine.",
        [
            ("Acute angle-closure glaucoma (avoid mydriatic drops and refer urgently)", True),
            ("Simple allergic conjunctivitis requiring warm tea bags", False),
            ("Mild dry-eye syndrome treated with atropine drops", False),
            ("Routine presbyopia reading blur", False),
        ],
    ),
    (
        "A patient reports a sudden painless dark 'curtain' descending across his left visual field preceded by bright flashes of light and dozens of new black floaters. What is the priority nursing action?",
        "Flashes, new floaters, and a painless curtain shadow are classic signs of acute retinal detachment. Protect visual rest, prevent straining/Valsalva, keep positioning as directed by the ophthalmologist, and escalate immediately for urgent surgical repair.",
        [
            ("Irrigate the eye forcefully with soapy water", False),
            ("Encourage vigorous eye rubbing and heavy lifting", False),
            ("Treat as suspected retinal detachment: avoid straining and expedite urgent ophthalmology care", True),
            ("Schedule a routine optometry check in 6 months", False),
        ],
    ),
    (
        "A teenager arrives 3 hours after intentionally swallowing 24 tablets of 500 mg paracetamol (12 g total). Which specific antidote prevents fulminant hepatic necrosis?",
        "N-acetylcysteine (NAC) restores hepatic glutathione reserves to neutralize the toxic paracetamol metabolite NAPQI—most effective when started within 8 hours of ingestion guided by timed serum paracetamol levels.",
        [
            ("Flumazenil", False),
            ("Naloxone", False),
            ("Protamine sulfate", False),
            ("N-acetylcysteine (NAC)", True),
        ],
    ),
    (
        "During an acute Sickle Cell vaso-occlusive pain crisis, which bedside measure is CONTRAINDICATED because it worsens sickling and severe pain?",
        "Cold compresses/ice packs induce local vasoconstriction, slowing capillary flow and triggering further red-cell sickling. Use warm compresses, aggressive hydration, scheduled adequate analgesia (avoiding pethidine/meperidine), and oxygen if hypoxic.",
        [
            ("Applying warm compresses to affected limbs", False),
            ("Applying ice packs directly over painful joints", True),
            ("Encouraging oral and IV hydration", False),
            ("Monitoring SpO2 and giving oxygen if hypoxic", False),
        ],
    ),
    (
        "An unvaccinated labourer with a deep rusty nail puncture wound develops severe jaw stiffness (trismus), arched back spasms (opisthotonus), and risus sardonicus. Which environmental measure helps prevent lethal laryngospasm?",
        "In tetanus, even slight noise, bright light, or sudden touch triggers exhausting generalized spasms and asphyxia. Nurse the patient in a quiet, dark, low-stimulation room with emergency airway/suction ready while giving TIG, metronidazole, muscle relaxants, and wound care.",
        [
            ("Bright flashing lights and loud frequent clapping checks", False),
            ("A dark, quiet, low-stimulation room with airway/suction ready at bedside", True),
            ("Daily icy shower baths to toughen muscles", False),
            ("Routine unassisted oral feeding during spasms", False),
        ],
    ),
    (
        "Near the end of a rapid 2-unit packed red cell transfusion, an elderly heart-failure patient develops worsening dyspnoea, BP 184/106 mmHg, jugular venous distension, and diffuse crackles. What reaction is occurring?",
        "Transfusion-Associated Circulatory Overload (TACO) presents with acute fluid overload and hypertension (unlike TRALI, which typically shows hypotension and non-cardiogenic oedema). Stop/pause the transfusion, sit upright, give high-flow O2, and prepare IV furosemide.",
        [
            ("Acute anaphylactic reaction", False),
            ("Delayed haemolytic reaction", False),
            ("Transfusion-Associated Circulatory Overload (TACO)", True),
            ("Cold-agglutinin disease", False),
        ],
    ),
    (
        "Ten days after starting cotrimoxazole, a patient develops fever, painful oral/genital ulcerations, red eyes, and blistering sheets of skin peeling off on gentle rubbing (positive Nikolsky sign). What is the FIRST priority?",
        "Stevens-Johnson Syndrome / Toxic Epidermal Necrolysis (SJS/TEN) is a life-threatening mucocutaneous drug reaction. Stop the suspected drug immediately and manage like a major burn—strict IPC, fluid/electrolyte replacement, sterile non-adherent dressings, analgesia, and ophthalmic protection.",
        [
            ("Rechallenge with a double dose of cotrimoxazole tomorrow", False),
            ("Pop blisters roughly with dry cotton swabs", False),
            ("Wrap tightly in adhesive plastic tape", False),
            ("Stop the offending drug immediately and initiate burn-style fluid, skin, eye, and IPC care", True),
        ],
    ),
    (
        "A 4-year-old boy arrives with abrupt high fever, muffled voice, drooling saliva, tripod sitting posture, and soft stridor (suspected acute epiglottitis). Which action is strictly FORBIDDEN?",
        "Inserting a tongue depressor, throat swab, or harsh oral exam can trigger instant total laryngospasm and fatal airway obstruction. Keep the child calm on the caregiver's lap, give blow-by oxygen if tolerated, and summon anaesthesia/ENT urgently for controlled intubation.",
        [
            ("Keeping the child calm upright in the caregiver's lap", False),
            ("Examining the throat vigorously with a wooden tongue depressor", True),
            ("Alerting anaesthesia/ENT immediately for controlled airway securing", False),
            ("Monitoring oxygen saturation continuously", False),
        ],
    ),
    (
        "A trapped room-fire survivor arrives awake with facial burns, singed nasal hairs, black soot in sputum, and a hoarse voice. What is the HIGHEST immediate priority?",
        "Facial burns, singed vibrissae, soot, and hoarseness signal inhalation thermal airway injury—rapid mucosal swelling can completely occlude the larynx within minutes. Prepare for early prophylactic endotracheal intubation and give 100% humidified oxygen.",
        [
            ("Prepare early prophylactic endotracheal intubation and administer 100% oxygen", True),
            ("Apply antibiotic cream over facial burns first and observe tomorrow", False),
            ("Give oral cold water to soothe the hoarse voice", False),
            ("Keep supine with zero oxygen until SpO2 hits 75%", False),
        ],
    ),
    (
        "Six hours after transurethral resection of the prostate (TURP), continuous bladder irrigation (CBI) stops draining, the outflow turns bright red with clots, and the patient complains of intense lower abdominal spasms. What should the nurse do?",
        "Clot obstruction causes painful bladder distension and stretches the prostatic capsule causing severe bleeding. Check tubing for kinks first, notify the surgeon, and perform gentle sterile manual irrigation per protocol—while watching for TUR syndrome (hyponatraemia, confusion).",
        [
            ("Turn the irrigation inflow wide open into the blocked bladder", False),
            ("Remove the three-way catheter independently immediately", False),
            ("Check for kinks, notify the surgeon, and prepare gentle sterile manual clot irrigation", True),
            ("Give heavy oral sedatives and leave untouched overnight", False),
        ],
    ),
    (
        "Following a high-level cervical spine injury (C5), a trauma patient has BP 76/44 mmHg, warm dry pink extremities, and heart rate 46 bpm. Which shock type explains these vital signs?",
        "Neurogenic shock destroys sympathetic vasoconstrictor and cardioaccelerator outflow, creating hypotension with WARM dry skin and paradoxical BRADYCARDIA—unlike hypovolaemic shock, which presents with cold clammy skin and tachycardia.",
        [
            ("Hypovolaemic haemorrhagic shock", False),
            ("Septic warm shock exclusively", False),
            ("Anaphylactic shock", False),
            ("Neurogenic shock (loss of sympathetic tone)", True),
        ],
    ),
    (
        "Using the adult Wallace Rule of Nines, what is the estimated Total Body Surface Area (TBSA) burned if a patient sustains partial-thickness burns to the entire anterior trunk, entire left arm, and anterior surface of the right leg?",
        "Anterior trunk = 18%; entire left arm = 9%; anterior right leg = 9%. Total TBSA = 18% + 9% + 9% = 36%.",
        [
            ("27%", False),
            ("36%", True),
            ("45%", False),
            ("18%", False),
        ],
    ),
    (
        "During a mass-casualty bus crash START triage, an unresponsive victim is NOT breathing initially; after a simple jaw-thrust airway manoeuvre, the patient begins breathing spontaneously at 16/min. Which triage tag colour applies?",
        "Under START triage, if an initially apnoeic casualty resumes breathing after repositioning the airway, tag RED (Immediate)—requiring life-saving intervention now. Only victims who remain apnoeic after airway opening are tagged BLACK (Expectant/Deceased).",
        [
            ("RED (Immediate priority)", True),
            ("BLACK (Deceased/Expectant)", False),
            ("GREEN (Walking wounded/Minor)", False),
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
            ("Administer appropriate IV antivenom immediately with resuscitation and anaphylaxis readiness", True),
        ],
    ),
    (
        "Which positioning and instruction best prepare a patient safely for a bedside diagnostic thoracentesis?",
        "Sitting upright leaning forward over a pillow on a bedside table spreads posterior intercostal spaces cleanly for needle access. Instruct the patient NOT to move, cough, or breathe deeply suddenly during insertion to minimize pneumothorax or lung laceration.",
        [
            ("Flat supine with knees locked straight while coughing deeply", False),
            ("Prone face-down over the foot of the bed", False),
            ("Sitting upright leaning forward over a padded bedside table; stay still and avoid coughing", True),
            ("Side-lying on the affected side holding breath for 3 minutes", False),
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
            ('Take levodopa strictly with thick milk and roasted beef', False),
            ('Space levodopa 30–60 minutes away from heavy high-protein meals to improve absorption', True),
            ('Stop levodopa permanently whenever mild tremor recurs', False),
            ('Substitute metoclopramide to speed levodopa uptake', False),
        ],
    ),
    (
        'A hospitalized smoker with small-cell lung carcinoma presents with mild confusion, serum sodium 120 mmol/L, concentrated urine (high osmolality), and NO peripheral oedema or dehydration. Which management priority fits Syndrome of Inappropriate ADH (SIADH)?',
        'Excess ADH causes water retention and dilutional hyponatraemia with concentrated urine. Core management centers on strict fluid restriction (e.g., 800–1,000 mL/day), careful sodium monitoring (never raising Na+ >8–10 mmol/L in 24 hrs), seizure precautions, and treating the underlying tumour or trigger.',
        [
            ('Enforce fluid restriction, monitor serum Na+ closely, and maintain seizure precautions', True),
            ('Infuse 4 litres of plain 5% dextrose rapidly', False),
            ('Administer high-dose desmopressin nasal spray', False),
            ('Encourage unlimited drinking water at bedside', False),
        ],
    ),
    (
        'Six hours after a closed tibial shaft fracture is immobilized in a plaster cast, the patient develops agonizing pain uncontrolled by morphine and severe sharp pain when the nurse passively stretches his toes. What is the FIRST priority?',
        'Pain out of proportion to injury and pain on passive stretch are the earliest hallmark signs of acute compartment syndrome—loss of pulses and pallor appear LATE after irreversible necrosis! Immediately notify the surgeon to split/bivalve the cast and all padding down to skin, keep the limb at HEART level (not elevated high), and prepare for emergency fasciotomy.',
        [
            ('Elevate the casted leg tightly above shoulder level and give sleeping pills', False),
            ('Wait until distal pulses disappear before calling the surgeon', False),
            ('Alert the surgeon immediately to bivalve the cast down to skin, keep limb at heart level, and prepare for fasciotomy', True),
            ('Wrap extra tight elastic crepe bandages around the cast', False),
        ],
    ),
    (
        'Forty-eight hours after sustaining a mid-shaft femur fracture in a road crash, a previously alert young man becomes acutely confused, hypoxic (SpO2 84%), tachycardic, and develops fine petechial spots across his chest and axillae. Which complication is occurring?',
        'The classic triad of hypoxaemia, neurological confusion, and upper-body petechial rash 24 to 72 hours after long-bone fracture identifies Fat Embolism Syndrome (FES). Administer high-flow oxygen, support haemodynamics/ventilation, notify the team urgently, and stabilize the fracture early.',
        [
            ('Simple dehydration from fasting', False),
            ('Late-stage anaphylaxis to plaster of Paris', False),
            ('Acute osteomyelitis', False),
            ('Fat Embolism Syndrome requiring high-flow oxygen, supportive ventilation, and urgent escalation', True),
        ],
    ),
    (
        'A patient with suspected pheochromocytoma (catecholamine-secreting adrenal tumour) awaits surgical resection with BP spikes of 230/130 mmHg. Why MUST alpha-adrenergic blockade precede beta-blockade during preoperative preparation?',
        'Starting a beta-blocker alone blocks vasodilatory beta-2 receptors while leaving alpha-1 vasoconstriction completely unopposed, triggering lethal hypertensive crisis and pulmonary oedema. Establish alpha-blockade (e.g., phenoxybenzamine/doxazosin) FIRST, and NEVER deeply palpate the abdomen.',
        [
            ('Beta-blockers cause severe kidney failure without alpha-blockers', False),
            ('Unopposed alpha-1 vasoconstriction after beta-blockade triggers catastrophic hypertensive crisis', True),
            ('Alpha-blockers permanently dissolve adrenal tumours without surgery', False),
            ('Deep abdominal palpation is needed first to burst the tumour', False),
        ],
    ),
    (
        'A heart-failure patient taking oral digoxin and furosemide complains of nausea, blurred vision with yellow-green halos around light bulbs, and a pulse of 46 bpm. Which electrolyte imbalance most strongly precipitates this toxicity?',
        'Hypokalaemia (commonly driven by loop/thiazide diuretics like furosemide) allows digoxin to bind more avidly to myocardial Na+/K+-ATPase pumps, precipitating lethal digoxin toxicity and arrhythmias even at normal serum digoxin levels. Hold digoxin, check K+, Mg2+, renal function, and digoxin level immediately.',
        [
            ('Hypokalaemia (low serum potassium)', True),
            ('Hypercalcaemia exclusively', False),
            ('Mild hyponatraemia alone', False),
            ('High serum Vitamin B12', False),
        ],
    ),
    (
        "Three months after starting lisinopril (ACE inhibitor) for hypertension, a Ghanaian patient wakes up with rapidly swelling lips, tongue, and a hoarse voice. What is the nurse's IMMEDIATE action?",
        'ACE-inhibitor angioedema (bradykinin-mediated) can obstruct the airway rapidly and does NOT respond reliably to standard antihistamines alone. Secure the airway urgently (call resuscitation/ENT), give oxygen, stop lisinopril permanently, and document ACE-inhibitor allergy clearly.',
        [
            ('Give an extra lisinopril tablet with warm tea', False),
            ('Reassure that lip swelling settles normally over 2 weeks', False),
            ('Treat as an acute airway emergency, stop lisinopril permanently, and escalate immediately', True),
            ('Discharge home with oral paracetamol only', False),
        ],
    ),
    (
        'When teaching an adult suspecting Pulmonary TB how to collect a valid morning sputum sample for GeneXpert/AFB microscopy in a Ghanaian clinic, which instruction produces the highest diagnostic yield?',
        'Deep bronchial secretions coughed up FIRST thing in the morning before breakfast (rinsing mouth briefly with plain water only—no mouthwash) yield far more bacilli than watery saliva. Collect outdoors or in a well-ventilated sputum booth away from crowds.',
        [
            ('Spit thin clear saliva after gargling strong antiseptic mouthwash', False),
            ('Collect directly inside a crowded closed waiting bay', False),
            ('Wait until late evening after drinking heavy soup', False),
            ('Cough deeply from the lungs first thing in the morning into a sterile container outdoors or in a ventilated booth', True),
        ],
    ),
    (
        'A Ghanaian male student with known Glucose-6-Phosphate Dehydrogenase (G6PD) deficiency develops sudden jaundice, dark cola-coloured urine, pallor, and low haemoglobin 3 days after taking an antimalarial course containing primaquine. What mechanism caused this crisis?',
        'G6PD protects red blood cells from oxidative stress. Oxidant triggers (primaquine, dapsone, high-dose cotrimoxazole/sulfonamides, fava beans, naphthalene mothballs) induce rapid intravascular haemolysis—stop the offending agent immediately, hydrate aggressively to protect kidneys, and monitor Hb for transfusion.',
        [
            ('Acute intravascular haemolysis triggered by oxidative drug stress', True),
            ('Vitamin K deficiency bleeding', False),
            ('Normal benign rifampicin urine staining', False),
            ('Severe iron overload toxicity', False),
        ],
    ),
    (
        'Two weeks after an untreated Group A beta-haemolytic streptococcal sore throat, a 9-year-old child presents with fever, migratory swollen painful knees and elbows, and a new soft systolic heart murmur. Which condition must be recognized early?',
        'Acute Rheumatic Fever follows untreated strep throat via autoimmune cross-reactivity affecting heart valves, joints, brain (Sydenham chorea), and skin (Jones criteria). Prompt eradication with penicillin, anti-inflammatory care, and long-term secondary benzathine penicillin prophylaxis prevent chronic rheumatic heart disease.',
        [
            ('Acute bacterial meningitis', False),
            ('Acute Rheumatic Fever (secondary prevention prevents permanent valve damage)', True),
            ('Juvenile Type 1 diabetes', False),
            ('Acute sickle-cell stroke', False),
        ],
    ),
    (
        'Ten days after recovering from impetigo skin sores, a 7-year-old boy presents with puffy eyelids (periorbital oedema), tea/cola-coloured urine, mild hypertension (134/88 mmHg), and low urine output. Which renal condition fits best?',
        'Acute Post-Streptococcal Glomerulonephritis (PSGN) reflects immune-complex trapping inside glomeruli causing haematuria, oliguria, fluid retention, and hypertension. Monitor daily weight, strict I/O, BP, sodium/fluid limits, and renal function—most children recover fully with supportive care.',
        [
            ('Uncomplicated urinary tract cystitis', False),
            ('Nephrotic syndrome with zero haematuria', False),
            ('Acute Post-Streptococcal Glomerulonephritis (PSGN)', True),
            ('Simple renal stone colic', False),
        ],
    ),
    (
        'Which hallmark laboratory and clinical triad specifically characterizes Nephrotic Syndrome in contrast to acute nephritic syndrome?',
        'Glomerular basement-membrane leakiness in nephrotic syndrome causes massive proteinuria (>3.5 g/day in adults), severe hypoalbuminaemia, hyperlipidaemia, and dramatic generalized oedema (anasarca)—prioritize daily weights, skin integrity, IPC against infection, sodium restriction, and prescribed steroids/ACEi.',
        [
            ('Pure mild haematuria with normal serum albumin', False),
            ('Markedly elevated serum albumin and dehydration', False),
            ('Complete absence of oedema with hypercalcaemia', False),
            ('Massive proteinuria, hypoalbuminaemia, hyperlipidaemia, and severe generalized oedema', True),
        ],
    ),
    (
        "A 4-week-old firstborn boy develops forceful projectile non-bilious vomiting right after every feed, stays ravenously hungry afterward, and has a small firm 'olive-shaped' mass palpable in the right upper quadrant. What acid-base abnormality is expected?",
        'Hypertrophic pyloric stenosis blocks gastric outlet emptying without reaching bile ducts—losing copious gastric HCl and chloride causes hypochloraemic, hypokalaemic metabolic alkalosis. Correct fluids/electrolytes BEFORE surgical pyloromyotomy.',
        [
            ('Hypochloraemic, hypokalaemic metabolic alkalosis', True),
            ('Hyperchloraemic metabolic acidosis', False),
            ('Acute respiratory acidosis', False),
            ('Severe hyperkalaemic renal failure', False),
        ],
    ),
    (
        "A 9-month-old infant suddenly pulls both knees tightly to the abdomen screaming in intermittent colicky waves, vomits, has a tender 'sausage-shaped' abdominal mass, and passes red mucoid 'currant-jelly' stool. What condition requires urgent surgical review?",
        'Intussusception occurs when a proximal bowel segment telescopes into a distal segment, cutting off blood supply (venous congestion produces classic currant-jelly stool). Keep NPO, establish IV access/NG decompression, and expedite pneumatic/hydrostatic enema reduction or surgery.',
        [
            ('Simple infantile colic needing gripe water', False),
            ('Intussusception requiring urgent decompression/reduction or surgical care', True),
            ('Uncomplicated lactose intolerance', False),
            ('Normal teething diarrhoea', False),
        ],
    ),
    (
        "While bathing a healthy-looking 3-year-old girl, a nurse discovers a smooth firm unilateral abdominal mass on the left flank (suspected Wilms' tumour / nephroblastoma). What critical bedside precaution MUST be placed immediately?",
        "Avoid ALL unnecessary abdominal palpation! Mechanical pressure can rupture the fragile tumour capsule, seeding malignant cells into the peritoneal cavity and causing dangerous intra-abdominal bleeding. Post a 'DO NOT PALPATE ABDOMEN' sign above the bed and alert paediatrics urgently.",
        [
            ('Have every student examine the mass deeply twice per shift', False),
            ('Massage gently with warm oil to shrink the swelling', False),
            ("Post a 'Do Not Palpate Abdomen' sign immediately to prevent tumour rupture and peritoneal seeding", True),
            ('Administer forceful warm-water enemas immediately', False),
        ],
    ),
    (
        'A patient admitted with suspected meningococcal meningitis (fever, stiff neck, petechial rash) begins IV ceftriaxone right away. How long must DROPLET precautions be maintained after effective antibiotic therapy starts?',
        'Droplet transmission risk for Neisseria meningitidis persists until the patient completes 24 hours of effective antimicrobial therapy. Maintain surgical mask/eye protection within 1–2 metres and trace close contacts for chemoprophylaxis (e.g., ciprofloxacin or rifampicin).',
        [
            ('No isolation is needed once paracetamol is given', False),
            ('Permanent lifelong airborne isolation', False),
            ('Only 30 minutes after the first oral tablet', False),
            ('Until 24 hours after initiation of effective antibiotic therapy', True),
        ],
    ),
    (
        "A patient's generalized tonic-clonic seizure continues uninterrupted past 5 minutes (status epilepticus). After securing airway/oxygen, which medication class is FIRST-line AND what bedside capillary test must never be missed?",
        'Seizures lasting >=5 minutes risk irreversible neuronal injury and hypoxia. Give first-line IV/IM/buccal/rectal benzodiazepine (lorazepam or diazepam) immediately AND check capillary blood glucose right away—hypoglycaemia causes refractory seizures reversible immediately with dextrose!',
        [
            ('First-line benzodiazepine (diazepam/lorazepam) plus immediate bedside blood glucose check', True),
            ('Oral phenytoin tablets crushed in cold water', False),
            ('Waiting 20 minutes to confirm seizure naturally stops', False),
            ('IV insulin push before checking glucose', False),
        ],
    ),
    (
        'A patient with acute pericarditis reports sharp substernal chest pain worsened sharply when lying flat or taking a deep breath, and RELIEVED by sitting upright leaning forward. Which classic auscultation finding supports this diagnosis?',
        'Inflamed pericardial layers rubbing together produce a high-pitched scratchy leathery pericardial friction rub (often best heard at the left sternal border leaning forward at end-expiration). Treat pain/inflammation with NSAIDs and colchicine, while watching closely for cardiac tamponade.',
        [
            ('Wheezing heard exclusively in the ankles', False),
            ('Scratchy, leathery pericardial friction rub', True),
            ('Muffled absent bowel sounds', False),
            ('High-pitched systolic carotid bruit only', False),
        ],
    ),
    (
        'A hospitalized patient with severe chronic COPD exacerbation is drowsy with SpO2 83% on room air. What target oxygen saturation range prevents worsening hypercapnic respiratory failure?',
        'Excessive high-flow uncontrolled oxygen in chronic CO2 retainers worsens V/Q mismatch and blunts hypoxic respiratory drive, precipitating dangerous CO2 narcosis. Titrate controlled oxygen (e.g., Venturi mask) to target SpO2 88% to 92%, checking serial ABGs.',
        [
            ('100% strictly via non-rebreather mask for all COPD patients', False),
            ('70% to 75% to induce sleep', False),
            ('88% to 92% using controlled oxygen titration with ABG monitoring', True),
            ('Withhold all oxygen permanently even at SpO2 65%', False),
        ],
    ),
    (
        'After a blunt chest road crash, a casualty exhibits severe dyspnoea, BP 72/44 mmHg, distended neck veins, absent breath sounds on the RIGHT chest, and the trachea visibly deviated to the LEFT. What immediate life-saving procedure is required BEFORE sending for chest X-ray?',
        'Tension pneumothorax traps pressurized air collapsing the lung and kinking great veins, killing rapidly—NEVER delay for X-ray! Perform immediate needle thoracostomy (decompression) on the affected right side (2nd ICS midclavicular or 4th–5th ICS anterior axillary line), followed promptly by underwater-seal chest tube insertion.',
        [
            ('Send to radiology waiting bay for a routine upright X-ray first', False),
            ('Give high-dose IV fluid boluses with zero chest intervention', False),
            ('Start CPR only after intubation finishes', False),
            ('Immediate needle decompression on the right chest followed by chest tube insertion (do not delay for X-ray)', True),
        ],
    ),
    (
        "A patient with longstanding epigastric ulcer pain develops abrupt agonizing generalized abdominal pain, a silent 'board-like' rigid abdomen, and HR 128 bpm. Upright chest X-ray shows free air under the diaphragm. What happened?",
        'Pneumoperitoneum plus rigid board-like peritonitis signifies a perforated peptic ulcer leaking gastric acid/contents into the peritoneal cavity. Maintain strict NPO, insert NG tube, administer aggressive IV crystalloids and broad-spectrum IV antibiotics, and expedite emergency surgery.',
        [
            ('Perforated peptic ulcer requiring NPO, NG tube, IV fluids/antibiotics, and urgent surgery', True),
            ('Benign constipation resolved by high-fibre cereals', False),
            ('Simple urinary tract infection', False),
            ('Mild indigestion treated with oral antacid tablets alone', False),
        ],
    ),
    (
        'Forty-eight hours after fresh surgical tracheostomy formation, the patient coughs violently and completely dislodges the tracheostomy tube out onto the bedsheets. What is the safest IMMEDIATE response?',
        'Within the first 5 to 7 days, the fresh stoma tract is immature and easily collapses or forms a false passage if blindly jammed. Call emergency airway/anaesthesia help IMMEDIATELY, provide oxygen via face mask AND over the stoma/bag-valve-mask as needed, keep the patient calm—avoid blind forceful reinsertion.',
        [
            ('Jam the dirty dislodged tube blindly deep into the neck', False),
            ('Call emergency airway help immediately, give oxygen via mask/stoma, and avoid blind forceful insertion into an immature tract', True),
            ('Close the fresh neck hole tightly with thick waterproof tape', False),
            ('Leave the bedside calmly to collect coffee first', False),
        ],
    ),
    (
        'A cirrhotic patient begins vomiting large volumes of bright-red blood from ruptured oesophageal varices. Alongside rapid large-bore IV access and airway protection, which IV medication lowers portal venous pressure?',
        'Terlipressin or octreotide (somatostatin analogue) induces splanchnic vasoconstriction, rapidly lowering portal venous pressure and slowing acute variceal haemorrhage while preparing urgent endoscopic band ligation plus prophylactic IV antibiotics (e.g., ceftriaxone).',
        [
            ('Oral aspirin 300 mg chewed', False),
            ('IV heparin bolus infusion', False),
            ('IV octreotide or terlipressin (alongside resuscitation, antibiotics, and urgent endoscopy)', True),
            ('Subcutaneous adrenaline into the abdomen', False),
        ],
    ),
    (
        "A surgeon asks the staff nurse to explain the surgical risks, alternatives, and complications of a complex bowel resection and obtain the patient's informed consent signature. What is the nurse's proper legal role?",
        'The clinician PERFORMING the procedure (surgeon/physician) holds the legal duty to explain diagnosis, procedure, material risks, benefits, and alternatives so consent is truly informed. The nurse acts as witness to verify identity/voluntary signature and alerts the surgeon if the patient still has unanswered questions.',
        [
            ('Explain surgical complication rates solo so the surgeon saves time', False),
            ('Sign on behalf of a nervous conscious adult patient', False),
            ('Proceed with pre-op sedation before consent is discussed', False),
            ('Ensure the performing surgeon explains the procedure/risks; witness the voluntary signature and escalate unanswered questions', True),
        ],
    ),
    (
        'In a nursing research study testing whether structured discharge teaching cuts 30-day readmissions, researchers obtain p = 0.03 (alpha = 0.05) and reject the null hypothesis. If in truth the teaching had ZERO effect, which statistical error occurred?',
        'Rejecting a TRUE null hypothesis (claiming a real difference exists when none truly exists—a false positive) is a Type I error (probability bounded by alpha, e.g., 0.05). Failing to reject a FALSE null hypothesis (false negative) is a Type II error (beta).',
        [
            ('Type I error (alpha / false positive)', True),
            ('Type II error (beta / false negative)', False),
            ('Selection bias', False),
            ('Zero statistical error', False),
        ],
    ),
])
