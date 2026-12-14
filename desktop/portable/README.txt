ANATOMYLAB 3D — PORTABLE WINDOWS EDITION
========================================
This package contains the built React application and all local 3D assets.
It is NOT an MSI or installed native Tauri application.

Quick start
-----------
1. Extract the entire ZIP to a folder.
2. Ensure Python 3.10+ is installed (no pip packages required).
3. Double-click Start-AnatomyLab.cmd.
4. AnatomyLab opens in Microsoft Edge or Chrome app mode when available.
   If neither is found, your default browser opens instead.
5. Close the app window (or stop the launcher console) when finished.

Internet is not needed to load the body models, heart cutaway, sections,
lessons or quizzes. External reference links need internet. The local
server listens on 127.0.0.1 only and does not expose the app on the LAN.
A temporary separate browser profile is used in app mode.

This is a portable offline preview using the installed browser renderer,
not a separately compiled native installer. A Tauri packaging target is
also present in the shared project for future Windows installer builds.
Anatomical content is educational, not a diagnostic tool. The internal
teaching models are simplified. For model attribution and the CC BY-SA
license, see web/models/LICENSE.md.
