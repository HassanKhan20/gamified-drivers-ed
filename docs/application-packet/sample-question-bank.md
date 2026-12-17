# Sample question bank (excerpt)

Provider: Munawar Limited Company (brand "Goodlane"). TDLR licence: pending.
Status: generated on 2026-12-16 from the live banks in
`backend/compliance/assessment_bank/m01.json` … `m12.json`. The question text, options,
correct answers, sources and explanations below are copied from those files without
editing.

> **For TDLR reviewers only.** This excerpt shows the correct answers so the content can
> be reviewed. Students never see them: the server sends a test's questions and shuffled
> options without the correct answer or the explanation
> (`backend/compliance/assessments.py: attempt_payload`), and after a test it reports
> only the score, pass/fail and the next step, never which answers were right
> (`submit`). The bank files are on the server only and are not served to browsers.

---

## 1. The real banks

| Module | Bank file | Questions in pool | Questions per test | Time limit |
|---|---|---:|---:|---:|
| 1 | `m01.json` | 98 | 20 | 30 min |
| 2 | `m02.json` | 35 | 10 | 15 min |
| 3 | `m03.json` | 30 | 10 | 15 min |
| 4 | `m04.json` | 32 | 10 | 15 min |
| 5 | `m05.json` | 37 | 10 | 15 min |
| 6 | `m06.json` | 36 | 10 | 15 min |
| 7 | `m07.json` | 31 | 10 | 15 min |
| 8 | `m08.json` | 33 | 10 | 15 min |
| 9 | `m09.json` | 32 | 10 | 15 min |
| 10 | `m10.json` | 30 | 10 | 15 min |
| 11 | `m11.json` | 45 | 10 | 15 min |
| 12 | `m12.json` | 30 | 10 | 15 min |
| Final exam | all 12 files | 469 | 30 | 45 min |

- Every question has English and Spanish text, 4 options (one Module 2 item has 3), one
  correct answer, the chapter it tests, a source, and an explanation for staff.
- Each pool is at least 3 × the test size (`required_pool_size`), so a student who sits a
  module test three times can get entirely different questions. `load_bank` drops any
  question that fails `question_problems` or repeats an id; `validate_bank` (run by the
  test suite and staff tooling) also checks the module number and pool size. All 12
  banks currently pass with no problems.
- Passing score: 70 % (`backend/compliance/config.py: MASTERY_THRESHOLD`). Time:
  90 seconds per question, enforced by the server (`ASSESSMENT_SECONDS_PER_QUESTION`).

## 2. How questions are chosen (`assessments.py`)

- `pick_questions`: questions the student has not seen in an earlier attempt of the same
  test come first, in random order; if there are not enough, the least-recently-seen
  ones are used. Randomness comes from `random.SystemRandom`.
- Final exam (`_select`): 30 questions spread across all 12 modules (2 each, plus 1 more
  from 6 modules picked at random), then shuffled together.
- Options are shuffled for each attempt (`_create_attempt`) and mapped back on the
  server when grading (`_grade`).
- The question text shown and stored is a snapshot of both languages at the time of the
  attempt, so the record does not change if the bank is edited later.

## 3. Excerpt

Two questions per module: the first question of each bank, and the first question from
a different chapter whose correct answer is in a different position.

### Module 1: Driver Education & the Highway Transportation System / Educación vial y el sistema de transporte vial

Pool: 98 questions (`backend/compliance/assessment_bank/m01.json`).

**M01-001** (chapter 1.1). Source: Goodlane ch. 1.1; TDLR driver education program

- EN: Which state agency regulates driver education courses, including this Parent-Taught course?
  - A. The Texas Department of Licensing and Regulation (TDLR) **(correct)**
  - B. The Texas Department of Public Safety (DPS)
  - C. The Texas Department of Transportation (TxDOT)
  - D. The Texas Education Agency (TEA)
- ES: ¿Qué agencia estatal regula los cursos de educación vial, incluido este curso impartido por los padres?
  - A. El Departamento de Licencias y Regulación de Texas (TDLR) **(correcta)**
  - B. El Departamento de Seguridad Pública de Texas (DPS)
  - C. El Departamento de Transporte de Texas (TxDOT)
  - D. La Agencia de Educación de Texas (TEA)
