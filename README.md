# devnet-finals-reviewer

**Compiled question bank from NetAcad (ty [ITexams.net](https://itexamanswers.net/devnet-associate-v1-0-exam-answers-full-labs-instruction.html))** 

> Disclaimer: Some questions may have been omitted or duplicated. This is due to my agent**s** burning out and running out of tokens. 

Contains all 421 question occurrences from the 19 source PDFs:
- DevNet Associate (Version 1.0) - Module 1 Exam Answers
- DevNet Associate (Version 1.0) - Module 2 Exam Answers
- DevNet Associate (Version 1.0) - Module 3 Exam Answers
- DevNet Associate (Version 1.0) - Module 4 Exam Answers
- DevNet Associate (Version 1.0) - Module 5 Exam Answers
- DevNet Associate (Version 1.0) - Module 6 Exam Answers
- DevNet Associate (Version 1.0) - Module 7 Exam Answers
- DevNet Associate (Version 1.0) - Module 8 Exam Answers
- DevNet Associate (Version 1.0) - Course Final Exam Answers
- DevNet Associate (Version 1.0) - Practice Final Exam Answers
--- 
- DevNet Associate 1.2.3 Quiz - Linux Review (Answers)
- DevNet Associate 1.3.4 Quiz - Python Review (Answers)
- 2.3.2 Module 2: The DevNet Developer Environment Quiz (Answers)   
- 3.7.2 Module 3: Software Development and Design Quiz (Answers)   
- 4.9.3 Module 4: Understanding and Using APIs Quiz (Answers)   
- 5.7.2 Module 5: Network Fundamentals Quiz (Answers)   
- 6.6.2 Module 6: Application Deployment and Security Quiz   
- 7.8.2 Module 7: Introduction to Automating, Developing, and Deploying Applications with Cisco Quiz (Answers)   
- 8.8.4 Module 8: Cisco Platforms and Development Quiz (Answers)

For the JSON structure to use when adding another question bank, see
[FORMAT.md](FORMAT.md).

## Summatives & Assessments

Open `index.html` directly in a browser. The assessment tab includes these unique
questions after comparing all six supplied files with the DevNet collection:

| Assessment | New questions |
| --- | ---: |
| Summative Assessment 2 | 38 |
| Summative Assessment 3 | 44 |
| Summative Assessment 4 | 21 |
| Midterm Assessment | 42 |
| Formative Assessment 5 | 12 |
| Formative Assessment 6 | 0 |
| **Total** | **157** |

Each question has one home. The bank selector shows only banks with playable
questions; duplicate references are kept in the data files for traceability.
All 26 Formative Assessment 6 questions are already covered in DevNet, so that
assessment is hidden from the UI. The two SA4 files describe the same 40
questions; the corrected reviewer supplies their readable text and answer key.
The SA3 reviewer's `also` entries preserve its 50 summative appearances.

The maintained bank is [assessments.json](question-banks/assessments.json).
[import-report.json](question-banks/import-report.json) accounts for all 392 source
appearances, including declared duplicates, reviewed paraphrases, and canonical
question IDs. It records four answer-key disagreements with the existing DevNet
bank; the existing keys were retained. One incomplete Formative Assessment 5
question, which omits the NETCONF element it asks about, is retained in the report
and excluded from scoring. Source notes marking inferred or estimated answers
are preserved. This import does not independently verify every answer.

Both tabs support practice, study mode, search, custom quizzes, flags, shuffling,
completion summaries, and retries. Their saved progress is separate, and the
original DevNet IDs and progress are preserved.

The **Summatives and Midterm** tab groups the imported assessment questions.
The compact layout puts the question first. Choose an assessment or module from
the bank selector and use the numbered grid in the collapsible left sidebar. The
sidebar button beside the app title opens or closes it; on mobile it opens as an
overlay drawer. Open **Tools** for search, filters, and practice options.
Score, question count, answered, incorrect, and flagged totals sit beside the
shuffle buttons in the toolbar and follow the selected bank or custom quiz.
The toolbar wraps on smaller screens. The bank selector,
shuffle buttons, and Tools menu remain at the top. Keyboard shortcut hints for
arrow keys, 1–6, Enter, and F appear below the question.
After checking an answer,
source tags identify its assessment (such as SA2, FA5, or Midterm) or DevNet bank.
Desktop sidebar visibility is remembered.

After editing the bank, refresh the offline copy embedded in the HTML:

```sh
node scripts/build-assessments.cjs
node scripts/build-assessments.cjs --check
node --test tests/assessments.test.cjs tests/matching.test.cjs
```

