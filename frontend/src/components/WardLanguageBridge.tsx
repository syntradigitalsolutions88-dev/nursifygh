import { useEffect, useMemo, useRef, useState } from "react"

export type WardLang = "twi" | "ga" | "ewe" | "hausa"

type PhraseCategory =
    | "Admission"
    | "Pain & History"
    | "Vitals & Exam"
    | "Maternal & Labour"
    | "Medications"
    | "Patient Complaints"

interface LangEntry {
    native: string
    phonetic: string
    ttsClean: string
}

interface WardPhrase {
    id: string
    speaker: "Nurse -> Patient" | "Patient -> Nurse"
    category: PhraseCategory
    english: string
    clinicalNote: string
    translations: Record<WardLang, LangEntry>
}

const LANG_META: Record<WardLang, { label: string; dialect: string; region: string }> = {
    twi: { label: "Twi", dialect: "Asante / Akuapem Akan", region: "Ashanti, Bono, Ahafo, Eastern, Central" },
    ga: { label: "Ga", dialect: "Ga-Dangme", region: "Greater Accra (Korle-Bu, Ridge, Tema)" },
    ewe: { label: "Ewe", dialect: "Eʋegbe", region: "Volta & Oti Regions (Ho, Hohoe, Keta)" },
    hausa: { label: "Hausa", dialect: "Ghanaian Hausa", region: "Northern, Savanna, Upper East/West & Zongo Wards" },
}

