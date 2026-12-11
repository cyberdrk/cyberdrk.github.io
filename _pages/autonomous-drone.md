---
layout: v7project
title: Autonomous Quadcopter
permalink: /projects/autonomous-drone/
description: My B.Tech capstone at VJTI. Five of us built a drone from parts. It flies GPS missions on its own outdoors, and maps rooms with a spinning laser for flight where GPS does not work.
nav: false
---

<div class="dr-facts">
  <div><b>2018-19</b><span>Final-year project, VJTI Mumbai</span></div>
  <div><b>5</b><span>Students on the team</span></div>
  <div><b>~INR 60K</b><span>Cost of the build</span></div>
  <div><b>~75%</b><span>Below the cost of a DJI Matrice 100 developer kit</span></div>
  <div><b>Highest</b><span>Grade for the capstone</span></div>
</div>

<figure class="dr-photo dr-hero"><img src="/assets/img/drone/drone-field.jpg" alt="Our quadcopter on a dirt ground, propellers spinning, with white propeller guards, a GPS on a mast and the round LIDAR scanner on top." width="1024" height="889"><figcaption>The final build on the VJTI ground, with the LIDAR on top and propeller guards on.</figcaption></figure>

## The Problem

Mines, caves, flooded streets and collapsed buildings are dangerous places to send people. Wheeled robots get stuck on rubble, mud and steep slopes. A drone flies over all of them.

Every drone in the 2018 news stories we collected had one thing in common: a pilot. A pilot needs long training, and can only fly the drone while they can see it. That limit is called line of sight. Once a hill or a wall is in the way, the pilot loses control.

<figure class="dr-fig" data-anim="sight">
  <svg class="dr-svg" viewBox="0 0 640 230" role="img" aria-labelledby="sight-t">
    <title id="sight-t">A pilot on the left watches a drone fly to the right. The line of sight breaks once a hill comes between them.</title>
    <rect class="paper" x="0" y="0" width="640" height="230" rx="12"/>
    <path class="ground" d="M0 200 H640 V230 H0 Z"/>
    <path class="hill" d="M210 200 C260 120 300 86 330 86 C360 86 400 120 450 200 Z"/>
    <g class="ink" transform="translate(58 158)">
      <circle cx="0" cy="-10" r="7"/>
      <path d="M0 -3 V22 M0 22 L-8 40 M0 22 L8 40 M0 6 L12 0 M0 6 L-10 14" fill="none" stroke-width="3" stroke-linecap="round"/>
      <rect x="10" y="-6" width="12" height="9" rx="2"/>
    </g>
    <line id="sight-line" class="sight" x1="72" y1="152" x2="120" y2="64"/>
    <g id="sight-drone" class="drone" transform="translate(120 64)">
      <path d="M-16 -6 L16 6 M-16 6 L16 -6"/>
      <rect x="-6" y="-4" width="12" height="8" rx="2"/>
      <ellipse class="prop" cx="-16" cy="-6" rx="9" ry="2.5"/><ellipse class="prop" cx="16" cy="-6" rx="9" ry="2.5"/>
      <ellipse class="prop" cx="-16" cy="6" rx="9" ry="2.5"/><ellipse class="prop" cx="16" cy="6" rx="9" ry="2.5"/>
    </g>
    <text class="lbl" x="26" y="222">Pilot</text>
    <text id="sight-status" class="status ok" x="620" y="30" text-anchor="end">In sight: the pilot can fly it</text>
  </svg>
  <figcaption>The pilot keeps control only while they can see the drone. <button type="button" class="dr-replay">Replay</button></figcaption>
</figure>

We asked one question: can a drone fly to a place on its own, with no pilot and no line of sight? We split the answer into two goals.

<div class="dr-two">
  <div><b>Outdoors</b><span>Fly a route of GPS points on its own, and come home when the job ends or something goes wrong.</span></div>
  <div><b>Indoors</b><span>Work out where it is and map its surroundings where GPS does not work, such as inside a building or a mine.</span></div>
</div>

## System at a Glance

The drone has a brain, senses, muscles and a link to the ground. Dots show which way data flows.

