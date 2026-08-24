<div align="center">

<h1>Hi, I'm Diogx V. 👋</h1>

<h1>🎫 Discord Ticket Bot</h1>

<p>
  A simple and lightweight Discord bot for creating and managing support tickets.
</p>

<br>

<img src="https://img.shields.io/badge/Node.js-20+-green?style=for-the-badge&logo=node.js">
<img src="https://img.shields.io/badge/Discord.js-v14-blue?style=for-the-badge&logo=discord">
<img src="https://img.shields.io/badge/TypeScript-blue?style=for-the-badge&logo=typescript">
<img src="https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge">

</div>

<hr>

<h2>🎫 About</h2>

<p>
  Discord Ticket Bot is a simple ticket management bot designed to help
  Discord server staff manage support requests.
</p>

<p>
  Users can create private tickets where they can communicate directly
  with the support team.
</p>

<hr>

<h2>✨ Features</h2>

<ul>
  <li>🎫 Create support tickets</li>
  <li>🔒 Private ticket channels</li>
  <li>🛠️ Simple ticket management</li>
  <li>🗑️ Close tickets</li>
  <li>📖 Ticket transcripts</li>
  <li>⚙️ Easy configuration</li>
  <li>🚀 Lightweight and easy to use</li>
</ul>

<hr>

<h2>🛠️ Built With</h2>

<table>
  <thead>
    <tr>
      <th>Technology</th>
      <th>Purpose</th>
    </tr>
  </thead>

  <tbody>
    <tr>
      <td>Node.js</td>
      <td>Runtime environment</td>
    </tr>
    <tr>
      <td>Discord.js</td>
      <td>Discord API library</td>
    </tr>
    <tr>
      <td>TypeScript</td>
      <td>Programming language</td>
    </tr>
  </tbody>
</table>

<hr>

<h2>📦 Installation</h2>

<h3>1. Clone the repository</h3>

<pre>
<code>
git clone https://github.com/Diogx17/Discord-Ticket-Bot.git
cd Discord-Ticket-Bot
</code>
</pre>

<h3>2. Install dependencies</h3>

<p>
  Install all required dependencies using npm:
</p>

<pre>
<code>
npm install
</code>
</pre>

<h3>3. Create your Discord Bot</h3>

<p>
  Go to the
  <a href="https://discord.com/developers/applications">
    Discord Developer Portal
  </a>
  and create a new application.
</p>

<ol>
  <li>Create a new application.</li>
  <li>Go to the <strong>Bot</strong> section.</li>
  <li>Click <strong>Add Bot</strong>.</li>
  <li>Copy your bot token.</li>
  <li>Go to <strong>OAuth2 → URL Generator</strong>.</li>
  <li>Select the <code>bot</code> scope.</li>
  <li>Select the <code>applications.commands</code> scope.</li>
  <li>Select the permissions required by the bot.</li>
  <li>Use the generated URL to invite the bot to your server.</li>
</ol>

<p>
  ⚠️ <strong>Never share your bot token or upload it to GitHub.</strong>
</p>

<h3>4. Create the <code>.env</code> file</h3>

<p>
  Create a file named <code>.env</code> in the root directory of the project:
</p>

<pre>
<code>
DISCORD_TOKEN=your_bot_token
CLIENT_ID=your_client_id
</code>
</pre>

<p>
  Replace the following values with your own:
</p>

<ul>
  <li>
    <code>DISCORD_TOKEN</code> → Your Discord bot token.
  </li>

  <li>
    <code>CLIENT_ID</code> → Your Discord application's Client ID.
  </li>
</ul>

<p>
  Make sure your <code>.env</code> file is included in your
  <code>.gitignore</code> file.
</p>

<pre>
<code>
.env
node_modules/
dist/
</code>
</pre>

<hr>

<h2>⚙️ Configuration</h2>

<p>
  Configure the ticket system according to your Discord server.
</p>

<p>You can customize:</p>

<ul>
  <li>🎫 Ticket category</li>
  <li>👮 Support roles</li>
  <li>🔒 Ticket permissions</li>
  <li>💬 Ticket messages</li>
  <li>🗑️ Ticket closing behavior</li>
  <li>📖 Ticket transcripts</li>
</ul>

<h3>🎫 Ticket Category</h3>

<p>
  Create a category in your Discord server where ticket channels
  will be created.
</p>

<pre>
<code>
📁 SUPPORT
├── 🎫 ticket-0001
├── 🎫 ticket-0002
└── 🎫 ticket-0003
</code>
</pre>

<h3>👮 Support Role</h3>

<p>
  Create a role for your support team and make sure it has permission
  to view and manage ticket channels.
</p>

<pre>
<code>
🛡️ Staff Team
</code>
</pre>

<hr>

<h2>🧩 Ticket Panel</h2>

<p>
  Once the bot is running, use the ticket panel command to send
  the ticket panel to a channel.
</p>

<p>
  Users can then create a ticket by clicking the ticket button.
</p>

<pre>
<code>
╔══════════════════════════════════╗
║        🎫 SUPPORT TICKETS        ║
║                                  ║
║ Need help? Create a ticket and   ║
║ our support team will assist you.║
║                                  ║
║       [ 🎫 Create Ticket ]       ║
╚══════════════════════════════════╝
</code>
</pre>

