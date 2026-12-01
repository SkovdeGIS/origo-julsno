# Bidra till Julsnö för Origo

Tack för att du vill hjälpa till.

## Issues

Beskriv vad du såg, vad du väntade dig, vilken webbläsare du använde och vilken Origo-version kartan kör. En skärmbild hjälper mycket när något ser fel ut.

## Pull requests

- Håll ändringen liten och avgränsad till en sak.
- `jul.js` ska förbli en enda fil utan beroenden och utan byggsteg.
- Använd ES5-syntax som i resten av filen, så att pluginet fungerar i samma webbläsare som Origo.
- Snön får aldrig ta emot klick eller fokus. Nya SVG-element ska ha `pointer-events: none` och `aria-hidden="true"`.
- Bygg markup med genererade tal och fasta strängar. Text från sidan eller adressen får aldrig hamna i `innerHTML`.
- Testa med `?jul` i minst en Origo-karta, både på bred skärm och mobilbredd, och med `prefers-reduced-motion` påslaget.

Genom att skicka en pull request godkänner du att ditt bidrag licensieras under projektets [licens](LICENSE).

Vi försöker svara på issues och pull requests inom två veckor. I december går det oftast fortare.