<figure class="dr-fig" data-anim="glance">
  <svg class="dr-svg" viewBox="0 0 680 360" role="img" aria-labelledby="glance-t">
    <title id="glance-t">System diagram. A laptop and a radio transmitter on the ground link to the Pixhawk flight controller. The GPS and compass feed the Pixhawk. The LIDAR feeds the Raspberry Pi, which talks to the Pixhawk. The Pixhawk drives four speed controllers and motors.</title>
    <rect class="paper" x="0" y="0" width="680" height="360" rx="12"/>
    <path id="gl-l0" class="arrow" d="M170 80 C230 80 240 150 270 165"/>
    <path id="gl-l1" class="arrow" d="M170 280 C230 280 240 210 270 195"/>
    <path id="gl-l2" class="arrow" d="M340 92 V138"/>
    <path id="gl-l3" class="arrow" d="M580 92 V128"/>
    <path id="gl-l4" class="arrow" d="M500 165 H414"/>
    <path id="gl-l5" class="arrow" d="M342 222 V262"/>
    <g class="node"><rect x="20" y="46" width="150" height="68" rx="10"/><text x="95" y="76" text-anchor="middle">Laptop</text><text class="sm" x="95" y="96" text-anchor="middle">Mission Planner</text></g>
    <g class="node"><rect x="20" y="246" width="150" height="68" rx="10"/><text x="95" y="276" text-anchor="middle">Radio transmitter</text><text class="sm" x="95" y="296" text-anchor="middle">Manual backup</text></g>
    <g class="node"><rect x="270" y="24" width="140" height="68" rx="10"/><text x="340" y="54" text-anchor="middle">GPS and compass</text><text class="sm" x="340" y="74" text-anchor="middle">Senses: outdoors</text></g>
    <g class="node"><rect x="510" y="24" width="140" height="68" rx="10"/><text x="580" y="54" text-anchor="middle">LIDAR</text><text class="sm" x="580" y="74" text-anchor="middle">Senses: indoors</text></g>
    <g class="node on"><rect x="270" y="138" width="144" height="84" rx="10"/><text x="342" y="172" text-anchor="middle">Pixhawk</text><text class="sm" x="342" y="192" text-anchor="middle">Brain: flies the drone</text></g>
    <g class="node"><rect x="500" y="128" width="160" height="74" rx="10"/><text x="580" y="160" text-anchor="middle">Raspberry Pi</text><text class="sm" x="580" y="180" text-anchor="middle">Brain: heavy computing</text></g>
    <g class="node"><rect x="250" y="262" width="184" height="68" rx="10"/><text x="342" y="292" text-anchor="middle">4 speed controllers</text><text class="sm" x="342" y="312" text-anchor="middle">Muscles: 4 motors</text></g>
    <text class="lbl" x="24" y="134">Telemetry, 433 MHz</text>
    <text class="lbl" x="24" y="236">Radio, 2.4 GHz</text>
    <text class="lbl" x="424" y="156">MAVLink</text>
    <g id="gl-dots"></g>
  </svg>
  <figcaption>The Pixhawk flies the drone. The Raspberry Pi does the work that needs more computing power. <button type="button" class="dr-replay">Replay</button></figcaption>
</figure>

## What We Built

We bought each part and built the drone ourselves. The first photo is from 2018, with a note on each part for our review panel.

<div class="dr-gallery">
  <figure class="dr-photo wide"><img src="/assets/img/drone/drone-labelled.jpg" alt="Our quadcopter in the lab in 2018, with a handwritten note on each part: GPS, Pixhawk flight controller, radio receiver, frame, battery, ESC, motor and propeller." loading="lazy" width="1003" height="552"><figcaption>The 2018 build, with each part labelled. The final report lists 1000 kV motors, and the final build adds a LIDAR.</figcaption></figure>
  <figure class="dr-photo"><img src="/assets/img/drone/drone-field-2.jpg" alt="Our quadcopter standing on the ground with propeller guards, a GPS mast and an enclosure for the electronics." loading="lazy" width="900" height="900"><figcaption>The final build, ready to fly.</figcaption></figure>
  <figure class="dr-photo"><img src="/assets/img/drone/drone-top.jpg" alt="Our quadcopter seen from above, next to its FlySky radio transmitter." loading="lazy" width="1200" height="675"><figcaption>From above, with the radio transmitter.</figcaption></figure>
</div>

## Parts

Pick a part to see what it does and why we chose it.

