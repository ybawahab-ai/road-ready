/* Road Ready content. Based on the Minnesota Driver's Manual, Minnesota Statutes chapters 169 and 171,
   and the Minnesota DVS road test pages (checked Dec 2026). Rules change: check dps.mn.gov before your test. */

const LESSONS = [
{
  id: "cockpit", n: 1, title: "Before you drive", sub: "Seat, mirrors, controls, and the test's vehicle check",
  where: "Parked car, engine off then on",
  cards: [
    { h: "Why this comes first", b: `<p>Your road test starts before the car moves. The examiner asks you to show the vehicle controls in the parking lot. If you fumble the wipers or can't find the defroster, you start nervous. Learn the car you will test in until every control is automatic.</p>` },
    { h: "Get set: seat, belt, mirrors", img: "mirrors", b: `<ol>
<li><b>Seat:</b> you can press the brake fully with a slight bend in your knee. Wrists rest on top of the wheel with your back against the seat.</li>
<li><b>Headrest:</b> middle of the headrest level with the back of your head.</li>
<li><b>Seat belt:</b> lap belt low across the hips, shoulder belt across the chest. In Minnesota everyone in the car must be belted while you have a permit.</li>
<li><b>Inside mirror:</b> frames the whole rear window.</li>
<li><b>Side mirrors:</b> lean your head to the driver's window and set the left mirror so you just lose sight of your own car. Lean to the middle and do the same on the right. This shrinks the blind spots.</li>
</ol>` },
    { h: "The examiner's control check", img: "dash", b: `<p>Minnesota DVS lists these as things you show before leaving the lot. Practice naming and using each one in under a minute:</p>
<ul class="chk"><li>Seat adjustment</li><li>Seat belt</li><li>Parking (emergency) brake</li><li>Headlights, low and high beam</li><li>Hazard lights</li><li>Turn signals</li><li>Horn</li><li>Windshield wipers and washer</li><li>Defroster and fan</li><li>Mirrors</li><li>Fuel gauge</li></ul>
<p>The examiner also checks that the brake lights, turn signals, headlights, doors and belts work. A burned-out bulb can end your test before it starts, so walk around the car the day before.</p>` },
    { h: "Hands and feet", img: "handsfeet", b: `<ul>
<li>Hands at <b>9 and 3</b> (or 8 and 4). Not 10 and 2: an airbag can throw your hands into your face.</li>
<li>Right foot only, for both pedals. Heel on the floor, pivot between brake and gas. The left foot rests.</li>
<li>Start the car with your foot on the brake. Shift to Drive or Reverse only with the brake pressed.</li>
</ul>` }
  ],
  drill: ["Adjust seat, headrest and mirrors in under 60 seconds", "Show all 11 controls on the examiner list without looking for them", "Find the hood release and fuel door release", "Walk around: check all lights work (have someone press the brake)", "Start, shift to Drive and back to Park with the brake held"]
},
{
  id: "control", n: 2, title: "Start, stop, steer", sub: "Smooth control in an empty parking lot",
  where: "Big empty parking lot (Sunday mornings are best)",
  cards: [
    { h: "Smooth is the skill", b: `<p>Examiners notice jerky starts and sudden stops. Squeeze the pedals like there is an egg under your foot. Aim to stop so smoothly that a passenger's head doesn't move.</p>
<p><b>The two-stage stop:</b> brake firmly early, then ease off slightly just before the car stops. That removes the final jolt.</p>` },
    { h: "Steering", b: `<ul>
<li><b>Hand-to-hand (push-pull):</b> one hand pushes the wheel up, the other pulls it down. Hands don't cross. Good for most turns and keeps both hands on the wheel.</li>
<li><b>Hand-over-hand:</b> for tight, slow turns like parking.</li>
<li>Let the wheel slide back through your loose fingers after a turn, but stay in control of it.</li>
<li><b>Look where you want to go.</b> The car follows your eyes. Looking at the curb pulls you to the curb.</li>
</ul>` },
    { h: "Backing straight", b: `<p>Turn your body to the right, put your right arm on the back of the passenger seat and look out the rear window. Use your left hand at the top of the wheel. Go slowly, just above idle, with your foot covering the brake. Check mirrors and the camera, but don't rely only on the camera.</p>` },
    { h: "Reference points", b: `<p>You can't see the lines around the car, so drivers use reference points: where a curb or line appears to touch the car from the driver's seat. Have your supervisor stand at the line and tell you when the front bumper reaches it, then notice where the line looks to you (often under the side mirror or a spot on the hood). Learn these for: front bumper at a stop line, right tires 12 inches from a curb, and left tires on the lane line.</p>` }
  ],
  drill: ["10 smooth starts and stops with no jolt", "Stop with your front bumper exactly at a painted line", "Figure-eight turns using hand-to-hand steering", "Back straight for 3 car lengths along a parking line", "Find your reference point for the right tire 12 inches from a curb"]
},
{
  id: "turns", n: 3, title: "Turns and intersections", sub: "Signals, stops, right of way, left turns",
  where: "Quiet residential streets, then busier town streets",
  cards: [
    { h: "Full stops, every time", img: "stopline", b: `<p>A rolling stop is one of the most common road test failures. At a stop sign, stop behind the white stop line. If there is no line, stop before the crosswalk. If there is no crosswalk, stop before the intersection. Feel the car settle back and count "one thousand one". Then creep forward to see if your view is blocked.</p>` },
    { h: "Signal early", b: `<p>Minnesota law requires a signal <b>at least 100 feet before you turn</b> (about one house lot in town). Signal before you brake, so drivers behind know why you are slowing. Check that the signal cancels after the turn.</p>` },
    { h: "Who goes first", img: "fourway", b: `<ul>
<li><b>Four-way stop:</b> first to stop goes first. If two arrive together, the driver on the <b>right</b> goes first.</li>
<li><b>Uncontrolled intersection:</b> yield to the vehicle on your right.</li>
<li><b>Turning left:</b> yield to oncoming traffic and pedestrians.</li>
<li><b>Entering from a driveway or alley:</b> stop before the sidewalk and yield to everyone.</li>
<li>Right of way is <b>given</b>, never taken. If another driver makes a mistake, let them have it.</li>
</ul>` },
    { h: "Turning into the right lane", img: "turnpaths", b: `<ul>
<li><b>Right turn:</b> start from the right lane, stay close to the curb and end in the right lane.</li>
<li><b>Left turn:</b> start from the left part of your lane (or the left turn lane), enter the intersection, keep your wheels <b>straight</b> while you wait, and finish in the lane nearest the center line. Wheels straight matters: if someone hits you from behind, you won't be pushed into oncoming traffic.</li>
<li>On multi-lane roads, finish your turn in the matching lane, then change lanes later.</li>
</ul>` },
    { h: "Red lights and arrows", img: "lights", b: `<ul>
<li><b>Right on red</b> is allowed after a full stop unless a sign says NO TURN ON RED. Yield to pedestrians and traffic.</li>
<li><b>Left on red</b> is allowed in Minnesota only from a one-way street onto another one-way street, after a full stop.</li>
<li><b>Flashing yellow arrow:</b> left turns allowed, but you must yield to oncoming traffic and pedestrians.</li>
<li><b>Flashing red:</b> treat like a stop sign. <b>Flashing yellow:</b> slow down and proceed with care.</li>
<li><b>Signal out:</b> treat it like a four-way stop.</li>
</ul>` },
    { h: "Hand signals", img: "handsig", b: `<p>If your turn signals stop working, use hand signals with your left arm out the window: straight out for a left turn, bent up for a right turn, bent down to stop or slow. Examiners rarely ask, but it is in the Minnesota manual and on the knowledge test.</p>` },
    { h: "One-way streets", b: `<p>DVS lists one-way streets as a skill examiners may test. Downtown Rochester has many. Look for ONE WAY signs and for parked cars all facing the same direction. To turn left from a one-way street, start in the far left lane. To turn left onto a one-way street, finish in the far left lane.</p>` }
  ],
  drill: ["Full stops at 10 stop signs, bumper behind the line, count one-second", "Signal 100 feet before every turn (count the houses)", "Left turns with wheels straight while waiting", "Finish every turn in the correct lane", "Drive a downtown loop with one-way streets"]
},
{
  id: "space", n: 4, title: "Speed, space and scanning", sub: "Lane position, following distance, seeing early",
  where: "Town streets and two-lane roads",
  cards: [
    { h: "Minnesota speed limits", b: `<p>When no sign is posted:</p>
<ul><li><b>10 mph</b> in alleys</li><li><b>30 mph</b> in urban districts (towns and cities)</li><li><b>55 mph</b> on most other roads</li><li><b>65 mph</b> on expressways and urban interstates</li><li><b>70 mph</b> on rural interstates</li></ul>
<p>Some cities post 20 or 25 on residential streets, and school zones have their own limits. The posted limit is the maximum under ideal conditions. In snow or rain you are expected to go slower. On the road test, driving well under the limit for no reason can also cost you points.</p>` },
    { h: "Three seconds of space", img: "follow3", b: `<p>Pick a fixed point like a sign. When the car ahead passes it, count "one thousand one, one thousand two, one thousand three". If you reach it before you finish, back off. Use <b>at least 3 seconds</b> in good conditions, and much more in rain, snow, or behind motorcycles and big trucks. On ice, think 8 to 10 seconds.</p>` },
    { h: "Look far, look wide", b: `<ul>
<li>Look <b>12 to 15 seconds ahead</b>, about a block in town. New drivers stare at the hood; good drivers read traffic early.</li>
<li>Check your mirrors every 5 to 8 seconds, and always before you slow or change position.</li>
<li>At every intersection: look left, right, then left again before you enter.</li>
<li>Move your eyes. Examiners watch your head; make your checks visible.</li>
</ul>` },
    { h: "Lane position", b: `<p>Stay centered in your lane. New drivers often drift right toward parked cars or the shoulder because they are afraid of oncoming traffic. Look down the middle of your lane far ahead and the car will center itself. Keep a space cushion: if you can, don't drive beside other cars for long, and stay out of trucks' blind spots.</p>` },
    { h: "Road markings", img: "markings", b: `<ul><li><b>Yellow lines</b> separate traffic going in opposite directions. <b>White lines</b> separate lanes going the same way.</li><li>A <b>solid line</b> on your side: don't cross it to pass. A <b>dashed line</b>: you may pass or change lanes when it is safe.</li><li>A <b>center turn lane</b> (solid and dashed yellow on both sides) is only for left turns from either direction. Don't drive in it to pass.</li><li>A wide <b>white stop line</b> shows where to stop. Arrows in a lane show which way that lane must go.</li></ul>` },
    { h: "Hills and curves", b: `<p>Slow down before a curve, not in it, then gently accelerate through it. Don't pass on hills or curves where you can't see oncoming traffic. Yellow center lines with a solid line on your side mean no passing.</p>` }
  ],
  drill: ["Hold the speed limit within 3 mph for 5 minutes (no speeding, no crawling)", "Count 3-second following distance 10 times", "Say out loud what you see 12 seconds ahead (commentary driving)", "Mirror check before every brake", "Stay centered for a full mile on a two-lane road"]
},
{
  id: "lanes", n: 5, title: "Lane changes and highways", sub: "Mirror, signal, blind spot, merge, exit",
  where: "Multi-lane roads, then a highway like US 52 at quiet times",
  cards: [
    { h: "The lane change routine", img: "lanechange", b: `<ol>
<li><b>Mirror:</b> inside mirror, then side mirror.</li>
<li><b>Signal:</b> give others a few seconds of warning.</li>
<li><b>Blind spot:</b> quick look over your shoulder in the direction you are moving. This head check is what examiners watch for.</li>
<li><b>Move:</b> smoothly, keeping your speed, over 2 to 3 seconds.</li>
<li><b>Cancel</b> the signal.</li>
</ol>
<p>Never change lanes in an intersection or across a solid white line.</p>` },
    { h: "Entering a highway", img: "merge", b: `<p>Use the entrance ramp to <b>speed up to the speed of traffic</b>. Merging slowly is dangerous. Signal, check your mirror and blind spot, find a gap and blend in. Traffic on the highway should make room if it can, but you must yield.</p>` },
    { h: "The zipper merge", img: "zipper", b: `<p>When a lane is closed ahead (common in Minnesota road construction), MnDOT asks drivers to use <b>both lanes until the merge point</b>, then take turns like a zipper. When traffic is moving fast and freely, merge early when it is safe.</p>` },
    { h: "Exiting", b: `<p>Move into the exit lane early. Signal, then slow down <b>on the exit ramp</b>, not on the highway. Watch your speedometer after exiting: after highway speeds, 40 feels slow even when it isn't. If you miss your exit, take the next one. Never back up on a highway.</p>` },
    { h: "Move Over law", b: `<p>When a vehicle is stopped on the side of the road with flashing lights (police, ambulance, tow truck, road crew, and also any stopped vehicle with its hazards on), move over one full lane if you can. If you can't, slow down a lot as you pass.</p>` }
  ],
  drill: ["10 lane changes with mirror, signal, head check, move, cancel", "Highway on-ramp: reach traffic speed before merging", "Exit and slow on the ramp, not the highway", "Practice the zipper merge where a lane ends", "Move over for a car stopped with hazards"]
},
{
  id: "parking", n: 6, title: "Parking and backing", sub: "Parallel, hill, angle, 90-degree backing",
  where: "Parking lot with cones, then quiet streets",
  cards: [
    { h: "What the test may include", b: `<p>Minnesota DVS lists <b>parking on a hill</b> and <b>parallel parking</b> as skills examiners test. Driving guides also mention a 90-degree backing maneuver. Common mistakes are hitting the curb or markers, ending far from the curb, not checking around the car before backing, and not setting the parking brake on a hill.</p>` },
    { h: "Parallel parking, step by step", img: "pp", b: `<ol>
<li><b>Check and signal.</b> Signal right. Check mirrors.</li>
<li><b>Line up.</b> Stop beside the car (or front marker) in front of the space, about 2 to 3 feet away from it, with your rear bumpers lined up.</li>
<li><b>Look back, then back slowly.</b> Shift to Reverse. Look over your right shoulder. Back straight until your rear bumper passes their rear bumper.</li>
<li><b>Turn right full lock.</b> Back slowly until your car is at about 45 degrees. A common marker: stop turning when you can see the full front of the car behind you in your left side mirror, or when your car is at a 45-degree angle to the curb.</li>
<li><b>Straighten, then turn left.</b> Once your front bumper clears their rear bumper, turn the wheel fully left and keep backing until your car is parallel to the curb.</li>
<li><b>Center.</b> Pull forward to center in the space. Wheels straight. You should be <b>within 12 inches of the curb</b>.</li>
<li><b>To leave:</b> signal left, check mirrors and blind spot over your left shoulder, pull out when clear.</li>
</ol>` },
    { h: "Hill parking", img: "hill", b: `<p>The rule: turn your wheels so that if the brake fails, the car rolls <b>into the curb or off the road</b>, never into traffic.</p>
<ul>
<li><b>Downhill, with or without curb:</b> wheels turned <b>toward the curb</b> (right).</li>
<li><b>Uphill with a curb:</b> wheels turned <b>away from the curb</b> (left). Let the car roll back gently until the front tire rests against the curb.</li>
<li><b>Uphill, no curb:</b> wheels turned <b>to the right</b>, toward the edge of the road.</li>
</ul>
<p>Then: set the <b>parking brake</b>, shift to Park. To leave: signal, check mirrors and blind spot, release the brake, straighten as you pull out.</p>` },
    { h: "Angle and 90-degree parking", img: "angle", b: `<ul>
<li>Stay about 5 to 8 feet away from the parked cars as you approach so you have room to swing.</li>
<li>Start turning when your front bumper (or side mirror) reaches the first line of the space.</li>
<li>Turn sharply, then straighten when you are centered and pull in until the front is at the end of the space.</li>
<li><b>Backing into a space:</b> pull past it, look back over your shoulder, use both mirrors, and back slowly. Small steering inputs.</li>
<li>Backing out: creep, look in every direction, and yield to everyone.</li>
</ul>` },
    { h: "Three-point turn", img: "threept", b: `<p>To turn around on a narrow street when the examiner asks:</p><ol><li>Pull to the right curb and stop. Signal left, check mirrors and blind spot.</li><li>Turn the wheel fully left and move slowly across to the far curb. Stop before touching it.</li><li>Shift to Reverse, look over your right shoulder, turn the wheel fully right and back up slowly. Stop before the curb.</li><li>Shift to Drive, turn the wheel left and drive forward into your lane.</li></ol><p>Don't do it near hills, curves, or busy traffic. Going around the block is often safer.</p>` },
    { h: "Illegal parking spots in Minnesota", b: `<ul>
<li>Within <b>10 feet</b> of a fire hydrant</li>
<li>Within <b>20 feet</b> of a crosswalk at an intersection</li>
<li>Within <b>30 feet</b> of a stop sign or traffic signal</li>
<li>Within <b>50 feet</b> of a railroad crossing</li>
<li>Within 20 feet of a fire station driveway</li>
<li>On a sidewalk, in a crosswalk, in front of a driveway, on a bridge, or next to a car already parked (double parking)</li>
</ul>` }
  ],
  drill: ["Parallel park between two cones 5 times, within 12 inches of the curb", "Hill park uphill with curb, downhill, and uphill without curb", "Pull into 5 angle or 90-degree spaces, centered", "Back into a parking space twice", "Set and release the parking brake every time you park on a slope"]
},
{
  id: "round", n: 7, title: "Roundabouts", sub: "Rochester has many: yield, enter, exit",
  where: "Single-lane roundabouts first, then two-lane ones",
  cards: [
    { h: "The basic rule", img: "round1", b: `<p>Traffic in a roundabout moves <b>counterclockwise</b>. Drivers entering <b>yield</b> to traffic already in the roundabout, which comes from your left. Once you are in, you have the right of way. Don't stop inside it unless you must to avoid a crash.</p>` },
    { h: "Step by step", b: `<ol>
<li><b>Slow down</b> (about 15 to 20 mph) as you approach and read the lane signs.</li>
<li><b>Yield to pedestrians</b> in the crosswalk before the yield line.</li>
<li><b>Look left.</b> Wait for a gap in circulating traffic. You don't need to stop if it's clear.</li>
<li><b>Enter</b> and keep moving. Don't pass or change lanes inside.</li>
<li><b>Signal right</b> just before your exit.</li>
<li><b>Exit</b> and watch for pedestrians in the exit crosswalk.</li>
</ol>` },
    { h: "Two-lane roundabouts", img: "round2", b: `<ul>
<li>Choose your lane <b>before</b> you enter, using the signs and road arrows.</li>
<li>Usually: right lane to turn right or go straight, left lane to go straight, turn left or make a U-turn.</li>
<li>Don't drive beside large trucks inside a roundabout: they may need both lanes.</li>
</ul>` },
    { h: "Emergency vehicles", b: `<p>If an emergency vehicle comes while you're in the roundabout, <b>don't stop</b>. Continue to your exit, leave the roundabout, then pull over to the right. If you haven't entered yet, pull over and wait.</p>` }
  ],
  drill: ["Single-lane roundabout: all 4 exits (right, straight, left, U-turn)", "Enter without stopping when there's a gap", "Signal right before every exit", "Two-lane roundabout: pick the lane before entering", "Yield to a pedestrian at the crosswalk"]
},
{
  id: "share", n: 8, title: "Sharing the road", sub: "Pedestrians, bikes, buses, trucks, trains, sirens",
  where: "Everywhere, especially near schools and downtown",
  cards: [
    { h: "Pedestrians", b: `<p>Stop for pedestrians in <b>any crosswalk</b>, marked or not. Every intersection has a legal crosswalk even if there is no paint. Never pass a car that is stopped for a pedestrian. Be extra careful turning right on red: look right for people stepping off the curb.</p>` },
    { h: "Bicycles", b: `<ul><li>Give bicyclists at least <b>3 feet</b> when passing, and more at higher speeds. Change lanes if you have to.</li><li>Bicyclists may use the full lane.</li><li>Check for bikes before turning right and before opening your door.</li></ul>` },
    { h: "School buses", img: "bus", b: `<p>When a school bus has its <b>red lights flashing and stop arm out</b>, stop at least <b>20 feet</b> away, from either direction. Wait until the lights stop and the arm is pulled in. The exception is if you are on the opposite side of a road divided by a median or barrier. <b>Flashing yellow</b> lights on a bus mean it is about to stop: slow down and prepare to stop. Passing a stopped school bus is a serious violation.</p>` },
    { h: "Emergency vehicles", b: `<p>When you hear a siren or see flashing lights coming, pull to the <b>right edge</b> of the road and stop until it passes. If you're in an intersection, clear the intersection first. Don't follow within 500 feet of a fire truck answering an alarm.</p>` },
    { h: "Big trucks and snowplows", b: `<ul><li>If you can't see a truck's mirrors, the driver can't see you.</li><li>Trucks swing wide on right turns: never squeeze in on the right.</li><li><b>Snowplows:</b> stay well back, never pass on the right, and expect sudden stops and snow clouds. In whiteout, slow down and don't drive into a cloud of snow.</li></ul>` },
    { h: "Railroad crossings", b: `<p>Slow down, look and listen. When lights flash, gates are down, or a train is coming, stop <b>between 10 and 50 feet</b> from the nearest rail. Never drive around gates. Don't stop on the tracks; only cross when there is room on the other side. If your car stalls on tracks with a train coming, get out and move away at an angle toward the train.</p>` }
  ],
  drill: ["Stop for pedestrians at an unmarked crosswalk", "Pass a cyclist with 3+ feet (or wait)", "Drive past a school at arrival time (watch for buses)", "Pull right and stop for an emergency vehicle (when it happens)", "Cross a railroad crossing: slow, look both ways, listen"]
},
{
  id: "winter", n: 9, title: "Night, weather and winter", sub: "Minnesota driving from November to March",
  where: "First in a snowy empty lot, then quiet roads",
  cards: [
    { h: "Headlights: the Minnesota rules", b: `<ul>
<li>On from <b>sunset to sunrise</b>.</li>
<li>On whenever you can't see clearly for <b>500 feet</b>.</li>
<li>On any time it is <b>raining, snowing, sleeting or hailing</b>. Easy rule: wipers on, lights on.</li>
<li>Dim your high beams within <b>1,000 feet</b> of an oncoming vehicle and within <b>200 feet</b> when following.</li>
<li>Don't use high beams in fog or heavy snow; light reflects back at you.</li>
</ul>` },
    { h: "Before you go in winter", b: `<ul>
<li>Clear <b>all</b> windows, mirrors, lights and the roof. Peephole driving through a small clear patch is illegal in Minnesota and dangerous.</li>
<li>Keep the gas tank at least half full.</li>
<li>Winter kit: scraper and brush, blanket, warm clothes, phone charger, flashlight, snacks and water, sand or kitty litter, jumper cables.</li>
<li>Check the forecast and 511mn.org for road conditions.</li>
</ul>` },
    { h: "Driving on snow and ice", b: `<ul>
<li>Everything gentle: slow starts, early and soft braking, slow steering.</li>
<li>Increase following distance to <b>8 to 10 seconds</b> on ice.</li>
<li><b>Bridges and overpasses freeze first.</b> Black ice looks like wet pavement, often in shade and at night.</li>
<li>Don't use cruise control on slippery roads.</li>
<li>4-wheel or all-wheel drive helps you go, not stop.</li>
</ul>` },
    { h: "If you skid", img: "skid", b: `<ol>
<li>Take your feet off the gas.</li>
<li><b>Look and steer where you want the car to go.</b> Don't stare at what you're afraid of hitting.</li>
<li>With anti-lock brakes (ABS, most cars), press the brake <b>firmly and hold</b>. A buzzing pedal is normal. Don't pump.</li>
<li>Without ABS, brake gently and release if the wheels lock.</li>
</ol>
<p>Best practice: find a big empty snowy lot with your supervisor and feel ABS working at low speed.</p>` },
    { h: "Stuck or stranded", b: `<p>If you're stranded in a storm, <b>stay in the car</b>. Run the engine about 10 minutes each hour for heat, with a window cracked and the exhaust pipe cleared of snow (carbon monoxide). Turn on the dome light or hazards so rescuers can see you. Move your arms and legs to stay warm.</p>` },
    { h: "Night driving", b: `<p>You see less and others see you less. Slow down so you can stop within the distance your headlights show. Look slightly to the right edge of the road when an oncoming car's lights are bright. Watch for deer at dusk and dawn: if one appears, <b>brake firmly and stay in your lane</b>. Swerving causes worse crashes than hitting a deer.</p>` }
  ],
  drill: ["Drive 2 trips after dark", "Practice dimming high beams for oncoming traffic", "Feel ABS work in an empty snowy lot (with supervisor)", "Clear the whole car of snow before a drive", "Drive in rain or snow at a safe lower speed"]
},
{
  id: "emerg", n: 10, title: "Emergencies and the law", sub: "Breakdowns, crashes, phones, alcohol",
  where: "Study at home",
  cards: [
    { h: "Phones: stricter for you", b: `<p>Minnesota's hands-free law lets licensed adult drivers use a phone by voice or one touch. But <b>permit holders may not use a phone at all while driving, not even hands-free</b>, except to call for help in an emergency. Set navigation before you start, then leave the phone alone.</p>` },
    { h: "Alcohol and drugs", b: `<ul><li>The legal limit is <b>0.08</b> blood alcohol for drivers 21 and older, and lower for commercial drivers. Under 21: zero (Not a Drop law).</li><li>You can be arrested below 0.08 if you are impaired. Cannabis and many medicines also impair driving and are illegal to drive on.</li><li><b>Implied consent:</b> by driving in Minnesota you agree to be tested. Refusing a test is a crime.</li><li>No open alcohol containers in the passenger area.</li></ul>` },
    { h: "Mechanical emergencies", b: `<ul>
<li><b>Tire blowout:</b> hold the wheel firmly, don't brake hard, ease off the gas, let the car slow, then pull off.</li>
<li><b>Brake failure:</b> pump the brake, shift to a lower gear, use the parking brake gradually, steer to a safe place.</li>
<li><b>Gas pedal stuck:</b> shift to Neutral, brake, steer off the road, then turn off the engine.</li>
<li><b>Car going off the pavement edge:</b> ease off the gas, don't jerk the wheel, slow down, then steer back on gently.</li>
<li><b>Breakdown:</b> pull as far off the road as possible, hazard lights on, stay in the car on a highway if traffic is heavy.</li>
</ul>` },
    { h: "If you crash", b: `<ol>
<li>Stop. Leaving the scene is a crime.</li>
<li>Turn on hazards. If it's minor and the cars can move, move them out of traffic.</li>
<li>Check for injuries. Call 911 if anyone is hurt.</li>
<li>Exchange name, address, license, registration and insurance with the other driver.</li>
<li>If you hit a parked car and can't find the owner, leave a note with your information.</li>
<li>If there is injury, death or about $1,000 or more of damage and police didn't write a report, report it to DVS within 10 days.</li>
</ol>` },
    { h: "Insurance and documents", b: `<p>Minnesota requires every car to be insured. Carry proof of insurance and your permit every time you drive. The car's registration should be in the vehicle. For the road test, bring proof that the car is insured.</p>` }
  ],
  drill: ["Phone on silent and out of reach for every drive", "Show where the hazard button is without looking", "Know where the car's insurance card and registration are", "Talk through the blowout steps with your supervisor", "Practice pulling safely onto a shoulder and back"]
},
{
  id: "testday", n: 11, title: "Road test day", sub: "Booking, what to bring, how it goes",
  where: "Exam station",
  cards: [
    { h: "When you can test", b: `<p>Minnesota drivers who have never been licensed must hold an instruction permit before taking the road test: <b>3 months (90 days) if you are 19 or older</b>, 6 months if you are 18. Your permit is good for 2 years. Set your permit date in Settings and the app counts down for you.</p>` },
    { h: "Booking", b: `<ul><li>Book online at <b>drive.mn.gov</b> or call DVS at 651-284-1234. Slots fill weeks ahead, so book as soon as you know your date.</li><li>Pick an exam station: Rochester has one. Drive around that station's area during practice.</li><li>In winter, tests may be postponed if streets are not passable.</li><li>Canceling less than 24 hours before, or not showing up, costs <b>$40</b>; 24 to 72 hours before costs <b>$20</b>.</li></ul>` },
    { h: "What to bring", b: `<ul class="chk"><li>Your instruction permit</li><li>A car that is registered, insured and works safely: all lights, signals, horn, belts, doors</li><li>Proof of insurance for that car</li><li>Glasses or contacts if you need them</li><li>Payment for the license fee</li></ul>
<p>You need your own car (or a borrowed or rented one). Only you and the examiner ride in it. Some Rochester driving schools offer their car for the road test, often with a warm-up lesson first; that is a good option if you don't have a car.</p>` },
    { h: "How it goes", b: `<ol>
<li>The examiner checks the car (lights, signals, belts, doors).</li>
<li>You show the controls (seat, belt, parking brake, lights, hazards, signals, horn, wipers, defroster, mirrors, fuel gauge).</li>
<li>You drive a route on regular streets. The examiner gives directions: turns, lane changes, stops. Skills often include parking on a hill, parallel parking, one-way streets and reading signs.</li>
<li>You get your result by email, usually within about 30 minutes. If you pass, you leave with a paper temporary license and your card comes by mail.</li>
</ol>` },
    { h: "Things that end a test", b: `<ul><li>Breaking a traffic law: running a stop sign or red light, speeding, failing to yield</li><li>Driving dangerously or carelessly</li><li>The examiner has to help control the car</li><li>An avoidable crash or hitting the curb hard</li><li>Not following the examiner's instructions</li></ul><p>Many small mistakes can also add up to a fail: missed signals, wide turns, no head checks, rolling stops.</p>` },
    { h: "Calm on the day", b: `<ul><li>Drive 20 to 30 minutes before the test to warm up.</li><li>Ask the examiner to repeat a direction if you didn't hear. That's allowed.</li><li>If you miss a turn, don't swerve: keep going safely. The examiner will reroute you.</li><li>Exaggerate head checks a little so the examiner sees them.</li><li>One mistake rarely fails you. Let it go and drive the next block well.</li></ul>` }
  ],
  drill: ["Book the test on drive.mn.gov", "Do 2 full mock tests in this app with a supervisor", "Drive around the Rochester exam station area", "Check every light on the car the day before", "Put permit, insurance card and glasses in one place"]
}
];

