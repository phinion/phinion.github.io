# User experience

## Implemented entry points

The main navigation at `/` links to Home, Projects, Blog, About and Contact. Projects has category and type filters. Contact includes the CV. The island has its own page at `/island/`. On `island-art-rework` it is linked from the navigation bar and from an illustrated map on the homepage.

### Presentation

A fresh visit to the island starts in Presentation on a welcome screen. Scroll or use the explore control to reveal the map. Continue scrolling or use the Scroll button to begin the guided sequence.

**Island → Studio → Arcade → House** is the main sequence. Room summaries pair the environment with readable entries. Studio lists technologies. House includes the profile, expandable employment history, skills, interests, email, social links and CV download. It also offers optional visits to Laboratory and Library. University sits outside the sequence.

Chapters have their own scrollable area. The gesture code checks boundaries before changing sections and provides keyboard navigation alongside previous and next controls. Scrolling back up into a long chapter starts at its lower edge. See [technical direction](TECHNICAL_DIRECTION.md) for the input handling.

### Interactive

Select Interactive on the island to drag the map, zoom by wheel or pinch, use zoom buttons or recenter. Selecting a building or a destination in the island phone opens the room in Interactive mode even from Presentation. The phone lists all six rooms, so precise map gestures are optional.

Select an exhibit or cabinet to inspect its details. Close the dialog to return to the room. Use the door or Escape with no dialog open to return to the island. The mode switch lives on the island. A shared room URL identifies the destination and may reopen in Presentation.

## Destination inventory

These names and roles describe the reviewed branch. Future names, purposes and layouts can change.

| Place | Implemented content | Design possibilities |
| --- | --- | --- |
| Studio | All three professional projects | Give featured work particular prominence. |
| Arcade | Three personal projects presented as cabinets | Offer playable games or prototypes where a suitable build exists. |
| University | Ten university projects on a display board | Retain an accessible archive outside the main tour. |
| House | About, career and skills, interests and contact | Express hobbies through objects in the room. |
| Laboratory | Three software projects also listed in University | Make technical diagrams and explanations easy to inspect. |
| Library | Two published development posts | Connect a project to its development story. |

**Optional Park** — A quiet recreational space could include a waterfall, table tennis and other physical activities. A small character representing Yash could move between objects and respond to clicks by doing yoga, pull-ups, dancing or playing table tennis. On `island-art-rework` a small figure of Yash walks the stepping stones to the place being pointed at or focused, strolls when idle and waves when clicked. It is decorative and stays seated with reduced motion. No Park is implemented on this branch. A pixel-art prototype exists on `experiment/waterfall-park`.

## Goals for future reviews

- **Recruiter visit** — From entry, identify Yash’s role, find professional work, read one contribution, locate skills, download the CV and find contact details. Check whether the current placement in House is obvious to a first-time visitor.
- **Exploratory visit** — Choose a building out of order, inspect a project and return to the hub. Repeat through the phone using only a keyboard.
- **Long sections** — Read to the last line at a small viewport or enlarged text size. Scroll both ways with a wheel, trackpad, touch and keyboard. A single gesture should never skip past unread material or trap the visitor in a transition.
- **Media and motion** — Check that dialog scrolling stays inside the dialog, closing stops video playback and focus returns to a useful control. Repeat with reduced motion enabled. Keep navigation usable if an image loads slowly.

These are review scenarios. Passing them requires testing the running site.
