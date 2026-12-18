// Goodlane — Texas Adult (18–24) six-hour online driver education course.
// Units A5–A8 = POI-Adult Six-Hour topics 5–8 (16 TAC §84.503).
// Adapted and condensed from Goodlane's own teen curriculum (frontend/scripts/curriculum.js).
// Spanish: units_5_8_es.js (same chapter ids, same structure, same option order).
// Measured minutes = body words ÷ 180 + 1.5 per knowledge-check question + video minutes,
// rounded down per chapter.
window.APEX_ADULT_UNITS = (window.APEX_ADULT_UNITS || []).concat([
  {
    id: "A5", num: 5, poiTopic: 5,
    title: "Controlling traffic flow",
    blurb: "Passing, turning, parking, speed limits, freeways, fatigue, emergencies, and work zones.",
    chapters: [
      {
        id: "A5.1",
        title: "Signals, space, passing, turning, and parking",
        minutes: 14,
        type: "reading",
        body: [
          "Traffic flow is the movement of vehicles along a road as one stream. Signs, signals, officers, flaggers, and crossing guards manage it, but mostly it depends on drivers being predictable. When everyone signals, keeps a safe gap, and moves at the pace of traffic, the stream flows.",
          "When one driver makes a surprise move, everyone behind has to react, and that is when crashes happen. As an adult driver you will have no restrictions on when or with whom you drive, so the habits in this unit are what stand between you and the crash statistics for new drivers of every age.",
          "Signal every time you turn, change lanes, pull away from a curb, enter or leave a highway, or pull over. Texas law requires you to signal continuously for at least 100 feet before you turn, and you should cancel the signal when you finish, because a forgotten signal tells other drivers you are about to turn.",
          "If your signal lights fail, use hand and arm signals out the driver's window: left arm straight out for a left turn, left arm bent upward for a right turn, and left arm bent downward to stop or slow. Tap your brakes a few times to warn drivers behind you that you are stopping.",
          "Every vehicle has blind spots that the mirrors do not show. Before you change lanes or merge, check your mirrors and then turn your head to look over your shoulder. Don't ride in another driver's blind spot; pass or drop back. Keep space in front of you, because that space is your time to react.",
          "The DPS handbook recommends a following interval of at least 2 seconds at 30 mph or less and 4 seconds above 30 mph in good conditions. Add time on wet roads, at night, in heavy traffic, and behind motorcycles or large trucks. To measure it, count the seconds from when the vehicle ahead passes a fixed object until you reach it.",
          "Passing is one of the riskiest maneuvers you will make, because a mistake on a two-lane road can mean a head-on crash. Pass on the left, and only where it is legal and you can see that the lane is clear for the whole maneuver.",
          "Texas law prohibits driving on the left side of the road in a no-passing zone, on a hill or curve where you cannot see far enough ahead, within 100 feet of an intersection or railroad crossing, and within 100 feet of a bridge, viaduct, or tunnel. Check mirrors and your blind spot, signal, pass without lingering, and return only when you can see the vehicle you passed in your rearview mirror.",
          "You may pass on the right only when there are two or more lanes going your way, on a one-way road, or on a paved shoulder when the vehicle ahead is stopped, disabled, or turning left. You may never pass on the right by driving off the pavement. When someone is passing you, do not speed up; stay in your lane and ease off if that helps them get back in safely.",
          "Decide on turns early. Check behind and to both sides, and get into the correct lane well before the turn; if you can't, go straight and turn somewhere else. Slow to a safe speed before you begin turning. For a right turn, stay close to the right edge and turn into the nearest lane.",
          "For a left turn, approach from the lane farthest left for your direction, yield to oncoming traffic and to pedestrians, keep your wheels straight while you wait, and finish in the proper lane before you change lanes. Back up only when it is safe, turn your head to look through the rear window, and treat the backup camera as a helper. Never back up on the main lanes or shoulder of a freeway, even if you miss your exit.",
          "Texas law also says where you may not stop or park. You may not stop on a sidewalk, in a crosswalk, inside an intersection, on a bridge or in a tunnel, on railroad tracks, or beside a car already parked at the curb.",
          "You may not park in front of a driveway, within 15 feet of a fire hydrant, within 20 feet of a crosswalk at an intersection, within 30 feet of a stop sign, yield sign, or signal, within 20 feet of a fire station driveway (75 feet across the street), or within 50 feet of the nearest rail of a railroad crossing. When you parallel park, your wheels must be within 18 inches of the curb.",
          "Parking in a disabled space without a disabled plate or placard costs $500 to $750 for a first offense, and blocking the striped access aisle beside the space is also an offense. Before you leave a parked car, turn off the engine, set the parking brake, and take the key.",
          "On a hill, turn your wheels toward the curb when facing downhill, or toward the edge of the road if there is no curb, and away from the curb when facing uphill. These rules feel minor until a fire truck can't reach a hydrant or a train meets a car parked too close to the tracks.",
          "Hand signals and brake taps matter most when other drivers can't see your lights clearly, such as in bright sun or heavy rain. Predictability is the goal: make every move early, smoothly, and in the order other drivers expect, so no one behind you has to guess."
        ],
        sections: [
          {at: 0, title: "Be predictable"},
          {at: 2, title: "Signal your moves"},
          {at: 4, title: "Blind spots and following distance"},
          {at: 6, title: "Passing"},
          {at: 9, title: "Turning and backing up"},
          {at: 11, title: "Where you may not stop or park"},
          {at: 14, title: "Parking on hills"}
        ],
        figures: [
          {after: 3, kind: "hand-signals"},
          {after: 4, kind: "blind-spots"},
          {after: 5, kind: "following-distance"},
          {after: 14, kind: "hill-parking"}
        ],
        keyPoints: [
          "Signal continuously for at least 100 feet before a turn; cancel it afterward",
          "Following interval: at least 2 seconds at 30 mph or less, 4 seconds above 30 mph, more in bad conditions",
          "No passing on the left within 100 feet of an intersection, railroad crossing, bridge, viaduct, or tunnel, or where you can't see far enough ahead",
          "Pass on the right only with two or more lanes your way, on a one-way road, or on a paved shoulder around a stopped, disabled, or left-turning vehicle",
          "No parking within 15 ft of a hydrant, 20 ft of a crosswalk, 30 ft of a stop sign or signal, or 50 ft of a railroad crossing; wheels within 18 in of the curb",
          "Never back up on a freeway's main lanes or shoulder"
        ],
        quiz: [
          { q: "How far before a turn does Texas law require you to signal continuously?", options: ["At least 50 feet", "At least 100 feet", "At least 200 feet", "Only when other cars are nearby"], correct: 1, why: "Texas requires a continuous signal for at least 100 feet before a turn, whether or not you see other traffic." },
          { q: "Where is passing on the left prohibited on a two-lane road?", options: ["Within 500 feet of any business driveway", "Only in school zones", "Within 100 feet of an intersection, railroad crossing, bridge, viaduct, or tunnel", "Anywhere outside a city"], correct: 2, why: "Texas prohibits driving on the left side of the road within 100 feet of an intersection, railroad crossing, bridge, viaduct, or tunnel, and wherever a hill or curve limits your view." },
          { q: "When may you pass another vehicle on the right?", options: ["When there are two or more lanes going your way", "Whenever the shoulder is unpaved and wide", "Whenever the driver ahead is going under the limit", "Never in Texas"], correct: 0, why: "Passing on the right is allowed with two or more lanes in your direction, on a one-way road, or on a paved shoulder around a stopped, disabled, or left-turning vehicle. You may never leave the pavement to pass." },
          { q: "What is the recommended following interval above 30 mph in good conditions?", options: ["1 second", "2 seconds", "3 car lengths", "At least 4 seconds"], correct: 3, why: "The DPS handbook recommends at least 4 seconds above 30 mph in good conditions, and more in rain, at night, or behind large vehicles." },
          { q: "How close to the curb must your wheels be when you parallel park?", options: ["Within 18 inches", "Within 3 feet", "Within 30 inches", "Touching the curb"], correct: 0, why: "Texas law requires your wheels to be within 18 inches of the curb when you parallel park." },
          { q: "You miss your exit on a freeway. What should you do?", options: ["Stop on the shoulder and back up to the ramp", "Cross the gore area to reach the ramp", "Continue to the next exit", "Stop in the lane and signal"], correct: 2, why: "Backing up on a freeway's main lanes or shoulder is illegal and dangerous. Go on to the next exit and turn around." }
        ]
      },
      {
        id: "A5.2",
        title: "Speed limits, beaches, freeways, and lights",
        minutes: 13,
        type: "reading",
        body: [
          "Texas's basic speed law says you may not drive faster than is reasonable and prudent for the conditions, no matter what the sign says. A posted limit is the most you may drive in ideal conditions, not a target. In rain, fog, heavy traffic, construction, or darkness, the safe and legal speed can be well below the limit. You also may not drive so slowly that you block the normal flow of traffic, and some freeways post a minimum speed.",
          "Unless a different limit is posted, Texas law sets these maximums: 30 mph in an urban district, 15 mph in an alley, 70 mph on a numbered state or U.S. highway outside an urban district, including Farm-to-Market and Ranch-to-Market roads, and 60 mph on other roads outside an urban district. State and local authorities may raise or lower limits after traffic studies, and some Texas highways are posted at 75, 80, or even 85 mph. School zones post lower limits while their lights flash or during posted hours.",
          "Beaches have their own limit. Texas allows driving on many Gulf beaches, but the speed limit on a beach is 15 mph unless a lower limit is posted, and a county commissioners court may also set 15 mph on county roads next to a public beach. A beach is not a road: people lie on the sand, children run between cars, and soft sand and tide pools change from hour to hour. Drive only in the marked vehicle lanes, stay off the dunes, and watch for posted closures.",
          "Speed and stopping distance are tied together. The DPS handbook says it takes the average person about 1.5 seconds to see a hazard, react, and get a foot on the brake, and the car keeps moving the whole time. On dry, level pavement with good brakes and tires, total stopping distance is about 109 feet at 30 mph, 229 feet at 50, and 387 feet at 70.",
          "Braking distance grows with the square of speed, so doubling your speed roughly quadruples the braking part. Speed also narrows your vision: at 60 mph your useful field of view shrinks to about one-fifth of what you see when parked.",
          "Freeways are the safest roads per mile, but only when you use them correctly. Plan your entrance, direction, and exit before you start. To enter, use the acceleration lane to reach the speed of traffic, signal, find a gap, and merge; vehicles already on the freeway have the right-of-way.",
          "Once on, keep a steady speed and at least a 4-second gap, use the right lane if you are slower than traffic, and use the left lanes to pass. Adjust your speed to let others merge. To exit, move into the exit lane early and slow down on the ramp, not on the main lanes. Many Texas freeways have frontage roads, and toll lanes or managed lanes with their own entry points; read the signs well ahead.",
          "Lights help you see and help others see you. Texas law requires headlights from 30 minutes after sunset until 30 minutes before sunrise, and any time you cannot clearly see people or vehicles 1,000 feet ahead, such as in heavy rain or fog.",
          "Daytime running lights don't count, because on many cars they leave the taillights dark. Switch to low beams within 500 feet of an oncoming vehicle and within 300 feet when following another vehicle, and use low beams in fog, heavy rain, or dust, because high beams reflect back into your eyes.",
          "Good drivers adjust before conditions force them to. Think about six things: traffic, weather, visibility, the roadway, your vehicle, and you. A storm, a dirty windshield, a gravel road, worn tires, or being tired or upset can each mean slowing down, leaving more space, choosing a different route, or not driving at all. Planning your route, checking the weather, and leaving early are part of controlling speed, because they remove the reasons to hurry.",
          "Toll roads and managed lanes are common in Texas metro areas. Many collect tolls electronically, either through a toll tag or by billing the registered owner by mail from a photo of the license plate. Never stop, back up, or cross solid lines to reach or avoid a toll lane; take the next exit and adjust your route. Unpaid tolls add fees, and habitual toll violators can be blocked from renewing their vehicle registration."
        ],
        sections: [
          {at: 0, title: "Speed limits"},
          {at: 3, title: "Speed and stopping distance"},
          {at: 5, title: "Freeways"},
          {at: 7, title: "Headlights"},
          {at: 9, title: "Adjusting to conditions"},
          {at: 10, title: "Toll roads and managed lanes"}
        ],
        figures: [
          {after: 1, kind: "speed-limits"},
          {after: 4, kind: "stopping-distance"},
          {after: 8, kind: "headlight-rules"}
        ],
        keyPoints: [
          "Basic speed law: never faster than reasonable and prudent for conditions, whatever the sign says",
          "Default limits: 30 mph urban, 15 mph alley, 70 mph numbered highways outside urban districts, 60 mph other rural roads",
          "Beach speed limit: 15 mph unless a lower limit is posted",
          "Stopping distance at 70 mph on dry pavement is about 387 feet",
          "Freeway merging traffic yields to traffic already on the freeway; slow down on the exit ramp, not the main lanes",
          "Headlights from 30 minutes after sunset to 30 minutes before sunrise and whenever you can't see 1,000 feet; dim within 500 ft oncoming, 300 ft following"
        ],
        quiz: [
          { q: "What is the speed limit on a Texas beach when no other limit is posted?", options: ["10 mph", "15 mph", "25 mph", "30 mph"], correct: 1, why: "Texas sets a 15 mph limit on beaches unless a lower limit is posted." },
          { q: "What is the default speed limit in a Texas urban district when no sign is posted?", options: ["25 mph", "35 mph", "30 mph", "40 mph"], correct: 2, why: "The statutory default in an urban district is 30 mph." },
          { q: "The posted limit is 70 mph, but heavy rain has cut visibility. What does the basic speed law require?", options: ["Drive at a speed that is reasonable and prudent for the conditions", "Drive exactly 70 mph to keep up", "Drive 10 mph under the limit", "Turn on hazard lights and keep 70 mph"], correct: 0, why: "Texas's basic speed law requires a speed that is reasonable and prudent for actual conditions. The posted limit is a maximum for ideal conditions." },
          { q: "You are merging onto a freeway from an entrance ramp. Who has the right-of-way?", options: ["You, because you are signaling", "Whoever is going faster", "The vehicle in the left lane", "Vehicles already on the freeway"], correct: 3, why: "Merging drivers must yield to traffic already on the freeway. Use the acceleration lane to match speed and find a gap." },
          { q: "When must you switch to low beams for an oncoming vehicle?", options: ["Within 1,000 feet", "Within 500 feet", "Within 200 feet", "Only if the other driver flashes you"], correct: 1, why: "Texas requires low beams within 500 feet of an oncoming vehicle and within 300 feet of a vehicle you are following." },
          { q: "Roughly how does doubling your speed affect braking distance?", options: ["It stays about the same", "It doubles", "It about quadruples", "It halves"], correct: 2, why: "Braking distance grows with the square of speed, so doubling speed makes the braking part about four times longer." }
        ]
      },
      {
        id: "A5.3",
        title: "Fatigue, emergencies, and work zones (SB 1366)",
        minutes: 14,
        type: "reading",
        body: [
          "Fatigue is a hidden danger, especially on long, straight Texas highways. The steady hum of engine, wind, and tires can lull you into highway hypnosis, a drowsy state where you are looking at the road but not really seeing it. Warning signs include yawning, heavy eyelids, drifting out of your lane, hitting rumble strips, missing an exit, and not remembering the last few miles.",
          "Being awake for 18 hours impairs driving about as much as a BAC of 0.05, and 24 hours awake is roughly like 0.10. Young adults working late shifts or driving home after a long day are at real risk. Stop at least every two hours or 100 miles, and if you are drowsy, coffee and loud music won't fix it. Pull off somewhere safe and rest, or let someone else drive.",
          "If your vehicle breaks down, get it off the road if you possibly can; a car with a flat tire can be driven slowly onto the shoulder. Turn on your hazard lights, use reflective triangles or flares if you have them, and call for help. If you can't get the car off the road, get everyone out and well away from traffic. Standing beside or behind a disabled car on a highway shoulder is one of the most dangerous places a person can be.",
          "Know what to do in an emergency before you face one. In a skid, ease off the gas, don't slam the brakes, and steer where you want the car to go. If your brakes fail, pump them (unless you have anti-lock brakes), shift to a lower gear, and apply the parking brake gradually. If your wheels run off the pavement, grip the wheel, ease off the gas, and steer back only after you have slowed and checked traffic.",
          "In a blowout, hold the wheel firmly, take your foot off the gas, steer straight, and brake gently once the car is under control. Texas leads the nation in flood deaths, and many happen in vehicles: a foot of water can float many cars, and two feet of rushing water can carry away pickups and SUVs. Turn Around, Don't Drown.",
          "Work zones combine many of these risks. Senate Bill 1366, passed by the Texas Legislature in 2025, requires driver education courses to teach how to operate a vehicle safely in construction and maintenance work zones. Texas law (Transportation Code §472.022) defines a work zone as part of a highway where construction or maintenance is going on and that is marked by signs showing where it begins and ends and stating FINES DOUBLE WHEN WORKERS PRESENT.",
          "In 2025, TxDOT counted more than 28,000 work-zone crashes in Texas, and 203 people died. Most were drivers and passengers, and the most common crash is a rear-end collision caused by following too closely, distraction, or speed.",
          "Learn to recognize the zone before you are in it. Work-zone warning signs are orange diamonds with black lettering or symbols, such as ROAD WORK AHEAD, RIGHT LANE CLOSED AHEAD, BE PREPARED TO STOP, and FLAGGER AHEAD. Cones, drums, barricades, and vertical panels mark the edge of the open lane. A flashing arrow board tells you which way to merge.",
          "A white rectangular sign showing a work-zone speed limit is the law, whether or not you see anyone working. Flaggers direct traffic with a STOP/SLOW paddle or a red flag; when STOP faces you, stop and stay stopped until it turns to SLOW. Under Texas law a flagger counts as a warning device, so disobeying one is an offense. If a pilot car shows a FOLLOW ME sign, stay behind it.",
          "Inside the zone, slow to the posted limit before the first cone, put the phone away, keep at least a 4-second gap, stay in your lane, merge where the signs tell you to, and watch for workers and equipment entering the road.",
          "Under Transportation Code §542.404, when a traffic offense is committed in a work zone while workers are present, both the minimum and maximum fines double. Disobeying a warning sign or flagger, or driving around a barricade, is its own offense, and driving around a barricade placed because water is over the road is a Class B misdemeanor.",
          "The Move Over or Slow Down law (§545.157) also applies in and around work zones. When you approach a stopped TxDOT, construction, or maintenance vehicle with warning lights on and no barrier between it and your lane, or a stopped police, fire, EMS, tow, or utility vehicle with its lights flashing, move out of the lane next to it, or slow to 20 mph below the posted limit (5 mph when the limit is under 25).",
          "A first offense is a fine of $500 to $1,250, and causing bodily injury makes it a Class A misdemeanor. The doubled fines, the lawsuits, and the insurance costs are real, but the biggest price of a work-zone crash is an injury or death that cannot be undone.",
          "Plan around work zones and weather before you leave. Check DriveTexas.org, which TxDOT runs, or a navigation app for closures, lane shifts, and flooded roads, and give yourself extra time so you never feel pressure to make it up inside a zone. Night work zones deserve extra care: lighting is uneven, work lights can cause glare, and fatigue makes it easier to miss a lane shift. The work-zone speed limit and the doubled fines apply all the way to the END ROAD WORK sign, even if traffic loosens up."
        ],
        sections: [
          {at: 0, title: "Fatigue"},
          {at: 2, title: "Breakdowns and emergencies"},
          {at: 5, title: "Work zones"},
          {at: 10, title: "Work-zone fines and Move Over"},
          {at: 13, title: "Plan ahead"}
        ],
        figures: [
          {after: 1, kind: "fatigue-bac"},
          {after: 4, kind: "emergency-actions"},
          {after: 9, kind: "work-zone"}
        ],
        keyPoints: [
          "Drowsy driving: 18 hours awake is like a 0.05 BAC; only sleep fixes it. Stop every 2 hours or 100 miles",
          "Breakdown: get off the road, hazards on, stay well away from traffic",
          "Skid: ease off the gas and steer where you want to go; blowout: hold the wheel, steer straight, brake gently",
          "SB 1366 (2025) requires work-zone instruction; work zones are marked by signs stating FINES DOUBLE WHEN WORKERS PRESENT",
          "Fines double in a work zone when workers are present (§542.404); obey flaggers and work-zone speed limits",
          "Move Over or Slow Down: change lanes or slow 20 mph below the limit; first offense $500 to $1,250"
        ],
        quiz: [
          { q: "You are getting drowsy on a long highway drive. What actually fixes it?", options: ["Opening the window", "Turning up the music", "Pulling off somewhere safe to rest or switching drivers", "Drinking an energy drink and pushing on"], correct: 2, why: "Fresh air, music, and caffeine only mask fatigue for a short time. Rest or a fresh driver is the only real fix." },
          { q: "Your car starts to skid on a wet curve. What should you do first?", options: ["Ease off the gas and steer where you want the car to go", "Slam on the brakes", "Shift into neutral", "Turn the wheel hard the opposite way"], correct: 0, why: "Easing off the gas and steering smoothly where you want to go lets the tires regain grip. Slamming the brakes can lock the wheels." },
          { q: "When do traffic fines double in a Texas work zone?", options: ["Any time orange cones are present", "Only at night", "Only on interstate highways", "When workers are present and the zone is properly marked"], correct: 3, why: "Under Transportation Code §542.404, both minimum and maximum fines double for offenses committed in a marked work zone while workers are present." },
          { q: "A flagger holds a paddle with STOP facing you. What must you do?", options: ["Slow down and proceed carefully", "Stop and stay stopped until the paddle turns to SLOW", "Stop, then go when the oncoming lane looks clear", "Honk and proceed"], correct: 1, why: "STOP means stop and wait until the flagger turns the paddle to SLOW. Disobeying a flagger is an offense." },
          { q: "What does Senate Bill 1366 (2025) require of driver education courses?", options: ["Teaching safe driving in construction and maintenance work zones", "A road test in a work zone", "Eliminating the 15 mph beach limit", "Raising rural speed limits"], correct: 0, why: "SB 1366 added instruction on operating a vehicle in construction and maintenance work zones to Texas driver education." },
          { q: "A stopped TxDOT truck with flashing lights is on the shoulder of a 60 mph road. You can't safely change lanes. What does the Move Over law require?", options: ["Nothing, since you can't change lanes", "Slow to 50 mph", "Stop behind the truck", "Slow to 40 mph or less"], correct: 3, why: "If you can't move over, you must slow to 20 mph below the posted limit: 40 mph on a 60 mph road." }
        ]
      }
    ]
  },
  {
    id: "A6", num: 6, poiTopic: 6,
    title: "Alcohol and other drugs",
    blurb: "How impairment works, DWI and DUI, open container, implied consent, and ALR.",
    chapters: [
      {
        id: "A6.1",
        title: "Alcohol, other drugs, DWI, and DUI",
        minutes: 14,
        type: "reading",
        body: [
          "Alcohol and other drugs are involved in a large share of Texas traffic deaths, and drivers in their late teens and early twenties are among the most likely to be in those crashes. This chapter covers how impairment works, what the law says, and what the penalties are. If you are 18, 19, or 20, pay special attention: for alcohol, Texas law still treats you as a minor, and that changes the rules for you.",
          "Under the Texas Penal Code, a person is intoxicated in either of two ways: by not having the normal use of their mental or physical faculties because of alcohol, a drug, a controlled substance, or a combination; or by having a blood alcohol concentration (BAC) of 0.08 or more. The first definition matters as much as the second. You can be arrested for driving while intoxicated with a BAC below 0.08, or with no alcohol at all, if a drug has taken away your normal control.",
          "Alcohol is a depressant. One of its first effects is on judgment, which is why someone who has been drinking often feels fine to drive. Then it slows reaction time, blurs and narrows vision, weakens coordination, and makes it hard to judge the speed and distance of other vehicles. Marijuana affects concentration, judgment, and perception.",
          "Stimulants such as cocaine and amphetamines can cause lapses in attention and risky, edgy driving. Sedatives, many prescription painkillers, and some over-the-counter medicines such as antihistamines cause drowsiness; read the labels. A valid prescription is not a defense if the drug impairs you. Mixing drugs, especially with alcohol, multiplies the effects.",
          "A standard drink, meaning a 12-ounce beer, a 5-ounce glass of wine, or a drink with 1.5 ounces of liquor, contains about the same amount of alcohol. The body removes roughly one drink per hour, and nothing speeds that up: not coffee, not a cold shower, not exercise.",
          "Only time sobers a person up. Body weight, food, medications, and health all change how fast BAC rises, which is why no one can safely guess their own BAC. A smaller person can approach 0.08 after only a few drinks.",
          "If you are under 21, any detectable amount of alcohol while driving is an offense. Driving Under the Influence by a minor (DUI) means a person under 21 operating a motor vehicle in a public place with any detectable amount of alcohol, even if not intoxicated. A first offense is a Class C misdemeanor with a fine of up to $500, 20 to 40 hours of community service, a required alcohol awareness course, and a license suspension.",
          "A minor may also not buy, possess, or consume alcohol, or use a fake or borrowed ID to get it. Using a fake ID, lending your license, or carrying more than one license brings its own suspension. A driver under 21 who is actually intoxicated, or has a BAC of 0.08 or more, can be charged with full DWI, not only DUI.",
          "Driving While Intoxicated (DWI) applies at any age. A first DWI is a Class B misdemeanor with a fine of up to $2,000, 72 hours to 180 days in jail, and a license suspension. A BAC of 0.15 or more makes it a Class A misdemeanor, with up to a year in jail and a fine of up to $4,000.",
          "A second DWI is a Class A misdemeanor with 30 days to a year in jail, and a third is a felony with 2 to 10 years in prison. DWI with a passenger younger than 15 is a state jail felony.",
          "If an intoxicated driver causes serious bodily injury, the charge is intoxication assault, a third-degree felony with 2 to 10 years in prison. If someone dies, it is intoxication manslaughter, a second-degree felony with 2 to 20 years. A conviction can also bring an ignition interlock device, a state traffic fine on top of the court's fine, and years of much higher insurance premiums.",
          "Texas's open container law makes it illegal to have an open container of alcohol in the passenger area of a motor vehicle on a public highway, whether the vehicle is moving, stopped, or parked.",
          "The passenger area includes the glove box and any place within reach of the driver or a passenger; an open bottle belongs in the trunk, or behind the last upright seat if the vehicle has no trunk. The offense is a Class C misdemeanor with a fine of up to $500, and if the driver is also convicted of DWI, the open container raises the minimum jail time to six days.",
          "The most reliable way to avoid every penalty in this chapter is a plan made in advance. Decide before you go out how you will get home. Choose a sober driver who really stays sober, use a rideshare or taxi, or stay where you are.",
          "Never ride with a driver who has been drinking or using drugs, and speak up for friends who are about to. A ride you feel awkward asking for is always better than a crash or an arrest.",
          "Texas also makes public intoxication an offense: being intoxicated in a public place to the degree that you may endanger yourself or others. For anyone under 21, an alcohol conviction can also bring a driver license suspension. Hosts and friends carry responsibility too. Anyone who sells or provides alcohol to a person under 21, other than a parent, guardian, or adult spouse who is present, commits an offense."
        ],
        sections: [
          {at: 0, title: "What “intoxicated” means"},
          {at: 2, title: "How alcohol and drugs affect driving"},
          {at: 4, title: "Standard drinks and BAC"},
          {at: 6, title: "Under 21: zero tolerance"},
          {at: 8, title: "DWI penalties"},
          {at: 11, title: "Open containers"},
          {at: 13, title: "Make a plan"},
          {at: 15, title: "Public intoxication"}
        ],
        figures: [
          {after: 1, kind: "bac-scale"},
          {after: 4, kind: "standard-drinks"},
          {after: 9, kind: "dwi-ladder"}
        ],
        keyPoints: [
          "Intoxicated = loss of normal mental or physical faculties, OR a BAC of 0.08 or more",
          "Under 21: any detectable alcohol while driving is DUI by a minor; 18- to 20-year-olds are minors for alcohol",
          "Only time lowers BAC: roughly one standard drink per hour",
          "First DWI: Class B, up to $2,000 and 72 hours to 180 days in jail; BAC 0.15+ makes it Class A",
          "Intoxication assault: 2 to 10 years; intoxication manslaughter: 2 to 20 years",
          "Open container in the passenger area is illegal even when parked; up to $500 fine"
        ],
        quiz: [
          { q: "Which statement about the Texas definition of intoxicated is correct?", options: ["You can only be intoxicated with a BAC of 0.08 or more", "Prescription drugs can never make you intoxicated", "Loss of normal mental or physical faculties from alcohol or drugs counts, even below 0.08", "Marijuana is not included"], correct: 2, why: "Texas defines intoxication as losing the normal use of mental or physical faculties from alcohol or drugs, or having a BAC of 0.08 or more. Either one is enough." },
          { q: "You are 19 and had one beer an hour ago. You feel completely sober. If you drive, what is true?", options: ["It is legal because your BAC is under 0.08", "Any detectable alcohol makes it the offense of DUI by a minor", "It is legal if you wait 30 minutes", "Only the passenger can be charged"], correct: 1, why: "For drivers under 21, Texas has zero tolerance: any detectable amount of alcohol while driving is an offense." },
          { q: "What lowers your BAC?", options: ["Only time", "Coffee", "A cold shower", "Eating after drinking"], correct: 0, why: "The body removes alcohol at a steady rate of roughly one standard drink per hour. Nothing speeds it up." },
          { q: "What is the penalty class for a first DWI with a BAC under 0.15?", options: ["Class C misdemeanor", "State jail felony", "Third-degree felony", "Class B misdemeanor"], correct: 3, why: "A first DWI is a Class B misdemeanor: up to $2,000 and 72 hours to 180 days in jail. A BAC of 0.15 or more raises it to Class A." },
          { q: "Where may an open bottle of liquor legally ride in a car that has a trunk?", options: ["In the trunk", "In the glove box", "Under the passenger seat", "In the back seat if it is capped loosely"], correct: 0, why: "The passenger area includes the glove box and anything within reach. An open container must be in the trunk." },
          { q: "An intoxicated driver causes a crash in which someone dies. What is the charge?", options: ["DWI, Class B", "Intoxication manslaughter, a second-degree felony", "Reckless driving", "Open container"], correct: 1, why: "Causing a death while intoxicated is intoxication manslaughter, a second-degree felony punishable by 2 to 20 years in prison." }
        ]
      },
      {
        id: "A6.2",
        title: "Implied consent and Administrative License Revocation",
        minutes: 13,
        type: "reading",
        body: [
          "Before you ever face a DWI stop, you have already agreed to something. Under Texas's implied consent law (Transportation Code §724.011), anyone who drives a motor vehicle in a public place in Texas has consented to give a breath or blood specimen if a peace officer arrests them for DWI, or, for a driver under 21, if the officer has reason to believe the driver has any detectable alcohol. It applies to every driver: Texas residents, visitors, and people without a license at all. Getting behind the wheel is the agreement.",
          "A DWI stop usually builds evidence long before anyone mentions a breath test. Officers watch for driving cues such as weaving, drifting over lines, wide turns, braking for no reason, or sitting too long at a green light. At the window they look and listen for the smell of alcohol or marijuana, slurred speech, bloodshot eyes, fumbling, and open containers. If they suspect impairment, they may ask you to step out for the three standardized field sobriety tests: horizontal gaze nystagmus, the walk-and-turn, and the one-leg stand.",
          "If you are arrested, the officer reads you a statutory warning, usually from DPS form DIC-24, explaining what happens if you refuse a specimen and what happens if you give one and fail. Many people believe refusing is a clever move: no test, no case. It isn't.",
          "The state still has the officer's observations, your driving, the field sobriety tests, and dashcam or body-camera video. An officer can also ask a judge for a warrant to draw your blood, and many counties run no-refusal weekends with judges on call to sign warrants within minutes. Your refusal itself can be used as evidence at trial (§724.061).",
          "Refusing or failing also starts Administrative License Revocation (ALR), a DPS civil process that runs separately from the criminal case. For a driver 21 or older, a test result of 0.08 or more brings a 90-day suspension on a first offense. Refusing a test brings 180 days, or two years with a prior alcohol or drug enforcement contact.",
          "For a driver under 21, any detectable alcohol brings a suspension of 60 days the first time, 120 days the second, and 180 days after that. A refusal is often the longest suspension on the table, and it does nothing to stop the criminal case.",
          "The ALR process moves fast. The officer usually takes your Texas license and serves a notice of suspension, which works as a temporary driving permit; the suspension starts on the 40th day after you receive it. You have only 15 days to request an ALR hearing before an administrative law judge.",
          "If you don't ask in time, the suspension begins automatically. The hearing looks at narrow questions, such as whether the stop and arrest were lawful and whether you refused or failed. It is not a trial about guilt, and winning or losing it does not decide the criminal case. Getting your license back afterward requires a reinstatement fee.",
          "Implied consent applies even if you have never held a Texas license. If you don't have one, Texas can deny you a license for the length of the suspension, so an ALR case can delay the very license this course is helping you earn. Visitors can face consequences at home, too, because states share suspension and conviction records.",
          "The real lesson is not how to handle a DWI stop; it is how to make sure you never face one. Implied consent, ALR, blood warrants, and DWI penalties only matter to a driver who chose to drive after drinking or using drugs. Make that choice before you leave home, every time.",
          "A conviction adds more costs. A court may order an ignition interlock device, a breath-testing unit wired to the ignition that keeps the car from starting until you blow a clean sample, and one is required as a bond condition in many repeat cases. You will also pay court costs, a state traffic fine, license reinstatement fees, and possibly an alcohol education program.",
          "Reinstating a license after a DWI suspension usually requires an SR-22 certificate of insurance, and premiums can stay much higher for years; some insurers drop a driver after a DWI. Add lawyer's fees and missed work, and a single arrest can cost thousands of dollars before anyone talks about jail. Those numbers are why a rideshare home is always the cheaper option."
        ],
        sections: [
          {at: 0, title: "Implied consent"},
          {at: 1, title: "The DWI stop"},
          {at: 4, title: "Administrative License Revocation (ALR)"},
          {at: 8, title: "Drivers without a Texas license"},
          {at: 9, title: "The real lesson"},
          {at: 10, title: "The cost of a conviction"}
        ],
        figures: [
          {after: 5, kind: "alr-suspensions"},
          {after: 7, kind: "alr-timeline"}
        ],
        keyPoints: [
          "Implied consent (§724.011): driving in Texas means you've agreed to a breath or blood test if arrested for DWI",
          "Refusing doesn't stop the case: officers can get a blood warrant, and the refusal can be used at trial",
          "ALR is a civil DPS suspension separate from the criminal case",
          "Age 21+: 90 days for failing (0.08+); 180 days for a first refusal; 2 years for refusal with a prior",
          "Under 21: 60 / 120 / 180 days for any detectable alcohol",
          "Request an ALR hearing within 15 days; suspension begins on day 40"
        ],
        quiz: [
          { q: "What is implied consent in Texas?", options: ["Agreeing to a vehicle search during any stop", "Having already agreed, by driving, to give a breath or blood specimen if arrested for DWI", "Permission to drive someone else's car", "Agreeing to a field sobriety test at every stop"], correct: 1, why: "Under §724.011, driving in a public place in Texas means you have consented to a breath or blood specimen if you are arrested for DWI." },
          { q: "A 23-year-old driver refuses a breath test after a first DWI arrest, with no prior history. How long is the ALR suspension?", options: ["90 days", "60 days", "No suspension, because no test was taken", "180 days"], correct: 3, why: "A first refusal brings a 180-day ALR suspension, longer than the 90 days for failing a test." },
          { q: "How long do you have to request an ALR hearing after receiving the notice of suspension?", options: ["15 days", "40 days", "90 days", "One year"], correct: 0, why: "You must request the hearing within 15 days. Otherwise the suspension starts automatically on the 40th day." },
          { q: "Which statement about refusing a breath test is true?", options: ["It ends the criminal case", "It prevents any blood draw", "An officer can get a warrant for a blood draw, and the refusal can be used as evidence", "It only matters for drivers under 21"], correct: 2, why: "A judge can sign a blood warrant, and §724.061 allows the refusal to be introduced at trial. The criminal case continues." },
          { q: "How does ALR relate to the criminal DWI case?", options: ["They are separate; ALR is a civil license action that runs on its own track", "ALR only happens after a conviction", "Winning ALR ends the criminal case", "ALR replaces the criminal case for first offenses"], correct: 0, why: "ALR is an administrative DPS process. It runs separately and does not decide guilt in the criminal case." },
          { q: "A 20-year-old's test shows a small but detectable amount of alcohol on a first offense. What ALR suspension applies?", options: ["None", "30 days", "60 days", "Two years"], correct: 2, why: "For drivers under 21, any detectable alcohol brings a 60-day ALR suspension on a first offense, 120 days on a second, and 180 days after that." }
        ]
      }
    ]
  },
  {
    id: "A7", num: 7, poiTopic: 7,
    title: "Cooperating with other roadway users",
    blurb: "Crash-scene duties, traffic stops and the CSEA video, Driving with Disabilities, and sharing the road with large vehicles and motorcycles.",
    chapters: [
      {
        id: "A7.1",
        title: "Crash-scene duties",
        minutes: 13,
        type: "reading",
        body: [
          "A crash is the one moment when the most expensive mistake usually isn't the collision; it's what you do in the next sixty seconds. Texas Transportation Code chapter 550 lists duties that apply to every driver in every crash, whether or not you think it was your fault. The penalties for skipping them are far heavier than the penalties for causing the crash, so learn the list now, while you are calm.",
          "Duty one is to stop. Stop at the scene, or as close to it as you safely can without blocking traffic more than necessary, and stay until your other duties are done. Duty two is to give reasonable assistance to anyone injured (§550.023). In practice that means calling 911, asking for medical help, and arranging transport if a person clearly needs treatment or asks for it.",
          "Don't move an injured person unless they are in immediate danger, such as from fire. Duty three is to exchange information: give your name, address, vehicle registration number, and the name of your insurance company, and show your driver license if asked. Get the same from the other drivers.",
          "Leaving the scene escalates with the harm. Leaving a crash that caused injury can bring up to five years in prison, or a year in county jail and a fine of up to $5,000. If the crash caused serious bodily injury, leaving is a third-degree felony with 2 to 10 years in prison. If someone died, it is a second-degree felony with 2 to 20 years.",
          "Leaving a damage-only crash is a misdemeanor. If you hit an unattended vehicle, you must find the owner or leave a note in a visible place with your name, address, and an explanation; if you damage a fence, sign, or other fixture, you must notify the owner. Driving off after denting a parked car is still a hit-and-run.",
          "If a crash injures or kills anyone, or leaves a vehicle unable to be driven normally and safely, notify police immediately by the quickest means; in practice, call 911. An officer who investigates a crash involving injury, death, or apparent property damage of $1,000 or more files the Texas Peace Officer's Crash Report (CR-3) with TxDOT, and you can buy a copy later online.",
          "Drivers no longer file their own crash report with the state. If no officer comes, write down everything yourself and report the crash to your insurance company promptly; most policies require prompt notice.",
          "If no one is hurt and every vehicle can be driven normally and safely, move the vehicles out of the travel lanes, to the shoulder, a frontage road, or the nearest side street, before exchanging information. Standing in a live freeway lane to talk about a fender-bender is how a minor crash becomes a fatal one. Turn on your hazard lights and keep everyone well away from traffic.",
          "At the scene, stick to facts. You may not know who was at fault in the chaos of the moment, and statements like 'I'm so sorry, I didn't see you' can be treated as admissions later.",
          "Photograph the vehicles, damage, license plates, the road and signs, and any visible injuries. Get names and phone numbers of witnesses. Note the time, place, and weather. Then let the investigation and the insurers sort out fault.",
          "Texas's Good Samaritan law (Civil Practice and Remedies Code §74.151) generally protects a person who gives emergency care in good faith at the scene, unless they act with willful or wanton negligence. Basic help means calling 911 with a clear location, stopping serious bleeding with firm pressure using a clean cloth, keeping the person still and calm, and watching their breathing until help arrives. Don't assume someone is uninjured just because they say so; some injuries show up later.",
          "If a crash involves any suspicion of alcohol or drugs, never leave to sober up or avoid a test. That turns one serious problem into several felonies. The script is short enough to remember under stress: stop, call 911 and help the injured, move vehicles out of traffic if you can, exchange information, document everything, and never drive away.",
          "Keep a simple crash kit in the glove box: your insurance card, a pen and paper, a flashlight, and reflective triangles. With your phone you can photograph the other driver's license, plate, and insurance card, which avoids copying mistakes made under stress."
        ],
        sections: [
          {at: 0, title: "Your duties after a crash"},
          {at: 3, title: "Leaving the scene"},
          {at: 5, title: "Reporting a crash"},
          {at: 7, title: "Clear the road"},
          {at: 8, title: "Stick to the facts"},
          {at: 10, title: "Helping, and staying at the scene"},
          {at: 12, title: "Your crash kit"}
        ],
        figures: [
          {after: 2, kind: "crash-duties"},
          {after: 12, kind: "crash-kit"}
        ],
        keyPoints: [
          "Stop, give reasonable assistance, and exchange name, address, registration, and insurance; show your license if asked",
          "Leaving a crash with injury or death is a felony; leaving costs more than the crash itself",
          "Hit an unattended vehicle: find the owner or leave a note with your name and address",
          "Call police when anyone is hurt or killed or a vehicle can't be driven; officers file the CR-3",
          "If no one is hurt and the cars can move, get them out of the travel lanes before exchanging information",
          "Stick to facts, document everything, and notify your insurer promptly"
        ],
        quiz: [
          { q: "You are in a crash and someone is injured. What does Texas law require first?", options: ["Drive to the nearest police station", "Stop at or near the scene and remain to give aid and information", "Move your car home and call your insurer", "Wait for the other driver to call police"], correct: 1, why: "Chapter 550 requires you to stop at or as close to the scene as possible, give reasonable assistance, and exchange information." },
          { q: "You back into an unattended parked car in a lot and can't find the owner. What must you do?", options: ["Nothing, since no one saw it", "Call your insurance company only", "Leave a note in a visible place with your name, address, and an explanation", "Wait one hour, then leave"], correct: 2, why: "Texas law requires you to locate the owner or leave a note with your name, address, and a statement of the circumstances. Driving away is a hit-and-run." },
          { q: "A minor crash on a freeway: no one is hurt and both cars drive normally. What should you do?", options: ["Move the vehicles out of the travel lanes before exchanging information", "Leave the cars exactly where they stopped for police", "Exchange information while standing in the lane", "Leave without exchanging information because damage is minor"], correct: 0, why: "When no one is hurt and the vehicles can be driven safely, Texas expects you to move them out of the travel lanes first." },
          { q: "What is leaving the scene of a crash that caused a death?", options: ["A Class C misdemeanor", "A traffic ticket", "A Class B misdemeanor", "A second-degree felony"], correct: 3, why: "Leaving the scene of a crash involving death is a second-degree felony punishable by 2 to 20 years in prison." },
          { q: "Who files the CR-3 crash report with TxDOT?", options: ["The investigating peace officer", "Each driver within 10 days", "The insurance company", "The vehicle owner's mechanic"], correct: 0, why: "Officers who investigate crashes involving injury, death, or $1,000 or more in apparent damage file the CR-3. Drivers no longer file a state crash report." },
          { q: "What is the best way to help a person who is bleeding heavily after a crash?", options: ["Move them to your car", "Give them water", "Apply firm pressure with a clean cloth and call 911", "Leave them alone until police arrive"], correct: 2, why: "Firm, direct pressure is the basic first-aid step for serious bleeding. Call 911 and don't move the person unless they are in immediate danger." }
        ]
      },
      {
        id: "A7.2",
        title: "Traffic stops, the CSEA video, and Driving with Disabilities",
        minutes: 30,
        type: "reading",
        media: [
          {
            kind: "video",
            title: "Flashing Lights — Community Safety Education Act video",
            provider: "Texas Department of Licensing and Regulation",
            url: "https://youtu.be/wn9NegqFqlk",
            embedUrl: "https://www.youtube.com/embed/wn9NegqFqlk",
            durationSec: 965,
            required: true,
            requirement: "Education Code §1001.109 — demonstration of proper actions during a traffic stop",
            sourcePage: "https://www.tdlr.texas.gov/driver/curriculum-resources.htm"
          }
        ],
        body: [
          "The Community Safety Education Act (Senate Bill 30, 2017) requires every Texas driver education course to teach what to do during a traffic stop, the duties of officers, your rights, and how to file a complaint or a compliment (Education Code §1001.109). Most people learn how a stop works while in the middle of one, which is the worst possible time. This chapter shows and explains the proper actions so the next few minutes are predictable for both you and the officer.",
          "Required activity: watch “Flashing Lights,” the official Community Safety Education Act video produced for TDLR with DPS, the Texas Commission on Law Enforcement, and the Texas Education Agency (about 16 minutes). The video shows two versions of the same traffic stop, one full of mistakes by both sides and one done the right way, and it demonstrates the proper actions for drivers, passengers, and officers. As you watch, note each step the driver takes in the second stop and why it makes the stop safer.",
          "When you see emergency lights behind you, signal, slow down, and pull over to the right as soon as it is safe, as far from traffic as you can. On a freeway, the nearest wide shoulder or exit is fine. If you aren't sure the vehicle is a real police car, turn on your hazards, drive slowly to a well-lit public place, and call 911 to confirm.",
          "Once stopped, put the car in park, set the parking brake, and turn off the engine. At night, turn on the interior light. Lower your window, keep both hands on top of the steering wheel, and stay in the car unless the officer asks you to step out. Passengers should also stay in the car and keep their hands visible.",
          "Tell the officer where your license and proof of insurance are before you reach for them. Texas law requires you to carry your license while driving and show it when an officer asks (Transportation Code §521.025).",
          "If you hold a License to Carry and are carrying a handgun, you must show that license along with your driver license when asked for identification; with or without one, calmly tell the officer that a firearm is in the vehicle and where it is. Giving a false name, address, or date of birth to an officer who has lawfully detained or arrested you is a crime (Penal Code §38.02).",
          "Officers have duties too. Peace officers enforce traffic and criminal laws to keep the roads safe, and they are trained to approach every stop with caution because they cannot know who is in the car.",
          "Like you, the officer wants to get home safely at the end of the shift. They are expected to identify themselves, explain the reason for the stop, and act professionally. You have rights. You may politely ask why you were stopped and ask for the officer's name and badge number.",
          "Apart from identifying yourself, you don't have to answer questions about where you are going or what you have been doing. You may say, “I don't consent to a search,” but an officer with probable cause may search anyway, and you must never physically resist. You may record the stop as long as you don't interfere.",
          "Signing a citation is a promise to appear in court or pay, not an admission of guilt; you can contest it in the court listed on the ticket. Don't argue at the roadside. If you believe an officer acted improperly, or did an excellent job, write down the officer's name, badge number, and agency, and the date, time, and place.",
          "Every Texas law enforcement agency must have a process for receiving complaints and compliments and must tell the public how to use it. Contact that agency, such as the city police, county sheriff, constable, or DPS, through its online form, internal affairs or professional standards office, by mail, or in person. Compliments go through the same channels and are used in officer evaluations.",
          "The Texas Driving with Disabilities Program makes stops safer for drivers who communicate differently. You need to know five things about it. First, its purpose: a deaf driver who doesn't respond to a spoken command, or a person with autism or PTSD who avoids eye contact or startles, can look to an officer like someone resisting or impaired; knowing about the condition lets the officer slow down and communicate clearly.",
          "Second, it is voluntary, and you can take part in two separate ways: on your driver license or ID through DPS, and on your vehicle registration through TxDMV. You can do one or both.",
          "Third, the eligible conditions: autism, brain injury, cerebral palsy, Down syndrome, mild intellectual disability, Parkinson's disease, PTSD, speech and language disorders, and being deaf or hard of hearing; your doctor decides whether a condition qualifies. Fourth, the license indicator: your physician completes DPS form DL-101, and DPS prints “Communication Impediment” or “Deaf/Hard of Hearing” on your license or ID.",
          "Fifth, the registration notice: TxDMV form VTR-216 (Communication Impediment) or VTR-215 (Deaf Driver Awareness, for a specialty plate) adds the information to the vehicle's record, so an officer sees it when running the plate. Texas officers receive TCOLE training on communicating with people who have these conditions. At a stop, let the officer know about your condition, or show a card from your visor after saying where it is."
        ],
        sections: [
          {at: 0, title: "Why this lesson matters"},
          {at: 2, title: "When you are pulled over"},
          {at: 4, title: "Documents and firearms"},
          {at: 6, title: "What officers do"},
          {at: 8, title: "Your rights"},
          {at: 10, title: "Complaints and compliments"},
          {at: 11, title: "Texas Driving with Disabilities Program"}
        ],
        figures: [
          {after: 3, kind: "traffic-stop"}
        ],
        keyPoints: [
          "CSEA (SB 30) / Education Code §1001.109: watch TDLR's “Flashing Lights” video (about 16 minutes)",
          "Pull over safely, engine off, interior light on at night, window down, hands on the wheel, stay in the car",
          "Show your license on request; never give false identifying information; disclose a firearm and its location",
          "You may decline a search, remain silent beyond identifying yourself, and record without interfering; never resist",
          "Complaints and compliments go to the officer's agency: note name, badge number, agency, date, time, and place",
          "Driving with Disabilities: purpose, voluntary DPS and TxDMV options, eligible conditions, DL-101 license indicator, VTR-216 or VTR-215 registration notice"
        ],
        quiz: [
          { q: "An officer signals you to stop at night. Which set of actions is correct?", options: ["Get out and walk to the patrol car with your documents", "Pull over safely, turn off the engine, turn on the interior light, and keep your hands on the wheel", "Keep driving until you reach your home", "Reach into the glove box right away so you are ready"], correct: 1, why: "The CSEA guidance is to stop safely, turn off the engine, light the interior at night, keep your hands visible, and stay in the car." },
          { q: "What must you provide when an officer asks during a traffic stop?", options: ["Your driver license", "An explanation of where you are going", "Consent to search the car", "Your phone passcode"], correct: 0, why: "Texas law requires you to show your driver license on request. You may decline to answer other questions and decline consent to a search." },
          { q: "You believe an officer treated you unprofessionally. What is the proper step?", options: ["Argue with the officer at the roadside", "Refuse to sign the citation", "Drive away once the officer returns to the patrol car", "File a complaint with the officer's agency using the name, badge number, date, time, and place"], correct: 3, why: "Every Texas law enforcement agency must have a complaint and compliment process. The roadside is not the place to dispute a stop." },
          { q: "What does signing a traffic citation mean?", options: ["You admit guilt", "You waive your right to contest it", "You promise to appear in court or respond to the citation", "You agree to a vehicle search"], correct: 2, why: "Signing a citation is a promise to respond to the court, not an admission of guilt. You can contest it in court." },
          { q: "How does a driver add a Communication Impediment indicator to a Texas driver license?", options: ["A physician completes DPS form DL-101, presented at a driver license office", "Ask the officer at the next traffic stop", "File form VTR-216 with the county clerk only", "It is added automatically after age 21"], correct: 0, why: "The license indicator requires DPS form DL-101, the Physician's Statement. TxDMV forms VTR-216 and VTR-215 add the notice to vehicle registration." },
          { q: "Which statement about the Texas Driving with Disabilities Program is true?", options: ["It is required for all deaf drivers", "It is voluntary, and you can participate through your license, your vehicle registration, or both", "It applies only to commercial drivers", "It replaces the need to show a license at a stop"], correct: 1, why: "Participation is voluntary, with separate options through DPS for the license or ID and through TxDMV for the vehicle registration." }
        ]
      },
      {
        id: "A7.3",
        title: "Sharing the road: large vehicles, oversize loads, and motorcycles",
        minutes: 13,
        type: "reading",
        body: [
          "Cooperating with other road users means understanding what they can and can't do. A loaded 18-wheeler can weigh up to 80,000 pounds, about twenty times a passenger car, and needs far more distance to stop. A motorcycle weighs a fraction of your car and gives its rider no steel frame, belt, or airbag. Each needs something different from you.",
          "Large trucks have big blind spots, called no-zones, along both sides, directly behind, and right in front of the cab. If you can't see the truck driver in the truck's side mirror, the driver can't see you. Don't linger beside a truck; pass steadily on the left and don't cut back in until you can see the whole front of the truck in your rearview mirror.",
          "Never cut in front of a truck and then slow down. Trucks swing wide, often to the left, to make right turns, so never try to squeeze between a turning truck and the curb. When a truck is backing, stay well clear and wait.",
          "Oversize and overweight vehicles are larger or heavier than normal legal limits. Examples include trucks carrying wind turbine blades, manufactured homes, oil-field equipment, or heavy machinery. They travel under special permits from the Texas Department of Motor Vehicles (TxDMV), often only in daylight and on approved routes. They may move slowly, take up more than one lane, swing very wide on turns, and need much longer to stop.",
          "Many travel with escort or pilot vehicles that display yellow OVERSIZE LOAD signs and flashing lights. Give them plenty of room, never cut in between an escort and the load, follow directions from escort drivers and flaggers, and pass only where you can see a long, clear stretch of road. Their size makes them look slower than they are, so judge gaps generously. If an escort signals you to pull over to let a wide load pass on a narrow road, do it.",
          "Buses and other large vehicles share many of these traits. Expect them to stop often, pull out slowly, and need extra room. On a two-lane road, school buses stopped with red lights flashing require you to stop in both directions unless a physical barrier divides the road.",
          "Motorcycle crashes often follow the same pattern: a driver turning left looks at the oncoming lane, doesn't register a motorcycle, and turns across its path. This “looked but didn't see” effect is how perception works. Your brain scans for car-shaped objects and can filter out a narrow motorcycle.",
          "A motorcycle is also hard to judge for speed and distance, so one that is coming fast can look slow and far away. The fix is a deliberate second scan: look once for cars, and again specifically for motorcycles, bicycles, and pedestrians. A single headlight, or one that weaves slightly, is probably a motorcycle. If you aren't sure of the gap, wait.",
          "A motorcycle is entitled to the full use of a traffic lane (Transportation Code §545.060); never squeeze past one in the same lane. Keep at least four seconds of following distance, more at night or in rain, because riders can slow quickly by rolling off the throttle without a brake light. Check mirrors and blind spots twice before changing lanes; a motorcycle fits easily in a blind spot. Many motorcycle turn signals don't cancel themselves, so watch the rider's head and the bike's lean.",
          "Expect riders to move within their lane to avoid gravel, potholes, or metal plates. Texas does not allow lane splitting, but check your mirrors in slow traffic anyway. Before you open a door on a street, check your mirror and look over your shoulder for motorcycles and bicycles. Motorcycle riders and passengers under 21 must wear a helmet in Texas, and many older riders choose to as well.",
          "Cyclists and pedestrians need the same care. Pass cyclists slowly and with as much room as you can give, ideally a full lane change, and don't turn right across a rider's path after passing. When you turn, people in the crosswalk you are turning across have the right-of-way, whether the crosswalk is painted or not.",
          "Under the Lisa Torry Smith Act, a driver who fails to yield to a pedestrian, cyclist, or scooter rider in a crosswalk and causes bodily injury commits a Class A misdemeanor, and a state jail felony if the injury is serious."
        ],
        sections: [
          {at: 0, title: "Large trucks"},
          {at: 3, title: "Oversize loads"},
          {at: 5, title: "Buses"},
          {at: 6, title: "Motorcycles"},
          {at: 10, title: "Cyclists and pedestrians"}
        ],
        figures: [
          {after: 1, kind: "truck-no-zones"}
        ],
        keyPoints: [
          "If you can't see the truck driver in the side mirror, the driver can't see you; don't linger in no-zones",
          "Trucks swing wide on right turns; never squeeze between a turning truck and the curb",
          "Oversize and overweight loads travel under TxDMV permits with escorts: give room, never cut between escort and load",
          "Do a second scan specifically for motorcycles, bicycles, and pedestrians before turning left",
          "Motorcycles get a full lane; keep at least 4 seconds of following distance",
          "Yield to pedestrians in marked and unmarked crosswalks; injuring one can be a Class A misdemeanor or felony"
        ],
        quiz: [
          { q: "How can you tell if you are in a large truck's blind spot?", options: ["You can see the truck's trailer lights", "The truck is in the left lane", "You can't see the truck driver in the truck's side mirror", "The truck driver honks"], correct: 2, why: "If you can't see the driver's face in the truck's side mirror, the driver can't see you." },
          { q: "An oversize load with escort vehicles is ahead on a two-lane highway. What should you do?", options: ["Pass between the escort and the load", "Tailgate so the escort sees you", "Pass on the shoulder", "Give plenty of room, follow escort directions, and pass only with a long, clear view"], correct: 3, why: "Oversize and overweight loads are wide, slow to stop, and move under TxDMV permits. Never cut between an escort and the load." },
          { q: "Which agency issues permits for oversize and overweight vehicles in Texas?", options: ["Texas Department of Motor Vehicles (TxDMV)", "Texas Department of Licensing and Regulation (TDLR)", "Texas Parks and Wildlife", "Your city's police department"], correct: 0, why: "TxDMV issues oversize and overweight permits that set routes and travel times." },
          { q: "Why do drivers turning left often pull out in front of motorcycles?", options: ["Motorcycles always speed", "Drivers' brains filter out narrow vehicles and misjudge their speed and distance", "Motorcycles have no headlights", "Motorcycles must ride on the shoulder"], correct: 1, why: "The “looked but didn't see” effect and the difficulty of judging a narrow vehicle's speed cause many left-turn crashes. A deliberate second scan helps." },
          { q: "May you share a lane with a motorcycle by moving to one side of it?", options: ["Yes, if the rider waves you by", "Yes, on freeways only", "No, a motorcycle is entitled to the full use of a lane", "Yes, if you are going faster"], correct: 2, why: "Under §545.060, a motorcycle is entitled to the full use of a traffic lane." },
          { q: "A large truck ahead is signaling a right turn and has moved left. What should you do?", options: ["Stay back and let it complete the turn", "Pass it on the right", "Honk and pass on the left", "Move up beside the cab"], correct: 0, why: "Trucks swing wide to make right turns. Squeezing in on the right puts you in the path of the trailer." }
        ]
      }
    ]
  },
  {
    id: "A8", num: 8, poiTopic: 8,
    title: "Managing risk",
    blurb: "Distraction and texting, night driving, seat belts and child seats, street racing, human trafficking, and your responsibilities as a Texas driver.",
    chapters: [
      {
        id: "A8.1",
        title: "Distraction, texting, and night driving",
        minutes: 13,
        type: "reading",
        body: [
          "Distraction is anything that pulls your attention away from driving, and it comes in three kinds: visual (eyes off the road), manual (hands off the wheel), and cognitive (mind off the task). Texting combines all three. Reading or sending a text takes your eyes off the road for about five seconds, and at 55 mph that is the length of a football field traveled essentially blind.",
          "Hands-free calling removes some of the manual part but none of the cognitive part, which is why a driver deep in a conversation can look straight at a hazard and not register it. Eating, adjusting a touchscreen, reaching for something on the floor, grooming, and lively passengers all distract too.",
          "Texas's statewide texting law (Transportation Code §545.4251) makes it an offense to read, write, or send an electronic message while operating a vehicle unless the vehicle is stopped. “I was only reading it” is not a defense, because reading is named in the law. A first offense is a fine of $25 to $99, and a repeat is $100 to $200.",
          "If texting causes the death or serious bodily injury of another person, it becomes a Class A misdemeanor with up to a year in jail and a fine of up to $4,000. The law allows limited defenses for adult drivers, such as using a hands-free device, using the phone for navigation, reporting illegal activity or calling for emergency help, reading a message reasonably believed to be about an emergency, or playing music.",
          "Other rules apply too. You may not use a hand-held wireless device in an active school crossing zone unless the vehicle is stopped or you are using a hands-free device, and some Texas cities have stricter hands-free ordinances. If you share a car with a younger sibling or friend under 18, remember that they may not use a wireless device at all while driving, except in an emergency.",
          "The practical answer is a routine. Before you shift into drive, set the route, music, and climate. Turn on your phone's driving focus or Do Not Disturb While Driving setting and put the phone where you can't reach it.",
          "If a call or message truly can't wait, pull off somewhere safe and stop. Ask passengers to handle navigation and messages. The Impact Texas Adult Drivers (ITAD) program you complete before your driving test focuses on exactly these dangers.",
          "Driving at night means driving with a fraction of the information you'd have in daylight. Your visual range shrinks, depth perception becomes unreliable, and a pedestrian in dark clothes can be nearly invisible until they are dangerously close. The fatal crash rate per mile is far higher after dark.",
          "Low beams light only about 200 feet ahead and high beams about 350 feet, while total stopping distance at 60 mph is well over 200 feet on dry pavement. Driving faster than you can stop within the distance your lights show is called overdriving your headlights. Slow down until your stopping distance fits inside your lights.",
          "Use high beams on open, empty roads, and dim them within 500 feet of an oncoming vehicle and within 300 feet of a vehicle you are following. When oncoming lights glare, look down and to the right edge of your lane until they pass; recovering from glare takes several seconds, longer when you are tired.",
          "Keep your windshield and headlights clean inside and out, dim the dashboard lights, and use the night setting on your rearview mirror. Scan the shoulders for deer and pedestrians. If a large animal is unavoidable, brake firmly and stay in your lane rather than swerving into oncoming traffic or off the road.",
          "Darkness also brings drowsiness. Your body clock pulls hardest toward sleep between about midnight and 6 a.m. Young adults driving home late from work, school, or social events are especially at risk. Drive a notch slower at night, add following distance, and if you are fighting sleep, stop somewhere safe and rest.",
          "Passengers can be a distraction too, especially a full car of friends late at night. Set the expectation before you leave: you drive, someone else handles music and navigation, and arguments or roughhousing wait until you park. A good passenger speaks up when the driver picks up a phone. If you are the passenger, offer to answer the driver's messages so the phone never has to leave the cupholder."
        ],
        sections: [
          {at: 0, title: "Three kinds of distraction"},
          {at: 2, title: "Texas phone laws"},
          {at: 5, title: "A no-phone routine"},
          {at: 7, title: "Driving at night"},
          {at: 11, title: "Drowsiness"},
          {at: 12, title: "Passengers"}
        ],
        figures: [
          {after: 0, kind: "distraction-types"},
          {after: 8, kind: "headlight-reach"}
        ],
        keyPoints: [
          "Three kinds of distraction: visual, manual, and cognitive; texting is all three",
          "§545.4251: reading, writing, or sending a message while driving is illegal; $25 to $99 first offense, $100 to $200 repeat",
          "Texting that causes death or serious bodily injury is a Class A misdemeanor",
          "No hand-held device use in an active school crossing zone",
          "Don't overdrive your headlights; dim within 500 ft oncoming, 300 ft following",
          "Glare: look down and to the right edge of your lane"
        ],
        quiz: [
          { q: "Which type of distraction does hands-free calling NOT remove?", options: ["Visual", "Manual", "Cognitive", "All of them are removed"], correct: 2, why: "Hands-free calling reduces manual distraction, but your mind is still on the conversation." },
          { q: "Under Texas's texting law, which is an offense while the vehicle is moving?", options: ["Reading a text message", "Using GPS navigation", "Starting music", "Calling 911 to report an emergency"], correct: 0, why: "Section 545.4251 bans reading, writing, or sending electronic messages. Navigation, music, and emergency calls are listed defenses for adult drivers." },
          { q: "A driver who is texting causes a crash that seriously injures someone. What is the offense?", options: ["A $25 fine", "No offense if the driver stopped", "A Class C misdemeanor", "A Class A misdemeanor"], correct: 3, why: "When texting causes death or serious bodily injury, it becomes a Class A misdemeanor with up to a year in jail and a $4,000 fine." },
          { q: "What does overdriving your headlights mean?", options: ["Using high beams in a city", "Driving so fast you can't stop within the distance your lights show", "Leaving your lights on after parking", "Driving with one headlight"], correct: 1, why: "At night your stopping distance must fit within the area your headlights light up. If not, you are overdriving them." },
          { q: "Oncoming headlights are blinding you. Where should you look?", options: ["Straight at the lights", "At your dashboard", "Down and to the right edge of your lane", "In your rearview mirror"], correct: 2, why: "Looking toward the right edge line keeps you in your lane and protects your night vision." },
          { q: "Where is hand-held phone use prohibited for all drivers, even at a light?", options: ["In an active school crossing zone, unless the vehicle is stopped or using hands-free", "On any rural road", "On toll roads only", "In parking lots"], correct: 0, why: "Texas prohibits hand-held wireless device use in an active school crossing zone unless the vehicle is stopped or a hands-free device is used." }
        ]
      },
      {
        id: "A8.2",
        title: "Seat belts, child passengers, and children left in vehicles",
        minutes: 13,
        type: "reading",
        body: [
          "Seat belts are the single most effective way to survive a crash. In a crash at 30 mph, an unbelted person keeps moving at 30 mph after the car stops, until the dashboard, windshield, another passenger, or the road stops them. A belt spreads that force across the hips and chest and keeps you in your seat so the airbags and crumple zones can work. Your chance of being killed is far greater if you are thrown from the vehicle, and belts almost completely prevent that.",
          "Texas law (Transportation Code §545.413) requires the driver and every passenger, in every seat that has a belt, front and back, to be buckled. An unbelted driver or adult passenger faces a fine of $25 to $50. As the driver, you are also responsible for any passenger younger than 17 who is not belted; that fine is $100 to $200. No one younger than 18 may ride in the open bed of a pickup truck or flatbed trailer, except in narrow cases such as parades, farm work, or a household's only vehicle.",
          "A belt only works when it fits. The lap belt goes low and snug across the hips, never across the stomach. The shoulder belt crosses the middle of the chest and collarbone, away from the neck. Never put the shoulder belt behind your back or under your arm, and keep the seatback upright while the car is moving.",
          "Airbags are designed to work with a belt, not instead of one. Sit about 10 inches from the steering wheel, keep passengers' feet off the dashboard, and adjust head restraints so the top is at least level with the top of your ears.",
          "Children need the right seat. Under Transportation Code §545.412, a child younger than 8 must ride in a child passenger safety seat system used according to the manufacturer's instructions, unless the child is taller than 4 feet 9 inches. A booster seat counts. The fine is $25 to $250.",
          "Safety experts recommend four stages: rear-facing as long as the seat allows, then forward-facing with a harness, then a belt-positioning booster until the adult belt fits (usually around 4 feet 9 inches and between ages 8 and 12), and then the adult belt. Children 12 and under are safest in the back seat, and a rear-facing seat must never be placed in front of an active airbag. Most car seats are installed incorrectly in some way, so use a free car seat check through the Texas Department of State Health Services Safe Riders program or a local fire department or hospital.",
          "Children left in vehicles can die of heatstroke even on a mild day, and Texas has had more of these deaths than any other state since national tracking began in 1998. A closed car heats up fast, with most of the rise in the first 10 minutes, and a child's body heats three to five times faster than an adult's.",
          "Cracking a window doesn't help. More than half of these deaths happen because a caregiver forgot the child was there, usually after a change in routine; many others happen when a child climbs into an unlocked car to play.",
          "Under Penal Code §22.10, it is an offense to knowingly leave a child younger than 7 in a vehicle for more than five minutes without a person 14 or older, and much more serious charges apply if the child is harmed. Build habits that make forgetting impossible: look in the back seat every time you lock the car, put your phone or bag in the back next to a child, ask the daycare to call if the child doesn't arrive, and always lock your car and keep keys away from children.",
          "If you see a child alone in a hot car, call 911 right away. Texas law (Civil Practice and Remedies Code §92A.002) protects a person who breaks into a locked car to rescue a child younger than 7 or another vulnerable person from imminent harm, if they call 911 first, use no more force than needed, and stay until help arrives.",
          "Pets and loose cargo deserve the same thought. In a sudden stop, an unsecured phone, water bottle, or backpack becomes a projectile, and a bottle can roll under the brake pedal. An unrestrained dog can be injured and can injure the people in front of it. Before every drive, ask one question: is everyone buckled correctly, and is anything loose that could fly forward?"
        ],
        sections: [
          {at: 0, title: "Seat belts"},
          {at: 2, title: "Wear it right"},
          {at: 3, title: "Airbags"},
          {at: 4, title: "Child safety seats"},
          {at: 6, title: "Children in hot cars"},
          {at: 10, title: "Pets and loose cargo"}
        ],
        figures: [
          {after: 2, kind: "belt-fit"},
          {after: 5, kind: "child-seat-stages"}
        ],
        keyPoints: [
          "Everyone in every seat with a belt must buckle up (§545.413); driver and adult fine $25 to $50",
          "The driver is cited ($100 to $200) for unbelted passengers under 17",
          "Children under 8 must use a child safety seat or booster unless taller than 4 ft 9 in (§545.412); fine $25 to $250",
          "Never put a rear-facing seat in front of an active airbag; children 12 and under ride in back",
          "Leaving a child under 7 alone in a vehicle for more than 5 minutes is an offense (Penal Code §22.10)",
          "Look before you lock; call 911 if you see a child alone in a car"
        ],
        quiz: [
          { q: "Who must wear a seat belt in Texas?", options: ["Only the driver", "Only front-seat occupants", "Only passengers under 17", "The driver and every passenger in every seat with a belt"], correct: 3, why: "Texas requires everyone in every seat equipped with a belt, front and back, to buckle up." },
          { q: "You are driving with an unbelted 15-year-old cousin in the back seat. Who gets the ticket?", options: ["You, the driver", "Your cousin", "Your cousin's parent", "No one, because it's the back seat"], correct: 0, why: "The driver is responsible for passengers younger than 17. The fine is $100 to $200." },
          { q: "A 6-year-old who is 4 feet tall rides in your car. What does Texas law require?", options: ["An adult seat belt is enough", "The child must ride in front", "A child passenger safety seat system, such as a booster", "Nothing, because the child is over 5"], correct: 2, why: "Children younger than 8 must use a child safety seat system unless they are taller than 4 feet 9 inches." },
          { q: "Why does cracking a window not protect a child left in a car?", options: ["It does protect them", "A closed or nearly closed car heats up rapidly, and children overheat three to five times faster than adults", "Windows block sunlight", "Cars cool down when parked"], correct: 1, why: "Most of the temperature rise happens within the first 10 minutes, and cracking a window barely slows it." },
          { q: "Under Penal Code §22.10, leaving a child of what age alone in a vehicle for more than five minutes is an offense?", options: ["Younger than 7", "Younger than 3", "Younger than 12", "Younger than 16"], correct: 0, why: "The offense applies to a child younger than 7 left for more than five minutes without someone 14 or older." },
          { q: "Where should a rear-facing child seat never be placed?", options: ["In the middle of the back seat", "Behind the driver", "Behind the front passenger", "In front of an active airbag"], correct: 3, why: "A deploying airbag strikes the back of a rear-facing seat and can kill an infant. Rear-facing seats belong in the back." }
        ]
      },
      {
        id: "A8.3",
        title: "Street racing and human trafficking",
        minutes: 13,
        type: "reading",
        body: [
          "Street racing kills people who never agreed to race: passengers, spectators, and other drivers. Under Transportation Code §545.420, racing on a highway is broader than two cars lined up at a light. It includes any attempt to outdistance another vehicle, to test a vehicle's speed or endurance, or to set a speed record on a public road, with or without a prearranged agreement.",
          "Two cars accelerating hard from a green light to see who gets there first are racing. So is a solo top-speed run on a frontage road, and so is a takeover where a crowd blocks an intersection for drifting and donuts. Texas Education Code §1001.1022 requires every driver education course to teach these dangers.",
          "A first racing offense is a Class B misdemeanor, with up to 180 days in jail and a $2,000 fine. It becomes a Class A misdemeanor with one prior racing conviction, or if the driver was intoxicated or had an open container of alcohol. Two prior convictions make it a state jail felony.",
          "If anyone suffers bodily injury, it is a third-degree felony with 2 to 10 years in prison; serious bodily injury or death makes it a second-degree felony with 2 to 20 years. The vehicle is towed and held, and the owner pays the towing and storage fees. A conviction brings a one-year license suspension and community service, and anyone who participates “in any manner,” including spectators at a takeover, can be charged.",
          "Racing is about pressure. A car pulls up beside you and revs its engine, or a passenger says, “Go, beat him.” The skill that matters is refusing: ease off, let the other car go, change lanes or turn, and if a driver keeps harassing you, call 911 once you are safely stopped. If you want to drive fast, use a race track or a supervised track day, where speed happens in a controlled place with safety crews.",
          "Insurance pays too. A racing conviction can raise premiums sharply for years, and some insurers will refuse to renew the policy. A criminal record can also follow you into job and school applications long after the fines are paid.",
          "Drivers also see things others don't. Texas requires every driver education course to cover human trafficking prevention because traffickers move people on highways, through truck stops, rest areas, gas stations, and motels, and drivers are often the people best placed to notice. Trafficking means using force, fraud, or coercion to make someone perform labor or commercial sex.",
          "Any minor involved in commercial sex is a trafficking victim by definition, with or without force. Sex trafficking is often advertised online or run through fake massage businesses, escort services, and motels. Labor trafficking forces people to work for little or no pay on farms and ranches, in construction, restaurants, nail salons, factories, private homes, or traveling sales crews.",
          "Indicators are rarely dramatic. Watch for someone who seems fearful, anxious, or submissive; who doesn't hold their own ID or money; who isn't allowed to speak for themselves or go anywhere alone; who shows signs of abuse, malnutrition, or exhaustion; or whose story doesn't add up.",
          "In vehicles and at truck stops, watch for a passenger who lets a controlling companion answer every question, a minor with an adult who doesn't seem to be a parent, groups who seem coached or don't know where they are going, or people moving between trucks late at night.",
          "Branding tattoos, such as a name, barcode, or dollar sign, can be a sign. One indicator proves nothing; several together are a reason to report. Young adults are also targets: be wary of online contacts who push for secrecy, offer a job or modeling opportunity that sounds too good to be true, or want you to travel to meet them.",
          "Don't intervene yourself. Don't confront a suspected trafficker or try to rescue anyone. Report instead. If anyone is in immediate danger, call 911.",
          "Otherwise call the National Human Trafficking Hotline at 1-888-373-7888 or text 233733; it is free, confidential, open 24 hours a day, and has interpreters in many languages, including Spanish. In Texas you can also report to DPS through iWatchTexas, online or by app.",
          "Note the date, time, and location, descriptions of the people, and the vehicle's plate, make, model, color, and direction of travel. You don't need to be sure; trained investigators decide. Victims are not criminals, and a report can get them help."
        ],
        sections: [
          {at: 0, title: "Street racing"},
          {at: 4, title: "Handling pressure"},
          {at: 6, title: "Human trafficking"},
          {at: 8, title: "Warning signs"},
          {at: 11, title: "How to report"}
        ],
        figures: [
          {after: 3, kind: "racing-ladder"},
          {after: 12, kind: "report-trafficking"}
        ],
        keyPoints: [
          "Racing (§545.420) includes any attempt to outdistance another vehicle or test speed on a public road, prearranged or not",
          "First offense Class B; injury makes it a third-degree felony; serious injury or death, second-degree felony",
          "Racing brings a towed vehicle, a one-year suspension, and charges for anyone who participates in any manner",
          "Trafficking = force, fraud, or coercion for labor or commercial sex; any minor in commercial sex is a victim",
          "Indicators: fear, no control of ID or money, not allowed to speak, a story that doesn't add up",
          "Don't intervene: call 911 for immediate danger, or 1-888-373-7888 / text 233733; iWatchTexas"
        ],
        quiz: [
          { q: "Which of these counts as racing on a highway under §545.420?", options: ["Only prearranged races with a cash bet", "Only races longer than a mile", "Two drivers accelerating hard from a green light to see who gets ahead", "Only races at night"], correct: 2, why: "The statute covers any attempt to outdistance another vehicle on a public road, with or without a prearranged agreement." },
          { q: "A street race causes bodily injury to a bystander. What is the offense level?", options: ["Class C misdemeanor", "Third-degree felony", "Class B misdemeanor", "No criminal offense"], correct: 1, why: "Racing that causes bodily injury is a third-degree felony with 2 to 10 years in prison." },
          { q: "You attend a takeover as a spectator. Can you be charged?", options: ["Yes, the law covers anyone who participates in any manner", "No, only drivers can be charged", "Only if you film it", "Only if you are under 18"], correct: 0, why: "Section 545.420 applies to anyone who participates in any manner, which can include spectators." },
          { q: "Which situation is a possible human trafficking indicator?", options: ["A family asking for directions", "A trucker taking a mandatory rest break", "A person buying fuel with a credit card", "A passenger who seems fearful and lets a companion answer every question"], correct: 3, why: "Fear, submissiveness, and not being allowed to speak for oneself are common indicators. Several together are a reason to report." },
          { q: "You suspect trafficking at a truck stop, but no one appears in immediate danger. What should you do?", options: ["Confront the suspected trafficker", "Call the National Human Trafficking Hotline at 1-888-373-7888 with details", "Try to take the person with you", "Do nothing unless you are certain"], correct: 1, why: "Don't intervene. Report what you saw to the hotline or iWatchTexas. Call 911 if anyone is in immediate danger. You don't need to be certain." },
          { q: "What details are most useful in a trafficking report?", options: ["Your guess about the people's immigration status", "Your opinion of the business", "Date, time, location, descriptions, and the vehicle's plate, make, model, color, and direction", "Photos taken up close"], correct: 2, why: "Investigators need facts: when, where, who, and the vehicle details. Don't put yourself at risk to get photos." }
        ]
      },
      {
        id: "A8.4",
        title: "Responsible Texans: anatomical gifts, litter, and water safety",
        minutes: 13,
        type: "reading",
        body: [
          "When you apply for or renew a Texas driver license, DPS asks one question the Legislature wrote into law (Transportation Code §521.401): do you want to register as an organ, eye, and tissue donor? Saying yes adds you to the Donate Life Texas registry and puts a small heart symbol on your license. Education Code §1001.108 requires driver education courses to explain this anatomical gift choice so you can decide before you reach the counter.",
          "One donor can save up to eight lives through organ donation and help 75 or more through tissue and cornea donation, and thousands of Americans die each year waiting for an organ. Because you are 18 or older, your registration is legal authorization for donation, and no one else can overturn it, so tell your family what you have decided.",
          "Common myths are false: doctors do not try less hard to save registered donors, and donation is considered only after every lifesaving effort has failed and death has been declared. Medical suitability is decided at the time of donation, not when you register; an open-casket funeral is still possible; and organs are matched by medical need, never by wealth or fame. You may also register or change your choice anytime at DonateLifeTexas.org. Saying no never affects your license.",
          "Litter is any trash left somewhere other than an approved place for it: a can tossed from a window, a cigarette flicked onto the shoulder, or a mattress dumped on a county road. Under Health and Safety Code §365.012, illegal dumping of five pounds or less is a Class C misdemeanor with a fine of up to $500.",
          "More than five pounds but less than 500 is a Class B misdemeanor, with up to 180 days in jail and a $2,000 fine, and larger amounts are a Class A misdemeanor or a state jail felony. Throwing a lit cigarette or match onto dry grass can start a wildfire and is a separate offense. Litter also blows from pickup beds and trailers; a load of loose material must be enclosed and covered so nothing can spill or blow out. Road debris causes crashes when drivers swerve to avoid it.",
          "TxDOT's Don't Mess with Texas campaign has fought litter since 1986, and Texas still spends tens of millions of dollars a year cleaning highways. You can report a litterer online with the plate number and location, and the owner receives a letter and a litter bag. Keep a trash bag in your car, never throw anything out the window, cover your loads, and use an ashtray. Litter clogs storm drains, worsens flooding, and harms wildlife and waterways.",
          "Recreational water safety is in this course because the habits that keep you alive on the road, staying sober, wearing safety equipment, paying attention, and respecting conditions, also keep you alive on the water. Drowning causes most recreational boating deaths, and most of those who drowned were not wearing a life jacket. On a recreational boat under 26 feet, children under 13 must wear a U.S. Coast Guard-approved life jacket while the boat is underway, and everyone else must have one that fits and is easy to reach.",
          "Anyone on a personal watercraft, such as a Jet Ski, must wear one. If you were born on or after September 1, 1993, you must complete a boater education course before operating a personal watercraft, a motorboat over 15 horsepower, or a sailboat over 14 feet, unless a qualified adult is on board. Personal watercraft may not be operated between sunset and sunrise.",
          "Boating while intoxicated is a crime defined like DWI, with the same 0.08 BAC threshold, and game wardens patrol Texas lakes. Alcohol on the water hits harder because sun, wind, noise, and motion add fatigue. Swim with a buddy, enter unfamiliar water feet first, and assign a sober water watcher whose only job is to watch children, with no phone.",
          "If a rip current pulls you away from a Gulf beach, swim parallel to shore until you are out of it, then swim in. And on the road, never drive into a flooded crossing: a foot of water can float many cars. Turn Around, Don't Drown.",
          "Donation, litter, and water safety all come back to the same idea as the rest of this course: the choices you make as a Texas driver affect other people, and a few minutes of planning or a single decision made in advance can protect them."
        ],
        sections: [
          {at: 0, title: "Organ donation"},
          {at: 3, title: "Litter"},
          {at: 6, title: "Water safety"},
          {at: 10, title: "Putting it together"}
        ],
        figures: [
          {after: 4, kind: "litter-ladder"},
          {after: 9, kind: "rip-current"}
        ],
        keyPoints: [
          "Anatomical gifts (§521.401, Ed. Code §1001.108): register at DPS or DonateLifeTexas.org; at 18+ your registration is binding",
          "Donor status never affects medical care or your license",
          "Litter (Health and Safety Code §365.012): 5 lb or less is Class C (up to $500); more is Class B or higher",
          "Cover and secure loads; report litterers through Don't Mess with Texas",
          "Life jackets: required to be worn by children under 13 on boats under 26 ft and by everyone on a personal watercraft",
          "Boater education required if born on or after Sept. 1, 1993; boating while intoxicated uses the same 0.08 standard"
        ],
        quiz: [
          { q: "You are 20 and registered as an organ donor at DPS. What is true?", options: ["Your parents must still approve donation", "Your registration is legal authorization for donation", "It expires when your license is renewed", "It means doctors will stop treatment sooner"], correct: 1, why: "For registrants 18 and older, registration is legal authorization for donation. Donor status never affects the medical care you receive." },
          { q: "How can a Texan register as an organ, eye, and tissue donor?", options: ["At DPS when applying for or renewing a license, or anytime at DonateLifeTexas.org", "Only at a hospital", "Only by written will", "Only after age 25"], correct: 0, why: "You can register at the license counter or anytime online through Donate Life Texas." },
          { q: "What is the penalty class for dumping five pounds or less of litter?", options: ["No penalty", "State jail felony", "Class C misdemeanor, up to $500", "Class A misdemeanor"], correct: 2, why: "Under Health and Safety Code §365.012, five pounds or less is a Class C misdemeanor. Larger amounts bring higher penalty classes." },
          { q: "On a recreational boat under 26 feet, who must wear a life jacket while the boat is underway?", options: ["Only the operator", "No one, if life jackets are on board", "Only non-swimmers", "Children under 13"], correct: 3, why: "Texas requires children under 13 to wear a Coast Guard-approved life jacket on boats under 26 feet while underway. Everyone on a personal watercraft must wear one." },
          { q: "Who must complete boater education before operating a personal watercraft alone?", options: ["Anyone born on or after September 1, 1993", "Only people under 16", "Only commercial operators", "No one in Texas"], correct: 0, why: "Texas requires boater education for operators born on or after September 1, 1993, unless a qualified adult is on board." },
          { q: "You are caught in a rip current off a Texas beach. What should you do?", options: ["Swim straight toward shore as hard as you can", "Dive to the bottom", "Swim parallel to the shore until you are out of the current, then swim in", "Remove your life jacket"], correct: 2, why: "Fighting a rip current exhausts swimmers. Swim parallel to the shore to escape it, or float and signal for help." }
        ]
      }
    ]
  }
]);