<div class="dr-parts" data-anim="parts">
  <div class="dr-parts-pic">
    <svg class="dr-svg" viewBox="0 0 420 420" role="img" aria-label="Top view of the quadcopter. The selected part is highlighted.">
      <rect class="paper" x="0" y="0" width="420" height="420" rx="12"/>
      <g data-part="frame" class="pt">
        <path class="arm" d="M110 110 L310 310 M310 110 L110 310"/>
        <rect class="plate" x="155" y="155" width="110" height="110" rx="16"/>
      </g>
      <g data-part="gear" class="pt">
        <path class="gear" d="M150 270 Q130 300 120 330 M270 270 Q290 300 300 330 M150 150 Q130 120 120 90 M270 150 Q290 120 300 90"/>
      </g>
      <g data-part="motors" class="pt">
        <circle class="motor" cx="110" cy="110" r="16"/><circle class="motor" cx="310" cy="110" r="16"/>
        <circle class="motor" cx="110" cy="310" r="16"/><circle class="motor" cx="310" cy="310" r="16"/>
      </g>
      <g data-part="props" class="pt">
        <ellipse class="propd" cx="110" cy="110" rx="62" ry="10" transform="rotate(-30 110 110)"/>
        <ellipse class="propd" cx="310" cy="110" rx="62" ry="10" transform="rotate(30 310 110)"/>
        <ellipse class="propd" cx="110" cy="310" rx="62" ry="10" transform="rotate(30 110 310)"/>
        <ellipse class="propd" cx="310" cy="310" rx="62" ry="10" transform="rotate(-30 310 310)"/>
      </g>
      <g data-part="esc" class="pt">
        <rect class="box" x="140" y="133" width="22" height="12" rx="3" transform="rotate(45 151 139)"/>
        <rect class="box" x="258" y="133" width="22" height="12" rx="3" transform="rotate(-45 269 139)"/>
        <rect class="box" x="140" y="275" width="22" height="12" rx="3" transform="rotate(-45 151 281)"/>
        <rect class="box" x="258" y="275" width="22" height="12" rx="3" transform="rotate(45 269 281)"/>
      </g>
      <g data-part="battery" class="pt"><rect class="box" x="176" y="238" width="68" height="20" rx="4"/></g>
      <g data-part="power" class="pt"><rect class="box" x="162" y="214" width="22" height="16" rx="3"/></g>
      <g data-part="fc" class="pt"><rect class="box dark" x="188" y="196" width="44" height="36" rx="5"/></g>
      <g data-part="gps" class="pt"><path class="mast" d="M245 200 L280 150"/><circle class="box" cx="286" cy="142" r="13"/></g>
      <g data-part="rc" class="pt"><rect class="box" x="236" y="214" width="16" height="20" rx="3"/><path class="mast" d="M240 234 L232 252 M248 234 L256 252"/></g>
      <g data-part="telemetry" class="pt"><rect class="box" x="164" y="190" width="16" height="20" rx="3"/><path class="mast" d="M172 190 L160 168"/></g>
      <g data-part="pi" class="pt"><rect class="box green" x="186" y="166" width="48" height="24" rx="3"/></g>
      <g data-part="lidar" class="pt"><path class="mast" d="M210 155 V166"/><circle class="lidar" cx="210" cy="135" r="20"/><circle class="lens" cx="210" cy="135" r="6"/></g>
    </svg>
  </div>
  <div class="dr-parts-side">
    <div class="dr-chips" role="group" aria-label="Parts"></div>
    <div class="dr-part-card" aria-live="polite">
      <h3 id="dr-part-name">Flight controller</h3>
      <p class="dr-part-spec" id="dr-part-spec"></p>
      <p id="dr-part-what"></p>
      <p class="dr-part-why" id="dr-part-why"></p>
    </div>
  </div>
</div>

Our wiring diagram shows how the parts connect. The battery feeds a power module and a power distribution board. Four speed controllers then drive the four motors. Two of the propellers spin clockwise and two spin anticlockwise, so the drone does not spin on the spot.

<figure class="dr-photo dr-diagram dr-solo"><img src="/assets/img/drone/wiring-diagram.png" alt="Our hardware wiring diagram: LiPo battery, XT60 connectors, power module, power distribution board, four ESCs and motors, Pixhawk flight controller, telemetry radio, RC receiver, GPS, buzzer, safety switch, and the ground station laptop and RC transmitter." loading="lazy" width="838" height="1113"><figcaption>Our hardware wiring diagram.</figcaption></figure>

## From Parts to First Flight

A drone that is wired correctly still cannot fly safely until its sensors are calibrated. These are the 8 steps we followed, in order.

<div class="dr-build" data-anim="build">
  <ol class="dr-track" aria-label="Build steps"></ol>
  <div class="dr-build-card" aria-live="polite">
    <p class="dr-build-n" id="dr-build-n">Step 1 of 8</p>
    <h3 id="dr-build-t">Assemble</h3>
    <p id="dr-build-d"></p>
    <p class="dr-part-why" id="dr-build-w"></p>
  </div>
</div>

### First Flights

Every flight on this page is on a safety tether: a line held from the ground so the drone cannot fly away while we test it.

