## ADDED Requirements

### Requirement: Complete match schedule
The system SHALL expose exactly 104 unique World Cup 2026 matches, numbered from 1 through 104, after the complete official schedule is available.

#### Scenario: Complete schedule is synchronized
- **WHEN** the provider returns the complete valid tournament schedule
- **THEN** the application exposes 104 unique matches with no missing or duplicated match number

#### Scenario: Incomplete schedule is received
- **WHEN** an update would replace a complete schedule with fewer than 104 matches without a confirmed tournament change
- **THEN** the system rejects the update and continues serving the last valid schedule

### Requirement: Chronological match presentation
The system SHALL group matches by displayed local date and order them by kickoff instant, match number, and internal identifier.

#### Scenario: User opens the default matches view
- **WHEN** no ordering or date filter is provided
- **THEN** matches appear in stable chronological order and are grouped under localized date headings

#### Scenario: Two matches share a kickoff instant
- **WHEN** multiple matches have the same kickoff instant
- **THEN** the lower official match number appears first

### Requirement: Responsive match representation
The system SHALL present semantic tabular information on wide screens and an equivalent linear card representation on compact screens.

#### Scenario: Compact viewport
- **WHEN** the matches view is rendered at 320 CSS pixels wide
- **THEN** essential match content remains available without horizontal page scrolling and interactive targets are at least 44 by 44 CSS pixels

#### Scenario: Screen reader navigates the desktop table
- **WHEN** assistive technology reads the wide-screen schedule
- **THEN** the table exposes a caption and correctly scoped column and date headers

### Requirement: Combined filters and search
The system SHALL allow users to combine selection, stage, group, date, host city, status, and accent-insensitive text search filters.

#### Scenario: Multiple filters are applied
- **WHEN** a user selects a team, stage, and match status
- **THEN** only matches satisfying all active filters are displayed and the result count is updated

#### Scenario: Search ignores accents and letter case
- **WHEN** a user searches for an unaccented or differently cased form of a team, city, stadium, or team code
- **THEN** matching records are returned

#### Scenario: Filters return no matches
- **WHEN** no match satisfies the active filters
- **THEN** the system displays an empty-state explanation and a control to clear all filters

### Requirement: Shareable navigation state
The system SHALL encode the selected view and active filters in the URL.

#### Scenario: Filtered URL is reopened
- **WHEN** a user opens a URL containing valid view and filter parameters
- **THEN** the application restores the represented navigation state

#### Scenario: Invalid URL filter is supplied
- **WHEN** a URL contains an unsupported filter value
- **THEN** the system ignores or reports that value without preventing valid content from loading

### Requirement: Timezone-aware kickoff display
The system SHALL store kickoff instants in UTC and display them using a valid IANA timezone selected by the user or detected from the browser, with `America/Fortaleza` as fallback.

#### Scenario: Kickoff crosses midnight after conversion
- **WHEN** the user switches to a timezone in which a kickoff falls on another calendar date
- **THEN** both the displayed date and time change consistently and the timezone is identified

#### Scenario: Host venue timezone is selected
- **WHEN** the user selects host-local time
- **THEN** each match is formatted in its venue IANA timezone

#### Scenario: Timezone preference is revisited
- **WHEN** a returning user opens the application after selecting a timezone mode
- **THEN** the saved timezone preference is restored

### Requirement: Match details
The system SHALL provide a stable, directly addressable detail view for every match.

#### Scenario: User opens match details
- **WHEN** a match is selected
- **THEN** the detail view shows match number, stage/group, participants or placeholders, status, score periods when available, kickoff in the chosen and host timezone, venue, source, and last update

#### Scenario: Optional events are unavailable
- **WHEN** the provider or contracted plan does not supply detailed events
- **THEN** the match remains usable and the detail view states that additional events are unavailable

### Requirement: Accessible interaction
The schedule SHALL satisfy WCAG 2.2 AA behaviors for keyboard, focus, contrast, reflow, reduced motion, and non-color status communication.

#### Scenario: Keyboard-only navigation
- **WHEN** a user operates filters, tabs, matches, and details using only a keyboard
- **THEN** every action remains available in a predictable focus order with a visible focus indicator

#### Scenario: Content is zoomed
- **WHEN** content is zoomed to 200 percent or reflowed to 320 CSS pixels
- **THEN** information and actions remain perceivable and operable without two-dimensional page scrolling