/* Skills tracked in the Skills tab. Lesson id links each to where it is taught. */
const SKILLS = [
  ["cockpit", "Vehicle control check (11 items)"],
  ["control", "Smooth starts and stops"],
  ["control", "Steering and lane centering"],
  ["control", "Backing straight"],
  ["turns", "Full stops at the line"],
  ["turns", "Signals 100 ft ahead"],
  ["turns", "Right turns"],
  ["turns", "Left turns"],
  ["turns", "Right of way at intersections"],
  ["turns", "One-way streets"],
  ["space", "Speed control (not too fast or slow)"],
  ["space", "Following distance"],
  ["space", "Scanning and mirror checks"],
  ["lanes", "Lane changes with head check"],
  ["lanes", "Highway merge and exit"],
  ["parking", "Parallel parking"],
  ["parking", "Hill parking"],
  ["parking", "Angle and 90-degree parking"],
  ["round", "Roundabouts"],
  ["share", "Pedestrians, bikes and buses"],
  ["winter", "Night driving"],
  ["winter", "Snow and ice"]
];
const SKILL_LEVELS = ["Not yet", "Learning", "Solid", "Test-ready"];

/* Quiz bank. a = index of correct option. */
const QUIZ = [
["cockpit","Where should your hands be on the steering wheel?",["10 and 2","9 and 3 (or 8 and 4)","12 and 6","One hand at the top"],1,"9 and 3 keeps your arms clear of the airbag and gives good control."],
["cockpit","How do you set the left side mirror to reduce the blind spot?",["So you see the whole side of your car","Lean toward the window and set it so you just lose sight of your car","Point it at the ground","Point it at the right lane"],1,"Leaning when you set it pushes the mirror view outward, so it covers more of the next lane."],
["cockpit","Which is NOT on the DVS list of controls you show before the road test?",["Hazard lights","Defroster and fan","Radio volume","Fuel gauge"],2,"The list is seat, belt, parking brake, headlights, hazards, signals, horn, wipers, defroster and fan, mirrors and fuel gauge."],
["cockpit","While you hold a Minnesota permit, who must wear a seat belt?",["Only the driver","Driver and front passenger","Everyone in the car","Only passengers under 18"],2,"Permit holders must make sure the driver and all passengers are belted."],
["control","What is the smoothest way to stop?",["Brake hard at the last moment","Brake early, then ease off slightly just before the car stops","Shift to Neutral and coast","Use the parking brake"],1,"Easing off at the end removes the jolt."],
["control","Where should you look when steering through a turn?",["At the curb","At the hood","Where you want the car to go","At your hands"],2,"The car tends to go where your eyes go."],
["control","Which foot should press the brake in an automatic car?",["Left","Right","Either one","Both"],1,"Use the right foot for both pedals so you never press both at once."],
["turns","How far before a turn does Minnesota law require you to signal?",["At least 50 feet","At least 100 feet","At least 300 feet","Only when cars are behind you"],1,"Minnesota requires a signal at least 100 feet before turning."],
["turns","Two cars reach a four-way stop at the same time. Who goes first?",["The car on the left","The car on the right","The bigger vehicle","The car going straight"],1,"When two arrive together, yield to the driver on your right."],
["turns","With no stop line or crosswalk, where do you stop at a stop sign?",["Wherever you can see","Before entering the intersection","In the middle of the intersection","After the sign"],1,"Stop at the line, then before the crosswalk, then before the intersection."],
["turns","While waiting to turn left, your wheels should be:",["Turned left","Straight","Turned right","It doesn't matter"],1,"Straight wheels keep you out of oncoming traffic if you're hit from behind."],
["turns","When may you turn left on a red light in Minnesota?",["Never","From a one-way street onto another one-way street, after stopping","Whenever no cars are coming","Only at night"],1,"Left on red is allowed only one-way to one-way, after a full stop and yielding."],
["turns","A flashing yellow left-turn arrow means:",["Turn now, you have the right of way","Turn left only after yielding to oncoming traffic and pedestrians","Stop and wait","The light is broken"],1,"Flashing yellow arrow means permissive: turn when there is a safe gap."],
["turns","A traffic signal is completely dark (power out). You should:",["Drive through carefully","Treat it like a four-way stop","Honk and go","Turn right only"],1,"A dark signal is treated as an all-way stop."],
["turns","A flashing red light means:",["Slow down","Stop, then go when safe, like a stop sign","The light will turn green soon","Yield only"],1,"Flashing red is treated like a stop sign."],
["turns","Turning right on red is allowed:",["Never in Minnesota","After a full stop, unless a sign prohibits it","Without stopping if clear","Only on one-way streets"],1,"Stop fully, yield to pedestrians and traffic, then turn if allowed."],
["turns","You are entering a street from a driveway. You must:",["Yield only to cars","Stop before the sidewalk and yield to pedestrians and traffic","Honk and go","Have the right of way"],1,"Coming from a driveway or alley, you stop and yield to everyone."],
["space","With no sign posted, what is the speed limit in a Minnesota urban district?",["25 mph","30 mph","35 mph","40 mph"],1,"30 mph in urban districts unless posted otherwise."],
["space","With no sign posted, what is the speed limit in an alley?",["5 mph","10 mph","15 mph","20 mph"],1,"10 mph in alleys."],
["space","The speed limit on rural Minnesota interstates is usually:",["60 mph","65 mph","70 mph","75 mph"],2,"70 mph on rural interstates, 65 on urban interstates and expressways."],
["space","Minimum following distance in good conditions:",["1 second","2 seconds","3 seconds","1 car length per 20 mph"],2,"Use at least 3 seconds; more in bad weather."],
["space","How far ahead should you look while driving?",["Just past the hood","About 12 to 15 seconds ahead","Only at the car in front","1 to 2 seconds ahead"],1,"Looking far ahead lets you react early and smoothly."],
["space","When should you slow down for a curve?",["In the middle of the curve","Before you enter it","After the curve","You shouldn't slow down"],1,"Brake before the curve, then accelerate gently through it."],
["space","A solid yellow line on your side of the center line means:",["Passing allowed","No passing","Lane ends","Bike lane"],1,"Solid yellow on your side means don't pass."],
["lanes","The correct lane-change order is:",["Signal, move, check","Mirror, signal, blind spot check, move","Blind spot, move, signal","Move, then signal"],1,"Mirror, signal, head check, move smoothly, cancel signal."],
["lanes","On a highway entrance ramp you should:",["Stop at the end and wait","Speed up to match highway traffic, then merge","Merge at 30 mph","Drive onto the shoulder"],1,"Match the speed of traffic to merge safely."],
["lanes","A lane is closed ahead in a construction zone with heavy slow traffic. MnDOT recommends:",["Merge as early as possible","Use both lanes to the merge point, then take turns","Stop and wait for a gap","Use the shoulder"],1,"The zipper merge uses both lanes and takes turns at the merge point."],
["lanes","Where should you slow down when leaving a highway?",["On the highway before the exit","On the exit ramp","At the end of the ramp only","Any of these"],1,"Keep highway speed until you are on the exit ramp."],
["lanes","A tow truck is stopped on the shoulder with flashing lights. You should:",["Keep your speed and lane","Move over a lane if safe, or slow down","Honk","Stop behind it"],1,"Minnesota's Move Over law."],
["lanes","You missed your highway exit. You should:",["Back up on the shoulder","Take the next exit","Cross the grass median","Stop and wait"],1,"Never back up on a highway."],
["parking","How close to the curb must you be when parallel parked?",["Within 6 inches","Within 12 inches","Within 18 inches","Within 24 inches"],1,"Minnesota requires within 12 inches of the curb."],
["parking","Parking downhill next to a curb, turn your front wheels:",["Away from the curb","Toward the curb","Straight","It doesn't matter"],1,"If the car rolls, it rolls into the curb."],
["parking","Parking uphill next to a curb, turn your front wheels:",["Toward the curb","Away from the curb","Straight","Toward the curb, then straight"],1,"Wheels away from the curb so the tire catches the curb if the car rolls back."],
["parking","Parking uphill with no curb, turn your front wheels:",["To the left","To the right, toward the road edge","Straight","Either way"],1,"With no curb, turn toward the edge so the car rolls off the road, not into traffic."],
["parking","How close to a fire hydrant may you park?",["No closer than 5 feet","No closer than 10 feet","No closer than 15 feet","No closer than 20 feet"],1,"Minnesota: not within 10 feet of a hydrant."],
["parking","You may not park within how many feet of a stop sign?",["10 feet","20 feet","30 feet","50 feet"],2,"30 feet from a stop sign or traffic signal."],
["parking","You may not park within how many feet of a crosswalk at an intersection?",["10 feet","20 feet","30 feet","50 feet"],1,"20 feet."],
["parking","You may not park within how many feet of a railroad crossing?",["20 feet","30 feet","50 feet","100 feet"],2,"50 feet from the nearest rail."],
["parking","After hill parking, what else must you do?",["Leave it in Drive","Set the parking brake and shift to Park","Turn on hazards","Nothing else"],1,"Parking brake plus Park, every time."],
["round","Traffic in a roundabout moves:",["Clockwise","Counterclockwise","Either way","Toward the center"],1,"Counterclockwise, keeping the center island on your left."],
["round","Entering a roundabout, you yield to:",["Traffic entering after you","Traffic already in the roundabout and pedestrians in the crosswalk","No one","Traffic on your right"],1,"Circulating traffic has the right of way."],
["round","You're inside a roundabout and an ambulance approaches. You should:",["Stop immediately","Continue to your exit, leave, then pull over","Speed up and go around again","Back up"],1,"Never stop inside a roundabout; exit first."],
["round","In a two-lane roundabout, when do you pick your lane?",["Inside the roundabout","Before entering","At your exit","It doesn't matter"],1,"Choose your lane from signs and arrows before entering. Don't change lanes inside."],
["round","Before exiting a roundabout you should:",["Signal left","Signal right","Honk","Stop"],1,"Signal right to show you are leaving."],
["share","A school bus has its red lights flashing and stop arm out. You must stop at least:",["10 feet away","20 feet away","50 feet away","100 feet away"],1,"At least 20 feet, from either direction, unless separated by a median or barrier."],
["share","A school bus shows flashing yellow lights. This means:",["It is about to stop: slow down and prepare to stop","Pass quickly","It is turning","Nothing special"],0,"Yellow lights warn that red lights and the stop arm are coming."],
["share","When passing a bicycle, leave at least:",["1 foot","3 feet","6 inches","No minimum"],1,"At least 3 feet, more at higher speeds."],
["share","A pedestrian is waiting at a corner with no painted crosswalk. You should:",["Keep going: no crosswalk","Stop: every intersection has a legal crosswalk","Honk","Speed up"],1,"Unmarked crosswalks still count."],
["share","A car ahead has stopped for a pedestrian. You should:",["Pass it carefully","Stop too: never pass a car stopped for a pedestrian","Honk","Change lanes and continue"],1,"Passing a stopped car at a crosswalk can hit the person you can't see."],
["share","An emergency vehicle with siren approaches from behind. You should:",["Speed up","Pull to the right edge and stop","Stop in your lane","Pull to the left"],1,"Pull right and stop; clear an intersection first if you are in one."],
["share","When lights flash at a railroad crossing you stop:",["On the tracks","Between 10 and 50 feet from the nearest rail","Right at the gate arm","100 feet back"],1,"Stop no closer than 10 feet and no farther than 50 feet."],
["share","Behind a snowplow you should:",["Pass on the right","Stay well back and never pass on the right","Follow closely for a clear path","Flash your lights"],1,"Plows stop and turn suddenly and throw snow."],
["winter","In Minnesota, headlights must be on whenever:",["It is cloudy","It is raining, snowing, sleeting or hailing","You are on a highway","It is below freezing"],1,"Plus sunset to sunrise and when visibility is under 500 feet."],
["winter","Dim your high beams within how far of an oncoming vehicle?",["200 feet","500 feet","1,000 feet","1 mile"],2,"1,000 feet oncoming, 200 feet when following."],
["winter","Which road surface usually freezes first?",["Bridges and overpasses","Roads in direct sun","Gravel roads","Parking lots"],0,"Bridges lose heat from above and below."],
["winter","Your car starts to skid. First you should:",["Brake hard and hold","Take your foot off the gas and look and steer where you want to go","Turn the wheel the opposite way hard","Shift to Park"],1,"Ease off, look where you want to go, steer gently."],
["winter","With anti-lock brakes (ABS) in an emergency stop, you should:",["Pump the brake","Press firmly and hold, even if the pedal buzzes","Use the parking brake","Brake gently"],1,"ABS pumps for you. Keep firm pressure and steer."],
["winter","Following distance on ice should be about:",["3 seconds","4 seconds","8 to 10 seconds","1 second"],2,"Stopping on ice can take many times longer."],
["winter","A deer jumps in front of your car. You should:",["Swerve hard","Brake firmly and stay in your lane","Speed up","Honk and swerve"],1,"Swerving often causes worse crashes."],
["winter","You are stranded in a snowstorm. You should:",["Walk for help","Stay in the car, run the engine about 10 min per hour with exhaust clear","Run the engine all the time with windows closed","Sleep with the engine running"],1,"Staying with the car is safest. Watch for carbon monoxide."],
["winter","Clearing only a small spot on a snowy windshield is:",["Fine for short trips","Illegal and dangerous","Allowed if lights are on","Allowed at low speed"],1,"Clear all windows, mirrors, lights and the roof."],
["emerg","As a permit holder, phone use while driving is:",["Allowed hands-free","Not allowed at all, even hands-free, except emergencies","Allowed at red lights","Allowed for navigation by hand"],1,"Permit holders can't use a phone at all, except to call for help in an emergency."],
["emerg","The legal blood alcohol limit for drivers 21 and older is:",["0.02","0.05","0.08","0.10"],2,"0.08, and under 21 it is zero."],
["emerg","Minnesota's implied consent law means:",["You may refuse any test","By driving, you agree to a test for alcohol or drugs; refusing is a crime","Only police may consent","Tests are optional"],1,"Refusal carries its own penalties."],
["emerg","A front tire blows out. You should:",["Brake hard","Hold the wheel firmly, ease off the gas, then pull off","Turn sharply off the road","Speed up"],1,"Hard braking can make you lose control."],
["emerg","Your gas pedal sticks. You should:",["Turn off the engine at speed","Shift to Neutral, brake, steer off the road","Pump the gas","Jump out"],1,"Neutral cuts power to the wheels while you keep steering and brakes."],
["emerg","Your right wheels drop off the pavement edge. You should:",["Jerk the wheel left","Ease off the gas, slow down, then steer back on gently","Brake hard","Speed up"],1,"Jerking the wheel can send you across the road."],
["emerg","After a crash with injuries, you must:",["Leave if it wasn't your fault","Stop, help, call 911 and exchange information","Wait until the next day to report","Move the injured right away"],1,"Leaving the scene is a crime."],
["testday","If you are 19 or older and never licensed, how long must you hold your permit before the road test?",["No wait","30 days","3 months","6 months"],2,"3 months for 19 and older, 6 months at 18."],
["testday","Who may ride in the car during your road test?",["Your supervisor","Only you and the examiner","Anyone","A family member"],1,"Only the applicant and the examiner."],
["testday","Canceling your road test less than 24 hours ahead costs:",["Nothing","$10","$20","$40"],3,"$40 for no-shows or under 24 hours; $20 for 24 to 72 hours."],
["testday","You didn't hear the examiner's direction. You should:",["Guess","Ask them to repeat it","Pull over","Keep going straight without saying anything"],1,"Asking is fine and much better than guessing."]
];

