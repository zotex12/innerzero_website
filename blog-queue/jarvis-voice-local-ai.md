<!--
QUICK-EDIT CHECKLIST (before publish day):
- [ ] Verify no factual claims are stale (checked 2026-12-15 against v0.2.3 and the desktop source)
- [ ] Re-check the "What InnerZero does today" list: voice choice lost on restart, American pronunciation rules, custom personality not used in quick spoken replies. Update the section and the FAQ if any of these are fixed
- [ ] Re-check the Kokoro VOICES.md grades for the British male voices
- [ ] Confirm InnerZero still has no wake word and no voice cloning
-->
---
title: "How to Get a Free Jarvis Voice for Your Local AI With Kokoro"
description: "The closest free Jarvis voice for a local AI is George, from the open Kokoro model. How to run it offline, blend voices, and write replies that fit."
date: "2027-01-05"
author: "Louie Summers"
authorRole: "Founder"
slug: "jarvis-voice-local-ai"
tags: ["voice", "local ai", "guide"]
readingTime: "8 min read"
featured: false
---

The closest free Jarvis-style voice I would suggest for a local AI is George (`bm_george`), a British male voice in the open Kokoro text-to-speech model. Once the files are downloaded it runs offline on your own PC. Pair it with a short instruction that makes the replies sound like a butler instead of a chatbot.

> **Quick summary**
> - Kokoro is a free, openly licensed text-to-speech model with four British male voices: George, Fable, Lewis and Daniel.
> - George is the one to try first. It shares the best published grade of the four.
> - Half of the Jarvis effect is the wording, so this guide includes a prompt for that.
> - This gets you the style, not the actor. Copying a real person's voice without permission is a different matter, and I would avoid it.

## What makes a voice sound like Jarvis?

Jarvis is a composed British male voice that speaks at an even pace and never sounds surprised. In the Iron Man films the part was voiced by the actor Paul Bettany. Three things carry the impression: the accent, the steady delivery, and the dry, formal wording.

Only the first two come from the voice model. The wording comes from the language model that writes the reply. A good voice still sounds wrong if it reads out "Great question! Here are some tips", which no butler has ever said.

So treat it as two separate jobs. Choose the voice first, then fix the writing.

## Which free Kokoro voice is closest to Jarvis?

**Start with George.** Kokoro has 82 million parameters and an Apache 2.0 licence, and it is small enough for ordinary PCs. Its English voices include four British men, and the project publishes a grade for each one in its [voice list](https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md).

| Kokoro voice | ID | Published overall grade |
|---|---|---|
| George | `bm_george` | C |
| Fable | `bm_fable` | C |
| Lewis | `bm_lewis` | D+ |
| Daniel | `bm_daniel` | D |

Those grades need some context. They estimate the quality and quantity of each voice's training data, not how much you will enjoy listening to it, and the authors say outright that voices will sound better or worse to different people. For comparison, the best-graded voice in the set is an American woman called Heart, with an A. The British men are weaker on paper, and the authors note that any voice can sound worse on very short lines.

Play the same two sentences through all four before you decide. Your ears are a better judge than the table.

## How do I run the George voice on my own PC?

