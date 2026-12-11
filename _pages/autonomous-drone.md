---
layout: v7project
title: Autonomous Quadcopter
permalink: /projects/autonomous-drone/
description: My B.Tech capstone at VJTI. Three of us built a drone from parts that flies a GPS route on its own, and designed it to find its way indoors with one camera.
nav: false
---

<div class="dr-facts">
  <div><b>2018-19</b><span>Final-year project, VJTI Mumbai</span></div>
  <div><b>3</b><span>Students on the team</span></div>
  <div><b>~INR 60K</b><span>Cost of the build</span></div>
  <div><b>~75%</b><span>Below the cost of a DJI Matrice 100 developer kit</span></div>
  <div><b>Highest</b><span>Grade for the capstone</span></div>
</div>

## The Problem

Caves, flooded streets and collapsed buildings are dangerous places to send people. Wheeled robots get stuck on rubble, mud and water. A drone flies over all three.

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
  <div><b>Indoors</b><span>Find its way where GPS does not work, such as inside a building or a cave, using a camera.</span></div>
</div>

## What We Built

We bought each part and built the drone ourselves, then labelled every part for our review panel.

<div class="dr-gallery">
  <figure class="dr-photo wide"><img src="/assets/img/drone/drone-labelled.jpg" alt="Our quadcopter in the lab, with a handwritten note on each part: GPS, Pixhawk flight controller, radio receiver, frame, battery, ESC, motor and propeller." loading="lazy" width="1003" height="552"><figcaption>Our drone, with each part labelled.</figcaption></figure>
  <figure class="dr-photo"><img src="/assets/img/drone/drone-top.jpg" alt="Our quadcopter seen from above, next to its FlySky radio controller." loading="lazy" width="1200" height="675"><figcaption>From above, with the radio controller.</figcaption></figure>
  <figure class="dr-photo"><img src="/assets/img/drone/drone-lab.jpg" alt="Our quadcopter on a desk in the VJTI Internet of Things lab." loading="lazy" width="800" height="545"><figcaption>In the VJTI Internet of Things lab.</figcaption></figure>
</div>

## Parts

Pick a part to see what it does and why we chose it.

<div class="dr-parts" data-anim="parts">
  <div class="dr-parts-pic">
    <svg class="dr-svg" viewBox="0 0 420 420" role="img" aria-label="Top view of the quadcopter. The selected part is highlighted.">
      <rect class="paper" x="0" y="0" width="420" height="420" rx="12"/>
      <g data-part="frame" class="pt">
        <path class="arm" d="M110 110 L310 310 M310 110 L110 310"/>
        <rect class="plate" x="160" y="160" width="100" height="100" rx="16"/>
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
      <g data-part="battery" class="pt"><rect class="box" x="178" y="232" width="64" height="22" rx="4"/></g>
      <g data-part="fc" class="pt"><rect class="box dark" x="186" y="186" width="48" height="40" rx="5"/></g>
      <g data-part="gps" class="pt"><path class="mast" d="M210 186 V150"/><circle class="box" cx="210" cy="140" r="14"/></g>
      <g data-part="rc" class="pt"><rect class="box" x="166" y="196" width="16" height="22" rx="3"/><path class="mast" d="M170 196 L160 176 M178 196 L182 174"/></g>
      <g data-part="telemetry" class="pt"><rect class="box" x="238" y="196" width="16" height="22" rx="3"/><path class="mast" d="M246 196 V170"/></g>
      <g data-part="pi" class="pt"><rect class="box green" x="176" y="164" width="30" height="18" rx="3"/></g>
      <g data-part="camera" class="pt"><rect class="box green" x="214" y="166" width="14" height="14" rx="2"/><circle class="lens" cx="221" cy="173" r="3.5"/></g>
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
    <li data-step="0"><b>Plan.</b> Click waypoints on the map in Mission Planner. A mission can hold as many waypoints as needed, anywhere in the world.</li>
    <li data-step="1"><b>Upload.</b> The laptop sends the mission to the drone over telemetry.</li>
    <li data-step="2"><b>Fly.</b> The flight controller reads the GPS and flies to each waypoint in turn, with no pilot.</li>
    <li data-step="3"><b>Return home.</b> The drone flies back to where it took off.</li>
  </ol>
</div>

The drone flies home on its own in four cases:

<div class="dr-tiles four">
  <div>The mission is complete.</div>
  <div>The battery runs low.</div>
  <div>Something goes wrong in flight.</div>
  <div>The drone flies out of radio range.</div>