/* Road signs drawn as SVG. kind controls shape/color. */
const SIGNS = [
  {id:"stop", name:"Stop", kind:"oct", text:"STOP", note:"Come to a full stop at the line, then go when safe."},
  {id:"yield", name:"Yield", kind:"tri", text:"YIELD", note:"Slow down and let traffic and pedestrians go first. Stop if needed."},
  {id:"dne", name:"Do not enter", kind:"dne", text:"DO NOT ENTER", note:"You are about to go the wrong way. Don't enter."},
  {id:"wrongway", name:"Wrong way", kind:"rect-red", text:"WRONG WAY", note:"You're driving against traffic. Stop and turn around safely."},
  {id:"speed", name:"Speed limit", kind:"rect-white", text:"SPEED|LIMIT|30", note:"Maximum legal speed in good conditions."},
  {id:"oneway", name:"One way", kind:"oneway", text:"ONE WAY", note:"Traffic flows only in the arrow's direction."},
  {id:"nouturn", name:"No U-turn", kind:"no-u", text:"", note:"U-turns are not allowed here."},
  {id:"keepright", name:"Keep right", kind:"keepright", text:"", note:"Keep to the right of the island or divider."},
  {id:"nopass", name:"No passing zone", kind:"pennant", text:"NO|PASSING|ZONE", note:"Pennant shape, on the left side of the road: start of a no-passing zone."},
  {id:"school", name:"School zone", kind:"pent", text:"", note:"Pentagon shape: school zone or school crossing. Slow down, watch for children."},
  {id:"rr", name:"Railroad crossing ahead", kind:"rr", text:"RR", note:"Round yellow sign: railroad crossing ahead. Slow, look, listen."},
  {id:"crossbuck", name:"Railroad crossbuck", kind:"crossbuck", text:"RAILROAD|CROSSING", note:"At the tracks: yield to trains. Stop if one is coming."},
  {id:"ped", name:"Pedestrian crossing", kind:"diamond-green", text:"🚶", note:"Fluorescent yellow-green: watch for people crossing."},
  {id:"merge", name:"Merge", kind:"diamond", text:"merge", note:"Traffic from another lane joins yours. Adjust speed to let it merge."},
  {id:"laneends", name:"Lane ends", kind:"diamond", text:"lane-ends", note:"Your lane ends ahead. Merge left when safe (zipper merge in heavy traffic)."},
  {id:"signal", name:"Signal ahead", kind:"diamond", text:"signal", note:"Traffic signal ahead, maybe around a curve. Be ready to stop."},
  {id:"stopahead", name:"Stop ahead", kind:"diamond", text:"stop-ahead", note:"Stop sign ahead. Begin slowing."},
  {id:"curve", name:"Curve", kind:"diamond", text:"curve", note:"The road curves ahead. Slow down before the curve."},
  {id:"slippery", name:"Slippery when wet", kind:"diamond", text:"slip", note:"Road is slippery in rain or ice. Slow down, no sudden moves."},
  {id:"divided", name:"Divided highway begins", kind:"diamond", text:"divided", note:"The road splits into a divided highway ahead. Keep right."},
  {id:"work", name:"Road work ahead", kind:"diamond-orange", text:"ROAD|WORK|AHEAD", note:"Orange means work zone. Slow down; fines are higher; watch workers."},
  {id:"roundabout", name:"Roundabout ahead", kind:"diamond", text:"round", note:"Roundabout ahead. Slow down and yield to traffic in the circle."}
];