You can run Kokoro directly with a few lines of Python. This is the basic usage from the [Kokoro model card](https://huggingface.co/hexgrad/Kokoro-82M), changed to a British voice. Use Python 3.10 to 3.12 and install the `kokoro` and `soundfile` packages first, plus `espeak-ng`, a free pronunciation tool that Kokoro uses for words it does not know.

```python
from kokoro import KPipeline
import soundfile as sf

pipeline = KPipeline(lang_code="b")
text = "Good evening. All systems are normal."

audio_parts = pipeline(text, voice="bm_george", speed=0.9)
for i, (_, _, audio) in enumerate(audio_parts):
    sf.write(f"jarvis_{i}.wav", audio, 24000)
```

Three settings matter here:

- **`lang_code="b"`** switches on British pronunciation. Leave it on `"a"` and you get a British voice saying some words the American way.
- **`speed=0.9`** slows the delivery slightly, for a more deliberate tone. Adjust it by ear.
- **`voice`** accepts more than one name. Separate them with a comma and Kokoro averages them, so `"bm_george,bm_lewis"` gives you a blend of the two.

The first run downloads the model and the voice. After that it works without a connection.

This makes audio files, not an assistant. Joining speech recognition, a language model and a voice into a live conversation is the hard part, and [the open source parts of a Jarvis-style assistant](/blog/best-open-source-local-ai-voice-assistant-jarvis-2026) explains how they fit together.

## What prompt makes the replies sound like Jarvis?

Describe the manner, not the character. Asking for "dry, formal and brief" is clearer than "be Jarvis", which can invite film quotes and catchphrases. Use this as the system prompt or custom instruction in whichever local AI app you run:

> Speak like a composed British butler who is also an excellent engineer.
> Be formal, calm and brief. One or two sentences unless I ask for more.
> Give the answer first, then any warning I need to know about.
> Use dry understatement now and then, never jokes or emoji.
> Do not open with praise or filler such as "Great question".
> If you do not know something, say so plainly.

Two lines do most of the work. "One or two sentences" matters because long answers are tiring to listen to, even when they read well on screen. "Answer first" matters because you cannot skim speech.

Want to be addressed as "sir", "ma'am" or by name? Add that as its own line, and ask for it "occasionally". Without that word, the model may use it in every reply.

## Can I get a Jarvis-style voice in InnerZero?

Partly. InnerZero uses Kokoro for its local voice and includes George, Lewis and Daniel, so you can have a full spoken conversation with a British voice and no coding. Start voice mode first, then pick `bm_george` in **Settings > Voice**. The speed slider is on the same page.

I would rather tell you the gaps than have you find them. This is what InnerZero does today:

- **Your voice choice lasts until you close the app.** After a restart it goes back to the default voice, so you need to pick George again.
- **Pronunciation follows American rules** for every local voice. You get George's tone, with some words said the American way.
- **Quick spoken replies use a built-in style.** It is already short and plain, but a [custom personality](/blog/ai-assistant-personality) with the prompt above shapes your typed chats, not those quick spoken answers. For both together, pick George as above, then type your question and press the read-aloud button on the reply.

If an exact accent matters most to you, run Kokoro yourself. If you want something to talk to this evening, with memory and tools behind it, InnerZero is the quicker route. Local voice works best with a graphics card or an Apple Silicon Mac, and conversation is English only for now. [Voice mode in InnerZero](/blog/voice-mode-innerzero) covers the setup.

## Can I use the real Jarvis voice?

I would not recommend it. Tools that copy a voice from a short recording do exist, and InnerZero is not one of them. The Jarvis voice is tied to a working actor and a film studio. The law on cloned voices varies by country and is still changing, so using one without permission carries risk, especially if you publish the results.

A general style, such as a calm British man, is a safer choice than a copy of one actor. If you plan to use the audio in something public or commercial, get proper advice first.

## What will a Jarvis voice not change?

The voice changes how your assistant sounds. It does not make the model smarter, and it does not add abilities. A small local model with a wonderful voice will still get things wrong, just more elegantly.

What makes an assistant feel like Jarvis over time is whether it remembers you and can do things for you. [The realistic guide to a Jarvis on your PC](/blog/best-ai-voice-assistant-jarvis-pc-2026) covers what works today and what is still film magic.

## Frequently asked questions

### Is there a free Jarvis voice I can download?

Not the official one from the films. The closest openly licensed option I would suggest is Kokoro's George voice, `bm_george`, a British male voice you can run on your own PC. Pair it with a formal prompt for the full effect.

### Does a Jarvis-style voice work offline?

Yes. Kokoro runs on your own hardware, so once the model and voice files are downloaded, speech is generated without a connection.

### Why does my British voice say some words in an American accent?

Because the voice and the pronunciation rules are separate settings in Kokoro. Use `lang_code="b"` for British pronunciation. InnerZero currently uses the American rules for every local voice, so you may notice this there.

### Can I make the voice deeper?

Kokoro has a speed setting but no pitch setting. If you want a deeper sound, try a different voice or a blend first, or lower the pitch afterwards in an audio editor.

### Will my assistant respond when I say "Jarvis"?

Not in InnerZero, because it has no wake word. You start a conversation with a button, which also means the microphone is not listening all day for a trigger word.

## Start with the voice, then the manners

If you like to tinker, the Python route gives you the most control. If you would rather just talk, [download InnerZero](/download) for free, start voice mode and choose George. For typed chats or your own setup, spend five minutes on the prompt. The accent gets the attention, but the manners do the work.
