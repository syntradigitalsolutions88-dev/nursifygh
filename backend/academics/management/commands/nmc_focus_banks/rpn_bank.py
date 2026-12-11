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

QUESTIONS.extend([
    (
        "An elderly inpatient on the Medical Ward suddenly becomes disoriented to time and place over 12 hours, fluctuates between agitation and drowsiness, and picks at imaginary insects after a urinary tract infection. How does this differ from dementia?",
        "Delirium has an acute onset over hours to days with fluctuating consciousness and inattention driven by a reversible medical cause (infection, hypoxia, electrolyte imbalance). Dementia develops gradually over months to years with preserved alertness early on.",
        [
            ("Dementia: begin permanent custodial care without checking labs", False),
            ("Delirium: evaluate and treat the underlying acute medical trigger while ensuring safety", True),
            ("Chronic schizophrenia: administer long-acting depot haloperidol stat", False),
            ("Normal aging: sedate nightly with high-dose anticholinergics", False),
        ],
    ),
    (
        "Seventy-two hours after his last heavy drinking episode, a hospitalized man develops visual hallucinations, severe agitation, coarse tremors, fever 38.8 C, HR 132 bpm, and BP 180/108 mmHg. What emergency is occurring?",
        "Delirium tremens (DTs) is the most severe, potentially fatal alcohol withdrawal stage, peaking 48 to 96 hours after the last drink. Prompt symptom-triggered benzodiazepines, IV fluids, thiamine, and continuous vital-sign monitoring prevent seizures and cardiovascular collapse.",
        [
            ("Delirium tremens requiring urgent benzodiazepine titration, thiamine, and close monitoring", True),
            ("Simple mild hangover resolved with strong coffee", False),
            ("Clozapine agranulocytosis", False),
            ("Uncomplicated caffeine withdrawal", False),
        ],
    ),
    (
        "A patient brought to casualty after swallowing 30 tablets of amitriptyline (tricyclic antidepressant) develops dry flushed skin, dilated pupils, seizures, and a widening QRS complex on the ECG monitor. Which life-threatening toxicity drives the priority care?",
        "TCA overdose causes lethal sodium-channel blockade leading to wide-QRS ventricular arrhythmias, hypotension, and seizures. Secure the airway, place continuous cardiac monitoring, and prepare IV sodium bicarbonate to narrow the QRS complex and protect the myocardium.",
        [
            ("Give oral flumazenil to reverse the antidepressant", False),
            ("Induce vomiting immediately with salt water", False),
            ("Monitor ECG continuously, support airway, and prepare IV sodium bicarbonate for QRS widening", True),
            ("Administer IM haloperidol to prevent agitation", False),
        ],
    ),
    (
        "A bipolar patient on maintenance lithium asks what blood range keeps the medication effective and safe without causing toxicity. Which target range is correct?",
        "Lithium has a narrow therapeutic window: maintenance therapy generally targets 0.6 to 1.2 mEq/L, and toxicity typically emerges above 1.5 mEq/L (life-threatening above 2.0 mEq/L). Advise steady salt and fluid intake, especially during sweating or gastroenteritis.",
        [
            ("2.5 to 4.0 mEq/L", False),
            ("0.05 to 0.2 mEq/L", False),
            ("1.8 to 2.5 mEq/L", False),
            ("0.6 to 1.2 mEq/L", True),
        ],
    ),
    (
        "A 20-year-old woman of childbearing age starts sodium valproate for bipolar disorder. Which crucial safety warning should the psychiatric nurse verify and reinforce with the prescriber?",
        "Sodium valproate carries a high teratogenic risk for neural tube defects (spina bifida) and neurodevelopmental delay, plus hepatotoxicity and pancreatitis. Ensure effective contraception counseling, baseline liver/platelet checks, and discuss safer alternatives when pregnancy is possible.",
        [
            ("It is strongly teratogenic (neural tube defects) and requires strict reproductive counseling and LFT monitoring", True),
            ("It prevents pregnancy completely without contraception", False),
            ("It turns urine orange safely with zero liver risk", False),
            ("It should be stopped abruptly overnight if dizziness occurs", False),
        ],
    ),
    (
        "During assessment of a patient with chronic schizophrenia, the nurse documents poverty of speech (alogia), loss of motivation (avolition), social withdrawal, and flat emotional expression. How are these symptoms categorized?",
        "Negative symptoms represent the absence or loss of normal emotional, social, and motivational functioning, distinguishing them from positive symptoms (hallucinations, delusions, disorganized speech).",
        [
            ("Positive psychotic symptoms", False),
            ("Negative symptoms of schizophrenia", True),
            ("Manic grandiosity features", False),
            ("Extrapyramidal dystonic reactions", False),
        ],
    ),
    (
        "Which clinical feature specifically distinguishes Bipolar I disorder from Bipolar II disorder?",
        "Bipolar I requires at least one lifetime full manic episode (lasting >=7 days, or any duration if hospitalization is needed, or showing psychosis/severe impairment). Bipolar II features hypomanic episodes (>=4 days without marked impairment or hospitalization) paired with at least one major depressive episode.",
        [
            ("Presence of at least one full manic episode (severe impairment, psychosis, or hospitalization) in Bipolar I", True),
            ("Total absence of depressive episodes in Bipolar II", False),
            ("Hallucinations lasting only 10 minutes", False),
            ("Occurrence exclusively in adults above age 65", False),
        ],
    ),
    (
        "Under Ghana's Mental Health Act, 2012 (Act 846), what is the primary mandate of Visiting Committees inspecting psychiatric facilities and prayer camps?",
        "Act 846 establishes independent Visiting Committees to inspect living conditions, treatment standards, and human-rights safeguards—ensuring humane, non-abusive care (no chaining or starvation) and relaying patient grievances.",
        [
            ("Collecting unpaid hospital consultation fees", False),
            ("Prescribing antipsychotic injections independently", False),
            ("Inspecting facilities to protect patient dignity, living conditions, and human rights", True),
            ("Approving permanent indefinite detention without review", False),
        ],
    ),
    (
        "A patient brought in by police under emergency provisions of Ghana's Mental Health Act, 2012 (Act 846) has the legal right to receive:",
        "Act 846 guarantees humane treatment in the least restrictive setting, protection from torture or chaining, clear explanation of rights, access to complaints/tribunal review, and privacy consistent with safety.",
        [
            ("Indefinite shackling until family pays fees", False),
            ("Public disclosure of their diagnosis to employers", False),
            ("Automatic loss of every civil right permanently", False),
            ("Humane, non-discriminatory care in the least restrictive environment with timely review of detention", True),
        ],
    ),
    (
        "A road-crash survivor experiences vivid daytime flashbacks 3 months after the event, screams at car horns, avoids travelling past the highway, and sleeps poorly with hypervigilance. Which nursing intervention helps most during an active flashback?",
        "These core intrusion, avoidance, and hyperarousal symptoms indicate PTSD. During a flashback, avoid sudden touching; speak calmly, orient the patient to the present safe environment, and use sensory grounding techniques (e.g., 5-4-3-2-1 or feet firmly on the floor).",
        [
            ("Force the patient to ride immediately past the crash site", False),
            ("Guide sensory grounding techniques and calmly orient the patient to present safety", True),
            ("Grab the patient tightly from behind without warning", False),
            ("Tell the patient to forget the accident permanently", False),
        ],
    ),
    (
        "A student terrified of riding elevators begins gradual therapy pairing deep muscle relaxation first with looking at an elevator photo, then standing in the lobby, then riding one floor. What behavioral therapy is used?",
        "Systematic desensitization uses graduated exposure combined with relaxation training (reciprocal inhibition) to extinguish conditioned phobic anxiety step by step—unlike flooding, which exposes intensely all at once.",
        [
            ("Aversion therapy", False),
            ("Flooding", False),
            ("Systematic desensitization", True),
            ("Electroconvulsive therapy", False),
        ],
    ),
    (
        "A normal-weight female university student presents with swollen parotid glands, dental enamel erosion, calluses over the knuckles (Russell's sign), and serum potassium of 2.7 mmol/L. Which condition do these signs suggest?",
        "Self-induced vomiting in bulimia nervosa exposes teeth to gastric acid, enlarges parotids, scars the knuckles against incisors, and causes dangerous hypokalaemia and metabolic alkalosis risking fatal cardiac arrhythmias.",
        [
            ("Bulimia nervosa with purging-induced hypokalaemia", True),
            ("Classic anorexia nervosa exclusively", False),
            ("Iron overload haemochromatosis", False),
            ("Tardive dyskinesia", False),
        ],
    ),
    (
        "During the termination phase of a structured therapeutic nurse-patient relationship (Peplau's model), a patient who had improved suddenly reports old anxious symptoms returning and says she feels abandoned. How should the nurse respond?",
        "Mild regression and renewed anxiety are common separation responses during termination. Validate feelings openly, review progress achieved together, reinforce coping strategies and community follow-up links, and maintain the planned ending boundary.",
        [
            ("Extend daily personal meetings indefinitely with your private mobile number", False),
            ("Leave the ward silently on the final day without saying goodbye", False),
            ("Validate the feeling, review progress/coping tools, and confirm follow-up support while keeping the boundary", True),
            ("Diagnose complete treatment failure and restart admission", False),
        ],
    ),
    (
        "A nurse notices herself becoming unusually protective and impatient toward a young inpatient solely because he reminds her of her stubborn younger brother. What psychological phenomenon is occurring?",
        "Countertransference occurs when the nurse unconsciously projects personal feelings from past relationships onto the patient. Transference flows the opposite direction (patient onto nurse). Self-awareness and clinical supervision prevent boundary violations.",
        [
            ("Transference", False),
            ("Countertransference", True),
            ("Sublimation", False),
            ("Reaction formation", False),
        ],
    ),
    (
        "An angry visitor begins shouting and clenching his fists in the psychiatric clinic hallway while standing close to the reception desk. Which verbal de-escalation stance is SAFEST?",
        "Maintain a safe buffer distance (at least two arm's lengths), keep an unobstructed exit behind you, stay calm with a low steady voice, show open relaxed hands, avoid cornering or lecturing, and validate frustration while setting clear safety limits.",
        [
            ("Stand nose-to-nose pointing a finger to assert dominance", False),
            ("Corner the visitor inside a locked supply closet", False),
            ("Turn your back completely and lock the exit behind you", False),
            ("Keep a safe distance with a clear exit, use a calm low voice, and set respectful boundaries", True),
        ],
    ),
    (
        "A young soldier suddenly loses vision in both eyes immediately after witnessing traumatic battlefield violence, yet ophthalmological and brain imaging exams are completely normal and he appears oddly calm (la belle indifference). Which disorder fits best?",
        "Conversion disorder (functional neurological symptom disorder) produces real, involuntary sensory or motor deficits incompatible with anatomical pathology, commonly triggered by severe psychological stress—unlike malingering, the symptom is NOT consciously faked.",
        [
            ("Malingering for financial compensation", False),
            ("Factitious disorder imposed on another", False),
            ("Conversion disorder (functional neurological symptom disorder)", True),
            ("Acute glaucoma", False),
        ],
    ),
    (
        "A patient with borderline personality disorder loudly praises the morning-shift nurse as 'the only caring angel' while calling the afternoon nurse 'cruel and evil,' causing tension between staff. What is this defense mechanism and the correct team action?",
        "Splitting (viewing people as all-good or all-bad) protects against fear of abandonment. Prevent team division through consistent care plans, clear calm limits, direct unified handovers, and DBT-informed distress-tolerance coaching.",
        [
            ("Splitting: maintain unified team communication, consistent limits, and non-punitive validation", True),
            ("Allow the patient to choose only her favourite nurse to change all rules", False),
            ("Scold the afternoon nurse publicly in front of the patient", False),
            ("Discharge the patient angrily during the shouting episode", False),
        ],
    ),
    (
        "A patient with antisocial personality disorder repeatedly flatters junior students to sneak mobile phones and cigarettes past ward security. What nursing approach prevents manipulation?",
        "Firm, matter-of-fact limit setting applied uniformly by every staff member removes opportunities to exploit individual kindness while focusing on objective consequences rather than moral lecturing.",
        [
            ("Make secret friendly exceptions when the patient promises to behave", False),
            ("Enforce clear, consistent unit rules across all staff without bargaining or punitive anger", True),
            ("Leave the patient completely unsupervised to build self-esteem", False),
            ("Engage in loud personal arguments about morality", False),
        ],
    ),
    (
        "A patient starting disulfiram (Antabuse) for alcohol relapse prevention asks why he must avoid alcohol-based mouthwash, cough syrups, and fermented sauces. What reaction is being prevented?",
        "Disulfiram blocks aldehyde dehydrogenase, causing toxic acetaldehyde buildup upon even trace alcohol exposure—triggering severe flushing, throbbing headache, projectile vomiting, hypotension, tachycardia, and potentially fatal cardiovascular collapse.",
        [
            ("Severe hypertensive crisis from tyramine", False),
            ("Acute agranulocytosis within 2 hours", False),
            ("Painful disulfiram-ethanol reaction from toxic acetaldehyde accumulation", True),
            ("Mild harmless orange urine staining", False),
        ],
    ),
    (
        "Parents of an 8-year-old boy prescribed methylphenidate for ADHD ask the best time of day to give the medication to prevent sleeplessness and appetite loss. What advice is accurate?",
        "Methylphenidate is a central nervous system stimulant that suppresses appetite and causes insomnia if given late. Administer in the morning (or early afternoon for second dose) AFTER meals, and track serial height and weight on growth charts.",
        [
            ("At bedtime on an empty stomach", False),
            ("Only during school holidays", False),
            ("Double the dose before every evening snack", False),
            ("In the morning after breakfast, avoiding late-evening doses, while monitoring growth", True),
        ],
    ),
    (
        "A resident with moderate Alzheimer's disease walks anxiously toward the gate at dusk saying 'I must go home to cook supper for my mother,' even though her mother died 30 years ago. What is the BEST therapeutic response?",
        "Validation therapy acknowledges the emotional longing behind the confusion instead of harshly reorienting and re-traumatizing the patient with grief. Validate warmly, then gently redirect toward a comforting familiar activity.",
        [
            ("Validate her feelings calmly and gently redirect her attention to a comforting evening activity", True),
            ("Insist firmly 'Your mother is dead—remember that!' until she cries", False),
            ("Lock her tightly into a chair with bedsheets", False),
            ("Open the street gate so she can walk out alone", False),
        ],
    ),
    (
        "In rural Ghanaian community psychiatric care, why do mental health nurses respectfully engage traditional and faith-based healers alongside families?",
        "Many Ghanaian families consult traditional or faith healers first due to cultural beliefs around illness causation. Respectful partnership reduces stigma, encourages safe humane practices free of chaining, and facilitates early referral for evidence-based medication and follow-up.",
        [
            ("To replace all psychotropic drugs completely with unverified herbs", False),
            ("To build trust, end harmful chaining/starvation, reduce stigma, and promote timely referral for safe treatment", True),
            ("To disclose confidential hospital charts publicly at prayer sessions", False),
            ("Because psychiatric medications are illegal in Ghana", False),
        ],
    ),
    (
        "Under Ghana's Persons with Disability Act, 2006 (Act 715), employers and public institutions are prohibited from:",
        "Act 715 protects dignity, equal access, healthcare, education, and employment—prohibiting unfair discrimination, exploitation, or degrading treatment of persons living with physical, sensory, or psychosocial disabilities.",
        [
            ("Providing accessible ramps and reasonable workplace accommodations", False),
            ("Offering equal educational admission opportunities", False),
            ("Discriminating against, mocking, or denying access/employment solely on the basis of disability", True),
            ("Supporting community-based rehabilitation programmes", False),
        ],
    ),
    (
        "A 19-year-old starting fluoxetine (SSRI) for major depression feels frustrated on day 5 saying 'I see zero improvement!' What two essential counseling points must the nurse provide?",
        "SSRIs typically require 2 to 6 weeks for full mood improvement, and energy/motivation often improves BEFORE hopeless thoughts lift—temporarily elevating suicide execution risk in the first weeks. Encourage adherence and monitor closely for emerging suicidal ideation.",
        [
            ("Stop immediately because SSRIs must cure depression within 24 hours", False),
            ("Double the dose tomorrow until mood improves immediately", False),
            ("Switch directly onto an MAOI on day 6 with no washout", False),
            ("Explain the 2-to-6-week onset lag and advise close safety monitoring for suicidal thoughts as energy rises", True),
        ],
    ),
    (
        "After 4 months of regular oral sertraline therapy, a patient decides she feels 'completely cured' and abruptly stops taking her tablets, developing dizziness, nausea, insomnia, and 'brain zap' shocks. What happened?",
        "Abruptly stopping SSRIs triggers Antidepressant Discontinuation Syndrome (FINISH: Flu-like symptoms, Insomnia, Nausea, Imbalance, Sensory disturbances, Hyperarousal). Antidepressants must always be tapered gradually under prescriber supervision.",
        [
            ("Antidepressant discontinuation syndrome requiring prescriber-guided gradual tapering", True),
            ("Immediate stroke from SSRI allergy", False),
            ("Classic tardive dyskinesia", False),
            ("Lithium nephrotoxicity", False),
        ],
    ),
])

