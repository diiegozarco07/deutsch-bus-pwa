// DeutschBus — Pack Semana 1 (28 dic 2026 – 3 ene 2027)
// Privacy-safe public dataset (no personal identifiers or private exam keys).
window.DEUTSCHBUS_PACK = {
  weekId: "semana_01",
  weekLabel: "Semana 1",
  dateRange: "28 dic 2026 – 3 ene 2027",
  levelLabel: "A1.1 → A1.2",
  cards: [
    {
      id: "S01-01",
      type: "Sustantivo",
      topic: "Dativ fem.",
      prompt: "In ___ ___ höre ich gern Musik.",
      answer: "meiner Freizeit (die Freizeit)",
      writeAnswer: "meiner Freizeit",
      morphology: "s. pl. común · sufijo -zeit = femenino · in (estático) + Dativ → der/meiner.",
      example: "In meiner Freizeit höre ich gern Musik.",
      why: "Cuando 'in' indica ubicación o marco estático rige Dativ. Como 'die Freizeit' es femenino, 'meine' cambia a 'meiner'.",
      blocks: ["In", "meiner", "Freizeit", "höre", "ich", "gern", "Musik."],
      solutionSentence: "In meiner Freizeit höre ich gern Musik."
    },
    {
      id: "S01-02",
      type: "Sustantivo",
      topic: "Dativ fem.",
      prompt: "Ich benutze KI bei ___ ___.",
      answer: "meiner Arbeit (die Arbeit, -en)",
      writeAnswer: "meiner Arbeit",
      morphology: "mayúscula obligatoria · 'bei' siempre rige Dativ → der/meiner Arbeit.",
      example: "Bei meiner Arbeit benutze ich KI für Tabellen.",
      why: "La preposición 'bei' siempre exige Dativ. En femenino singular: die → der / meine → meiner.",
      blocks: ["Bei", "meiner", "Arbeit", "benutze", "ich", "KI."],
      solutionSentence: "Bei meiner Arbeit benutze ich KI."
    },
    {
      id: "S01-03",
      type: "Sustantivo",
      topic: "Mayúsc. / Umlaut",
      prompt: "Ich lerne jeden Tag zehn neue ___.",
      answer: "Wörter (das Wort, ¨-er / -e)",
      writeAnswer: "Wörter",
      morphology: "Pl: die Wörter (palabras sueltas) / die Worte (dichos o frase). Ojo Umlaut ö y mayúscula W.",
      example: "Ich kenne noch nicht viele deutsche Wörter.",
      why: "Todos los sustantivos en alemán llevan mayúscula inicial. Para palabras sueltas de vocabulario se usa 'Wörter'.",
      blocks: ["Ich", "lerne", "jeden", "Tag", "zehn", "neue", "Wörter."],
      solutionSentence: "Ich lerne jeden Tag zehn neue Wörter."
    },
    {
      id: "S01-04",
      type: "Sustantivo",
      topic: "Mayúsc. / Calco",
      prompt: "Ich mache viele ___ schneller.",
      answer: "Dinge / Sachen (das Ding, -e · die Sache, -n)",
      writeAnswer: "Dinge",
      morphology: "Bisílabos en -e (~90% femeninos: die Sache). Plural de das Ding: die Dinge.",
      example: "Mit KI kann ich viele Dinge schneller machen.",
      why: "Evita escribir sustantivos en minúscula como en inglés o español: 'Dinge' y 'Sachen' siempre con mayúscula.",
      blocks: ["Mit", "KI", "kann", "ich", "viele", "Dinge", "schneller", "machen."],
      solutionSentence: "Mit KI kann ich viele Dinge schneller machen."
    },
    {
      id: "S01-05",
      type: "Sustantivo",
      topic: "Colocación",
      prompt: "Wir möchten zusammen ___ machen.",
      answer: "Sport (der Sport, s. pl.)",
      writeAnswer: "Sport",
      morphology: "Expresión fija: Sport machen / Sport treiben. Akk: den Sport.",
      example: "Am Samstag möchte ich zusammen Sport machen.",
      why: "'Sport' es un sustantivo masculino en singular sin artículo en la expresión fija 'Sport machen' (con mayúscula).",
      blocks: ["Am", "Samstag", "möchte", "ich", "zusammen", "Sport", "machen."],
      solutionSentence: "Am Samstag möchte ich zusammen Sport machen."
    },
    {
      id: "S01-06",
      type: "Verbo (prep.)",
      topic: "Preposición",
      prompt: "Ich komme ___ Mexiko.",
      answer: "aus (kommen aus + Dat.)",
      writeAnswer: "aus",
      morphology: "kommt · kam · ist gekommen (aux. sein). Origen = 'aus', nunca 'auf'.",
      example: "Ich komme aus Mexiko und wohne in einer großen Stadt.",
      why: "Para indicar país o ciudad de origen se usa siempre 'aus'. Para residencia/ubicación se usa 'in'.",
      blocks: ["Ich", "komme", "aus", "Mexiko."],
      solutionSentence: "Ich komme aus Mexiko."
    },
    {
      id: "S01-07",
      type: "Verbo (sein)",
      topic: "Perfekt",
      prompt: "Gestern ___ ich mit dem Bus ___.",
      answer: "bin ... gefahren (fahren, aux. sein)",
      writeAnswer: "bin gefahren",
      morphology: "fährt · fuhr · ist gefahren. Movimiento de A → B exige auxiliar 'sein'.",
      example: "Gestern bin ich mit dem Bus nach Hause gefahren.",
      why: "Los verbos de desplazamiento con cambio de lugar (fahren, gehen, fliegen) forman Perfekt con 'sein'.",
      blocks: ["Gestern", "bin", "ich", "mit", "dem", "Bus", "gefahren."],
      solutionSentence: "Gestern bin ich mit dem Bus gefahren."
    },
    {
      id: "S01-08",
      type: "Verbo sep.",
      topic: "Separables",
      prompt: "Jeden Morgen ___ ich um 4:30 Uhr ___.",
      answer: "stehe ... auf (auf|stehen, sein)",
      writeAnswer: "stehe auf",
      morphology: "steht auf · stand auf · ist aufgestanden. Prefijo separable al final en minúscula.",
      example: "Jeden Morgen stehe ich um 4:30 Uhr auf.",
      why: "En presente, el prefijo 'auf-' se separa y cierra la oración siempre en minúscula ('auf').",
      blocks: ["Jeden", "Morgen", "stehe", "ich", "um", "4:30", "Uhr", "auf."],
      solutionSentence: "Jeden Morgen stehe ich um 4:30 Uhr auf."
    },
    {
      id: "S01-09",
      type: "Verbo sep.",
      topic: "Separables / Perf.",
      prompt: "Gestern ___ ich im Supermarkt ___.",
      answer: "habe ... eingekauft (ein|kaufen, haben)",
      writeAnswer: "habe eingekauft",
      morphology: "kauft ein · kaufte ein · hat eingekauft. No decir 'gehe gekauft'.",
      example: "Gestern habe ich im Supermarkt eingekauft.",
      why: "El participio de un verbo separable coloca '-ge-' entre el prefijo y la raíz: ein-ge-kauft.",
      blocks: ["Gestern", "habe", "ich", "im", "Supermarkt", "eingekauft."],
      solutionSentence: "Gestern habe ich im Supermarkt eingekauft."
    },
    {
      id: "S01-10",
      type: "Verbo modal",
      topic: "Modales",
      prompt: "Ich ___ in Deutschland arbeiten.",
      answer: "möchte (mögen → möchten)",
      writeAnswer: "möchte",
      morphology: "ich/er möchte · du möchtest · wir möchten. Sin -n con 'ich'.",
      example: "Ich möchte mit dir etwas trinken.",
      why: "Con el sujeto 'ich', el verbo modal es 'möchte' (terminación -e). '-n' corresponde a wir/sie/Sie.",
      blocks: ["Ich", "möchte", "in", "Deutschland", "arbeiten."],
      solutionSentence: "Ich möchte in Deutschland arbeiten."
    },
    {
      id: "S01-11",
      type: "Verbos / Ort.",
      topic: "Ortografía",
      prompt: "Ich ___ Deutsch und ___ KI.",
      answer: "lerne / benutze",
      writeAnswer: "lerne benutze",
      morphology: "lernt · lernte · hat gelernt | benutzt · benutzte · hat benutzt.",
      example: "Ich lerne Deutsch und benutze KI bei meiner Arbeit.",
      why: "Cuida la ortografía alemana: 'lerne' (sin 'a') y 'benutze' (t antes de z, no 'benuzte').",
      blocks: ["Ich", "lerne", "Deutsch", "und", "benutze", "KI."],
      solutionSentence: "Ich lerne Deutsch und benutze KI."
    },
    {
      id: "S01-12",
      type: "Estructura V2",
      topic: "Orden verbal",
      prompt: "Morgen ___ ___ im Büro.",
      answer: "arbeite ich (Posición V2)",
      writeAnswer: "arbeite ich",
      morphology: "[Pos. 1: Tiempo/Lugar] + [Verbo pos. 2] + [Sujeto] + [Resto].",
      example: "Morgen arbeite ich im Büro.",
      why: "Si el tiempo ('Morgen') ocupa la posición 1, el verbo conjugado se queda en la 2 e invierte al sujeto.",
      blocks: ["Morgen", "arbeite", "ich", "im", "Büro."],
      solutionSentence: "Morgen arbeite ich im Büro."
    },
    {
      id: "S01-13",
      type: "Satzklammer",
      topic: "Orden verbal",
      prompt: "Ich möchte ___ ___ ___ ___.",
      answer: "mit dir etwas trinken (corchete verbal)",
      writeAnswer: "mit dir etwas trinken",
      morphology: "Modal en posición 2 · infinitivo cierra la oración al final.",
      example: "Ich möchte am Samstag mit dir etwas trinken.",
      why: "La 'Satzklammer' abre con el modal conjugado y se cierra con el infinitivo hasta el final.",
      blocks: ["Ich", "möchte", "mit", "dir", "etwas", "trinken."],
      solutionSentence: "Ich möchte mit dir etwas trinken."
    },
    {
      id: "S01-14",
      type: "Negación",
      topic: "kein vs. nicht",
      prompt: "Ich trinke ___ Kaffee, aber ich arbeite heute ___.",
      answer: "keinen / nicht",
      writeAnswer: "keinen nicht",
      morphology: "der Kaffee (Akk. masc.) → keinen Kaffee · verbo/adverbio → nicht.",
      example: "Ich trinke keinen Kaffee und ich arbeite heute nicht.",
      why: "Los sustantivos sin artículo definido se niegan con 'kein-' declinado (Akk. masc. = keinen); los verbos con 'nicht'.",
      blocks: ["Ich", "trinke", "keinen", "Kaffee,", "aber", "ich", "arbeite", "heute", "nicht."],
      solutionSentence: "Ich trinke keinen Kaffee, aber ich arbeite heute nicht."
    },
    {
      id: "S01-15",
      type: "Conector",
      topic: "V2 vs. Nebensatz",
      prompt: "Ich benutze KI, ___ ___ ich schneller arbeiten.",
      answer: "so kann (V2) · o 'weil ich ... will' (final)",
      writeAnswer: "so kann",
      morphology: "So/Deshalb + V2 vs. ..., weil + sujeto + ... + verbo conjugado al final.",
      example: "Ich lerne Deutsch, weil ich in Deutschland arbeiten möchte.",
      why: "'So' / 'Deshalb' actúan como posición 1 (V2). En cambio, 'weil' manda el verbo conjugado al final.",
      blocks: ["Ich", "lerne", "Deutsch,", "weil", "ich", "in", "Deutschland", "arbeiten", "möchte."],
      solutionSentence: "Ich lerne Deutsch, weil ich in Deutschland arbeiten möchte."
    }
  ],
  days: [
    {
      id: "mon",
      short: "Lun",
      num: "28",
      fullTitle: "Lunes 28 de diciembre",
      focus: "Orden verbal V2 + Dativ femenino",
      wifiTasks: [
        "Descargar en YT Premium: Nicos Weg F1, F2 y Super Easy German (21).",
        "Descargar en YT Music: Coffee Break German S1E01.",
        "Revisar que DeutschBus diga 'Offline listo' antes de salir."
      ],
      ruleTitle: "Regla V2: el verbo es el rey",
      ruleFormula: "[Pos. 1: Tiempo / Lugar] + <span class='hl'>VERBO</span> + <span class='am'>Sujeto</span> + Resto",
      ruleBody: "En oraciones enunciativas el verbo conjugado ocupa siempre la posición 2. Si empiezas con 'Morgen', 'Heute', 'Am Abend' o 'In meiner Freizeit', inviertes verbo y sujeto. Además, 'in' estático y 'bei' rigen Dativ femenino: meine → meiner.",
      readingTitle: "Ein Montag in Mexiko",
      readingText: "Ich heiße Diego. Ich komme aus Mexiko und wohne in einer ruhigen Stadt. Jeden Morgen stehe ich um 4:30 Uhr auf. Um 7:01 Uhr fahre ich mit dem Bus zur Arbeit. Bei meiner Arbeit benutze ich KI. So kann ich viele Dinge schneller machen. Am Abend habe ich endlich Freizeit. In meiner Freizeit höre ich gern Musik und lerne Deutsch. Heute lerne ich zehn neue Wörter.",
      vocab: [
        ["die Freizeit", "s. pl. común · Dat: der", "sufijo -zeit → fem."],
        ["die Arbeit", "-en · Dat: der", "mayúscula obligatoria"],
        ["das Wort", "¨-er (Wörter) / -e", "vocabulario suelto: Wörter"],
        ["die Sache", "-n · Dat: der", "bisílabo en -e (~90% die)"],
        ["der Morgen", "- · am Morgen", "partes del día → der"]
      ],
      drills: [
        {
          id: "L1",
          type: "mcq",
          q: "Elige el orden correcto (V2):",
          options: ["Morgen ich arbeite im Büro.", "Morgen arbeite ich im Büro.", "Morgen im Büro ich arbeite."],
          answer: 1,
          why: "Tras 'Morgen' (pos. 1), el verbo conjugado 'arbeite' debe ir en posición 2."
        },
        {
          id: "L2",
          type: "mcq",
          q: "Completa (Dativ fem.): 'In ___ ___ höre ich gern Musik.'",
          options: ["meine Freizeit", "meiner Freizeit", "meinen Freizeit"],
          answer: 1,
          why: "'in' estático rige Dativ; 'die Freizeit' (fem.) cambia meine → meiner."
        },
        {
          id: "L3",
          type: "mcq",
          q: "Completa: '___ ___ Arbeit benutze ich KI.'",
          options: ["Bei meiner", "Auf meine", "In meiner (minúscula)"],
          answer: 0,
          why: "'bei' siempre exige Dativ → bei meiner Arbeit (con mayúscula)."
        },
        {
          id: "L4",
          type: "mcq",
          q: "Elige la opción correcta:",
          options: ["So ich kann schneller arbeiten.", "So kann ich schneller arbeiten.", "So kann ich arbeiten schneller."],
          answer: 1,
          why: "'So' ocupa la posición 1, así que 'kann' va en la 2 e infinitivo al final."
        }
      ],
      videos: [
        { title: "Nicos Weg A1 · Folge 1: Hallo!", meta: "YT Premium · ~1:37 min", url: "https://www.youtube.com/watch?v=dC6ZGLzdaTs" },
        { title: "Nicos Weg A1 · Folge 2: Kein Problem!", meta: "YT Premium · ~1:51 min", url: "https://www.youtube.com/watch?v=upvuC9FR-xU" },
        { title: "Hobbies | Super Easy German (21)", meta: "YT Premium · vocabulario Freizeit", url: "https://www.youtube.com/watch?v=luM9zypWm9Y" },
        { title: "Coffee Break German S1E01", meta: "YT Music · ~20 min", url: "https://music.youtube.com/podcast/nxSkFYWiZ4M" }
      ],
      pmMode: "output",
      pmTitle: "Monólogo Pushed Output (Lunes)",
      pmTopic: "Cuenta tu lunes en 4–5 frases (graba audio offline o escribe aquí).",
      pmChecks: [
        "1 frase empezando con Heute o Morgen (V2)",
        "bei meiner Arbeit (mayúscula)",
        "in meiner Freizeit (verbo en pos. 2)",
        "aus Mexiko o in (tu ciudad)",
        "1 frase con So kann ich ..."
      ],
      recommendedCards: ["S01-01", "S01-02", "S01-06", "S01-12", "S01-13"]
    },
    {
      id: "tue",
      short: "Mar",
      num: "29",
      fullTitle: "Martes 29 de diciembre",
      focus: "Preposiciones aus / in / bei + Fluidez 4-3-2",
      wifiTasks: [
        "Descargar Nicos Weg A1 Folge 3: Tschüss! (si hay aviso regional, búscalo en DW Deutsch lernen).",
        "Descargar Coffee Break German S1E02 en YT Music.",
        "Revisar tus tarjetas REPASAR HOY en la pestaña SRS."
      ],
      ruleTitle: "aus vs. in vs. bei",
      ruleFormula: "<span class='hl'>aus</span> = origen · <span class='am'>in</span> = ubicación · <span class='hl'>bei</span> = trabajo",
      ruleBody: "Nunca uses 'auf' para países o ciudades de origen. 'Ich komme aus Mexiko', 'Ich wohne in ...', 'Bei meiner Arbeit benutze ich KI'.",
      readingTitle: "Woher kommst du?",
      readingText: "Hallo! Ich bin Ana. Ich komme aus Kolumbien, aber ich wohne in Berlin. Bei meiner Arbeit spreche ich Deutsch und Englisch. Am Wochenende fahre ich oft nach Hamburg. In meiner Freizeit mache ich gern Sport. Und woher kommst du?",
      vocab: [
        ["kommen aus + Dat.", "kommt · kam · ist gekommen", "indica país/ciudad de origen"],
        ["wohnen in + Dat.", "wohnt · wohnte · hat gewohnt", "residencia dentro de ciudad"],
        ["das Wochenende", "-n · am Wochenende", "fin de semana"],
        ["der Sport", "s. pl. · Sport machen", "siempre con mayúscula"]
      ],
      drills: [
        {
          id: "M1",
          type: "mcq",
          q: "Completa: 'Ich komme ___ Mexiko und wohne ___ meiner Stadt.'",
          options: ["auf / in", "aus / in", "aus / auf"],
          answer: 1,
          why: "Origen = 'aus'; ubicación/residencia = 'in'."
        },
        {
          id: "M2",
          type: "mcq",
          q: "Completa: '___ meiner Arbeit brauche ich Excel.'",
          options: ["Bei", "Auf", "Aus"],
          answer: 0,
          why: "Para 'en mi trabajo' la colocación fija es 'Bei meiner Arbeit'."
        },
        {
          id: "M3",
          type: "mcq",
          q: "Orden V2: 'Am Wochenende ___ ich oft Sport.'",
          options: ["ich mache", "mache", "machen"],
          answer: 1,
          why: "'Am Wochenende' es pos. 1; el verbo conjugado 'mache' va en pos. 2."
        },
        {
          id: "M4",
          type: "mcq",
          q: "Traduce: 'En mi tiempo libre escucho música.'",
          options: ["In meine Freizeit ich höre Musik.", "In meiner Freizeit höre ich Musik.", "Auf meiner Freizeit höre ich musik."],
          answer: 1,
          why: "Dativ fem. (meiner Freizeit) + V2 (höre ich) + mayúscula (Musik)."
        }
      ],
      videos: [
        { title: "Nicos Weg A1 · Folge 3: Tschüss!", meta: "YT Premium · ~1:16 min", url: "https://www.youtube.com/watch?v=idFrq0H1Af0" },
        { title: "CBG S1E02: “How are you?”", meta: "YT / YT Music", url: "https://www.youtube.com/watch?v=5mc75ZJsNpg" }
      ],
      pmMode: "timer",
      pmTitle: "Drill 4-3-2 (Martes)",
      pmTopic: "Tu presentación y rutina usando SOLO las frases ya corregidas del lunes.",
      pmChecks: ["Ronda 1: 4 min sin detenerte", "Ronda 2: 3 min más fluido", "Ronda 3: 2 min directo al punto"],
      recommendedCards: ["S01-04", "S01-05", "S01-06", "S01-12"]
    },
    {
      id: "wed",
      short: "Mié",
      num: "30",
      fullTitle: "Miércoles 30 de diciembre",
      focus: "Mayúsculas, Umlaut/ß y calcos ES/EN",
      wifiTasks: [
        "Descargar Nicos Weg A1 Folge 4: Von A bis Z.",
        "Descargar Super Easy German (1): Introduce yourself.",
        "Revisar 3–4 frases de tu monólogo del lunes."
      ],
      ruleTitle: "Ortografía alemana sin calcos",
      ruleFormula: "Sustantivo = <span class='hl'>MAYÚSCULA</span> · diptongo + <span class='am'>ß</span> (weiß, heiß)",
      ruleBody: "Corrige los errores más frecuentes: 'lerne' (sin a), 'benutze' (no benuzte), 'Wörter' y 'Dinge' con mayúscula, 'ich' en minúscula dentro de oración, y 'Tut mir leid' (ei).",
      readingTitle: "Jeden Tag ein bisschen besser",
      readingText: "Ich lerne Deutsch, weil ich in Deutschland arbeiten möchte. Manchmal kenne ich ein Wort nicht. Das ist kein Problem! Ich benutze gute Übungen und lerne jeden Tag neue Dinge. Weißt du, was wichtig ist? Übung! Morgen arbeite ich wieder im Büro und höre im Bus einen Podcast.",
      vocab: [
        ["lernen", "lernt · lernte · hat gelernt", "sin 'a' (no 'learne')"],
        ["benutzen", "benutzt · benutzte · hat benutzt", "t antes de z"],
        ["wissen", "weiß · wusste · hat gewusst", "ß tras diptongo ei"],
        ["die Übung", "-en · Dat: der", "sufijo -ung → siempre die"]
      ],
      drills: [
        {
          id: "X1",
          type: "mcq",
          q: "¿Cuál está escrita 100% correctamente?",
          options: ["Tut mir laid, ich weiss nicht viele wörter.", "Tut mir leid, ich weiß nicht viele Wörter.", "Tut mir leid, Ich weiss nicht viele Wörter."],
          answer: 1,
          why: "'leid' (ei), 'ich' minúscula en medio, 'weiß' (ß tras diptongo) y 'Wörter' con mayúscula."
        },
        {
          id: "X2",
          type: "mcq",
          q: "Completa: 'Ich ___ KI bei meiner Arbeit.'",
          options: ["benuzte", "benutze", "benütze (no es el estándar aquí)"],
          answer: 1,
          why: "El verbo es 'benutzen' → ich benutze."
        },
        {
          id: "X3",
          type: "mcq",
          q: "Intercalado: 'Morgen ___ ich um 4:30 Uhr ___.'",
          options: ["stehe / Auf", "stehe / auf", "aufstehe / -"],
          answer: 1,
          why: "Separable en presente: V2 'stehe' y prefijo 'auf' en minúscula al final."
        },
        {
          id: "X4",
          type: "mcq",
          q: "¿Por qué 'weiß' lleva ß y no ss?",
          options: ["Porque es un sustantivo.", "Porque va después del diptongo 'ei'.", "Porque es plural."],
          answer: 1,
          why: "Tras vocal larga o diptongo (ei, au, eu) la ortografía alemana usa ß."
        }
      ],
      videos: [
        { title: "Nicos Weg A1 · Folge 4: Von A bis Z", meta: "YT Premium", url: "https://www.youtube.com/watch?v=-qAuGimugds" },
        { title: "Introduce yourself | Super Easy German (1)", meta: "YT Premium", url: "https://www.youtube.com/watch?v=r94aqLUO0wo" }
      ],
      pmMode: "output",
      pmTitle: "Monólogo Pushed Output (Miércoles)",
      pmTopic: "¿Por qué aprendes alemán y cómo usas la IA para trabajar mejor?",
      pmChecks: [
        "Usar lerne y benutze correctamente",
        "Incluir Wörter o Dinge con mayúscula",
        "1 frase con deshalb o So kann ich ...",
        "1 frase con ich weiß nicht"
      ],
      recommendedCards: ["S01-03", "S01-04", "S01-08", "S01-11"]
    },
    {
      id: "thu",
      short: "Jue",
      num: "31",
      fullTitle: "Jueves 31 de diciembre",
      focus: "Satzklammer con modales + Fluidez 4-3-2",
      wifiTasks: [
        "Descargar Super Easy German (78): What's your daily routine?",
        "Repasar tarjetas vencidas en SRS (especialmente S01-10 y S01-13)."
      ],
      ruleTitle: "Satzklammer (el corchete verbal)",
      ruleFormula: "Sujeto + <span class='hl'>MODAL (pos. 2)</span> + [Resto] + <span class='am'>INFINITIVO (final)</span>",
      ruleBody: "Con ich/er/sie: möchte, kann, will, muss (sin -n). El verbo principal en infinitivo siempre cierra la oración. Pregunta con 'nosotros': 'Können wir...?' (no 'uns').",
      readingTitle: "Pläne für das Wochenende",
      readingText: "Am Samstag möchte ich mit meinem Freund zusammen Sport machen. Danach wollen wir etwas trinken. Im Alltag kann ich nicht immer lange lernen, aber im Bus höre ich gern Podcasts. Ich möchte jeden Tag ein bisschen besser Deutsch sprechen.",
      vocab: [
        ["möchten", "ich möchte · wir möchten", "deseo cortés (sin -n con ich)"],
        ["können", "ich kann · wir können", "habilidad / posibilidad"],
        ["wollen", "ich will · wir wollen", "intención fuerte"],
        ["müssen", "ich muss · wir müssen", "obligación"]
      ],
      drills: [
        {
          id: "J1",
          type: "mcq",
          q: "Elige el corchete verbal correcto:",
          options: ["Ich möchte etwas trinken mit dir.", "Ich möchte mit dir etwas trinken.", "Ich möchten mit dir etwas trinken."],
          answer: 1,
          why: "Modal 'möchte' (sin -n) en pos. 2 e infinitivo 'trinken' al final."
        },
        {
          id: "J2",
          type: "mcq",
          q: "Corrige: '¿Podemos hacer deporte juntos?'",
          options: ["Kannst uns zusammen Sport machen?", "Können wir zusammen Sport machen?", "Können uns Sport zusammen machen?"],
          answer: 1,
          why: "El sujeto 'nosotros' es 'wir' (Nominativ), no 'uns'."
        },
        {
          id: "J3",
          type: "mcq",
          q: "Completa (V2 + modal): 'Morgen ___ ich im Büro ___.'",
          options: ["muss / arbeiten", "arbeiten / muss", "müssen / arbeiten"],
          answer: 0,
          why: "Modal conjugado en pos. 2 ('muss') + infinitivo al final ('arbeiten')."
        },
        {
          id: "J4",
          type: "mcq",
          q: "Intercalado: 'Ich komme ___ Mexiko.'",
          options: ["auf", "aus", "bei"],
          answer: 1,
          why: "País de origen siempre usa 'aus'."
        }
      ],
      videos: [
        { title: "What's your daily routine? | Super Easy German (78)", meta: "YT Premium · V2 y aufstehen", url: "https://www.youtube.com/watch?v=F0CFFJLQUcM" }
      ],
      pmMode: "timer",
      pmTitle: "Drill 4-3-2 (Jueves)",
      pmTopic: "Was möchte ich am Wochenende machen? (Solo estructuras ya dominadas.)",
      pmChecks: ["Ronda 1: 4 min", "Ronda 2: 3 min", "Ronda 3: 2 min"],
      recommendedCards: ["S01-05", "S01-10", "S01-13", "S01-15"]
    },
    {
      id: "fri",
      short: "Vie",
      num: "1",
      fullTitle: "Viernes 1 de enero de 2027",
      focus: "Integración Semana 1 + preview kein / Perfekt",
      wifiTasks: [
        "Descargar Coffee Break German: Woher kommst du?",
        "Repasar en SRS las tarjetas que sigan en etapa 0–1."
      ],
      ruleTitle: "Puente a Semanas 2 y 3",
      ruleFormula: "Akk. masc.: <span class='hl'>keinen</span> Kaffee · Mov.: <span class='am'>bin ... gefahren</span>",
      ruleBody: "Integra todo lo de la Semana 1 con un vistazo rápido a lo que viene: negación de sustantivo masculino ('keinen Kaffee') vs. verbo ('nicht'), y Perfekt con 'sein' (fahren) vs. 'haben' (einkaufen).",
      readingTitle: "Ein guter Freitag",
      readingText: "Heute ist Freitag. Ich stehe früh auf, aber ich trinke keinen Kaffee. Ich komme aus Mexiko und arbeite in einer großen Stadt. Gestern bin ich mit dem Bus gefahren. Bei meiner Arbeit benutze ich KI. So kann ich schneller arbeiten. In meiner Freizeit möchte ich Deutsch lernen und zusammen mit Freunden Sport machen.",
      vocab: [
        ["fahren", "fährt · fuhr · ist gefahren", "cambio de lugar → sein"],
        ["einkaufen", "kauft ein · kaufte ein · hat eingekauft", "separable → haben"],
        ["der Kaffee", "Akk: den / keinen Kaffee", "masc. → keinen"]
      ],
      drills: [
        {
          id: "V1",
          type: "mcq",
          q: "Completa Perfekt: 'Gestern ___ ich mit dem Bus ___.'",
          options: ["habe / gefahren", "bin / gefahren", "bin / fahren"],
          answer: 1,
          why: "'fahren' (desplazamiento A→B) usa auxiliar 'sein' + participio 'gefahren'."
        },
        {
          id: "V2",
          type: "mcq",
          q: "Completa separable: 'Gestern ___ ich im Supermarkt ___.'",
          options: ["bin / eingekauft", "habe / eingekauft", "gehe / gekauft"],
          answer: 1,
          why: "'einkaufen' forma Perfekt con 'haben' + 'eingekauft'."
        },
        {
          id: "V3",
          type: "mcq",
          q: "Negación: 'Ich trinke ___ Kaffee, aber ich arbeite heute ___.'",
          options: ["kein / nicht", "keinen / nicht", "nicht / keinen"],
          answer: 1,
          why: "'der Kaffee' es Akk. masculino → 'keinen'; el verbo se niega con 'nicht'."
        },
        {
          id: "V4",
          type: "mcq",
          q: "Subordinada con 'weil':",
          options: ["..., weil ich möchte in Deutschland arbeiten.", "..., weil ich in Deutschland arbeiten möchte.", "..., weil möchte ich arbeiten in Deutschland."],
          answer: 1,
          why: "En una Nebensatz con 'weil', el verbo conjugado ('möchte') va al final."
        }
      ],
      videos: [
        { title: "Woher kommst du? | Coffee Break German", meta: "YT / YT Music · refuerza aus", url: "https://www.youtube.com/watch?v=9Sfs4NU78Rc" }
      ],
      pmMode: "output",
      pmTitle: "Monólogo Integrador (Viernes)",
      pmTopic: "Habla o escribe 90 segundos combinando las 5 piezas de la Semana 1.",
      pmChecks: [
        "aus Mexiko + in ...",
        "bei meiner Arbeit + in meiner Freizeit",
        "Morgen/Heute + V2",
        "Ich möchte ... [infinitivo al final]",
        "1 frase con keinen o bin gefahren"
      ],
      recommendedCards: ["S01-07", "S01-09", "S01-14", "S01-15"]
    },
    {
      id: "sat",
      short: "Sáb",
      num: "2",
      fullTitle: "Sábado 2 de enero",
      focus: "Aprendizaje profundo AM + Oral y 4-3-2 PM",
      wifiTasks: [
        "Re-escucha Nicos Weg F1–F4 a 1.0x sin subtítulos.",
        "Redacta 60–80 palabras sobre tu semana real (en Fluidez → Monólogo escrito).",
        "Exporta un respaldo .json para estar listo el domingo."
      ],
      ruleTitle: "Consolidación Semana 1",
      ruleFormula: "Revisión SRS (1–2) + <span class='hl'>Shadowing 0.75x→1.0x</span> + <span class='am'>4-3-2</span>",
      ruleBody: "Bloque 1 (7:01–10:00 AM): refuerza todo lo que aún dudes y escribe un texto real. Bloque 2 (2:00–4:00 PM): shadowing en voz alta + 2 rondas de 4-3-2.",
      readingTitle: "Chequeo rápido antes del Examen 1",
      readingText: "Schreibst du Nomen groß? Steht das konjugierte Verb auf Position 2? Benutzt du 'aus' für Herkunft, 'in' für den Ort und 'bei meiner Arbeit'? Wenn du 'ja' sagst, bist du bereit für die erste Prüfung am Sonntag!",
      vocab: [
        ["das Nomen", "- · groß schreiben", "sustantivo en alemán"],
        ["die Herkunft", "s. pl. · aus + Dat.", "origen / procedencia"],
        ["die Prüfung", "-en · bereit für", "examen (sufijo -ung → die)"]
      ],
      drills: [
        {
          id: "S1",
          type: "mcq",
          q: "Elige la oración 100% libre de errores:",
          options: ["Morgen ich stehe auf um 4:30 Uhr.", "Morgen stehe ich um 4:30 Uhr auf.", "Morgen stehe ich um 4:30 Uhr Auf."],
          answer: 1,
          why: "V2 ('stehe ich') + prefijo separable en minúscula al final ('auf')."
        }
      ],
      videos: [
        { title: "Introduce Yourself (Absolute Beginners) | SEG 258", meta: "YT Premium · opcional sábado", url: "https://www.youtube.com/watch?v=huwi-cjPPXU" }
      ],
      pmMode: "timer",
      pmTitle: "Doble Ronda 4-3-2 (Sábado PM)",
      pmTopic: "Resumen de mi semana: trabajo, aprendizaje de alemán y fin de semana.",
      pmChecks: ["Ronda 1: 4 min", "Ronda 2: 3 min", "Ronda 3: 2 min"],
      recommendedCards: ["S01-01", "S01-02", "S01-07", "S01-12", "S01-14", "S01-15"]
    },
    {
      id: "sun",
      short: "Dom",
      num: "3",
      fullTitle: "Domingo 3 de enero",
      focus: "Viaje ligero AM + EXAMEN SEMANAL 1 (2:00–4:00 PM)",
      wifiTasks: [
        "AM (7:01–10:00, viaje offline): solo audio/video ligero ya conocido + repaso SRS tranquilo.",
        "PM (2:00–4:00, Wi-Fi): abre Antigravity y pide 'EXAMEN Semana 1'.",
        "Exporta tu respaldo .json y tu resumen .txt en la pestaña Progreso."
      ],
      ruleTitle: "Examen Semanal 1 (estilo Goethe-Institut)",
      ruleFormula: "4 módulos × 25 pts = <span class='hl'>100 pts</span> · umbral <span class='am'>~60% (15/25)</span>",
      ruleBody: "No hagas el examen durante el viaje. Espera al bloque con Wi-Fi de 2:00–4:00 PM. Evaluaremos Grammatik/Wortschatz, Lesen, Hören y Schreiben/Sprechen + CAF, y luego cargaremos la Semana 2.",
      readingTitle: "Ritual de cierre semanal",
      readingText: "In dieser Woche hast du jeden Tag ein bisschen Deutsch gelernt. Heute überprüfst du deinen Fortschritt. Fehler sind keine Probleme — sie zeigen genau, was wir nächste Woche noch stärker machen!",
      vocab: [
        ["der Fortschritt", "-e", "progreso / avance"],
        ["der Fehler", "-", "error"],
        ["überprüfen", "überprüft · hat überprüft", "comprobar / revisar"]
      ],
      drills: [],
      videos: [],
      pmMode: "output",
      pmTitle: "Notas y dudas antes del Examen 1",
      pmTopic: "Anota cualquier duda puntual para resolverla en la auditoría de las 2:00 PM.",
      pmChecks: ["Exportar respaldo .json", "Exportar resumen .txt de 4 Ramas"],
      recommendedCards: ["S01-01", "S01-02", "S01-06", "S01-12", "S01-13"]
    }
  ]
};
