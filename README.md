HANGMAN GAME - README

A simple Hangman game that runs as a local web app.

HOW TO RUN
1. Open a terminal in the project folder.
2. Run:
       .\run_server.ps1
3. This starts a local server and opens the game in your browser (host).


CURRENT FEATURES
- The game opens directly into gameplay (no main menu screen yet).
- Categories are available to choose from before/at the start of a round.
- Letters are guessed one at a time as in standard Hangman rules.


ADDING YOUR OWN WORDS
- Add a new category by creating a new .txt file inside the words folder,
with one word per line (letters only). It will appear automatically in
the category menu the next time you start a new game. 
- You can also add more words to the existing animals.txt, food.txt, or countries.txt files.


NOTES
- Requires the server to be started via run_server.ps1 (PowerShell) before
  the game can be played in the browser.