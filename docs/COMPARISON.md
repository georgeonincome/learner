# COMPARISON.md — layout comparison (no screenshots)

Captured reference HTML+CSS from `_reference/site` vs Lena templates at five breakpoints.
Tolerance: ±4px on bounding boxes and computed font size. Brand colour/copy/images may differ.

| Template | Width | Status | Sections (ref/lena) | Max box Δ | Max type Δ | Notes |
|---|---:|---|---|---:|---:|---|
| home | 375 | FAIL | 10/10 | 582 | 22 | max box delta 582px; max type delta 22px |
| home | 768 | FAIL | 10/10 | 320 | 10 | max box delta 320px; max type delta 10px |
| home | 1024 | FAIL | 10/10 | 1052 | 9 | max box delta 1052px; max type delta 9px |
| home | 1280 | FAIL | 10/10 | 1096 | 9 | max box delta 1096px; max type delta 9px |
| home | 1536 | FAIL | 10/10 | 1096 | 9 | max box delta 1096px; max type delta 9px |
| catalog | 375 | FAIL | 6/6 | 4159 | 10 | max box delta 4159px; max type delta 10px |
| catalog | 768 | FAIL | 6/6 | 1973 | 10 | max box delta 1973px; max type delta 10px |
| catalog | 1024 | FAIL | 6/6 | 1086 | 16 | max box delta 1086px; max type delta 16px |
| catalog | 1280 | FAIL | 6/6 | 876 | 16 | max box delta 876px; max type delta 16px |
| catalog | 1536 | FAIL | 6/6 | 680 | 16 | max box delta 680px; max type delta 16px |
| course-detail | 375 | FAIL | 40/0 | 999 | 999 | section count ref=40 lena=0; section order ref=[section,section,section,section,section,section,section,section,section,section,section,section,section,section] |
| course-detail | 768 | FAIL | 40/0 | 999 | 999 | section count ref=40 lena=0; section order ref=[section,section,section,section,section,section,section,section,section,section,section,section,section,section] |
| course-detail | 1024 | FAIL | 40/0 | 999 | 999 | section count ref=40 lena=0; section order ref=[section,section,section,section,section,section,section,section,section,section,section,section,section,section] |
| course-detail | 1280 | FAIL | 40/0 | 999 | 999 | section count ref=40 lena=0; section order ref=[section,section,section,section,section,section,section,section,section,section,section,section,section,section] |
| course-detail | 1536 | FAIL | 40/0 | 999 | 999 | section count ref=40 lena=0; section order ref=[section,section,section,section,section,section,section,section,section,section,section,section,section,section] |
| books | 375 | FAIL | 14/14 | 247 | 2 | max box delta 247px |
| books | 768 | FAIL | 14/14 | 611 | 2 | max box delta 611px |
| books | 1024 | FAIL | 14/14 | 1707 | 2 | max box delta 1707px |
| books | 1280 | FAIL | 14/14 | 1425 | 2 | max box delta 1425px |
| books | 1536 | FAIL | 14/14 | 1408 | 2 | max box delta 1408px |
| blog | 375 | FAIL | 2/0 | 999 | 0 | section count ref=2 lena=0; section order ref=[section,section] lena=[]; max box delta 999px |
| blog | 768 | FAIL | 2/0 | 999 | 4 | section count ref=2 lena=0; section order ref=[section,section] lena=[]; max box delta 999px |
| blog | 1024 | FAIL | 2/0 | 999 | 4 | section count ref=2 lena=0; section order ref=[section,section] lena=[]; max box delta 999px |
| blog | 1280 | FAIL | 2/0 | 999 | 4 | section count ref=2 lena=0; section order ref=[section,section] lena=[]; max box delta 999px |
| blog | 1536 | FAIL | 2/0 | 999 | 4 | section count ref=2 lena=0; section order ref=[section,section] lena=[]; max box delta 999px |
| auth | 375 | FAIL | 1/1 | 363 | 4 | max box delta 363px |
| auth | 768 | FAIL | 1/1 | 363 | 3 | max box delta 363px |
| auth | 1024 | FAIL | 1/1 | 363 | 0 | max box delta 363px |
| auth | 1280 | FAIL | 1/1 | 363 | 0 | max box delta 363px |
| auth | 1536 | FAIL | 1/1 | 363 | 0 | max box delta 363px |
| about-us | 375 | FAIL | 2/2 | 76 | 0 | max box delta 76px |
| about-us | 768 | FAIL | 2/2 | 76 | 0 | max box delta 76px |
| about-us | 1024 | FAIL | 2/2 | 76 | 0 | max box delta 76px |
| about-us | 1280 | FAIL | 2/2 | 76 | 0 | max box delta 76px |
| about-us | 1536 | FAIL | 2/2 | 76 | 0 | max box delta 76px |
| contact-us | 375 | FAIL | 4/4 | 95 | 0 | max box delta 95px |
| contact-us | 768 | FAIL | 4/4 | 95 | 0 | max box delta 95px |
| contact-us | 1024 | FAIL | 4/4 | 86 | 0 | max box delta 86px |
| contact-us | 1280 | FAIL | 4/4 | 86 | 0 | max box delta 86px |
| contact-us | 1536 | FAIL | 4/4 | 86 | 0 | max box delta 86px |
| testimonials | 375 | FAIL | 7/7 | 326 | 25 | max box delta 326px; max type delta 25px |
| testimonials | 768 | FAIL | 7/7 | 113 | 12 | max box delta 113px; max type delta 12px |
| testimonials | 1024 | FAIL | 7/7 | 76 | 0 | max box delta 76px |
| testimonials | 1280 | FAIL | 7/7 | 76 | 0 | max box delta 76px |
| testimonials | 1536 | FAIL | 7/7 | 76 | 0 | max box delta 76px |

Summary: 0 PASS / 45 cells.
