QUESTIONS = [
    (
        "A 32-week primigravida arrives seizing with BP 174/114 mmHg and 3+ proteinuria (eclampsia). Under the Pritchard regimen in Ghana STG, what is the standard loading dose of magnesium sulphate (MgSO4)?",
        "The Pritchard loading dose totals 14 g: 4 g of 20% MgSO4 given slowly IV over 5 to 10 minutes, immediately followed by 10 g of 50% MgSO4 IM (5 g deeply in each buttock with lignocaine if available). Maintenance is 5 g IM every 4 hours alternating buttocks.",
        [
            ("2 g IV push over 10 seconds plus 4 g IM", False),
            ("4 g IV slowly (20%) plus 10 g IM (5 g in each buttock, 50%)", True),
            ("10 g IV bolus straight into a peripheral vein", False),
            ("5 g orally with ORS solution", False),
        ],
    ),
    (
        "Two hours after receiving a maintenance dose of MgSO4 for severe pre-eclampsia, a patient has absent patellar reflexes, respiratory rate 10 breaths/min, and urine output 15 mL/hr. What is the midwife's IMMEDIATE action?",
        "Loss of deep tendon reflexes is the earliest warning sign of MgSO4 toxicity, followed by respiratory depression (<16/min). Stop MgSO4 immediately, support airway/oxygen, and administer the specific antidote: calcium gluconate 1 g (10 mL of 10%) IV slowly over 3 to 10 minutes.",
        [
            ("Give an extra 5 g IM MgSO4 to prevent further seizures", False),
            ("Start IV oxytocin infusion immediately", False),
            ("Stop MgSO4 immediately, give oxygen, and administer IV 10% calcium gluconate 1 g slowly", True),
            ("Encourage deep breathing and recheck in 4 hours", False),
        ],
    ),
    (
        "Ten minutes after vaginal delivery, a mother has brisk bright-red gushing blood loss greater than 500 mL and a soft, boggy uterus above the umbilicus (uterine atony). What is the FIRST bedside action?",
        "Uterine atony causes the majority of primary PPH. Immediately massage the fundus firmly to stimulate contraction while shouting for help, securing two large-bore IV lines, emptying the bladder, and administering uterotonics (oxytocin/misoprostol).",
        [
            ("Perform immediate firm fundal massage and call for emergency team assistance", True),
            ("Leave the mother alone to fetch discharge forms", False),
            ("Apply an ice pack only to the mother's forehead", False),
            ("Pack the vagina loosely with dry unsterile cotton", False),
        ],
    ),
    (
        "A 34-week pregnant woman arrives with sudden, PAINLESS bright-red vaginal bleeding; her abdomen is soft and non-tender, and fetal heart rate is 144 bpm. Which action is strictly CONTRAINDICATED?",
        "Painless bright-red third-trimester bleeding with a soft uterus strongly indicates placenta praevia. Digital vaginal examination can tear placental sinuses and trigger catastrophic fatal maternal-fetal haemorrhage; confirm location by ultrasound instead.",
        [
            ("Inserting two large-bore IV lines", False),
            ("Monitoring maternal BP, pulse, and pad blood loss", False),
            ("Checking fetal heart rate with a Pinard/Doppler", False),
            ("Performing a digital vaginal examination", True),
        ],
    ),
    (
        "A multigravida at 36 weeks presents with intense constant abdominal pain, dark vaginal bleeding, a rigid board-like tender uterus, BP 88/54 mmHg, and fetal heart rate 96 bpm. Which diagnosis fits best?",
        "Painful dark bleeding (sometimes concealed) with a wooden/board-like tender uterus, shock out of proportion to visible blood, and fetal distress defines abruptio placentae—requiring urgent IV resuscitation, crossmatch, and expedited delivery.",
        [
            ("Normal Braxton Hicks contractions", False),
            ("Abruptio placentae (placental abruption)", True),
            ("Placenta praevia", False),
            ("Mild round ligament pain", False),
        ],
    ),
    (
        "Immediately after spontaneous rupture of membranes at 6 cm dilatation, the midwife sees and feels a pulsating umbilical cord protruding into the vagina. What is the PRIORITY intervention?",
        "Compression of a prolapsed cord cuts off fetal oxygenation within minutes. Keep sterile gloved fingers inside the vagina pushing the presenting part UP off the cord, position the mother in knee-chest or exaggerated Sims position, give oxygen, and summon emergency CS—never push the cord back into the uterus.",
        [
            ("Push the cord forcefully back up past the fetal head", False),
            ("Clamp and cut the cord immediately inside the vagina", False),
            ("Keep sterile gloved hand pushing the presenting part off the cord and place mother in knee-chest position", True),
            ("Instruct the mother to bear down hard with the next contraction", False),
        ],
    ),
    (
        "After delivery of the fetal head, the chin retracts tightly against the perineum ('turtle sign') and the anterior shoulder fails to deliver with gentle traction. What is the FIRST maneuver?",
        "The 'turtle sign' indicates shoulder dystocia—an obstetric emergency. Summon help immediately, flex the mother's thighs sharply against her abdomen (McRoberts maneuver), and apply firm suprapubic pressure (NEVER fundal pressure, which worsens impaction and risks uterine rupture).",
        [
            ("McRoberts maneuver (hyperflexion of maternal thighs) with suprapubic pressure", True),
            ("Heavy downward fundal pressure by two assistants", False),
            ("Forceful traction pulling downward on the fetal neck", False),
            ("Waiting quietly for 30 minutes before acting", False),
        ],
    ),
    (
        "A term newborn delivered through clear amniotic fluid is limp and not breathing despite drying, wrapping warmly, and gentle back stimulation at 45 seconds of life. Under Helping Babies Breathe (Golden Minute), what MUST happen NEXT?",
        "Within the first 60 seconds (Golden Minute), an apnoeic or gasping newborn who fails to respond to drying and stimulation requires immediate positive-pressure ventilation (PPV) using a bag-and-mask with room air (21% O2) at 40 breaths/min.",
        [
            ("Slap the newborn's feet repeatedly for another 5 minutes", False),
            ("Transfer straight to postnatal ward to observe", False),
            ("Give oral glucose water immediately", False),
            ("Initiate bag-and-mask positive-pressure ventilation (PPV) with room air before 60 seconds", True),
        ],
    ),
    (
        "On the WHO/GHS partograph of a primigravida in active labour, the cervical dilatation plot crosses to the RIGHT of the Action Line (4 hours right of Alert Line). What is the midwife's mandatory response?",
        "Crossing the Action Line signifies prolonged or obstructed labour with heightened risk of ruptured uterus, PPH, fistula, and fetal death. Immediate obstetrician/doctor review is required for definitive intervention (augmentation vs emergency CS)—never continue passive observation.",
        [
            ("Reassure the mother and check again after 6 hours", False),
            ("Escalate immediately for medical review to assess obstructed labour and plan timely intervention", True),
            ("Discharge the woman home to rest overnight", False),
            ("Start a fresh blank partograph sheet to hide the delay", False),
        ],
    ),
    (
        "A newborn on the postnatal ward develops visible yellow discoloration of the sclera and chest at 10 hours after birth. How should the midwife classify and manage this jaundice?",
        "Physiological jaundice typically appears after 24–48 hours of life. Jaundice within the FIRST 24 hours is ALWAYS pathological (ABO/Rh haemolysis, G6PD deficiency, congenital infection/sepsis) and requires urgent bilirubin testing, blood typing, sepsis screen, and phototherapy.",
        [
            ("Normal physiological jaundice: advise direct sunlight and routine discharge", False),
            ("Breastmilk jaundice: stop breastfeeding immediately for 1 month", False),
            ("Pathological jaundice: escalate urgently for bilirubin, haemolysis/G6PD/sepsis workup and phototherapy", True),
            ("Benign erythema toxicum: apply shea butter", False),
        ],
    ),
    (
        "During Active Management of the Third Stage of Labour (AMTSL), which uterotonic drug, dose, and timing represent the gold standard after ruling out a second twin?",
        "Oxytocin 10 IU IM given within 1 minute of birth (after confirming no undiagnosed second twin) is the preferred first-line AMTSL uterotonic in Ghana STG/WHO guidelines, followed by controlled cord traction and uterine tone checks.",
        [
            ("Oxytocin 10 IU IM within 1 minute of delivery", True),
            ("Ergometrine 5 mg IV bolus in hypertensive mothers", False),
            ("Misoprostol 25 mcg vaginally after 6 hours", False),
            ("Oxytocin 50 IU orally after placenta delivery", False),
        ],
    ),
    (
        "A grand multipara in prolonged obstructed labour develops a sharp visible transverse groove across the lower abdomen (Bandl's ring), then suddenly cries out in agonizing pain, contractions cease, and fetal parts become easily palpable under the skin with maternal BP 70/40 mmHg. What happened?",
        "Sudden cessation of contractions, acute abdominal pain, shock, and easily felt fetal parts after a pathological retraction ring (Bandl's ring) are hallmark signs of uterine rupture—an immediate life-threatening emergency needing aggressive resuscitation and laparotomy.",
        [
            ("Normal transition into pushing stage", False),
            ("Spontaneous full delivery of twins", False),
            ("False labour prodrome", False),
            ("Uterine rupture requiring immediate resuscitation and emergency laparotomy", True),
        ],
    ),
    (
        "Forty minutes after vaginal birth, despite oxytocin and gentle controlled cord traction, the placenta remains undelivered and moderate vaginal bleeding continues (retained placenta). What is the priority nursing/midwifery action?",
        "A placenta undelivered beyond 30 minutes (or earlier with active bleeding) defines retained placenta. Secure IV access, send blood for crossmatch, empty the bladder, avoid forceful cord traction (causes uterine inversion!), and summon the doctor for manual removal under analgesia/anaesthesia.",
        [
            ("Pull sharply on the umbilical cord until it breaks", False),
            ("Avoid forceful traction, maintain IV access/empty bladder, and escalate for manual removal of placenta", True),
            ("Instruct the mother to walk up stairs to shake it loose", False),
            ("Send the mother home to return in 3 days", False),
        ],
    ),
    (
        "An unsensitized Rhesus (Rh)-negative mother delivers a healthy Rh-positive baby. Within what timeframe MUST she receive Anti-D immunoglobulin (RhoGAM) to prevent isoimmunization in future pregnancies?",
        "Prophylactic Anti-D immunoglobulin clears fetal Rh-positive red cells from maternal circulation before antibody sensitization occurs; it must be given within 72 hours of delivery (and after sensitizing events such as miscarriage or trauma).",
        [
            ("Within 6 weeks postpartum", False),
            ("Only during the next pregnancy at delivery", False),
            ("Within 72 hours of delivery", True),
            ("Only if the baby develops jaundice at age 2 weeks", False),
        ],
    ),
    (
        "A woman at 30 weeks gestation presents in confirmed preterm labour with intact membranes and no infection signs. Which medication is given to accelerate fetal lung maturity?",
        "Antenatal corticosteroids (dexamethasone or betamethasone) given between 24 and 34 weeks stimulate fetal surfactant production, drastically reducing Neonatal Respiratory Distress Syndrome (RDS) and intraventricular haemorrhage.",
        [
            ("Antenatal corticosteroid (e.g., IM dexamethasone)", True),
            ("IV oxytocin infusion", False),
            ("Oral misoprostol 600 mcg", False),
            ("IM ergometrine 0.5 mg", False),
        ],
    ),
    (
        "On postpartum day 4 following prolonged rupture of membranes and emergency CS, a mother develops fever 38.9 C, foul-smelling lochia, chills, and a tender subinvoluted uterus. What is the priority management?",
        "Fever >=38 C after day 1, foul lochia, and uterine tenderness confirm puerperal sepsis / endometritis—a leading cause of maternal death. Obtain swabs/blood cultures if available, start prompt broad-spectrum IV antibiotics (e.g., ampicillin + gentamicin + metronidazole), IV fluids, and close sepsis monitoring.",
        [
            ("Advise warm herbal sitz baths alone", False),
            ("Stop breastfeeding permanently and restrict fluids", False),
            ("Discharge with oral multivitamins only", False),
            ("Escalate urgently for broad-spectrum IV antibiotics, IV hydration, and cultures", True),
        ],
    ),
    (
        "A woman with 7 weeks amenorrhoea presents with acute unilateral lower abdominal pain, scanty dark vaginal spotting, shoulder-tip pain, BP 78/46 mmHg, and cervical motion tenderness. What condition is MOST likely?",
        "Amenorrhoea, unilateral pain, referred shoulder-tip pain (diaphragmatic irritation from haemoperitoneum), cervical motion tenderness, and shock define ruptured ectopic pregnancy—requiring urgent IV resuscitation, blood crossmatch, and emergency surgery.",
        [
            ("Normal early pregnancy implantation", False),
            ("Ruptured ectopic pregnancy with haemoperitoneum", True),
            ("Hyperemesis gravidarum", False),
            ("Mild urinary tract infection", False),
        ],
    ),
    (
        "Under Ghana's PMTCT guidelines, what is the recommended feeding counseling for an HIV-positive mother who is consistently taking lifelong antiretroviral therapy (ART) with viral suppression and lacks safe, affordable replacement feeding?",
        "Exclusive breastfeeding for the first 6 months (combined with maternal ART and infant antiretroviral prophylaxis) gives the highest HIV-free survival in low-resource settings, avoiding deadly diarrhoeal illness from mixed feeding or unsafe formula.",
        [
            ("Mixed feeding with porridge and breastmilk from week 2", False),
            ("Giving plain cow's milk immediately from day 1", False),
            ("Exclusive breastfeeding for 6 months alongside maternal ART and infant prophylaxis", True),
            ("Withholding all fluids until baby turns 3 months", False),
        ],
    ),
    (
        "After a difficult forceps delivery, inspection reveals a perineal laceration extending completely through the external and internal anal sphincter muscles, leaving rectal mucosa intact (third-degree tear). Where should this tear be repaired?",
        "Third- and fourth-degree perineal tears involve the anal sphincter complex/rectal mucosa and require proper lighting, regional/general anaesthesia, aseptic technique, specialist surgical repair, broad-spectrum antibiotics, and stool softeners to prevent faecal incontinence.",
        [
            ("In the operating theatre by an experienced clinician under adequate anaesthesia with antibiotics and stool softeners", True),
            ("Left unsutured to heal naturally by sitting in warm water", False),
            ("Sutured superficially on the floor with non-absorbable twine", False),
            ("Discharged immediately without informing the mother", False),
        ],
    ),
    (
        "Two hours after birth, a macrosomic 4.6 kg newborn of a gestational diabetic mother is jittery, lethargic, and has a heel-stick blood glucose of 1.8 mmol/L. What is the immediate priority?",
        "Infants of diabetic mothers have persistent fetal hyperinsulinaemia causing dangerous neonatal hypoglycaemia after cord clamping. Immediate skin-to-skin warmth and urgent feeding or IV 10% dextrose bolus (if symptomatic/unable to feed) prevent hypoxic brain injury and seizures.",
        [
            ("Keep baby naked in a cold cot and recheck in 6 hours", False),
            ("Administer infant insulin subcutaneously", False),
            ("Give plain boiled tap water only", False),
            ("Initiate urgent feeding or IV 10% dextrose per neonatal protocol and maintain warmth", True),
        ],
    ),
    (
        "Three weeks postpartum, a mother cries daily, feels worthless, sleeps poorly even when her baby sleeps, and tells the midwife 'My baby would be better off without me.' How does this differ from 'baby blues'?",
        "Postpartum 'baby blues' peak days 3 to 5 and resolve spontaneously within 2 weeks. Persistent low mood, guilt, hopelessness, or suicidal ideation beyond 2 weeks indicates postpartum depression—requiring urgent mental health evaluation, safety assessment, and family support.",
        [
            ("It is normal baby blues requiring no follow-up", False),
            ("Symptoms persisting past 2 weeks with hopelessness indicate postpartum depression requiring urgent referral", True),
            ("It is simple iron-deficiency fatigue cured by tea", False),
            ("She should be scolded for lacking maternal gratitude", False),
        ],
    ),
    (
        "While lying flat on her back during a 35-week antenatal ultrasound, a pregnant woman becomes pale, dizzy, and her BP drops to 82/50 mmHg. What is the FIRST bedside maneuver?",
        "Supine hypotensive syndrome occurs when the heavy gravid uterus compresses the inferior vena cava (IVC), slashing venous return and cardiac output. Simply tilting the mother to her LEFT lateral side immediately restores venous return and BP.",
        [
            ("Infuse IV epinephrine 1 mg immediately", False),
            ("Elevate both legs straight upward while keeping her flat", False),
            ("Turn her promptly onto her left lateral side (left uterine displacement)", True),
            ("Prepare immediately for general anaesthesia", False),
        ],
    ),
    (
        "On day 10 postpartum, a breastfeeding mother presents with a tender, hot, wedge-shaped reddened area on her left breast, fever 38.6 C, and flu-like body aches (acute lactational mastitis). What key breastfeeding advice should accompany antibiotics and analgesics?",
        "Emptying the affected breast frequently through continued breastfeeding or gentle expression clears milk stasis, relieves pressure, and helps prevent progression to a breast abscess. Stopping breastfeeding abruptly worsens engorgement and abscess risk.",
        [
            ("Continue frequent breastfeeding/emptying of the affected breast alongside prescribed antibiotics and analgesia", True),
            ("Stop breastfeeding from both breasts permanently today", False),
            ("Bind both breasts tightly with dry bandages for 1 week", False),
            ("Incise the non-fluctuant redness immediately at bedside", False),
        ],
    ),
    (
        "Six hours after normal delivery, a mother has heavier-than-expected lochia and her uterine fundus feels firm but is displaced upward above the umbilicus and shifted to the RIGHT. What is the FIRST nursing action?",
        "A firm uterus displaced upward and to the right signals a distended bladder preventing full lower-segment contraction and increasing PPH risk. Assisting her to void (or straight catheterizing if unable) immediately allows the uterus to settle centrally and lowers bleeding.",
        [
            ("Administer high-dose morphine stat", False),
            ("Repeat vaginal packing immediately", False),
            ("Call immediately for emergency hysterectomy", False),
            ("Assist the mother to empty her bladder (or catheterize if unable) and recheck fundal position", True),
        ],
    ),
    (
        "A woman at 37 weeks with prolonged pre-labour rupture of membranes (24 hours) develops fever 38.5 C, maternal pulse 116 bpm, fetal tachycardia 172 bpm, and foul-smelling amniotic fluid. What condition requires urgent antibiotics and expedited delivery?",
        "Maternal fever, fetal/maternal tachycardia, uterine tenderness, and foul amniotic fluid define chorioamnionitis (intra-amniotic infection)—a serious maternal-neonatal sepsis risk demanding prompt IV broad-spectrum antibiotics and expedited delivery.",
        [
            ("Normal onset of latent labour", False),
            ("Chorioamnionitis: start urgent broad-spectrum IV antibiotics and expedite delivery", True),
            ("Mild urinary bladder spasm", False),
            ("Benign physiologic hydramnios", False),
        ],
    ),
]