<div class="dr-clips">
  <figure class="dr-clip tall"><video src="/assets/video/drone/first-lift.mp4" poster="/assets/video/drone/first-lift.jpg" width="360" height="654" muted loop playsinline preload="none" aria-label="The drone lifts off a basketball court on a tether held by a teammate."></video><figcaption>10 February 2019. The first tethered lift, on the basketball court.</figcaption></figure>
  <figure class="dr-clip"><video src="/assets/video/drone/hover-guards.mp4" poster="/assets/video/drone/hover-guards.jpg" width="720" height="406" muted loop playsinline preload="none" aria-label="The drone hovers low over a court with white propeller guards, on a tether."></video><figcaption>28 March 2019. A steady low hover with the propeller guards on.</figcaption></figure>
  <figure class="dr-clip tall"><video src="/assets/video/drone/tether-climb.mp4" poster="/assets/video/drone/tether-climb.jpg" width="540" height="960" muted loop playsinline preload="none" aria-label="The drone takes off from a dirt ground, raising dust, and climbs to a few metres on two tether lines."></video><figcaption>30 March 2019. Take-off and climb on the VJTI ground.</figcaption></figure>
</div>

## Outdoor Navigation

A GPS waypoint is a point on the map given as latitude and longitude. We plan a route of waypoints on a laptop in Mission Planner, a free, open-source ground station program. The laptop sends the route to the drone over telemetry, a radio link that also streams live flight data back.

<div class="dr-flow" data-anim="map">
  <figure class="dr-fig">
    <svg class="dr-svg" viewBox="0 0 640 380" role="img" aria-labelledby="map-t">
      <title id="map-t">A drone takes off from home, flies to five waypoints in order, then returns home.</title>
      <rect class="paper" x="0" y="0" width="640" height="380" rx="12"/>
      <path class="water" d="M0 300 C120 270 200 330 320 300 C430 272 520 330 640 300 V380 H0 Z"/>
      <rect class="park" x="400" y="40" width="170" height="100" rx="14"/>
      <path class="road" d="M0 90 H640 M0 210 H640 M120 0 V380 M300 0 V380 M480 0 V380"/>
      <path id="map-route" class="route" d="M80 250 L190 150 L340 70 L520 110 L560 230 L380 250 L80 250"/>
      <path id="map-trail" class="trail" d="M80 250 L190 150 L340 70 L520 110 L560 230 L380 250 L80 250"/>
      <g id="map-home"><circle class="home" cx="80" cy="250" r="15"/><text class="pinlbl" x="80" y="255" text-anchor="middle">H</text></g>
      <g class="wp"><circle cx="190" cy="150" r="13"/><text x="190" y="155" text-anchor="middle">1</text></g>
      <g class="wp"><circle cx="340" cy="70" r="13"/><text x="340" y="75" text-anchor="middle">2</text></g>
      <g class="wp"><circle cx="520" cy="110" r="13"/><text x="520" y="115" text-anchor="middle">3</text></g>
      <g class="wp"><circle cx="560" cy="230" r="13"/><text x="560" y="235" text-anchor="middle">4</text></g>
      <g class="wp"><circle cx="380" cy="250" r="13"/><text x="380" y="255" text-anchor="middle">5</text></g>
      <g id="map-laptop" transform="translate(30 330)"><rect class="box" x="0" y="0" width="44" height="28" rx="3"/><path class="ink-line" d="M-6 32 H50"/></g>
      <circle id="map-pulse" class="pulse" cx="52" cy="330" r="6"/>
      <g id="map-drone" class="drone" transform="translate(80 250)">
        <path d="M-14 -14 L14 14 M-14 14 L14 -14"/>
        <rect x="-6" y="-6" width="12" height="12" rx="3"/>
        <circle class="prop" cx="-14" cy="-14" r="7"/><circle class="prop" cx="14" cy="-14" r="7"/>
        <circle class="prop" cx="-14" cy="14" r="7"/><circle class="prop" cx="14" cy="14" r="7"/>
      </g>
      <text id="map-status" class="status" x="620" y="30" text-anchor="end">Plan the route</text>
    </svg>
    <figcaption>A mission of 5 waypoints, drawn for this page. <button type="button" class="dr-replay">Replay</button></figcaption>
  </figure>
  <ol class="dr-steps">
    <li data-step="0"><b>Plan.</b> Click waypoints on the map in Mission Planner. Each waypoint has a height above the take-off point.</li>
    <li data-step="1"><b>Upload.</b> The laptop writes the mission to the Pixhawk over telemetry. The Pixhawk stores it.</li>
    <li data-step="2"><b>Fly.</b> The Pixhawk reads the GPS and flies to each waypoint in turn, with no pilot.</li>
    <li data-step="3"><b>Return home.</b> The drone flies back to where it was armed and lands.</li>
  </ol>
</div>

ArduCopter, the autopilot software on the Pixhawk, has several flight modes. We used three of them to fly without a pilot.

