# READER_ENGINE_SPECIFICATION.md — SavvyPro reference (Phase 2, §C)

The reading experience is **not** a generic document viewer. In the reference it is the
EzyCourse **course watch** surface:

```
/student/courses/[course_id]/watch/[lesson_id]
```

Route chunk: `pages/student/courses/[course_id]/watch/[lesson_id]-b1d9c899689dbcfc.js`
(3,962 B) + shell `…/watch-7119aadcfa45a9fb.js` (6,412 B). The watch UI lives in the
shared app chunk (`pages/_app-9827b16a263d916d.js`) and the compiled CSS
(`bba21c04c9008d1b.css`). No separate epub/pdf reader is evidenced — text, pdf and
audio lessons are rendered inside this watch page.

> Evidence discipline: every behaviour below is tagged **[observed]** (CSS rule, route
> chunk, Redux reducer, or captured DOM) or **[inferred]** (route/state shape only).
> Items with no evidence are listed in §12 as NOT-EVIDENCED and must not be invented.

---

## 1. Page layout [observed]

Three regions:

```
┌──────────────────────────────────────────────────────────────────┐
│ _criClmMnu  fixed top bar, height 56px, background #00192a        │
│   logo 170×33 | course title (1 line, max-width 500px) | progress │
│   circle 35×35 | close (30×30)                                   │
├───────────────┬──────────────────────────────────────────────────┤
│ _criClmSdbr   │ _criClm_content                                  │
│ top:56px      │ margin-left:400px                                │
│ height:       │ background:#fff                                  │
│ calc(100vh-56)│ overflow:auto                                    │
│ overflow:auto │ padding-bottom:74px; margin-top:72px             │
│               │ (student variant: margin-top:110px,              │
│               │  height:calc(100vh - 130px))                     │
│ chapter list  │  ┌────────────────────────────────────────────┐  │
│ + lessons     │  │ lesson title (_lesson_title, border-bottom)│  │
│ + progress    │  │ player / text / pdf / quiz / assignment    │  │
│ + search      │  │ countdown + download box                    │  │
│               │  └────────────────────────────────────────────┘  │
└───────────────┴──────────────────────────────────────────────────┘
```

Legacy variant `_course_watch_content`: `margin-left:23.75rem (380px)`,
`padding:56px 0 94px`, and a second rule `padding-top:90px; padding-bottom:94px`.

## 2. State model [observed — `courseWatch` Redux store]

```js
courseWatch: {
  enrollment: {}, course: {}, author: {},
  chapters: [], prerequisite_lesson: {}, lessons: {},
  currentLesson: {}, currentVideLessonProgress: 0,
  multiLessons: [], popup: { visible, status, message },
  motivationPopup: { visible, singleData, type_modal: 'badge' },
  quiz: { current_question, active_index, all_results, all_submission,
          isSubmitable, tim… }
}
```

Reducers observed: `toggleChapterMenu` (chapter accordion), `setVideLessonProgress`,
`setNextLessonUrl`, `setCurrentSubtitle`, `setVideoSubtitles`, `updatePopup`,
`updateMotivationPopup`, `setQuestionLists`, `setCurrentSubmission`,
`is_lesson_multiple` / `multi_lessons`.

## 3. Chapter navigation [observed]

- Chapter header `_criClmSdbr_itm_top`: `justify-content:space-between; cursor:pointer;
  background:#f7f9fa; padding:16px`.
- Chapter item `_criClmSdbr_itm`: `border-bottom:1px solid #d1d7dc`.
- Accordion: `toggleChapterMenu({chapterID})` toggles `lessons[chapterID].open`.
- Sidebar search/filter: antd select, `border:1px solid #caccd6`, `font-size:16px`,
  selection item `color:rgba(0,0,0,.85); font-weight:500`.
- Sidebar tabs: `.course_watch_sidebar_tabs` (antd tabs, ink bar `--ezyPrimary`).

