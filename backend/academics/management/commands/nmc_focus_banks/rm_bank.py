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