QUESTIONS.extend([
    (
        "During a psychiatric interview, a manic patient jumps rapidly from topic to topic linked by rhyming words and loose associations ('The sun is bright, I fight at night, give me a kite!'). How should the nurse document this speech pattern?",
        "Rapid jumping between loosely connected ideas driven by rhyming sounds (clang associations) rather than logical sequence characterizes flight of ideas—classic in acute mania. Word salad, by contrast, is completely incoherent jumbled words.",
        [
            ("Circumstantiality with over-inclusive detail", False),
            ("Flight of ideas with clang associations", True),
            ("Poverty of speech (alogia)", False),
            ("Echoing examiner words (echolalia)", False),
        ],
    ),
    (
        "A patient with schizophrenia states urgently, 'Every person passing by the ward window can hear my exact private thoughts out loud inside their heads.' Which psychopathology is documented?",
        "Thought broadcasting is the fixed false belief that one's private thoughts are transmitted aloud and audible to others—a classic Schneiderian first-rank symptom of schizophrenia, distinct from thought insertion or thought withdrawal.",
        [
            ("Somatic delusion", False),
            ("Thought insertion", False),
            ("Thought broadcasting", True),
            ("Obsessive rumination", False),
        ],
    ),
    (
        "Under Ghana's Mental Health Act, 2012 (Act 846) and ethical psychiatric care, how must clinicians evaluate a patient's decision-making capacity before treatment consent?",
        "Every adult is presumed to have capacity unless clinical assessment proves impairment on a specific decision. Capacity requires ability to understand relevant info, appreciate consequences, weigh options rationally, and communicate a choice—never assume global incapacity solely from a psychiatric diagnosis.",
        [
            ("Presume capacity until objectively assessed impaired for that specific decision", True),
            ("Assume every patient on a psychiatric ward permanently lacks all consent rights", False),
            ("Allow distant neighbours to override a calm competent patient's refusal", False),
            ("Never explain medication side effects prior to obtaining a signature", False),
        ],
    ),
    (
        "When administering a viscous oil-based long-acting depot antipsychotic (such as fluphenazine decanoate) deep intramuscularly into the ventrogluteal site, which injection technique prevents drug leakage and skin staining?",
        "The Z-track technique pulls overlying skin laterally before deep IM injection, holds the needle briefly after injecting, then releases the skin on withdrawal—sealing the medication track deep inside muscle to avoid painful subcutaneous irritation, leakage, and skin nodules.",
        [
            ("Shallow 45-degree subcutaneous pinch without tracking", False),
            ("Vigorous circular massage over the site for 5 minutes after withdrawal", False),
            ("Splitting the dose into two rapid IV pushes", False),
            ("Z-track technique into a large deep muscle without massaging afterward", True),
        ],
    ),
    (
        "Three weeks after starting lamotrigine for bipolar depression maintenance, a patient develops a spreading painful erythematous skin rash with blistering around the lips. What is the nurse's IMMEDIATE priority?",
        "Lamotrigine carries a life-threatening risk of Stevens-Johnson Syndrome (SJS) and Toxic Epidermal Necrolysis (TEN), especially during rapid titration or co-administration with valproate. Stop lamotrigine immediately and escalate urgently for emergency evaluation.",
        [
            ("Apply scented body lotion and wait 2 weeks for fading", False),
            ("Stop lamotrigine immediately and refer urgently to evaluate for Stevens-Johnson Syndrome", True),
            ("Double the daily lamotrigine dose to stabilize immunity", False),
            ("Reassure the patient it is mild heat rash", False),
        ],
    ),
    (
        "A woman taking carbamazepine for bipolar disorder asks why the clinic checks her CBC, serum sodium, and contraceptive plan regularly. Which statement is ACCURATE?",
        "Carbamazepine risks agranulocytosis/aplastic anaemia and SIADH-induced hyponatraemia, AND strongly induces liver enzymes (CYP450)—sharply lowering blood levels and effectiveness of combined oral contraceptives, risking unintended pregnancy.",
        [
            ("It boosts oral contraceptive potency safely", False),
            ("It never affects blood counts or liver enzymes", False),
            ("It risks bone-marrow suppression/hyponatraemia and reduces oral contraceptive effectiveness via enzyme induction", True),
            ("It requires zero laboratory follow-up once started", False),
        ],
    ),
    (
        "Which patient history represents an absolute CONTRAINDICATION to prescribing bupropion (norepinephrine-dopamine reuptake inhibitor)?",
        "Bupropion lowers the seizure threshold significantly. It is strictly contraindicated in patients with seizure disorders or active/prior bulimia or anorexia nervosa (where electrolyte shifts further amplify seizure risk).",
        [
            ("Seizure disorder or history of bulimia/anorexia nervosa", True),
            ("Mild seasonal allergic rhinitis", False),
            ("Controlled osteoarthritis of the knee", False),
            ("Uncomplicated lactose intolerance", False),
        ],
    ),
    (
        "Two weeks after surviving an armed highway robbery, a driver has nightmares, startle responses, and emotional numbness. How does Acute Stress Disorder differ from Post-Traumatic Stress Disorder (PTSD)?",
        "Duration defines the boundary: Acute Stress Disorder occurs between 3 days and 1 month after trauma, whereas PTSD is diagnosed when intrusion, avoidance, mood, and hyperarousal symptoms persist beyond 1 full month.",
        [
            ("PTSD occurs only after childhood events before age 5", False),
            ("Acute Stress Disorder lasts 3 days to 1 month; PTSD persists longer than 1 month", True),
            ("Both diagnoses require 5 full years of symptoms", False),
            ("Acute Stress Disorder involves hallucinations exclusively", False),
        ],
    ),
    (
        "A patient who has undergone five normal cardiac workups remains convinced she has fatal heart disease despite having ZERO chest pain or physical symptoms. How does Illness Anxiety Disorder differ from Somatic Symptom Disorder?",
        "In Illness Anxiety Disorder, excessive preoccupation with having a serious illness occurs with NO or only minimal physical symptoms; Somatic Symptom Disorder involves one or more prominent distressing physical symptoms paired with disproportionate worry.",
        [
            ("Severe paralysis and blindness with normal brain MRI", False),
            ("Intentional falsification of blood in urine to get sick leave", False),
            ("Excessive health fear with absent or minimal actual somatic symptoms defines Illness Anxiety Disorder", True),
            ("Memory loss for personal identity after travelling abroad", False),
        ],
    ),
    (
        "An older man with fluctuating alertness, early parkinsonian rigidity, and vivid recurring visual hallucinations of small children sitting silently in his room is suspected of Lewy Body Dementia. Which drug class must be used with EXTREME caution?",
        "Patients with Dementia with Lewy Bodies exhibit severe, potentially fatal neuroleptic sensitivity (rapid rigidity, confusion, NMS-like collapse) to conventional/typical antipsychotics such as haloperidol.",
        [
            ("Oral paracetamol for joint aches", False),
            ("Thiamine vitamin tablets", False),
            ("Cholinesterase inhibitors such as rivastigmine", False),
            ("Typical high-potency antipsychotics (e.g., haloperidol)", True),
        ],
    ),
    (
        "A 20-year-old university student brought in after heavy high-potency cannabis use displays sudden paranoid delusions and agitation that resolve completely within 5 days of abstinence. What key nursing intervention supports recovery?",
        "Substance-induced psychotic disorder remits once the offending drug clears (unlike primary schizophrenia lasting >=6 months). Provide calm low-stimulation safety care, educate honestly on relapse risk with continued cannabis use, and link to addiction counseling.",
        [
            ("Maintain safety, educate on link between cannabis and psychotic relapse, and refer for substance-use support", True),
            ("Label immediately with permanent lifelong schizophrenia on day 2", False),
            ("Encourage daily cannabis to reduce anxiety", False),
            ("Discharge without discussing drug cessation", False),
        ],
    ),
    (
        "A patient arrives in casualty intensely agitated, diaphoretic, HR 148 bpm, BP 210/122 mmHg, and complaining of crushing chest pain 30 minutes after using cocaine. Which FIRST-line agent calms both sympathetic surge and coronary spasm?",
        "IV benzodiazepines (e.g., diazepam/lorazepam) are first-line to blunt central sympathetic outflow, lowering BP, HR, agitation, and coronary vasoconstriction safely. Avoid pure unopposed beta-blockers (e.g., propranolol alone), which leave alpha-1 vasoconstriction unopposed and worsen hypertension/ischaemia.",
        [
            ("High-dose unopposed IV propranolol alone", False),
            ("IV benzodiazepines (plus nitrates/aspirin as indicated per protocol)", True),
            ("IM haloperidol 20 mg rapid repeat bolus", False),
            ("Oral energy drinks to prevent fatigue", False),
        ],
    ),
    (
        "A chronic opioid user abruptly runs out of tramadol/heroin and presents with dilated pupils, yawning, goosebumps (piloerection), watery nose/eyes, abdominal cramps, and severe diarrhoea. How should the nurse assess mortality risk?",
        "Unlike alcohol or benzodiazepine withdrawal (which cause lethal seizures and delirium tremens), uncomplicated opioid withdrawal is intensely painful and distressing but rarely fatal—support with hydration, symptom relief, and medically supervised opioid substitution/taper.",
        [
            ("It causes immediate fatal status epilepticus far more often than alcohol withdrawal", False),
            ("It requires zero hydration or comfort medications", False),
            ("It is severely uncomfortable (dilated pupils, piloerection, GI upset) though rarely directly fatal unless complicated", True),
            ("It is treated by administering naloxone repeatedly", False),
        ],
    ),
    (
        "In Motivational Interviewing for a patient reluctant to stop heavy alcohol drinking, which response demonstrates 'rolling with resistance' and reflective listening?",
        "Motivational Interviewing avoids lecturing, arguing, or threatening—reflecting the patient's own words and ambivalence respectfully evokes intrinsic motivation to change.",
        [
            ("'If you drink one more beer you will die in the gutter!'", False),
            ("'You are in total denial and refusing to listen to experts.'", False),
            ("'We will discharge you immediately unless you sign an abstinence pledge.'", False),
            ("'It sounds like drinking helps you unwind after stressful days, even though you are worried about your liver.'", True),
        ],
    ),
    (
        "Sixteen months after losing her spouse, a widow still cannot work or socialize, feels life is completely meaningless, and avoids every room they shared. How is this distinguished from normal acute grief?",
        "Normal grief gradually eases in intensity over months allowing re-engagement with life. Intense debilitating yearning, identity disruption, and functional impairment persisting beyond 12 months in adults signal Prolonged (Complicated) Grief Disorder requiring specialized therapy.",
        [
            ("Prolonged (complicated) grief disorder requiring targeted grief counseling and depression screening", True),
            ("Healthy normal celebration of marriage", False),
            ("Acute delirium from dehydration", False),
            ("Histrionic personality disorder", False),
        ],
    ),
    (
        "Parents bring a 3-year-old boy who avoids eye contact, does not point to share interest, lines up plastic bottles obsessively, flaps his hands when excited, and repeats cartoons verbatim (echolalia). Which developmental condition warrants early referral?",
        "Persistent deficits in social communication/reciprocity paired with restricted, repetitive behaviors/sensory interests beginning early in life characterize Autism Spectrum Disorder—early behavioral and speech interventions improve functional outcomes markedly.",
        [
            ("Simple stubbornness needing harsh physical punishment", False),
            ("Autism Spectrum Disorder requiring early multidisciplinary referral", True),
            ("Bipolar I rapid-cycling mania", False),
            ("Acute childhood schizophrenia", False),
        ],
    ),
    (
        "Which pattern specifically differentiates Conduct Disorder from Oppositional Defiant Disorder (ODD) in adolescents?",
        "ODD features chronic irritable mood, arguing, and defiance toward authority WITHOUT serious violation of others' basic rights. Conduct Disorder crosses into severe aggression, cruelty to people/animals, fire-setting, theft, and serious property/rule destruction.",
        [
            ("Mildly arguing about bedtime chores once a month", False),
            ("Shyness during classroom presentations", False),
            ("Persistent violation of others' basic rights—aggression, cruelty, theft, or serious destruction", True),
            ("Temporary grief after losing a grandparent", False),
        ],
    ),
    (
        "During a suicide-risk assessment, which patient answer indicates the HIGHEST imminent risk requiring immediate continuous 1:1 observation?",
        "Specificity of plan, lethality of chosen method, immediate access to means, concrete intent, and prior attempts dramatically escalate imminent suicide risk above vague passive wishes.",
        [
            ("'I sometimes feel tired of life, but I would never hurt myself because of my children.'", False),
            ("'I feel sad after failing my quiz, so I called my sister to talk.'", False),
            ("'Stress at work made me skip football practice yesterday.'", False),
            ("'I bought rope and hid it in my hostel room; I plan to end my life tonight after lights out.'", True),
        ],
    ),
    (
        "What is the foundational principle of Milieu Therapy on an inpatient psychiatric unit?",
        "Milieu therapy purposefully structures the ENTIRE social and physical ward environment (predictable daily routine, safe boundaries, group norms, respectful peer/staff interaction) as an active therapeutic agent supporting recovery.",
        [
            ("Structuring the physical and social unit environment itself as an active healing tool", True),
            ("Keeping every patient locked alone in silence all day", False),
            ("Allowing unstructured chaotic schedules with zero safety rules", False),
            ("Replacing all licensed nurses with untrained family members", False),
        ],
    ),
    (
        "During a depression support group session, a new member sighs with relief saying, 'I honestly thought I was the only human alive carrying this shame—hearing others feel it too helps so much.' Which Yalom therapeutic factor is at work?",
        "Universality breaks isolating shame when group members discover that their painful thoughts, fears, and struggles are shared by others.",
        [
            ("Altruism", False),
            ("Universality", True),
            ("Catharsis exclusively", False),
            ("Imitative behavior", False),
        ],
    ),
    (
        "A young man who experiences intense aggressive impulses directs his energy into becoming a disciplined championship boxing coach mentoring troubled youth. Which mature ego defense mechanism is displayed?",
        "Sublimation channels socially unacceptable drives or impulses into constructive, admired achievements—a healthy mature defense mechanism.",
        [
            ("Projection", False),
            ("Denial", False),
            ("Sublimation", True),
            ("Regression", False),
        ],
    ),
    (
        "A patient who disappeared unexpectedly from Berekum during severe marital crisis is found 2 weeks later working calmly in Kumasi with zero memory of his real name, family, or past life. Which dissociative disorder fits?",
        "Dissociative amnesia with dissociative fugue involves purposeful/bewildered travel away from home combined with inability to recall personal identity or autobiographical history following overwhelming psychological stress.",
        [
            ("Malingering for fun", False),
            ("Acute stroke aphasia", False),
            ("Narcolepsy", False),
            ("Dissociative amnesia with dissociative fugue", True),
        ],
    ),
    (
        "A young woman taking oral risperidone reports missed menstrual periods for 3 months and milky discharge from both nipples despite a negative pregnancy test. Which mechanism causes this side effect?",
        "Dopamine inhibits prolactin release in the tuberoinfundibular pathway. Antipsychotics that strongly block D2 receptors (risperidone, haloperidol, amisulpride) disinhibit prolactin, causing hyperprolactinaemia (galactorrhoea, amenorrhoea, sexual dysfunction, osteoporosis risk).",
        [
            ("D2 receptor blockade causing hyperprolactinaemia", True),
            ("Acute thyroid hormone collapse", False),
            ("Direct uterine infection from risperidone", False),
            ("Vitamin B12 deficiency", False),
        ],
    ),
    (
        "An older adult who overdosed on diphenhydramine/benztropine arrives flushed, hot with dry skin (no sweating), wide dilated pupils, urinary retention, and agitated delirium. Which toxidrome explains these classic signs?",
        "Anticholinergic toxicity follows the classic mnemonic: red as a beet (flushing), dry as a bone (anhidrosis/dry mouth), hot as a hare (hyperthermia), blind as a bat (mydriasis), mad as a hatter (delirium), plus urinary retention/ileus and tachycardia.",
        [
            ("Cholinergic organophosphate crisis", False),
            ("Anticholinergic toxidrome", True),
            ("Opioid overdose toxidrome", False),
            ("Beta-blocker toxicity", False),
        ],
    ),
    (
        "What is the immediate PRIMARY objective of formal Crisis Intervention during the first days after a sudden acute stressor?",
        "Crisis intervention is brief, focused, and action-oriented: guarantee immediate physical/emotional safety, reduce acute panic/distress, mobilize practical coping and support networks, and help restore functioning at least to pre-crisis baseline (avoid deep long-term psychoanalysis during acute crisis).",
        [
            ("Conducting a 5-year exploration of early childhood dreams", False),
            ("Encouraging total social isolation until pain vanishes", False),
            ("Ensuring immediate safety, reducing acute distress, and restoring pre-crisis baseline functioning", True),
            ("Removing all family involvement immediately", False),
        ],
    ),
])

