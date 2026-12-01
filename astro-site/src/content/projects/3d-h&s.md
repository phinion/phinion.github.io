---
title: "3D H&S"
description: "An ongoing 3D hack-and-slash prototype exploring character state machines, enemy targeting and timing-based combat combos in Unity."
date: 2022-07-01
category: "personal"
type: "game"
youtubeUrl: "https://youtu.be/WgM7Ayvc-zE"

technologies:
  - "Unity"
  - "C#"
tags:
  - "Work in Progress"
  - "3D Action"
  - "Hack and Slash"
  - "Combat Systems"
  - "Character Controller"
  - "State Machines"
  - "Gameplay Programming"
  - "Cinemachine"
  - "Unity Animator"
---

# 3D H&S

3D H&S is an ongoing personal project exploring the development of a **3D hack-and-slash combat system** in Unity.

The project was originally inspired by playing **Genshin Impact**, but I wanted to experiment with a more complex combat system, taking inspiration from fighting games such as **Tekken**, where players can chain attacks together into different combos.

This is one of those projects I occasionally put aside and return to whenever inspiration strikes. It's become an opportunity to apply what I've learnt throughout my career while experimenting with gameplay mechanics that I find particularly interesting.

## The Concept

The main idea behind 3D H&S is to create a third-person action game with responsive character movement and a more expressive combat system.

Rather than having a fixed sequence of attacks, I wanted players to have a moveset where different combinations and timings of inputs could lead to different attacks.

The long-term goal is to create combat that rewards players for learning their character's moveset and understanding how attacks can flow into one another.

## Building the Character Controller

I started by developing a **3D character controller** using a **Finite State Machine**, applying the knowledge and experience I'd gained from previous projects.

The state machine provides a structured foundation for managing different character behaviours, including movement and combat.

One area I wanted to improve my understanding of was **Cinemachine**, particularly how to create a third-person camera that works alongside character movement and combat.

Experimenting with camera behaviour helped me better understand the relationship between player controls, camera positioning and the overall feel of a third-person action game.

## Developing the Combat System

The combat system is the main focus of this project.

I wanted to move beyond simple attack sequences and explore a system where the player's inputs determine which attack animation plays next.

The idea is to give the character a moveset containing different attacks, with transitions between them depending on player input and timing.

This allows attacks to be chained together, provided the current animation supports transitioning into the next move.

So far, the prototype includes:

- **3D Character Movement:** A player controller built around a character state machine.
- **Third-Person Camera:** Camera behaviour developed using Cinemachine.
- **Enemy Targeting:** The ability to target enemies during combat.
- **Combo Attacks:** Several attack combinations that can be chained together.
- **Timing-Based Transitions:** Different attack animations can be triggered depending on when the player provides their next input.

One of the most satisfying challenges was figuring out how to organise the character's moveset and make different animations flow naturally into one another.

It's been an interesting exercise in combining **animation systems, input handling and gameplay architecture** to create more flexible combat interactions.

## Current Progress

3D H&S is still very much a **work in progress**.

At its current stage, the project demonstrates the foundations of the character controller, enemy targeting and several combat combinations.

I've recorded a short development video showcasing the current state of the prototype and some of the mechanics I've implemented.

There are plenty of areas I'd like to explore further, particularly expanding the moveset, improving combat responsiveness and developing the project into a more complete gameplay experience.

## What I Took Away

This project has been a useful way to bring together several areas of gameplay programming that I've worked with over the years.

It's allowed me to revisit character state machines, improve my understanding of third-person camera systems and experiment with more complicated animation-driven combat mechanics.

Although development has been intermittent, I've enjoyed having a project that I can return to, experiment with and gradually improve as my skills develop.

With the improvements in AI-assisted development tools over recent years, I'm also interested in exploring how I could use them to accelerate future development and help bring the project closer to my original vision.

For now, I'm happy to share the current prototype and the progress I've made.