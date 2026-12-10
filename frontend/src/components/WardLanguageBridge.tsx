import { useMemo, useState } from "react"

export type WardLang = "twi" | "ga" | "ewe" | "hausa"

interface WardPhrase {
    id: string
    category: "Admission" | "Pain & History" | "Vitals & Exam" | "Maternal & Labour" | "Medications"
    english: string
    clinicalNote: string
    translations: Record<WardLang, { text: string; phonetic: string }>
}

const LANG_META: Record<WardLang, { label: string; region: string }> = {
    twi: { label: "Twi (Akan)", region: "Ashanti, Bono, Eastern, Central" },
    ga: { label: "Ga", region: "Greater Accra" },
    ewe: { label: "Ewe", region: "Volta, Oti" },
    hausa: { label: "Hausa", region: "Northern, Zongo Communities" },
}

const PHRASES: WardPhrase[] = [
    {
        id: "greet-1",
        category: "Admission",
        english: "Good morning. I am your student nurse taking care of you today.",
        clinicalNote: "Builds rapport during ward admission and morning handover rounds.",
        translations: {
            twi: { text: "Maakye. Meyɛ nɛɛs a merehwɛ wo nnɛ.", phonetic: "MAH-cheh. Meh-yeh nairs ah meh-reh-hweh woh n-neh." },
            ga: { text: "Ojekoo. Miji nɛɛs ni baakwɛ bo ŋmɛnɛ.", phonetic: "Oh-JEH-koh. Mee-jee nairs nee bah-kweh boh ng-meh-neh." },
            ewe: { text: "Ŋdi na wò. Nyee nye nɔs si akpɔ dziwò egbe.", phonetic: "Ng-dee nah woh. Nyeh-eh nyeh nors see ah-kpoh dzee-woh eh-gbeh." },
            hausa: { text: "Ina kwana. Ni ne ma'aikacin jinya da zai kula da kai/ke yau.", phonetic: "Ee-nah KWAH-nah. Nee neh mah-eye-kah-chin jin-yah dah zai koo-lah dah kai/keh yau." },
        },
    },
    {
        id: "pain-1",
        category: "Pain & History",
        english: "Where exactly does it hurt, and when did the pain start?",
        clinicalNote: "OLDCARTS / SOCRATES pain localization during clerkship.",
        translations: {
            twi: { text: "Ɛhefa pɔtee na ɛyɛ wo ya, na ɛhyɛɛ aseɛ da bɛn?", phonetic: "Eh-HEH-fah poh-teh nah eh-yeh woh yah, nah eh-sheh ah-see-eh dah behn?" },
            ga: { text: "Nɛgbɛ pɔtɛɛ ewaa bo, ni eje shishi mɛɛ be?", phonetic: "Neh-GBEH poh-teh eh-wah boh, nee eh-jeh shee-shee meh beh?" },
            ewe: { text: "Afika tututu le vevem wò, eye ɣekaɣie wòdze egɔme?", phonetic: "Ah-FEE-kah too-too-too leh veh-vehm woh, eh-yeh gheh-kah-ghee-eh woh-dzeh eh-gor-meh?" },
            hausa: { text: "Ina ne daidai ke maka/miki ciwo, kuma yaushe ya fara?", phonetic: "Ee-nah neh dai-dai keh mah-kah/mee-kee chee-woh, koo-mah yau-sheh yah fah-rah?" },
        },
    },
    {
        id: "pain-2",
        category: "Pain & History",
        english: "Do you have any allergies to drugs or food?",
        clinicalNote: "Mandatory safety check before administering IV antibiotics or analgesics.",
        translations: {
            twi: { text: "Aduro anaa aduane biara wɔ hɔ a ɛne wo honam nkɔ?", phonetic: "Ah-DOO-roh ah-nah ah-doo-ah-neh bee-ah-rah woh hor ah eh-neh woh hoh-nahm n-kor?" },
            ga: { text: "Tsofa loo niyenii ko yɛ ni kɛ ogbɔmɔtso eyaaa?", phonetic: "TSOH-fah loh nee-yeh-nee koh yeh nee keh oh-gbor-mor-tsoh eh-yah?" },
            ewe: { text: "Atike alo nuɖuɖu aɖe li si medzea ŋuwò oa?", phonetic: "Ah-TEE-keh ah-loh noo-doo-doo ah-deh lee see meh-dzeh-ah ngoo-woh oh-ah?" },
            hausa: { text: "Akwai wani magani ko abinci da ke sa maka/miki rashin lafiya?", phonetic: "Ah-kwai wah-nee mah-gah-nee koh ah-bin-chee dah keh sah mah-kah/mee-kee rah-shin lah-fee-yah?" },
        },
    },
    {
        id: "vitals-1",
        category: "Vitals & Exam",
        english: "Please relax your arm; I am going to check your blood pressure.",
        clinicalNote: "Ensures accurate cuff reading without isometric muscle tension.",
        translations: {
            twi: { text: "Gyae wo nsa mu bɔkɔɔ; merebɛhwɛ wo mogya mu ahoɔden (BP).", phonetic: "Jai woh n-sah moo bor-kor; meh-reh-beh-hweh woh moh-jah moo ah-hoh-dehn." },
            ga: { text: "Ha onine ahe ajɔ; mibaakwɛ o-BP.", phonetic: "Hah oh-nee-neh ah-heh ah-jor; mee-bah-kweh oh-BP." },
            ewe: { text: "Ɖe dzi ɖi le wò abɔ ŋu; mele wò BP kpɔ ge.", phonetic: "Deh dzee dee leh woh ah-bor ngoo; meh-leh woh BP kpoh geh." },
            hausa: { text: "Saki hannunka/ki; zan auna hawan jininka (BP).", phonetic: "Sah-kee hahn-noon-kah/kee; zahn au-nah hah-wahn jee-nin-kah." },
        },
    },
    {
        id: "vitals-2",
        category: "Vitals & Exam",
        english: "Take a deep breath in through your nose and breathe out slowly.",
        clinicalNote: "Used for lung auscultation and easing anxiety during cannulation.",
        translations: {
            twi: { text: "Home kɔ mu dennen fa wo hwene mu na yi gu bɔkɔɔ.", phonetic: "HOH-meh kor moo dehn-dehn fah woh hweh-neh moo nah yee goo bor-kor." },
            ga: { text: "Muɔ mli waa kɛtsɔ ogugɔ mli ni ojie kpo blɛoo.", phonetic: "Moo-or mlee wah keh-tsor oh-goo-gor mlee nee oh-jee-eh kpoh bleh-oh." },
            ewe: { text: "Gbɔ ɖe eme sesĩe to wò ŋɔti me eye nàɖe asi le eŋu blewu.", phonetic: "Gbor deh eh-meh seh-see-eh toh woh ngor-tee meh eh-yeh nah-deh ah-see leh eh-ngoo bleh-woo." },
            hausa: { text: "Ja numfashi sosai ta hanci sannan ka/ki fitar a hankali.", phonetic: "Jah noom-fah-shee soh-sai tah hahn-chee sahn-nahn kah/kee fee-tahr ah hahn-kah-lee." },
        },
    },
    {
        id: "labour-1",
        category: "Maternal & Labour",
        english: "When a contraction comes, take a deep breath and push down gently.",
        clinicalNote: "Second-stage labour coaching on the maternity / labour ward.",
        translations: {
            twi: { text: "Sɛ yaw no ba a, home kɔ mu na mia wo mu.", phonetic: "Seh yau noh bah ah, HOH-meh kor moo nah mee-ah woh moo." },
            ga: { text: "Kɛji kɔɔ lɛ ba lɛ, muɔ mli waa ni omia ohe.", phonetic: "Keh-jee kor leh bah leh, moo-or mlee wah nee oh-mee-ah oh-heh." },
            ewe: { text: "Ne vevea va la, gbɔ ɖe eme sesĩe eye nàtsi ŋusẽ.", phonetic: "Neh veh-veh-ah vah lah, gbor deh eh-meh seh-see-eh eh-yeh nah-tsee ngoo-seh." },
            hausa: { text: "Idan naƙuda ta zo, ja numfashi sosai ki yi nishi.", phonetic: "Ee-dahn nah-koo-dah tah zoh, jah noom-fah-shee soh-sai kee yee nee-shee." },
        },
    },
    {
        id: "meds-1",
        category: "Medications",
        english: "Take one tablet in the morning and one in the evening after food.",
        clinicalNote: "Discharge & OPD counseling to prevent NSAID/antibiotic GI upset.",
        translations: {
            twi: { text: "Didi wie a, nom baako anɔpa na nom baako anwummere.", phonetic: "Dee-dee wee-eh ah, nohm bah-koh ah-nor-pah nah nohm bah-koh ahn-woom-meh-reh." },
            ga: { text: "Kɛji oye nii ogbe naa lɛ, nu ekome leebi ni onu ekome gbɛkɛ.", phonetic: "Keh-jee oh-yeh nee oh-gbeh nah leh, noo eh-koh-meh leh-bee nee oh-noo eh-koh-meh gbeh-keh." },
            ewe: { text: "Ne èɖu nu vɔ la, no ɖeka ŋdi eye nàno ɖeka fiɛ.", phonetic: "Neh eh-doo noo vor lah, noh deh-kah ng-dee eh-yeh nah-noh deh-kah fee-eh." },
            hausa: { text: "Bayan kin/ka ci abinci, sha ƙwaya ɗaya da safe da ƙwaya ɗaya da yamma.", phonetic: "Bah-yahn kin/kah chee ah-bin-chee, shah kwah-yah dah-yah dah sah-feh dah kwah-yah dah-yah dah yahm-mah." },
        },
    },
    {
        id: "meds-2",
        category: "Medications",
        english: "Finish all the antibiotics even if you start feeling better.",
        clinicalNote: "Prevents antimicrobial resistance (AMR) on outpatient discharge.",
        translations: {
            twi: { text: "Nom aduro yi nyinaa wie koraa, sɛ wo ho tɔ wo mpo a.", phonetic: "Nohm ah-DOO-roh yee nyee-nah wee-eh koh-rah, seh woh hoh tor woh m-poh ah." },
            ga: { text: "Nu tsofa nɛɛ fɛɛ ogbe naa, kɛji ohe wa bo po lɛ.", phonetic: "Noo TSOH-fah neh feh oh-gbeh nah, keh-jee oh-heh wah boh poh leh." },
            ewe: { text: "No atike sia katã vɔ, ne èkpɔ dzidzɔ le lãme xoxo hã.", phonetic: "Noh ah-TEE-keh see-ah kah-tah vor, neh eh-kpoh dzee-dzor leh lah-meh hoh-hoh hah." },
            hausa: { text: "Ka/Ki shanye dukan wannan maganin ko da kin/ka fara jin sauƙi.", phonetic: "Kah/Kee shahn-yeh doo-kahn wahn-nahn mah-gah-nin koh dah kin/kah fah-rah jin sau-kee." },
        },
    },
]