- Explanation (stored for staff review, never sent to the browser): TDLR regulates driver education providers and courses. DPS issues licenses and gives the exams.

**M01-011** (chapter 1.2). Source: Texas Driver Handbook DL-7 ch. 1 (GDL Phase One)

- EN: Your learner license is suspended for 30 days. What happens to the six months you must hold it before a provisional license?
  - A. The six-month clock starts over from zero
  - B. Nothing changes; the suspension doesn't count
  - C. You can skip the waiting period by passing the road test
  - D. The six-month period is extended by the 30 days **(correct)**
- ES: Te suspenden el permiso de aprendizaje por 30 días. ¿Qué pasa con los seis meses que debes tenerlo antes de la licencia provisional?
  - A. El conteo de seis meses vuelve a empezar desde cero
  - B. No cambia nada; la suspensión no cuenta
  - C. Te puedes saltar la espera si pasas el examen de manejo
  - D. El periodo de seis meses se alarga 30 días **(correcta)**
- Explanation (stored for staff review, never sent to the browser): The license is invalid during a suspension, so the six-month period is extended by the number of days suspended.

### Module 2: Driving Tasks & Procedures / Tareas y procedimientos de manejo

Pool: 35 questions (`backend/compliance/assessment_bank/m02.json`).

**M02-001** (chapter 2.1). Source: Goodlane ch. 2.1; NHTSA seating guidance

- EN: Your tall older brother drove the car last. When you press the brake pedal all the way down, your leg is completely straight and stretched. What should you do before driving?
  - A. Slide the seat forward until your knee stays slightly bent with the brake pressed **(correct)**
  - B. Recline the seat back so your leg has more room to stretch out while braking
  - C. Leave the seat where it is and press the brake with the tips of your toes
  - D. Raise the steering wheel so your knees clear it when you brake
- ES: Tu hermano mayor, que es alto, fue el último en manejar el carro. Cuando presionas el freno hasta el fondo, tu pierna queda completamente estirada. ¿Qué debes hacer antes de manejar?
  - A. Recorrer el asiento hacia adelante hasta que la rodilla quede un poco doblada al frenar **(correcta)**
  - B. Reclinar el respaldo para que la pierna tenga más espacio para estirarse al frenar
  - C. Dejar el asiento donde está y pisar el freno con la punta del pie
  - D. Subir el volante para que no te estorbe en las rodillas al frenar
- Explanation (stored for staff review, never sent to the browser): A locked-straight leg cannot push the brake hard in an emergency. A slight knee bend at full brake gives full pedal force and control.

**M02-011** (chapter 2.2). Source: Goodlane ch. 2.2

- EN: In city driving, looking about 12 to 15 seconds ahead means watching roughly how far down the street?
  - A. About one car length
  - B. About one mile
  - C. Only the next driveway
  - D. About one city block **(correct)**
- ES: Manejando en la ciudad, ¿a qué distancia en la calle equivale más o menos mirar unos 12 a 15 segundos adelante?
  - A. Como el largo de un carro
  - B. Como una milla
  - C. Solo la siguiente entrada de cochera
  - D. Como una cuadra **(correcta)**
- Explanation (stored for staff review, never sent to the browser): At city speeds 12–15 seconds is about a block; at highway speeds it is about a quarter mile.

### Module 3: Vehicle Operation / Operación del vehículo

Pool: 30 questions (`backend/compliance/assessment_bank/m03.json`).

**M03-001** (chapter 3.1). Source: Texas Driver Handbook DL-7 ch. 9 (running off the pavement)

- EN: At 50 mph your right wheels drop off the pavement edge onto the shoulder. What does the Texas Driver Handbook tell you to do?
  - A. Ease off the gas, brake gently, and steer back once you have slowed **(correct)**
  - B. Jerk the wheel left right away so the tires climb back onto the pavement
  - C. Brake as hard as you can so you stop on the shoulder immediately
  - D. Speed up so the tires have enough momentum to climb the edge
