import os, sys, json, time, re, urllib.request, urllib.error, django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "nursify_core.settings")
django.setup()

from django.db import transaction, close_old_connections, OperationalError

def run_db(fn):
    while True:
        try:
            close_old_connections()
            return fn()
        except OperationalError as e:
            print(f"    [DB/Network pause] {str(e).splitlines()[0]} - retrying in 10s...")
            time.sleep(10)
from django.db.models import Count, Q
from academics.models import Course, Question, Choice

# Load .env if GROQ_API_KEY isn't already in os.environ
if not os.environ.get("GROQ_API_KEY") and os.path.exists(".env"):
    with open(".env", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))

GROQ_API_KEY = os.environ.get("GROQ_API_KEY")
if not GROQ_API_KEY:
    print("ERROR: GROQ_API_KEY not found in environment or .env")
    sys.exit(1)

MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b", "qwen/qwen3.8-27b", "allam-2-7b"]
MODEL_IDX = 0
TARGET_PER_COURSE = 130
BATCH_SIZE = 10

COURSE_FOCUS = {
    "ADJ-111-P": "Ghana Mental Health Act 2012 (Act 846), Mental Health Authority, voluntary vs involuntary admission, patient rights, Visiting Committees, NMC Ghana ethics, psychiatric nursing history (Accra Psychiatric, Pantang, Ankaful).",
    "BNS-111-P": "Mental Status Examination (MSE), therapeutic milieu, admission/discharge procedures, vital signs & orthostatic hypotension monitoring, hygiene/nutrition support in acute psychosis/depression, suicide precautions, objective psychiatric charting.",
    "FED-111-P": "Verbal de-escalation, safe physical restraint & seclusion protocols under Act 846, Neuroleptic Malignant Syndrome (NMS), serotonin syndrome, acute dystonia/oculogyric crisis, overdose airway management, ligature rescue & CPR, psychological first aid.",
    "HAP-111-P": "Neuroanatomy & neurophysiology for psychiatric nursing: cerebral lobes, limbic system (amygdala, hippocampus), basal ganglia, brainstem, neurotransmitters (dopamine, serotonin, GABA, norepinephrine, glutamate, acetylcholine), dopamine pathways (mesolimbic, mesocortical, nigrostriatal, tuberoinfundibular).",
    "MIP-111-P": "Infection prevention & control on psychiatric wards, neurosyphilis (Treponema pallidum), HIV-associated neurocognitive disorder, rabies encephalitis, cerebral malaria mimicking psychosis, tuberculosis screening on chronic wards, aseptic depot injection technique, 0.5% chlorine disinfection.",
    "NMI-111-P": "Electronic Health Records (LHIMS) in mental health, confidentiality & Ghana Data Protection Act, NANDA-I standardized nursing diagnoses, telepsychiatry in rural Ghana, mHealth SMS adherence reminders, clinical decision support.",
    "TCM-111-P": "Peplau's Interpersonal Relations Theory (orientation, working, termination phases), therapeutic vs non-therapeutic communication techniques, active listening, silence, responding to delusions/hallucinations, de-escalation posture, working with medical interpreters.",
    "AND-122-P": "Electroconvulsive Therapy (ECT) pre/post care, clozapine agranulocytosis monitoring, lithium toxicity management, catatonia nursing care, panic attack intervention, cognitive restructuring, group therapy facilitation.",
    "BHS-122-P": "Erikson's psychosocial stages, Freud's structural model & ego defense mechanisms (splitting, projection, sublimation, regression, intellectualization), transference & countertransference, Pavlovian/operant conditioning & token economies, Maslow's hierarchy, Ghanaian cultural beliefs around mental illness.",
    "CPA-122-P": "Ghana Children's Act 1998 (Act 560), DOVVSU & Social Welfare mandatory reporting, physical/emotional/sexual child abuse assessment, trauma-informed interviewing, Adverse Childhood Experiences (ACEs), rescued child trafficking psychosocial care.",
    "HAP-122-P": "Endocrine-psychiatric links (HPA axis/cortisol, thyroid/TSH mimicking depression/mania), renal lithium clearance, hepatic CYP450 psychotropic metabolism, autonomic nervous system in panic, SIADH hyponatremia, antipsychotic QTc prolongation, anticholinergic ileus.",
    "NAD-122-P": "Wernicke-Korsakoff syndrome & thiamine before glucose, MAOI tyramine hypertensive crisis, sodium-lithium renal interaction, atypical antipsychotic metabolic syndrome, manic finger-food nutrition, pellagra (niacin), anorexia refeeding syndrome, folate-rich Ghanaian foods.",
    "NPN-122-P": "Five steps of the psychiatric nursing process (Assessment, NANDA-I PES Diagnosis, SMART Outcome Planning, Implementation, Evaluation), prioritizing physiological/suicide safety over psychosocial needs.",
    "ADN-211-P": "Medical-surgical care of psychiatric inpatients: psychogenic polydipsia hyponatremia, olanzapine-induced DKA, DVT prevention in catatonia, MAOI-pethidine contraindication, hepatic encephalopathy, self-inflicted laceration neurovascular checks, hypertensive crisis, efavirenz neuropsychiatric side effects.",
    "GHN-211-P": "Delirium vs Alzheimer's dementia vs late-life pseudodementia, sundowning management, Beers criteria (avoiding tricyclics in elders), validation therapy, 'start low, go slow' geriatric dosing, home safety fall prevention, caregiver burnout.",
    "MMN-211-P": "DSM-5/ICD-11 criteria for Schizophrenia, Schizophreniform, Brief Psychotic Disorder, Schizoaffective Disorder, Bipolar I vs Bipolar II, Major Depressive Disorder, positive vs negative symptoms, thought disorders (broadcasting, insertion, flight of ideas, echolalia, neologisms), PHQ-9.",
    "OBN-211-P": "Postpartum blues vs Postpartum Depression vs Postpartum Psychosis, Edinburgh Postnatal Depression Scale (EPDS), teratogenicity of valproate (neural tube defects) & lithium (Ebstein anomaly), safe breastfeeding antidepressants (sertraline), ECT in pregnancy, supervised mother-baby bonding.",
    "PAD-211-P": "Attention-Deficit/Hyperactivity Disorder (ADHD), Autism Spectrum Disorder (ASD), Separation Anxiety Disorder, Selective Mutism, Intellectual Disability vs Specific Learning Disorder, methylphenidate monitoring, play therapy assessment.",
    "PFC-211-P": "Ghana NMC Psychiatric Patient/Family-Centred Care Study methodology: informed consent, strict anonymization, home visit assessment, literature review synthesis, family relapse warning-sign education, measurable SMART evaluation.",
    "PTP-211-P": "First- & second-generation antipsychotics (haloperidol, chlorpromazine, fluphenazine, risperidone, olanzapine, quetiapine, clozapine), EPS (acute dystonia, akathisia, pseudoparkinsonism, tardive dyskinesia/AIMS), Z-track depot IM administration, anticholinergics (trihexyphenidyl/benztropine), clozapine ANC schedule.",
    "MMN-222-P": "Comorbid medical illnesses in psychiatric patients: diabetic neuropathy, hepatic cirrhosis & benzodiazepine avoidance, neuropsychiatric SLE, SSRI-induced SIADH, HIV-associated dementia, propranolol contraindication in asthma, SSRI-NSAID GI bleeding, CKD dose adjustments.",
    "NUR-222-P": "Psychiatric nursing research: qualitative phenomenology vs quantitative RCTs, vulnerable population informed consent, GHS-ERC/CHRPE ethical clearance, independent vs dependent variables, median vs mean for skewed ward stay, p-values, random sampling, pilot studies.",
    "PAD-222-P": "Adolescent eating disorders (Anorexia Nervosa, Bulimia Nervosa, hypokalemia, Maudsley family therapy), Conduct Disorder, Oppositional Defiant Disorder, Tourette's Disorder, adolescent PTSD, non-suicidal self-injury & DBT skills, nocturnal enuresis alarms.",
    "PHN-222-P": "Community Psychiatric Nursing (CPN) in Ghana, prayer camp human rights outreach under Act 846, primary/secondary/tertiary psychiatric prevention, home-visit adherence counseling, deinstitutionalization, anti-stigma community durbars, hospital-to-district downward referrals.",
    "PSN-222-P": "Personality disorders (Clusters A, B, C; Paranoid, Borderline splitting & DBT, Antisocial, Avoidant, OCPD), Anxiety disorders (GAD, Panic, Agoraphobia systematic desensitization, Social Anxiety), OCD (Exposure and Response Prevention), Somatic Symptom vs Factitious Disorder, Dissociative Identity Disorder.",
    "PTP-222-P": "Antidepressants (SSRIs, SNRIs, TCAs, MAOIs), activation/suicide monitoring window, Serotonin Syndrome, mood stabilizers (lithium therapeutic range 0.6–1.2 mEq/L, valproate LFTs/platelets, carbamazepine SJS & CYP450 induction), anxiolytics, benzodiazepine tapering, antidotes (flumazenil, naloxone), disulfiram.",
    "AND-311-P": "Acute psychiatric emergencies: suicide risk stratification & lethal means restriction, violent aggression management, acute mania exhaustion, severe catatonia, neuroleptic malignant syndrome, acute alcohol withdrawal delirium tremens, psychiatric triage.",
    "MMN-311-P": "Neuropsychiatry & organic mental disorders: vascular dementia, Lewy body dementia, frontotemporal dementia, Huntington's disease, Parkinson's psychosis, post-stroke depression, traumatic brain injury behavioral sequelae, temporal lobe epilepsy psychosis, autoimmune encephalitis.",
    "NPN-311-P": "Complex psychiatric nursing care planning: multi-diagnosis NANDA-I prioritization, measurable NOC outcomes, evidence-based NIC interventions for dual-diagnosis, suicidality, psychosis, mania, and somatic comorbidities.",
    "OBN-311-P": "Perinatal & women's mental health: premenstrual dysphoric disorder (PMDD), antenatal anxiety/depression, tokophobia, perinatal loss/stillbirth grief, intimate partner violence in pregnancy, perimenopausal mood disorders, preconception psychotropic counseling.",
    "PAD-311-P": "Developmental & child psychiatry: reactive attachment disorder, disinhibited social engagement, childhood trauma & dissociation, pediatric bipolar vs DMDD, childhood-onset schizophrenia, school refusal, neurodevelopmental rehabilitation.",
    "PFC-311-P": "Advanced psychiatric family case management: genograms, expressed emotion (EE) reduction in families, caregiver psychoeducation, multidisciplinary ward conference presentation, community resource mobilization, longitudinal outcome evaluation.",
    "CBR-322-P": "Community-based psychiatric rehabilitation in Ghana: WHO CBR matrix, Ghana Persons with Disability Act 2006 (Act 715), District Assembly Common Fund disability support, supported employment, social skills training, peer support groups, relapse prevention plans.",
    "CTM-322-P": "Traditional, complementary & faith-based mental health care in Ghana: Traditional Medicine Practice Act 2000 (Act 575), collaborative partnerships between CPNs and traditional/faith healers, herb-psychotropic interactions (St. John's wort, local herbal concoctions), spiritual assessment without validating delusions.",
    "PAD-322-P": "Adolescent & youth substance use disorders in Ghana: cannabis, tramadol, alcohol, inhalants, codeine; intoxication vs withdrawal management, motivational interviewing, AUDIT/ASSIST screening, peer pressure resistance, dual-diagnosis youth care.",
    "PHN-322-P": "Public & preventive mental health policy in Ghana: Mental Health Act 2012 (Act 846) governance, Mental Health Review Tribunal, District Mental Health Sub-Committees, suicide decriminalization & national prevention strategy, workplace & disaster mental health.",
    "RMS-322-P": "Psychiatric ward & clinic management, quality improvement audits, staffing & duty rosters, psychotropic essential medicines supply chain (NHIS coverage), budgeting, mental health social entrepreneurship, ethical leadership.",
}

