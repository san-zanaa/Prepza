import { caseBank } from "./interview-types.ts"

export const digitalInterviews = {
  mern: caseBank(`
Document modeling;MongoDB documents group fields according to read and write access patterns.;Each listing shows a seller name that changes frequently.;Store a seller reference and fetch only the fields needed for display.;Embed bounded, closely related data and reference independently updated records.
Express middleware;Middleware handles shared request concerns in registration order.;A route sees an empty body even when JSON is sent.;Check the content type and register the parser before the route.;Place common validation at route boundaries and centralize unexpected error formatting.
MongoDB indexes;Indexes improve selected query patterns by reducing scanned records.;Filtering by category and sorting by date becomes slow.;Inspect the execution plan and test a compound index for the actual filter and sort.;Balance query improvements against write cost and storage growth.
Atomic reservations;A conditional document update can enforce a single-document state transition.;Two buyers try to reserve one available listing.;Match both the listing ID and available status in one atomic update.;Prefer a single conditional update when possible and use multi-document transactions for cross-document invariants.
React and API errors;An API error contract gives the React client a predictable recovery path.;A seller loses entered fields after a failed update.;Keep form data on failure and show field errors from the response.;Distinguish retryable network failure, invalid input and concurrent conflict in the UI.
`),
  flutter: caseBank(`
Widget composition;Widgets describe UI and small widgets compose into screens.;A large expense screen rebuilds unrelated sections on every input.;Localize input state and extract stable child widgets.;Separate widgets by responsibilities and profile before adding rebuild optimizations.
Layout constraints;Parents send constraints, children choose sizes, and parents position them.;A row overflows when accessibility text size increases.;Allow the text to wrap in a Flexible child and test long labels.;Use scrolling for content that legitimately exceeds the viewport and constraints for individual widgets.
Async data;A Future yields one result, while a Stream can emit repeated events.;Leaving a screen before a read finishes causes a state update error.;Cancel subscriptions and check mounted before updating after an awaited call.;Choose a stream for live changes and a future for a one-time read.
Offline persistence;A repository isolates local storage behind operations the UI can use.;An interrupted write leaves expense totals inconsistent.;Update the affected rows as a unit or derive totals from stored expenses.;Use simple preferences for settings and structured storage for queryable expense records.
Flutter testing;Unit, widget and integration tests cover different failure modes.;The form passes a widget test but fails on a physical device offline.;Run the complete save workflow on-device without a network and verify restoration.;Keep field rules in unit tests and reserve expensive device tests for cross-layer workflows.
`),
  ux: caseBank(`
Research interviews;Open questions about past behavior elicit concrete examples.;Participants agree when asked whether a feature would be useful.;Ask them to describe the last time they tried the task and what happened.;Use interviews to explore motives and usability sessions to observe task performance.
Information architecture;Information architecture organizes labels and relationships around user mental models.;Students look under Loans to find Renewals, hidden under Profile.;Test grouping with a short card sort or tree test.;Prefer labels users recognize and test when business terms conflict with those labels.
Accessible design;Accessible design supports differences in perception and interaction.;The reservation status is shown only through red and green dots.;Add text or symbols and verify contrast as well as comprehension.;Treat keyboard focus, text scaling and error messages as acceptance criteria.
Usability evidence;Observation identifies behaviors and friction during a task.;Three people hesitate at the same confirmation step.;Record what happened, assess the consequence and retest a simplified version.;Severity depends on task impact and recoverability alongside frequency.
Design handoff;Handoff communicates behavior and constraints alongside visual specifications.;The built page omits the empty state in the prototype.;Document the trigger, copy and recovery action for each non-default state.;Test implementation together when annotations cannot convey responsive or interactive detail.
`),
  marketing: caseBank(`
Audience segmentation;Segmentation groups people by relevant needs or behavior.;A tutoring ad targets students and parents with one message.;Split messages by decision needs and compare qualified inquiries.;A narrower segment improves relevance but may provide too little data for evaluation.
Campaign attribution;Attribution assigns credit using a defined model and available tracking data.;Website reports group several channels under the same source.;Check UTM conventions and referral handling, then report gaps in coverage.;Report model assumptions because credit assignment alone cannot establish causal lift.
Conversion funnels;Funnels represent a sequence toward a defined business outcome.;Click volume rises while inquiries fall.;Inspect traffic quality, landing page match and form completion by source.;Optimize on qualified outcomes when click metrics favor low-intent traffic.
Experiment design;A clear hypothesis links a controlled change to a measurable outcome.;An ad test changes headline, audience and schedule together.;Isolate the tested factor or describe the combined intervention and its limits.;Preselect the outcome metric and stopping rule to avoid reacting to noise.
Acquisition economics;Cost per acquisition divides relevant spend by measured acquisitions.;A cheaper channel delivers inquiries that never become customers.;Compare costs at the same downstream outcome and include conversion lag.;Budget decisions should weigh margin, retention and uncertainty alongside acquisition cost.
`),
}
