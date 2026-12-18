// Compliance bootstrap - load on every authenticated page.
//
// Installs:
//   1. /api/compliance/config fetch + window.APEX_COMPLIANCE_CONFIG cache
//   2. lockout.js global fetch interceptor (redirects 423 -> /lockout.html)
//   (No operating-hours banner: the 5 a.m.-11 p.m. window in 16 TAC
//   §84.500(b)(2)(C) covers in-car instruction, enforced in backend/drivelog.py,
//   not online classroom time.)
//
// Per-page timer + identity + tamper imports remain on lesson/topic/drive pages.
import { loadComplianceConfig } from './config.js';
import './lockout.js';

loadComplianceConfig().catch(() => {});
