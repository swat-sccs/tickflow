// Run by the HEALTHCHECK in the Dockerfile. The dashboard answers before its
// database queries finish, so this fails when the server can't render pages,
// not when the database is down.
const { BASIC_AUTH_USER: user, BASIC_AUTH_PASSWORD: password } = process.env;

const response = await fetch("http://127.0.0.1:3000/", {
  headers: user && password ? { Authorization: `Basic ${btoa(`${user}:${password}`)}` } : {},
});
process.exit(response.ok ? 0 : 1);