<div class="dr-tiles three">
  <div><b>Return to Launch</b>Flies back to the point where the drone was armed. By default it climbs to 15 m first, to clear obstacles. We set 1 m for our low test flights.</div>
  <div><b>Guided</b>Click any point on the live map and pick "Fly to Here". The drone flies there and hovers until it gets the next point.</div>
  <div><b>Auto</b>Flies a mission of waypoints and commands stored on the Pixhawk. The pilot's sticks are ignored, except to turn the nose.</div>
</div>

We capped the speeds to keep the drone under control: 3.5 m/s across, 2 m/s climbing and 1.5 m/s descending. These two screens are from our own test flights on the VJTI ground.

<div class="dr-gallery">
  <figure class="dr-photo wide"><img src="/assets/img/drone/mp-guided.jpg" alt="Our Mission Planner screen during a Guided mode flight. The drone icon hovers over the ground near the home point, with its purple flight track. The status panel shows a 3D GPS fix, 15 satellites, and a low-battery warning with a red FAILSAFE banner." loading="lazy" width="1400" height="729"><figcaption>Guided mode, 30 March 2019. The drone had a 3D GPS fix from 15 satellites. The red banner shows the low-battery failsafe working: the battery had dropped to 10.82 V.</figcaption></figure>
  <figure class="dr-photo wide"><img src="/assets/img/drone/mp-auto.jpg" alt="Our Mission Planner flight plan screen with a two-command mission: waypoint 1 at 1 m height, 4.7 m from home, then return to launch." loading="lazy" width="1400" height="731"><figcaption>Auto mode, 2 April 2019. A test mission: fly to waypoint 1, 4.7 m from home at 1 m height, then return to launch.</figcaption></figure>
</div>

<div class="dr-clips one">
  <figure class="dr-clip"><video src="/assets/video/drone/guided-flight.mp4" poster="/assets/video/drone/guided-flight.jpg" width="720" height="406" muted loop playsinline preload="none" aria-label="The drone hovers and moves sideways over a dusty ground on two tether lines, with trees and a football goal behind."></video><figcaption>30 March 2019, 14:03. The drone moves over the ground on its tethers. This clip was recorded 1 minute before the Guided mode screen above, which is our only link between the two.</figcaption></figure>
</div>

The drone flies home on its own in four cases:

<div class="dr-tiles four">
  <div>The mission ends with a return command.</div>
  <div>The battery runs low.</div>
  <div>The radio link drops. A failsafe on the throttle channel detects this.</div>
  <div>The drone flies out of range.</div>
</div>

## Indoor Navigation

GPS cannot tell two corners of a room apart, and it does not work inside a building or a mine. Indoors, the drone has to work out where it is from what it senses.

We mounted a LIDAR on top: a sensor that spins a laser and measures the distance to everything around it. Ours is the RPLidar A2M8. It scans a full 360 degrees, takes up to 8,000 distance readings a second and reaches 12 m (8 m guaranteed).

<figure class="dr-fig" data-anim="lidar">
  <svg class="dr-svg" viewBox="0 0 680 360" role="img" aria-labelledby="lidar-t">
    <title id="lidar-t">Top view of a room. A drone moves through it while a laser beam spins around it. Each point the beam hits is added to a map, and the map of the walls fills in.</title>
    <rect class="paper" x="0" y="0" width="680" height="360" rx="12"/>
    <path class="wall-ghost" d="M40 40 H420 V150 H640 V320 H40 Z M230 200 H320 V250 H230 Z M500 190 H580 V240 H500 Z"/>
    <g id="lidar-map"></g>
    <path id="lidar-path" class="trail thin" d="M90 280 L90 100 L250 90 L380 120 L450 260 L610 280"/>
    <line id="lidar-beam" class="beam" x1="90" y1="280" x2="90" y2="280"/>
    <circle id="lidar-bot" class="bot" cx="90" cy="280" r="8"/>
    <text id="lidar-status" class="status" x="660" y="30" text-anchor="end">0 points mapped</text>
    <text class="lbl" x="40" y="345">Faint lines: the real room. Dots: what the LIDAR has mapped. Line: the drone's estimated path.</text>
  </svg>
  <figcaption>The map fills in as the laser spins and the drone moves. <button type="button" class="dr-replay">Replay</button></figcaption>
</figure>

The map comes from Hector SLAM. SLAM stands for Simultaneous Localisation and Mapping: building a map of an unknown place and working out your position in it at the same time. Hector SLAM matches each new scan against the map built so far to work out how far the drone moved. It needs no wheel or motor data, which suits a drone, and it relies on the LIDAR's fast scans, 10 a second by default.

The LIDAR plugs into the Raspberry Pi. The Pi runs ROS, the Robot Operating System: a set of open-source tools that lets programs on different machines share sensor data. The laptop has far more computing power than the Pi, so the Pi sends each scan over Wi-Fi and the laptop builds the map.