const SIGN_FACTS = [
  ["Red","Stop, yield, do not enter, or wrong way"],
  ["Yellow","General warning"],
  ["Orange","Road work and construction"],
  ["Fluorescent yellow-green","Pedestrians, bicycles, school areas"],
  ["White","Regulatory: rules you must follow, like speed limits"],
  ["Green","Directions and distances"],
  ["Blue","Services like gas, food, hospital"],
  ["Brown","Parks and recreation"],
  ["Octagon (8 sides)","Stop only"],
  ["Triangle pointing down","Yield only"],
  ["Diamond","Warning"],
  ["Pentagon","School zone or crossing"],
  ["Round","Railroad crossing ahead"],
  ["Pennant","No passing zone"]
];

/* Mock road test: instructions the supervisor reads aloud, examiner-style. */
const MOCK_START = ["Show me the parking brake.","Turn on your headlights. Now the high beams.","Show me the hazard lights.","Turn on the left signal, then the right.","Sound the horn.","Turn on the windshield wipers and the washer.","Show me the defroster and fan.","Where is the fuel gauge? How much fuel do we have?","Adjust your mirrors and seat as you like, and fasten your belt."];
const MOCK_ROUTE = [
  "Pull out of the parking lot and turn right.",
  "At the next intersection, turn left.",
  "At the next intersection, turn right.",
  "Continue straight through the next intersection.",
  "Change lanes to the left when it is safe.",
  "Change lanes to the right when it is safe.",
  "At the stop sign ahead, turn right.",
  "Take the next left onto the one-way street.",
  "Pull over to the curb and stop, as if parking on the street.",
  "Pull back into traffic when it is safe.",
  "At the roundabout, take the second exit.",
  "At the roundabout, take the third exit.",
  "At the light, turn left.",
  "Turn right at the second street.",
  "Find a spot on this hill and park uphill. Show me your wheels and parking brake.",
  "Find a spot on this hill and park downhill.",
  "Parallel park behind that car (or between those two markers).",
  "Back up in a straight line for about three car lengths.",
  "Pull into a parking space on the right, then back out.",
  "Merge onto the highway, then take the next exit.",
  "Follow this road and keep the speed limit.",
  "Make a three-point turn here when it is safe, and go back the way we came.",
  "Return to the parking lot and park."
];
const FAULTS = [
  ["obs","No mirror or blind-spot check"],
  ["sig","Missing or late signal"],
  ["stop","Stop past the line or too far back"],
  ["speed","Too fast or too slow"],
  ["lane","Drifting or poor lane position"],
  ["turn","Wide or short turn, wrong lane after turn"],
  ["follow","Following too close"],
  ["ctrl","Jerky braking, gas or steering"],
  ["yield","Hesitated or right-of-way unsure"],
  ["park","Parking: curb touch, far from curb, many corrections"],
  ["scan","Didn't scan intersection left-right-left"]
];
const CRITICAL = [
  "Rolling stop or ran a stop sign or red light",
  "Failed to yield, another driver had to react",
  "Speeding over the limit",
  "Supervisor had to help or grab the wheel",
  "Hit the curb or an object while driving",
  "Unsafe lane change",
  "Didn't stop for a pedestrian or school bus",
  "Wrong way on a one-way street"
];