QUESTIONS.extend([
    (
        "A woman with regular 28-day menstrual cycles reports her Last Menstrual Period (LMP) started on March 15, 2026. Using Naegele's Rule, what is her Estimated Date of Delivery (EDD)?",
        "Naegele's Rule adds 7 days to the first day of the LMP and subtracts 3 months (or adds 9 months): March 15 + 7 days = March 22; minus 3 months = December 22, 2026.",
        [
            ("December 8, 2026", False),
            ("December 22, 2026", True),
            ("November 22, 2026", False),
            ("January 15, 2027", False),
        ],
    ),
    (
        "During routine antenatal palpation of a healthy singleton pregnancy, the uterine fundus sits cleanly at the level of the mother's UMBILICUS. Approximately what gestational age does this landmark indicate?",
        "Standard abdominal landmarks: ~12 weeks just palpable above symphysis pubis, ~16 weeks midway between symphysis and umbilicus, ~20 weeks at the umbilicus, and ~36 weeks near the xiphisternum.",
        [
            ("20 weeks gestation", True),
            ("12 weeks gestation", False),
            ("30 weeks gestation", False),
            ("36 weeks gestation", False),
        ],
    ),
    (
        "Which Leopold's maneuver specifically locates the smooth, firm curve of the fetal BACK so the midwife knows the exact spot to place a Pinard fetoscope?",
        "The second Leopold's maneuver palpates along both lateral sides of the uterus—one hand stabilizes while the other identifies the smooth convex fetal back versus irregular knobs of small parts (limbs).",
        [
            ("First maneuver (fundal grip)", False),
            ("Third maneuver (Pawlik's grip)", False),
            ("Second maneuver (umbilical/lateral grip)", True),
            ("Fourth maneuver (pelvic grip)", False),
        ],
    ),
    (
        "During active labour monitoring, the midwife detects repeated LATE decelerations on the fetal heart trace (starting after contraction onset and returning to baseline after the contraction ends). What is the FIRST response?",
        "Late decelerations signify uteroplacental insufficiency and fetal hypoxia. Immediately turn the mother to her left lateral side, discontinue any oxytocin infusion, give IV fluid bolus and supplemental oxygen, and summon the obstetrician urgently.",
        [
            ("Increase oxytocin infusion rate to shorten labour", False),
            ("Leave the mother flat supine and recheck in 1 hour", False),
            ("Encourage forceful pushing at 5 cm dilatation", False),
            ("Stop oxytocin, position mother left lateral, give oxygen/IV fluids, and escalate urgently", True),
        ],
    ),
    (
        "Sudden abrupt V-shaped drops in fetal heart rate occurring unpredictably during contractions (variable decelerations) typically indicate:",
        "Variable decelerations reflect transient umbilical cord compression. Change maternal position (side-to-side or knee-chest), stop oxytocin, inspect for overt cord prolapse, and notify the medical team if persistent.",
        [
            ("Umbilical cord compression", True),
            ("Normal benign fetal sleep cycle", False),
            ("Maternal iron deficiency anaemia", False),
            ("Healthy fetal breathing movements", False),
        ],
    ),
    (
        "A 33-week pre-eclamptic woman has sustained severe hypertension of 178/118 mmHg on two checks 15 minutes apart. Which antihypertensive class is standard FIRST-line in Ghana STG to prevent maternal stroke?",
        "Urgent BP reduction (target ~140–150/90–100 mmHg, never plummeting precipitously) uses IV hydralazine, IV labetalol, or immediate-release oral nifedipine while monitoring fetal heart rate closely.",
        [
            ("Oral enalapril (ACE inhibitor)", False),
            ("IV hydralazine (or IV labetalol / oral nifedipine)", True),
            ("High-dose oral furosemide bolus", False),
            ("Subcutaneous epinephrine", False),
        ],
    ),
    (
        "A severe pre-eclamptic patient develops persistent right upper quadrant/epigastric pain, dark tea-coloured urine, LDH spike, AST 240 U/L, and platelets 48 x 10^9/L. What syndrome is diagnosed?",
        "HELLP syndrome stands for Haemolysis, Elevated Liver enzymes, and Low Platelets—a life-threatening variant of severe pre-eclampsia carrying high risks of hepatic rupture, DIC, and eclampsia requiring urgent stabilization and expedited delivery.",
        [
            ("Gestational cholestasis only", False),
            ("Normal heartburn of pregnancy", False),
            ("HELLP syndrome", True),
            ("Benign physiologic anaemia", False),
        ],
    ),
    (
        "A 10-week pregnant woman admitted with hyperemesis gravidarum has lost 8% body weight, dry mucous membranes, and 4+ ketonuria. Before starting IV dextrose infusion, which vitamin MUST be given?",
        "Prolonged vomiting depletes thiamine (Vitamin B1) stores rapidly. Giving IV dextrose before thiamine risks precipitating irreversible Wernicke's encephalopathy.",
        [
            ("Vitamin K", False),
            ("Vitamin D", False),
            ("Vitamin E", False),
            ("Thiamine (Vitamin B1)", True),
        ],
    ),
    (
        "A woman at 11 weeks amenorrhoea presents with dark vaginal bleeding passing clear grape-like vesicles, uterus palpated at 18 weeks size, absent FHR, and markedly elevated beta-hCG. What condition is MOST likely?",
        "Hydatidiform mole (molar pregnancy) shows uterus larger than dates, grape-like vesicles, 'snowstorm' ultrasound, and high beta-hCG. Requires uterine suction evacuation and serial beta-hCG surveillance (avoiding pregnancy 6–12 months) to exclude choriocarcinoma.",
        [
            ("Hydatidiform mole (molar pregnancy)", True),
            ("Normal twin gestation", False),
            ("Cervical ectropion", False),
            ("Late placenta praevia", False),
        ],
    ),
    (
        "What is the clinical purpose of calculating a Bishop Score before scheduling induction of labour?",
        "The Bishop score evaluates 5 cervical factors (dilatation, effacement, station, consistency, position) to predict whether the cervix is ripe/favourable for successful vaginal induction (score >=8 favours induction).",
        [
            ("Estimating newborn birthweight after delivery", False),
            ("Assessing cervical readiness/favourability prior to induction of labour", True),
            ("Diagnosing ectopic pregnancy at 6 weeks", False),
            ("Scoring neonatal respiratory distress", False),
        ],
    ),
    (
        "Which uterotonic medication is STRICTLY CONTRAINDICATED in a postpartum mother whose blood pressure is 162/104 mmHg?",
        "Ergometrine (methylergometrine) produces potent systemic vasoconstriction that can trigger catastrophic hypertensive crisis, intracerebral haemorrhage, or eclampsia. Use oxytocin or misoprostol instead.",
        [
            ("Oxytocin 10 IU IM", False),
            ("Misoprostol 600 mcg orally", False),
            ("Ergometrine (methylergometrine)", True),
            ("Ringer's Lactate IV", False),
        ],
    ),
    (
        "During oxytocin augmentation of labour, a mother develops 7 strong contractions within 10 minutes (tachysystole) and fetal heart rate drops to 98 bpm. What is the midwife's IMMEDIATE action?",
        "Uterine hyperstimulation compromises placental blood flow and risks uterine rupture and fetal asphyxia. Immediately TURN OFF the oxytocin infusion, turn mother left lateral, administer oxygen and IV fluid bolus, and notify the doctor.",
        [
            ("Double the oxytocin rate to finish delivery quickly", False),
            ("Apply fundal pressure during the next contraction", False),
            ("Turn the mother flat on her back", False),
            ("Stop the oxytocin infusion immediately, position left lateral, and alert the doctor", True),
        ],
    ),
    (
        "Following vigorous traction on the umbilical cord before placental separation, a beefy-red mass protrudes through the introitus, the uterine fundus disappears from the abdomen, and maternal BP plummets to 66/40 mmHg. What happened?",
        "Acute uterine inversion turns the uterus inside-out causing sudden neurogenic and haemorrhagic shock. Summon emergency theatre help, stop uterotonics, keep placenta attached during urgent manual replacement (Johnson maneuver) under anaesthesia, then restore tone.",
        [
            ("Acute uterine inversion requiring immediate resuscitation and manual replacement", True),
            ("Simple vaginal haematoma", False),
            ("Normal placental delivery with mild spasm", False),
            ("Cervical polyp prolapse", False),
        ],
    ),
    (
        "Which clinical finding MOST reliably differentiates TRUE labour from false (Braxton Hicks) contractions?",
        "True labour contractions occur at regular shortening intervals, increase in intensity/duration regardless of ambulation or rest, and produce progressive cervical dilatation and effacement.",
        [
            ("Irregular discomfort disappearing when walking or resting", False),
            ("Progressive cervical dilatation and effacement", True),
            ("Pain strictly confined to the upper abdomen only", False),
            ("Complete absence of cervical change after 4 hours", False),
        ],
    ),
    (
        "A mother on postpartum day 9 reports her discharge changed back from pinkish-brown serosa to heavy bright-red bleeding with clots and mild pelvic cramps. What does this signify?",
        "Normal lochia progresses rubra (days 1–3/4) -> serosa (days 4–10) -> alba (days 10–14+). Returning to heavy bright-red bleeding signals secondary postpartum haemorrhage (often retained placental tissue, endometritis, or subinvolution) needing prompt assessment.",
        [
            ("Normal lochia alba transition", False),
            ("Normal resumption of fertile ovulation", False),
            ("Secondary PPH suggesting retained products, subinvolution, or infection", True),
            ("Harmless urinary residue", False),
        ],
    ),
    (
        "At 1 minute of life, a newborn has HR 128 bpm, loud strong cry, active flexed limbs, sneezes vigorously on stimulation, and pink trunk with bluish hands and feet. What is the APGAR score?",
        "HR >100 = 2; strong cry = 2; active motion = 2; vigorous reflex sneeze = 2; acrocyanosis (pink body, blue extremities) = 1. Total = 2 + 2 + 2 + 2 + 1 = 9/10.",
        [
            ("7/10", False),
            ("8/10", False),
            ("10/10", False),
            ("9/10", True),
        ],
    ),
    (
        "When assessing newborn adaptation after birth, which clinical rule governs APGAR scoring and neonatal resuscitation?",
        "Never wait for the 1-minute APGAR score to begin resuscitation! If an infant is apnoeic, gasping, or limp at birth, start Golden Minute drying/stimulation and PPV immediately; APGAR tracks response at 1 and 5 minutes.",
        [
            ("Never delay resuscitation waiting for the 1-minute APGAR score", True),
            ("Delay bag-mask ventilation until 5-minute APGAR drops below 3", False),
            ("Record APGAR only for Caesarean deliveries", False),
            ("Assign APGAR 10 whenever heart rate alone exceeds 100 bpm", False),
        ],
    ),
    (
        "Which set of benefits makes Kangaroo Mother Care (KMC) lifesaving for stable preterm or low-birth-weight infants (<2.0 kg)?",
        "Continuous upright skin-to-skin contact directly on the caregiver's chest combined with exclusive breastmilk prevents hypothermia and apnoea, reduces infection, stabilizes heart rate, and accelerates weight gain.",
        [
            ("Allows cold open-air exposure to toughen immunity", False),
            ("Prevents hypothermia/apnoea, promotes exclusive breastfeeding, bonding, and healthy weight gain", True),
            ("Replaces newborn Vitamin K and immunizations", False),
            ("Eliminates the need for maternal warmth", False),
        ],
    ),
    (
        "Within the first hour after birth in Ghana, which ophthalmic prophylaxis prevents blinding gonococcal or chlamydial ophthalmia neonatorum?",
        "Applying 1% tetracycline (or erythromycin) sterile eye ointment once inside the lower conjunctival sac from inner to outer canthus within 1 hour protects newborns exposed during vaginal passage.",
        [
            ("Breastmilk drops instilled hourly for 1 week", False),
            ("Dilute saline rinse once on day 3", False),
            ("1% tetracycline (or erythromycin) eye ointment within 1 hour of birth", True),
            ("Alcohol-based antiseptic dabbed on eyelids", False),
        ],
    ),
    (
        "Why is intramuscular Vitamin K1 (phytomenadione) given routinely into the vastus lateralis shortly after birth?",
        "Newborns are born with sterile guts lacking Vitamin K-producing bacteria and low placental Vitamin K transfer, leaving them prone to fatal Vitamin K Deficiency Bleeding (Haemorrhagic Disease of the Newborn).",
        [
            ("To accelerate umbilical cord falling off within 24 hours", False),
            ("To treat physiological jaundice directly", False),
            ("To prevent newborn thrush infections", False),
            ("To prevent Vitamin K Deficiency Bleeding (Haemorrhagic Disease of the Newborn)", True),
        ],
    ),
    (
        "A mother is diagnosed with a postpartum Deep Vein Thrombosis (DVT) on day 3 after Caesarean section. Which nursing statement about breastfeeding during heparin/LMWH therapy is ACCURATE?",
        "Unfractionated heparin and low-molecular-weight heparin (LMWH) are large molecules that do NOT pass significantly into breastmilk and are safe during breastfeeding; encourage continued feeding alongside anticoagulation and zero calf massage.",
        [
            ("LMWH/heparin anticoagulation is safe while breastfeeding; avoid massaging the affected leg", True),
            ("Stop breastfeeding permanently because heparin poisons breastmilk", False),
            ("Massage the swollen calf every 2 hours while feeding", False),
            ("Remain strictly dehydrated to shrink clot size", False),
        ],
    ),
    (
        "A woman at 10 weeks gestation presents with light vaginal spotting, mild cramps, a CLOSED cervical os on speculum exam, and live fetal heartbeat on ultrasound. How is this classified?",
        "Vaginal bleeding before viability with a CLOSED cervical os and live fetus defines threatened miscarriage—managed conservatively with reassurance, warning-sign counseling, and follow-up rather than immediate evacuation.",
        [
            ("Incomplete miscarriage", False),
            ("Threatened miscarriage", True),
            ("Inevitable miscarriage", False),
            ("Complete miscarriage", False),
        ],
    ),
    (
        "Secondary postpartum haemorrhage (PPH) is defined as excessive vaginal bleeding occurring during which window after delivery?",
        "Primary PPH occurs within the first 24 hours post-delivery; secondary PPH occurs anytime between 24 hours and 6 weeks (42 days) postpartum.",
        [
            ("Within the first 2 hours after birth only", False),
            ("Between 12 hours and 24 hours after birth only", False),
            ("Between 24 hours and 6 weeks (42 days) postpartum", True),
            ("After 12 weeks postpartum exclusively", False),
        ],
    ),
    (
        "Which fetal/neonatal complications are MOST strongly associated with uncontrolled Gestational Diabetes Mellitus (GDM)?",
        "Maternal hyperglycaemia drives excess glucose across the placenta causing fetal hyperinsulinaemia, leading to macrosomia (>4 kg), shoulder dystocia, neonatal hypoglycaemia after birth, RDS, and hyperbilirubinaemia.",
        [
            ("Severe microcephaly and chronic dehydration", False),
            ("Placental malaria and vitamin C deficiency", False),
            ("Post-maturity weight loss under 1.5 kg", False),
            ("Macrosomia, shoulder dystocia, neonatal hypoglycaemia, and respiratory distress", True),
        ],
    ),
    (
        "On postpartum day 3, a new mother's breasts feel bilaterally full, firm, tight, shiny, and slightly warm with NO fever and NO localized red wedge. What is the BEST advice?",
        "Symmetrical bilateral fullness on days 3–4 without fever or focal wedge redness is normal physiological breast engorgement. Frequent feeding/emptying, warm compress briefly before feeding (for let-down), and cool compresses between feeds resolve engorgement safely.",
        [
            ("Frequent breastfeeding/emptying, warm compress briefly before feeds, and cool compress between feeds", True),
            ("Stop breastfeeding immediately for 7 days", False),
            ("Apply ice directly inside the infant's mouth", False),
            ("Start IV triple antibiotics for breast abscess", False),
        ],
    ),
])