const PHRASES: WardPhrase[] = [
    {
        id: "adm-1",
        speaker: "Nurse -> Patient",
        category: "Admission",
        english: "Good morning. Welcome to the ward. I am the nurse taking care of you today.",
        clinicalNote: "Warm bedside greeting builds patient trust during admission and morning handover.",
        translations: {
            twi: {
                native: "Maakye. Akwaaba ba ayaresabea ha. Meyɛ nɛɛs a merebɛhwɛ wo nnɛ.",
                phonetic: "Mah-cheh. Ah-kwah-bah bah ah-yah-reh-sah-bee-ah hah. Meh-yeh nurse ah meh-reh-beh-hweh woh n-neh.",
                ttsClean: "Mah cheh. Ah kwah bah bah ah yah reh sah bee ah hah. Meh yeh nurse ah meh reh beh hweh woh neh.",
            },
            ga: {
                native: "Ojekoo. Obaahelɔ. Miji nɛɛs ni baakwɛ bo ŋmɛnɛ.",
                phonetic: "Oh-jeh-koh. Oh-bah-heh-lor. Mee-jee nurse nee bah-kweh boh ng-meh-neh.",
                ttsClean: "Oh jeh koh. Oh bah heh lor. Mee jee nurse nee bah kweh boh meh neh.",
            },
            ewe: {
                native: "Ŋdi na wò. Wòezɔ va dɔnɔdzikpɔƒe sia. Nyee nye nɔs si akpɔ dziwò egbe.",
                phonetic: "Ng-dee nah woh. Woh-eh-zor vah dor-nor-dzee-kpoh-feh see-ah. Nyeh-eh nyeh nurse see ah-kpoh dzee-woh eh-gbeh.",
                ttsClean: "En dee nah woh. Woh eh zor vah dor nor dzee kpoh feh see ah. Nyeh eh nyeh nurse see ah kpoh dzee woh eh gbeh.",
            },
            hausa: {
                native: "Ina kwana. Barka da zuwa asibiti. Ni ne ma'aikacin jinya da zai kula da kai yau.",
                phonetic: "Ee-nah kwah-nah. Bar-kah dah zoo-wah ah-see-bee-tee. Nee neh mah-eye-kah-chin jin-yah dah zai koo-lah dah kai yau.",
                ttsClean: "Ee nah kwah nah. Bar kah dah zoo wah ah see bee tee. Nee neh mah eye kah chin jin yah dah zai koo lah dah kai yau.",
            },
        },
    },
    {
        id: "adm-2",
        speaker: "Nurse -> Patient",
        category: "Admission",
        english: "What is your full name and how old are you?",
        clinicalNote: "Two-identifier patient safety verification (N&MC & LHIMS registration).",
        translations: {
            twi: {
                native: "Wo din de sɛn, na woadi mfeɛ sɛn?",
                phonetic: "Woh deen deh sehn, nah woh-ah-dee m-feh sehn?",
                ttsClean: "Woh deen deh sehn, nah woh ah dee em feh sehn?",
            },
            ga: {
                native: "Te atsɛɔ bo tɛŋŋ, ni oye afii enyiɛ?",
                phonetic: "Teh ah-tseh-or boh tehng, nee oh-yeh ah-fee eh-nyee-eh?",
                ttsClean: "Teh ah tseh or boh tehng, nee oh yeh ah fee eh nyee eh?",
            },
            ewe: {
                native: "Ŋkɔwò ɖe, eye ƒe neni nèxɔ?",
                phonetic: "Ng-kor-woh deh, eh-yeh feh neh-nee neh-khor?",
                ttsClean: "En kor woh deh, eh yeh feh neh nee neh khor?",
            },
            hausa: {
                native: "Menene cikakken sunanka, kuma shekarunka nawa?",
                phonetic: "Meh-neh-neh chee-kahk-ken soo-nahn-kah, koo-mah sheh-kah-roon-kah nah-wah?",
                ttsClean: "Meh neh neh chee kahk ken soo nahn kah, koo mah sheh kah roon kah nah wah?",
            },
        },
    },
    {
        id: "pain-1",
        speaker: "Nurse -> Patient",
        category: "Pain & History",
        english: "Show me where it hurts, and tell me when the pain started.",
        clinicalNote: "OLDCARTS / SOCRATES pain site and onset assessment.",
        translations: {
            twi: {
                native: "Kyerɛ me baabi pɔtee a ɛyɛ wo ya no, na ɛhyɛɛ aseɛ da bɛn?",
                phonetic: "Cheh-reh meh bah-bee poh-teh ah eh-yeh woh yah noh, nah eh-sheh ah-see-eh dah behn?",
                ttsClean: "Cheh reh meh bah bee poh teh ah eh yeh woh yah noh, nah eh sheh ah see eh dah behn?",
            },
            ga: {
                native: "Tsɔɔ mi he pɔtɛɛ ni ewaa bo lɛ, ni eje shishi mɛɛ be?",
                phonetic: "Tsor mee heh poh-teh nee eh-wah boh leh, nee eh-jeh shee-shee meh beh?",
                ttsClean: "Tsor mee heh poh teh nee eh wah boh leh, nee eh jeh shee shee meh beh?",
            },
            ewe: {
                native: "Fia afika tututu le vevem wò la nam, eye ɣekaɣie wòdze egɔme?",
                phonetic: "Fee-ah ah-fee-kah too-too-too leh veh-vehm woh lah nahm, eh-yeh gheh-kah-ghee-eh woh-dzeh eh-gor-meh?",
                ttsClean: "Fee ah ah fee kah too too too leh veh vehm woh lah nahm, eh yeh geh kah gee eh woh dzeh eh gor meh?",
            },
            hausa: {
                native: "Nuna mini inda yake maka ciwo daidai, kuma yaushe ciwon ya fara?",
                phonetic: "Noo-nah mee-nee in-dah yah-keh mah-kah chee-woh dai-dai, koo-mah yau-sheh chee-wohn yah fah-rah?",
                ttsClean: "Noo nah mee nee in dah yah keh mah kah chee woh dai dai, koo mah yau sheh chee wohn yah fah rah?",
            },
        },
    },
    {
        id: "pain-2",
        speaker: "Nurse -> Patient",
        category: "Pain & History",
        english: "Are you allergic to any medicine or food?",
        clinicalNote: "Mandatory drug allergy check before IV antibiotics, NSAIDs, or contrast.",
        translations: {
            twi: {
                native: "Aduro anaa aduane biara wɔ hɔ a ɛne wo honam nkɔ anaa ɛma wo ho yɛ wo hyirehyire?",
                phonetic: "Ah-doo-roh ah-nah ah-doo-ah-neh bee-ah-rah woh hor ah eh-neh woh hoh-nahm n-kor?",
                ttsClean: "Ah doo roh ah nah ah doo ah neh bee ah rah woh hor ah eh neh woh hoh nahm en kor?",
            },
            ga: {
                native: "Tsofa loo niyenii ko yɛ ni kɛ ogbɔmɔtso eyaaa?",
                phonetic: "Tsoh-fah loh nee-yeh-nee koh yeh nee keh oh-gbor-mor-tsoh eh-yah?",
                ttsClean: "Tsoh fah loh nee yeh nee koh yeh nee keh oh gbor mor tsoh eh yah?",
            },
            ewe: {
                native: "Atike alo nuɖuɖu aɖe li si medzea ŋuwò oa?",
                phonetic: "Ah-tee-keh ah-loh noo-doo-doo ah-deh lee see meh-dzeh-ah ngoo-woh oh-ah?",
                ttsClean: "Ah tee keh ah loh noo doo doo ah deh lee see meh dzeh ah goo woh oh ah?",
            },
            hausa: {
                native: "Akwai wani magani ko abinci da ke sa maka rashin lafiya ko ƙaiƙayi?",
                phonetic: "Ah-kwai wah-nee mah-gah-nee koh ah-bin-chee dah keh sah mah-kah rah-shin lah-fee-yah?",
                ttsClean: "Ah kwai wah nee mah gah nee koh ah bin chee dah keh sah mah kah rah shin lah fee yah?",
            },
        },
    },
    {
        id: "vit-1",
        speaker: "Nurse -> Patient",
        category: "Vitals & Exam",
        english: "Please relax your arm; I am going to check your blood pressure.",
        clinicalNote: "Prevents false systolic elevation from arm muscle tension.",
        translations: {
            twi: {
                native: "Gyae wo nsa mu bɔkɔɔ; merebɛhwɛ wo mogya mu ahoɔden.",
                phonetic: "Jai woh n-sah moo bor-kor; meh-reh-beh-hweh woh moh-jah moo ah-hoh-dehn.",
                ttsClean: "Jai woh en sah moo bor kor; meh reh beh hweh woh moh jah moo ah hoh dehn.",
            },
            ga: {
                native: "Ha onine ahe ajɔ; mibaakwɛ ola lɛ hewalɛ.",
                phonetic: "Hah oh-nee-neh ah-heh ah-jor; mee-bah-kweh oh-lah leh heh-wah-leh.",
                ttsClean: "Hah oh nee neh ah heh ah jor; mee bah kweh oh lah leh heh wah leh.",
            },
            ewe: {
                native: "Ɖe dzi ɖi le wò abɔ ŋu; mele wò ʋu ƒe ŋusẽ dzidze ge.",
                phonetic: "Deh dzee dee leh woh ah-bor ngoo; meh-leh woh voo feh ngoo-seh dzee-dzeh geh.",
                ttsClean: "Deh dzee dee leh woh ah bor goo; meh leh woh voo feh goo seh dzee dzeh geh.",
            },
            hausa: {
                native: "Saki hannunka a hankali; zan auna hawan jininka yanzu.",
                phonetic: "Sah-kee hahn-noon-kah ah hahn-kah-lee; zahn au-nah hah-wahn jee-nin-kah yahn-zoo.",
                ttsClean: "Sah kee hahn noon kah ah hahn kah lee; zahn au nah hah wahn jee nin kah yahn zoo.",
            },
        },
    },
    {
        id: "vit-2",
        speaker: "Nurse -> Patient",
        category: "Vitals & Exam",
        english: "Take a deep breath in through your nose and breathe out slowly.",
        clinicalNote: "Used during chest auscultation and cannulation.",
        translations: {
            twi: {
                native: "Home kɔ mu dennen fa wo hwene mu na yi gu bɔkɔɔ.",
                phonetic: "Hoh-meh kor moo dehn-dehn fah woh hweh-neh moo nah yee goo bor-kor.",
                ttsClean: "Hoh meh kor moo dehn dehn fah woh hweh neh moo nah yee goo bor kor.",
            },
            ga: {
                native: "Muɔ mli waa kɛtsɔ ogugɔ mli ni ojie kpo blɛoo.",
                phonetic: "Moo-or mlee wah keh-tsor oh-goo-gor mlee nee oh-jee-eh kpoh bleh-oh.",
                ttsClean: "Moo or em lee wah keh tsor oh goo gor em lee nee oh jee eh kpoh bleh oh.",
            },
            ewe: {
                native: "Gbɔ ɖe eme sesĩe to wò ŋɔti me eye nàɖe asi le eŋu blewu.",
                phonetic: "Gbor deh eh-meh seh-see-eh toh woh ngor-tee meh eh-yeh nah-deh ah-see leh eh-ngoo bleh-woo.",
                ttsClean: "Bor deh eh meh seh see eh toh woh gor tee meh eh yeh nah deh ah see leh eh goo bleh woo.",
            },
            hausa: {
                native: "Ja numfashi sosai ta hanci sannan ka fitar a hankali.",
                phonetic: "Jah noom-fah-shee soh-sai tah hahn-chee sahn-nahn kah fee-tahr ah hahn-kah-lee.",
                ttsClean: "Jah noom fah shee soh sai tah hahn chee sahn nahn kah fee tahr ah hahn kah lee.",
            },
        },
    },
    {
        id: "mat-1",
        speaker: "Nurse -> Patient",
        category: "Maternal & Labour",
        english: "When a contraction comes, take a deep breath and push down gently.",
        clinicalNote: "Second-stage labour coaching on the maternity ward.",
        translations: {
            twi: {
                native: "Sɛ awoɔ yaw no ba a, home kɔ mu na mia wo mu.",
                phonetic: "Seh ah-woh yau noh bah ah, hoh-meh kor moo nah mee-ah woh moo.",
                ttsClean: "Seh ah woh yau noh bah ah, hoh meh kor moo nah mee ah woh moo.",
            },
            ga: {
                native: "Kɛji kɔɔ lɛ ba lɛ, muɔ mli waa ni omia ohe.",
                phonetic: "Keh-jee kor leh bah leh, moo-or mlee wah nee oh-mee-ah oh-heh.",
                ttsClean: "Keh jee kor leh bah leh, moo or em lee wah nee oh mee ah oh heh.",
            },
            ewe: {
                native: "Ne viheve la va la, gbɔ ɖe eme sesĩe eye nàtsi ŋusẽ.",
                phonetic: "Neh vee-heh-veh lah vah lah, gbor deh eh-meh seh-see-eh eh-yeh nah-tsee ngoo-seh.",
                ttsClean: "Neh vee heh veh lah vah lah, bor deh eh meh seh see eh eh yeh nah tsee goo seh.",
            },
            hausa: {
                native: "Idan naƙuda ta zo, ja numfashi sosai ki yi nishi a hankali.",
                phonetic: "Ee-dahn nah-koo-dah tah zoh, jah noom-fah-shee soh-sai kee yee nee-shee ah hahn-kah-lee.",
                ttsClean: "Ee dahn nah koo dah tah zoh, jah noom fah shee soh sai kee yee nee shee ah hahn kah lee.",
            },
        },
    },
    {
        id: "med-1",
        speaker: "Nurse -> Patient",
        category: "Medications",
        english: "Take one tablet in the morning and one in the evening after eating.",
        clinicalNote: "OPD & discharge counseling to prevent GI irritation.",
        translations: {
            twi: {
                native: "Didi wie a, nom baako anɔpa na nom baako anwummere.",
                phonetic: "Dee-dee wee-eh ah, nohm bah-koh ah-nor-pah nah nohm bah-koh ahn-woom-meh-reh.",
                ttsClean: "Dee dee wee eh ah, nohm bah koh ah nor pah nah nohm bah koh ahn woom meh reh.",
            },
            ga: {
                native: "Kɛji oye nii ogbe naa lɛ, nu ekome leebi ni onu ekome gbɛkɛ.",
                phonetic: "Keh-jee oh-yeh nee oh-gbeh nah leh, noo eh-koh-meh leh-bee nee oh-noo eh-koh-meh gbeh-keh.",
                ttsClean: "Keh jee oh yeh nee oh gbeh nah leh, noo eh koh meh leh bee nee oh noo eh koh meh gbeh keh.",
            },
            ewe: {
                native: "Ne èɖu nu vɔ la, no ɖeka ŋdi eye nàno ɖeka fiɛ.",
                phonetic: "Neh eh-doo noo vor lah, noh deh-kah ng-dee eh-yeh nah-noh deh-kah fee-eh.",
                ttsClean: "Neh eh doo noo vor lah, noh deh kah en dee eh yeh nah noh deh kah fee eh.",
            },
            hausa: {
                native: "Bayan ka ci abinci, sha ƙwaya ɗaya da safe da ƙwaya ɗaya da yamma.",
                phonetic: "Bah-yahn kah chee ah-bin-chee, shah kwah-yah dah-yah dah sah-feh dah kwah-yah dah-yah dah yahm-mah.",
                ttsClean: "Bah yahn kah chee ah bin chee, shah kwah yah dah yah dah sah feh dah kwah yah dah yah dah yahm mah.",
            },
        },
    },
    {
        id: "med-2",
        speaker: "Nurse -> Patient",
        category: "Medications",
        english: "Finish all the antibiotics even if you start feeling well.",
        clinicalNote: "Prevents antimicrobial resistance (AMR) on outpatient discharge.",
        translations: {
            twi: {
                native: "Nom aduro yi nyinaa wie koraa, sɛ wo ho tɔ wo mpo a.",
                phonetic: "Nohm ah-doo-roh yee nyee-nah wee-eh koh-rah, seh woh hoh tor woh m-poh ah.",
                ttsClean: "Nohm ah doo roh yee nyee nah wee eh koh rah, seh woh hoh tor woh em poh ah.",
            },
            ga: {
                native: "Nu tsofa nɛɛ fɛɛ ogbe naa, kɛji ohe wa bo po lɛ.",
                phonetic: "Noo tsoh-fah neh feh oh-gbeh nah, keh-jee oh-heh wah boh poh leh.",
                ttsClean: "Noo tsoh fah neh feh oh gbeh nah, keh jee oh heh wah boh poh leh.",
            },
            ewe: {
                native: "No atike sia katã vɔ, ne èkpɔ dzidzɔ le lãme xoxo hã.",
                phonetic: "Noh ah-tee-keh see-ah kah-tah vor, neh eh-kpoh dzee-dzor leh lah-meh hoh-hoh hah.",
                ttsClean: "Noh ah tee keh see ah kah tah vor, neh eh kpoh dzee dzor leh lah meh hoh hoh hah.",
            },
            hausa: {
                native: "Ka shanye dukan wannan maganin ko da ka fara jin sauƙi.",
                phonetic: "Kah shahn-yeh doo-kahn wahn-nahn mah-gah-nin koh dah kah fah-rah jin sau-kee.",
                ttsClean: "Kah shahn yeh doo kahn wahn nahn mah gah nin koh dah kah fah rah jin sau kee.",
            },
        },
    },
    // Patient -> Nurse Symptom Decoder
    {
        id: "pat-1",
        speaker: "Patient -> Nurse",
        category: "Patient Complaints",
        english: "My stomach / abdomen is hurting me.",
        clinicalNote: "Common OPD triage complaint — assess quadrant, rebound tenderness, and stool history.",
        translations: {
            twi: {
                native: "Me yafunu yɛ me ya.",
                phonetic: "Meh yah-foo-noo yeh meh yah.",
                ttsClean: "Meh yah foo noo yeh meh yah.",
            },
            ga: {
                native: "Mimusu miiwaa mi.",
                phonetic: "Mee-moo-soo mee-wah mee.",
                ttsClean: "Mee moo soo mee wah mee.",
            },
            ewe: {
                native: "Dɔme le vevem.",
                phonetic: "Dor-meh leh veh-vehm.",
                ttsClean: "Dor meh leh veh vehm.",
            },
            hausa: {
                native: "Cikina yana mini ciwo.",
                phonetic: "Chee-kee-nah yah-nah mee-nee chee-woh.",
                ttsClean: "Chee kee nah yah nah mee nee chee woh.",
            },
        },
    },
    {
        id: "pat-2",
        speaker: "Patient -> Nurse",
        category: "Patient Complaints",
        english: "I have a severe headache and dizziness.",
        clinicalNote: "Red flag in pregnancy (pre-eclampsia) and hypertensive crisis — check BP & urine protein immediately.",
        translations: {
            twi: {
                native: "Me tirim bɔ me den, na m'ani so biri me.",
                phonetic: "Meh tee-reem bor meh dehn, nah mah-nee soh bee-ree meh.",
                ttsClean: "Meh tee reem bor meh dehn, nah mah nee soh bee ree meh.",
            },
            ga: {
                native: "Miyitso miiwaa mi waa, ni mihiɛ miidɔ mi.",
                phonetic: "Mee-yee-tsoh mee-wah mee wah, nee mee-hee-eh mee-dor mee.",
                ttsClean: "Mee yee tsoh mee wah mee wah, nee mee hee eh mee dor mee.",
            },
            ewe: {
                native: "Ta le ɖum sesĩe, eye ŋku dzi le tsyɔmyem.",
                phonetic: "Tah leh doom seh-see-eh, eh-yeh ngoo dzee leh tshor-myehm.",
                ttsClean: "Tah leh doom seh see eh, eh yeh goo dzee leh tshor myehm.",
            },
            hausa: {
                native: "Kaina yana mini ciwo sosai, kuma ina jin jiri.",
                phonetic: "Kai-nah yah-nah mee-nee chee-woh soh-sai, koo-mah ee-nah jin jee-ree.",
                ttsClean: "Kai nah yah nah mee nee chee woh soh sai, koo mah ee nah jin jee ree.",
            },
        },
    },
    {
        id: "pat-3",
        speaker: "Patient -> Nurse",
        category: "Patient Complaints",
        english: "I am bleeding / passing blood.",
        clinicalNote: "Urgent triage alert — assess haemodynamic stability, site of bleeding, and pregnancy status.",
        translations: {
            twi: {
                native: "Mogya reba me ho.",
                phonetic: "Moh-jah reh-bah meh hoh.",
                ttsClean: "Moh jah reh bah meh hoh.",
            },
            ga: {
                native: "La miiho mi.",
                phonetic: "Lah mee-hoh mee.",
                ttsClean: "Lah mee hoh mee.",
            },
            ewe: {
                native: "Ʋu le dodom le ŋunye.",
                phonetic: "Voo leh doh-dohm leh ngoo-nyeh.",
                ttsClean: "Voo leh doh dohm leh goo nyeh.",
            },
            hausa: {
                native: "Jini yana zuba daga jikina.",
                phonetic: "Jee-nee yah-nah zoo-bah dah-gah jee-kee-nah.",
                ttsClean: "Jee nee yah nah zoo bah dah gah jee kee nah.",
            },
        },
    },
]