</div>

## Indoor Navigation

GPS cannot tell two corners of a room apart, and it does not work inside a building or a cave. Indoors, the drone has to work out where it is from what it sees.

We added a companion computer: a small second computer on the drone that does heavy work the flight controller cannot. We chose a Raspberry Pi 3 Model B+ with a Raspberry Pi camera. The Pi talks to the flight controller through DroneKit, a Python library for reading a drone's state and sending it movement commands.

<figure class="dr-fig" data-anim="pipe">
  <svg class="dr-svg" viewBox="0 0 680 200" role="img" aria-labelledby="pipe-t">
    <title id="pipe-t">Images flow from the Pi camera to the Raspberry Pi, which runs visual SLAM and sends commands through DroneKit to the Pixhawk flight controller, which drives the motors.</title>
    <rect class="paper" x="0" y="0" width="680" height="200" rx="12"/>
    <g class="node" data-n="0"><rect x="20" y="62" width="120" height="76" rx="10"/><text x="80" y="96" text-anchor="middle">Pi Camera</text><text class="sm" x="80" y="116" text-anchor="middle">Takes images</text></g>
    <g class="node" data-n="1"><rect x="180" y="62" width="150" height="76" rx="10"/><text x="255" y="96" text-anchor="middle">Raspberry Pi</text><text class="sm" x="255" y="116" text-anchor="middle">OpenCV, visual SLAM</text></g>
    <g class="node" data-n="2"><rect x="370" y="62" width="120" height="76" rx="10"/><text x="430" y="96" text-anchor="middle">DroneKit</text><text class="sm" x="430" y="116" text-anchor="middle">Sends commands</text></g>
    <g class="node" data-n="3"><rect x="530" y="62" width="130" height="76" rx="10"/><text x="595" y="96" text-anchor="middle">Pixhawk</text><text class="sm" x="595" y="116" text-anchor="middle">Drives the motors</text></g>
    <path class="arrow" d="M140 100 H176 M330 100 H366 M490 100 H526"/>
    <circle id="pipe-dot" class="dot" cx="140" cy="100" r="7"/>
    <text id="pipe-status" class="status" x="340" y="34" text-anchor="middle">Image captured</text>
  </svg>
  <figcaption>How the drone turns what it sees into movement. <button type="button" class="dr-replay">Replay</button></figcaption>
</figure>

The Pi runs visual SLAM, short for Simultaneous Localisation and Mapping. SLAM builds a map of an unknown room and works out where the drone sits in that map at the same time. We wrote it in Python with OpenCV, an open-source computer vision library.

SLAM leans on an Extended Kalman Filter (EKF). An EKF predicts where the drone is now from where it was a moment ago, then corrects that guess with each new image. The loop below repeats for every frame.

<figure class="dr-fig" data-anim="slam">
  <svg class="dr-svg" viewBox="-14 0 694 320" role="img" aria-labelledby="slam-t">
    <title id="slam-t">The SLAM loop: feature extraction, data association, EKF prediction, EKF update, mapping and feature update. On the right, a map of a room fills in as the drone moves and its position estimate gets tighter.</title>
    <rect class="paper" x="-14" y="0" width="694" height="320" rx="12"/>
    <circle class="ring" cx="165" cy="160" r="105"/>
    <g class="step" data-s="0"><rect x="105" y="22" width="120" height="34" rx="17"/><text x="165" y="44" text-anchor="middle">Feature extraction</text></g>
    <g class="step" data-s="1"><rect x="225" y="88" width="104" height="34" rx="17"/><text x="277" y="110" text-anchor="middle">Data association</text></g>
    <g class="step" data-s="2"><rect x="225" y="198" width="104" height="34" rx="17"/><text x="277" y="220" text-anchor="middle">EKF prediction</text></g>
    <g class="step" data-s="3"><rect x="113" y="264" width="104" height="34" rx="17"/><text x="165" y="286" text-anchor="middle">EKF update</text></g>
    <g class="step" data-s="4"><rect x="2" y="198" width="104" height="34" rx="17"/><text x="54" y="220" text-anchor="middle">Mapping</text></g>
    <g class="step" data-s="5"><rect x="2" y="88" width="104" height="34" rx="17"/><text x="54" y="110" text-anchor="middle">Feature update</text></g>
    <text class="sm" x="165" y="156" text-anchor="middle">Repeats for</text>
    <text class="sm" x="165" y="174" text-anchor="middle">every image</text>
    <rect class="room" x="380" y="30" width="270" height="260" rx="6"/>
    <g id="slam-feats"></g>
    <path id="slam-path" class="trail" d="M420 260 L420 160 L500 90 L600 90 L610 200 L520 250"/>
    <ellipse id="slam-ell" class="ell" cx="420" cy="260" rx="30" ry="22"/>
    <circle id="slam-bot" class="bot" cx="420" cy="260" r="7"/>
    <text class="lbl" x="515" y="310" text-anchor="middle">Map of the room, built as the drone moves</text>
  </svg>
  <figcaption>The loop on the left runs for every image. Dots are features the camera has mapped, such as corners and edges. The ring around the drone is how unsure it is of its position. <button type="button" class="dr-replay">Replay</button></figcaption>
