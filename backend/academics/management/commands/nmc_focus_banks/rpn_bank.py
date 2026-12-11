QUESTIONS = [
    (
        "A patient stabilized on lithium carbonate for bipolar disorder presents with coarse hand tremors, slurred speech, ataxia, vomiting, and diarrhoea after taking ibuprofen for knee pain. What is the nurse's PRIORITY action?",
        "NSAIDs like ibuprofen reduce renal lithium clearance, precipitating lithium toxicity (serum level >1.5 mEq/L). Holding the next lithium dose immediately, checking serum lithium and electrolytes, and hydrating the patient prevent seizures, coma, and renal failure.",
        [
            ("Give the scheduled lithium dose with milk to settle the stomach", False),
            ("Withhold lithium immediately, notify the prescriber, and obtain a stat serum lithium level", True),
            ("Add a thiazide diuretic to flush excess lithium rapidly", False),
            ("Place the patient on strict fluid restriction for 24 hours", False),
        ],
    ),
    (
        "Three days after starting haloperidol IM on an acute psychiatric ward, a patient develops lead-pipe muscle rigidity, fever of 40.1 C, fluctuating BP, tachycardia, and severe diaphoresis. Which life-threatening emergency must the nurse suspect?",
        "Lead-pipe rigidity, hyperpyrexia, autonomic instability, and altered mental status indicate Neuroleptic Malignant Syndrome (NMS), which carries high mortality if untreated. Immediately stop the antipsychotic, initiate rapid cooling and IV hydration, and escalate for emergency medical care (e.g., dantrolene or bromocriptine).",
        [
            ("Acute dystonia: double the haloperidol dose tonight", False),
            ("Mild flu: give oral paracetamol and reassess tomorrow morning", False),
            ("Neuroleptic Malignant Syndrome: stop haloperidol immediately and initiate emergency escalation", True),
            ("Akathisia: encourage brisk laps around the ward", False),
        ],
    ),
    (
        "Two hours after receiving fluphenazine decanoate, a young man presents with painful neck twisting (torticollis) and upward fixed rolling of both eyes (oculogyric crisis). Which drug should the nurse prepare FIRST?",
        "These sudden involuntary muscle spasms define acute dystonia, an early extrapyramidal side effect (EPS) of high-potency typical antipsychotics. Parenteral anticholinergic/antihistamine therapy (benztropine, diphenhydramine, or promethazine) relieves spasms within minutes.",
        [
            ("IM or IV benztropine (or diphenhydramine) immediately", True),
            ("Extra IM haloperidol 10 mg stat", False),
            ("Oral lithium carbonate 600 mg", False),
            ("IV flumazenil 0.5 mg", False),
        ],
    ),
    (
        "A patient treated with chlorpromazine for 6 years develops repetitive involuntary lip-smacking, chewing movements, and tongue protrusion. How should the nurse document this finding?",
        "Late-onset involuntary choreoathetoid movements of the tongue, jaw, and face indicate tardive dyskinesia—a potentially irreversible EPS caused by chronic dopamine receptor blockade. Prompt prescriber review helps transition toward lower-risk atypical therapy.",
        [
            ("Acute akathisia", False),
            ("Serotonin syndrome", False),
            ("Neuroleptic Malignant Syndrome", False),
            ("Tardive dyskinesia", True),
        ],
    ),
    (
        "A patient initiated on clozapine 5 weeks ago for treatment-resistant schizophrenia calls the clinic reporting a sudden sore throat, chills, and fever of 38.7 C. What is the nurse's FIRST directive?",
        "Clozapine carries a black-box risk of life-threatening agranulocytosis (severe neutropenia). Fever or sore throat requires immediate discontinuation pending an urgent Complete Blood Count (CBC/ANC) before any further dose is taken.",
        [
            ("Reassure the patient it is seasonal Harmattan catarrh and continue clozapine", False),
            ("Hold clozapine immediately and order an urgent stat CBC with absolute neutrophil count (ANC)", True),
            ("Double the evening clozapine dose to improve sleep", False),
            ("Give oral antibiotics without checking blood counts", False),
        ],
    ),
    (
        "A patient prescribed phenelzine (an MAOI) eats smoked salted fish, aged cheese, and fermented yeast beer at a family event, then develops a severe pounding occipital headache, neck stiffness, and BP 220/128 mmHg. What reaction has occurred?",
        "MAOIs block breakdown of dietary tyramine, causing massive norepinephrine release and lethal hypertensive crisis. Assess BP continuously, withhold further doses, and escalate immediately for IV vasodilator therapy (e.g., phentolamine or labetalol).",
        [
            ("Hypertensive crisis from MAOI-tyramine interaction", True),
            ("Mild orthostatic hypotension", False),
            ("Simple food poisoning requiring oral ORS only", False),
            ("Benign lithium tremor", False),
        ],
    ),
    (
        "A patient taking sertraline (SSRI) receives tramadol for postoperative pain and develops agitation, heavy sweating, fever, hyperreflexia, and inducible ankle clonus. Which condition is MOST likely?",
        "Combining serotonergic agents (SSRIs + tramadol, MAOIs, or St. John's wort) precipitates serotonin syndrome—distinguished from NMS by hyperreflexia and clonus rather than lead-pipe rigidity. Stop all serotonergic drugs immediately and provide supportive cooling and benzodiazepines.",
        [
            ("Acute dystonia", False),
            ("Extrapyramidal parkinsonism", False),
            ("Serotonin syndrome", True),
            ("Wernicke's encephalopathy", False),
        ],
    ),
    (
        "A chronic alcohol user admitted after a fracture becomes confused, tremulous, and diaphoretic 48 hours after their last drink. Before infusing 5% dextrose IV, which vitamin MUST the nurse administer FIRST?",
        "Administering dextrose without thiamine (Vitamin B1) depletes remaining thiamine stores and can precipitate acute Wernicke's encephalopathy (ataxia, confusion, ophthalmoplegia). Give IV/IM thiamine first and monitor withdrawal severity (CIWA) for benzodiazepine dosing.",
        [
            ("Vitamin K orally", False),
            ("Vitamin D intramuscularly", False),
            ("Vitamin C high-dose infusion", False),
            ("Thiamine (Vitamin B1) IV or IM before dextrose", True),
        ],
    ),
    (
        "Under Ghana's Mental Health Act, 2012 (Act 846), mechanical restraint or seclusion of an acutely aggressive psychiatric inpatient is legally permitted ONLY when:",
        "Act 846 protects the dignity and human rights of persons with mental disorder: restraint or seclusion is strictly a last resort to prevent imminent physical harm to self or others, authorized by a clinician, time-limited, documented, and closely monitored.",
        [
            ("Used as a routine punishment for refusing ward meals", False),
            ("Used strictly as a time-limited last resort to prevent imminent harm, authorized and continuously monitored", True),
            ("Applied indefinitely for several days without clinical review", False),
            ("Ordered informally by visitors whenever they feel nervous", False),
        ],
    ),
    (
        "Which independent body established under Ghana's Mental Health Act, 2012 (Act 846) reviews involuntary psychiatric admissions and investigates patient rights complaints?",
        "The Mental Health Review Tribunal provides independent judicial-style oversight of involuntary admissions, treatment appeals, and protection of civil liberties under Act 846.",
        [
            ("The Mental Health Review Tribunal", True),
            ("The National Food Buffer Stock Company", False),
            ("The Pharmacy Council Licensing Desk", False),
            ("The Hospital Security Panel", False),
        ],
    ),
    (
        "A depressed inpatient quietly gives away his watch, writes farewell letters to his siblings, and suddenly appears unusually calm after weeks of despair. What is the nurse's PRIORITY action?",
        "Sudden calm after deep depression paired with giving away valued possessions strongly signals finalized suicidal intent. Ask directly about suicide plans/means, place the patient on continuous 1:1 direct observation, and remove all ligature and sharp hazards immediately.",
        [
            ("Reduce observation checks assuming the depression has lifted", False),
            ("Change the subject to avoid planting suicidal ideas", False),
            ("Ask directly about suicidal plan/intent, initiate constant 1:1 observation, and remove hazards", True),
            ("Grant an unescorted weekend pass home immediately", False),
        ],
    ),
    (
        "A patient in acute mania sleeps only 2 hours nightly, paces loudly interrupting groups, and loses 3 kg in one week from refusing to sit for meals. Which dietary intervention is MOST appropriate?",
        "Hyperactive manic patients cannot sit through formal three-course meals and risk exhaustion and dehydration. Offering frequent, high-calorie, nutrient-dense finger foods and portable fluids meets metabolic needs while reducing frustration.",
        [
            ("Force the patient to sit silently for 45 minutes with a fork and knife", False),
            ("Offer frequent high-calorie portable finger foods and drinks between activities", True),
            ("Withhold snacks until the patient finishes formal dining meals", False),
            ("Serve caffeinated energy drinks to keep mood elevated", False),
        ],
    ),
    (
        "A newly admitted patient with schizophrenia whispers anxiously, 'The voices from the ceiling fan are telling me to hide under the bed.' What is the BEST therapeutic response?",
        "Validate the patient's real fear/emotion without confirming the hallucination as shared reality or arguing loudly. Offering calm presence and redirecting attention to grounding activities builds safety and trust.",
        [
            ("'I do not hear any voices from the fan, though I can see they are frightening you. I will stay with you.'", True),
            ("'Stop lying; nobody is talking from the ceiling fan.'", False),
            ("'Yes, let us unplug the ceiling fan right now before they attack.'", False),
            ("'Ignore it and go back to sleep alone in the dark.'", False),
        ],
    ),
    (
        "A patient firmly believes hospital nurses are poisoning the ward rice (persecutory delusion) and refuses to eat lunch. Which nursing approach promotes trust and nutrition?",
        "Never argue directly with a fixed false belief or validate it as true. Acknowledge the fear behind the refusal, avoid forcing confrontation, and offer sealed, pre-packaged foods or let family bring trusted covered meals if safe.",
        [
            ("Debate the chemistry of cooking loudly for 30 minutes", False),
            ("Agree that the kitchen cook looks suspicious", False),
            ("Withhold food permanently until the patient apologizes", False),
            ("Acknowledge the patient's fear without reinforcing the belief and offer sealed, unopened foods", True),
        ],
    ),
    (
        "A patient with catatonic schizophrenia remains completely mute, immobile, and keeps an arm suspended awkwardly for 10 minutes after the nurse lifts it (waxy flexibility). What is the nurse's physical care priority?",
        "Prolonged immobility in catatonia places the patient at severe risk of dehydration, malnutrition, pressure injuries, DVT, and urinary retention. Monitor vital signs, hydration, elimination, skin integrity, and reposition frequently while administering prescribed lorazepam.",
        [
            ("Force rapid treadmill exercise immediately", False),
            ("Protect airway/hydration, reposition regularly to prevent pressure injuries/DVT, and monitor elimination", True),
            ("Leave the limb elevated for 6 hours as a diagnostic test", False),
            ("Discharge home since the patient is quiet and cooperative", False),
        ],
    ),
    (
        "During an acute panic attack, a patient hyperventilates, clutches her chest, and shouts 'I am going to die right now!' What communication style is MOST effective?",
        "Severe panic narrows perception so complex explanations fail. Stay physically present, speak calmly using short simple sentences, guide slow deep breathing, and maintain a quiet low-stimulation space.",
        [
            ("Deliver a detailed lecture on autonomic sympathetic pathways", False),
            ("Tell the patient firmly to leave the room until calm", False),
            ("Stay with the patient, use short calm sentences, reduce stimuli, and coach slow breathing", True),
            ("Hold a tight plastic bag sealed completely over nose and mouth", False),
        ],
    ),
    (
        "Before a patient undergoes Electroconvulsive Therapy (ECT), which nursing safety checklist item is MANDATORY?",
        "General anaesthesia and muscle relaxants are given during ECT, risking aspiration and dental/injury trauma. Verify valid informed consent, NPO status (6–8 hrs), empty bladder, remove dentures/jewelry/hairpins, and prepare airway/oxygen recovery monitoring.",
        [
            ("Verify consent, NPO status, empty bladder, and remove dentures, jewelry, and metallic hairpins", True),
            ("Give a heavy fatty breakfast 30 minutes before anaesthesia", False),
            ("Administer IV insulin regardless of diabetic status", False),
            ("Tape down the patient's eyelids and leave dentures inside", False),
        ],
    ),
    (
        "An adolescent with severe anorexia nervosa (BMI 14 kg/m2) is restarted rapidly on high-calorie feeds and develops sudden hypophosphataemia, cardiac arrhythmias, and oedema. What dangerous complication is occurring?",
        "Refeeding syndrome occurs when abrupt carbohydrate reintroduction triggers insulin surges that drive phosphate, potassium, and magnesium intracellularly. Initiate calories gradually and monitor serum phosphate, potassium, magnesium, and cardiac rhythm closely.",
        [
            ("Serotonin syndrome", False),
            ("Akathisia", False),
            ("Refeeding syndrome", True),
            ("Alcohol hallucinosis", False),
        ],
    ),
    (
        "A patient with obsessive-compulsive disorder (OCD) spends 90 minutes repeatedly washing his hands until raw before breakfast. Initially, how should the nurse structure morning care?",
        "Forcing abrupt termination of compulsive rituals causes overwhelming panic. Allow sufficient scheduled time for the ritual early in treatment to contain anxiety, protect skin integrity, and gradually introduce cognitive-behavioral limit-setting (ERP).",
        [
            ("Lock all water taps immediately without explanation", False),
            ("Allow extra scheduled time initially while protecting skin and gradually setting agreed limits", True),
            ("Laugh playfully so the patient feels embarrassed to stop", False),
            ("Require 20 extra handwashes to extinguish the urge", False),
        ],
    ),
    (
        "A patient who intentionally swallowed 40 tablets of diazepam arrives drowsy with shallow breathing (RR 8/min). Which specific reversal agent may be ordered after airway support?",
        "Flumazenil is the competitive benzodiazepine receptor antagonist—used cautiously (never blindly in chronic benzodiazepine users or mixed TCA overdose due to seizure risk) alongside airway/bag-mask ventilation support.",
        [
            ("Naloxone", False),
            ("Protamine sulfate", False),
            ("Vitamin K", False),
            ("Flumazenil", True),
        ],
    ),
    (
        "A patient brought to casualty after heroin overdose has pinpoint pupils, unconsciousness, and respiratory rate of 5 breaths/min. What is the life-saving pharmacological intervention?",
        "Pinpoint pupils, coma, and severe respiratory depression define opioid toxicity. Immediately support airway/oxygenation (bag-valve-mask if needed) and administer IV/IM/intranasal naloxone—monitoring for recurrent sedation because naloxone wears off faster than many opioids.",
        [
            ("IV or IM naloxone alongside immediate airway and breathing support", True),
            ("IV dextrose 50% only", False),
            ("Oral activated charcoal forced through a straw", False),
            ("IM chlorpromazine 50 mg", False),
        ],
    ),
    (
        "A patient started on olanzapine (atypical antipsychotic) requires routine follow-up monitoring primarily for which major adverse effect?",
        "Second-generation (atypical) antipsychotics such as olanzapine and clozapine carry high risk of metabolic syndrome. Monitor baseline and serial weight/BMI, waist circumference, BP, fasting blood glucose/HbA1c, and fasting lipid profile.",
        [
            ("Rapid severe weight loss and hypoglycaemia", False),
            ("Metabolic syndrome (weight gain, hyperglycaemia, dyslipidaemia)", True),
            ("Orange discoloration of urine and tears", False),
            ("Immediate hypertensive crisis after eating ripe bananas", False),
        ],
    ),
    (
        "Which symptom pattern on mental status examination best reflects severe major depressive disorder with vegetative features?",
        "Early morning awakening, anhedonia, psychomotor retardation, profound fatigue, poor appetite/weight loss, and feelings of worthlessness define melancholic/vegetative depression and warrant suicide risk screening.",
        [
            ("Flight of ideas, grandiosity, and pressured speech", False),
            ("Sudden fluctuating clouding of consciousness over hours", False),
            ("Early morning awakening, anhedonia, psychomotor slowing, anorexia, and hopelessness", True),
            ("Fixed belief of being chosen as president despite zero evidence", False),
        ],
    ),
    (
        "After being reprimanded unfairly by a senior supervisor on the ward, a student nurse goes home and shouts angrily at her younger brother over a spilled cup of water. Which ego defense mechanism is demonstrated?",
        "Displacement redirects repressed anger or frustration from a threatening target (supervisor) onto a safer, less powerful substitute (younger brother).",
        [
            ("Sublimation", False),
            ("Reaction formation", False),
            ("Undoing", False),
            ("Displacement", True),
        ],
    ),
    (
        "One week after starting risperidone, a patient complains of unbearable inner restlessness, paces continuously, and cannot sit still during medication rounds. Which EPS is occurring, and what is a standard medical remedy?",
        "Akathisia (compelling subjective motor restlessness) mimics anxiety or worsening agitation and raises suicide risk if missed. Unlike dystonia, akathisia responds best to beta-blockers (e.g., propranolol), dose reduction, or switching antipsychotics.",
        [
            ("Akathisia: assess suicide risk, notify prescriber for dose reduction or propranolol", True),
            ("Waxy flexibility: keep patient standing still", False),
            ("Delirium tremens: give IV ethanol", False),
            ("Tardive dyskinesia: double the risperidone dose", False),
        ],
    ),
]