const TIPS = [
  "Commentary driving: say out loud what you see and plan to do. It trains scanning and shows your supervisor how you think.",
  "Rolling stops fail more road tests than almost anything else. Feel the car settle, count one second.",
  "Signal 100 feet before a turn. In town that's about one house lot.",
  "Wipers on, lights on. It's the law in Minnesota.",
  "On the test, make your head checks big enough for the examiner to see.",
  "Bridges freeze first. Ease off before you cross one in winter.",
  "In a roundabout, yield to the left, then keep moving.",
  "Look where you want to go, not at what you're afraid of hitting.",
  "Set navigation before you start. Permit holders can't touch a phone while driving.",
  "Practice in the area around the exam station so the roads feel familiar.",
  "Short, frequent drives beat one long drive a month.",
  "Hill parking: down and up with curb, think 'roll into the curb'.",
  "Three seconds of space. More in snow, much more on ice.",
  "Turning left, keep your wheels straight while you wait."
];

/* Lesson 0: getting started from zero, and the drive-by-drive plan for a near beginner. */
LESSONS.unshift({
  id: "start", n: 0, title: "Starting from zero", sub: "Car, supervisor, and how practice works",
  where: "At home",
  cards: [
    { h: "What your permit lets you do", img: "supervisor", b: `<p>With a Minnesota instruction permit you may drive only with a <b>licensed driver age 18 or older sitting in the front passenger seat</b>. Carry your permit every time. Everyone in the car wears a belt. No phone use at all while driving.</p>` },
    { h: "No car? Three ways to practice", b: `<ol>
<li><b>A friend or colleague's car</b> with them supervising. The owner's insurance usually covers a permit driver they allow to drive, but ask them to check their policy first.</li>
<li><b>A driving school.</b> Rochester has several that teach adults. An instructor's car has a passenger brake, which is the safest way to do your very first drives. Even 3 to 5 lessons early, plus 1 before the test, makes a big difference.</li>
<li><b>A car rental</b> is usually not possible on a permit. Many people use the driving school's car for the road test itself.</li>
</ol>
<p>A good mix for someone with no experience: start with 2 or 3 professional lessons to learn the basics safely, practice with a friend between lessons, and book one lesson right before the test that ends at the exam station.</p>` },
    { h: "How much practice?", b: `<p>Adults have no required number of hours in Minnesota. Teens must log at least 50 hours, 15 of them at night, and that is a sensible target for any new driver. The real test is skill, not hours: use the <b>Skills</b> tab to rate yourself after each drive, and book the test when everything is "Solid" or "Test-ready" and you pass two mock tests in a row.</p>` },
    { h: "How to use this app", b: `<ul>
<li><b>Plan:</b> 16 drives in order, from an empty parking lot to a full mock test. Do each one, check it off, move on. Repeat any drive that felt hard.</li>
<li><b>Learn:</b> read the lesson for the next drive the night before (5 to 10 minutes).</li>
<li><b>Practice:</b> quiz questions and road signs. Missed questions come back until you know them.</li>
<li><b>Log:</b> start the timer when you drive. It tracks hours, night hours and what you practiced.</li>
<li><b>Test:</b> the mock road test your supervisor runs from the passenger seat, scoring you like an examiner.</li>
</ul>` },
    { h: "Your first time behind the wheel", b: `<p>It's normal to feel nervous. Go to an empty parking lot with no curbs or poles nearby. Your supervisor can drive you there. For the first 20 minutes, just: start the car, put it in Drive, let it creep forward on idle with no gas, and stop. Then gentle gas. Then gentle turns. That's it. Calm repetition builds control faster than pushing.</p>` }
  ],
  drill: ["Find a supervisor (licensed, 18+) and a car you may use", "Call 1 or 2 Rochester driving schools and ask about adult lessons and road test car use", "Put your permit in your wallet", "Set your permit date in Settings", "Read lesson 1 before your first drive"]
});

