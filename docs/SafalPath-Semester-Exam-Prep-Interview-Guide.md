# SafalPath Semester Exam Prep and Subject Notes - Interview Guide

## Project pitch

The Semester Exam Prep area turns a semester list into a study plan. Learners can create subjects before grades or credits are known, add an exam date and syllabus units, track four revision actions, and open subject-linked notes. When results arrive, credits and grade points can be added to the same subject records to calculate term and cumulative GPA. The Notes page includes an offline starter library across multiple disciplines; learners can download a revision card or save it into personal notes.

## Feature walkthrough

1. Open Semester Exam Prep from the workspace navigation or dashboard.
2. Add a term and subjects. Credits and grade points may stay blank while planning.
3. Expand a subject plan, set its date, list syllabus units, and check off:
   - Break the syllabus into units.
   - Review or make subject notes.
   - Practise past-paper questions.
   - Complete a timed revision round.
4. Select Find notes for this subject. The Notes page opens with a subject search. Browse a matching card, download it, or save it into My notes.
5. Save the semester plan. Exam plan, revision progress, optional grades, and credits persist together.
6. Export the semester CSV to keep an offline copy of exam dates, topics, revision progress, and GPA inputs.

## Core interview questions

### 1. What problem does this feature solve?

It connects exam preparation and academic results in one subject-based plan. The learner can organize revision now and add marks later, instead of using the tracker only as a CGPA calculator.

**Cross-question:** Why put placement preparation and semester study in the same product?  
**Answer:** Students manage both goals with limited time. One profile and dashboard can make study and career next steps visible together while keeping subject planning distinct from placement tasks.

### 2. Walk through the semester exam-prep flow.

The learner creates a semester, adds a named subject, optionally sets an exam date and syllabus topics, and completes a four-step revision checklist. A subject action opens Notes filtered to that course. Save sends the term and course data to the authenticated semester endpoint.

**Cross-question:** Can someone start a plan before the university publishes a timetable?  
**Answer:** Yes. Subject and syllabus planning do not require an exam date, credits, or grade points. Those values can be added later.

### 3. How is the feature implemented across the stack?

React state in SemesterTracker manages terms and subjects. The page loads and saves through GET /user/semesters and PUT /user/semesters. The Express route validates and normalizes each term and course, then saves it on the authenticated Mongoose user document. The User model stores exam date, syllabus text, checklist IDs, credits, and grade points on each course.

**Cross-question:** Why store prep data on the course rather than a separate exam collection?  
**Answer:** The current MVP has a bounded per-user course list and one subject plan per term. Nesting keeps exam prep and grade data together. If we need assignments, multiple exam sittings, reminders, or analytics at scale, a separate subject/exam collection with stable IDs would be easier to query and update.

### 4. What validation protects the semester API?

The API limits a user to 20 terms and 40 courses per term, bounds term and course names, accepts only 4- or 10-point scales, validates optional credits and grade points, bounds syllabus text, and allowlists the four checklist IDs. A course name is required; credit and grade fields may be null.

**Cross-question:** What happens if someone sends an invalid checklist ID or too many courses?  
**Answer:** Unknown checklist values are discarded. Course and term arrays are capped, and invalid required fields or grade ranges return a 400 response.

### 5. Explain the revision checklist.

Each course has four stable checklist IDs. The UI displays a completion count and progress bar; toggling a step updates course state, and Save persists it. It is a lightweight learner-controlled measure, not an AI judgment of mastery.

**Cross-question:** Why exactly four steps?  
**Answer:** Four common stages create a clear minimum workflow without requiring a course-specific template. The next version could let learners customize steps or add unit-level tasks and spaced-repetition dates.

## Data and GPA questions

### 6. How is GPA calculated?

For graded courses with positive credits, term GPA is sum of grade points times credits divided by total credits. Cumulative GPA applies the same weighted formula over all included courses. Courses without a grade or credits remain in the exam plan but do not affect GPA.

**Cross-question:** Why use credit weighting?  
**Answer:** It gives courses with more academic credits proportionally more influence, which is the usual weighted-GPA model. The learner must still follow their institution's official rules.

### 7. How do mixed 4-point and 10-point scales display?

Each term keeps its own scale. If the cumulative set contains one scale, that scale is shown. If it contains multiple scales, 4-point grades are linearly normalized to 10 for a combined estimate. This is a convenience estimate; institutions may use nonlinear conversions or other policies.

**Cross-question:** Is that conversion an official transcript GPA?  
**Answer:** No. The UI labels it an estimate and tells users to confirm the official conversion with their academic office.

### 8. How do exam plans and GPA inputs persist together?

The PUT /user/semesters payload contains each term and its courses, including exam date, syllabus topics, checklist, credits, and grade points. The route maps only validated fields, assigns the semester array to the current authenticated user, and saves the document. The same response returns refreshed user and term data.

**Cross-question:** Can the user export without saving first?  
**Answer:** CSV export uses the current page state, so a user can download current edits. Save should be used to persist the plan to the account.

