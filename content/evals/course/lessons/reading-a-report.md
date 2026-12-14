---
id: reading-a-report
num: 6
title: "How do you read an eval report?"
seo_title: "How do you read an eval report? Regression or flake"
description: "Read an eval report case by case, not just by its pass rate. Compare each case with the baseline to tell a regression from a flake or a fix."
parts:
  - find-what-broke
  - regression-or-flake
mins: 5
updated: 2026-11-27
lede: "A pass rate can go up while an important case breaks. Read the report one case at a time and compare each case with the run before it."
quiz:
  q: The pass rate rose, but the refund case now fails 3 of 3 attempts after passing 3 of 3 before. Flake or regression?
  opts:
    - "A regression: it passed every attempt before and fails every attempt now"
    - "A flake: the overall score went up"
    - "Noise: the other cases cancel it out"
    - "Neither: 50% beats 41.7%"
  a: 0
  why: A flake mixes passes and failures under the same settings. Passing 3 of 3 before and failing 3 of 3 now is a consistent change, so it's a regression.
---

These are two saved reports for the same four cases, each run three times. The **baseline** is the earlier result you compare against, here the main branch. The candidate is the pull request.