- ES: A 50 mph, tus llantas derechas se salen de la orilla del pavimento hacia el acotamiento. ¿Qué dice el Manual del Conductor de Texas que hagas?
  - A. Soltar el acelerador, frenar suave y regresar cuando hayas bajado la velocidad **(correcta)**
  - B. Dar un volantazo a la izquierda para que las llantas suban al pavimento
  - C. Frenar con toda tu fuerza para pararte en el acotamiento de inmediato
  - D. Acelerar para que las llantas tengan impulso y suban la orilla
- Explanation (stored for staff review, never sent to the browser): A sudden swerve back at speed causes the overcorrection that sends cars across the lane or into a rollover. Slow first, then return smoothly.

**M03-011** (chapter 3.2). Source: Texas Driver Handbook DL-7 ch. 8 (speed and following distance)

- EN: The Texas Driver Handbook recommends what minimum following interval for a beginning driver traveling above 30 mph in good conditions?
  - A. 1 second
  - B. 2 seconds
  - C. 4 seconds **(correct)**
  - D. 8 seconds
- ES: ¿Qué intervalo mínimo de distancia de seguimiento recomienda el Manual del Conductor de Texas para un conductor principiante que va a más de 30 mph en buenas condiciones?
  - A. 1 segundo
  - B. 2 segundos
  - C. 4 segundos **(correcta)**
  - D. 8 segundos
- Explanation (stored for staff review, never sent to the browser): DL-7 calls a four-second interval the best practice above 30 mph for beginning drivers, with more time in poor conditions.

### Module 4: Performing Basic Maneuvers / Maniobras básicas

Pool: 32 questions (`backend/compliance/assessment_bank/m04.json`).

**M04-001** (chapter 4.1). Source: Texas Driver Handbook DL-7 ch. 5 (all-way stop plaque); Transp. Code §545.151

- EN: At a four-way stop, you come to a complete stop first. A moment later a car stops on the cross street to your left. Who goes first?
  - A. You, because you stopped first **(correct)**
  - B. The car on your left, since it will be closer to the center
  - C. Whichever car is larger, since it needs more room
  - D. Neither, until one driver waves the other on
- ES: En un alto de cuatro vías, tú te paras por completo primero. Un momento después se para un carro en la calle transversal a tu izquierda. ¿Quién pasa primero?
  - A. Tú, porque te paraste primero **(correcta)**
  - B. El carro de tu izquierda, porque va a quedar más cerca del centro
  - C. El carro más grande, porque necesita más espacio
  - D. Ninguno, hasta que un conductor le haga señas al otro
- Explanation (stored for staff review, never sent to the browser): At an all-way stop, vehicles proceed in the order they arrived. Yield-to-the-right applies only when two arrive at the same time.

**M04-012** (chapter 4.2). Source: Texas Driver Handbook DL-7 ch. 7 (parallel parking); Transp. Code §545.303

- EN: When you finish parallel parking along a curb, how far from the curb may your curb-side wheels be?
  - A. No more than 36 inches
  - B. No more than 18 inches **(correct)**
  - C. Exactly 3 inches
  - D. Any distance, as long as you are inside the space
- ES: Cuando terminas de estacionarte en paralelo junto a la banqueta, ¿a qué distancia de la orilla pueden quedar tus llantas de ese lado?
  - A. No más de 36 pulgadas
  - B. No más de 18 pulgadas **(correcta)**
  - C. Exactamente 3 pulgadas
  - D. A cualquier distancia, mientras quedes dentro del espacio
- Explanation (stored for staff review, never sent to the browser): The handbook says about six inches from the curb is ideal and no more than 18 inches is allowed.

### Module 5: Sharing the Roadway / Compartir el camino

Pool: 37 questions (`backend/compliance/assessment_bank/m05.json`).

**M05-001** (chapter 5.1). Source: Texas Driver Handbook DL-7 ch. 9 (share the road with motorcycles)

- EN: How much following distance does the Texas Driver Handbook recommend when you are behind a motorcycle?
  - A. 1 to 2 seconds
  - B. 2 to 3 seconds
  - C. At least 4 to 6 seconds **(correct)**
  - D. At least 10 seconds
- ES: ¿Cuánta distancia de seguimiento recomienda el Manual del Conductor de Texas cuando vas detrás de una motocicleta?
  - A. 1 a 2 segundos
  - B. 2 a 3 segundos
  - C. Al menos 4 a 6 segundos **(correcta)**
  - D. Al menos 10 segundos
