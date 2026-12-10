# Oghuz Hasanli — Personal portfolio website

This is the website I created for SITE 1101 Project 4.

[Live link] (bro7777.github.io)

This is a static website built with HTML, CSS and JavaScript, meaning that there is no extra external frameworks, no building steps or any backend server.


## Pages
- `index.html`: Home page with my profile image and short information about me.
- `about.html`: Academic background, achievements, skills.
- `projects.html`: The projects I made with Team 51 throughout the semester, and one out-of-class project.
- `game.html`: The **gamified** part of this website: **Stand Battles**. Unlock my resume by defeating three [stands](https://jojo.fandom.com/wiki/Stand) from [Jojo's Bizarre Adventure Series](https://en.wikipedia.org/wiki/JoJo%27s_Bizarre_Adventure).

## Stand Battles
- Explain the game here

## Structure
- `css/style.css`: site styles; `css/game.css`: game styles and animation
- `js/layout.js`: shared nav bar and footer
- `js/cv-data.js`: CV content for the game; `js/shatter.js`: shard effect; `js/game.js`: rounds, attacks, Time Stop
- `assets/`: images

```
  proje-klasoru/
├── assets/
│   ├── audio/
│   ├── platinum/
│   ├── px/
│   ├── red/
│   ├── silver/
│   ├── world/
│   ├── bg1.svg
│   ├── bg2.svg
│   ├── bg3.svg
│   ├── logo.png
│   ├── profile.jpeg
│   ├── profile.svg
│   ├── project1.svg
│   ├── project2.svg
│   ├── project3.svg
│   ├── project4.svg
│   └── project5.svg
├── css/
│   ├── game.css
│   └── style.css
├── js/
│   ├── cv-data.js
│   ├── game.js
│   ├── layout.js
│   ├── links.js
│   ├── shatter.js
│   ├── sprite.js
│   ├── tailwind-config.js
│   └── videos.js
├── about.html
├── game.css
├── game.html
├── game.js
├── index.html
├── layout.js
├── profile.svg
├── projects.html
├── README.md
└── style.css
```


Game controls: A/D move, W jump, S block, Z punch, X barrage, C Time Stop (or the on-screen buttons). Hit enemies while they charge for a counter.

