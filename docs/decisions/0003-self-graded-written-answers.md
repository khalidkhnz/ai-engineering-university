# 0003: Self-graded written answers; no LLM grading

**Status:** accepted, 2026-12-19

**Context.** Interview-style answers cannot be graded by string matching. LLM grading would add an API dependency, cost and non-determinism.

**Decision.**

- Objective questions are auto-scored. Multiple-select gives partial credit, with wrong picks cancelling right ones.
- Short-answer and scenario questions show explicit criteria and a model answer after submission. The learner grades themselves: missed, partly right or got it.
- An attempt with ungraded written answers is _provisional_ and never counts toward mastery.

**Consequences.** Grading is transparent and offline. It depends on honest self-assessment, so criteria must be concrete and checkable. LLM-assisted grading can be added later as an optional service.
