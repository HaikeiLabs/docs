---
id: read-per-case-counts
title: "One lookup can hide a wrong argument"
description: "Read per-case eval counts to see what model averages leave out."
lede: "You compared four profiles. Their averages leave something out."
---

The weak profile's lookup runs every time, but with ORD-000 instead of ORD-123. A lookup that runs isn't a lookup that's right: only the `args` check sees the wrong order. The flaky profile clears 80% overall, yet its `faq` case passed 2 of 3. Look at the per-case counts, not just the average.