QUESTIONS.extend([
    (
        "A term newborn delivered through thick meconium-stained amniotic fluid is limp and NOT breathing at birth (non-vigorous). Under current WHO/NRP guidelines, what is the CORRECT resuscitation approach?",
        "Routine endotracheal intubation and tracheal suctioning are no longer recommended solely for meconium-stained fluid because they delay lifesaving ventilation. Immediately dry/warm, clear visible obstructive secretions gently from mouth/nose if present, and begin bag-and-mask PPV within the first Golden Minute if apnoeic/gasping.",
        [
            ("Delay all ventilation for 3 minutes to perform deep blind suctioning", False),
            ("Slap the baby upside down aggressively", False),
            ("Skip routine endotracheal suction; warm, clear obstructed airway gently if needed, and start PPV within 60 seconds", True),
            ("Give oral dextrose water before drying", False),
        ],
    ),
    (
        "Why does haemoglobin normally dip slightly during the second trimester of a healthy pregnancy ('physiological anaemia of pregnancy')?",
        "Maternal plasma volume expands dramatically (~45–50%) while red blood cell mass increases more modestly (~20–30%), producing natural haemodilution. Per WHO criteria, anaemia is Hb <11.0 g/dL (1st/3rd tri; <10.5 g/dL 2nd tri) and severe anaemia is <7.0 g/dL.",
        [
            ("Plasma volume expands faster than red blood cell mass (haemodilution)", True),
            ("The bone marrow completely stops producing red cells in pregnancy", False),
            ("Pregnancy normally causes continuous internal liver bleeding", False),
            ("Healthy pregnant women require zero dietary iron", False),
        ],
    ),
    (
        "On a normal uncomplicated postpartum course, at roughly what daily rate does the uterine fundus involute back down into the true pelvis?",
        "Immediately after birth the fundus lies near the umbilicus, descending steadily by roughly 1 cm (about 1 fingerbreadth) per day until it is no longer palpable abdominally by days 10 to 14 postpartum.",
        [
            ("5 cm per day—vanishing by day 2", False),
            ("Remains at the umbilicus for 6 full weeks", False),
            ("Rises upward by 2 cm daily", False),
            ("Approximately 1 cm (1 fingerbreadth) per day, becoming non-palpable around days 10–14", True),
        ],
    ),
    (
        "On the classic modified WHO/GHS partograph, what is the minimum expected rate of cervical dilatation once a woman enters the active phase of first-stage labour?",
        "Classic modified partographs plot active labour starting at 4 cm dilatation along the Alert Line at a minimum slope of 1 cm/hour. Crossing rightward toward the Action Line (4 hours right) flags slow/obstructed progress requiring urgent review.",
        [
            ("0.2 cm per hour", False),
            ("1 cm per hour", True),
            ("3 cm per hour", False),
            ("4 cm every 20 minutes", False),
        ],
    ),
    (
        "During an assisted vaginal breech delivery after the fetal body and shoulders have emerged, which classic maneuver safely flexes and delivers the AFTERCOMING fetal head?",
        "The Mauriceau-Smellie-Veit maneuver maintains head flexion using finger pressure on the maxilla/cheekbones alongside gentle traction over the shoulders (plus suprapubic pressure if needed) to protect the fragile cervical spine and brainstem—whereas Lovset's maneuver delivers extended arms.",
        [
            ("Mauriceau-Smellie-Veit maneuver", True),
            ("McRoberts hyperflexion alone", False),
            ("Brandt-Andrews cord traction", False),
            ("Credé violent fundal squeezing", False),
        ],
    ),
    (
        "During vaginal pelvimetry, a midwife measures the diagonal conjugate (lower edge of symphysis pubis to sacral promontory) as 12.5 cm. How is the true obstetric conjugate estimated?",
        "Subtract 1.5 to 2.0 cm from the diagonal conjugate to estimate the obstetric conjugate—the narrowest true AP inlet diameter through which the fetal head must descend (12.5 - 1.5/2.0 = ~10.5 to 11.0 cm).",
        [
            ("Add 3 cm to the diagonal conjugate", False),
            ("Multiply the diagonal conjugate by 2", False),
            ("Subtract 1.5 to 2.0 cm from the diagonal conjugate", True),
            ("Both diameters are always identically equal", False),
        ],
    ),
    (
        "Which complication cluster specifically threatens a post-term pregnancy lasting beyond 42 completed weeks?",
        "Ageing placental calcification degrades nutrient and oxygen transfer, producing oligohydramnios (cord compression), meconium-stained liquor/aspiration, macrosomia (if placenta remains vigorous), dysmaturity, and increased stillbirth risk.",
        [
            ("Hyperemesis gravidarum exclusively", False),
            ("Early ectopic implantation", False),
            ("Severe neural tube defect onset", False),
            ("Placental insufficiency, oligohydramnios, meconium aspiration, macrosomia, and stillbirth", True),
        ],
    ),
    (
        "A woman at 12 weeks presents after an unsafe termination attempt with fever 39.2 C, rigors, foul vaginal bleeding, tender uterus, and open cervical os (septic incomplete miscarriage). What is the FIRST priority?",
        "Sepsis with shock kills rapidly if delayed. Secure IV access, send blood/swab cultures, administer immediate broad-spectrum IV antibiotics and IV crystalloids FIRST to stabilize, then perform prompt uterine evacuation (MVA) to remove the infected retained tissue.",
        [
            ("Send home with oral paracetamol only", False),
            ("Start broad-spectrum IV antibiotics and IV fluids promptly, then expedite uterine evacuation (MVA)", True),
            ("Withhold antibiotics until fever drops on its own", False),
            ("Pack the vagina tightly and wait 1 week", False),
        ],
    ),
    (
        "Under updated WHO/GHS Primary PPH bundle guidelines (supported by the WOMAN trial), what is the correct dose and timing for IV tranexamic acid (TXA) alongside uterotonics?",
        "Administer 1 g (100 mg/mL) IV tranexamic acid slowly over 10 minutes as soon as possible and strictly within 3 hours of delivery; repeat a second 1 g dose if bleeding continues past 30 minutes or restarts within 24 hours.",
        [
            ("1 g IV slowly over 10 minutes within 3 hours of birth (may repeat once if bleeding persists)", True),
            ("10 g IV rapid push 48 hours after birth", False),
            ("250 mg orally only after blood transfusion finishes", False),
            ("Contraindicated in all vaginal deliveries", False),
        ],
    ),
    (
        "A postpartum mother bleeding heavily has HR 122 bpm and systolic BP 96 mmHg. Calculate her obstetric Shock Index (SI) and interpret it.",
        "Shock Index = HR / SBP = 122 / 96 = 1.27. Normal obstetric SI is 0.7 to <0.9. Values >=0.9 strongly warn of significant hypovolaemia/occult shock (and >=1.4 flags urgent transfusion/resuscitation threshold) BEFORE SBP plummets below 90 mmHg.",
        [
            ("0.79 — reassuring normal finding", False),
            ("0.45 — mild dehydration only", False),
            ("1.27 — abnormal (>=0.9), warning of significant obstetric haemorrhage and shock", True),
            ("2.10 — normal postpartum tachycardia", False),
        ],
    ),
    (
        "A healthy woman who gave birth 3 weeks ago and is exclusively breastfeeding asks for Combined Oral Contraceptive pills (COCs). Why should the midwife recommend an alternative method?",
        "Oestrogen in COCs increases postpartum thromboembolism (VTE) risk sharply and suppresses breastmilk production. Offer progestin-only pills (POPs), implants, DMPA (after 6 wks), IUD, or barrier condoms instead.",
        [
            ("They guarantee zero protection against pregnancy", False),
            ("Oestrogen raises VTE risk and reduces breastmilk supply; offer progestin-only or non-hormonal options", True),
            ("They cure postpartum anaemia instantly", False),
            ("Contraception is unsafe for 2 full years postpartum", False),
        ],
    ),
    (
        "A preterm 32-week neonate exhibits nasal flaring, loud expiratory grunting, marked intercostal retractions, and RR 70/min within 2 hours of birth. What physiological problem causes the grunting sound?",
        "Expiratory grunting is the infant's instinctive attempt to close the glottis partially during exhalation, generating intrinsic Positive End-Expiratory Pressure (PEEP) to stop surfactant-deficient alveoli from collapsing completely (atelectasis).",
        [
            ("Normal joyful newborn cooing", False),
            ("Acute teething discomfort", False),
            ("Mild hunger hiccups", False),
            ("Closing the glottis to keep alveoli open (intrinsic PEEP) in respiratory distress/RDS", True),
        ],
    ),
    (
        "While caring for a term newborn receiving continuous phototherapy for hyperbilirubinaemia, which nursing intervention is ESSENTIAL?",
        "Always shield both eyes with opaque eye patches (removed briefly during feeds for bonding/checks) to prevent retinal phototoxicity, avoid oily lotions (burn risk), monitor temperature/hydration, turn every 2 hours, and continue frequent breastfeeding to flush bilirubin in stool.",
        [
            ("Apply opaque eye shields, avoid oily lotions, monitor hydration/temp, reposition q2h, and keep breastfeeding", True),
            ("Coat skin generously with thick palm oil under bright lamps", False),
            ("Stop breastfeeding completely and leave eyes uncovered", False),
            ("Keep baby wrapped heavily under wool blankets over the skin", False),
        ],
    ),
    (
        "An antenatal booking rapid syphilis test (RPR/treponemal test) comes back reactive in a 22-week pregnant woman. Which FIRST-line antibiotic prevents congenital syphilis and stillbirth?",
        "IM benzathine penicillin G is the gold-standard treatment that crosses the placenta effectively to cure both mother and fetus—always counsel partner testing/treatment and avoid tetracyclines/doxycycline in pregnancy.",
        [
            ("Oral doxycycline for 14 days", False),
            ("No treatment until baby turns 6 months", False),
            ("IM benzathine penicillin G (plus partner treatment)", True),
            ("Topical hydrocortisone cream", False),
        ],
    ),
    (
        "Four days postpartum, a mother stops sleeping completely, speaks rapidly with bizarre paranoia, and hears voices commanding her to throw her baby out the window. What diagnosis requires IMMEDIATE psychiatric emergency care?",
        "Postpartum psychosis typically strikes abruptly in the first 1 to 2 weeks postpartum with hallucinations, delusions, mania, and acute infanticide/suicide risk. NEVER leave the mother unsupervised with the baby; initiate urgent psychiatric admission and stabilization.",
        [
            ("Mild transient baby blues", False),
            ("Simple postpartum fatigue", False),
            ("Normal lactational mood fluctuation", False),
            ("Postpartum psychosis — immediate safety supervision and emergency psychiatric referral", True),
        ],
    ),
    (
        "A midwife examines a newborn's head 12 hours after a vacuum-assisted delivery and finds a firm fluid swelling on the right parietal bone that DOES NOT cross the sagittal suture line. How is this distinguished from caput succedaneum?",
        "Cephalohematoma is subperiosteal bleeding bounded strictly by suture lines (often appears hours after birth, resolves slowly over weeks, and raises risk of neonatal jaundice as blood breaks down). Caput succedaneum is superficial oedema crossing suture lines.",
        [
            ("Caput succedaneum — crosses sutures and needs incision", False),
            ("Cephalohematoma — subperiosteal bleed confined within suture lines; monitor closely for jaundice", True),
            ("Depressed skull fracture — massage firmly flat", False),
            ("Spina bifida cystica", False),
        ],
    ),
    (
        "The moment membranes rupture during labour, a woman experiences sudden bright-red painless bleeding accompanied by immediate acute fetal bradycardia (70 bpm) while maternal BP remains normal (118/74 mmHg). What rare emergency is likely?",
        "Ruptured vasa praevia tears unprotected fetal umbilical vessels crossing the cervical os—the blood loss is FETAL (tiny circulating volume!), explaining sudden fetal distress/bradycardia while maternal haemodynamics appear normal. Requires immediate emergency CS and neonatal resuscitation.",
        [
            ("Ruptured vasa praevia (acute fetal haemorrhage — immediate emergency CS)", True),
            ("Normal bloody show", False),
            ("Placental abruption exclusively", False),
            ("Mild cervical polyp bleeding", False),
        ],
    ),
    (
        "A primigravida with Type III Female Genital Mutilation (infibulation) enters active second-stage labour with tight scarred labial tissue obstructing crowning. What is the safe clinical management?",
        "Skilled defibulation (opening the fused anterior scar carefully under local/regional analgesia with aseptic repair of cut edges) allows safe delivery without massive tearing, fistulae, or fetal hypoxia. Never re-infibulate postpartum.",
        [
            ("Apply heavy fundal pressure to force delivery through scar tissue", False),
            ("Leave obstructed completely for 24 hours", False),
            ("Perform careful defibulation under analgesia and counsel never to re-infibulate", True),
            ("Discharge home to deliver unassisted", False),
        ],
    ),
    (
        "Under WHO/GHS Comprehensive Post-Abortion Care standards, why is Manual Vacuum Aspiration (MVA) preferred over sharp metal curettage (D&C) for first-trimester incomplete miscarriage?",
        "MVA uses gentle handheld suction rather than sharp scraping, dramatically lowering rates of uterine perforation, cervical trauma, blood loss, and infection while requiring less anaesthesia and operating safely at district facilities.",
        [
            ("MVA guarantees mandatory general anaesthesia every time", False),
            ("MVA carries 10 times higher perforation risk", False),
            ("MVA is restricted solely to third-trimester deliveries", False),
            ("MVA has lower perforation, bleeding, and infection risks with minimal anaesthesia needs", True),
        ],
    ),
    (
        "When assessing healing of a postpartum episiotomy incision using the REEDA scale, what do the letters stand for?",
        "REEDA systematically documents perineal healing and detects early breakdown/infection: Redness, Edema, Ecchymosis (bruising), Discharge, and Approximation (wound edges cleanly closed).",
        [
            ("Respiration, Energy, Edema, Diet, Apgar", False),
            ("Redness, Edema, Ecchymosis, Discharge, Approximation", True),
            ("Rupture, Erythema, Effacement, Dilatation, Assessment", False),
            ("Reflexes, Elasticity, Enzymes, Drugs, Anaemia", False),
        ],
    ),
    (
        "What daily dose of oral folic acid is recommended preconceptionally and through the first 12 weeks for a low-risk Ghanaian woman to prevent neural tube defects?",
        "Standard primary prophylaxis is 400 mcg (0.4 mg) folic acid daily starting before conception through the end of the first trimester. High-risk women (previous NTD-affected pregnancy or taking certain anticonvulsants) require 4 to 5 mg daily.",
        [
            ("400 mcg (0.4 mg) daily (high-risk women require 4–5 mg daily)", True),
            ("10 mcg once monthly", False),
            ("50 mg three times daily", False),
            ("Folic acid is harmful in the first trimester", False),
        ],
    ),
    (
        "A woman at 31 weeks gestation presents with preterm contractions, fever 38.8 C, maternal tachycardia, fetal tachycardia 176 bpm, and foul amniotic fluid (chorioamnionitis). Why are tocolytics strictly CONTRAINDICATED?",
        "Suppressing contractions in active intra-amniotic infection traps bacteria inside the uterus, rapidly causing lethal maternal septic shock and fetal demise. Treat with IV broad-spectrum antibiotics and expedite safe delivery.",
        [
            ("Because tocolytics cure fever immediately alone", False),
            ("Because delaying delivery in chorioamnionitis worsens fatal maternal-fetal sepsis", True),
            ("Because preterm infants prefer infected fluid", False),
            ("Because tocolytics are given only after 42 weeks", False),
        ],
    ),
    (
        "Why does untreated hypothermia (<36.5 C) in a newborn rapidly trigger hypoglycaemia and metabolic acidosis?",
        "Cold stress drives norepinephrine release to metabolize brown adipose tissue for heat (non-shivering thermogenesis), rapidly consuming glucose and oxygen stores—generating hypoxia, anaerobic lactic acidosis, and depleted surfactant.",
        [
            ("Cold air strengthens lung surfactant permanently", False),
            ("Shivering increases blood glucose production steadily", False),
            ("Brown fat metabolism burns excess glucose and oxygen, provoking hypoglycaemia and acidosis", True),
            ("Newborns cannot suffer metabolic stress from cold", False),
        ],
    ),
    (
        "A mother with a documented history of severe brittle ASTHMA suffers refractory uterine atony postpartum despite oxytocin. Which uterotonic drug is strictly CONTRAINDICATED in her care?",
        "Carboprost (15-methyl prostaglandin F2-alpha) induces potent smooth-muscle bronchospasm and can trigger lethal status asthmaticus. Use misoprostol, tranexamic acid, bimanual compression, balloon tamponade, or ergometrine (only if normotensive) instead.",
        [
            ("Oral/sublingual misoprostol", False),
            ("Tranexamic acid 1 g IV", False),
            ("Oxytocin 10 IU IM", False),
            ("Carboprost (prostaglandin F2-alpha)", True),
        ],
    ),
    (
        "For a vigorous term newborn who cries immediately and does NOT require urgent resuscitation, what benefit supports delayed cord clamping (1 to 3 minutes after birth)?",
        "Waiting 1 to 3 minutes before clamping transfers valuable placental blood rich in red cells and iron, raising neonatal haematocrit and iron stores through infancy without elevating maternal PPH rates.",
        [
            ("Increases risk of maternal uterine rupture", False),
            ("Prevents skin-to-skin warmth", False),
            ("Boosts newborn iron stores and reduces early infant anaemia without raising PPH risk", True),
            ("Lowers APGAR scores permanently", False),
        ],
    ),
])

