import { createClient } from "@supabase/supabase-js";
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const admin = createClient(url, key, { auth: { persistSession: false } });

const email = "admin@pjneducare.com";
const password = "PJN@Admin2025";

const { data: existing } = await admin.auth.admin.listUsers();
let user = existing?.users?.find((u) => u.email === email);
if (!user) {
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: "PJN Admin" },
  });
  if (error) {
    console.error(error);
    process.exit(1);
  }
  user = data.user;
  console.log("Created admin:", user.id);
} else {
  console.log("Admin already exists:", user.id);
}

const { error: rerr } = await admin
  .from("user_roles")
  .upsert({ user_id: user.id, role: "admin" }, { onConflict: "user_id,role" });
if (rerr) {
  console.error(rerr);
  process.exit(1);
}
console.log("Admin role assigned. Email:", email, "Password:", password);