## 4. Lesson list [observed]

- Lesson row `_criClmSdbr_lsn_lst`: `position:relative; border-radius:6px;
  padding:12px 7px 12px 53px; margin-bottom:3px; transition:all .3s ease; cursor:pointer`.
- Timeline connector: `before { width:2px; height:72%; background:#94959b; left:29px; top:30px }`.
- Active row: `after { background:#d1d7dc; left:0; top:7px; width:100%; height:100% }`.
- Hover row: `after { background:hsla(0,3%,70%,.15) }`.
- Lesson number `_criClmSdbr_itm_lsn_num`: `line-height:19px; margin-right:20px;
  font-weight:500; font-size:15px; color:#4c4c4b`.
- Lesson meta `_criClmSdbr_lsn_btm_li`: `margin-right:7px; font-size:12px; font-weight:600`.
- Lock `_criClmSdbr_lsn_lock`: `position:absolute; left:3px; top:-3px` (svg 14×13).

## 5. Progress [observed]

- Progress ring `_criClmSdbr_prcntgCrcl`: `width:1.5rem; height:1.5rem; border-radius:50%;
  position:absolute; left:0`; segment `_one` `background:#7ed321; transform:rotate(23.4deg)`;
  mask `_two` `width:1.25rem; height:1.25rem`.
- Completion check `_chemark_done`: `width:20px; height:20px; border-radius:50%;
  background:green; position:absolute; left:0; top:0`; svg 13×13, fill white.
- Top-bar progress `_criClmMnu_progress .ant-progress`: `35×35`, text 10 px white.
- Locked lesson visual: `_course_watch_lock { opacity:.5 }`.

## 6. Content players [observed by class family + lesson-type census]

Lesson-type census across 32 courses / 305 chapters / 1106 lessons: **video 324,
asgmt 443, text 185, audio 135, download 11, pdf 2, quiz 6.**

| Type | Evidence | Rendering |
|---|---|---|
| Video | `_criClm_vdo`, `_criClm_box1_vdo` (380 px poster, radius 6 px, overlay `#21111d` 0.8), `_criClm_box1_vdo_icon` (48×48 `--primary`), Bunny `iframe.mediadelivery.net/embed/…?autoplay=false` | HTML5/Bunny embed |
| Text | `_lesson_title` (border-bottom `#d4d4d4`) + prose | rich text |
| Audio | lesson type `audio`; media player | `<audio>` |
| PDF | `_course_watch_pdf { padding:16px; margin:0 auto }` | embedded PDF viewer |
| Download | `_criClm_box1_asgmnt_dwlndBox { border:1px solid #e5e5e5; padding:15px }` | download link |
| Assignment | `_criClm_box1_asgmnt_titl_crd { padding:20px; background:#f2f3f5 }`, text 15 px | assignment prompt + submission |
| Quiz | `_quiz_course_area`, `_criClm_box_quiz_nav_ul`, `courseWatch.quiz` | quiz player |

Multi-lesson: `is_lesson_multiple` → `multiLessons` (`_course_watch_multi` flex column,
gap 24 px).

Subtitles: `setCurrentSubtitle` / `setVideoSubtitles`, `currVideo.textTrack`.

## 7. Countdown / download [observed]

- `_couse_watch_countdown_inner`: `background:#fff; box-shadow:0 1px 4px rgba(0,0,0,.16);
  padding:20px; max-width:60%; border-radius:8px`; inner variant `max-width:80%`.
- Timer list: `display:flex; gap:20px`; item `70×70; background:var(--primary);
  border-radius:8px`; title 20 px/600 white; para 14 px `#efefef`.
- Download area box `_couse_watch_countdown_inner_download_area_box`: `190×70;
  background:#f4f3f3; box-shadow:0 1px 3px 0 rgb(0 0 0/2%), 0 0 0 1px rgba(27,31,35,.15);
  cursor:pointer`; label 16 px/500 `--primary`.
