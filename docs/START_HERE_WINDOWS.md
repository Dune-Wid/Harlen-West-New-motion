# Run HARLEN WEST on Windows

1. Install Git for Windows and Node.js 22 or 24 LTS. Restart PowerShell after installation. Run `node --version` and `npm.cmd --version` to check both tools.
2. Clone the project and enter the folder.

   ```powershell
   git clone https://github.com/Dune-Wid/Harlen-West-New-motion.git
   cd Harlen-West-New-motion
   ```

3. Install dependencies from the lockfile.

   ```powershell
   npm.cmd ci
   ```

4. On a fresh checkout, create your local settings.

   ```powershell
   Copy-Item .env.example .env.local
   ```

   The example uses the bundled demo catalogue with checkout, PayHere and indexing disabled. You can browse products and use the bag without Supabase credentials.

5. Start the development server.

   ```powershell
   npm.cmd run dev
   ```

6. Leave PowerShell open and visit `http://localhost:3000` in your browser. If Next.js prints a different port, use its printed local address. Choose **Shop → Signature Poplin**, select a size and add it to your bag.
7. Press **Ctrl+C** in PowerShell to stop the server. Next time, open PowerShell in the same folder and run `npm.cmd run dev`.

For an authorized Supabase staging connection, see the [deployment guide](DEPLOYMENT_GUIDE.md).
