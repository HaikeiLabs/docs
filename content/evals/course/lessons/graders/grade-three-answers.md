---
id: grade-three-answers
title: "Watch the grader score three answers"
description: "Compare three agent answers with their eval cases and grader results."
lede: "Pick a tab to see the case, what the model did, and what the grader says."
---

In the second tab, one wrong reply breaks two checks: it calls the forbidden lookup and leaves out the words "order id". That is still **one** failed case. The suite counts cases, not checks: this wrong model fails two of the eight cases, so its **pass rate**, the share of cases that passed, is 6 of 8, or 75%.

[widget:compare data=compare-graders]
