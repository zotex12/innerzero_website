<!--
QUICK-EDIT CHECKLIST (before publish day):
- [ ] Verify no factual claims are stale (checked 2026-12-15)
- [ ] Re-check Ollama's default context lengths at docs.ollama.com/context-length
- [ ] Re-check OLLAMA_KV_CACHE_TYPE options and default at docs.ollama.com/faq
- [ ] Confirm the cache table still matches the published model configs (layers x KV heads x head size)
-->
---
title: "How Much VRAM Does Context Use? A Table by Model Size"
description: "Context uses VRAM on top of the model itself. See how much an 8B, 14B or 32B model needs at 4k to 32k tokens, why 4-bit does not shrink it, and how to cut it."
date: "2026-12-22"
author: "Louie Summers"
authorRole: "Founder"
slug: "context-window-vram-local-ai"
tags: ["hardware", "local ai", "guide"]
readingTime: "9 min read"
featured: false
---

A local model that fits your graphics card can still run out of memory, and the context window is usually why. A model with 8 billion parameters (8B), such as Qwen3 8B, needs about 1.1 GB of extra VRAM for 8,000 tokens of context, and about 4.5 GB for 32,000. That comes on top of the model itself. A 4-bit model has a smaller file, but its context takes just as much memory.

> **Quick summary**
> - Context is the text a model can see at once. It is stored in VRAM in something called the KV cache.
> - For a typical 8B model, allow about 1.1 GB per 8,000 tokens at the default precision. Double the context and you double that figure.
> - 4-bit quantization shrinks the model, not the context. The cache has a separate setting.
> - If replies suddenly slow to a crawl, the model and its context have probably spilled out of VRAM.

## What is a context window, in plain terms?

The context window is the amount of text a model can work with at one time. It includes your conversation so far, any document you pasted in, the hidden instructions from the app, and the reply being written. It is measured in tokens, and one token is roughly three quarters of an English word.

So 8,192 tokens is around 6,000 words, and 32,768 is around 24,000. When a chat grows past the limit, the oldest part has to be dropped or summarised. That is why a model can seem to forget how a long conversation started.

Context is not the same as long-term memory. Context is what the model sees right now. Memory is what an app saves and brings back later, which is covered in [AI that remembers](/blog/ai-that-remembers).

## Why does context need VRAM at all?

The model keeps working notes on every token it has read, so it does not need to read the whole conversation again for each new word. Those notes are the KV cache, short for key-value cache. They sit in VRAM next to the model because the model uses them constantly.

Many runners reserve this space when the model loads, based on the context length you set, and not on how much you have typed. Set a 32k context, type "hello", and the memory for 32k can already be taken.

## How much VRAM does each context size use?

An 8B model uses about 1 GB of VRAM per 8,000 tokens of context, and a 32B model about 2 GB. The table shows that cache on its own at 16-bit precision, which is the default in Ollama. I worked these figures out from each model's published configuration. Add them to the size of the model file. "GB" here means the binary kind that GPU tools report.

| Model | 4k tokens | 8k tokens | 16k tokens | 32k tokens |
|---|---|---|---|---|
| Llama 3.1 8B | 0.5 GB | 1.0 GB | 2.0 GB | 4.0 GB |
| Qwen3 8B | 0.6 GB | 1.1 GB | 2.3 GB | 4.5 GB |
| Qwen3 14B | 0.6 GB | 1.3 GB | 2.5 GB | 5.0 GB |
| Qwen3 32B | 1.0 GB | 2.0 GB | 4.0 GB | 8.0 GB |
| Llama 3.3 70B | 1.3 GB | 2.5 GB | 5.0 GB | 10.0 GB |

Two things stand out. The cost rises in a straight line, so doubling the context doubles the memory. It also does not follow model size neatly. Qwen3 14B needs only slightly more than Qwen3 8B, because the cache depends on the model's internal layout and not on its parameter count.

Your runner needs some working space as well, so treat these numbers as a floor. The 1 to 2 GB of headroom in our VRAM guide covers roughly 8k tokens on an 8B model. Beyond that, use this table.

## How do I work it out for any model?

Multiply five numbers: 2 × layers × KV heads × head size × bytes per value. That gives you the bytes used per token. You will find the first few in the model's `config.json` on Hugging Face, listed as `num_hidden_layers`, `num_key_value_heads` and `head_dim`. Bytes per value is 2 at 16-bit precision.

