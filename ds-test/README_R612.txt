DS-TEST R612
============

R612 is an integrated regression-validation release based on R610.
It updates the document version and expands the existing read-only module registry
to include the external module IDs and public APIs present in the package.

Deployment:
1. Back up the current admin.html and all current admin-*.js files.
2. Upload admin.html and all 12 admin-*.js module files to the same directory.
3. Keep config.js, shared.js, Code.gs, images, videos, and existing data unchanged.

Do not deploy only admin.html: all external modules must remain beside it.

Validation performed: JavaScript syntax, CSS parsing, HTML IDs, local JS references,
module registry IDs, and byte identity of all modular JS files versus R610.
No live server transaction or physical LCD test was performed.
