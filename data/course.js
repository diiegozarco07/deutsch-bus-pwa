// DeutschBus v2.0 — Curso A1 estructurado (inspirado en DW Nicos Weg A1, Menschen A1 y Netzwerk Neu A1)
// Sin datos personales ni frases recicladas de exámenes individuales: escenarios reales cotidianos en Alemania.
window.DEUTSCHBUS_COURSE = {
  version: "2.0.0",
  unitTitle: "Unidad 1 · Primeros pasos en la vida diaria",
  unitSubtitle: "Curso lineal A1.1 → A1.2 · Explicaciones desde cero",

  // ── GUÍA BASE (SIN ASUMIR CONOCIMIENTOS PREVIOS) ────────────────────────
  foundations: [
    {
      id: "gender",
      title: "1. Género: der, die, das (colores fijos)",
      summary: "En alemán cada sustantivo tiene un género fijo que se memoriza siempre junto con su artículo y plural.",
      tableHeaders: ["Color / Género", "Artículo", "Ejemplo + plural", "Pista frecuente"],
      rows: [
        ["Azul · Masculino", "der", "der Kaffee, -s · der Bus, -se", "-er, -ling, días, estaciones, monosílabos sch- + cons."],
        ["Rosa · Femenino", "die", "die Arbeit, -en · die Sache, -n", "-heit, -keit, -ung, -zeit, -schaft, bisílabos en -e (~90%)"],
        ["Gris · Neutro", "das", "das Wort, ¨-er · das Buch, ¨-er", "-chen, -lein, -ment, -um, infinitivos sustantivados"]
      ],
      note: "Nota científica: el color sirve como apoyo visual rápido (código dual), pero nunca reemplaza aprender el artículo + terminación de plural + pista morfológica."
    },
    {
      id: "cases",
      title: "2. Los Casos desde cero (Nominativ, Akkusativ, Dativ)",
      summary: "En español decimos 'a', 'para', 'de' o usamos el orden. En alemán el artículo cambia según el papel que cumple la palabra en la oración.",
      tableHeaders: ["Caso", "Pregunta / Papel", "der (masc.)", "die (fem.)", "das (neutro)"],
      rows: [
        ["Nominativ", "¿Quién hace la acción? (sujeto)", "der / ein / mein", "die / eine / meine", "das / ein / mein"],
        ["Akkusativ", "¿Qué o a quién recibe la acción directa? (obj. directo)", "den / einen / meinen", "die / eine / meine", "das / ein / mein"],
        ["Dativ", "¿Dónde? / ¿Con quién? / tras bei, aus, mit, nach (obj. indirecto)", "dem / einem / meinem", "der / einer / meiner", "dem / einem / meinem"]
      ],
      note: "¡Truco clave para no abrumarte! En Akkusativ SOLO cambia el masculino (der → den). En Dativ cambian todos, y en femenino la terminación -r es la señal: meine → meiner (in meiner Freizeit, bei meiner Arbeit)."
    },
    {
      id: "preps",
      title: "3. Preposiciones esenciales: aus, in, bei, mit, nach",
      summary: "Cada preposición 'manda' un caso específico. Apréndelas siempre con un ejemplo cotidiano.",
      tableHeaders: ["Prep.", "Caso que exige", "Uso principal", "Ejemplo real"],
      rows: [
        ["aus", "Siempre Dativ", "País o ciudad de origen", "Ich komme aus Spanien."],
        ["bei", "Siempre Dativ", "En el trabajo, empresa o casa de alguien", "Bei meiner Arbeit trinke ich Kaffee."],
        ["mit", "Siempre Dativ", "Compañía o medio de transporte", "Ich fahre mit dem Bus."],
        ["nach", "Siempre Dativ", "Dirección a ciudades/países (sin art.) o casa", "Ich fahre nach Berlin / nach Hause."],
        ["in", "Dativ (¿dónde?) / Akk. (¿a dónde?)", "Ubicación dentro de un lugar o tiempo", "Ich wohne in München. · In meiner Freizeit."]
      ],
      note: "Cuidado con 'auf': no se usa para ciudades ni países de origen. Origen siempre es 'aus', y estar en una ciudad es 'in'."
    },
    {
      id: "pronunciation",
      title: "4. Guía rápida de pronunciación alemana",
      summary: "Reglas muy consistentes: casi siempre se lee exactamente como se escribe.",
      tableHeaders: ["Letras", "Cómo suena (aprox.)", "Ejemplo (pruébalo con 🔊)"],
      rows: [
        ["ä / ö / ü", "ä ≈ 'e' abierta · ö = di 'e' con labios de 'o' · ü = di 'i' con labios de 'u'", "Äpfel · Wörter · München"],
        ["ß", "Siempre 's' fuerte (tras vocal larga o diptongo)", "weiß · Straße · heißen"],
        ["ei vs. ie", "ei = 'ai' · ie = 'i' larga", "mein / Arbeit vs. die / Musik"],
        ["eu / äu", "Ambas suenan 'oi'", "Deutschland · einkaufen"],
        ["sch / sp / st", "sch = 'sh' · sp/st al inicio = 'shp / sht'", "Schule · Sport · stehen"],
        ["w / v / z", "w = 'v' vibrante · v = 'f' · z = 'ts'", "wohnen · Vater · Zug"],
        ["ch", "Tras a/o/u = 'j' fuerte · tras e/i/ä/ö/ü = 'j' suave", "machen vs. ich / nicht"]
      ],
      note: "Consejo offline en Android: Ajustes → Sistema → Idiomas → Texto a voz (Google) → Instalar datos de voz → Alemán (Alemania) para escuchar 🔊 incluso sin datos móviles."
    }
  ],

  // ── 6 LECCIONES LINEALES DE CURSO (ESTILO NICOS WEG / NETZWERK NEU) ──────
  lessons: [
    {
      id: "L01",
      number: 1,
      title: "Saludos, origen y verbos básicos",
      subtitle: "Cómo presentarte, preguntar de dónde viene alguien y usar aus / in",
      duration: "25 min",
      goal: "Presentarte con naturalidad usando sein, heißen, kommen y wohnen.",
      steps: [
        {
          kind: "explain",
          heading: "Paso 1 · Aprende cómo funciona",
          intro: "En esta primera lección conocerás la estructura más básica del alemán: sujeto + verbo conjugado. A diferencia del español, en alemán el pronombre personal (ich, du, er, wir) casi nunca se omite.",
          formula: "ich (yo) → -e · du (tú) → -st · er/sie (él/ella) → -t · wir/Sie → -en",
          points: [
            "Para decir tu origen se usa el verbo kommen + la preposición aus: «Ich komme aus Spanien.»",
            "Para decir dónde vives se usa wohnen + in: «Ich wohne in Berlin.»",
            "El pronombre 'ich' solo va con mayúscula al inicio de la oración; en medio va en minúscula."
          ],
          table: {
            headers: ["Pronombre", "kommen (venir)", "wohnen (vivir)", "sein (ser/estar)"],
            rows: [
              ["ich", "komme", "wohne", "bin"],
              ["du", "kommst", "wohnst", "bist"],
              ["er / sie / es", "kommt", "wohnt", "ist"],
              ["wir / Sie", "kommen", "wohnen", "sind"]
            ]
          }
        },
        {
          kind: "listen",
          heading: "Paso 2 · Escucha el diálogo modelo y el video real",
          intro: "Primero escucha cada línea del diálogo usando el botón de audio (prueba 0.7x si suena rápido). Después abre el video oficial de Deutsche Welle con el método de 3 pasadas.",
          dialogue: [
            { speaker: "Lukas", de: "Hallo! Wie heißt du?", es: "¡Hola! ¿Cómo te llamas?" },
            { speaker: "Sofia", de: "Hallo! Ich heiße Sofia. Und du?", es: "¡Hola! Me llamo Sofia. ¿Y tú?" },
            { speaker: "Lukas", de: "Ich bin Lukas. Woher kommst du?", es: "Soy Lukas. ¿De dónde vienes?" },
            { speaker: "Sofia", de: "Ich komme aus Kolumbien, aber ich wohne in Berlin.", es: "Vengo de Colombia, pero vivo en Berlín." }
          ],
          video: {
            title: "Nicos Weg A1 · Folge 1: Hallo!",
            meta: "DW Deutsch Lernen · ~1:37 min (descárgalo en YT Premium)",
            url: "https://www.youtube.com/watch?v=dC6ZGLzdaTs"
          },
          passes: [
            "Pasada 1: 0.75x sin subtítulos (capta el saludo y la idea general)",
            "Pasada 2: 1.0x con subtítulos en alemán (anota 2 palabras nuevas)",
            "Pasada 3: 1.0x sin subtítulos (repite en voz baja: shadowing)"
          ]
        },
        {
          kind: "vocab",
          heading: "Paso 3 · Vocabulario y verbos de la lección",
          intro: "Toca 🔊 para escuchar la pronunciación. Observa los colores de género (azul = der, rosa = die, gris = das).",
          cardIds: ["C01", "C02", "V01"],
          verbIds: ["sein", "heissen", "kommen", "wohnen"]
        },
        {
          kind: "practice",
          heading: "Paso 4 · Practica (con explicación inmediata)",
          intro: "Lee con calma cada reactivo y elige tu respuesta antes de ver la explicación.",
          drills: [
            { id: "L01-1", q: "¿Qué preposición acompaña a 'kommen' para expresar el país de origen?", options: ["in", "aus", "bei"], answer: 1, why: "'kommen aus' indica procedencia u origen. 'wohnen in' indica residencia." },
            { id: "L01-2", q: "Completa: 'Hallo, ich ___ Anna und ich ___ in München.'", options: ["heiße / wohne", "heißt / wohnst", "heißen / wohnen"], answer: 0, why: "Con 'ich', los verbos regulares terminan en -e: heiße, wohne." },
            { id: "L01-3", q: "Elige la escritura correcta:", options: ["Ich komme aus Spanien und Ich wohne in Hamburg.", "Ich komme aus Spanien und ich wohne in Hamburg.", "Ich komme auf Spanien und ich wohne in Hamburg."], answer: 1, why: "'aus' (no 'auf') e 'ich' en minúscula cuando no inicia la oración." }
          ]
        },
        {
          kind: "speak",
          heading: "Paso 5 · Graba tu voz (15–30 segundos)",
          intro: "Presiona grabar y di una presentación sencilla en alemán. Se guarda offline en tu teléfono para que puedas escucharla o enviarla cuando tengas Wi-Fi.",
          modelPhrase: "Hallo! Ich heiße Sofia. Ich komme aus Spanien und wohne in Berlin.",
          prompt: "Preséntate diciendo tu nombre, tu país de origen (aus) y la ciudad donde vives o trabajas (in)."
        }
      ]
    },
    {
      id: "L02",
      number: 2,
      title: "der, die, das y el Akkusativ desde cero",
      subtitle: "Entiende los géneros, el plural y por qué 'ein Kaffee' pasa a 'einen Kaffee'",
      duration: "30 min",
      goal: "Pedir algo en un café y negar sustantivos usando keinen / keine / kein.",
      steps: [
        {
          kind: "explain",
          heading: "Paso 1 · Aprende qué es el Akkusativ (sin rodeos)",
          intro: "Cuando un verbo afecta directamente a un objeto (trinken = beber, kaufen = comprar, haben = tener, brauchen = necesitar), ese objeto va en Akkusativ. La gran noticia para principiantes: ¡SOLO cambia el género masculino (azul)!",
          formula: "Masculino (der): der → <span class='hl'>den</span> · ein → <span class='hl'>einen</span> · kein → <span class='hl'>keinen</span>",
          points: [
            "Femenino (rosa): die / eine / keine se quedan IGUAL en Akkusativ.",
            "Neutro (gris): das / ein / kein se quedan IGUAL en Akkusativ.",
            "Para negar un sustantivo sin artículo definido se usa 'kein-' (nunca 'nicht'). Para negar un verbo o adjetivo se usa 'nicht'."
          ],
          table: {
            headers: ["Género", "Nominativ (sujeto)", "Akkusativ (objeto directo)", "Ejemplo en un café"],
            rows: [
              ["der (azul)", "der / ein / kein Kaffee", "den / einen / keinen Kaffee", "Ich trinke einen Kaffee."],
              ["die (rosa)", "die / eine / keine Tasche", "die / eine / keine Tasche", "Ich kaufe eine Tasche."],
              ["das (gris)", "das / ein / kein Buch", "das / ein / kein Buch", "Ich lese ein Buch."]
            ]
          }
        },
        {
          kind: "listen",
          heading: "Paso 2 · Escucha en el café",
          intro: "Presta atención a 'einen Kaffee' (masculino en Akkusativ) y 'ein Wasser' (neutro, sin cambio).",
          dialogue: [
            { speaker: "Kellner", de: "Guten Tag! Was möchten Sie trinken?", es: "¡Buenos días! ¿Qué desea tomar?" },
            { speaker: "Elena", de: "Ich nehme einen Kaffee und ein Wasser, bitte.", es: "Tomo un café y un agua, por favor." },
            { speaker: "Kellner", de: "Möchten Sie auch einen Apfel?", es: "¿Desea también una manzana?" },
            { speaker: "Elena", de: "Nein, danke. Ich möchte keinen Apfel.", es: "No, gracias. No quiero ninguna manzana." }
          ],
          video: {
            title: "Nicos Weg A1 · Folge 2: Kein Problem!",
            meta: "DW Deutsch Lernen · ~1:51 min",
            url: "https://www.youtube.com/watch?v=upvuC9FR-xU"
          },
          passes: [
            "Pasada 1: 0.75x sin subtítulos",
            "Pasada 2: 1.0x con subtítulos en alemán",
            "Pasada 3: 1.0x sin subtítulos (shadowing)"
          ]
        },
        {
          kind: "vocab",
          heading: "Paso 3 · Sustantivos con color e imagen",
          intro: "Asocia el color completo del sustantivo con su género: azul (der), rosa (die), gris (das).",
          cardIds: ["C03", "C04", "C05", "C06", "C14"],
          verbIds: ["haben", "trinken", "kaufen", "brauchen"]
        },
        {
          kind: "practice",
          heading: "Paso 4 · Practica el Akkusativ",
          intro: "Recuerda: primero identifica el género del sustantivo y luego aplica el cambio si es masculino.",
          drills: [
            { id: "L02-1", q: "'der Kaffee' es masculino. ¿Cómo dices 'No tomo café'?", options: ["Ich trinke kein Kaffee.", "Ich trinke keinen Kaffee.", "Ich trinke nicht Kaffee."], answer: 1, why: "'trinken' exige Akkusativ. Masculino + kein → keinen Kaffee." },
            { id: "L02-2", q: "'das Wasser' es neutro. ¿Cómo dices 'Necesito un agua'?", options: ["Ich brauche einen Wasser.", "Ich brauche ein Wasser.", "Ich brauche eine Wasser."], answer: 1, why: "En Akkusativ, el neutro (das) no cambia: ein Wasser." },
            { id: "L02-3", q: "'die Arbeit' es femenino. ¿Cuál lleva la negación correcta?", options: ["Ich habe keine Arbeit heute.", "Ich habe keinen Arbeit heute.", "Ich arbeite heute kein."], answer: 0, why: "Femenino sin cambio: keine Arbeit. (El verbo 'arbeiten' se niega con 'nicht'.)" }
          ]
        },
        {
          kind: "speak",
          heading: "Paso 5 · Graba tu pedido en el café",
          intro: "Practica la diferencia de sonido entre 'einen' y 'ein', y cuida la pronunciación de 'Kaffee' y 'Wasser'.",
          modelPhrase: "Guten Tag! Ich trinke einen Kaffee und ein Wasser. Ich möchte keinen Apfel.",
          prompt: "Pide una bebida masculina (der Kaffee), una neutra (das Wasser) y niega algo con keinen/keine."
        }
      ]
    },
    {
      id: "L03",
      number: 3,
      title: "Regla V2 y rutina diaria",
      subtitle: "El orden del verbo en alemán y los verbos separables (aufstehen, einkaufen)",
      duration: "30 min",
      goal: "Describir tu día desde la mañana hasta la noche respetando siempre la posición V2.",
      steps: [
        {
          kind: "explain",
          heading: "Paso 1 · ¿Por qué el verbo siempre va en posición 2?",
          intro: "En alemán existe una regla de oro llamada V2 (Verb-Zweit): en toda oración normal, el verbo conjugado ocupa la SEGUNDA posición (el segundo bloque de información, no necesariamente la segunda palabra). Si pones el tiempo primero ('Morgen', 'Jeden Tag'), el sujeto pasa detrás del verbo.",
          formula: "[Bloque 1: Tiempo/Lugar] + <span class='hl'>VERBO CONJUGADO</span> + <span class='am'>Sujeto</span> + ... + [Prefijo]",
          points: [
            "Normal: «Ich arbeite morgen im Büro.» (verbo en pos. 2).",
            "Con énfasis en el tiempo: «Morgen arbeite ich im Büro.» (¡NO 'Morgen ich arbeite'!)",
            "Verbos separables como auf|stehen (levantarse) y ein|kaufen (hacer compras) dejan su prefijo al final en minúscula: «Ich stehe um 7 Uhr auf.»"
          ],
          table: {
            headers: ["Bloque 1", "Pos. 2 (Verbo)", "Sujeto", "Resto", "Final (prefijo)"],
            rows: [
              ["Ich", "stehe", "—", "um 7 Uhr", "auf."],
              ["Morgen", "arbeite", "ich", "im Büro", "—"],
              ["Am Abend", "kaufe", "ich", "im Supermarkt", "ein."]
            ]
          }
        },
        {
          kind: "listen",
          heading: "Paso 2 · Escucha un día típico",
          intro: "Observa cómo cambia el orden cada vez que la oración empieza con una expresión de tiempo.",
          dialogue: [
            { speaker: "Mark", de: "Jeden Morgen stehe ich um halb sieben auf.", es: "Todas las mañanas me levanto a las seis y media." },
            { speaker: "Mark", de: "Um acht Uhr fahre ich mit dem Bus zur Arbeit.", es: "A las ocho voy en autobús al trabajo." },
            { speaker: "Nora", de: "Und was machst du am Abend?", es: "¿Y qué haces por la tarde?" },
            { speaker: "Mark", de: "Am Abend kaufe ich ein und lerne Deutsch.", es: "Por la tarde hago la compra y estudio alemán." }
          ],
          video: {
            title: "What's your daily routine? | Super Easy German (78)",
            meta: "Easy German · subs en alemán",
            url: "https://www.youtube.com/watch?v=F0CFFJLQUcM"
          },
          passes: [
            "Pasada 1: 0.75x sin subtítulos",
            "Pasada 2: 1.0x con subtítulos en alemán",
            "Pasada 3: 1.0x sin subtítulos (shadowing)"
          ]
        },
        {
          kind: "vocab",
          heading: "Paso 3 · Vocabulario de rutina y transporte",
          intro: "Nota cómo los verbos separables siempre llevan la raíz conjugada en pos. 2 y el prefijo al cierre.",
          cardIds: ["C07", "C08", "C09", "C15", "V02"],
          verbIds: ["aufstehen", "einkaufen", "fahren", "arbeiten"]
        },
        {
          kind: "practice",
          heading: "Paso 4 · Practica el orden V2",
          intro: "Verifica dónde cae el verbo conjugado y en qué letra va el prefijo separable.",
          drills: [
            { id: "L03-1", q: "Ordena correctamente empezando con 'Morgen':", options: ["Morgen ich fahre mit dem Bus.", "Morgen fahre ich mit dem Bus.", "Morgen mit dem Bus ich fahre."], answer: 1, why: "'Morgen' es el bloque 1, así que el verbo 'fahre' debe ocupar la posición 2." },
            { id: "L03-2", q: "Elige la oración correcta con 'aufstehen':", options: ["Jeden Morgen ich stehe um 7 Uhr auf.", "Jeden Morgen stehe ich um 7 Uhr auf.", "Jeden Morgen stehe ich um 7 Uhr Auf."], answer: 1, why: "V2 ('stehe ich') y prefijo separable 'auf' al final en minúscula." },
            { id: "L03-3", q: "Con 'So' (Así / Por eso) al inicio:", options: ["So ich lerne schneller.", "So lerne ich schneller.", "So lernen ich schneller."], answer: 1, why: "'So' ocupa la posición 1 e invierte verbo ('lerne') y sujeto ('ich')." }
          ]
        },
        {
          kind: "speak",
          heading: "Paso 5 · Graba tu rutina de 3 frases",
          intro: "Intenta marcar una pausa ligera tras la hora o momento del día para que el verbo en posición 2 salga natural.",
          modelPhrase: "Jeden Morgen stehe ich um sieben Uhr auf. Danach fahre ich mit dem Bus zur Arbeit. Am Abend lerne ich Deutsch.",
          prompt: "Cuenta 3 cosas que haces usando 'Jeden Morgen', 'Danach' o 'Am Abend' al inicio (regla V2)."
        }
      ]
    },
    {
      id: "L04",
      number: 4,
      title: "Dativ desde cero: in, bei y mit",
      subtitle: "Por fin explicado paso a paso: por qué 'die Arbeit' pasa a 'bei meiner Arbeit'",
      duration: "35 min",
      goal: "Comprender y aplicar el Dativ en expresiones cotidianas de lugar, compañía y transporte.",
      steps: [
        {
          kind: "explain",
          heading: "Paso 1 · ¿Qué es el Dativ y cuándo se activa?",
          intro: "Como viste en la Guía Base, el Dativ es la 'forma de lugar / compañía'. Hay tres disparadores muy sencillos en A1: (1) las preposiciones que SIEMPRE exigen Dativ (aus, bei, mit, nach, seit, von, zu), y (2) la preposición 'in' cuando respondes a la pregunta ¿DÓNDE? (sin movimiento hacia adentro).",
          formula: "Dativ: der/das → <span class='hl'>dem / meinem</span> · die → <span class='am'>der / meiner</span>",
          points: [
            "¿Por qué se dice 'bei meiner Arbeit'? Porque 'die Arbeit' es femenino (rosa) y 'bei' SIEMPRE exige Dativ → die cambia a der / meine cambia a meiner.",
            "¿Por qué se dice 'in meiner Freizeit'? Porque 'die Freizeit' es femenino (rosa) e 'in' indica marco estático (¿dónde/cuándo?) → meine cambia a meiner.",
            "¿Por qué se dice 'mit dem Bus'? Porque 'der Bus' es masculino (azul) y 'mit' SIEMPRE exige Dativ → der cambia a dem."
          ],
          table: {
            headers: ["Palabra (Nominativ)", "Preposición", "Resultado en Dativ", "Significado"],
            rows: [
              ["der Bus (azul)", "mit (+ Dat.)", "mit dem Bus", "en autobús"],
              ["die Arbeit (rosa)", "bei (+ Dat.)", "bei meiner Arbeit", "en mi trabajo"],
              ["die Freizeit (rosa)", "in (+ Dat. estático)", "in meiner Freizeit", "en mi tiempo libre"],
              ["das Haus (gris)", "nach (+ Dat., expr. fija)", "nach Hause", "a casa (movimiento)"],
              ["der Bahnhof (azul)", "an (+ dem → am)", "am Bahnhof", "en la estación"]
            ]
          }
        },
        {
          kind: "listen",
          heading: "Paso 2 · Escucha el Dativ en acción",
          intro: "Fíjate cómo suenan las terminaciones -em (masculino/neutro) y -er (femenino).",
          dialogue: [
            { speaker: "Julia", de: "Wie fährst du zur Arbeit?", es: "¿Cómo vas al trabajo?" },
            { speaker: "Tom", de: "Ich fahre immer mit dem Bus.", es: "Siempre voy en autobús." },
            { speaker: "Julia", de: "Und was machst du in deiner Freizeit?", es: "¿Y qué haces en tu tiempo libre?" },
            { speaker: "Tom", de: "In meiner Freizeit höre ich Musik oder mache Sport.", es: "En mi tiempo libre escucho música o hago deporte." }
          ],
          video: {
            title: "Hobbies | Super Easy German (21)",
            meta: "Easy German · vocabulario de Freizeit",
            url: "https://www.youtube.com/watch?v=luM9zypWm9Y"
          },
          passes: [
            "Pasada 1: 0.75x sin subtítulos",
            "Pasada 2: 1.0x con subtítulos en alemán",
            "Pasada 3: 1.0x sin subtítulos (shadowing)"
          ]
        },
        {
          kind: "vocab",
          heading: "Paso 3 · Tarjetas con color de género (base antes del Dativ)",
          intro: "Memoriza primero el color del sustantivo en Nominativ; así deducirás solo su forma en Dativ.",
          cardIds: ["C10", "C11", "C12", "C13"],
          verbIds: ["hoeren", "machen", "benutzen", "sprechen"]
        },
        {
          kind: "practice",
          heading: "Paso 4 · Practica el cambio a Dativ",
          intro: "Piensa primero: ¿qué género tiene la palabra? ¿La preposición exige Dativ?",
          drills: [
            { id: "L04-1", q: "'die Arbeit' es femenino (rosa). ¿Cómo dices 'en mi trabajo'?", options: ["bei meine Arbeit", "bei meiner Arbeit", "bei meinem Arbeit"], answer: 1, why: "'bei' siempre rige Dativ. Femenino: meine → meiner." },
            { id: "L04-2", q: "'der Bus' es masculino (azul). ¿Cómo dices 'con el autobús'?", options: ["mit den Bus", "mit der Bus", "mit dem Bus"], answer: 2, why: "'mit' siempre rige Dativ. Masculino: der → dem." },
            { id: "L04-3", q: "'die Freizeit' es femenino (rosa). Completa: 'In ___ Freizeit lese ich.'", options: ["meine", "meiner", "meinem"], answer: 1, why: "'in' estático activa Dativ. En femenino singular termina en -er (meiner)." }
          ]
        },
        {
          kind: "speak",
          heading: "Paso 5 · Graba tu voz con mit dem / bei meiner / in meiner",
          intro: "Pronuncia claramente las terminaciones finales -em y -er (son muy informativas en alemán).",
          modelPhrase: "Ich fahre mit dem Bus zur Arbeit. Bei meiner Arbeit spreche ich Deutsch. In meiner Freizeit höre ich gern Musik.",
          prompt: "Di 3 oraciones usando 'mit dem', 'bei meiner Arbeit' e 'in meiner Freizeit'."
        }
      ]
    },
    {
      id: "L05",
      number: 5,
      title: "Verbos modales y Satzklammer",
      subtitle: "Expresar deseos, planes y obligación (können, möchten, müssen, wollen)",
      duration: "25 min",
      goal: "Construir oraciones con verbo modal conjugado en pos. 2 e infinitivo al final.",
      steps: [
        {
          kind: "explain",
          heading: "Paso 1 · El sándwich verbal (Satzklammer)",
          intro: "Cuando usas un verbo modal (poder, querer, tener que, desear cortés), este ocupa la posición 2 conjugado y el segundo verbo se va SIN conjugar (en infinitivo) hasta el mismísimo final de la oración. A esto se le llama Satzklammer (corchete verbal).",
          formula: "Sujeto + <span class='hl'>MODAL (pos. 2)</span> + [tiempo / persona / objeto] + <span class='am'>INFINITIVO (final)</span>",
          points: [
            "Con 'ich' y 'er/sie/es' los modales können, müssen y wollen NO llevan -e ni -t: ich kann, ich muss, ich will.",
            "'möchten' sí lleva -e con ich: «ich möchte» (NUNCA 'ich möchten').",
            "Para preguntar '¿Podemos…?' usa el sujeto 'wir': «Können wir zusammen Sport machen?» (no 'uns')."
          ],
          table: {
            headers: ["Pronombre", "können (poder)", "möchten (desear)", "müssen (tener que)", "wollen (querer)"],
            rows: [
              ["ich / er / sie", "kann", "möchte", "muss", "will"],
              ["du", "kannst", "möchtest", "musst", "willst"],
              ["wir / Sie", "können", "möchten", "müssen", "wollen"]
            ]
          }
        },
        {
          kind: "listen",
          heading: "Paso 2 · Planes para el fin de semana",
          intro: "Escucha cómo toda la oración queda 'abrazada' entre el modal y el infinitivo final.",
          dialogue: [
            { speaker: "Clara", de: "Können wir am Samstag zusammen Sport machen?", es: "¿Podemos hacer deporte juntos el sábado?" },
            { speaker: "David", de: "Ja, gern! Danach möchte ich mit dir etwas trinken.", es: "¡Sí, con gusto! Después quiero tomar algo contigo." },
            { speaker: "Clara", de: "Super! Heute muss ich leider noch arbeiten.", es: "¡Genial! Hoy por desgracia todavía tengo que trabajar." }
          ],
          video: {
            title: "Introduce yourself | Super Easy German (1)",
            meta: "Easy German · ritmo lento con subtítulos",
            url: "https://www.youtube.com/watch?v=r94aqLUO0wo"
          },
          passes: [
            "Pasada 1: 0.75x sin subtítulos",
            "Pasada 2: 1.0x con subtítulos en alemán",
            "Pasada 3: 1.0x sin subtítulos (shadowing)"
          ]
        },
        {
          kind: "vocab",
          heading: "Paso 3 · Verbos modales y bloques",
          intro: "Refuerza cada verbo modal aislado en la pestaña 'Verbos' y luego en oraciones.",
          cardIds: ["C16", "C17", "C18"],
          verbIds: ["koennen", "moechten", "muessen", "wollen"]
        },
        {
          kind: "practice",
          heading: "Paso 4 · Practica la Satzklammer",
          intro: "Asegúrate de que el infinitivo cierre la oración.",
          drills: [
            { id: "L05-1", q: "¿Cuál oración respeta el corchete verbal?", options: ["Ich möchte trinken etwas mit dir.", "Ich möchte mit dir etwas trinken.", "Ich möchten mit dir etwas trinken."], answer: 1, why: "'möchte' (sin -n con ich) en pos. 2 e infinitivo 'trinken' al final." },
            { id: "L05-2", q: "Completa: 'Am Samstag ___ wir zusammen ins Kino ___.'", options: ["wollen / gehen", "will / gehen", "gehen / wollen"], answer: 0, why: "Con 'wir': wollen en pos. 2 e infinitivo 'gehen' al final." },
            { id: "L05-3", q: "Traduce: '¿Podemos estudiar juntos?'", options: ["Kannst uns zusammen lernen?", "Können wir zusammen lernen?", "Können wir lernen zusammen?"], answer: 1, why: "Sujeto 'nosotros' = wir. El infinitivo 'lernen' cierra la pregunta." }
          ]
        },
        {
          kind: "speak",
          heading: "Paso 5 · Graba tus planes del fin de semana",
          intro: "Usa al menos dos modales diferentes (möchte, kann, muss o will).",
          modelPhrase: "Am Samstag möchte ich mit Freunden einen Kaffee trinken. Danach können wir zusammen Sport machen.",
          prompt: "Cuenta 2 cosas que quieres (möchte/will) y 1 que tienes que hacer (muss) esta semana."
        }
      ]
    },
    {
      id: "L06",
      number: 6,
      title: "Perfekt desde cero: haben vs. sein",
      subtitle: "Cómo hablar del pasado en conversaciones diarias en alemán",
      duration: "30 min",
      goal: "Contar qué hiciste ayer distinguiendo cuándo usar auxiliar haben y cuándo sein.",
      steps: [
        {
          kind: "explain",
          heading: "Paso 1 · La fórmula del pasado conversacional (Perfekt)",
          intro: "Para hablar de lo que hiciste ayer, el alemán usa dos piezas en corchete verbal: un auxiliar conjugado en posición 2 (haben o sein) + el participio al final (normalmente ge-…-t o ge-…-en).",
          formula: "Sujeto + <span class='hl'>haben / sein (pos. 2)</span> + [resto] + <span class='am'>Partizip II (final)</span>",
          points: [
            "Usa sein SOLO cuando hay desplazamiento de A a B (gehen, fahren, kommen, fliegen) o cambio de estado (aufstehen, einschlafen) + los verbos sein y bleiben.",
            "Para la mayoría de los demás verbos (lernen, arbeiten, kaufen, einkaufen, trinken, hören) se usa haben.",
            "En verbos separables, el '-ge-' va EN MEDIO: einkaufen → ein-ge-kauft · aufstehen → auf-ge-standen."
          ],
          table: {
            headers: ["Infinitivo", "Auxiliar", "Partizip II", "Ejemplo ayer"],
            rows: [
              ["lernen", "haben", "gelernt", "Gestern habe ich Deutsch gelernt."],
              ["einkaufen", "haben", "eingekauft", "Gestern habe ich im Supermarkt eingekauft."],
              ["fahren", "sein", "gefahren", "Gestern bin ich mit dem Bus gefahren."],
              ["aufstehen", "sein", "aufgestanden", "Heute bin ich früh aufgestanden."]
            ]
          }
        },
        {
          kind: "listen",
          heading: "Paso 2 · ¿Qué hiciste ayer?",
          intro: "Observa cómo 'bin' y 'habe' abren el pasado y el participio siempre cierra la oración.",
          dialogue: [
            { speaker: "Mia", de: "Was hast du gestern gemacht?", es: "¿Qué hiciste ayer?" },
            { speaker: "Jan", de: "Ich bin um acht Uhr aufgestanden und mit dem Bus in die Stadt gefahren.", es: "Me levanté a las ocho y fui en autobús al centro." },
            { speaker: "Jan", de: "Danach habe ich im Supermarkt eingekauft und ein Buch gelesen.", es: "Después hice la compra en el supermercado y leí un libro." }
          ],
          video: {
            title: "Woher kommst du? | Coffee Break German",
            meta: "Repaso de origen y verbos cotidianos",
            url: "https://www.youtube.com/watch?v=9Sfs4NU78Rc"
          },
          passes: [
            "Pasada 1: 0.75x sin subtítulos",
            "Pasada 2: 1.0x con subtítulos en alemán",
            "Pasada 3: 1.0x sin subtítulos (shadowing)"
          ]
        },
        {
          kind: "vocab",
          heading: "Paso 3 · Verbos en pasado y tarjetas clave",
          intro: "Fíjate bien en el auxiliar que marca cada verbo (haben en gris-teal / sein en ámbar).",
          cardIds: ["C19", "C20"],
          verbIds: ["sein", "fahren", "gehen", "aufstehen", "einkaufen", "lesen", "lernen"]
        },
        {
          kind: "practice",
          heading: "Paso 4 · Elige haben o sein",
          intro: "Pregúntate: ¿hay desplazamiento A→B o cambio de estado?",
          drills: [
            { id: "L06-1", q: "Completa: 'Gestern ___ ich nach München ___.'", options: ["habe / gefahren", "bin / gefahren", "bin / fahren"], answer: 1, why: "'fahren' implica cambio de lugar (A→B), por eso usa 'sein'." },
            { id: "L06-2", q: "Completa: 'Am Samstag ___ ich im Supermarkt ___.'", options: ["bin / eingekauft", "habe / eingekauft", "gehe / gekauft"], answer: 1, why: "'einkaufen' es una acción sin cambio de lugar: haben + eingekauft." },
            { id: "L06-3", q: "Completa: 'Heute ___ ich um sechs Uhr ___.'", options: ["bin / aufgestanden", "habe / aufgestanden", "bin / gestanden auf"], answer: 0, why: "'aufstehen' es cambio de estado → sein. El participio no se separa: aufgestanden." }
          ]
        },
        {
          kind: "speak",
          heading: "Paso 5 · Graba 3 frases sobre ayer",
          intro: "Combina al menos un verbo con 'bin' (sein) y uno con 'habe' (haben).",
          modelPhrase: "Gestern bin ich mit dem Bus gefahren. Danach habe ich eingekauft und Deutsch gelernt.",
          prompt: "Cuenta 2–3 acciones reales de ayer usando Perfekt (bin/habe ... participio al final)."
        }
      ]
    }
  ],

  // ── 20 TARJETAS SRS CON COLOR DE GÉNERO + IMAGEN SVG ───────────────────
  cards: [
    { id: "C01", type: "Sustantivo", gender: "der", img: "person", lesson: "L01", term: "der Freund", plural: "-e", prompt: "___ Freund wartet im Café.", answer: "der Freund, -e (el amigo)", writeAnswer: "der Freund", morphology: "Masculino (azul) · plural -e · fem.: die Freundin, -nen.", example: "Mein Freund wohnt in Berlin.", why: "Sufijo o referente masculino → der (azul)." },
    { id: "C02", type: "Sustantivo", gender: "die", img: "city", lesson: "L01", term: "die Stadt", plural: "¨-e", prompt: "Ich wohne in einer großen ___.", answer: "die Stadt, ¨-e (la ciudad)", writeAnswer: "Stadt", morphology: "Femenino (rosa) · Dativ: in der Stadt.", example: "München ist eine schöne Stadt.", why: "En ubicación estática 'in' rige Dativ femenino: der/einer Stadt." },
    { id: "C03", type: "Sustantivo", gender: "der", img: "coffee", lesson: "L02", term: "der Kaffee", plural: "-s", prompt: "Ich trinke morgens einen ___.", answer: "der Kaffee, -s (el café)", writeAnswer: "Kaffee", morphology: "Masculino (azul) · Akkusativ: den / einen / keinen Kaffee.", example: "Ich trinke keinen Kaffee am Abend.", why: "trinken exige Akkusativ; masculino pasa de ein → einen." },
    { id: "C04", type: "Sustantivo", gender: "das", img: "water", lesson: "L02", term: "das Wasser", plural: "—", prompt: "Ich nehme ein ___, bitte.", answer: "das Wasser, s. pl. (el agua)", writeAnswer: "Wasser", morphology: "Neutro (gris) · Akkusativ sin cambio: das / ein Wasser.", example: "Das Wasser ist sehr kalt.", why: "Neutro en Akkusativ no cambia: ein Wasser." },
    { id: "C05", type: "Sustantivo", gender: "der", img: "apple", lesson: "L02", term: "der Apfel", plural: "¨-", prompt: "Ich esse jeden Tag einen ___.", answer: "der Apfel, ¨- (die Äpfel)", writeAnswer: "Apfel", morphology: "Masculino (azul) · plural con Umlaut: die Äpfel.", example: "Die Äpfel im Supermarkt sind frisch.", why: "Sustantivo masculino + Akkusativ → einen Apfel." },
    { id: "C06", type: "Sustantivo", gender: "das", img: "book", lesson: "L02", term: "das Buch", plural: "¨-er", prompt: "Am Abend lese ich ein ___.", answer: "das Buch, ¨-er (die Bücher)", writeAnswer: "Buch", morphology: "Neutro (gris) · plural con Umlaut: die Bücher.", example: "Das Buch ist für Anfänger.", why: "Neutro en Akkusativ permanece 'ein Buch'." },
    { id: "C07", type: "Sustantivo", gender: "der", img: "bus", lesson: "L03", term: "der Bus", plural: "-se", prompt: "Ich fahre mit dem ___ zur Arbeit.", answer: "der Bus, -se (el autobús)", writeAnswer: "Bus", morphology: "Masculino (azul) · mit + Dativ → mit dem Bus.", example: "Der Bus kommt um acht Uhr.", why: "'mit' siempre rige Dativ; der → dem." },
    { id: "C08", type: "Sustantivo", gender: "der", img: "market", lesson: "L03", term: "der Supermarkt", plural: "¨-e", prompt: "Ich kaufe im ___ ein.", answer: "der Supermarkt, ¨-e", writeAnswer: "Supermarkt", morphology: "Masculino (azul) · im = in dem (Dativ).", example: "Am Samstag gehe ich in den Supermarkt.", why: "Ubicación estática: in dem → im Supermarkt." },
    { id: "C09", type: "Sustantivo", gender: "der", img: "time", lesson: "L03", term: "der Morgen", plural: "-", prompt: "Jeden ___ stehe ich um sieben Uhr auf.", answer: "der Morgen, - (la mañana)", writeAnswer: "Morgen", morphology: "Masculino (azul) · partes del día = der · am Morgen.", example: "Morgen arbeite ich im Büro.", why: "Días y partes del día son masculinos (salvo die Nacht)." },
    { id: "C10", type: "Sustantivo", gender: "die", img: "work", lesson: "L04", term: "die Arbeit", plural: "-en", prompt: "Bei meiner ___ spreche ich Deutsch.", answer: "die Arbeit, -en (el trabajo)", writeAnswer: "Arbeit", morphology: "Femenino (rosa) · 'bei' siempre rige Dativ → meiner Arbeit.", example: "Die Arbeit beginnt um neun Uhr.", why: "Femenino en Dativ tras 'bei': meine → meiner." },
    { id: "C11", type: "Sustantivo", gender: "die", img: "freetime", lesson: "L04", term: "die Freizeit", plural: "—", prompt: "In meiner ___ höre ich gern Musik.", answer: "die Freizeit, s. pl. (el tiempo libre)", writeAnswer: "Freizeit", morphology: "Femenino (rosa) · sufijo -zeit = siempre die · Dativ: meiner Freizeit.", example: "Was machst du in deiner Freizeit?", why: "Todo sustantivo terminado en -zeit es femenino (die)." },
    { id: "C12", type: "Sustantivo", gender: "die", img: "music", lesson: "L04", term: "die Musik", plural: "—", prompt: "Ich höre im Bus gern ___.", answer: "die Musik, s. pl. (la música)", writeAnswer: "Musik", morphology: "Femenino (rosa) · sufijo -ik = casi siempre die.", example: "Die Musik ist zu laut.", why: "Sustantivo siempre con mayúscula: Musik." },
    { id: "C13", type: "Sustantivo", gender: "der", img: "sport", lesson: "L04", term: "der Sport", plural: "—", prompt: "Wir machen zusammen ___.", answer: "der Sport, s. pl. (el deporte)", writeAnswer: "Sport", morphology: "Masculino (azul) · colocación fija: Sport machen / treiben.", example: "Sport ist gesund.", why: "Expresión fija sin artículo: Sport machen (con mayúscula)." },
    { id: "C14", type: "Sustantivo", gender: "das", img: "word", lesson: "L02", term: "das Wort", plural: "¨-er / -e", prompt: "Ich lerne heute zehn neue ___.", answer: "das Wort, ¨-er (die Wörter)", writeAnswer: "Wörter", morphology: "Neutro (gris) · die Wörter (palabras sueltas) / die Worte (frase).", example: "Wie schreibt man dieses Wort?", why: "Vocabulario suelto usa plural con Umlaut: Wörter." },
    { id: "C15", type: "Sustantivo", gender: "die", img: "thing", lesson: "L03", term: "die Sache", plural: "-n", prompt: "Ich mache viele ___ jeden Tag.", answer: "die Sache, -n (la cosa)", writeAnswer: "Sachen", morphology: "Femenino (rosa) · bisílabo terminado en -e (~90% die).", example: "Wo sind meine Sachen?", why: "Los bisílabos acabados en -e son mayoritariamente femeninos." },
    { id: "C16", type: "Verbo modal", gender: "verb", img: "verb", lesson: "L05", term: "möchten", plural: "", prompt: "Ich ___ am Samstag ins Kino gehen.", answer: "möchte (inf. mögen → möchten)", writeAnswer: "möchte", morphology: "ich/er möchte · du möchtest · wir möchten · modal V2 + inf. final.", example: "Möchtest du einen Kaffee trinken?", why: "Con 'ich', la forma correcta es 'möchte' (sin -n)." },
    { id: "C17", type: "Estructura V2", gender: "grammar", img: "grammar", lesson: "L03", term: "Posición V2", plural: "", prompt: "Morgen ___ ___ im Büro.", answer: "arbeite ich (regla V2)", writeAnswer: "arbeite ich", morphology: "[Bloque 1] + [Verbo pos. 2] + [Sujeto] + [Resto].", example: "Heute lerne ich zu Hause Deutsch.", why: "Si 'Morgen' abre la oración, el verbo se queda en posición 2.", blocks: ["Morgen", "arbeite", "ich", "im", "Büro."], solutionSentence: "Morgen arbeite ich im Büro." },
    { id: "C18", type: "Satzklammer", gender: "grammar", img: "grammar", lesson: "L05", term: "Corchete verbal", plural: "", prompt: "Ich möchte ___ ___ ___ ___.", answer: "mit dir etwas trinken", writeAnswer: "mit dir etwas trinken", morphology: "Modal pos. 2 · infinitivo al final.", example: "Ich möchte mit dir etwas trinken.", why: "El infinitivo siempre cierra la cláusula principal.", blocks: ["Ich", "möchte", "mit", "dir", "etwas", "trinken."], solutionSentence: "Ich möchte mit dir etwas trinken." },
    { id: "C19", type: "Verbo (sein)", gender: "verb", img: "station", lesson: "L06", term: "fahren (Perfekt)", plural: "", prompt: "Gestern ___ ich mit dem Bus ___.", answer: "bin ... gefahren (aux. sein)", writeAnswer: "bin gefahren", morphology: "fährt · fuhr · ist gefahren. Movimiento A → B usa 'sein'.", example: "Wir sind nach Hamburg gefahren.", why: "Cambio de lugar exige auxiliar 'sein' + participio al final.", blocks: ["Gestern", "bin", "ich", "mit", "dem", "Bus", "gefahren."], solutionSentence: "Gestern bin ich mit dem Bus gefahren." },
    { id: "C20", type: "Verbo sep.", gender: "verb", img: "market", lesson: "L06", term: "einkaufen (Perfekt)", plural: "", prompt: "Gestern ___ ich im Supermarkt ___.", answer: "habe ... eingekauft (aux. haben)", writeAnswer: "habe eingekauft", morphology: "kauft ein · kaufte ein · hat eingekauft.", example: "Ich habe Obst und Brot eingekauft.", why: "Separable en Perfekt mete '-ge-' entre el prefijo y la raíz: eingekauft.", blocks: ["Gestern", "habe", "ich", "im", "Supermarkt", "eingekauft."], solutionSentence: "Gestern habe ich im Supermarkt eingekauft." },
    { id: "V01", type: "Verbo", gender: "verb", img: "globe", lesson: "L01", term: "kommen aus", plural: "", prompt: "Ich ___ ___ Spanien.", answer: "komme aus (Dativ)", writeAnswer: "komme aus", morphology: "kommt · kam · ist gekommen.", example: "Woher kommst du? Ich komme aus Spanien.", why: "Origen siempre va con 'aus'." },
    { id: "V02", type: "Verbo sep.", gender: "verb", img: "time", lesson: "L03", term: "auf|stehen", plural: "", prompt: "Ich ___ um sieben Uhr ___.", answer: "stehe ... auf (sein)", writeAnswer: "stehe auf", morphology: "steht auf · stand auf · ist aufgestanden.", example: "Am Sonntag stehe ich spät auf.", why: "Prefijo 'auf' al final en minúscula en presente.", blocks: ["Am", "Sonntag", "stehe", "ich", "spät", "auf."], solutionSentence: "Am Sonntag stehe ich spät auf." }
  ],

  // ── 24 VERBOS SUELTOS ESENCIALES (SECCIÓN DEDICADA) ────────────────────
  verbs: [
    { id: "sein", inf: "sein", es: "ser / estar", group: "aux", aux: "sein", prep: "Nominativ", pres: { ich: "bin", du: "bist", er: "ist", wir: "sind", ihr: "seid", sie: "sind" }, praet: "war", perf: "ist gewesen", ex: "Ich bin müde, aber glücklich." },
    { id: "haben", inf: "haben", es: "tener", group: "aux", aux: "haben", prep: "+ Akkusativ", pres: { ich: "habe", du: "hast", er: "hat", wir: "haben", ihr: "habt", sie: "haben" }, praet: "hatte", perf: "hat gehabt", ex: "Hast du heute Zeit?" },
    { id: "heissen", inf: "heißen", es: "llamarse", group: "regular", aux: "haben", prep: "Nominativ", pres: { ich: "heiße", du: "heißt", er: "heißt", wir: "heißen", ihr: "heißt", sie: "heißen" }, praet: "hieß", perf: "hat geheißen", ex: "Wie heißt diese Straße?" },
    { id: "kommen", inf: "kommen", es: "venir / provenir", group: "irregular", aux: "sein", prep: "aus + Dat.", pres: { ich: "komme", du: "kommst", er: "kommt", wir: "kommen", ihr: "kommt", sie: "kommen" }, praet: "kam", perf: "ist gekommen", ex: "Der Zug kommt um neun Uhr." },
    { id: "wohnen", inf: "wohnen", es: "vivir / residir", group: "regular", aux: "haben", prep: "in + Dat.", pres: { ich: "wohne", du: "wohnst", er: "wohnt", wir: "wohnen", ihr: "wohnt", sie: "wohnen" }, praet: "wohnte", perf: "hat gewohnt", ex: "Wir wohnen in Köln." },
    { id: "lernen", inf: "lernen", es: "aprender / estudiar", group: "regular", aux: "haben", prep: "+ Akkusativ", pres: { ich: "lerne", du: "lernst", er: "lernt", wir: "lernen", ihr: "lernt", sie: "lernen" }, praet: "lernte", perf: "hat gelernt", ex: "Sie lernt jeden Abend Deutsch." },
    { id: "arbeiten", inf: "arbeiten", es: "trabajar", group: "regular", aux: "haben", prep: "bei + Dat. / als", pres: { ich: "arbeite", du: "arbeitest", er: "arbeitet", wir: "arbeiten", ihr: "arbeitet", sie: "arbeiten" }, praet: "arbeitete", perf: "hat gearbeitet", ex: "Er arbeitet bei einer Firma." },
    { id: "machen", inf: "machen", es: "hacer", group: "regular", aux: "haben", prep: "+ Akkusativ", pres: { ich: "mache", du: "machst", er: "macht", wir: "machen", ihr: "macht", sie: "machen" }, praet: "machte", perf: "hat gemacht", ex: "Am Wochenende mache ich Sport." },
    { id: "hoeren", inf: "hören", es: "escuchar / oír", group: "regular", aux: "haben", prep: "+ Akkusativ", pres: { ich: "höre", du: "hörst", er: "hört", wir: "hören", ihr: "hört", sie: "hören" }, praet: "hörte", perf: "hat gehört", ex: "Hörst du gern Podcasts?" },
    { id: "benutzen", inf: "benutzen", es: "usar / utilizar", group: "regular", aux: "haben", prep: "+ Akkusativ", pres: { ich: "benutze", du: "benutzt", er: "benutzt", wir: "benutzen", ihr: "benutzt", sie: "benutzen" }, praet: "benutzte", perf: "hat benutzt", ex: "Ich benutze oft ein Wörterbuch." },
    { id: "kaufen", inf: "kaufen", es: "comprar", group: "regular", aux: "haben", prep: "+ Akkusativ", pres: { ich: "kaufe", du: "kaufst", er: "kauft", wir: "kaufen", ihr: "kauft", sie: "kaufen" }, praet: "kaufte", perf: "hat gekauft", ex: "Sie kauft ein neues Buch." },
    { id: "brauchen", inf: "brauchen", es: "necesitar", group: "regular", aux: "haben", prep: "+ Akkusativ", pres: { ich: "brauche", du: "brauchst", er: "braucht", wir: "brauchen", ihr: "braucht", sie: "brauchen" }, praet: "brauchte", perf: "hat gebraucht", ex: "Ich brauche einen Kaffee." },
    { id: "trinken", inf: "trinken", es: "beber / tomar", group: "irregular", aux: "haben", prep: "+ Akkusativ", pres: { ich: "trinke", du: "trinkst", er: "trinkt", wir: "trinken", ihr: "trinkt", sie: "trinken" }, praet: "trank", perf: "hat getrunken", ex: "Trinkst du Tee oder Kaffee?" },
    { id: "essen", inf: "essen", es: "comer (cambio e→i)", group: "irregular", aux: "haben", prep: "+ Akkusativ", pres: { ich: "esse", du: "isst", er: "isst", wir: "essen", ihr: "esst", sie: "essen" }, praet: "aß", perf: "hat gegessen", ex: "Er isst gern einen Apfel." },
    { id: "lesen", inf: "lesen", es: "leer (cambio e→ie)", group: "irregular", aux: "haben", prep: "+ Akkusativ", pres: { ich: "lese", du: "liest", er: "liest", wir: "lesen", ihr: "lest", sie: "lesen" }, praet: "las", perf: "hat gelesen", ex: "Liest du oft kurze Texte?" },
    { id: "sprechen", inf: "sprechen", es: "hablar (cambio e→i)", group: "irregular", aux: "haben", prep: "mit + Dat.", pres: { ich: "spreche", du: "sprichst", er: "spricht", wir: "sprechen", ihr: "sprecht", sie: "sprechen" }, praet: "sprach", perf: "hat gesprochen", ex: "Ich spreche mit meiner Kollegin." },
    { id: "fahren", inf: "fahren", es: "ir en vehículo (a→ä)", group: "irregular", aux: "sein", prep: "mit + Dat. / nach", pres: { ich: "fahre", du: "fährst", er: "fährt", wir: "fahren", ihr: "fahrt", sie: "fahren" }, praet: "fuhr", perf: "ist gefahren", ex: "Er fährt jeden Tag mit dem Bus." },
    { id: "gehen", inf: "gehen", es: "ir a pie / caminar", group: "irregular", aux: "sein", prep: "in + Akk. / nach", pres: { ich: "gehe", du: "gehst", er: "geht", wir: "gehen", ihr: "geht", sie: "gehen" }, praet: "ging", perf: "ist gegangen", ex: "Wir gehen am Samstag ins Kino." },
    { id: "wissen", inf: "wissen", es: "saber (un hecho)", group: "irregular", aux: "haben", prep: "+ Akk. / Nebensatz", pres: { ich: "weiß", du: "weißt", er: "weiß", wir: "wissen", ihr: "wisst", sie: "wissen" }, praet: "wusste", perf: "hat gewusst", ex: "Ich weiß nicht, wo der Bahnhof ist." },
    { id: "aufstehen", inf: "auf|stehen", es: "levantarse", group: "separable", aux: "sein", prep: "um + hora", pres: { ich: "stehe auf", du: "stehst auf", er: "steht auf", wir: "stehen auf", ihr: "steht auf", sie: "stehen auf" }, praet: "stand auf", perf: "ist aufgestanden", ex: "Um wie viel Uhr stehst du auf?" },
    { id: "einkaufen", inf: "ein|kaufen", es: "hacer la compra", group: "separable", aux: "haben", prep: "im Supermarkt", pres: { ich: "kaufe ein", du: "kaufst ein", er: "kauft ein", wir: "kaufen ein", ihr: "kauft ein", sie: "kaufen ein" }, praet: "kaufte ein", perf: "hat eingekauft", ex: "Am Freitag kaufe ich ein." },
    { id: "ankommen", inf: "an|kommen", es: "llegar", group: "separable", aux: "sein", prep: "in + Dat. / um", pres: { ich: "komme an", du: "kommst an", er: "kommt an", wir: "kommen an", ihr: "kommt an", sie: "kommen an" }, praet: "kam an", perf: "ist angekommen", ex: "Der Bus kommt pünktlich an." },
    { id: "koennen", inf: "können", es: "poder / saber hacer", group: "modal", aux: "haben", prep: "+ infinitivo al final", pres: { ich: "kann", du: "kannst", er: "kann", wir: "können", ihr: "könnt", sie: "können" }, praet: "konnte", perf: "hat gekonnt", ex: "Kannst du mir bitte helfen?" },
    { id: "moechten", inf: "möchten", es: "desear / querer (cortés)", group: "modal", aux: "haben", prep: "+ Akk. / inf. final", pres: { ich: "möchte", du: "möchtest", er: "möchte", wir: "möchten", ihr: "möchtet", sie: "möchten" }, praet: "wollte", perf: "hat gewollt", ex: "Ich möchte einen Tee trinken." },
    { id: "muessen", inf: "müssen", es: "tener que / deber", group: "modal", aux: "haben", prep: "+ infinitivo al final", pres: { ich: "muss", du: "musst", er: "muss", wir: "müssen", ihr: "müsst", sie: "müssen" }, praet: "musste", perf: "hat gemusst", ex: "Ich muss morgen früh arbeiten." },
    { id: "wollen", inf: "wollen", es: "querer (intención)", group: "modal", aux: "haben", prep: "+ infinitivo al final", pres: { ich: "will", du: "willst", er: "will", wir: "wollen", ihr: "wollt", sie: "wollen" }, praet: "wollte", perf: "hat gewollt", ex: "Sie will in Deutschland leben." }
  ],

  // ── DICCIONARIO OFFLINE ALEMÁN ↔ ESPAÑOL (~72 ENTRADAS A1) ─────────────
  dictionary: [
    // DER (Azul - masculinos)
    { de: "der Apfel", plural: "¨- (die Äpfel)", es: "la manzana", cat: "der", note: "Akk.: einen Apfel", img: "apple" },
    { de: "der Bahnhof", plural: "¨-e", es: "la estación de tren", cat: "der", note: "am Bahnhof (Dat.)", img: "station" },
    { de: "der Beruf", plural: "-e", es: "la profesión", cat: "der", note: "von Beruf (de profesión)", img: "work" },
    { de: "der Bus", plural: "-se", es: "el autobús", cat: "der", note: "mit dem Bus (Dat.)", img: "bus" },
    { de: "der Fehler", plural: "-", es: "el error / fallo", cat: "der", note: "einen Fehler machen", img: "word" },
    { de: "der Freund", plural: "-e", es: "el amigo / novio", cat: "der", note: "fem.: die Freundin, -nen", img: "person" },
    { de: "der Kaffee", plural: "-s", es: "el café", cat: "der", note: "Akk.: einen Kaffee", img: "coffee" },
    { de: "der Morgen", plural: "-", es: "la mañana", cat: "der", note: "am Morgen · jeden Morgen", img: "time" },
    { de: "der Name", plural: "-n", es: "el nombre", cat: "der", note: "Wie ist Ihr Name?", img: "person" },
    { de: "der Sport", plural: "s. pl.", es: "el deporte", cat: "der", note: "Sport machen / treiben", img: "sport" },
    { de: "der Supermarkt", plural: "¨-e", es: "el supermercado", cat: "der", note: "im Supermarkt (Dat.)", img: "market" },
    { de: "der Tag", plural: "-e", es: "el día", cat: "der", note: "Guten Tag · jeden Tag", img: "time" },
    { de: "der Tee", plural: "-s", es: "el té", cat: "der", note: "Akk.: einen Tee", img: "coffee" },
    { de: "der Tisch", plural: "-e", es: "la mesa", cat: "der", note: "am Tisch (Dat.)", img: "table" },
    { de: "der Zug", plural: "¨-e", es: "el tren", cat: "der", note: "mit dem Zug (Dat.)", img: "station" },

    // DIE (Rosa - femeninos)
    { de: "die Arbeit", plural: "-en", es: "el trabajo", cat: "die", note: "bei meiner Arbeit (Dat.)", img: "work" },
    { de: "die Frage", plural: "-n", es: "la pregunta", cat: "die", note: "bisílabo en -e (~90% die)", img: "word" },
    { de: "die Freizeit", plural: "s. pl.", es: "el tiempo libre", cat: "die", note: "sufijo -zeit → die · in meiner Freizeit", img: "freetime" },
    { de: "die Hilfe", plural: "s. pl.", es: "la ayuda", cat: "die", note: "Brauchst du Hilfe?", img: "person" },
    { de: "die Musik", plural: "s. pl.", es: "la música", cat: "die", note: "Musik hören", img: "music" },
    { de: "die Nacht", plural: "¨-e", es: "la noche", cat: "die", note: "Gute Nacht · in der Nacht", img: "time" },
    { de: "die Prüfung", plural: "-en", es: "el examen", cat: "die", note: "sufijo -ung → siempre die", img: "word" },
    { de: "die Sache", plural: "-n", es: "la cosa / asunto", cat: "die", note: "bisílabo en -e → die", img: "thing" },
    { de: "die Schule", plural: "-n", es: "la escuela", cat: "die", note: "in der Schule (Dat.)", img: "city" },
    { de: "die Sprache", plural: "-n", es: "el idioma", cat: "die", note: "bisílabo en -e → die", img: "word" },
    { de: "die Stadt", plural: "¨-e", es: "la ciudad", cat: "die", note: "in der Stadt (Dat.)", img: "city" },
    { de: "die Straße", plural: "-n", es: "la calle", cat: "die", note: "ß tras vocal larga", img: "city" },
    { de: "die Tasche", plural: "-n", es: "la bolsa / bolso", cat: "die", note: "bisílabo en -e → die", img: "bag" },
    { de: "die Übung", plural: "-en", es: "el ejercicio", cat: "die", note: "sufijo -ung → siempre die", img: "book" },
    { de: "die Uhr", plural: "-en", es: "el reloj / la hora", cat: "die", note: "um sieben Uhr", img: "time" },
    { de: "die Wohnung", plural: "-en", es: "el apartamento / piso", cat: "die", note: "sufijo -ung → siempre die", img: "home" },
    { de: "die Zeit", plural: "-en", es: "el tiempo", cat: "die", note: "Ich habe keine Zeit.", img: "time" },

    // DAS (Gris - neutros)
    { de: "das Brot", plural: "-e", es: "el pan", cat: "das", note: "ein Brot kaufen", img: "thing" },
    { de: "das Buch", plural: "¨-er", es: "el libro", cat: "das", note: "Plural: die Bücher", img: "book" },
    { de: "das Büro", plural: "-s", es: "la oficina", cat: "das", note: "im Büro (in dem Büro)", img: "work" },
    { de: "das Ding", plural: "-e", es: "la cosa / objeto", cat: "das", note: "Plural: viele Dinge", img: "thing" },
    { de: "das Essen", plural: "—", es: "la comida", cat: "das", note: "infinitivo sustantivado → das", img: "thing" },
    { de: "das Geld", plural: "s. pl.", es: "el dinero", cat: "das", note: "kein Geld", img: "thing" },
    { de: "das Haus", plural: "¨-er", es: "la casa", cat: "das", note: "zu Hause (en) · nach Hause (a)", img: "home" },
    { de: "das Kino", plural: "-s", es: "el cine", cat: "das", note: "ins Kino gehen (Akk.)", img: "city" },
    { de: "das Land", plural: "¨-er", es: "el país / campo", cat: "das", note: "Plural: die Länder", img: "globe" },
    { de: "das Problem", plural: "-e", es: "el problema", cat: "das", note: "Kein Problem!", img: "word" },
    { de: "das Wasser", plural: "s. pl.", es: "el agua", cat: "das", note: "ein Wasser, bitte", img: "water" },
    { de: "das Wochenende", plural: "-n", es: "el fin de semana", cat: "das", note: "am Wochenende", img: "time" },
    { de: "das Wort", plural: "¨-er / -e", es: "la palabra", cat: "das", note: "die Wörter (vocabulario)", img: "word" },
    { de: "das Wörterbuch", plural: "¨-er", es: "el diccionario", cat: "das", note: "toma género del último: das Buch", img: "book" },

    // VERBOS (resumen rápido para el buscador)
    { de: "arbeiten", plural: "hat gearbeitet", es: "trabajar", cat: "verb", note: "er arbeitet · bei + Dat." },
    { de: "aufstehen", plural: "ist aufgestanden", es: "levantarse", cat: "verb", note: "separable: steht auf" },
    { de: "benutzen", plural: "hat benutzt", es: "usar / utilizar", cat: "verb", note: "no 'benuzte'" },
    { de: "brauchen", plural: "hat gebraucht", es: "necesitar", cat: "verb", note: "+ Akkusativ" },
    { de: "einkaufen", plural: "hat eingekauft", es: "hacer la compra", cat: "verb", note: "separable: kauft ein" },
    { de: "essen", plural: "hat gegessen", es: "comer", cat: "verb", note: "er isst (+ Akk.)" },
    { de: "fahren", plural: "ist gefahren", es: "ir en vehículo", cat: "verb", note: "er fährt · aux. sein" },
    { de: "gehen", plural: "ist gegangen", es: "ir a pie", cat: "verb", note: "er geht · aux. sein" },
    { de: "haben", plural: "hat gehabt", es: "tener", cat: "verb", note: "er hat (+ Akk.)" },
    { de: "heißen", plural: "hat geheißen", es: "llamarse", cat: "verb", note: "ich heiße · du heißt" },
    { de: "hören", plural: "hat gehört", es: "escuchar / oír", cat: "verb", note: "+ Akkusativ" },
    { de: "kaufen", plural: "hat gekauft", es: "comprar", cat: "verb", note: "+ Akkusativ" },
    { de: "kommen", plural: "ist gekommen", es: "venir / provenir", cat: "verb", note: "aus + Dat. · aux. sein" },
    { de: "können", plural: "hat gekonnt", es: "poder / saber", cat: "verb", note: "modal: ich kann" },
    { de: "lernen", plural: "hat gelernt", es: "aprender / estudiar", cat: "verb", note: "sin 'a' (no 'learne')" },
    { de: "lesen", plural: "hat gelesen", es: "leer", cat: "verb", note: "er liest (+ Akk.)" },
    { de: "machen", plural: "hat gemacht", es: "hacer", cat: "verb", note: "+ Akkusativ" },
    { de: "möchten", plural: "hat gewollt", es: "desear (cortés)", cat: "verb", note: "modal: ich möchte" },
    { de: "müssen", plural: "hat gemusst", es: "tener que / deber", cat: "verb", note: "modal: ich muss" },
    { de: "sein", plural: "ist gewesen", es: "ser / estar", cat: "verb", note: "ich bin · er ist" },
    { de: "sprechen", plural: "hat gesprochen", es: "hablar", cat: "verb", note: "er spricht · mit + Dat." },
    { de: "trinken", plural: "hat getrunken", es: "beber / tomar", cat: "verb", note: "+ Akkusativ" },
    { de: "wissen", plural: "hat gewusst", es: "saber (hecho)", cat: "verb", note: "ich weiß (ß)" },
    { de: "wohnen", plural: "hat gewohnt", es: "vivir / residir", cat: "verb", note: "in + Dat." },
    { de: "wollen", plural: "hat gewollt", es: "querer", cat: "verb", note: "modal: ich will" },

    // PREPOSICIONES
    { de: "aus", plural: "+ Dativ", es: "de / desde (origen)", cat: "prep", note: "Ich komme aus Mexiko." },
    { de: "bei", plural: "+ Dativ", es: "en / junto a / en el trabajo", cat: "prep", note: "bei meiner Arbeit" },
    { de: "in", plural: "Dat. / Akk.", es: "en / dentro de / a", cat: "prep", note: "¿Dónde?=Dat. · ¿A dónde?=Akk." },
    { de: "mit", plural: "+ Dativ", es: "con / en (transporte)", cat: "prep", note: "mit dem Bus · mit dir" },
    { de: "nach", plural: "+ Dativ", es: "a / hacia (ciudades) / después", cat: "prep", note: "nach Berlin · nach Hause" },
    { de: "um", plural: "+ Akk. / hora", es: "a las (hora)", cat: "prep", note: "um sieben Uhr" },
    { de: "zu", plural: "+ Dativ", es: "a / hacia (personas, lugares)", cat: "prep", note: "zu Hause · zur Arbeit" },

    // CONECTORES & EXPRESIONES
    { de: "und", plural: "pos. 0", es: "y", cat: "conn", note: "no altera el orden V2" },
    { de: "aber", plural: "pos. 0", es: "pero", cat: "conn", note: "no altera el orden V2" },
    { de: "deshalb", plural: "pos. 1 (V2)", es: "por eso", cat: "conn", note: "Deshalb lerne ich Deutsch." },
    { de: "so", plural: "pos. 1 (V2)", es: "así / de este modo", cat: "conn", note: "So kann ich schneller arbeiten." },
    { de: "weil", plural: "verbo al final", es: "porque", cat: "conn", note: "..., weil ich arbeiten möchte." },
    { de: "Tut mir leid", plural: "expresión", es: "Lo siento", cat: "conn", note: "con 'ei' (no 'laid')" },
    { de: "Kein Problem!", plural: "expresión", es: "¡No hay problema!", cat: "conn", note: "das Problem → kein" },
    { de: "Wie geht es Ihnen?", plural: "expresión", es: "¿Cómo está usted?", cat: "conn", note: "informal: Wie geht's?" }
  ]
};