export default function WardLanguageBridge() {
    const [lang, setLang] = useState<WardLang>("twi")
    const [category, setCategory] = useState<string>("All")
    const [search, setSearch] = useState<string>("")
    const [slowMode, setSlowMode] = useState<boolean>(true)
    const [playingId, setPlayingId] = useState<string>("")
    const [copiedId, setCopiedId] = useState<string>("")
    const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)

    useEffect(() => {
        if (typeof window !== "undefined" && "speechSynthesis" in window) {
            window.speechSynthesis.getVoices()
            window.speechSynthesis.onvoiceschanged = () => {
                window.speechSynthesis.getVoices()
            }
        }
        return () => {
            try {
                window.speechSynthesis?.cancel()
            } catch {}
        }
    }, [])

    const categories: Array<"All" | PhraseCategory> = [
        "All",
        "Admission",
        "Pain & History",
        "Vitals & Exam",
        "Maternal & Labour",
        "Medications",
        "Patient Complaints",
    ]

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase()
        return PHRASES.filter((p) => {
            if (category !== "All" && p.category !== category) return false
            if (!q) return true
            const tr = p.translations[lang]
            return (
                p.english.toLowerCase().includes(q) ||
                tr.native.toLowerCase().includes(q) ||
                tr.phonetic.toLowerCase().includes(q) ||
                p.clinicalNote.toLowerCase().includes(q)
            )
        })
    }, [lang, category, search])

    const speakPhrase = (phrase: WardPhrase) => {
        if (typeof window === "undefined" || !("speechSynthesis" in window)) return
        try {
            window.speechSynthesis.cancel()
        } catch {}
        const tr = phrase.translations[lang]
        const u = new SpeechSynthesisUtterance(tr.ttsClean)
        const voices = window.speechSynthesis.getVoices()
        const preferred =
            voices.find((v) => /en-GH|en-NG|en-GB/i.test(v.lang) && /natural|google|female|libby|daniel/i.test(v.name)) ||
            voices.find((v) => /en-GB|en-US|en/i.test(v.lang))
        if (preferred) u.voice = preferred
        u.rate = slowMode ? 0.72 : 0.94
        u.pitch = 1.0
        u.onstart = () => setPlayingId(phrase.id)
        u.onend = () => {
            setPlayingId("")
            utteranceRef.current = null
        }
        u.onerror = () => {
            setPlayingId("")
            utteranceRef.current = null
        }
        utteranceRef.current = u
        window.speechSynthesis.speak(u)
    }

    const copyPhrase = (phrase: WardPhrase) => {
        const tr = phrase.translations[lang]
        const out = `${LANG_META[lang].label} (${phrase.speaker}): "${tr.native}" [Say: ${tr.phonetic}] — ${phrase.english}`
        navigator.clipboard?.writeText(out).catch(() => {})
        setCopiedId(phrase.id)
        setTimeout(() => setCopiedId(""), 1800)
    }

    return (
        <div className="space-y-4">
            <div className="rounded-xl border border-teal-200 bg-teal-50/80 p-3.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                    <p className="text-xs font-extrabold text-teal-950">
                        Ghanaian Ward Language Bridge • {LANG_META[lang].dialect}
                    </p>
                    <p className="text-[11px] text-teal-800 mt-0.5">
                        Hospital-accurate bedside phrases &amp; patient symptom decoder ({LANG_META[lang].region}).
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => setSlowMode((s) => !s)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-extrabold cursor-pointer ${
                        slowMode
                            ? "border-indigo-300 bg-indigo-50 text-indigo-900"
                            : "border-slate-300 bg-white text-slate-700"
                    }`}
                >
                    {slowMode ? "🐢 Slow Clear Audio (0.72x)" : "⚡ Normal Speed (0.94x)"}
                </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {(Object.keys(LANG_META) as WardLang[]).map((k) => (
                    <button
                        key={k}
                        type="button"
                        onClick={() => setLang(k)}
                        className={`rounded-xl border px-2.5 py-2 text-xs font-extrabold transition-colors cursor-pointer ${
                            lang === k
                                ? "border-teal-700 bg-teal-700 text-white shadow-2xs"
                                : "border-slate-200 bg-white text-slate-700 hover:border-teal-300"
                        }`}
                    >
                        {LANG_META[k].label}
                    </button>
                ))}
            </div>

            <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search pain, stomach, bleeding, BP, labour, drugs, greeting..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
            />

            <div className="flex flex-wrap gap-1.5">
                {categories.map((c) => (
                    <button
                        key={c}
                        type="button"
                        onClick={() => setCategory(c)}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                            category === c
                                ? "bg-slate-900 text-white"
                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                    >
                        {c}
                    </button>
                ))}
            </div>

            <div className="space-y-2.5">
                {filtered.map((item) => {
                    const tr = item.translations[lang]
                    const isPatient = item.speaker === "Patient -> Nurse"
                    const isPlaying = playingId === item.id
                    return (
                        <div key={item.id} className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-1.5">
                                    <span className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${isPatient ? "bg-rose-100 text-rose-900" : "bg-amber-100 text-amber-900"}`}>
                                        {item.speaker}
                                    </span>
                                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                                        {item.category}
                                    </span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => speakPhrase(item)}
                                        className={`rounded-lg border px-2.5 py-1 text-[11px] font-extrabold cursor-pointer ${
                                            isPlaying
                                                ? "border-teal-600 bg-teal-700 text-white"
                                                : "border-teal-200 bg-teal-50 hover:bg-teal-100 text-teal-900"
                                        }`}
                                    >
                                        {isPlaying ? "🔊 Speaking..." : "🔊 Pronounce"}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => copyPhrase(item)}
                                        className="rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-700 cursor-pointer"
                                    >
                                        {copiedId === item.id ? "✓ Copied" : "Copy"}
                                    </button>
                                </div>
                            </div>
                            <p className="text-xs font-semibold text-slate-600">{item.english}</p>
                            <p className="text-sm sm:text-base font-extrabold text-teal-950 leading-snug">“{tr.native}”</p>
                            <p className="text-[11px] font-mono text-indigo-800 bg-indigo-50/80 rounded-lg px-2.5 py-1.5">
                                Say: {tr.phonetic}
                            </p>
                            <p className="text-[11px] text-slate-500">{item.clinicalNote}</p>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
