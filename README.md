# Oghuz Hasanli — Personal portfolio website

This is the website I created for SITE 1101 Project 4.

[Live link](https://bro7777.github.io)

This is a static website built with HTML, CSS and JavaScript, meaning that there is no extra external frameworks, no building steps or any backend server. **It's recommended to visit the site from a laptop or PC**.


## Pages
- `index.html`: Home page with my profile image and short information about me.
- `about.html`: Academic background, achievements, skills.
- `projects.html`: The projects I made with Team 51 throughout the semester, and one out-of-class project.
- `game.html`: The **gamified** part of this website: **Stand Battles**. Unlock my resume by defeating three [stands](https://jojo.fandom.com/wiki/Stand) from [Jojo's Bizarre Adventure Series](https://en.wikipedia.org/wiki/JoJo%27s_Bizarre_Adventure).

## Stand Battles

`game.html` turns my CV into a small 2D fighting game, in the style of a classic arcade fighter. You play **The World** and fight three enemy stands from *JoJo's Bizarre Adventure*. Each enemy guards one part of my CV, and the wall behind them is made of shards. The more damage you deal, the more the wall shatters, which reveals that part of the CV.

### How it works
1. Press **Begin the fight** on the intro screen.
2. Each round, defeat the enemy before the 99-second timer runs out.
3. When an enemy falls, a **To be continued** button appears. It starts the next round.
4. After the third enemy, the full CV is shown on a "Quest complete" screen.
5. If you lose or run out of time, the round restarts. The enemy regains 25% of its health, so the fight is still winnable on a second try.
6. You can also press **Skip fight, show CV** to read the CV without playing.

### The three rounds
| Round | Enemy | CV section revealed | Enemy moves |
|---|---|---|---|
| 1 | Silver Chariot | Education | Rapier Thrust, Rapier Flurry, Armor Off (it speeds itself up), Back Hop |
| 2 | Star Platinum | Skills and Projects | Star Punch, ORA ORA ORA barrage, Star Finger (a long-range beam), ZA WARUDO (it stops time) |
| 3 | Magician's Red | Activities and Contact | Fire Palm, Flame Dash, Crossfire Hurricane (three fireballs), Red Bind (a beam that roots you in place) |

Each enemy is harder than the one before. It has more health and hits harder, and it attacks more often.

### Controls
| Key | Action |
|---|---|
| **A / D** (or arrow keys) | Move left and right |
| Double-tap **A / D** | Dash |
| **W** (or up arrow) | Jump |
| **S** (hold) | Block |
| **Z** | Punch |
| **X** | Barrage (a fast six-hit combo, 1.5-second cooldown) |
| **C** | Time Stop: freezes the enemy for 3 seconds (8-second cooldown) |
| **S, D, then Z** | Knife throw |
| **V** | Super move: The World stops time, teleports to the enemy and hits 14 times. It costs one full Stand Power bar |
| **M** | Turn the sound on or off |

On a touch screen, use the on-screen buttons instead of the keyboard.

### Game mechanics
- **Counter hits:** Every enemy move has a short wind-up while it glows. If you hit it during the wind-up, you cancel its move and deal 1.5× damage.
- **Blocking:** Holding **S** reduces the damage you take by 80%. Some moves cannot be blocked, such as Red Bind and the barrage that follows ZA WARUDO.
- **Jumping:** You can jump over ground attacks and projectiles such as fireballs. Star Finger and the barrage that follows ZA WARUDO hit you even in the air.
- **Stand Power:** The meter has three bars. It fills when you deal or take damage. Spend one bar on the Super move.
- **Combo counter:** Hits landed in quick succession build a combo counter, shown as "N HITS / damage".
- **Shatter effect:** The enemy's health bar controls the background. The lower their health, the more the shards break apart (`js/shatter.js`).
- **Time Stop:** While time is stopped, the enemy and its projectiles freeze, but you can still move and attack. If an enemy uses its own time stop, you freeze instead.
- **Hit effects:** Hit-stop (a brief pause on impact), screen shake and slow motion on the final blow make the hits feel heavier.

### Sound
- Every stand has its own attack sounds.
- Each round has its own background song. The music is quiet so the sound effects stay clear.
- Press **M** to mute everything.

### A note on difficulty
This game exists so people can read my CV, not to test their fighting skills. So I made it easy on purpose:
- **Short cooldowns**
- **Spammable Super move:** The Super move has no cooldown. It only costs one full Stand Power bar, and the meter fills quickly since it recharges for every hit in the super.
- **Skip button:** If you just want to read the CV, you can skip the fights entirely.

## Structure
```
  ./
├── assets/
│   ├── audio/                # sound effects and music                
│   ├── platinum/             # sprites for star platinum
│   ├── px/                   # background, HUD images
│   ├── red/                  # sprites for magician's red
│   ├── silver/               # sprites for silver chariot
│   ├── world/                # sprites for the world (player's character)
│   ├── logo.png              # logo and favicon
│   ├── profile.jpeg          # my photo
│   ├── profile.svg           # photo replacer
│   ├── project1.svg          # video player replacer
│   ├── project2.svg          
│   ├── project3.svg           
│   ├── project4.png          # footage from the project 
│   └── project5.png          # footage from the game
├── css/
│   ├── game.css              # styles of Stand Battles 
│   └── style.css             # styles of index, about and projects page
├── js/
│   ├── cv-data.js            # parts of my resume that gets revealed while playing the game
│   ├── game.js               # game's scripts including move and attacks functions, enemies' AI
│   ├── layout.js             #
│   ├── links.js              # links for the projects
│   ├── shatter.js            # script for the shatter effect in the game
│   ├── sprite.js             # adjustments of the sprites for every move and attacks (fps and duration)
│   ├── tailwind-config.js    # custom Tailwind CSS theme
│   └── videos.js             # video players for the projects
├── about.html                # about page
├── game.html                 # Stands Battles game page
├── index.html                # Home page
├── projects.html             # Projects page
└── README.md                 # Readme
```
## How to run 
1. **Using a local web server (recommended):**
   - **VS Code:** Install the **Live Server** extension, right-click `index.html`, and select **Open with Live Server**.
   - **Python:** Run `python -m http.server 8000` (or `python3 -m http.server 8000`) inside the project folder and open the local URL shown in your terminal.
2. **Directly in a browser:** Open `index.html` (or any other `.html` file) directly in your web browser, but video player won't work.

## Credits
- Base sprites for the stands are taken from the internet. Created variations of them with [Gemini](https://gemini.google.com).
- Sound effects are cuts from [Jojo's Bizarre Adventure: Stardust Crusaders(2014) anime](https://en.wikipedia.org/wiki/JoJo%27s_Bizarre_Adventure:_Stardust_Crusaders).
- Music from [Jojo's Bizarre Adventure: Stardust Crusaders(2014) anime](https://en.wikipedia.org/wiki/JoJo%27s_Bizarre_Adventure:_Stardust_Crusaders) and [JoJo's Bizarre Adventure: Heritage for the Future video game](https://en.wikipedia.org/wiki/JoJo%27s_Bizarre_Adventure_(video_game)).
- Fonts, all from [Google Fonts](https://fonts.google.com/) under the SIL Open Font License:
  - [Bangers](https://fonts.google.com/specimen/Bangers) by Vernon Adams, for headings and the comic-style text
  - [Lora](https://fonts.google.com/specimen/Lora) by Cyreal, for body text
  - [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P) by CodeMan38, for the game's pixel-style text
- Built with assistance of [Claude](https://claude.ai/).
