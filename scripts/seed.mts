import { isAPIError } from "better-auth/api";
import { auth } from "../src/lib/auth";

// Creates the demo account if it does not exist yet (safe to run on every deploy).
// Usage: npm run seed -- email password "Name"
const [
  email = process.env.DEMO_EMAIL ?? "demo@example.com",
  password = process.env.DEMO_PASSWORD ?? "Demo-Pass-2026!",
  name = "Demo User",
] = process.argv.slice(2);

try {
  await auth.api.signUpEmail({ body: { email, password, name } });
  console.log(`Created ${email}`);
} catch (error) {
  if (isAPIError(error) && error.body?.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL") {
    console.log(`${email} already exists, skipping.`);
  } else {
    throw error;
  }
}
process.exit(0);
