---
id: find-what-broke
title: "The score went up. What broke?"
description: "Compare eval reports by totals and by case to find what broke."
lede: "Compare the two reports, first by their totals and then by each case."
---

Add up the passes. Main passes 3 + 0 + 2 + 0 = 5 of 12 attempts, about 41.7%. The pull request passes 0 + 3 + 3 + 0 = 6 of 12, or 50%. The score went up, yet `refund-policy` went from 3/3 to 0/3. Each case counts the same in the average, so fixing the greeting hides a broken refund answer.

[widget:compare data=compare-reports]