<figure class="dr-fig" data-anim="pipe">
  <svg class="dr-svg" viewBox="0 0 680 270" role="img" aria-labelledby="pipe-t">
    <title id="pipe-t">Data flow. The LIDAR sends scans to the Raspberry Pi over USB. The Pi shares them over a Wi-Fi ROS network with the laptop, which runs Hector SLAM. The Pi talks to the Pixhawk over a serial cable using MAVLink.</title>
    <rect class="paper" x="0" y="0" width="680" height="270" rx="12"/>
    <g class="node" data-n="0"><rect x="20" y="50" width="150" height="76" rx="10"/><text x="95" y="84" text-anchor="middle">LIDAR</text><text class="sm" x="95" y="104" text-anchor="middle">Scans the room</text></g>
    <g class="node" data-n="1"><rect x="260" y="50" width="160" height="76" rx="10"/><text x="340" y="84" text-anchor="middle">Raspberry Pi</text><text class="sm" x="340" y="104" text-anchor="middle">ROS, rplidar_ros</text></g>
    <g class="node" data-n="2"><rect x="510" y="50" width="150" height="76" rx="10"/><text x="585" y="84" text-anchor="middle">Laptop</text><text class="sm" x="585" y="104" text-anchor="middle">Hector SLAM, RViz</text></g>
    <g class="node" data-n="3"><rect x="260" y="176" width="160" height="76" rx="10"/><text x="340" y="210" text-anchor="middle">Pixhawk</text><text class="sm" x="340" y="230" text-anchor="middle">Flies the drone</text></g>
    <path class="arrow" d="M170 88 H256 M420 88 H506 M340 126 V172"/>
    <text class="lbl" x="213" y="80" text-anchor="middle">USB</text>
    <text class="lbl" x="463" y="80" text-anchor="middle">Wi-Fi, ROS</text>
    <text class="lbl" x="350" y="154">MAVLink, 921,600 baud</text>
    <circle id="pipe-dot" class="dot" cx="170" cy="88" r="7"/>
    <text id="pipe-status" class="status" x="20" y="30">Scan taken</text>
  </svg>
  <figcaption>Where each piece of indoor data goes. MAVLink is the message format drones use. MAVROS carries it into ROS. <button type="button" class="dr-replay">Replay</button></figcaption>
</figure>

We tested the LIDAR and Hector SLAM live. These are our own screens.

<div class="dr-gallery">
  <figure class="dr-photo"><img src="/assets/img/drone/lidar-scan.jpg" alt="RViz showing a live 2D laser scan from our RPLidar as red points outlining the walls around the sensor." loading="lazy" width="1129" height="607"><figcaption>A live laser scan from our LIDAR, shown in RViz, the ROS viewer.</figcaption></figure>
  <figure class="dr-photo"><img src="/assets/img/drone/hector-map.jpg" alt="RViz showing a grey occupancy map with black walls built by Hector SLAM, the scanner's position as coloured axes and a green estimated path." loading="lazy" width="1128" height="814"><figcaption>A map built by Hector SLAM from our scans. The green line is the estimated path.</figcaption></figure>
  <figure class="dr-photo dr-diagram"><img src="/assets/img/drone/lidar-wiring.png" alt="Our wiring diagram: the Pixhawk's TELEM2 port wired to the Raspberry Pi 3B+ serial pins, and the RPLidar A2 connected to the Pi over micro USB." loading="lazy" width="718" height="761"><figcaption>Our wiring for the Pixhawk, Raspberry Pi and LIDAR.</figcaption></figure>
  <figure class="dr-photo"><img src="/assets/img/drone/rplidar-terminal.png" alt="A terminal on our Raspberry Pi showing the RPLidar node starting under ROS Kinetic, reporting health status 0 and a 12 m maximum distance." loading="lazy" width="690" height="409"><figcaption>The LIDAR starting on our Pi under ROS.</figcaption></figure>
</div>

<div class="dr-clips">
  <figure class="dr-clip"><video src="/assets/video/drone/lidar-capture.mp4" poster="/assets/video/drone/lidar-capture.jpg" width="720" height="406" muted loop playsinline preload="none" aria-label="A phone pans from the round LIDAR on a table to a laptop showing red scan points on a grid in RViz."></video><figcaption>10 May 2019. The LIDAR on the table and its live scan in RViz on the laptop. The red points are walls.</figcaption></figure>
</div>

After the bench tests we mounted the LIDAR on the drone and flew hover tests with it on board. These clips show the drone flying with the extra weight. They do not show autonomous indoor flight, which we tested in simulation.

