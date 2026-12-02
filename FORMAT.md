# Question Bank JSON Format

Use this format for standalone question-bank files, such as a future summatives
and assessments bank. Save the file as UTF-8 JSON.

## File structure

The root value is an object containing a schema version and a `questions` array:

```json
{
  "schemaVersion": 1,
  "questions": [
    {
      "id": 422,
      "type": "single",
      "q": "Which HTTP method is commonly used to retrieve a resource?",
      "options": ["POST", "GET", "PATCH", "DELETE"],
      "answer": [1],
      "explanation": "",
      "module": "Summative 1"
    }
  ]
}
```

JSON does not allow comments or trailing commas.

## Common fields

Every question must include:

| Field | Type | Requirements |
| --- | --- | --- |
| `id` | integer | Positive and stable for the question. IDs must not collide with other banks. DevNet uses IDs 1–421, and the assessment bank uses 422–578. Use IDs starting at 579 for future questions. |
| `type` | string | One of `single`, `multi`, or `match`. |
| `q` | string | The question text. Do not include HTML. The app numbers questions when displaying them. |
| `module` | string | A non-empty bank/category label, such as `Summative 1` or `Assessment 2`. |
| `explanation` | string | Explanation shown after checking the answer. Use `""` when there is no explanation. |

## Single- and multiple-select questions

For `single` and `multi` questions, provide:

| Field | Type | Requirements |
| --- | --- | --- |
| `options` | array of strings | At least two choices. Keep option text unique within the question. |
| `answer` | array of integers | Zero-based indexes into `options`. `single` must have exactly one index; `multi` must have more than one. |

The answer indexes refer to the original `options` order. The app may shuffle
the displayed choices without changing those indexes.

```json
{
  "id": 423,
  "type": "multi",
  "q": "Which two are valid examples?",
  "options": ["Example A", "Example B", "Example C", "Example D"],
  "answer": [0, 2],
  "explanation": "Examples A and C meet the stated criteria.",
  "module": "Summative 1"
}
```

## Matching questions

For `match` questions, provide `pairs` instead of `options` and `answer`.
Each pair's `right` value is the correct match for its `left` prompt.
Rows with identical `left` prompts are interchangeable slots in a category.
Their answers may be entered in any order within that category, but each
answer must be used once. For example, two `application layer` rows accept
either ordering of the two application-layer descriptions.

| Field | Type | Requirements |
| --- | --- | --- |
| `pairs` | array of objects | Each object has string fields `left` and `right`. Keep `right` values unique. |
| `distractors` | array of strings | Optional extra choices. Do not duplicate a `right` value. |

```json
{
  "id": 424,
  "type": "match",
  "q": "Match each term with its description.",
  "pairs": [
    { "left": "Term A", "right": "Description A" },
    { "left": "Term B", "right": "Description B" }
  ],
  "distractors": ["Description C"],
  "explanation": "",
  "module": "Summative 1"
}
```

## Exhibits and images

For a text, code, or diagram-description exhibit, add an optional string field
named `exhibit` to the question object. The current app displays this as
preformatted text.

Image exhibits and answer diagrams are currently kept in the HTML's
`EMBEDDED_IMAGES` object, keyed by question ID, rather than in the question JSON:

```js
EMBEDDED_IMAGES["422"] = {
  exhibit: "https://example.com/exhibit.png",
  answer: "https://example.com/answer.png"
};
```

Use only the keys needed; `answer` is optional. Adding image fields directly to
a JSON question requires updating the app to read those fields.

## Assessment grouping and duplicate references

`question-banks/assessments.json` follows this schema and adds a `banks` array.
Each bank has a `module`, `label`, `questionIds` for its unique questions,
`references` for questions already owned by another assessment or DevNet, and
a `needsReview` count. A reference contains `questionId`, `collection`
(`reviewer` or `assessments`), `module`, and `question` for traceability.
References are internal metadata and are not displayed in the UI or included as
additional quiz entries. Banks without playable questions are hidden in the UI.

Each imported question also has a `sources` array containing `source` (filename),
`number` (original question number or ID), and `assessment`. Preserve these
appearances when merging duplicates. Give each new question exactly one `module`;
record other appearances as sources and bank references.

`question-banks/import-report.json` preserves the import decisions, excluded
incomplete question, and source answer disagreements. Compare stems, choices,
answers, code/exhibits, and matching pairs before merging; similar topics alone
do not establish a duplicate. Keep existing IDs stable.

Run `node scripts/build-assessments.cjs` after editing the maintained bank.
The generated JSON script in `index.html` keeps both file opening and static
hosting functional without fetching a local JSON file. Use
`node --test tests/assessments.test.cjs` to verify integrity and the embedded copy.