QUESTIONS.extend([
    (
        'A 32-week pregnant woman presents with a uterus measuring 38 cm symphysis-fundal height, tense shiny abdominal skin, and difficult-to-palpate fetal parts (confirmed polyhydramnios, AFI 27 cm). Which intrapartum risks require advance readiness?',
        'Excess amniotic fluid (often linked to maternal diabetes, twins, or congenital swallowing defects) predisposes to abrupt umbilical cord prolapse upon membrane rupture, malpresentation, placental abruption after rapid decompression, and severe atonic PPH.',
        [
            ('No complications; safe for unassisted home birth', False),
            ('Cord prolapse on rupture of membranes, malpresentation, placental abruption, and atonic PPH', True),
            ('Severe intrauterine oliguria exclusively', False),
            ('Spontaneous early uterine shrinkage by 10 cm', False),
        ],
    ),
    (
        'During antenatal ultrasound at 30 weeks, the Amniotic Fluid Index (AFI) measures 3.2 cm (severe oligohydramnios). Which fetal anomalies and labour risks are MOST closely associated?',
        'Critically low amniotic fluid (<5 cm) can stem from premature rupture of membranes (PROM), uteroplacental insufficiency/IUGR, or fetal renal agenesis/urinary obstruction—increasing variable decelerations from umbilical cord compression and pulmonary hypoplasia if prolonged.',
        [
            ('Cord compression (variable decelerations), IUGR, fetal renal anomalies, and pulmonary hypoplasia', True),
            ('Macrosomia over 5 kg in every case', False),
            ('Excess breastmilk production before birth', False),
            ('Complete immunity against placental abruption', False),
        ],
    ),
    (
        'A nulliparous mother in active labour complains of severe, relentless cramping low back pain between painful contractions with slow progress; abdominal palpation reveals a slight saucer-shaped hollow below the umbilicus. Which fetal position is suspected?',
        "Occiput Posterior (OP / 'back-to-back') position presses the hard fetal occiput directly against the maternal sacrum, causing intense backache and slower labour progress. Hands-and-knees posture, forward leaning, hip squeezes, and pelvic rocking aid rotation toward OA.",
        [
            ('Left Occiput Anterior (LOA)', False),
            ('Transverse shoulder lie', False),
            ('Occiput Posterior (OP)', True),
            ('Complete breech with flexed head', False),
        ],
    ),
    (
        'During vaginal examination in active labour, the midwife feels the fetal nose, orbital ridges, mouth, and chin (FACE presentation) with the chin resting posteriorly against the maternal sacrum (persistent mento-posterior). What is the safe mode of delivery?',
        'A mento-anterior face presentation can flex under the symphysis pubis for vaginal delivery, whereas a persistent mento-posterior chin cannot extend further backward across the sacrum—vaginal delivery is mechanically IMPOSSIBLE and requires Caesarean section.',
        [
            ('Encourage forceful pushing until delivery completes', False),
            ('Apply strong fundal pressure immediately', False),
            ('Rotate using a wooden spatula', False),
            ('Prepare for Caesarean section (persistent mento-posterior cannot deliver vaginally)', True),
        ],
    ),
    (
        'Why does a persistent BROW presentation at term require Caesarean delivery in a normal-sized maternal pelvis?',
        'Brow presentation engages the widest anteroposterior skull diameter—the mentovertical diameter (~13.5–14 cm)—which exceeds normal maternal pelvic capacity, causing obstructed labour and uterine rupture if unaddressed.',
        [
            ('Mentovertical diameter (~13.5–14 cm) is too large to pass through a normal pelvis', True),
            ('Suboccipitobregmatic diameter shrinks below 6 cm', False),
            ('The fetus always breathes air directly before birth', False),
            ('Oxytocin dissolves brow bones safely', False),
        ],
    ),
    (
        'Which fetal skull anteroposterior diameter engages during a normal, WELL-FLEXED vertex (occiput anterior) delivery at term?',
        'Full head flexion brings the chin onto the chest so the smallest engaging AP diameter—the suboccipitobregmatic (9.5 cm)—glides smoothly through the pelvic canal.',
        [
            ('Mentovertical (13.5–14 cm)', False),
            ('Suboccipitobregmatic (9.5 cm)', True),
            ('Occipitofrontal (11.5 cm)', False),
            ('Submentovertical (11.5 cm)', False),
        ],
    ),
    (
        'On postpartum day 4 after prolonged ruptured membranes, a mother has fever 38.9 C, chills, HR 116 bpm, foul-smelling lochia, and a boggy tender subinvoluted uterus. What is the priority management for puerperal sepsis (endometritis)?',
        'Puerperal sepsis is a leading cause of maternal death in Ghana. Obtain blood/cervical cultures if available without delaying treatment, establish IV access/fluids, give prompt broad-spectrum IV antibiotics (e.g., ampicillin + gentamicin + metronidazole per GHS STG), and assess for retained placental tissue.',
        [
            ('Give oral paracetamol and send home for 5 days', False),
            ('Advise douching with undiluted antiseptic bleach', False),
            ('Initiate prompt IV fluids and broad-spectrum IV antibiotics while evaluating for retained products', True),
            ('Stop breastfeeding permanently even if clinically unnecessary', False),
        ],
    ),
    (
        'A term newborn develops visible yellow jaundice across the face and upper chest just 14 HOURS after delivery. How MUST the midwife classify this jaundice?',
        'Any jaundice appearing WITHIN THE FIRST 24 HOURS of life is ALWAYS pathological—never harmless physiological jaundice! Suspect haemolytic disease (ABO/Rh incompatibility), G6PD deficiency, or early neonatal sepsis, and investigate urgently with bilirubin level and prompt phototherapy.',
        [
            ('Harmless normal physiological jaundice needing sunlight only', False),
            ('Routine breastfeeding hunger sign', False),
            ('Normal Vernix staining on cheeks', False),
            ('Pathological jaundice requiring urgent bilirubin testing, sepsis/haemolysis workup, and prompt treatment', True),
        ],
    ),
    (
        'A 4.4 kg macrosomic infant born to a mother with gestational diabetes becomes jittery, limp, and lets out a weak high-pitched cry 2 hours after birth. What is the FIRST bedside action?',
        'Large-for-gestational-age infants of diabetic mothers suffer rebound hyperinsulinaemic hypoglycaemia once maternal glucose cuts off. Check capillary blood glucose IMMEDIATELY (treat <2.6 mmol/L per protocol with early feeding or IV 10% dextrose bolus if symptomatic/severe) and keep warm.',
        [
            ('Check capillary blood glucose immediately and intervene promptly (feeding or IV 10% dextrose if severe)', True),
            ('Bathe in cool water for 10 minutes to wake the infant', False),
            ('Leave sleeping quietly for 6 hours before checking', False),
            ('Give oral salt water through a spoon', False),
        ],
    ),
    (
        'During vaginal examination on the partograph, fetal skull parietal bones overlap severely and CANNOT be pushed apart with gentle fingertip pressure (moulding graded +++). What does this signify?',
        'Normal moulding is 0 or + (bones touching) or ++ (overlapping but easily reducible). Irreducible severe overlapping (+++) warns strongly of Cephalopelvic Disproportion (CPD) and impending obstructed labour—escalate immediately for obstetric/CS review!',
        [
            ('Wide spacious pelvis assuring easy rapid birth', False),
            ('Severe irreducible moulding (+++) warning of CPD/obstructed labour requiring urgent escalation', True),
            ('Normal first-stage cervical ripening', False),
            ('Safe indication to double oxytocin drip rate', False),
        ],
    ),
    (
        "A mother in prolonged neglected labour develops a visible firm transverse groove across her lower abdomen (Bandl's ring), rising maternal pulse 128 bpm, extreme restlessness, and severe pain between contractions. What catastrophic event is imminent?",
        "A pathological retraction ring (Bandl's ring) forms where the thickened upper segment forcefully retracts upward against a dangerously stretched paper-thin lower uterine segment—classic sign of IMPENDING uterine rupture! STOP any oxytocin immediately, resuscitate, and rush for emergency CS.",
        [
            ('Imminent uterine rupture — stop oxytocin, resuscitate, and expedite emergency CS immediately', True),
            ('Normal Braxton Hicks cramp', False),
            ('Full engagement ready for routine forceps at home', False),
            ('Benign gastric gas distension', False),
        ],
    ),
    (
        'Despite active management of the third stage (oxytocin 10 IU IM and controlled cord traction), the placenta has NOT delivered after 35 minutes without heavy bleeding. What is the safe management for retained placenta?',
        'Avoid aggressive yanking on the cord (causes cord snap or fatal uterine inversion). Verify the bladder is empty, establish large-bore IV access, send crossmatch blood, and arrange urgent manual removal of the placenta in theatre under analgesia/anaesthesia with prophylactic antibiotics.',
        [
            ('Pull sharply on the cord until the placenta tears free', False),
            ('Discharge the mother home with oral iron tablets', False),
            ('Empty bladder, start IV access/crossmatch, avoid forceful pulling, and prepare manual removal under anaesthesia', True),
            ('Press violently downward on the upper abdomen with both elbows', False),
        ],
    ),
    (
        'While awaiting theatre during torrential refractory uterine atony bleeding postpartum, how does the midwife correctly execute internal bimanual uterine compression?',
        'Insert one sterile-gloved hand shaped as a closed fist into the anterior vaginal fornix pressing gently upward against the anterior uterine wall, while the outer abdominal hand folds and compresses the posterior uterine fundus downward—sandwiching the uterus firmly to clamp bleeding spiral arteries.',
        [
            ('Place one clenched fist in the posterior rectum', False),
            ('Massage only the upper chest wall firmly', False),
            ('Apply tourniquets tightly around both thighs', False),
            ('Press one fist inside the anterior vaginal fornix while the outer hand compresses the fundus downward', True),
        ],
    ),
    (
        'A midwife stabilizing a bleeding postpartum shock patient for referral applies a Non-Pneumatic Anti-Shock Garment (NASG). Which application and removal rule prevents fatal cardiovascular collapse?',
        'Apply segments from bottom UPWARD (ankles 1 -> calves 2 -> thighs 3 -> pelvis 4 -> abdomen 5–6). NEVER remove suddenly or top-down—remove strictly after bleeding stops AND vitals stay stable for >=2 hrs, starting from segment 1 (ankles) upward pausing 15 minutes between segments while checking BP/HR!',
        [
            ('Apply from ankles upward; remove slowly from ankles upward only once stable (15 min per segment check)', True),
            ('Apply starting at the chest downward; rip all straps off together in 5 seconds', False),
            ('Apply strictly around the neck for airway control', False),
            ('Keep only one thigh strapped loosely', False),
        ],
    ),
    (
        "During monochorionic twin pregnancy surveillance, ultrasound reveals one tiny pale donor twin with almost NO amniotic fluid ('stuck twin') beside a much larger plethoric recipient twin surrounded by polyhydramnios. Which complication is present?",
        'Abnormal vascular anastomoses inside a shared monochorionic placenta shunt blood unevenly from donor to recipient—causing Twin-to-Twin Transfusion Syndrome (TTTS). Requires urgent tertiary fetal-medicine referral due to high perinatal mortality for both twins.',
        [
            ('Normal dizygotic height difference', False),
            ('Twin-to-Twin Transfusion Syndrome (TTTS) requiring urgent specialist referral', True),
            ('Simple maternal calcium deficiency', False),
            ('Benign post-term weight gain', False),
        ],
    ),
    (
        'When inspecting the freshly cut umbilical cord stump immediately after birth, what vessel count is NORMAL, and what does a single umbilical artery alert the midwife to check?',
        'A normal cord contains 3 vessels: 2 thick-walled umbilical arteries (carrying deoxygenated blood from fetus to placenta) and 1 wider umbilical vein (oxygenated blood back to fetus). A 2-vessel cord (single umbilical artery) warrants screening for occult renal, cardiac, or chromosomal anomalies.',
        [
            ('2 veins and 1 artery; single vein requires immediate transfusion', False),
            ('1 artery and 1 vein only is the normal term anatomy', False),
            ('2 arteries and 1 vein; single umbilical artery prompts screening for renal/cardiac anomalies', True),
            ('4 equal vessels in every singleton birth', False),
        ],
    ),
    (
        "Which pelvic bony landmark inside the mother corresponds to Fetal Station '0' (confirming engagement of the presenting head)?",
        'Station 0 marks alignment of the lowest bony point of the fetal skull directly at the level of the maternal ischial spines—above spines is negative (-1 to -5) and below spines approaching outlet is positive (+1 to +5).',
        [
            ('Xiphisternum tip', False),
            ('Umbilicus', False),
            ('Coccyx tip', False),
            ('Maternal ischial spines', True),
        ],
    ),
    (
        'A 26-week pregnant Ghanaian woman feels fatigued and her antenatal Hb is 8.4 g/dL (moderate anaemia, stable, no shock). Alongside daily oral ferrous sulfate and folic acid, what Ghana-specific causes must be checked and treated?',
        'In Ghana, malaria parasitaemia and hookworm infestation strongly drive maternal anaemia. Screen with malaria RDT/microscopy, ensure IPTp-SP & ITN use, provide single-dose albendazole/mebendazole (safe after 1st trimester), advise taking iron with Vitamin C (avoid tea), and recheck Hb in 4 weeks.',
        [
            ('Start daily oral iron/folate, screen/treat malaria and intestinal worms (deworming after 1st tri), and recheck Hb', True),
            ('Withhold iron until after delivery to prevent dark stools', False),
            ('Give emergency 4-unit whole blood transfusion immediately', False),
            ('Advise swallowing iron tablets with hot tea to double absorption', False),
        ],
    ),
    (
        'An unimmunized primigravida books her first antenatal visit at 16 weeks gestation. When should she receive Td1 and Td2 to guarantee protection against neonatal tetanus for THIS baby?',
        'Give Td1 immediately at first contact, and Td2 at least 4 weeks later (and ideally >=2 weeks prior to delivery so maternal IgG crosses the placenta cleanly). Complete Td3–Td5 on schedule afterward for lifelong childbearing protection.',
        [
            ('Wait until labour contractions start for Td1', False),
            ('Td1 at first ANC contact, and Td2 at least 4 weeks later (at least 2 weeks before delivery)', True),
            ('Skip Td completely during pregnancy', False),
            ('Give Td1 and Td2 on the exact same morning', False),
        ],
    ),
    (
        "Under Ghana's Malaria in Pregnancy programme, how is IPTp-SP (Sulfadoxine-Pyrimethamine) administered at antenatal clinics?",
        'Give 3 tablets (500 mg S / 25 mg P each) orally as Directly Observed Therapy (DOT) starting in the second trimester (from 16 weeks/quickening), spaced at least 4 weeks apart up to delivery—avoiding the first trimester and mothers on daily cotrimoxazole prophylaxis.',
        [
            ('Given home to swallow secretly only when fever strikes', False),
            ('One half-tablet taken weekly starting at 4 weeks', False),
            ('3 tablets under Directly Observed Therapy (DOT) starting 2nd trimester, >=4 weeks apart', True),
            ('Given intravenously only during active labour', False),
        ],
    ),
    (
        'Why MUST a woman successfully evacuated for a complete hydatidiform mole (molar pregnancy) use reliable contraception for 6 to 12 months afterward?',
        'Serial serum beta-hCG monitoring tracks whether residual trophoblastic tissue turns malignant (gestational trophoblastic neoplasia / choriocarcinoma). A new pregnancy naturally spikes beta-hCG, masking early detection of dangerous persistent malignancy.',
        [
            ('Because molar pregnancies sterilize the fallopian tubes permanently', False),
            ('Because beta-hCG monitoring must confirm no malignant choriocarcinoma develops without a new pregnancy masking levels', True),
            ('To guarantee identical twins in the next pregnancy', False),
            ('Because oral contraceptives cure anaemia instantly', False),
        ],
    ),
    (
        'Following an operative vaginal delivery, a midwife identifies a deep perineal laceration extending cleanly through the external AND internal anal sphincter muscles WITHOUT breaching the rectal mucosa. How is this classified?',
        '1st degree = skin/vaginal mucosa; 2nd degree = perineal muscles; 3rd degree = anal sphincter complex (3a/3b/3c); 4th degree = breaches anal/rectal mucosa. Requires specialist layered repair in theatre, broad-spectrum antibiotics, laxatives/stool softeners, and pelvic-floor follow-up.',
        [
            ('1st-degree tear repaired with adhesive tape', False),
            ('2nd-degree tear left completely open', False),
            ('4th-degree tear involving bladder neck', False),
            ('3rd-degree tear requiring specialist theatre repair, antibiotics, and stool softeners', True),
        ],
    ),
    (
        'A newborn whose mother consumed heavy alcohol regularly throughout pregnancy exhibits growth restriction, microcephaly, short palpebral fissures, a smooth flat philtrum, and a thin upper lip. Which counseling point about alcohol in pregnancy is accurate?',
        'These facial and growth anomalies define Fetal Alcohol Spectrum Disorder (FASD), causing irreversible neurodevelopmental disability. NO amount or timing of alcohol is safe during pregnancy—counsel complete abstinence and non-judgmental cessation support.',
        [
            ('There is NO safe amount or trimester for alcohol in pregnancy; counsel complete abstinence', True),
            ('One glass of spirits nightly improves fetal brain myelination', False),
            ('Only beer harms fetuses while wine is harmless', False),
            ('FASD resolves fully with Vitamin C drops by age 2', False),
        ],
    ),
    (
        "Which four critical 'Pause Points' structure the WHO Safe Childbirth Checklist used to slash preventable maternal and newborn deaths?",
        'Built around the highest-risk transitions: (1) On admission, (2) Just before pushing or Caesarean section, (3) Soon after birth (within 1 hour), and (4) Before discharge—verifying partograph, uterotonics, infection prevention, MgSO4 readiness, and newborn resuscitation/danger signs.',
        [
            ('Booking, week 20 scan, week 30 check, and 1-year birthday', False),
            ('On admission, just before pushing/CS, soon after birth (within 1 hr), and before discharge', True),
            ('Only during night-shift emergencies', False),
            ('Admission billing, ward transfer, laundry count, and pharmacy close', False),
        ],
    ),
    (
        'A pregnant mother with gestational diabetes managed on diet walks in asking why her midwife insists on assessing fetal kick counts daily during the third trimester. What is the clinical value of reduced fetal movement?',
        'Decreased fetal movements can precede intrauterine fetal death by hours to days as a fetus conserves oxygen under placental insufficiency. Teach prompt same-day hospital review whenever movement decreases noticeably—never wait 24 to 48 hours hoping it resumes.',
        [
            ('Normal fetuses stop moving completely during week 36', False),
            ('Counting kicks cures gestational diabetes rapidly', False),
            ('Reduced fetal movement is an early warning of fetal compromise/hypoxia requiring same-day assessment', True),
            ('Mothers should wait 3 quiet days before visiting clinic', False),
        ],
    ),
])
