# Admin setup
1. Create a Supabase project. In SQL Editor run supabase/schema.sql, then supabase/seed.sql (once).
2. Authentication → Sign In / Providers: turn OFF "Allow new users to sign up".
3. Authentication → URL Configuration: add https://gowtham-frontend.github.io/cherran-spinner/admin/login/ to Redirect URLs and set the Site URL.
4. Authentication → Users → Add user (your email + password), then run:
   update admin_profiles set role='super', active=true where email='YOUR_EMAIL';
5. Put Project URL and anon key in config.js. Never the service_role key.
6. Push to GitHub. Admin: /admin/login/
7. For reliable reset emails, configure custom SMTP.

# Test before launch
Submit an enquiry → see it in admin → change status, add note → export CSV →
upload photo, video, PDF and publish → check public site → log in as each role →
confirm a logged-out visitor cannot read enquiries.