- Explanation (stored for staff review, never sent to the browser): Motorcycles can stop quickly and riders may need room to avoid hazards, so the handbook recommends at least four to six seconds.

**M05-009** (chapter 5.2). Source: Texas Driver Handbook DL-7 ch. 9 (passing a truck)

- EN: You have just passed an 18-wheeler on the highway. When is it safe to move back into its lane in front of it?
  - A. As soon as your rear bumper has cleared its front bumper
  - B. When you can see the whole front of the truck in your rearview mirror **(correct)**
  - C. When the truck driver honks to let you back in
  - D. After you count two seconds past the truck's cab
- ES: Acabas de rebasar a un tráiler en la carretera. ¿Cuándo es seguro regresar a su carril enfrente de él?
  - A. En cuanto tu defensa trasera pase su defensa delantera
  - B. Cuando veas todo el frente del tráiler en tu espejo retrovisor **(correcta)**
  - C. Cuando el trailero toque el claxon para dejarte entrar
  - D. Después de contar dos segundos pasando la cabina
- Explanation (stored for staff review, never sent to the browser): Seeing the whole front of the truck in your mirror means you are out of its front blind spot and have left it room to stop.

### Module 6: Hazardous Conditions / Condiciones peligrosas

Pool: 36 questions (`backend/compliance/assessment_bank/m06.json`).

**M06-001** (chapter 6.1). Source: Texas Driver Handbook DL-7 ch. 9 (floods); National Weather Service 'Turn Around Don't Drown'

- EN: After a storm, you reach a low-water crossing where water is flowing across the road. It looks only a few inches deep. What should you do?
  - A. Turn around and find another route **(correct)**
  - B. Drive through slowly in a low gear to keep the engine running
  - C. Speed up so your momentum carries you across quickly
  - D. Follow the pickup ahead of you, since it made it across
- ES: Después de una tormenta llegas a un vado donde el agua corre sobre el camino. Parece de solo unas pulgadas. ¿Qué debes hacer?
  - A. Dar la vuelta y buscar otra ruta **(correcta)**
  - B. Cruzar despacio en una velocidad baja para que no se apague el motor
  - C. Acelerar para que el impulso te lleve al otro lado rápido
  - D. Seguir a la pickup de adelante, porque ella sí pasó
- Explanation (stored for staff review, never sent to the browser): Water depth and road damage are hard to judge, and moving water can sweep vehicles away. Turn Around Don't Drown.

**M06-008** (chapter 6.2). Source: Transp. Code §547.333; Texas Driver Handbook DL-7 ch. 9 (headlights)

- EN: At night on a rural road you are following another car about 250 feet behind it with your high beams on. What does Texas law require?
  - A. Keep high beams on, since the other car is going your direction
  - B. Turn off your headlights and use only your parking lights
  - C. Switch to low beams **(correct)**
  - D. Switch to low beams only if the driver ahead flashes you
- ES: De noche, en un camino rural, vas detrás de otro carro a unos 250 pies con las luces altas prendidas. ¿Qué exige la ley de Texas?
  - A. Dejar las altas, porque el otro carro va en tu misma dirección
  - B. Apagar los faros y usar solo las luces de estacionamiento
  - C. Cambiar a luces bajas **(correcta)**
  - D. Cambiar a bajas solo si el de adelante te echa las luces
- Explanation (stored for staff review, never sent to the browser): Dim your high beams within 500 feet of an oncoming vehicle and within 300 feet when following one.

### Module 7: Alcohol, Drugs & Impairment / Alcohol, drogas e incapacidad

Pool: 31 questions (`backend/compliance/assessment_bank/m07.json`).

**M07-001** (chapter 7.1). Source: Tex. Alco. Bev. Code §106.041; curriculum 7.1

- EN: A 19-year-old drinks one beer at dinner, drives home, and a breath test at a traffic stop reads 0.02. Under Texas law, what is her situation?
  - A. She is legal, because she is well under the 0.08 limit.
  - B. She is legal unless she also fails the field sobriety tests.
  - C. She is legal, because she is 19 rather than under 18.
  - D. She has committed an offense, because any detectable alcohol is illegal for a driver under 21. **(correct)**