const PLAN = [
  {t:"First feel of the car", where:"Empty parking lot", min:30, lessons:["start","cockpit"], goals:["Set seat, mirrors, belt","Find every control","Creep forward on idle and stop, 20 times","Gentle gas, gentle brake"]},
  {t:"Smooth control", where:"Empty parking lot", min:30, lessons:["control"], goals:["Smooth starts and stops (no jolt)","Stop at a painted line","Wide turns left and right","Figure eights"]},
  {t:"Backing and steering", where:"Empty parking lot", min:30, lessons:["control"], goals:["Back straight 3 car lengths","Hand-to-hand steering","Pull into a parking space","Back out of a space"]},
  {t:"First quiet streets", where:"Residential streets on a weekend morning", min:30, lessons:["turns"], goals:["Stay centered in the lane","Full stops at stop signs","Signal 100 ft before turns","Right turns close to the curb"]},
  {t:"Intersections", where:"Residential streets", min:40, lessons:["turns"], goals:["Four-way stops and right of way","Left turns with wheels straight","Look left-right-left","Finish turns in the correct lane"]},
  {t:"Speed and space", where:"Town streets, 30 to 40 mph", min:40, lessons:["space"], goals:["Hold the speed limit","3-second following distance","Look 12 seconds ahead","Mirror checks before braking"]},
  {t:"Traffic lights and busier streets", where:"Main town streets", min:45, lessons:["turns","space"], goals:["Stale green lights: be ready","Right on red after full stop","Flashing yellow arrow lefts","Pedestrians at crosswalks"]},
  {t:"Lane changes", where:"Multi-lane streets", min:45, lessons:["lanes"], goals:["Mirror, signal, head check, move","10 lane changes each side","Choose lanes early for turns"]},
  {t:"Roundabouts", where:"Rochester roundabouts, quiet times", min:40, lessons:["round"], goals:["Single-lane: all exits","Yield left, keep moving","Signal right to exit","Two-lane: pick the lane before entering"]},
  {t:"Parking skills", where:"Lot with cones, then a quiet street", min:45, lessons:["parking"], goals:["Parallel park 5 times","Within 12 inches of the curb","Angle and 90-degree parking"]},
  {t:"Hills and turnarounds", where:"Quiet hilly street", min:40, lessons:["parking"], goals:["Uphill with curb, downhill, uphill no curb","Parking brake every time","Three-point turn"]},
  {t:"Downtown and one-way streets", where:"Downtown Rochester, weekend", min:45, lessons:["turns","share"], goals:["One-way streets and left turns from them","Pedestrians and bikes","Buses and parked cars"]},
  {t:"Highway", where:"US 52 or US 14 at quiet times", min:45, lessons:["lanes"], goals:["Accelerate on the ramp and merge","Keep 3+ seconds","Exit and slow on the ramp","Move Over for stopped vehicles"]},
  {t:"Night drive", where:"Familiar streets after dark", min:40, lessons:["winter"], goals:["Headlights and dimming high beams","Slower speed, wider scanning","Watch for deer at the edges"]},
  {t:"Winter and weather", where:"Snowy empty lot, then quiet roads", min:40, lessons:["winter","emerg"], goals:["Feel ABS at low speed","Gentle everything","Bridges freeze first","Extra following distance"]},
  {t:"Mock road test", where:"Around the Rochester exam station", min:45, lessons:["testday"], goals:["Full mock test in the Test tab","Score under 8 minor faults, zero critical","Repeat until you pass twice in a row"]}
];

/* The path: 8 stages in order. Each step is done automatically when its condition is met.
   read = lesson read, drive = plan drive done, quiz = lesson quiz 80%+, skills = listed skills Solid+, task = checked by hand. */
const STAGES = [
  {title:"Get ready", sub:"At home, before your first drive", steps:[
    {t:"read", l:"start"}, {t:"read", l:"cockpit"}, {t:"quiz", l:"cockpit"},
    {t:"task", k:"sup", text:"Find a supervisor and a car (or book a first lesson)"}]},
  {title:"Parking lot basics", sub:"Control the car where nothing can go wrong", steps:[
    {t:"read", l:"control"}, {t:"drive", i:0}, {t:"drive", i:1}, {t:"drive", i:2}, {t:"quiz", l:"control"}, {t:"skills", s:[0,1,2,3]}]},
  {title:"Quiet streets", sub:"Stops, turns, right of way", steps:[
    {t:"read", l:"turns"}, {t:"watch", m:"left"}, {t:"drive", i:3}, {t:"drive", i:4}, {t:"quiz", l:"turns"}, {t:"scen"}, {t:"skills", s:[4,5,6,7,8]}]},
  {title:"Town traffic", sub:"Speed, space, lights, lane changes", steps:[
    {t:"read", l:"space"}, {t:"drive", i:5}, {t:"drive", i:6}, {t:"read", l:"lanes"}, {t:"watch", m:"lane"}, {t:"drive", i:7}, {t:"quiz", l:"space"}, {t:"quiz", l:"lanes"}, {t:"skills", s:[10,11,12,13]}]},
  {title:"Roundabouts and downtown", sub:"Rochester's roundabouts, one-way streets, people", steps:[
    {t:"read", l:"round"}, {t:"watch", m:"round"}, {t:"drive", i:8}, {t:"read", l:"share"}, {t:"drive", i:11}, {t:"quiz", l:"round"}, {t:"quiz", l:"share"}, {t:"skills", s:[9,18,19]}]},
  {title:"Parking skills", sub:"Parallel, hill, angle, three-point turn", steps:[
    {t:"read", l:"parking"}, {t:"watch", m:"pp"}, {t:"drive", i:9}, {t:"watch", m:"3pt"}, {t:"drive", i:10}, {t:"quiz", l:"parking"}, {t:"skills", s:[15,16,17]}]},
  {title:"Highway, night and winter", sub:"Faster roads and Minnesota conditions", steps:[
    {t:"drive", i:12}, {t:"read", l:"winter"}, {t:"drive", i:13}, {t:"drive", i:14}, {t:"read", l:"emerg"}, {t:"quiz", l:"winter"}, {t:"quiz", l:"emerg"}, {t:"skills", s:[14,20,21]}]},
  {title:"Test ready", sub:"Mock tests, then book and pass", steps:[
    {t:"read", l:"testday"}, {t:"signs"}, {t:"hazard"}, {t:"vcheck"}, {t:"drive", i:15}, {t:"mock"}, {t:"skills", s:"all"}, {t:"task", k:"book", text:"Book your road test at drive.mn.gov"}]}
];