### 9. What is exported in the CSV?

The export includes semester, grading scale, subject, exam date, syllabus topics, completed-step count, credits, and grade points. Cells are quoted and values beginning with spreadsheet formula characters are prefixed to reduce CSV formula injection risk.

**Cross-question:** Why include syllabus text?  
**Answer:** It lets learners keep an offline copy of their revision topics. A future release could add a printable exam calendar and per-subject revision sheet.

## Subject-note library questions

### 10. What content does the starter note library provide?

The local studyNotes library provides concise revision cards across computing, business, science, quantitative, engineering, humanities, design, and research topics. Cards combine key points with an exam-check question. They work without an AI key.

**Cross-question:** Are notes personalized to each university syllabus?  
**Answer:** Not yet. They are general revision starters. Learners should check facts and coverage against course material. Institution and syllabus mapping is a future feature.

### 11. How does a subject link find relevant notes?

The semester page navigates to /notes?subject=... . Notes reads the query string and uses it to filter the subject library and saved notes. A subject-chip row also lets the learner change the query. Search checks subject, title, body, and tags.

**Cross-question:** What happens if a subject has no exact library match?  
**Answer:** The page shows an empty-match message and the learner can clear the search or choose a category. A next step is aliases, degree-specific mapping, and topic-level search instead of relying on text matching.

### 12. What happens when a learner saves a starter note?

The app posts the selected title, content, type, and subject/revision tags to POST /user/notes. The authenticated user document stores it with their notes. The saved card is then available in My notes for later search and download.

**Cross-question:** Why save a copy instead of only bookmarking the library card?  
**Answer:** A copy makes the note part of the learner's personal library so they can find, edit, tag, and download it with their own notes. A future library-version field could preserve source attribution and update behavior.

### 13. How do downloads work?

The browser creates a Blob and a temporary object URL. Revision notes download as Markdown; code snippets download as text. Semester planning exports as CSV. This keeps small downloads client-side and avoids creating a file-storage service for generated text.

**Cross-question:** What if the note is large or contains images?  
**Answer:** Current starter notes are text-only. Large files or media would need a storage service and upload/download authorization rather than a browser-created Blob.

## Product, accessibility, and tradeoff questions

### 14. How does the UI work on smaller screens and in both themes?

The subject-prep fields and note cards collapse to one column on narrow viewports. Text and surfaces use shared theme variables. Workspace navigation can be hidden from the top bar; navigation and content have independent scroll areas. The hide/show button has an accessible label and expanded state.

**Cross-question:** Does hiding navigation hide access to it permanently?  
**Answer:** No. The top-bar toggle stays visible and restores the menu. The preference is remembered in local storage.

### 15. How do you keep color contrast readable?

Primary text uses theme-aware foreground tokens, secondary copy uses a higher-contrast muted token, and dark-mode overrides adjust navigation, inputs, focus states, and card surfaces. Active navigation uses a high-contrast green background with white text.

**Cross-question:** How would you verify accessibility?  
**Answer:** Check both themes at desktop and mobile sizes, test keyboard-only navigation and focus indicators, use a contrast analyzer for foreground/background pairs, and run a screen-reader pass for labels, checkboxes, progress, and status messages.

### 16. Why are notes curated locally instead of generated by AI?

The core revision library is deterministic and works offline, has predictable content, and does not require an API key or wait for generation. AI could help create syllabus-specific notes, but generated content needs grounding, citations, review, and clear provider/error states.

**Cross-question:** How would you add AI notes safely?  
**Answer:** Accept learner-provided syllabus topics, show a draft before saving, label model-generated content, cite course sources when available, limit response size, handle provider errors, and require the learner to verify the result.

### 17. How is user data protected?

The semester and notes routes require auth middleware. API code bounds values and allowlists checklist IDs. The local note library needs no provider key. The data belongs to the authenticated user document.

**Cross-question:** What production hardening remains?  
**Answer:** Return safe user DTOs, validate request schemas consistently, add rate limiting, review CORS and token/XSS defenses, define data retention, and add integration coverage for authorization and persistence.

### 18. What are the known limits?

The note collection is a starter set, not a complete textbook or university syllabus. Text matching can miss custom course aliases. Exam reminders are stored dates, not push notifications. The checklist is self-reported. GPA conversion across scales is only an estimate.

**Cross-question:** What would you prioritize next?  
**Answer:** Add syllabus import and topic matching, aliases and curriculum packs, a revision calendar with reminders, unit-level progress, and a printable study timetable.

## Demo script

- Add a term and subject with blank grades and credits.
- Set an exam date and add three syllabus units.
- Complete two revision steps and show the progress indicator.
- Open subject notes, download a card, and save another to My notes.
- Add credits and a grade point; explain the weighted GPA.
- Export CSV and show that exam preparation and GPA fields are included.

## Closing answer

The feature starts with the student's real workflow: prepare for the exam first, then enter results when they exist. It keeps revision steps, topic notes, and GPA inputs linked to the same subject while making the current limits explicit.

