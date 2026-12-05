## ADDED Requirements

### Requirement: Licensed operational data source
The system MUST obtain production match data from a server-side integration with a validated, licensed sports data provider and MUST NOT expose provider credentials to the client.

#### Scenario: Browser requests match data
- **WHEN** the frontend needs fixtures or results
- **THEN** it calls the application API and no provider token is included in the browser request or bundle

#### Scenario: Production provider is not configured
- **WHEN** production starts without valid provider credentials and a valid persisted snapshot
- **THEN** the system reports data unavailability and does not substitute synthetic scores

### Requirement: Canonical match status
The system SHALL normalize provider states into scheduled, confirmed, warmup, in-play, paused, extra-time, penalty-shootout, finished, postponed, suspended, cancelled, and awarded canonical states.

#### Scenario: Known provider status is received
- **WHEN** the provider returns a mapped status
- **THEN** the application persists and displays the corresponding canonical state and localized label

#### Scenario: Unknown provider status is received
- **WHEN** the provider returns an unmapped state
- **THEN** the raw value is retained for diagnosis, an observability event is emitted, and the user sees an unavailable status rather than an inferred final state

### Requirement: Accurate score representation
The system SHALL keep half-time, regular-time, extra-time, and penalty-shootout scores separate and SHALL never add shootout kicks to the match score.

#### Scenario: Scheduled match has no score
- **WHEN** a match has not started
- **THEN** the application displays the kickoff or a to-be-defined label instead of `0–0`

#### Scenario: Match is decided on penalties
- **WHEN** a knockout match finishes after a penalty shootout
- **THEN** the match score and shootout score are displayed separately and the correct winner is identified

#### Scenario: Match finishes after extra time
- **WHEN** a match is decided in extra time without a shootout
- **THEN** the score after extra time is the primary result and is explicitly labeled

#### Scenario: Administrative result is received
- **WHEN** the provider marks a match as awarded
- **THEN** the application identifies it as an administrative result and uses the official supplied score

### Requirement: Adaptive synchronization
The ingestion service SHALL adapt polling frequency to tournament activity and SHALL prefer a provider incremental-update endpoint when available.

#### Scenario: Match is live
- **WHEN** a match is live or within 15 minutes of kickoff or completion
- **THEN** the ingestor requests updates at approximately 10-second intervals within provider limits

#### Scenario: No match is live on a match day
- **WHEN** the tournament has matches that day but none are live
- **THEN** the ingestor requests updates at approximately 60-second intervals

#### Scenario: Tournament is inactive
- **WHEN** there is no live match and no match that day
- **THEN** the ingestor reduces polling to approximately five minutes during the tournament and further after the tournament

### Requirement: Client result refresh
The frontend SHALL revalidate live data without a full page reload and without losing filters, focus, or scroll position.

#### Scenario: Visible tab has a live match
- **WHEN** a live match exists and the browser tab is visible
- **THEN** the client revalidates the internal API at least every 15 seconds

#### Scenario: Tab is hidden
- **WHEN** the browser tab becomes hidden
- **THEN** the client reduces revalidation frequency to approximately 60 seconds

#### Scenario: Connectivity returns
- **WHEN** the client changes from offline to online
- **THEN** it immediately revalidates current data

### Requirement: Transactional validation and reconciliation
The system SHALL publish an external update only after it passes domain validation, relationship integrity, version-order, and tournament completeness checks.

#### Scenario: Valid newer update is received
- **WHEN** an update has a newer provider version and passes all validations
- **THEN** normalized data and audit records are committed atomically and caches are revalidated

#### Scenario: Out-of-order update is received
- **WHEN** an update is older than the persisted provider version
- **THEN** it is discarded without regressing the published status or score

#### Scenario: Invalid update is received
- **WHEN** an update contains negative scores, duplicated match numbers, broken team references, or an invalid shootout
- **THEN** the update is rejected, the prior snapshot remains published, and a validation failure is recorded

### Requirement: Stale-data fallback
The system SHALL preserve the last valid snapshot during provider or synchronization failures and SHALL communicate its exact age.

#### Scenario: Provider fails with a valid snapshot available
- **WHEN** synchronization fails
- **THEN** the API continues serving the last valid snapshot with `stale` metadata and the interface shows the exact last successful synchronization time

#### Scenario: Live data exceeds the freshness threshold
- **WHEN** a live match has not received a successful synchronization for more than 45 seconds
- **THEN** the interface stops presenting the data as current and displays a stale-data warning

#### Scenario: No valid snapshot exists
- **WHEN** the provider is unavailable and no valid snapshot has ever been stored
- **THEN** the API reports service unavailability and the client offers a retry action

### Requirement: Correction audit
The system SHALL audit every material change to score, status, kickoff, venue, or participants.

#### Scenario: Provider corrects a final score
- **WHEN** a newer valid provider update changes a finished score
- **THEN** the published result is corrected, dependent standings and bracket data are revalidated, and before/after values are recorded

### Requirement: Cache and conditional responses
The application API SHALL support `ETag` and freshness policies appropriate to live, non-live, and post-tournament data.

#### Scenario: Client has the current representation
- **WHEN** a request includes a matching entity tag
- **THEN** the API returns a not-modified response without resending the payload

#### Scenario: Match is live
- **WHEN** an API response includes a live match
- **THEN** it uses a short cache lifetime with stale-while-revalidate behavior

### Requirement: Operational visibility
The system SHALL emit structured logs, metrics, and alerts for synchronization, provider usage, data age, validation, and classification divergence without exposing secrets.

#### Scenario: Three synchronization jobs fail consecutively
- **WHEN** the third consecutive job fails
- **THEN** an operational alert is raised with correlation data and without credentials

#### Scenario: Provider quota approaches exhaustion
- **WHEN** measured usage reaches 80 percent of the contracted quota
- **THEN** an operational alert is raised before calls are blocked