<hr>

<h2>▶️ Starting the Bot</h2>

<h3>Development</h3>

<p>
  Start the bot in development mode:
</p>

<pre>
<code>
npm run dev
</code>
</pre>

<h3>Production</h3>

<p>
  Build the project:
</p>

<pre>
<code>
npm run build
</code>
</pre>

<p>
  Then start the compiled bot:
</p>

<pre>
<code>
npm start
</code>
</pre>

<hr>

<h2>🎮 How It Works</h2>

<table>
  <thead>
    <tr>
      <th>Step</th>
      <th>Action</th>
    </tr>
  </thead>

  <tbody>
    <tr>
      <td>1️⃣</td>
      <td>A user opens the ticket panel.</td>
    </tr>
    <tr>
      <td>2️⃣</td>
      <td>The user clicks the ticket button.</td>
    </tr>
    <tr>
      <td>3️⃣</td>
      <td>A private ticket channel is created.</td>
    </tr>
    <tr>
      <td>4️⃣</td>
      <td>The support team manages the ticket.</td>
    </tr>
    <tr>
      <td>5️⃣</td>
      <td>The ticket is closed when the issue is resolved.</td>
    </tr>
    <tr>
      <td>6️⃣</td>
      <td>A transcript is generated when the ticket is closed.</td>
    </tr>
  </tbody>
</table>

<hr>

<h2>📁 Project Structure</h2>

<pre>
<code>
src/
├── commands/
├── events/
├── handlers/
├── services/
└── index.ts

.env
.env.example
.gitignore
package.json
tsconfig.json
README.md
</code>
</pre>

<hr>

<h2>🎮 Commands</h2>

<table>
  <thead>
    <tr>
      <th>Command</th>
      <th>Description</th>
    </tr>
  </thead>

  <tbody>
    <tr>
      <td><code>/ticket-panel</code></td>
      <td>Sends the ticket panel.</td>
    </tr>
    <tr>
      <td><code>/ticket</code></td>
      <td>Manages the ticket system.</td>
    </tr>
    <tr>
      <td><code>/ticket add</code></td>
      <td>Adds a user to the current ticket.</td>
    </tr>
    <tr>
      <td><code>/ticket close</code></td>
      <td>Closes the current ticket and generates a transcript.</td>
    </tr>
    <tr>
      <td><code>/ticket remove</code></td>
      <td>Removes a user from the current ticket.</td>
    </tr>
    <tr>
      <td><code>/ticket-category add</code></td>
      <td>Creates a new ticket category.</td>
    </tr>
    <tr>
      <td><code>/ticket-category list</code></td>
      <td>Lists the configured ticket categories.</td>
    </tr>
    <tr>
      <td><code>/ticket-category remove</code></td>
      <td>Removes a ticket category.</td>
    </tr>
    <tr>
      <td><code>/ticket-config log-channel</code></td>
      <td>
        Sets the channel where ticket transcripts are sent
        when tickets are closed.
      </td>
    </tr>
  </tbody>
</table>

<hr>

<h2>🔐 Required Permissions</h2>

<p>
  The bot requires the following permissions:
</p>

<ul>
  <li>View Channels</li>
  <li>Send Messages</li>
  <li>Manage Channels</li>
  <li>Manage Permissions</li>
  <li>Read Message History</li>
  <li>Use Application Commands</li>
</ul>

<hr>

<h2>🚀 Roadmap</h2>

<ul>
  <li>✅ Basic ticket system</li>
  <li>✅ Ticket creation</li>
  <li>✅ Private ticket channels</li>
  <li>✅ Ticket closing</li>
  <li>✅ Basic configuration</li>
  <li>✅ Ticket transcripts</li>
  <li>⬜ Advanced configuration</li>
  <li>⬜ Multiple ticket categories</li>
  <li>⬜ Custom ticket forms</li>
  <li>⬜ Ticket statistics</li>
</ul>

<hr>

<h2>🐛 Issues</h2>

<p>
  If you find a bug or have a suggestion, feel free to open an issue
  in the repository.
</p>

<p>
  When reporting a bug, please include:
</p>

<ul>
  <li>Description of the problem</li>
  <li>Steps to reproduce it</li>
  <li>Error messages</li>
  <li>Relevant logs</li>
  <li>Node.js version</li>
</ul>

<hr>

<h2>🤝 Contributing</h2>

<p>
  Contributions, suggestions and improvements are welcome.
</p>

<ol>
  <li>Fork the repository.</li>
  <li>Create a new branch.</li>
  <li>Make your changes.</li>
  <li>Test the bot.</li>
  <li>Create a Pull Request.</li>
</ol>

<hr>

<h2>📄 License</h2>

<p>
  This project is licensed under the
  <strong>MIT License</strong>.
</p>

<p>
  You are free to use, modify and distribute this project
  according to the terms of the license.
</p>

<hr>

<div align="center">

<h3>🎫 Simple. Lightweight. Efficient.</h3>

<p>
  Made with ❤️ and TypeScript.
</p>

</div>
