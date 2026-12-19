# Media shot list (Google Flow)

The site already looks complete with its CSS light beam. These assets are an
**optional upgrade**: drop the files into `public/media/` with the exact names
below, run `npm run build`, and the hero switches to them automatically
(no code changes).

| File | Used in | Required? |
| --- | --- | --- |
| `public/media/team-call.jpg` | Collaboration chapter: main video-call speaker | Recommended |
| `public/media/hero-beam.jpg` | Hero background (still / video poster) | Optional |
| `public/media/hero-beam.mp4` | Hero background loop | Optional (needs the .jpg as poster) |

When a hero file exists, the CSS beam is hidden and the media is shown instead,
faded out at the bottom so it blends into the page. When `team-call.jpg` exists,
it replaces the "MC" placeholder tile in the call window.

---

## 1. Team call photo — `team-call.jpg` (do this one first)

- **Tool:** Google Flow → image (Imagen / Nano Banana)
- **Aspect:** 16:10 landscape, at least 1600 × 1000
- **Prompt:**

> Natural webcam-style photo of a smiling young professional woman in her early
> thirties on a video call, looking slightly off-camera as if talking to her team.
> Bright, airy modern home office, soft daylight from a window, shelves with plants
> slightly out of focus behind her, light neutral colours with a hint of lavender.
> Head and shoulders framed in the centre, casual knit top. Realistic skin, shallow
> depth of field, no text, no logos, no UI, no watermark.

- **Pick the take where:** the face is centred, the background is light and calm
  (it sits on a light section), and nothing is cropped at the top of the head.
- The caption on the tile says **Maya Chen**; any person works, the name is fictional.

## 2. Hero still — `hero-beam.jpg`

- **Tool:** Google Flow → image (Imagen / Nano Banana)
- **Aspect:** 16:9, at least 2560 × 1440
- **Prompt:**

> Ultra-minimal dark website hero background, near-black navy (#070b14). A single
> thin vertical beam of white-violet light falls from the top edge and lands on an
> invisible horizontal surface at about 80% from the left, creating a soft
> elliptical flare and a faint glowing horizon line. Subtle violet (#8b5cf6) and
> cyan (#38bdf8) haze around the beam, very faint light rays fanning upward.
> Left 60% of the frame stays almost empty and dark for headline text. No objects,
> no text, no people, no lens dirt. Cinematic, clean, premium SaaS aesthetic.

- **Pick the take where:** the left side is clean and dark, the beam is thin (not a
  thick laser), and the flare sits in the lower third.

## 3. Hero loop — `hero-beam.mp4`

- **Tool:** Google Flow → video (Veo), **image-to-video** using the still above
- **Length:** 6–8 s, must loop cleanly
- **Prompt:**

> Locked-off camera, no camera movement. The light beam gently pulses in
> brightness, the haze slowly drifts, tiny dust particles float upward through the
> beam. Calm, slow, seamless loop. Keep the background and composition exactly
> the same as the input image.

- **Before adding it:** keep it under ~3 MB. On the Mac (free):

```bash
brew install ffmpeg   # once
ffmpeg -i flow-download.mp4 -an -vf "scale=1920:-2,fps=30" -c:v libx264 -preset veryfast -crf 26 -pix_fmt yuv420p -movflags +faststart public/media/hero-beam.mp4
```

---

### Tips

- Spend credits on the **still first**; only animate the best one.
- If a take has text or logos baked in, discard it.
- To go back to the CSS beam, just delete the files from `public/media/`.
