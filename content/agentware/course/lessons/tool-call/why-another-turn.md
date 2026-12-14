---
id: why-another-turn
title: "Why does the model need another turn?"
lede: "You gave the model a weather function. Now follow what your program sends and gets back, one request at a time."
---

The first reply can ask for the weather. To use the result in its answer, the model needs a second request from your program. Each request to the model counts as one **lap** of the loop.

Press play and follow the arrows from the model to your code and back. Switch from Claude to GPT-OSS and watch the lap count. In this recording Claude asks for both cities together, while GPT-OSS asks for one city per turn and takes an extra lap.

[widget:cycle]
