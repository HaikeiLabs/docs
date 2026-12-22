---
id: run-your-suite
title: "Run your suite"
lede: "You have a suite file. Run it on your machine, or try it in the browser first."
---

To run the file on your machine, you need two things besides the file. The first is the Agentware eval runner, which calls the model, grades each case and exits 0, 1 or 2 like the gate in Lesson 7. Until the runner ships as a package, clone the Agentware repository and run `python -m evals.main` from its `python` folder. The second is a **model profile** that points at your own OpenAI-compatible model server. Keep the server's URL and key in environment variables, never in the suite file.

To try it first, open the [eval builder in the Haikei Playground](https://playground.haikeilabs.com/evals). You write cases for a practice support agent and run them. Then the builder runs your suite against mutants, copies of the agent with one small bug each, and shows which mutant your cases miss. When the suite catches them, export it as the same kind of file.
