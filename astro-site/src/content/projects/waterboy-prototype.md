---
title: "Waterboy Prototype"
description: "A 2D platformer prototype exploring responsive character movement, physics and state machine architecture in Unity."
date: 2021-07-01
category: "personal"
type: "game"
youtubeUrl: "https://youtu.be/mD5SAkQ9CAs"

technologies:
  - "Unity"
  - "C#"
tags:
  - "2D Platformer"
  - "Character Controller"
  - "State Machines"
  - "Gameplay Programming"
  - "Character Animation"
  - "Physics"
---

# Waterboy Prototype

Waterboy was a personal 2D platformer project I started during the COVID-19 pandemic, inspired by games such as **Celeste** and **Hollow Knight**.

Having enjoyed the movement and platforming mechanics in both games, I wanted to experiment with creating my own character controller that felt responsive and satisfying to play.

Although the project never progressed beyond the character controller and animations, it became a valuable learning experience in **Unity 2D physics, character movement and state machine architecture**.

## Building the Original Controller

I initially developed the character controller using Unity's built-in 2D physics components, implementing basic movement and jumping mechanics.

I spent a considerable amount of time experimenting with the mathematics behind the movement, adjusting values and physics calculations to achieve the behaviour I wanted.

At this stage, the controller was fairly straightforward, with most of the movement logic handled directly rather than being separated into dedicated states.

While it worked for basic platforming, I eventually wanted a more structured approach that would make it easier to introduce additional movement mechanics.

## Refactoring to a State Machine

As I revisited the project over the following years, I decided to refactor the original controller using a **Finite State Machine**.

This was one of my first proper attempts at implementing a state-driven character controller, separating different movement behaviours into their own states, such as:

- **Grounded:** Handling movement while the character is on the ground.
- **In Air:** Managing jumping, falling and airborne movement.
- **Wall Interaction:** Supporting movement mechanics involving walls.

I followed tutorials by **Bardent** to help develop a more advanced controller, learning how to organise movement behaviours and transitions between different character states.

This gave me a much better understanding of how state machines could help manage more complicated gameplay systems without everything becoming tightly coupled.

## Expanding the Movement Mechanics

As the controller evolved, I experimented with several movement mechanics commonly found in precision platformers:

- **Wall Jumping:** Allowing the player to jump away from walls.
- **Wall Climbing:** Introducing vertical movement along walls.
- **Coyote Time:** Giving players a brief window to jump after leaving a platform.
- **Variable Jump Height:** Allowing players to jump higher by holding the jump button for longer.
- **Character Animations:** Integrating animations to reflect different movement behaviours.

I particularly enjoyed learning about the small details that make platforming controls feel responsive.

Mechanics such as coyote time and variable jump height might seem relatively minor individually, but they can make a significant difference to how forgiving and enjoyable a character feels to control.

## What I Took Away

Although Waterboy remains an unfinished prototype, it's a project I enjoyed returning to as my programming skills developed.

It gave me the opportunity to revisit earlier code, identify areas for improvement and refactor an existing system into a more maintainable architecture.

It also helped me understand how much thought goes into creating a responsive 2D platformer, particularly when combining physics, animations and different movement states.

Looking back, I feel much more confident that if I decided to develop another 2D platformer, I'd have a stronger foundation for designing and implementing its character controller.

For me, Waterboy was less about completing a game and more about developing my understanding of gameplay programming and improving the way I approach character systems.