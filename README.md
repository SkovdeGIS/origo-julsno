# Julsnö för Origo

Ett litet plugin som lägger snö på en [Origo](https://github.com/origo-map/origo)-karta i december. Kartknapparna, sökfältet och legenden får snölock, och längs footern ligger en snödriva med en snögubbe och två granar. Ingen snö faller, så inget rör sig över kartan.

![Skövdekartan med snölock på knapparna och en snögubbe på footern](docs/julsno.png)

Pluginet används på Skövde kommuns kartor, bland annat [webbkarta.skovde.se](https://webbkarta.skovde.se/).

## Så fungerar det

- Snön syns från 1 december till och med 6 januari. Resten av året gör pluginet ingenting.
- Allt ritas som SVG ovanpå Origos egna element. Pluginet använder inte Origos API, så det är inte bundet till en viss Origo-version. Det som krävs är klasserna `.o-main`, `.o-footer`, `.o-search-wrapper` och `.o-legend`.
- Snön tar inte emot klick, så alla knappar fungerar som vanligt. Den döljs vid utskrift.
- Om användaren har bett om mindre rörelse (`prefers-reduced-motion`) slutar glittret blinka.
- Snögubben tippar på luvan när man håller muspekaren över den.
- Pluginet har inga beroenden och ingen byggprocess. Det är en enda fil.

Snölock får runda kartknappar i `.o-main` med en bredd mellan 26 och 60 pixlar, utom knappar i legenden, footern, popuper, modaler och sökfältet. Knappar som byggs med Origos standardklasser (`round light box-shadow`) får snö automatiskt, även från andra plugin.

## Installera

1. Kopiera `jul.js` till kartans webbkatalog, till exempel `plugins/jul/jul.js`.
2. Lägg den här raden i `<head>` i kartans HTML-fil:

```html
<script>(function(d){var f=/[?&]jul\b/.test(location.search);try{if(f)sessionStorage.setItem('jul','1');f=f||sessionStorage.getItem('jul')==='1';}catch(e){}if(f||d.getMonth()===11||(d.getMonth()===0&&d.getDate()<=6)){var s=document.createElement('script');s.src='plugins/jul/jul.js';document.head.appendChild(s);}})(new Date());</script>
```

Raden hämtar bara `jul.js` under julperioden, så resten av året kostar pluginet ingen nedladdning. Det räcker också med en vanlig `<script src="plugins/jul/jul.js" defer></script>`, eftersom pluginet själv kontrollerar datumet.

Bygger du Origo med webpack och kopierar filer med copy-webpack-plugin behöver posten ett uttryckligt mål, annars hamnar filen i roten:

```js
{ from: 'plugins/jul/jul.js', to: 'plugins/jul/jul.js' }
```

## Testa utanför december

Lägg till `?jul` i adressen, till exempel `https://din-karta.se/?jul`. Laddraden sparar valet i `sessionStorage`, så snön ligger kvar även om kartan skickar vidare till en inloggning som tappar adressens parametrar. Valet gäller tills fliken stängs.

## Ta bort

Ta bort laddraden och filen. Pluginet sparar ingenting utöver `jul` i `sessionStorage` när `?jul` används.

## Bidra

Felrapporter och förslag tas emot som issues. Läs [CONTRIBUTING.md](CONTRIBUTING.md) innan du skickar en pull request. Projektet följer en [uppförandekod](CODE_OF_CONDUCT.md), och säkerhetsproblem rapporteras enligt [SECURITY.md](SECURITY.md).

## Bidragsgivare

- GIS-gruppen, Skövde kommun

Den som bidrar läggs till här.

## Licens

BSD 2-Clause, samma som Origo. Se [LICENSE](LICENSE).