QUESTIONS.extend([
    (
        'Which standardized bedside assessment tool is routinely scored every 6 months to detect early involuntary lip-smacking, tongue-protruding, and grimacing movements (tardive dyskinesia) in patients on long-term antipsychotics?',
        'The Abnormal Involuntary Movement Scale (AIMS) systematically scores facial, oral, extremity, and trunk movements to catch tardive dyskinesia early—before abnormal movements become irreversible.',
        [
            ('Abnormal Involuntary Movement Scale (AIMS)', True),
            ('Braden Pressure Ulcer Scale', False),
            ('Edinburgh Postnatal Depression Scale (EPDS)', False),
            ('Glasgow Coma Scale (GCS)', False),
        ],
    ),
    (
        'A patient stabilized on maintenance lithium (level 0.9 mEq/L) develops painful knee arthritis and asks which common over-the-counter painkiller could dangerously spike his lithium level into toxicity.',
        'NSAIDs (such as ibuprofen or diclofenac), ACE inhibitors, ARBs, and thiazide diuretics reduce renal lithium clearance, precipitating acute toxicity—prefer paracetamol for routine mild pain and consult the prescriber before any new drug.',
        [
            ('Plain oral paracetamol', False),
            ('NSAIDs such as ibuprofen or diclofenac (plus thiazides/ACE inhibitors)', True),
            ('Vitamin C tablets', False),
            ('Antacid chalk lozenges', False),
        ],
    ),
    (
        "A chronic alcohol-dependent man brought to casualty exhibits confusion, unsteady wide-based walking (ataxia), and horizontal nystagmus/ophthalmoplegia. Which emergency vitamin prevents irreversible Korsakoff's psychosis?",
        "Confusion, ataxia, and ophthalmoplegia form the classic Wernicke's encephalopathy triad caused by acute thiamine (Vitamin B1) depletion. Administer high-dose IV/IM thiamine BEFORE any IV glucose to prevent permanent amnesia and confabulation (Korsakoff's syndrome).",
        [
            ('Vitamin K intramuscularly', False),
            ('Oral folic acid alone', False),
            ('High-dose parenteral thiamine (Vitamin B1) given before IV dextrose', True),
            ('Vitamin D drops', False),
        ],
    ),
    (
        "A patient admitted with severe depression lies completely mute and immobile for hours; when the nurse gently lifts her arm overhead, it remains frozen in that awkward posture ('waxy flexibility'). What condition is present and what is FIRST-line treatment?",
        'Waxy flexibility, mutism, stupor, and negativism define catatonia—a potentially fatal medical-psychiatric emergency (risking DVT, dehydration, rhabdomyolysis). Treat FIRST-line with a benzodiazepine challenge (lorazepam) and/or ECT while supporting hydration and prophylaxis.',
        [
            ('Attention-seeking stubbornness treated by leaving untouched', False),
            ('Acute migraine treated with triptans', False),
            ('Normal deep stage-4 sleep', False),
            ('Catatonia — treat urgently with lorazepam (or ECT) alongside hydration and DVT care', True),
        ],
    ),
    (
        "A young woman repeatedly injects dirty water under her own skin to create abscesses and eagerly undergoes hospital admissions solely to occupy the 'sick role,' with NO financial, legal, or work-avoidance gain. How is this classified?",
        'Factitious disorder (formerly Munchausen syndrome) involves intentional falsification or induction of illness purely to assume the sick role for internal emotional care/attention—unlike malingering, which targets obvious external rewards such as money or escaping court.',
        [
            ('Factitious disorder (internal desire to assume the sick role)', True),
            ('Malingering (external financial/legal reward)', False),
            ('Conversion disorder (involuntary symptom)', False),
            ('Illness anxiety disorder', False),
        ],
    ),
    (
        'A patient on the unit insists that whenever the evening TV newsreader adjusts his spectacles, it is a secret coded message warning the patient to flee. Which psychiatric symptom is documented?',
        'Ideas of reference (or delusions of reference when held rigidly) are beliefs that neutral everyday events, gestures, or broadcasts carry special personal meaning aimed directly at oneself.',
        [
            ('Grandiose hallucination', False),
            ('Ideas/delusions of reference', True),
            ('Thought blocking', False),
            ('Clang association', False),
        ],
    ),
    (
        'Which diagnostic criterion specifically separates Schizoaffective Disorder from Major Depressive Disorder with psychotic features?',
        'In schizoaffective disorder, the patient MUST experience at least 2 continuous weeks of delusions or hallucinations in the ABSENCE of a major mood episode at some point during the illness; in psychotic depression, psychosis appears strictly during mood episodes.',
        [
            ('Presence of psychotic symptoms exclusively during severe mania', False),
            ('Onset strictly after age 70', False),
            ('At least 2 weeks of delusions/hallucinations WITHOUT major mood symptoms', True),
            ('Total absence of hallucinations in the lifetime history', False),
        ],
    ),
    (
        'A mother brought for her 6-week postnatal visit tearfully reports persistent hopelessness, severe insomnia even when the baby sleeps, loss of appetite, and feeling worthless since week 2. Which validated screening tool checks for postpartum depression?',
        "Unlike transient 'baby blues' (peaking days 3–5 and clearing by day 14), postpartum depression persists past 2 weeks and impairs bonding/safety. The 10-item Edinburgh Postnatal Depression Scale (EPDS) efficiently flags probable depression and suicidal thoughts.",
        [
            ('CAGE questionnaire', False),
            ('AIMS movement scale', False),
            ('APGAR newborn score', False),
            ('Edinburgh Postnatal Depression Scale (EPDS)', True),
        ],
    ),
    (
        'During early rapid nutritional rehabilitation of a severely starved anorexia nervosa patient, which hallmark electrolyte shift defines lethal refeeding syndrome?',
        'Abrupt carbohydrate feeding spikes insulin, driving phosphate, potassium, and magnesium rapidly inside cells—precipitating severe hypophosphataemia (hallmark), arrhythmias, heart failure, seizures, and respiratory arrest. Refeed slowly while correcting electrolytes and giving thiamine.',
        [
            ('Severe hypophosphataemia (plus hypokalaemia and hypomagnesaemia)', True),
            ('Acute severe hypercalcaemia', False),
            ('Marked hyperphosphataemia', False),
            ('Excess serum sodium above 170 mmol/L', False),
        ],
    ),
    (
        "Which feature distinguishes Tourette's disorder from transient childhood motor habits?",
        "Tourette's disorder requires BOTH multiple motor tics AND at least one vocal/phonic tic occurring daily or intermittently for more than 1 year, with onset before age 18—suppressing tics feels intensely uncomfortable like resisting a sneeze.",
        [
            ('One single eye-blink tic lasting 3 weeks', False),
            ('Both multiple motor tics and at least one vocal tic persisting longer than 1 year', True),
            ('Onset exclusively after age 40', False),
            ('Purely voluntary imitation for classroom attention', False),
        ],
    ),
    (
        'A patient prescribed long-term olanzapine requires regular metabolic monitoring because second-generation (atypical) antipsychotics sharply raise risk for which cluster?',
        'Olanzapine and clozapine carry the highest metabolic risk: substantial weight gain, central obesity, dyslipidaemia, insulin resistance/Type 2 diabetes, and cardiovascular disease. Track baseline and periodic weight/BMI, waist circumference, BP, fasting glucose/HbA1c, and lipids.',
        [
            ('Aplastic thyroid atrophy only', False),
            ('Acute scurvy and alopecia', False),
            ('Weight gain, dyslipidaemia, and new-onset Type 2 diabetes (metabolic syndrome)', True),
            ('Severe hypokalaemic periodic paralysis', False),
        ],
    ),
    (
        'A man taking chronic high-dose diazepam abruptly stops all tablets for 4 days. Which severe withdrawal danger AND specific medication hazard must the nurse anticipate?',
        'Abrupt sedative-hypnotic/benzodiazepine withdrawal triggers rebound anxiety, autonomic surge, delirium, and fatal generalized seizures—requiring gradual taper. Giving flumazenil to a chronic user can precipitate refractory seizures.',
        [
            ('Mild harmless headache requiring zero monitoring', False),
            ("Sudden irreversible Parkinson's rigidity", False),
            ('Hypothyroidism within 24 hours', False),
            ('Life-threatening withdrawal seizures and delirium (require slow supervised taper; avoid flumazenil)', True),
        ],
    ),
    (
        "A male patient started on low-dose oral trazodone for insomnia wakes up with a persistent painful rigid erection lasting 5 hours. What is the nurse's urgent advice?",
        'Trazodone carries a classic risk of priapism (erection >=4 hours unrelated to sexual stimulation)—a urological emergency risking permanent ischaemic tissue damage and erectile dysfunction. Advise immediate emergency department treatment.',
        [
            ('Seek immediate emergency care — priapism >=4 hours risks permanent ischaemic damage', True),
            ('Take two extra trazodone tablets and sleep until morning', False),
            ('Wait peacefully 3 days for spontaneous resolution', False),
            ('Apply boiling hot compresses directly', False),
        ],
    ),
    (
        'Which key distinction differentiates Avoidant Personality Disorder from Schizoid Personality Disorder?',
        'Individuals with Avoidant PD genuinely CRAVE close relationships and warmth but stay isolated due to intense fear of criticism or rejection; individuals with Schizoid PD are genuinely indifferent to social intimacy and prefer solitude without yearning.',
        [
            ('Schizoid PD causes constant crying for friends', False),
            ('Avoidant PD craves closeness yet avoids it fearing rejection; Schizoid PD prefers solitude with indifference', True),
            ('Both disorders present with active auditory hallucinations', False),
            ('Avoidant PD involves violent aggression toward animals', False),
        ],
    ),
    (
        'Which communication strategy works BEST when caring for an adult inpatient with Paranoid Personality Disorder who is deeply suspicious of ward staff?',
        'Honesty, consistency, clear straightforward language, and avoiding hushed whispering, jokes behind curtains, or unexpected rule changes build trust gradually without validating false suspicious accusations.',
        [
            ('Whispering secrets loudly right outside his bed curtain', False),
            ('Playing playful April-Fools pranks to loosen mood', False),
            ('Using clear, transparent, matter-of-fact honesty and avoiding secretive behavior or sudden surprises', True),
            ('Arguing fiercely for an hour that nobody trusts him either', False),
        ],
    ),
    (
        "During a Mental Status Examination (MSE), a patient takes 8 minutes rambling through irrelevant weather and breakfast detours before FINALLY answering the nurse's exact question. How is this recorded?",
        'Circumstantiality includes excessive unnecessary detail but eventually RETURNS to answer the question. Tangentiality veers off onto related topics and NEVER returns to answer the original question.',
        [
            ('Tangentiality', False),
            ('Thought blocking', False),
            ('Neologisms', False),
            ('Circumstantiality (excessive detail that eventually reaches the main point)', True),
        ],
    ),
    (
        "Which Mental Status Examination prompt specifically tests a patient's JUDGMENT rather than short-term memory or abstract proverb interpretation?",
        "Judgment evaluates practical decision-making in real-life situations (e.g., 'What would you do if you smelled smoke in a crowded market?'). Memory checks recall of 3 objects; abstraction interprets proverbs.",
        [
            ("'What would you do if you found a stamped, sealed letter on the roadside or smelled smoke in a cinema?'", True),
            ("'Please repeat the words mango, bicycle, and blue right now.'", False),
            ('\'What does "a stitch in time saves nine" mean?\'', False),
            ("'Count backward from 100 by sevens.'", False),
        ],
    ),
    (
        'After getting sharply criticized by his supervisor at work, a clerk arrives home and shouts angrily at his innocent younger sister over spilled soup. Which defense mechanism occurred?',
        'Displacement redirects unacceptable or dangerous anger away from the true threatening target (supervisor) onto a safer, less powerful substitute target (sister).',
        [
            ('Intellectualization', False),
            ('Displacement', True),
            ('Altruism', False),
            ('Sublimation', False),
        ],
    ),
    (
        'A nurse secretly resents an annoying coworker intensely, yet goes out of her way to shower her with exaggerated hugs, excessive compliments, and gifts every morning. Which ego defense mechanism is displayed?',
        'Reaction formation converts unacceptable unconscious feelings (hostility/resentment) into exaggerated opposite conscious behaviors (excessive affection/flattery).',
        [
            ('Denial', False),
            ('Regression', False),
            ('Reaction formation', True),
            ('Rationalization', False),
        ],
    ),
    (
        'Which core question group makes up the rapid CAGE alcohol-screening tool?',
        "CAGE checks four items: Cut down (felt need to cut back), Annoyed (bothered by criticism of drinking), Guilty (felt bad/guilty about drinking), and Eye-opener (morning drink to steady nerves/hangover). Two or more 'Yes' answers warrant full diagnostic assessment.",
        [
            ('Cough, Appetite, Gait, Edema', False),
            ('Confusion, Anxiety, Grief, Euphoria', False),
            ('Control, Anger, Genetics, Education', False),
            ('Cut down, Annoyed, Guilty, Eye-opener', True),
        ],
    ),
    (
        "Under Ghana's Mental Health Act, 2012 (Act 846), which independent body reviews appeals from involuntarily detained patients contesting forced admission or treatment?",
        "Act 846 establishes the Mental Health Review Tribunal to hear complaints, periodically review involuntary admissions, investigate rights violations, and protect patients' legal safeguards independently of hospital management.",
        [
            ('Mental Health Review Tribunal', True),
            ('Local District Market Association', False),
            ('Hospital Records Filing Committee', False),
            ('Municipal Road Safety Unit', False),
        ],
    ),
    (
        "While visiting a psychiatric outpatient clinic, a nurse notices clear physical whip marks and malnourishment on an accompanying 9-year-old child whose caregiver refuses to explain the bruises. Under Ghana's Children's Act, 1998 (Act 560), what duty applies?",
        "Act 560 places the child's best interests paramount and protects children against physical/emotional abuse, neglect, and exploitation. Ensure the child's safety, document objective injuries accurately, and escalate immediately to Social Welfare / DOVVSU per safeguarding protocol.",
        [
            ('Ignore silently because family discipline is strictly private', False),
            ('Document objectively, safeguard the child, and report to Social Welfare / DOVVSU under child-protection law', True),
            ('Confront the caregiver aggressively in the open waiting queue', False),
            ('Discharge both home with pain ointment and no notes', False),
        ],
    ),
    (
        'What distinguishes Assertive Community Treatment (ACT) from routine clinic-only psychiatric follow-up for patients with severe persistent mental illness and repeated relapses?',
        'ACT deploys a mobile multidisciplinary team (nurses, psychiatrist, social worker, peer specialist) delivering high-contact home/community medication, housing, and rehabilitation support directly where the patient lives—cutting hospitalizations markedly.',
        [
            ('Waiting silently until police bring patients back in handcuffs', False),
            ('Using only automated SMS reminders once per year', False),
            ('Deploying a mobile multidisciplinary team to deliver proactive wrap-around care directly inside the community', True),
            ('Keeping every patient permanently admitted inside urban wards', False),
        ],
    ),
    (
        'Which subtle change should a psychiatric nurse teach families to watch for as one of the EARLIEST warning signs (prodrome) of an impending manic or psychotic relapse?',
        'Markedly decreased need for sleep (feeling full of energy after only 2–3 hours), subtle irritability, racing thoughts, and abandoning daily routines frequently emerge DAYS before overt crisis—allowing early prescriber review to avert hospitalization.',
        [
            ('Complete peaceful sleep of 8 hours nightly', False),
            ('Improved regular appetite and steady work routine', False),
            ('Consistent adherence to evening medication', False),
            ('Decreased need for sleep paired with rising irritability or racing thoughts', True),
        ],
    ),
    (
        'Which foundational principle defines Trauma-Informed Care on psychiatric wards compared with traditional rigid compliance models?',
        "Trauma-informed care shifts from asking 'What is wrong with you?' to 'What happened to you?'—embedding safety, trustworthiness, peer support, collaboration, empowerment, and cultural sensitivity to avoid re-traumatizing survivors.",
        [
            ('Prioritizing safety, trustworthiness, collaboration, empowerment, and avoiding re-traumatization', True),
            ('Using surprise shouting and locked restraints as default discipline', False),
            ('Forcing patients to recount graphic trauma details publicly on admission day', False),
            ('Dismissing cultural context to speed discharge', False),
        ],
    ),
])