- ES: Una joven de 19 años se toma una cerveza en la cena, maneja a casa, y en una parada de tránsito la prueba de aliento marca 0.02. Según la ley de Texas, ¿cuál es su situación?
  - A. Está dentro de la ley, porque está muy por debajo del límite de 0.08.
  - B. Está dentro de la ley a menos que también repruebe las pruebas de sobriedad de campo.
  - C. Está dentro de la ley, porque tiene 19 años y no es menor de 18.
  - D. Cometió una infracción, porque cualquier cantidad detectable de alcohol es ilegal para un conductor menor de 21. **(correcta)**
- Explanation (stored for staff review, never sent to the browser): Texas applies zero tolerance to every driver under 21, not only to minors under 18. Any detectable amount is an offense under Alcoholic Beverage Code §106.041.

**M07-015** (chapter 7.2). Source: Tex. Penal Code §49.01(2)(A); curriculum 7.2

- EN: A driver smoked marijuana an hour ago. Texas has no numeric THC limit. How can the State still prove DWI?
  - A. It cannot; without a numeric limit there is no DWI for THC.
  - B. With evidence that he lost the normal use of his faculties: his driving, field sobriety tests, officer observations and a blood test. **(correct)**
  - C. Only if alcohol is also found in his blood.
  - D. Only if he admits that he was high.
- ES: Un conductor fumó marihuana hace una hora. Texas no tiene un límite numérico de THC. ¿Cómo puede el Estado probar el DWI de todos modos?
  - A. No puede; sin un límite numérico no hay DWI por THC.
  - B. Con evidencia de que perdió el uso normal de sus facultades: su manera de manejar, las pruebas de sobriedad de campo, lo que observó el oficial y un análisis de sangre. **(correcta)**
  - C. Solo si también encuentran alcohol en su sangre.
  - D. Solo si admite que estaba drogado.
- Explanation (stored for staff review, never sent to the browser): §49.01 covers loss of normal faculties from any substance. The case is built on observed driving, field tests and lab results rather than a single number.

### Module 8: Buying & Maintaining a Vehicle / Comprar y mantener un vehículo

Pool: 33 questions (`backend/compliance/assessment_bank/m08.json`).

**M08-001** (chapter 8.1). Source: Tex. Transp. Code §601.072; curriculum 8.1

- EN: You carry the Texas minimum 30/60/25 and cause a crash that injures three people. Each has $25,000 in medical bills ($75,000 total). How much will your policy pay toward their injuries?
  - A. $30,000
  - B. $60,000 **(correct)**
  - C. $75,000
  - D. $90,000
- ES: Tienes el mínimo de Texas, 30/60/25, y causas un choque que lesiona a tres personas. Cada una tiene $25,000 en gastos médicos ($75,000 en total). ¿Cuánto pagará tu póliza por sus lesiones?
  - A. $30,000
  - B. $60,000 **(correcta)**
  - C. $75,000
  - D. $90,000
- Explanation (stored for staff review, never sent to the browser): Each person's $25,000 is under the $30,000 per-person limit, but the policy caps bodily injury at $60,000 per crash. You personally owe the remaining $15,000.

**M08-011** (chapter 8.2). Source: Tex. Transp. Code ch. 502; curriculum 8.2

- EN: Where can you renew a Texas vehicle registration?
  - A. At the county tax assessor-collector's office or online through TxDMV. **(correct)**
  - B. Only at a DPS driver license office.
  - C. At any inspection station.
  - D. Through your insurance agent only.
- ES: ¿Dónde puedes renovar el registro de un vehículo en Texas?
  - A. En la oficina del asesor-recaudador de impuestos del condado o en línea con el TxDMV. **(correcta)**
  - B. Solo en una oficina de licencias de manejar del DPS.
  - C. En cualquier estación de inspección.
  - D. Solo con tu agente de seguros.
- Explanation (stored for staff review, never sent to the browser): Registration is handled by county tax offices and TxDMV, not by DPS, which handles driver licenses.

### Module 9: Texas-Specific Laws / Leyes específicas de Texas

Pool: 32 questions (`backend/compliance/assessment_bank/m09.json`).

**M09-001** (chapter 9.1). Source: Tex. Transp. Code §§541.401, 547.302; curriculum 9.1

