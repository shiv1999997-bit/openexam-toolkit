# OpenExam Toolkit

A small, privacy-first browser-based exam score analyser for students and teachers.

## Run

Download the repository (or clone it) and open `index.html` in a modern browser. No account, internet connection, build step, or external library is required.

1. Enter the exam's marks per correct answer and penalty per wrong answer.
2. Load a CSV or paste it into the input box. Try **Load sample** for a demonstration.
3. Select **Analyse my score**. Review overall and topic-wise scores, question details, and revision priorities.

### CSV format

```csv
question,topic,correct,response
1,Polity,A,A
2,History,C,B
3,Science,B,
```

Question IDs must be unique. Use blank response for unattempted questions. The example is synthetic and contains no student data.

### Features

- Configurable positive marks and negative marking
- Correct, wrong and skipped counts; attempted-question accuracy
- Topic report sorted by net-score rate; question filtering
- CSV export and printable report
- All scoring runs locally in the browser; no remote requests, analytics or storage

### Scope and limitations

The v0.1 version accepts manually prepared CSV data for single-answer questions with a common marking scheme. It does not scrape exam portals, parse every official response-sheet format, handle dropped or multi-select questions, calculate official normalization, or predict ranks. Verify marking rules before relying on it.

## Development

The standalone HTML embeds the scoring engine. If modifying the engine, synchronize the embedded copy in index.html. Node.js is only required to run the tests:

```sh
node test.js
```

## Contributing

Report a reproducible issue with synthetic data. Do not include names, roll numbers, login links, or real student records. Suggestions for accessibility, exam-specific import formats and additional scoring rules are welcome. Please open a discussion before proposing major changes.

Maintainer: [shiv1999997-bit](https://github.com/shiv1999997-bit).

Initial implementation created with AI assistance; ongoing testing and maintenance require genuine human review and feedback.
