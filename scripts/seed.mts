import { auth } from "../src/lib/auth";

// Creates a demo account. Run with: npm run seed -- email password "Name"
const [email = "demo@example.com", password = "Demo-Pass-2026!", name = "Demo User"] =
  process.argv.slice(2);

await auth.api.signUpEmail({ body: { email, password, name } });
console.log(`Created ${email}`);
