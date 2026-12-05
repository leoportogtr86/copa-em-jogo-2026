## ADDED Requirements

### Requirement: Complete knockout structure
The system SHALL represent the round of 32, round of 16, quarter-finals, semi-finals, third-place match, and final.

#### Scenario: User opens the bracket
- **WHEN** valid knockout data is available
- **THEN** every knockout match appears in its official round with match number, participants or placeholders, status, and result when available

### Requirement: Undetermined participants
The system SHALL display provider-supplied official placeholders for knockout participants that are not yet known and SHALL NOT infer future participants in the client.

#### Scenario: Knockout slot is unresolved
- **WHEN** the provider has not confirmed a participant
- **THEN** the bracket displays the official slot placeholder instead of a guessed team

#### Scenario: Participant becomes official
- **WHEN** a newer valid update assigns a team to the slot
- **THEN** the placeholder is replaced by that team and the affected match is revalidated

### Requirement: Winner progression
The system SHALL reflect winner progression only from validated provider data.

#### Scenario: Knockout result is confirmed
- **WHEN** the provider confirms the result and next-round participant
- **THEN** the winner is highlighted in the completed match and appears in the assigned next-round slot

#### Scenario: Final result is corrected
- **WHEN** a knockout result correction changes a participant relationship
- **THEN** the system revalidates all dependent slots before publishing the corrected bracket

### Requirement: Knockout score semantics
The bracket SHALL distinguish regular/extra-time match results from penalty shootout results.

#### Scenario: Bracket match is decided by shootout
- **WHEN** a match has a valid penalty score
- **THEN** the match score and penalty score are separately labeled and the advancing team is unambiguous

### Requirement: Match detail navigation
The system SHALL allow each bracket match to open the same canonical detail view used by the schedule.

#### Scenario: User selects a bracket match
- **WHEN** a match node or its accessible equivalent is activated
- **THEN** the canonical detail URL for that match opens

### Requirement: Responsive and accessible bracket
The system SHALL provide both a visual bracket and a semantically equivalent linear list organized by round.

#### Scenario: Screen reader accesses knockout data
- **WHEN** assistive technology enters the knockout view
- **THEN** the linear representation communicates rounds, matches, participants, scores, winners, and pending slots in logical order

#### Scenario: Compact viewport displays the visual bracket
- **WHEN** the viewport cannot contain all rounds
- **THEN** horizontal scrolling is confined to the bracket component and the rest of the page does not overflow

#### Scenario: Reduced motion is requested
- **WHEN** the operating system requests reduced motion
- **THEN** bracket and live-state updates avoid nonessential animation