def call_groq(course, needed_count, existing_stems):
    global MODEL_IDX
    MODEL_IDX += 1
    sample_existing = "\n".join(f"- {s[:110]}" for s in list(existing_stems)[-12:])
    prompt = f"""Generate exactly {needed_count} high-yield, non-duplicate multiple-choice questions for Ghanaian Nursing & Midwifery Council (NMC) Registered Mental Nursing (RPN) students.

Course Code: {course.code}
Course Title: {course.title}
Level: Level {course.level} | Semester: {course.semester}
Core Syllabus Focus: {COURSE_FOCUS.get(course.code, course.title)}

Requirements:
1. Difficulty mix: 30% knowledge recall, 50% clinical application scenarios, 20% prioritization/analysis.
2. Context: Realistic Ghanaian psychiatric and general healthcare settings (e.g., Pantang Hospital, Accra Psychiatric Hospital, Ankaful Psychiatric Hospital, Komfo Anokye Teaching Hospital, Korle Bu, regional/district mental health units, community psychiatric nursing outreach, Ghana Mental Health Act 2012 Act 846, NHIS).
3. Each item MUST have:
   - "text": clear clinical stem (never repeat any existing stem below)
   - "options": array of 4 distinct, plausible choices (no "All of the above" or "None of the above")
   - "correct_index": integer 0, 1, 2, or 3
   - "rationale": 2-3 sentence clinical explanation of why the correct option is right and why key distractors are unsafe or incorrect.
4. Do NOT duplicate or closely paraphrase any of these existing questions:
{sample_existing}

Return ONLY a valid JSON object with a single key "questions" containing the array of {needed_count} objects."""

    payload = {
        "model": MODELS[MODEL_IDX % len(MODELS)],
        "messages": [
            {"role": "system", "content": "You are a senior Ghanaian Psychiatric Nurse Educator and NMC RPN Licensing Exam Item Writer. Output strictly valid JSON."},
            {"role": "user", "content": prompt}
        ],
        "temperature": 0.75,
        "max_tokens": 3800,
        
    }

    req = urllib.request.Request(
        "https://api.groq.com/openai/v1/chat/completions",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {GROQ_API_KEY}",
            "Content-Type": "application/json",
            "User-Agent": "NursifyGH-Seeder/1.0",
        },
        method="POST",
    )

    for attempt in range(6):
        payload["model"] = MODELS[(MODEL_IDX + attempt) % len(MODELS)]
        req.data = json.dumps(payload).encode("utf-8")
        try:
            with urllib.request.urlopen(req, timeout=90) as resp:
                body = json.loads(resp.read().decode("utf-8"))
                content = body["choices"][0]["message"]["content"]
                m = re.search(r"\{[\s\S]*\}", content)
                raw_json = m.group(0) if m else content
                raw_json = re.sub(r",[\s]*([}\]])", r"\1", raw_json)
                raw_json = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", " ", raw_json)
                parsed = json.loads(raw_json)
                if isinstance(parsed, dict):
                    return parsed.get("questions", [])
                if isinstance(parsed, list):
                    return parsed
                return []
        except urllib.error.HTTPError as e:
            err_txt = e.read().decode("utf-8", errors="ignore")
            if e.code in (429, 413):
                ra = e.headers.get("Retry-After")
                wait = min(12, int(float(ra)) + 1) if ra else 8
                print(f"    [Rate limit 429] Waiting {wait}s before retry...")
                time.sleep(wait)
            else:
                print(f"    [HTTP {e.code}] {err_txt[:180]} - retrying in 5s...")
                time.sleep(5)
        except Exception as e:
            print(f"    [Error] {e} - retrying in 5s...")
            time.sleep(5)
    return []

