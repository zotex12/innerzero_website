<!--
QUICK-EDIT CHECKLIST (before publish day):
- [ ] Verify no factual claims are stale (Locally Uncensored facts checked 2026-12-15 at v3.1.8)
- [ ] Re-check whether its Windows installer is now code-signed (SECURITY.md, SignPath section)
- [ ] Re-check the "no independent audit yet" statement on its security page
- [ ] Confirm the platform list on both sides
-->
---
title: "Is Locally Uncensored Safe? How It Compares With InnerZero"
description: "Locally Uncensored looks legitimate, but its Windows installer is unsigned. What that means, what it sends online, and how it compares with InnerZero."
date: "2026-12-15"
author: "Louie Summers"
authorRole: "Founder"
slug: "innerzero-vs-locally-uncensored"
tags: ["comparison", "local ai", "privacy"]
readingTime: "9 min read"
featured: false
---

Locally Uncensored looks like a legitimate open source app, based on its public documents, but its Windows installer is not code-signed yet, so Windows may warn you about it. It is a free desktop studio for chat, images, video and coding. InnerZero is a free private assistant built around memory and voice. Here is the safety question first, then the comparison.

> **Quick summary**
> - I found no sign that Locally Uncensored is malicious, but I read its documents and did not audit its code. The source is public, so others can.
> - Its Windows installer is not code-signed yet, and Windows and some antivirus tools warn about it. The project says so openly.
> - Locally Uncensored is a creative studio: chat, images, video and a coding agent. InnerZero is a personal assistant built around long-term memory, voice and everyday tools.
> - InnerZero does not make images or video. Locally Uncensored is open source and InnerZero is not.

I make InnerZero, so read this with that in mind. Everything about Locally Uncensored comes from its own GitHub page, security policy and privacy page, read on 15 December 2026 when version 3.1.8 was current.

## What is Locally Uncensored?