<div class="dr-clips">
  <figure class="dr-clip"><video src="/assets/video/drone/lidar-hover.mp4" poster="/assets/video/drone/lidar-hover.jpg" width="720" height="406" muted loop playsinline preload="none" aria-label="The drone, with the round LIDAR on top, hovers low in a covered concrete yard on a tether."></video><figcaption>13 May 2019, 18:48. A hover in a covered yard, with the LIDAR on top.</figcaption></figure>
  <figure class="dr-clip"><video src="/assets/video/drone/lidar-night.mp4" poster="/assets/video/drone/lidar-night.jpg" width="720" height="406" muted loop playsinline preload="none" aria-label="At night, the drone with the LIDAR hovers low over concrete on tether lines."></video><figcaption>13 May 2019, 19:40. The same test after dark.</figcaption></figure>
  <figure class="dr-clip"><video src="/assets/video/drone/lidar-outdoor.mp4" poster="/assets/video/drone/lidar-outdoor.jpg" width="720" height="406" muted loop playsinline preload="none" aria-label="The drone with the LIDAR hovers low over a dirt ground under trees, on two tether lines."></video><figcaption>14 May 2019. A low hover outdoors, under trees.</figcaption></figure>
</div>

## How Our Thinking Changed

Our 2018 plan used a single camera for indoor navigation. By 2019 we had moved to a LIDAR.

<div class="dr-table-wrap">
<table class="dr-table">
  <thead><tr><th></th><th>2018 plan</th><th>2019 build</th></tr></thead>
  <tbody>
    <tr><td>Sensor</td><td>One Raspberry Pi camera</td><td>RPLidar A2M8, a 360-degree LIDAR</td></tr>
    <tr><td>Method</td><td>Visual SLAM with an Extended Kalman Filter, in Python and OpenCV</td><td>Hector SLAM on ROS Kinetic</td></tr>
    <tr><td>Where it runs</td><td>All on the Pi</td><td>The Pi collects scans. The laptop builds the map.</td></tr>
  </tbody>
</table>
</div>

We changed for three reasons, all from our literature review:

- **Computing load.** Visual SLAM needs far more processing than a Pi can give in real time. A LIDAR gives distances directly.
- **Scale.** EKF SLAM slows down as the map grows: its work rises with the square of the number of landmarks.
- **Accuracy.** Hector SLAM locates the sensor quickly and accurately because the LIDAR updates so often.

<div class="dr-gallery two">
  <figure class="dr-photo dr-diagram"><img src="/assets/img/drone/companion-diagram.png" alt="Our 2018 diagram: the Raspberry Pi 3 Model B+ wired to the Pixhawk's TELEM2 port, running MAVProxy and DroneKit, with a telemetry link to a ground station laptop and a network link to a second ground station." loading="lazy" width="786" height="596"><figcaption>The 2018 companion computer plan.</figcaption></figure>
  <figure class="dr-photo dr-diagram"><img src="/assets/img/drone/slam-diagram.png" alt="Our 2018 diagram of the camera-based SLAM loop: Pi Camera, feature extraction, data association, EKF prediction, EKF update, mapping and feature update." loading="lazy" width="493" height="423"><figcaption>The 2018 camera-based SLAM loop.</figcaption></figure>
</div>

## Simulation

Crashing a real drone costs parts and time. We tested indoor autonomous flight first in Gazebo, a 3D robot simulator, with no GPS. A laptop played the companion computer's role, sending commands to the autopilot in Guided mode through MAVROS.

<div class="dr-flow" data-anim="sim">
  <figure class="dr-fig">
    <svg class="dr-svg" viewBox="0 0 400 360" role="img" aria-labelledby="sim-t">
      <title id="sim-t">Top view of the simulation. A drone takes off, flies a 3 metre by 3 metre square, and lands where it started.</title>
      <rect class="paper" x="0" y="0" width="400" height="360" rx="12"/>
      <path class="grid" d="M50 30 V320 M120 30 V320 M190 30 V320 M260 30 V320 M330 30 V320 M50 30 H350 M50 100 H350 M50 170 H350 M50 240 H350 M50 310 H350"/>
      <path class="route" d="M85 275 H295 V65 H85 Z"/>
      <path id="sim-trail" class="trail" d="M85 275 H295 V65 H85 Z"/>
      <g id="sim-drone" class="drone" transform="translate(85 275)">
        <path d="M-14 -14 L14 14 M-14 14 L14 -14"/>
        <rect x="-6" y="-6" width="12" height="12" rx="3"/>
        <circle class="prop" cx="-14" cy="-14" r="7"/><circle class="prop" cx="14" cy="-14" r="7"/>
        <circle class="prop" cx="-14" cy="14" r="7"/><circle class="prop" cx="14" cy="14" r="7"/>
      </g>
      <text class="lbl" x="200" y="345" text-anchor="middle">Square: 3 m by 3 m</text>
    </svg>
    <figcaption>The simulated test, drawn for this page. <button type="button" class="dr-replay">Replay</button></figcaption>
  </figure>
  <ol class="dr-steps">
    <li><b>Start.</b> Launch the drone in an empty Gazebo world.</li>
    <li><b>Connect.</b> Check the MAVROS link to the autopilot.</li>
    <li><b>Map.</b> Start SLAM, with no GPS.</li>
    <li><b>Take off.</b> Send the take-off command.</li>
    <li><b>Fly the square.</b> Send the 4 corners of a 3 m by 3 m square.</li>
    <li><b>Land.</b> Return to the start and land.</li>
  </ol>