def normalize(s):
    return re.sub(r"\s+", " ", (s or "").strip().lower())

courses = run_db(lambda: list(Course.objects.filter(program="PSYCHIATRIC").order_by("level", "semester", "code")))
print(f"Starting RPN top-up to {TARGET_PER_COURSE} questions/course across {len(courses)} courses...\n")

grand_added = 0
for course in courses:
    while True:
        existing_qs = run_db(lambda: list(Question.objects.filter(course=course, is_published=True).values_list("text", flat=True)))
        current_count = len(existing_qs)
        if current_count >= TARGET_PER_COURSE:
            print(f"[DONE] {course.code:<10} | {course.title:<52} | {current_count}/{TARGET_PER_COURSE}")
            break

        remaining = TARGET_PER_COURSE - current_count
        ask_count = min(BATCH_SIZE, remaining + 2)  # ask +2 buffer to absorb any filtered duplicates
        print(f"[GEN ] {course.code:<10} | {current_count}/{TARGET_PER_COURSE} (requesting {ask_count})...")

        items = call_groq(course, ask_count, existing_qs)
        if not items:
            print(f"  Warning: empty response for {course.code}, pausing 8s...")
            time.sleep(8)
            continue

        seen_norm = {normalize(t) for t in existing_qs}
        added_this_round = 0

        def save_batch():
            added = 0
            with transaction.atomic():
                for item in items:
                    if current_count + added_this_round >= TARGET_PER_COURSE:
                        break
                    q_text = (item.get("text") or "").strip()
                    opts = item.get("options") or []
                    c_idx = item.get("correct_index")
                    rat = (item.get("rationale") or "").strip()

                    if len(q_text) < 20 or not isinstance(opts, list) or len(opts) != 4:
                        continue
                    if not isinstance(c_idx, int) or c_idx not in (0, 1, 2, 3):
                        continue
                    clean_opts = [str(o).strip() for o in opts]
                    if len(set(normalize(o) for o in clean_opts)) != 4 or any(len(o) < 1 for o in clean_opts):
                        continue
                    if len(rat) < 20:
                        continue

                    norm_q = normalize(q_text)
                    if norm_q in seen_norm:
                        continue
                    seen_norm.add(norm_q)

                    q_obj = Question.objects.create(
                        course=course,
                        text=q_text,
                        rationale=rat,
                        is_published=True,
                        review_status="APPROVED",
                    )
                    for idx, opt_text in enumerate(clean_opts, start=1):
                        Choice.objects.create(
                            question=q_obj,
                            text=str(opt_text)[:495],
                            is_correct=(idx - 1 == c_idx),
                            position=idx,
                        )
                    added += 1
            return added
        added_this_round = run_db(save_batch)
        grand_added += added_this_round
        print(f"  -> Saved +{added_this_round} unique questions (now {current_count + added_this_round}/{TARGET_PER_COURSE})")
        time.sleep(4.0)

print(f"\nALL 37 RPN COURSES REACHED {TARGET_PER_COURSE} QUESTIONS! Total new questions added: {grand_added}")
print(f"Total published questions across NursifyGH: {Question.objects.filter(is_published=True).count()}")