/* ---------- Gears (added Dec 15) ---------- */
(function(){
  const gears = {
    id: "gears", n: 1, title: "Gears and the shifter", sub: "P R N D, low gears, and shifting safely",
    where: "Parked car, then an empty parking lot",
    cards: [
      { h: "What the gears do", img: "gearletters", b: `<p>Almost every car you'll learn in, and test in, is an <b>automatic</b>. The car changes its own internal gears; you only choose the mode with the gear selector:</p>
<ul>
<li><b>P · Park</b>: locks the wheels so the car can't roll. Use it only when fully stopped. The engine starts in P.</li>
<li><b>R · Reverse</b>: backs up. Shift into it only from a full stop. White backup lights come on behind you.</li>
<li><b>N · Neutral</b>: the engine is disconnected from the wheels, so the car can roll freely. Rarely used while driving.</li>
<li><b>D · Drive</b>: normal forward driving. The car shifts up and down by itself.</li>
<li><b>L, 1, 2</b> or <b>S / M with + and −</b>: low gears. More pulling power and more engine braking, less speed.</li>
<li><b>B</b> (hybrids and electric cars): stronger "regenerative" braking when you lift off the gas, useful going downhill.</li>
</ul>` },
      { h: "Four kinds of shifters", img: "shifters", b: `<p>Cars put the gear selector in different places. Learn the one in the car you'll practice and test in:</p>
<ul>
<li><b>Console lever</b> between the seats. Often you press a button on the lever to move it.</li>
<li><b>Column lever</b> on the steering column (common in older cars, trucks, and some Mercedes and Teslas). Pull toward you, then up or down.</li>
<li><b>Rotary dial</b> (some Ford, Chrysler, Jaguar). Turn to the letter.</li>
<li><b>Push buttons</b> (some Honda, Lincoln, Hyundai). Press P, R, N or D.</li>
</ul>
<p>Whatever the type, <b>always check the gear shown on the dashboard</b> before you press the gas. Pressing gas in R when you meant D is a classic new-driver crash.</p>` },
      { h: "The five shifting rules", b: `<ol>
<li><b>Foot on the brake</b> whenever you shift. Most cars won't leave P without it (the "brake-shift interlock").</li>
<li><b>Full stop</b> before switching between D and R, or into P. Shifting while rolling can damage the transmission.</li>
<li><b>Look, then confirm</b>: glance at the dashboard letter, not just the lever.</li>
<li><b>Expect creep</b>: in D or R the car moves slowly on its own, without gas. Hold the brake at stops. Use creep for parking.</li>
<li><b>Parking brake with P</b>: on any slope, set the parking brake <b>before</b> shifting to P so the car's weight rests on the brake, not on the small lock inside the transmission.</li>
</ol>` },
      { h: "Start-up and shut-down routine", img: "gearroutine", b: `<p><b>Starting:</b></p><ol><li>Seat, mirrors, belt.</li><li>Foot firmly on the brake.</li><li>Start the engine (key, or brake + START button).</li><li>Shift to D or R. Check the dashboard letter.</li><li>Release the parking brake.</li><li>Check mirrors and blind spot, signal if pulling out, then ease off the brake.</li></ol>
<p><b>Shutting down:</b></p><ol><li>Stop completely, foot on the brake.</li><li>Set the parking brake.</li><li>Shift to P.</li><li>Engine off. Lights off.</li></ol>
<p>The examiner watches this at the start and end of your road test, and at hill parking.</p>` },
      { h: "When to use low gears", b: `<ul>
<li><b>Long, steep downhill</b>: shift to L, 2, or use − in manual mode (or B in a hybrid). The engine holds the car back so your brakes don't overheat. Rochester has few such hills, but the bluffs along the Mississippi and in southeast Minnesota do.</li>
<li><b>Deep snow or ice, starting from a stop</b>: some cars have a snow mode or let you start in 2nd to reduce wheel spin. Gentle gas matters more than the gear.</li>
<li><b>Towing or a heavy load uphill</b>: low gear gives more pull.</li>
<li>Don't shift into a low gear at high speed: the engine revs very high. Slow down first.</li>
<li>For everyday driving and your road test, <b>D is all you need</b>.</li>
</ul>` },
      { h: "Neutral: when and when not", b: `<ul>
<li><b>Use N</b> if the gas pedal sticks: shift to Neutral, brake, steer off the road, then turn off the engine. Practice finding N without looking.</li>
<li><b>Use N</b> in an automatic car wash, or when the car is being pushed or towed (check the owner's manual).</li>
<li><b>Don't coast in N</b> downhill to "save gas". You lose engine braking and some control, and modern cars use almost no fuel coasting in D anyway.</li>
<li>Don't sit at a red light in N with your foot off the brake: the car can roll.</li>
</ul>` },
      { h: "Manual cars (stick shift)", b: `<p>A manual car has a third pedal, the <b>clutch</b>, on the left, and a lever with numbered gears (1 to 5 or 6, plus R). You press the clutch with your left foot each time you change gear. Few US cars are manual now. You can learn and take the road test in an automatic; your Minnesota license is not limited to automatics, but learn manual separately before driving one.</p>` },
      { h: "Problems with the shifter", b: `<ul>
<li><b>Won't come out of P:</b> press the brake harder; make sure the car is on. With a dead battery, many cars have a small <b>shift lock release</b> slot near the lever (see the owner's manual).</li>
<li><b>Key won't come out / car won't turn off:</b> it's probably not fully in P.</li>
<li><b>Warning light or the car won't shift:</b> stop safely and call for help. Don't force it.</li>
</ul>` }
    ],
    drill: ["Find P, R, N, D and any low gear without looking at the lever", "Start the car with the full routine, 3 times", "Shut down: stop, parking brake, P, engine off, 3 times", "In an empty lot: feel the car creep in D and in R with no gas", "Shift D to R only after a full stop, 5 times, checking the dashboard letter", "Find Neutral fast (stuck gas pedal drill) with the car stopped"]
  };
  const at = LESSONS.findIndex(l => l.id === "cockpit") + 1;
  LESSONS.splice(at, 0, gears);
  LESSONS.forEach((l, i) => l.n = i);

  QUIZ.push(
    ["gears","When may you shift from Drive into Reverse?",["While rolling slowly forward","Only after the car has fully stopped","Any time below 10 mph","Only with the engine off"],1,"Always stop completely before switching between D and R."],
    ["gears","Most automatic cars won't shift out of Park unless you:",["Press the gas","Press the brake","Turn on the headlights","Release the parking brake"],1,"The brake-shift interlock needs your foot on the brake."],
    ["gears","Parking on a hill, what's the best order?",["Shift to P, then set the parking brake","Set the parking brake, then shift to P","Only shift to P","Only set the parking brake"],1,"Setting the brake first lets it hold the car's weight instead of the small lock inside the transmission."],
    ["gears","Your gas pedal sticks. Which gear do you shift into?",["Park","Reverse","Neutral","Low"],2,"Neutral cuts engine power to the wheels while you brake and steer off the road."],
    ["gears","On a long, steep downhill, a low gear (L, 2, or B) helps because it:",["Saves fuel","Lets the engine slow the car so the brakes don't overheat","Makes the car go faster","Is required by law"],1,"Engine braking (or regenerative braking in B) takes load off the brakes."],
    ["gears","In Drive, with your foot off both pedals, an automatic car usually:",["Stays still","Creeps forward slowly","Shuts off","Rolls backward"],1,"That's creep. Hold the brake at stops; use creep for parking."],
    ["gears","Before pressing the gas after shifting, you should:",["Check the gear shown on the dashboard","Honk","Turn on the hazards","Look only at the lever"],0,"Confirm the letter on the dashboard so you don't go backward by mistake."],
    ["gears","Coasting downhill in Neutral is:",["A good way to save fuel","A bad idea: you lose engine braking and some control","Required on hills","Only OK in winter"],1,"Stay in gear. Modern cars use almost no fuel coasting in D."],
    ["gears","Shutting down, what comes right after stopping with your foot on the brake?",["Turn off the engine","Set the parking brake, then shift to P","Shift to N","Open the door"],1,"Stop, parking brake, P, engine off."]
  );

  /* gear trainer: situation -> gear (P R N D L) */
  var GEAR_DRILL_TMP = [
    ["You're parked and about to start the engine.","P","The engine starts in Park (or Neutral), with your foot on the brake."],
    ["You're stopped in a parking space, nose in, and want to back out.","R","Brake held, shift to R, check the dashboard letter, look behind, then ease off the brake."],
    ["You've backed out of the space, stopped, and now want to drive forward.","D","Full stop first, then shift from R to D."],
    ["You're stopped at a red light and will go when it turns green.","D","Stay in D with your foot on the brake. No need to shift to N or P."],
    ["You're going down a long, steep bluff road and the brakes feel hot.","L","A low gear (L, 2, or − in manual mode; B in a hybrid) lets the engine hold the car back."],
    ["Your gas pedal is stuck and the car keeps speeding up.","N","Neutral cuts power. Brake, steer off the road, then turn off the engine."],
    ["You've finished parallel parking and are about to turn off the car.","P","Parking brake, then P, then engine off."],
    ["You're in an automatic car wash and the sign says to let the car roll.","N","Car washes usually ask for Neutral, foot off the brake, engine on."],
    ["You're on the highway at 65 mph.","D","D for all normal driving. Never shift to R or P while moving."],
    ["You've pulled into your garage and stopped.","P","Stop, parking brake, P, engine off."],
    ["You need to back up straight for three car lengths during the road test.","R","Shift to R from a full stop, turn and look back, go slowly."],
    ["You're creeping forward into a parking space without touching the gas.","D","Creep in D, covering the brake. Stop, then P."]
  ];
  window.GEAR_DRILL = GEAR_DRILL_TMP;
})();

STAGES[0].steps.splice(STAGES[0].steps.findIndex(s => s.t === "quiz" && s.l === "cockpit") + 1, 0, {t:"read", l:"gears"}, {t:"gears"}, {t:"quiz", l:"gears"});
SKILLS.push(["gears", "Shifting gears safely"]);
STAGES[1].steps.find(s => s.t === "skills").s.push(SKILLS.length - 1);

