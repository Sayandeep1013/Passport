Passport setup for Sayandeep1013/Passport

1. Extract this ZIP. Open the extracted folder.
2. On Windows, click the File Explorer address bar, type powershell and press Enter.
3. Check that Python 3 and GitHub CLI are installed by running
   python --version
   gh --version

   If missing, install from https://www.python.org/downloads/ and https://cli.github.com/
   Reopen PowerShell after installation. If python is unavailable, try py instead.

4. Run gh auth login and sign into GitHub.com as Sayandeep1013 in your browser.
   You can skip this step if gh auth status already shows the correct account.

5. Run
   python setup_passport.py

This enables GitHub Pages from main at the repository root, sets the About
description and topics, checks the live page, and adds the verified URL to
About and README.md. It can take a few minutes. You can rerun it if the
Pages build takes longer. No repository clone or extra Python packages are needed.