- EN: Sunset today is at 6:10 p.m. By what time does Texas law require your headlights to be on?
  - A. 6:10 p.m.
  - B. 6:25 p.m.
  - C. 6:40 p.m. **(correct)**
  - D. 7:10 p.m.
- ES: Hoy el sol se mete a las 6:10 p.m. ¿A qué hora exige la ley de Texas que tengas los faros prendidos?
  - A. 6:10 p.m.
  - B. 6:25 p.m.
  - C. 6:40 p.m. **(correcta)**
  - D. 7:10 p.m.
- Explanation (stored for staff review, never sent to the browser): Headlights are required from 30 minutes after sunset to 30 minutes before sunrise: 6:10 + 30 minutes = 6:40 p.m. Turning them on earlier is smart.

**M09-010** (chapter 9.2). Source: Tex. Transp. Code §§545.4251, 545.424

- EN: For an adult driver (18 or older), which phone use while driving is allowed under the Texas texting law?
  - A. Reading a group chat while moving at 30 mph.
  - B. Typing a quick reply in slow traffic.
  - C. Scrolling social media in stop-and-go traffic.
  - D. Following directions on a GPS navigation app. **(correct)**
- ES: Para un conductor adulto (de 18 años o más), ¿qué uso del teléfono mientras maneja está permitido bajo la ley de Texas sobre textear?
  - A. Leer un chat de grupo mientras vas a 30 mph.
  - B. Escribir una respuesta rápida en tráfico lento.
  - C. Ver redes sociales en tráfico de avanzar y parar.
  - D. Seguir indicaciones en una aplicación de navegación GPS. **(correcta)**
- Explanation (stored for staff review, never sent to the browser): The law bans reading, writing or sending electronic messages while driving, with exceptions such as navigation. Drivers under 18 may not use a wireless device at all.

### Module 10: Emergencies & Crashes / Emergencias y choques

Pool: 30 questions (`backend/compliance/assessment_bank/m10.json`).

**M10-001** (chapter 10.1). Source: Texas Driver Handbook (DL-7), emergencies; curriculum 10.1

- EN: On a wet curve, the rear of your car starts sliding to the right. What should you do with the steering wheel?
  - A. Steer gently in the direction you want the front of the car to go, and avoid slamming the brakes. **(correct)**
  - B. Turn hard to the left, away from the skid.
  - C. Lock the brakes and hold the wheel straight.
  - D. Let go of the wheel so the car straightens itself.
- ES: En una curva mojada, la parte de atrás de tu carro empieza a resbalarse hacia la derecha. ¿Qué debes hacer con el volante?
  - A. Girar con suavidad hacia donde quieres que vaya el frente del carro, y no frenar de golpe. **(correcta)**
  - B. Girar fuerte a la izquierda, en contra del derrape.
  - C. Bloquear los frenos y mantener el volante derecho.
  - D. Soltar el volante para que el carro se enderece solo.
- Explanation (stored for staff review, never sent to the browser): Look and steer where you want to go, with small corrections. Hard braking or jerking the wheel makes a skid worse.

**M10-010** (chapter 10.2). Source: Tex. Transp. Code §550.022

- EN: You have a minor crash on a busy road. No one is hurt and both cars can be driven safely, but they are blocking a travel lane. What does Texas law expect?
  - A. Leave the cars exactly where they are until police arrive.
  - B. Drive home and call the other driver later.
  - C. Stay in your cars in the lane with hazards on for at least an hour.
  - D. Move the cars out of the travel lanes to a safe nearby spot, then exchange information. **(correct)**
- ES: Tienes un choque menor en una calle con mucho tráfico. Nadie está herido y los dos carros se pueden manejar con seguridad, pero están bloqueando un carril. ¿Qué espera la ley de Texas?
  - A. Dejar los carros exactamente donde están hasta que llegue la policía.
  - B. Irte a casa y llamar al otro conductor después.
  - C. Quedarse en los carros en el carril con las intermitentes por lo menos una hora.
  - D. Mover los carros fuera de los carriles a un lugar seguro cercano, y luego intercambiar información. **(correcta)**
- Explanation (stored for staff review, never sent to the browser): When no one is injured and the vehicle can be normally and safely driven, the driver should move it out of the main lanes to a safe place near the scene.

