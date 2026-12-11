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
