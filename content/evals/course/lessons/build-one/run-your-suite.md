---
id: run-your-suite
title: "Run your suite"
description: "Run an agent eval suite on your machine or try it in the browser."
lede: "You have a suite file. Run it on your machine, or try it in the browser first."
---

To run the file on your machine, you need two things besides the file. The first is the Agentware eval runner, which calls the model, grades each case and exits 0, 1 or 2 like the gate in Lesson 7. Install it as a one-off command with `uvx --from "haikeilabs-agentware[evals]" agentware-evals` (see [Run evals on your model](/agentware/guides/run-evals-on-your-model) for the full setup). The second is a **model profile** that points at your own OpenAI-compatible model server. Keep the server's URL and key in environment variables, never in the suite file.

To try it first, open the [eval builder in the Haikei Playground](https://playground.haikeilabs.com/evals). You write cases for a practice support agent and run them. Then the builder runs your suite against mutants, copies of the agent with one small bug each, and shows which mutant your cases miss. When the suite catches them, export it as the same kind of file.
