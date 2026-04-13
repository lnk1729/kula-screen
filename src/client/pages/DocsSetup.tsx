export function DocsSetup() {
  return (
    <>
      <hgroup>
        <h1>Setup Guide</h1>
        <p>Everything you need to install and configure Kula Assistant from scratch.</p>
      </hgroup>

      <article>
        <h2>1. Install Node.js</h2>
        <p>
          Node.js is the runtime that powers the Kula Assistant server. You need <strong>version 22 or higher</strong>.
        </p>
        <ol>
          <li>Go to <strong>nodejs.org</strong> and download the <strong>LTS</strong> (Long Term Support) version.</li>
          <li>Run the installer and follow the prompts (all defaults are fine).</li>
          <li>
            Verify it worked by opening your terminal and running:
            <pre><code>node --version</code></pre>
            You should see something like <code>v22.x.x</code>.
          </li>
        </ol>
      </article>

      <article>
        <h2>2. Install Claude Code</h2>
        <p>
          Claude Code is the AI agent that scores resumes. It runs in your terminal.
        </p>
        <ol>
          <li>
            Install it globally via npm:
            <pre><code>npm install -g @anthropic-ai/claude-code</code></pre>
          </li>
          <li>
            Launch it once to sign in:
            <pre><code>claude</code></pre>
            Follow the prompts to authenticate with your Anthropic account.
          </li>
        </ol>
      </article>

      <article>
        <h2>3. Get your Kula API key</h2>
        <p>
          The Kula API key lets the app fetch jobs, candidates, and resumes from your Kula account.
        </p>
        <ol>
          <li>Log in to your Kula dashboard.</li>
          <li>Navigate to <strong>Settings &rarr; API Keys</strong> (or ask your Kula admin).</li>
          <li>Copy the API key.</li>
        </ol>
      </article>

      <article>
        <h2>4. Download and configure the project</h2>
        <ol>
          <li>
            Clone the repository:
            <pre><code>git clone &lt;repo-url&gt;{"\n"}cd kula-assistant</code></pre>
          </li>
          <li>
            Install dependencies:
            <pre><code>npm install</code></pre>
          </li>
          <li>
            Create your environment file:
            <pre><code>cp .env.example .env</code></pre>
          </li>
          <li>
            Open <code>.env</code> in any text editor and paste your Kula API key:
            <pre><code>PORT=3000{"\n"}KULA_API_KEY=kula_pk_your_actual_key_here</code></pre>
          </li>
        </ol>
      </article>

      <article>
        <h2>5. Start the app</h2>
        <p>Run this single command to start both the server and the web UI:</p>
        <pre><code>npm run dev</code></pre>
        <p>You'll see two things start up:</p>
        <ul>
          <li><strong>API server</strong> at <code>http://localhost:3000</code></li>
          <li><strong>Web UI</strong> at <code>http://localhost:5173</code></li>
        </ul>
        <p>Open <strong>http://localhost:5173</strong> in your browser &mdash; you're ready to go!</p>
      </article>

      <article>
        <h2>Quick checklist</h2>
        <table>
          <thead>
            <tr><th>Step</th><th>How to verify</th></tr>
          </thead>
          <tbody>
            <tr><td>Node.js installed</td><td><code>node --version</code> shows v22+</td></tr>
            <tr><td>Claude Code installed</td><td><code>claude --version</code> shows a version</td></tr>
            <tr><td>Kula API key set</td><td><code>.env</code> file has your key</td></tr>
            <tr><td>Dependencies installed</td><td><code>npm install</code> ran without errors</td></tr>
            <tr><td>App running</td><td>Browser shows the dashboard at localhost:5173</td></tr>
          </tbody>
        </table>
      </article>
    </>
  );
}
