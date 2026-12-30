---
id: regression-or-flake
title: "Consistent miss or flake?"
description: "Use eval report results to distinguish a regression from a flaky case."
lede: "One case broke and others moved. This is how to tell a real change from noise."
---

A **flake** is a case that both passes and fails under the same settings: more than 0 passes but fewer than all of them. A **regression** is a behavior that passed reliably and now fails reliably.

So `compare` labels a case [[1]] `noise` if it is flaky on either side, because a case that flips can't prove a change. It labels a case [[2]] `regression` when it passed every attempt before and fails every attempt now. That's `refund-policy`. The extra pass from `edge-case`, 2 of 3 before and 3 of 3 now, is noise, not a fix: to trust it, run that case more times on the same profile.

```python title="report.py" marks="1=1;3=2"
if b["flaky"] or c["flaky"]:
    label = "noise"
elif b["passed"] and not c["passed"]:
    label = "regression"
elif not b["passed"] and c["passed"]:
    label = "fixed"
elif not b["passed"]:
    label = "still failing"
else:
    label = "unchanged"
```
