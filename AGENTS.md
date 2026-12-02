# Project architecture rules

- Practice history uses authenticated user ownership enforced by database policies; browser session identifiers never grant access because they are client-controlled.
- Run `python3 src/test/security_ownership.py` with a temporary test-user session and the preview running to verify real owner access and rejected foreign/guest operations.