</div>

We also studied reinforcement learning as a next step: a method where a program learns what to do by trial and error, guided by rewards. The report covers the method and its open problems. It does not report a trained model.

## Software Stack

<div class="dr-tiles stack">
  <div><b>ArduCopter 3.6.7</b>Open-source autopilot for multirotors, on the Pixhawk.</div>
  <div><b>Mission Planner</b>Ground station: set-up, calibration, missions and live data.</div>
  <div><b>MAVLink</b>The message format between drone, Pi and ground station.</div>
  <div><b>MAVProxy</b>A command-line ground station, used to test the Pi to Pixhawk link.</div>
  <div><b>MAVROS</b>Carries MAVLink messages into ROS.</div>
  <div><b>ROS Kinetic</b>Shares sensor data between the Pi and the laptop.</div>
  <div><b>Ubuntu 16.04</b>The operating system for ROS on the laptop.</div>
  <div><b>Hector SLAM</b>Builds the indoor map from LIDAR scans.</div>
  <div><b>RViz</b>Shows scans and maps on the laptop.</div>
  <div><b>Gazebo</b>3D simulator for indoor flight tests.</div>
  <div><b>Python</b>Scripts on the Pi and the laptop.</div>
</div>

## Design Choices

<div class="dr-table-wrap">
<table class="dr-table">
  <thead><tr><th>Decision</th><th>What we chose</th><th>Why</th></tr></thead>
  <tbody>
    <tr><td>How many rotors</td><td>4 (a quadcopter)</td><td>Compared with 6 or 8 rotors: faster response, less power, less weight, and simpler to build and steer.</td></tr>
    <tr><td>Indoor sensor</td><td>A 360-degree LIDAR</td><td>Distances come straight from the sensor, so the Pi has less to compute. Hector SLAM works well with its fast scans.</td></tr>
    <tr><td>Who builds the map</td><td>The laptop</td><td>The laptop has more computing power. ROS lets the Pi share scans with it over Wi-Fi.</td></tr>
    <tr><td>Radio links</td><td>Radio control and telemetry</td><td>Radio control is manual and telemetry is automatic. With two links, one is always a backup.</td></tr>
    <tr><td>Testing</td><td>Simulate before flying</td><td>Gazebo let us test indoor flight without risking the real drone.</td></tr>
    <tr><td>Build or buy</td><td>Build from parts</td><td>Labs abroad ran SLAM on commercial drones such as the Parrot Bebop. In 2018 those drones were not sold in India. They could not be reprogrammed, and their parts were hard to replace or upgrade. Every part of ours can be swapped for a cheaper or better one.</td></tr>
  </tbody>
</table>
</div>

## Uses

The same drone can carry different payloads or software for different jobs.

<div class="dr-tiles">
  <div><b>Mines and heritage sites</b>Map a mine to check its structure, or survey an archaeological site.</div>
  <div><b>Farming</b>Fit a sprayer to spread seeds, water or fertiliser.</div>
  <div><b>Defence</b>Fit a camera to watch borders and unexplored areas.</div>
  <div><b>Disaster response</b>Find people in floods or rubble, and drop relief supplies.</div>
  <div><b>Medical supplies</b>Carry blood and medicine to places that are hard to reach.</div>
  <div><b>Delivery</b>Carry packets and parcels for logistics and postal services.</div>
</div>

## Team

- Aditi Sharma, Dipti Kulkarni, Harsh Kokane, Ruhi Dongre and Tejas Panchbhai, B.Tech Electronics Engineering, VJTI Mumbai, 2015 to 2019.
- Guides: Dr R. D. Daruwala and Dr R. A. Ansari, Department of Electronics Engineering.
- Lab: the VJTI Internet of Things Lab.
- I secured INR 1L+ of project and research funding, working with 4 institute departments.
- Dipti, Harsh and Tejas presented the 2018 version at the Vidnyan Sanshodhan Puraskar Spardha 2018, a science research competition run by the Marathi Vidnyan Parishad, Mumbai.

<script defer src="{{ '/assets/js/drone-demo.js' | relative_url | bust_file_cache }}"></script>