Locally Uncensored is a desktop AI app licensed under AGPL-3.0, with its code on [GitHub](https://github.com/PurpleDoubleD/locally-uncensored). It puts chat, image generation, video generation and a coding agent in one window. It runs on Windows, Linux, Apple Silicon Macs (marked as beta) and Android.

It comes with its own engine and can also use one you already have, including Ollama and LM Studio. The name reflects its model list, which offers "abliterated" models next to the mainstream ones. Those have had their trained-in refusals removed. An optional paid service called LU Cloud runs bigger models on hosted GPUs, and the local app works without it.

## Is Locally Uncensored safe to install?

Based on what the project publishes, it looks like a legitimate app. **The clearest gap is that the Windows installer is unsigned.** An unsigned installer is not proof of anything bad. It means Windows cannot tell you who made the file, so you have to check that yourself.

The project says the missing signature is one reason Windows SmartScreen, the built-in check on downloaded files, shows a blue warning box and some antivirus engines flag the app. It gives two more: the app downloads and runs other programs on first launch, and some malware has used the same installer format.

The project's [security policy](https://github.com/PurpleDoubleD/locally-uncensored/blob/master/SECURITY.md) is direct about all of this. It names the engines involved, calls their reports false positives, and says the project has been accepted for free code signing but does not have the certificate yet. It also says there has been no independent security audit so far. The same caution applies to InnerZero, which has no published audit.

In its favour, releases are built from public source by GitHub Actions, desktop releases since 3.0.8 come with a checksum file, updates are signed, and the Mac build is notarised by Apple. The project also says it runs code scanning and dependency checks before each release.

If you want to try it, three habits cover most of the risk:

1. Download only from the project's GitHub Releases page, never from a mirror or a download portal.
2. Compare the file's SHA-256 hash with the published `SHA256SUMS.txt`. On Windows, `Get-FileHash` in PowerShell prints it.
3. Be careful with any agent or computer control feature until you know how it behaves.

The same habits apply to every AI app, mine included. I wrote more about them in [the real security risks of running AI on your PC](/blog/is-local-ai-safe).

## What does each app send over the network?

In local mode, both apps keep your chats on your machine, and neither one needs an account.

Locally Uncensored's [privacy page](https://locallyuncensored.com/privacy/) says the app has no analytics kit and does not upload crash reports. On its own it checks GitHub for updates, shortly after it starts and then every six hours. It downloads a new version in the background unless you switch that off, and installs it only when you click. It also sends an anonymous count when you press the switch between local and cloud mode, and records that press with your account if you are signed in to LU Cloud. Web search, model downloads, remote access and LU Cloud contact other services when you use them.

InnerZero has no telemetry or usage analytics. If you use a paid cloud plan, our server logs basic usage for billing, not your messages. The app also checks GitHub for updates, at most once a day. Cloud mode is off by default, and Offline mode blocks outbound connections with one switch. Connections are written to a log on your own machine, so you can check what the app did. Web search, model downloads and the Google connectors contact other services when you use them. If you turn cloud mode on, your current prompt and the context assembled for it go to the provider. Your memory database, your wider files and your full history do not. The longer version is in [how InnerZero stays private](/blog/how-innerzero-stays-private).

The real difference here is verification. Locally Uncensored is open source, so anyone can read the code behind its claims. InnerZero is closed source, so you are relying on the connection log, your own firewall and my word. If that matters most to you, it is a fair reason to choose the open one.

## How do the two apps compare feature by feature?

Both do chat, documents, memory, voice and coding. Locally Uncensored adds image and video generation. InnerZero adds Gmail, Google Calendar and offline Wikipedia.

| | InnerZero | Locally Uncensored |
|---|---|---|
| Main purpose | Personal assistant that remembers you | All-in-one creative and coding studio |
| Licence | Proprietary, free to download for personal use | Open source, AGPL-3.0 |
| Platforms | Windows, macOS (Apple Silicon), Linux | Windows, Linux, macOS (Apple Silicon, beta), Android |
| Windows installer | Code-signed | Not code-signed yet |
| Image and video generation | No | Yes |
| Long-term memory | Yes, the core of the app | Yes, memory across conversations |
| Local voice conversation | Yes, English | Yes, English, in beta |
| Coding agent | Yes, shows changes before saving them | Yes, shows changes before saving them |
| Email and calendar | Gmail (read only) and Google Calendar | Not listed in its README |
| Offline reference library | Wikipedia knowledge packs | Not listed in its README |
| Uncensored models | Optional, off by default, 18+ consent | Offered in the main model list |
| Use from your phone | Optional Telegram link only | Android app, plus remote access to your PC |
| Computer control | Windows only, off by default | Yes, in beta, off by default |
| MCP servers | No | Yes |
| Optional paid cloud | Yes, or your own API keys | Yes, or your own API keys |

Code signing needs a footnote. InnerZero's Windows installer is signed by my company, Summers Solutions Ltd, but SmartScreen can still warn on a first install. The signature tells you who published the file. It does not make the warning disappear.

## How does each app handle uncensored models?

Locally Uncensored treats them as a headline feature. Six of the seven text models its README suggests starting with are uncensored builds, and it describes models that "answer directly, without refusals".

InnerZero treats them as an adult option you have to go looking for. The standard models are the default. [Unrestricted Mode](/blog/unrestricted-mode-explained) swaps in uncensored versions only after an 18+ consent process, and you download those models yourself through Ollama. A hard block on child sexual abuse material sits outside the model, checks the messages you type and stays on either way. File changes also need your approval by default.

Neither approach changes the law. Running a model on your own PC does not make illegal content legal, and what you generate is your responsibility.

## Where is Locally Uncensored the better choice?

Pick Locally Uncensored if you want to make things. InnerZero has no image or video generation, so there is no contest on that front. It is also the better fit if you insist on open source, want an Android app, or like having many models and settings to experiment with.

Be realistic about hardware, though. Its README suggests 6 to 8 GB of VRAM for images and 12 GB or more for the larger video models. The [VRAM calculator](/vram-calculator) covers the chat side of that question.

## When does InnerZero fit better?

Pick InnerZero if you want an assistant you talk to every day, and you want it to know you next week. Memory is the part I built everything else around: it picks up your projects and preferences as you talk and keeps them in a local database. Voice, daily briefings and document questions can all draw on that same memory.

Uncensored models are also not in the default list, so you will not meet them unless you go looking. Setup is short in both apps. InnerZero's wizard checks your hardware and picks the model for you, while Locally Uncensored marks which models fit and lets you choose.

Both are free to try and both can use Ollama, so you could keep one for making images and the other for daily life. If neither sounds right, [local AI assistants compared](/blog/local-ai-assistants-compared-2026) covers more of the field.

## Frequently asked questions

### Is Locally Uncensored legit, or is it a virus?

It looks legitimate. It is an open source app built in public on GitHub, and I found no sign of malware in its documents, though I have not audited the code. Some antivirus engines have flagged its unsigned Windows installer, and the project describes those as false positives. Download it only from the official GitHub Releases page and check the published hash.

### Is Locally Uncensored free?

Yes. The desktop app is free and open source under AGPL-3.0, and local use needs no account. LU Cloud, which runs larger models on hosted GPUs, is an optional paid extra.

### Is InnerZero open source like Locally Uncensored?

No. InnerZero is proprietary software that runs open models on your machine. It is free to download for personal use, and commercial use needs a Business Licence. If you need to read or modify the source code, Locally Uncensored is the one that allows it.

### Can InnerZero generate images or video?

No. InnerZero can read text from images you attach, but it does not create images or video. Locally Uncensored does both on your own graphics card.

### Can both apps work offline?

Yes, once the models are downloaded. Both run chat on your own hardware in local mode. Anything that needs live information, such as web search, still needs a connection.

## Want the assistant instead of the studio?

[Download InnerZero](/download) for Windows, macOS or Linux. There is no account to create, and your conversations stay on your machine unless you turn on a cloud feature.