</figure>

<div class="dr-gallery two">
  <figure class="dr-photo dr-diagram"><img src="/assets/img/drone/companion-diagram.png" alt="Our diagram: the Raspberry Pi 3 Model B+ wired to the Pixhawk's TELEM2 port, running MAVProxy and DroneKit, with a telemetry link to a ground station laptop running ArduPilot and a network link to a second ground station running MAVProxy." loading="lazy" width="786" height="596"><figcaption>Our companion computer setup.</figcaption></figure>
  <figure class="dr-photo dr-diagram"><img src="/assets/img/drone/slam-diagram.png" alt="Our diagram of the visual SLAM loop: Pi Camera, feature extraction, data association, EKF prediction, EKF update, mapping and feature update." loading="lazy" width="493" height="423"><figcaption>Our visual SLAM loop.</figcaption></figure>
</div>

## Design Choices

<div class="dr-table-wrap">
<table class="dr-table">
  <thead><tr><th>Decision</th><th>What we chose</th><th>Why</th></tr></thead>
  <tbody>
    <tr><td>How many rotors</td><td>4 (a quadcopter)</td><td>Compared with 6 or 8 rotors: faster response, less power, less weight, and simpler to build and steer.</td></tr>
    <tr><td>Companion computer</td><td>Raspberry Pi 3 Model B+</td><td>Small enough to carry, enough computing power for vision, and cheap.</td></tr>
    <tr><td>Camera</td><td>One Raspberry Pi camera</td><td>We compared it with depth cameras such as the Microsoft Kinect and Intel RealSense. The Pi camera costs less. More SLAM methods are published for a single camera. Its low resolution keeps the computing load small enough for the Pi.</td></tr>
    <tr><td>Radio links</td><td>Radio control and telemetry</td><td>Radio control is manual and telemetry is automatic. With two links, one is always a backup.</td></tr>
    <tr><td>Build or buy</td><td>Build from parts</td><td>Labs abroad ran SLAM on commercial drones such as the Parrot Bebop. In 2018 those drones were not sold in India. They could not be reprogrammed, and their parts were hard to replace or upgrade. Every part of ours can be swapped for a cheaper or better one.</td></tr>
  </tbody>
</table>
</div>

## Uses

The same drone can carry different payloads or software for different jobs.

<div class="dr-tiles">
  <div><b>Farming</b>Fit a sprayer to spread seeds, water or fertiliser.</div>
  <div><b>Defence</b>Fit a camera to watch borders and unexplored areas.</div>
  <div><b>Disaster response</b>Add a human detection program to find people in floods or rubble.</div>
  <div><b>Medical transport</b>Carry blood or organs between hospitals and blood banks.</div>
  <div><b>Heritage</b>Survey monuments and tall structures for archaeologists.</div>
  <div><b>Delivery</b>Carry food, packages and supplies to a door.</div>
</div>

## Team

- Dipti Kulkarni, Harsh Kokane and Tejas Panchbhai, B.Tech Electronics Engineering, VJTI Mumbai.
- Guide: Dr R. D. Daruwala, Professor, Department of Electronics Engineering.
- Lab support: Dr Rizwan Ansari and the Internet of Things Lab team.
- I secured INR 1L+ of project and research funding, working with 4 institute departments.
- We presented the project at the Vidnyan Sanshodhan Puraskar Spardha 2018, a science research competition run by the Marathi Vidnyan Parishad, Mumbai.

<script defer src="{{ '/assets/js/drone-demo.js' | relative_url | bust_file_cache }}"></script>
