# Quick app for a Moodle exam

A small offline study site for the exam of BH40A0710 Measurements in Energy Technology.
Open `index.html` in a browser, no server or build step needed.

- **Devices:** browse, photo quiz, "which device?" quiz and an explain drill
- **Formulas:** every formula with symbols, when to use it and why it works, plus a recall drill
- **Practice:** calculation problems with random numbers and worked solutions
- **Notes and Tables:** a cheat sheet per lecture and a Student's t lookup

Progress is saved in the browser (localStorage).

## Course images are not included
The slide images and device photos come from the course on Moodle and are not part of this repo.
To get them, save them into `img/` and `slides/` using the file names referenced in `data.js`, or the pages will show empty image slots. Everything else works without them.
