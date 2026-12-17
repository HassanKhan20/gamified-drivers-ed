// Goodlane — TX Teen Driver Education curriculum (full authored content).
// Expanded for interactive loop-player delivery (see docs/superpowers/specs/2026-05-28-...).
// Schema: chapter.type = 'reading' | 'scenario' | 'checkpoint'
//   reading   -> body[], keyPoints[], quiz[], optional worked{}, optional miniScenario{}
//   scenario  -> scene{}, options[], correct, consequences{}, rule{}, quiz[], optional body[]
//   checkpoint-> exam[]
window.APEX_CURRICULUM = {
  "state": "TX",
  "audience": "teen",
  "totalHours": 40,
  "modules": [
    {
      "id": "M1",
      "num": 1,
      "title": "Driver Education & the Highway Transportation System",
      "blurb": "How driving fits into a system of laws, vehicles, and people — and what TX expects from you.",
      "chapters": [
        {
          "id": "1.1",
          "title": "Welcome — how this course works",
          "minutes": 30,
          "type": "reading",
          "body": [
            "Welcome to Goodlane's Texas teen driver education course. It is delivered through the Parent-Taught Driver Education (PTDE) program: you complete the classroom portion online, and an eligible parent, guardian, or designated adult teaches the in-car portion. Before any in-car lesson starts, that adult must be approved by the Texas Department of Licensing and Regulation (TDLR) as your parent-taught instructor. This first chapter explains how the course is organized, what the state requires, who is responsible for what, and how the highway transportation system you are joining fits together.",
            "The course is divided into 12 modules, and each module is a set of chapters. Readings explain a topic. Scenarios place you in a specific traffic situation, ask you to choose a response, and explain the outcome and the rule behind it. Checkpoints review what you have covered. Module One, called Traffic Laws by TDLR's Program of Organized Instruction, takes at least six hours. It covers driving as a privilege, your license, right-of-way, signs, signals and pavement markings, controlling traffic flow, alcohol and other drugs, and cooperating with other road users. You must finish and pass Module One before you can apply for a learner license.",
            "Texas sets a minimum amount of classroom instruction for teen driver education: under TDLR rules it is currently 24 hours. This course meets that minimum. Every chapter also has its own minimum time, which is based on how much instruction the chapter contains, and the chapter is not complete until you have spent that time and passed its knowledge check.",
            "There are two kinds of questions in this course, and they work differently. Knowledge checks are the questions inside each chapter. They are for learning: you see whether you were right, you read an explanation, and you need at least 70 percent to finish the chapter. Module tests are graded. At the end of every module the server gives you a secure test drawn from a question bank, and it never shows you the correct answers. The Module One test has 20 questions, and you pass with 70 percent or better. If you fail, you must review the module, which means reopening its chapters and passing their knowledge checks again, before you retest, and each retest uses questions you have not seen. Three failed attempts at the same test end the course, so treat every module test seriously. A final exam at the end of the course works the same way.",
            "Because this course is taken online, the state requires certain checks. The course timer runs only while you are actively working and pauses when you are idle. During the course you will be asked personal validation questions to confirm that you are the person taking it. TDLR also limits instruction to six hours per day, and no more than two of those hours may be behind-the-wheel instruction, so plan to spread the course over several days. Short breaks are part of good learning; take them between chapters.",
            "When you pass Module One, Goodlane issues the first part of your Texas Driver Education Certificate of Completion. It is issued electronically on TDLR's form DEE-964, the electronic version of the DE-964. You take that learner-license part to DPS when you apply for your learner license. When you finish the whole course and pass the final exam, Goodlane issues the second part, which carries the same certificate number and is needed for your provisional license. The certificate comes from the course provider, not from TDLR or DPS, and the name on it must match your legal name on your identification documents.",
            "Your required reference for this course is the official Texas Driver Handbook, published free by the Texas Department of Public Safety (DPS). The English edition is form DL-7, at dps.texas.gov/Internetforms/Forms/DL-7.pdf, and the Spanish edition is form DL-7S, at dps.texas.gov/Internetforms/Forms/DL-7S.pdf. Download it now and keep it open while you study, because many chapters point to it. The DPS knowledge test is built on this handbook. The handbook itself says it is a guide, not the official text of the law, and the Legislature changes traffic laws every two years. When this course describes a recent change that an older printing of the handbook does not show yet, the law controls.",
            "Classroom work is only part of the process. In the Parent-Taught program you must also complete 44 hours of in-car work: 7 hours of behind-the-wheel instruction and 7 hours of in-car observation with your parent-instructor, plus 30 hours of supervised practice driving, at least 10 of them at night. Any adult supervising practice driving must be at least 21 and have held a license for at least one year. You may not drive at all until you hold a learner license. Before the driving test you must also complete Impact Texas Teen Drivers (ITTD), a free DPS program of about two hours, within 90 days before the test.",
            "The roles are divided clearly. You complete the lessons, knowledge checks, and module tests yourself, and you take the in-car practice seriously. Your parent-instructor teaches the in-car lessons, keeps the driving log accurate, and decides when you are ready for harder conditions such as night, rain, or freeway driving. Parents should follow the matching parent guide for each module so the in-car lessons build on the classroom material.",
            "Driving takes place inside the highway transportation system, or HTS, which has three parts: people, vehicles, and roadways. People include drivers, passengers, pedestrians, cyclists, and the officials who make and enforce traffic laws. Vehicles range from bicycles and motorcycles to cars, buses, and 18-wheelers, each with a different size, weight, and stopping distance. Roadways include city streets, rural roads, and freeways, along with the signs, signals, and markings that control them. In Texas, the Legislature writes the traffic laws, DPS licenses drivers and gives the tests, the Texas Department of Motor Vehicles (TxDMV) handles vehicle titles and registration, TDLR regulates driver education, and local and state officers enforce the law.",
            "Most crashes happen when one part of the system fails — a distracted driver, a worn tire, a hidden curve — and the other parts cannot make up for it. The difference between a new and an experienced driver is not courage or reflexes; it is pattern recognition. An experienced driver has seen thousands of intersections and knows where trouble usually comes from, so they spot it early. A new driver has not built that library yet. That is why, according to the DPS handbook, young drivers make up about 6.5 percent of drivers but are involved in about 13 percent of fatal crashes, and why risk is highest in the first months of driving alone.",
            "Driving on public roads is a privilege, not a right. The state grants it on the condition that you know and follow the traffic laws, and it can suspend or take away that privilege when the conditions are broken. Knowing the law gives you the foundation to make informed, legal decisions quickly, before a situation forces one on you. This course gives you the knowledge; supervised practice turns it into skill. When a scenario asks for a decision, choose what you would really do on the road, and treat a missed question as a signal to review."
          ],
          "keyPoints": [
            "Module One (Traffic Laws) takes at least 6 hours and must be passed before you apply for a learner license",
            "Texas requires at least 24 hours of classroom instruction for teens; every chapter has a minimum time based on its content",
            "Knowledge checks are practice with feedback (70% to finish a chapter); module tests are secure, graded tests (70% to pass)",
            "Fail a module test and you review the module, then retest with new questions; 3 failed attempts at the same test end the course",
            "Instruction is limited to 6 hours a day, with no more than 2 hours behind the wheel; the timer counts active work only",
            "Goodlane issues the DEE-964 certificate electronically: the learner part after Module One, the license part after the whole course",
            "Your required reference is the DPS Texas Driver Handbook: DL-7 (English) or DL-7S (Spanish)",
            "Parent-Taught in-car work: 7 h instruction + 7 h observation + 30 h practice (10 at night) = 44 hours",
            "The highway transportation system has three parts: people, vehicles, and roadways"
          ],
          "quiz": [
            {
              "q": "What is the Texas minimum number of classroom hours for the teen driver education course?",
              "options": [
                "16",
                "24",
                "32",
                "40"
              ],
              "correct": 1,
              "why": "TDLR rules set a 24-hour classroom minimum for teen courses."
            },
            {
              "q": "In the Parent-Taught program, who teaches the in-car lessons?",
              "options": [
                "A DPS examiner",
                "A driving school instructor",
                "An eligible parent or guardian approved by TDLR",
                "Any licensed friend age 18 or older"
              ],
              "correct": 2,
              "why": "In PTDE, an eligible parent, guardian, or designated adult who has been approved by TDLR serves as the instructor for the in-car portion."
            },
            {
              "q": "Behind-the-wheel practice hours with a licensed adult are…",
              "options": [
                "Optional",
                "Required only if your parent insists",
                "Required in addition to the classroom hours",
                "A substitute for the classroom hours"
              ],
              "correct": 2,
              "why": "The Parent-Taught program requires 44 hours of in-car work (7 instruction, 7 observation, and 30 practice with 10 at night) on top of the classroom course. They are separate requirements."
            },
            {
              "q": "Of the 30 hours of supervised practice driving, how many must be at night?",
              "options": [
                "0",
                "5",
                "10",
                "All 30"
              ],
              "correct": 2,
              "why": "At least 10 of the 30 practice hours must be at night, because night driving is a distinct, higher-risk skill."
            },
            {
              "q": "Why does the course timer count only active work?",
              "options": [
                "To finish the course faster than the law allows",
                "Because idle time is not instruction, and online courses must measure actual participation",
                "To skip the TDLR hour requirement",
                "Because slide timers are illegal in Texas"
              ],
              "correct": 1,
              "why": "Online driver education must record real participation. Pausing the timer when you are idle keeps the recorded time accurate."
            },
            {
              "q": "The single metric that matters most once you're driving alone is:",
              "options": [
                "How fast you finished the course",
                "Whether you passed the written test on the first try",
                "Whether you're actually a safer driver than a teen who didn't absorb the material",
                "How many slides you clicked through"
              ],
              "correct": 2,
              "why": "Passing tests is required, but safe driving skill is what protects you on the road."
            },
            {
              "q": "Crashes are a leading cause of death for American teenagers. The most dangerous period for a new driver is:",
              "options": [
                "The day of the road test",
                "The first 6–12 months of driving alone",
                "After 5 years of experience",
                "Only when driving at night"
              ],
              "correct": 1,
              "why": "The first several months solo are highest-risk because pattern recognition hasn't been built yet — which is exactly what the course and the in-car hours start to develop."
            },
            {
              "q": "The Texas Driver Education Certificate of Completion (DEE-964) is:",
              "options": [
                "Available to download before you start the course",
                "Issued electronically by the course provider in two parts: after Module One and after the whole course",
                "Issued by DPS when you pass the vision test",
                "Valid in any state automatically"
              ],
              "correct": 1,
              "why": "The course provider issues the certificate electronically. The learner-license part comes after you pass Module One, and the driver-license part, with the same certificate number, comes after you finish the whole course."
            },
            {
              "q": "What score do you need to pass a module test?",
              "options": [
                "50 percent",
                "60 percent",
                "70 percent",
                "100 percent"
              ],
              "correct": 2,
              "why": "TDLR's standard for mastery is 70 percent or better, for module tests and the final exam alike."
            },
            {
              "q": "You fail the Module One test. What happens next?",
              "options": [
                "You can retake the exact same test immediately",
                "You review the module, pass its knowledge checks again, and then retest with questions you haven't seen",
                "The course is over",
                "Your parent can mark the test as passed"
              ],
              "correct": 1,
              "why": "A failed module test sends you back to review the module. Each retest draws new questions. Only a third failed attempt at the same test ends the course."
            },
            {
              "q": "How many failed attempts at the same module test end the course?",
              "options": [
                "One",
                "Two",
                "Three",
                "There is no limit"
              ],
              "correct": 2,
              "why": "Under the state's rules for online courses, three failed attempts at the same test mean the course is failed."
            },
            {
              "q": "What is the difference between a knowledge check and a module test?",
              "options": [
                "There is no difference",
                "Knowledge checks are practice with feedback; module tests are secure, graded, and never show the answers",
                "Knowledge checks are graded; module tests are optional",
                "Module tests are taken at DPS"
              ],
              "correct": 1,
              "why": "Knowledge checks inside each chapter help you learn and show explanations. Module tests come from the server's question bank and are the graded measure of mastery."
            },
            {
              "q": "Which document is the required reference for this course?",
              "options": [
                "The Texas Driver Handbook (DL-7, or DL-7S in Spanish) from DPS",
                "Your vehicle's owner's manual",
                "A commercial driver's license manual",
                "Any driving website"
              ],
              "correct": 0,
              "why": "The DPS Texas Driver Handbook is free, is the basis of the DPS knowledge test, and comes in English (DL-7) and Spanish (DL-7S)."
            },
            {
              "q": "TDLR limits driver education instruction to how many hours per day?",
              "options": [
                "2 hours",
                "4 hours",
                "6 hours",
                "No limit"
              ],
              "correct": 2,
              "why": "TDLR limits instruction to six hours per day, including no more than two hours of behind-the-wheel instruction."
            },
            {
              "q": "What are the three parts of the highway transportation system?",
              "options": [
                "Cars, trucks, and buses",
                "People, vehicles, and roadways",
                "Police, courts, and DPS",
                "Signs, signals, and markings"
              ],
              "correct": 1,
              "why": "The HTS is made of people, vehicles, and roadways. A crash usually happens when one part fails and the others can't make up for it."
            }
          ],
          "worked": {
            "setup": "Maria is 15 and just started the course. She wants to know the fastest legal route to driving her younger brother to school. She has finished Module One and figures she's almost there. Walk through what Texas actually requires before she can do that.",
            "walkthrough": "First, passing Module One only qualifies her to apply for a learner license, and she still has to pass the vision test and, if it wasn't given in the course, the knowledge test at DPS. A learner license does not let her drive alone: an adult who is at least 21 and has held a license for at least a year must sit beside her. To drive alone she needs a provisional license, and that requires finishing the full classroom course, completing the 44 hours of in-car work (including 30 hours of practice, 10 at night), holding the learner license for at least 6 months, being at least 16, completing Impact Texas Teen Drivers within 90 days before the road test, and passing the road test. Once licensed, she can drive her brother, because family members don't count toward the passenger limit. But until she turns 18 she can't drive between midnight and 5 a.m. (except for work, a school activity, or a medical emergency), and she can't use a phone while driving, even hands-free. Bottom line: Module One is the start of the process. The realistic timeline is most of a year, and most of that time is supervised driving, not the course."
          },
          "miniScenario": {
            "prompt": "You're moving quickly through the reading because you already 'kind of know this stuff.' A knowledge-check question asks how long you must hold a learner license before the road test. You guess 3 months and get it wrong. What's the smart response?",
            "options": [
              "Brush it off — it's a detail you can look up later.",
              "Note that the answer is 6 months, and slow down a little, since you just learned you don't know this as well as you thought.",
              "Get annoyed and click through faster to make up the lost time."
            ],
            "correct": 1,
            "feedback": {
              "0": {
                "good": false,
                "body": "The number is easy to look up, but the bigger signal — that you were confident and wrong — is the thing to pay attention to. Overconfidence is a costly trait in a new driver, and the module test won't show you the answer."
              },
              "1": {
                "good": true,
                "body": "Right. The fact itself is easy to fix; the lesson is that 'I kind of know this' was wrong once, so it may be wrong again. Slowing down where you feel sure of yourself is how you find the gaps before the module test, and before the road does."
              },
              "2": {
                "good": false,
                "body": "Speeding up after a miss is backward. You just got evidence that you're going too fast to absorb the material. The better move is to slow down."
              }
            }
          }
        },
        {
          "id": "1.2",
          "title": "The Texas licensing path",
          "minutes": 31,
          "type": "reading",
          "body": [
            "Texas doesn't flip a switch from 'no license' to 'full license.' It uses a Graduated Driver License (GDL) program for everyone under 18, which phases in driving privileges and keeps brand-new drivers out of the highest-risk situations until they have more experience. The DPS handbook explains why: teenagers and young adults have the highest crash rates of all drivers, and the GDL program has contributed to a decrease in fatal crashes. Every restriction you're about to read exists because removing it too early gets teens hurt.",
            "Phase One is the learner license, also called an instruction permit. You can apply at 15 once you have finished the classroom portion the state requires for it, which in this course is Module One, and you have the learner-license part of your driver education certificate. At the DPS driver license office you pass a vision test and the Class C knowledge test, unless the knowledge test was given as part of your course. You need 70 percent to pass a knowledge test. The learner license costs $16, says 'Learner License' on the front, and expires on your 18th birthday.",
            "Applying takes paperwork, so gather it early. You will need a completed driver license application; proof of identity, Social Security number, Texas residency, and U.S. citizenship or lawful presence; proof that your family's vehicles are registered and insured (or a statement that you don't own a vehicle); your driver education certificate; and a Verification of Enrollment and Attendance (VOE) form signed by your school, or a diploma or GED. The VOE is only good for 30 days during the school year, or 90 days in summer. In the Parent-Taught program, bring the receipt for your parent's instructor designation, and your parent-instructor must come with you. Because you are under 18, a parent or guardian signs your application under oath.",
            "The learner license is a learning license, not a freedom license. Whenever you drive, a licensed driver who is at least 21 years old and has at least one year of driving experience must sit in the seat beside you. That person cannot be intoxicated, asleep, or doing anything that keeps them from watching and responding to your driving. No solo trips, and no friends in the car instead of a supervising adult. The learner license's whole job is to give you supervised practice.",
            "While you hold the learner license, two clocks run at once. You must hold it for at least six months before you can get a provisional license, and if your license is suspended during that time, the six months are extended by the length of the suspension. During those months you also complete the in-car work: 7 hours of behind-the-wheel instruction, 7 hours of in-car observation, and 30 hours of supervised practice driving, at least 10 of them at night, which is 44 hours in all. Many teens finish the classroom work quickly and then wait because they started the six-month clock or the driving log too late. Start both the day you get the learner license.",
            "Phase Two is the provisional license, the one most people mean when they say a teen 'got their license.' To get it you must be at least 16, have held a learner (or hardship) license for at least six months, have finished the full driver education course, classroom and in-car, and have completed Impact Texas Teen Drivers (ITTD), a free DPS program of about two hours, within 90 days before your driving test. Then you pass the driving test, at a DPS office or an approved third-party testing school. The license is marked 'PROVISIONAL' and expires on your 18th birthday. If you fail the knowledge or driving test, your application stays open for 90 days; after 90 days or three failed tests you must reapply and pay again.",
            "A provisional license lets you drive alone, but Texas Transportation Code §545.424 keeps three restrictions in place until you turn 18. First, you may not drive between midnight and 5:00 a.m. unless you need to drive for work, to attend or take part in a school-related activity, or because of a medical emergency. Late-night hours are the deadliest for teen drivers because of fatigue, darkness, and the kinds of trips that happen after midnight. Second, you may not carry more than one passenger under 21 who is not a family member. A teen driver's crash risk rises with each additional teen passenger, so the car full of friends is exactly the situation the law delays. The curfew and passenger rules do not apply while a licensed adult 21 or older sits beside you, the same way a learner is supervised.",
            "The third restriction is a total ban on using a wireless communication device while driving, which means no texting, no scrolling, and no calls, even hands-free, except in an emergency. It applies to every driver under 18, including learner license holders, and the license itself carries a restriction code that says so. Statewide, reading, writing, or sending electronic messages while driving is banned for every driver of any age under §545.4251. The phone goes away before the car moves.",
            "When you turn 18, your provisional license expires and you can renew to a regular Class C license. The curfew, passenger, and under-18 phone rules end; the texting ban never does. Until you turn 21, your license is printed in a vertical format and marked 'UNDER 21,' which matters because Texas has zero tolerance for alcohol for anyone under 21. Turning 18 doesn't make you a veteran driver. It only means the state no longer adds the extra limits.",
            "These rules are enforced. A police officer may not stop you only to check whether you are breaking the under-18 restrictions, but if you are stopped for anything else, a curfew, passenger, or phone violation can be added. A minor with two or more traffic convictions in a 12-month period can have the license suspended after a hearing. Tickets also go on your driving record and raise the insurance your family pays. Treat the restrictions as the price of the privilege, because that is exactly what they are."
          ],
          "keyPoints": [
            "Learner license at 15, after Module One, the vision test, and the knowledge test (70% to pass); expires on your 18th birthday",
            "A licensed driver 21+ with at least 1 year of experience must sit beside a learner",
            "Bring the VOE (valid 30 days, or 90 in summer), ID documents, your certificate, and in PTDE the parent's designation receipt; the parent-instructor comes along",
            "Hold the learner license 6+ months and complete 44 in-car hours: 7 instruction, 7 observation, 30 practice (10 at night)",
            "Provisional license at 16+; complete Impact Texas Teen Drivers (ITTD) within 90 days before the driving test",
            "Until 18: no driving midnight–5 a.m. (work, school activity, or medical emergency exceptions) and no more than 1 non-family passenger under 21",
            "Under 18: no wireless device use while driving, hands-free included (§545.424); the texting ban (§545.4251) applies to everyone",
            "Two or more traffic convictions in 12 months can cost a minor the license"
          ],
          "quiz": [
            {
              "q": "The minimum age to apply for a Texas learner license is:",
              "options": [
                "14",
                "15",
                "16",
                "17"
              ],
              "correct": 1,
              "why": "Texas allows learner license applications at age 15, after the required classroom portion of driver education (Module One in this course)."
            },
            {
              "q": "While holding a learner license in Texas, you must:",
              "options": [
                "Drive only on weekends",
                "Have a licensed adult 21+ in the seat beside you",
                "Stay under 30 mph",
                "Carry no passengers at all"
              ],
              "correct": 1,
              "why": "A learner must be accompanied by a licensed driver at least 21 years old with at least one year of experience, sitting beside the driver."
            },
            {
              "q": "Before moving from a learner license to a provisional license, you must hold the learner license for at least:",
              "options": [
                "1 month",
                "3 months",
                "6 months",
                "12 months"
              ],
              "correct": 2,
              "why": "Texas requires at least six months in Phase One. A suspension during that time extends the six months."
            },
            {
              "q": "With a provisional license and no adult in the car, you may NOT drive between:",
              "options": [
                "10 p.m.–6 a.m.",
                "11 p.m.–5 a.m.",
                "12 a.m.–5 a.m.",
                "Whatever your parents say"
              ],
              "correct": 2,
              "why": "Drivers under 18 may not drive from midnight to 5 a.m. unless it is necessary for work, a school-related activity, or a medical emergency."
            },
            {
              "q": "A teen with a provisional license can carry how many non-family passengers under 21?",
              "options": [
                "Zero",
                "One",
                "Two",
                "No limit"
              ],
              "correct": 1,
              "why": "Until age 18, a driver may carry no more than one passenger under 21 who is not a family member. Crash risk rises with each additional teen passenger."
            },
            {
              "q": "For a Texas driver under 18, using a wireless device while driving is:",
              "options": [
                "Allowed hands-free",
                "Allowed for navigation only",
                "Completely prohibited, even hands-free, except in an emergency",
                "Allowed at red lights"
              ],
              "correct": 2,
              "why": "Under §545.424, drivers under 18 may not use a wireless communication device while driving, including hands-free, except in an emergency."
            },
            {
              "q": "A Texas learner license expires:",
              "options": [
                "After one year",
                "After six months",
                "On your 18th birthday",
                "When you pass the driving test, no matter your age"
              ],
              "correct": 2,
              "why": "Learner and provisional licenses for drivers under 18 expire on the license holder's 18th birthday."
            },
            {
              "q": "How long are the provisional curfew and passenger restrictions in effect?",
              "options": [
                "The first 30 days",
                "The first 6 months",
                "Until you turn 18",
                "Until you turn 21"
              ],
              "correct": 2,
              "why": "Under §545.424 these limits apply to drivers under 18. They end when you turn 18; the statewide texting ban never ends."
            },
            {
              "q": "The Verification of Enrollment and Attendance (VOE) form is valid for how long during the school year?",
              "options": [
                "7 days",
                "30 days",
                "6 months",
                "Until you graduate"
              ],
              "correct": 1,
              "why": "A VOE may not be dated more than 30 days before you apply during the school year, or 90 days during summer."
            },
            {
              "q": "When must you complete Impact Texas Teen Drivers (ITTD)?",
              "options": [
                "Before you start driver education",
                "Within 90 days before your driving test",
                "After you get your provisional license",
                "Only if you fail the driving test"
              ],
              "correct": 1,
              "why": "DPS requires ITTD, a free two-hour program, within 90 days before the driving test."
            },
            {
              "q": "What score do you need to pass a DPS knowledge test?",
              "options": [
                "50%",
                "60%",
                "70%",
                "90%"
              ],
              "correct": 2,
              "why": "DPS requires a score of 70 percent or better on any knowledge test."
            },
            {
              "q": "A driver under 18 with two or more traffic convictions in a 12-month period:",
              "options": [
                "Gets an automatic warning letter only",
                "Can have the license suspended by DPS after a hearing",
                "Is exempt because they are a minor",
                "Must retake driver education from the start"
              ],
              "correct": 1,
              "why": "DPS may suspend the license of a driver under 18 who has two or more separate traffic convictions within 12 months, after a hearing."
            },
            {
              "q": "In the Parent-Taught program, who must go with you when you apply for your learner license?",
              "options": [
                "Your driving-test examiner",
                "Your parent-instructor of record",
                "A friend who already has a license",
                "No one"
              ],
              "correct": 1,
              "why": "TDLR's instructions say the parent-instructor on record must accompany the student to the driver license office, with the receipt for the instructor designation."
            }
          ],
          "worked": {
            "setup": "Jordan turned 16 last week, holds a provisional license, and wants to drive two teammates plus his 14-year-old sister to a Friday football game in Dallas, leaving the house at 7 p.m. and heading home around 11:30 p.m. Sort out which parts of this plan are legal.",
            "walkthrough": "Start with passengers. Until he turns 18, Jordan can carry only one passenger under 21 who isn't a family member. His sister is family, so she doesn't count against the limit, but two teammates are two non-family minors, which is one too many. To stay legal he can bring his sister plus one teammate. Next, timing: the curfew runs from midnight to 5 a.m., so a 7 p.m. departure and an 11:30 p.m. return are both outside it. Leaving margin matters, because overtime or a traffic jam that pushes him past midnight would put him in violation, and a football game isn't one of the exceptions unless it is his own school activity. Finally, the phone stays away the entire trip, including navigation he might be tempted to adjust, because drivers under 18 can't use a wireless device at all while driving. Legal version: sister plus one teammate, home well before midnight, phone away."
          },
          "miniScenario": {
            "prompt": "You've had your provisional license for two months. A friend asks you to pick up three people for a 1 a.m. ride home from a party because their other ride fell through. What do you do?",
            "options": [
              "Do it — it's a safety favor and nobody's going to check at 1 a.m.",
              "Decline the drive and help find a legal ride (a parent, a rideshare, an adult), because it breaks both the curfew and the passenger rule.",
              "Drive but only take one person so the passenger rule is satisfied."
            ],
            "correct": 1,
            "feedback": {
              "0": {
                "good": false,
                "body": "Two laws broken at once: it's after midnight (curfew) and that's three non-family passengers under 21 (passenger limit). 'Nobody will check' is a bet on luck, and a single crash or stop turns a favor into citations, a possible suspension, and a crash you weren't experienced enough to avoid at the deadliest hour for teen drivers."
              },
              "1": {
                "good": true,
                "body": "Correct. The genuinely helpful move is finding a legal ride — an adult, a rideshare, a parent. You can be a good friend without breaking the curfew, going over the passenger limit, and driving the highest-risk group at the highest-risk hour two months into solo driving."
              },
              "2": {
                "good": false,
                "body": "Cutting it to one passenger fixes the passenger rule, but it's still after midnight, so the curfew violation stands. And 1 a.m. is the deadliest window for teen drivers regardless of headcount. This is a 'find another ride' situation, not a 'trim the plan' one."
              }
            }
          }
        },
        {
          "id": "1.3",
          "title": "The Pedestrian Pop-Up",
          "minutes": 25,
          "type": "scenario",
          "scene": {
            "tag": "SCENARIO 01",
            "meta": [
              "35 mph",
              "Dusk"
            ],
            "description": "You're approaching a green light. A delivery van is parked on the right and your view of the sidewalk past it is blocked. What's your move?"
          },
          "options": [
            {
              "letter": "A",
              "text": "Maintain speed — the light is green and I have right of way."
            },
            {
              "letter": "B",
              "text": "Cover the brake, ease off the gas, and scan past the van."
            },
            {
              "letter": "C",
              "text": "Speed up to clear the intersection faster."
            }
          ],
          "correct": "B",
          "consequences": {
            "A": {
              "good": false,
              "title": "Bad call. A pedestrian steps out from behind the van.",
              "body": "You hadn't reduced speed and your sight line was blocked. At 35 mph on dry pavement your total stopping distance is about 135 ft. You don't have it. This is a common pattern in urban pedestrian crashes."
            },
            "B": {
              "good": true,
              "title": "Right call. You're already slowing as the pedestrian appears.",
              "body": "By covering the brake before you needed it, your reaction time effectively dropped from 1.5 seconds to 0.3. You stop with room to spare. The van wasn't the problem — your sight line was."
            },
            "C": {
              "good": false,
              "title": "Worse call. Speeding up reduces your reaction window.",
              "body": "Higher speed means more energy on impact AND less time to scan. Even with the green light, the legal right of way doesn't outrun physics."
            }
          },
          "rule": {
            "tag": "SMITH SYSTEM #2",
            "title": "Get the big picture.",
            "body": "Anything that blocks your view — a parked van, a hedge, an SUV in the lane next to you — could be hiding a hazard. When you can't see, you must <strong>act as if there's something to see</strong>. Cover the brake. Reduce speed. Scan for movement at edges (between vehicles, next to curbs).",
            "stat": {
              "num": "1.5 SEC",
              "body": "is a typical reaction time before your foot reaches the brake. Covering the brake shortens it; scanning the edges gives you a head start."
            }
          },
          "quiz": [
            {
              "q": "When a parked van blocks your view of the sidewalk, the safest move is to…",
              "options": [
                "Honk so anyone behind it knows you're coming.",
                "Maintain speed since you have right of way.",
                "Cover the brake, reduce speed, and scan for movement at edges.",
                "Swerve into the next lane to get past."
              ],
              "correct": 2,
              "why": "Covering the brake cuts your reaction time dramatically. Reducing speed gives you stopping distance. Scanning edges (curbs, gaps between cars) is exactly where pedestrians appear from."
            },
            {
              "q": "True or false: A green light gives you legal right of way over pedestrians.",
              "options": [
                "True — pedestrians must yield to a green light.",
                "False — pedestrians legally in a crosswalk always have right of way."
              ],
              "correct": 1,
              "why": "A pedestrian already in a crosswalk has right of way regardless of the signal. The law and physics both say protect them."
            },
            {
              "q": "Which best describes the Smith System rule 'Get the big picture'?",
              "options": [
                "Always look 12–15 seconds ahead and scan the full scene, including blocked sight lines.",
                "Use your peripheral vision only when changing lanes.",
                "Focus on the car directly in front of you.",
                "Check your speedometer every 10 seconds."
              ],
              "correct": 0,
              "why": "Look far ahead, scan side to side, and treat anything that blocks your view as a potential hazard until proven otherwise."
            },
            {
              "q": "'Covering the brake' means:",
              "options": [
                "Pressing the brake lightly the whole time",
                "Resting your foot over the brake pedal, ready to press, without applying it",
                "Pumping the brake repeatedly",
                "Putting the car in a lower gear"
              ],
              "correct": 1,
              "why": "Covering the brake is hovering your foot over the pedal so you can apply it instantly — it removes the travel time, not the braking itself."
            },
            {
              "q": "At roughly 35 mph, your car covers about how much distance every second?",
              "options": [
                "About 25 feet",
                "About 51 feet",
                "About 90 feet",
                "About 120 feet"
              ],
              "correct": 1,
              "why": "35 mph is about 51 feet per second, which is why shaving even one second off reaction time buys you roughly 50 feet of room."
            },
            {
              "q": "The core reasoning behind 'act as if there's something to see' is:",
              "options": [
                "Pedestrians are legally required to wait for you",
                "Not being able to see a hazard isn't proof there isn't one, so you buy margin in advance",
                "Honking removes the need to slow down",
                "Green lights make intersections safe"
              ],
              "correct": 1,
              "why": "A blocked sight line hides risk; you can't confirm it's empty, so you reduce speed and cover the brake before the hazard appears instead of after."
            },
            {
              "q": "A pedestrian starts across the crosswalk on a WALK signal, and your light turns green before they reach the other side. You must:",
              "options": [
                "Go, because your light is green",
                "Honk so they hurry",
                "Let the pedestrian finish crossing before you proceed",
                "Go around them on the side they already passed"
              ],
              "correct": 2,
              "why": "If the light changes after a pedestrian has entered the crosswalk, you still give the pedestrian the right-of-way until they finish crossing."
            },
            {
              "q": "At an intersection with no traffic signal, a pedestrian is crossing in the crosswalk. You must:",
              "options": [
                "Yield to the pedestrian",
                "Proceed if you were there first",
                "Yield only if the pedestrian is a child",
                "Flash your lights and continue"
              ],
              "correct": 0,
              "why": "At an uncontrolled intersection, drivers must give pedestrians in the crosswalk the right-of-way."
            },
            {
              "q": "A person with a white cane is about to cross in front of you. What does Texas law require?",
              "options": [
                "Nothing special",
                "Take the necessary precautions, including a full stop if needed, to avoid injuring them",
                "Honk twice to let them know you are there",
                "Drive around them quickly"
              ],
              "correct": 1,
              "why": "A white cane or assistance animal signals that the person may be blind or partially blind. Drivers must take necessary precautions and stop fully if that is what it takes."
            },
            {
              "q": "On a four-lane road, the car in the lane beside you suddenly stops at a crosswalk for no reason you can see. What should you assume?",
              "options": [
                "The other driver is lost",
                "A pedestrian may be crossing in front of it, so you should stop too",
                "It is safe to pass it quickly",
                "The other driver wants you to go first"
              ],
              "correct": 1,
              "why": "A stopped car can hide a pedestrian. Passing it at a crosswalk is a classic way to hit someone you never saw."
            },
            {
              "q": "A pedestrian crossing in the middle of a block, outside any crosswalk:",
              "options": [
                "Has the right-of-way over all vehicles",
                "Must yield to vehicles, but drivers must still use due care to avoid hitting them",
                "Can be ignored by drivers",
                "Must be reported to police"
              ],
              "correct": 1,
              "why": "Pedestrians outside a crosswalk must yield, but every driver still has a duty to avoid hitting a person. Right-of-way never permits a crash."
            },
            {
              "q": "Where are pedestrians most likely to appear suddenly?",
              "options": [
                "On empty freeways",
                "Between parked cars, near buses, and around schools and parks",
                "Only at marked crosswalks",
                "Only during the day"
              ],
              "correct": 1,
              "why": "Parked cars, stopped buses, and places where children gather are the edges where pedestrians step out without warning."
            }
          ],
          "body": [
            "This scenario is about a specific, deadly trap: the blocked sight line. A parked van, a hedge, a big SUV stopped in the next lane — anything that hides part of the scene from you. The instinct of a new driver is to treat 'I can't see anything there' as 'there's nothing there.' Those are not the same sentence. The first one is about your eyes; the second one is a guess about reality, and it's the guess that gets people hurt.",
            "The professional habit is the opposite: when something blocks your view, you act as if there is something behind it until you can prove otherwise. That doesn't mean panic-braking at every parked car. It means buying yourself margin in advance — easing off the gas, covering the brake (foot hovering over it, not pressing), and actively scanning the edges where a hazard would emerge: the gap between vehicles, the curb line, the space a kid would step out from. A green light does not change any of this. Right-of-way is a legal idea, and a pedestrian already in a crosswalk has it over you regardless of your signal — but physics doesn't read the law, and a stop you can't make in time is just a crash with paperwork.",
            "Why cover the brake matters comes down to numbers. Normal reaction time from 'see hazard' to 'foot on brake' is roughly 1.5 seconds; with your foot already hovering, you cut the travel time to a fraction of that. At 35 mph you're moving about 51 feet every second, so shaving even one second off your reaction is roughly 50 feet of stopping room you didn't have before — frequently the difference between a hard stop and a hospital. The whole scenario below turns on whether you bought that margin before the pedestrian appeared, not after.",
            "The law backs up the habit. Under the Texas Transportation Code and the DPS handbook, you must yield to a pedestrian in a crosswalk at an intersection with no signal, to a pedestrian crossing with a WALK signal, and, where there is no pedestrian signal, to a pedestrian crossing on your green light. If the light changes after a pedestrian has started across, you still let them finish. A pedestrian who crosses outside a crosswalk must yield to vehicles, but you still have a duty to use due care to avoid hitting anyone, so 'they were jaywalking' is never a defense for not looking.",
            "Some pedestrians need extra room. A person carrying a white cane or guided by an assistance animal may be blind or partially blind, and Texas law requires you to take the necessary precautions, including coming to a full stop, to avoid injuring them. Watch for children near schools, parks, and ice-cream trucks, and for people stepping out between parked cars, getting off buses, and crossing at mid-block. At night, pedestrians in dark clothing are hard to see until you are close, so slow down where people are likely to be walking. On a multi-lane road, if the car in the next lane stops for no clear reason, assume a pedestrian is crossing in front of it and stop too."
          ]
        },
        {
          "id": "1.4",
          "title": "The Late Yellow",
          "minutes": 25,
          "type": "scenario",
          "scene": {
            "tag": "SCENARIO 02",
            "meta": [
              "40 mph",
              "Day"
            ],
            "description": "You're about 200 feet from the stop bar. The light turns yellow. You're going 40 mph. Stop or go?"
          },
          "options": [
            {
              "letter": "A",
              "text": "Floor it — you can clear the intersection in time."
            },
            {
              "letter": "B",
              "text": "Brake firmly. At 40 mph with about 200 feet of room, you can stop on dry pavement."
            },
            {
              "letter": "C",
              "text": "Maintain speed and hope the light stays yellow long enough."
            }
          ],
          "correct": "B",
          "consequences": {
            "A": {
              "good": false,
              "title": "Light goes red as you enter the intersection.",
              "body": "A car starting from the cross street T-bones your front-right quarter. Yellow lights last only about 3 to 6 seconds. The \"I can make it\" bet doesn't have to lose often to be a bad bet — and the loss is enormous when it does."
            },
            "B": {
              "good": true,
              "title": "Clean stop, behind the line.",
              "body": "At 40 mph (about 59 ft per second), a normal 1.5-second reaction covers about 88 ft before your foot reaches the brake, and braking on dry pavement takes about 77 ft more — roughly 165 ft in all. With about 200 ft of room, you stop behind the line with a little to spare."
            },
            "C": {
              "good": false,
              "title": "You enter on red.",
              "body": "Indecision is the worst answer. You either commit to stopping or commit to going — never \"see what happens.\" Texas law treats entering on red as a moving violation regardless of how late the yellow turned."
            }
          },
          "rule": {
            "tag": "TX TRAFFIC CODE §544.007 · DPS DL-7",
            "title": "Yellow means stop, when safe.",
            "body": "Under §544.007, a steady yellow light warns that the green is ending and a red is about to show. The Texas Driver Handbook (DL-7) tells you to stop before the intersection if you can do so safely, and to go through only when stopping would be unsafe (e.g., car right on your bumper). The \"I can make it\" instinct is often wrong, and red-light running is a major cause of deadly side-impact crashes at intersections.",
            "stat": {
              "num": "3–6 SEC",
              "body": "is the usual length of a yellow light, set by the approach speed. At 40 mph you cover about 59 feet every second, so a 3-second yellow is gone in about 176 feet."
            }
          },
          "quiz": [
            {
              "q": "A steady yellow light means:",
              "options": [
                "Speed up to clear the intersection.",
                "Stop if you safely can.",
                "Slow to 10 mph and proceed.",
                "It's only advisory and has no legal meaning."
              ],
              "correct": 1,
              "why": "Texas Transportation Code §544.007 says a steady yellow warns that the red is coming. The Texas Driver Handbook (DL-7) tells you to stop if you can do so safely. It is NOT a 'go faster' signal."
            },
            {
              "q": "At 40 mph on dry pavement, your total stopping distance (reaction + braking) is approximately:",
              "options": [
                "85 feet",
                "165 feet",
                "250 feet",
                "330 feet"
              ],
              "correct": 1,
              "why": "At 40 mph you cover about 59 ft per second. A 1.5-second reaction is about 88 ft, and dry-pavement braking adds about 77 ft — roughly 165 ft total. On wet pavement the braking part gets much longer."
            },
            {
              "q": "If you can't stop safely when the light turns yellow, you should:",
              "options": [
                "Slam the brakes anyway.",
                "Speed up dangerously.",
                "Continue at the same speed and clear the intersection.",
                "Stop in the middle of the intersection."
              ],
              "correct": 2,
              "why": "If a safe stop isn't possible (e.g., a car on your bumper), the law and physics both say maintain speed and clear the intersection."
            },
            {
              "q": "How long does a yellow light usually last?",
              "options": [
                "About 1 second",
                "About 3 to 6 seconds, longer on faster roads",
                "About 10 seconds",
                "It stays yellow until the intersection is clear"
              ],
              "correct": 1,
              "why": "Yellow intervals are usually 3 to 6 seconds, set by the approach speed. That's not much time, which is why you decide early whether to stop."
            },
            {
              "q": "The single worst response to a yellow light is to:",
              "options": [
                "Stop early with room to spare",
                "Commit to clearing it when you can't safely stop",
                "Stay undecided and 'see what happens'",
                "Brake firmly when you have the distance"
              ],
              "correct": 2,
              "why": "Indecision is the worst answer. You either commit to stopping or commit to going — drifting along lets the light, not you, decide whether you run the red."
            },
            {
              "q": "The deadliest common crash type that results from running a late yellow is:",
              "options": [
                "A rear-end collision",
                "A T-bone (side-impact) from cross-traffic",
                "A rollover",
                "A sideswipe"
              ],
              "correct": 1,
              "why": "Entering on red means arriving when cross-traffic gets its green, causing a side-impact T-bone — one of the most lethal crash configurations."
            },
            {
              "q": "A flashing red light means:",
              "options": [
                "Slow down and proceed with caution",
                "Stop completely, then go when it is safe, as at a stop sign",
                "The signal is broken, so ignore it",
                "Speed up to clear the intersection"
              ],
              "correct": 1,
              "why": "A flashing red light is treated exactly like a stop sign: full stop, then proceed when it is safe."
            },
            {
              "q": "After stopping at a steady red light, when may you turn right in Texas?",
              "options": [
                "Never",
                "When it is safe and no sign prohibits it, after yielding to pedestrians and traffic",
                "Only if a police officer waves you on",
                "Only between 6 a.m. and 9 p.m."
              ],
              "correct": 1,
              "why": "Texas allows a right turn on red after a complete stop unless a sign prohibits it. You must yield to pedestrians and other traffic first."
            },
            {
              "q": "A flashing yellow left-turn arrow means:",
              "options": [
                "You have a protected turn; oncoming traffic is stopped",
                "You may turn left after yielding to oncoming traffic and pedestrians",
                "Left turns are prohibited",
                "Stop and wait for a green arrow"
              ],
              "correct": 1,
              "why": "A flashing yellow arrow allows a left turn, but oncoming traffic may have a green light, so you must yield."
            },
            {
              "q": "You reach an intersection where the traffic signal is completely dark because of a power outage. You should:",
              "options": [
                "Drive through at normal speed",
                "Treat it as an all-way stop",
                "Honk and proceed",
                "Wait until the power returns"
              ],
              "correct": 1,
              "why": "A dark signal is treated as an all-way stop: stop, then go in turn when it is safe."
            },
            {
              "q": "What is a 'stale green'?",
              "options": [
                "A green light that has been green for a while and may soon turn yellow",
                "A green light that is broken",
                "A green arrow for buses",
                "A light that turns green twice"
              ],
              "correct": 0,
              "why": "If the light was already green when you first saw it, it may change soon. Cover the brake and pick your 'point of no return' early."
            },
            {
              "q": "The 'point of no return' approach to a yellow light means:",
              "options": [
                "Never stop once you see a green light",
                "Pick a spot before the intersection: stop if the light changes before it, continue if you are past it",
                "Always brake hard when a light turns yellow",
                "Speed up as you approach every light"
              ],
              "correct": 1,
              "why": "Deciding in advance replaces a split-second guess with a simple rule, so you are never caught undecided."
            }
          ],
          "body": [
            "The yellow light is one of the most misread signals on the road, and the misreading is almost always the same: drivers treat yellow as 'hurry up' when the Texas Driver Handbook (DL-7) says 'stop, if you safely can.' Under Texas Transportation Code §544.007, a steady yellow is a warning that the green is ending and a red is coming — it is the signal to prepare to stop, not to floor it. The only time you continue through is when stopping would itself be unsafe, like when a car is right on your bumper and a hard stop would cause a rear-end crash.",
            "The trap is the 'I can make it' bet, and it's a worse bet than it feels. A yellow light usually lasts between 3 and 6 seconds, shorter on slower city streets and longer on faster roads. The instinct to accelerate through is built on a confident guess about your speed, the intersection's width, and exactly when the light will turn red — three estimates a teen driver hasn't made enough times to be good at. When the guess is wrong you don't just run a red light; you arrive in the intersection at the exact moment cross-traffic gets its green, which is how T-bone collisions — the deadliest common crash type — happen.",
            "The defense is to make the decision before the light forces it, and that means knowing your stopping distance as a number, not a vibe. At 40 mph on dry pavement, your total stopping distance is roughly 165 feet: about 88 feet covered while you react (around 1.5 seconds) plus about 77 feet of actual braking. So the honest question at a fresh yellow isn't 'can I make it?' — it's 'am I close enough that stopping is no longer safe?' If you have room to stop, you stop. If you're already so close that braking would be violent or get you rear-ended, you commit to clearing the intersection. What you never do is the third thing: drift along undecided and let the light decide for you.",
            "A few other signal rules connect to this one. A steady red light means stop before the crosswalk or stop line; after stopping, you may turn right, or turn left from a one-way street onto another one-way street, unless a sign prohibits it, and you must yield to pedestrians and other traffic. A flashing red light means stop completely, then go when it is safe, just like a stop sign. A flashing yellow light means slow down and proceed with caution. A flashing yellow arrow lets you turn left only after yielding to oncoming traffic and pedestrians. And if a signal is completely dark because of a power failure, treat the intersection as an all-way stop.",
            "Professional drivers handle yellow lights with a 'point of no return.' As you approach a green light that has been green for a while (a 'stale green'), pick a spot a little before the intersection. If the light turns yellow before you reach that spot, you stop. If you are already past it, you continue through at the same speed. Deciding in advance turns a split-second panic into a simple rule, and covering the brake as you approach a stale green shortens your reaction time even more."
          ]
        },
        {
          "id": "1.5",
          "title": "Module 1 checkpoint — part 1",
          "minutes": 9,
          "type": "checkpoint",
          "exam": [
            {
              "q": "Minimum classroom hours Texas requires for teens:",
              "options": [
                "16",
                "24",
                "32",
                "40"
              ],
              "correct": 1
            },
            {
              "q": "Earliest age to apply for a TX learner permit:",
              "options": [
                "14",
                "15",
                "16",
                "17"
              ],
              "correct": 1
            },
            {
              "q": "Provisional license curfew is:",
              "options": [
                "11pm–5am",
                "12am–5am",
                "1am–6am",
                "No curfew"
              ],
              "correct": 1
            },
            {
              "q": "A pedestrian lawfully in a crosswalk has the right-of-way over a driver with a green light:",
              "options": [
                "Always",
                "Only if the walk signal is on",
                "Never"
              ],
              "correct": 0
            },
            {
              "q": "A yellow light means:",
              "options": [
                "Speed up",
                "Stop if safe",
                "Slow to 10 mph"
              ],
              "correct": 1
            },
            {
              "q": "Provisional license: max non-family passengers under 21:",
              "options": [
                "0",
                "1",
                "2",
                "No limit"
              ],
              "correct": 1
            },
            {
              "q": "The Smith System rule \"Get the big picture\" tells you to:",
              "options": [
                "Look far ahead and scan the full scene",
                "Stare at the car ahead",
                "Use peripheral vision only"
              ],
              "correct": 0
            },
            {
              "q": "When a parked van blocks your view of the sidewalk you should:",
              "options": [
                "Maintain speed",
                "Cover the brake and scan",
                "Honk and proceed"
              ],
              "correct": 1
            },
            {
              "q": "A learner license holder must be accompanied by a licensed driver who is at least:",
              "options": [
                "18 years old",
                "21 years old with at least 1 year of driving experience",
                "25 years old",
                "Any age with a license"
              ],
              "correct": 1
            },
            {
              "q": "Drivers under 18 may use a phone while driving:",
              "options": [
                "Only hands-free",
                "Only at red lights",
                "Only in an emergency",
                "Whenever they want"
              ],
              "correct": 2
            },
            {
              "q": "A flashing red traffic light means:",
              "options": [
                "Proceed with caution",
                "Stop, then go when safe",
                "Signal is off; ignore it"
              ],
              "correct": 1
            },
            {
              "q": "The Texas Driver Handbook from DPS is form:",
              "options": [
                "DL-7 (DL-7S in Spanish)",
                "DE-964",
                "VOE",
                "SR-22"
              ],
              "correct": 0
            }
          ]
        },
        {
          "id": "1.6",
          "title": "Your license: classes, restrictions, and keeping the privilege",
          "minutes": 29,
          "type": "reading",
          "body": [
            "A Texas driver license is more than a card with your photo. It is the state's record that you have shown the knowledge and skill to drive a certain kind of vehicle, under certain conditions. Whenever you drive, you must carry it, and you must show it when asked by a peace officer, sheriff, constable, state trooper, judge, or justice of the peace, and to anyone involved in a crash with you. Driving without a license can bring a fine of up to $200, and much more if you cause a serious crash.",
            "Licenses come in classes, based on the size of the vehicle you are allowed to drive. Class C, the license almost every teen gets, covers ordinary cars, pickups, and SUVs: a single vehicle with a gross vehicle weight rating under 26,001 pounds, towing a trailer of no more than 10,000 pounds, plus three-wheeled autocycles. Class M is for motorcycles, and it requires a state-approved motorcycle operator training course. Class A and Class B cover heavy vehicles and combinations, such as a very large motor home, and people who drive trucks or buses for a living need a commercial driver license (CDL). A Class A, B, or C license does not let you ride a motorcycle.",
            "Besides the learner and provisional licenses you read about in the last chapter, Texas has a few special types. A hardship license can go to a teen 15 or older who proves a real need to drive, such as an unusual economic hardship for the family or an illness, disability, or death in the family, and who has completed driver education and passed the exams. An occupational license, also called an essential need license, can be granted by a court to someone whose license was suspended, so they can drive for essential purposes such as work. DPS also issues ID cards to people who don't drive. Anyone under 21 gets a card printed in a vertical format and marked 'UNDER 21.'",
            "A restriction is a condition printed on your license as a code. You must obey it every time you drive, because driving outside a restriction counts as driving in violation of your license. Common codes include A (you must wear corrective lenses), B (a licensed driver 21 or older must be in the front seat, the learner restriction), G (Transportation Code §545.424, the under-18 limits, applies until the date shown), and T (automatic transmission only). If your vision test shows you need glasses, code A goes on your license, and driving without them is a violation. Restrictions can be added or removed at a driver license office, sometimes after another test.",
            "An endorsement is the opposite of a restriction: it adds a privilege. Endorsements mostly appear on commercial licenses, where they allow special kinds of driving, such as H for hazardous materials, N for tank vehicles, P for passenger vehicles, S for school buses, and T for double or triple trailers. A new teen driver won't need one, but knowing the difference keeps you from mixing them up on a test: a restriction limits you, an endorsement expands what you may drive.",
            "Your card can also carry information that protects you. You can choose to be an organ donor, which puts a small heart and the word 'donor' on the front. You can register emergency contacts with DPS. Through Texas's Driving with Disability program, a person whose health condition may make it hard to communicate with a police officer, such as deafness or autism, can ask a doctor to complete DPS form DL-101 and add the 'Communication Impediment with a Peace Officer' code to the license. A matching TxDMV form, VTR-216, attaches the same alert to a vehicle's registration, so an officer sees it before walking up to the car during a traffic stop. Both choices are voluntary.",
            "Keeping your license current is your job. If you move, report your new address to DPS within 30 days, online or by mail. A replacement card costs $11. Learner and provisional licenses expire on your 18th birthday, and most adult licenses last eight years. If you don't get a renewal notice, you are still responsible for renewing on time.",
            "Because driving is a privilege, the state can take it back. A suspension withdraws your privilege for a set period. A revocation ends your license, and you must apply again once the revocation period ends. A cancellation withdraws a license you no longer qualify for: for example, if your parent withdraws consent before you turn 18, or if your driver education was never completed. A denial means DPS refuses to issue a license at all, for example because of unpaid child support or unpaid tickets. After most suspensions you must pay a reinstatement fee, usually $100, or $125 after an alcohol-related administrative suspension, and sometimes file an SR-22 insurance certificate.",
            "Some convictions suspend your license automatically. They include driving while intoxicated, failing to stop and render aid after a crash, racing on a public street, evading arrest, driving while your license is invalid, lending your license to someone, carrying more than one license, and displaying a fake or altered license. DPS can also suspend a license after a hearing for repeated violations: four or more traffic convictions in 12 months, or seven or more in 24 months, for any driver, and just two or more in 12 months for a driver under 18. For drivers under 21, alcohol offenses such as minor in possession or using a fake ID to buy alcohol bring their own automatic suspensions.",
            "Driving while your license is suspended, revoked, cancelled, or denied (DWLI) makes things much worse. A first offense is a Class C misdemeanor with a fine of up to $500. It becomes a Class B misdemeanor, with up to $2,000 and 180 days in jail, if you have a prior DWLI conviction, if you had no insurance, or if the suspension was for an intoxication offense. If you were uninsured and caused a crash that seriously injured or killed someone, it becomes a Class A misdemeanor. Finally, remember who signed your application: until you turn 18, the parent or guardian who signed can ask DPS in writing to cancel your license at any time."
          ],
          "keyPoints": [
            "Carry your license whenever you drive; show it to officers, judges, and anyone in a crash with you",
            "Class C covers ordinary vehicles under 26,001 lbs; Class M is for motorcycles; A, B, and CDL cover heavy and commercial vehicles",
            "Restrictions limit you (A = corrective lenses, B = licensed adult 21+ in front seat); endorsements add privileges",
            "Driving with Disability: form DL-101 adds a communication-impediment code to the license; VTR-216 adds it to the vehicle registration",
            "Report an address change within 30 days; learner and provisional licenses expire on your 18th birthday",
            "Suspension = set period; revocation = license ends; cancellation = no longer qualified; denial = license refused",
            "Under 18, two traffic convictions in 12 months can cost you the license; adults lose it at 4 in 12 or 7 in 24 months",
            "Driving while license invalid starts as a Class C misdemeanor (up to $500) and climbs quickly"
          ],
          "quiz": [
            {
              "q": "Which license class covers an ordinary car, pickup, or SUV?",
              "options": [
                "Class A",
                "Class B",
                "Class C",
                "Class M"
              ],
              "correct": 2,
              "why": "Class C covers single vehicles under 26,001 pounds gross vehicle weight rating, towing no more than 10,000 pounds. It is the license most teens get."
            },
            {
              "q": "Restriction code A on a Texas license means:",
              "options": [
                "Automatic transmission only",
                "The driver must wear corrective lenses",
                "Daytime driving only",
                "A licensed adult must be present"
              ],
              "correct": 1,
              "why": "Code A means you must wear glasses or contact lenses while driving."
            },
            {
              "q": "What is the difference between a restriction and an endorsement?",
              "options": [
                "They mean the same thing",
                "A restriction limits what you may do; an endorsement adds a privilege",
                "An endorsement is a penalty",
                "Restrictions only apply to commercial drivers"
              ],
              "correct": 1,
              "why": "Restrictions are conditions you must follow. Endorsements, such as a school bus or tank endorsement on a CDL, allow extra kinds of driving."
            },
            {
              "q": "To whom must you show your driver license when asked?",
              "options": [
                "Only a DPS examiner",
                "A peace officer, a judge, and anyone involved in a crash with you",
                "Any passenger in your car",
                "Only your insurance company"
              ],
              "correct": 1,
              "why": "The DPS handbook lists peace officers, sheriffs, constables, state troopers, judges, justices of the peace, and anyone involved in a crash with you."
            },
            {
              "q": "You move to a new address. How soon must you report it to DPS?",
              "options": [
                "Within 7 days",
                "Within 30 days",
                "Within 6 months",
                "Only when you renew"
              ],
              "correct": 1,
              "why": "A change of address must be reported to DPS within 30 days, online or by mail."
            },
            {
              "q": "What does a revocation do to a driver license?",
              "options": [
                "Pauses it for a set number of days",
                "Ends it, so you must apply again after the revocation period",
                "Adds a restriction code",
                "Changes it to a learner license"
              ],
              "correct": 1,
              "why": "A suspension is temporary. A revocation terminates the license, and you must reapply when the revocation period is over."
            },
            {
              "q": "Lending your driver license to a friend so they can use it is:",
              "options": [
                "Legal if they are family",
                "An offense that leads to automatic suspension of your license",
                "Allowed for one day",
                "Only a warning"
              ],
              "correct": 1,
              "why": "Lending a license, possessing more than one, or using an altered or fake license all bring a mandatory suspension."
            },
            {
              "q": "A driver under 18 can have the license suspended after a hearing for:",
              "options": [
                "One parking ticket",
                "Two or more traffic convictions within 12 months",
                "Failing a school class",
                "Driving at night with a parent"
              ],
              "correct": 1,
              "why": "DPS may suspend a minor's license for two or more separate traffic convictions in a 12-month period."
            },
            {
              "q": "For an adult driver, DPS may suspend the license for:",
              "options": [
                "Two convictions in 5 years",
                "Four or more traffic convictions in 12 months, or seven or more in 24 months",
                "Any single speeding ticket",
                "Not washing the car"
              ],
              "correct": 1,
              "why": "Repeated violations, meaning 4 or more convictions in 12 months or 7 or more in 24 months, can lead to an administrative suspension."
            },
            {
              "q": "A first conviction for driving while your license is suspended (DWLI) is:",
              "options": [
                "Not a crime",
                "A Class C misdemeanor with a fine of up to $500",
                "Always a felony",
                "A warning only"
              ],
              "correct": 1,
              "why": "A first DWLI is a Class C misdemeanor. It becomes a Class B or Class A misdemeanor with prior convictions, no insurance, intoxication-related suspensions, or a serious crash."
            },
            {
              "q": "What does the Texas Driving with Disability program let a driver do?",
              "options": [
                "Skip the driving test",
                "Voluntarily alert officers to a condition that may make communication difficult",
                "Park anywhere",
                "Drive without insurance"
              ],
              "correct": 1,
              "why": "Form DL-101 adds a 'Communication Impediment with a Peace Officer' code to the license, and form VTR-216 adds an alert to the vehicle registration that officers see before approaching."
            },
            {
              "q": "Until you turn 18, who can ask DPS to cancel your license?",
              "options": [
                "Your school principal",
                "The parent or guardian who signed your license application",
                "Any police officer",
                "Nobody"
              ],
              "correct": 1,
              "why": "The adult who signed a minor's application may ask DPS in writing, sworn before an officer authorized to give oaths, to cancel the license any time before the minor turns 18."
            }
          ],
          "worked": {
            "setup": "Sam is 17 with a provisional license that carries restriction code A. He turns 18 next month. He left his glasses at home, it's 4 p.m., and he wants to drive one friend to the mall. Decide what is and isn't legal about this trip.",
            "walkthrough": "Check each part of the license. Age and expiration: Sam is 17, so his provisional license is still valid until his 18th birthday next month. Time: 4 p.m. is outside the midnight to 5 a.m. curfew. Passenger: one friend under 21 is within the one non-family passenger limit. The problem is the restriction. Code A means he must wear corrective lenses whenever he drives. Without his glasses he is driving in violation of his license, he can be cited, and more importantly he can't see as well as the state required when it licensed him. The legal fix is simple: go home and get the glasses, or have someone else drive. Restrictions are not fine print; they are the conditions under which the state agreed to let you drive."
          },
          "miniScenario": {
            "prompt": "An older friend says you look alike and asks to borrow your driver license to get into a 21-and-over concert. They promise to give it back tonight. What do you do?",
            "options": [
              "Lend it. It's just for one night, and you'll get it back.",
              "Refuse. Lending your license is an offense that brings an automatic suspension, and it can tie you to whatever they do with it.",
              "Lend it, but tell them not to drive with it."
            ],
            "correct": 1,
            "feedback": {
              "0": {
                "good": false,
                "body": "Lending your license to someone is an offense under Texas law, and a conviction automatically suspends your license. You would be risking your own driving privilege, during the months you are trying to build it, for someone else's night out."
              },
              "1": {
                "good": true,
                "body": "Right. Your license is issued to you only. Lending it, even once, is an offense with a mandatory suspension, and the card ties your name to anything that happens while someone else is carrying it."
              },
              "2": {
                "good": false,
                "body": "Whether they drive with it doesn't matter. The offense is lending the license, and using it to misrepresent age to get into an alcohol venue adds more trouble. Keep your license in your own wallet."
              }
            }
          }
        },
        {
          "id": "1.7",
          "title": "Registration, insurance, and financial responsibility",
          "minutes": 28,
          "type": "reading",
          "body": [
            "Three legal pieces have to be in place every time a car moves on a Texas road. The driver must be licensed. The vehicle must be registered. And someone must be financially responsible for the harm the car could cause, which for almost everyone means liability insurance. Your license covers you; registration and insurance cover the vehicle and the people it might hurt. A missing piece can mean a ticket, a towed car, or a suspended license, even if you drive perfectly.",
            "Vehicle registration is handled by the Texas Department of Motor Vehicles (TxDMV) through your county tax assessor-collector's office. Every vehicle must be registered in the owner's county of residence. When you buy a vehicle, it must be registered within 30 days of purchase. A dealer usually handles the paperwork and gives you a buyer's temporary tag, which is recognized for 60 days. In a private sale, the buyer takes the signed title and the application to the county tax office to transfer the title and register the vehicle. A new Texas resident has 30 days to register a vehicle brought from another state.",
            "Once a vehicle is registered, you get a registration sticker that goes on the inside of the windshield, or on the rear license plate of a motorcycle or moped. Registration must be renewed every year, online, by mail, or in person, and you must show proof of insurance to renew. Passenger vehicles must display a license plate on both the front and the back. Driving with an expired registration can get you a ticket, so check the month on the sticker.",
            "Texas inspection rules changed recently, and some older materials haven't caught up. Under House Bill 3297, starting January 1, 2025, most non-commercial vehicles no longer need an annual safety inspection before registration. Instead, owners pay a $7.50 inspection program replacement fee when they register (new vehicles pay $16.75 to cover their first two years). Vehicles registered in certain counties around Houston, Dallas–Fort Worth, Austin, and El Paso still need a yearly emissions test, and Bexar County was added in 2026. Commercial vehicles still need a safety inspection. If a copy of the driver handbook still describes the old annual safety inspection, the 2025 law controls.",
            "No inspection does not mean no rules. Texas law still requires working equipment, and an officer can stop and cite you for a defect. Your vehicle needs brakes that work, including a parking brake; two headlights; two taillights and two brake lights (and the third, high-mounted brake light if the car has one); turn signals; a white light on the rear plate; a horn that can be heard from 200 feet; a rearview mirror that shows at least 200 feet behind; working wipers; a muffler and exhaust system; safety glass; and tires with at least 2/32 of an inch of tread. Checking these yourself is part of being a responsible owner.",
            "Financial responsibility is the law's way of making sure that if you hurt someone, they can be paid. Under the Texas Motor Vehicle Safety Responsibility Act, every owner and driver must carry at least the state minimum liability coverage, often written 30/60/25: $30,000 for injury or death of one person, $60,000 for injury or death of two or more people, and $25,000 for property damage in one crash. Liability insurance pays for the damage you cause to other people and their property. It does not pay to fix your own car.",
            "Families often add other coverage. Collision coverage pays to repair your own car after a crash. Comprehensive coverage pays for things like theft, hail, or flood damage. Uninsured and underinsured motorist coverage protects you when the driver who hits you has no insurance or not enough, and it can cover hit-and-run crashes that are reported to police. Personal injury protection (PIP) helps pay medical bills no matter who caused the crash. Texas insurers must offer PIP and uninsured motorist coverage, and you can only turn them down in writing. Remember that 30/60/25 is a minimum, and a serious crash can cost far more than that.",
            "You must be able to prove your insurance. Keep the insurance card in the vehicle, or show it on your phone, which Texas accepts. You must show proof of financial responsibility to a police officer who asks, and to anyone involved in a crash with you. You also need it to get a driver license (or a signed statement that you don't own a vehicle), to register a vehicle, and to take the driving test in a car. Officers can also check coverage through TexasSure, the state's electronic insurance database.",
            "The penalties for driving without insurance are serious. A first conviction is a fine of $175 to $350. A second or later conviction brings a fine of $350 to $1,000, suspension of your driver license, and, if you own the car, possible impoundment for 180 days. If you are uninsured and involved in a crash that kills or injures someone or causes at least $1,000 in property damage, your license and registration can be suspended until you settle the damages. You may also have to file an SR-22, proof that you are insured, for two years.",
            "For a teen, insurance usually means being added to a family policy, and that affects everyone's costs. Tickets and at-fault crashes on your record can raise premiums for years. Before you borrow any car, including a friend's, ask whether it is registered and insured and whether the policy covers you as a driver. If the answer is no, the car does not move. Being financially responsible is part of accepting driving as a privilege."
          ],
          "keyPoints": [
            "Every trip needs a licensed driver, a registered vehicle, and proof of financial responsibility",
            "Register a newly bought vehicle within 30 days; renew registration every year; display front and rear plates",
            "Since January 1, 2025, most non-commercial vehicles need no safety inspection; certain counties still require emissions tests",
            "Equipment laws still apply: lights, brakes, horn, mirror, wipers, exhaust, and tires with at least 2/32 inch of tread",
            "Texas minimum liability is 30/60/25: $30,000 per person, $60,000 per crash, $25,000 property damage",
            "Liability pays for harm you cause others, not for your own car",
            "Show proof of insurance to an officer or anyone in a crash with you; a phone image is accepted",
            "No insurance: $175–$350 first conviction; later convictions add license suspension and possible impoundment"
          ],
          "quiz": [
            {
              "q": "You buy a car. Within how many days must it be registered?",
              "options": [
                "7 days",
                "30 days",
                "90 days",
                "One year"
              ],
              "correct": 1,
              "why": "A newly purchased vehicle must be registered within 30 days of purchase."
            },
            {
              "q": "What is the Texas minimum liability insurance coverage?",
              "options": [
                "10/20/10",
                "25/50/25",
                "30/60/25",
                "100/300/100"
              ],
              "correct": 2,
              "why": "Texas requires at least $30,000 per injured person, $60,000 per crash for injuries, and $25,000 for property damage."
            },
            {
              "q": "Liability insurance pays for:",
              "options": [
                "Repairs to your own car",
                "Injuries and property damage you cause to others",
                "Your speeding tickets",
                "Theft of your car"
              ],
              "correct": 1,
              "why": "Liability coverage pays others for harm you cause. Collision and comprehensive coverage are what pay for your own car."
            },
            {
              "q": "Since January 1, 2025, most non-commercial vehicles in Texas:",
              "options": [
                "Need two safety inspections a year",
                "No longer need an annual safety inspection, though certain counties still require emissions tests",
                "Need no registration",
                "Can drive without insurance"
              ],
              "correct": 1,
              "why": "House Bill 3297 ended the annual safety inspection for most non-commercial vehicles and replaced it with a fee paid at registration. Emissions testing continues in certain counties."
            },
            {
              "q": "Where does the registration sticker go on a car?",
              "options": [
                "The rear bumper",
                "The inside of the windshield",
                "The driver's door",
                "The glove box"
              ],
              "correct": 1,
              "why": "The registration sticker is displayed on the windshield; motorcycles and mopeds display it on the rear plate."
            },
            {
              "q": "What is the minimum legal tire tread depth?",
              "options": [
                "1/32 inch",
                "2/32 inch",
                "4/32 inch",
                "1/2 inch"
              ],
              "correct": 1,
              "why": "Tires must be in safe condition with at least 2/32 of an inch of tread."
            },
            {
              "q": "Which of these is accepted as proof of insurance during a traffic stop?",
              "options": [
                "Telling the officer your insurer's name",
                "An insurance card or an image of it on your phone",
                "A receipt from a gas station",
                "Your registration sticker"
              ],
              "correct": 1,
              "why": "Texas accepts the standard proof-of-insurance card, including an image displayed on a wireless device."
            },
            {
              "q": "What is the fine for a first conviction for driving without insurance?",
              "options": [
                "$25 to $50",
                "$175 to $350",
                "$1,000 to $4,000",
                "There is no fine"
              ],
              "correct": 1,
              "why": "A first conviction is a fine of $175 to $350. A second conviction adds license suspension and possible impoundment of a car you own."
            },
            {
              "q": "Which coverage protects you if the driver who hits you has no insurance?",
              "options": [
                "Liability",
                "Uninsured/underinsured motorist coverage",
                "Comprehensive only",
                "None exists"
              ],
              "correct": 1,
              "why": "Uninsured and underinsured motorist coverage pays when the at-fault driver can't. Texas insurers must offer it, and you can only reject it in writing."
            },
            {
              "q": "How loud must a car's horn be?",
              "options": [
                "Audible from at least 200 feet",
                "Audible from at least 20 feet",
                "There is no requirement",
                "Louder than a siren"
              ],
              "correct": 0,
              "why": "Texas equipment rules require a horn that can be heard from at least 200 feet."
            },
            {
              "q": "A friend offers to let you drive their car, but they aren't sure the insurance is current. What should you do?",
              "options": [
                "Drive carefully and hope for the best",
                "Not drive it until you know it is registered and insured",
                "Drive it only on side streets",
                "Drive it only at night"
              ],
              "correct": 1,
              "why": "If the car is uninsured, you can be cited, and a crash could leave you personally responsible for the damage. No insurance, no trip."
            },
            {
              "q": "To whom must you show proof of financial responsibility?",
              "options": [
                "Only your parents",
                "A police officer who asks, and anyone involved in a crash with you",
                "Only the DMV",
                "Nobody; it is private"
              ],
              "correct": 1,
              "why": "Every owner or operator must furnish evidence of financial responsibility to an officer on request and to another person involved in a crash."
            }
          ],
          "worked": {
            "setup": "Your neighbor sells you her old sedan for $3,000 on Saturday. She signs the title over to you and hands you the keys. You want to drive it to school on Monday. What has to happen first, and in what order?",
            "walkthrough": "Start with insurance, because it is required before the car moves and before you can register it: call your family's insurer and have the sedan added to the policy, with you listed as a driver. Next, the title and registration: take the signed title, the application for title, and proof of insurance to your county tax assessor-collector's office within 30 days of the sale to transfer the title into your name and register the car. You'll pay the title fee, registration fee, sales tax, and the $7.50 inspection program replacement fee; if you live in an emissions county, the car will also need an emissions test. Put the new registration sticker on the windshield and make sure there are plates on both the front and the back. Finally, do your own equipment check: lights, signals, brake lights, horn, wipers, and tire tread. If all of that is done, Monday's drive is legal. If the insurance isn't in place yet, the car stays parked."
          },
          "miniScenario": {
            "prompt": "During a traffic stop, the officer asks for proof of insurance. You know the car is insured, but you can't find the card in the glove box. What's your best move?",
            "options": [
              "Tell the officer to look it up and refuse to say more.",
              "Tell the officer the card isn't in the car, and offer to show the insurance card on your phone or the insurer's app.",
              "Start searching under the seats without saying anything."
            ],
            "correct": 1,
            "feedback": {
              "0": {
                "good": false,
                "body": "You are required to show proof of financial responsibility when an officer asks. Officers can check TexasSure, but refusing to cooperate doesn't help you, and you may still get a citation."
              },
              "1": {
                "good": true,
                "body": "Good. Texas accepts an image of your insurance card on your phone. Tell the officer where your phone is before you reach for it. And if you get a ticket anyway, the court may dismiss it when you show that a policy was in effect at the time."
              },
              "2": {
                "good": false,
                "body": "Digging around the car without explaining can alarm an officer. Tell the officer what you are looking for and where, and follow their directions. A phone image of the card is accepted, too."
              }
            }
          }
        },
        {
          "id": "1.8",
          "title": "Right-of-way: who goes first, and who must yield",
          "minutes": 29,
          "type": "reading",
          "body": [
            "Right-of-way is the set of rules that decides who must yield when two road users want the same space at the same time. Notice the wording: the law tells drivers when they must yield. It never gives anyone the right to crash. As the DPS handbook puts it, right-of-way is something given, not taken. If another driver doesn't follow the rules, you let them go anyway. Failing to yield is a leading cause of crashes in Texas, and if it causes bodily injury the fine is $500 to $2,000; if it causes serious bodily injury, $1,000 to $4,000.",
            "A controlled intersection has signs or signals telling drivers what to do, and you must obey them. At a stop sign you stop completely, then yield to pedestrians and to any vehicle close enough to be a hazard. At a yield sign you slow down and stop if needed. At an all-way stop, the first vehicle to stop goes first; if two arrive at the same time, the driver on the left yields to the driver on the right. When a police officer is directing traffic, the officer's directions override the signals and signs, even if the officer tells you to do something that would normally be against the rules.",
            "An uncontrolled intersection has no signs or signals. There, you yield to any vehicle that has already entered the intersection or is approaching from your right. If the road to your right is clear, or approaching vehicles are far enough away, you may go, but check to the left as well, because the other driver may not know the rule. Slow down as you approach any uncontrolled intersection so you have time to yield.",
            "Some roads outrank others. If you are on a one- or two-lane road that meets a divided road or a road with three or more lanes, you yield to traffic on the bigger road. If you are on an unpaved road that meets a paved road, you yield to traffic on the paved road. At a T-intersection, the driver on the road that ends must stop and yield to traffic on the through road. The idea behind all three is the same: the busier, faster, through road keeps moving.",
            "Turns create many conflicts. When you turn left, you yield to oncoming vehicles going straight or turning right, and to pedestrians in the crosswalk you are turning across. When you turn right, watch for pedestrians and for cyclists riding beside you. Turning on a red light after a stop, or on a flashing yellow arrow, always means yielding to everyone else first. When you pull out of a private road, alley, parking lot, or driveway, you must stop before the sidewalk and yield to pedestrians and to all approaching vehicles.",
            "Highways have their own rules. When you enter a freeway, you yield to vehicles already on it and use the acceleration lane to match their speed. On a frontage road of a controlled-access highway, you yield to vehicles leaving the highway onto the frontage road and to vehicles crossing the frontage road to enter the highway. On a road with three or more lanes in the same direction, a vehicle moving into a lane from the right yields to a vehicle moving into that same lane from the left.",
            "Trains always have the right-of-way, because a train cannot stop quickly or swerve. Stop between 15 and 50 feet from the nearest rail when crossing signals are flashing, a gate is down, a flagger signals a train, a train sounds its horn within about 1,500 feet, or a train is visible and close. Stay stopped until it is safe. Never stop on the tracks; there may be a second track and a second train. If your car stalls on the tracks and a train is coming, get everyone out and move away quickly, toward the train at an angle so you are not hit by flying debris. The blue Emergency Notification System sign at the crossing lists a phone number and crossing ID for reporting stalled cars or broken signals. Failing to obey crossing laws carries a fine of $50 to $200.",
            "Emergency vehicles come next. When a police car, fire truck, ambulance, or other emergency vehicle approaches with a siren or flashing lights, pull to the right edge of the road and stop, staying out of intersections, and wait until it passes. Do not follow within 500 feet of a fire truck or ambulance with its lights on. Texas's Move Over or Slow Down law (Transportation Code §545.157) also covers stopped vehicles: when you approach a police, fire, or emergency vehicle, a tow truck, a TxDOT or other highway maintenance or construction vehicle, or a utility vehicle that is stopped with its lights on, you must move out of the lane closest to it if there are two or more lanes going your way, or slow to 20 mph below the posted limit. If the limit is under 25 mph, slow to 5 mph.",
            "School buses carry the most protected passengers on the road. When a school bus shows alternately flashing red lights, you must stop, whether you are behind it or approaching from the other direction, and stay stopped until the bus moves again, the driver signals you to proceed, or the red lights stop flashing. You do not have to stop if the bus is on a different road, or if you are on a controlled-access highway and the bus is stopped in a loading zone where pedestrians may not cross. A first conviction for passing a stopped school bus costs $500 to $1,250; later convictions cost up to $2,000 and can suspend your license; and seriously injuring someone can bring jail time.",
            "Finally, pedestrians. You must yield to pedestrians in a crosswalk at intersections without signals, to pedestrians crossing with a WALK signal, and, if there is no pedestrian signal, to pedestrians crossing with your green light. Some crossings have a pedestrian hybrid beacon that stays dark until someone pushes the button; when its lights alternate flashing red, stop, and then go only if the crosswalk is clear. Knowing who must yield in each situation lets you predict what others will do, and being ready to yield anyway is what keeps a mistake from becoming a crash."
          ],
          "keyPoints": [
            "Right-of-way tells you when you must yield; it is given, not taken, and never a license to crash",
            "All-way stop: first to stop goes first; arrive together and the driver on the left yields to the driver on the right",
            "Uncontrolled intersection: yield to vehicles already in it or approaching from your right",
            "Yield when your road is smaller (1–2 lanes vs. divided or 3+), unpaved vs. paved, or ends at a T",
            "Left turns yield to oncoming traffic; leaving a driveway or private road, stop before the sidewalk and yield",
            "Railroad: stop 15–50 feet from the nearest rail when a train is coming; trains always have the right-of-way",
            "Move Over or Slow Down: leave the lane next to a stopped emergency, tow, TxDOT, or utility vehicle, or slow 20 mph below the limit",
            "Stop for a school bus with flashing red lights from either direction, except on a different road or a controlled-access highway loading zone"
          ],
          "quiz": [
            {
              "q": "Two cars arrive at an all-way stop at the same time. Who goes first?",
              "options": [
                "The faster car",
                "The driver on the left",
                "The driver on the right",
                "Whoever honks first"
              ],
              "correct": 2,
              "why": "When vehicles arrive at the same time, the driver on the left yields to the driver on the right."
            },
            {
              "q": "At an intersection with no signs or signals, you must yield to:",
              "options": [
                "Vehicles approaching from your left only",
                "Vehicles already in the intersection or approaching from your right",
                "Nobody, if you are going straight",
                "Only trucks"
              ],
              "correct": 1,
              "why": "At an uncontrolled intersection, yield to vehicles that have entered or are approaching from your right, and still check left."
            },
            {
              "q": "You are on a two-lane road that meets a four-lane divided highway with no signs. Who yields?",
              "options": [
                "Traffic on the divided highway",
                "You, the driver on the two-lane road",
                "Whoever is going faster",
                "Nobody has to yield"
              ],
              "correct": 1,
              "why": "A driver on a single- or two-lane road yields to vehicles on a divided road or a road with three or more lanes."
            },
            {
              "q": "You are on a gravel road that meets a paved road. You must:",
              "options": [
                "Yield to vehicles on the paved road",
                "Expect paved-road traffic to yield to you",
                "Honk and enter",
                "Go if you are on the right"
              ],
              "correct": 0,
              "why": "Drivers on an unpaved road yield to vehicles on the paved road."
            },
            {
              "q": "When turning left at a green light without an arrow, you must yield to:",
              "options": [
                "Nobody, because your light is green",
                "Oncoming traffic going straight and pedestrians in the crosswalk",
                "Only buses",
                "Traffic behind you"
              ],
              "correct": 1,
              "why": "A left turn crosses oncoming traffic, so you yield to vehicles coming straight through and to pedestrians you are turning across."
            },
            {
              "q": "Leaving a parking lot onto a street, you should:",
              "options": [
                "Pull out quickly to merge",
                "Stop before the sidewalk and yield to pedestrians and approaching vehicles",
                "Yield only to cars on your left",
                "Honk and enter"
              ],
              "correct": 1,
              "why": "Drivers entering a road from a private road, alley, building, or driveway must stop before the sidewalk and yield to everyone approaching."
            },
            {
              "q": "Railroad crossing lights are flashing. Where should you stop?",
              "options": [
                "On the tracks, to see better",
                "Between 15 and 50 feet from the nearest rail",
                "100 feet past the tracks",
                "You don't need to stop if no train is visible"
              ],
              "correct": 1,
              "why": "Texas law requires stopping 15 to 50 feet from the nearest rail when signals warn of a train."
            },
            {
              "q": "Your car stalls on the tracks and a train is coming. What should you do?",
              "options": [
                "Stay in the car with your seat belt on",
                "Keep trying to start the engine",
                "Get everyone out and move away quickly, toward the train at an angle",
                "Run along the tracks away from the train"
              ],
              "correct": 2,
              "why": "Get out immediately. Moving toward the train at an angle keeps you away from the debris thrown forward when the train hits the car."
            },
            {
              "q": "A tow truck is stopped on the shoulder with its lights flashing on a two-lane-each-way highway. Texas law requires you to:",
              "options": [
                "Honk as you pass",
                "Move out of the lane closest to it, or slow to 20 mph below the speed limit",
                "Stop behind it",
                "Speed up to pass quickly"
              ],
              "correct": 1,
              "why": "The Move Over or Slow Down law covers tow trucks, emergency vehicles, TxDOT and maintenance vehicles, and utility vehicles stopped with lights on."
            },
            {
              "q": "An ambulance with a siren approaches from behind. You should:",
              "options": [
                "Speed up to stay ahead",
                "Stop in the middle of your lane",
                "Pull to the right edge of the road and stop until it passes",
                "Follow it closely to get through traffic"
              ],
              "correct": 2,
              "why": "Yield to emergency vehicles by pulling to the right and stopping. Never follow within 500 feet of an ambulance or fire truck with its lights on."
            },
            {
              "q": "A school bus stopped on the other side of an undivided two-lane road turns on its flashing red lights. You must:",
              "options": [
                "Keep going, since the bus is on the other side",
                "Stop and stay stopped until the bus moves, the driver signals, or the lights stop",
                "Slow to 20 mph and pass",
                "Honk to warn the children"
              ],
              "correct": 1,
              "why": "You must stop for a school bus with alternating flashing red lights whether you approach from behind or from the opposite direction."
            },
            {
              "q": "What is the fine for a first conviction for illegally passing a stopped school bus?",
              "options": [
                "$25 to $50",
                "$100 to $200",
                "$500 to $1,250",
                "There is no fine"
              ],
              "correct": 2,
              "why": "A first conviction costs $500 to $1,250. Repeat convictions cost more and can bring a license suspension."
            }
          ],
          "worked": {
            "setup": "You stop at an all-way stop at the same moment as a pickup to your right and a sedan directly across from you. You want to turn left; the sedan's turn signal is off, so it is probably going straight. A pedestrian is waiting at the corner to cross in front of the pickup. Work out the order.",
            "walkthrough": "Because all three of you arrived together, the driver on the right goes before the driver on the left. The pickup is to your right, so it goes before you. But the pickup must yield to the pedestrian already waiting to cross in front of it, so the pedestrian crosses first, then the pickup goes. Between you and the sedan across from you, neither is on the other's right, so the turn rule decides it: you are turning left and the sedan is going straight, so you yield to the sedan. The likely order is pedestrian, pickup, sedan, then you. In real life, eye contact and patience matter more than winning the order. If the sedan waves you on, check that the pedestrian and the pickup are clear before you accept, and if anyone is unsure, letting them go first costs you two seconds."
          },
          "miniScenario": {
            "prompt": "You're stopped at a red light, first in line, when you hear a siren and see an ambulance's lights in your mirror. There's room on the right shoulder, but the intersection ahead is busy. What do you do?",
            "options": [
              "Drive into the intersection on red to get out of the way.",
              "Stay put, or ease to the right edge if you safely can without entering the intersection, and let the ambulance find a path.",
              "Ignore it, since you're already stopped."
            ],
            "correct": 1,
            "feedback": {
              "0": {
                "good": false,
                "body": "Rolling into a busy intersection on red can cause the very crash the ambulance is responding to. The law asks you to pull right and stop when you can do it safely, not to create a new hazard."
              },
              "1": {
                "good": true,
                "body": "Right. Make room if you can do it safely, by easing to the right edge without entering the intersection, and stay stopped. Emergency drivers are trained to work around stopped traffic; what they need from you is predictability."
              },
              "2": {
                "good": false,
                "body": "Doing nothing may block the ambulance's only path. If you can safely move toward the right edge without entering the intersection, do it, and then stay stopped until it passes."
              }
            }
          }
        },
        {
          "id": "1.9",
          "title": "Traffic signs: read the shape and color first",
          "minutes": 29,
          "type": "reading",
          "body": [
            "Traffic signs do four jobs: they warn you about hazards that are hard to see, guide you to where you are going, inform you about local rules, and regulate the speed and movement of traffic. Signs fall into three main families. Regulatory signs tell you what you must or must not do, and they have the force of law. Warning signs tell you what is ahead so you can prepare. Guide signs tell you where you are and how to get where you're going. Disobeying a warning sign or driving around a barricade is itself an offense, with a fine of $1 to $200, doubled in a work zone when workers are present.",
            "Sign shapes are standardized so you can recognize them from far away, at night, or when they are covered in dirt or snow. An octagon (eight sides) is used only for STOP. A downward-pointing triangle is used only for YIELD. A vertical rectangle generally means a regulatory sign, such as a speed limit. A horizontal rectangle generally means a guide sign. A diamond is used only for warnings. A pennant, a sideways triangle on the left side of the road, marks the start of a no-passing zone. A pentagon, shaped like a house, means a school zone or school crossing. A round yellow sign warns of a railroad crossing ahead, and the white X-shaped crossbuck marks the crossing itself.",
            "Colors carry meaning too. Red means stop, yield, or a prohibition, such as DO NOT ENTER or WRONG WAY. White with black letters is used for regulatory signs. Yellow is for general warnings. Fluorescent yellow-green is used for school, pedestrian, and bicycle warnings because it stands out. Orange means construction and maintenance work. Green gives direction and guidance, blue points to motorist services such as gas, food, lodging, and hospitals, and brown marks parks, recreation areas, and scenic or cultural sites.",
            "A stop sign means a full stop, not a rolling slow-down, every time, for every vehicle that reaches it. Stop at the white stop line if there is one; if not, stop before the crosswalk; if there is no crosswalk, stop where you can see approaching traffic before entering the intersection. A small plaque under the stop sign reading ALL-WAY or 4-WAY means every direction must stop. A yield sign means slow down, be ready to stop, and let traffic and pedestrians on the other road go first.",
            "Other regulatory signs tell you about speed, lanes, and turns. A speed limit sign gives the maximum legal speed; a school zone sign gives a lower limit that applies while its yellow lights flash or during the posted hours, and in a school zone you may not use a handheld wireless device. A DO NOT ENTER or WRONG WAY sign facing you means you are about to drive against traffic: stop and turn around safely. Lane-use signs with arrows show which turns each lane may make. Signs such as NO U-TURN, NO LEFT TURN, and KEEP RIGHT are as binding as any law. On roads with more than one lane in your direction, a LEFT LANE FOR PASSING ONLY sign means slower traffic must stay out of the far left lane.",
            "Yellow warning signs describe the road ahead: a sharp curve or a winding road, a merge, a lane ending, a divided highway beginning or ending, a signal or stop sign ahead, a slippery-when-wet surface, a low clearance, a narrow bridge, a soft shoulder or a pavement drop-off, deer or cattle crossing, or trucks entering. Some carry a small yellow advisory speed plaque, such as 25 MPH under a curve sign. That number is the safe speed for the curve in good conditions. When you see a warning sign, slow down, look for the hazard, and be ready to act.",
            "Orange signs mean you are entering a construction or maintenance work zone, where lanes may shift, narrow, or close, and workers may be only a few feet from traffic. Work zones also use cones, drums, barricades, and flashing arrow panels to guide you. On a barricade, the diagonal stripes slope down toward the side you should pass on. A flagger in an orange or yellow-green vest using a STOP/SLOW paddle or a red flag has the authority to direct traffic, and you must obey: when told to stop, stop in your lane and don't go until the flagger tells you to. Traffic fines double in a work zone when workers are present.",
            "Guide signs help you navigate. Route markers identify the road: a red, white, and blue shield for Interstate highways, a white shield for U.S. highways, and other markers for Texas state highways, Farm-to-Market (FM) and Ranch-to-Market (RM) roads, and loops and spurs. Green signs show exits and distances to cities; exit numbers on freeways usually match the nearest milepost, and mileposts help you tell 911 exactly where you are. Blue signs show services, and brown signs show recreation areas. A sign announcing a litter barrel ahead is a reminder that a litter barrel or trash can is the only lawful place to throw trash along a highway.",
            "Railroad crossings have their own signs. The round yellow advance warning sign, with an X and two Rs, means a crossing is a few hundred feet ahead: slow down, look, listen, and be ready to stop. The crossbuck marks the crossing itself, and a plaque below it shows the number of tracks if there is more than one. Many crossings add flashing red lights and gates. A small blue Emergency Notification System sign gives the railroad's emergency phone number and the crossing's ID number, which you can use to report a stalled vehicle or a broken signal.",
            "One last symbol you'll see in rural Texas is the slow-moving vehicle emblem, an orange triangle with a red border, on the back of tractors, farm machinery, road equipment, and animal-drawn vehicles. It means the vehicle is designed to travel at 25 mph or less. When you see it, slow down early, because you will close the gap much faster than you expect, and pass only where it is legal and you can see far enough ahead."
          ],
          "keyPoints": [
            "Regulatory signs are law; warning signs prepare you; guide signs show the way",
            "Octagon = STOP only; triangle = YIELD only; diamond = warning; pennant = no-passing zone; pentagon = school; round = railroad ahead",
            "Red = stop or prohibited; yellow = warning; fluorescent yellow-green = school, pedestrian, bicycle; orange = work zone",
            "Green = guide, blue = services, brown = recreation",
            "Stop at the stop line, else before the crosswalk, else where you can see cross traffic",
            "An advisory speed plaque gives the safe speed for a curve in good conditions",
            "Obey flaggers; work-zone fines double when workers are present",
            "Slow-moving vehicle emblem: orange triangle with a red border, vehicle designed for 25 mph or less"
          ],
          "quiz": [
            {
              "q": "Which shape is used only for stop signs?",
              "options": [
                "Triangle",
                "Octagon",
                "Diamond",
                "Pentagon"
              ],
              "correct": 1,
              "why": "The eight-sided octagon is reserved for STOP, so you can recognize it even from the back or when it is covered."
            },
            {
              "q": "A diamond-shaped sign means:",
              "options": [
                "A regulation you must obey",
                "A warning about a possible hazard ahead",
                "A guide to services",
                "A school zone"
              ],
              "correct": 1,
              "why": "Diamonds are used only for warning signs."
            },
            {
              "q": "A pennant-shaped sign on the left side of the road marks:",
              "options": [
                "A school crossing",
                "The start of a no-passing zone",
                "A railroad crossing",
                "A rest area"
              ],
              "correct": 1,
              "why": "The pennant warns that a no-passing zone begins."
            },
            {
              "q": "A five-sided sign shaped like a house warns of:",
              "options": [
                "A school zone or school crossing",
                "A hospital",
                "A curve",
                "A toll road"
              ],
              "correct": 0,
              "why": "The pentagon is used for school advance and school crossing signs."
            },
            {
              "q": "What does an orange sign mean?",
              "options": [
                "Motorist services",
                "Recreation area",
                "Construction or maintenance work ahead",
                "Railroad crossing"
              ],
              "correct": 2,
              "why": "Orange is the color of construction and maintenance work zones."
            },
            {
              "q": "Blue guide signs point to:",
              "options": [
                "Parks and scenic areas",
                "Motorist services such as gas, food, lodging, and hospitals",
                "Speed limits",
                "School zones"
              ],
              "correct": 1,
              "why": "Blue is for motorist services; brown is for recreation and cultural sites."
            },
            {
              "q": "There is no stop line and no crosswalk at a stop sign. Where do you stop?",
              "options": [
                "In the middle of the intersection",
                "Where you can see approaching traffic, before entering the intersection",
                "Wherever you like, as long as you slow down",
                "You don't need to stop if no one is coming"
              ],
              "correct": 1,
              "why": "Stop at the stop line; if none, before the crosswalk; if neither, at the point where you can see cross traffic before entering."
            },
            {
              "q": "You see a WRONG WAY sign facing you. What does it mean?",
              "options": [
                "The road ahead is closed for repairs",
                "You are about to drive against the flow of traffic",
                "You should speed up",
                "The lane ends ahead"
              ],
              "correct": 1,
              "why": "A WRONG WAY or DO NOT ENTER sign facing you means you are entering a road in the wrong direction. Stop and turn around safely."
            },
            {
              "q": "A yellow plaque reading 25 MPH under a curve sign is:",
              "options": [
                "The minimum speed",
                "An advisory speed: the safe speed for the curve in good conditions",
                "Only for trucks",
                "The speed limit for the next mile"
              ],
              "correct": 1,
              "why": "Advisory speed plaques tell you the safe speed for the curve. In rain or at night you may need to go slower."
            },
            {
              "q": "A flagger in a work zone holds up a STOP paddle. You should:",
              "options": [
                "Slow down and pass carefully",
                "Stop in your lane and wait until the flagger tells you to proceed",
                "Go around on the shoulder",
                "Honk to get the flagger's attention"
              ],
              "correct": 1,
              "why": "A flagger's instructions must be obeyed. Stop in your lane without veering, and go only when directed."
            },
            {
              "q": "The orange triangle with a red border on the back of a tractor means:",
              "options": [
                "Hazardous materials",
                "A slow-moving vehicle designed to travel 25 mph or less",
                "A wide load with an escort",
                "A farm stand ahead"
              ],
              "correct": 1,
              "why": "The slow-moving vehicle emblem warns that you will close the distance quickly, so slow down early."
            },
            {
              "q": "In a work zone with workers present, traffic fines:",
              "options": [
                "Stay the same",
                "Are cut in half",
                "Double",
                "Are waived"
              ],
              "correct": 2,
              "why": "Texas doubles traffic fines in construction and maintenance work zones when workers are present."
            }
          ],
          "worked": {
            "setup": "On a rural FM road at dusk you see, in order: a yellow diamond with a curving arrow and a 35 MPH plaque, a fluorescent yellow-green sign with a walking person, an orange sign reading ROAD WORK AHEAD, and a round yellow sign with an X. Your speed limit is 60. Plan your speed and attention for the next mile.",
            "walkthrough": "Read each sign by shape and color before you read the words. The yellow diamond with the curve arrow and the 35 MPH plaque warns of a curve whose safe speed is 35, so brake before the curve, not in it, and at dusk you may want to be even slower. The fluorescent yellow-green sign is a pedestrian warning, so scan the shoulders and driveways for people walking, who are hard to see at dusk. The orange ROAD WORK AHEAD sign means a work zone is coming: expect lane shifts, a flagger, or slow equipment, keep a longer following distance, and remember that fines double if workers are present. The round yellow railroad advance sign means a crossing is a few hundred feet ahead, so turn down the radio, look both ways, and be ready to stop 15 to 50 feet from the tracks. Four signs, one plan: slow down, scan the edges, and expect to stop."
          },
          "miniScenario": {
            "prompt": "You're driving at night in an unfamiliar city and turn onto a street. Halfway down the block you notice the back of a sign at the corner you just passed, and the reflectors on the pavement ahead look red. What's going on, and what do you do?",
            "options": [
              "Nothing; the lights are just a little odd.",
              "You may be going the wrong way on a one-way street: slow down, pull over safely, and turn around.",
              "Speed up to reach the next intersection before anyone comes."
            ],
            "correct": 1,
            "feedback": {
              "0": {
                "good": false,
                "body": "Seeing the backs of signs and red reflectors are classic clues that you are going against traffic. Ignoring them is how wrong-way crashes happen."
              },
              "1": {
                "good": true,
                "body": "Right. Signs face the traffic they control, and red pavement reflectors are often placed to warn wrong-way drivers. Slow down, get out of the travel lane safely, and turn around when it is clear."
              },
              "2": {
                "good": false,
                "body": "Speeding up while you may be driving against traffic makes a head-on crash both more likely and more severe. Slow down and fix the mistake safely."
              }
            }
          }
        },
        {
          "id": "1.10",
          "title": "Signals and pavement markings",
          "minutes": 29,
          "type": "reading",
          "body": [
            "Traffic signals keep intersections moving in turns. You must obey them, with one exception: when a police officer is directing traffic, the officer's signals override the lights. A steady red light means stop before the stop line, crosswalk, or intersection and stay stopped. After a complete stop, Texas allows you to turn right on red, or to turn left from a one-way street onto another one-way street, unless a sign prohibits it, and only after yielding to pedestrians and other traffic. A steady green means you may go if the way is clear; it does not mean the intersection is empty, so look for red-light runners and for pedestrians and vehicles still crossing.",
            "A steady yellow light warns that the signal is about to turn red. Stop before the crosswalk if you can do so safely; if you are too close to stop safely, continue through with care. Flashing signals mean something different. A flashing red light means stop completely and go when it is safe, exactly like a stop sign. A flashing yellow light means slow down and proceed with caution. If the signal is completely dark because of a power failure, treat the intersection as an all-way stop.",
            "Arrows control turns. A green arrow means a protected turn: you may go in the direction of the arrow, because conflicting traffic has a red, but you still yield to any pedestrian or vehicle already in the intersection. A green arrow shown at the same time as a red light means you may move only in the direction of the arrow. A steady yellow arrow means the protected turn is ending. A flashing yellow arrow means you may turn, but only after yielding to oncoming traffic and pedestrians, because they may have a green light. A steady red arrow means stop; that movement is not allowed until the arrow changes.",
            "Pedestrian signals tell walkers when to cross, and drivers should read them too. A walking person or WALK means pedestrians may start crossing; a flashing hand or countdown means they should not start but may finish; a steady hand means do not cross. A countdown also tells you when your own light is about to change. A pedestrian hybrid beacon, installed only at marked crosswalks, stays dark until a pedestrian presses the button. It then flashes yellow (slow down), turns steady yellow (prepare to stop), then steady red (stop), and finally alternates flashing red (stop, then go only if the crosswalk is clear). Some crosswalks have in-roadway lights that flash when someone is crossing.",
            "Freeways and busy streets use a few special signals. Lane-use control signals hang over individual lanes: a steady red X means do not drive in that lane, a steady yellow X means prepare to leave that lane safely because its use is changing, and a green downward arrow means you may drive in that lane. Ramp meters at some freeway entrances turn red and green to space out merging cars; wait for the green, and usually only one vehicle goes per green unless a sign says otherwise.",
            "Pavement markings work with signs and signals, and their colors follow one basic rule: yellow lines separate traffic moving in opposite directions, and white lines separate lanes moving in the same direction or mark the right edge of the road. A broken (dashed) line means you may cross it when it is safe, for example to pass or change lanes. A solid line means crossing is discouraged or prohibited. On a divided highway, a solid yellow line marks the left edge of the road, and you may not drive to the left of it.",
            "Center lines tell you when passing is allowed. A broken yellow line means passing is allowed in both directions when it is safe. A solid yellow line on your side, with a broken yellow line on the other side, means you may not pass, but drivers on the broken side may. A double solid yellow line means no passing in either direction. A double solid white line between lanes going the same way means you may not cross it. Remember that a broken line only allows a pass; it never makes one safe.",
            "Many Texas streets have a center two-way left-turn lane, marked with a solid yellow line on the outside and a broken yellow line on the inside on each side. Drivers from both directions share it to make left turns. Enter it only shortly before your turn, where you have room to slow down or stop. Never use it to pass, to travel through, or as an acceleration lane for long distances, and watch for drivers coming toward you in the same lane.",
            "Other markings matter just as much. A white stop line shows where to stop at a sign or signal. White crosswalk lines show where pedestrians cross; if there is no stop line, stop before the crosswalk. A row of white triangles, called yield lines or 'shark's teeth,' shows where to yield, often before a midblock crosswalk. Words and arrows painted in a lane, such as ONLY with a turn arrow, show which lanes must turn. A diamond marks a high-occupancy vehicle (HOV) lane. A bicycle symbol with two chevrons, a shared-lane marking, shows where cyclists are likely to ride in a lane you share. Diagonal or chevron stripes mark areas you must not drive in, such as the gore between a freeway and an exit ramp.",
            "Finally, some markings talk to you through your tires and headlights. Rumble strips on the shoulder or center line make a loud vibration if you drift, and that is your warning to correct gently and refocus. Raised pavement markers reflect your headlights at night; on some roads and ramps, red reflectors face drivers who are going the wrong way, so if the markers ahead of you glow red, stop and check that you are going the right direction. When signs, signals, and markings all agree, the message is clear. When they seem to conflict, follow the most restrictive one, and always follow an officer's directions."
          ],
          "keyPoints": [
            "A police officer directing traffic overrides signals and signs",
            "Steady red: stop; right on red (or one-way to one-way left) after a full stop unless a sign prohibits it",
            "Flashing red = stop sign; flashing yellow = caution; dark signal = all-way stop",
            "Green arrow = protected turn; flashing yellow arrow = turn only after yielding",
            "Lane signals: red X = don't use the lane; yellow X = move out; green arrow = lane open",
            "Yellow lines separate opposite directions; white lines separate the same direction; broken = may cross when safe, solid = don't",
            "Double solid yellow: no passing either way; center two-way left-turn lane is only for turning left",
            "Stop at the stop line, else before the crosswalk; shark's teeth mean yield here"
          ],
          "quiz": [
            {
              "q": "A police officer at an intersection waves you through while the light is red. You should:",
              "options": [
                "Wait for the green light",
                "Follow the officer's directions",
                "Honk to question the officer",
                "Turn right instead"
              ],
              "correct": 1,
              "why": "An officer directing traffic overrides the signal. Follow the officer's directions."
            },
            {
              "q": "In Texas, after a complete stop at a red light, you may turn left on red:",
              "options": [
                "Never",
                "From a one-way street onto another one-way street, unless a sign prohibits it",
                "Anytime the road is clear",
                "Only with a green arrow"
              ],
              "correct": 1,
              "why": "Texas allows a left turn on red only from a one-way street onto a one-way street, after stopping and yielding, unless prohibited by a sign."
            },
            {
              "q": "A flashing yellow light means:",
              "options": [
                "Stop and wait",
                "Slow down and proceed with caution",
                "The light is about to turn green",
                "Speed up"
              ],
              "correct": 1,
              "why": "A flashing yellow signal warns you to slow down and proceed carefully."
            },
            {
              "q": "A steady green arrow pointing left means:",
              "options": [
                "You may turn left, and conflicting traffic should be stopped",
                "You must yield to oncoming traffic before turning",
                "Left turns are prohibited",
                "Only buses may turn"
              ],
              "correct": 0,
              "why": "A green arrow is a protected turn, but you still yield to anyone already in the intersection."
            },
            {
              "q": "Over your freeway lane you see a steady red X. What should you do?",
              "options": [
                "Keep driving in the lane",
                "Do not drive in that lane; move to an open lane safely",
                "Speed up",
                "Stop in the lane"
              ],
              "correct": 1,
              "why": "A red X means the lane is closed to you. A yellow X means prepare to leave the lane; a green arrow means it is open."
            },
            {
              "q": "Yellow center lines separate:",
              "options": [
                "Traffic moving in the same direction",
                "Traffic moving in opposite directions",
                "Bike lanes from car lanes",
                "Parking spaces"
              ],
              "correct": 1,
              "why": "Yellow lines separate opposite directions of traffic; white lines separate lanes going the same way."
            },
            {
              "q": "There is a solid yellow line on your side of the center and a broken yellow line on the other side. You may:",
              "options": [
                "Pass whenever it is safe",
                "Not pass; drivers on the broken-line side may pass",
                "Pass only on hills",
                "Pass only at night"
              ],
              "correct": 1,
              "why": "The line closest to you controls you. A solid line on your side means no passing for you."
            },
            {
              "q": "A double solid yellow center line means:",
              "options": [
                "Passing is allowed in both directions",
                "No passing in either direction",
                "Passing is allowed for motorcycles only",
                "A turn lane is ahead"
              ],
              "correct": 1,
              "why": "Double solid yellow lines prohibit passing from both directions."
            },
            {
              "q": "The center two-way left-turn lane may be used to:",
              "options": [
                "Pass slow traffic",
                "Travel for several blocks",
                "Slow down and wait to make a left turn",
                "Park temporarily"
              ],
              "correct": 2,
              "why": "The center lane is only for vehicles turning left. Enter it shortly before your turn, never to pass or travel through."
            },
            {
              "q": "A row of white triangles painted across your lane before a crosswalk means:",
              "options": [
                "Speed bump ahead",
                "Yield here",
                "No parking",
                "HOV lane begins"
              ],
              "correct": 1,
              "why": "Yield lines, or 'shark's teeth,' show where to yield, often to pedestrians at a midblock crosswalk."
            },
            {
              "q": "A pedestrian hybrid beacon is alternating flashing red, and the crosswalk is now clear. You should:",
              "options": [
                "Wait until the beacon goes dark",
                "Stop, and then go because the crosswalk is clear",
                "Drive through without stopping",
                "Back up"
              ],
              "correct": 1,
              "why": "Alternating flashing red means stop, then proceed only if the crosswalk is clear."
            },
            {
              "q": "The traffic signal at an intersection is completely dark during a power outage. You should:",
              "options": [
                "Treat it as an all-way stop",
                "Go straight through at the speed limit",
                "Treat it as a yield sign",
                "Wait until power returns"
              ],
              "correct": 0,
              "why": "An inoperative signal is treated as an all-way stop: stop, then take turns."
            }
          ],
          "worked": {
            "setup": "You are driving on a four-lane city street with a center turn lane and want to turn left into a store driveway two blocks ahead. Between you and the store there is one signalized intersection with a flashing yellow left arrow, and the curb lane is marked with an arrow and the word ONLY. Plan the trip lane by lane.",
            "walkthrough": "Start in the left through lane, not the curb lane, because the curb lane's ONLY marking means it must turn, and you are going straight through the next intersection. At the signal, the flashing yellow arrow is for drivers turning left there; you are going straight, so you follow the circular signal for your lane. After you cross the intersection, check your mirror and blind spot, signal left, and move into the center two-way left-turn lane only when you are close to the driveway, with enough room to slow down and stop inside it. Watch for a driver coming the other way who may be using the same center lane to turn. Stop in the turn lane, yield to oncoming traffic and to pedestrians on the sidewalk you are crossing, and turn when there is a gap. You used the markings to choose every lane before you needed it."
          },
          "miniScenario": {
            "prompt": "You're waiting on a flashing yellow arrow to turn left. Oncoming traffic is heavy, and the driver behind you honks. A gap opens that might be just big enough. What do you do?",
            "options": [
              "Go now, because the honking driver wants you to.",
              "Wait for a gap you are sure of, or for the light to change; the flashing yellow arrow means you must yield.",
              "Pull into the intersection and stop there to block oncoming traffic."
            ],
            "correct": 1,
            "feedback": {
              "0": {
                "good": false,
                "body": "The driver behind you isn't responsible for the crash if you misjudge the gap; you are. A flashing yellow arrow is a permission to turn only after yielding, and left turns across oncoming traffic are a leading cause of serious intersection crashes."
              },
              "1": {
                "good": true,
                "body": "Right. A flashing yellow arrow means oncoming traffic may have a green light. Turn only when the gap is clearly big enough. A honk costs you nothing; a misjudged left turn can cost a life."
              },
              "2": {
                "good": false,
                "body": "Stopping in the intersection to force oncoming cars to stop puts you directly in their path. Yield from the stop line, and turn only when it is clearly safe."
              }
            }
          }
        },
        {
          "id": "1.11",
          "title": "Controlling traffic flow: signaling, space, passing, turning, and parking",
          "minutes": 30,
          "type": "reading",
          "body": [
            "Traffic flow is the movement of vehicles along a road as a stream. It is managed by traffic control devices, by police officers, and by other people with authority, such as flaggers and school crossing guards, but mostly it depends on drivers being predictable. When every driver signals, keeps a safe gap, and moves at the pace of traffic, the stream flows. When one driver makes a surprise move, everyone behind has to react, and that is when crashes happen.",
            "Signals are how you tell others what you are about to do. Signal every time you turn, change lanes, pull away from a curb or parking space, enter or leave a highway, or pull over. Texas law requires you to signal continuously for at least 100 feet before you turn, and you should turn the signal off when you finish; a forgotten signal still tells other drivers you are about to turn. If your signal lights fail, use hand and arm signals out the driver's window: left arm straight out for a left turn, left arm bent upward for a right turn, and left arm bent downward to stop or slow down. To warn drivers behind you that you are stopping, tap your brakes a few times so the brake lights flash.",
            "Every vehicle has blind spots, areas around it that the mirrors do not show. Before you change lanes or merge, check your mirrors and then turn your head to look over your shoulder into the blind spot. Don't drive in another driver's blind spot, either; either pass them or drop back so they can see you. Large trucks have huge blind spots, called no-zones, alongside, directly behind, and right in front of the cab. A good rule from the DPS handbook: if you can't see the truck driver in the truck's side mirror, the driver can't see you.",
            "The space in front of you is your time to react. The DPS handbook recommends a following interval of at least 2 seconds at 30 mph or less and 4 seconds above 30 mph in good conditions, and calls 4 seconds the best practice for a beginning driver. Add more time on wet roads, at night, in heavy traffic, when you are behind a motorcycle (4 to 6 seconds), or when a large truck blocks your view. To measure it, watch the vehicle ahead pass a fixed object such as a sign, then count 'one-thousand-one, one-thousand-two' until your front bumper reaches the same spot. If you get there before you finish counting, back off.",
            "Passing is one of the riskiest things you will do, because a mistake on a two-lane road can mean a head-on crash. Pass on the left, and only where it is legal and you can see that the lane is clear for the whole maneuver. Texas law prohibits driving on the left side of the road in a no-passing zone, on a hill or curve where you cannot see far enough ahead, within 100 feet of an intersection or railroad crossing, and within 100 feet of a bridge, viaduct, or tunnel. Check mirrors and your blind spot, signal, pass without lingering, and return to your lane only when you can see the car you passed in your rearview mirror.",
            "You may pass on the right only when the road has room for two or more lanes going your way, when you are on a one-way road, or on a paved shoulder when the vehicle ahead is stopped, disabled, or turning left. You may never pass on the right by driving off the pavement. And when someone is passing you, do not speed up. Stay in your lane, ease off slightly if that helps them get back in safely, and move as far right as you safely can on roads without lane markings.",
            "Turns are where a lot of conflicts happen. Decide early, check behind and to both sides, and get into the correct lane well before the turn; if you can't get into the right lane within half a block, go straight and turn somewhere else. Signal at least 100 feet before the turn and slow to a safe turning speed before you start turning. For a right turn, stay close to the right edge and turn into the nearest lane. For a left turn, approach from the lane farthest left for your direction, yield to oncoming traffic, keep your wheels straight while you wait, and finish in the lane where you will interfere least with other traffic. Finish every turn in the proper lane before changing lanes.",
            "Backing up is slow but risky because you can't see much. Back only when it is safe and you won't interfere with other traffic, turn your head to look through the rear window, and use your mirrors and backup camera as helpers, not replacements. Never back up on the main lanes or shoulder of a controlled-access highway, even if you miss your exit; go on to the next one. And never coast downhill with the transmission in neutral, which is illegal because it takes away engine braking and some of your control.",
            "Texas law also says where you may not stop, stand, or park. You may not stop on a sidewalk, in a crosswalk, inside an intersection, on a bridge or in a tunnel, on railroad tracks, or on the road side of a car already parked at the curb (double parking). You may not park in front of a driveway, within 15 feet of a fire hydrant, within 20 feet of a crosswalk at an intersection, within 30 feet of a stop sign, yield sign, or signal on the side of the road, within 20 feet of a fire station driveway (75 feet on the opposite side), or within 50 feet of the nearest rail of a railroad crossing. When you parallel park, your wheels must be within 18 inches of the curb. Parking in a disabled space without a disabled plate or placard costs $500 to $750 for a first offense. Before you leave a parked car, turn off the engine, set the parking brake, remove the key, and on a hill turn your wheels toward the curb, or toward the road's edge if there is no curb, when facing downhill, and away from the curb when facing uphill.",
            "Some vehicles are simply too big for normal traffic rules. Oversize and overweight vehicles, such as trucks carrying wind turbine blades, manufactured homes, or heavy machinery, are larger or heavier than the legal limits and travel under special permits from TxDMV. They may move slowly, take up more than one lane, swing wide on turns, and travel with escort vehicles that display yellow 'OVERSIZE LOAD' signs and flags. Give them plenty of room, never cut in between an escort and the load, follow any directions from escort drivers or flaggers, and pass only where you can see a long, clear stretch of road. Their size makes them look slower than they are, so judge gaps carefully."
          ],
          "keyPoints": [
            "Signal at least 100 feet before turning; hand signals: arm out = left, arm up = right, arm down = stop or slow",
            "Check mirrors and look over your shoulder for blind spots; stay out of truck no-zones",
            "Following interval: at least 4 seconds above 30 mph for a new driver, more in bad conditions or behind motorcycles",
            "No passing in no-passing zones, on hills or curves without clear sight, or within 100 feet of intersections, railroad crossings, bridges, or tunnels",
            "When being passed, do not speed up; never pass on the right by leaving the pavement",
            "Never back up on a controlled-access highway; coasting downhill in neutral is illegal",
            "No parking within 15 ft of a hydrant, 20 ft of a crosswalk, 30 ft of a stop sign or signal, or 50 ft of a railroad crossing",
            "Give oversize loads and their escorts extra room; never cut between an escort and the load"
          ],
          "quiz": [
            {
              "q": "How far before a turn does Texas law require you to signal?",
              "options": [
                "At least 25 feet",
                "At least 100 feet",
                "At least 500 feet",
                "Only when other cars are present"
              ],
              "correct": 1,
              "why": "You must signal continuously for at least 100 feet before turning, whether or not you see other traffic."
            },
            {
              "q": "The hand signal for a right turn is:",
              "options": [
                "Left arm straight out",
                "Left arm bent upward",
                "Left arm bent downward",
                "Waving your hand"
              ],
              "correct": 1,
              "why": "Left arm straight out means a left turn, bent upward means a right turn, and bent downward means stop or slow down."
            },
            {
              "q": "What following interval does the DPS handbook call best practice for a beginning driver above 30 mph?",
              "options": [
                "1 second",
                "2 seconds",
                "4 seconds",
                "10 seconds"
              ],
              "correct": 2,
              "why": "The handbook recommends a 4-second gap above 30 mph in good conditions, and more when conditions are poor."
            },
            {
              "q": "How do you check a blind spot before changing lanes?",
              "options": [
                "Use only the rearview mirror",
                "Check your mirrors, then turn your head and look over your shoulder",
                "Honk and move",
                "Watch the car ahead"
              ],
              "correct": 1,
              "why": "Mirrors leave blind spots. A quick look over your shoulder shows what the mirrors miss."
            },
            {
              "q": "You may NOT drive on the left side of the road to pass:",
              "options": [
                "On a straight road with a broken yellow line",
                "Within 100 feet of an intersection or railroad crossing",
                "When the road ahead is clear",
                "On a one-way street"
              ],
              "correct": 1,
              "why": "Passing on the left is prohibited within 100 feet of an intersection, railroad crossing, bridge, viaduct, or tunnel, and on hills or curves where your view is limited."
            },
            {
              "q": "After passing a car on a two-lane road, when is it safe to return to your lane?",
              "options": [
                "As soon as your front bumper is ahead",
                "When you can see the passed car in your rearview mirror",
                "After counting to one",
                "When the other driver flashes the lights"
              ],
              "correct": 1,
              "why": "Seeing the passed car in your rearview mirror means there is room to move back without cutting it off."
            },
            {
              "q": "Another driver is passing you. You should:",
              "options": [
                "Speed up so they can't cut in",
                "Maintain or slightly reduce speed and let them complete the pass",
                "Move left to block them",
                "Flash your high beams"
              ],
              "correct": 1,
              "why": "Texas law requires you not to speed up while being passed. Make the pass easy and safe."
            },
            {
              "q": "You may pass on the right on a paved shoulder when:",
              "options": [
                "You are in a hurry",
                "The vehicle ahead is turning left, stopped, or disabled",
                "Traffic is moving slowly in all lanes",
                "Never"
              ],
              "correct": 1,
              "why": "Passing on a paved shoulder is allowed only when the vehicle ahead is slowing or stopped, disabled, or preparing to turn left. Never pass by driving off the pavement."
            },
            {
              "q": "You miss your exit on a freeway. You should:",
              "options": [
                "Back up on the shoulder",
                "Stop and wait for a gap",
                "Continue to the next exit",
                "Make a U-turn through the median"
              ],
              "correct": 2,
              "why": "Backing on any part of a controlled-access highway is illegal and extremely dangerous. Take the next exit."
            },
            {
              "q": "How close to a fire hydrant may you park?",
              "options": [
                "5 feet",
                "10 feet",
                "No closer than 15 feet",
                "Anywhere, if you stay in the car"
              ],
              "correct": 2,
              "why": "You may not park within 15 feet of a fire hydrant, occupied or not."
            },
            {
              "q": "When parallel parking, your wheels must be no more than how far from the curb?",
              "options": [
                "6 inches",
                "18 inches",
                "3 feet",
                "Any distance"
              ],
              "correct": 1,
              "why": "Texas requires parallel-parked vehicles to be within 18 inches of the curb."
            },
            {
              "q": "An escorted truck with an OVERSIZE LOAD sign is ahead of you on a two-lane road. What is the safest approach?",
              "options": [
                "Pass right away to get it over with",
                "Cut in between the escort car and the truck",
                "Give it plenty of room and pass only where you can see a long, clear stretch, following any escort directions",
                "Tailgate so the driver knows you want to pass"
              ],
              "correct": 2,
              "why": "Oversize loads are wide and long and may take more than one lane. Patience, space, and following escort drivers keep everyone safe."
            }
          ],
          "worked": {
            "setup": "You're driving 45 mph on a two-lane rural road behind a pickup going 35. The center line is broken yellow. In the distance you see a hill crest and, beyond it, a sign for an intersection. Decide whether, where, and how to pass.",
            "walkthrough": "First, check whether passing is legal here. The broken yellow line on your side allows passing, but the law forbids passing on a hill where you can't see ahead and within 100 feet of an intersection, and a hill crest followed by an intersection is exactly that kind of place. To pass from 35 mph at about 45 mph, you need a long, clear stretch: the pass takes several seconds, and an oncoming car closing at 50 or 60 mph eats up that space fast. So don't pass before the hill. Drop back to a 4-second following interval so you can see around the pickup, wait until you are past the hill and the intersection, and look for a long, straight section with a broken line. Then check your mirrors and blind spot, signal left, pass without lingering, and return to the right lane only when you can see the pickup in your rearview mirror. If the road never opens up, the cost of not passing is a few minutes. The cost of a bad pass can be a head-on crash."
          },
          "miniScenario": {
            "prompt": "You're on a busy street looking for parking near a restaurant. The only open spot at the curb is right in front of a fire hydrant, and you'd only be inside for five minutes. What do you do?",
            "options": [
              "Park there. Five minutes is fine.",
              "Keep looking for a legal spot at least 15 feet from the hydrant, even if it means walking farther.",
              "Park there but leave your hazard lights on."
            ],
            "correct": 1,
            "feedback": {
              "0": {
                "good": false,
                "body": "Parking within 15 feet of a hydrant is illegal for any length of time, because firefighters may need it at any moment. A ticket or a tow is the least of it; a blocked hydrant can cost a building or a life."
              },
              "1": {
                "good": true,
                "body": "Right. The no-parking distances exist so emergency crews can do their jobs: 15 feet from a hydrant, 20 feet from a crosswalk, 30 feet from a stop sign. A short walk is the price of a legal spot."
              },
              "2": {
                "good": false,
                "body": "Hazard lights don't make an illegal spot legal. They also don't help firefighters connect a hose. Find a legal spot."
              }
            }
          }
        },
        {
          "id": "1.12",
          "title": "Controlling traffic flow: speed, lights, freeways, fatigue, and emergencies",
          "minutes": 30,
          "type": "reading",
          "body": [
            "Texas's basic speed law says you may not drive faster than is reasonable and prudent for the conditions, no matter what the sign says. A posted limit is the most you may drive in ideal conditions, not a target. In rain, fog, heavy traffic, construction, or darkness, the safe and legal speed can be well below the limit. You must also not drive so slowly that you block the normal flow of traffic, and some freeways post a minimum speed. If you can't or don't want to drive at least that fast, use another road.",
            "Speed and stopping distance are tied together. The DPS handbook says it takes the average person about 1.5 seconds to see a hazard, react, and get a foot on the brake, and the car keeps moving the whole time. On dry, level pavement with good brakes and tires, the total distance to stop is about 109 feet at 30 mph, 164 feet at 40, 229 feet at 50, 303 feet at 60, and 387 feet at 70. Notice that going from 30 to 60 mph nearly triples the distance. Braking distance grows with the square of your speed, so a little extra speed costs a lot of extra road. On wet or icy pavement, those distances grow even more.",
            "Unless a different limit is posted, Texas law sets these maximums: 30 mph in an urban district, 15 mph in an alley, 15 mph on a beach (and on county roads next to a public beach when the county commissioners court declares it), 70 mph on a numbered state or U.S. highway outside an urban district, including Farm-to-Market and Ranch-to-Market roads, and 60 mph on other roads outside an urban district. State and local authorities can raise or lower limits after traffic studies, and some Texas highways are posted at 75, 80, or even 85 mph. School zones post lower limits while their lights flash. Speed also narrows your vision: parked, you can see 180 degrees or more, but at 20 mph your useful field of vision shrinks to about two-thirds of that, at 40 mph to about two-fifths, and at 60 mph to about one-fifth.",
            "Good drivers adjust before conditions force them to. Think about six things: traffic, weather, visibility, the roadway, your vehicle, and you. Heavy traffic, a storm, a dirty windshield, a gravel road, worn tires, or being tired or upset can each mean slowing down, leaving more space, choosing a different route, or not driving at all. Planning your route ahead of time, checking the weather, and leaving early are part of controlling speed, because they take away the reasons to hurry.",
            "Lights help you see and help others see you. Texas law requires headlights from 30 minutes after sunset until 30 minutes before sunrise, and any time you can't clearly see people or vehicles 1,000 feet ahead. Switch to low beams within 500 feet of an oncoming vehicle and within 300 feet when you are following another vehicle, and use low beams in fog, heavy rain, sleet, snow, or dust, because high beams reflect back into your eyes. Don't overdrive your headlights: at night you should be able to stop within the distance your lights show. If oncoming headlights glare, look down and to the right edge of your lane until they pass.",
            "Freeways are the safest roads per mile, but only if you use them correctly. Plan your entrance, direction, and exit before you start. To enter, use the acceleration lane to reach the speed of traffic, signal, find a gap, and merge; you must yield to vehicles already on the freeway. Once on, stay in the middle of your lane, keep a steady speed, keep at least a 4-second gap, use the right lane if you are slower than traffic and the left lanes to pass, and adjust your speed to let others merge. To exit, move into the exit lane early (exit signs usually appear at least 1,000 yards before the exit) and slow down on the ramp, not on the freeway. Many Texas freeways also have frontage roads with their own right-of-way rules.",
            "Fatigue is a hidden danger, especially on long, straight highways. The steady hum of the engine, wind, and tires can lull you into highway hypnosis, a drowsy, unaware state where you are looking at the road but not really seeing it. Warning signs include yawning, heavy eyelids, drifting out of your lane, and not remembering the last few miles. The handbook advises stopping at least every two hours or every 100 miles, driving no more than eight hours in a day, keeping your eyes moving between near and far, and keeping fresh air in the car. If you are drowsy, coffee and loud music won't fix it. Pull off somewhere safe and rest, or let someone else drive.",
            "If your vehicle breaks down, get it off the road if you possibly can; a car with a flat tire can be driven slowly onto the shoulder. Turn on your hazard lights, and at night also turn on the interior lights. Raise the hood or tie a white cloth to the antenna or door handle to show you need help, use reflective triangles or flares if you have them, and call for help. If you can't get the car off the road, get everyone out and well away from traffic. Standing beside or behind a disabled car is one of the most dangerous places to be.",
            "Know what to do in an emergency before you face one. In a skid, ease off the gas, don't slam the brakes, and steer in the direction you want the car to go, then straighten the wheels gently as you regain control. If your brakes fail, pump them (unless you have anti-lock brakes), shift to a lower gear, and apply the parking brake gradually so you don't lock the wheels. If you run off the pavement, grip the wheel, ease off the gas, brake gently, and steer back only when you have slowed and checked traffic. In a blowout, hold the wheel firmly, take your foot off the gas, steer straight, and brake gently once the car is under control. On a long, steep downhill, shift to a lower gear to let the engine help slow you, and never coast in neutral.",
            "Winter and flood conditions call for extra care. Ice forms first on bridges, overpasses, and shaded spots, even when the rest of the road looks clear. On ice or snow there is no 'safe' speed: start slowly, test your brakes gently, double your following distance, and make every input smooth. Floods are more common in Texas, and nearly half of flash-flood deaths in the U.S. are vehicle-related. Six inches of water reaches the bottom of most cars, a foot of water can float many cars, and two feet of rushing water can carry away pickups and SUVs. Turn Around Don't Drown. Driving around a barricade at a flooded road is a Class B misdemeanor.",
            "Work zones combine many of these risks. A construction or maintenance work zone is a stretch of road where crews are building, repairing, or maintaining the road or nearby utilities, marked by orange signs, cones, barrels, and flaggers. Lanes shift and narrow, traffic stops suddenly, and workers stand just feet from moving cars. According to TDLR, Texas work zones saw about 27,900 crashes and 215 deaths in 2024. Most victims are drivers and passengers, not workers. Slow down to the posted work-zone limit, keep a long following distance, put the phone away, don't change lanes inside the zone unless directed, and obey flaggers. Fines double when workers are present, and a crash that injures or kills someone in a work zone can bring criminal charges."
          ],
          "keyPoints": [
            "Basic speed law: never faster than is reasonable and prudent for conditions, even under the limit",
            "Stopping distance on dry pavement: about 109 ft at 30 mph, 164 at 40, 229 at 50, 303 at 60, 387 at 70",
            "Default limits: 30 urban, 15 alley, 15 beach, 70 numbered highways outside urban areas, 60 other rural roads",
            "Headlights from 30 minutes after sunset to 30 minutes before sunrise, or when you can't see 1,000 feet",
            "Dim high beams within 500 ft of oncoming traffic and 300 ft when following",
            "Freeways: yield when entering, keep 4 seconds, move to the exit lane early, slow down on the ramp",
            "Fight highway hypnosis: stop every 2 hours or 100 miles; no more than 8 hours of driving a day",
            "Turn Around Don't Drown; work-zone fines double when workers are present"
          ],
          "quiz": [
            {
              "q": "Texas's basic speed law means:",
              "options": [
                "You may always drive at the posted limit",
                "You may not drive faster than is reasonable and prudent for conditions",
                "You may go 5 mph over the limit",
                "Speed limits apply only during the day"
              ],
              "correct": 1,
              "why": "The posted limit is a maximum for good conditions. Rain, fog, traffic, or darkness can make a lower speed the legal one."
            },
            {
              "q": "According to the DPS handbook, about how many feet does it take to stop from 60 mph on dry pavement?",
              "options": [
                "About 100 feet",
                "About 160 feet",
                "About 300 feet",
                "About 600 feet"
              ],
              "correct": 2,
              "why": "At 60 mph, reaction plus braking takes about 303 feet, roughly the length of a football field."
            },
            {
              "q": "Unless otherwise posted, what is the speed limit in a Texas urban district?",
              "options": [
                "25 mph",
                "30 mph",
                "35 mph",
                "45 mph"
              ],
              "correct": 1,
              "why": "The default limit in an urban district is 30 mph, and 15 mph in an alley."
            },
            {
              "q": "What is the speed limit on a Texas public beach unless otherwise posted?",
              "options": [
                "10 mph",
                "15 mph",
                "25 mph",
                "35 mph"
              ],
              "correct": 1,
              "why": "Texas sets a 15 mph limit on beaches, and on county roads next to a public beach when the county declares it."
            },
            {
              "q": "How does speed affect your field of vision?",
              "options": [
                "It widens it",
                "It narrows it, to about one-fifth of normal at 60 mph",
                "It has no effect",
                "It only matters at night"
              ],
              "correct": 1,
              "why": "The faster you go, the narrower your useful field of vision, so hazards at the edges are easier to miss."
            },
            {
              "q": "When must you turn on your headlights in Texas?",
              "options": [
                "Only after full dark",
                "From 30 minutes after sunset to 30 minutes before sunrise, and when you can't see 1,000 feet ahead",
                "Only on highways",
                "Only when it rains"
              ],
              "correct": 1,
              "why": "Headlights are required in that window and whenever visibility drops so you can't clearly see people or vehicles 1,000 feet away."
            },
            {
              "q": "You must switch from high beams to low beams when an oncoming vehicle is within:",
              "options": [
                "100 feet",
                "300 feet",
                "500 feet",
                "1,000 feet"
              ],
              "correct": 2,
              "why": "Dim within 500 feet of an oncoming vehicle and within 300 feet when following one."
            },
            {
              "q": "When entering a freeway from an on-ramp, you should:",
              "options": [
                "Stop at the end of the ramp and wait",
                "Use the acceleration lane to match traffic speed and yield to vehicles already on the freeway",
                "Expect freeway traffic to let you in",
                "Enter at a slow speed"
              ],
              "correct": 1,
              "why": "Vehicles already on the freeway have the right-of-way. Build speed in the acceleration lane, signal, and merge into a gap."
            },
            {
              "q": "What is highway hypnosis?",
              "options": [
                "A trick for staying alert",
                "A drowsy, unaware state caused by long, monotonous driving",
                "A type of road sign",
                "A cruise-control setting"
              ],
              "correct": 1,
              "why": "The steady sounds and sights of a long highway drive can make you drowsy while your eyes are still open. Stop at least every two hours or 100 miles."
            },
            {
              "q": "Your car starts to skid on a wet road. You should:",
              "options": [
                "Slam on the brakes",
                "Ease off the gas and steer in the direction you want to go",
                "Accelerate hard",
                "Turn the wheel sharply the opposite way"
              ],
              "correct": 1,
              "why": "Hard braking makes a skid worse. Ease off the gas, steer where you want to go, and straighten gently as the tires regain grip."
            },
            {
              "q": "A tire blows out at highway speed. What should you do first?",
              "options": [
                "Brake hard immediately",
                "Hold the wheel firmly, ease off the gas, and steer straight",
                "Swerve to the shoulder",
                "Shift into neutral and coast"
              ],
              "correct": 1,
              "why": "Keep control first: firm grip, foot off the gas, straight steering. Brake gently once the car is stable."
            },
            {
              "q": "About how much moving water can float many cars?",
              "options": [
                "One inch",
                "About 12 inches",
                "Six feet",
                "Cars cannot float"
              ],
              "correct": 1,
              "why": "Six inches reaches the bottom of most cars, about a foot can float many cars, and two feet of rushing water can carry away trucks and SUVs."
            }
          ],
          "worked": {
            "setup": "It's raining at night. You're on a two-lane highway with a posted limit of 70 mph, and your headlights light up about 250 feet ahead on low beam. Use the numbers from this chapter to choose a safe speed.",
            "walkthrough": "Start with the rule that you must be able to stop within the distance you can see. On dry pavement, the handbook's numbers say stopping takes about 164 feet at 40 mph and about 229 feet at 50 mph. At 70 mph it takes about 387 feet, much more than the 250 feet your lights show, so 70 would mean driving blind past the end of your lights. Rain makes it worse, because wet pavement lengthens braking distance, so even 50 mph, which needs about 229 feet on dry pavement, leaves too little margin. Something around 40 to 45 mph keeps your stopping distance inside your sight distance with some room for the wet road. The posted 70 is the maximum for ideal conditions; the basic speed law makes the slower speed the legal and safe choice tonight. Add a longer following gap, and dim your lights for oncoming traffic within 500 feet."
          },
          "miniScenario": {
            "prompt": "You're on an unfamiliar freeway and realize, just as you pass it, that the exit you needed is behind you. Traffic is light. What do you do?",
            "options": [
              "Stop on the shoulder and back up to the exit.",
              "Continue to the next exit, then turn around on surface streets or use the frontage road.",
              "Cross the gore stripes quickly to catch the ramp."
            ],
            "correct": 1,
            "feedback": {
              "0": {
                "good": false,
                "body": "Backing up on any part of a controlled-access highway is illegal, and drivers behind you don't expect a car moving toward them at freeway speeds. Missing an exit is a small problem; this turns it into a big one."
              },
              "1": {
                "good": true,
                "body": "Right. A missed exit costs a few minutes. Take the next exit and come back, often on a Texas frontage road. Planning exits before you start the trip makes this rare."
              },
              "2": {
                "good": false,
                "body": "The striped gore area between the freeway and the ramp is a no-driving zone, and swerving across it at the last second is a common cause of crashes, including crashes into the barriers at the tip of the gore."
              }
            }
          }
        },
        {
          "id": "1.13",
          "title": "Alcohol, other drugs, and Texas law",
          "minutes": 29,
          "type": "reading",
          "body": [
            "This topic is in Module One because the law applies to you from your first day behind the wheel, and because Texas has zero tolerance for alcohol for anyone under 21. Module 7 goes deeper into how impairment works. Here you will learn the legal definitions, the offenses, and the penalties, so you can make the decision about alcohol and drugs long before anyone hands you a drink or a set of keys.",
            "Under the Texas Penal Code, a person is intoxicated in either of two ways: by not having the normal use of their mental or physical faculties because of alcohol, a drug, a controlled substance, or any combination of these; or by having a blood alcohol concentration (BAC) of 0.08 or more. The first definition matters as much as the second. You can be arrested for driving while intoxicated with a BAC below 0.08, or with no alcohol at all, if a drug has taken away your normal control. And because you are under 21, any detectable amount of alcohol while driving is already an offense.",
            "Alcohol is a depressant. One of its first effects is on judgment, which is why someone who has been drinking often feels fine to drive. Then it slows reaction time, blurs and narrows vision, weakens coordination, and makes it hard to judge the speed and distance of other vehicles. Other drugs do damage too. Marijuana affects concentration, judgment, and perception. Stimulants such as cocaine and amphetamines can cause lapses in attention and risky, edgy driving. Sedatives and tranquilizers make drivers drowsy, and many over-the-counter medicines, such as antihistamines and cold remedies, cause drowsiness as well; read the labels. Mixing drugs, especially with alcohol, multiplies the effects.",
            "A standard drink, meaning a 12-ounce beer, a 5-ounce glass of wine, or a mixed drink with 1.5 ounces of liquor, contains about the same amount of alcohol. The body removes roughly one drink per hour, and nothing speeds that up: not coffee, not a cold shower, not exercise. Only time sobers a person up. The DPS handbook's chart shows how fast BAC rises: a 120-pound person who has two drinks can reach about 0.06, and three drinks can push them to about 0.09, over the adult legal limit. Body weight, food, medications, and health all change the numbers, which is why no one can safely guess their own BAC.",
            "For anyone under 21, the law says no. A minor may not buy or try to buy alcohol, possess it, consume it, or lie about being 21, including by showing a fake or borrowed ID. A first conviction is a Class C misdemeanor with a fine of up to $500, 8 to 12 hours of community service, a required alcohol awareness course, and a 30-day license suspension (or a 30-day delay in getting a license if you don't have one yet). A second offense brings a 60-day suspension and 20 to 40 hours of community service. A third offense at 17 or older becomes a Class B misdemeanor with a fine of $250 to $2,000, possible jail time, and a 180-day suspension. Adults who furnish alcohol to a minor face up to $4,000 and a year in jail.",
            "Driving Under the Influence by a minor (DUI) means a person under 21 driving in a public place with any detectable amount of alcohol in their system, even if they are not intoxicated. A first offense is a Class C misdemeanor with a fine of up to $500, 20 to 40 hours of community service, and an alcohol awareness course, which a parent may also have to attend. A third offense at 17 or older becomes a Class B misdemeanor with up to 180 days in jail and a one-year license suspension. The same zero-tolerance rule applies to operating a boat or watercraft.",
            "Driving While Intoxicated (DWI) applies at any age. A first DWI is a Class B misdemeanor with a fine of up to $2,000, 72 hours to 180 days in jail, and loss of your license for up to a year. Having an open container of alcohol in the car raises the minimum jail time to six days. A second DWI is a Class A misdemeanor with up to $4,000 and 30 days to a year in jail, and a third is a felony with 2 to 10 years in prison. DWI with a passenger under 15 is a state jail felony. If an intoxicated driver causes serious bodily injury, the charge is intoxication assault, a third-degree felony with 2 to 10 years in prison. If someone dies, it is intoxication manslaughter, a second-degree felony with 2 to 20 years.",
            "Texas's open container law makes it illegal to have an open container of alcohol in the passenger area of a motor vehicle on a public highway, whether the vehicle is moving, stopped, or parked. The fine is up to $500. If the driver is also charged with DWI, the open container makes the minimum jail time longer. Public intoxication, meaning being intoxicated in a public place to the point of endangering yourself or others, is a separate offense, and for anyone under 21 it also brings the minor penalties and a license suspension.",
            "Texas has an implied consent law: by driving on Texas roads, you have already agreed to give a breath or blood sample if you are arrested for DWI, or, if you are under 21, if an officer believes you have any detectable alcohol in your system. Refusing has its own penalty through Administrative License Revocation (ALR), a DPS process separate from any criminal case. Refusing the test suspends your license for 180 days, or two years if you have refused before. An adult whose test shows 0.08 or more loses the license for 90 days on a first offense. A minor whose test shows any detectable alcohol loses it for 60 days the first time, 120 days the second, and 180 days after that. You can ask for a hearing to contest the suspension, but the deadline is short, so read the notice right away. Getting the license back after an ALR suspension costs a $125 reinstatement fee.",
            "Improper use of a driver license connects to all of this. Lending your license, using someone else's, carrying more than one, or displaying a fake or altered license brings an automatic suspension, and using a fake ID to buy alcohol adds the minor's alcohol penalties on top. The most reliable way to avoid every penalty in this chapter is a plan made in advance: decide now that you won't drink or use drugs and drive, and that you won't ride with anyone who has. Agree with your parent that you can call for a ride at any hour with no questions asked that night. Zero tolerance isn't only a law; it's the decision that protects your license and your life."
          ],
          "keyPoints": [
            "Intoxicated = loss of normal mental or physical faculties from alcohol or drugs, OR a BAC of 0.08 or more",
            "Under 21: zero tolerance; any detectable alcohol while driving is DUI by a minor",
            "Minor in possession, purchase, consumption, or fake ID, 1st offense: up to $500, 8–12 h community service, alcohol course, 30-day suspension",
            "DWI 1st offense: up to $2,000, 72 hours to 180 days in jail, license loss; open container raises the minimum to 6 days",
            "Intoxication assault (serious injury) is a 3rd-degree felony; intoxication manslaughter (death) is a 2nd-degree felony",
            "Open container in the passenger area of a vehicle on a public highway: fine up to $500",
            "Implied consent: refusing a breath or blood test means a 180-day ALR suspension (2 years if refused before)",
            "Only time sobers you up: about one standard drink per hour"
          ],
          "quiz": [
            {
              "q": "In Texas, a person is legally intoxicated when:",
              "options": [
                "Their BAC is 0.08 or more, or they have lost the normal use of mental or physical faculties from alcohol or drugs",
                "Their BAC is exactly 0.10",
                "They have had more than three drinks",
                "They feel drunk"
              ],
              "correct": 0,
              "why": "Texas uses both definitions. You can be intoxicated below 0.08 if alcohol or drugs have taken away your normal control."
            },
            {
              "q": "For a driver under 21, how much alcohol in the system is legal while driving?",
              "options": [
                "Up to 0.08",
                "Up to 0.04",
                "Up to 0.02",
                "Any detectable amount is an offense"
              ],
              "correct": 3,
              "why": "Texas zero tolerance makes driving with any detectable amount of alcohol an offense for anyone under 21."
            },
            {
              "q": "Which of these will sober up a person who has been drinking?",
              "options": [
                "Black coffee",
                "A cold shower",
                "Exercise",
                "Only time"
              ],
              "correct": 3,
              "why": "The body removes about one drink per hour, and nothing speeds that up."
            },
            {
              "q": "A 12-ounce beer, a 5-ounce glass of wine, and a drink with 1.5 ounces of liquor:",
              "options": [
                "Contain about the same amount of alcohol",
                "Contain very different amounts",
                "Are legal for minors in small amounts",
                "Don't affect driving"
              ],
              "correct": 0,
              "why": "Each is one standard drink with roughly the same alcohol content."
            },
            {
              "q": "What is the penalty for a first conviction of minor in possession of alcohol?",
              "options": [
                "A warning only",
                "Up to $500, 8–12 hours of community service, an alcohol awareness course, and a 30-day license suspension",
                "Five years in prison",
                "A $25 fine"
              ],
              "correct": 1,
              "why": "It is a Class C misdemeanor with those penalties, and the suspension applies even if you don't have a license yet."
            },
            {
              "q": "A first-offense DWI in Texas is punishable by:",
              "options": [
                "A $50 fine",
                "Up to $2,000, 72 hours to 180 days in jail, and license suspension",
                "Community service only",
                "A warning letter"
              ],
              "correct": 1,
              "why": "A first DWI is a Class B misdemeanor. An open container raises the minimum jail time to six days."
            },
            {
              "q": "An intoxicated driver causes a crash that kills someone. The charge is:",
              "options": [
                "Public intoxication",
                "Intoxication assault",
                "Intoxication manslaughter, a second-degree felony",
                "Open container"
              ],
              "correct": 2,
              "why": "Intoxication manslaughter is a second-degree felony with 2 to 20 years in prison. Intoxication assault is the charge for serious bodily injury."
            },
            {
              "q": "Texas's open container law applies:",
              "options": [
                "Only while the car is moving",
                "In the passenger area of a vehicle on a public highway, whether moving, stopped, or parked",
                "Only to the driver",
                "Only at night"
              ],
              "correct": 1,
              "why": "An open container in the passenger area is illegal whether the vehicle is moving, stopped, or parked on a public highway."
            },
            {
              "q": "What does Texas's implied consent law mean?",
              "options": [
                "You agree to a vehicle search at any time",
                "By driving, you have agreed to give a breath or blood sample if lawfully arrested for DWI",
                "Your parents consent to your tickets",
                "You may refuse any test with no penalty"
              ],
              "correct": 1,
              "why": "Driving on Texas roads carries implied consent to a breath or blood test. Refusing leads to an automatic license suspension."
            },
            {
              "q": "What happens if you refuse a breath or blood test for the first time?",
              "options": [
                "Nothing",
                "A 30-day suspension",
                "A 180-day license suspension",
                "A lifetime ban"
              ],
              "correct": 2,
              "why": "A first refusal brings a 180-day ALR suspension, or two years if you have refused before."
            },
            {
              "q": "A minor's breath test shows a small but detectable amount of alcohol, below 0.08. On a first offense, the ALR suspension is:",
              "options": [
                "No suspension",
                "60 days",
                "2 years",
                "Permanent"
              ],
              "correct": 1,
              "why": "For a minor, a detectable amount means a 60-day suspension the first time, 120 days the second, and 180 days after that."
            },
            {
              "q": "Which common medicine can make driving dangerous?",
              "options": [
                "Only illegal drugs",
                "Antihistamines and cold remedies that cause drowsiness",
                "Vitamins",
                "None; medicine is always safe"
              ],
              "correct": 1,
              "why": "Many over-the-counter medicines cause drowsiness. Read labels and ask a pharmacist before driving."
            }
          ],
          "worked": {
            "setup": "Alex, 17, had one beer at a friend's house two hours ago, feels completely normal, and wants to drive home. Alex weighs about 140 pounds. Work out Alex's legal situation if stopped on the way home.",
            "walkthrough": "Start with the law for minors: because Alex is under 21, the question isn't whether Alex is drunk; it's whether any alcohol is detectable. One beer for a 140-pound person can produce a BAC around 0.03, according to the DPS chart, and the body removes only about one drink per hour, so two hours later some alcohol may still be detectable. If an officer stops Alex for anything, smells alcohol, and asks for a breath test, implied consent applies. Refusing means a 180-day suspension. Testing with any detectable amount means a 60-day ALR suspension, plus a DUI-by-a-minor charge: up to $500, 20 to 40 hours of community service, and an alcohol awareness course. And 'feeling normal' is exactly what alcohol does to judgment first. The decision that avoids all of this is the one made before the first drink: don't drink, or don't drive. Tonight, Alex should call a parent for a ride."
          },
          "miniScenario": {
            "prompt": "You're at a party and your ride, a friend who is 19, has been drinking. They say they've only had 'a couple' and they're fine. It's 11 p.m. What do you do?",
            "options": [
              "Ride with them; they seem okay and they know the way.",
              "Don't ride with them. Call a parent or another sober adult for a ride, and try to keep your friend from driving.",
              "Drive their car yourself even though you only have a learner license."
            ],
            "correct": 1,
            "feedback": {
              "0": {
                "good": false,
                "body": "At 19, any detectable alcohol makes their driving illegal, and 'a couple' of drinks impairs judgment first, which is why they feel fine. Riding with an impaired driver is one of the most common ways teens die in crashes."
              },
              "1": {
                "good": true,
                "body": "Right. A plan made ahead of time, like a parent who will pick you up with no questions asked that night, is what makes this easy. Helping your friend find another way home could save their life too."
              },
              "2": {
                "good": false,
                "body": "A learner license requires a licensed adult 21 or older beside you, and a 19-year-old who has been drinking doesn't qualify. You would be driving illegally at night with an impaired passenger. Call for a ride instead."
              }
            }
          }
        },
        {
          "id": "1.14",
          "title": "Sharing the road with every kind of road user",
          "minutes": 28,
          "type": "reading",
          "body": [
            "The highway transportation system isn't only cars. You share it with pedestrians, cyclists, motorcyclists, large trucks and buses, light-rail trains, farm equipment, people on horseback, horse-drawn wagons, scooters, neighborhood electric vehicles, road workers, and emergency responders. Some of them are vulnerable road users: people who have no metal shell around them, such as pedestrians, cyclists, motorcyclists, scooter riders, horseback riders, and road workers. In a crash with a car they almost always lose, so the law and common sense put the burden of care on the driver of the larger vehicle.",
            "A bicycle is a vehicle under Texas law, and a cyclist has the same rights and duties as any driver, including obeying signals and signs. Cyclists who are slower than traffic must ride as far right as practicable, but they may take the full lane when passing, preparing to turn left, avoiding hazards such as debris, parked cars, or potholes, or when the lane is too narrow (less than 14 feet) for a car and a bike to share side by side. Give cyclists a wide berth when you pass, and pass only when you can do it safely; several Texas cities require a specific passing distance. The most common driver-caused bike crashes are turning left in front of an oncoming cyclist, turning right across a cyclist's path, and pulling out from a stop sign without yielding. Before you open your door on a street, check your mirror for cyclists so you don't 'door' one.",
            "Motorcyclists also have all the rights of other drivers, and the DPS handbook says they are about 35 times more likely than car occupants to die in a crash. Drivers often look for cars and miss motorcycles, which are smaller and harder to judge for speed and distance. The most common car-motorcycle crash is a car turning left in front of an oncoming motorcycle. Always take a second look for motorcycles before turning or changing lanes, give a motorcycle the full width of a lane, never share a lane with one, and leave 4 to 6 seconds of following distance. Motorcycle turn signals often don't cancel themselves, so wait until the rider actually starts to turn. In Texas, riders under 21 must wear a helmet.",
            "Large trucks and buses can't stop, turn, or see the way cars do. A car at 55 mph can stop in about 240 feet, while a fully loaded tractor-trailer may need more than 400 feet. Stay out of their no-zones beside and behind them, pass quickly on the left, and move back in only when you can see the whole front of the truck in your rearview mirror. Never cut in front of a truck, especially before an exit or a lane closure. Trucks make wide right turns and may swing left first, leaving a gap on the right; never try to squeeze into it. Dim your high beams when following a truck at night, and leave extra room when stopped behind one on a hill.",
            "Light-rail trains run on or beside the street in several Texas cities, and they are much quieter than you'd expect. They can't stop quickly or swerve. Never drive, stop, or park on the tracks, cross only at designated crossings, obey crossing gates and signals, and never turn in front of an approaching train. Never drive around lowered gate arms, and remember that trains travel in both directions.",
            "Several small vehicles have their own rules. A neighborhood electric vehicle (NEV), which has a top speed of about 35 mph, may only be driven on streets with a posted limit of 45 mph or less. A motor-assisted scooter may only be operated on streets with a posted limit of 35 mph or less, and on paths set aside for bicycles. Electric personal assistive mobility devices, such as Segways, may be used on sidewalks, bike paths, and, in limited cases, on roads with limits of 30 mph or less. Expect all of these to be slower than you, and give them room.",
            "Rural Texas roads add animals and machinery. A person riding a horse or driving an animal-drawn vehicle on a road has the same rights and duties as the driver of a vehicle. When you meet one, slow down early, pass slowly and with plenty of space, and don't honk or rev your engine, which can spook the animal. Farm tractors, combines, and road equipment may display the orange-and-red slow-moving vehicle emblem, travel at 25 mph or less, and be wider than the lane. Be patient, and pass only where the road is clear and it is legal.",
            "Pedestrians are the most vulnerable road users of all. Pedestrians must use sidewalks when available, walk facing traffic on the left side of the road when there's no sidewalk, and yield to vehicles when crossing outside a crosswalk. But your duty to avoid hitting a pedestrian never goes away. Watch for children, older adults, people using wheelchairs, and people with white canes or assistance animals. Never pass a vehicle that has stopped at a crosswalk, and be extra careful in parking lots, near schools and parks, and at night.",
            "Cooperation runs both ways. Make your intentions clear with early signals and a steady lane position, make eye contact with pedestrians and cyclists when you can, and don't assume they see you. When someone else makes a mistake, such as a cyclist rolling a stop sign or a pedestrian stepping out, your job is to avoid the crash, not to prove who was right. The law requires every driver to use due care to protect other road users, even when they are in the wrong."
          ],
          "keyPoints": [
            "Vulnerable road users (pedestrians, cyclists, motorcyclists, scooter and horseback riders, workers) have no protective shell; drivers carry the burden of care",
            "Bicycles are vehicles; cyclists may take the full lane to pass, turn left, avoid hazards, or when the lane is under 14 feet wide",
            "Check for cyclists before opening a door; never turn across a cyclist's path",
            "Look twice for motorcycles, give them a full lane and 4–6 seconds; riders under 21 must wear a helmet",
            "Loaded trucks need 400+ feet to stop from 55 mph; stay out of no-zones and never cut in front",
            "Light rail is quiet and can't swerve; never stop on tracks or go around gates",
            "NEVs only on roads posted 45 mph or less; motor-assisted scooters only on roads posted 35 mph or less",
            "Horseback riders and animal-drawn vehicles have drivers' rights and duties; pass slowly and quietly"
          ],
          "quiz": [
            {
              "q": "Under Texas law, a bicycle is:",
              "options": [
                "A toy that must stay on the sidewalk",
                "A vehicle whose rider has the same rights and duties as other drivers",
                "Allowed only in bike lanes",
                "Exempt from traffic signals"
              ],
              "correct": 1,
              "why": "A cyclist has the rights and responsibilities of a vehicle driver, including obeying signs and signals."
            },
            {
              "q": "When may a cyclist ride in the middle of the lane?",
              "options": [
                "Never",
                "When passing, preparing to turn left, avoiding hazards, or when the lane is too narrow to share",
                "Only on weekends",
                "Only with a police escort"
              ],
              "correct": 1,
              "why": "Slower cyclists keep right only when the lane can be safely shared side by side. Otherwise they may take the full lane."
            },
            {
              "q": "What is the most common crash between a car and a motorcycle?",
              "options": [
                "A motorcycle rear-ending a car",
                "A car turning left in front of an oncoming motorcycle",
                "Two motorcycles colliding",
                "A motorcycle hitting a parked car"
              ],
              "correct": 1,
              "why": "Drivers misjudge a motorcycle's speed and distance or don't see it at all. Look twice before every left turn."
            },
            {
              "q": "How much following distance should you leave behind a motorcycle?",
              "options": [
                "1 second",
                "2 seconds",
                "4 to 6 seconds",
                "None; motorcycles are slow"
              ],
              "correct": 2,
              "why": "A motorcycle can stop quickly, and the rider may need room to react to the road. Give at least 4 to 6 seconds."
            },
            {
              "q": "Can a car share a lane side by side with a motorcycle?",
              "options": [
                "Yes, if the lane is wide",
                "No; a motorcycle is entitled to the full width of the lane",
                "Only on freeways",
                "Only in heavy traffic"
              ],
              "correct": 1,
              "why": "Motorcyclists need the whole lane to maneuver safely. Never squeeze in beside one."
            },
            {
              "q": "A tractor-trailer signals right and swings left, leaving a gap on its right. You should:",
              "options": [
                "Squeeze into the gap on the right",
                "Wait behind it; it is making a wide right turn",
                "Honk and pass on the right",
                "Pass on the left quickly"
              ],
              "correct": 1,
              "why": "Trucks need extra room for right turns. A car in that gap can be crushed when the truck completes the turn."
            },
            {
              "q": "A fully loaded tractor-trailer at 55 mph may need how much distance to stop?",
              "options": [
                "About 100 feet",
                "About 200 feet",
                "More than 400 feet",
                "The same as a car"
              ],
              "correct": 2,
              "why": "The handbook says a car at 55 mph stops in about 240 feet, but a loaded truck may need more than 400 feet. Never cut in front of one."
            },
            {
              "q": "A neighborhood electric vehicle (NEV) may be driven on streets with a posted speed limit of:",
              "options": [
                "Any speed",
                "45 mph or less",
                "55 mph or less",
                "70 mph or less"
              ],
              "correct": 1,
              "why": "NEVs, with a top speed of about 35 mph, are limited to streets posted at 45 mph or less."
            },
            {
              "q": "A motor-assisted scooter may be ridden on streets with a posted limit of:",
              "options": [
                "35 mph or less",
                "45 mph or less",
                "55 mph or less",
                "Any speed"
              ],
              "correct": 0,
              "why": "Motor-assisted scooters are limited to streets posted at 35 mph or less, plus paths set aside for bicycles."
            },
            {
              "q": "You come up behind a person riding a horse on a country road. You should:",
              "options": [
                "Honk so the rider knows you are there",
                "Slow down, pass slowly with plenty of room, and avoid honking or revving",
                "Pass quickly to get by",
                "Follow closely until the rider moves off the road"
              ],
              "correct": 1,
              "why": "Horseback riders have drivers' rights and duties on the road, and a startled horse is dangerous to everyone."
            },
            {
              "q": "Before opening your car door on a city street, you should:",
              "options": [
                "Open it quickly",
                "Check your mirror and look back for cyclists and traffic",
                "Honk first",
                "Turn on your hazard lights"
              ],
              "correct": 1,
              "why": "A door opened into a cyclist's path, called 'dooring,' can throw the rider into traffic."
            },
            {
              "q": "In Texas, motorcycle riders must wear a helmet if they are:",
              "options": [
                "Under 21",
                "Over 65",
                "Riding at night",
                "Carrying a passenger"
              ],
              "correct": 0,
              "why": "Texas requires helmets for motorcycle riders and passengers under 21."
            }
          ],
          "worked": {
            "setup": "You're driving on a two-lane city street posted at 35 mph. Ahead, a cyclist is riding near the right edge, a parked delivery truck is just ahead of the cyclist, and an oncoming car is approaching. You want to turn right at the next corner, about 150 feet past the truck. Plan the next few seconds.",
            "walkthrough": "Predict the cyclist's next move first. The parked truck is a hazard in their path, so they will likely move left into the lane to go around it, and the law allows them to. With an oncoming car, you can't give the cyclist enough room by moving left, so ease off the gas and stay behind the cyclist instead of trying to squeeze past. Once the truck and the oncoming car are behind you, check your mirror, and pass only if you can give the cyclist a wide berth and finish well before your turn. If not, stay behind. For your right turn, signal at least 100 feet before the corner, check your mirror and your right blind spot for the cyclist, and merge toward the curb behind them rather than turning across their path. The cost of waiting is a few seconds. The cost of a right hook is a cyclist under your car."
          },
          "miniScenario": {
            "prompt": "You're waiting to turn left at a green light. The oncoming lane looks empty except for a single headlight far away that seems to be moving slowly. Your friend says, 'Go, you have time.' What do you do?",
            "options": [
              "Go immediately; it's just one headlight.",
              "Take a second look. A single headlight could be a motorcycle moving faster than it seems, so wait until you are sure of its speed and distance.",
              "Flash your lights to tell the vehicle to stop."
            ],
            "correct": 1,
            "feedback": {
              "0": {
                "good": false,
                "body": "A single headlight is often a motorcycle, and drivers routinely underestimate a motorcycle's speed because it is so small. A left turn in front of a motorcycle is the most common car-motorcycle crash."
              },
              "1": {
                "good": true,
                "body": "Right. Look twice, especially before a left turn. Waiting a few seconds until you are sure is how you avoid the crash type that kills the most motorcyclists."
              },
              "2": {
                "good": false,
                "body": "Flashing your lights doesn't give you the right-of-way, and the rider may read it as a signal that you are about to turn. Yield to oncoming traffic until it is clearly safe."
              }
            }
          }
        },
        {
          "id": "1.15",
          "title": "Cooperating on the road: belts, cargo, crashes, and traffic stops",
          "minutes": 30,
          "type": "reading",
          "body": [
            "A defensive driver protects themselves and others from dangerous and unexpected situations. The DPS handbook describes four habits: stay alert and keep your eyes moving, look for trouble spots developing all around you, have a plan of action, and know that the law requires drivers to protect each other from their own mistakes. DPS also lists the keys to safe driving: good vision, obeying traffic laws, proper care of your vehicle, courtesy (safety comes before the right-of-way), proper signaling, and fitness to drive, meaning you let someone else drive if you are not physically or mentally alert.",
            "Seat belts are the single most effective way to survive a crash. Texas law requires the driver and every passenger, of any age and in any seat, to be buckled if the seat has a belt, in cars, pickups, and SUVs alike. Children younger than 8 must ride in a federally approved child safety seat or booster unless they are at least 4 feet 9 inches tall. Your chances of being killed are about five times greater if you are thrown from the vehicle. A driver can be fined $25 to $50 for not wearing a belt, $100 to $200 for each unbelted passenger under 17, and $25 to $250 for a child under 8 who isn't properly secured. As the driver, it is your job to make sure everyone is buckled before you move.",
            "Pickup beds are not seats. It is an offense to drive a pickup or flatbed truck, or to tow an open flatbed trailer, with a child younger than 18 riding in the bed, and the fine is $25 to $200. There are narrow defenses, such as a parade, an emergency, moving farmworkers between fields on farm-to-market or county roads, a permitted hayride, or when the truck is the household's only vehicle. You also may not tow a boat or personal watercraft with anyone under 18 riding in it.",
            "Anything you carry must stay in or on your vehicle. A load of loose material such as dirt, sand, gravel, mulch, or yard waste must be enclosed by the bed's sides and tailgate and covered with a secured tarp, so nothing can blow or spill onto the road. When you tow a trailer with a car or light truck, safety chains must connect the trailer to the towing vehicle so it can't break free. If one vehicle tows another with a chain, rope, or cable, the connection may be no longer than 15 feet and must have a white flag at least 12 inches square on it. Loose cargo inside the car is dangerous too: in a sudden stop, a loose bag or water bottle becomes a projectile, and a bottle can roll under the brake pedal.",
            "Carbon monoxide (CO) is a colorless, odorless, deadly gas in every gasoline engine's exhaust. Never run the engine in a closed garage, never sit in a parked car with the engine running and the windows closed in an enclosed space, and get a damaged muffler or exhaust system fixed right away. If snow or mud blocks your tailpipe, clear it before starting the engine. Symptoms of CO poisoning include headache, dizziness, nausea, weakness, and sleepiness. If someone shows them, get them into fresh air and call 911.",
            "Aggressive driving happens when a driver gets angry and stops following the rules: tailgating, cutting in, speeding up to block someone, brake-checking, or making obscene gestures. In its worst form, road rage, drivers deliberately try to provoke or hurt others. To avoid it, plan extra time for your trip, remember that traffic jams are temporary, tap the horn briefly instead of holding it, signal and change lanes only when it is safe, and never slow down or speed up to keep someone from passing or merging. If another driver is aggressive toward you, don't make eye contact or respond, give them room, and if you feel threatened, drive to a busy, well-lit place or a police station and call 911.",
            "If you are involved in a crash, Texas law sets your duties. Stop immediately at or as close to the scene as possible without blocking traffic more than necessary. If anyone is hurt or killed, you must stay, give your name, address, vehicle registration number, and insurance company, show your license if asked, and give reasonable assistance to anyone injured, including arranging transport to a doctor or hospital if treatment is clearly needed or the injured person asks. Leaving the scene of a crash that injures or kills someone is a serious crime, punishable by years in prison. If no one is hurt and the cars can be driven, move them off the main lanes to a safe place nearby before exchanging information. Call police when someone is injured or killed, when the cars can't be moved, when a driver leaves the scene, or when you suspect a driver is intoxicated. If you hit an unattended vehicle, find the owner or leave a note with your name, address, and an explanation.",
            "Texas has a Good Samaritan law (Civil Practice and Remedies Code §74.151): a person who gives emergency care in good faith at the scene of an emergency is generally not liable for civil damages unless they act willfully or wantonly negligent. That protects bystanders who help. Basic help means calling 911 with a clear location, not moving an injured person unless they are in immediate danger such as a fire, stopping serious bleeding with firm pressure using a clean cloth, and keeping the person calm and comfortable until help arrives. Don't assume someone is uninjured just because they say so.",
            "If a police officer stops you, the DPS handbook recommends these steps: slow down and pull over safely to the right, as far from traffic as you can; put the car in park, set the parking brake, turn off the engine, and turn on your hazard lights; at night, turn on the interior light; lower your window, keep both hands on top of the steering wheel, and stay in the car unless the officer asks you to get out; tell the officer if there is a weapon in the car; and tell the officer where your license and insurance are before you reach for them. Passengers should stay in the car too. If you aren't sure the vehicle is a real police car, turn on your hazards, drive slowly to a well-lit public place, and you may call 911 to confirm.",
            "You must show your driver license when an officer asks. You don't have to answer other questions, though explaining an emergency can help you. If you are lawfully arrested, you must give your name, address, and date of birth. Giving a false or fictitious name to an officer who has lawfully arrested or detained you is the offense of failure to identify, sometimes called the false identification offense. Fleeing from an officer is evading arrest, a serious crime that also brings a license suspension. You may say no to a request to search your car, but an officer with probable cause can search anyway, and you must never physically resist. Don't argue a ticket at the roadside: signing a citation is not admitting guilt, only a promise to respond to the court, where you can contest it. If you believe an officer acted improperly, get the officer's name and badge number and file a complaint with their agency afterward."
          ],
          "keyPoints": [
            "Defensive driving: stay alert, look for trouble spots, have a plan, and protect others from their mistakes",
            "DPS keys to safe driving: good vision, obey laws, vehicle care, courtesy, proper signaling, fitness to drive",
            "Everyone buckled in every seat; children under 8 in a child safety seat unless at least 4 feet 9 inches tall",
            "No one under 18 in an open truck bed, with narrow exceptions",
            "Cover loose loads, use safety chains on trailers, and keep tow connections no longer than 15 feet",
            "Carbon monoxide is odorless and deadly: never run the engine in a closed space",
            "After a crash: stop, give information, help the injured; Good Samaritan law protects good-faith helpers",
            "Traffic stop: pull right, engine off, hands on the wheel, interior light at night; never give a false name or flee"
          ],
          "quiz": [
            {
              "q": "Which is one of the four habits of a defensive driver in the DPS handbook?",
              "options": [
                "Always drive in the left lane",
                "Have a plan of action",
                "Follow closely to keep traffic moving",
                "Use high beams at all times"
              ],
              "correct": 1,
              "why": "A defensive driver stays alert, looks for trouble spots, has a plan of action, and protects others from their mistakes."
            },
            {
              "q": "In Texas, who must wear a seat belt?",
              "options": [
                "Only the driver",
                "Only front-seat riders",
                "The driver and every passenger in a seat that has a belt",
                "Only people under 18"
              ],
              "correct": 2,
              "why": "Texas law requires the driver and all passengers, in every seating position with a belt, to buckle up."
            },
            {
              "q": "A child must ride in a child safety seat if the child is:",
              "options": [
                "Under 8, unless at least 4 feet 9 inches tall",
                "Under 12",
                "Under 5 only",
                "Under 100 pounds, regardless of age"
              ],
              "correct": 0,
              "why": "Children under 8 must be in a federally approved child safety seat unless they are 4 feet 9 inches or taller."
            },
            {
              "q": "As the driver, you carry a 15-year-old passenger who refuses to buckle up. Who can be fined?",
              "options": [
                "Only the passenger",
                "You, the driver, $100 to $200",
                "Nobody",
                "The passenger's parents only"
              ],
              "correct": 1,
              "why": "The driver is fined $100 to $200 for each unbelted passenger under 17."
            },
            {
              "q": "Can your 16-year-old friends ride in the open bed of your pickup to a party?",
              "options": [
                "Yes, if you drive slowly",
                "No; it's an offense to drive with anyone under 18 in an open bed, outside narrow exceptions",
                "Yes, on side streets",
                "Yes, if they hold on"
              ],
              "correct": 1,
              "why": "Carrying a child under 18 in an open truck bed is an offense unless a narrow defense applies, such as a parade or an emergency."
            },
            {
              "q": "When towing a trailer with a car or light truck in Texas, you must:",
              "options": [
                "Use safety chains between the trailer and the towing vehicle",
                "Drive only at night",
                "Use a rope no longer than 30 feet",
                "Carry a passenger in the trailer"
              ],
              "correct": 0,
              "why": "Safety chains keep a trailer attached if the hitch fails."
            },
            {
              "q": "Which is true about carbon monoxide?",
              "options": [
                "It smells like gasoline",
                "It is colorless and odorless, so you can't detect it yourself",
                "It is harmless outdoors and indoors",
                "It is only produced by diesel engines"
              ],
              "correct": 1,
              "why": "CO can't be seen or smelled. Never run an engine in a closed space, and fix exhaust leaks right away."
            },
            {
              "q": "Another driver tailgates you and gestures angrily. The best response is:",
              "options": [
                "Brake-check them",
                "Gesture back",
                "Avoid eye contact, let them pass, and if you feel threatened, drive to a public place and call 911",
                "Speed up to get away"
              ],
              "correct": 2,
              "why": "Don't engage an aggressive driver. Give them room and get help if you feel threatened."
            },
            {
              "q": "You are in a crash and someone is hurt. Which is required?",
              "options": [
                "Leave and call your insurer later",
                "Stop, give your information, and give reasonable assistance to the injured",
                "Move the injured person into your car right away",
                "Wait until a lawyer arrives before speaking to anyone"
              ],
              "correct": 1,
              "why": "Drivers in a crash with injuries must stop, share their information, and give reasonable assistance. Leaving the scene can mean years in prison."
            },
            {
              "q": "What does the Texas Good Samaritan law do?",
              "options": [
                "Requires every bystander to give first aid",
                "Protects people who give emergency care in good faith from civil liability, unless they are willfully or wantonly negligent",
                "Lets bystanders direct traffic",
                "Pays people who help at crashes"
              ],
              "correct": 1,
              "why": "Civil Practice and Remedies Code §74.151 protects good-faith helpers so people aren't afraid to help."
            },
            {
              "q": "When stopped by police at night, which step does DPS recommend?",
              "options": [
                "Get out and walk to the police car",
                "Turn on the interior light and keep your hands on the steering wheel",
                "Search the glove box before the officer arrives",
                "Keep the engine running"
              ],
              "correct": 1,
              "why": "Interior light on, engine off, hands visible on the wheel, and tell the officer before you reach for documents."
            },
            {
              "q": "Giving a false name to an officer who has lawfully arrested or detained you is:",
              "options": [
                "Legal if you are under 18",
                "The offense of failure to identify (the false identification offense)",
                "Allowed if you don't have your license",
                "Only a warning"
              ],
              "correct": 1,
              "why": "Giving a false or fictitious name to an officer who has lawfully arrested or detained you is a crime."
            }
          ],
          "worked": {
            "setup": "At dusk, the car ahead of you on a two-lane road clips a cyclist and keeps going. The cyclist is lying on the shoulder, moving and bleeding from the arm. You are a provisional driver with one friend in the car. Walk through what you do.",
            "walkthrough": "First, protect the scene and yourself: pull onto the shoulder well beyond the cyclist, turn on your hazard lights, and check traffic before you get out. You weren't involved in the crash, so the hit-and-run duties don't fall on you, but you can help. Call 911 and give the exact location, using a milepost, cross street, or the map on your phone, and describe the car that left, including the color, model, direction, and plate if your friend saw it. Don't move the cyclist unless they are in immediate danger from traffic; keep them still and calm. Stop the bleeding by pressing firmly on the arm with the cleanest cloth you have. The Good Samaritan law protects you while you help in good faith. Stay until police and EMS arrive, then give a statement. Your friend's job is to watch for traffic and wave down help. Being a good member of the highway transportation system means knowing what to do when someone else breaks it."
          },
          "miniScenario": {
            "prompt": "An officer pulls you over for a broken taillight. Your license is in your backpack on the back seat. What do you do?",
            "options": [
              "Reach into the back seat for the backpack as the officer walks up.",
              "Stay still with your hands on the wheel, tell the officer the license is in the backpack on the back seat, and wait for directions before reaching.",
              "Get out of the car to meet the officer with the backpack."
            ],
            "correct": 1,
            "feedback": {
              "0": {
                "good": false,
                "body": "Reaching into the back seat as an officer approaches looks exactly like reaching for a weapon. Tell the officer first, then follow directions."
              },
              "1": {
                "good": true,
                "body": "Right. Keep your hands visible, explain where the license is, and move only when the officer says to. It keeps both of you safe and makes the stop shorter."
              },
              "2": {
                "good": false,
                "body": "Getting out of the car without being asked can be seen as aggressive and puts you next to moving traffic. Stay in the car unless the officer asks you to step out."
              }
            }
          }
        },
        {
          "id": "1.16",
          "title": "Module 1 checkpoint — part 2",
          "minutes": 9,
          "type": "checkpoint",
          "exam": [
            {
              "q": "Restriction code B on a learner license means:",
              "options": [
                "Corrective lenses required",
                "A licensed driver 21 or older must be in the front seat",
                "Daytime driving only",
                "Automatic transmission only"
              ],
              "correct": 1
            },
            {
              "q": "Texas minimum liability insurance is:",
              "options": [
                "30/60/25",
                "15/30/5",
                "50/100/50",
                "No insurance is required"
              ],
              "correct": 0
            },
            {
              "q": "At an uncontrolled intersection, yield to vehicles:",
              "options": [
                "On your left",
                "Already in the intersection or approaching from your right",
                "Going faster than you",
                "Turning left"
              ],
              "correct": 1
            },
            {
              "q": "At a railroad crossing with flashing lights, stop:",
              "options": [
                "On the tracks",
                "15 to 50 feet from the nearest rail",
                "5 feet from the nearest rail",
                "Only if you see the train"
              ],
              "correct": 1
            },
            {
              "q": "A pentagon-shaped sign means:",
              "options": [
                "Railroad ahead",
                "School zone or school crossing",
                "No passing",
                "Yield"
              ],
              "correct": 1
            },
            {
              "q": "A double solid yellow center line means:",
              "options": [
                "Passing allowed both ways",
                "No passing in either direction",
                "Turn lane ahead"
              ],
              "correct": 1
            },
            {
              "q": "Texas law requires you to signal at least how far before turning?",
              "options": [
                "50 feet",
                "100 feet",
                "300 feet"
              ],
              "correct": 1
            },
            {
              "q": "Unless otherwise posted, the speed limit in a Texas urban district is:",
              "options": [
                "25 mph",
                "30 mph",
                "35 mph",
                "40 mph"
              ],
              "correct": 1
            },
            {
              "q": "Dim your high beams when an oncoming vehicle is within:",
              "options": [
                "200 feet",
                "500 feet",
                "1,000 feet"
              ],
              "correct": 1
            },
            {
              "q": "For a driver under 21, the legal amount of alcohol while driving is:",
              "options": [
                "Up to 0.08",
                "Up to 0.02",
                "None; any detectable amount is an offense"
              ],
              "correct": 2
            },
            {
              "q": "Refusing a breath or blood test after a DWI arrest (first refusal) suspends your license for:",
              "options": [
                "30 days",
                "90 days",
                "180 days",
                "No suspension"
              ],
              "correct": 2
            },
            {
              "q": "Before turning left, take a second look especially for:",
              "options": [
                "Motorcycles, which are hard to see and to judge for speed",
                "Parked cars",
                "Billboards"
              ],
              "correct": 0
            },
            {
              "q": "During a traffic stop at night you should:",
              "options": [
                "Get out and approach the officer",
                "Turn on the interior light and keep your hands on the wheel",
                "Search for your license before the officer arrives"
              ],
              "correct": 1
            },
            {
              "q": "A child under 8 who is shorter than 4 feet 9 inches must ride:",
              "options": [
                "In the front seat",
                "In a child safety seat",
                "In the truck bed",
                "With only a lap belt"
              ],
              "correct": 1
            }
          ]
        }
      ]
    },
    {
      "id": "M2",
      "num": 2,
      "title": "Driving Tasks & Procedures",
      "blurb": "Pre-drive checks, mirrors, blind spots, signaling, and the routine that becomes muscle memory.",
      "chapters": [
        {
          "id": "2.1",
          "title": "Pre-drive: seat, mirrors, blind spots",
          "minutes": 45,
          "type": "reading",
          "body": [
            "Everything you're about to learn about driving assumes the car fits you before it moves. Six small adjustments take about 30 seconds and quietly prevent a huge share of new-driver problems — bad control, hidden traffic, injuries in a crash you might otherwise have walked away from. Pros do this routine every single time they get in an unfamiliar car, and so should you. Think of it as a pre-flight checklist: boring, fast, and the reason the boring part stays boring.",
            "Start with the seat, because your legs are your most important control and they need full range. Slide your hips all the way back into the seat — don't perch on the front edge. Then set the distance so that when you press the brake pedal all the way to the floor, your knee still has a slight bend in it. If your leg locks straight, you can't push hard in an emergency and the seat becomes a battering ram in a frontal crash. If you're cramped up against the wheel, you lose leverage and you're sitting dangerously close to the airbag. Slight bend, hips back. That's the target.",
            "Now the steering wheel and your hands. Set the wheel height and reach so that with your shoulders against the seat back, you can drape your wrist over the top of the wheel comfortably. From there, drive with your hands at 9 and 3 — think of the wheel as a clock, hands at the 9 o'clock and 3 o'clock positions — not the old 10-and-2 you may have seen. The reason is brutal and specific: modern airbags deploy explosively from the center of the wheel, and hands at 10-and-2 sit right in the blast path, where the airbag can fling them into your face and break thumbs and wrists. 9-and-3 keeps your hands out of that path and gives you smoother control besides.",
            "Mirrors come next, and most drivers set them wrong — angled so they can see the side of their own car. That's wasted glass, because the rearview mirror already shows you what's directly behind. The fix is the BGE (Blind-spot Glare Elimination) method. For the left mirror, lean your head until it nearly touches the driver's window, then adjust the mirror so you can just barely see the side of your own car. For the right mirror, lean toward the center of the car and do the same. When you sit back up, each side mirror now shows the lane beside you instead of your own door.",
            "Set up that way, your three mirrors hand off coverage to each other with almost no overlap and almost no gap — a car passing you slides from your rearview, into your side mirror, and then into your direct peripheral vision as it pulls alongside. That smooth handoff is the whole point. But hear this clearly: BGE shrinks your blind spots, it does not delete them. There is still a slice of space beside and slightly behind you that no mirror catches, which is why a head-check before changing lanes is non-negotiable, every single time, mirrors or not.",
            "The seatbelt is next, and how you wear it decides whether it saves you or hurts you. The shoulder belt must cross your collarbone and the center of your chest — never tucked behind your back, never riding across your neck. The lap belt must sit low and snug across the tops of your hipbones, not up across your soft belly. The reason is simple: bone can take crash forces that soft tissue cannot. A belt routed across hard points spreads a violent stop across your strongest structure; a belt across your stomach in the same crash can cause severe internal injuries. Snug, flat, no twists.",
            "Quick word on head restraints, because almost nobody adjusts them. The head restraint (the 'headrest') isn't for napping — it's there to stop your head from snapping backward in a rear-end collision, which is what causes whiplash. Set the top of it to at least the level of the top of your ears, and as close to the back of your head as comfortable. A head restraint left down at neck height does roughly nothing in a crash. Thirty seconds now, a neck you can still turn later.",
            "Finally, the phone, and this one isn't a suggestion. Before you start the engine, the phone goes somewhere you can't reach it while driving — the glove box, a bag in the back seat, anywhere but your hand or your lap. If you're under 18 in Texas, any wireless-device use behind the wheel is flat-out illegal, and statewide it's illegal for anyone to text and drive under §545.4251. Beyond the law, the reason is physics: at 55 mph, the two seconds you spend glancing at a text is about 160 feet traveled essentially blind. The rest of this entire course is built on one assumption — that your phone is put away before the car moves. Make that true and the rest works.",
            "Before you even open the door, walk around the car. This is part of what the Texas program calls starting tasks, and it takes about 15 seconds. Look at the tires for obvious low pressure or damage, look under and behind the car for children, pets, toys, bikes, or anything else in the path, check that the windows, mirrors, and lights are clean and not cracked, and notice which way the front wheels are pointed. The walk-around matters most for whatever sits low and close to the car, because the moment you sit down, those things disappear from view.",
            "That disappearing act has a name. Your vehicle operating space is the space all around your car: the front, the rear, the left and right sides, and the four corners. Some of it you can see from the driver's seat and some of it is hidden. The hidden parts are bigger than most new drivers think. There is a stretch of ground in front of the bumper that you cannot see over the hood, and behind the car the hidden area can be long enough to hide a small child or a bicycle, especially in a pickup or SUV. The left-rear and right-rear corners are your blind spots, which your mirrors and a head-check cover. The low area right around the bumpers is covered by nothing except the walk-around you did before you got in, plus cameras and sensors if the car has them.",
            "Starting the engine is a short procedure, and the order matters. With your foot firmly on the brake, check that the gear selector is in Park (or in Neutral with the clutch pressed in a manual car). Turn the key or press the start button. Then look at the instrument panel: most warning lights flash on for a moment as a bulb check and should go out within a few seconds. A red light that stays on, such as the oil-pressure, brake-system, or engine-temperature light, means do not drive until it is checked. Fasten your belt if you have not already, turn on your headlights if it is dark, raining, or hard to see (many drivers keep them on in daylight too, because it makes the car easier to see), and let the engine settle for a moment instead of revving it.",
            "Moving off is the first time your operating space really matters. Before you shift into Drive, release the parking brake, signal your direction, check your mirrors, and turn your head to look over your shoulder at the blind spot on the side you are pulling into, because a car or cyclist coming up the lane will be exactly where your mirror cannot see. Then pull out only into a gap big enough that nobody has to brake for you. If you are backing out of a driveway or parking space, the hidden area behind the car is the biggest risk of the whole trip, so back slowly with your head turned and your foot covering the brake.",
            "The trip is not over when you stop. Post-drive tasks are the starting routine in reverse. Stop fully, keep your foot on the brake, shift to Park, and set the parking brake before you take your foot off the pedal, every time, not just on hills. Turn off the headlights, accessories, and engine, and close the windows. Before you open your door, check the side mirror and look over your shoulder for bicycles and passing cars, because a door opened into traffic can kill a cyclist. Then look in the back seat for children, pets, and anything valuable, take the key, and lock the car. Every Texas summer, the back-seat check is the step that saves lives.",
            "Every car does these tasks a little differently. One car has a key and another a push button; one has a foot-operated parking brake and another an electronic switch; one shifts with a lever and another with a dial; and warning-light symbols vary by maker. Before you drive any unfamiliar vehicle, spend a few minutes with the owner's manual, or have the owner show you where the headlights, wipers, defroster, hazard lights, and parking brake are and what the dashboard symbols mean. Learning a control on the shoulder of a freeway in the rain is far worse than learning it in the driveway."
          ],
          "keyPoints": [
            "Seat: hips back, slight knee bend with the brake pressed fully to the floor",
            "Walk around the car before you get in: tires, lights, glass, and anything low in front of or behind it",
            "Operating space = front, rear, both sides, and four corners; some is visible from the seat and some is hidden",
            "Start: foot on the brake, in Park, start, then check that the warning lights go out",
            "Post-drive: stop, Park, parking brake, engine off, check for bikes before opening the door, check the back seat, lock",
            "Controls vary by vehicle; use the owner's manual before you drive an unfamiliar car",
            "Hands at 9-and-3, never 10-and-2 — keeps hands out of the airbag's blast path",
            "BGE mirror method minimizes blind spots, but never replaces the head-check",
            "Shoulder belt across collarbone/chest; lap belt low on the hipbones, not the belly",
            "Set the head restraint to at least ear-top height to prevent whiplash",
            "Phone away before the engine starts — under-18 wireless use is illegal in TX (§545.4251 bans texting for all)"
          ],
          "quiz": [
            {
              "q": "Optimal hand position on the steering wheel is:",
              "options": [
                "12 (one hand)",
                "9-and-3",
                "10-and-2",
                "Whatever feels comfortable"
              ],
              "correct": 1,
              "why": "9-and-3 keeps your hands out of the airbag's deployment path and gives smooth, balanced control."
            },
            {
              "q": "When you press the brake pedal fully to the floor, your knee should:",
              "options": [
                "Be locked completely straight",
                "Still have a slight bend",
                "Be pressed against the dashboard",
                "Touch the steering wheel"
              ],
              "correct": 1,
              "why": "A slight bend means you can push the brake hard in an emergency and aren't sitting dangerously close to the wheel/airbag."
            },
            {
              "q": "The BGE mirror method aims to:",
              "options": [
                "Show as much of your own car as possible",
                "Set the mirrors so you barely see your own car, minimizing blind spots",
                "Match what other drivers do"
              ],
              "correct": 1,
              "why": "Barely seeing your own car removes redundant overlap with the rearview and maximizes coverage of the lanes beside you."
            },
            {
              "q": "After setting your mirrors with the BGE method, the head-check before a lane change is:",
              "options": [
                "No longer necessary — the mirrors cover everything",
                "Still required, because blind spots are shrunk but not eliminated",
                "Only needed on the highway",
                "Optional if you signal"
              ],
              "correct": 1,
              "why": "BGE minimizes blind spots; it doesn't delete them. A slice of space no mirror catches makes the head-check non-negotiable."
            },
            {
              "q": "A properly worn lap belt sits:",
              "options": [
                "Across your stomach",
                "Low and snug across your hipbones",
                "Behind your back",
                "Anywhere comfortable"
              ],
              "correct": 1,
              "why": "Low across the hipbones puts crash forces into bone, not soft abdominal tissue — across the belly it can cause severe internal injury."
            },
            {
              "q": "A properly adjusted head restraint protects against:",
              "options": [
                "Glare from headlights",
                "Whiplash in a rear-end collision",
                "Side-impact injuries",
                "Drowsiness"
              ],
              "correct": 1,
              "why": "The head restraint stops your head from snapping back in a rear-end hit; set its top to at least the top of your ears."
            },
            {
              "q": "For a Texas driver under 18, where should the phone be before the engine starts?",
              "options": [
                "In a cupholder for navigation",
                "Mounted on the dash for hands-free use",
                "Put away out of reach — any wireless use is illegal under 18",
                "In your lap, face down"
              ],
              "correct": 2,
              "why": "Under-18 drivers can't use a wireless device at all; statewide §545.4251 bans texting for everyone. Phone away before the car moves."
            },
            {
              "q": "Glancing at a text for two seconds at 55 mph means you travel roughly how far essentially blind?",
              "options": [
                "About 20 feet",
                "About 60 feet",
                "About 160 feet",
                "About 400 feet"
              ],
              "correct": 2,
              "why": "55 mph is about 80 feet per second, so two seconds is roughly 160 feet covered without your eyes on the road."
            },
            {
              "q": "Your vehicle operating space includes:",
              "options": [
                "Only the space directly ahead of your bumper",
                "The lanes to your left and right, but not behind you",
                "Whatever shows in your rearview mirror",
                "The front, rear, both sides, and all four corners, both visible and hidden"
              ],
              "correct": 3,
              "why": "Operating space surrounds the whole car. Some of it you can see from the seat; some (low areas near the bumpers, the blind-spot corners) is hidden."
            },
            {
              "q": "Why walk around the car before you get in?",
              "options": [
                "Low objects and small children close to the car are hidden once you sit down",
                "DPS requires it before every trip",
                "It gives the engine time to warm up",
                "It lets the tire pressure settle"
              ],
              "correct": 0,
              "why": "From the driver's seat you cannot see the ground right around the bumpers. The walk-around is the only check that covers it."
            },
            {
              "q": "After you start the engine, a red oil-pressure or brake-system warning light stays on. You should:",
              "options": [
                "Drive gently to your destination",
                "Wait a few minutes of driving for it to go out",
                "Turn up the radio and ignore it",
                "Not drive until the problem is checked"
              ],
              "correct": 3,
              "why": "Warning lights should go out a few seconds after starting. A red light that stays on signals a problem that can make the car unsafe."
            },
            {
              "q": "When you park, when should you set the parking brake?",
              "options": [
                "Only on steep hills",
                "Every time, after shifting to Park and before you release the brake pedal",
                "Only in manual-transmission cars",
                "Never, because it wears out the rear brakes"
              ],
              "correct": 1,
              "why": "Setting the parking brake every time, before you let off the pedal, keeps the car from rolling if Park slips or fails."
            },
            {
              "q": "Before opening your door after parking on a street, you should:",
              "options": [
                "Check the mirror and look over your shoulder for bicycles and passing cars",
                "Honk to warn traffic",
                "Open it quickly so it is in the lane for less time",
                "Turn on the wipers"
              ],
              "correct": 0,
              "why": "A door opened into traffic can strike a cyclist or be hit by a passing car. Look first, then open."
            },
            {
              "q": "You are about to drive a friend's car for the first time. The best way to handle unfamiliar controls is to:",
              "options": [
                "Figure them out once you are moving",
                "Assume they work like your family car",
                "Learn the lights, wipers, defroster, hazards, and parking brake from the owner's manual or the owner before you drive",
                "Avoid using any control you do not recognize"
              ],
              "correct": 2,
              "why": "Controls and warning symbols vary from car to car. Learning them while parked keeps you from fumbling for them in traffic."
            }
          ],
          "worked": {
            "setup": "You borrow your aunt's car in Austin to practice. The driver before her was tall, so the seat is way back, the wheel is high, the side mirrors point at the sky, and the head restraint is shoved all the way down. Walk through your 30-second setup, in order.",
            "walkthrough": "First the seat: slide forward until you can floor the brake with a slight bend left in your knee — from a tall driver's setting that probably means coming forward several inches; don't stop while your leg is still locking straight. Next the wheel: lower it and set reach so your wrist drapes over the top with your shoulders on the seat back, then commit to 9-and-3. Then mirrors: lean to the window and bring the left mirror down and out until you barely see your own car's side; lean toward the console and do the same on the right — they were aimed at the sky, so both come down significantly. Now the belt: shoulder strap across your collarbone and chest, lap belt low across your hipbones, no twists. Then the head restraint, which was at neck height: raise it until the top reaches at least the top of your ears. Last, phone in the glove box. Total time, maybe 30 seconds — and you just removed about five separate ways the previous driver's settings could have hurt you."
          },
          "miniScenario": {
            "prompt": "You jump in to drive friends home and they're impatient. You notice the seat is too far back to brake hard and the mirrors are aimed wrong, but everyone's saying 'just go.' What do you do?",
            "options": [
              "Pull out now and fix the seat and mirrors once you're rolling so nobody's annoyed.",
              "Take the 30 seconds to set seat, mirrors, and belt before you shift into gear, impatience or not.",
              "Fix the seat now since that's the dangerous one, and leave the mirrors for later."
            ],
            "correct": 1,
            "feedback": {
              "0": {
                "good": false,
                "body": "Adjusting a seat or mirror while moving means looking down and fumbling controls in traffic — you've turned a 30-second stationary task into a distraction at speed. And if a hazard appears in the first block, you're in a seat you can't brake hard from. The 30 seconds is faster than the crash."
              },
              "1": {
                "good": true,
                "body": "Right. The setup routine is non-negotiable and it's genuinely faster than people think. A seat you can't brake from and mirrors you can't see out of are exactly the conditions that turn a routine drive into a wreck. Friends' impatience is cheaper than a collision."
              },
              "2": {
                "good": false,
                "body": "Closer — the seat is the most urgent fix. But mirrors aimed wrong leave you blind to the lane beside you, and you'll want to change lanes within minutes. 'Later' tends to become 'never' once you're rolling. Do the whole 30-second routine while you're stopped."
              }
            }
          }
        },
        {
          "id": "2.2",
          "title": "The 12-second look-ahead rule",
          "minutes": 50,
          "type": "scenario",
          "scene": {
            "tag": "SCENARIO 03",
            "meta": [
              "55 mph",
              "Highway"
            ],
            "description": "You're cruising on a 4-lane highway. Where should your eyes be focused most of the time?"
          },
          "options": [
            {
              "letter": "A",
              "text": "On the bumper of the car directly in front of you."
            },
            {
              "letter": "B",
              "text": "12–15 seconds down the road — about a quarter-mile at highway speed."
            },
            {
              "letter": "C",
              "text": "Constantly switching between dashboard and road."
            }
          ],
          "correct": "B",
          "consequences": {
            "A": {
              "good": false,
              "title": "You miss the brake-check chain reaction.",
              "body": "Three cars ahead, brake lights flash. By the time the car directly ahead reacts, you're too close to react in time. Following the car ahead instead of the scene ahead is how chain rear-end crashes happen."
            },
            "B": {
              "good": true,
              "title": "You see the brake lights three cars up.",
              "body": "You ease off the throttle. By the time the car ahead brakes, you're already slowing. No drama, no panic stop. This is what experienced drivers do without thinking."
            },
            "C": {
              "good": false,
              "title": "You miss both.",
              "body": "Glance time at the dashboard should be ≤0.5 seconds. Constant switching means you're processing nothing fully."
            }
          },
          "rule": {
            "tag": "SMITH SYSTEM #1",
            "title": "Aim high in steering.",
            "body": "12–15 seconds at highway speed = ~quarter mile. Your eyes should be there 80% of the time, with quick scans of mirrors and the immediate scene. The car directly in front of you is in your peripheral — you don't need to stare at it.",
            "stat": {
              "num": "0.5 SEC",
              "body": "is the maximum a glance off the road should ever last (NHTSA). At 55 mph that's 40 feet — already significant."
            }
          },
          "quiz": [
            {
              "q": "At highway speed, your eyes should primarily be:",
              "options": [
                "On the bumper ahead",
                "12–15 seconds down the road",
                "Constantly checking the dashboard",
                "On your side mirrors"
              ],
              "correct": 1,
              "why": "Aim high — 12–15 seconds ahead. That's where you spot brake-light chains, lane closures, and stalled cars with time to respond."
            },
            {
              "q": "A glance away from the road should never exceed:",
              "options": [
                "0.5 seconds",
                "1 second",
                "2 seconds",
                "3 seconds"
              ],
              "correct": 0,
              "why": "NHTSA flags 2-second glances as roughly doubling crash risk. The professional standard is half a second."
            },
            {
              "q": "Watching only the car directly ahead is dangerous because:",
              "options": [
                "It's too close to react in time",
                "Other drivers expect you to look further ahead",
                "Both A and B"
              ],
              "correct": 2,
              "why": "You can't respond to chain reactions you can't see, and lateral hazards like lane drifts and debris are invisible at that short focal length."
            },
            {
              "q": "At 55 mph, roughly how far does the car travel during a single 0.5-second glance away?",
              "options": [
                "About 10 feet",
                "About 40 feet",
                "About 100 feet",
                "About 200 feet"
              ],
              "correct": 1,
              "why": "55 mph is about 80 feet per second, so even a half-second glance covers around 40 feet — already significant."
            },
            {
              "q": "'Aim high in steering' best means:",
              "options": [
                "Hold the wheel near the top",
                "Keep your eyes far down the road and scan the whole scene, not just the bumper ahead",
                "Sit up as tall as possible",
                "Drive in the leftmost lane"
              ],
              "correct": 1,
              "why": "It's about eye placement — looking 12–15 seconds ahead and scanning the full picture so problems become non-events."
            },
            {
              "q": "Aiming your eyes far down the road, the car directly in front of you should be:",
              "options": [
                "Ignored entirely",
                "Stared at constantly",
                "Kept in your peripheral vision while you scan ahead",
                "Watched only in the mirror"
              ],
              "correct": 2,
              "why": "It stays in peripheral awareness — you don't need to fixate on it, and doing so blinds you to the larger scene."
            },
            {
              "q": "In the Texas SEE iT space management system, the three steps are:",
              "options": [
                "Signal, Enter, Exit",
                "Search, Evaluate, Execute",
                "Stop, Evaluate, Escape",
                "See, Explain, Exit"
              ],
              "correct": 1,
              "why": "SEE iT stands for Search, Evaluate, Execute in Texas: find the information, decide what it means, then act on it."
            },
            {
              "q": "A car in the next lane is closing in fast from behind and will be beside you in a few seconds. That space is best described as:",
              "options": [
                "Open",
                "Closed",
                "Changing",
                "Hidden"
              ],
              "correct": 2,
              "why": "It is open right now but about to close. Changing spaces like this one cause most surprises, so they deserve most of your attention."
            },
            {
              "q": "Which part of your vision is best at noticing movement at the edges of the scene?",
              "options": [
                "Peripheral vision",
                "Central vision",
                "Night vision",
                "Depth perception"
              ],
              "correct": 0,
              "why": "Peripheral vision is poor at detail but very good at detecting movement, so it alerts you to look at something with your central vision."
            },
            {
              "q": "Your line of sight is:",
              "options": [
                "The lane line you steer along",
                "The angle of your rearview mirror",
                "The center line of the road",
                "How far you can actually see along your path before a hill, curve, or vehicle blocks the view"
              ],
              "correct": 3,
              "why": "Line of sight is the distance you can see ahead along your path. When it is short, slow down and treat the hidden road as if something is there."
            },
            {
              "q": "In the Execute step of SEE iT, your three tools are:",
              "options": [
                "Horn, high beams, and hazard lights",
                "Gas, brake, and radio",
                "Mirrors, signals, and seat",
                "Changing speed, changing position, and communicating"
              ],
              "correct": 3,
              "why": "You can adjust speed, adjust position in or between lanes, and communicate with signals, lights, horn, and eye contact."
            },
            {
              "q": "How often should you check your mirrors in normal driving?",
              "options": [
                "About every 5 to 8 seconds",
                "Only before lane changes",
                "About once a minute",
                "Only when someone honks"
              ],
              "correct": 0,
              "why": "Regular mirror checks every 5 to 8 seconds keep your picture of the space behind and beside you current."
            },
            {
              "q": "Commentary driving means:",
              "options": [
                "Talking on a hands-free phone while driving",
                "Describing aloud what you see, what it means, and what you plan to do",
                "Letting a passenger tell you when to turn",
                "Listening to traffic reports on the radio"
              ],
              "correct": 1,
              "why": "Narrating the drive makes you search actively and lets your instructor hear which hazards you notice and which you miss."
            },
            {
              "q": "You are approaching a hilltop and cannot see the road beyond the crest. Using SEE iT, you should:",
              "options": [
                "Speed up to get over it quickly",
                "Move into the left lane for a better view",
                "Treat the hidden road as if something is there: slow down and be ready to stop",
                "Turn on your high beams in daylight"
              ],
              "correct": 2,
              "why": "A short line of sight means less time to react. Slowing gives you room to handle a stopped car or a pedestrian just over the crest."
            }
          ],
          "body": [
            "Where you point your eyes is the single biggest thing separating a calm experienced driver from a jumpy new one, and the difference isn't reflexes — it's focal distance. New drivers tend to lock onto the bumper of the car right in front of them, because that's the nearest threat and it feels responsible to watch it. It's actually the opposite. Staring at the car ahead means you only learn about a problem after that driver reacts to it, by which point you're too close to do anything but react in a panic.",
            "The fix is the first Smith System rule: aim high in steering. At highway speed, your eyes should spend most of their time roughly 12 to 15 seconds down the road — about a quarter mile at 55+ mph. That's far enough ahead to see the brake-light chain reaction starting three cars up, the lane closure with the orange cones, the stalled car on the shoulder, all while you still have room to ease off the gas and respond smoothly instead of stomping the brake. The car directly in front of you doesn't vanish from awareness; it stays in your peripheral vision, where it belongs. You're managing the whole scene, not babysitting one bumper.",
            "Aiming high doesn't mean staring at one far-off point and zoning out. It means a constant, deliberate scan: eyes far ahead most of the time, with quick checks of your mirrors and the immediate scene woven in. And those checks have to be brief — NHTSA's research is blunt that glances away from the road of two seconds or more roughly double your crash risk, which is why the professional standard treats a half-second as the most any single glance should last. At 55 mph even that half-second is about 40 feet traveled blind. The skill isn't never looking away; it's looking away in tiny, disciplined slices and always returning your eyes far down the road.",
            "Looking far ahead is the first step of a bigger process. The Texas driver education program calls that process space management and names a system for it: SEE iT, which stands for Search, Evaluate, Execute in Texas. Space management means continually keeping enough open space around your car that, when something goes wrong, you have the time and room to deal with it. SEE iT is the three-step loop you run over and over, every few seconds, on every drive. Experienced drivers run the same loop without thinking about it. You are going to run it on purpose until it becomes automatic.",
            "Search means actively hunting for information, not just pointing your eyes forward. Aim your eyes at a target area far down your path, about 12 to 15 seconds ahead, then sweep the whole scene: the road ahead, both sides of the road, driveways and side streets, your mirrors about every 5 to 8 seconds, and your gauges in quick glances. You are searching for three things in particular. Your path of travel is the space your car will move through in the next several seconds. Your line of sight is how far you can actually see along that path before a hill, a curve, a truck, or a building blocks the view. And you are looking for anything that could move into your path: a car nosing out of a driveway, a child next to a parked car, brake lights two or three cars ahead.",
            "Your eyes do two different jobs while you search. Central vision is a narrow cone, only a few degrees wide, where you see sharp detail. You use it to read a sign or to tell whether a car's wheels are starting to turn. Peripheral (side) vision covers everything else, out to roughly 180 degrees. It is poor at detail but excellent at noticing movement and color. Good searching uses both: central vision jumps from target to target, while peripheral vision works as an alarm that pulls your eyes toward anything moving at the edges. As speed rises, drivers notice less at the edges of the scene, which is one more reason faster driving means looking farther ahead and scanning more deliberately. Your other senses help too. You can hear a siren or a horn, smell hot brakes or leaking coolant, and feel through the seat and the wheel when a tire goes soft or the car starts to slide.",
            "Evaluate means deciding what the information means. For each thing you found, ask: what could it do, how likely is that, and what would it do to my space? Driver educators describe each area around your car as open, closed, or changing. An open space is clear and you could move into it: an empty lane beside you, a full four-second gap ahead. A closed space is not available: a car beside you, a curb, a vehicle too close in front. A changing space is open now but about to close, or closed now but about to open: a car gaining on you in the next lane, a cyclist you are about to overtake, a traffic light that has been green for a long time. Changing spaces are where most surprises come from, so they get most of your attention. And when your line of sight is short, such as at a hilltop or a sharp curve, treat the part of the road you cannot see as if something is there.",
            "Execute means acting on your decision, and you have only three tools. You can change your speed (slow down, speed up, or stop), change your position (move within your lane or change lanes), and communicate (signals, brake lights, headlights, horn, eye contact). Usually the best execution is small and early: easing off the accelerator, moving a little left in your lane to give a parked car's door room, tapping the brake so your brake lights warn the driver behind you. Then the loop starts again with a new search. If you keep finding yourself making big, sudden moves, that is a sign you searched too close or evaluated too late.",
            "The best way to practice SEE iT is commentary driving: saying out loud what you see, what it means, and what you will do, while it is happening. For example: 'Green light ahead, and it's been green a while, so it could change. Pickup waiting to turn left across my lane. Kid on a bike on the right sidewalk. Easing off the gas and covering the brake.' Talking forces you to search actively instead of just staring, and it lets your parent-instructor hear what you notice and what you miss. Driving instructors use it with new and experienced drivers alike because it builds the habit of spotting hazards early, which is the skill that most separates experienced drivers from beginners.",
            "You can start commentary driving before you ever hold the wheel. Ride as a passenger with your parent-instructor and narrate the drive in short phrases, then switch roles and listen to your parent narrate. Practice with simulated situations too: watch a dash-camera video or a drive in this course's practice simulator, pause every 10 to 15 seconds, and say what you would search for, whether each space around the car is open, closed, or changing, and what you would do. Once you are driving, keep the commentary short and calm, and go quiet in complex situations if talking starts to pull attention away from the road. The goal is not a speech. It is a habit of seeing early and acting early."
          ],
          "keyPoints": [
            "Aim your eyes 12–15 seconds ahead; no single glance away should last more than about half a second",
            "SEE iT = Search, Evaluate, Execute in Texas, the space management system named in the Texas program",
            "Search your path of travel, your line of sight, and anything that could enter your path; check mirrors every 5–8 seconds",
            "Central vision reads detail; peripheral vision detects movement; at higher speeds you notice less at the edges",
            "Evaluate each space as open, closed, or changing; changing spaces cause most surprises",
            "Execute with speed, position, and communication: small and early beats big and late",
            "Commentary driving: say what you see, what it means, and what you will do"
          ]
        },
        {
          "id": "2.3",
          "title": "Lane changes that don't kill you",
          "minutes": 55,
          "type": "scenario",
          "scene": {
            "tag": "SCENARIO 04",
            "meta": [
              "45 mph",
              "Day"
            ],
            "description": "You want to change lanes to the right on a 3-lane road. You signal, mirror, and start moving over. Suddenly there's a horn — a car was in your blind spot."
          },
          "options": [
            {
              "letter": "A",
              "text": "Steer back into your lane immediately."
            },
            {
              "letter": "B",
              "text": "Continue the lane change since you already started."
            },
            {
              "letter": "C",
              "text": "Slam the brakes."
            }
          ],
          "correct": "A",
          "consequences": {
            "A": {
              "good": true,
              "title": "Smooth recovery — you give them space.",
              "body": "A controlled return to your original lane is always the right move when you discover a vehicle you didn't see. Don't commit to the new lane just because you started."
            },
            "B": {
              "good": false,
              "title": "Sideswipe.",
              "body": "You assume the other driver will brake or swerve. They might not. The cost of a sideswipe is much higher than the embarrassment of returning to your lane."
            },
            "C": {
              "good": false,
              "title": "Rear-ended.",
              "body": "Slamming brakes at 45 mph in moving traffic creates a different problem — the car behind you. The right answer is to abort the lane change horizontally, not stop."
            }
          },
          "rule": {
            "tag": "SMOG",
            "title": "Signal · Mirror · Over-the-shoulder · Go.",
            "body": "The four-step lane change. Signal (3+ seconds before moving). Mirror (rearview + side). Over-the-shoulder (head turn — yes, even with BGE mirrors). Go. If the over-the-shoulder reveals something, abort and try again.",
            "stat": {
              "num": "40%",
              "body": "of lane-change crashes happen because the driver looked at mirrors but never turned their head. A whole sedan fits in a normally-aimed side-mirror blind spot."
            }
          },
          "quiz": [
            {
              "q": "The 'M' in SMOG stands for:",
              "options": [
                "Maneuver",
                "Mirror",
                "Move",
                "Merge"
              ],
              "correct": 1,
              "why": "Signal · Mirror · Over-the-shoulder · Go."
            },
            {
              "q": "Why turn your head before changing lanes if you already checked the side mirror?",
              "options": [
                "Mirrors miss a car-sized blind spot",
                "It looks more attentive to passengers",
                "To check oncoming traffic"
              ],
              "correct": 0,
              "why": "A full-size car can hide in the blind spot between your rearview and side-mirror coverage. The head-check is non-negotiable."
            },
            {
              "q": "You start a lane change and discover a car in your blind spot. The correct move is:",
              "options": [
                "Continue — you already started",
                "Steer back smoothly to your original lane",
                "Slam the brakes"
              ],
              "correct": 1,
              "why": "Always recover horizontally by canceling the sideways move. Never commit to the new lane just because you started."
            },
            {
              "q": "How far in advance should you signal before changing lanes?",
              "options": [
                "At the moment you start steering over",
                "At least 3 seconds before you move",
                "Only if other cars are nearby",
                "After you've checked your blind spot"
              ],
              "correct": 1,
              "why": "Signal at least 3 seconds before moving so surrounding traffic knows your intention before the car starts drifting."
            },
            {
              "q": "Roughly what share of lane-change crashes happen because the driver checked mirrors but skipped the head-check?",
              "options": [
                "About 10%",
                "About 40%",
                "About 75%",
                "About 95%"
              ],
              "correct": 1,
              "why": "Around 40% of lane-change crashes trace to checking mirrors but never turning the head — a whole car fits in that blind spot."
            },
            {
              "q": "Slamming the brakes to abort a lane change in moving traffic is wrong mainly because:",
              "options": [
                "It's illegal to brake while signaling",
                "It invites the car behind you to rear-end you",
                "Brakes wear out faster",
                "It cancels your turn signal"
              ],
              "correct": 1,
              "why": "Hard braking in flowing traffic creates a new threat from behind. You abort a lane change horizontally — by steering back — not by stopping."
            }
          ],
          "body": [
            "A lane change looks trivial and is one of the most common ways new drivers cause crashes, for one reason: the blind spot. Your mirrors, even set with the BGE method, leave a slice of space beside and slightly behind you where an entire car can hide. A vehicle there is invisible in your rearview, invisible in your side mirror, and not yet alongside you where you'd catch it out of the corner of your eye. Trust your mirrors alone and sooner or later you'll start moving into a lane that already has a car in it.",
            "The defense is a fixed four-step ritual you run the same way every single time, named by the acronym SMOG: Signal, Mirror, Over-the-shoulder, Go. Signal at least 3 seconds before you move, so the traffic around you knows your intention before the car starts drifting. Check your mirrors — rearview and the side you're moving toward. Then do the over-the-shoulder head-check: a quick physical turn of your head to look directly at the blind-spot zone, because that's the only thing that sees the car the mirrors can't. Then, and only if all of that is clear, go. Roughly 40% of lane-change crashes happen because the driver checked mirrors but skipped that head turn.",
            "The other half of surviving lane changes is knowing what to do when the ritual saves you — when the head-check, or a sudden horn, reveals a car you didn't account for after you've already started easing over. The answer is built in advance, because you won't have time to invent it in the moment: you abort horizontally. Smoothly steer back into your original lane and give that vehicle its space. The wrong instincts are to commit to the new lane anyway ('I already started') or to slam the brakes — committing risks a sideswipe, and braking hard in moving traffic invites the car behind you to rear-end you. You undo a lane change by canceling the sideways move, not by stopping."
          ]
        },
        {
          "id": "2.5",
          "title": "Occupant protection — belts, airbags, child seats, and hot cars",
          "minutes": 25,
          "type": "reading",
          "body": [
            "Before the car moves, the driver is responsible for every person inside it. That responsibility starts with restraints. In a crash at 30 mph, an unbelted person keeps moving at 30 mph after the car stops, until something — the dashboard, the windshield, another passenger, or the road — stops them. A seat belt spreads that stopping force across the strongest parts of the body, the hips and the chest, and keeps you in the seat so the airbags and crumple zones can do their jobs. Being thrown from the vehicle is one of the most deadly things that can happen in a crash, and belts almost completely prevent it.",
            "Texas belt law is simple. Under Transportation Code §545.413, everyone age 15 and older must be buckled in every seat that has a belt — front and back — or face a fine of $25 to $50. The driver is also responsible for every child younger than 17 who is not in a child safety seat; letting one of them ride unbuckled is a fine of $100 to $200. On a provisional license, you are the one who gets that ticket for your younger siblings and friends. Under §545.414, nobody younger than 18 may ride in the open bed of a pickup truck or flatbed trailer, except in a few narrow cases such as parades, farm work, or a household's only vehicle.",
            "A belt only works when it fits. The lap belt goes low and snug across the hips and upper thighs, never across the soft stomach. The shoulder belt crosses the middle of the chest and the collarbone, away from the neck. Never put the shoulder belt behind your back or under your arm, and never recline the seat far back while the car is moving — in a crash you can slide under the belt. One person per belt, always.",
            "Airbags are supplemental: they are designed to work with a belt, not instead of one. A front airbag inflates in a fraction of a second at up to about 200 mph, which is why position matters. Sit with about 10 inches between your breastbone and the center of the steering wheel, keep your hands at 9 and 3 (or 8 and 4) so the bag doesn't throw your arms into your face, and keep passengers' feet off the dashboard. Children 12 and under are safest in the back seat, away from front airbags, and a rear-facing child seat must never be placed in front of an active airbag.",
            "Child passenger safety seats are required by law and by physics. Under Transportation Code §545.412, a child younger than 8 must ride in a child safety seat system used according to the manufacturer's instructions, unless the child is taller than 4 feet 9 inches. The fine is $25 to $250. A booster seat counts as a child safety seat system; it raises the child so the adult belt fits correctly. Using no seat, the wrong seat, or a loose seat that has not been installed according to the instructions puts a child at risk even on a short trip to the store.",
            "Safety experts recommend four stages. Infants and toddlers ride rear-facing as long as possible, until they reach the top height or weight limit of their seat. Then a forward-facing seat with a harness. Then a belt-positioning booster until the adult belt fits properly, which usually happens around 4 feet 9 inches and between ages 8 and 12. Finally, the adult belt alone, in the back seat until age 13. Most car seats are installed incorrectly in some way, so free help is worth it: the Texas Department of State Health Services Safe Riders program and many fire departments and hospitals offer free car seat checks with certified technicians.",
            "The last part of occupant protection happens after you park. Children left in vehicles can die of heatstroke even on a mild day, and Texas has had more of these deaths than any other state since national tracking began in 1998. A closed car heats up fast — most of the temperature rise happens in the first 10 minutes — and a child's body heats up three to five times faster than an adult's. Cracking a window does not help. More than half of these deaths happen because a caregiver simply forgot the child was in the car, usually after a change in routine; many others happen when a child climbs into an unlocked car to play.",
            "Texas law backs this up. Under Penal Code §22.10, it is an offense to knowingly leave a child younger than 7 in a vehicle for more than five minutes without someone 14 or older with them, and if the child is harmed, much more serious charges can apply. Habits prevent tragedy: look in the back seat every time you lock the car, put your phone or backpack in the back seat next to a child so you have to open that door, ask the daycare to call if a child does not show up, and always lock your car and keep the keys away from kids. If you see a child alone in a hot car, call 911 right away. Texas law (Civil Practice and Remedies Code §92A.002) protects a person who breaks into a locked car to rescue a child younger than 7 or another vulnerable person from imminent harm, as long as they call 911 first, use no more force than needed, and stay with the person until help arrives.",
            "Pets and loose objects are part of the picture too. In a sudden stop, an unsecured phone, water bottle, or backpack becomes a projectile, and an unrestrained dog can injure itself and the people in front of it. Before every drive, the pre-drive checklist from earlier in this module ends with one more question: is everyone buckled correctly, is every child in the right seat, and is anything loose that could fly forward? Only then does the car move. When you park, the checklist runs in reverse: everyone out, back seat checked, car locked."
          ],
          "keyPoints": [
            "Everyone 15+ must be belted in every seat (§545.413): $25–$50; driver pays $100–$200 for an unbelted child under 17",
            "No one under 18 rides in an open pickup bed (§545.414), with narrow exceptions",
            "Lap belt low on the hips, shoulder belt across chest and collarbone — never behind the back",
            "Sit about 10 inches from the steering wheel; children 12 and under ride in the back seat",
            "Child under 8 must use a child safety seat unless taller than 4'9\" (§545.412): fine up to $250",
            "Stages: rear-facing → forward-facing harness → booster → adult belt (back seat until 13)",
            "Texas leads the nation in hot-car child deaths — look before you lock, every time",
            "Leaving a child under 7 alone in a car for more than 5 minutes is an offense (Penal Code §22.10)"
          ],
          "quiz": [
            {
              "q": "You are 16 and driving your 12-year-old brother, who refuses to buckle up in the back seat. Under Transportation Code §545.413, who can be fined?",
              "options": [
                "Nobody — back-seat belts are optional in Texas",
                "Only your brother, because he is the one not wearing it",
                "You, the driver, because you allowed a child under 17 to ride unbelted",
                "Only your parents, because they own the car"
              ],
              "correct": 2,
              "why": "The driver must make sure every child under 17 who isn't in a child seat is buckled. That violation carries a $100–$200 fine."
            },
            {
              "q": "Under Texas law, a child must ride in a child passenger safety seat system (including a booster) until:",
              "options": [
                "Age 4",
                "Age 8, unless the child is taller than 4 feet 9 inches",
                "Age 13",
                "The child weighs 40 pounds"
              ],
              "correct": 1,
              "why": "§545.412 requires a child safety seat system for children younger than 8 unless they are taller than 4'9\", the height at which an adult belt usually fits."
            },
            {
              "q": "Where should the lap portion of a seat belt sit?",
              "options": [
                "Across the stomach, above the belly button",
                "Low and snug across the hips and upper thighs",
                "Loose, so you can move freely",
                "Behind your back, with only the lap part across your lap"
              ],
              "correct": 1,
              "why": "The hip bones can take crash forces; the stomach cannot. A belt across the stomach can cause serious internal injuries."
            },
            {
              "q": "Why should you sit about 10 inches from the center of the steering wheel?",
              "options": [
                "So you can reach the radio more easily",
                "So the front airbag has room to inflate without striking you at full force",
                "Because Texas law sets a 10-inch minimum",
                "So you can see the speedometer"
              ],
              "correct": 1,
              "why": "Airbags inflate extremely fast. Sitting too close puts you in the zone where the bag is still expanding and most likely to injure you."
            },
            {
              "q": "Which child seat setup is NEVER safe?",
              "options": [
                "A forward-facing harness seat in the back seat",
                "A booster seat with the adult lap and shoulder belt",
                "A rear-facing infant seat in the front seat in front of an active airbag",
                "A rear-facing convertible seat in the back seat"
              ],
              "correct": 2,
              "why": "A deploying airbag strikes the back of a rear-facing seat right where the baby's head is. Rear-facing seats belong in the back seat."
            },
            {
              "q": "It's 82°F outside. You plan to run into a store for 'just two minutes' and leave your 3-year-old cousin in the car with the windows cracked. What is true?",
              "options": [
                "It's safe because it's not very hot and the windows are cracked",
                "A closed car heats up quickly even on mild days, cracked windows don't help, and a young child overheats much faster than an adult",
                "It's only dangerous above 100°F",
                "It's legal and safe as long as the engine is running"
              ],
              "correct": 1,
              "why": "Most of a car's temperature rise happens in the first 10 minutes, and children heat up three to five times faster than adults. Take the child with you."
            },
            {
              "q": "Which habit best prevents forgetting a child in the back seat?",
              "options": [
                "Playing loud music so you stay alert",
                "Putting your phone or bag in the back seat so you open that door every time you park",
                "Parking in the shade",
                "Leaving the air conditioning on"
              ],
              "correct": 1,
              "why": "Most of these deaths happen because a caregiver forgot. A habit that forces you to open the back door — look before you lock — breaks the 'autopilot' that causes it."
            },
            {
              "q": "You see a toddler alone in a locked car in a hot parking lot and the child seems in distress. Under Texas law, what should you do first?",
              "options": [
                "Wait 30 minutes for the owner to return",
                "Call 911; if the child is in imminent danger, you may break in to rescue them after making sure 911 has been called, and stay with the child until help arrives",
                "Leave a note on the windshield",
                "Break in immediately and drive the child to a hospital yourself"
              ],
              "correct": 1,
              "why": "Civil Practice and Remedies Code §92A.002 protects rescuers who make sure 911 is called first, use only the force needed, and stay with the child until first responders arrive."
            }
          ],
          "worked": {
            "setup": "You're driving your 6-year-old neighbor and your 14-year-old sister to a soccer game. Your car has a booster seat in the trunk. The neighbor says, 'I'm big now, I don't use a booster,' and climbs into the front seat. She's about 3 feet 10 inches tall.",
            "walkthrough": "Wrong way: you let her ride up front with the adult belt because the game starts in ten minutes. At her height, the shoulder belt crosses her neck and the lap belt rides on her stomach, and she is sitting directly in front of an airbag built for an adult. Under §545.412 you can be fined, but the real cost is the injury a belt that doesn't fit causes in even a moderate crash. Right way: put the booster in the back seat, buckle her in it so the shoulder belt crosses her chest and the lap belt sits on her hips, and check that your sister is belted too — she's under 17, so her belt is your responsibility as well. It takes about two minutes."
          },
          "miniScenario": {
            "prompt": "You get home after dropping your mom off at work. Your baby brother fell asleep in his car seat in the back, and you're tired. What's your routine before walking into the house?",
            "options": [
              "Grab your phone from the cupholder and head inside — he'll wake up soon.",
              "Check the back seat every time you park, take your brother inside with you, then lock the car.",
              "Leave the car running with the A/C on so he can finish his nap."
            ],
            "correct": 1,
            "feedback": {
              "0": {
                "good": false,
                "body": "This is exactly how most hot-car deaths happen: a tired caregiver, a sleeping child, a change in routine. Never leave a child alone in a vehicle, not even for a minute."
              },
              "1": {
                "good": true,
                "body": "Right. Look before you lock, every time, and keep the car locked so children can't climb in later on their own."
              },
              "2": {
                "good": false,
                "body": "A running car can stall, the A/C can fail, and a child can shift the car into gear. Under Penal Code §22.10, leaving a child under 7 alone for more than five minutes is an offense even with the engine on."
              }
            }
          }
        },
        {
          "id": "2.4",
          "title": "Module 2 checkpoint",
          "minutes": 30,
          "type": "checkpoint",
          "exam": [
            {
              "q": "Optimal hand position on the wheel:",
              "options": [
                "10-and-2",
                "9-and-3",
                "12 only"
              ],
              "correct": 1
            },
            {
              "q": "BGE mirror setup minimizes:",
              "options": [
                "Glare",
                "Blind spots",
                "Vibration"
              ],
              "correct": 1
            },
            {
              "q": "Highway eye focus belongs:",
              "options": [
                "On the bumper ahead",
                "12–15 sec down the road",
                "In the rearview"
              ],
              "correct": 1
            },
            {
              "q": "A glance off the road should be at most:",
              "options": [
                "0.5 sec",
                "1.5 sec",
                "3 sec"
              ],
              "correct": 0
            },
            {
              "q": "SMOG stands for:",
              "options": [
                "Speed-Mirror-Observe-Go",
                "Signal-Mirror-Over-the-shoulder-Go",
                "Stop-Mirror-Open-Go"
              ],
              "correct": 1
            },
            {
              "q": "Signal before a lane change at least:",
              "options": [
                "1 second",
                "3 seconds",
                "10 seconds"
              ],
              "correct": 1
            },
            {
              "q": "You start a lane change and find a car in your blind spot. Best response:",
              "options": [
                "Continue",
                "Return to your lane",
                "Brake hard"
              ],
              "correct": 1
            },
            {
              "q": "Glance time over 2 seconds:",
              "options": [
                "Is fine on highways",
                "Roughly doubles crash risk",
                "Only matters for texting"
              ],
              "correct": 1
            }
          ]
        }
      ]
    },
    {
      "id": "M3",
      "num": 3,
      "title": "Vehicle Operation",
      "blurb": "Steering, braking, acceleration physics, and what your car is actually doing under you.",
      "chapters": [
        {
          "id": "3.1",
          "title": "Steering — hand position and recovery",
          "minutes": 45,
          "type": "reading",
          "body": [
            "Your hands are the only thing connecting your decisions to two tons of moving metal. Everything else in this chapter is about making that connection trustworthy. And the very first rule sounds like a nitpick until you understand the physics: put your hands at 9-and-3, never 10-and-2. The driver's-ed posters you grew up seeing were wrong, and the people who updated them did it because of crash data.",
            "Here is why. The airbag in your steering wheel doesn't gently inflate like a balloon. It detonates. A sodium-azide charge fires and the bag goes from folded to fully inflated in roughly 1/25th of a second, punching outward at speeds that have been measured around 150 to 200 mph. That bag erupts from the center of the wheel and travels up and out. Whatever is sitting in its path gets launched along with it.",
            "At 10-and-2, your hands and forearms are directly over the airbag housing. When it fires, it slams your own hands back into your face and detonates under your wrists, and the documented injuries are broken thumbs, shattered fingers, fractured forearms, and de-gloving. At 9-and-3, your hands are out to the sides of the explosion path. The bag fires up the center between your arms instead of through them. Same crash, completely different hands.",
            "Now grip. Hold the wheel like you're shaking hands with it, firm but relaxed, thumbs resting along the rim rather than hooked around the inside. Hooked thumbs get broken when the wheel kicks back, which happens when a front tire hits a pothole or the curb during a skid. A relaxed grip also transmits information. You can feel the road talking through the wheel, and that feedback is how you sense a tire starting to lose grip before you'd ever see it.",
            "For everyday turns, use push-pull steering. One hand pushes the wheel up while the other slides to meet it, then that hand pulls down while the first one slides. The wheel feeds through your hands and your arms never cross. It looks less dramatic than the hand-over-hand swooping you see in movies, but it keeps both hands available and keeps your arms out of the airbag's path the entire time you're turning.",
            "Hand-over-hand is the exception, reserved for tight, slow maneuvers where push-pull simply can't rotate the wheel far enough fast enough. Parking lots, U-turns, three-point turns, sharp parking-garage ramps. The speeds are low, the airbag risk is near zero, and you need a lot of wheel quickly. Cross your hands there if you must, but the instant you're back up to road speed, your hands belong at 9-and-3.",
            "The single most important steering skill isn't a hand technique at all. It's where you point your eyes. In a skid, an emergency swerve, or any moment the car gets squirrelly, you will steer toward whatever you're looking at. This is hardwired, not a habit you can think your way out of mid-crisis. Drivers who stare at the oncoming guardrail steer straight into it. Drivers who fixate on the deer hit the deer.",
            "So you flip it on purpose: look where you want to go, not at what you're trying to avoid. Find the gap, the open lane, the clear shoulder, and aim your eyes there. Your hands follow automatically. Texas troopers call this target fixation in their crash reports, and it shows up constantly in single-vehicle wrecks on rural FM roads, where a driver drifts onto the shoulder, panics, and steers right into the only tree for half a mile because that tree is the only thing they were looking at.",
            "When you recover from a skid or a swerve, don't yank the wheel back. A violent correction in one direction sets up an even bigger swing in the other, and that secondary swing, the overcorrection, is what flips trucks and SUVs and sends cars spinning across the median. Steer smoothly, only as much as you need, and then unwind just as smoothly as the car straightens. Slow hands beat fast hands every time the car is sliding.",
            "Tie it together and steering becomes simple. Hands at 9-and-3 so a crash doesn't break them. Relaxed grip with thumbs on the rim so the wheel can't snap them and so you can feel the road. Push-pull for normal driving, hand-over-hand only for slow tight stuff. And in any emergency, your eyes do the real steering: look at your escape route, keep your inputs smooth, and let your hands quietly follow your gaze to safety."
          ],
          "keyPoints": [
            "9-and-3, never 10-and-2 — keeps hands out of the airbag's detonation path (~150-200 mph)",
            "Relaxed grip, thumbs resting on the rim — hooked thumbs get broken by wheel kickback",
            "Push-pull for normal turns; hand-over-hand only for slow, tight maneuvers",
            "Look where you want to go — target fixation makes you steer at whatever you stare at",
            "Recover smoothly; a violent yank causes the overcorrection that flips vehicles",
            "Your eyes do the real steering — hands follow your gaze automatically"
          ],
          "quiz": [
            {
              "q": "The recommended hand position on the steering wheel is:",
              "options": [
                "10-and-2",
                "9-and-3",
                "12 (one hand at top)",
                "Whatever feels comfortable"
              ],
              "correct": 1,
              "why": "9-and-3 keeps your hands out of the airbag's detonation path. The old 10-and-2 standard was changed because of injury data."
            },
            {
              "q": "10-and-2 is dangerous specifically because:",
              "options": [
                "It's harder to make tight turns",
                "An airbag deploying at ~150+ mph blasts your own hands into your face and breaks wrists/thumbs",
                "It causes muscle fatigue on long drives",
                "It blocks your view of the gauges"
              ],
              "correct": 1,
              "why": "Modern airbags fire from the center of the wheel at extreme speed. Hands at 10-and-2 sit directly in that path and get launched along with the bag."
            },
            {
              "q": "You should rest your thumbs along the rim rather than hooking them inside because:",
              "options": [
                "It looks more relaxed",
                "A hooked thumb gets broken when the wheel kicks back (pothole, curb, skid)",
                "It improves your grip on the leather",
                "TX law requires it"
              ],
              "correct": 1,
              "why": "When a front tire hits something hard, the wheel can kick violently. Thumbs hooked inside the spokes get snapped; thumbs resting on the rim don't."
            },
            {
              "q": "Push-pull steering is best described as:",
              "options": [
                "Crossing your arms hand-over-hand",
                "Feeding the wheel through your hands so your arms never cross",
                "Steering with one hand at the top",
                "Yanking the wheel sharply to turn"
              ],
              "correct": 1,
              "why": "Push-pull feeds the wheel through your hands without crossing your arms, keeping both hands available and clear of the airbag."
            },
            {
              "q": "Hand-over-hand steering is appropriate for:",
              "options": [
                "Highway driving",
                "Slow, tight maneuvers like parking and U-turns",
                "Emergency high-speed swerves",
                "It should never be used"
              ],
              "correct": 1,
              "why": "Hand-over-hand is reserved for slow, tight maneuvers where you need lots of wheel quickly and airbag risk is minimal."
            },
            {
              "q": "In a skid or emergency, you should look:",
              "options": [
                "At the obstacle you're trying to avoid",
                "Where you want the car to go",
                "Down at the steering wheel",
                "At your mirrors"
              ],
              "correct": 1,
              "why": "Eyes lead the hands. Stare at the obstacle and you'll steer into it (target fixation). Look at your escape route and your hands follow."
            },
            {
              "q": "'Target fixation' explains why single-vehicle crashes on rural roads often involve:",
              "options": [
                "Drivers falling asleep",
                "Drivers steering into the one tree or pole they were staring at",
                "Bald tires",
                "Faded lane markings"
              ],
              "correct": 1,
              "why": "A drifting driver panics, locks onto the only obstacle around, and steers straight into it because that's where their eyes were aimed."
            },
            {
              "q": "When recovering from a skid or a jolt onto the shoulder, you should:",
              "options": [
                "Yank the wheel hard to get back fast",
                "Steer smoothly and unwind gently — avoid overcorrecting",
                "Take both hands off the wheel and brake",
                "Accelerate hard to regain control"
              ],
              "correct": 1,
              "why": "A violent correction sets up an even bigger swing the other way. That overcorrection is what flips vehicles and causes fishtailing across lanes."
            }
          ],
          "worked": {
            "setup": "You're doing 60 mph on a two-lane FM road outside Bastrop at dusk. A deer steps out from the right tree line about 120 feet ahead. There's no oncoming traffic and the left lane is clear. Your hands are at 9-and-3.",
            "walkthrough": "Wrong way: you lock your eyes on the deer (the biggest, scariest thing in your windshield), stomp the brake, and your hands drift the wheel right toward exactly what you're staring at — straight into the deer, or off the shoulder into the trees. Target fixation did the steering for you. Right way: you snap your eyes to the open left lane — your escape route — and steer smoothly toward it with a controlled push-pull input, braking firmly but not slamming. Your hands follow your eyes into the gap. Once you've cleared the deer, you unwind the wheel just as smoothly back to center, no violent yank, because an overcorrection at 60 mph is how this becomes a rollover instead of a near-miss. Same deer, same road. The difference is entirely where you chose to look and how smooth your hands stayed."
          },
          "miniScenario": {
            "prompt": "You're merging onto I-10 and your right front tire catches the rumble strip on the shoulder, jerking the car right. Your instinct is to correct hard to the left to get back in your lane. What's the better move?",
            "options": [
              "Yank the wheel hard left to get back in the lane fast.",
              "Ease off the gas, look down your lane, and steer smoothly back with a gentle correction.",
              "Brake hard and let the car drift back on its own."
            ],
            "correct": 1,
            "feedback": {
              "0": {
                "good": false,
                "body": "A hard left yank is the classic overcorrection. The car swings past center, you reflexively yank right, and now it's fishtailing across lanes at freeway speed. This single mistake causes a huge share of single-vehicle rollovers in Texas."
              },
              "1": {
                "good": true,
                "body": "Eyes down your lane (where you want to go), a smooth gentle correction, and easing off the gas to settle the car. Your hands follow your eyes, the car straightens, and you unwind calmly. Smooth and survivable."
              },
              "2": {
                "good": false,
                "body": "Hard braking while one set of tires is still on the loose shoulder gravel can break traction and pull the car further sideways. Doing 'nothing' with the wheel also means you keep drifting off the road. You need a smooth steering input, not just braking."
              }
            }
          }
        },
        {
          "id": "3.2",
          "title": "Braking distance is not a feeling",
          "minutes": 50,
          "type": "scenario",
          "scene": {
            "tag": "SCENARIO 05",
            "meta": [
              "65 mph",
              "Wet road"
            ],
            "description": "You're in the right lane on a wet highway, going 65 mph. The car ahead brakes hard. How much room do you actually need to stop?"
          },
          "options": [
            {
              "letter": "A",
              "text": "About 340 feet — same as on a dry road."
            },
            {
              "letter": "B",
              "text": "About 540 feet — wet pavement roughly doubles the braking part."
            },
            {
              "letter": "C",
              "text": "About 150 feet — modern ABS makes wet stops fast."
            }
          ],
          "correct": "B",
          "consequences": {
            "A": {
              "good": false,
              "title": "You hit the car in front.",
              "body": "On wet pavement your tires lose ~50% of their grip. Stopping distance roughly doubles. The reaction-time component (~1.5 seconds = ~140 ft at 65 mph) doesn't change, but the braking component does."
            },
            "B": {
              "good": true,
              "title": "You stopped because you knew the math.",
              "body": "Reaction (~140 ft) + wet braking (~400 ft) ≈ 540 ft. You were keeping a rain-adjusted gap of 5 seconds or more, so you had time to react and brake before reaching the car ahead."
            },
            "C": {
              "good": false,
              "title": "You hit the car in front.",
              "body": "ABS prevents wheel lock so you can steer while braking. It does NOT shorten the actual stopping distance — sometimes ABS even lengthens it slightly on slick surfaces."
            }
          },
          "rule": {
            "tag": "PHYSICS",
            "title": "Energy scales with v², not v.",
            "body": "Doubling speed quadruples the kinetic energy that has to be dumped through the brakes. Halving the friction (wet) doubles the stopping distance. Both effects compound.",
            "stat": {
              "num": "~540 FT",
              "body": "wet stopping distance at 65 mph (1.5 s reaction + ~400 ft braking). On dry pavement: ~340 ft."
            }
          },
          "quiz": [
            {
              "q": "Total stopping distance is made up of:",
              "options": [
                "Just braking distance",
                "Reaction distance + braking distance",
                "Just reaction distance",
                "Tire quality alone"
              ],
              "correct": 1,
              "why": "Total stop = reaction distance (before your foot moves) + braking distance (once the brakes clamp). Both matter."
            },
            {
              "q": "At 65 mph, your reaction distance (~1.5 seconds) is roughly:",
              "options": [
                "20 feet",
                "140 feet",
                "400 feet",
                "It's zero if you're paying attention"
              ],
              "correct": 1,
              "why": "At 65 mph you cover ~95 ft/sec, so 1.5 seconds of reaction time is ~140 feet traveled before braking even begins."
            },
            {
              "q": "Doubling your speed multiplies the kinetic energy your brakes must dump by:",
              "options": [
                "2x",
                "3x",
                "4x",
                "It stays the same"
              ],
              "correct": 2,
              "why": "KE = ½mv². The velocity term is squared, so twice the speed = four times the energy, which is why braking distance grows so fast."
            },
            {
              "q": "Wet pavement, compared to dry, roughly:",
              "options": [
                "Halves your braking distance",
                "Doubles your braking distance",
                "Has no effect if you have ABS",
                "Only affects reaction distance"
              ],
              "correct": 1,
              "why": "Water cuts tire friction by about half, which roughly doubles braking distance. Reaction distance is unchanged because it happens before braking."
            },
            {
              "q": "The most dangerous time to drive in rain is often:",
              "options": [
                "After it's been raining for an hour",
                "The first 10-15 minutes, when oil floats into a greasy film",
                "Only during heavy downpours",
                "At night, regardless of how long it's rained"
              ],
              "correct": 1,
              "why": "Early light rain lifts built-up oil and rubber into a slick film instead of washing it away, making the road far slicker than it looks."
            },
            {
              "q": "ABS (anti-lock brakes) primarily:",
              "options": [
                "Shortens your stopping distance dramatically",
                "Keeps wheels from locking so you can steer while braking hard",
                "Eliminates the need for following distance",
                "Replaces the reaction-distance part of the math"
              ],
              "correct": 1,
              "why": "ABS prevents wheel lockup so you retain steering during hard braking. It does not meaningfully shorten the stopping distance and can lengthen it on loose surfaces."
            },
            {
              "q": "What is the most common type of crash in a highway work zone?",
              "options": [
                "Head-on collisions",
                "Rear-end collisions when traffic ahead slows or stops suddenly",
                "Rollovers on curves",
                "Crashes with parked cars"
              ],
              "correct": 1,
              "why": "Lane shifts, flaggers, and merges make traffic stop suddenly. Drivers who follow too closely or too fast can't stop in time, which is why slowing early and adding following distance matter so much."
            },
            {
              "q": "You see 'ROAD WORK AHEAD' on a 70 mph highway. Based on stopping-distance physics, the best move is to:",
              "options": [
                "Keep 70 until you see workers, then brake hard.",
                "Slow to the posted work-zone limit before the first cone and lengthen your following interval.",
                "Speed up to get through the zone quickly.",
                "Change lanes at the last cone."
              ],
              "correct": 1,
              "why": "Braking distance grows with the square of speed, so slowing early buys far more stopping room than braking late. Extra following distance absorbs sudden stops, and fines double when workers are present (§542.404)."
            }
          ],
          "body": [
            "Most new drivers think stopping is about reflexes — see the brake lights, hit the pedal, stop. But your reflexes are only one piece, and they're the small piece. The real story of stopping a car is two separate distances added together, and almost nobody is taught to think about them apart. Once you do, you'll understand why tailgating is so deadly and why 'I'll just brake' fails at highway speed.",
            "The first piece is reaction distance — how far the car travels in the time between your eyes seeing the hazard and your foot actually pressing the brake. For an alert driver that's about 1.5 seconds. That sounds tiny, but at 65 mph you're covering 95 feet every second, so 1.5 seconds is roughly 140 feet of travel before the brakes do anything at all. You haven't slowed down one bit during that stretch. You're just a passenger watching it happen.",
            "The second piece is braking distance — how far the car travels once the brakes are actually clamping down, until you're stopped. This is where physics gets unforgiving. Kinetic energy follows the formula KE equals one-half mass times velocity squared, and that squared term is the whole ballgame. Double your speed and you don't double the energy your brakes have to dump — you quadruple it. That's why braking distance grows so much faster than speed does.",
            "Put real numbers on it. On dry pavement, stopping from 30 mph takes roughly 110 feet total. From 60 mph it's not 220 feet — it's around 300 feet, because the braking portion roughly quadrupled while the speed only doubled. This is the trap behind 'I had plenty of room.' The gap that felt safe at 35 mph in a Houston neighborhood is nowhere near enough on a 65 mph stretch of I-45.",
            "Now make it wet, because in Texas it goes from dry to flooding in about ten minutes. Water cuts the friction between tire and road by roughly half. Your reaction distance doesn't change — that 140 feet at 65 mph is the same wet or dry, because it happens before braking. But the braking distance roughly doubles. So your total stopping distance at 65 mph jumps from around 340 feet dry to roughly 540 feet wet — about one and a half football fields.",
            "The first ten or fifteen minutes of rain are the most dangerous of all. Oil, rubber, and dust have been building up on the road since the last rain, and a light sprinkle floats all of it into a greasy film instead of washing it away. Texas drivers get caught by this constantly on the access roads and overpasses around Dallas and Austin. The road looks barely wet and behaves like it's been buttered.",
            "This is where the rule of thumb comes from. The Texas Driver Handbook (DL-7) recommends a following interval of at least 2 seconds at 30 mph or less and at least 4 seconds above 30 mph in good conditions, and calls 4 seconds the best practice for a beginning driver. Stretch it further — 5 or 6 seconds or more — in rain, at night, or behind a large truck. You measure it by picking a fixed point — an overpass shadow, a sign — and counting how long after the car ahead passes it until you do. Notice this is a time gap, not a fixed distance, which is exactly right, because a time gap automatically grows in feet as you go faster.",
            "One more piece of gear that gets misunderstood: anti-lock brakes, or ABS. People assume ABS stops you shorter. It usually doesn't — on some loose surfaces it even stops you slightly longer. What ABS actually does is keep your wheels from locking up and skidding, which means you can still steer while you're braking hard. So ABS doesn't shrink the math you're about to work through. It lets you brake at maximum and swerve around the thing at the same time, instead of plowing straight into it with locked tires.",
            "Work zones are where stopping distance matters most, which is why Texas now requires every driver education course to teach work-zone safety (Senate Bill 1366, Education Code §1001.1102). The most common work-zone crash is a rear-end collision: traffic ahead stops suddenly at a lane shift or flagger, and the driver behind is too close and too fast. Texas work zones see tens of thousands of crashes a year, and most of the people killed are drivers and passengers, not workers. Apply this chapter's math: slow to the posted work-zone limit before the first cone, because cutting speed shrinks your braking distance with the square; add extra seconds to your following interval; and put the phone away so your reaction distance stays short. Fines for moving violations double when workers are present and signs are posted (Transportation Code §542.404)."
          ]
        },
        {
          "id": "3.3",
          "title": "Stability, traction, and weight transfer",
          "minutes": 50,
          "type": "reading",
          "body": [
            "Here is the single most useful idea in this entire course: your tires only have so much grip, and everything you do with the car spends it. Accelerating spends grip. Braking spends grip. Turning spends grip. The crashes that kill new drivers almost always come down to one mistake — asking the tires for more grip than they have, all at once.",
            "Picture each tire with a \"grip budget\" of 100 units. On dry pavement a good tire might have all 100 available. Braking in a straight line might spend 90 of those units — fine, you have 90, the car stops. Turning gently through a curve might spend 40 units — also fine. The danger is doing both at the same time: 90 for braking plus 40 for turning is 130 units of grip demanded from a tire that only has 100. The tire can't deliver it, so it stops gripping and starts sliding. That slide is a skid.",
            "This is why the phrase \"slamming the brakes in a turn\" is shorthand for \"losing the car.\" You were already spending grip to turn. Stack hard braking on top and you blow past 100%. The front tires (or rear, depending) give up, and now you're a 3,000-pound object traveling in whatever direction physics chose, not you.",
            "The grip budget shrinks when conditions get worse. Rain might cut your total from 100 to 50. Ice can take it to 10. Gravel, wet leaves, oil patches, the first ten minutes of light rain on a road that hasn't rained in weeks — all of these quietly lower the budget. The mistake isn't driving on a low-grip surface; it's driving on one as if you still had 100 units to spend.",
            "Now, weight transfer — the second half of the picture. A car is not a rigid block; its weight shifts around as you drive, and grip follows weight. When you brake, the nose dives and weight shifts forward. That actually *loads* the front tires, giving them more grip (good, because the front brakes do most of the work) while *unloading* the rear tires (they now have less grip and can step out).",
            "When you accelerate, the opposite happens: weight shifts to the rear, the front end gets light, and the front tires lose some grip. This is why flooring the gas mid-corner in a powerful car can push the nose wide — the front tires you're steering with just got unloaded. When you turn, weight shifts to the *outside* tires (turn left, weight goes right). The outside tires are doing most of the cornering work precisely because they're the most loaded.",
            "The pattern underneath all of it: weight transfers toward whatever direction the car is trying to NOT go. Brake (car wants to keep going forward) → weight goes forward. Turn left (car wants to keep going straight) → weight goes right. Once you feel this, you stop being surprised by the car. You can predict which tires are loaded and which are about to give up.",
            "So what do you actually DO with this? You separate your inputs. Brake first, in a straight line, while you still can. Get your speed off BEFORE the corner, not during it. Then ease off the brake, let the car settle, and steer through the corner with grip to spare. Then, once the wheel is coming back to straight, get back on the gas. Brake — settle — steer — settle — accelerate. Each input gets its own slice of the grip budget instead of fighting the others for it.",
            "Race drivers call the smooth version of this \"slow hands, slow feet.\" Every input is gradual. You can induce a skid with a violent stab at any control — a panic brake, a yank of the wheel, a stomp on the gas. The same maneuver done smoothly keeps the tires inside their budget. Smoothness isn't a style preference; it's how you stay under 100%.",
            "If you DO exceed the budget and the car starts to slide, the recovery is counterintuitive but simple: ease off whatever you were overdoing. Skidding while braking? Ease off the brake (or, with ABS, keep firm pressure and let the system pulse). Skidding while accelerating? Lift off the gas smoothly — don't stab it. Rear sliding out in a turn? Ease off, and steer gently in the direction the rear is sliding. In every case the move is to give grip back to the tire by asking less of it. Panic does the opposite, which is why panic crashes."
          ],
          "keyPoints": [
            "Each tire has ~100% of grip to share across braking + turning + accelerating",
            "Combining hard inputs (brake + turn) demands >100% → skid",
            "Grip budget shrinks with rain (~50%), ice (~10%), gravel, oil",
            "Weight transfers toward the direction the car is trying NOT to go",
            "Separate inputs: brake → settle → steer → settle → accelerate",
            "Recovery = ease off whatever you were overdoing (give grip back)"
          ],
          "quiz": [
            {
              "q": "Your tires' total available grip is best described as:",
              "options": [
                "Unlimited on dry pavement",
                "A fixed \"budget\" shared across braking, turning, and accelerating",
                "Only relevant when braking",
                "Determined by how new the tires look"
              ],
              "correct": 1,
              "why": "Grip is a finite budget. Every input (brake/turn/accelerate) spends from the same ~100% pool at each tire."
            },
            {
              "q": "Braking hard AND steering hard at the same time tends to:",
              "options": [
                "Stop the car faster",
                "Cause a skid because you demand more grip than the tire has",
                "Automatically engage ABS",
                "Improve cornering grip"
              ],
              "correct": 1,
              "why": "Stacking two high-demand inputs exceeds the ~100% budget, so the tire stops gripping and slides."
            },
            {
              "q": "In rain, your grip budget might drop to roughly:",
              "options": [
                "90%",
                "50%",
                "5%",
                "It does not change"
              ],
              "correct": 1,
              "why": "Wet pavement roughly halves available grip — which is why the same maneuver that's fine when dry can break traction in the rain."
            },
            {
              "q": "When you brake, weight transfers:",
              "options": [
                "Forward, loading the front tires",
                "Backward, loading the rear tires",
                "To the outside tires",
                "It stays evenly distributed"
              ],
              "correct": 0,
              "why": "Braking pitches the nose down and loads the front tires — which is useful, since the front brakes do most of the stopping."
            },
            {
              "q": "The underlying rule for weight transfer is: weight shifts toward:",
              "options": [
                "Whatever direction the car is trying to go",
                "Whatever direction the car is trying NOT to go",
                "Always the front",
                "Always the heaviest corner"
              ],
              "correct": 1,
              "why": "Brake (car wants to keep going forward) → weight forward. Turn left (car wants to keep going straight) → weight right."
            },
            {
              "q": "The safe input pattern through a corner is:",
              "options": [
                "Brake and steer together, hard",
                "Brake → settle → steer → settle → accelerate",
                "Accelerate through the whole corner",
                "Steer first, then brake mid-corner"
              ],
              "correct": 1,
              "why": "Separating inputs gives each one its own share of the grip budget instead of forcing them to compete past 100%."
            },
            {
              "q": "You enter a curve too fast and it's tightening. The best move is to:",
              "options": [
                "Brake hard mid-corner",
                "Ease off the gas gently and tighten your line smoothly",
                "Stab the gas to \"settle\" the car",
                "Yank the wheel harder"
              ],
              "correct": 1,
              "why": "A gentle lift shifts weight forward for more steering grip and sheds speed without a violent, budget-blowing input."
            },
            {
              "q": "If a tire starts to skid, the recovery principle is to:",
              "options": [
                "Add more of the input that caused it",
                "Ease off whatever you were overdoing, giving grip back",
                "Close your eyes and brace",
                "Always brake harder"
              ],
              "correct": 1,
              "why": "A skid means you exceeded the budget. Reducing the offending input drops demand back under 100% and the tire grips again."
            }
          ],
          "worked": {
            "setup": "You're on a 45 mph access road in Houston. It's the first light rain in three weeks, so the road is greasy with oil. A light ahead turns red and you need to make the right turn just before it.",
            "walkthrough": "Wrong way: you carry 45 mph toward the turn, then brake AND crank the wheel together. On a dry day the tires might absorb it. Today the grip budget is ~50%, you demand ~130%, the front washes out, and you slide straight through the turn into the curb. Right way: you brake early and hard while still pointed straight — straight-line braking can use nearly the whole reduced budget safely — bleed off to ~15 mph BEFORE the turn, release the brake, let the nose come back up, then steer through with grip to spare. Same corner, same rain, opposite outcome. The only difference is that you spent your grip one input at a time."
          },
          "miniScenario": {
            "prompt": "You're turning left through a curve at 35 mph and you realize halfway through that you're carrying too much speed — the curve is tightening. What do you do?",
            "options": [
              "Brake hard NOW, mid-corner, to scrub the speed.",
              "Ease off the gas gently and tighten your steering line smoothly.",
              "Keep the gas steady and hope the tires hold."
            ],
            "correct": 1,
            "feedback": {
              "0": {
                "good": false,
                "body": "Hard braking mid-corner stacks braking grip on top of cornering grip you're already using → you blow the budget and the front (or rear) lets go. This is the classic \"braked in the curve, lost the car\" crash."
              },
              "1": {
                "good": true,
                "body": "Lifting off the gas gently shifts a little weight forward (more front grip to steer with) and sheds speed without a violent input. Smooth and survivable."
              },
              "2": {
                "good": false,
                "body": "Hoping is not an input. If the curve is genuinely tightening and you're over budget, doing nothing means running wide into the oncoming lane or the shoulder."
              }
            }
          }
        },
        {
          "id": "3.4",
          "title": "Module 3 checkpoint",
          "minutes": 30,
          "type": "checkpoint",
          "exam": [
            {
              "q": "Modern airbags deploy at:",
              "options": [
                "~50 mph",
                "~150 mph",
                "~300 mph"
              ],
              "correct": 1
            },
            {
              "q": "In a skid, you should look:",
              "options": [
                "At the obstacle",
                "Where you want to go",
                "At your lap"
              ],
              "correct": 1
            },
            {
              "q": "Wet pavement doubles your:",
              "options": [
                "Reaction time",
                "Braking distance",
                "Top speed"
              ],
              "correct": 1
            },
            {
              "q": "Doubling speed multiplies kinetic energy by:",
              "options": [
                "2x",
                "3x",
                "4x"
              ],
              "correct": 2
            },
            {
              "q": "ABS:",
              "options": [
                "Shortens stopping distance",
                "Prevents wheel lock during braking",
                "Replaces seatbelts"
              ],
              "correct": 1
            },
            {
              "q": "Braking shifts weight:",
              "options": [
                "Forward",
                "Backward",
                "Sideways"
              ],
              "correct": 0
            },
            {
              "q": "Maximum input safely combined with hard braking:",
              "options": [
                "Hard steering",
                "Light steering",
                "Anything goes — ABS handles it"
              ],
              "correct": 1
            },
            {
              "q": "Push-pull steering:",
              "options": [
                "Crosses arms",
                "Feeds wheel through hands without crossing",
                "Uses one hand at top"
              ],
              "correct": 1
            }
          ]
        }
      ]
    },
    {
      "id": "M4",
      "num": 4,
      "title": "Performing Basic Maneuvers",
      "blurb": "Turns, intersections, parking, U-turns, lane positioning.",
      "chapters": [
        {
          "id": "4.1",
          "title": "Right-of-way at every intersection type",
          "minutes": 60,
          "type": "scenario",
          "scene": {
            "tag": "SCENARIO 06",
            "meta": [
              "4-way stop",
              "Day"
            ],
            "description": "You arrive at a 4-way stop at the same moment as a car on your right. Who goes first?"
          },
          "options": [
            {
              "letter": "A",
              "text": "You go first — you signaled."
            },
            {
              "letter": "B",
              "text": "The car on your right goes first — yield-to-right tie-breaker."
            },
            {
              "letter": "C",
              "text": "Whoever is bigger."
            }
          ],
          "correct": "B",
          "consequences": {
            "A": {
              "good": false,
              "title": "Both cars enter the intersection.",
              "body": "Tie-breaker: the car on your right has right of way. Signaling doesn't override the rule. Most 4-way stop crashes are exactly this miscommunication."
            },
            "B": {
              "good": true,
              "title": "Smooth coordination, no near-miss.",
              "body": "Universal US tie-breaker: yield to the right. If three cars arrive at once and you're in the middle, the cascade still resolves clockwise."
            },
            "C": {
              "good": false,
              "title": "Wrong rule.",
              "body": "Vehicle size has nothing to do with right of way. Yield-to-right works regardless."
            }
          },
          "rule": {
            "tag": "TX TRAFFIC CODE §545.151",
            "title": "First in, first out. Tie = yield to your right.",
            "body": "At an uncontrolled intersection or a 4-way stop, the first car to come to a complete stop has right of way. If two arrive together, the car on the right goes first. If three arrive together, yield-to-right cascades clockwise from north.",
            "stat": {
              "num": "~30%",
              "body": "of urban crashes happen at intersections — almost all from right-of-way confusion."
            }
          },
          "quiz": [
            {
              "q": "At a four-way stop, two cars arrive and stop at exactly the same time, side by side. Who goes first?",
              "options": [
                "The faster car",
                "The car on the right",
                "The car on the left",
                "Whoever honks first"
              ],
              "correct": 1,
              "why": "Simultaneous arrival at a four-way stop is resolved by yielding to the car on the right."
            },
            {
              "q": "The law regarding right-of-way actually:",
              "options": [
                "Gives certain drivers the right to go",
                "Only states who must YIELD — it never grants the right to go",
                "Only applies at traffic lights",
                "Is a suggestion, not enforceable"
              ],
              "correct": 1,
              "why": "The law only assigns who must yield. 'Having' the right of way is shorthand — you still must confirm others yield before you go."
            },
            {
              "q": "You're making an unprotected left turn on a green light (no arrow). Oncoming traffic is going straight. Who has the right of way?",
              "options": [
                "You, because you were there first",
                "Oncoming traffic going straight",
                "Whoever is bigger",
                "Neither — both stop"
              ],
              "correct": 1,
              "why": "An unprotected left yields to oncoming straight-through traffic. You wait for a real gap before turning."
            },
            {
              "q": "Entering a roundabout, you must:",
              "options": [
                "Stop and wait for the roundabout to empty",
                "Yield to traffic already in the circle, then enter on a gap",
                "Enter first and let others yield to you",
                "Come to a full stop inside the circle"
              ],
              "correct": 1,
              "why": "Roundabouts work because entering traffic yields to traffic already circulating, then merges into a gap and keeps moving."
            },
            {
              "q": "A pedestrian is crossing in an UNMARKED crosswalk (no painted lines) at an intersection. You have a green light. You must:",
              "options": [
                "Proceed — they have no right of way without painted lines",
                "Yield — a pedestrian lawfully crossing has right of way in marked AND unmarked crosswalks",
                "Honk and proceed slowly",
                "Yield only if a walk signal is lit"
              ],
              "correct": 1,
              "why": "Texas law (and the Lisa Torry Smith Act) protects pedestrians in marked and unmarked crosswalks. A green light is not a defense for hitting a lawful pedestrian."
            },
            {
              "q": "The single most useful mental habit at any intersection is to ask:",
              "options": [
                "How fast can I clear this?",
                "Who is supposed to yield here — and are they actually doing it?",
                "Is anyone watching me?",
                "Can I make the light?"
              ],
              "correct": 1,
              "why": "Knowing who must yield is only half the job; confirming they actually yield before you commit is what prevents the crash."
            }
          ],
          "body": [
            "Right-of-way is the single most misunderstood idea in driving, and the misunderstanding kills people. Here is the rule that fixes most of it: the law never GIVES you the right of way. It only says who must YIELD it. You can be 100% in the right and 100% dead. So the real skill isn't knowing when you have the right of way — it's knowing who's supposed to yield, and then watching to make sure they actually do.",
            "Start with the four-way stop, because it's where teens freeze. The rule has a clear order. First to fully stop is first to go. If two of you stop at the same time, the driver on the RIGHT goes first. If you're directly across from each other and both going straight or both turning right, you can go at the same time — you won't conflict. The only real conflict is left turns: a left-turning driver yields to oncoming traffic going straight or turning right.",
            "Uncontrolled intersections — no signs, no lights, common in Texas neighborhoods — run on the same 'yield to the right' rule, but with a catch: nobody has a stop sign, so nobody is obviously 'first.' Slow to where you could stop, make eye contact, and yield to the car on your right. Treat every uncontrolled intersection as if the other driver doesn't see you, because half the time they don't.",
            "T-intersections are simpler than they look: traffic on the road that ends (the stem of the T) yields to traffic on the through road (the top of the T). If you're coming up the stem to a road with no stop sign for the cross traffic, you wait for a gap. The through road has the right of way even without a sign, because the geometry makes it the dominant road.",
            "The unprotected left turn is the most dangerous legal maneuver you'll do every single day. Green light, no green arrow, you're turning left across oncoming traffic. You do NOT have the right of way — oncoming traffic going straight does. You pull into the intersection, wait for a real gap (not a 'maybe'), and complete the turn. If the light turns yellow, you finish your turn — you're already legally in the intersection. Most left-turn crashes happen because the turning driver accepted a gap that wasn't actually there.",
            "Roundabouts are spreading across Texas and they confuse people raised on stop signs. The rule is dead simple: yield to traffic ALREADY in the circle, then enter when there's a gap and keep moving. Don't stop in the circle. Signal right as you exit. The whole design works because everyone yields on entry — the moment someone stops inside the circle to 'be polite,' it breaks.",
            "Emergency vehicles override everything. Lights and sirens mean you pull to the right and stop, clearing the intersection if you're in it. You do not have the right of way over an ambulance no matter what your light says. And funeral processions in Texas have the right of way — the lead car obeys signals, but the rest of the procession follows through, and you yield to them.",
            "Pedestrians are the right-of-way category that turns into a homicide charge when you get it wrong. A pedestrian legally in a crosswalk — marked OR unmarked — has the right of way over you, period. The Lisa Torry Smith Act made failing to yield to a pedestrian in a crosswalk a serious criminal offense in Texas when it causes injury or death. 'I had a green light' is not a defense if a person was lawfully crossing.",
            "Pull all of this together with one mental habit: at every intersection, ask 'who is supposed to yield here?' If the answer is 'the other guy,' your job is to confirm they're actually doing it before you commit. Right-of-way is a system for assigning blame after a crash. Defensive driving is the system for not having the crash in the first place. You want both, but if you can only have one at 40 mph, take the second."
          ]
        },
        {
          "id": "4.2",
          "title": "Parallel parking without panic",
          "minutes": 50,
          "type": "scenario",
          "scene": {
            "tag": "SCENARIO 07",
            "meta": [
              "Parallel park",
              "Tight space"
            ],
            "description": "You're trying to parallel park between two cars in a space about 1.5 car lengths long. Where do you start?"
          },
          "options": [
            {
              "letter": "A",
              "text": "Pull alongside the car in front of the empty space, ~2 ft apart."
            },
            {
              "letter": "B",
              "text": "Pull into the space front-first."
            },
            {
              "letter": "C",
              "text": "Start parallel to the curb, then back in."
            }
          ],
          "correct": "A",
          "consequences": {
            "A": {
              "good": true,
              "title": "Classic technique — back in at 45°, then straighten.",
              "body": "Stop with rear bumpers aligned. Reverse, hard right, until you're at 45°. Straighten. Hard left to bring the front in. Pull forward to center. This works in any space about 1.3+ car lengths."
            },
            "B": {
              "good": false,
              "title": "You can't fit.",
              "body": "Front-first into a tight space leaves the back of your car sticking out into the lane. The geometry of cars means parallel parking always works rear-first."
            },
            "C": {
              "good": false,
              "title": "You'll hit the curb.",
              "body": "Starting parallel to the curb and trying to go back in straight line will run you into either the curb or the car behind. The 45° angle is what gives you clearance."
            }
          },
          "rule": {
            "tag": "GEOMETRY",
            "title": "Pivot from the front car's rear bumper.",
            "body": "1) Pull alongside front car, 2 ft gap. 2) Stop with rear bumpers aligned. 3) Reverse, hard right (or hard left in left-side parking). 4) Stop at 45° to the curb. 5) Straighten the wheel, continue reversing until your front bumper clears the front car's rear. 6) Hard left to bring your front in. 7) Pull forward to center."
          },
          "quiz": [
            {
              "q": "Parallel parking always works:",
              "options": [
                "Front-first",
                "Rear-first (back in)",
                "Either way, doesn't matter",
                "Only with a backup camera"
              ],
              "correct": 1,
              "why": "The car pivots around its rear wheels, so backing in tucks the rear corner first. Front-first leaves the back end stuck out in the lane."
            },
            {
              "q": "Before reversing into a parallel space, you align your car's:",
              "options": [
                "Front bumpers",
                "Rear bumpers",
                "Side mirrors",
                "Headlights"
              ],
              "correct": 1,
              "why": "Lining your rear bumper up with the front car's rear bumper sets the correct pivot point."
            },
            {
              "q": "The angle you want to reach before straightening the wheel is about:",
              "options": [
                "10-20°",
                "30-45°",
                "60-80°",
                "Straight back, 0°"
              ],
              "correct": 1,
              "why": "About 45° gives the geometry to clear the front car's rear bumper as you continue backing in."
            },
            {
              "q": "The reason parallel parking can't be done front-first is that:",
              "options": [
                "It's illegal in Texas",
                "The car pivots around its rear wheels, so the rear must enter first",
                "Front-wheel-drive cars can't reverse well",
                "Mirrors only work in reverse"
              ],
              "correct": 1,
              "why": "Steering pivots the car around its rear axle. Backing in lets the rear corner tuck in first along a tightening arc."
            },
            {
              "q": "On the Texas DPS road test, when parallel parking you should:",
              "options": [
                "Rely only on the backup camera",
                "Use mirrors and camera but also physically turn and check blind spots",
                "Never use the camera",
                "Park front-first to save time"
              ],
              "correct": 1,
              "why": "Examiners want to see real blind-spot head checks. Cameras flatten depth and hide curb height, so they're an aid, not a replacement."
            },
            {
              "q": "A space about 1.5 car lengths long is:",
              "options": [
                "Too small to ever fit",
                "Workable with the standard back-in technique (works at ~1.3+ lengths)",
                "Only doable front-first",
                "Requires you to bump the other cars"
              ],
              "correct": 1,
              "why": "The standard pivot-and-straighten technique fits any space roughly 1.3 car lengths or longer."
            }
          ],
          "body": [
            "Parallel parking feels like a personality test, but it's pure geometry, and geometry doesn't care how nervous you are. The reason it works rear-first and never front-first is the same reason a key only turns one way: your car pivots around its rear wheels, which barely change position while the front end swings wide. Backing in lets you tuck the rear corner into the space first and then bring the long front end in along a tightening arc. Going front-first leaves your back end hanging out in the lane with no way to pull it in.",
            "The whole maneuver is a fixed sequence of reference points, not a feel you have to develop. You line up alongside the car ahead of the empty space, about two feet off it, with your rear bumpers roughly even. That alignment sets the pivot. From there it's reverse with hard right lock until you're at about 45 degrees, straighten the wheel to slide back, then hard left to swing the front in. Same numbers every time, which is why a checklist beats nerve.",
            "One Texas-specific note before you decide: the DPS road test still includes parallel parking in many regions, and you're allowed to use your mirrors and back-up camera, but examiners want to see you physically turn your head and check your blind spots, not just stare at a screen. Cameras flatten depth and hide the curb height. Now look at the setup below and choose where to start."
          ]
        },
        {
          "id": "4.3",
          "title": "U-turns, three-points, and reversing",
          "minutes": 45,
          "type": "reading",
          "body": [
            "Turning the car around and backing it up are where new Texas drivers rack up the most parking-lot dents and the most DPS test failures — not because the moves are hard, but because they all happen slowly, at sharp angles, with your sight lines blocked. The three maneuvers in this chapter — U-turns, three-point turns, and reversing — share one rule above all others: speed is your enemy here, and your eyes do the work your mirrors can't.",
            "Start with the U-turn, because the first thing to get right is whether it's even legal. In Texas a U-turn is legal by default — there's no statewide ban — but you may not make one where a posted sign forbids it, and Transportation Code §545.101 requires that you can complete the turn safely without interfering with other traffic. The practical test is simple: if you'd have to back up to finish the turn, the road was too narrow and you should have made a three-point turn instead.",
            "There are also places a U-turn is specifically off the table even without a sign. You can't make one where your view is obstructed — near the crest of a hill or a curve where oncoming drivers can't see you in time. And §545.102 bans turning across a divided highway's median except at an opening intended for it. When in doubt on a narrow Texas farm-to-market road with limited sight distance, treat the U-turn as a bad idea and use a three-point turn.",
            "The three-point turn, sometimes called a K-turn, is your legal substitute when the road is too narrow to swing a U-turn in one arc. It's three distinct movements. First, signal right and pull close to the right curb, then turn hard left and pull forward across the road until your front wheels are near the far curb. Stop.",
            "Second movement: shift to reverse, turn the wheel hard right, and back up across the road toward the curb you started from, until you have room to clear forward in the new direction. Stop again. Third movement: shift back to drive, straighten the wheel, and pull forward in the direction you now want to go. Forward-left, reverse-right, forward-straight — that's the whole pattern, and you only do it when traffic is clear in both directions.",
            "Reversing is its own skill and it kills more than fender-bumpers — backover crashes injure thousands of small children every year, almost always in driveways and parking lots. The single biggest fix is to turn around and look. Put your right arm over the passenger seat, turn your head, and look directly out the rear window. That direct view sees things a mirror or a camera will miss, especially low objects close to the bumper.",
            "Your backup camera is an aid, not a replacement, and Texas examiners know the difference. A camera flattens depth, so it's terrible at judging how close you are to the car behind you, and it has a hard time showing a child or a bike lying just below its field of view. Use it for what it's good at — seeing the curb line and large obstacles — but build the habit of the head-turn first. The day the camera lens is fogged, iced, or muddy, your neck is the only camera you've got.",
            "Finally, slow down. Reverse is the one direction where there is almost never a reason to hurry, and speed makes everything worse: less reaction time, more steering error, more damage if you hit something. Idle speed is plenty. Cover the brake the entire time so your foot is ready, ease off it to creep, and stop the instant anything looks wrong. Slow reversing turns a potential crash into a harmless pause."
          ],
          "keyPoints": [
            "U-turn is legal in TX by default (§545.101), but illegal where signed, where your view is obstructed, or across a divided median except at an opening (§545.102)",
            "If you'd have to back up to finish a U-turn, the road was too narrow — use a three-point turn",
            "Three-point turn: forward-left → reverse-right → forward-straight, only when both directions are clear",
            "When reversing, turn your head and look out the rear window — the camera is an aid only",
            "Backover crashes injure thousands of kids a year; the direct head-turn sees what cameras miss",
            "Reverse at idle speed with the brake covered — there's never a reason to hurry backward"
          ],
          "quiz": [
            {
              "q": "A U-turn in Texas is:",
              "options": [
                "Always illegal",
                "Legal by default unless a sign prohibits it, your view is obstructed, or you'd cross a divided median improperly",
                "Only legal at intersections with signals",
                "Legal only on highways"
              ],
              "correct": 1,
              "why": "TX has no statewide U-turn ban (§545.101), but they're illegal where signed, where your view is obstructed, or across a divided median except at an opening (§545.102)."
            },
            {
              "q": "If you'd have to back up to finish a U-turn, it means:",
              "options": [
                "You're doing it correctly",
                "The road was too narrow — you should have made a three-point turn",
                "You should speed up",
                "You should turn the wheel less"
              ],
              "correct": 1,
              "why": "Needing to reverse to complete the turn means the road couldn't fit a single-arc U-turn. A three-point turn is the right tool."
            },
            {
              "q": "A U-turn is specifically prohibited:",
              "options": [
                "On any road wider than two lanes",
                "Near a hill crest or curve where your view is obstructed",
                "Whenever it's daytime",
                "Only in downtown areas"
              ],
              "correct": 1,
              "why": "You may not make a U-turn where oncoming drivers can't see you in time, such as near a hill crest or curve with limited sight distance."
            },
            {
              "q": "A three-point turn consists of how many movements?",
              "options": [
                "Two",
                "Three",
                "Four",
                "Five"
              ],
              "correct": 1,
              "why": "Three movements: forward-left, reverse-right, then forward-straight in the new direction."
            },
            {
              "q": "The correct sequence of a three-point turn is:",
              "options": [
                "Reverse-right, forward-left, reverse-straight",
                "Forward-left, reverse-right, forward-straight",
                "Forward-right, reverse-left, forward-straight",
                "Reverse-left, forward-right, reverse-straight"
              ],
              "correct": 1,
              "why": "Pull forward turning hard left, back up turning hard right, then pull forward straight in the new direction."
            },
            {
              "q": "When reversing, the most important thing to do is:",
              "options": [
                "Rely only on the backup camera",
                "Turn your head and look directly out the rear window",
                "Watch the side mirrors only",
                "Reverse quickly to minimize the time exposed"
              ],
              "correct": 1,
              "why": "A direct head-turn sees low or close objects that mirrors and cameras miss, which is critical for preventing backover crashes."
            },
            {
              "q": "A backup camera is best described as:",
              "options": [
                "A full replacement for checking over your shoulder",
                "An aid that's good for the curb line and large objects but flattens depth and has a low blind zone",
                "Required by Texas law on all vehicles",
                "Only useful at night"
              ],
              "correct": 1,
              "why": "Cameras flatten depth and miss low/close objects like children. Use them as a secondary aid, not a substitute for the head-turn."
            },
            {
              "q": "The right speed for reversing is:",
              "options": [
                "As fast as is safe to save time",
                "Idle speed, with the brake covered, ready to stop instantly",
                "Whatever the car in the next spot is doing",
                "Fast enough that you don't roll backward downhill"
              ],
              "correct": 1,
              "why": "There's almost never a reason to hurry in reverse. Idle speed with the brake covered turns a potential crash into a harmless pause."
            }
          ],
          "worked": {
            "setup": "You're on a narrow two-lane farm-to-market road north of Waco and you've missed your turn. The road is about 22 feet wide, there's a slight hill crest about 300 feet behind you, and you need to head back the other way. There's no traffic right now.",
            "walkthrough": "Wrong way: you crank a U-turn right here. The road's too narrow to swing it in one arc, so you end up stopped at a sharp angle, blocking both lanes, and have to shift to reverse to finish — and now a car comes over that hill crest at 60 mph and can't see you until it's almost on top of you. That's exactly the obstructed-view, can't-complete-it U-turn that §545.101 is written to prevent. Right way: you recognize the road is too narrow and your sight distance behind you is bad, so you do a three-point turn instead. Signal right, pull to the right edge, hard left forward across to the far edge, stop. Reverse with hard right back toward your starting edge, watching out the rear window the whole time, stop. Then drive forward straight in the new direction. Each movement is short, you're never stuck blocking the road for long, and you've turned around legally and safely. Same goal, same road — the three-point turn just respected the geometry the U-turn ignored."
          },
          "miniScenario": {
            "prompt": "You're backing out of a parking spot at a busy H-E-B lot. Your car has a backup camera. What's the right way to do it?",
            "options": [
              "Watch the camera screen the whole time — that's what it's for.",
              "Turn your head and look out the rear window as the primary check, using the camera as a secondary aid, and creep out slowly with the brake covered.",
              "Back out quickly before another car takes the lane behind you."
            ],
            "correct": 1,
            "feedback": {
              "0": {
                "good": false,
                "body": "Camera-only is how backover crashes happen. The camera flattens depth and has a blind zone right below the bumper — exactly where a small child or a shopping cart can be. It can't replace your eyes."
              },
              "1": {
                "good": true,
                "body": "Head-turn as the primary view, camera as a backup, idle speed, brake covered. That's the habit Texas DPS examiners look for and the one that actually prevents backovers."
              },
              "2": {
                "good": false,
                "body": "Speed in reverse is never the answer. Backing fast in a crowded lot gives you almost no time to react to a pedestrian, a cart, or a car cutting behind you — and far more damage if you hit something."
              }
            }
          }
        },
        {
          "id": "4.4",
          "title": "Freeway entry, exit, and lane discipline",
          "minutes": 15,
          "type": "reading",
          "body": [
            "The acceleration lane on a Texas freeway entrance ramp is not a \"merge slowly and hope\" lane — it's a runway. Your job between the ramp and the freeway is to match the speed of traffic in the right lane, which on most TX freeways means getting yourself to 65–75 mph before the dashed line ends. Drivers who merge at 45 force everyone behind them to brake on a 70-mph road, which is how chain-reaction rear-end crashes start. Use the full length of the acceleration lane: signal, scan the gap you want, accelerate, and slide in. The pattern is signal-then-look-then-go, not look-then-signal-then-pray.",
            "Gap selection matters more than nerve. You want a gap roughly four car lengths long at freeway speed; smaller than that and you're cutting someone off, larger than that and you're probably waiting too long and running out of ramp. Once you're on the freeway, the right lane is the slowest lane by Texas convention and by Transportation Code §545.351, which sets prima facie limits but also requires you to drive at a speed \"reasonable and prudent under the circumstances.\" Cruising in the left lane below the flow of traffic is both rude and, on most TX freeways, illegal under §545.051(b) (the keep-right-except-to-pass rule). Use the left lane to pass, then come back.",
            "Exits are where teen drivers crash most. The fix is simple: pick your exit lane a half-mile out, not 200 feet out. If you find yourself two lanes from the exit with the gore point coming up, take the next exit instead — weaving across three lanes at 65 mph to make an off-ramp is how single-vehicle rollovers happen. At lane closures (the orange-cone funnel), use the zipper merge: stay in your lane until the merge point, then alternate one-for-one with the lane next to you. Merging a mile early doesn't help anyone; it just makes the open lane shorter. Texans treat zipper merging as rude, which is wrong — TxDOT explicitly endorses it.",
            "Leaving the freeway has its own rules. Signal, move into the deceleration lane, and do most of your slowing there — not in the main lanes, where the driver behind you expects you to hold speed. Then check your speedometer: after miles at 70, 45 feels like a crawl, and drivers routinely enter tight exit ramps far too fast. Watch for the posted ramp advisory speed. If you miss your exit, go on to the next one; never stop, back up, or cut across the gore area (the striped triangle between the ramp and the main lanes). Many Texas freeways have one-way frontage roads, so read the arrows and signs before you turn, and use the U-turn lanes at interchanges instead of improvising a turn across traffic."
          ],
          "keyPoints": [
            "Acceleration lane = match freeway speed before the dashed line ends",
            "Right lane is the slow lane; left lane is for passing (§545.051(b))",
            "§545.351 sets prima facie limits but requires \"reasonable and prudent\" speed",
            "Pick your exit lane half a mile out — no weaving across three lanes",
            "Zipper merge at closures: stay in your lane until the merge point, then alternate"
          ],
          "quiz": [
            {
              "q": "You're on a freeway acceleration lane and traffic in the right lane is moving 70 mph. What speed should you be at when you merge?",
              "options": [
                "Around 45 mph — slow is safe.",
                "Around 55 mph — splitting the difference.",
                "Around 70 mph — match the flow.",
                "Whatever speed you happen to be at when the lane ends."
              ],
              "correct": 2,
              "why": "Merging at freeway speed is the rule. Merging slow forces 70-mph traffic to brake for you, which is how chain-reaction crashes start. The acceleration lane exists to let you reach traffic speed."
            },
            {
              "q": "Per TX Transp. Code §545.351, the posted speed limit is:",
              "options": [
                "An absolute ceiling — driving any slower is always legal.",
                "A prima facie limit; you must still drive at a \"reasonable and prudent\" speed for the conditions.",
                "A suggestion that becomes enforceable only at 10 mph over.",
                "Irrelevant on rural roads."
              ],
              "correct": 1,
              "why": "§545.351 sets prima facie limits but requires speeds that are reasonable and prudent under conditions. In fog, rain, or heavy traffic, the posted limit can be too fast — and you can be cited for driving at the limit if conditions warranted slower."
            },
            {
              "q": "You're approaching a lane closure on I-35 and the right lane ends in half a mile. The correct behavior is:",
              "options": [
                "Merge left immediately so you're not \"that guy\" at the cones.",
                "Stay in the right lane until the merge point, then zipper one-for-one with the left lane.",
                "Straddle both lanes to block people from passing you.",
                "Speed up to get past everyone before the closure."
              ],
              "correct": 1,
              "why": "TxDOT explicitly endorses the zipper merge: use both lanes to the merge point, then alternate. It shortens the backup and uses the road's full capacity. Merging a mile early just makes the open lane shorter for everyone."
            },
            {
              "q": "You realize you've just passed your exit on a Texas freeway. What should you do?",
              "options": [
                "Stop on the shoulder and back up to the ramp.",
                "Cut across the striped gore area while you still can.",
                "Continue to the next exit and use the frontage road or a U-turn lane to come back.",
                "Slow to 30 mph in the right lane while you decide."
              ],
              "correct": 2,
              "why": "Backing up or cutting across the gore on a freeway invites a high-speed crash. A missed exit costs a few minutes; take the next one and loop back."
            },
            {
              "q": "Where should you do most of your slowing when you exit a freeway?",
              "options": [
                "In the main travel lane, before the exit begins",
                "In the deceleration lane or exit ramp",
                "Only after you reach the frontage road",
                "Anywhere — it doesn't matter"
              ],
              "correct": 1,
              "why": "Traffic behind you expects you to hold speed in the main lanes. Move into the deceleration lane first, then slow down, watching the ramp's posted advisory speed."
            },
            {
              "q": "You're driving below the speed of other traffic on a multi-lane freeway. Under Transportation Code §545.051(b), which lane should you use?",
              "options": [
                "The left lane, so faster cars can pass on the right",
                "Any lane you like",
                "The right-hand lane available for traffic",
                "The shoulder"
              ],
              "correct": 2,
              "why": "§545.051(b) requires a driver moving more slowly than the normal speed of traffic to use the right-hand lane available for traffic (or keep as close as practical to the right edge). The left lane is for passing."
            }
          ]
        },
        {
          "id": "4.5",
          "title": "Module 4 checkpoint",
          "minutes": 30,
          "type": "checkpoint",
          "exam": [
            {
              "q": "4-way stop tie-breaker:",
              "options": [
                "Bigger car wins",
                "Yield to the right",
                "Whoever signals first"
              ],
              "correct": 1
            },
            {
              "q": "Pedestrian in an unmarked crosswalk has:",
              "options": [
                "No right",
                "Right of way",
                "Right only at signaled crosswalks"
              ],
              "correct": 1
            },
            {
              "q": "Parallel parking is always done:",
              "options": [
                "Front-first",
                "Rear-first",
                "Doesn't matter"
              ],
              "correct": 1
            },
            {
              "q": "In parallel parking you align:",
              "options": [
                "Front bumpers",
                "Rear bumpers",
                "Side mirrors"
              ],
              "correct": 1
            },
            {
              "q": "Three-point turn movements:",
              "options": [
                "Two",
                "Three",
                "Five"
              ],
              "correct": 1
            },
            {
              "q": "Default U-turn rule in TX:",
              "options": [
                "Always illegal",
                "Legal unless prohibited",
                "Only at intersections"
              ],
              "correct": 1
            },
            {
              "q": "Backup cameras:",
              "options": [
                "Replace the head check",
                "Are an aid, not a replacement",
                "Are required by TX law"
              ],
              "correct": 1
            },
            {
              "q": "Best reversing speed:",
              "options": [
                "As fast as you can",
                "Slowly with brake covered",
                "Whatever feels normal"
              ],
              "correct": 1
            }
          ]
        }
      ]
    },
    {
      "id": "M5",
      "num": 5,
      "title": "Sharing the Roadway",
      "blurb": "Pedestrians, cyclists, motorcycles, school buses, emergency vehicles, large trucks.",
      "chapters": [
        {
          "id": "5.1",
          "title": "Cyclists, motorcycles, and the \"looked but didn't see\" effect",
          "minutes": 50,
          "type": "scenario",
          "scene": {
            "tag": "SCENARIO 08",
            "meta": [
              "Left turn",
              "Day"
            ],
            "description": "You're waiting to turn left at an intersection. You look, see no cars, and start the turn. A motorcycle hits your driver's side."
          },
          "options": [
            {
              "letter": "A",
              "text": "It was the motorcyclist's fault — they should have braked."
            },
            {
              "letter": "B",
              "text": "You looked but didn't see — your brain filtered the small visual signature."
            },
            {
              "letter": "C",
              "text": "It was unavoidable."
            }
          ],
          "correct": "B",
          "consequences": {
            "A": {
              "good": false,
              "title": "Common defense, wrong answer.",
              "body": "Motorcycles are visible. The \"looked but didn't see\" effect (LBDS) is a known cognitive failure: your brain expects car-sized visual signatures and filters out smaller ones. The fault is on the turning driver in nearly all cases."
            },
            "B": {
              "good": true,
              "title": "You understand the bias.",
              "body": "LBDS is a documented cognitive failure. The fix: explicitly look for two-wheelers as a separate scan, not part of \"looking for cars.\""
            },
            "C": {
              "good": false,
              "title": "It was avoidable.",
              "body": "A two-second extra scan dedicated to two-wheelers prevents most of these crashes."
            }
          },
          "rule": {
            "tag": "NHTSA",
            "title": "Looked but didn't see.",
            "body": "When you scan for traffic, your brain pattern-matches \"car shape.\" A motorcycle, bicycle, or pedestrian has a smaller signature and can be filtered out. Counter-act this by explicitly thinking \"any two-wheelers? any pedestrians?\" as a second scan.",
            "stat": {
              "num": "~40%",
              "body": "of motorcycle-vs-car crashes are left-turning cars in front of an oncoming bike. The driver almost always says \"I never saw them.\""
            }
          },
          "quiz": [
            {
              "q": "\"Looked but didn't see\" describes:",
              "options": [
                "A driver lying about looking",
                "A real cognitive failure where your brain filters small visual signatures",
                "A mechanical mirror problem"
              ],
              "correct": 1,
              "why": "LBDS is a documented perception bias. Your brain pattern-matches car shapes and filters non-car traffic out before you're even aware of it."
            },
            {
              "q": "The fix for LBDS is:",
              "options": [
                "Better mirrors",
                "Explicitly scan a second time for two-wheelers and pedestrians",
                "Drive only during the day"
              ],
              "correct": 1,
              "why": "Naming the target — 'any bikes? any pedestrians?' — re-engages your perception of small traffic that the first scan filtered out."
            },
            {
              "q": "Most motorcycle-vs-car crashes involve:",
              "options": [
                "Speeding bikes",
                "Cars turning left in front of an oncoming bike",
                "Bad weather"
              ],
              "correct": 1,
              "why": "Around 40% of fatal motorcycle crashes are a car turning left across the path of an oncoming bike."
            },
            {
              "q": "A motorcycle is hard to judge for speed and distance mainly because:",
              "options": [
                "It's narrow, so your eyes get fewer width cues as it approaches",
                "It's always going faster than traffic",
                "Its headlight is too bright"
              ],
              "correct": 0,
              "why": "A narrow object doesn't visibly 'grow' the way a car does, so your brain underestimates how fast it's closing."
            },
            {
              "q": "Under Texas Transportation Code §545.060(d), a motorcycle is:",
              "options": [
                "Required to ride on the shoulder",
                "Entitled to the full use of a traffic lane",
                "Limited to half a lane so cars can share it"
              ],
              "correct": 1,
              "why": "A motorcyclist has the legal right to the entire lane. You can't crowd or share a lane with one."
            },
            {
              "q": "Texas's statewide rule on giving cyclists a set passing distance is:",
              "options": [
                "A strict three-foot law statewide",
                "No statewide set-distance law — only some city ordinances — but you must still pass safely",
                "There is no rule at all about passing cyclists"
              ],
              "correct": 1,
              "why": "The statewide safe-passing bill was vetoed in 2009; only local ordinances set a fixed distance, but you're still required to pass at a safe distance and are liable if you don't."
            },
            {
              "q": "In Texas driver education, SEE iT stands for:",
              "options": [
                "Stop, Enter, Exit in Turns",
                "Search, Evaluate, Execute in Texas",
                "See, Expect, Escape in Traffic",
                "Signal, Evaluate, Enter in Texas"
              ],
              "correct": 1,
              "why": "SEE iT is the Texas space management system: Search for risks, Evaluate them, and Execute a safe response."
            },
            {
              "q": "Waiting to turn left, you see a single headlight approaching. What is the best response?",
              "options": [
                "Assume it is a car with a broken headlight far away",
                "Turn quickly before it arrives",
                "Flash your high beams at it",
                "Treat it as a motorcycle, judge the gap generously, and wait if unsure"
              ],
              "correct": 3,
              "why": "A single light is often a motorcycle. Narrow vehicles look farther and slower than they are, so give extra margin."
            },
            {
              "q": "A cyclist is riding near the edge of your lane and a car is coming the other way. You should:",
              "options": [
                "Pass close and quickly",
                "Honk so the cyclist moves onto the shoulder",
                "Slow down and stay behind until you can pass with plenty of room",
                "Pass on the cyclist's right"
              ],
              "correct": 2,
              "why": "Never squeeze past a cyclist because of oncoming traffic. Wait, then pass with as much room as you safely can."
            },
            {
              "q": "Under the Lisa Torry Smith Act, failing to yield to a pedestrian in a crosswalk and causing bodily injury is:",
              "options": [
                "A Class A misdemeanor, or a state jail felony if the injury is serious",
                "Only a warning",
                "A $25 fine",
                "Not an offense if your light was green"
              ],
              "correct": 0,
              "why": "The 2021 law made injuring a pedestrian in a crosswalk through failure to yield a criminal offense."
            },
            {
              "q": "Why should you leave at least 4 seconds behind a motorcycle?",
              "options": [
                "Motorcycles always travel slower than cars",
                "A rider can slow quickly, sometimes without a brake light, and can stop in a shorter distance",
                "It is only needed at night",
                "Motorcycles cannot brake hard"
              ],
              "correct": 1,
              "why": "Riders often slow by rolling off the throttle or downshifting, and a bike can stop shorter than your car."
            },
            {
              "q": "The Execute step of SEE iT means:",
              "options": [
                "Looking far ahead for hazards",
                "Guessing what other drivers will do",
                "Writing down hazards after the drive",
                "Acting: adjusting speed, lane position and space, and communicating"
              ],
              "correct": 3,
              "why": "Execute is the action step: speed, position, following interval and communication."
            }
          ],
          "body": [
            "Here is the crash that catches more new drivers than almost any other, and it never feels like your fault while it's happening. You pull up to turn left. You look at the oncoming lane. You see no cars. You go. And a motorcycle you swear was not there a second ago slams into your driver's door. You weren't lying when you said you looked. You did look. Your brain just didn't register what your eyes saw.",
            "This is called the \"looked but didn't see\" effect, and it's not carelessness — it's how human perception actually works. When you scan for traffic, your brain isn't recording a video. It's pattern-matching against what it expects to find, and on a road it expects car-shaped blobs. A motorcycle, a bicycle, or a person on foot has a smaller, thinner visual signature. When your brain is busy hunting for cars, that small signature gets filtered out before it ever reaches your conscious attention. You looked right at the bike and your brain quietly deleted it.",
            "The reason this matters so much for you specifically: motorcycles and bikes don't get the benefit of the doubt your brain gives to big objects. A two-wheeler is also harder to judge for speed and distance because it's narrow — there's no width changing as it gets closer to give your eyes a clear cue. So a bike that's actually coming fast can look slow and far away, and you pull out in front of it. The fix isn't \"look harder.\" You already looked. The fix is to add a second, separate scan where you consciously think \"any two-wheelers? any pedestrians?\" — naming the thing forces your brain to actually search for it. That's the decision the scenario below is testing.",
            "Texas law is also blunter than people expect here. A motorcycle is entitled to the full use of a traffic lane under §545.060(d) — you cannot squeeze past one in the same lane or treat it as half a vehicle. And while Texas does NOT have a statewide three-foot passing law for bicycles (a safe-passing bill was famously vetoed in 2009, so the only such rules are city ordinances in places like Austin and San Antonio), you are still required to pass a cyclist at a safe distance and you remain liable when you don't. Treat every two-wheeler as a full road user with a name and a family, because legally and morally, that's exactly what they are.",
            "Texas driver education gives you a name for the habit that prevents this crash: SEE iT, short for Search, Evaluate, Execute in Texas. Search means scanning far ahead, to the sides and behind, including a deliberate search for two-wheelers and people on foot. Evaluate means predicting what those road users might do and judging how much space and time you have. Execute means acting on it: adjusting speed, lane position and following interval, and communicating with signals, lights and eye contact. Run it all the time, not only when something already looks wrong.",
            "At a left turn, SEE iT looks like this. Search: look through the intersection to the far side, check the oncoming lanes twice, once for cars and once for motorcycles and bicycles, and check the crosswalk you are about to turn across. Evaluate: a single headlight, or one that weaves slightly, is probably a motorcycle; judge its gap generously, because narrow vehicles look farther away and slower than they really are. Execute: if you are not sure, wait. A few seconds of patience costs you nothing. Turning across a motorcycle can cost someone their life.",
            "Cyclists need the same care. Expect a rider to move left to avoid debris, a storm drain or an opening car door, and expect them to take the full lane when it is too narrow to share. When you pass, slow down and move over as far as you safely can, ideally a full lane change. If a car is coming the other way, stay behind the cyclist until you can pass with room. After passing, do not cut back in or turn right across the rider's path. At night, look for small reflectors and lights; a bicycle may show only a single small taillight.",
            "Pedestrians are the most vulnerable of all, and Texas raised the stakes in 2021 with the Lisa Torry Smith Act. A driver who fails to stop and yield to a pedestrian in a crosswalk, or to a person on a bicycle or scooter there, and causes bodily injury commits a Class A misdemeanor; if the injury is serious, it is a state jail felony. Turning drivers are the main danger: when you turn right on red or left on green, people crossing the street you are turning into have the right-of-way, so look for them before you look for a gap in traffic.",
            "Give motorcycles a full lane and extra following distance: at least four seconds, more at night or in rain. A rider can slow quickly by rolling off the throttle or downshifting without showing a brake light, and a motorcycle can stop in a shorter distance than your car. Check your mirrors and blind spot twice before a lane change, because a motorcycle fits easily in a blind spot. A rider in a crash has no seat belt, no airbag and no steel frame, which is why the driver of the larger vehicle carries the greater duty of care."
          ]
        },
        {
          "id": "5.2",
          "title": "Sharing with 18-wheelers — blind spots & no-zones",
          "minutes": 50,
          "type": "reading",
          "body": [
            "Stand next to a loaded 18-wheeler sometime and look up at the driver's window — it's roughly at the height of your car's roof. From up there, a whole Honda Civic can vanish. A fully loaded tractor-trailer weighs up to 80,000 pounds, around 20 to 30 times what your car weighs, and that single fact changes every rule about how you share the road with one. You are not driving near another car. You're driving near a building that moves at 70 mph and can't see you. Once you accept that, the rest of this chapter is just common sense applied to something enormous.",
            "Trucks have four blind spots the FMCSA officially calls \"No-Zones,\" and every one of them is bigger than anything on your car. Directly in front of the cab there's a No-Zone about 20 feet deep — that's because the driver sits high up behind a long hood, so a car tucked right in front simply drops below their line of sight. Cut in too close and you disappear under the hood, which is exactly why you should never merge in front of a truck unless you can see its whole grille in your mirror. FMCSA data says roughly a third of all crashes between big trucks and cars start in one of these blind spots, so this isn't theory — it's where the wrecks actually happen.",
            "The rear No-Zone is the one people underestimate most. Directly behind the trailer the blind spot runs up to 200 feet, because a tractor-trailer has no rearview mirror at all — the trailer is a solid wall. When you tailgate a truck, two bad things stack up at once: the driver has no idea you're there, and you've blinded yourself, because you can't see a single thing happening on the road ahead through that wall of steel. If the truck has to brake hard for something you can't see, you have no warning and nowhere to go.",
            "The side No-Zones are the ones that get cars killed in ordinary, everyday traffic. The right side is the worst by far: the blind spot there is about two lanes wide and runs the entire length of the trailer, so a car cruising in the right lane next to a truck can be completely invisible. The left side is a little smaller because the driver sits on the left, but it still swallows most of a lane behind the cab. Here's the single rule that ties all four No-Zones together, and the one worth tattooing on your brain: if you can't see the truck driver's face in their side mirror, they cannot see you. No exceptions, no 'but I'm sure they noticed me.'",
            "That mirror rule also tells you exactly how to pass. Pass on the LEFT, where the blind spot is smaller, and pass decisively — get through the No-Zone and back into the driver's view, don't camp alongside the trailer dawdling at the same speed. Lingering at a truck's side is one of the most dangerous places on the entire highway, because if that truck needs to change lanes for a stalled car, or gets shoved by a crosswind, it moves into a space it has no idea you're occupying. Decide to pass, then actually pass.",
            "Right turns are their own special trap, and new drivers fall into it constantly. A big rig physically can't make a tight right turn — the trailer would climb the curb or clip whatever's on the corner — so the driver first swings WIDE to the left, then carves back to the right. To you, that looks like the truck is moving left, maybe even signaling to change lanes, and the gap that opens on the right side looks like an invitation. It is a trap. If you slip up the right side to squeeze past, that gap is closing, and it closes with 80,000 pounds. When you see a truck drift left at an intersection, stay back and let the turn finish.",
            "Now the physics that makes all of this non-negotiable: stopping distance. A loaded 18-wheeler traveling 60 mph needs roughly 525 feet to stop on dry pavement — close to the length of two football fields end to end, and nearly double what your car needs from the same speed. That distance comes from the sheer mass the brakes have to fight, plus a real lag in the air-brake system between the moment the driver presses the pedal and the moment the brakes actually grab. In rain it stretches even further. The truck physically cannot stop the way you can, no matter how skilled the driver is.",
            "Which is exactly why cutting in front of a truck and braking is one of the deadliest moves a new driver makes. When you dive into the gap a trucker left open in front of them and then tap your brakes — for an exit, for a slowdown, for anything — you've handed the truck a problem it cannot solve in the space available. That gap was not wasted road or the trucker being slow. The driver built it on purpose as a stopping cushion, the same way you should be building one. Steal it and you've removed the one thing standing between a normal commute and your car under a trailer.",
            "There's also wind and spray to respect, and they catch people off guard the first time. A passing truck pushes a pressure wave ahead of it and, at speed, drags a wake of turbulent air behind it that can tug a small car sideways — when you pass or get passed by a big rig, grip the wheel a little firmer and expect the nudge so it doesn't startle you into oversteering. In heavy rain, the wall of spray thrown off a truck's tires can blind you completely for a second or two. Plan any pass so you spend the least possible time in that water, and never start a pass you're not sure you can finish.",
            "Tie all of it together with following distance, because distance is what buys you time to use everything above. Behind a truck, never cut below the handbook's 4-second interval — give yourself at least four seconds, and more at highway speed, both so you stay clear of that 200-foot rear No-Zone and so you can see past the trailer to read the traffic ahead of it. You cannot see through a truck, so the only way to know what's coming — brake lights, debris, a stopped lane — is to leave enough room to see around its edges and react in time.",
            "The mindset that keeps you safe around trucks is the same one that keeps truckers safe around you: assume the other vehicle can't see you and can't stop fast, and give it room. A trucker hauling 40 tons is, more than almost anyone on the road, hoping you understand their blind spots and their stopping distance — their livelihood and their conscience both ride on not hurting anyone. Meet them halfway with space, patience, and clean decisive passes, and the most intimidating vehicle on the highway turns into one of the most predictable things out there.",
            "Oversize and overweight loads deserve extra room, and Texas Education Code §1001.1092 requires driver education to cover them. These are permitted loads wider, longer, taller, or heavier than normal limits — wind-turbine blades, manufactured homes, oil-field equipment, construction machinery. Watch for 'OVERSIZE LOAD' banners, red or orange flags on the corners, flashing amber lights, and escort (pilot) vehicles running ahead and behind. Give them a long following distance, because they stop and turn even more slowly than an ordinary truck and can shed debris or straps. Pass only where you can see far ahead and have room to get completely by — a 100-foot load can take many seconds to pass — and never cut back in until you can see the whole load in your rearview mirror. Follow any directions from escort drivers, expect the load to take up more than one lane on narrow roads, bridges, and turns, and pull to the right and slow down if an oncoming wide load needs the space."
          ],
          "keyPoints": [
            "A loaded 18-wheeler weighs up to 80,000 lbs — 20-30x your car",
            "Oversize/overweight loads (§1001.1092): extra following distance, pass only with a long clear view, follow escort vehicles' directions",
            "Four No-Zones: ~20 ft front, up to 200 ft rear, ~2 lanes on the right, less on the left",
            "If you can't see the driver in their side mirror, they can't see you",
            "Pass on the left and pass decisively — never linger alongside a trailer",
            "Trucks swing wide LEFT before a right turn — never squeeze up the right",
            "Stopping distance at 60 mph ≈ 525 ft (~2x your car); never cut in and brake"
          ],
          "quiz": [
            {
              "q": "A truck's largest blind spot is on the:",
              "options": [
                "Left side",
                "Right side",
                "Top"
              ],
              "correct": 1,
              "why": "The right-side No-Zone is about two lanes wide and runs the full length of the trailer. Avoid lingering there."
            },
            {
              "q": "How can you tell a trucker can see you?",
              "options": [
                "They wave",
                "You can see them in their side mirror",
                "They use their turn signal"
              ],
              "correct": 1,
              "why": "Visibility is mutual. If you can see the driver's face in their mirror, they can see you — if you can't, they can't."
            },
            {
              "q": "A loaded 18-wheeler at 60 mph stops in approximately:",
              "options": [
                "200 feet",
                "400 feet",
                "525 feet"
              ],
              "correct": 2,
              "why": "About 525 feet on dry pavement — nearly twice a passenger car. Don't cut in front and brake."
            },
            {
              "q": "A fully loaded tractor-trailer can weigh up to:",
              "options": [
                "20,000 lbs",
                "50,000 lbs",
                "80,000 lbs"
              ],
              "correct": 2,
              "why": "Up to 80,000 pounds — roughly 20 to 30 times the weight of your car, which is why it can't stop or maneuver like one."
            },
            {
              "q": "When you pass a truck, you should:",
              "options": [
                "Pass on the right and stay alongside to be safe",
                "Pass on the left and get through decisively",
                "Pass slowly so the trucker has time to react"
              ],
              "correct": 1,
              "why": "Pass on the left (smaller blind spot) and don't camp beside the trailer — clear the No-Zone and get back into view."
            },
            {
              "q": "A big rig approaches a right turn and swings WIDE to the left first. You should:",
              "options": [
                "Squeeze up the right side to get past before it turns",
                "Stay back and let the turn finish — never slip up the right",
                "Honk so it turns faster"
              ],
              "correct": 1,
              "why": "Trucks must swing left to make a right turn without the trailer jumping the curb. The right-side gap is closing — stay out of it."
            },
            {
              "q": "The single rule that covers all four truck blind spots is:",
              "options": [
                "Always pass on the right",
                "If you can't see the driver in their side mirror, they can't see you",
                "Trucks can always see directly behind them"
              ],
              "correct": 1,
              "why": "Mutual visibility is the master rule — it tells you when you're hidden in any of the four No-Zones."
            },
            {
              "q": "A safe following distance behind a large truck is at least:",
              "options": [
                "One second",
                "Two seconds",
                "Four seconds"
              ],
              "correct": 2,
              "why": "At least four seconds — enough to stay out of the rear No-Zone and to see around the trailer to read traffic ahead."
            },
            {
              "q": "Ahead of you on a two-lane highway is a truck with an 'OVERSIZE LOAD' banner carrying a wind-turbine blade, with an escort car behind it. What's the safest approach?",
              "options": [
                "Pass at the first dashed yellow line, even on a short straightaway.",
                "Keep a long following distance and pass only where you can see far ahead and get completely past the load.",
                "Tailgate the escort car so you can pass both at once.",
                "Flash your lights until the load pulls over."
              ],
              "correct": 1,
              "why": "Oversize loads are long and slow to stop or turn. Driver education must cover them under Education Code §1001.1092: give extra room and pass only with a long, clear view ahead."
            },
            {
              "q": "An oncoming escort vehicle with flashing amber lights and a 'WIDE LOAD' sign signals you to move over on a narrow road. You should:",
              "options": [
                "Ignore it — escorts have no authority over other drivers.",
                "Slow down and move as far right as you safely can, stopping if necessary, until the load passes.",
                "Speed up to get past the load before the road narrows.",
                "Stop in the middle of your lane."
              ],
              "correct": 1,
              "why": "A wide load may need part of your lane. Slowing, moving right, and stopping if needed gives it the space it needs and keeps you out of its path."
            }
          ],
          "worked": {
            "setup": "You're on I-35 near Austin doing 65 in the right lane. A loaded 18-wheeler is also in the right lane just ahead of you, and you want to get past it to reach your exit. The left lane is open.",
            "walkthrough": "Wrong way: you ease into the left lane and ride right alongside the trailer for a quarter mile, half in the driver's left blind spot, while you build up nerve to fully pass. If the truck drifts left or a gust shoves it, it moves into a space it can't see you in — and you've got 80,000 pounds coming into your door. Right way: you check the left lane is clear, signal, and pass on the LEFT with purpose — accelerate steadily, spend as little time beside the trailer as possible, and don't pull back into the right lane until you can see the whole front of the truck in your rearview mirror (that's your proof you're clear of the front No-Zone). Then settle in with at least a four-second cushion ahead of the truck if you end up in front of it. Same maneuver, but you treated the truck's blind spots as real and never parked yourself in one."
          },
          "miniScenario": {
            "prompt": "You're behind a slow-moving 18-wheeler in the right lane. You're impatient and the gap the truck left in front of itself looks inviting. You move into the left lane, pass, and now you want back in the right lane for your exit coming up. What do you do?",
            "options": [
              "Cut into the gap right in front of the truck's cab and tap your brakes for the exit.",
              "Wait until you can see the entire front of the truck in your rearview mirror, then move over, leaving the truck's following gap intact.",
              "Stay alongside the trailer until the very last second, then dart across two lanes to the exit."
            ],
            "correct": 1,
            "feedback": {
              "0": {
                "good": false,
                "body": "You just dropped into the truck's 20-foot front No-Zone and stole the stopping cushion it built on purpose. When you brake, the truck — which needs ~525 ft to stop — has no room. This is the classic cut-in-and-brake fatal."
              },
              "1": {
                "good": true,
                "body": "Seeing the whole front of the truck in your mirror is your proof you've cleared the front blind spot. Move over smoothly and leave its gap alone — that space is the truck's life insurance and yours."
              },
              "2": {
                "good": false,
                "body": "Lingering beside the trailer parks you in the side No-Zone, and a last-second dart across two lanes is exactly how blind-spot and lane-change crashes happen. Plan the pass; don't improvise it."
              }
            }
          }
        },
        {
          "id": "5.3",
          "title": "Emergency vehicles & TX Move Over law",
          "minutes": 45,
          "type": "scenario",
          "scene": {
            "tag": "SCENARIO 09",
            "meta": [
              "65 mph",
              "Highway"
            ],
            "description": "You're in the right lane on a TX highway. Ahead on the shoulder: a TxDOT truck with flashing yellow lights. Speed limit 65. What's the law?"
          },
          "options": [
            {
              "letter": "A",
              "text": "Maintain speed — the truck is on the shoulder, not your lane."
            },
            {
              "letter": "B",
              "text": "Move over one lane OR slow to 45 mph (limit minus 20)."
            },
            {
              "letter": "C",
              "text": "Stop until the truck moves."
            }
          ],
          "correct": "B",
          "consequences": {
            "A": {
              "good": false,
              "title": "TX Move Over violation.",
              "body": "TX Transportation Code §545.157: when a covered vehicle with flashing lights is stopped on the shoulder — police, fire, EMS, tow, TxDOT, and others — you must either change lanes OR slow to 20 mph below the posted limit. First-offense fine: $500 to $1,250."
            },
            "B": {
              "good": true,
              "title": "Compliant.",
              "body": "Either action works. If the left lane is clear, move over. If you can't safely change lanes, slow to limit-minus-20."
            },
            "C": {
              "good": false,
              "title": "Stopping creates a different problem.",
              "body": "Don't stop on a highway with cars behind you. Slow or move — never stop unless directly directed."
            }
          },
          "rule": {
            "tag": "TX TRANSP. CODE §545.157",
            "title": "Move over or slow to limit-minus-20.",
            "body": "Applies to police, fire, EMS, tow trucks, TxDOT and highway work vehicles, utility, garbage, and toll-road vehicles, and (since Sept. 1, 2025) animal-control and parking-enforcement vehicles with flashing lights — even if they're fully on the shoulder. $500–$1,250 fine; $1,000–$2,000 for a repeat within 5 years; Class A misdemeanor (up to 1 year in jail) if you injure someone.",
            "stat": {
              "num": "$500+",
              "body": "minimum first-offense fine. Far higher if you injure someone. The law was written after dozens of TX troopers were killed on roadside stops."
            }
          },
          "quiz": [
            {
              "q": "TX Move Over law: when an emergency vehicle has flashing lights on the shoulder, you must:",
              "options": [
                "Maintain speed",
                "Move over a lane OR slow to limit-minus-20",
                "Stop"
              ],
              "correct": 1,
              "why": "TX §545.157 gives you a choice: change lanes away from it, or slow to 20 mph below the posted limit."
            },
            {
              "q": "TX Move Over applies to:",
              "options": [
                "Police only",
                "Police + fire + EMS",
                "Police + fire + EMS + tow + TxDOT"
              ],
              "correct": 2,
              "why": "All five categories trigger the law whenever their flashing lights are activated, even fully on the shoulder."
            },
            {
              "q": "First-offense fine for violating TX Move Over:",
              "options": [
                "$50",
                "$200",
                "$500 to $1,250"
              ],
              "correct": 2,
              "why": "§545.157(c) sets a first-offense fine of $500 to $1,250, with steeper penalties for repeats and if injury results."
            },
            {
              "q": "On a posted 65 mph highway, if you can't safely change lanes, you must slow to:",
              "options": [
                "55 mph",
                "45 mph",
                "Stop completely"
              ],
              "correct": 1,
              "why": "Limit minus 20 = 45 mph. The slow-down option only applies when changing lanes isn't safe."
            },
            {
              "q": "Why was the TX Move Over law written in the first place?",
              "options": [
                "To raise revenue from fines",
                "Because roadside workers and troopers were being struck and killed at highway speed",
                "To slow down all highway traffic"
              ],
              "correct": 1,
              "why": "It was passed after numerous Texas troopers and roadside workers were killed on shoulder stops."
            },
            {
              "q": "If you cause bodily injury while violating Move Over, the penalty:",
              "options": [
                "Stays a $500 fine",
                "Escalates to a Class A misdemeanor — up to a year in jail and a $4,000 fine",
                "Is only a warning"
              ],
              "correct": 1,
              "why": "Causing bodily injury makes it a Class A misdemeanor (up to a year in jail and a $4,000 fine); a repeat injury offense is a state jail felony."
            },
            {
              "q": "An ambulance with siren and flashing lights is coming up behind you on a city street. You should:",
              "options": [
                "Speed up to stay ahead of it",
                "Stop immediately in your lane",
                "Pull to the right edge, clear of the intersection, and stop until it passes",
                "Follow it closely to get through traffic"
              ],
              "correct": 2,
              "why": "Yield to an approaching emergency vehicle: move to the right edge, clear of intersections, and stop until it passes."
            },
            {
              "q": "You are halfway through an intersection when you hear a siren behind you. What should you do?",
              "options": [
                "Continue through the intersection, then pull to the right and stop",
                "Stop in the middle of the intersection",
                "Back up out of the intersection",
                "Turn left immediately"
              ],
              "correct": 0,
              "why": "Never stop inside an intersection. Clear it first, then pull over."
            },
            {
              "q": "How close may you follow a fire truck that is answering an alarm?",
              "options": [
                "50 feet",
                "No closer than 500 feet",
                "Any distance if you are careful",
                "100 feet"
              ],
              "correct": 1,
              "why": "The DPS handbook forbids following within 500 feet of a fire truck answering an alarm."
            },
            {
              "q": "The posted limit is 20 mph and a tow truck with flashing lights is stopped beside your only lane. Move Over requires you to slow to:",
              "options": [
                "15 mph",
                "10 mph",
                "You need not slow down",
                "5 mph"
              ],
              "correct": 3,
              "why": "When the posted limit is less than 25 mph, you must slow to 5 mph if you cannot vacate the lane."
            },
            {
              "q": "After an emergency vehicle passes you, before pulling back into traffic you should:",
              "options": [
                "Pull out right away to follow it",
                "Check for a second emergency vehicle, then signal and merge",
                "Honk to let others know you are moving",
                "Wait for a police officer's permission"
              ],
              "correct": 1,
              "why": "Emergency vehicles often travel in groups. Check before you re-enter traffic."
            }
          ],
          "body": [
            "Picture the person on that shoulder. A trooper leaning into a stopped car's window. A tow operator hooking up a wreck. A TxDOT worker setting out cones. They are standing a few feet from a lane where traffic is moving at 65, 70, sometimes 80 miles an hour, and a car at that speed covers about 100 feet every second. If your mirror clips them, they're gone. That is the entire reason the Move Over law exists, and Texas wrote it after burying dozens of its own troopers killed on roadside stops.",
            "The rule lives in Texas Transportation Code §545.157, and it's simpler than people make it. When you approach a stationary vehicle with its lights flashing on the shoulder — police, fire, EMS, a tow truck, OR a TxDOT vehicle — you owe it ONE of two things. Either you change lanes away from it (the move-over), or, if you genuinely can't change lanes safely, you slow down to 20 mph below the posted limit. On a 65 zone that means dropping to 45. You don't get to pick 'maintain speed because they're not in my lane' — being on the shoulder is exactly the situation the law covers.",
            "The cost of getting this wrong runs two ways. Legally, a first offense is a fine of $500 to $1,250, a repeat within five years is $1,000 to $2,000, and if you cause bodily injury it becomes a Class A misdemeanor with up to a year in jail and a $4,000 fine. But the real cost is the worker, because at highway speed there is no second chance — a mirror at 65 mph hits like a baseball bat. The scenario below puts you in the right lane approaching exactly this situation, and your job is to pick the move that the law and the human on the shoulder both need from you.",
            "Move Over covers vehicles that are stopped. A separate rule covers emergency vehicles that are moving toward you. When a police car, fire truck, ambulance or other authorized emergency vehicle approaches using its siren or flashing lights, you must yield the right-of-way. If traffic allows, pull to the right edge of the road, clear of any intersection, and stop until it has passed, unless a police officer directs you to do something else. If you cannot pull to the right, slow down and leave a clear path.",
            "Doing it well is a sequence, not a reflex. Hear it early: keep your music low enough to hear a siren, and check your mirrors to see where the vehicle is coming from. Signal, slow smoothly and move right; don't slam the brakes in a lane where people are behind you. If you are already in an intersection, keep going through it and pull over on the other side. If you are stopped at a red light, stay put unless you can safely move aside. After the vehicle passes, check for a second one, because they often travel in groups, then signal and merge back.",
            "There are also places you may not be. The DPS handbook says you may not follow within 500 feet of a fire truck answering an alarm, or an ambulance with its flashing red lights on. Do not drive or park on the street where a fire truck has answered an alarm, and never park where you would block an ambulance arriving or leaving. Curiosity has no place at an emergency scene; every extra car is one more obstacle for the people trying to save a life.",
            "The exact Move Over numbers are worth memorizing. On a road with two or more lanes in your direction, vacate the lane closest to the stopped vehicle. If you cannot, or if there is only one lane, slow to 20 mph below the posted limit. If the posted limit is less than 25 mph, slow to 5 mph. The DPS handbook adds a sensible habit for mail, delivery and trash trucks that stop often in the roadway: proceed with caution and change lanes before passing them when you can.",
            "Use SEE iT here too. Search far ahead for flashing lights on the shoulder, because at 65 mph you need a long runway to change lanes calmly. Evaluate whether the lane to your left is open and whether traffic behind you is slowing. Execute early: signal, check your blind spot and move over, or begin slowing well before you reach the vehicle. A late, sudden lane change in front of a fast car can cause the very crash the law is trying to prevent."
          ]
        },
        {
          "id": "5.4",
          "title": "School buses & school zones (TX)",
          "minutes": 40,
          "type": "reading",
          "body": [
            "There is no moment on the road where the stakes are higher than a kid stepping off a school bus, and Texas law treats it exactly that way. When a school bus stops and flips on its flashing red lights and swings out that stop arm, it is telling you one thing in the clearest language it has: a child is about to cross, and that child is not looking for you. They're looking at their friends, their phone, the candy in their backpack — anything but traffic. The law that follows is short, strict, and one of the very few traffic laws where the penalty can climb all the way to jail time, so it's worth getting exactly right the first time.",
            "Here's the core rule, and it's blunter than most people assume. On a road WITHOUT a physical divider, traffic in BOTH directions must come to a complete stop when a school bus is loading or unloading with its red lights flashing and the stop arm out. Not slow down, not roll through cautiously — stop, and stay stopped. It doesn't matter that you're in the oncoming lane heading the other way; a six-year-old darting across the road has no concept of which lane is 'yours.' To them it's just a street they have to get across, so everybody on it stops.",
            "The one exception is a divided highway. If there is a real physical barrier or median — a strip of grass, a concrete wall, a genuine separation — between you and the bus, then only the traffic on the BUS's side of the barrier has to stop. The cars on the far side can keep rolling, because the barrier physically blocks a child from wandering into them. Pay attention to the word physical, because this is where people get tickets: a center turn lane, or just a painted double-yellow stripe down the middle of the road, is NOT a divider. Paint does not stop a kid chasing a ball, so paint does not excuse you from stopping.",
            "Once you're stopped, the next question is when you're allowed to go. Stay put until one of these three things happens: the red lights stop flashing, the stop arm folds back against the side of the bus, OR the bus itself starts moving again. Do not creep forward the instant the last kid steps aboard — there may be one more sprinting up the sidewalk that you can't see. The driver controls those lights deliberately and sits up high with a view of the whole scene, including children you have no angle on. When the bus says it's done, it's done; not before.",
            "Now the part almost everyone gets wrong, because an outdated version of the penalty got passed around for years. Passing a stopped school bus with its lights active is a misdemeanor under Texas Transportation Code §545.066, and the fine runs from $500 up to $1,250 for a first offense. A second offense within five years climbs to $1,000–$2,000, and if you injure someone it escalates into a far more serious charge that can carry actual jail time and a license suspension. You'll also hear people tack on 'and points on your license' — ignore that part. Texas abolished its driver-points and surcharge system back in 2019, so there are no points anymore; the fine, the conviction sitting on your record, and your insurance premium jumping are the real, lasting consequences.",
            "Now switch gears to school zones, because the rules there are about two different things: speed and phones. When a school zone's flashing lights or its signs are active — usually a window around the start and end of the school day — the posted school-zone speed limit temporarily replaces the normal limit for that stretch of road. That lower number isn't there to annoy you. It's physics: a child who darts out in front of a car going 20 mph is very often survivable, while the same child in front of a car going 40 mph very often isn't. The school-zone limit is legally binding only while those lights are flashing or a sign tells you the zone is active.",
            "Phones in school zones trip up a huge number of drivers, so get the real rule straight. Under Texas Transportation Code §545.425, you may NOT use a HANDHELD wireless device while driving through an active school crossing zone — no holding the phone to text, dial, scroll, or check a map. But the same statute explicitly ALLOWS hands-free use: voice commands, a Bluetooth connection, a mounted phone running on speaker, push-to-talk. It also lets you use the phone if your vehicle is completely stopped. So the accurate one-liner is 'handheld is illegal, hands-free is fine.' And separately from school zones, texting while driving is banned everywhere in Texas under §545.4251, no matter where you are.",
            "So why single out the handheld phone in a school zone specifically? Because in those few hundred feet, the single thing most likely to kill a child is a driver looking down at a screen instead of out the windshield. A kid on foot is small, low to the ground, fast, and totally unpredictable — they reverse direction, chase things into the street, freeze. The half-second your eyes spend reading a notification is the exact half-second they step off the curb. The phone rule isn't bureaucratic box-checking; it's aimed straight at the one failure mode that turns a school zone into a tragedy.",
            "One more thing worth knowing: school buses themselves give you a warning before the red lights ever come on. Just like a traffic signal goes yellow before red, a bus flashes AMBER (yellow) lights as it's preparing to stop. Amber means 'get ready, I'm about to stop' — start slowing and back off, don't try to beat it. By the time the lights turn red and the stop arm swings out, you should already be stopping, not slamming the brakes in surprise. Reading the amber gives you a comfortable margin instead of a panic stop.",
            "Put the whole chapter into one habit you can actually run on the road. Coming up on a school bus: assume it's about to stop, watch for the amber lights warning that red is next, and be ready to stop in BOTH directions unless there's a real physical barrier between you. Coming up on a school zone: drop to the posted limit the moment the lights start flashing, put the handheld phone down and out of your hands, and drive like a kid could appear from anywhere — because the entire reason these laws exist is that, in these specific places, one frequently does."
          ],
          "keyPoints": [
            "No divider: BOTH directions stop for a bus with red lights + stop arm out",
            "Divided highway with a PHYSICAL barrier: only the bus's side stops (paint doesn't count)",
            "Amber bus lights = 'about to stop' — start slowing before the red lights come on",
            "Stay stopped until lights stop flashing, the arm retracts, OR the bus moves",
            "Passing a stopped bus (§545.066): $500-$1,250 first offense; jail possible if you injure someone (no TX license points since 2019)",
            "School zone phones (§545.425): handheld is illegal, hands-free is allowed; texting is banned everywhere (§545.4251)"
          ],
          "quiz": [
            {
              "q": "A school bus stops with red lights flashing on a 2-lane road. You're in the oncoming lane. You must:",
              "options": [
                "Continue cautiously",
                "Stop",
                "Slow to 20 mph"
              ],
              "correct": 1,
              "why": "On a road with no physical divider, both directions stop completely."
            },
            {
              "q": "Same scenario, divided highway with a physical median between you and the bus. You must:",
              "options": [
                "Stop",
                "Continue",
                "Slow to 20 mph"
              ],
              "correct": 1,
              "why": "A physical barrier exempts the opposing direction — only the bus's side stops."
            },
            {
              "q": "In an active TX school zone, HANDHELD phone use is:",
              "options": [
                "Allowed if you're quick",
                "Illegal — but hands-free is allowed",
                "Always allowed for parents"
              ],
              "correct": 1,
              "why": "TX §545.425 bans handheld device use in an active school zone but explicitly permits hands-free use."
            },
            {
              "q": "A school bus has its red lights on and stop arm out. You can go again when:",
              "options": [
                "The last kid steps on",
                "The lights stop flashing and the arm retracts, or the bus moves",
                "You count to five"
              ],
              "correct": 1,
              "why": "Wait for the bus's own signal — the driver can see children you can't."
            },
            {
              "q": "Which counts as a 'physical divider' that lets oncoming traffic keep going past a stopped bus?",
              "options": [
                "A painted center stripe",
                "A center turn lane",
                "A concrete median or grass barrier"
              ],
              "correct": 2,
              "why": "Only a real physical barrier counts. Paint and turn lanes don't stop a child, so they don't excuse you."
            },
            {
              "q": "First-offense fine for passing a stopped school bus under TX §545.066 is:",
              "options": [
                "$50-$100",
                "$500-$1,250",
                "Just a warning"
              ],
              "correct": 1,
              "why": "A first offense runs $500 to $1,250, climbing higher on repeat offenses or if you injure someone."
            },
            {
              "q": "The 'you'll also get license points' warning for a Texas traffic offense is:",
              "options": [
                "True — points add up fast",
                "Outdated — Texas abolished its driver-points system in 2019",
                "Only true for school-bus violations"
              ],
              "correct": 1,
              "why": "Texas ended its driver-points/surcharge system in 2019; the fine, the record, and your insurance rate are the real consequences."
            },
            {
              "q": "Texting while driving in Texas is:",
              "options": [
                "Only illegal in school zones",
                "Banned statewide under §545.4251, school zone or not",
                "Legal if you're stopped at a light"
              ],
              "correct": 1,
              "why": "§545.4251 bans texting while driving everywhere in Texas — the school-zone phone rule is an additional, stricter layer."
            }
          ],
          "worked": {
            "setup": "You're driving on a two-lane residential street in Dallas — one lane each way, just a painted center stripe down the middle, no median. A school bus coming the OTHER direction stops, flips on its flashing red lights, and extends its stop arm.",
            "walkthrough": "Wrong way: you think 'the bus is going the opposite direction, it's not my problem' and keep rolling past it. But a painted stripe is not a physical divider, so under §545.066 you were legally required to stop — and a child crossing the street has no clue your lane was 'the other direction.' That's a $500-$1,250 misdemeanor, and far worse if a kid steps out. Right way: the instant you see the red lights and stop arm, you stop completely, even though you're oncoming, and you stay stopped until the lights go off and the arm folds in. If that same street had a concrete median between the two directions, only the bus's side would have to stop — but with just paint, everybody stops. The whole difference is whether a physical barrier exists between you and the kids, not which direction you're headed."
          },
          "miniScenario": {
            "prompt": "You're driving through an active school zone (lights flashing) and your phone buzzes with a text from a friend. You're behind the wheel and rolling at the posted 20 mph. What's legal and smart?",
            "options": [
              "Pick up the phone and quickly read and reply — it'll only take a second.",
              "Leave the handheld phone alone; if you must respond, use a hands-free/voice command, or just wait until you're out of the zone.",
              "It's fine because hands-free phones are illegal here anyway, so reading a text is the only option."
            ],
            "correct": 1,
            "feedback": {
              "0": {
                "good": false,
                "body": "Holding the phone to read or reply is illegal handheld use in a school zone under §545.425 — and texting while driving is banned statewide under §545.4251. Worse, the half-second your eyes are down is exactly when a kid steps off the curb."
              },
              "1": {
                "good": true,
                "body": "§545.425 bans HANDHELD use in an active school zone but allows hands-free, and waiting is always safest. Eyes on the windshield is the whole point of the rule."
              },
              "2": {
                "good": false,
                "body": "Backwards — hands-free use IS allowed in a school zone; it's the handheld phone that's illegal. And reading a text by hand is exactly the prohibited (and dangerous) move."
              }
            }
          }
        },
        {
          "id": "5.6",
          "title": "Railroad crossings — the train always wins",
          "minutes": 25,
          "type": "reading",
          "body": [
            "Of everything you share the road with, a train is the one you can never out-brake, out-steer, or out-argue. A loaded freight train can weigh 6,000 tons or more; your car weighs about two. When they meet, the ratio is roughly the same as your car running over a soda can, and you are the can. Texas has more public highway-rail grade crossings than any other state, and in 2024 it also had more crossing collisions than any other state — about 280, according to Operation Lifesaver's analysis of federal railroad data. Almost all of them were driver errors at crossings that were marked.",
            "Know the signs before you need them. A round yellow sign with a black X and two Rs is the advance warning: a crossing is ahead, so slow down, turn the radio down, and start looking. Many crossings also have a large white X with RR painted on the pavement and a stop line. At the crossing itself is the crossbuck, a white X-shaped sign reading RAILROAD CROSSING; it means the same thing as a yield sign, with the train always holding the right-of-way. A small sign under the crossbuck showing a number (for example, 2 TRACKS) warns that a second train can come on the other track. Active crossings add flashing red lights, bells, and gates. A sign reading DO NOT STOP ON TRACKS means traffic often backs up there.",
            "Texas law spells out when you must stop. Under Transportation Code §545.251 you must stop not closer than 15 feet and not farther than 50 feet from the nearest rail when a crossing signal warns of a train, when a gate is lowered or a flagger signals, when an approaching train sounds its horn within about 1,500 feet and is an immediate hazard, or when a train is plainly visible and close to the crossing. You stay stopped until it is safe to go. Driving around, under, or through a gate that is closed, closing, or opening is a separate offense. Where TxDOT has put a stop sign at a crossing (§545.252), you stop in the same 15-to-50-foot zone every time and go only with due care.",
            "At a crossing with only a crossbuck and no lights or gates, the law (§545.251(c)) still requires you to yield to any train close enough to be a hazard and to slow to a speed that is reasonable for the conditions. Slow down early, look both ways down the track, and listen with the windows cracked. Freight trains do not run on fixed schedules, so a track that is quiet every afternoon can carry a train at 4:10 today. Never assume a track is abandoned unless it has an official TRACKS OUT OF SERVICE or EXEMPT sign.",
            "Some vehicles must stop at every crossing, signals or not. School buses (§545.2535), buses carrying paying passengers (§545.253), and trucks hauling explosives or flammable liquids (§545.254) stop 15 to 50 feet from the track, look and listen both ways, and cross without changing gears. If you are behind one of these vehicles and see its hazard lights come on near the tracks, expect it to stop even when no train is in sight, and leave plenty of room. Slow, heavy equipment with low ground clearance must notify the railroad before crossing (§545.255).",
            "Why is a train so dangerous? First, it cannot stop. A freight train going 55 mph needs a mile or more to stop, even with the emergency brakes locked — by the time the engineer sees your car, the collision is already decided. Second, it is closer and faster than it looks. Because a train is so large, your brain misjudges its speed and distance; it seems to be crawling when it is moving at highway speed. Third, a train is wider than the rails: the cars overhang the track by at least three feet on each side, so stopping right at the rail is not safe. The 15-foot minimum in the law exists for that reason.",
            "The most common deadly mistakes are predictable. Drivers race the train to beat the gates. Drivers go around lowered gates because the train 'looks far away' or because one train just passed — and a second train hits them on the other track. Drivers inch forward in stop-and-go traffic and end up stopped on the tracks with nowhere to go. The rule that prevents the last one: never enter a crossing unless there is room for your whole vehicle on the other side, at least 15 feet past the far rail. If traffic is backed up, wait before the stop line until the space clears.",
            "Light rail is part of the picture in Dallas, Houston, and Austin, where trains share or cross city streets. Light-rail trains are quieter than freight trains and come more often. Obey the same signals and gates, never turn across light-rail tracks against a signal, and never stop on the trackway. Pedestrians and cyclists face the same rules: cross only at marked crossings and never walk along the tracks, which is both dangerous and trespassing.",
            "If your vehicle ever stalls or gets stuck on the tracks, do not try to restart it or push it. Get everyone out immediately, even if no train is in sight, and move away from the tracks. If a train is coming, walk or run toward the train and away from the tracks at about a 45-degree angle; when a train hits a car, the debris flies forward along the track in the direction the train is moving, so moving toward the train keeps you out of that path. Once everyone is safe, find the blue-and-white Emergency Notification System (ENS) sign posted at the crossing. Call the phone number on it and give the crossing's U.S. DOT number printed on the sign, so the railroad knows exactly which crossing is blocked and can stop or slow trains. If there is no sign, call 911.",
            "The ENS sign is also how you report a crossing problem that is not an emergency yet: gates stuck down with no train, lights flashing for no reason, a car stalled on the tracks, or a damaged signal. Operation Lifesaver, a national nonprofit with a Texas program, teaches the simple version of everything in this chapter: see tracks, think train. Look, listen, and expect a train on any track at any time, and treat every crossing as the one place on the road where there is no second chance."
          ],
          "keyPoints": [
            "Advance warning: round yellow RR sign; crossbuck = yield to trains; number sign = more than one track",
            "Stop 15 to 50 feet from the nearest rail when lights flash, gates are down, a flagger signals, or a train is near (§545.251)",
            "Driving around, under, or through a closed or moving gate is a separate offense",
            "A freight train at 55 mph needs a mile or more to stop and overhangs the rails by at least 3 feet",
            "Never stop on the tracks — enter only when there is room for your whole vehicle on the far side",
            "School buses, passenger buses, and hazmat trucks must stop at crossings — expect it and leave room",
            "Stalled on the tracks: get everyone out, move toward the train at a 45° angle away from the tracks",
            "Call the number on the blue ENS sign and give the crossing's DOT number; no sign → call 911"
          ],
          "quiz": [
            {
              "q": "Under Texas Transportation Code §545.251, when the crossing lights are flashing you must stop:",
              "options": [
                "Right at the first rail so you can see down the track",
                "Not closer than 15 feet and not farther than 50 feet from the nearest rail",
                "At least 100 feet from the tracks",
                "Only if you can actually see a train"
              ],
              "correct": 1,
              "why": "The law sets a 15-to-50-foot stopping zone. Closer than 15 feet puts you inside the train's overhang; farther than 50 feet blocks your view and invites others to pass you."
            },
            {
              "q": "The gates are down and the lights are flashing, but a train has just passed and the track looks clear. What should you do?",
              "options": [
                "Drive carefully around the gates since the train is gone",
                "Wait until the gates go all the way up and the lights stop, then look both ways before crossing",
                "Honk to signal the railroad to lift the gates",
                "Cross immediately if no other cars are waiting"
              ],
              "correct": 1,
              "why": "Gates often stay down because a second train is coming on another track. Going around a closed or moving gate is illegal under §545.251(d) and is how many crossing deaths happen."
            },
            {
              "q": "A crossbuck sign (white X reading RAILROAD CROSSING) with no lights or gates means:",
              "options": [
                "The crossing is abandoned",
                "Treat it like a yield sign: slow down, look and listen, and yield to any approaching train",
                "Stop only if you are driving a bus",
                "Trains must stop for cars at this crossing"
              ],
              "correct": 1,
              "why": "At a passive crossing, §545.251(c) requires you to yield to any train close enough to be a hazard and to slow to a reasonable speed, stopping if needed for safety."
            },
            {
              "q": "Traffic is stop-and-go and the car ahead of you has just cleared the tracks. There is not enough room for your car past the far rail. You should:",
              "options": [
                "Pull onto the tracks — traffic will move soon",
                "Stop before the stop line and wait until there is room for your whole vehicle on the other side",
                "Straddle the near rail so you're ready to go",
                "Change lanes onto the shoulder past the crossing"
              ],
              "correct": 1,
              "why": "Never enter a crossing unless you can clear it completely. A car stopped on the tracks cannot get out of the way of a train that needs a mile to stop."
            },
            {
              "q": "Your car stalls on the tracks and you hear a train horn. What is the right first move?",
              "options": [
                "Keep trying to restart the engine",
                "Get everyone out at once and move away from the tracks toward the train at about a 45° angle",
                "Run away from the train along the tracks",
                "Stay in the car with seat belts on"
              ],
              "correct": 1,
              "why": "People survive by getting out. Moving toward the train and away from the tracks at an angle keeps you out of the debris path, which follows the train's direction of travel."
            },
            {
              "q": "After everyone is safely away from a car stuck on the tracks, the best way to alert the railroad is to:",
              "options": [
                "Post a warning on social media",
                "Call the phone number on the blue-and-white ENS sign and give the crossing's DOT number",
                "Wave a flashlight at the next train",
                "Wait for a police officer to arrive"
              ],
              "correct": 1,
              "why": "The Emergency Notification System sign gives the railroad's emergency number and the crossing ID so dispatchers can stop trains. If there is no sign, call 911."
            },
            {
              "q": "Why does a train seem slower and farther away than it really is?",
              "options": [
                "Trains are required to slow to 20 mph near crossings",
                "Its large size creates an optical illusion, so its speed and distance are easy to misjudge",
                "Train horns make it sound farther away on purpose",
                "It doesn't — trains are exactly as fast as they look"
              ],
              "correct": 1,
              "why": "Large objects appear to move more slowly than they do. That illusion leads drivers to think they can beat the train."
            },
            {
              "q": "You are following a school bus that turns on its hazard lights as it approaches a railroad crossing with no train in sight. You should expect it to:",
              "options": [
                "Speed up to clear the tracks quickly",
                "Stop 15 to 50 feet from the track, look and listen, then cross without shifting gears",
                "Pull onto the shoulder to let you pass",
                "Stop only if the crossing lights are flashing"
              ],
              "correct": 1,
              "why": "Texas law (§545.2535) requires school buses to stop at crossings even with no train visible. Leave extra space so you are not caught off guard."
            }
          ],
          "worked": {
            "setup": "It's 7:40 a.m. on a two-lane road outside Temple. You're running late for school. Ahead, the crossing lights start flashing and the gates begin to come down. You're about 200 feet back and doing 45 mph. You can't see a train yet.",
            "walkthrough": "Wrong way: you speed up to slip under the gate before it closes — 'there's no train in sight.' But the lights start at least 20 seconds before the train arrives, a train at 50 mph covers more than 1,400 feet in those 20 seconds, and the tree line hides it from you. If the gate arm lands on your roof, you are now stopped on the tracks. Right way: you brake smoothly and stop at the stop line, which is between 15 and 50 feet from the nearest rail. You wait for the train to pass, then keep waiting until the gates are fully up and the lights have stopped, because a second train may be coming on the other track. Then you look both ways and cross. The cost of doing it right was about two minutes."
          },
          "miniScenario": {
            "prompt": "You're crossing a set of tracks in traffic when your engine dies and won't restart. The gates are up and you don't see a train. What do you do?",
            "options": [
              "Keep cranking the engine — it will probably start.",
              "Get everyone out and away from the tracks, then call the number on the blue ENS sign and give the crossing number.",
              "Put the car in neutral and try to push it off the tracks with your passenger."
            ],
            "correct": 1,
            "feedback": {
              "0": {
                "good": false,
                "body": "A train can arrive with less warning than you think and needs a mile or more to stop. Every second spent in the car is a second you could die in it. Get out first."
              },
              "1": {
                "good": true,
                "body": "Correct. People first, then the call. The ENS number reaches the railroad directly, and the crossing's DOT number tells the dispatcher exactly where you are so trains can be stopped."
              },
              "2": {
                "good": false,
                "body": "Pushing keeps you and your passenger on the tracks. A car can be replaced; you can't. Get clear of the tracks and call the ENS number."
              }
            }
          }
        },
        {
          "id": "5.5",
          "title": "Module 5 checkpoint",
          "minutes": 30,
          "type": "checkpoint",
          "exam": [
            {
              "q": "\"Looked but didn't see\" is:",
              "options": [
                "A lie",
                "A real perception bias",
                "A mirror defect"
              ],
              "correct": 1
            },
            {
              "q": "A truck's largest blind spot is on the:",
              "options": [
                "Left",
                "Right",
                "Front"
              ],
              "correct": 1
            },
            {
              "q": "Loaded 18-wheeler at 60 mph stops in ~:",
              "options": [
                "200 ft",
                "400 ft",
                "525 ft"
              ],
              "correct": 2
            },
            {
              "q": "TX Move Over: shoulder + flashing lights → you must:",
              "options": [
                "Stop",
                "Move over OR slow to limit-20",
                "Maintain speed"
              ],
              "correct": 1
            },
            {
              "q": "TX Move Over applies to:",
              "options": [
                "Police only",
                "Police + fire + EMS only",
                "Police + fire + EMS + tow + TxDOT"
              ],
              "correct": 2
            },
            {
              "q": "School bus stopped on a 2-lane road, you're oncoming. You must:",
              "options": [
                "Stop",
                "Continue",
                "Slow"
              ],
              "correct": 0
            },
            {
              "q": "Same, but divided highway with barrier. You must:",
              "options": [
                "Stop",
                "Continue",
                "Slow"
              ],
              "correct": 1
            },
            {
              "q": "In an active school zone, hands-free phone use:",
              "options": [
                "OK",
                "Still illegal",
                "OK for emergencies"
              ],
              "correct": 1
            }
          ]
        }
      ]
    },
    {
      "id": "M6",
      "num": 6,
      "title": "Hazardous Conditions",
      "blurb": "Rain, fog, night, glare, distractions, fatigue — the conditions that quietly cause most crashes.",
      "chapters": [
        {
          "id": "6.1",
          "title": "Rain & hydroplaning physics",
          "minutes": 50,
          "type": "scenario",
          "scene": {
            "tag": "SCENARIO 10",
            "meta": [
              "55 mph",
              "Heavy rain"
            ],
            "description": "Heavy rain. Standing water. Steering wheel suddenly feels light — you're hydroplaning. What now?"
          },
          "options": [
            {
              "letter": "A",
              "text": "Brake hard to slow down."
            },
            {
              "letter": "B",
              "text": "Steer sharply away from the puddle."
            },
            {
              "letter": "C",
              "text": "Ease off the gas, hold the wheel straight, let the tires re-engage."
            }
          ],
          "correct": "C",
          "consequences": {
            "A": {
              "good": false,
              "title": "You spin.",
              "body": "A hard brake on water locks the wheels (if no ABS) or activates ABS unevenly. Either way, you lose directional control."
            },
            "B": {
              "good": false,
              "title": "You spin worse.",
              "body": "A sharp steering input while you have no grip means when grip suddenly returns, the car snaps in that direction. Classic hydroplane → spin → roll."
            },
            "C": {
              "good": true,
              "title": "Tires re-engage. You stay in your lane.",
              "body": "Hydroplaning is a temporary loss of grip from a water film between tire and road. Don't add inputs. Wait for grip. Then resume normal driving."
            }
          },
          "rule": {
            "tag": "WET WEATHER",
            "title": "Don't add inputs.",
            "body": "Hydroplaning starts as low as 35 mph in heavy rain. The fix is patience: ease off the gas, hold the wheel straight, wait 1–2 seconds for the tires to push through the water film. Then resume.",
            "stat": {
              "num": "35 MPH",
              "body": "is the lower bound for hydroplaning in heavy rain. New tires resist longer. Worn tires hydroplane sooner."
            }
          },
          "quiz": [
            {
              "q": "When hydroplaning, the right move is:",
              "options": [
                "Brake hard",
                "Steer sharply",
                "Ease off gas, hold wheel straight"
              ],
              "correct": 2,
              "why": "No inputs. Wait for grip. Adding inputs while gripless = spin when grip returns."
            },
            {
              "q": "Hydroplaning can start at:",
              "options": [
                "65 mph",
                "55 mph",
                "35 mph (in heavy rain)"
              ],
              "correct": 2,
              "why": "As low as 35 mph in heavy rain with worn tires."
            },
            {
              "q": "In rain, your following distance should be:",
              "options": [
                "2 seconds (the city minimum)",
                "More than your normal 4 seconds — 5 or 6 or more",
                "Whatever feels safe"
              ],
              "correct": 1,
              "why": "The DPS handbook baseline is 4 seconds above 30 mph in good conditions. Add time for each bad condition: rain means 5–6 seconds or more, and rain at night more still."
            },
            {
              "q": "Why are the first few minutes of a Texas rainstorm the most slippery?",
              "options": [
                "The pavement is coldest then",
                "Water floats months of built-up oil and rubber into a greasy film",
                "Your tires haven't warmed up yet"
              ],
              "correct": 1,
              "why": "Early rain lifts accumulated oil and rubber off dry asphalt and floats it on top. Grip is at its worst before the rain washes it away."
            },
            {
              "q": "Which factor that affects hydroplaning do you control in real time, behind the wheel?",
              "options": [
                "Tire tread depth",
                "Your speed",
                "How much water is on the road"
              ],
              "correct": 1,
              "why": "Tread is set in the garage and standing water is the road's doing. Speed is the lever you can pull the instant conditions turn bad."
            },
            {
              "q": "Bald, worn tires hydroplane sooner than new tires because:",
              "options": [
                "They are heavier",
                "They have no tread grooves left to channel water away",
                "They run at higher pressure"
              ],
              "correct": 1,
              "why": "Tread grooves are escape routes for water. With them worn off, water has nowhere to go and the tire climbs onto the film at a lower speed."
            }
          ],
          "body": [
            "Hydroplaning sounds exotic, but the physics is dumb-simple: your tire can only grip the road if it can actually touch the road. When there's enough water on the pavement, your tire stops touching it. The tread can't channel the water away fast enough, so the tire climbs up onto a thin film of water and rides on top of it like a water ski. At that instant you are no longer driving a car — you're a 3,500-pound object skating across a parking lot of water, and the steering wheel, the brakes, and the gas pedal are all connected to nothing.",
            "Three things decide whether you hydroplane: your speed, your tire tread depth, and how much water is standing on the road. Speed is the one you control in real time. Tread is the one you control in the garage — bald tires hydroplane at lower speeds because they have no grooves left to push water out of the way. And standing water is the wild card, because in Texas a road can go from damp to flooded in the time it takes a thunderstorm cell to roll over you. The first few minutes of rain are the most dangerous of all: water lifts months of oil and rubber off the asphalt and floats it on the surface as a greasy film.",
            "Here is the move when the wheel goes light and the car stops responding: do nothing sudden. Ease off the gas — don't lift abruptly, just relax your foot. Keep the wheel pointed straight, or in the direction you were already going. Do not brake. Do not steer to 'correct.' You have no grip to correct with, and the moment your tires bite the road again, any input you're holding gets executed instantly and violently. Patience for one or two seconds lets the tires push back through the water film and re-engage on their own terms. Then, and only then, you resume normal driving."
          ]
        },
        {
          "id": "6.2",
          "title": "Night driving & glare recovery",
          "minutes": 45,
          "type": "reading",
          "body": [
            "Driving at night is not just driving with the lights on — it is driving with a fraction of the information you'd have in daylight. Your eyes are built for sun, and the moment the light drops, so does your performance. In the dark, your visual range collapses, your depth perception gets unreliable, and your ability to pick a dark-clothed pedestrian out of a dark background drops to almost nothing until they're dangerously close. The crash rate per mile roughly triples after dark, and for new drivers with the least experience reading low-light scenes, it's worse still. Nothing about the car changes at night; everything about what you can see does, and that single fact is what makes the dark so deadly for the people who treat it like daytime with the lights flipped on.",
            "Your headlights define a hard ceiling on how far you can react, and most new drivers badly overestimate that ceiling. On low beam, the usable light reaches only about 200 feet ahead. On high beam, about 350 feet. That sounds like plenty until you do the speed math: at 60 mph you are covering 88 feet every single second, and your total stopping distance — the reaction time plus the actual braking — is well over 200 feet on dry pavement. So on low beams at highway speed, you can literally be driving faster than you can see to stop, which means a stalled car or a fallen branch could appear inside your headlights with no room left to do anything about it. The fix has a name: overdriving your headlights, and the cure is to slow down until your stopping distance fits comfortably inside the patch of road your lights actually show you.",
            "Texas law tells you when your lights must be on, not just when it's convenient or when you happen to feel like it. Under Transportation Code Sec. 547.302, you must display headlights at night — defined as from a half-hour after sunset to a half-hour before sunrise — and any time you can't clearly see a person or vehicle 1,000 feet ahead. That second clause is the one drivers forget, and it matters in Texas: heavy rain, ground fog, or a dust haze at four in the afternoon legally requires headlights even though the sun is technically up. And note that daytime running lights don't satisfy this, because on most cars they light only the front and leave your taillights dark, so you're seen from ahead but invisible from behind.",
            "High beams are a gift and a weapon, and the law treats them as both at once. Use them on open, empty road — they nearly double your sight distance and buy you precious extra seconds to spot a deer at the shoulder or a cyclist with no reflectors. But Texas Transportation Code Sec. 547.333 requires you to dim them when an oncoming vehicle is within 500 feet, and when you are following another vehicle within 300 feet. The reason is simple and unforgiving: the same high beams that help you see also blind the other driver, and a blinded driver coming the other way at highway speed is a head-on crash looking for somewhere to happen. The courtesy of dimming early is not just politeness — it is the difference between two cars passing safely and two cars converging blind.",
            "Now the part that actually hurts new drivers the most: glare recovery. When oncoming high beams hit your eyes, the light-sensitive cells in your retina get saturated — chemically overwhelmed — and they do not reset instantly. Full recovery takes several seconds; call it 6 or more, and longer as you get older or more tired. During that whole window you are functionally half-blind, seeing washed-out shapes instead of a sharp road. At 60 mph, 6 seconds is 528 feet of road traveled while you can barely make out your lane. That is not a metaphor or an exaggeration; that is an entire city block driven on faith and muscle memory while your eyes catch back up.",
            "So you never, ever look at the lights. The instant you sense oncoming glare building, drop your eyes down and to the right and track the white edge line at the side of your lane. The edge line gives you a steering reference and keeps you centered without forcing your eyes to absorb the brunt of the glare, so your night vision stays mostly intact and recovers far faster once the car has passed. Looking straight at the lights — which is exactly what your startled reflexes want you to do — is the single worst choice available, because it maximizes how saturated your retina gets and stretches your recovery time well past the moment the other car is gone.",
            "Speed control is the thread that ties all of this together at night. Because your available information is reduced and your recovery from any glare is slow, the single most protective habit you can build is simply driving a notch slower than you would in daylight and deliberately stretching your following distance. Every hazard at night gives you less warning, so you compensate by buying yourself more time, and time at the wheel is bought with lower speed. In rain at night you are stacking two penalties on top of each other, so the 3-second gap you'd keep on a dry day should grow to 5 seconds or more. You are not being timid or slow; you are honestly matching your speed to the distance you can actually see and react within.",
            "Animals and pedestrians are the specific killers the dark hides best, and Texas roads are full of both. A deer at the edge of a rural farm-to-market road, a pedestrian in dark clothes crossing mid-block, a cyclist with a dead taillight — none of them show up in your headlights until they're frighteningly close, and a deer in particular will freeze and stare into your lights rather than flee. Scan the edges of your lane and the shoulders, not just the center of the road, and watch for the telltale glint of eyeshine reflecting back at you. If a large animal is unavoidable, the standard guidance is to brake hard and stay in your lane rather than swerve, because swerving at speed into the oncoming lane or off the road usually turns a survivable collision into a fatal one.",
            "The trickiest light of all isn't full dark — it's the transition at dawn and dusk. In that low, flat, fading light your eyes are caught between their daytime and nighttime modes and perform worse than in either, and a setting or rising sun can sit right at windshield height and blast you with direct glare that swallows brake lights, signals, and pedestrians whole. This is also exactly when deer move most and when tired commuters fill the roads. Treat dusk and dawn as their own hazardous condition: get your headlights on early so others can see you, drop your visor against the low sun, and slow down through the transition rather than trusting eyes that are quietly underperforming.",
            "One more habit pays off out of all proportion to the effort: keep your windshield and headlight lenses clean, inside and out. A thin film of haze on the inside of the glass — the slow buildup from your own breath, dust, and off-gassing plastics — or a layer of dead bugs and road grime on the headlight lenses scatters light in every direction. That scatter turns every oncoming headlight into a blinding starburst and quietly steals somewhere between 20 and 40 percent of your effective night vision before you've even left the driveway. Wiping the inside of the windshield and a quick swipe of the headlights is the cheapest safety upgrade you will ever make — a rag and ten seconds at the gas station, in exchange for seeing the road the way it's actually lit."
          ],
          "keyPoints": [
            "Drive within your headlight range - never overdrive your lights",
            "Low beam reaches ~200 ft, high beam ~350 ft; at 60 mph you cover 88 ft/sec",
            "TX Sec. 547.302: headlights required nighttime and whenever you can't see 1,000 ft ahead",
            "TX Sec. 547.333: dim high beams within 500 ft oncoming, 300 ft following",
            "Glare hits: look down-right to the edge line, never at the lights",
            "Recovery from glare takes 6+ seconds - slow down and stretch following distance at night"
          ],
          "quiz": [
            {
              "q": "When oncoming high beams blind you, look:",
              "options": [
                "Right at them",
                "Down and to the right edge line",
                "At your dashboard"
              ],
              "correct": 1,
              "why": "Track the white right-edge line. Eyes off the glare. 6 seconds to recover."
            },
            {
              "q": "Switch to low beams when an oncoming vehicle is within:",
              "options": [
                "100 ft",
                "500 ft",
                "1000 ft"
              ],
              "correct": 1,
              "why": "TX Sec. 547.333: 500 ft for oncoming, 300 ft for following."
            },
            {
              "q": "Low-beam visibility range is approximately:",
              "options": [
                "100 ft",
                "200 ft",
                "500 ft"
              ],
              "correct": 1,
              "why": "~200 ft. High beam reaches ~350 ft. Drive within whichever you're using."
            },
            {
              "q": "'Overdriving your headlights' means:",
              "options": [
                "Using high beams in the city",
                "Driving so fast your stopping distance is longer than how far your lights reach",
                "Leaving your brights on too long"
              ],
              "correct": 1,
              "why": "If you can't stop within the distance your lights show you, you're driving blind into the dark. Slow down until your stopping distance fits inside your light."
            },
            {
              "q": "Under TX Sec. 547.302, you must have headlights on:",
              "options": [
                "Only between midnight and 5 a.m.",
                "From a half-hour after sunset to a half-hour before sunrise, and any time you can't see 1,000 ft ahead",
                "Only when it's fully dark outside"
              ],
              "correct": 1,
              "why": "Sec. 547.302 ties the requirement to both clock time and visibility - so heavy rain or dust at 4 p.m. legally requires headlights even with the sun up."
            },
            {
              "q": "Full recovery of your vision after a blast of glare takes about:",
              "options": [
                "A fraction of a second",
                "6 or more seconds",
                "A full minute"
              ],
              "correct": 1,
              "why": "The retina's light-sensitive cells stay saturated for several seconds. At 60 mph, 6 seconds is over 500 feet driven half-blind."
            },
            {
              "q": "Why don't daytime running lights satisfy the nighttime headlight law?",
              "options": [
                "They're too dim to see by",
                "They usually leave your taillights dark, so you're not visible from behind",
                "They drain the battery"
              ],
              "correct": 1,
              "why": "DRLs typically light only the front. The law requires you to both see and be seen, and dark taillights make you nearly invisible from the rear at night."
            }
          ],
          "worked": {
            "setup": "It's 9 p.m. on a two-lane farm-to-market road outside Lubbock. No streetlights, no other traffic, so you're running high beams and doing 60 mph. A pair of headlights appears far ahead, coming the other way. You're a careful driver, so you decide to leave your high beams on until the other car is close enough that they're actually bothering you.",
            "walkthrough": "That instinct is exactly backward, and the math shows why. Two cars closing at a combined 120 mph cover 176 feet every second. TX Sec. 547.333 says dim by 500 feet of separation - that's less than 3 seconds of closing time, so you have almost no margin to wait. If you 'wait until it bothers you,' you've already blinded the oncoming driver during the most dangerous moment, and you've blinded yourself off their reaction. Right way: the moment you see those distant lights, flick to low beam, ease off to about 50, and shift your eyes down to the white right-edge line. You sacrifice a little sight distance for a few seconds, the cars pass cleanly, and your night vision is intact the instant they're behind you. On an empty West Texas road the temptation to hoard your high beams is strong - the discipline to dim early is what keeps a routine pass from becoming a head-on."
          },
          "miniScenario": {
            "prompt": "You're driving at night and an oncoming car with high beams crests a hill, blasting your eyes. You can't see the road clearly for a moment. What do you do?",
            "options": [
              "Flash your own high beams back at them to make them dim.",
              "Look down and to the right, track the white edge line, and ease off the gas until your vision clears.",
              "Stare at their lights so you can judge exactly when they'll pass."
            ],
            "correct": 1,
            "feedback": {
              "0": {
                "good": false,
                "body": "Now BOTH of you are blinded at the worst possible second, closing at a combined 100+ mph. Retaliating with your high beams doesn't fix the danger - it doubles it. Dim, look away, and let it go."
              },
              "1": {
                "good": true,
                "body": "Eyes off the glare and onto the edge line keeps your night vision mostly intact, and easing off the gas shrinks the distance you cover while half-blind. This is the textbook recovery and it works every time."
              },
              "2": {
                "good": false,
                "body": "Staring straight at the lights maximizes how saturated your retina gets, which means your 6-second recovery stretches even longer. You'll be functionally blind well after the car has already passed."
              }
            }
          }
        },
        {
          "id": "6.3",
          "title": "Fog, dust storms, ice (yes, in TX)",
          "minutes": 40,
          "type": "reading",
          "body": [
            "People assume Texas weather is just hot, but the conditions that actually kill drivers here are the rare, sudden ones nobody is mentally prepared for: a wall of dust rolling across the Panhandle, a patch of dense fog sitting in a river bottom, a glaze of ice on an overpass on the two or three cold mornings a year it actually happens. The danger isn't that these conditions are common — it's precisely that they're rare. Because Texans almost never see them, drivers blow into them carrying the same speed and the same easy confidence they had a mile back on a clear, dry road. Survival in all three comes down to the same single instinct: recognize the condition early, before it's on top of you, and immediately give yourself more room and less speed.",
            "Fog is just a cloud that has settled onto the ground, and the worst possible thing you can do in it is reach for your high beams. The bright, concentrated light scatters off the millions of tiny suspended water droplets and bounces straight back into your eyes as a glowing white wall — so you actually see less, not more, the brighter you make your lights. Low beams are aimed downward, so they slide under most of that scatter and light up the road surface instead of the fog hanging above it. So the rule in fog is absolute and has no exceptions: low beams only, every single time, no matter how badly your instinct wants more light.",
            "When fog gets genuinely thick, the only real defense left to you is speed, because no amount of light is going to punch through it. If your visibility drops below roughly 100 feet, you can no longer see far enough ahead to stop from highway speed, so you slow to 25 or 30 mph and you use the white right-edge line as your guide rail to stay in your lane. And if it gets so thick that you truly can't make out the road at all, don't gamble on creeping forward — get completely off the pavement, well past the white line and onto solid ground, put on your hazard lights, and simply wait it out. A car stopped in a live travel lane in fog is not a safe car; it's a crash that just hasn't happened yet.",
            "Dust storms are the West Texas version of exactly the same visibility trap, and they're far more dramatic than people from other parts of the state expect. A haboob — a genuine, towering wall of dust that can stand hundreds of feet tall — can roll across the Panhandle and the Permian Basin and slam your visibility down to near zero in a matter of seconds, faster than you can really process. The first moves the instant you see one coming are to close your windows and air vents so you're not sucking grit into the cabin and your lungs, slow down hard and deliberately, and turn your headlights on low so the other drivers around you have a chance of finding you.",
            "But the dust-storm rule that actually saves lives is deeply counterintuitive, so you have to memorize it cold: if the dust drops your visibility to almost nothing, pull completely off the pavement, put the car in park, turn your lights all the way OFF, and take your foot off the brake. Here is the brutal logic behind it — in zero visibility, a panicked driver coming up behind you will instinctively steer toward the only thing they can see, and that thing is your glowing taillights. If your lights are off and you're well clear of the road, there is simply nothing for them to lock onto and aim at. Lights on, plus a foot pressing the brake, literally turns your stopped car into a bright target in the murk. Texas troopers teach this as 'pull aside, stay alive.'",
            "Ice in Texas is rare — most of the state sees it only a handful of days a year, concentrated around the DFW Metroplex, the Panhandle, and the Hill Country during the occasional hard freeze — and that very rarity is exactly what makes it so dangerous when it does arrive. Drivers here have almost no real ice experience to draw on, and Texas road crews keep only a small fraction of the salt and sand trucks that northern states run as a matter of routine. So when a freeze actually hits, the roads end up both more slippery and far less treated than they would be up north, and they fill with thousands of drivers who have genuinely never practiced controlling a car on ice.",
            "The one ice fact every single Texan absolutely must know is this: bridges and overpasses freeze first, and they freeze while the regular road alongside them is still merely wet. A normal stretch of road is warmed from underneath by the huge mass of ground beneath it, but a bridge deck has cold air flowing both above AND below it, so it bleeds heat from both sides and drops to freezing well before the pavement on either end of it does. That means you can be cruising along on bare, wet, perfectly grippy asphalt, roll onto an overpass, and find black ice waiting for you with zero visual warning — which is exactly why you ease off the gas before the bridge and avoid any braking or steering input the entire time you're on the structure.",
            "On ice, your whole driving style has to change to one word: gentle. Your available grip is a tiny fraction of what it is on dry pavement, so you double your following distance at the absolute minimum, you accelerate slowly and patiently, you brake softly and far earlier than feels necessary, and you make every steering movement smooth and small. A sudden stab at the brake pedal or a quick yank of the wheel is the single thing most likely to break what little traction you have and launch you into a slide. The smoother and slower every input, the longer your tires stay connected to the road.",
            "If the worst happens and you do start to skid on ice, the recovery move is the opposite of panic. Ease off whatever you were doing — lift gently off the brake or the gas rather than stabbing either — and if the back of the car slides out, steer gently in the same direction the rear is sliding to bring it back in line, then straighten up smoothly as it recovers. Hard, jerky corrections just trade one slide for another, bigger one. The whole skill is doing less, more gently, and giving the tires a chance to grip again instead of forcing them.",
            "And here's the honest bottom line on Texas ice that no other condition gets: if you have any real choice in the matter — if the trip genuinely isn't essential — the correct answer is usually to just stay home. Schools and employers close during Texas ice events specifically because the combination of inexperienced drivers, under-treated roads, and surprise black ice on overpasses makes even a short drive a genuine gamble. The safest car on ice is the one still parked in the driveway, and there is zero shame in being the person who waited the morning out until the sun did the work for you."
          ],
          "keyPoints": [
            "Fog: LOW beams only - high beams scatter off droplets and blind you",
            "Fog under ~100 ft visibility: slow to 25-30 mph or pull fully off and use hazards",
            "Dust storm: pull off pavement, lights OFF, foot off brake ('pull aside, stay alive')",
            "Bridges and overpasses freeze first - cold air above and below them",
            "Ice: gentle inputs only, double following distance, brake early and soft",
            "Texas ice is rare and under-treated - if the trip isn't essential, stay home"
          ],
          "quiz": [
            {
              "q": "In fog, use:",
              "options": [
                "High beams",
                "Low beams",
                "No headlights"
              ],
              "correct": 1,
              "why": "High beams reflect off fog moisture and blind you. Low beams."
            },
            {
              "q": "In a dust storm, when you pull off the road, you should:",
              "options": [
                "Keep your headlights on as a beacon",
                "Turn lights off and foot off brake",
                "Honk repeatedly"
              ],
              "correct": 1,
              "why": "Other drivers in zero visibility may aim at your taillights. Lights off, foot off brake."
            },
            {
              "q": "Which freezes first?",
              "options": [
                "Flat road surfaces",
                "Bridges and overpasses",
                "Driveways"
              ],
              "correct": 1,
              "why": "Air circulates above and below bridges/overpasses, so they cool faster than ground-supported road."
            },
            {
              "q": "Why do high beams make fog worse instead of better?",
              "options": [
                "They drain too much power",
                "The light scatters off the suspended water droplets and reflects back as a white wall",
                "They're aimed too low to reach the fog"
              ],
              "correct": 1,
              "why": "Bright light bounces off the millions of droplets and glares back into your eyes. Low beams aim under most of the scatter and light the road."
            },
            {
              "q": "When fog drops your visibility below about 100 feet, you should:",
              "options": [
                "Keep your normal speed and use hazards",
                "Slow to 25-30 mph or pull fully off the road",
                "Speed up to get through it faster"
              ],
              "correct": 1,
              "why": "At 100 ft you can't see far enough to stop from highway speed, so you slow drastically or get off the road entirely."
            },
            {
              "q": "On ice, the right driving style is:",
              "options": [
                "Quick, sharp inputs to stay ahead of slides",
                "Gentle inputs, double following distance, brake early and soft",
                "Normal driving as long as you stay in your lane"
              ],
              "correct": 1,
              "why": "Grip is a fraction of normal, so any sudden stab or yank breaks traction. Everything smooth, slow, and spaced out."
            },
            {
              "q": "Why is a Texas ice event often more dangerous than an icy day up north?",
              "options": [
                "Texas ice is physically colder",
                "Texas drivers have little ice experience and roads get far less salt treatment",
                "The sun melts it unpredictably"
              ],
              "correct": 1,
              "why": "Rare ice means inexperienced drivers and few salt trucks, so the roads are both more slippery and less treated than in northern states."
            }
          ],
          "worked": {
            "setup": "It's 6 a.m. in late January near Amarillo. The thermometer read 28 degrees overnight and it drizzled. The road looks merely wet and you're rolling along comfortably at 55 mph. Ahead, the road rises onto an overpass crossing the interstate.",
            "walkthrough": "The wet-looking road is a trap. At 28 degrees, that drizzle has frozen into a thin glaze, and the overpass - cold air above and below it - froze before the ground-supported road did. If you carry 55 mph onto it and then brake or steer at all, your near-zero grip lets the car slide with no way to recover. Right way: well before the bridge, you ease off the gas to bleed speed down to maybe 35 on the regular pavement where you still have some grip. As you cross the overpass itself, you do nothing - no braking, no steering correction, no acceleration - you just coast straight and let the car carry across. Once you're back on ground-supported road past the bridge, you can gently resume. The whole survival move is recognizing that 'wet' near freezing means 'maybe ice,' and that the overpass is where it'll be worst."
          },
          "miniScenario": {
            "prompt": "You're driving through thickening fog on a rural Texas highway and your visibility has dropped so low you can barely make out the road. You decide you need to stop and wait it out. What's the safest move?",
            "options": [
              "Stop in your lane, leave your headlights and hazards on bright so cars can see you.",
              "Pull completely off the pavement past the edge line, then put on your hazards and wait.",
              "Slow to a crawl in your lane and keep creeping forward until the fog lifts."
            ],
            "correct": 1,
            "feedback": {
              "0": {
                "good": false,
                "body": "Stopping in a travel lane in fog makes you a stationary target. Following drivers in low visibility steer toward your lights and rear-end you at speed. Never stop in a lane - get off the road."
              },
              "1": {
                "good": true,
                "body": "Getting fully off the pavement removes you from the path of moving traffic, and the hazards mark you for anyone who does drift close. This is the safe way to wait out fog - off the road, not on it."
              },
              "2": {
                "good": false,
                "body": "Creeping in a lane you can't see is gambling that nothing is stopped ahead and that nothing fast is coming behind. In dense fog that's two bad bets at once. If you truly can't see, get off the road."
              }
            }
          }
        },
        {
          "id": "6.4",
          "title": "Distraction is a chemical thing — phones",
          "minutes": 50,
          "type": "scenario",
          "scene": {
            "tag": "SCENARIO 11",
            "meta": [
              "45 mph",
              "City"
            ],
            "description": "A text comes in. You're a fast reader — you can glance for 2 seconds. What happens at 45 mph during those 2 seconds?"
          },
          "options": [
            {
              "letter": "A",
              "text": "You travel about 30 feet — a car length."
            },
            {
              "letter": "B",
              "text": "You travel about 130 feet — almost half a football field — completely blind."
            },
            {
              "letter": "C",
              "text": "Nothing happens because nothing changed in 2 seconds."
            }
          ],
          "correct": "B",
          "consequences": {
            "A": {
              "good": false,
              "title": "Off by 4x.",
              "body": "45 mph = 66 ft/sec. 2 seconds = 132 ft. That's 8 car lengths — nearly half a football field — driven completely blind."
            },
            "B": {
              "good": true,
              "title": "You see why texting is treated as DUI-equivalent.",
              "body": "NHTSA data: a 2-second glance roughly doubles crash risk. A 5-second glance (typical text read+reply) raises it 23x."
            },
            "C": {
              "good": false,
              "title": "A lot can change in 2 seconds.",
              "body": "A pedestrian can step off a curb. A light can change. A car can stop. The world doesn't pause for your text."
            }
          },
          "rule": {
            "tag": "TX §545.4251",
            "title": "No texting while driving — anywhere.",
            "body": "Statewide ban (§545.4251). $25–$99 first offense, $100–$200 repeat. In an active school crossing zone, handheld use is banned for everyone unless stopped; hands-free is allowed for adults (§545.425). Every driver under 18 — learner or provisional — can't use a wireless device at all while driving, even hands-free (§545.424).",
            "stat": {
              "num": "~23x",
              "body": "crash risk multiplier from a 5-second text glance at 45 mph (Virginia Tech Transportation Institute)."
            }
          },
          "quiz": [
            {
              "q": "At 45 mph, 2 seconds of looking down covers:",
              "options": [
                "~30 ft (one car)",
                "~130 ft (half a football field)",
                "~10 ft"
              ],
              "correct": 1,
              "why": "45 mph = 66 ft/sec. 2 seconds = 132 ft."
            },
            {
              "q": "A TX driver under 18 can use a phone while driving:",
              "options": [
                "Hands-free only",
                "Never while driving, except to call for help in an emergency",
                "Only for navigation"
              ],
              "correct": 1,
              "why": "§545.424 bans every driver under 18 — learner or provisional — from using a wireless device while driving, even hands-free, except in an emergency."
            },
            {
              "q": "A 5-second text glance multiplies crash risk by approximately:",
              "options": [
                "2x",
                "10x",
                "23x"
              ],
              "correct": 2,
              "why": "VTTI data: ~23x for a typical text read+reply."
            },
            {
              "q": "'Cognitive distraction' means:",
              "options": [
                "Your eyes are off the road",
                "Your mind is split even when your eyes are up, so you can look at a hazard and not register it",
                "Your hands are off the wheel"
              ],
              "correct": 1,
              "why": "Even on a legal hands-free call, part of your attention is on the conversation. That's why hands-free isn't the same as safe."
            },
            {
              "q": "Why does a phone notification feel so hard to ignore while driving?",
              "options": [
                "It's louder than road noise",
                "It triggers a dopamine reward hit, the same system that makes social feeds addictive",
                "Texas law requires you to answer"
              ],
              "correct": 1,
              "why": "The ping taps your brain's reward chemistry, which is exactly why 'I'll just glance' overrides your better judgment."
            },
            {
              "q": "For a 16-year-old driving through an active Texas school zone, phone use is:",
              "options": [
                "Allowed hands-free",
                "Completely banned, including hands-free (Sec. 545.424, drivers under 18)",
                "Allowed only under 20 mph"
              ],
              "correct": 1,
              "why": "For adults, Sec. 545.425 bans handheld use in an active school crossing zone but allows hands-free. A driver under 18 can't use a wireless device at all while driving, hands-free included (Sec. 545.424)."
            }
          ],
          "body": [
            "Distraction isn't a willpower problem - it's a wiring problem. Your brain physically cannot pay full attention to driving and to a phone at the same time; it just switches back and forth between them, leaving gaps where neither task is getting your real attention. Worse, a notification triggers a small dopamine hit, the same chemical reward that makes slot machines and social feeds so sticky. That ping literally pulls at your brain's reward system, which is why 'I'll just glance at it' feels almost impossible to resist even when you know better.",
            "The cost shows up in two ways, and people only think about one of them. The obvious one is the eyes-off-road time - the seconds you're literally not looking. The hidden one is cognitive distraction: even with your eyes up and a hands-free call going, part of your mind is on the conversation, your reaction time stretches, and you develop 'inattention blindness' where you look right at a hazard and never register it. Hands-free is legal in many situations, but legal is not the same as safe.",
            "Texas backs this up with real law, and it's stricter for you than for adults. Transportation Code Sec. 545.4251 bans reading, writing, or sending an electronic message while driving statewide. In an active school crossing zone, Sec. 545.425 bans handheld phone use for every driver unless the car is stopped. And if you are under 18 — whatever license you hold — Sec. 545.424 prohibits you from using a wireless device at all while driving, even hands-free, except in an emergency. The simplest legal and safe answer for a teen is the same: phone away, every time."
          ]
        },
        {
          "id": "6.6",
          "title": "Work zones — signs, flaggers, and the price of a mistake",
          "minutes": 25,
          "type": "reading",
          "body": [
            "A work zone is a hazardous environment that changes from day to day. The lanes you drove last week may be shifted, narrowed, or closed today; concrete barriers sit inches from your mirror; trucks and equipment enter and leave traffic; and people are working on foot a few feet from cars moving at highway speed. Texas has a lot of them. In 2025, TxDOT counted more than 28,000 crashes in Texas work zones, and 203 people died — seven of them roadside workers. Most of the people killed in work-zone crashes are drivers and their passengers, and the most common crash is a rear-end collision: someone following too closely, looking at a phone, or going too fast to stop when traffic slowed.",
            "Texas law defines a construction or maintenance work zone (Transportation Code §472.022) as a part of a highway or street where construction or maintenance is going on and that is marked by signs showing it is a work zone, showing where it begins and ends, and stating FINES DOUBLE WHEN WORKERS PRESENT. Learn to recognize the zone before you are in it. Work-zone warning signs are orange diamonds with black lettering or symbols: ROAD WORK AHEAD, RIGHT LANE CLOSED AHEAD, LANE ENDS MERGE LEFT, a symbol of a worker with a shovel, BE PREPARED TO STOP, and FLAGGER AHEAD. The END ROAD WORK sign tells you the zone is over.",
            "Inside the zone, other devices guide you. Orange cones, drums, barricades, and tall vertical panels mark the edge of the open lane — they are not suggestions, and driving around a barricade is an offense under §472.022. A large flashing arrow board on a trailer or truck tells you which way to merge; a horizontal bar or flashing corners with no arrow means caution. Portable electronic message signs warn of delays, closures, and new traffic patterns. A white rectangular sign with a speed limit is a regulatory sign: a reduced work-zone speed limit is the law, not a recommendation, whether or not you can see anyone working.",
            "Flaggers are workers who direct traffic by hand, usually where one lane carries both directions in turn. A flagger wears a high-visibility orange, yellow, or lime vest, and often a hard hat, and holds a STOP/SLOW paddle or a red flag. When the STOP side of the paddle faces you, stop at the flagger's stopping point and stay stopped until the paddle turns to SLOW. SLOW means proceed slowly and watch for workers and equipment. If the flagger uses a flag, a flag held straight out across your lane means stop, and a flag waved slowly downward means slow down and proceed. Some zones use a pilot car with a FOLLOW ME sign; stay behind it and do not pass. Under Texas law a flagger is a warning device, so disobeying one is an offense just like ignoring a sign.",
            "Driving safely through a work zone comes down to a handful of habits. Slow down to the posted work-zone speed before you reach the first cones. Put the phone away entirely; a work zone is the worst possible place to look down. Increase your following distance — at least four seconds — because traffic in a work zone can stop suddenly, and the car ahead may brake for a lane shift you can't see. Stay in your lane, don't change lanes inside the zone unless the signs direct you to, and merge as soon as signs tell you a lane is closing, or take turns at the merge point when signs say to use both lanes. Watch for workers, flaggers, and equipment entering the roadway, and expect the unexpected: loose gravel, uneven pavement, and lane edge drop-offs.",
            "Plan ahead so you don't feel rushed. Before a trip, check DriveTexas.org or a navigation app for closures, leave a few extra minutes, or choose another route. Night work zones deserve extra care: lighting is uneven, glare from work lights can blind you briefly, and fatigue makes it easier to miss a lane shift. If you are tempted to speed up once traffic loosens inside the zone, remember that the speed limit and the doubled fines apply all the way to the END ROAD WORK sign.",
            "Texas puts real penalties on work-zone violations. Under Transportation Code §542.404, when a traffic offense is committed in a construction or maintenance work zone while workers are present, both the minimum and the maximum fine are doubled, as long as the citation states that workers were present. For speeding, the doubled fine applies when the zone is marked with a sign showing the speed limit. A ticket for following too closely, an unsafe lane change, or ignoring a flagger costs twice as much. Disobeying a warning sign or flagger, or driving around a barricade, is its own offense (§472.022) with a fine of up to $200, or up to $400 when workers are present; driving around a barricade set up because water is over the road is a Class B misdemeanor.",
            "The Move Over / Slow Down law (§545.157) also applies in and around work zones. When you approach a TxDOT vehicle or a highway construction or maintenance vehicle with its warning lights on and no cones or barrier between it and your lane, you must move out of the lane next to it, or slow to 20 mph below the posted limit (5 mph when the limit is under 25). A first offense carries a fine of $500 to $1,250, and causing bodily injury makes it a Class A misdemeanor.",
            "The biggest price is not the fine. Speeding, distraction, or impairment in a work zone can lead to criminal charges, a civil lawsuit, higher insurance rates for years, and most of all, injuries and deaths that cannot be undone — including your own and your passengers'. The bodily injury, death, and property damage caused by work-zone crashes are exactly why Texas now requires every driver education course to teach this topic. Orange means slow down, put the phone away, leave space, and follow every sign and flagger until you pass END ROAD WORK."
          ],
          "keyPoints": [
            "2025: 28,000+ work-zone crashes and 203 deaths in Texas — most of those killed were drivers and passengers",
            "Orange diamond signs warn (ROAD WORK AHEAD, FLAGGER AHEAD); a white speed-limit sign in the zone is the law",
            "Flagger: STOP paddle = stop; SLOW = proceed slowly; flag straight out = stop; flag waved down = slow",
            "Habits: slow down early, phone away, at least 4 seconds following distance, no lane changes, watch for workers",
            "Fines double for traffic offenses in a work zone when workers are present (§542.404)",
            "Ignoring a sign or flagger or driving around a barricade is an offense (§472.022): up to $400 with workers present",
            "Move Over applies to TxDOT and construction vehicles with lights on: $500–$1,250 first offense",
            "The zone and its rules last until the END ROAD WORK sign"
          ],
          "quiz": [
            {
              "q": "Under Transportation Code §542.404, when are traffic fines doubled in a construction or maintenance work zone?",
              "options": [
                "Any time cones are on the road",
                "When workers are present and the citation states that workers were present",
                "Only at night",
                "Only if you cause a crash"
              ],
              "correct": 1,
              "why": "The doubled minimum and maximum fines apply when workers are present and the citation says so. For speeding, the zone must also be marked with a speed-limit sign."
            },
            {
              "q": "A flagger is holding a paddle with the STOP side facing you. What do you do?",
              "options": [
                "Slow down and continue carefully",
                "Stop at the stopping point and wait until the paddle is turned to SLOW",
                "Go around the flagger on the shoulder",
                "Honk so the flagger knows you're waiting"
              ],
              "correct": 1,
              "why": "STOP means stop and stay stopped. Under Texas law a flagger counts as a warning device, so disobeying one is an offense."
            },
            {
              "q": "A flagger holds a red flag straight out horizontally across your lane. This means:",
              "options": [
                "Speed up and clear the zone",
                "Stop",
                "Change lanes to the left",
                "Proceed at normal speed"
              ],
              "correct": 1,
              "why": "A flag extended across the lane means stop. A flag waved slowly downward means slow down and proceed."
            },
            {
              "q": "What is the most common type of crash in Texas work zones?",
              "options": [
                "Head-on collisions",
                "Rear-end collisions",
                "Rollovers",
                "Collisions with trains"
              ],
              "correct": 1,
              "why": "TxDOT reports that rear-end crashes are the most common. Extra following distance and full attention prevent them."
            },
            {
              "q": "You see a white rectangular sign reading SPEED LIMIT 55 inside a work zone where the normal limit is 70. No workers are visible right now. What applies?",
              "options": [
                "70 mph, because no one is working",
                "55 mph — a regulatory work-zone speed limit is the law whether or not you see workers",
                "Any safe speed you choose",
                "60 mph, splitting the difference"
              ],
              "correct": 1,
              "why": "A white regulatory sign sets the legal limit. The doubled fine depends on workers being present, but the lower limit applies either way."
            },
            {
              "q": "Which habit does the most to prevent a crash in a work zone?",
              "options": [
                "Changing lanes often to find the fastest one",
                "Following closely so other drivers can't cut in",
                "Slowing down early, putting the phone away, and leaving at least four seconds of following distance",
                "Using cruise control to keep a steady speed"
              ],
              "correct": 2,
              "why": "Work-zone traffic stops suddenly and lanes shift. Lower speed, full attention, and space give you time to react."
            },
            {
              "q": "Driving around a barricade in a work zone while workers are present can bring a fine of up to:",
              "options": [
                "$50",
                "$100",
                "$400",
                "Nothing — barricades are advisory"
              ],
              "correct": 2,
              "why": "Under §472.022, disobeying a warning sign or flagger, or driving around a barricade, is an offense with a fine of up to $200, or up to $400 when workers are present."
            },
            {
              "q": "On a 70-mph highway you approach a TxDOT truck with flashing lights parked on the shoulder, with no cones between it and your lane. You can't change lanes safely. You must slow to no more than:",
              "options": [
                "65 mph",
                "60 mph",
                "50 mph",
                "25 mph"
              ],
              "correct": 2,
              "why": "Under §545.157 you must move out of the lane next to the vehicle or slow to 20 mph below the posted limit: 70 − 20 = 50 mph."
            }
          ],
          "worked": {
            "setup": "You're on I-35 near Waco at 70 mph. You pass ROAD WORK AHEAD, then a sign reading RIGHT LANE CLOSED 1 MILE and a white SPEED LIMIT 60 sign with FINES DOUBLE WHEN WORKERS PRESENT. Traffic is moving, and you can see a crew and a dump truck ahead behind the cones.",
            "walkthrough": "Wrong way: you hold 70 in the right lane to pass a few cars, then squeeze into the left lane at the last cone while checking a text. The car ahead brakes for the lane shift, and you rear-end it — the most common work-zone crash. You also face a speeding ticket with a doubled fine, because workers are present and the zone is signed. Right way: you slow to 60 as soon as you see the limit sign, put the phone face-down, signal and merge left when it's safe or when the signs direct you to, and open up a gap of at least four seconds. You watch for the dump truck entering the lane and for workers near the cones. Past END ROAD WORK, you return to the normal limit. You lost maybe 30 seconds."
          },
          "miniScenario": {
            "prompt": "In a one-lane work zone on a rural highway, a flagger turns the paddle from STOP to SLOW. A pilot car with a FOLLOW ME sign pulls out ahead of the line. The pilot car is going 20 mph. What do you do?",
            "options": [
              "Pass the pilot car when you have a clear view ahead.",
              "Follow the pilot car at a safe distance, at its speed, until it leads you out of the zone.",
              "Wait for the pilot car to get far ahead, then speed up to catch up."
            ],
            "correct": 1,
            "feedback": {
              "0": {
                "good": false,
                "body": "The pilot car is guiding traffic through a single open lane, often past workers and oncoming equipment you can't see. Passing it defeats the whole system and violates the zone's traffic control."
              },
              "1": {
                "good": true,
                "body": "Correct. The pilot car sets the safe path and speed through the zone. Follow it, keep a safe gap, and watch for workers until you're out of the zone."
              },
              "2": {
                "good": false,
                "body": "Falling far behind and then speeding up breaks up the line and invites a crash with workers or equipment. Stay with the pilot car at its pace."
              }
            }
          }
        },
        {
          "id": "6.5",
          "title": "Module 6 checkpoint",
          "minutes": 30,
          "type": "checkpoint",
          "exam": [
            {
              "q": "Hydroplaning starts as low as:",
              "options": [
                "65 mph",
                "55 mph",
                "35 mph"
              ],
              "correct": 2
            },
            {
              "q": "When hydroplaning:",
              "options": [
                "Brake hard",
                "Steer sharply",
                "Ease off gas, hold wheel straight"
              ],
              "correct": 2
            },
            {
              "q": "Glare from oncoming high beams: look:",
              "options": [
                "Right at them",
                "At the right edge line",
                "At your speedometer"
              ],
              "correct": 1
            },
            {
              "q": "TX low-beam switch distance for oncoming:",
              "options": [
                "200 ft",
                "500 ft",
                "1000 ft"
              ],
              "correct": 1
            },
            {
              "q": "In fog, use:",
              "options": [
                "High beams",
                "Low beams",
                "No lights"
              ],
              "correct": 1
            },
            {
              "q": "Bridges and overpasses freeze:",
              "options": [
                "Slower",
                "Faster",
                "Same as roads"
              ],
              "correct": 1
            },
            {
              "q": "TX provisional + phone:",
              "options": [
                "Hands-free OK",
                "No phone use ever while driving",
                "Only navigation"
              ],
              "correct": 1
            },
            {
              "q": "A 5-sec text glance at 45 mph multiplies crash risk by:",
              "options": [
                "2x",
                "10x",
                "~23x"
              ],
              "correct": 2
            }
          ]
        }
      ]
    },
    {
      "id": "M7",
      "num": 7,
      "title": "Alcohol, Drugs & Impairment",
      "blurb": "Why the law treats this category differently and the math that explains why.",
      "chapters": [
        {
          "id": "7.1",
          "title": "BAC, the legal limit, and zero tolerance for under-21",
          "minutes": 50,
          "type": "reading",
          "body": [
            "Blood Alcohol Concentration (BAC) is the percentage of alcohol in your bloodstream by volume. A BAC of 0.08 means eight one-hundredths of one percent of your blood is alcohol. It sounds tiny, and that is exactly the trap: a number that small doesn't feel like it should matter, but it is enough to measurably wreck the part of your brain that keeps a car between two painted lines.",
            "The legal limit depends entirely on your age, and Texas draws a hard line at 21. If you are 21 or older, the per-se DWI limit is 0.08 (Texas Penal Code §49.01). 'Per-se' means that at 0.08 the law doesn't argue about whether you seemed fine — you are legally intoxicated, full stop, no further proof of impairment needed.",
            "For everyone under 21, Texas runs zero tolerance. Any detectable amount of alcohol while driving is a DUI offense under the Alcoholic Beverage Code §106.041 — not 0.08, not 0.02, but ANY amount a test can pick up. There is no 'I only had one' defense built into the law for you, because the law was written specifically to remove that conversation.",
            "Here is what zero tolerance means in real numbers. A single 12-ounce beer can push a 120-pound 16-year-old to roughly 0.03 BAC — three times over the threshold that gets you arrested. You do not need to be drunk, stumbling, or slurring. You need exactly one drink and a traffic stop, and you have committed a crime.",
            "Impairment is not linear, which is the most dangerous thing about it. The damage doesn't climb in a gentle straight line as you drink — it accelerates. At 0.02 your reaction time has already slipped and your ability to track a moving object is degrading. You feel completely normal. That gap between how impaired you feel and how impaired you are is what fills emergency rooms.",
            "By 0.05, divided attention collapses. Driving is the act of doing five things at once — steering, scanning mirrors, judging the gap ahead, reading a sign, watching a pedestrian — and 0.05 is roughly where your brain can no longer juggle them. You start dropping tasks without noticing you dropped them. At 0.08 basic motor coordination fails, and by 0.15 your crash risk is around 22 times a sober driver's.",
            "The penalties for an under-21 DUI in Texas are built to interrupt your life, not just your weekend. A first offense brings a 60-day license suspension, a fine up to $500, a mandatory alcohol-awareness course, and possible community service. A second offense pushes the suspension toward 120-180 days, and the numbers climb from there.",
            "The suspension is the part teens underestimate. Sixty days with no license is two months of someone else driving you to school, work, and practice — or you not getting there. And because you are a minor, Texas can also require an occupational license process and parental involvement just to get limited driving privileges back.",
            "The money doesn't stop at the $500 fine either. Court costs, attorney fees, the awareness class, and license reinstatement fees stack up fast, but the real bleed is insurance. A DUI on your record can double or triple your premium for three to five years — that is thousands of dollars charged slowly, long after the night you forgot about.",
            "Why do teens drink at all when the law is this clear? Researchers point to the same handful of factors again and again. Peer pressure is the biggest: sometimes it is open ('come on, just one'), but more often it is quiet, the feeling that everyone else is drinking and you will stand out if you don't. Other factors include how easy alcohol is to get at home or from older friends, family attitudes and family history, stress, boredom, wanting to feel older, advertising and social media that make drinking look normal and fun, and a teenage brain whose judgment and impulse-control areas are still developing until the mid-20s. Knowing these pressures in advance makes them easier to spot when they show up.",
            "A useful reality check: most teens overestimate how many of their peers drink. When you believe 'everyone does it', the pressure feels bigger than it is. Many people at a party are holding a drink they aren't drinking, or a cup with soda in it. You are not the only one who doesn't want to drink, and you are rarely the only one looking for a way out.",
            "The legal consequences go beyond driving. Under the Alcoholic Beverage Code, anyone under 21 who possesses, consumes, buys, or tries to buy alcohol, or uses a fake ID, commits a minor-in-possession type offense, even if no car is involved. As Module 1 explained, a first conviction brings a fine of up to $500, 8 to 12 hours of community service, an alcohol awareness course, and a 30-day license suspension, and the penalties climb with each repeat. School discipline, removal from sports or clubs, lost scholarships and jobs, and a record that shows up on applications can follow. An adult who furnishes alcohol to a minor faces up to a year in jail and a $4,000 fine.",
            "There is one exception you should know about because it can save a life. Texas law protects a minor from a possession or consumption charge when that minor calls 911 for someone who may have alcohol poisoning, is the first to call, stays on the scene until help arrives, and cooperates with medical and police personnel. Signs of alcohol poisoning include confusion, vomiting, slow or irregular breathing, pale or bluish skin, and not waking up. Never leave a friend to 'sleep it off'. Call.",
            "Saying no works best when you plan it before you need it. Keep it short and repeat it: 'No thanks, I'm driving.' Give a reason that ends the conversation: 'I've got a game tomorrow' or 'My parents will test me.' Suggest something else to do, hold your own drink so no one keeps offering, or leave with a friend who feels the same way. Agree on a code text with your parent that means 'come get me, no questions tonight'. And never get in a car with a driver who has been drinking; ride with someone sober or call for a ride.",
            "The clean takeaway: for you, the only safe BAC is exactly zero, and that is also the legal one. There is no quantity of alcohol that is both legal for you to drive on and undetectable on a test. The math, the law, and your reaction time all point at the same answer, so you never have to do the calculation in the moment — the answer is always zero."
          ],
          "keyPoints": [
            "Factors in underage drinking: peer pressure, easy access, family attitudes, stress, advertising and social media, a still-developing brain",
            "Minor in possession (any age under 21, no car needed): up to $500, community service, alcohol class, 30-day license suspension on a first conviction",
            "Calling 911 for a friend with alcohol poisoning protects the first caller who stays and cooperates",
            "Refusal plan: short no, a reason, an alternative, a code text to a parent, never ride with a drinking driver",
            "21+: 0.08 is the per-se DWI limit (TX Penal Code §49.01)",
            "Under 21: ZERO tolerance — any detectable alcohol = DUI (Alcoholic Beverage Code §106.041)",
            "One beer can put a small teen at ~0.03 — triple the under-21 threshold",
            "Impairment accelerates: 0.02 slows reaction, 0.05 kills divided attention, 0.15 ~ 22x crash risk",
            "First under-21 offense: 60-day suspension, up to $500 fine, mandatory class",
            "Real cost is the insurance hike — premiums up for 3-5 years"
          ],
          "quiz": [
            {
              "q": "TX per-se DWI limit for drivers 21 and older:",
              "options": [
                "0.05 BAC",
                "0.08 BAC",
                "0.10 BAC"
              ],
              "correct": 1,
              "why": "0.08 is the per-se limit for adults under TX Penal Code §49.01."
            },
            {
              "q": "For drivers under 21, the BAC threshold for a DUI offense is:",
              "options": [
                "0.02",
                "0.05",
                "Zero tolerance — any detectable amount"
              ],
              "correct": 2,
              "why": "Alcoholic Beverage Code §106.041: any detectable amount of alcohol is a DUI for a minor."
            },
            {
              "q": "Why is 'I feel fine' such a dangerous thing to rely on?",
              "options": [
                "It's always accurate",
                "Impairment starts before you feel it — you don't notice dropped tasks",
                "It only matters above 0.08"
              ],
              "correct": 1,
              "why": "The gap between how impaired you feel and how impaired you are is the core danger; divided attention degrades silently."
            },
            {
              "q": "At 0.05 BAC, the function that fails first is mainly:",
              "options": [
                "Vision color",
                "Divided attention — doing several driving tasks at once",
                "Hearing"
              ],
              "correct": 1,
              "why": "Around 0.05, your brain can no longer juggle steering, scanning, and judging gaps simultaneously."
            },
            {
              "q": "About how high is crash risk at 0.15 BAC versus sober?",
              "options": [
                "About the same",
                "Roughly 2x",
                "Roughly 22x"
              ],
              "correct": 2,
              "why": "Impairment accelerates non-linearly; at 0.15 crash risk is around 22 times baseline."
            },
            {
              "q": "A first-offense under-21 DUI in Texas typically brings:",
              "options": [
                "Just a verbal warning",
                "A 60-day license suspension, fine up to $500, and mandatory class",
                "Immediate jail with no license impact"
              ],
              "correct": 1,
              "why": "First under-21 offense: 60-day suspension, up to $500 fine, and a mandatory alcohol-awareness course."
            },
            {
              "q": "The longest-lasting cost of a teen DUI is usually:",
              "options": [
                "The $500 fine",
                "The insurance increase that lasts 3-5 years",
                "The court filing fee"
              ],
              "correct": 1,
              "why": "The fine is one-time; inflated insurance premiums can cost thousands over several years."
            },
            {
              "q": "For an under-21 driver, the only BAC that is both legal AND safe is:",
              "options": [
                "0.02",
                "Exactly zero",
                "Anything under 0.08"
              ],
              "correct": 1,
              "why": "Zero tolerance makes zero the legal limit, and zero is also the only impairment-free level."
            },
            {
              "q": "Which factor is most often named as the biggest influence on underage drinking?",
              "options": [
                "The price of alcohol",
                "Peer pressure, including the quiet feeling that everyone else is drinking",
                "The weather",
                "The type of car a teen drives"
              ],
              "correct": 1,
              "why": "Peer pressure, open or unspoken, is the most common factor. Access, family attitudes, stress, advertising and a still-developing brain also play a part."
            },
            {
              "q": "A 17-year-old is holding a beer at a party but never drives. Under Texas law:",
              "options": [
                "Nothing applies because no car is involved",
                "Only the host can be charged",
                "It is legal with a parent's permission anywhere",
                "Possession by a minor is an offense that can bring a fine, community service, an alcohol class and a license suspension"
              ],
              "correct": 3,
              "why": "The minor-in-possession offense doesn't require driving. A first conviction can bring up to $500, community service, an alcohol awareness course and a 30-day license suspension."
            },
            {
              "q": "Your friend drank heavily, is vomiting and won't wake up. You are 16. What should you do?",
              "options": [
                "Call 911, stay with your friend and cooperate; Texas protects the first caller from a minor's alcohol charge",
                "Let them sleep it off so no one gets in trouble",
                "Drive them home yourself",
                "Leave before police arrive"
              ],
              "correct": 0,
              "why": "These are signs of alcohol poisoning. A minor who is first to call 911, stays and cooperates is protected from a possession or consumption charge."
            },
            {
              "q": "Which refusal strategy is the strongest?",
              "options": [
                "Agree to one drink so people stop asking",
                "Argue about the law until they give up",
                "A short, repeated 'No thanks, I'm driving', plus a pre-arranged code text to a parent if you need a ride",
                "Pretend to drink, then drive home"
              ],
              "correct": 2,
              "why": "A short, repeated no with a reason works best, and a pre-planned way out (code text, sober friend) means you never have to ride with a drinking driver."
            }
          ],
          "worked": {
            "setup": "You're 16, in Austin, and you have one 12-ounce beer at a friend's house around 9 PM. By 9:45 you feel totally normal and decide you're fine to drive the four blocks home. A Travis County officer stops you for a rolling stop at a stop sign.",
            "walkthrough": "You think you're sober because you feel sober — but feeling fine is exactly what 0.03 BAC feels like at your size. The officer smells alcohol, runs a breath test, and it reads any detectable amount. For an adult, 0.03 is legal and the stop ends with a warning. For you, under §106.041, any detectable amount IS the offense — there is no minimum. So the same number that's a non-event for a 25-year-old becomes a DUI arrest for you: 60-day suspension, a fine, a mandatory class, and an insurance record that follows you to age 21. The 'four blocks' detail doesn't help — the law doesn't measure distance, it measures whether you drove with alcohol in your system at all. Zero is the only number that protects you."
          },
          "miniScenario": {
            "prompt": "You're 17 at a party. You had two beers over the last hour. Your ride home bailed and it's a 20-minute drive. What's the move?",
            "options": [
              "Drive — two beers over an hour is basically nothing, and you feel fine.",
              "Text a parent or call a rideshare, even though it's awkward and you'll have to explain.",
              "Wait 30 minutes, then drive, since some of it will have worn off."
            ],
            "correct": 1,
            "feedback": {
              "0": {
                "good": false,
                "body": "Two beers in an hour puts a teen well over 0.05 — and remember, your legal threshold is ZERO, not 0.08. 'I feel fine' is the single most common sentence in DUI arrest reports. This is a guaranteed crime if you're stopped, and a real crash risk if you're not."
              },
              "1": {
                "good": true,
                "body": "This is the answer every single time. The awkward call to a parent or the cost of a rideshare is trivial compared to a 60-day suspension, a fine, years of inflated insurance, and the worst-case outcome of a crash. Smart people plan the ride home before the first drink."
              },
              "2": {
                "good": false,
                "body": "Your body clears alcohol at roughly one drink per hour, and it's slow and unpredictable. Thirty minutes barely touches two beers, and you'd still be detectable — which under zero tolerance is all it takes. Time is not a reliable un-drunk button."
              }
            }
          }
        },
        {
          "id": "7.2",
          "title": "Cannabis, prescriptions, and \"I'm fine to drive\"",
          "minutes": 45,
          "type": "reading",
          "body": [
            "Cannabis impairs driving — that is not a debate, it is a measurement. THC, the active compound, slows your reaction time, distorts how you judge distance and speed, and degrades your ability to hold a lane. The high that feels mellow on a couch is the same chemistry that delays your foot getting to the brake on a highway.",
            "Texas does not have a per-se THC limit, and that surprises people who assume it works like the 0.08 alcohol number. There is no magic threshold where you're legally fine below it and illegal above it. Instead, under Penal Code §49.01 you're guilty of DWI if you've lost the normal use of your mental or physical faculties from ANY substance — and an officer judges that at the stop through observation and field sobriety tests.",
            "That 'judged at the stop' detail actually makes cannabis legally riskier than people expect, not safer. With alcohol there's at least a number to argue about. With THC, the case is built on the officer's observations, your performance on the field sobriety tests, and a blood or urine draw — and a DWI conviction is identical whether the cause was a bottle or a joint. Same charge, same penalties, same record.",
            "Texas's medical cannabis program (the Compassionate Use Program for low-THC products) does not change any of this. A prescription lets you possess and use a specific product legally; it gives you exactly zero protection if you drive impaired. 'I have a card' is not a defense to DWI any more than a beer being legal to buy is a defense to drunk driving.",
            "The 'I drive better high' belief is one of the best-studied myths in traffic safety, and every controlled study disagrees with it. The kernel of truth is that cannabis users often compensate by driving slower and leaving more following distance — they sense something is off. The problem is that the compensation doesn't cover the deficit; reaction time and lane discipline still degrade past whatever the slower speed buys back.",
            "Now the part almost nobody warns teens about: prescription and over-the-counter medications. The bottle being legal and doctor-approved says nothing about whether it's safe to drive on. A lot of extremely common medicines are sedating, and 'I had a prescription' is not a shield against a DWI if the drug took your faculties.",
            "Diphenhydramine — the antihistamine in Benadryl and in most nighttime cold and allergy meds like NyQuil — is the headline example. Studies have found that the drowsiness from a normal dose can impair driving as much as a BAC around 0.05. You can be stone-cold sober by alcohol standards and still be chemically impaired by something you bought at a gas station.",
            "This is why the label warning matters. When a box says 'do not operate heavy machinery' or 'may cause drowsiness,' a car is the heavy machinery — it's 3,000 pounds moving at 70 mph. The warning isn't legal boilerplate to ignore; it's the manufacturer telling you the drug affects the exact systems driving depends on.",
            "The trickiest cases are combinations and timing. Two substances that each feel mild — a single drink plus a drowsy allergy pill, or THC plus a prescription — can stack into serious impairment, and 'each one alone was fine' is not how your brain or the law works. Same with timing: a sleep aid taken at 11 PM can still be in your system, fogging you, on the morning drive.",
            "How much alcohol is actually in a drink? You can calculate it. Multiply the number of ounces by the alcohol percentage (ABV) printed on the label. A 12-ounce beer at 5 percent contains 12 × 0.05 = 0.6 ounces of pure alcohol. A 5-ounce glass of wine at 12 percent contains 5 × 0.12 = 0.6 ounces. A 1.5-ounce shot of 80-proof liquor (proof is double the percentage, so 40 percent) contains 1.5 × 0.40 = 0.6 ounces. That 0.6 ounces is one standard drink, and it is why the DPS handbook treats a beer, a glass of wine and a shot as equal.",
            "The math matters because real drinks are rarely standard. A 16-ounce craft beer at 8 percent holds 1.28 ounces of alcohol, a little more than two standard drinks. A 24-ounce can of an 8 percent malt beverage holds about 1.9 ounces, more than three drinks in a single can. A party cup mixed by a friend can easily contain three ounces of liquor: two drinks that look like one. Because the body removes only about one standard drink per hour, someone who 'only had one' of these may be carrying two or three hours' worth of alcohol.",
            "Young drivers are over-represented in impaired-driving crashes, in Texas and across the country. Per mile driven, drivers aged 16 to 19 are already nearly three times as likely as drivers 20 and older to be in a fatal crash, because they have less experience spotting hazards and controlling the car. Add alcohol or another drug and the two weaknesses multiply: at the same BAC, a young, inexperienced driver is more likely to crash than an older, experienced one. That is the reason the legal limit for you is zero, not 0.08.",
            "Drugs also change how you see, and most driving decisions start with your eyes. Alcohol narrows your field of view toward tunnel vision, slows how quickly your eyes refocus between near and far, and makes headlight glare last longer. Cannabis slows how quickly you notice and track movement at the edges of your vision and disturbs depth and distance judgment. Stimulants such as cocaine, methamphetamine or misused ADHD medication widen the pupils, which makes night glare worse, and as they wear off they can leave the driver suddenly exhausted. Sedatives and opioids can cause blurred or double vision and heavy eyelids.",
            "Zero tolerance works best as a lifelong decision, not a one-night rule. Decide now what you will do, and you will not have to decide under pressure. Learn the warning signs of a problem in yourself or a friend: drinking or using to cope with stress, needing more to feel the same effect, hiding it, or grades, sports and relationships slipping. Help is confidential: a parent, a school counselor, a doctor, or the free SAMHSA National Helpline at 1-800-662-4357, open 24 hours a day.",
            "The clean rule cuts through all of it: if a substance changes how your brain or body works, you don't drive on it — legal, prescribed, or otherwise. Don't ask 'is this allowed?' Ask 'does this change how I think or move?' If the honest answer is yes, the keys wait. That single question covers cannabis, your allergy meds, your prescription, and anything else, without you needing to memorize a list."
          ],
          "keyPoints": [
            "Cannabis measurably impairs reaction time, distance judgment, and lane control",
            "TX has no per-se THC limit — DWI is loss of normal faculties, judged at the stop (Penal Code §49.01)",
            "A medical cannabis card gives zero protection against a DWI for impaired driving",
            "'I drive better high' is a documented myth — slower speed doesn't offset the deficit",
            "OTC sedatives like diphenhydramine (Benadryl/NyQuil) can impair like ~0.05 BAC",
            "The rule: if a substance changes how your brain or body works, don't drive on it",
            "One standard drink = 0.6 oz of pure alcohol; ounces × ABV shows how many drinks a glass really holds",
            "Drivers 16–19 are nearly 3x as likely per mile to be in a fatal crash; alcohol or drugs multiply that risk",
            "Alcohol and drugs change vision: tunnel vision, slower refocusing, longer glare recovery"
          ],
          "quiz": [
            {
              "q": "Cannabis impairment while driving:",
              "options": [
                "Only matters at very high doses",
                "Degrades reaction time, distance judgment, and lane control even at moderate doses",
                "Only matters if combined with alcohol"
              ],
              "correct": 1,
              "why": "Even moderate THC measurably impairs reaction time, depth perception, and lane discipline."
            },
            {
              "q": "Does Texas have a numeric per-se THC limit like the 0.08 alcohol limit?",
              "options": [
                "Yes — the same number as alcohol",
                "No — DWI is loss of normal faculties, judged at the stop",
                "Yes — a different number"
              ],
              "correct": 1,
              "why": "TX has no numeric THC threshold; §49.01 defines DWI as losing the normal use of your faculties from any substance."
            },
            {
              "q": "Having a Texas medical cannabis (Compassionate Use) prescription:",
              "options": [
                "Protects you from a DWI if you drive impaired",
                "Lets you possess the product but gives no protection for impaired driving",
                "Raises the legal THC limit for you"
              ],
              "correct": 1,
              "why": "A prescription legalizes possession/use, not impaired driving — same as a beer being legal to buy."
            },
            {
              "q": "The 'I drive better high' claim is best described as:",
              "options": [
                "True if you go slow enough",
                "A documented myth — slower speed doesn't offset the impairment",
                "True only for experienced users"
              ],
              "correct": 1,
              "why": "Users do compensate by slowing down, but studies show it doesn't cover the reaction-time and lane-control deficit."
            },
            {
              "q": "An OTC drug like diphenhydramine (Benadryl) can impair driving roughly like a BAC of:",
              "options": [
                "0.00 — it's just allergy medicine",
                "Around 0.05",
                "Only above the prescription strength"
              ],
              "correct": 1,
              "why": "A normal sedating dose of diphenhydramine has been shown to impair driving similar to ~0.05 BAC."
            },
            {
              "q": "A medicine label that says 'do not operate heavy machinery' means:",
              "options": [
                "Factory equipment only, not your car",
                "Your car too — it's the heavy machinery",
                "Only matters at double the dose"
              ],
              "correct": 1,
              "why": "A car is the heavy machinery the warning is about; it affects the exact systems driving needs."
            },
            {
              "q": "Mixing a single drink with a drowsy medication is risky because:",
              "options": [
                "It isn't — each one was fine alone",
                "The effects can stack into serious impairment even if each felt mild",
                "Only illegal drugs stack"
              ],
              "correct": 1,
              "why": "Two mild sedatives can combine into significant impairment; 'each alone was fine' doesn't apply."
            },
            {
              "q": "The clean rule for deciding whether to drive on any substance is:",
              "options": [
                "Is it legal to have?",
                "Does it change how my brain or body works?",
                "Is it a prescription?"
              ],
              "correct": 1,
              "why": "Legality isn't the test — impairment is. If it changes how you think or move, you don't drive on it."
            },
            {
              "q": "A 16-ounce craft beer is 8% alcohol. About how many standard drinks does it contain?",
              "options": [
                "Less than one",
                "Exactly one",
                "A little more than two",
                "Five"
              ],
              "correct": 2,
              "why": "16 × 0.08 = 1.28 ounces of alcohol. One standard drink is 0.6 ounces, so this beer is about 2.1 drinks."
            },
            {
              "q": "Which formula gives the ounces of pure alcohol in a drink?",
              "options": [
                "Ounces × alcohol percentage (ABV)",
                "Ounces ÷ proof",
                "Calories ÷ 100",
                "Price × ounces"
              ],
              "correct": 0,
              "why": "Multiply the size in ounces by the ABV. A 12-ounce, 5% beer: 12 × 0.05 = 0.6 ounces, one standard drink."
            },
            {
              "q": "Why are young drivers over-represented in alcohol-related crashes?",
              "options": [
                "They drive older cars",
                "Police only test young drivers",
                "They drive fewer miles",
                "Inexperience and alcohol multiply each other, so young drivers crash more at the same BAC"
              ],
              "correct": 3,
              "why": "New drivers already crash more per mile. Alcohol adds impairment on top of inexperience, which is why the limit for under-21 drivers is zero."
            },
            {
              "q": "Stimulants such as cocaine or misused ADHD medication can affect night driving by:",
              "options": [
                "Improving night vision",
                "Widening the pupils, which increases glare, then leaving the driver exhausted as they wear off",
                "Having no effect on the eyes",
                "Only affecting hearing"
              ],
              "correct": 1,
              "why": "Dilated pupils let in more light, so oncoming headlights dazzle longer, and the crash after the drug wears off brings sudden fatigue."
            },
            {
              "q": "Which is an effect of alcohol on a driver's vision?",
              "options": [
                "Wider side vision",
                "Faster recovery from glare",
                "A narrowed field of view and slower refocusing",
                "Sharper depth perception"
              ],
              "correct": 2,
              "why": "Alcohol produces tunnel vision, slows focusing and lengthens glare recovery, so hazards at the edges are missed."
            }
          ],
          "worked": {
            "setup": "It's allergy season in San Antonio. You take two diphenhydramine (Benadryl) tablets at noon for a brutal pollen day, then drive to pick up a friend an hour later. You haven't touched alcohol or anything else.",
            "walkthrough": "You're 100% sober by alcohol standards — a breath test would read 0.00. But diphenhydramine at a normal dose can impair driving roughly as much as a 0.05 BAC, and you're peaking right around now. If you drift, react slowly, and get stopped, the officer doesn't need an alcohol reading: under §49.01, losing the normal use of your faculties from ANY substance is DWI. 'It was just allergy medicine, it's legal, it's not even prescription' is not a defense — the box literally said 'may cause drowsiness.' The right move was to read the label before you took it, pick a non-drowsy antihistamine on days you have to drive, or let someone else drive while the drowsy med is in your system. Legal to buy is not the same as safe to drive on."
          },
          "miniScenario": {
            "prompt": "A friend offers you a ride home. On the way to the car they mention they smoked about an hour ago but say 'I actually drive way more careful when I'm high — I go slow.' What do you do?",
            "options": [
              "Get in — driving slower cancels it out, and they admit they're being careful.",
              "Decline the ride and arrange another way home; don't get in a car with an impaired driver.",
              "Get in but tell them to drive extra slow so it balances out."
            ],
            "correct": 1,
            "feedback": {
              "0": {
                "good": false,
                "body": "Driving slower is real compensation, but every controlled study shows it doesn't cover the deficit — reaction time and lane control are still degraded. 'I drive better high' is the textbook myth, and you'd be betting your life on it."
              },
              "1": {
                "good": true,
                "body": "Correct. An impaired driver is an impaired driver, and slowing down doesn't restore the reaction time and lane discipline THC takes away. Getting another ride is mildly inconvenient; being a passenger in an impaired-driving crash is not survivable to undo. Trust the data, not the vibe."
              },
              "2": {
                "good": false,
                "body": "You can't 'balance out' impairment with speed — the studies are clear that the slower speed doesn't make up for the slower brain. You'd still be a passenger relying on a degraded driver, just at a lower number on the speedometer."
              }
            }
          }
        },
        {
          "id": "7.3",
          "title": "TX implied consent + ALR refusal consequences",
          "minutes": 50,
          "type": "scenario",
          "scene": {
            "tag": "SCENARIO 12",
            "meta": [
              "Traffic stop",
              "Night"
            ],
            "description": "You're pulled over. Officer suspects DWI and asks for a breath test. You refuse, thinking that protects you. What happens?"
          },
          "options": [
            {
              "letter": "A",
              "text": "Without a test, the case can't proceed."
            },
            {
              "letter": "B",
              "text": "Your license is automatically suspended for 180 days regardless of the criminal outcome."
            },
            {
              "letter": "C",
              "text": "Refusal is a mild penalty."
            }
          ],
          "correct": "B",
          "consequences": {
            "A": {
              "good": false,
              "title": "Wrong — and the refusal itself triggers a penalty.",
              "body": "The DWI case can still proceed on observed impairment, field sobriety tests, and other evidence. Refusal doesn't protect you."
            },
            "B": {
              "good": true,
              "title": "You understand implied consent.",
              "body": "TX Transportation Code §724.011: driving a motor vehicle in a public place in Texas = consenting to breath or blood testing if a peace officer arrests you for DWI. Refuse and your license is automatically suspended for 180 days (Administrative License Revocation), regardless of the criminal case outcome."
            },
            "C": {
              "good": false,
              "title": "It's severe.",
              "body": "A first refusal brings a 180-day automatic suspension — twice the 90-day suspension for failing the test — and the DWI case can still go forward. Refusing makes it WORSE, not better."
            }
          },
          "rule": {
            "tag": "TX §724",
            "title": "Driving = consent.",
            "body": "Anyone who drives in Texas — licensed or not, Texan or visitor — has already consented to chemical testing if arrested for DWI (§724.011). Refusal triggers Administrative License Revocation (ALR): 180 days suspended for a first refusal, 2 years for a second. The criminal case proceeds on other evidence.",
            "stat": {
              "num": "180 DAYS",
              "body": "first-refusal automatic suspension. Second refusal: 2 years."
            }
          },
          "quiz": [
            {
              "q": "Texas implied consent law (§724.011) means:",
              "options": [
                "You can always legally refuse a test",
                "Driving in Texas = consent to breath or blood testing if you're arrested for DWI",
                "It only applies to commercial drivers"
              ],
              "correct": 1,
              "why": "§724.011: a person arrested for DWI after operating a motor vehicle in a public place is deemed to have consented to breath or blood testing. It applies to every driver, licensed or not."
            },
            {
              "q": "First-refusal license suspension under ALR is:",
              "options": [
                "30 days",
                "60 days",
                "180 days"
              ],
              "correct": 2,
              "why": "ALR suspends a first refusal for 180 days; a second refusal is 2 years."
            },
            {
              "q": "Refusing the test:",
              "options": [
                "Stops the criminal DWI case",
                "Triggers ALR, but the criminal case still proceeds on other evidence",
                "Carries no penalty at all"
              ],
              "correct": 1,
              "why": "ALR is a separate civil penalty; the criminal case proceeds on observations, field tests, and other evidence."
            },
            {
              "q": "ALR (Administrative License Revocation) is best described as:",
              "options": [
                "Part of the criminal sentence",
                "A separate civil suspension that runs on its own track",
                "Only used for repeat offenders"
              ],
              "correct": 1,
              "why": "ALR is a civil/administrative action separate from the criminal case, applied for the refusal itself."
            },
            {
              "q": "Why is refusing often WORSE than the typical first-offense conviction penalty?",
              "options": [
                "It isn't — refusal is always lighter",
                "180 days is twice the 90-day suspension for failing the test, and you can still be convicted",
                "Refusal erases the criminal case"
              ],
              "correct": 1,
              "why": "Under §724.035 a first refusal brings a 180-day ALR suspension, versus 90 days for failing the test, and the criminal case proceeds anyway."
            },
            {
              "q": "Implied consent was triggered the moment you:",
              "options": [
                "Were pulled over",
                "Drove a motor vehicle in a public place in Texas",
                "Refused the test"
              ],
              "correct": 1,
              "why": "Consent comes from driving in Texas, not from the license card or the traffic stop. It applies to unlicensed and out-of-state drivers too."
            }
          ],
          "body": [
            "Before you decide what to do at this stop, you need to understand a deal you already agreed to. It's called implied consent, under Transportation Code §724.011: by driving a motor vehicle in a public place in Texas, you have already consented to give a breath or blood sample if a peace officer arrests you for DWI. It doesn't depend on your license — it applies to every driver, including unlicensed drivers and visitors from other states. You didn't sign a separate form for it; getting behind the wheel is the agreement.",
            "Here's the part that trips up almost everyone, and it's why this scenario matters. People assume refusing the test is a clever move — no test, no evidence, no case. But Texas built a separate punishment specifically for refusing, called Administrative License Revocation (ALR) under §724.035. Refusal triggers an automatic civil license suspension that runs on its own track, completely separate from the criminal DWI case, and it kicks in whether or not you're ever convicted of anything.",
            "So a refusal doesn't make the problem disappear — it adds a second one. The criminal DWI case can still proceed on everything else: the officer's observations, your driving, field sobriety tests, and witnesses. On top of that, you now also eat the automatic ALR suspension for refusing. You can lose your license for refusing AND get convicted anyway. Keep that math in mind as you read the stop below.",
            "You're pulled over. Officer suspects DWI and asks for a breath test. You refuse, thinking that protects you. What happens?"
          ]
        },
        {
          "id": "7.4",
          "title": "Module 7 checkpoint",
          "minutes": 30,
          "type": "checkpoint",
          "exam": [
            {
              "q": "TX adult DWI per-se limit:",
              "options": [
                "0.05",
                "0.08",
                "0.10"
              ],
              "correct": 1
            },
            {
              "q": "TX under-21 BAC threshold:",
              "options": [
                "0.02",
                "0.05",
                "Zero tolerance"
              ],
              "correct": 2
            },
            {
              "q": "At 0.08, crash risk vs sober:",
              "options": [
                "Same",
                "~4x",
                "Same as 0.05"
              ],
              "correct": 1
            },
            {
              "q": "TX has a numeric THC per-se limit:",
              "options": [
                "Yes",
                "No — judged at the stop",
                "Same as alcohol"
              ],
              "correct": 1
            },
            {
              "q": "OTC meds labeled \"no machinery\" apply to cars:",
              "options": [
                "No",
                "Yes",
                "Only at high doses"
              ],
              "correct": 1
            },
            {
              "q": "TX implied consent =",
              "options": [
                "Right to refuse always",
                "Driving in TX = pre-consent to BAC testing",
                "Only for repeat offenders"
              ],
              "correct": 1
            },
            {
              "q": "First-refusal ALR suspension:",
              "options": [
                "60 days",
                "180 days",
                "2 years"
              ],
              "correct": 1
            },
            {
              "q": "Refusing the test:",
              "options": [
                "Stops the criminal case",
                "Triggers ALR; criminal case still proceeds",
                "Carries no penalty"
              ],
              "correct": 1
            }
          ]
        }
      ]
    },
    {
      "id": "M8",
      "num": 8,
      "title": "Buying & Maintaining a Vehicle",
      "blurb": "Insurance, registration, inspections, and the maintenance you actually need to do.",
      "chapters": [
        {
          "id": "8.1",
          "title": "TX insurance minimums and what they don't cover",
          "minutes": 45,
          "type": "reading",
          "body": [
            "Texas law requires you to carry liability insurance to drive legally — it's called financial responsibility, and it lives in Transportation Code Chapter 601. The whole idea is simple: if you cause a crash, there has to be money behind your name to pay for the damage you did to other people. Driving without it is a ticket the first time and escalates fast after that.",
            "The state minimum is written as three numbers: 30/60/25. That means $30,000 for bodily injury per person, $60,000 total bodily injury per accident, and $25,000 for property damage. So if you injure two people in one crash, there's $30k available for each, capped at $60k combined, plus up to $25k for the cars and property you damaged.",
            "Now the part that catches new drivers completely off guard: liability insurance does not cover you or your car. Read that again. It pays for the OTHER party's injuries and property when you're at fault. Your own bent fender, your own hospital bill — liability pays none of it. It exists to protect other people from you, not to protect you.",
            "It also runs out faster than you'd think. A single trip to the ER plus a few days in a hospital can blow past $30,000 easily, and a newer SUV can cost more than $25,000 to replace. If you cause a serious crash and the bills exceed your limits, the injured party can come after YOU personally for the difference — your wages, your savings, your future. The minimum is a floor, not a comfortable cushion.",
            "To protect your own car, you need two more coverages. Collision pays to repair or replace your car after a crash, no matter who was at fault. Comprehensive (sometimes called 'other than collision') covers the non-crash stuff: theft, vandalism, hail, flood, a falling branch, hitting a deer. People bundle the two and call the combination 'full coverage,' though that phrase is informal, not a legal term.",
            "Here's a piece of real financial judgment most adults get wrong: full coverage isn't always worth buying. Collision and comprehensive only ever pay up to what your car is currently worth, minus your deductible. If your car is worth around $3,000 and full coverage costs you $1,200 a year with a $1,000 deductible, you're paying a lot to protect a little. On an old, cheap car, dropping to liability-only is a rational, defensible choice.",
            "One coverage almost everyone should add is Uninsured/Underinsured Motorist, or UM/UIM. It's optional in Texas, usually cheap, and it covers YOUR injuries and damage when the other driver is at fault but has no insurance — or not enough of it. It's the mirror image of liability: liability protects others from you, UM/UIM protects you from the other guy's empty pockets.",
            "And those empty pockets are common here. Texas has one of the higher uninsured-driver rates in the country — roughly 1 in 7 drivers on the road carries no insurance at all. So the scenario UM/UIM covers isn't rare bad luck; it's a routine Tuesday. If an uninsured driver totals your car and breaks your arm, without UM/UIM you're paying for both yourself.",
            "Insurance companies are legally required to OFFER you UM/UIM coverage in Texas, and you have to reject it in writing if you don't want it. That rule exists precisely because so many people would otherwise skip it and get wiped out by an uninsured driver. When you see that line on the form, the default smart answer for a young driver is to keep it.",
            "Put it together and you can read your own policy like an adult. Liability (required, 30/60/25 minimum) handles what you owe others. Collision and comprehensive (optional) handle your own car, and only make sense while the car is worth enough to bother. UM/UIM (optional but cheap) handles the at-fault driver who can't pay. Knowing which bucket does what is the difference between buying insurance and just hoping you bought the right kind.",
            "The Texas Department of Insurance (TDI), the state agency that regulates insurance companies, describes eight basic types of auto coverage. You have met five already: liability, collision, comprehensive, UM/UIM, and personal injury protection (PIP). The other three are medical payments, towing and labor, and rental reimbursement. Only liability is required by law. Every other coverage is a choice, and a policy is simply the set of choices you made, each with its own limit or deductible.",
            "Personal injury protection (PIP) pays medical bills for you and your passengers after a crash, no matter who caused it. It also pays part of the income you lose while you can't work and other costs, such as paying someone to do household tasks you can't do while injured. Texas insurers must include PIP in every auto policy, with at least $2,500 per person, unless you reject it in writing. Because PIP pays quickly and doesn't wait for anyone to decide fault, it is often the first money available after a crash.",
            "Medical payments coverage, often called MedPay, is a narrower cousin of PIP. It pays medical and funeral bills for you and your passengers, including when you are hurt riding in someone else's car or are hit while walking or biking. Unlike PIP, it does not replace lost income. Some families carry both; others choose one. Either way, the point is the same: liability protects other people, while PIP and MedPay protect the people in your own car.",
            "Towing and labor coverage pays to tow your car when it can't be driven, and pays for roadside labor such as changing a flat tire or jump-starting a dead battery. Rental reimbursement pays a set daily amount, up to a limit, for a rental car while your car is being repaired after a covered loss or after it is stolen; some policies also pay for a taxi or ride-share. Both are cheap add-ons, and both matter most to a driver who has no backup car and still has to get to school or work.",
            "Know how deductibles work before you need one. A deductible is the part of a claim you pay yourself. You pay it on collision, comprehensive, and UM/UIM claims on your own policy. You do not pay a deductible when the other driver's insurance company is paying your claim because that driver was at fault. A higher deductible lowers your premium, but pick one you could actually pay tomorrow, because a $1,000 deductible you can't afford leaves your car sitting in the shop.",
            "Why does insurance cost so much for a teen? Insurers set rates based on risk, and TDI lists the main factors: your driving record and claims history, where the car is kept (cities cost more, and rates can change by ZIP code), the type of car (sports cars, luxury cars, and cars that are expensive to repair cost more), how the car is used (commuting costs more than occasional driving), and, with some companies, credit history. New drivers have no record yet, and drivers under 25 crash more often, so they start high. When you begin driving, your family must tell its insurance company. A company that finds out later can bill the missed premium, deny a claim, or refuse to renew the policy.",
            "You can bring that cost down. TDI lists discounts for completing a driver education or defensive driving course, for safety features such as airbags, anti-lock brakes, and anti-theft devices, for insuring more than one car or buying other policies from the same company, and for a clean record with no claims. Many insurers also offer a good-student discount, usually for a B average or better, and usage-based (telematics) programs that track your braking, speed, phone use, and late-night miles through an app or plug-in device and reward safe habits. Discounts aren't automatic: ask for them, and send your Goodlane certificate and report card to your family's agent.",
            "Insurance can also be denied, canceled, or not renewed, and the reasons are worth knowing because most are in your control. In the first 60 days of a policy, a company can cancel for almost any lawful reason. After that, Texas limits cancellation to a few causes: not paying the premium, filing a fraudulent claim, or a suspended or revoked driver license or registration, including the license of anyone in your household who drives the car. A company may also refuse to renew a policy when it ends, for example after serious violations such as a DWI conviction or several at-fault crashes, but it can't refuse to renew because of your age. Companies must give written notice before canceling, and Texas law now requires them to tell you in writing why they declined, canceled, or didn't renew your policy. A driver who loses coverage may have to file an SR-22, proof of future financial responsibility, to keep a license."
          ],
          "keyPoints": [
            "TX requires liability insurance — financial responsibility law, Transportation Code Ch. 601",
            "Minimum is 30/60/25: $30k injury per person / $60k per accident / $25k property",
            "Liability covers OTHERS, not you — your own car and injuries aren't covered by it",
            "Collision + comprehensive = informal 'full coverage' for your own car",
            "UM/UIM is optional but cheap, and ~1 in 7 TX drivers is uninsured",
            "Liability-only is rational once a car is worth less than full coverage costs to carry",
            "TDI's eight coverages: liability, collision, comprehensive, UM/UIM, PIP, medical payments, towing and labor, rental reimbursement",
            "PIP (at least $2,500 per person) pays medical bills and lost income regardless of fault; it's included unless you reject it in writing",
            "MedPay pays medical and funeral bills but not lost income; towing/labor and rental reimbursement are cheap add-ons",
            "You pay a deductible on your own collision, comprehensive, and UM/UIM claims, not on claims against the at-fault driver's insurer",
            "Discounts: driver ed or defensive driving course, good student, telematics, safety features, multi-car, clean record; ask for them",
            "After 60 days, a policy can be canceled only for nonpayment, fraud, or a suspended/revoked license or registration"
          ],
          "quiz": [
            {
              "q": "TX minimum liability insurance is written as:",
              "options": [
                "25/50/15",
                "30/60/25",
                "100/300/100"
              ],
              "correct": 1,
              "why": "30/60/25 — $30k bodily injury per person / $60k per accident / $25k property damage."
            },
            {
              "q": "The law that requires TX drivers to carry insurance is:",
              "options": [
                "The implied consent law",
                "The financial responsibility law (Transportation Code Ch. 601)",
                "The lemon law"
              ],
              "correct": 1,
              "why": "Chapter 601 is Texas's financial responsibility (mandatory insurance) law."
            },
            {
              "q": "Liability insurance covers:",
              "options": [
                "Your car and the other party's",
                "Only the other party's injuries and property when you're at fault",
                "Your own injuries only"
              ],
              "correct": 1,
              "why": "Liability pays what you owe others; it does NOT cover your own car or injuries."
            },
            {
              "q": "In '30/60/25', the $60,000 figure is:",
              "options": [
                "Property damage per accident",
                "Total bodily injury per accident",
                "Bodily injury per person"
              ],
              "correct": 1,
              "why": "$30k is per person, $60k is the total bodily-injury cap per accident, $25k is property damage."
            },
            {
              "q": "'Full coverage' informally means liability plus:",
              "options": [
                "UM/UIM only",
                "Collision and comprehensive",
                "Rental reimbursement"
              ],
              "correct": 1,
              "why": "Collision (your crash damage) + comprehensive (theft, weather, etc.) added to liability is called full coverage."
            },
            {
              "q": "UM/UIM (uninsured/underinsured motorist) coverage pays:",
              "options": [
                "When YOU have no insurance",
                "Your damages when the at-fault driver is uninsured or underinsured",
                "For theft only"
              ],
              "correct": 1,
              "why": "UM/UIM covers your injuries and damage when the at-fault driver can't pay."
            },
            {
              "q": "Roughly what share of Texas drivers carry no insurance?",
              "options": [
                "About 1 in 50",
                "About 1 in 7",
                "Essentially none — it's required"
              ],
              "correct": 1,
              "why": "TX has one of the higher uninsured rates in the U.S., around 1 in 7 drivers."
            },
            {
              "q": "Dropping to liability-only makes the most sense when:",
              "options": [
                "You just bought a brand-new car",
                "Your car is worth less than full coverage costs to carry",
                "You're a brand-new driver"
              ],
              "correct": 1,
              "why": "Collision/comprehensive only pays up to the car's value, so on a cheap car the premium can exceed any payout."
            },
            {
              "q": "Which coverage pays your own medical bills AND part of your lost income after a crash, no matter who caused it?",
              "options": [
                "Property damage liability",
                "Comprehensive",
                "Rental reimbursement",
                "Personal injury protection (PIP)"
              ],
              "correct": 3,
              "why": "PIP pays medical bills and part of lost income for you and your passengers regardless of fault. Texas insurers include it (at least $2,500 per person) unless you reject it in writing."
            },
            {
              "q": "How is medical payments coverage (MedPay) different from PIP?",
              "options": [
                "MedPay pays medical and funeral bills but does not replace lost income",
                "MedPay only pays the other driver's bills",
                "MedPay is required by Texas law and PIP is not",
                "MedPay only applies if you were not wearing a seat belt"
              ],
              "correct": 0,
              "why": "Both pay medical bills for you and your passengers regardless of fault, but only PIP also pays part of lost income and other nonmedical costs."
            },
            {
              "q": "Your car won't start in a school parking lot and needs a jump-start and a tow. Which coverage pays?",
              "options": [
                "Liability",
                "Towing and labor",
                "Uninsured motorist",
                "Collision"
              ],
              "correct": 1,
              "why": "Towing and labor pays to tow a car that can't be driven and for roadside labor such as a jump-start or a tire change."
            },
            {
              "q": "Another driver runs a red light and hits you, and their insurer accepts fault. Do you pay your collision deductible?",
              "options": [
                "Yes, always",
                "Only if the damage is over $1,000",
                "No — you pay no deductible on a claim the at-fault driver's insurer pays",
                "Only if you were under 18"
              ],
              "correct": 2,
              "why": "Deductibles apply to claims on your own collision, comprehensive, and UM/UIM coverage. When the at-fault driver's liability insurer pays, you owe no deductible."
            },
            {
              "q": "Which of these is a common way for a teen driver to lower the family's insurance premium?",
              "options": [
                "Not telling the insurer that a new driver lives in the house",
                "Choosing a sports car",
                "Keeping a B average or better and completing a driver education course",
                "Driving mostly late at night when roads are empty"
              ],
              "correct": 2,
              "why": "Many insurers give good-student and driver-education discounts. Hiding a new driver can lead to back-billed premiums, denied claims, or nonrenewal."
            },
            {
              "q": "Your family's policy has been in force for a year. Which is a lawful reason for the insurer to cancel it mid-term in Texas?",
              "options": [
                "You turned 16",
                "A hailstorm damaged the car",
                "The premium wasn't paid",
                "You asked a question about your coverage"
              ],
              "correct": 2,
              "why": "After the first 60 days, a Texas insurer may cancel only for nonpayment, a fraudulent claim, or a suspended or revoked license or registration. Age is never a lawful reason for nonrenewal."
            },
            {
              "q": "A usage-based (telematics) insurance program rewards you for:",
              "options": [
                "Smooth braking, legal speeds, no phone use, and few late-night miles",
                "Driving as many miles as possible",
                "Turning off the app during long trips",
                "Owning more than one phone"
              ],
              "correct": 0,
              "why": "Telematics programs track driving habits through an app or plug-in device and lower the premium for safe, predictable driving."
            }
          ],
          "worked": {
            "setup": "You're at fault in a crash on a Dallas highway. You carry only the TX minimum, 30/60/25. You rear-end a newer SUV: the driver has $40,000 in medical bills and the SUV costs $35,000 to replace. You also wrecked your own $6,000 car.",
            "walkthrough": "Let's run the numbers against your limits. Their injuries are $40,000, but your bodily-injury limit is $30,000 per person — so insurance pays $30k and you personally owe the remaining $10,000. Their SUV is $35,000, but your property-damage limit is $25,000 — so insurance pays $25k and you personally owe another $10,000. That's $20,000 coming out of your pocket, and the injured driver can legally pursue your wages and savings to collect it. Now your own car: liability covers NONE of it, so unless you carried collision, the $6,000 to fix or replace your car is also yours to eat. The lesson isn't 'buy the minimum and you're fine' — the minimum left you personally on the hook for $20,000 plus your own totaled car. Higher liability limits and collision coverage exist exactly for this."
          },
          "miniScenario": {
            "prompt": "You're buying insurance on your first car, a reliable but old sedan worth about $2,500. The agent offers full coverage (collision + comprehensive) for $1,300/year with a $1,000 deductible, plus UM/UIM for an extra $80/year. What's the smart build?",
            "options": [
              "Full coverage AND UM/UIM — always buy the most protection available.",
              "Liability + UM/UIM, and skip collision/comprehensive on a $2,500 car.",
              "Liability only — skip both the full coverage and the UM/UIM to save money."
            ],
            "correct": 1,
            "feedback": {
              "0": {
                "good": false,
                "body": "More isn't automatically smarter. Collision/comprehensive only ever pays up to the car's $2,500 value minus your $1,000 deductible — so the most it'd ever pay is ~$1,500, and you're paying $1,300/year for that. On a cheap car the math doesn't work."
              },
              "1": {
                "good": true,
                "body": "This is the financially literate answer. Full coverage costs more per year than it could ever pay back on a $2,500 car, so you skip it. But UM/UIM is only $80 and protects YOU from the ~1-in-7 uninsured drivers in Texas — that's a cheap, high-value keep. Match coverage to the car's worth and the real risks."
              },
              "2": {
                "good": false,
                "body": "Dropping collision/comprehensive on a cheap old car is reasonable — but skipping the $80 UM/UIM is a mistake. With 1 in 7 TX drivers uninsured, that tiny premium is what stands between you and paying your own medical bills after someone with no insurance hits you."
              }
            }
          }
        },
        {
          "id": "8.2",
          "title": "Registration, inspection, title transfer",
          "minutes": 35,
          "type": "reading",
          "body": [
            "Every car on a Texas road carries three pieces of paperwork: a title, which proves who owns it; a registration, which lets it legally use public roads; and proof of liability insurance. As a new driver you'll probably not handle all three yourself yet, but the day you buy your first car you will — and the mistakes people make here cost real money.",
            "Registration: every vehicle must be registered with the Texas Department of Motor Vehicles (TxDMV) and renewed every year. You renew online at TxDMV.gov, by mail, or in person at your county tax assessor-collector's office, and you get a registration sticker for the inside of the windshield. The base fee for a passenger car or light truck is $50.75, plus county fees that vary, so most people pay somewhere around $70 to $90. You need proof of current liability insurance to register, and the registration receipt should stay in the car.",
            "Inspections changed in 2025. Under House Bill 3297, Texas ended the annual safety inspection for most non-commercial vehicles on January 1, 2025. In its place, owners pay a $7.50 inspection program replacement fee with each registration (new vehicles pay $16.75 with their first two-year registration). Commercial vehicles still need a safety inspection.",
            "Emissions testing did not end. In 18 counties — Bexar (added November 1, 2026), Brazoria, Collin, Dallas, Denton, El Paso, Ellis, Fort Bend, Galveston, Harris, Johnson, Kaufman, Montgomery, Parker, Rockwall, Tarrant, Travis, and Williamson — gasoline vehicles from 2 through 24 years old must pass an emissions test at a licensed inspection station before they can be registered. Under Texas's 'Two Steps, One Sticker' system, you pass the inspection first and then renew your registration; the registration sticker is the only sticker on your windshield.",
            "Title transfer when you buy a car: the buyer has 30 days from the sale date to title the vehicle in their name at the county tax office. Bring the title signed over by the seller, Form 130-U (Application for Texas Title and/or Registration) signed by both buyer and seller, proof of insurance, and an ID. Late transfers carry a penalty that starts at $25 and grows by $25 for every additional 30 days, up to $250.",
            "Sales tax is 6.25% of the price. For a used car bought from a private seller, Texas charges tax on whichever is higher: the price you actually paid, or 80% of the vehicle's 'standard presumptive value' (a book value TxDMV publishes). That's why you can't dodge the tax by writing '$1' on the paperwork for your friend's $5,000 car. If you really paid less than the presumptive value, you can get a certified appraisal.",
            "If you sell a car: in Texas the license plates normally stay with the vehicle. Before handing over the keys, file a Vehicle Transfer Notification with TxDMV (online or Form VTR-346) within 30 days. That record shows you no longer own the car, so tolls, parking tickets, or crimes involving it after the sale aren't pinned on you. Take your registration receipt and toll tag with you, and never sign over a title without being paid in full.",
            "A buyer's checklist before money changes hands: compare the vehicle identification number (VIN) on the title with the one on the dashboard and door frame; make sure the seller's name matches the title; check that there's no lien listed, or that the lender has released it; and look up the car's history and any open safety recalls. A flood-damaged, salvage, or stolen car can look perfect in a parking lot."
          ],
          "keyPoints": [
            "Register every year — TxDMV.gov, by mail, or the county tax office; insurance required; base fee $50.75 plus county fees",
            "Annual safety inspections ended Jan 1, 2025 (HB 3297); a $7.50 replacement fee is paid with registration",
            "Emissions tests still required in 18 counties (Bexar joined Nov. 1, 2026) — pass first, then register ('Two Steps, One Sticker')",
            "Buyer must title the car within 30 days: signed title + Form 130-U + insurance; late penalty $25 rising to $250",
            "6.25% sales tax on the higher of price paid or 80% of standard presumptive value",
            "Seller: plates usually stay with the car; file a Vehicle Transfer Notification within 30 days"
          ],
          "quiz": [
            {
              "q": "How often is a TX vehicle registration renewed?",
              "options": [
                "Every 6 months",
                "Annually",
                "Every 2 years"
              ],
              "correct": 1,
              "why": "Texas registration is renewed every year, online, by mail, or at the county tax office, and you need proof of insurance to do it."
            },
            {
              "q": "After buying a used car, you must transfer the title within:",
              "options": [
                "7 days",
                "30 days",
                "90 days"
              ],
              "correct": 1,
              "why": "The buyer has 30 days. After that, the penalty starts at $25 and grows by $25 for each additional 30 days, up to $250."
            },
            {
              "q": "TX sales tax rate on a vehicle purchase:",
              "options": [
                "4%",
                "6.25%",
                "8.25%"
              ],
              "correct": 1,
              "why": "6.25%. On a private-party used car, it's charged on the higher of the price paid or 80% of the standard presumptive value, which blocks fake low-price sales."
            },
            {
              "q": "You live in Lubbock County. What happened to your car's annual inspection in 2025?",
              "options": [
                "Nothing — every car still needs a yearly safety inspection",
                "The safety inspection ended; you pay a $7.50 replacement fee when you register",
                "You now need an emissions test instead",
                "Inspections moved to every two years"
              ],
              "correct": 1,
              "why": "HB 3297 ended the annual safety inspection for most non-commercial vehicles on January 1, 2025, replacing it with a $7.50 fee at registration. Lubbock isn't one of the 18 emissions counties, so no test is needed."
            },
            {
              "q": "You live in Harris County and your registration is due. What's the correct order?",
              "options": [
                "Renew the registration, then get an emissions test within a year",
                "Pass the emissions inspection first, then renew your registration",
                "Skip the test — inspections ended in 2025",
                "Get a safety inspection only"
              ],
              "correct": 1,
              "why": "Harris is one of the 18 emissions counties. Under 'Two Steps, One Sticker,' the car must pass its emissions test before the registration can be renewed."
            },
            {
              "q": "You sell your old car to a stranger. What protects you if the buyer racks up toll bills before titling it?",
              "options": [
                "Taking the license plates off and keeping them",
                "Filing a Vehicle Transfer Notification with TxDMV within 30 days",
                "Keeping a copy of the buyer's text messages",
                "Nothing — you're responsible until the buyer titles it"
              ],
              "correct": 1,
              "why": "The Vehicle Transfer Notification (online or Form VTR-346) records the sale date, so later tolls, tickets, or crimes aren't charged to you. In Texas, plates normally stay with the car."
            }
          ]
        },
        {
          "id": "8.3",
          "title": "Maintenance, warning lights, and trip planning",
          "minutes": 45,
          "type": "reading",
          "body": [
            "Think of basic car maintenance as the cheap insurance you actually control. Most of the breakdowns and a surprising number of crashes that strand teen drivers come from three boring things being ignored: tire pressure, fluid levels, and warning lights. None of them require a mechanic to monitor — they require you to look, on a schedule, before something fails at 70 mph.",
            "Start with tires, because they're the only part of a 3,000-pound car actually touching the road. Check the pressure about once a month and before any long trip, using a cheap gauge while the tires are cold (driving heats them and throws the reading off). Underinflated tires flex, overheat, lose grip, and are the leading cause of blowouts — the exact failure most likely to put a new driver into a guardrail.",
            "Here's the detail almost everyone gets wrong: the correct pressure is NOT the big number printed on the tire's sidewall. That sidewall number is the tire's maximum, not the recommendation. The right number lives on a sticker inside the driver's door jamb (or in the owner's manual), set by the people who built your specific car. Inflate to the door-jamb number, not the sidewall.",
            "Texas weather messes with this more than you'd think. Tire pressure drops about 1 PSI for every 10°F the temperature falls, so a cold January morning after a warm December can quietly leave all four tires low. That's why your tire-pressure warning light often pops on during the first real cold snap — the air didn't leak, it just contracted.",
            "Most cars built since 2008 have a Tire Pressure Monitoring System (TPMS), which is federally required and shows up as a little horseshoe-with-an-exclamation-point light. Treat it as a prompt, not the whole job — it usually only warns once a tire is already significantly low (around 25% under), so a monthly manual check still catches problems earlier than the light does.",
            "Move to fluids, and engine oil is the one that matters most. Oil is what keeps metal engine parts from grinding themselves to scrap, and running low or empty can destroy an engine fast. Check it about monthly: park level, engine off, wait a minute for the oil to settle, then pull the dipstick, wipe it, reinsert it fully, and pull it again to read the real level between the two marks.",
            "Beyond oil, learn where the other reservoirs live and roughly what 'normal' looks like: coolant (keeps the engine from overheating — never open a hot one), brake fluid, and windshield washer fluid. You don't need to be a mechanic; you need to recognize when one is low or the color looks wrong, because catching it early is the difference between a $20 top-up and a towed car.",
            "Now the dashboard, where color is the whole language. A SOLID amber light (check engine, ABS, traction) means 'something needs attention soon, drive gently and get it looked at' — it's a problem, not an emergency. You can usually finish your drive and book the shop, but don't ignore it for weeks.",
            "A FLASHING amber check-engine light is a different animal: it means active engine misfiring that can destroy your catalytic converter — an expensive part — in a short drive. Flashing amber means reduce speed, stop driving as soon as it's safe, and get it diagnosed before you drive it again. The flash is the car upgrading 'soon' to 'now.'",
            "A RED light is the one rule you can never bend: red means stop the car safely as soon as you possibly can. Red oil-pressure, temperature, and brake warnings signal that something is failing RIGHT NOW. A red oil-pressure light with the engine running can mean the engine is losing lubrication, and continuing to drive even 30 seconds can turn a sensor problem into a $4,000 seized engine. Amber asks; red demands.",
            "Your owner's manual is the most useful maintenance tool you own, and almost nobody reads it. It explains every warning light on your specific dashboard, lists the right oil type and tire pressure, and contains the maintenance schedule: what to replace or inspect, and at what mileage or time. Most manuals have two schedules, a normal one and a 'severe service' one. Severe service includes a lot of ordinary Texas driving: long stretches over 90°F, stop-and-go city traffic, many short trips, dusty roads, and towing. If that describes how the car is used, follow the severe schedule. If you can't find the paper manual, most automakers post it free on their websites.",
            "Maintenance comes in two kinds. Scheduled maintenance is planned in advance from the manual: oil and filter changes, tire rotations (often every 5,000 to 7,500 miles so the tires wear evenly), engine and cabin air filters, brake inspections, and fluid changes at set mileages. Unscheduled maintenance is a repair you didn't plan because something wore out or broke: a dead battery, a worn brake pad, a nail in a tire, a leaking hose. Keeping up with the first kind makes the second kind rarer and cheaper. Keep every receipt in a folder or a note on your phone; a complete record helps a mechanic find problems and raises the car's value when you sell it.",
            "Tires need more than air. Texas law requires at least 2/32 of an inch of tread, and you can check it with a penny: put it in the tread groove with Lincoln's head upside down and facing you. If you can see the top of his head, the tread is at or below 2/32 and the tire must be replaced. Most tires also have small raised wear bars across the grooves; when the tread is flush with them, the tire is worn out. Look for bulges, cuts, or cracks in the sidewall, and for uneven wear, which can mean bad alignment or wrong pressure. And check the spare, which goes flat in the trunk just like any other tire.",
            "Brakes usually warn you before they fail. A high-pitched squeal when you brake often comes from a small metal tab built into the pad to tell you it's getting thin. Grinding means the pad may be gone and metal is rubbing metal, which ruins rotors fast. Other signs: the car pulls to one side when braking, the pedal feels soft or sinks lower than usual, or the steering wheel or pedal vibrates. Any of these means a brake inspection now, not at the next oil change.",
            "Heat is hard on cars, and Texas has plenty of it. Batteries often last only three to five years here, and summer heat shortens that. Warning signs are a slow, labored crank when you start the car, dim lights at idle, and white or blue crust on the battery terminals. The sun also bakes wiper blades until they streak; replace them about once or twice a year and keep the washer reservoir full. Walk around the car every week or so to check that the headlights, taillights, brake lights, and turn signals all work. A friend can stand behind the car while you press the brake.",
            "Use your senses. A sweet, syrupy smell often means leaking coolant. A burning smell can mean oil dripping on a hot engine or brakes that are dragging. Puddles under the car tell a story by color: green, orange, or pink is usually coolant; red is often transmission or power-steering fluid; brown or black is usually engine oil. Clear water dripping near the front passenger side on a hot day is normal; it's condensation from the air conditioner. New noises, vibrations, or smells are the car asking for attention while the fix is still cheap.",
            "Finally, check for recalls. When a manufacturer or the National Highway Traffic Safety Administration (NHTSA) finds a safety defect, such as faulty airbags or a fuel leak, the manufacturer issues a recall and a dealer must fix the problem free. Enter your 17-character VIN at nhtsa.gov/recalls to see whether your car has an open recall. Do this when you buy any used car and about twice a year after that, because recall notices are mailed to the registered owner and may never reach you.",
            "Maintenance also matters before any long drive, which brings us to trip planning. Trip planning means deciding, before you leave, where you are going, how you will get there, when you will drive, and what you and the car need for the trip. Its purpose is to reduce risk. A driver with a plan makes fewer last-second lane changes, isn't rushed, isn't surprised by a closed road, and can concentrate on driving instead of navigating. For a short trip across town the plan takes one minute. For a long trip it deserves an evening.",
            "Start with the route. Look at the whole trip on a map before you leave, and pick a main route and a backup. Check DriveTexas.org, TxDOT's road-conditions site, for construction, maintenance work, closures, and flooding along the way. Work zones mean lane shifts, sudden stops, and lower speed limits, and fines double when workers are present, so plan extra time for them or a route around them. Notice toll roads too: many Texas toll roads have no cash booths and bill the vehicle's owner by mail or through a toll tag. Enter the destination in your navigation before the car moves. Remember that drivers under 18 may not use a phone at all while driving, not even for navigation, so let a passenger navigate or pull over and park to change the route.",
            "Next, choose when to drive. Avoid rush hour when you can, check the weather forecast, and drive in daylight when you have the choice, especially on unfamiliar roads. If thunderstorms or flooding are forecast, delay the trip; no destination is worth driving into a flooded road. If you are under 18, plan around the midnight-to-5 a.m. curfew. Then add a time cushion. Being late pushes drivers to speed, follow too closely, and take risks; leaving 15 minutes early removes the temptation.",
            "Plan for fatigue on long trips. Texas is big: Houston to El Paso is about 750 miles, more than a full day of driving. Get a full night's sleep before you leave, and follow the handbook's advice to stop at least every two hours or 100 miles and drive no more than eight hours in a day. Plan where you will stop, such as TxDOT safety rest areas, travel information centers, or towns with gas stations. Know the warning signs of drowsiness: yawning, heavy eyelids, drifting out of the lane, missing an exit, or not remembering the last few miles. If you notice them, pull off somewhere safe. A 15- to 20-minute nap helps; caffeine takes about 30 minutes to work and does not replace sleep. If another licensed driver is with you, take turns, as long as the switch keeps you within your license restrictions.",
            "Prepare the car the day before. Check the tire pressure cold, including the spare, and look at the tread. Check the oil and coolant, test all the lights, and make sure the wipers and washer fluid work. Fill the tank before you leave the city, and in remote areas such as West Texas, where gas stations can be 50 miles or more apart, refill whenever the tank drops to about a quarter. Pack a basic emergency kit: drinking water, a phone charger, a flashlight, a first aid kit, jumper cables, reflective triangles, a blanket, and some snacks. Make sure the registration and proof of insurance are in the car. Load luggage so it doesn't block your view, put heavy items low, and never carry more weight than the limit printed on the door-jamb sticker.",
            "Last, share your plan. Tell a parent or friend your route, when you're leaving, and when you expect to arrive, and check in when you stop or arrive. If your plans change or you break down, someone knows where to start looking. A good trip plan makes the drive calmer and safer for everyone in the car."
          ],
          "keyPoints": [
            "Check tire pressure monthly with a gauge while tires are COLD",
            "Correct PSI is on the door-jamb sticker, NOT the tire sidewall (sidewall = max)",
            "Cold drops pressure ~1 PSI per 10°F; TPMS (2008+) only warns when already ~25% low",
            "Check engine oil monthly: level car, engine off, wipe-reinsert-reread the dipstick",
            "Dashboard color: solid amber = caution, flashing amber = stop soon, RED = stop NOW",
            "A red oil-pressure light + 30 seconds of driving can mean a $4,000 engine",
            "Owner's manual: warning lights, fluids, and the maintenance schedule; Texas heat and city traffic often call for the 'severe service' schedule",
            "Scheduled maintenance is planned (oil, rotations, filters); unscheduled maintenance is a repair after something wears out or breaks",
            "Tread must be at least 2/32 inch — penny test: if you see the top of Lincoln's head, replace the tire",
            "Squealing, grinding, pulling, or a soft pedal = brake inspection now; check open recalls with your VIN at nhtsa.gov/recalls",
            "Trip planning: route plus backup, DriveTexas.org for work zones and closures, weather, time cushion, navigation set before moving",
            "Long trips: stop every 2 hours or 100 miles, max 8 hours a day; prep the car, pack an emergency kit, share your route and arrival time"
          ],
          "quiz": [
            {
              "q": "Where is the correct tire pressure for your car listed?",
              "options": [
                "The big number on the tire sidewall",
                "The sticker on the driver's door jamb",
                "It's whatever feels right"
              ],
              "correct": 1,
              "why": "The door-jamb sticker is the manufacturer's recommendation; the sidewall number is the tire's MAX."
            },
            {
              "q": "You should check tire pressure with the tires:",
              "options": [
                "Hot, right after a long drive",
                "Cold, before driving (or after sitting a while)",
                "It doesn't matter"
              ],
              "correct": 1,
              "why": "Driving heats tires and inflates the reading; cold readings are accurate."
            },
            {
              "q": "Tire pressure changes with temperature by about:",
              "options": [
                "1 PSI per 10°F",
                "1 PSI per 50°F",
                "It doesn't change with temperature"
              ],
              "correct": 0,
              "why": "Roughly 1 PSI per 10°F drop — which is why TPMS lights pop on during cold snaps."
            },
            {
              "q": "The TPMS warning light typically turns on:",
              "options": [
                "The instant a tire loses any air",
                "Only once a tire is already significantly low (~25% under)",
                "Only if a tire is completely flat"
              ],
              "correct": 1,
              "why": "TPMS warns late, around 25% under, so a monthly manual check still catches problems sooner."
            },
            {
              "q": "The correct way to read the engine oil dipstick is:",
              "options": [
                "Pull it once and read immediately",
                "Engine off and level, then wipe, reinsert fully, and pull again to read",
                "Read it with the engine running"
              ],
              "correct": 1,
              "why": "Wiping and rechecking gives an accurate level; the engine should be off and the car level."
            },
            {
              "q": "A SOLID amber dashboard light generally means:",
              "options": [
                "Stop the car immediately",
                "A problem needs attention soon — drive gently and get it checked",
                "Everything is fine"
              ],
              "correct": 1,
              "why": "Solid amber is caution, not emergency: finish the drive carefully and book the shop."
            },
            {
              "q": "A FLASHING amber check-engine light means:",
              "options": [
                "Ignore it — flashing is less serious than solid",
                "Active misfire that can damage the engine — stop driving soon",
                "It's just a bulb test"
              ],
              "correct": 1,
              "why": "A flashing check-engine light signals active misfiring that can quickly damage the catalytic converter/engine."
            },
            {
              "q": "A RED oil-pressure warning light while driving means:",
              "options": [
                "Top up oil at the next station whenever",
                "Stop the car safely as soon as possible — driving on can destroy the engine",
                "Drive faster to get home before it fails"
              ],
              "correct": 1,
              "why": "Red = stop NOW; continuing even ~30 seconds can seize the engine into a ~$4,000 repair."
            },
            {
              "q": "You put a penny upside down in a tire's tread groove and can see the top of Lincoln's head. What does that tell you?",
              "options": [
                "The tire is over-inflated",
                "The tread is fine for another year",
                "The tire needs rotating, nothing more",
                "The tread is at or below 2/32 inch and the tire must be replaced"
              ],
              "correct": 3,
              "why": "Texas requires at least 2/32 inch of tread. Seeing the top of Lincoln's head means the tread is at or below that limit."
            },
            {
              "q": "Which is an example of UNSCHEDULED maintenance?",
              "options": [
                "An oil change at the mileage in the owner's manual",
                "Replacing a battery that died on a cold morning",
                "A tire rotation every 6,000 miles",
                "Replacing the cabin air filter on schedule"
              ],
              "correct": 1,
              "why": "Scheduled maintenance is planned from the manual. Unscheduled maintenance is a repair after something wears out or fails, like a dead battery."
            },
            {
              "q": "Your brakes have started to make a grinding noise. What should you do?",
              "options": [
                "Get the brakes inspected right away — the pads may be worn down to metal",
                "Wait for the next scheduled oil change",
                "Turn up the radio; brake noise is normal",
                "Brake harder so the noise goes away"
              ],
              "correct": 0,
              "why": "Squealing is an early warning; grinding often means metal on metal. Worn brakes lengthen stopping distance and ruin rotors quickly."
            },
            {
              "q": "Where can you check whether your car has an open safety recall?",
              "options": [
                "Only by waiting for a letter in the mail",
                "On the tire sidewall",
                "By entering the VIN at nhtsa.gov/recalls",
                "At the county tax office"
              ],
              "correct": 2,
              "why": "NHTSA's recall lookup shows any open recall for your VIN. Recall repairs are free at a dealer."
            },
            {
              "q": "According to the driver handbook, on a long trip you should stop at least every:",
              "options": [
                "30 minutes or 25 miles",
                "Two hours or 100 miles",
                "Five hours or 300 miles",
                "Time you need gas, and no other time"
              ],
              "correct": 1,
              "why": "Stop at least every two hours or 100 miles and drive no more than eight hours a day. Regular breaks fight fatigue and highway hypnosis."
            },
            {
              "q": "Before a road trip, which website shows TxDOT's information on construction, closures, and flooding on Texas highways?",
              "options": [
                "TxDMV.gov",
                "DriveTexas.org",
                "nhtsa.gov/recalls",
                "TexasSure"
              ],
              "correct": 1,
              "why": "DriveTexas.org is TxDOT's road-conditions site. Checking it lets you plan around work zones and closures before you leave."
            },
            {
              "q": "You're 17 and driving to a cousin's house in another city. Who should handle navigation changes during the drive?",
              "options": [
                "You, using voice commands",
                "You, but only at red lights",
                "A passenger, or you after pulling over and parking",
                "Nobody — just guess the way"
              ],
              "correct": 2,
              "why": "Drivers under 18 may not use a wireless device while driving, hands-free included. Set navigation before you move; after that a passenger navigates or you park first."
            },
            {
              "q": "On a drive across West Texas, when should you refill the gas tank?",
              "options": [
                "When the low-fuel light comes on",
                "Only when it's completely empty",
                "Whenever it drops to about a quarter tank, since stations can be far apart",
                "Once a day, no matter the level"
              ],
              "correct": 2,
              "why": "Gas stations can be 50 miles or more apart in remote areas. Refilling at about a quarter tank keeps you from running out between towns."
            }
          ],
          "worked": {
            "setup": "It's a 28°F morning in Lubbock — way colder than the warm week before. You start the car and the tire-pressure (TPMS) light is glowing. The tires look fine and the car drives normally. What's actually going on, and what do you do?",
            "walkthrough": "Run the physics first. Pressure drops about 1 PSI per 10°F, so a sharp overnight cold snap can pull every tire down several PSI at once — the air didn't leak, it contracted. That's the most likely reason all four tripped the TPMS light on the same cold morning. The move: drive gently to a gas station, check each tire with a gauge while they're still cold, and inflate to the number on your DRIVER'S DOOR JAMB sticker (not the bigger 'max' number on the sidewall). After they warm up the reading will rise a bit, which is normal — set them cold to the door-jamb spec. If the light comes back on within a day or two after you've set them correctly, THEN you likely have a real slow leak or a nail, and that's a shop visit. Don't ignore the light just because the car feels fine; underinflated tires are the top cause of blowouts."
          },
          "miniScenario": {
            "prompt": "You're 20 minutes into a drive when a RED oil-pressure light suddenly comes on. The engine sounds normal and you're only 5 minutes from home. What do you do?",
            "options": [
              "Keep going — it's only 5 more minutes and the engine sounds fine.",
              "Pull over safely as soon as you can, shut the engine off, and check the oil / call for help.",
              "Speed up to get home faster before anything can go wrong."
            ],
            "correct": 1,
            "feedback": {
              "0": {
                "good": false,
                "body": "Red means NOW, not 'in five minutes.' A red oil-pressure light can mean the engine is losing lubrication, and metal parts can seize in well under a minute of driving. 'It sounds fine' is what people say right before a $4,000 engine. Five more minutes is plenty of time to destroy it."
              },
              "1": {
                "good": true,
                "body": "Exactly right. Red = stop safely ASAP. Getting off the road and shutting the engine off protects it from seizing. Then check the oil level if you can, and if it's low or you're unsure, call for help rather than driving it. A tow is cheap; a replacement engine is not."
              },
              "2": {
                "good": false,
                "body": "The worst possible choice. More RPM with low oil pressure means faster metal-on-metal wear — you'd be accelerating the exact damage the light is warning about. Red lights are not a race-home signal."
              }
            }
          }
        },
        {
          "id": "8.4",
          "title": "Buying a used car — title, lemon law, and the traps",
          "minutes": 15,
          "type": "reading",
          "body": [
            "Texas Transportation Code §501.145 gives you 30 days from the date of sale to transfer the title into your name. Miss that window and you start accruing a $25 penalty plus another $25 every month, capped at $250. More importantly, until you transfer it, the state's records still show the seller as the owner, you can't register the car in your name, and tolls and tickets can end up in a dispute between you. Always do the transfer at the county tax office — not \"I'll mail it in later.\" Bring the signed title, Form 130-U (Application for Texas Title and/or Registration) signed by you and the seller, a bill of sale, proof of insurance in your name, and the odometer disclosure (federally required for any car under 20 years old). The odometer disclosure isn't a formality: rolling back an odometer is a federal felony under 49 USC §32703, and the buyer's remedy includes triple damages.",
            "Before you sign anything, do three checks. First, run the VIN — the 17-character number on the dash and door jamb — through the National Motor Vehicle Title Information System (vehiclehistory.gov) or CarFax/AutoCheck. You're looking for salvage titles, flood titles, odometer rollback flags, and undisclosed wrecks. Second, get an independent mechanic to inspect the car before purchase — $100–$150 at any shop, and it pays for itself the first time it catches a $4,000 transmission issue. Third, check the seller. A private seller has to hand you a signed title in their name. If the title is in someone else's name (\"my cousin owns it but I'm selling it for him\"), walk away — passing along a title that was never put in the seller's name is called title jumping, it's a classic sign of a 'curbstoner' (an unlicensed dealer posing as a private seller), and you'll likely end up with a car you can't register.",
            "The TX Lemon Law (Texas Occupations Code Chapter 2301) covers NEW vehicles, not used ones, and only for defects that substantially impair use, value, or safety. The thresholds: four repair attempts for the same defect in the first 24 months/24,000 miles, OR two attempts for a serious safety defect, OR 30 days out of service for repair. For used cars, you have weaker protection — Texas does not impose an implied warranty of merchantability on most private used-car sales, and dealers are allowed to sell \"as-is\" if they post the federal Buyers Guide window sticker. \"Buy here, pay here\" lots are where teens get crushed: interest rates of 20–29% APR, GPS kill switches that disable the car if you're a day late, and arbitration clauses that strip your right to sue. Read the contract. If it has the words \"GPS disabling device,\" that's a \"no.\" If you can't get financing through a credit union or a bank, the car isn't the right car for you yet — not because dealers say it isn't, because the math says it isn't.",
            "Here's that math. Borrow $12,000 for 60 months at 7% APR from a credit union and your payment is about $238 a month; you repay about $14,257 in total, so the loan costs about $2,257. Borrow the same $12,000 for 60 months at 24% APR at a buy-here-pay-here lot and the payment jumps to about $345 a month, and you repay about $20,713 — roughly $8,700 in interest, more than two-thirds of the car's price. Before you sign, look at the total of payments on the contract, not just the monthly number, and remember insurance, registration, fuel, and maintenance come on top."
          ],
          "keyPoints": [
            "Title transfer within 30 days of purchase (TX Transp. Code §501.145) — fines and liability stack if you miss it",
            "Run the VIN, get a pre-purchase inspection, and verify the title is in the seller's name",
            "Odometer rollback = federal felony (49 USC §32703) + triple damages to buyer",
            "TX Lemon Law (Occ. Code Ch. 2301) is NEW cars only — 4 repair attempts, 2 for safety, or 30 days out of service",
            "Avoid buy-here-pay-here: 20–29% APR, GPS kill switches, no real recourse"
          ],
          "quiz": [
            {
              "q": "You buy a used 2019 Civic from a private seller on March 1. Under TX Transp. Code §501.145, you must transfer the title into your name by:",
              "options": [
                "March 8 (7 days).",
                "March 31 (30 days).",
                "May 30 (90 days).",
                "Whenever you renew the registration."
              ],
              "correct": 1,
              "why": "TX gives you 30 days from the date of sale to transfer title. Miss it and a $25/month penalty stacks, plus the seller stays liable on the old title for tickets and tolls until you complete the transfer."
            },
            {
              "q": "A dealer offers you a 2017 truck with the federal Buyers Guide sticker marked \"AS IS — NO WARRANTY.\" Two weeks later the transmission fails. The TX Lemon Law:",
              "options": [
                "Covers you fully — the truck is defective.",
                "Covers you because the dealer should have caught it.",
                "Does not apply — the Lemon Law (Tex. Occ. Code Ch. 2301) covers NEW vehicles only, and an \"as-is\" sale waives most implied warranties.",
                "Requires the dealer to give you a refund within 30 days regardless."
              ],
              "correct": 2,
              "why": "TX Occ. Code Ch. 2301 is a new-vehicle statute. For used cars sold \"as-is\" with the federal Buyers Guide posted, the dealer has disclaimed implied warranties. This is exactly why pre-purchase mechanic inspections matter — once you sign, the recourse is limited."
            },
            {
              "q": "Which of these is the strongest red flag in a private used-car sale?",
              "options": [
                "The car is older than 10 years.",
                "The seller wants payment in cash.",
                "The title is in someone else's name and the seller says they're \"selling it for a friend.\"",
                "The car has aftermarket wheels."
              ],
              "correct": 2,
              "why": "A title in someone else's name points to title jumping or a curbstoner, and you'll likely be unable to register the car. The other items can be normal in a private sale; a mismatched title cannot."
            },
            {
              "q": "You borrow $12,000 for 60 months. About how much more do you repay in total at 24% APR than at 7% APR?",
              "options": [
                "About $500",
                "About $1,500",
                "About $6,500",
                "No difference — the monthly payment is what matters"
              ],
              "correct": 2,
              "why": "At 7% you repay about $14,257; at 24% about $20,713 — roughly $6,500 more for the same car. Always compare the total of payments, not just the monthly amount."
            },
            {
              "q": "Which form do the buyer and seller sign to apply for a Texas title in the buyer's name?",
              "options": [
                "Form 130-U, Application for Texas Title and/or Registration",
                "Form DL-14A",
                "Form VTR-216",
                "Form DE-964"
              ],
              "correct": 0,
              "why": "Form 130-U is the title application. You bring it, the signed title, and proof of insurance to the county tax office within 30 days of the sale."
            },
            {
              "q": "Before buying a used car, the best way to check for a salvage title, flood damage, or odometer rollback is to:",
              "options": [
                "Trust the seller's description",
                "Run the VIN through a vehicle history service and have an independent mechanic inspect the car",
                "Check that the paint is shiny",
                "Ask for the car's original window sticker"
              ],
              "correct": 1,
              "why": "A VIN check (for example through the National Motor Vehicle Title Information System) reveals branded titles and odometer problems, and an independent inspection catches mechanical issues the seller may not mention."
            }
          ]
        },
        {
          "id": "8.5",
          "title": "Module 8 checkpoint",
          "minutes": 30,
          "type": "checkpoint",
          "exam": [
            {
              "q": "TX minimum liability insurance:",
              "options": [
                "25/50/15",
                "30/60/25",
                "100/300/100"
              ],
              "correct": 1
            },
            {
              "q": "Liability covers:",
              "options": [
                "Your car",
                "Others you damage",
                "Both"
              ],
              "correct": 1
            },
            {
              "q": "UM/UIM is for:",
              "options": [
                "When you're uninsured",
                "When the other driver is",
                "Theft"
              ],
              "correct": 1
            },
            {
              "q": "Vehicle registration is renewed:",
              "options": [
                "Every 6 months",
                "Annually",
                "Every 2 years"
              ],
              "correct": 1
            },
            {
              "q": "Title transfer deadline after sale:",
              "options": [
                "7 days",
                "30 days",
                "90 days"
              ],
              "correct": 1
            },
            {
              "q": "Correct tire PSI is on:",
              "options": [
                "The tire sidewall",
                "The door jamb",
                "The owner's manual only"
              ],
              "correct": 1
            },
            {
              "q": "Red oil-pressure warning light:",
              "options": [
                "Drive to a shop",
                "Stop now",
                "Top up at next station"
              ],
              "correct": 1
            },
            {
              "q": "Tire pressure drops approximately:",
              "options": [
                "1 PSI / 10°F",
                "1 PSI / 30°F",
                "Doesn't change"
              ],
              "correct": 0
            }
          ]
        }
      ]
    },
    {
      "id": "M9",
      "num": 9,
      "title": "Texas-Specific Laws",
      "blurb": "TX laws every driver here has to know — Move Over, Lisa Torry Smith, anti-texting, GDL.",
      "chapters": [
        {
          "id": "9.1",
          "title": "TX traffic code highlights you'll be tested on",
          "minutes": 60,
          "type": "reading",
          "body": [
            "Most of traffic law is just one idea dressed up in a thousand outfits: be predictable. Every rule below exists so that the strangers around you can guess what you're about to do. When you signal, when you light your headlights, when you hold the speed everyone expects on that road, you're sending the other drivers a message they can act on. Break the pattern and people guess wrong, and wrong guesses at 60 mph are how crashes happen.",
            "Start with speed. Texas has default 'prima facie' limits that apply even when no sign is posted: 30 mph in an urban district (including residential streets), and 70 mph on numbered highways outside urban districts — rural interstates and farm-to-market roads included (§545.352). Many rural interstates are posted higher after a state study, and the highest posted limit anywhere in Texas is 85 mph. A posted sign always overrides the default — if the sign says 45, the limit is 45 no matter what the road looks like. And a missing sign never means 'no limit'; it means the statutory default kicks in.",
            "Here's the part new drivers underestimate: speed isn't only about the ticket. Going roughly 10+ over the posted limit is where many Texas prosecutors start treating it as reckless rather than a simple infraction, especially in a school or construction zone. But the real cost is physics — your stopping distance grows with the square of your speed, so going from 30 to 40 doesn't add a third more stopping distance, it nearly doubles it. The number on the sign is a safety ceiling, not a target.",
            "Headlights are a visibility rule, and the law is specific. In Texas you must run your headlights from 30 minutes after sunset until 30 minutes before sunrise. That twilight buffer matters — the half hour after the sun drops is when your eyes are adjusting and you're hardest to see. So 'it's not dark yet' is not a defense; the clock, not the brightness, decides.",
            "The headlight rule has a second trigger that has nothing to do with time of day: any time visibility drops below 1,000 feet, lights are required. That covers heavy rain, fog, dust storms, and smoke. Rain by itself doesn't automatically demand headlights, but rain heavy enough to cut your sight line does — and turning them on also makes YOU visible, which is the bigger point. Daytime running lights are not the same as headlights, and they don't light up your taillights.",
            "Turn signals are the cheapest safety device in the car, and Texas requires them for every turn and every lane change — no exceptions for 'I'm only moving over one lane.' The signal must come on at least 100 feet before the maneuver on a residential street, and you need more lead time at highway speed because cars are covering ground faster. Signaling as you're already turning is almost useless; the whole point is to warn people BEFORE you move.",
            "Seat belts in Texas are not an 'adults' choice, kids buckle up' rule — they're required for every occupant, in every seat, front and back. If anyone under 17 in your car is unbelted, YOU the driver get the ticket, even if they're in the back seat. Passengers 17 and over are legally responsible for themselves, but you're the one who has to insist, because in a crash an unbelted back-seat passenger becomes a projectile that can kill the people up front.",
            "Right-of-way rules are really just tie-breakers for who goes first so two cars don't try to occupy the same space. At a four-way stop, first to arrive goes first; if you arrive together, the car on the right has it. You yield when entering a road, when turning left across traffic, and to any vehicle already in the intersection. 'I had the right of way' is never a thing you get to say after a crash — right-of-way is something you give, not something you take.",
            "Following distance ties all of this together. The Texas Driver Handbook (DL-7) recommends at least 2 seconds at 30 mph or less and at least 4 seconds above 30 mph in good conditions — and 4 seconds is the best practice for a new driver. Pick a fixed point ahead, and when the car in front passes it, you should be able to count 'one-one-thousand, two-one-thousand, three-one-thousand, four-one-thousand' before you reach the same point. Add more time in rain, and much more on ice. Tailgating erases every other margin you've built; it's the single habit that turns a small mistake ahead of you into your crash.",
            "Put it together and the through-line is obvious: the code isn't a list of arbitrary 'gotchas,' it's a shared script. Hold the expected speed, light up when you're supposed to, announce every move 100 feet early, keep everyone belted, give right-of-way instead of grabbing it, and leave three seconds of air. Do those six things and you're predictable — and predictable drivers almost never surprise anyone into a crash."
          ],
          "keyPoints": [
            "Default speeds: 30 urban/residential, 70 numbered rural highways incl. interstates and FM roads; posted signs (up to 85) always win",
            "Headlights: 30 min after sunset to 30 min before sunrise, OR visibility under 1,000 ft",
            "Signal every turn AND lane change, at least 100 ft ahead (more on highways)",
            "Seat belts: ALL occupants, all seats — driver ticketed for any unbelted passenger under 17",
            "Right-of-way is given, not taken; four-way stop = first there goes, ties go to the right",
            "Following distance (DL-7): at least 2 seconds at 30 mph or less, 4 seconds above 30 mph; more in rain"
          ],
          "quiz": [
            {
              "q": "Default residential speed limit in TX when no sign is posted:",
              "options": [
                "25 mph",
                "30 mph",
                "35 mph",
                "40 mph"
              ],
              "correct": 1,
              "why": "30 mph is the statutory default for a residential street unless a posted sign says otherwise. A missing sign means the default applies — not 'no limit.'"
            },
            {
              "q": "When are headlights required in Texas?",
              "options": [
                "Only after it's fully dark",
                "From 30 min after sunset to 30 min before sunrise, OR whenever visibility is under 1,000 ft",
                "Only on highways",
                "Only when it's raining"
              ],
              "correct": 1,
              "why": "Two triggers: the time-of-day window (30 min after sunset to 30 min before sunrise) OR low visibility under 1,000 ft. Either one requires lights."
            },
            {
              "q": "A turn signal must be activated at least how far before the maneuver on a residential street?",
              "options": [
                "10 feet",
                "100 feet",
                "5 feet",
                "Only at the moment you turn"
              ],
              "correct": 1,
              "why": "100 feet minimum on a residential street, and more at highway speed since you cover ground faster. The point is to warn people BEFORE you move."
            },
            {
              "q": "Your 15-year-old sibling rides unbelted in your back seat and you get pulled over. Who gets the seat-belt citation?",
              "options": [
                "Your sibling, since it's their seat belt",
                "You, the driver — you're responsible for any passenger under 17",
                "Nobody, back-seat belts are optional",
                "Both of you equally"
              ],
              "correct": 1,
              "why": "Texas requires belts for all occupants in all seats. The driver is cited for any unbelted passenger under 17, regardless of which seat they're in."
            },
            {
              "q": "You and another car reach a four-way stop at the exact same time. Who has the right-of-way?",
              "options": [
                "The faster car",
                "The car on the right",
                "Whoever is going straight",
                "The larger vehicle"
              ],
              "correct": 1,
              "why": "First to arrive goes first; on a simultaneous arrival, the vehicle on the right has the right-of-way. Right-of-way is given, not grabbed."
            },
            {
              "q": "On the highway, the handbook's 4-second following interval should be adjusted to roughly how much in heavy rain?",
              "options": [
                "Stay at four seconds",
                "Cut it to two seconds",
                "Increase it — about six seconds or more",
                "Tailgate to see better"
              ],
              "correct": 2,
              "why": "Wet pavement cuts traction and lengthens stopping distance, so add time to the 4-second baseline — about six seconds or more, and more again on ice. Following distance is the margin that absorbs a mistake ahead of you."
            },
            {
              "q": "Going roughly 10+ mph over the posted limit in Texas is significant mainly because:",
              "options": [
                "It's always a felony",
                "Many prosecutors treat it as reckless, and your stopping distance grows with the square of speed",
                "It has no real consequence",
                "It only matters on toll roads"
              ],
              "correct": 1,
              "why": "Beyond the heavier citation risk, stopping distance increases with the square of speed — the physics, not just the ticket, is the real danger."
            },
            {
              "q": "Daytime running lights (DRLs) satisfy the Texas headlight requirement at night because:",
              "options": [
                "They're just as bright as headlights",
                "They don't — DRLs usually don't light your taillights, so they don't meet the requirement",
                "They turn on the high beams",
                "They're only for highways"
              ],
              "correct": 1,
              "why": "DRLs generally don't activate your taillights and aren't a substitute for headlights when the time-of-day or low-visibility trigger applies. Turn the actual headlights on."
            }
          ],
          "worked": {
            "setup": "It's 7:50 p.m. in late October in San Antonio. The sun set at 7:25, so you're 25 minutes past sunset — still some glow in the sky. You're driving your 16-year-old cousin home on a 30-mph residential street and you need to make a left into their driveway. Your cousin is in the back seat, unbelted, scrolling their phone.",
            "walkthrough": "Three separate rules are live in this one trip. Headlights: you're 25 minutes after sunset, so you're inside the 'not yet required' window for another 5 minutes — but the smart move is lights ON now, because dusk is exactly when you're hardest to see and the rule flips the moment you hit 30 minutes anyway. Seat belt: your cousin is under 17 and unbelted, so if you're stopped, YOU get the citation, not them — you tell them to buckle before you roll. Turn signal: you flip the left blinker on at least 100 feet before the driveway, not as you start cutting the wheel, so the car behind you knows to back off. None of these is hard; the failure mode is just forgetting that all three apply at once on an ordinary two-minute drive."
          },
          "miniScenario": {
            "prompt": "You pull up to a four-way stop at the exact same moment as a pickup directly to your right. You both stopped at the same time. Who goes first?",
            "options": [
              "You do — you're going straight and they look like they're turning.",
              "The pickup on your right goes first.",
              "Whoever revs and rolls forward first; it's a free-for-all."
            ],
            "correct": 1,
            "feedback": {
              "0": {
                "good": false,
                "body": "Going straight doesn't earn you priority over a simultaneous arrival. When two cars reach a four-way stop at the same time, the tie-breaker is the car on the RIGHT — which here is the pickup, not you."
              },
              "1": {
                "good": true,
                "body": "Exactly. First to arrive goes first; on a true tie, the vehicle on the right has the right-of-way. You yield, the pickup clears, then you go. Right-of-way is something you give."
              },
              "2": {
                "good": false,
                "body": "Treating it as a 'whoever's bravest' contest is how two cars try to occupy the same square of pavement. The rule exists precisely so nobody has to guess — tie goes to the right."
              }
            }
          }
        },
        {
          "id": "9.2",
          "title": "Anti-texting, Move Over, Lisa Torry Smith Act",
          "minutes": 50,
          "type": "reading",
          "body": [
            "Three Texas laws exist because somebody died or got maimed, and the legislature decided the old rules weren't enough. Anti-texting, Move Over, and the Lisa Torry Smith Act are not random bureaucracy — each one is a fence built at the edge of a specific cliff people kept driving off. Learn them as stories, not statute numbers, and they'll stick.",
            "The anti-texting law, Transportation Code §545.4251, took effect statewide in 2017 and bans writing, sending, or reading an electronic message while driving. First offense runs $25 to $99; a repeat is $100 to $200. The myth is that 'I was only reading it, not typing' gets you off — it doesn't, because reading is named in the statute. If texting causes a crash that kills or seriously injures someone, it becomes a Class A misdemeanor with up to a year in jail and a $4,000 fine. Be precise about one detail: the statewide ban applies while you're operating the vehicle 'unless the vehicle is stopped' (§545.4251(b)), and it has defenses for hands-free use, navigation, music, and emergencies. That stopped-vehicle exception does NOT help a driver under 18: Transportation Code §545.424 bans any wireless device use by drivers under 18, hands-free included, with no exception for being stopped in traffic. Some Texas cities also have stricter hands-free ordinances.",
            "Why the law is so blunt about it: sending or reading a text takes your eyes off the road for about five seconds. At 55 mph, five seconds is the length of a football field traveled essentially blind. You are not 'multitasking' — your brain is time-slicing, and the slices it spends on the phone are slices where you are an unguided missile. The law is just trying to claw those five seconds back.",
            "The Move Over / Slow Down law, §545.157, protects the people standing on the shoulder who can't protect themselves. It covers stopped emergency vehicles with lights on (police, fire, EMS), tow trucks, TxDOT and highway maintenance or construction vehicles, utility service vehicles, garbage and recycling trucks, toll-road vehicles, and — since September 1, 2025 — animal control vehicles removing an animal from the road and local parking-enforcement vehicles, all using flashing lights. On approaching one, you have two legal choices: move out of the lane closest to it if there are two or more lanes in your direction, or slow to 20 mph below the posted limit (or to 5 mph if the limit is under 25). A stranded car with only its hazards on isn't covered by the statute, but moving over for it is still the safe thing to do.",
            "The penalties on Move Over climb fast because the harm is so predictable. A first offense is a fine of $500 to $1,250. A second offense within five years is $1,000 to $2,000, and the court may suspend your license for up to six months. If you cause bodily injury, it becomes a Class A misdemeanor — up to a year in jail and a $4,000 fine — and a repeat injury offense is a state jail felony (§545.157(c)). Roadside workers and troopers get killed every year by drivers who 'didn't see' a wall of flashing lights — the law assumes you can see them and punishes you for not acting on it.",
            "The Lisa Torry Smith Act (SB 1055, effective September 1, 2021, now Transportation Code §545.428) is named for a mother killed in a crosswalk while walking her son to school. Before this law, a driver who hit a pedestrian and 'only' failed to yield often faced little more than a traffic ticket. The Act changed that: a driver who, with criminal negligence, operates a vehicle in a crosswalk and injures a pedestrian or a person on a bicycle or scooter commits a Class A misdemeanor, and if the injury is serious bodily injury, a state jail felony carrying up to two years.",
            "The detail that trips drivers up: the duty to stop applies to UNMARKED crosswalks too, not just the painted ones with a sign. At basically any intersection, an invisible crosswalk extends across the road along the line of the sidewalks, and a pedestrian in it has the right-of-way. You don't get to argue 'there were no white lines' — the legal crosswalk is there whether or not anyone painted it.",
            "Here's how to actually drive these three laws instead of just memorizing them. Phone: it lives in a cupholder or your pocket, not your hand, the entire time the car is in drive — set navigation before you roll. Flashing lights ahead on the shoulder: lift off, signal, move over a lane; if you genuinely can't, drop 20 under and creep past. Intersections: treat every corner as if a crosswalk is painted there, because legally one is, and scan the sidewalks before you turn.",
            "Notice the common thread — all three laws are about people who are more fragile than you in your two-ton steel box. The texter endangers everyone because their attention is gone. The Move Over violator endangers a worker standing exposed on the asphalt. The crosswalk violator endangers a pedestrian with nothing but skin between them and your bumper. Texas wrote bigger penalties precisely where the power imbalance is greatest.",
            "If you remember nothing else: these are the three laws most likely to turn an 'oops' into a criminal record before you're old enough to vote. A blown stop sign is a ticket. A text that ends in a pedestrian's injury, a failure to slow that hits a tow operator, a failure to yield in a crosswalk — those are the ones with the word 'felony' attached. The stakes aren't symmetric, so your caution shouldn't be either."
          ],
          "keyPoints": [
            "Anti-texting (§545.4251): no writing, sending, OR reading; $25–$99 first offense; under-18 provisional = no device at all",
            "Texting takes eyes off the road ~5 sec — a football field blind at highway speed",
            "Move Over (§545.157): covered vehicle with flashing lights = vacate the closest lane OR slow to 20 under the limit (5 mph if the limit is under 25)",
            "Move Over penalties: $500–$1,250 first; $1,000–$2,000 repeat within 5 years; Class A misdemeanor if someone is injured",
            "Lisa Torry Smith Act (SB 1055, §545.428): injuring a pedestrian in a crosswalk is a crime — including UNMARKED crosswalks at intersections",
            "Lisa Torry Smith Act: causing injury can be a misdemeanor or state-jail felony (up to 2 years)"
          ],
          "quiz": [
            {
              "q": "TX anti-texting law (§545.4251) fine for a first offense:",
              "options": [
                "$10–$25",
                "$25–$99",
                "$200–$500",
                "$500–$1,000"
              ],
              "correct": 1,
              "why": "$25–$99 for a first offense, $100–$200 for a repeat. The statute bans writing, sending, AND reading."
            },
            {
              "q": "Under §545.4251, the claim 'I was only reading the text, not typing' is:",
              "options": [
                "A valid defense — reading is legal",
                "Not a defense — reading a message is named in the statute",
                "Only a defense for drivers over 18",
                "Only a defense in school zones"
              ],
              "correct": 1,
              "why": "§545.4251(b) bans using a handheld device to read, write, or send an electronic message while operating a vehicle, so reading is expressly covered."
            },
            {
              "q": "The Lisa Torry Smith Act (SB 1055, 2021) protects pedestrians in:",
              "options": [
                "Marked crosswalks only",
                "Any crosswalk, including UNMARKED ones at intersections",
                "Only when a pedestrian signal is displayed",
                "Only on residential streets"
              ],
              "correct": 1,
              "why": "The Act covers unmarked crosswalks at intersections — the legal crosswalk exists along the sidewalk lines whether or not it's painted."
            },
            {
              "q": "TX Move Over law (§545.157) first-offense fine with no injury:",
              "options": [
                "$500 to $1,250",
                "Up to $200",
                "Up to $50",
                "No fine, just a warning"
              ],
              "correct": 0,
              "why": "§545.157(c): $500 to $1,250 for a first offense; $1,000 to $2,000 for a repeat within five years; and a Class A misdemeanor if someone is injured."
            },
            {
              "q": "Under the Move Over law, if you cannot safely change lanes away from a flashing-light vehicle on the shoulder, you must:",
              "options": [
                "Maintain your speed and stay alert",
                "Slow to 20 mph below the posted limit",
                "Stop completely in your lane",
                "Speed up to clear the area faster"
              ],
              "correct": 1,
              "why": "The two legal options are move over a lane OR slow to 20 mph under the posted limit (5 mph if the limit is under 25)."
            },
            {
              "q": "Failing to yield to a pedestrian and causing serious bodily injury under the Lisa Torry Smith Act can be:",
              "options": [
                "Just a traffic ticket",
                "A state-jail felony carrying up to 2 years",
                "A parking violation",
                "Nothing, if the crosswalk was unmarked"
              ],
              "correct": 1,
              "why": "Under §545.428 (added by SB 1055), causing bodily injury in a crosswalk is a Class A misdemeanor, and serious bodily injury makes it a state jail felony of up to two years."
            },
            {
              "q": "Roughly how far does a car travel at 55 mph during the ~5 seconds it takes to read or send a text?",
              "options": [
                "About 10 feet",
                "About the length of a football field",
                "About one car length",
                "Distance doesn't change while texting"
              ],
              "correct": 1,
              "why": "About five seconds eyes-off at 55 mph covers roughly the length of a football field — essentially driving that distance blind."
            },
            {
              "q": "For a 17-year-old on a TX provisional license, the rule on phones while driving is:",
              "options": [
                "Hands-free is allowed",
                "No wireless device use at all, hands-free included",
                "Texting is fine if you're stopped at a light",
                "Only navigation is banned"
              ],
              "correct": 1,
              "why": "Provisional (under-18) drivers face a total ban on wireless device use while driving — stricter than the general anti-texting rule, and hands-free does not exempt them."
            }
          ],
          "worked": {
            "setup": "You're driving 60 mph on a Texas highway when you see flashing amber lights on the right shoulder about a quarter mile ahead — a tow truck is hooking up a stalled car, and a person in a vest is standing beside it. There's a car in the lane to your left, but it's a couple seconds back.",
            "walkthrough": "The Move Over law, §545.157, gives you exactly two legal moves and you must pick one before you reach that tow truck. Best option: signal left, check the mirror and blind spot, and move over a full lane so there's an empty lane of buffer between you and the worker in the vest — the car to your left is far enough back to let you in. If a faster lane to your left made merging unsafe, your fallback is to stay put and slow to 20 mph under the limit, so down to 40, and ease past. What you may NOT do is hold 60 in the right lane a few feet from a person standing on the asphalt. Even with no one hurt, that's a $500 to $1,250 fine. Clip them, and you're looking at a Class A misdemeanor — up to a year in jail and a $4,000 fine. The whole law is one decision made a quarter mile early."
          },
          "miniScenario": {
            "prompt": "You're 17, stopped at a red light, and a text from your group chat lights up your phone in the cupholder. The light is still red. What's the move?",
            "options": [
              "Read and reply now — the texting law exempts a stopped vehicle, so it doesn't apply.",
              "Leave it until you're parked: the under-18 device ban has no stopped-vehicle exception.",
              "Glance at it quickly while the light is red, then put it down before green."
            ],
            "correct": 1,
            "feedback": {
              "0": {
                "good": false,
                "body": "Half right, and that's the trap. The adult texting ban (§545.4251) does exempt a vehicle that is stopped, but at 17 you're covered by §545.424, which bans any wireless device use by drivers under 18 with no exception for being stopped in traffic. And the light can turn green mid-text."
              },
              "1": {
                "good": true,
                "body": "Right. Under 18, the phone stays untouched until the car is actually parked. Even after you turn 18 and the stopped-vehicle exception applies to you, a red light is a pause, not a break — the message can wait two minutes."
              },
              "2": {
                "good": false,
                "body": "A 'quick glance' is still using a wireless device, which §545.424 bans for every driver under 18. And the glance trains the reflex to reach for the phone while in the driver's seat, which is the dangerous part."
              }
            }
          }
        },
        {
          "id": "9.3",
          "title": "GDL (Graduated Driver License) restrictions",
          "minutes": 45,
          "type": "reading",
          "body": [
            "Texas doesn't hand a 16-year-old the same license as a 40-year-old, and the reason is simple: crash risk for new drivers is highest in the first months and drops sharply with experience. The Graduated Driver License (GDL) system, built into Transportation Code §521.204 and related sections, is a ramp — it lets you build skill in lower-risk conditions before unlocking the riskier ones. Think of it as the difference between training wheels and a racing bike: same machine, very different settings.",
            "Phase 1 is the learner license, available starting at age 15 after you complete the first six hours of classroom instruction (Module One) and pass the knowledge test. A learner license is supervised driving ONLY: a licensed driver who is at least 21 and has held a license for at least one year must be in the front passenger seat every single time the car moves. Not in the back, not following in another car, not 'available by phone' — in the front seat, awake, sober, and able to grab the wheel. You must hold the learner license for at least six months and be at least 16 before you can take the road test.",
            "That six-month minimum is not a formality you can buy your way out of — it's a deliberate floor designed to put you through a range of driving conditions: day and night, dry and wet, light and heavy traffic. In the Parent-Taught program you also complete 44 hours of in-car work during this phase: 7 hours of behind-the-wheel instruction, 7 hours of in-car observation, and 30 hours of supervised practice, at least 10 of them at night. And within 90 days before your road test you must complete Impact Texas Teen Drivers (ITTD), a free DPS program of about two hours. The clock and the hours both have to be satisfied; you can't shortcut either.",
            "Phase 2 is the provisional license, available at 16 after you've held the learner license six months and passed the road test. Now you can drive unsupervised — but restrictions still apply. Until you turn 18, there is a curfew, a passenger limit, and a ban on wireless devices (Transportation Code §545.424). Since HB 3483 took effect in 2013, the curfew and passenger limits no longer end after your first 12 months; they last as long as you are under 18. These rules are the heart of the system and the part most likely to be tested, so know them well.",
            "Provisional restriction one: a nighttime curfew. Until you turn 18, you may not drive between midnight and 5 a.m. unless it's for work, a school-related activity, or a medical emergency. This window exists because late-night driving combines fatigue, lower visibility, and a higher share of impaired drivers on the road — the deadliest hours for a new driver.",
            "Restriction two: no wireless devices. Not handheld, not hands-free, not 'just navigation' — nothing, except to call for help in an emergency. Under Transportation Code §545.424, this applies to every driver under 18, including learner license holders, because a new driver has no spare attention to give a screen. Restriction three, also until you turn 18: no more than one passenger under 21 who isn't a member of your immediate family. A car full of teenage friends is one of the most dangerous situations for a new driver, so the law caps it at one.",
            "The GDL rules sit on top of every other traffic law, which still fully applies — seat belts, speed limits, and the statewide texting ban included. Violating a provisional restriction is a traffic offense: it can bring a fine, it goes on your driving record, and it can raise what your family pays for insurance.",
            "Phase 3 is the unrestricted license. Notice how the timing works: whether you get your provisional license at 16 or at 17 and a half, the curfew, the passenger limit, and the phone ban all stay in place until your 18th birthday, because they apply to every driver under 18. Some older guides still say the curfew and passenger limits end after 12 months — that was the law before 2013, and it isn't anymore. The statewide texting ban never ends.",
            "Here's a practical way to think about the GDL: every restriction targets a known cause of crashes among new drivers — night driving, distraction, and peer passengers. Following the rules also matches what safety research recommends. Drivers who treat the restrictions as a minimum standard for their own habits, not as rules to work around, are the ones who reach 18 with a clean record and real experience behind the wheel.",
            "The practical payoff is concrete: violations cost more than a fine. They show up on your record and can raise your family's insurance. The cheapest route to a full license is the simple one — don't drive during the hours you're barred from, leave the phone alone, and keep the passenger count within the limit."
          ],
          "keyPoints": [
            "Phase 1 Learner license (15+): after Module One + knowledge test; adult 21+ licensed 1+ year in the FRONT seat; hold 6 months minimum",
            "Parent-Taught in-car work: 7 h instruction + 7 h observation + 30 h practice (10 at night); ITTD within 90 days before the road test",
            "Provisional (16+), until 18: no driving midnight–5 a.m. (work, school activity, or medical emergency exceptions) (§545.424)",
            "Until 18: no more than 1 passenger under 21 who isn't immediate family — not just the first 12 months (HB 3483, 2013)",
            "Under 18 (learner or provisional): NO wireless device use while driving, hands-free included (§545.424)",
            "Violations bring fines, go on your record, and can raise insurance costs"
          ],
          "quiz": [
            {
              "q": "On a TX learner permit, the supervising driver must be:",
              "options": [
                "Any licensed driver, in any seat",
                "A licensed driver at least 21, in the FRONT passenger seat",
                "A parent only",
                "At least 18, anywhere in the car"
              ],
              "correct": 1,
              "why": "The learner license requires a licensed driver 21 or older, who has held a license for at least one year, in the front passenger seat every time the car moves — awake, sober, and able to take the wheel."
            },
            {
              "q": "Minimum time you must hold a TX learner permit before moving to a provisional license:",
              "options": [
                "1 month",
                "3 months",
                "6 months",
                "12 months"
              ],
              "correct": 2,
              "why": "Six months minimum, by design — it forces you through a full range of driving conditions before you drive unsupervised."
            },
            {
              "q": "The TX provisional license curfew bans driving (with exceptions) between:",
              "options": [
                "10 p.m. and 6 a.m.",
                "11 p.m. and 5 a.m.",
                "Midnight and 5 a.m.",
                "1 a.m. and 6 a.m."
              ],
              "correct": 2,
              "why": "Midnight to 5 a.m. for every driver under 18, with exceptions for work, school-related activities, and medical emergencies — the deadliest hours for new drivers."
            },
            {
              "q": "Phone use on a TX provisional license is:",
              "options": [
                "Hands-free is allowed",
                "Navigation only is allowed",
                "No device use at all while driving — hands-free included",
                "Allowed if you're 17 or older"
              ],
              "correct": 2,
              "why": "Texas bans all wireless device use by drivers under 18, hands-free included, except in an emergency (Transp. Code §545.424). It's stricter than the general texting ban."
            },
            {
              "q": "Passenger limit on a TX provisional license:",
              "options": [
                "No limit",
                "No more than one passenger under 21 who isn't immediate family",
                "No passengers at all",
                "Up to three friends"
              ],
              "correct": 1,
              "why": "At most one non-family passenger under 21 until you turn 18 — peer passengers are one of the biggest crash-risk multipliers for new drivers."
            },
            {
              "q": "The curfew and passenger limits on a TX provisional license apply:",
              "options": [
                "Only for the first 30 days",
                "Until you turn 18, however long you've held the license",
                "Until you turn 21",
                "Only on school nights"
              ],
              "correct": 1,
              "why": "Transportation Code §545.424(a-1) applies the curfew and passenger limit to every driver under 18. The old 12-month limit was removed by HB 3483 in 2013. The wireless device ban also lasts until 18."
            }
          ],
          "worked": {
            "setup": "Maria got her provisional license the day she turned 16. It's now four months later, a Friday night. Her shift at the movie theater ends at 11:40 p.m., and two coworkers — both 17, neither family — ask her for a ride home. The drive would put her on the road until about 12:15 a.m.",
            "walkthrough": "Walk the restrictions one at a time. Curfew: she'd be driving past midnight, but the trip is a drive home from work, and work is a listed exception — driving home directly from a job is generally covered, so the curfew alone isn't the problem here. Passengers: she's under 18, and TWO non-family passengers under 21 is one too many — the limit is exactly one. That's a clear violation. Phone: if she so much as touches navigation, that's a third issue, since she's under 18. So the single ride home breaks the passenger rule. The consequence is a citation with a fine, a mark on her driving record, and possibly higher insurance for her family. The fix is simple and free: she drives one coworker home, or they split between two cars."
          },
          "miniScenario": {
            "prompt": "You're 17 and have had your provisional license for a year with a clean record. A friend says the under-18 rules 'expire after the first year' and asks you to use hands-free voice texting 'since it's not handheld.' What do you do?",
            "options": [
              "Use it — hands-free isn't 'real' phone use and the restrictions ended after the first year anyway.",
              "Decline — drivers under 18 can't use any wireless device while driving, hands-free included, and none of the under-18 restrictions end at the 12-month mark.",
              "Use it only if you're stopped at a light."
            ],
            "correct": 1,
            "feedback": {
              "0": {
                "good": false,
                "body": "Hands-free is included in the under-18 device ban — there's no 'it's not handheld' loophole. And your friend's timing is wrong: since 2013, the curfew, passenger, and phone restrictions all last until you turn 18."
              },
              "1": {
                "good": true,
                "body": "Exactly. The under-18 ban covers every device, hands-free included, and like the curfew and passenger limit, it lasts until your 18th birthday. Keep the phone away until you're 18 — and ideally after."
              },
              "2": {
                "good": false,
                "body": "Unlike the adult texting ban (§545.4251), which exempts a stopped vehicle, the under-18 ban in §545.424 has no stopped-vehicle exception. Waiting at a red light in traffic, you're still operating the car. Pull over and park somewhere safe if you need the phone."
              }
            }
          }
        },
        {
          "id": "9.4",
          "title": "TX speed law — limits, tiers, and \"reasonable and prudent\"",
          "minutes": 15,
          "type": "reading",
          "body": [
            "Texas speed limits are not a single number — they're a tiered system in Transportation Code §§545.351–545.356. The default prima facie limits in §545.352(b), which apply when no other limit is posted, are: 30 mph in an \"urban district\" (continuous developed property along the road), 15 mph in an alley, 70 mph on a highway numbered by Texas or the United States outside an urban district — and that includes interstates and farm-to-market (FM) and ranch-to-market (RM) roads — 60 mph on a rural highway that isn't numbered, and 15 mph on a beach. These limits exist whether or not a sign is up — if the sign is missing, the statutory default applies.",
            "Posted limits can be higher or lower than the defaults. After an engineering and traffic study, the Texas Transportation Commission can raise limits on parts of the state highway system (§545.353) — many rural interstates are posted at 75 or 80, and the highest posted limit anywhere in Texas is 85 mph, on a stretch of the SH 130 toll road. No Texas road has a 90 mph limit. Cities and counties can lower limits on their roads after a study, and must post signs when they do. Whatever the sign says is the limit for that road; when there is no sign, use the default for that type of road.",
            "Texas treats speed limits as \"prima facie\" rather than absolute, which sounds like a loophole but isn't. Under §545.352(a), driving faster than the limit is prima facie evidence that your speed was unreasonable and unlawful — the state presumes the posted number is the safe maximum. But §545.351(b) requires every driver to operate at a speed that is \"reasonable and prudent under the circumstances then existing.\" This is the part most drivers don't know: you can be ticketed for doing the posted limit if conditions called for less. A 70-mph zone in a dust storm, fog, or torrential rain is functionally a 45-mph zone, and DPS will write you for the difference. Conversely, \"prima facie\" means you can contest a speeding ticket by proving your speed was actually safe — but that's an uphill fight, because the posted number is the presumed safe maximum.",
            "A few special zones to know. School zone limits are set by the local authority and shown on signs — usually 20 mph — and apply during the posted hours or while the lights flash. Separately, Transportation Code §545.425 bars drivers from using a wireless device in a school crossing zone unless the vehicle is stopped or the device is hands-free (drivers under 18 can't use one at all). In a work zone, fines for moving violations double when workers are present and signs are posted (§542.404). Alleys top out at 15. And the \"reasonable and prudent\" clause means the legal speed when an officer pulls you over is what was reasonable for the road that day — not just whatever the sign said.",
            "Beaches are roads too. Many Texas beaches, such as parts of Galveston, Padre, and Mustang Island, allow driving on the sand, and the statewide beach limit is 15 mph (§545.352(b)(5)); a county can also set 15 mph on a county road next to a public beach. People sunbathe, children run between cars, and soft sand changes how a car steers and stops. Drive only in marked driving lanes, stay off dunes and vegetation, watch for pedestrians in every direction, and never park where you block the way to the water.",
            "Driving too slowly can also be illegal. Under §545.363, you may not drive so slowly that you block the normal and reasonable flow of traffic, unless a slower speed is needed for safety or to obey the law. On a highway with more than one lane in your direction, keep right except to pass. If conditions force you well below the speed of traffic — heavy rain, fog, a problem with the car — move to the right lane so faster traffic can get around you."
          ],
          "keyPoints": [
            "Default limits (§545.352): 30 urban, 15 alley, 70 numbered highways outside urban districts (including interstates and FM/RM roads), 60 non-numbered rural roads, 15 beaches",
            "The Transportation Commission can post higher limits (§545.353); the highest anywhere in Texas is 85 mph — there are no 90 mph roads",
            "School zone: speed set by local signs (usually 20 mph); wireless devices banned in school crossing zones unless stopped or hands-free (§545.425)",
            "Work zone fines double when workers are present and signs are posted (§542.404)",
            "Driving so slowly that you block normal traffic is also an offense (§545.363)",
            "\"Reasonable and prudent\" rule: posted limit can be too fast for conditions (§545.351(b))",
            "You can be ticketed at the posted limit if weather/traffic warranted slower",
            "Missing sign = statutory default applies, not \"anything goes\""
          ],
          "quiz": [
            {
              "q": "On a farm-to-market (FM) road in rural Texas with no posted limit sign, the prima facie speed limit is:",
              "options": [
                "45 mph",
                "55 mph",
                "60 mph",
                "70 mph"
              ],
              "correct": 3,
              "why": "§545.352(b)(2) sets 70 mph for a highway numbered by Texas or the United States outside an urban district, and it names farm-to-market and ranch-to-market roads as included. The 60 mph default is for rural roads that aren't numbered. A missing sign doesn't mean \"no limit\" — the statutory default applies."
            },
            {
              "q": "You're driving the posted 70 mph on I-10 in a heavy thunderstorm with visibility under 300 ft. A DPS trooper pulls you over for \"unsafe speed.\" Can they ticket you when you weren't over the limit?",
              "options": [
                "No — you can't be ticketed for going at or under the posted limit.",
                "Yes — §545.351(b) requires speeds that are \"reasonable and prudent\" for conditions; 70 in a storm isn't.",
                "Only if you actually caused a crash.",
                "Only if visibility drops below 100 ft."
              ],
              "correct": 1,
              "why": "§545.351(b) imposes a duty to drive at a reasonable and prudent speed for actual conditions, independent of the posted limit. In a storm that limits visibility, the legal maximum drops below the sign — and a citation will stick."
            },
            {
              "q": "The 20-mph TX school zone limit applies:",
              "options": [
                "24 hours a day, 7 days a week.",
                "Only during posted hours (typically before/after school and at lunch).",
                "Only when children are visibly present.",
                "Only on the first and last day of the school year."
              ],
              "correct": 1,
              "why": "School zone limits apply during the hours posted on the sign or while its lights flash — typically before school, at lunch, and after dismissal. Separately, §545.425 bans wireless device use in a school crossing zone unless you're stopped or using a hands-free device."
            },
            {
              "q": "What is the speed limit on a Texas beach where driving is allowed?",
              "options": [
                "10 mph",
                "15 mph",
                "25 mph",
                "30 mph"
              ],
              "correct": 1,
              "why": "Transportation Code §545.352(b)(5) sets 15 mph on a beach. Sunbathers, children, and soft sand make the beach one of the slowest places you'll ever legally drive."
            },
            {
              "q": "What is the highest speed limit posted anywhere in Texas?",
              "options": [
                "75 mph",
                "80 mph",
                "85 mph",
                "90 mph"
              ],
              "correct": 2,
              "why": "Under §545.353, the Texas Transportation Commission may set up to 85 mph on specific parts of the state highway system after a study; one stretch of the SH 130 toll road is posted at 85. There are no 90 mph roads in Texas."
            },
            {
              "q": "You're on a 4-lane divided highway in Texas, driving 50 mph in a 70 zone in clear weather, in the left lane, with a line of cars behind you. Which rule are you breaking?",
              "options": [
                "None — you're under the limit, so you're always legal.",
                "Driving so slowly that you block normal traffic (§545.363), and failing to keep right except to pass.",
                "The 60 mph rural default.",
                "The school zone law."
              ],
              "correct": 1,
              "why": "§545.363 makes it an offense to drive so slowly that you block the normal and reasonable flow of traffic, unless slower speed is needed for safety. On multi-lane highways, keep right except to pass."
            }
          ]
        },
        {
          "id": "9.5",
          "title": "Module 9 checkpoint",
          "minutes": 30,
          "type": "checkpoint",
          "exam": [
            {
              "q": "TX residential default speed:",
              "options": [
                "25",
                "30",
                "35"
              ],
              "correct": 1
            },
            {
              "q": "Headlights required from:",
              "options": [
                "Sunset to sunrise",
                "30 min after sunset to 30 min before sunrise",
                "Only when dark"
              ],
              "correct": 1
            },
            {
              "q": "Turn signal minimum distance:",
              "options": [
                "10 ft",
                "100 ft",
                "500 ft"
              ],
              "correct": 1
            },
            {
              "q": "Anti-texting first-offense fine:",
              "options": [
                "$10–$25",
                "$25–$99",
                "$500"
              ],
              "correct": 1
            },
            {
              "q": "Lisa Torry Smith Act covers:",
              "options": [
                "Marked crosswalks only",
                "Unmarked crosswalks at intersections too",
                "Highways only"
              ],
              "correct": 1
            },
            {
              "q": "Move Over first-offense fine:",
              "options": [
                "Up to $200",
                "$500 to $1,250",
                "Up to $50"
              ],
              "correct": 1
            },
            {
              "q": "Provisional curfew:",
              "options": [
                "10pm–6am",
                "11pm–5am",
                "12am–5am"
              ],
              "correct": 2
            },
            {
              "q": "Provisional phone use:",
              "options": [
                "Hands-free OK",
                "None at all",
                "Navigation only"
              ],
              "correct": 1
            }
          ]
        }
      ]
    },
    {
      "id": "M10",
      "num": 10,
      "title": "Emergencies & Crashes",
      "blurb": "When something goes wrong: brake failure, blowouts, skids, and the legal aftermath.",
      "chapters": [
        {
          "id": "10.1",
          "title": "Skid recovery & brake failure",
          "minutes": 50,
          "type": "scenario",
          "scene": {
            "tag": "SCENARIO 13",
            "meta": [
              "Brake failure",
              "50 mph"
            ],
            "description": "You press the brake pedal and it goes to the floor. Brake failure. You're going 50 mph. What's your sequence?"
          },
          "options": [
            {
              "letter": "A",
              "text": "Pump the brake pedal repeatedly, downshift, use the parking brake gently, steer to safety."
            },
            {
              "letter": "B",
              "text": "Slam the parking brake fully, lock the wheels."
            },
            {
              "letter": "C",
              "text": "Turn off the engine to stop power."
            }
          ],
          "correct": "A",
          "consequences": {
            "A": {
              "good": true,
              "title": "You stop safely on the shoulder.",
              "body": "Pump the pedal — sometimes pressure returns. Downshift to use engine braking (D → 2 → 1 in automatics; lower gear in manual). Apply the parking brake gradually — don't lock the rear wheels. Steer to a safe shoulder. Hazard lights on."
            },
            "B": {
              "good": false,
              "title": "Rear wheels lock, you spin.",
              "body": "Slamming the parking brake at 50 mph locks the rear wheels and induces a spin. Always apply gradually."
            },
            "C": {
              "good": false,
              "title": "You lose power steering and brake assist.",
              "body": "Turning off the engine kills power steering AND any remaining brake-booster vacuum. Worst possible move."
            }
          },
          "rule": {
            "tag": "EMERGENCY",
            "title": "Pump · Downshift · Park brake · Steer.",
            "body": "Brake failure protocol in order: 1) pump the pedal (sometimes pressure returns), 2) downshift to engine-brake, 3) gradually apply the parking brake, 4) steer to a safe shoulder. NEVER kill the engine — you lose power steering and remaining brake assist."
          },
          "quiz": [
            {
              "q": "In a brake failure, the FIRST thing to do is:",
              "options": [
                "Pump the brake pedal",
                "Slam the parking brake",
                "Turn off the engine"
              ],
              "correct": 0,
              "why": "Pumping can restore pressure. Then downshift, then gradual park brake, then steer."
            },
            {
              "q": "The parking brake during a brake failure should be applied:",
              "options": [
                "Slammed fully",
                "Gradually",
                "Not at all"
              ],
              "correct": 1,
              "why": "Gradual application avoids locking the rear wheels and spinning the car."
            },
            {
              "q": "Turning off the engine during a brake failure:",
              "options": [
                "Helps stop the car",
                "Kills power steering and brake assist — worst move",
                "Has no effect"
              ],
              "correct": 1,
              "why": "You need power steering and any residual brake assist. Don't kill the engine."
            },
            {
              "q": "Downshifting during a brake failure helps because it:",
              "options": [
                "Uses engine braking to slow the car without the hydraulic brakes",
                "Refills the brake fluid",
                "Turns on the ABS",
                "Disconnects the failed brakes"
              ],
              "correct": 0,
              "why": "Lower gears make the engine drag the drivetrain, scrubbing speed when the hydraulic brakes are gone."
            },
            {
              "q": "Why do modern cars rarely lose ALL braking at once?",
              "options": [
                "Brakes never fail",
                "They use a split (dual) hydraulic system, so one leak still leaves partial braking",
                "The parking brake takes over automatically",
                "The engine brakes for you"
              ],
              "correct": 1,
              "why": "Dual hydraulic circuits are designed so a single failure still leaves you some braking on the other circuit."
            },
            {
              "q": "While running the brake-failure sequence, your eyes and steering should be aimed at:",
              "options": [
                "The car directly ahead",
                "An open shoulder or uphill escape path",
                "Your dashboard gauges",
                "Oncoming traffic"
              ],
              "correct": 1,
              "why": "Steer toward an open shoulder or uphill grade where you can bleed off the remaining speed safely, hazards on."
            },
            {
              "q": "Your car's rear end starts sliding to the right on a wet curve. What should you do?",
              "options": [
                "Slam the brakes to stop the slide",
                "Ease off the gas, look where you want to go, and steer smoothly in that direction",
                "Turn the wheel hard to the left and hold it there",
                "Accelerate hard to pull the car straight"
              ],
              "correct": 1,
              "why": "In a rear-wheel skid, ease off the pedals, keep your eyes on your intended path, and steer there with small, smooth corrections. Overcorrecting starts a fishtail the other way."
            },
            {
              "q": "You must stop hard in a car with anti-lock brakes (ABS). The pedal pulses and grinds under your foot. What do you do?",
              "options": [
                "Pump the pedal quickly",
                "Lift off the pedal — the brakes are failing",
                "Shift into park",
                "Keep firm, steady pressure on the pedal and steer around the hazard"
              ],
              "correct": 3,
              "why": "With ABS, press firmly and hold. The pulsing is the system working, and it lets you steer while braking. Pumping is for brakes without ABS or for a pedal that has lost pressure."
            },
            {
              "q": "Your right wheels drop off the pavement onto a soft shoulder at 50 mph. What's the safest recovery?",
              "options": [
                "Grip the wheel, ease off the gas, slow down while straddling the edge, then steer back gently when it's clear",
                "Jerk the wheel left immediately to get back on the road",
                "Brake as hard as you can",
                "Speed up so the car climbs back onto the pavement"
              ],
              "correct": 0,
              "why": "Jerking the wheel at speed can send the car across the road or into a rollover. Slow down first, check traffic, then steer back with a small, smooth turn."
            },
            {
              "q": "A front tire blows out on the highway. What's the right first response?",
              "options": [
                "Brake hard right away",
                "Steer sharply toward the shoulder",
                "Hold the wheel firmly, keep the car straight, and ease off the gas",
                "Turn off the engine"
              ],
              "correct": 2,
              "why": "A blowout pulls the car toward the flat tire. Hold the wheel firmly, steer straight, let the car slow, then brake gently and pull off once it's under control."
            },
            {
              "q": "Your accelerator sticks and the car keeps speeding up. What should you do first?",
              "options": [
                "Reach down and pull the pedal up with your hand",
                "Shift to neutral, brake firmly, and steer to a safe place",
                "Turn the key to lock the steering",
                "Pump the gas pedal"
              ],
              "correct": 1,
              "why": "Neutral disconnects engine power from the wheels, and the brakes can then stop the car. Turn off the engine only once you're stopped, so you don't lose power steering and brake assist."
            },
            {
              "q": "The hood suddenly flies up and blocks your view at highway speed. What do you do?",
              "options": [
                "Stop in your lane immediately",
                "Keep going until the next exit",
                "Look through the gap under the hood or out the side window, slow down, turn on the hazards, and pull off",
                "Get out and close it while the car is rolling"
              ],
              "correct": 2,
              "why": "Most hoods leave a gap at the bottom or a view out the side window. Use it to keep your lane while you slow down and get off the road."
            },
            {
              "q": "You see smoke coming from under the hood. After pulling over and turning off the engine, what's next?",
              "options": [
                "Open the hood to see what's burning",
                "Get everyone out and at least 100 feet away, then call 911",
                "Stay in the car with the windows up",
                "Drive to the nearest gas station"
              ],
              "correct": 1,
              "why": "Opening the hood feeds a fire with air. Get everyone out, move well away from the car and traffic, and let firefighters handle it."
            },
            {
              "q": "Your car breaks down and you can't get it off a busy freeway lane. What's safest?",
              "options": [
                "Stand behind the car to warn traffic",
                "Stay inside with your seat belt off",
                "Try to push the car by yourself",
                "Turn on the hazards, get everyone out on the side away from traffic, and move well away from the car before calling for help"
              ],
              "correct": 3,
              "why": "A car stuck in a live lane can be hit. Get everyone out on the side away from traffic and move well away. Standing beside or behind a disabled car is one of the most dangerous places to be."
            }
          ],
          "body": [
            "Mechanical failures feel like the scariest thing that can happen behind the wheel, but the survivable ones share a pattern: panic kills more people than the failure itself does. A skid or a dead brake pedal is a problem with a procedure, and the driver who has rehearsed the procedure in their head buys themselves the two or three seconds that make the difference. This chapter is about loading those procedures now, before you ever need them.",
            "Total brake failure — the pedal sinking to the floor with no resistance — is rare in a maintained car, because modern vehicles use a split (dual) hydraulic system specifically so that one leak still leaves you some braking. But rare is not never, and when it happens at speed your instinct will scream 'stomp harder,' which does nothing. The trained response is a sequence, and the order matters as much as the steps: you're trying to shed speed using everything EXCEPT the failed hydraulic brakes.",
            "Here's the sequence to burn in: pump the pedal first, because in many failures pressure partially returns after a few quick pumps. If that fails, downshift to let the engine drag your speed down — in an automatic that means easing the selector toward lower gears (D to 2 to 1), in a manual you step down through the gears. THEN, only once you've scrubbed speed, apply the parking brake gradually — a smooth steady pull, never a yank, because slamming it locks the rear wheels and spins you. All the while, keep steering toward an open shoulder or an uphill escape, hazards on. The one thing you must NOT do is switch off the engine: that kills your power steering and any remaining brake assist, turning a bad situation into an unsteerable one.",
            "Skids are the other emergency in this chapter's title. A skid happens when the tires lose their grip, usually because the driver asked for too much on a slippery surface: too much speed for the curve, too much braking, too much steering, or too much gas. Every car's weight shifts as you drive. Braking pitches weight forward, accelerating pitches it back, and turning rolls it to the outside, while yaw is the car rotating around its center, which is what a spin is. Sudden, jerky inputs throw the weight around and make a skid more likely, which is why smooth steering, braking, and acceleration matter most on wet or icy roads.",
            "In a rear-wheel skid, the back of the car slides sideways, sometimes called fishtailing or oversteer. Ease off the gas and the brake, look where you want the car to go, and steer smoothly in that direction. As the car straightens, the back may swing the other way; be ready to steer back with smaller and smaller corrections. The most common mistake is overcorrecting, a big jerk of the wheel that sends the car into a spin the other way. In a front-wheel skid, or understeer, the car keeps plowing straight even though the wheels are turned. Ease off the gas, don't add more steering, and wait a moment for the front tires to grip again; then steer gently where you want to go.",
            "Braking hard is different with and without anti-lock brakes (ABS), and the owner's manual tells you which your car has. With ABS, press the pedal firmly and keep pressing. You will feel pulsing and may hear a grinding noise; that is the system rapidly releasing and reapplying the brakes so the wheels don't lock, which lets you steer around a hazard while you brake. Don't pump ABS brakes. Without ABS, use threshold braking: press firmly to just short of the point where the wheels lock. If they lock and the car starts to slide, ease off just enough for the wheels to roll, then squeeze again. Electronic stability control (ESC) and traction control help by braking individual wheels and cutting engine power, but no system can create grip that isn't there. Slow down before the curve or the wet patch.",
            "Running off the pavement is a common cause of single-vehicle crashes, and the instinct to jerk the wheel back is what turns it deadly. If your right wheels drop onto the shoulder, grip the wheel firmly, ease off the gas, and brake gently if needed. Keep the car straddling the pavement edge while you slow down. When your speed is low and traffic is clear, turn the wheel back about a quarter turn to climb onto the pavement, then straighten as soon as the front tires are back on the road.",
            "A tire blowout sounds like a bang and then the car pulls hard toward the side of the flat tire. Hold the wheel firmly with both hands, keep the car pointed straight, and ease off the gas gradually. Don't brake hard, because braking while the car is pulling can spin it. Let the car slow down, then brake gently and steer onto the shoulder once it's under control. Change the tire only if you are well away from traffic; otherwise call for help.",
            "A stuck accelerator is frightening because the car keeps speeding up. First check whether a floor mat is jamming the pedal; if you can hook it free with your toe quickly, do so. Otherwise, shift to neutral, which disconnects the engine from the wheels, then brake firmly and steer to a safe place. The engine may race loudly; that's fine. Once you are stopped, turn off the engine. In a car with a push-button start, you usually have to hold the button for about three seconds or press it several times while moving, so learn your car's method from the manual before you need it.",
            "If the engine dies while you are driving, the car doesn't stop working all at once, but the steering and brakes lose their power assist and become much heavier. Shift to neutral and try to restart the engine. If it won't start, steer firmly toward the shoulder, pushing harder on the wheel and the brake pedal than usual, and use the car's momentum to get off the road. If the steering itself fails, turn on the hazard lights, ease off the gas, and brake gently and gradually to a stop. Running out of gas works like an engine failure, except it is preventable: watch the gauge, and if the engine starts to sputter, signal and get to the shoulder while you still have speed.",
            "Losing your forward view is its own emergency. If the hood flies up, look through the gap under it or out the driver's side window, slow down, turn on the hazard lights, and pull off the road. If your wipers fail in heavy rain, slow down, use the hazards, and get off the road as soon as you can do it safely. If your headlights go out at night, try the headlight switch, the high beams, and the parking lights, turn on the hazards, and pull off. After driving through deep water, test your brakes gently; wet brakes can be weak until you dry them by pressing the pedal lightly for a short distance.",
            "Fire is rare, but you should know the steps. If you see smoke or flames or smell burning plastic or fuel, signal, pull off the road, and turn off the engine. Get everyone out and move at least 100 feet away from the car, away from traffic, and call 911. Don't open the hood, because the rush of air can feed the fire, and never go back for belongings.",
            "Whatever the malfunction, the goal is the same: get the car off the road safely. Turn on your hazard lights, signal, check the mirrors, and use the car's momentum to steer as far onto the right shoulder as you can, past the white line and ideally onto a wide, flat spot or an exit ramp. At night, turn on the interior lights. Raise the hood or tie a white cloth to the door handle to show you need help, and set out reflective triangles if it's safe to walk there. If the car is well off the road, it's usually safest to stay inside with your seat belt on while you call for help. If the car is stuck in a travel lane or you smell fuel, get everyone out on the side away from traffic and move well away. Never stand between a disabled car and moving traffic. Read the scenario below and pick the brake-failure sequence you'd run."
          ]
        },
        {
          "id": "10.2",
          "title": "After a crash — the legal duties (TX 550)",
          "minutes": 50,
          "type": "reading",
          "body": [
            "A crash is the one moment where the most expensive mistake isn't the collision — it's what you do in the next sixty seconds. Texas Transportation Code Chapter 550 lays out a short list of legal duties that apply to every driver in every crash, and the law does not care that you're shaken, scared, or sure it wasn't your fault. The duties are mechanical, and the penalties for skipping them are far heavier than the penalties for causing the crash. Memorize the list now so your panicked brain has a script to follow.",
            "Duty one: STOP. The single worst thing you can do after any crash is drive away, and it's worst precisely when someone is hurt. Stopping is not optional and it is not negotiable — you stop at the scene or as close to it as you can safely get, and you stay until your other duties are done. Everything else in Chapter 550 assumes you did this first.",
            "Duty two: render reasonable aid. Under §550.023 you must give reasonable assistance to anyone injured — which in practice means call 911 and request medical help, and arrange transport if EMS asks you to. 'Reasonable' is the key word: you are not expected to perform surgery, and you should NOT move an injured person unless leaving them risks greater harm, like a fire or a sinking car. Calling for help and not making things worse is the bar.",
            "Duty three: exchange information. You must give your name, address, vehicle registration (plate), and, on request, show your driver license to the other people involved — and get theirs. Add insurance carrier and policy info, because everyone will need it. If you strike an unattended parked car, you must leave a note with your name and contact info in a visible spot; quietly driving off from a dinged bumper in a parking lot is still a hit-and-run.",
            "Now the part that should genuinely scare you into compliance: leaving the scene escalates by harm (§550.021). Leaving a crash that caused any injury can bring up to five years in prison or a year in county jail and a fine of up to $5,000. If the crash caused serious bodily injury, leaving is a third-degree felony — two to ten years in state prison. If it caused a death, it's a second-degree felony — two to twenty years. Even leaving a damage-only crash, or hitting a parked car without leaving a note (§550.024), is a misdemeanor. Read that again: the punishment for running is harsher than the punishment for the crash itself. A driver who causes an accidental injury and stays may face a manageable outcome; the same driver who panics and flees has manufactured a felony out of an accident.",
            "Reporting works like this. If a crash injures or kills anyone, or damages a vehicle so it can't be driven normally and safely, you must immediately notify the police by the quickest means — the city police inside city limits, otherwise the sheriff or DPS (§550.026). In practice, call 911. An officer who investigates a crash with injury, death, or apparent property damage of $1,000 or more files the Texas Peace Officer's Crash Report (CR-3) with TxDOT within 10 days (§550.062), and you can buy a copy later from TxDOT's Crash Report Online Purchase System. There is no longer a driver's report to file with the state: since SB 312 (2017), TxDOT does not accept or keep the old CR-2 'blue form.' If no officer comes, write down everything yourself, exchange information, and report the crash to your insurance company promptly.",
            "On a metro-area freeway, if no one is hurt and every car can be driven normally and safely, Texas law expects you to move the cars out of the travel lanes — to the shoulder, frontage road, or nearest cross street — before exchanging information (§550.022(b)). Standing in a live freeway lane to argue over a fender-bender is how a minor crash becomes a fatal one.",
            "There's a behavioral rule that isn't in the statute but matters just as much: at the scene, stick to facts and do NOT admit fault. 'I'm so sorry, I totally didn't see you' feels human, but it's an admission that insurers and lawyers will use, and you genuinely may not know who's at fault in the chaos of the moment. Exchange information, describe what happened factually to the police, photograph everything, and let the investigation and the insurers assign blame.",
            "Documentation is your friend, so build the habit before you need it. Photograph all vehicles, the positions before anything is moved if it's safe, the damage, the license plates, the road and signs, and any visible injuries. Get names and numbers of witnesses. Note the time, location, and weather. The driver with twenty time-stamped photos and a witness contact is in a vastly stronger position than the one relying on memory of a thirty-second adrenaline blur.",
            "A note on impairment and crashes, because the two intersect badly: if a crash involves any suspicion of drugs or alcohol, leaving the scene to 'sober up' or avoid a test compounds the charges enormously. The smart, lawful move — always — is to stop, call it in, cooperate with the basic exchange of information, and not flee. There is no version of running that improves your legal position; there are only versions that make it catastrophically worse.",
            "Boil Chapter 550 down to a sentence you can recite under stress: stop, check for injuries and call 911, exchange information, document everything, stay calm, and never admit fault or drive away. Those duties cost you a few minutes and possibly an awkward conversation. Skipping them — especially the duty to stop — can cost you years of your life. In the worst sixty seconds you'll ever spend in a car, the law has already written your to-do list; your only job is to follow it.",
            "The best crash is the one that never happens, and the second best is the one you made less severe. In the last two or three seconds before a collision, a trained driver still has choices. At higher speeds, steering around an obstacle often takes less distance than stopping for it, so brake firmly and look for an open path at the same time; with anti-lock brakes you can steer while braking hard. If a crash can't be avoided, choose the least harmful target: a glancing blow is better than a head-on hit, and something that gives, like bushes or a fence, is better than something that doesn't, like a tree, a pole, or a bridge pillar.",
            "Each direction of threat has its own response. If a car drifts into your lane head-on, slow down, sound the horn, and steer right, toward the shoulder or even off the road; never swerve left into the oncoming lane, because the other driver may correct back into it at the same moment. If a car is closing fast from behind, flash your brake lights with a few taps, and if you have room, move forward or to the side. If a rear-end hit is coming anyway, hold the brake firmly so you aren't pushed into an intersection, and press your head back against the head restraint, which should be adjusted so its top is about level with the top of your head. If a car is about to strike your side, brake or speed up so the impact lands behind or ahead of the passenger compartment, and use the horn.",
            "Your seat belt and airbags only work if you set yourself up for them. Wear the lap belt low across your hips and the shoulder belt across your chest, never under your arm. Sit at least 10 inches from the steering-wheel airbag and hold the wheel at about the 9 and 3 o'clock positions so a deploying airbag doesn't throw your hands into your face. Children under 13 ride in the back seat. These habits take a few seconds before you drive and decide how badly you're hurt if everything else fails.",
            "Many of the deadliest crashes involve only one vehicle: a car that leaves the road, hits a tree or a pole, or rolls over. The same few causes show up again and again: speed too high for the curve or conditions, drowsiness, alcohol or drugs, distraction, and an unbelted driver. The prevention list is just as short. Slow down before curves and in bad weather, don't drive tired, never drive impaired or ride with an impaired driver, keep the phone out of reach, buckle up, and if your wheels leave the pavement, slow down before you steer back.",
            "After the crash comes the insurance claim, and it goes faster when you know the steps. The Texas Department of Insurance (TDI) lists them. At the scene, get the other driver's name, address, phone number, plate number, insurance company, and policy number, and give yours. Get contact information from witnesses. Call the police if anyone is hurt, if the other driver leaves, or if they won't share insurance information. Write down the time, date, location, weather, and road conditions, and take photos. Then report the crash to your insurance company as soon as possible, even if it wasn't your fault; most policies require prompt notice. Send the company the police report number and the officer's name and badge number, and, if you were hurt, your medical reports and bills.",
            "There are two ways to be paid. A first-party claim is one you file with your own insurer under your own coverage, such as collision, PIP, or UM/UIM; you pay your deductible, and your company may later try to recover it from the at-fault driver's insurer. A third-party claim is one you file against the at-fault driver's liability insurance; you pay no deductible, but that company decides whether its driver was at fault, which can take longer. Either way, an adjuster will look at the damage and estimate the repair. You choose where the car is repaired; Texas law does not let an insurer require you to use a particular shop. If the repair would cost more than the car is worth, the insurer may declare it a total loss and pay its actual cash value, minus any deductible.",
            "Texas also sets deadlines for your own insurance company. It must acknowledge your claim within 15 days after you report it, accept or reject it within 15 business days after it has all the information it needs (or explain why it needs up to 45 days), and pay within five business days after agreeing to pay. These deadlines don't apply to a claim against another driver's insurer, though that company must still act in good faith. Keep a log of every call, the name of each person you speak to, and copies of every document. If a company treats you unfairly, you can file a complaint with TDI at tdi.texas.gov."
          ],
          "keyPoints": [
            "Chapter 550 duties: STOP, render reasonable aid, exchange information — in that order",
            "Render aid (§550.023): call 911; don't move the injured unless they're in greater danger",
            "Exchange name, address, plate, license, and insurance; leave a note for an unattended/parked car",
            "Leaving the scene (§550.021): serious bodily injury = 3rd-degree felony (2–10 yrs); death = 2nd-degree felony (2–20 yrs); other injury = up to 5 yrs prison or 1 yr jail and $5,000",
            "Injury, death, or a car that can't be driven safely: call police immediately (§550.026); the officer files the CR-3 — drivers no longer file a CR-2 (SB 312, 2017)",
            "Stick to facts — never admit fault at the scene; photograph and document everything",
            "Reduce an unavoidable crash: brake and steer, take a glancing blow over a head-on hit, hit something soft over something rigid",
            "Head-on threat: slow, horn, steer RIGHT; rear threat: flash brake lights, hold the brake, head against the restraint",
            "Sit 10+ inches from the airbag, hands at 9 and 3, belt low on the hips — set up before every drive",
            "Claim steps (TDI): exchange info, witnesses, photos, report to your insurer promptly, send the police report and medical bills",
            "First-party claim = your own coverage (you pay the deductible); third-party = the at-fault driver's liability (no deductible); you choose the repair shop",
            "Your insurer must acknowledge a claim within 15 days, decide within 15 business days of getting all information, and pay within 5 business days"
          ],
          "quiz": [
            {
              "q": "In Texas, leaving the scene of a crash that caused serious bodily injury is:",
              "options": [
                "A Class C misdemeanor",
                "A 3rd-degree felony, 2–10 years",
                "Just a traffic ticket",
                "A civil matter only"
              ],
              "correct": 1,
              "why": "§550.021(c): leaving after a crash that causes serious bodily injury is a third-degree felony (2 to 10 years); if someone dies, it's a second-degree felony. Leaving after any other injury can still bring up to five years in prison."
            },
            {
              "q": "A crash leaves the other driver hurt and your car unable to be driven safely. What does Texas law require you to do about reporting?",
              "options": [
                "Mail a CR-2 driver's report to TxDOT within 10 days",
                "Immediately notify the police by the quickest means, such as calling 911",
                "Nothing, unless the damage is over $5,000",
                "Report it to DPS only when you renew your license"
              ],
              "correct": 1,
              "why": "§550.026 requires immediate notice to police when a crash causes injury or death or leaves a vehicle unable to be driven normally and safely. TxDOT stopped accepting driver CR-2 reports after SB 312 (2017); the investigating officer files the CR-3."
            },
            {
              "q": "An investigating officer must file a crash report (CR-3) when:",
              "options": [
                "Always, for every minor scrape",
                "There's injury, death, or apparent property damage of about $1,000 or more",
                "Only if you decide to call them",
                "Only on highways"
              ],
              "correct": 1,
              "why": "§550.062 requires an investigating officer to report any crash with injury, death, or $1,000+ in apparent damage to one person's property — which covers almost any modern fender-bender — and to file it within 10 days."
            },
            {
              "q": "Under §550.023, 'render reasonable aid' primarily means:",
              "options": [
                "Perform first aid surgery on the injured",
                "Call 911/request medical help and avoid making things worse — don't move the injured unless they're in greater danger",
                "Drive the injured person yourself to any hospital immediately",
                "Nothing — aid is optional"
              ],
              "correct": 1,
              "why": "Reasonable aid means summoning help and not worsening injuries; you don't move an injured person unless leaving them poses greater danger like fire."
            },
            {
              "q": "You damage an unattended parked car and can't find the owner. The law requires you to:",
              "options": [
                "Drive away if no one saw it",
                "Leave your name and contact info in a visible spot on the car",
                "Wait exactly one hour then leave",
                "Report it only if the damage exceeds $5,000"
              ],
              "correct": 1,
              "why": "Leaving a note with your name and contact info is required — driving off from an unattended vehicle you hit is still a hit-and-run."
            },
            {
              "q": "At a crash scene, the smartest thing to say about fault is:",
              "options": [
                "A full apology accepting blame, to be polite",
                "Nothing about fault — stick to facts and let police and insurers determine it",
                "Blame the other driver loudly",
                "Whatever gets you out of there fastest"
              ],
              "correct": 1,
              "why": "An on-scene admission can be used against you and you may not even know who's at fault. Exchange info, state facts, and let the investigation assign blame."
            },
            {
              "q": "An oncoming car drifts into your lane on a two-lane road. Which way should you steer?",
              "options": [
                "Left, into the oncoming lane",
                "Right, toward the shoulder, while slowing and sounding the horn",
                "Straight ahead without slowing",
                "Whichever way the other car is going"
              ],
              "correct": 1,
              "why": "Steer right, toward the shoulder or off the road. Swerving left is dangerous because the other driver may correct back into their own lane at the same moment."
            },
            {
              "q": "A crash is unavoidable. Which is the least harmful thing to hit?",
              "options": [
                "A bridge pillar",
                "An oncoming car, head-on",
                "A row of bushes or a fence, at a glancing angle",
                "A utility pole"
              ],
              "correct": 2,
              "why": "Something that gives absorbs energy over a longer time, and a glancing blow transfers less force than a head-on hit."
            },
            {
              "q": "You're stopped at a light and see in your mirror that a car behind you isn't slowing. What helps most?",
              "options": [
                "Release the brake so the car rolls forward",
                "Turn around to look at the driver",
                "Turn off your headlights",
                "Tap your brake lights, then hold the brake firmly with your head against the head restraint"
              ],
              "correct": 3,
              "why": "Flashing brake lights may get the other driver's attention. Holding the brake keeps you from being pushed into the intersection, and the head restraint limits whiplash."
            },
            {
              "q": "How far should you sit from the steering-wheel airbag?",
              "options": [
                "At least 10 inches",
                "About 2 inches",
                "As close as you can",
                "Distance doesn't matter"
              ],
              "correct": 0,
              "why": "An airbag inflates with great force. Sitting at least 10 inches away, with hands at about 9 and 3, keeps it from injuring you."
            },
            {
              "q": "The other driver was at fault, and you file a claim with THEIR liability insurer. What is this called, and do you pay a deductible?",
              "options": [
                "A first-party claim; yes, you pay your deductible",
                "A third-party claim; no deductible",
                "A PIP claim; double the deductible",
                "A CR-2 claim; no deductible"
              ],
              "correct": 1,
              "why": "A claim against another driver's liability insurance is a third-party claim, and you pay no deductible. A claim on your own coverage is first-party, and your deductible applies."
            },
            {
              "q": "After reporting a claim to your own insurer, within how many days must the company acknowledge it under Texas rules?",
              "options": [
                "24 hours",
                "60 days",
                "15 days",
                "There is no deadline"
              ],
              "correct": 2,
              "why": "Texas requires your insurer to acknowledge a claim within 15 days, decide within 15 business days after it has all needed information, and pay within 5 business days after agreeing to pay."
            }
          ],
          "worked": {
            "setup": "You rear-end another car at a red light on a Dallas street going about 15 mph. Nobody seems hurt, but both bumpers are clearly damaged — easily over $1,000 in repairs. The other driver gets out looking angry. Your first instinct is to apologize and offer to just pay cash so it doesn't go on insurance.",
            "walkthrough": "Run the Chapter 550 checklist instead of your instinct. STOP: already done, good. Aid: ask if they're hurt and call 911 — even a low-speed hit can cause whiplash that shows up hours later. If anyone is hurt, you must notify police immediately (§550.026), and with damage over $1,000, an officer who investigates must file a CR-3 crash report. Exchange: trade names, addresses, plates, licenses, and insurance info; photograph both bumpers, the plates, the intersection, and the position of the cars. The thing you must NOT do is blurt 'I'm so sorry, totally my fault' — that's an admission, and the cash-payment idea backfires the moment a hidden injury or a bigger repair bill surfaces and there's no insurance claim on record. Stick to facts with the responding officer, let the insurers sort fault, and you walk away with a documented, lawful record instead of a private deal that can blow up on you."
          },
          "miniScenario": {
            "prompt": "You back into a parked, unoccupied car in a grocery store lot and leave a visible scratch and dent. No one is around and there are no cameras you can see. What's the lawful move?",
            "options": [
              "Drive off — no one saw it and it's just a parked car.",
              "Leave a note with your name and contact info in a visible spot on the car, and document the damage.",
              "Wait five minutes, and if no owner appears, leave."
            ],
            "correct": 1,
            "feedback": {
              "0": {
                "good": false,
                "body": "Driving off from an unattended car you damaged is still a hit-and-run under Chapter 550 — 'no one saw it' is not a defense, and most parking lots have cameras you didn't notice. Leaving a note is the legal requirement."
              },
              "1": {
                "good": true,
                "body": "Correct. When you hit an unattended vehicle, the law requires you to leave your name and contact information in a place the owner will find it, plus document the damage. That converts a potential criminal charge into a normal insurance matter."
              },
              "2": {
                "good": false,
                "body": "Waiting a few minutes then leaving with no note still fails the duty — you must leave your information for the owner regardless of whether they show up. The note is the obligation, not the wait."
              }
            }
          }
        },
        {
          "id": "10.3",
          "title": "First aid at a crash scene — buying minutes for paramedics",
          "minutes": 15,
          "type": "reading",
          "body": [
            "TX Transp. Code §550.023 requires every driver involved in a crash to render reasonable aid — meaning call 911, request medical help, and provide assistance you're actually capable of giving. You are protected when you do this. The Texas Good Samaritan statute (Civil Practice & Remedies Code §§74.151–74.152) shields you from civil liability for ordinary acts of emergency care given in good faith, as long as you weren't paid, weren't the cause of the emergency, and didn't act with willful or wanton negligence. In other words, an honest attempt to help won't cost you damages. The protection also expressly covers using an automated external defibrillator (AED). Driving away, on the other hand, can be a crime.",
            "The mental model paramedics teach for the first 90 seconds is DRABC. Danger — is the scene safe? Are you about to get hit by oncoming traffic, is the car on fire, is fuel pooling? If yes, fix the danger first (hazard lights, flares, move yourself out of the lane). Response — tap their shoulder, ask loudly if they're OK. If they respond, they're breathing and have a pulse; you can move to bleeding control. Airway — if unresponsive, check that the airway isn't blocked (don't tilt the head back if you suspect spine injury, which is most crash patients — do a jaw thrust instead). Breathing — look at the chest. Circulation — check for severe bleeding. This sequence takes 30 seconds and tells you which problem will kill the person first.",
            "The two biggest don'ts: don't move a crash victim who may have a spine injury unless they're in greater danger where they are (active fire, sinking car, oncoming traffic on a freeway). Moving someone with a cervical spine fracture can convert a survivable injury into permanent paralysis. The two biggest do's: stop severe bleeding and prevent shock. For bleeding — direct pressure with the heel of your hand or a folded shirt for at least 10 minutes without lifting it to check. If pressure alone won't stop arterial bleeding from a limb, a tourniquet (belt, strap, commercial tourniquet) high and tight on the limb above the wound, tightened until bleeding stops. Note the time. Tourniquets save lives — the \"Stop the Bleed\" curriculum reversed decades of medical hesitation about them. For shock — keep the person warm, calm, and lying flat; shock kills people who had survivable injuries because their blood pressure collapses before help arrives. Your job is not to play doctor. Your job is to buy the 8 to 12 minutes it takes for EMS to reach the scene.",
            "If someone is unresponsive and not breathing normally — no breathing, or only gasping — call 911 (or have someone else call) and start hands-only CPR. Put the heel of one hand on the center of the chest with your other hand on top, lock your elbows, and push hard and fast: at least 2 inches deep, 100 to 120 times a minute (the beat of 'Stayin' Alive'), letting the chest come all the way back up between pushes. Don't stop until EMS takes over, an AED arrives, or the person starts breathing. If an AED is available, turn it on and follow its voice prompts; it will only shock if a shock is needed. If you have to move a person to do CPR, keep the head, neck, and body in line as much as you can — a person who isn't breathing can't wait.",
            "Two more scene habits help everyone. Tell the 911 dispatcher exactly where you are — the highway, direction of travel, nearest exit or mile marker — and how many people are hurt, then stay on the line; dispatchers can coach you through CPR and bleeding control. And protect yourself: turn on your hazard lights, park well off the road, stay out of travel lanes, and use gloves or a barrier such as a plastic bag if you have to touch blood."
          ],
          "keyPoints": [
            "Duty to render aid (§550.023); Good Samaritan immunity (Civ. Prac. & Rem. Code §§74.151–74.152)",
            "DRABC: Danger, Response, Airway, Breathing, Circulation — in that order",
            "Don't move suspected spine-injury patients unless they're in greater danger where they are",
            "Severe bleeding: direct pressure 10+ minutes; tourniquet for arterial limb bleeding, note the time",
            "Goal is to buy minutes for paramedics — not to play doctor"
          ],
          "quiz": [
            {
              "q": "You stop at a crash scene and try to help. The other driver later sues you, claiming your first aid made their injury worse. Under TX Civ. Prac. & Rem. Code §§74.151–74.152:",
              "options": [
                "You're fully liable — anyone who renders aid assumes the risk.",
                "You're protected from civil liability if you acted in good faith, weren't paid, didn't cause the crash, and weren't willfully or wantonly negligent.",
                "You're protected only if you're a licensed EMT.",
                "You're protected only if the victim signed a waiver first."
              ],
              "correct": 1,
              "why": "Texas's Good Samaritan statute shields lay rescuers acting in good faith from ordinary-negligence liability. The shield doesn't cover paid responders acting in their professional capacity, the person who caused the emergency, or willful misconduct — but it covers a regular driver trying to help."
            },
            {
              "q": "A crash victim is unconscious but breathing in the driver's seat. The car is not on fire and is off the roadway. The correct action is:",
              "options": [
                "Pull them out of the car immediately so they can lie flat.",
                "Leave them in place, support the head/neck, monitor breathing, and wait for EMS.",
                "Slap them awake to check responsiveness.",
                "Tilt their head back as far as it will go to open the airway."
              ],
              "correct": 1,
              "why": "Crash patients are presumed to have possible cervical-spine injury. If they're breathing and not in greater danger (fire, sinking, oncoming traffic), leave them in place. Moving them risks converting a survivable injury into paralysis. Aggressive head-tilt is also contraindicated for suspected spine injury — paramedics use a jaw thrust."
            },
            {
              "q": "A passenger has severe arterial bleeding from a gash on their thigh. Direct pressure isn't stopping it. Per \"Stop the Bleed\" guidance, you should:",
              "options": [
                "Elevate the leg and wait for paramedics — tourniquets cause amputation.",
                "Apply a tourniquet (belt or strap) high and tight on the thigh above the wound, tighten until bleeding stops, and note the time.",
                "Pour water on the wound to clean it.",
                "Have them stand up to slow the bleeding."
              ],
              "correct": 1,
              "why": "Modern combat-medicine research reversed decades of fear about tourniquets — they save lives in arterial limb bleeding. Place high and tight above the wound, tighten until the bleeding stops, note the time so EMS knows how long it's been on. The myth that tourniquets automatically cost the limb is wrong; uncontrolled bleeding costs lives."
            },
            {
              "q": "A crash victim is unresponsive and only gasping. After calling 911, what should you do?",
              "options": [
                "Wait for EMS — CPR is only for trained professionals.",
                "Start hands-only CPR: push hard and fast in the center of the chest, at least 2 inches deep, 100–120 times a minute.",
                "Give them water to help them breathe.",
                "Shake them until they respond."
              ],
              "correct": 1,
              "why": "Gasping is not normal breathing. Hands-only CPR keeps blood moving to the brain until EMS or an AED arrives, and the Good Samaritan law protects good-faith rescuers."
            },
            {
              "q": "Someone brings an AED to the scene. What's the right way to use it?",
              "options": [
                "Don't touch it unless you're a nurse.",
                "Turn it on and follow its voice prompts; it shocks only if a shock is needed.",
                "Shock the person once, then stop CPR for good.",
                "Use it only if the person is awake."
              ],
              "correct": 1,
              "why": "AEDs are built for untrained bystanders: they talk you through each step and analyze the heart rhythm before allowing a shock. Texas's Good Samaritan statute (§74.151) expressly covers people who use one in good faith."
            },
            {
              "q": "When you call 911 from a highway crash, what's most useful to tell the dispatcher first?",
              "options": [
                "Whose fault the crash was.",
                "Your exact location — highway, direction, nearest exit or mile marker — and how many people are hurt.",
                "The make and model of every car.",
                "Your insurance company's name."
              ],
              "correct": 1,
              "why": "Help can't arrive until it knows where to go. Location and number of injured come first; then stay on the line, because dispatchers can coach you through CPR and bleeding control."
            }
          ]
        },
        {
          "id": "10.4",
          "title": "Module 10 checkpoint",
          "minutes": 60,
          "type": "checkpoint",
          "exam": [
            {
              "q": "TX minimum classroom hours for the teen course:",
              "options": [
                "16",
                "24",
                "32",
                "40"
              ],
              "correct": 1
            },
            {
              "q": "Pedestrian in a crosswalk vs your green light:",
              "options": [
                "You go first",
                "Pedestrian has right of way"
              ],
              "correct": 1
            },
            {
              "q": "A yellow light means:",
              "options": [
                "Speed up",
                "Stop if safe",
                "Slow to 10 mph"
              ],
              "correct": 1
            },
            {
              "q": "Provisional curfew:",
              "options": [
                "12am–5am",
                "11pm–5am",
                "10pm–6am"
              ],
              "correct": 0
            },
            {
              "q": "SMOG = ?",
              "options": [
                "Speed-Move-Observe-Go",
                "Signal-Mirror-Over-the-shoulder-Go",
                "Stop-Mirror-Open-Go"
              ],
              "correct": 1
            },
            {
              "q": "4-way stop tie-breaker:",
              "options": [
                "Yield to right",
                "Yield to left",
                "Bigger car"
              ],
              "correct": 0
            },
            {
              "q": "Wet pavement doubles:",
              "options": [
                "Reaction time",
                "Braking distance",
                "Top speed"
              ],
              "correct": 1
            },
            {
              "q": "Hydroplaning fix:",
              "options": [
                "Brake hard",
                "Steer sharply",
                "Ease off, hold straight"
              ],
              "correct": 2
            },
            {
              "q": "TX adult DWI per-se BAC:",
              "options": [
                "0.05",
                "0.08",
                "0.10"
              ],
              "correct": 1
            },
            {
              "q": "TX implied consent first-refusal suspension:",
              "options": [
                "60 days",
                "180 days",
                "2 years"
              ],
              "correct": 1
            },
            {
              "q": "Move Over law applies on:",
              "options": [
                "Highways only",
                "Any road with shoulder + flashing-light vehicle",
                "Police only"
              ],
              "correct": 1
            },
            {
              "q": "Lisa Torry Smith Act covers:",
              "options": [
                "Marked crosswalks only",
                "Unmarked crosswalks too",
                "Highways only"
              ],
              "correct": 1
            },
            {
              "q": "Leaving the scene of a crash with serious bodily injury =",
              "options": [
                "Misdemeanor",
                "3rd-degree felony",
                "Traffic ticket"
              ],
              "correct": 1
            },
            {
              "q": "Brake failure first move:",
              "options": [
                "Pump pedal",
                "Slam parking brake",
                "Kill engine"
              ],
              "correct": 0
            },
            {
              "q": "Red oil-pressure light:",
              "options": [
                "Drive to shop",
                "STOP NOW",
                "Top up at next station"
              ],
              "correct": 1
            },
            {
              "q": "TX min insurance:",
              "options": [
                "25/50/15",
                "30/60/25",
                "100/300/100"
              ],
              "correct": 1
            }
          ]
        }
      ]
    },
    {
      "id": "M11",
      "num": 11,
      "title": "Texas Civic Responsibilities",
      "blurb": "TX-mandated content: trafficking awareness, racing/work-zone law, and the Community Safety Education Act.",
      "chapters": [
        {
          "id": "11.1",
          "title": "Human trafficking — what drivers actually see",
          "minutes": 15,
          "type": "reading",
          "body": [
            "Texas Education Code §1001.1021 and TDLR's course rules (16 TAC §84.500) require every driver education course to cover human trafficking prevention. The reason isn't paperwork — it's that traffickers move people on highways, and the people most likely to notice something off are drivers stopping at the same gas stations, truck stops, and rest areas. Trafficking means using force, fraud, or coercion to make someone perform labor or commercial sex. Minors involved in commercial sex are trafficking victims by definition under federal law — consent isn't a defense.",
            "Indicators are rarely cinematic. You're looking for inconsistencies. A passenger who won't make eye contact or who lets a third party answer questions for them. A car or truck cab with someone who looks underage and a driver who doesn't match. Multiple people who appear coached, fearful, or unable to say where they're going. Branding tattoos (a name, a barcode, a dollar sign). At truck stops specifically: people moving between rigs late at night, knocking on cab doors, or being escorted by someone who controls all the money.",
            "What you do NOT do is intervene. You are a teen driver, not a law enforcement officer. Don't confront the suspected trafficker, don't try to \"rescue\" the victim, don't take photos that put you on a camera. You call. The National Human Trafficking Hotline is 1-888-373-7888 (text \"HELP\" to 233733). If someone is in immediate danger, 911. Note the vehicle plate, the make/model, and the direction of travel. That's the help that actually works.",
            "Trafficking takes two main forms, and both happen in Texas. Sex trafficking forces or tricks people into commercial sex, often advertised online or run through fake massage businesses, escort services, or hotels and motels along highways. Labor trafficking forces people to work for little or no pay — on farms and ranches, in construction, restaurants, nail salons, factories, private homes as domestic workers, or on traveling sales crews that move from city to city in vans. Common control tactics include taking a person's ID or passport, holding them in a debt they can never pay off, threatening them or their family, and keeping them isolated from anyone who could help.",
            "Anyone can be a victim, but traffickers look for people who are vulnerable: runaway and homeless youth, young people in foster care, people struggling with addiction, people in debt, and immigrants who don't speak English or fear authorities. Teenagers are often recruited online. A trafficker may pose as a boyfriend or girlfriend who showers someone with gifts and attention, a talent scout or modeling agent, or an employer offering a job with great pay and a free trip. Warning signs for you and your friends: someone you met online pushes you to keep the relationship secret, asks for photos, offers a job that sounds too good to be true, or wants you to travel to meet them. Tell a parent or another trusted adult right away.",
            "Signs that a person may be a victim include someone who seems fearful, anxious, or submissive; who does not hold their own ID or money; who is not allowed to speak for themselves or go anywhere alone; who shows signs of physical abuse, malnutrition, or exhaustion; who has a story that doesn't add up; or who is a minor in a situation involving commercial sex. One sign by itself proves nothing. A pattern of several is a reason to report.",
            "How to help, step by step. If anyone is in immediate danger, call 911. Otherwise, call the National Human Trafficking Hotline at 1-888-373-7888 or text 233733; it is free, confidential, open 24 hours a day, and has interpreters in many languages, including Spanish. In Texas you can also report suspicious activity to the Department of Public Safety through iWatchTexas, by app or online. Share what you observed: the date, time, and place; descriptions of the people; and the vehicle's plate, make, model, color, and direction of travel. You don't need to be sure it's trafficking — trained investigators decide that. And remember that victims are not criminals; the goal of a report is to get them help and safety."
          ],
          "keyPoints": [
            "Required by Texas Education Code §1001.1021 and TDLR rule (16 TAC §84.500)",
            "Sex trafficking and labor trafficking both happen in Texas — farms, construction, restaurants, homes, sales crews",
            "Traffickers target vulnerable people and recruit teens online with fake relationships and job offers",
            "In immediate danger: 911. Otherwise: 1-888-373-7888, text 233733, or iWatchTexas",
            "Trafficking = force, fraud, or coercion (minors in commercial sex = automatic)",
            "Watch for inconsistencies, not movie clichés",
            "Do NOT intervene — call 1-888-373-7888 or 911",
            "Note plate, vehicle, and direction of travel"
          ],
          "quiz": [
            {
              "q": "You're fueling up at a rural TX truck stop at 2am. A girl who looks about 14 is sitting in the passenger seat of a sedan; a man in his 40s is paying inside and answers every question the cashier asks her. Best move?",
              "options": [
                "Walk up to the car and ask the girl if she's OK.",
                "Note the plate, make/model, and direction, then call 1-888-373-7888 once you're safely away.",
                "Follow the car when it leaves to get more information.",
                "Mind your business — you don't actually know anything."
              ],
              "correct": 1,
              "why": "Per the TDLR-mandated curriculum under Education Code §1001.1021, drivers report indicators — they do not intervene. The hotline (1-888-373-7888) and trained investigators handle confirmation. Confrontation endangers the victim and you."
            },
            {
              "q": "Under federal trafficking law, a 16-year-old engaged in commercial sex is:",
              "options": [
                "A trafficking victim only if force or threats are proven.",
                "A trafficking victim automatically — minors cannot consent to commercial sex.",
                "Not a trafficking victim if they say they chose it.",
                "A trafficking victim only if transported across state lines."
              ],
              "correct": 1,
              "why": "Federal law (and the TX curriculum required by §1001.1021) treats any minor in commercial sex as a trafficking victim regardless of consent, force, or interstate transport. The \"they said they wanted to\" defense does not exist."
            },
            {
              "q": "Which of these is the WEAKEST trafficking indicator on its own?",
              "options": [
                "A passenger who lets a third party answer all questions for them.",
                "Visible branding-style tattoos (a name, a barcode).",
                "A young passenger who looks tired in the back seat.",
                "Multiple people who appear coached and fearful."
              ],
              "correct": 2,
              "why": "A tired-looking kid in a back seat is just a tired-looking kid 99.9% of the time. The other three involve control or coercion patterns. Trafficking detection is about clusters of inconsistencies, not single innocuous observations."
            },
            {
              "q": "Which situation is an example of labor trafficking?",
              "options": [
                "A teen who works part-time at a restaurant and gets a paycheck every two weeks",
                "Workers whose boss keeps their IDs, says they owe a debt they can never pay off, and won't let them leave the job site",
                "A college student doing an unpaid summer internship they applied for",
                "A family member helping at a relative's business for a weekend"
              ],
              "correct": 1,
              "why": "Confiscated IDs, endless debt, and restricted movement are classic control tactics of labor trafficking — force, fraud, or coercion used to make someone work."
            },
            {
              "q": "Someone you met online two weeks ago says they love you, sends gifts, offers you a high-paying modeling job, and asks you to keep it secret and meet them in another city. What is the safest response?",
              "options": [
                "Go, but bring a friend",
                "Recognize these as common recruitment warning signs, don't go, and tell a parent or another trusted adult",
                "Ask them for proof the job is real, then decide",
                "Keep it secret as they asked"
              ],
              "correct": 1,
              "why": "Fast affection, gifts, a too-good-to-be-true job, secrecy, and pressure to travel are recognized trafficking recruitment tactics aimed at teens."
            },
            {
              "q": "You notice a pattern of trafficking indicators but no one appears to be in immediate danger. Which is a correct way to report it?",
              "options": [
                "Confront the suspected trafficker yourself",
                "Call 1-888-373-7888 or text 233733 to the National Human Trafficking Hotline, or report through iWatchTexas",
                "Post photos online so others can identify them",
                "Do nothing unless you're certain"
              ],
              "correct": 1,
              "why": "The hotline is free, confidential, and open 24/7, and iWatchTexas sends reports to Texas DPS. You don't need certainty — investigators decide. Call 911 if someone is in immediate danger."
            }
          ]
        },
        {
          "id": "11.2",
          "title": "Street racing — what it costs you in Texas",
          "minutes": 15,
          "type": "reading",
          "body": [
            "Per TX Transportation Code §545.420, \"racing on a highway\" doesn't just mean two cars lined up at a light revving engines. The statute covers any attempt to outdistance another vehicle, test the physical endurance or speed of a vehicle, or make a speed record — on any public road, with or without a prearranged agreement. Two cars accelerating hard from a green light to \"see who gets there first\" is racing. A drift meetup that spills onto a public street is racing. A solo top-speed run on a frontage road is racing.",
            "First offense is a Class B misdemeanor: up to 180 days in jail and a $2,000 fine. It becomes a Class A misdemeanor (up to a year in jail and a $4,000 fine) if you have one prior racing conviction, or if you were intoxicated or had an open container of alcohol at the time. Two prior convictions make it a state jail felony. If anyone suffers bodily injury, it's a third-degree felony — 2 to 10 years in prison. If anyone suffers serious bodily injury or dies, it's a second-degree felony — 2 to 20 years. Texas Education Code §1001.1022 requires every driver education course to teach these dangers and consequences.",
            "The car and the license pay too. Under §545.420(i), an officer must have the vehicle used in a race towed to a storage facility (or held as evidence), and the owner must pay all towing and storage fees before getting it back — even if the owner is your parent who had no idea. Under Transportation Code §521.350, your driver license is automatically suspended for one year when you are convicted of racing. The court must also order at least 10 hours of community service. If you are under 18, any occupational license you get during the suspension can only be used to drive between home and school.",
            "Then come the costs nobody mentions at the scene. Expect your insurance costs to rise sharply for years afterward, and some carriers may decline to renew your policy at all — on a family policy, that hits your parents too. A criminal record can follow you into college and job applications. The car you raced is likely worth less than a few years of that insurance increase.",
            "Why is racing so deadly? Every factor that turns a mistake into a fatal crash is pushed to the limit at once: very high speed, which multiplies stopping distance and crash force; attention locked on the other car instead of the road; and usually a street full of intersections, driveways, parked cars, and pedestrians who have no idea a race is coming. The people killed in street racing crashes are often not the racers but spectators, passengers, and other drivers. Takeover meetups, where crowds block an intersection so drivers can do donuts and drifts, put spectators within a few feet of a car that is sliding out of control.",
            "Racing is also about pressure, and new drivers get pressured. A car pulls up next to you and revs its engine, or a friend in the passenger seat says, 'Go, go — beat him.' The skill that matters is refusing. Ease off, let the other car go, change lanes or turn off, and if a driver keeps harassing you, call 911 when you're safely stopped. If friends are planning a takeover or a race, don't go and don't ride along — passengers and spectators can be charged as participants, because the law covers anyone who participates 'in any manner.' If you want to drive fast, Texas has legal options: race tracks and supervised track days where speed happens in a controlled place with safety crews."
          ],
          "keyPoints": [
            "TX Transp. Code §545.420 — racing includes any attempt to outdistance or test speed",
            "First offense: Class B misdemeanor (up to 180 days jail, $2,000 fine); prior, intoxication, or open container → Class A",
            "Bodily injury → 3rd-degree felony; serious bodily injury or death → 2nd-degree felony (up to 20 years)",
            "The vehicle is towed and stored, and the owner pays the fees — even if it's your parents' car",
            "Conviction = automatic one-year license suspension plus at least 10 hours of community service (§521.350)",
            "Participating 'in any manner' is an offense — don't race, ride along, or join a takeover"
          ],
          "quiz": [
            {
              "q": "Under TX Transp. Code §545.420, which of these is NOT considered racing?",
              "options": [
                "Two cars accelerating hard from a green light to see who gets to the next intersection first.",
                "A solo attempt to hit 120 mph on an empty frontage road.",
                "Maintaining a steady 5 mph over the speed limit in normal traffic.",
                "A drift meetup that uses a public street as the course."
              ],
              "correct": 2,
              "why": "§545.420 covers attempts to outdistance another vehicle, test speed/endurance, or set a speed record — solo or otherwise. Cruising 5 over with traffic is speeding, not racing. The other three all fit the statutory definition."
            },
            {
              "q": "Your friend is driving his parents' car when police stop him for racing under §545.420. The parents had no idea. What happens to the car?",
              "options": [
                "Nothing — the parents are the registered owners.",
                "The officer releases it to your friend at the scene.",
                "The officer must have it towed to a storage facility, and the owner must pay all towing and storage fees to get it back.",
                "It is held only if drugs were also involved."
              ],
              "correct": 2,
              "why": "§545.420(i) requires the officer to have the vehicle towed and stored (unless it's seized as evidence), and the owner is liable for all removal and storage fees, whether or not they knew."
            },
            {
              "q": "A street race in Texas ends with a bystander seriously injured. The offense is:",
              "options": [
                "Class B misdemeanor (up to 180 days).",
                "Class A misdemeanor (up to 1 year).",
                "Third-degree felony (2 to 10 years in prison).",
                "Second-degree felony (2 to 20 years in prison)."
              ],
              "correct": 3,
              "why": "Under §545.420(h), racing that causes serious bodily injury or death is a second-degree felony. Racing that causes bodily injury that isn't serious is a third-degree felony under §545.420(g). \"I didn't mean to hit anyone\" is irrelevant once you chose to race."
            },
            {
              "q": "You're convicted of racing on a highway. What happens to your driver license under Transportation Code §521.350?",
              "options": [
                "Nothing — license penalties apply only to DWI",
                "It is automatically suspended for one year, and you must do at least 10 hours of community service",
                "You get 2 points but keep driving",
                "It's suspended for 30 days"
              ],
              "correct": 1,
              "why": "A racing conviction automatically suspends the license for one year. If you're under 18, an occupational license during that time is limited to driving between home and school."
            },
            {
              "q": "Your friend is driving and says she's going to race the car next to you at the light. You're in the passenger seat. What's the best move?",
              "options": [
                "Cheer her on — passengers can't get in trouble",
                "Film it for social media",
                "Tell her clearly not to race, and if she won't listen, ask to be let out somewhere safe and don't ride with her again",
                "Stay quiet so you don't embarrass her"
              ],
              "correct": 2,
              "why": "§545.420 makes it an offense to participate 'in any manner,' and passengers die in racing crashes. Speaking up, or getting out, is the safe and legal choice."
            },
            {
              "q": "Which statement about street racing is TRUE?",
              "options": [
                "It's legal on an empty road at night",
                "A solo run to set a top-speed record on a public road can count as racing",
                "It's only illegal if money is bet on it",
                "Only the winner can be charged"
              ],
              "correct": 1,
              "why": "The statute covers attempts to make a vehicle speed record and tests of speed, not just two-car races, on any public road at any time."
            }
          ]
        },
        {
          "id": "11.3",
          "title": "Work zones and the Move Over law",
          "minutes": 15,
          "type": "reading",
          "body": [
            "Texas law treats work zones seriously. Traffic fines for offenses committed in a marked construction or maintenance work zone are doubled when workers are present — speeding, following too close, unsafe lane changes. Causing a crash that injures or kills a worker can lead to criminal charges, including felony charges, on top of civil liability that can be very large.",
            "Work zones are dangerous in ways most teen drivers underestimate, and many of the people hurt in work-zone crashes are drivers and passengers, not just workers. The hazards stack: sudden lane shifts, narrower lanes, concrete barriers inches from your mirror, equipment entering and exiting traffic, and the driver in front of you braking for cones they didn't see until the last second. Phone glances that you \"get away with\" on an empty highway turn into rear-end crashes in a work zone almost immediately.",
            "The TX Move Over / Slow Down law (Transp. Code §545.157) intersects with work zones constantly. Whenever a stopped vehicle on the shoulder or in a closed lane has activated flashing lights — TxDOT trucks, police, tow, utility — you must either change lanes away from it OR slow to 20 mph below the posted limit (or to 5 mph if the posted limit is under 25). In a work zone, violating this is the kind of mistake that turns a ticket into a criminal case if anyone gets hurt. Treat orange cones the way you'd treat a school zone with kids visible — speed down, phone away, hands at 9-and-3.",
            "Move Over covers more vehicles than most drivers realize. Under §545.157 it applies to stopped police, fire, and EMS vehicles with emergency lights; stopped tow trucks; TxDOT and highway construction or maintenance vehicles using warning lights when no cones or barrier separate them from traffic; utility service vehicles; stopped garbage and recycling trucks working at the roadside; and toll-road vehicles. TxDOT reports that since September 1, 2025, the law also covers certain animal control and parking enforcement vehicles. If you see flashing lights on a vehicle at the edge of the road, assume the law applies.",
            "The penalties were raised because drivers kept hitting people on the shoulder. A first Move Over offense is a fine of $500 to $1,250. A second offense within five years is $1,000 to $2,000, and the court may suspend your license for up to six months. If the violation causes bodily injury to someone, it becomes a Class A misdemeanor — up to a year in jail and a $4,000 fine — and a repeat injury offense is a state jail felony. In a work zone with workers present, other traffic fines are doubled on top of that.",
            "Module 6 covers the signs, flaggers, and safe-driving habits for work zones in detail. The civic part is simple: the people in orange vests and the troopers, tow operators, and paramedics on the shoulder are doing their jobs a few feet from traffic so the rest of us can drive safely. Giving them a lane, or a big cut in speed, costs you a few seconds. Not doing it can cost someone their life."
          ],
          "keyPoints": [
            "Texas doubles traffic fines in work zones when workers are present",
            "Injuring or killing a worker can bring felony charges",
            "Work-zone crashes injure and kill drivers and passengers, not just workers",
            "TX Move Over §545.157: change lanes OR slow to limit-minus-20 (or 5 mph if the limit is under 25)",
            "Move Over covers police, fire, EMS, tow, TxDOT, construction, utility, garbage, and toll vehicles with lights on",
            "Move Over fines: $500–$1,250 first; $1,000–$2,000 repeat; Class A misdemeanor if someone is injured",
            "Phone away, speed down, no exceptions"
          ],
          "quiz": [
            {
              "q": "You're cited for going 15 over in an active work zone with workers present. The base fine would normally be $200. What do you actually pay?",
              "options": [
                "$200 — the base fine.",
                "$300 — base plus a 50% work-zone surcharge.",
                "$400 — fines are doubled when workers are present.",
                "$1,000 — work zones carry a flat penalty."
              ],
              "correct": 2,
              "why": "Texas doubles traffic fines in a work zone when workers are present. $200 becomes $400. If you injure a worker, the case can move beyond a fine to criminal charges."
            },
            {
              "q": "You're on a 65-mph TX freeway and a TxDOT crash-attenuator truck is parked on the shoulder with amber lights flashing. The left lane is occupied. Per TX Transp. Code §545.157, you must:",
              "options": [
                "Maintain 65 — the truck is on the shoulder.",
                "Slow to 45 mph (limit minus 20) until you're past.",
                "Stop and wait for the truck to move.",
                "Honk to warn the truck you're coming."
              ],
              "correct": 1,
              "why": "§545.157 requires you to either move over OR slow to 20 below the posted limit when any vehicle with activated flashing lights is on the shoulder. If you can't safely change lanes, slowing to 45 satisfies the law. Maintaining 65 next to a stopped TxDOT crew is exactly what the statute was passed to prevent."
            },
            {
              "q": "What is the fine range for a first violation of the Texas Move Over / Slow Down law when no one is hurt?",
              "options": [
                "Up to $200",
                "$500 to $1,250",
                "$25 to $99",
                "There is no fine for a first offense"
              ],
              "correct": 1,
              "why": "Under §545.157(c), a first offense is a fine of $500 to $1,250. A repeat within five years is $1,000 to $2,000, and causing bodily injury makes it a Class A misdemeanor."
            },
            {
              "q": "A city garbage truck is stopped at the curb on a 30-mph street with its warning lights on, and there's only one lane in your direction. What does Move Over require?",
              "options": [
                "Nothing — Move Over is only for police and ambulances",
                "Slow to 10 mph (20 below the 30-mph limit) while passing",
                "Honk and pass at the speed limit",
                "Stop until the truck leaves"
              ],
              "correct": 1,
              "why": "Stopped garbage and recycling trucks working at the roadside are covered. If you can't move over a lane, slow to 20 mph below the posted limit — here, 10 mph."
            },
            {
              "q": "A driver who violates the Move Over law and injures a tow-truck operator faces:",
              "options": [
                "A warning",
                "Only the normal $500–$1,250 fine",
                "A Class A misdemeanor, with up to a year in jail and a $4,000 fine",
                "Traffic school"
              ],
              "correct": 2,
              "why": "When a Move Over violation results in bodily injury, §545.157(c)(2) makes it a Class A misdemeanor. A repeat injury offense is a state jail felony."
            }
          ]
        },
        {
          "id": "11.4",
          "title": "Traffic stops — your rights, the officer's duties (CSEA)",
          "minutes": 15,
          "type": "reading",
          "media": [
            {
              "kind": "video",
              "title": "Flashing Lights — Community Safety Education Act video",
              "provider": "Texas Department of Licensing and Regulation",
              "url": "https://youtu.be/wn9NegqFqlk",
              "embedUrl": "https://www.youtube.com/embed/wn9NegqFqlk",
              "durationSec": 965,
              "required": true,
              "requirement": "Education Code §1001.109 — demonstration of proper actions during a traffic stop",
              "sourcePage": "https://www.tdlr.texas.gov/driver/curriculum-resources.htm"
            }
          ],
          "body": [
            "The Community Safety Education Act (Senate Bill 30, 2017) requires every Texas driver education course to teach traffic-stop interactions — your rights, your responsibilities, and the officer's duties. The legal basis is Texas Education Code §1001.109. It exists because most people only learn how a traffic stop works while in the middle of one, which is the worst possible time. The point is to make the next five minutes predictable for both sides.",
            "When you see the lights: signal, slow, and pull over to the right shoulder as soon as it's safe. If you're on a freeway, the nearest well-lit shoulder or exit is fine — you don't have to stop in a dangerous spot. Put it in park, turn off the engine, turn on your interior light if it's dark, lower the driver's window, and put both hands visibly on the wheel. Don't reach for your wallet, registration, or phone until the officer asks. Tell the officer if you have a License to Carry and where the firearm is. You must provide your license, registration, and proof of insurance on request. You do not have to answer questions like \"do you know why I stopped you?\" — a polite \"I'd rather not guess, officer\" is legal and fine.",
            "The officer has duties too. Peace officers enforce traffic and criminal laws to keep roads safe, and they are trained to approach every stop with caution because they can't know who is in the car. Under the CSEA curriculum, officers are expected to identify themselves, explain the reason for the stop, and conduct themselves professionally. You may politely ask why you were stopped and ask for the officer's name and badge number, and you may record the interaction as long as you don't interfere. If you believe the officer acted improperly, the time to fight that is later — through a complaint to the agency or a court challenge to the citation. Arguing on the shoulder of I-35 has never once helped anyone's case, and it has gotten people hurt.",
            "Required activity: watch \"Flashing Lights,\" the official Community Safety Education Act video produced for TDLR with DPS, the Texas Commission on Law Enforcement, and the Texas Education Agency (about 16 minutes). It is posted on TDLR's YouTube channel at youtu.be/wn9NegqFqlk. The video shows two versions of the same traffic stop — one full of common mistakes by both sides and one done the right way — and walks through the proper actions for drivers, passengers, and officers. Watch it with your parent-instructor and talk through what changed between the two stops.",
            "Know the identification law. Texas Transportation Code §521.025 requires you to carry your driver license while driving and to show it when a peace officer asks. Under Penal Code §38.02, it is an offense to give a false name, address, or date of birth to an officer who has lawfully detained or arrested you, and a driver who is lawfully stopped and doesn't show a license must give their name, license number, address, and date of birth when asked. Passengers generally don't have to identify themselves unless they are lawfully arrested, but they must never give false information, and everyone should keep their hands visible and follow lawful instructions, such as staying in the car or stepping out.",
            "Know the rules about questioning and searches. You have the right to remain silent about where you're going or what you've been doing, and you can say so politely. If an officer asks to search your car, you may say, 'I don't consent to a search.' An officer may still search if they have probable cause or another legal basis; if that happens, do not physically resist or argue — state that you don't consent and let a court sort it out later. If you receive a citation, signing it is a promise to appear in court or pay, not an admission of guilt, and refusing to sign can lead to arrest. Both sides have consequences for failing to follow the law: a driver who flees, resists, or lies can face criminal charges, and an officer who violates someone's rights can face discipline and lawsuits.",
            "How and where to file a complaint or a compliment. Texas law requires every law enforcement agency to have a process for receiving complaints and compliments about its officers and to tell the public how to use it. Note the officer's name, badge number, agency (city police, county sheriff, constable, or Texas DPS), and the date, time, and location — the citation itself lists much of this. Then contact that agency: most have an online form, an email address, or an internal affairs or professional standards office, and you can also file in person or by mail. Compliments go through the same channels and matter; agencies use them in officer evaluations. If you think a citation was wrong, contest it in the court listed on the ticket."
          ],
          "keyPoints": [
            "Required by the Community Safety Education Act (SB 30, 2017) / Education Code §1001.109",
            "Watch TDLR's \"Flashing Lights\" CSEA video (about 16 min) — youtu.be/wn9NegqFqlk",
            "Drivers must show a license on request (§521.025); never give an officer false identifying information (Penal Code §38.02)",
            "You may decline consent to a search — but never physically resist; signing a citation is not an admission of guilt",
            "File complaints or compliments with the officer's agency: name, badge number, date, time, place",
            "Pull over safely, park, kill engine, interior light on, window down, hands on wheel",
            "Disclose License to Carry and firearm location if applicable",
            "You must show license/registration/insurance; you don't have to guess at violations",
            "You can record (TX = one-party consent); fight bad stops in court, not on the shoulder"
          ],
          "quiz": [
            {
              "q": "Per the Community Safety Education Act curriculum (Education Code §1001.109), which of these are you legally required to provide during a TX traffic stop?",
              "options": [
                "Your driver's license, vehicle registration, and proof of insurance.",
                "A verbal explanation of where you were going and why.",
                "Consent to search your vehicle if the officer asks.",
                "Your social media passwords if requested."
              ],
              "correct": 0,
              "why": "The §1001.109 traffic-stop curriculum lists license, registration, and proof of insurance as the documents you must produce on request. You are not required to explain your destination, consent to a search, or hand over passwords. Politely declining to answer non-required questions is legal."
            },
            {
              "q": "You have a TX License to Carry and a pistol in the glove box. An officer pulls you over. What does the CSEA curriculum recommend?",
              "options": [
                "Say nothing about the firearm unless directly asked.",
                "Hand the officer your LTC and reach for the pistol so they can see it.",
                "Inform the officer that you have an LTC and where the firearm is located, then keep your hands on the wheel.",
                "Get out of the car with hands raised to defuse the situation."
              ],
              "correct": 2,
              "why": "CSEA training and TX best practice: disclose the LTC and firearm location verbally, keep hands visible on the wheel, and let the officer direct any further movement. Reaching toward a firearm — even to hand it over — escalates the stop dangerously. Exiting the car uninvited is also a bad idea."
            },
            {
              "q": "You believe the officer who cited you was rude and the stop was unjustified. Per the CSEA framework, the right course of action is:",
              "options": [
                "Argue your case on the roadside until the officer relents.",
                "Refuse to sign the citation as a form of protest.",
                "Comply at the scene, then file a complaint with the agency and/or contest the citation in court.",
                "Speed off — the stop was illegitimate anyway."
              ],
              "correct": 2,
              "why": "The CSEA curriculum required by §1001.109 emphasizes that the roadside is not the venue for legal arguments. Comply, document (including recording — TX is one-party consent), and use the agency complaint process or court for any remedy. Refusing to sign in TX can itself be an arrestable offense."
            },
            {
              "q": "You're the driver in a lawful traffic stop and you left your license at home. The officer asks for your name, license number, address, and date of birth. Under Penal Code §38.02, you must:",
              "options": [
                "Refuse — you only have to talk to a lawyer",
                "Give the information truthfully; refusing or giving false information is an offense",
                "Give a friend's name so you don't get a ticket",
                "Only give your first name"
              ],
              "correct": 1,
              "why": "A lawfully detained driver who doesn't display a license must give their name, license number, residence address, and date of birth on request, and giving false information to an officer who has detained you is a separate offense."
            },
            {
              "q": "An officer asks if they can search your car. You don't want them to. What is the lawful, safe response?",
              "options": [
                "Physically block the door",
                "Calmly say, \"I don't consent to a search,\" and if the officer searches anyway, don't resist — challenge it later",
                "Drive away",
                "Argue loudly until the officer gives up"
              ],
              "correct": 1,
              "why": "You may decline consent. An officer with probable cause can search anyway, and resisting puts everyone at risk. The legality of a search is decided later, in court."
            },
            {
              "q": "An officer helped you safely after a crash and you want to thank them officially. How do you submit a compliment?",
              "options": [
                "You can't — agencies only take complaints",
                "Contact the officer's agency (online form, email, phone, or in person) with the officer's name or badge number, date, time, and location",
                "Post it on the officer's personal social media",
                "Mail it to TDLR"
              ],
              "correct": 1,
              "why": "Texas law enforcement agencies must have a process for both complaints and compliments and must tell the public how to use it. Compliments go to the officer's agency, just like complaints."
            }
          ]
        },
        {
          "id": "11.6",
          "title": "Recreational water safety — boating laws and the TPWD video",
          "minutes": 30,
          "type": "reading",
          "media": [
            {
              "kind": "video",
              "title": "Never Happens: True Stories from Texas Boaters and Swimmers",
              "provider": "Texas Parks and Wildlife Department",
              "url": "https://youtu.be/-qZJXEPh6PA",
              "embedUrl": "https://www.youtube.com/embed/-qZJXEPh6PA",
              "durationSec": 636,
              "required": true,
              "requirement": "POI-DE 11.1.5(A) — recreational water safety video from Texas Parks and Wildlife",
              "sourcePage": "https://www.tdlr.texas.gov/driver/curriculum-resources.htm"
            }
          ],
          "body": [
            "Why does a driver education course talk about boats and swimming? Because the Texas Legislature decided that the choices that keep you alive on the road — staying sober, buckling up, paying attention, and respecting conditions — are the same ones that keep you alive on the water, and that teenagers in driver education are the right audience to hear it. Texas has thousands of miles of rivers, more than a hundred major lakes and reservoirs, and hundreds of miles of Gulf coastline, and every summer people drown in them. Drowning is the cause of death in about three out of four recreational boating deaths in the U.S., and nearly nine out of ten of those who drowned were not wearing a life jacket.",
            "Required activity: watch the Texas Parks and Wildlife Department video \"Never Happens: True Stories from Texas Boaters and Swimmers\" (10 minutes 36 seconds). It is the recreational water safety video TDLR requires in every Texas driver education course, and it is posted by TPWD at youtu.be/-qZJXEPh6PA. Young Texans tell, in their own words, what happened on days that started as a party at the lake or a float on the river. Watch the whole video, ideally with your parent-instructor, and then answer the questions in this chapter. A companion video, \"Beautiful But Gone,\" tells the same kind of stories from parents' point of view.",
            "Life jackets are the single most effective piece of water safety gear, and Texas law sets clear rules. On any recreational boat under 26 feet long, children younger than 13 must wear a U.S. Coast Guard-approved life jacket whenever the boat is underway — and that includes drifting, not just running with the motor on. Everyone else on board must have a properly fitting, Coast Guard-approved life jacket that is easy to reach, not buried in a locker. Anyone on a personal watercraft (PWC, such as a Jet Ski or WaveRunner) must wear one, and inflatable life jackets are not approved for PWC riders or for people being towed on skis, tubes, or wakeboards. A life jacket only works if it's on you before you hit the water; accidents happen too fast to put one on.",
            "Texas also requires boater education. If you were born on or after September 1, 1993, you must pass a TPWD-approved boater education course (or an equivalency exam) before operating a personal watercraft, a motorboat with more than 15 horsepower, or a sailboat over 14 feet, unless a qualified adult is on board. You must be at least 13 to operate one of these alone, and you must carry your boater education card and a photo ID. Children under 13 may not operate a PWC unless an adult 18 or older is on board. Courses are offered in classrooms and online.",
            "Personal watercraft have extra rules because they are fast, hard to steer at low throttle, and often driven by beginners. In Texas it is illegal to operate a PWC between sunset and sunrise. Within 50 feet of another boat, a PWC, a person in the water, a dock, an object, or the shore, you may go only at headway speed — just fast enough to steer, without making a wake. If a boat or PWC has an engine cut-off switch, the operator must attach the lanyard to their body or clothing (or carry the wireless fob) so the engine stops if they fall off. And just like on the road, the person at the controls is responsible for watching where they are going and for the safety of everyone around them.",
            "Alcohol is the leading known factor in fatal boating accidents, and on the water its effects get worse. Sun, wind, glare, noise, and the motion of the boat cause fatigue that makes a drink hit harder. Texas law treats boating while intoxicated (BWI, Penal Code §49.06) much like driving while intoxicated: \"intoxicated\" means a blood alcohol concentration of 0.08 or more, or not having the normal use of your mental or physical faculties, and a first offense is a misdemeanor that can bring jail time and a fine. Game wardens patrol Texas lakes and can stop and inspect any boat. If you are arrested for BWI on a boat with 50 horsepower or more and refuse a breath or blood test, your driver license can be suspended — 180 days for a first refusal. And of course, anyone under 21 may not legally drink at all.",
            "Safe operation follows a few basic rules. Check the weather before you go and head in at the first sign of lightning or high wind. Don't overload the boat; the capacity plate shows the maximum number of people and weight. Keep a sharp lookout and keep to the right when meeting another boat head-on. Keep people away from the back of the boat while the engine is running, where propellers and carbon monoxide from the exhaust can kill. If you are involved in a boating accident, Texas law requires you to stop, give aid, and exchange information, and to report the accident to a game warden or local law enforcement if someone dies or disappears, is injured beyond first aid, or there is more than $2,000 in damage.",
            "Many drownings involve no boat at all. Learn to swim well, and never swim alone. When children are in or near water, assign a \"water watcher\" — one adult whose only job is to watch them, with no phone. Lakes and rivers hide drop-offs, currents, cold water, and underwater obstacles, so enter feet first and never dive into water you haven't checked. Rivers can rise fast after rain upstream, even when it's sunny where you are. On the Gulf coast, a rip current can pull a strong swimmer away from shore; don't fight it — swim parallel to the beach until you are out of it, then swim in, or float and wave for help.",
            "Water safety also belongs on the road. Texas has more flood deaths than any other state, and many of them happen when someone drives into a flooded road or low-water crossing. Just six inches of moving water can make a car lose control or stall, about a foot of water can float many vehicles, and two feet of rushing water can carry away most vehicles, including SUVs and pickups. You cannot tell how deep the water is or whether the road under it has washed away. The rule is Turn Around, Don't Drown: find another route or wait. In Texas, driving around a barricade or warning sign placed because water is over the road is a Class B misdemeanor (Transportation Code §472.022).",
            "Put it all together and water safety sounds a lot like the rest of this course. Wear the safety equipment every time. Learn the rules before you operate anything with a motor. Keep alcohol away from anyone at the controls. Watch the conditions and respect them. And when you're responsible for other people, especially children, give them your full attention. The video's title is the excuse almost everyone in it once believed: it never happens — until the day it does."
          ],
          "keyPoints": [
            "Required: watch TPWD's \"Never Happens\" water safety video (10:36) — youtu.be/-qZJXEPh6PA",
            "Under 13 must wear a life jacket on a boat under 26 ft while underway; everyone needs an accessible one",
            "PWC riders must wear a life jacket; inflatables are not approved for PWC or towed sports",
            "Born on or after Sept. 1, 1993: boater education required for PWCs, boats over 15 hp, and sailboats over 14 ft",
            "No PWC between sunset and sunrise; headway speed within 50 feet of boats, people, docks, and shore",
            "BWI (Penal Code §49.06) uses the same 0.08 / normal-faculties test as DWI; refusing a test can suspend your driver license",
            "Report boating accidents with death, injury beyond first aid, or over $2,000 damage",
            "Turn Around, Don't Drown — 2 feet of moving water can sweep away most vehicles"
          ],
          "quiz": [
            {
              "q": "On a 20-foot ski boat drifting in the middle of a Texas lake with the engine off, who must be wearing a life jacket?",
              "options": [
                "No one, because the boat isn't moving under power",
                "Every child younger than 13, because the boat is still underway when drifting",
                "Only the person driving",
                "Only people who can't swim"
              ],
              "correct": 1,
              "why": "On boats under 26 feet, children under 13 must wear a Coast Guard-approved life jacket while the boat is underway, and drifting counts. Everyone else must have one within easy reach."
            },
            {
              "q": "You were born in 2010 and want to drive your family's 90-horsepower boat by yourself. What does Texas require?",
              "options": [
                "Nothing — a driver license covers boats",
                "You must be at least 13, pass a TPWD-approved boater education course, and carry your boater education card and photo ID",
                "You must be 18",
                "Only a parent's written permission"
              ],
              "correct": 1,
              "why": "Anyone born on or after September 1, 1993 needs boater education to operate a boat over 15 hp. You must be 13 to operate alone."
            },
            {
              "q": "Which life jacket is NOT approved for riding a personal watercraft?",
              "options": [
                "A Coast Guard-approved foam vest",
                "An inflatable life jacket",
                "A properly fitting Type III vest",
                "A Coast Guard-approved jacket with a PWC rating"
              ],
              "correct": 1,
              "why": "Inflatable life jackets are not approved for PWC riders or for people being towed on skis, tubes, or wakeboards."
            },
            {
              "q": "It's 9:30 p.m. and a friend wants to take the Jet Ski out for a quick ride under the moon. Under Texas law:",
              "options": [
                "It's legal if the PWC has lights",
                "It's illegal — PWCs may not be operated between sunset and sunrise",
                "It's legal at headway speed",
                "It's legal if everyone wears a life jacket"
              ],
              "correct": 1,
              "why": "Texas prohibits operating a personal watercraft between sunset and sunrise."
            },
            {
              "q": "What legal limit defines \"intoxicated\" for boating while intoxicated (BWI) in Texas?",
              "options": [
                "0.15 BAC, because boats are slower than cars",
                "0.08 BAC or more, or not having the normal use of mental or physical faculties — the same test as DWI",
                "There is no limit on the water",
                "Only drugs count on the water"
              ],
              "correct": 1,
              "why": "Texas uses the same definition of intoxicated for BWI as for DWI. Refusing a test after a BWI arrest can also suspend your driver license."
            },
            {
              "q": "Your PWC is equipped with an engine cut-off switch lanyard. What must you do with it?",
              "options": [
                "Leave it in the storage compartment",
                "Attach it to your body, clothing, or life jacket so the engine stops if you fall off",
                "Use it only at night",
                "Give it to a passenger to hold"
              ],
              "correct": 1,
              "why": "If a PWC or boat has a cut-off switch, the operator must use it. A rider who falls off can't be run over by — or left behind by — a runaway craft."
            },
            {
              "q": "After heavy rain, the road ahead dips into a low-water crossing covered by moving water about a foot and a half deep. What should you do?",
              "options": [
                "Drive through slowly in a high vehicle",
                "Follow the car ahead that just made it across",
                "Turn around and find another route or wait",
                "Speed through to avoid stalling"
              ],
              "correct": 2,
              "why": "A foot of water can float many vehicles, and two feet of moving water can sweep away most SUVs and pickups. The road under the water may be gone. Turn Around, Don't Drown."
            },
            {
              "q": "You're watching younger cousins swim at a lake. What is the most important thing you can do?",
              "options": [
                "Check your phone between laps",
                "Act as the water watcher — keep your eyes on the children the whole time with no distractions",
                "Let them swim alone in shallow water",
                "Allow diving off the dock into unchecked water"
              ],
              "correct": 1,
              "why": "Drowning is fast and often silent. A dedicated, undistracted water watcher is one of the most effective ways to prevent it."
            }
          ],
          "worked": {
            "setup": "It's the Fourth of July at Lake Travis. Your friend's older brother, 22, has been drinking since noon and wants to drive the family's 200-hp boat back to the marina. The life jackets are in a locker under the seats, and your 10-year-old cousin is on board.",
            "walkthrough": "Wrong way: you go along because 'it's just a boat' and the marina is close. He is likely over 0.08, which is BWI under Penal Code §49.06; sun and waves make the alcohol worse; and if anyone goes into the water, the life jackets in the locker won't help. Your cousin, under 13, is also required to be wearing one while the boat is underway. Right way: put a life jacket on your cousin now and grab one for yourself. Say plainly that he shouldn't drive. If there's a sober adult who has taken boater education, they take the controls; if not, call the marina or a sober friend to come get you, or wait at anchor until someone sober can drive. The video you just watched is made of days that ended differently because nobody said anything."
          },
          "miniScenario": {
            "prompt": "You're floating the Guadalupe River with friends. It's sunny, but clouds have been building upstream all afternoon, and the water is starting to look muddy and move faster. What do you do?",
            "options": [
              "Keep floating — it's sunny here, so the storm doesn't matter.",
              "Get out of the river at the next safe exit point and move to higher ground.",
              "Tie your tubes together so nobody gets separated and keep going."
            ],
            "correct": 1,
            "feedback": {
              "0": {
                "good": false,
                "body": "Rain upstream can raise a river quickly where you are, even under a clear sky. Muddy, faster water is a warning sign."
              },
              "1": {
                "good": true,
                "body": "Right. Rising, muddy, faster water means the river is changing. Get out early and move to higher ground before it becomes dangerous."
              },
              "2": {
                "good": false,
                "body": "Tubes tied together can snag on trees or rocks in fast water and trap people. Getting out of the water is the safe choice."
              }
            }
          }
        },
        {
          "id": "11.7",
          "title": "Litter prevention and clean air — Don't Mess with Texas",
          "minutes": 20,
          "type": "reading",
          "body": [
            "Litter is any trash that ends up somewhere other than an approved place for it — a can tossed from a window, a fast-food bag left at a rest area, a cigarette butt flicked onto the shoulder, or a mattress dumped on a county road. Texas law (Health and Safety Code §365.012) makes it an offense to dispose of litter anywhere that isn't an approved solid-waste site, including on or within 300 feet of a public highway, on a right-of-way, on public or private property, or into the state's lakes, rivers, and coastal waters. Every Texas driver education course must cover litter prevention under Education Code §1001.107.",
            "The penalties depend on how much you dump. Five pounds or less (or five gallons or less) — roughly a bag of fast-food trash — is a Class C misdemeanor, with a fine of up to $500. More than five pounds but less than 500 pounds is a Class B misdemeanor, punishable by up to 180 days in jail and a $2,000 fine. Larger amounts become a Class A misdemeanor, and 1,000 pounds or more is a state jail felony. Throwing a lit cigarette, match, or cigar onto a roadside or open land that starts a fire is a separate offense with its own fine and possible jail time; in a Texas drought, one cigarette can start a grass fire that burns homes.",
            "Litter doesn't only come from people tossing things. A lot of it blows out of pickup beds and trailers. Texas law (Transportation Code chapter 725) requires a vehicle carrying loose material to keep it from blowing or spilling — with sides, a closed tailgate, and a cover that is firmly secured when the load could blow out — and violations carry a fine of $25 to $500. If you're hauling trash, yard waste, or furniture, tie it down and cover it. Road debris isn't just ugly: drivers swerving to avoid objects in the road cause crashes, and a loose object can come through a windshield.",
            "TxDOT's answer is Don't Mess with Texas, a litter-prevention campaign that started in 1986 and became one of the best-known slogans in the state. TxDOT and its partners spend tens of millions of dollars every year picking up litter along state highways — money that could have paved roads or improved safety. Through Don't Mess with Texas you can report a litterer online by giving the license plate, location, and what you saw; the registered owner receives a letter and a litter bag. Groups and families can also adopt a stretch of highway through the Adopt-a-Highway program and help clean it a few times a year.",
            "The harm goes beyond looks. Litter clogs storm drains and adds to flooding, washes into lakes, rivers, and the Gulf, and harms fish, birds, livestock, and wildlife that eat it or get tangled in it. Plastic breaks into tiny pieces that stay in the environment for decades. Communities with a lot of litter attract more of it and more illegal dumping, and they lose property value, tourism, and business. Cleaning it up costs taxpayers — you and your family — every year.",
            "Preventing litter is easy once it's a habit. Keep a trash bag in your car and empty it when you get gas. Never throw anything out the window, including food scraps like apple cores, which attract animals to the roadside where they get hit. Secure and cover any load. Use an ashtray, never the roadside, for cigarettes. Recycle cans, bottles, and paper. And if you see trash at a rest area or a park, pick it up — what you set as the norm, your friends tend to follow.",
            "Cars also affect the environment through what comes out of the tailpipe. Burning gasoline and diesel releases carbon dioxide, along with nitrogen oxides and other pollutants that help form ground-level ozone (smog), which harms lungs, especially in children and people with asthma. Several Texas metro areas have had trouble meeting federal air quality standards for ozone, which is why vehicles registered in the Houston, Dallas–Fort Worth, Austin, and El Paso areas must still pass an emissions test. A car with a lit check-engine light or a smoking exhaust is often polluting far more than it should — getting it fixed protects the air and usually saves fuel.",
            "The way you drive changes how much fuel you burn. Fast starts, hard braking, and speeding can lower gas mileage by roughly 15 to 30 percent at highway speeds, and fuel economy drops quickly above about 50 mph. Accelerate smoothly, keep a steady speed, look ahead so you can coast instead of braking, keep tires properly inflated, take extra weight out of the trunk, don't idle for long periods, and combine errands into one trip. Walking, biking, carpooling, and public transit cut pollution further. These habits are the same smooth, planned driving that keeps you safe — and they save you money every time you fill up.",
            "Taking care of Texas roads and air is part of being a responsible driver, along with obeying traffic laws and respecting other road users. The personal benefits add up: you save money on fuel and avoid fines, your community stays cleaner and safer, and the air your family breathes is healthier. Don't mess with Texas is more than a slogan; it's a law and a habit."
          ],
          "keyPoints": [
            "Litter = trash disposed anywhere that isn't an approved site, including within 300 feet of a highway (Health & Safety Code §365.012)",
            "5 lbs or less: Class C (up to $500); over 5 to under 500 lbs: Class B (up to 180 days + $2,000); 1,000+ lbs: state jail felony",
            "A lit cigarette that starts a fire is a separate offense",
            "Loads must be contained and covered so they can't blow or spill (Transp. Code ch. 725): $25–$500",
            "Don't Mess with Texas (TxDOT, since 1986): report litterers by license plate; Adopt-a-Highway",
            "Litter costs taxpayers, harms wildlife and water, and causes road hazards",
            "Vehicle exhaust contributes to ozone; emissions tests are still required in major Texas metro areas",
            "Smooth driving, steady speeds, proper tire pressure, and combined trips save fuel and cut pollution"
          ],
          "quiz": [
            {
              "q": "Under Texas law, tossing a fast-food bag (under five pounds) out of your car window on the highway is:",
              "options": [
                "Legal if no officer sees it",
                "A Class C misdemeanor with a fine of up to $500",
                "Only a warning for a first offense",
                "A felony"
              ],
              "correct": 1,
              "why": "Health and Safety Code §365.012 makes disposing of five pounds or less of litter a Class C misdemeanor, punishable by a fine of up to $500."
            },
            {
              "q": "You're hauling bags of yard waste in an open pickup bed on the freeway. What does Texas law require?",
              "options": [
                "Nothing, as long as you drive under the speed limit",
                "The load must be contained and covered so it can't blow or spill out",
                "Only commercial trucks must cover loads",
                "You need a special permit"
              ],
              "correct": 1,
              "why": "Transportation Code chapter 725 requires loose loads to be contained and covered when they could blow or spill. A violation is a $25–$500 fine, and lost loads cause crashes."
            },
            {
              "q": "What is \"Don't Mess with Texas\"?",
              "options": [
                "A Texas Rangers recruiting slogan",
                "TxDOT's litter-prevention campaign, which also lets you report litterers by license plate",
                "A speeding enforcement program",
                "A tourism ad for state parks"
              ],
              "correct": 1,
              "why": "TxDOT launched the campaign in 1986. You can report a litterer with the plate number and location, and the owner gets a letter and a litter bag."
            },
            {
              "q": "Why is throwing a lit cigarette out the window especially dangerous in Texas?",
              "options": [
                "It isn't — cigarettes burn out on pavement",
                "It can start a grass fire on dry roadsides, and causing a fire this way is a separate offense",
                "It only matters in state parks",
                "It damages the paint of the car behind you"
              ],
              "correct": 1,
              "why": "Dry grass along Texas roads ignites easily in drought. Discarding lighted litter that starts a fire is a specific offense under §365.012(a-1)."
            },
            {
              "q": "Which driving habit saves the most fuel and reduces pollution?",
              "options": [
                "Fast starts to get up to speed quickly",
                "Smooth acceleration, steady speeds, and looking ahead so you can coast instead of braking hard",
                "Idling the car to keep the A/C cold while waiting",
                "Driving 80 mph to spend less time on the road"
              ],
              "correct": 1,
              "why": "Aggressive driving can lower highway gas mileage by roughly 15–30%, and mileage drops quickly at higher speeds. Smooth driving is also safer driving."
            },
            {
              "q": "Why do vehicles in the Houston, Dallas–Fort Worth, Austin, and El Paso areas still need emissions tests?",
              "options": [
                "To check tire tread",
                "Because vehicle exhaust contributes to ground-level ozone (smog), and those areas must meet federal air quality standards",
                "To verify insurance",
                "Emissions tests were eliminated statewide"
              ],
              "correct": 1,
              "why": "Exhaust pollutants help form ozone, which harms lungs. Emissions testing continues in counties with air quality problems even though most safety inspections ended in 2025."
            },
            {
              "q": "Which of these is NOT a real cost of roadside litter?",
              "options": [
                "Taxpayer money spent on cleanup",
                "Clogged storm drains and polluted waterways",
                "Crashes caused by debris in the road",
                "Lower vehicle registration fees"
              ],
              "correct": 3,
              "why": "Litter costs money, harms water and wildlife, and creates road hazards. It does nothing to lower anyone's fees."
            }
          ],
          "worked": {
            "setup": "You and three friends grab food after a game and eat in the car on the way home on FM 1960. When you're done, a friend rolls down the window to toss the bag and cups. Another friend is about to flick a cigarette out the window.",
            "walkthrough": "Wrong way: you let it go — 'everyone does it.' The bag and cups are litter within 300 feet of a highway, a Class C misdemeanor with a fine of up to $500, and the cigarette could start a grass fire on a dry shoulder, which is a separate offense. A driver behind you can report your plate to Don't Mess with Texas, and the letter goes to your parents, who own the car. Right way: keep a trash bag in the car, hand it back, and toss it at the next gas station. Ask your friend to put the cigarette out in a cup with a little water. It takes ten seconds and costs nothing."
          }
        },
        {
          "id": "11.5",
          "title": "Module 11 checkpoint",
          "minutes": 30,
          "type": "checkpoint",
          "exam": [
            {
              "q": "Human trafficking is best defined as:",
              "options": [
                "Smuggling people across borders for profit",
                "Using force, fraud, or coercion to make someone perform labor or commercial sex",
                "Any illegal travel arrangement",
                "Online predatory grooming only"
              ],
              "correct": 1
            },
            {
              "q": "National Human Trafficking Hotline:",
              "options": [
                "911",
                "1-800-222-1222",
                "1-888-373-7888",
                "1-800-TXTRAF1"
              ],
              "correct": 2
            },
            {
              "q": "Under §545.420, racing on a TX highway first offense:",
              "options": [
                "Class C ticket",
                "Class B misdemeanor (up to 180 days)",
                "Class A misdemeanor (up to 1 year)",
                "Felony"
              ],
              "correct": 1
            },
            {
              "q": "Racing causing death:",
              "options": [
                "Class A misdemeanor",
                "3rd-degree felony",
                "2nd-degree felony (up to 20 years)",
                "1st-degree felony"
              ],
              "correct": 2
            },
            {
              "q": "Texas work-zone fine when workers are present:",
              "options": [
                "No change",
                "Plus 50%",
                "Doubled",
                "Tripled"
              ],
              "correct": 2
            },
            {
              "q": "Move Over law: stopped flashing-light vehicle on shoulder, you must change lanes OR slow to:",
              "options": [
                "Limit minus 5",
                "Limit minus 10",
                "Limit minus 20 (or 5 mph if the limit is under 25)",
                "A complete stop"
              ],
              "correct": 2
            },
            {
              "q": "CSEA documents you MUST produce at a TX traffic stop:",
              "options": [
                "License + registration + insurance",
                "License only",
                "License + travel itinerary",
                "License + social media passwords"
              ],
              "correct": 0
            },
            {
              "q": "With an LTC and pistol in glove box, the CSEA recommendation is:",
              "options": [
                "Stay silent unless asked",
                "Inform officer verbally; keep hands on wheel",
                "Hand officer the pistol",
                "Exit the vehicle"
              ],
              "correct": 1
            }
          ]
        }
      ]
    },
    {
      "id": "M12",
      "num": 12,
      "title": "Personal Responsibilities",
      "blurb": "Anatomical gifts at DPS and the TX Driving with Disabilities voluntary registry.",
      "chapters": [
        {
          "id": "12.1",
          "title": "Anatomical gifts — the donor question at DPS",
          "minutes": 15,
          "type": "reading",
          "body": [
            "When you apply for or renew a Texas driver's license, you are asked one question that the legislature considered important enough to write into Transportation Code §521.401: do you want to register as an organ, eye, and tissue donor? Saying yes adds you to the Donate Life Texas registry and puts a small heart symbol on your license. Saying no, or skipping the question, leaves you off the registry — your family would be asked at the time of death, which is a hard conversation to have in an ICU waiting room.",
            "One donor can save up to 8 lives through organ donation (heart, lungs, liver, kidneys, pancreas, intestines) and improve 75 or more through tissue and cornea donation. According to Donate Life Texas, about 13 people in the United States die every day waiting for the organ they need, and 44% of Texans haven't registered yet. All costs of organ, eye, and tissue donation are covered by the recovery organization once death is declared and donation is authorized — the family still pays for the funeral itself, as it would anyway. Donation does not interfere with funeral plans; an open-casket funeral or viewing is still possible.",
            "A few myths worth dispelling because they actually change people's answers. Doctors do not \"give up sooner\" on registered donors — saving your life is always the top priority for doctors, nurses, paramedics, and emergency personnel, and your donor status plays no part in your care. Donation only becomes an option after every lifesaving effort has been exhausted and death has been declared. All major religions support donation as a charitable act or treat it as a personal choice. And you are not \"too unhealthy\" to register — medical suitability is decided at the time of donation, not when you check the box. Organs are matched by medical need and United Network for Organ Sharing (UNOS) rules, never by wealth or fame.",
            "Why this is in your driver education course: Texas Education Code §1001.108 requires every driver education course to include information on anatomical gifts — what the registry is, how to join, and what it means — so you can make an informed choice before you face the question at the license counter.",
            "Teens can register. Texans ages 15 to 17 can register as donors beginning when they apply for a learner license or first driver license, and they don't need a parent's permission to register. But until you turn 18, a parent or guardian must affirm the decision if donation ever becomes possible. Once you are 18 or older, your registration is legal authorization for donation, and no other person can overturn it. That's why it's worth talking to your family now — either way, they should know what you want.",
            "You don't have to decide at the counter. You can register (or update your choice) any time online at DonateLifeTexas.org, not only when you apply for or renew your license. Donate Life Texas, which keeps the registry, is funded by charitable contributions, including optional donations Texans can add when they apply for or renew a license or ID card. Saying no, or skipping the question, never affects whether you get your license."
          ],
          "keyPoints": [
            "TX Transp. Code §521.401 — the donor question is asked when you apply for or renew a license or ID",
            "Education Code §1001.108 requires driver education to cover anatomical gifts",
            "Saying yes registers you with Donate Life Texas; a heart appears on your license",
            "1 donor: up to 8 lives saved (organs) + 75 or more improved (tissue/cornea)",
            "About 13 people in the U.S. die each day waiting for an organ",
            "Ages 15–17 can register without parent permission, but a parent/guardian must affirm donation until you're 18",
            "At 18+, your registration is legal authorization that no one else can overturn",
            "No cost to the family for donation, open-casket funerals still possible, no effect on your medical care"
          ],
          "quiz": [
            {
              "q": "When you check \"yes\" to the donor question at a TX driver's license office, what actually happens (per §521.401)?",
              "options": [
                "Nothing — it's a survey question only.",
                "You're added to the Donate Life Texas registry and a donor symbol is printed on your license.",
                "Your family is automatically required to donate your organs at death.",
                "You sign away rights to refuse future medical treatment."
              ],
              "correct": 1,
              "why": "§521.401 establishes the registry mechanism: a \"yes\" registers you with Donate Life Texas and adds the heart symbol to your license. It does not bind your family in advance of consent procedures, and it has zero effect on your living medical care."
            },
            {
              "q": "A friend tells you they're not registering as a donor because \"doctors won't try as hard to save you if they know.\" The accurate response is:",
              "options": [
                "They have a point — better to leave the question blank.",
                "Saving your life is always the top priority; donor status plays no part in your care, and donation is only considered after lifesaving efforts are exhausted.",
                "It's only true at smaller hospitals.",
                "True, but the lives saved make it worth it."
              ],
              "correct": 1,
              "why": "This is the most common myth and it's false. Donate Life Texas is explicit: every effort is made to save your life and no consideration is given to your registration status. Donation becomes an option only after lifesaving efforts have been exhausted and death has been declared."
            },
            {
              "q": "One registered organ donor can potentially save or improve approximately how many lives?",
              "options": [
                "1 — the recipient of the heart.",
                "2 to 3 — close family members only.",
                "Up to 8 saved through organs, plus up to 75 improved through tissue and cornea.",
                "Around 1,000 — donations are pooled."
              ],
              "correct": 2,
              "why": "Up to 8 lives saved through solid organ donation (heart, lungs, liver, two kidneys, pancreas, intestines) and 75 or more improved through tissue and cornea donation. The reason TX asks the question at every application and renewal is this multiplier — and the roughly 13 people in the U.S. who die each day waiting."
            },
            {
              "q": "Maya is 16 and registers as a donor when she gets her provisional license. Which statement is accurate under Texas practice?",
              "options": [
                "She can't register until she's 18.",
                "She needed a parent's signature to register.",
                "She can register without parent permission, but until she's 18 a parent or guardian must affirm donation if it ever becomes possible.",
                "Her registration is fully binding and her parents have no role."
              ],
              "correct": 2,
              "why": "Texans 15–17 can register starting with their learner or first driver license, without parent permission. Until 18, a parent or guardian affirms the decision. At 18 and older, the registration is legal authorization that no one else can overturn."
            },
            {
              "q": "Which Texas law requires driver education courses to teach about anatomical gifts?",
              "options": [
                "Penal Code §49.04",
                "Education Code §1001.108",
                "Transportation Code §545.351",
                "Health and Safety Code §481.115"
              ],
              "correct": 1,
              "why": "Education Code §1001.108 requires driver education courses to include information on anatomical gifts. Transportation Code §521.401 is the separate rule that puts the donor question on the license application."
            },
            {
              "q": "Your family worries that donation would cost them money or rule out an open-casket funeral. What's accurate?",
              "options": [
                "The family pays for the organ recovery surgery.",
                "Donation costs the family nothing, and an open-casket funeral is still possible.",
                "Open-casket funerals are never possible after donation.",
                "Insurance must approve donation first."
              ],
              "correct": 1,
              "why": "The recovery organization covers all donation costs once death is declared and donation is authorized; the family pays only for the funeral itself, as they would anyway. The donor's body is carefully prepared, so an open-casket funeral or viewing remains possible."
            }
          ]
        },
        {
          "id": "12.2",
          "title": "Driving with Disabilities — the Texas Driving with Disability Program",
          "minutes": 15,
          "type": "reading",
          "body": [
            "The Texas Driving with Disability Program exists to make traffic stops safer for drivers and passengers who communicate differently, and for the officers who stop them. A deaf driver who doesn't respond to a spoken command, an autistic teen who avoids eye contact or repeats a question, or a person with PTSD who startles when a flashlight hits the window can all look to an officer like someone who is resisting or impaired. When the officer knows about the condition before or at the start of the stop, they can slow down, write things down, explain each step, and avoid a misunderstanding that could escalate. Texas Education Code §1001.10161 requires every driver education course to teach this program.",
            "How to participate: the program is completely voluntary, and there are two separate ways to take part. You can have an indicator added to your Texas driver license or state ID card through the Texas Department of Public Safety (DPS). And you can have the information added to your vehicle's registration record through the Texas Department of Motor Vehicles (TxDMV), so it shows up when an officer runs the license plate. You can do one or both. A parent or guardian can help a teen apply, and nobody is ever required to disclose a condition.",
            "Which diagnoses may count as a communication impediment? The program recognizes two groups. The first group is conditions that can slow how quickly a person processes and responds to instructions: autism, brain injury, cerebral palsy, Down syndrome, mild intellectual disability, Parkinson's disease, post-traumatic stress disorder (PTSD), and speech and language disorders such as mutism, stuttering, speech delay, aphasia, and spasmodic dysphonia. The second group is people who are deaf or hard of hearing, who communicate in a different way but have no impairment in understanding. Your doctor decides whether your condition qualifies.",
            "The driver license or ID indicator: ask your doctor to fill out DPS form DL-101, the Physician's Statement, and take it with you to a driver license office when you apply for, renew, or replace your license or ID card. DPS then prints the indicator — \"Communication Impediment\" or \"Deaf/Hard of Hearing\" — on the front of the card. That's where an officer will see it when you hand over your license during a stop.",
            "The vehicle registration record: complete the TxDMV form that fits your situation and present it when you register or renew the vehicle. Form VTR-216 (Communication Impediment) is used for vehicles without a specialty license plate; it must be completed by a licensed physician for a physical condition, or by a physician, licensed psychologist, or non-physician mental health professional for a mental health condition. Form VTR-215 (Deaf Driver Awareness) is used with a specialty license plate. Once on file, the disclosure is attached to the vehicle's registration record in the Texas Law Enforcement Telecommunications System (TLETS), so an officer who runs the plate sees it on their computer before walking up to the car.",
            "Law enforcement is trained for this. Texas peace officers take Texas Commission on Law Enforcement (TCOLE) training on communicating with people who have disabilities and with people who are deaf or hard of hearing. When an officer sees the indicator on a license or a registration alert, they're expected to adjust: speak slowly and clearly, use writing or gestures, avoid sudden movements, and give more time to respond.",
            "If you have a communication impediment, a few extra steps help at any stop. Pull over safely, turn on the interior light at night, and keep your hands visible on the wheel. If you can, let the officer know right away — say it, point to your ear, or show a written card in your visor that explains your condition (tell the officer before reaching for it). Hand over your license with the indicator facing up. If you're a passenger with a disability, the same steps apply. And if you're a driver with a friend or sibling who has one of these conditions, you can help by calmly letting the officer know."
          ],
          "keyPoints": [
            "Required in every Texas driver education course (Education Code §1001.10161); participation is voluntary",
            "Two ways to participate: DPS license/ID indicator and TxDMV vehicle registration record",
            "Qualifying: autism, brain injury, cerebral palsy, Down syndrome, mild intellectual disability, Parkinson's, PTSD, speech and language disorders, and deaf/hard of hearing",
            "DPS form DL-101 (Physician's Statement) → take it to a driver license office",
            "The indicator (\"Communication Impediment\" or \"Deaf/Hard of Hearing\") appears on the FRONT of the license or ID",
            "TxDMV form VTR-216 (no specialty plate) or VTR-215 (specialty plate) puts the disclosure in TLETS with the vehicle registration",
            "An officer who runs the plate sees the alert before approaching the car"
          ],
          "quiz": [
            {
              "q": "Under the Texas Driving with Disability Program, where does the communication impediment indicator appear on a Texas driver license or ID card?",
              "options": [
                "On the back, in the magnetic strip only.",
                "On a separate card that must be carried with the license.",
                "On the front of the license or ID card.",
                "It never appears on the card."
              ],
              "correct": 2,
              "why": "DPS prints \"Communication Impediment\" or \"Deaf/Hard of Hearing\" on the front of the card, where an officer sees it when you hand over your license."
            },
            {
              "q": "Which form does your doctor complete so DPS can add the indicator to your driver license?",
              "options": [
                "Form DL-14A, the license application",
                "Form DL-101, the Physician's Statement",
                "Form VTR-216, the vehicle registration disclosure",
                "Form DE-964, the driver education certificate"
              ],
              "correct": 1,
              "why": "The doctor fills out DL-101, and you take it to a driver license office when you apply for, renew, or replace your license or ID."
            },
            {
              "q": "Which TxDMV form puts a communication impediment on a vehicle's registration record in TLETS when the vehicle does NOT have a specialty license plate?",
              "options": [
                "VTR-216, Communication Impediment",
                "VTR-215, Deaf Driver Awareness",
                "DL-101, Physician's Statement",
                "130-U, Application for Texas Title"
              ],
              "correct": 0,
              "why": "VTR-216 is used without a specialty plate; VTR-215 (Deaf Driver Awareness) is used with a specialty plate. Either places the disclosure with the registration so it appears in TLETS when an officer runs the plate."
            },
            {
              "q": "Which of these conditions may qualify as a communication impediment under the program?",
              "options": [
                "Seasonal allergies",
                "Autism, Parkinson's disease, or a speech disorder such as stuttering",
                "Nearsightedness corrected with glasses",
                "A broken arm"
              ],
              "correct": 1,
              "why": "Qualifying conditions include autism, brain injury, cerebral palsy, Down syndrome, mild intellectual disability, Parkinson's, PTSD, and speech and language disorders, plus deaf and hard of hearing."
            },
            {
              "q": "Is a Texan required to join the Driving with Disability Program if they have a qualifying condition?",
              "options": [
                "Yes, it is required for a license",
                "No, it is voluntary",
                "Only drivers under 18",
                "Only if they own a vehicle"
              ],
              "correct": 1,
              "why": "Both the license indicator and the vehicle registration disclosure are optional. The program exists to help, not to restrict anyone's driving."
            },
            {
              "q": "Your passenger is deaf and you're pulled over. What's the most helpful thing you can do?",
              "options": [
                "Tell your passenger to stay silent no matter what",
                "Keep your hands visible and calmly tell the officer that your passenger is deaf, so the officer can communicate in writing or by gesture",
                "Get out of the car to explain",
                "Say nothing; the officer will figure it out"
              ],
              "correct": 1,
              "why": "Letting the officer know early prevents a misunderstanding, like a passenger not responding to a spoken command, from looking like refusal."
            },
            {
              "q": "A driver who has a qualifying condition wants an officer to know about it BEFORE walking up to the car. Which step does that?",
              "options": [
                "Putting a sticker on the rear window",
                "Telling the insurance company",
                "Filing the TxDMV form so the disclosure is attached to the vehicle registration and shows up in TLETS when the plate is run",
                "Carrying the DL-101 form in the glove box"
              ],
              "correct": 2,
              "why": "The registration disclosure (VTR-216 or VTR-215) appears on the officer's computer when the plate is run, before the approach. The license indicator is seen only when the license is handed over."
            },
            {
              "q": "You have autism and keep a card in your sun visor that explains how you communicate. When an officer reaches your window, what is the safest way to use it?",
              "options": [
                "Tell the officer where the card is and ask before reaching for it",
                "Grab it quickly before the officer arrives",
                "Hold it against the window and stay silent",
                "Leave it in the visor; the card is only for passengers"
              ],
              "correct": 0,
              "why": "Any sudden reach can alarm an officer. Saying where the card is, or pointing, and waiting for an okay keeps the stop calm."
            },
            {
              "q": "Which statement about the Texas Driving with Disability Program is accurate?",
              "options": [
                "Joining it limits where and when you may drive",
                "It gives officers information so they can adjust how they communicate, and it puts no restrictions on your driving",
                "It is available only to drivers who are deaf",
                "Officers must end the stop without a ticket if they see the indicator"
              ],
              "correct": 1,
              "why": "The program is about communication, not restriction. Officers still enforce the law, but they can slow down, write things down, and allow extra time to respond."
            }
          ],
          "worked": {
            "setup": "Jordan, 17, is deaf. Jordan's mother has already had the 'Deaf/Hard of Hearing' indicator added to Jordan's provisional license. One night a patrol car's lights come on behind Jordan on a two-lane road.",
            "walkthrough": "Jordan signals, pulls onto the shoulder, puts the car in park, turns on the dome light, and places both hands on the wheel. Jordan cannot hear the officer's commands, so when the officer reaches the window Jordan points to an ear and shakes their head, then points to the visor where a printed card says 'I am deaf. Please write or gesture. My license is in my wallet in my right pocket.' The officer nods, and Jordan reaches for the wallet slowly. The indicator on the front of the license confirms what Jordan showed. The officer writes on a notepad that a taillight is out, writes a warning, and gestures that Jordan may go. What made it work: Jordan stayed calm, kept hands visible, explained early, and moved only after the officer understood. A family can go one step further and file form VTR-216 or VTR-215 with TxDMV, so the next officer sees the alert before leaving the patrol car."
          },
          "miniScenario": {
            "prompt": "You're driving your cousin, who has a severe stutter and PTSD, home from practice. You get pulled over for rolling a stop sign, and your cousin starts breathing fast as the flashlight hits the window. What do you do?",
            "options": [
              "Tell your cousin to answer for both of you so you can find your license.",
              "Keep your hands on the wheel, tell the officer calmly that your passenger has a condition that makes speaking hard and that loud noises and lights can startle them, then follow the officer's directions.",
              "Get out of the car to explain to the officer away from your cousin."
            ],
            "correct": 1,
            "feedback": {
              "0": {
                "good": false,
                "body": "This puts pressure on the person least able to communicate right now, and searching for papers before you're asked can alarm the officer."
              },
              "1": {
                "good": true,
                "body": "Right. A short, calm explanation gives the officer what they need to adjust: speak slowly, lower the light, and give your cousin time. You stay in control of the driver's part of the stop."
              },
              "2": {
                "good": false,
                "body": "Getting out without being told to can look like a threat. Stay in the car with your hands visible and explain from your seat."
              }
            }
          }
        },
        {
          "id": "12.4",
          "title": "Your license and your insurance — documents, discounts, and staying insurable",
          "minutes": 30,
          "type": "reading",
          "body": [
            "Finishing this course gets you close to a provisional license, but the license is only half of being legal on the road. The other half is staying licensed and staying insurable, and both depend on what you do after the DPS office hands you the card. Texas expects every new driver to understand that the highway transportation system is a privilege that comes with risk, obligations, and consequences. This chapter pulls together the documents you need for the license, how car insurance works for a new driver, how to earn the discounts that lower the price, how to file a claim, and what can cause an insurer to refuse or drop you.",
            "Getting the provisional license takes paperwork, so gather it before your appointment. Plan to bring proof of identity, Social Security number, Texas residency, and U.S. citizenship or lawful presence if DPS doesn't already have them on file; the license part of your DEE-964 driver education certificate; a current Verification of Enrollment and Attendance (VOE) from your school, or a diploma or GED; your Impact Texas Teen Drivers certificate, dated within 90 days of your driving test; your learner license; and proof that the car you will test in is registered and insured. Because you are under 18, a parent or guardian signs your application. Check the DPS website before you go, because appointment rules and document lists change, and one missing paper means a second trip.",
            "Most teens are insured by being added as a driver on a parent's or guardian's policy. Call the insurer when you get your learner license and ask how it handles learners; companies differ, and some add learners at no extra charge until they are licensed. When you get your provisional license, the insurer must be told, and the premium will rise, because young drivers have the highest crash rates and insurance prices follow risk. Never drive a car that isn't insured, and never assume that a friend's policy covers you. Leaving a licensed teen off the policy to save money is a misrepresentation that can lead to a denied claim.",
            "A Texas auto policy is built from up to eight kinds of coverage. Liability, for bodily injury and property damage, pays for harm you cause other people and is the only coverage the law requires, at 30/60/25. Personal injury protection (PIP) pays medical bills and part of lost income for you and your passengers no matter who caused the crash. Medical payments coverage (MedPay) is similar but pays only medical and funeral costs. Uninsured/underinsured motorist coverage (UM/UIM) protects you when the at-fault driver can't pay. Collision repairs your own car after a crash. Comprehensive covers theft, hail, flood, fire, vandalism, and hitting an animal. Towing and labor pays to tow the car or fix it at the roadside, such as a jump-start or a tire change. Rental reimbursement pays for a rental car while yours is being repaired after a covered claim.",
            "Insurers set your premium from risk factors. The biggest for you are age and experience, but they also look at your driving record (tickets and at-fault crashes), the car itself (powerful, expensive, or often-stolen cars cost more to insure), where the car is parked at night, how many miles it is driven, and the coverages and deductibles chosen. A deductible is the amount you pay out of pocket before collision or comprehensive coverage pays the rest. A higher deductible lowers the premium, but you must be able to pay it the day you need a repair.",
            "You can bring the price down, and Texas driver education is one of the tools. Common discounts include a good-student discount, often for a B average, a 3.0 grade point average, or ranking in the top 20 percent of your class; a driver education discount for completing a course like this one; a discount for a TDLR-approved driving safety (defensive driving) course; a student-away-at-school discount when you attend school far from home without a car; multi-car and multi-policy discounts; discounts for safety and anti-theft equipment; and usage-based or telematics programs that track speed, hard braking, late-night driving, and phone handling through an app or a plug-in device. Not every insurer offers every discount, and amounts vary.",
            "The procedure for a discount is simple, and most families skip it. Ask the agent, by phone or through the insurer's app, which discounts apply to a new teen driver. Send the documents they ask for: usually a copy of your driver education certificate, a recent report card or a letter from the school for the good-student discount, and the completion certificate for any driving safety course. Then check the next bill to confirm that each discount appears, and ask again at every renewal, because a good-student discount often has to be renewed with a new report card.",
            "The most valuable discount is not on any list: a clean record. A single speeding ticket can raise a family's premium for several years, and an at-fault crash can raise it more. A conviction for driving while intoxicated can make it hard to buy standard insurance at all, and the state may require an SR-22 filing to prove that you carry coverage. Every safe habit in this course — sober, belted, phone away, within the speed limit — is also the cheapest insurance strategy there is.",
            "If you are in a crash, a claim starts at the scene. Make sure everyone is safe, call 911 if anyone is hurt, and move to a safe place if the cars can be driven. Exchange names, driver license numbers, insurance information, and plate numbers with the other driver. Take photos of both vehicles, the scene, and any injuries, get the names and phone numbers of witnesses, and write down the police report number. Don't argue about fault. Then report the crash to your insurer promptly, because most policies require prompt notice. The insurer opens a claim and assigns an adjuster, who inspects the damage, decides what the policy covers, and pays the repair shop or you, minus any deductible. If another driver hit you, you can file with that driver's insurer or with your own if you carry the coverage.",
            "Insurers can refuse to sell a policy or decline to renew one, and losing coverage can take you off the road. Common reasons are a poor driving record, a suspended or revoked license, a DWI conviction, several at-fault crashes or claims in a short time, unpaid premiums, and false information on an application, such as not listing a teen who lives in the home and drives. In Texas, once a policy has been in effect for 60 days, an insurer generally may cancel it before the term ends only for specific reasons, such as nonpayment, fraud, or the suspension or revocation of a driver's license. A driver who loses coverage may have to buy from a high-risk insurer at a much higher price, and driving uninsured brings the fines and suspensions you learned in Module 1."
          ],
          "keyPoints": [
            "For the provisional license: ID documents, DEE-964 license part, VOE or diploma, ITTD certificate (within 90 days), learner license, and an insured, registered car",
            "Tell the insurer when you get a learner license and again when you are licensed; never leave a licensed teen off the policy",
            "Eight coverages: liability, PIP, MedPay, UM/UIM, collision, comprehensive, towing and labor, rental reimbursement",
            "Rates depend on age, record, the car, location, miles, coverages, and deductibles",
            "Ask for discounts: good student, driver education, driving safety course, away at school, multi-car, safety equipment, telematics",
            "Send the documents (certificate, report card) and check the bill for each discount",
            "A clean record is the biggest long-term discount",
            "After a crash: safety first, exchange information, photos, police report number, then notify the insurer promptly",
            "Coverage can be refused or dropped for a bad record, suspension, DWI, unpaid premiums, or false information"
          ],
          "quiz": [
            {
              "q": "Which is the only kind of auto insurance coverage Texas law requires every driver to carry?",
              "options": [
                "Collision",
                "Comprehensive",
                "Rental reimbursement",
                "Liability, at least 30/60/25"
              ],
              "correct": 3,
              "why": "Liability is the required financial responsibility coverage. The other coverages are optional, though PIP and UM/UIM must be offered and can only be rejected in writing."
            },
            {
              "q": "Hail smashes the windshield of your parked car. Which coverage pays for it?",
              "options": [
                "Comprehensive",
                "Liability",
                "Collision",
                "Towing and labor"
              ],
              "correct": 0,
              "why": "Comprehensive covers non-crash damage such as hail, theft, flood, fire, vandalism, and hitting an animal."
            },
            {
              "q": "Your battery dies in a parking lot and the policy sends a truck to jump-start it. Which coverage is that?",
              "options": [
                "Medical payments",
                "Towing and labor",
                "Uninsured motorist",
                "Rental reimbursement"
              ],
              "correct": 1,
              "why": "Towing and labor pays for a tow or for roadside work such as a jump-start, lockout help, or a tire change."
            },
            {
              "q": "What is the difference between PIP and MedPay?",
              "options": [
                "PIP covers only the other driver; MedPay covers only you",
                "There is no difference; they are two names for liability",
                "Both pay medical bills regardless of fault, but PIP can also pay part of lost income while MedPay pays only medical and funeral costs",
                "MedPay is required by law and PIP is not"
              ],
              "correct": 2,
              "why": "PIP is broader: it adds lost income and some other costs. MedPay is limited to medical and funeral expenses. Both pay no matter who caused the crash."
            },
            {
              "q": "You have a B average and just finished driver education. What is the correct way to get the discounts?",
              "options": [
                "Ask the insurer which discounts apply, send a copy of your driver education certificate and report card, and check the next bill",
                "Wait; the discounts are applied automatically by DPS",
                "Mail your report card to TDLR",
                "Discounts are only for drivers over 25"
              ],
              "correct": 0,
              "why": "Insurers don't learn about your grades or course on their own. You ask, send the proof, and confirm the discount shows up. Ask again at each renewal."
            },
            {
              "q": "Raising your collision deductible from $500 to $1,000 will usually:",
              "options": [
                "Raise your premium and lower what you pay after a crash",
                "Make collision coverage illegal",
                "Lower your premium but mean you pay more out of pocket after a crash",
                "Have no effect"
              ],
              "correct": 2,
              "why": "A higher deductible shifts more of a repair's cost to you, so the insurer charges less. Pick a deductible you could actually pay tomorrow."
            },
            {
              "q": "A family leaves their newly licensed 16-year-old off the policy to keep the premium down. What is the risk?",
              "options": [
                "None; teens are covered automatically",
                "It's a misrepresentation that can lead the insurer to deny a claim or cancel the policy",
                "Only a small late fee",
                "DPS will suspend the parent's license"
              ],
              "correct": 1,
              "why": "Insurers rate a policy on who drives the cars. Hiding a household driver is false information, which is a reason to deny claims or cancel coverage."
            },
            {
              "q": "Right after a minor crash where no one is hurt, which step comes FIRST?",
              "options": [
                "Call your insurer before checking on anyone",
                "Argue about fault while it's fresh",
                "Drive home and report it later",
                "Make sure everyone is safe and move out of traffic if the cars can be driven, then exchange information and document the scene"
              ],
              "correct": 3,
              "why": "Safety first, then information and photos, then prompt notice to the insurer. Arguing about fault helps no one; the adjusters and police reports sort that out."
            },
            {
              "q": "Which of these is a common reason an insurer refuses to renew a driver's policy?",
              "options": [
                "Several at-fault crashes and a DWI conviction",
                "Driving a car with good safety ratings",
                "Completing a driving safety course",
                "Paying the premium early"
              ],
              "correct": 0,
              "why": "A poor driving record, DWI, suspension, unpaid premiums, and false applications are the usual reasons for refusal or nonrenewal."
            },
            {
              "q": "Which document do you need from Impact Texas Teen Drivers to take your driving test?",
              "options": [
                "No document; ITTD is optional",
                "A certificate dated no more than 90 days before your driving test",
                "A certificate from any time in the past year",
                "A letter from your insurer"
              ],
              "correct": 1,
              "why": "The ITTD certificate must be dated within 90 days of the driving test. If you don't pass within that window, you must complete ITTD again."
            }
          ],
          "worked": {
            "setup": "Ava just got her provisional license. Her dad's insurer says adding her will raise the family premium by about $140 a month. The family drives a 12-year-old sedan worth about $4,000 and a newer SUV.",
            "walkthrough": "Step one: list Ava on the policy now; driving uninsured, or hiding a household driver, is never the answer. Step two: ask the agent which teen discounts the company offers. Ava has a 3.4 grade point average, so she sends a report card for the good-student discount, and she sends a copy of her DEE-964 certificate for the driver education discount. Step three: assign Ava to the older sedan if the insurer rates by car, and consider whether collision coverage on a $4,000 car is worth its cost with a $1,000 deductible. Step four: ask about the insurer's telematics app; smooth braking, no phone handling, and no late-night trips can earn more off. Step five: put a calendar reminder at renewal to send the next report card. The family ends up paying noticeably less than the first quote, and Ava knows the rule that keeps it that way: one speeding ticket could erase every discount she just earned."
          }
        },
        {
          "id": "12.5",
          "title": "Lifelong learning — ITTD, defensive driving, motorcycles, and CDLs",
          "minutes": 30,
          "type": "reading",
          "body": [
            "Texas driver education is designed as a launch, not a finish line. It gives you and your parent-instructor the knowledge, skills, and supervised experience to start driving, and then expects both of you to keep learning. Crash risk is highest in the first months of driving alone and drops with experience, but only if that experience is good practice. The best new drivers treat their first year as an extension of training: they keep driving with a parent in conditions they haven't mastered yet, ask for feedback, and add new challenges one at a time.",
            "Keep a plan for that first year. With your parent or another experienced adult, practice the situations a 44-hour log rarely covers well: heavy rain, freeway merging at rush hour, downtown one-way streets, rural two-lane roads at night, parking garages, and long trips that require planning fuel and rest stops. Many families write a parent-teen driving agreement that lists the rules (no phone, no friends in the car until you're ready, curfew earlier than the law requires) and the privileges you earn by following them. Your parent stays your coach after you're licensed; ride together regularly and talk through what each of you noticed.",
            "The first additional course is required. Impact Texas Teen Drivers (ITTD) is a free, two-hour Texas Department of Public Safety program about the dangers of distracted driving, and you must complete it no more than 90 days before your driving test. You watch it online and print the certificate. If you don't pass the driving test within 90 days of the date on the certificate, you must complete ITTD again. Adults 18 through 24 who take the adult driver education course instead complete a one-hour version called Impact Texas Adult Drivers (ITAD), with the same 90-day window.",
            "A driving safety course, often called defensive driving, is the course most Texas drivers take next. These courses are approved by TDLR and usually take about six hours, online or in a classroom. People take them for three reasons: a court may allow you to take one to dismiss an eligible traffic ticket, which you can do no more than once in a 12-month period, and which is not available to commercial driver license holders; many insurers give a discount for completing one; and they refresh skills and laws that change over time. Even with no ticket, a driving safety course every few years is a cheap way to stay current.",
            "If you want to ride a motorcycle, Texas requires more training. A Class M license requires completing a state-approved motorcycle operator training course before you can get the license. The basic course combines classroom lessons with range practice on a closed course, usually on motorcycles the course provides, and teaches balance, braking, swerving, and how to be seen. Motorcyclists are among the most vulnerable people in the highway transportation system, and riders under 21 must wear a helmet in Texas. Advanced rider courses are also available for experienced riders, and taking one can help with insurance.",
            "Commercial driving has its own path. To drive large trucks, buses, and other commercial vehicles you need a commercial driver license (CDL) in Class A or Class B. You start with a commercial learner permit, and since February 7, 2022, federal rules require new CDL applicants to complete entry-level driver training from a provider listed on the Federal Motor Carrier Safety Administration's Training Provider Registry before taking the skills test. You must hold the learner permit for at least 14 days before that test. You can get a CDL at 18 to drive within Texas, but you must be 21 to drive across state lines or haul hazardous materials. Endorsements such as passenger, school bus, tank, and hazardous materials require more tests, and commercial drivers are held to a 0.04 alcohol concentration limit while driving a commercial vehicle.",
            "Other courses are worth knowing about. Texas Parks and Wildlife's boater education course, which you learned about in Module 11, is required for many young boat and personal watercraft operators. Towing a trailer, driving a large pickup, or driving in snow on a ski trip are skills worth practicing with an experienced driver before you need them. Advanced car-control and skid-control schools teach emergency braking and recovery in a safe setting. And a first-aid and CPR course prepares you to help at a crash scene while you wait for emergency responders.",
            "Lifelong learning also means keeping up with the law and the car. The Texas Legislature meets every two years, and many new traffic laws take effect on September 1 after a session. When DPS updates the Texas Driver Handbook (DL-7, or DL-7S in Spanish), skim the changes. Newer cars come with driver-assistance systems such as automatic emergency braking, lane-keeping assist, and adaptive cruise control. Read the owner's manual to learn what each system does and, more important, what it can't do; none of them replaces your attention.",
            "Finally, the learning goes both ways. Someday you may be the experienced adult supervising a younger sibling or your own child. The habits you build now, and the way you explain your decisions out loud, become what the next new driver learns from you."
          ],
          "keyPoints": [
            "Driver education is the foundation; keep practicing new conditions with your parent after you're licensed",
            "ITTD: free, 2 hours, DPS; complete no more than 90 days before the driving test (ITAD, 1 hour, for adults 18–24 in the adult course)",
            "Driving safety (defensive driving) course: TDLR-approved, about 6 hours; ticket dismissal once in 12 months (not for CDL holders) and insurance discounts",
            "Class M requires a state-approved motorcycle operator training course; riders under 21 must wear a helmet",
            "CDL path: commercial learner permit, federal entry-level driver training (since Feb. 7, 2022), 14-day wait, then the skills test",
            "CDL age: 18 within Texas; 21 for interstate driving and hazardous materials; 0.04 alcohol limit in a commercial vehicle",
            "Laws change after each Legislature (often September 1); know what your car's driver-assistance systems can't do"
          ],
          "quiz": [
            {
              "q": "When must you complete Impact Texas Teen Drivers (ITTD)?",
              "options": [
                "Before you start Module One",
                "Any time before your 18th birthday",
                "No more than 90 days before your driving test",
                "After you receive your provisional license"
              ],
              "correct": 2,
              "why": "The ITTD certificate must be dated within 90 days of your driving test. If you don't pass within 90 days of that date, you complete ITTD again."
            },
            {
              "q": "Which program does a 20-year-old who took the adult driver education course complete before the driving test?",
              "options": [
                "Impact Texas Adult Drivers (ITAD), a one-hour program",
                "Impact Texas Teen Drivers (ITTD), a two-hour program",
                "No additional program",
                "A six-hour driving safety course"
              ],
              "correct": 0,
              "why": "Adults 18–24 who take the adult course complete the one-hour ITAD program within 90 days before the test. Those who take a teen course complete ITTD."
            },
            {
              "q": "How often can a Texas driver use a driving safety course to dismiss an eligible traffic ticket?",
              "options": [
                "As often as they like",
                "No more than once in a 12-month period",
                "Once in a lifetime",
                "Only for tickets received under age 18"
              ],
              "correct": 1,
              "why": "A court may allow dismissal through a driving safety course no more than once in 12 months, and commercial driver license holders aren't eligible."
            },
            {
              "q": "Besides ticket dismissal, why might a driver with a clean record take a driving safety course?",
              "options": [
                "It replaces liability insurance",
                "It raises the speed limits you may drive",
                "It's the only way to renew a license",
                "Many insurers give a discount for completing it, and it refreshes skills and new laws"
              ],
              "correct": 3,
              "why": "Insurance discounts and staying current on laws and skills are the reasons most people take the course without a ticket."
            },
            {
              "q": "What must you complete before Texas will issue a Class M (motorcycle) license?",
              "options": [
                "A state-approved motorcycle operator training course",
                "Only a written test",
                "A commercial learner permit",
                "Nothing beyond a Class C license"
              ],
              "correct": 0,
              "why": "Texas requires an approved motorcycle operator training course for a Class M license. The basic course includes classroom lessons and range practice."
            },
            {
              "q": "Since February 7, 2022, a new CDL applicant must complete which training before the skills test?",
              "options": [
                "Impact Texas Teen Drivers",
                "A boater education course",
                "Entry-level driver training from a provider on the FMCSA Training Provider Registry",
                "A driving safety course"
              ],
              "correct": 2,
              "why": "Federal entry-level driver training rules took effect February 7, 2022. The training must come from a registered provider."
            },
            {
              "q": "Marcus is 19 and wants to drive a tractor-trailer from Houston to Louisiana. Under CDL age rules:",
              "options": [
                "He can, as long as he holds a Class C license",
                "He can't yet; drivers must be 21 to drive a commercial vehicle across state lines",
                "He can if he takes ITTD",
                "Age doesn't matter for CDLs"
              ],
              "correct": 1,
              "why": "At 18 a driver can get a CDL for driving within Texas. Interstate commercial driving and hauling hazardous materials require age 21."
            },
            {
              "q": "What is the legal alcohol concentration limit for a CDL holder driving a commercial vehicle?",
              "options": [
                "0.10",
                "0.08",
                "0.15",
                "0.04"
              ],
              "correct": 3,
              "why": "Commercial drivers in a commercial vehicle are held to 0.04, half the general limit. And anyone under 21 may not drink at all."
            },
            {
              "q": "Your new car has lane-keeping assist and automatic emergency braking. What is the responsible approach?",
              "options": [
                "Let the systems drive so you can check your phone",
                "Turn them all off because they're new",
                "Read the owner's manual to learn what each system does and its limits, and keep your full attention on driving",
                "Assume they work in heavy rain and fog"
              ],
              "correct": 2,
              "why": "Driver-assistance systems help, but they have limits in weather, on poor lane markings, and in unusual situations. You remain the driver."
            },
            {
              "q": "Which plan best continues the lifelong learning process after you get your provisional license?",
              "options": [
                "Stop driving with your parent now that you're licensed",
                "Keep a written parent-teen agreement and keep practicing new conditions, such as rain and rush-hour freeways, with your parent",
                "Drive only at night to get experience faster",
                "Carry as many friends as possible to build confidence"
              ],
              "correct": 1,
              "why": "Experience in new conditions, with a coach beside you, is what lowers crash risk in the first year."
            }
          ],
          "miniScenario": {
            "prompt": "You get a speeding ticket at 17. The court says you may be eligible to take a driving safety course to have it dismissed. What's the smart move?",
            "options": [
              "Ignore the ticket; it will go away on its own.",
              "Ask the court for permission by the deadline on the ticket, take a TDLR-approved course, and turn in the certificate and required documents on time.",
              "Take any free online video about driving and send the court a screenshot."
            ],
            "correct": 1,
            "feedback": {
              "0": {
                "good": false,
                "body": "Ignoring a ticket can lead to a warrant, extra fines, and a hold on your license. Respond by the date on the citation."
              },
              "1": {
                "good": true,
                "body": "Right. Follow the court's steps exactly, use a TDLR-approved course, and file everything on time. The dismissal keeps the ticket off your record, which also protects your family's insurance."
              },
              "2": {
                "good": false,
                "body": "Only a TDLR-approved driving safety course counts, and the court needs the official completion certificate and any other documents it asks for."
              }
            }
          }
        },
        {
          "id": "12.6",
          "title": "Careers in the highway transportation system — and your part in it",
          "minutes": 30,
          "type": "reading",
          "body": [
            "The highway transportation system is people, vehicles, and roadways, and every one of those parts needs workers. Someone designs the interchange you drive through, someone fixes the pothole, someone teaches the next new driver, someone answers the 911 call after a crash, and someone drives the truck that stocked the grocery store. Texas has more miles of public roads than any other state, so these jobs exist in every city and county. Knowing them is part of understanding the system you just joined, and one of them could be your career.",
            "One career is the one you've been learning from: driver education instructor. In Texas, driver education instructors who teach for a driver education school are licensed by TDLR. An applicant needs a valid Texas Class A, B, or C driver license or a CDL that isn't restricted, must pass a criminal history background check, and applies to TDLR (form DES-LIC-002) after completing the instructor training TDLR requires. Licensed instructors complete continuing education every license cycle to stay current. TDLR also licenses driving safety (defensive driving) instructors and the schools and course providers themselves. A parent-taught instructor, like your parent, is different: that approval covers teaching only their own child.",
            "Public safety is a large part of the system. Texas Department of Public Safety troopers patrol highways and investigate crashes, and city police officers, sheriff's deputies, and constables enforce traffic laws locally; all are licensed peace officers who complete training under the Texas Commission on Law Enforcement. Crash reconstruction specialists use physics and evidence to figure out how a crash happened. Telecommunicators answer 911 calls and send help. Firefighters, emergency medical technicians, and paramedics free people from wrecked vehicles and treat them on the way to the hospital. Texas Parks and Wildlife game wardens enforce boating law on the water.",
            "Building and maintaining roads takes engineers and crews. The Texas Department of Transportation (TxDOT) and private contractors employ civil and traffic engineers who design roads, bridges, and signal timing; surveyors; construction inspectors; transportation planners who decide where new roads and transit lines go; and maintenance crews who patch pavement, mow right-of-way, clear crashes, and work in the work zones you learned to protect in Module 11. Cities and counties have their own traffic engineers and signal technicians, and research centers such as the Texas A&M Transportation Institute study how to make roads safer.",
            "Many careers involve driving itself. Truck drivers move most of the freight in Texas, and transit, motorcoach, and school bus drivers carry passengers; these jobs require a commercial driver license and the training you read about in the previous chapter. Delivery drivers, heavy-equipment operators, tow truck operators, and driving examiners also spend their workday on the road. Tow operators and towing companies in Texas are licensed by TDLR.",
            "Vehicles create jobs from the factory to the repair shop. Texas has major vehicle assembly plants, including General Motors in Arlington, Toyota in San Antonio, and Tesla near Austin, along with parts suppliers. Automotive and diesel technicians diagnose and repair vehicles, and many earn certifications from the National Institute for Automotive Service Excellence (ASE). Collision repair technicians rebuild damaged cars, and inspection stations still test emissions in several metro areas. Vehicle sales, financing, and parts are careers too.",
            "Behind the scenes are the people who license, register, and insure. DPS employs driver license customer service staff and examiners. The Texas Department of Motor Vehicles and county tax offices handle titles and registration. TDLR regulates driver education. Insurance agents and claims adjusters, who are licensed by the Texas Department of Insurance, help families choose coverage and settle claims after crashes. Many of these jobs need training after high school, from a short certificate program to a college degree, and some can start with a high school diploma and on-the-job training.",
            "Whatever job you end up with, you already hold a role in the system: road user. Texas driver education asks you to accept the social responsibility of driving by applying three values. Safety means protecting yourself and everyone around you, especially vulnerable road users such as pedestrians, cyclists, motorcyclists, and people in wheelchairs. Economy means driving in ways that save fuel, keep your record and insurance clean, and avoid crashes that cost families and communities. Civility means patience and courtesy: letting someone merge, not answering an aggressive driver, and treating workers, officers, and other drivers with respect.",
            "You are also a passenger far more often than most people realize, and passengers have responsibilities. Buckle up every time; Texas requires every occupant to wear a seat belt. Don't distract the driver. Act as a co-pilot: handle the navigation and the phone, watch for signs, and speak up calmly if the driver is speeding, texting, or drowsy. Never ride with a driver who has been drinking or using drugs; call a parent or another safe ride instead. And as a young driver with friends, remember that the provisional license limits non-family passengers under 21 for a reason.",
            "Finally, teens make a difference in their communities. Younger siblings watch how you drive long before they drive themselves. Peer programs such as Teens in the Driver Seat, developed at the Texas A&M Transportation Institute, let students lead safety campaigns at their own schools. Groups can volunteer with Adopt-a-Highway, and anyone can report hazards such as a broken signal or debris to the city or TxDOT. Every safe trip you make is part of a system that works better because you are in it."
          ],
          "keyPoints": [
            "The HTS needs workers in every part: people, vehicles, and roadways",
            "TDLR licenses driver education instructors: valid unrestricted license, background check, required instructor training, application, continuing education",
            "A parent-taught instructor teaches only their own child; that is not a professional instructor license",
            "Public safety careers: troopers, police, deputies (TCOLE), 911 telecommunicators, firefighters, EMTs, game wardens",
            "Road careers: TxDOT engineers, planners, inspectors, maintenance crews; researchers at the Texas A&M Transportation Institute",
            "Driving and vehicle careers: CDL drivers, tow operators (TDLR-licensed), technicians (ASE), Texas vehicle plants",
            "Your social responsibility: safety, economy, and civility, especially toward vulnerable road users",
            "Good passengers buckle up, don't distract, act as co-pilot, speak up, and never ride with an impaired driver"
          ],
          "quiz": [
            {
              "q": "Which agency licenses driver education instructors who teach for driver education schools in Texas?",
              "options": [
                "The Texas Department of Licensing and Regulation (TDLR)",
                "The Texas Department of Motor Vehicles (TxDMV)",
                "The Texas Department of Insurance",
                "The Texas Department of Transportation (TxDOT)"
              ],
              "correct": 0,
              "why": "TDLR regulates driver education and driving safety, including the schools, course providers, and instructors."
            },
            {
              "q": "Which is a requirement to become a licensed Texas driver education instructor?",
              "options": [
                "Owning a driving school",
                "A valid, unrestricted Texas Class A, B, or C license or CDL and a passing criminal history background check",
                "A commercial pilot's license",
                "Ten years as a parent-taught instructor"
              ],
              "correct": 1,
              "why": "Applicants need a valid, unrestricted driver license and must pass a background check, complete the required instructor training, and apply to TDLR."
            },
            {
              "q": "Your mom is approved by TDLR as your parent-taught instructor. Can she now teach driving to your friends for pay?",
              "options": [
                "Yes, parent-taught approval works like a professional license",
                "Yes, but only on weekends",
                "No; parent-taught approval covers only her own child, and teaching others requires a professional instructor license through a school",
                "Yes, if the friends are under 16"
              ],
              "correct": 2,
              "why": "Parent-taught designation is limited to the parent's own child. Teaching other students is done by TDLR-licensed instructors working for licensed schools."
            },
            {
              "q": "Which professional figures out how a crash happened by studying skid marks, vehicle damage, and data?",
              "options": [
                "A transportation planner",
                "A crash reconstruction specialist",
                "A driver license examiner",
                "An insurance agent"
              ],
              "correct": 1,
              "why": "Crash reconstructionists, often specially trained officers or engineers, use physics and evidence to rebuild what happened."
            },
            {
              "q": "Who designs the timing of traffic signals and the layout of new interchanges?",
              "options": [
                "Tow operators",
                "Game wardens",
                "Claims adjusters",
                "Civil and traffic engineers at TxDOT, cities, counties, and private firms"
              ],
              "correct": 3,
              "why": "Traffic and civil engineers design roads, bridges, and signal systems that the rest of the HTS depends on."
            },
            {
              "q": "Which of these driving jobs requires a commercial driver license?",
              "options": [
                "School bus driver",
                "Pizza delivery driver in a personal car",
                "Driver education instructor in a sedan",
                "Driving to work at a factory"
              ],
              "correct": 0,
              "why": "School bus drivers need a CDL with school bus and passenger endorsements. Ordinary driving in a car does not."
            },
            {
              "q": "The POI's three values for the social responsibility of driving are:",
              "options": [
                "Speed, style, and status",
                "Safety, economy, and civility",
                "Power, comfort, and convenience",
                "Price, brand, and color"
              ],
              "correct": 1,
              "why": "Safety protects people, economy saves money and resources, and civility keeps the road calm and respectful."
            },
            {
              "q": "You're riding with a friend who starts reading texts at 50 mph. What is the responsible passenger response?",
              "options": [
                "Say nothing so you don't seem rude",
                "Grab the steering wheel",
                "Offer to handle the phone for them and calmly ask them to keep their eyes on the road",
                "Record it for social media"
              ],
              "correct": 2,
              "why": "A good passenger acts as a co-pilot: take over the phone and navigation and speak up calmly. Grabbing the wheel can cause a crash."
            },
            {
              "q": "Which statement about seat belts for passengers in Texas is correct?",
              "options": [
                "Only front-seat passengers must buckle",
                "Passengers over 18 may choose",
                "Only the driver must buckle",
                "Every occupant must wear a seat belt"
              ],
              "correct": 3,
              "why": "Texas requires all occupants, front and back, to be secured. In a crash, an unbelted back-seat passenger can also injure the people in front."
            },
            {
              "q": "Which is an example of a teen making a difference in their community through traffic safety?",
              "options": [
                "Leading a peer safety campaign at school through a program such as Teens in the Driver Seat",
                "Racing friends on a closed parking lot at night",
                "Posting videos of fast driving",
                "Removing a broken stop sign as a joke"
              ],
              "correct": 0,
              "why": "Peer-led programs work because teens listen to other teens. Reporting hazards and volunteering with Adopt-a-Highway are other ways to help."
            }
          ],
          "worked": {
            "setup": "Diego, 17, loves cars and doesn't want a desk job. His school counselor asks him to list three careers in the highway transportation system and what each would take.",
            "walkthrough": "Option one: automotive or diesel technician. Diego could take auto tech classes in high school, then a certificate program at a community college, and work toward ASE certifications while he earns. Option two: commercial driver. At 18 he could get a CDL for driving within Texas after the commercial learner permit and federal entry-level training; at 21 he could drive across state lines. His driving record matters from day one, because employers and insurers check it. Option three: driver education instructor. He would need a valid, unrestricted license and a clean background, complete TDLR's required instructor training, apply to TDLR, and keep up with continuing education. All three paths have something in common: a clean driving record. Every ticket he avoids now keeps those doors open."
          }
        },
        {
          "id": "12.3",
          "title": "Module 12 final checkpoint",
          "minutes": 30,
          "type": "checkpoint",
          "exam": [
            {
              "q": "Under TX Transp. Code §521.401, the donor question is asked:",
              "options": [
                "Only the first time you get a license",
                "At every license issuance and renewal",
                "Only by request",
                "Only at age 18"
              ],
              "correct": 1
            },
            {
              "q": "Approximate lives one organ donor can save:",
              "options": [
                "1",
                "2-3",
                "Up to 8 (plus ~75 improved via tissue/cornea)",
                "Hundreds"
              ],
              "correct": 2
            },
            {
              "q": "Common organ donor myth (FALSE):",
              "options": [
                "Donation is free to the family",
                "Doctors will not try as hard to save a registered donor",
                "Open-casket funerals remain possible",
                "You're not too young to be eligible"
              ],
              "correct": 1
            },
            {
              "q": "Under the Texas Driving with Disability Program, the DPS communication impediment indicator appears:",
              "options": [
                "Only in the magnetic strip on the back",
                "As a required window decal",
                "On the front of the driver license or ID card",
                "On a medical bracelet"
              ],
              "correct": 2
            },
            {
              "q": "Which conditions can qualify as a communication impediment under the program?",
              "options": [
                "Autism only",
                "Deafness only",
                "Autism, brain injury, cerebral palsy, Down syndrome, PTSD, speech disorders, deaf/hard of hearing, and others",
                "Only physical disabilities"
              ],
              "correct": 2
            },
            {
              "q": "To add the indicator to your license, your doctor completes DPS form:",
              "options": [
                "DL-14A",
                "DL-101 (Physician's Statement)",
                "130-U",
                "DE-964"
              ],
              "correct": 1
            },
            {
              "q": "Form VTR-216 filed with TxDMV puts a communication impediment disclosure:",
              "options": [
                "On your insurance policy",
                "In TLETS with the vehicle's registration, so an officer running the plate sees it",
                "On your school records",
                "On a bumper sticker"
              ],
              "correct": 1
            },
            {
              "q": "Participation in the Texas Driving with Disability Program is:",
              "options": [
                "Mandatory for anyone with a diagnosis",
                "Required before taking the road test",
                "Voluntary",
                "Only available to drivers over 21"
              ],
              "correct": 2
            }
          ]
        }
      ]
    }
  ]
};

// Helpers
(function () {
  const c = window.APEX_CURRICULUM;
  c.allChapters = c.modules.flatMap(m => m.chapters.map(ch => Object.assign({ moduleId: m.id, moduleNum: m.num, moduleTitle: m.title }, ch)));
  c.totalMinutes = c.allChapters.reduce((s, ch) => s + (ch.minutes || 0), 0);
  c.byId = id => c.allChapters.find(ch => ch.id === id) || null;
  c.moduleOf = id => c.modules.find(m => m.chapters.some(ch => ch.id === id));
  c.nextChapter = id => {
    const i = c.allChapters.findIndex(ch => ch.id === id);
    return i >= 0 && i < c.allChapters.length - 1 ? c.allChapters[i + 1] : null;
  };
  c.prevChapter = id => {
    const i = c.allChapters.findIndex(ch => ch.id === id);
    return i > 0 ? c.allChapters[i - 1] : null;
  };
  c.isUnlocked = (id, completedList) => {
    completedList = completedList || [];
    const idx = c.allChapters.findIndex(ch => ch.id === id);
    if (idx <= 0) return true;
    return completedList.includes(c.allChapters[idx - 1].id);
  };
})();
