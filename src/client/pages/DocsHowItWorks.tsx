export function DocsHowItWorks() {
  return (
    <>
      <hgroup>
        <h1>How It Works</h1>
        <p>The end-to-end flow of Kula Assistant, explained step by step.</p>
      </hgroup>

      <article>
        <h2>The big picture</h2>
        <p>
          Kula Assistant connects three things together: your <strong>Kula ATS</strong> (where candidates apply),
          a <strong>web dashboard</strong> (where you manage sessions), and <strong>Claude Code</strong> (the AI
          that reads and scores resumes).
        </p>
        <pre style={{ background: "#f1f5f9", padding: "1.5rem", borderRadius: "0.5rem", fontSize: "0.85rem", lineHeight: 1.6, overflow: "auto" }}>
{`
  +-----------+        +---------------------+        +----------------+
  |  Kula ATS |  <-->  |  Kula Assistant App  |  <-->  |  Claude Code   |
  |           |        |                     |        |  (AI scoring)  |
  | candidates|        |  Express API :3000  |        |                |
  | resumes   |        |  Web UI     :5173   |        |  /screen-kula  |
  | jobs      |        |  sessions/  folder  |        |                |
  +-----------+        +---------------------+        +----------------+
`}
        </pre>
      </article>

      <article>
        <h2>What are the two servers?</h2>
        <p>When you run <code>npm run dev</code>, two servers start:</p>
        <table>
          <thead>
            <tr><th>Server</th><th>Port</th><th>What it does</th></tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>Express API</strong></td>
              <td>3000</td>
              <td>Talks to the Kula API, manages session files, handles advancing candidates</td>
            </tr>
            <tr>
              <td><strong>Vite (Web UI)</strong></td>
              <td>5173</td>
              <td>Serves the browser dashboard you're looking at right now</td>
            </tr>
          </tbody>
        </table>
        <p>The web UI forwards all <code>/api</code> requests to the Express server automatically.</p>
      </article>

      <article>
        <h2>Step-by-step flow</h2>

        <h3>Step 1: Create a screening session</h3>
        <p>
          From the web dashboard, click <strong>New Session</strong>. Pick a job from your Kula account
          and optionally filter by hiring stage. The app will:
        </p>
        <ol>
          <li>Fetch the job description from Kula</li>
          <li>Fetch all matching candidate applications</li>
          <li>Download and parse each resume (PDF or DOCX)</li>
          <li>Save everything into a <code>sessions/&lt;id&gt;/</code> folder</li>
        </ol>
        <pre style={{ background: "#f1f5f9", padding: "1rem", borderRadius: "0.5rem", fontSize: "0.8rem", overflow: "auto" }}>
{`sessions/20260413-155551/
  role.md              # job description + criteria
  filters.txt          # optional extra filters you added
  resumes/
    Candidate_A.txt    # parsed resume text
    Candidate_B.txt
  tmp/
    Candidate_A.pdf    # original downloaded files
    Candidate_B.pdf
  scores.json          # created after scoring (step 3)`}
        </pre>

        <h3>Step 2: Add screening filters (optional)</h3>
        <p>
          While the session is building, you can add <strong>custom filters</strong> &mdash; extra criteria
          like "must have US work experience" or "prefer candidates with Gainsight certification".
          These are saved as <code>filters.txt</code> and factored into scoring.
        </p>

        <h3>Step 3: Score with Claude Code</h3>
        <p>
          Open your terminal, navigate to the project folder, and run:
        </p>
        <pre><code>claude{"\n"}/screen-kula 20260413-155551</code></pre>
        <p>
          This triggers a <strong>slash command</strong> &mdash; a predefined prompt that tells Claude exactly
          how to score. Claude will:
        </p>
        <ol>
          <li>Read the job description and any filters</li>
          <li>Read each candidate's resume</li>
          <li>Score every candidate on 4 criteria (Required Skills, Experience, What We're Looking For, Education)</li>
          <li>Calculate a weighted total score out of 100</li>
          <li>Save results to <code>scores.json</code></li>
        </ol>

        <h3>Step 4: Review results</h3>
        <p>
          Refresh the dashboard &mdash; your session now shows scored results. Click into any candidate
          to see their full score breakdown, reasoning, and evidence.
        </p>

        <h3>Step 5: Advance candidates</h3>
        <p>
          For candidates you want to move forward, use the <strong>Advance</strong> dropdown on the results
          page. Pick a hiring stage and click Go &mdash; the candidate is moved to that stage in Kula automatically.
        </p>
      </article>

      <article>
        <h2>What is a "slash command"?</h2>
        <p>
          A slash command is a reusable prompt saved as a file in <code>.claude/commands/</code>.
          When you type <code>/screen-kula</code> in Claude Code, it loads the instructions from
          that file and executes them. Think of it as a recipe that Claude follows every time.
        </p>
        <p>
          The <code>/screen-kula</code> command contains the scoring rubric, output format, and guidelines.
          You don't need to explain what to do each time &mdash; the command handles it.
        </p>
      </article>

      <article>
        <h2>Where does data live?</h2>
        <table>
          <thead>
            <tr><th>Data</th><th>Location</th></tr>
          </thead>
          <tbody>
            <tr><td>Session files (resumes, scores)</td><td><code>sessions/</code> folder on your machine</td></tr>
            <tr><td>Job & candidate data</td><td>Fetched live from Kula API</td></tr>
            <tr><td>AI scoring</td><td>Runs locally via Claude Code (sent to Anthropic API)</td></tr>
            <tr><td>App configuration</td><td><code>.env</code> file</td></tr>
          </tbody>
        </table>
        <p>
          Nothing is stored in a database. All session data is plain files on your computer.
          You can inspect, edit, or delete any session folder directly.
        </p>
      </article>
    </>
  );
}
