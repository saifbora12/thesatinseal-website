# Invitation music library

The music that plays as a Grand Scroll invitation opens. Every track is composed and synthesised from scratch in `compose.py`, so The Satin Seal owns it outright and it's safe to play inside invitations we sell. There are no samples, no library loops and no borrowed melodies.

The finished files live in `/music/` at the repo root and are served from `https://thesatinseal.co.uk/music/<id>.mp3`. Each is a seamless loop of about a minute (96 kbps MP3, roughly 0.4 to 0.8 MB).

| id | Name | Mood | Default for |
|---|---|---|---|
| `ivory-waltz` | Ivory Waltz | Romantic piano waltz | Wedding |
| `golden-hour` | Golden Hour | Warm piano and strings | (engagements, anniversaries) |
| `garden-courtyard` | Garden Courtyard | Fountain and birdsong, no instruments | Nikah, Eid |
| `snowfall` | Snowfall | Festive bells and sleigh bells | Christmas |
| `sparkler` | Sparkler | Bright party pop | Birthday, New Year |
| `diya-nights` | Diya Nights | Drone, plucked strings and hand drums | Diwali (also suits Mehndi) |
| `little-star` | Little Star | Music-box lullaby | Baby shower |

Garden Courtyard has no musical instruments, for couples and families who prefer that. Any invitation can also have no music at all (`"music": null`).

## How it plays
- The music starts inside the tap that opens the doors, because phones only allow sound after a tap. It fades in to 70% volume.
- A small music button in the top corner pauses and resumes it.
- It pauses when the guest switches away from the tab and resumes when they come back.
- On the Essential plan, set `"music": null` in the invitation config.

## Rebuilding the tracks
```
pip install numpy scipy        # ffmpeg must be installed too
python3 tools/invite-music/compose.py music              # all tracks
python3 tools/invite-music/compose.py music snowfall     # just one
```
To add a track, write a new function in `compose.py`, add it to `TRACKS`, add it to `MUSIC` in `source/src/Scroll.jsx`, then rebuild the site.
