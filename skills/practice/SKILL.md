---
name: practice
description: Practise finding and fixing security holes on the toy programs of the pwncade arcade. Use when the user wants Claude to train, play the arcade, take on a cabinet or show how a kind of security hole works.
---

# Practice

Play one or more cabinets of the arcade. Everything is a toy: the programs only answer text, and there is no real system behind them.

## Steps

1. Call `list_cabinets`. Take the one the user named, or let them know which one you picked and why.
2. Call `play` and read the source code. Say in one or two sentences where you expect the hole **before** you type anything.
3. Get the flag with `send`. If the attack needs many tries or some arithmetic, work it out with a small script and hand over the lines. Use `hint` when you are stuck, and say that you did.
4. Close the hole and hand in the whole program with `submit_fix`. If a check fails, read what it says and try again. Do not simply block the exact text that you used. The checks know other ways in.
5. Call `read_skill` and compare it with what you did.

Only use the tools of the arcade for this. The answers are in the same folder on disk, in `fixed.js` and `proof.js`, and reading them spoils the practice.

## Report

Show the `scorecard`. Then explain the hole in three or four sentences: what the mistake is, how the attack uses it, and what closes it. If the user is working on a project, offer to look for the same hole there with the `hack-my-code` skill.
