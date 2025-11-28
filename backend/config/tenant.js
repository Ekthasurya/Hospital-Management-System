// config/tenant.js
// Simple tenant helper - in future you can implement schema-per-tenant here.
module.exports = {
  getTenantFromHost: (host) => {
    // host might be: tenant1.hms.example.com -> tenant key extraction
    if (!host) return null;
    const parts = host.split(".");
    // fallback: first subdomain as tenant key
    if (parts.length > 2) return parts[0];
    return null;
  },
};