### Module 11: Texas Civic Responsibilities / Responsabilidades cívicas en Texas

Pool: 45 questions (`backend/compliance/assessment_bank/m11.json`).

**M11-001** (chapter 11.1). Source: National Human Trafficking Hotline; curriculum 11.1

- EN: Besides calling 1-888-373-7888, how else can you reach the National Human Trafficking Hotline?
  - A. Text 911 with the word "HOTLINE."
  - B. Email DPS from the driver license website.
  - C. Dial 311 from any phone.
  - D. Text 233733. **(correct)**
- ES: Además de llamar al 1-888-373-7888, ¿de qué otra forma puedes comunicarte con la Línea Nacional contra la Trata de Personas?
  - A. Enviando un texto al 911 con la palabra "HOTLINE".
  - B. Mandando un correo al DPS desde la página de licencias.
  - C. Marcando 311 desde cualquier teléfono.
  - D. Enviando un texto al 233733. **(correcta)**
- Explanation (stored for staff review, never sent to the browser): The hotline accepts calls at 1-888-373-7888 and texts to 233733. If someone is in immediate danger, call 911.

**M11-008** (chapter 11.2). Source: Tex. Transp. Code §545.420(d)–(e)

- EN: A first-time street racer is found to have an open container of alcohol in the car at the time of the race. What level of offense is it?
  - A. Class C misdemeanor
  - B. Class B misdemeanor
  - C. Class A misdemeanor **(correct)**
  - D. First-degree felony
- ES: A alguien que corre carreras por primera vez le encuentran un envase abierto de alcohol en el carro al momento de la carrera. ¿Qué nivel de delito es?
  - A. Delito menor Clase C
  - B. Delito menor Clase B
  - C. Delito menor Clase A **(correcta)**
  - D. Delito grave de primer grado
- Explanation (stored for staff review, never sent to the browser): Racing is a Class B misdemeanor, raised to Class A with a prior conviction, intoxication or an open container.

### Module 12: Personal Responsibilities / Responsabilidades personales

Pool: 30 questions (`backend/compliance/assessment_bank/m12.json`).

**M12-001** (chapter 12.1). Source: Donate Life Texas registration FAQ; Tex. Transp. Code §521.401

- EN: You skipped the donor question at DPS but later decide you want to be a donor. What can you do?
  - A. Register online with the Donate Life Texas registry at any time. **(correct)**
  - B. Wait until your next license renewal; there is no other way.
  - C. Mail a letter to your county tax office.
  - D. Nothing; the choice can only be made once.
- ES: No contestaste la pregunta del donante en el DPS, pero después decides que sí quieres ser donante. ¿Qué puedes hacer?
  - A. Registrarte en línea en el registro de Donate Life Texas en cualquier momento. **(correcta)**
  - B. Esperar a tu próxima renovación de licencia; no hay otra forma.
  - C. Mandar una carta a la oficina de impuestos de tu condado.
  - D. Nada; la decisión solo se puede tomar una vez.
- Explanation (stored for staff review, never sent to the browser): The DPS question is one way to join the registry. Texans can also register, update or remove their decision online at any time.

**M12-017** (chapter 12.2). Source: Office of the Governor, Texas Driving with Disability; curriculum 12.2

- EN: What is the main purpose of the Texas Driving with Disability Program?
  - A. To give drivers with disabilities lower registration fees.
  - B. To excuse drivers with disabilities from traffic laws.
  - C. To require a special road test for drivers with disabilities.
  - D. To let an officer know ahead of time that a driver or passenger has a condition that may affect communication. **(correct)**
- ES: ¿Cuál es el propósito principal del programa Texas Driving with Disability?
  - A. Darles cuotas de registro más bajas a los conductores con discapacidades.
  - B. Dispensar a los conductores con discapacidades de las leyes de tránsito.
  - C. Exigir un examen de manejo especial para conductores con discapacidades.
  - D. Que un oficial sepa con anticipación que un conductor o pasajero tiene una condición que puede afectar la comunicación. **(correcta)**
- Explanation (stored for staff review, never sent to the browser): The program gives officers context so a communication difference is not mistaken for defiance or impairment.