export default function WardLanguageBridge() {
    const [lang, setLang] = useState<WardLang>("twi")
    const [category, setCategory] = useState<string>("All")
    const [search, setSearch] = useState<string>("")
    const [copiedId, setCopiedId] = useState<string>("")

    const categories = ["All", "Admission", "Pain & History", "Vitals & Exam", "Maternal & Labour", "Medications"]

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase()
        return PHRASES.filter((p) => {
            if (category !== "All" && p.category !== category) return false
            if (!q) return true
            const tr = p.translations[lang]
            return (
                p.english.toLowerCase().includes(q) ||
                tr.text.toLowerCase().includes(q) ||
                tr.phonetic.toLowerCase().includes(q) ||
                p.clinicalNote.toLowerCase().includes(q)
            )
        })
    }, [lang, category, search])

    const speakPhonetic = (phrase: WardPhrase) => {
        if (typeof window === "undefined" || !("speechSynthesis" in window)) return
        window.speechSynthesis.cancel()
        const u = new SpeechSynthesisUtterance(phrase.translations[lang].phonetic)
        u.rate = 0.82
        window.speechSynthesis.speak(u)
    }

    const copyPhrase = (phrase: WardPhrase) => {
        const tr = phrase.translations[lang]
        const out = `${LANG_META[lang].label}: "${tr.text}" (${tr.phonetic}) — ${phrase.english}`
        navigator.clipboard?.writeText(out).catch(() => {})
        setCopiedId(phrase.id)
        setTimeout(() => setCopiedId(""), 1800)
    }

    return (
        <div className="space-y-4">
            <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-3">
                <p className="text-xs font-extrabold text-teal-950">Ghanaian Ward Language Bridge</p>
                <p className="text-[11px] text-teal-800 mt-0.5">
                    Bedside nursing phrases for clinical rotations across Ghana ({LANG_META[lang].region}).
                </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {(Object.keys(LANG_META) as WardLang[]).map((k) => (
                    <button
                        key={k}
                        type="button"
                        onClick={() => setLang(k)}
                        className={`rounded-xl border px-2.5 py-2 text-xs font-extrabold transition-colors cursor-pointer ${
                            lang === k
                                ? "border-teal-700 bg-teal-700 text-white"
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
                placeholder="Search pain, BP, labour, drugs, greeting..."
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
                    return (
                        <div key={item.id} className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs space-y-2">
                            <div className="flex items-start justify-between gap-2">
                                <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-900">
                                    {item.category}
                                </span>
                                <div className="flex items-center gap-1.5">
                                    <button
                                        type="button"
                                        onClick={() => speakPhonetic(item)}
                                        className="rounded-lg border border-slate-200 bg-slate-50 hover:bg-teal-50 hover:border-teal-300 px-2 py-1 text-[11px] font-bold text-slate-700 cursor-pointer"
                                    >
                                        🔊 Pronounce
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
                            <p className="text-sm font-extrabold text-teal-950 leading-snug">“{tr.text}”</p>
                            <p className="text-[11px] font-mono text-indigo-700 bg-indigo-50/70 rounded-lg px-2.5 py-1">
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
