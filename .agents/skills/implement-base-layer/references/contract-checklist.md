# Base Layer contract checklist

## Definition

- Player action loop and fun promise are stated.
- Start and end conditions are testable, or continuous simulation boundaries are explained.
- Target player skill and stress level are documented.

## Input

- Input is immutable and complete at run start.
- Preparation choices are represented as typed fields.
- Invalid combinations have explicit errors.

## Output

- Output contains facts, not retention decisions.
- Results are deterministic where the same seed/input should be deterministic.
- Random seed and relevant timing facts are captured when replay/debug requires them.

## Verification

- Success, failure, cancel and invalid input are tested.
- Base Layer runs with no registered retention capability.
- Performance-sensitive paths avoid allocation-heavy generic buses.