Here it is for Qwen3 8B, using its [published config](https://huggingface.co/Qwen/Qwen3-8B/blob/main/config.json):

- 2 × 36 layers × 8 KV heads × 128 head size × 2 bytes = 147,456 bytes per token
- That is 144 KB per token
- 144 KB × 8,192 tokens = about 1.1 GB

If `head_dim` is missing, divide `hidden_size` by `num_attention_heads`.

This formula fits standard models. Some newer designs use less. [Gemma3](https://arxiv.org/abs/2503.19786), for example, uses a sliding window on five of every six layers, so those layers only keep recent tokens, and the formula gives too high a number. For models like that, trust what your runner reports.

## Does 4-bit quantization shrink the context too?

No. A 4-bit Qwen3 8B still needs about 1.1 GB for 8,000 tokens of context, the same as the 8-bit version. When you download a Q4 model, the weights are compressed, but the KV cache normally stays at 16-bit. The labels are explained in [what Q4 and Q8 mean](/blog/what-is-llm-quantization).

You can compress the cache separately. In Ollama, the setting is an environment variable called `OLLAMA_KV_CACHE_TYPE`. It relies on Flash Attention, a memory-saving feature that Ollama turns on by itself where your hardware supports it. The [Ollama FAQ](https://docs.ollama.com/faq) lists three options:

| Setting | Memory compared with the default | Effect on quality, according to Ollama |
|---|---|---|
| `f16` | Same (this is the default) | None |
| `q8_0` | About half | Very small loss, usually not noticeable |
| `q4_0` | About a quarter | Small to medium loss, more noticeable with long context |

If you need more room, `q8_0` is the sensible first step. In Ollama it applies to every model you run, not just one.

## Will a 32k context fit on my graphics card?

With an 8B model, yes on a 12 GB card and no on an 8 GB card. To check your own setup, take the size of the model file, add the cache from the first table, then leave about 1 GB spare for everything else, including your desktop. Here is how that works out for Qwen3 8B. Its download in Ollama is listed as 5.2 GB, which is about 4.9 in the binary units used here.

| Context | Model plus cache | 8 GB card | 12 GB card |
|---|---|---|---|
| 8k | About 6.0 GB | Fits | Fits |
| 16k | About 7.1 GB | Unlikely to fit | Fits |
| 32k | About 9.4 GB | Does not fit | Fits |

This is why [an 8B model suits an 8 GB card](/blog/how-much-vram-for-local-ai) for everyday chat, but not for feeding it a whole book. To check which model sizes suit your card in the first place, use the [VRAM calculator](/vram-calculator).

When the total does not fit, most runners move part of the model to your processor and system RAM instead of failing. It still works, only much more slowly. In Ollama, run `ollama ps` and look at the PROCESSOR column. Anything other than 100% GPU means part of the work has moved.

## How long a context do I really need?

For everyday chat, 4k to 8k tokens is enough. Long documents and code need 16k to 32k or more. The published configs list 40,960 tokens for Qwen3 8B and 131,072 for Llama 3.1, but those are ceilings and not recommendations. Sensible starting points:

- **Everyday chat and quick questions:** 4k to 8k.
- **Long conversations, or editing a chapter:** 16k.
- **Large documents:** 32k and above.
- **Coding agents and web research tools:** 64k or more, which is what Ollama recommends.

Check what your runner does by default as well. Ollama's [context length page](https://docs.ollama.com/context-length) says the default depends on your card: 4k below 24 GB of VRAM, 32k from 24 to 48 GB, and 256k above that. If a model keeps losing track of a long document on a mid-range card, a 4k default is a likely cause.

If you are short of memory, try these in order: lower the context length (in the Ollama app it is a slider in Settings), start a new chat for a new topic, set the cache to `q8_0`, then move to a smaller model. For long documents, a tool that searches the file and passes over only the relevant parts beats pasting in the whole thing. That method is called [RAG](/blog/what-is-rag-local-ai).

## Do I have to set this up in InnerZero?

No. InnerZero checks your hardware during setup and chooses a profile. That profile decides which model is installed and how much context it runs with, so the two are sized together. If you change your graphics card later, you can switch profile in Settings and see what it would download before you agree.

Long chats are helped by memory too. Useful facts are saved to a local database and brought back when they are relevant, so the model does not need your entire history in its context to remember your name or your project.

## Frequently asked questions

### Does a bigger context window make the model smarter?

No. It lets the model see more text at once, which helps with long documents and long chats. It does not improve reasoning, and filling a small model with far more text than the question needs can make its answers less focused.

### Does context use VRAM even when the chat is short?

Often, yes. Many runners reserve the full amount when the model loads, based on the context length you set. Lowering that setting frees memory even if you never type a long message.

### What happens if the context does not fit in VRAM?

Part of the model usually moves to the processor and system RAM, and replies slow down sharply. In Ollama, the `ollama ps` command shows how the work is split between GPU and CPU.

### Is 8 GB of VRAM enough for a 32k context?

Not with an 8B model at the default settings, because the model and cache together need about 9.4 GB. A smaller 3B or 4B model, or a compressed cache, makes it more realistic.

### How many words is an 8k context?

Around 6,000 English words, shared between your messages, any documents, the app's instructions and the reply. Code and other languages often use more tokens per word.

## Skip the maths

If you would rather not think about cache sizes, [download InnerZero](/download) for free and let it match the model and context to your hardware.
