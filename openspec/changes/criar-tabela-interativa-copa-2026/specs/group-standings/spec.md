## ADDED Requirements

### Requirement: Twelve official group tables
The system SHALL display official standings for groups A through L with four teams per group.

#### Scenario: User opens the groups view
- **WHEN** valid official standings are available
- **THEN** the system presents 12 labeled group tables containing position, team, points, played, wins, draws, losses, goals for, goals against, and goal difference

### Requirement: Qualification communication
The system SHALL identify qualified positions and advancing third-place teams using text or symbols in addition to color.

#### Scenario: Team qualification is confirmed
- **WHEN** the provider marks a team as qualified or advanced
- **THEN** its row receives an accessible qualification label and the view includes a legend explaining the state

### Requirement: Official standings authority
The system SHALL use provider official standings as the user-facing source of truth.

#### Scenario: Official standings update arrives
- **WHEN** a group match finishes and a valid official table is synchronized
- **THEN** the groups view displays that table and its last update metadata

#### Scenario: Match is suspended or cancelled
- **WHEN** a match is not officially finished or awarded
- **THEN** the client does not independently add points or goals from that match

### Requirement: Local consistency calculation
The backend SHALL calculate a comparison table from finished and awarded group matches using three points per win, one per draw, goal difference, and goals scored.

#### Scenario: Local calculation agrees with official table
- **WHEN** the comparison result matches the official table for available criteria
- **THEN** the synchronization is recorded as consistent

#### Scenario: Local calculation diverges
- **WHEN** the calculated order or statistics differ from official standings
- **THEN** the official standings remain visible and the system stores the divergent snapshot and raises an operational alert

#### Scenario: Tie requires unavailable official criteria
- **WHEN** teams remain tied after locally represented criteria
- **THEN** the system does not invent a tiebreaker and defers to the official order

### Requirement: Group-to-schedule navigation
The system SHALL allow a user to navigate from a team or group standing to the corresponding filtered match schedule.

#### Scenario: User selects a team in standings
- **WHEN** the team control is activated
- **THEN** the matches view opens with that team filter represented in the URL

### Requirement: Accessible group tables
Each group table SHALL be keyboard and screen-reader accessible and SHALL retain all statistics in compact layouts.

#### Scenario: Group table is read by assistive technology
- **WHEN** a screen reader enters a group table
- **THEN** it announces the group caption, column headings, team names, values, and qualification label with correct table relationships

#### Scenario: Group table is rendered on a compact screen
- **WHEN** the viewport is 320 CSS pixels wide
- **THEN** all required statistics remain obtainable without losing the association between team and values

