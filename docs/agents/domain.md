# Domain Docs

This repo uses a single-context layout. Engineering skills consume domain documentation as follows.

## Before exploring

- Read `GLOSSARY.md` at the repo root when it exists.
- Read relevant decisions in `docs/adr/` before working in the area they cover.
- When these documents are absent, proceed with the task. The `domain-modeling` skill creates them lazily when terminology or decisions are resolved; setup does not create placeholder domain docs.

## File structure

- `GLOSSARY.md`: shared project vocabulary.
- `docs/adr/NNNN-<decision>.md`: numbered architecture decisions.

The workspace configuration manages dependency settings for one application; there are no per-package domain contexts.

## Use the glossary vocabulary

Use defined domain terms in issue titles, proposals, hypotheses and test names. If a concept is missing, reconsider invented terminology or note the real gap for `domain-modeling`.

## Flag ADR conflicts

When a proposal contradicts an existing ADR, identify the decision and explain why reopening it is warranted instead of silently overriding it.
