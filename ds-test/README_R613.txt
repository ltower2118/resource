DS-TEST R613
============
Based on R612. Removes two stale browser-tab title assignments that overrode the current release title with R598. Updates the title and read-only module registry metadata to R613. No feature logic, server transport, data format, or playback engine was removed or changed.

Deployment:
1. Back up the current admin.html and all 12 admin-*.js files.
2. Upload admin.html and all 12 admin-*.js files to the same directory.
3. Keep config.js, shared.js, Code.gs, images, videos, and existing data unchanged.

Static verification only. Live server transactions and physical LCD playback require deployment testing.
