# Dog Dash

Side-scrolling runner games starring DK's dogs. Each dog gets its own game (its own link, name, look, prizes and home-screen icon), and they all share one game engine.

It's plain web code (HTML + JavaScript + canvas, no build step), playable on phone and desktop, and installable to the home screen as a PWA. Keeping it plain means it can be wrapped with Capacitor for the App Store and Google Play later.

## Play on your Mac

```bash
cd ~/Desktop/repos/dog-dash && python3 serve.py
```

(`serve.py` is a tiny local server that turns off browser caching, so a refresh always shows your latest changes.)

Then open http://localhost:8765 and pick a dog (Hazel's game is at http://localhost:8765/dogs/hazel/). Press Ctrl+C in the terminal to stop. To play on your phone, open the "On your phone" address it prints (same Wi-Fi as the Mac).

## Layout

```
index.html            picker page linking to each dog's game
engine/               the shared game, used by every dog
  game.js               loop, input, physics, scoring, screens, background
  dog-sprite.js         paintDog(look): paints any dog from a description
  prizes.js             library of prize drawings (bone, hippo, clam, scarecrow, tennis ball, rope, CD, soap, flip phone, wallet, ham, Halloween lamb, stick, giant pizza slice, tug rope, rock)
  obstacles.js          library of obstacles for every level (house, kitchen, sidewalk, park, backyard, beach, snow)
  scenes.js             backgrounds for later runner levels (kitchen, suburb, park, backyard, beach, snowySidewalk)
  homes.js              each dog's favorite spot at the end of a level
  leaderboard.js        optional sign-in and global top-10 boards (Firebase), plus vendor/firebase
  style.css
dogs/
  hazel/                Hazel: scruffy tan terrier, pink harness
    index.html          loads config.js, then the engine
    config.js           everything about Hazel's game (see below)
    manifest.webmanifest, sw.js   home-screen install and offline play
    assets/icons        app icons (original photos live in assets/photos on the Mac only; not in git)
  buddy/                Buddy: black springer spaniel, white nape, face stripe and three socks
  zoey/                 Zoey: big German shepherd mix (look.size 1.35), tall ears, green collar
  cannoli/              Cannoli: small curly poodle/chihuahua mix, black harness
```

## Making a game for another dog

1. Copy `dogs/hazel/` to `dogs/<newdog>/`.
2. Edit its `config.js`: `id`, `storagePrefix` (so best scores don't mix), `name`, `title`, `tagline`, `theme` colours, `look`, `prizes` and `obstacles`. `look` sets the coat (`wiry`/`silky`/`smooth`), ears (`folded`/`long`/`erect`), `size` (bigger dog: sprite and hitbox), muzzle, beard, tail, gear (`harness`/`collar`/`none`), white socks per leg, white markings, and any colour; see `DEFAULT_LOOK` and `DEFAULT_COL` in `engine/dog-sprite.js`, and `dogs/buddy/config.js` for a very different dog.
3. Update the name and icons in its `manifest.webmanifest` and `index.html`, and the `VERSION` in its `sw.js`.
4. Add a card for it in the top-level `index.html`.

Optional text overrides in `config.js`: `cheers` (the lines shown every 250 yards) and `overTitle` (the game over headline). Leave them out to use the engine's defaults.

Each level ends after `finishYards` (5000) when the dog reaches `home`, their favorite spot, drawn in `engine/homes.js` (`napBed` for Hazel, `crate` for Buddy). Reaching it adds a finish bonus (`finishBonus`, default 250); `winTitle` sets the headline.

The dash is a run of levels played in order, looping back to level 1 (numbered on: 8, 9, ...) about 20% faster each lap (`lapSpeedup` in config) (default: Level 1 The House, Level 2 The Kitchen, Level 3 The Sidewalk, Level 4 The Park, Level 5 The Backyard, Level 6 The Beach, Level 7 The Snowy Sidewalk, in `DEFAULT_STAGES` in `engine/game.js`; a dog's config can replace it with `stages`). Each level has a `scene` (backgrounds in `engine/scenes.js`) and its own `obstacles`; the score carries from level to level. To jump straight to a level while testing, add `#level2` to the address.

New prize or obstacle drawings go in `engine/prizes.js` / `engine/obstacles.js`, and then any dog can use them.

## Leaderboard

Anyone can play. Signing in (Google or an emailed link) with an email on the shared `approved` list in DK's Firebase project lets a player see the global top 10 for each dog and speed (the "Top 10" button) and, after a run that makes the top 10, enter up to three letters. Scores live in Firestore at `dogDash/{dog}-{speed}/scores`. `firestore.rules` here is the complete rules file for all of DK's games (Firebase console > Firestore > Rules: paste the whole file and Publish).

## Android app (for Android Auto)

`android/` wraps the same web game in a small Android app, so it can appear on a car's screen. Android Auto only runs games while the car is parked, and needs Android 15 or newer on the phone.

- `AndroidManifest.xml` marks the app as a game for cars (`appCategory="game"` and `CAR_LAUNCHER`).
- `src/.../MainActivity.java` shows the game full screen from files packed in the app, so it plays offline.
- `build.sh` builds `dist/dog-dash.apk`; the setup and signing notes are at the top of that file. The signing keystore is not in this repo.

In the app only (`IN_APP` in `engine/game.js`): being interrupted silences and pauses the run and saves it for next time, very wide screens are filled, and a Dogs button replaces Top 10, because Google sign-in isn't allowed inside an app's web view.

## Controls

- Tap a speed (Beginner or Expert) to start.
- Tap, click, Space or Up arrow to jump. Hold for a higher jump, tap for a little hop.
- M or the speaker button toggles sound.

After changing any files, bump `VERSION` in each dog's `sw.js` so installed copies pick up the update.