- Download para 16 px/500, margin-bottom 20 px.

## 8. Preferences [observed / not observed]

| Preference | Status |
|---|---|
| Subtitle track | **observed** (`setCurrentSubtitle`) |
| Video progress | **observed** (`currentVideLessonProgress`) |
| Font size | **not observed** (fontSize tokens are countdown/typography settings) |
| Reading theme / dark mode | **not observed** |
| Line spacing / alignment | **not observed** |
| Bookmarks | **not observed** (icon only) |
| Highlighting | **not observed** |
| Search within book | **not observed** |
| Keyboard shortcuts | **not observed** |

## 9. Persistence [observed]

- Per-lesson progress stored (`currentVideLessonProgress`, `_chemark_done`,
  `setVideLessonProgress`) — server-side progress (lesson_progress).
- Enrollment gates access (`enrollment`, `prerequisite_lesson`).
- Countdown derives from `enrollment_days`.

## 10. Mobile behaviour [observed in CSS media queries]

- The watch layout is fixed-sidebar by default; `_criClmSdbr_close` is `display:none`
  unless `_crtCrse_sidebr_open` / `_stdntPrfl_lft_show` — i.e. the sidebar collapses to
  an off-canvas drawer on small screens.
- Content margin/padding collapse at the responsive breakpoints (576/768/992/1200/1400).
- No dedicated mobile reader template is evidenced.

## 11. Loading / empty / error states [observed]

| State | Evidence |
|---|---|
| Locked lesson | `_criClmSdbr_lsn_lock` icon, `_course_watch_lock{opacity:.5}` |
| Popup | `popup { visible, status, message }` |
| Motivation popup | `motivationPopup { visible, singleData, type_modal }` |
| Quiz | `courseWatch.quiz` (results, submissions, `isSubmitable`) |
| Empty | antd `ant-empty` (footer `margin-top:16px`) |
| Error | `popup.status`/`message` |

## 12. NOT-EVIDENCED (do not implement)

Font-size control · reading themes · bookmarks · highlighting · in-book search ·
keyboard shortcuts · page-turn animation · annotations · note-taking · sleep timer ·
speed control (`lesson_speed` count = 0).

## 13. Gap vs the current lena build

| Requirement | lena now | Gap |
|---|---|---|
| Route `/student/courses/[course_id]/watch/[lesson_id]` | `/dashboard/course/[courseId]/lesson/[lessonId]` | different route + no sidebar |
| 400 px left sidebar with chapter accordion | none | **critical** |
| Chapter accordion (`toggleChapterMenu`) | accordion UI exists (`Accordion.tsx`) | not wired to watch |
| Progress ring 1.5 rem + check 20 px | `LessonProgress.tsx` | different visuals |
| antd-style top menu 56 px `#00192a` | `AppSurface`/`Header` | different |
| 7 lesson-type players | `LessonPlayer.tsx` (7 types claimed) | not reference layout |
| Countdown/download box | none | **missing** |
| Multi-lesson | none | **missing** |
| Subtitles | none | **missing** |
| Motivation popup | none | **missing** |
| Book reader as watch page | `/read/[slug]` chapter list | **critical** |

## 14. Acceptance criteria for Phase 7

1. Route `/student/courses/:courseId/watch/:lessonId` renders the watch layout.
2. Sidebar 400 px (380 px legacy) with chapter accordion + lesson rows + progress ring.
3. Top menu 56 px `#00192a` with logo, title, 35 px progress, close.
4. Content region margin-left 400 px, white, padding-bottom 74 px.
5. All 7 lesson types render.
6. Countdown + download box render.
7. Chapter toggle, lesson select, mark-complete, next-lesson, subtitles, multi-lesson.
8. Progress persists; prerequisite lock and `_course_watch_lock` opacity.
9. Mobile: sidebar collapses to drawer.
10. No invented features from §12.