/* ---------- Gaps round (Dec 15): car care, police stops + insurance + after you pass, nerves, supervisor guide ---------- */
(function(){
  const care = {
    id: "care", title: "Car care and warning lights", sub: "Dashboard lights, walk-around, tires, getting gas",
    where: "Parked car and a gas station",
    cards: [
      { h: "Dashboard warning lights", img: "warnlights", b: `<p>Lights on the dashboard use traffic-light colors:</p>
<ul><li><b>Red: stop soon.</b> Pull over safely and turn off the engine for brake, oil pressure, engine temperature and charging (battery) warnings. Don't keep driving.</li>
<li><b>Yellow or orange: check soon.</b> Check engine, tire pressure, ABS, traction control. A <b>flashing</b> check-engine light is serious: slow down and get it checked right away.</li>
<li><b>Green or blue: information.</b> Turn signals, headlights, high beams (blue), cruise control.</li></ul>
<p>All lights flash on for a second when you start the car. That's a bulb test, and normal.</p>` },
      { h: "Walk-around before you drive", b: `<p>Thirty seconds, every time, and always before your road test:</p>
<ul class="chk"><li>Tires look evenly inflated, nothing flat</li><li>Nothing under or behind the car (kids, bikes, pets)</li><li>Windows, mirrors and lights clear of snow, ice and dirt</li><li>No fresh puddles of fluid under the engine</li><li>Inside: enough fuel, no warning lights after start-up</li></ul>` },
      { h: "Tires", b: `<ul>
<li>The right pressure is on a sticker inside the <b>driver's door frame</b>, not the number on the tire.</li>
<li>Check monthly, when the tires are cold. Gas stations have air pumps.</li>
<li>Cold weather lowers pressure about 1 psi for every 10°F drop, so the tire light often comes on during the first Minnesota cold snap.</li>
<li><b>Penny test</b> for tread: put a penny upside down in the groove. If you can see all of Lincoln's head, the tires are worn out.</li>
<li>Winter tires grip far better on snow and ice. Many Minnesotans use them.</li>
</ul>` },
      { h: "Getting gas", img: "fuelgauge", b: `<ol>
<li>The small arrow next to the fuel pump icon on the gauge shows which side the fuel door is on.</li>
<li>Pull up with that side next to the pump. Park, <b>engine off</b>. No smoking.</li>
<li>Pay at the pump with a card, or inside.</li>
<li>Choose <b>regular (87)</b> unless the car's manual says otherwise. Blends with ethanol (E10, E15) are normal in Minnesota. Never use <b>diesel</b> in a gas car; its nozzle is often green and larger.</li>
<li>Fill until the nozzle clicks off. Don't keep topping off.</li>
<li>Replace the cap until it clicks, close the fuel door.</li>
</ol>
<p>In winter, keep the tank at least half full.</p>` },
      { h: "Minnesota winter car care", b: `<ul>
<li>Use <b>winter washer fluid</b> rated to −20°F or colder. Summer fluid freezes on the glass.</li>
<li>Batteries weaken in the cold. If the engine cranks slowly, get the battery tested.</li>
<li>Many Minnesota cars have an <b>engine block heater</b> with a cord in the front grille. Plugging it in on very cold nights helps the car start.</li>
<li>Keep a scraper and brush in the car from October to April.</li>
</ul>` }
    ],
    drill: ["Find the tire pressure sticker in the door frame", "Name each light that flashes on at start-up", "Do a 30-second walk-around before every drive", "Fill up gas once with your supervisor watching", "Find the fuel door side from the gauge arrow"]
  };
  const after = {
    id: "after", title: "Police stops, insurance and after you pass", sub: "What to do if you're pulled over, and your first months",
    where: "Study at home",
    cards: [
      { h: "If police signal you to pull over", img: "pullover", b: `<ol>
<li>Turn on your right signal, slow down, and pull to the right side of the road where it's safe. Stop fully.</li>
<li>Put the car in Park, set the parking brake, turn off the engine and the radio. Lower your window.</li>
<li>At night, turn on the inside light.</li>
<li><b>Stay in the car</b> with your hands on the steering wheel. Passengers keep hands visible too.</li>
<li>Before reaching for anything, tell the officer what you are reaching for and where it is ("My permit is in my wallet in my back pocket").</li>
<li>Show your <b>permit or license</b>, the car's <b>proof of insurance</b> and registration if asked. If you have a firearm with a permit, tell the officer right away.</li>
<li>Stay calm and polite. If you disagree with a ticket, the place to argue is court, not the roadside.</li>
</ol>` },
      { h: "Insurance in Minnesota", b: `<p>Every car on Minnesota roads must be insured. Minnesota is a <b>no-fault</b> state: your own policy pays your medical costs after a crash, whoever caused it. Required minimums (as of 2026):</p>
<ul><li>Personal injury protection (PIP): $40,000 ($20,000 medical, $20,000 other losses)</li><li>Liability: $30,000 per person and $60,000 per crash for injuries; $10,000 for property damage</li><li>Uninsured and underinsured motorist: $25,000 per person, $50,000 per crash</li></ul>
<p>Most experts recommend much more than the minimum. As a permit driver you're usually covered by the car owner's policy, but the owner should confirm. Proof of insurance on your phone is accepted in Minnesota.</p>` },
      { h: "After you pass", b: `<ul>
<li>You leave the exam station with a <b>paper temporary license</b>. The card comes by mail.</li>
<li>Before driving alone: get your <b>own insurance</b> or be added to the policy of the car you'll drive.</li>
<li>A standard license is enough to drive. A REAL ID or Enhanced license matters only for flying or crossing borders; you can choose that later.</li>
<li>If you buy a car, you'll need to transfer the title and registration at a Minnesota deputy registrar office, and insure it before you drive it home.</li>
</ul>` },
      { h: "Your first months alone", b: `<ul>
<li>Crash risk is highest in the first months of driving alone. Keep doing what you practiced: full stops, head checks, 3-second space.</li>
<li>Drive new routes for the first time with a passenger who knows them, or in daylight first.</li>
<li>Your first real snowstorm: if you can, wait it out, or drive it first with an experienced driver.</li>
<li>Phone in the glovebox or on silent in a mount. Set navigation before you start.</li>
<li>Keep logging drives here if you like: the skills you rate don't stop mattering after the test.</li>
</ul>` }
    ],
    drill: ["Know where the car's insurance card and registration are", "Say the pull-over steps out loud once", "Ask the car owner to confirm you're covered as a permit driver", "Save the DVS phone number: 651-284-1234"]
  };
  const nerves = { h: "Nervous? That's normal", b: `<ul>
<li>Almost every new adult driver is nervous. Nerves shrink with <b>short, frequent drives</b>, not long rare ones.</li>
<li>Start in places that feel boring: empty lots, quiet streets, Sunday mornings. Move on only when that feels easy.</li>
<li>Before you start: one slow breath in for 4 counts, out for 6. Shoulders down, light grip on the wheel.</li>
<li>Say out loud what you see and plan ("Stop sign ahead, slowing, checking left"). Talking keeps your mind on the task.</li>
<li>If you feel overwhelmed, it's always OK to pull over safely and switch drivers. That's good judgment, not failure.</li>
</ul>` };
  LESSONS.find(l => l.id === "start").cards.splice(3, 0, nerves);
  LESSONS.splice(LESSONS.findIndex(l => l.id === "emerg") + 1, 0, care);
  LESSONS.splice(LESSONS.findIndex(l => l.id === "testday") + 1, 0, after);
  LESSONS.forEach((l, i) => l.n = i);

  QUIZ.push(
    ["care","A RED warning light comes on while driving (for example oil pressure or engine temperature). You should:",["Ignore it until your next oil change","Pull over safely and turn off the engine","Speed up to get home","Turn the radio off"],1,"Red means stop soon. Driving on can destroy the engine or brakes."],
    ["care","The check-engine light is FLASHING. This means:",["Nothing serious","A serious problem: slow down and get it checked right away","Your gas cap is loose","Time for a car wash"],1,"Solid = check soon. Flashing = serious, often a misfire that can damage the car."],
    ["care","Where do you find the correct tire pressure for your car?",["On the tire sidewall","On a sticker inside the driver's door frame","On the gas cap","On the windshield"],1,"The number on the tire is the maximum, not the right pressure."],
    ["care","How do you know which side the fuel door is on?",["Open both doors","The small arrow next to the fuel icon on the gauge","It's always on the left","It's always on the right"],1,"The arrow points to the fuel door side."],
    ["care","Washer fluid in a Minnesota winter should be:",["Plain water","Winter fluid rated to −20°F or colder","Any summer fluid","Not used"],1,"Water and summer fluid freeze on the glass."],
    ["care","Penny test: you can see all of Lincoln's head in the tire groove. This means:",["Tires are new","Tread is worn out: replace the tires","Pressure is too high","Nothing"],1,"Worn tread can't clear water or grip snow."],
    ["after","Police signal you to pull over. What should you do?",["Get out and walk to the police car","Pull over safely to the right, stop, stay inside with hands on the wheel","Keep driving to a parking lot miles away","Search the glovebox right away"],1,"Stay in the car, hands visible, and tell the officer before reaching for anything."],
    ["after","Minnesota is a no-fault insurance state. This means:",["No one is ever at fault","Your own policy pays your medical costs after a crash, whoever caused it","Insurance is optional","Only the other driver's insurance pays"],1,"Personal injury protection (PIP) on your own policy pays first."],
    ["after","Is car insurance required in Minnesota?",["No, only recommended","Yes, every vehicle on the road must be insured","Only for new drivers","Only on highways"],1,"Driving an uninsured car is illegal."],
    ["after","After you pass the road test you leave with:",["Nothing until the card arrives","A paper temporary license; the card comes by mail","Only a receipt","Your permit stamped"],1,"Carry the temporary license until the card arrives."]
  );
  STAGES[6].steps.push({t:"read", l:"care"}, {t:"quiz", l:"care"});
  STAGES[7].steps.splice(1, 0, {t:"read", l:"after"});
  STAGES[0].steps.splice(STAGES[0].steps.findIndex(s => s.t === "task" && s.k === "sup") + 1, 0, {t:"guide"});
  MOCK_ROUTE.splice(MOCK_ROUTE.length - 1, 0, "When it is safe, pull over to the right and stop as if for a police car. Then continue.", "Take the next right, then the next left.");
})();

const SUP_GUIDE = [
  ["Before the drive", ["Carry your license; the learner carries the permit. Make sure the car's insurance covers a permit driver.", "Plan the route and the goal first (the app's plan drive). Pick quiet times for new skills.", "You must be alert and sober, and off your phone. You are the learner's second pair of eyes.", "Know where the parking brake and hazard button are, and how to switch off the engine."]],
  ["Giving directions", ["Give directions early and in the same order every time: where, then what. \"At the next stop sign, turn right.\"", "Keep it short while the car is moving. Explain after you stop.", "Save a sharp \"STOP\" for real danger only, so it works when you need it.", "Ask for commentary: have the learner say what they see and plan."]],
  ["Staying calm", ["Your calm becomes their calm. Speak slowly, no sudden gasps or grabbing.", "If something goes wrong, help them stop safely first, talk later.", "Praise specific things: \"Great full stop, good head check.\""]],
  ["After the drive (2 minutes)", ["One thing that went well, one thing to work on.", "Rate the practiced skills together in the app, and log the drive.", "For mock tests, score honestly. A soft examiner now means a real fail later."]]
];
