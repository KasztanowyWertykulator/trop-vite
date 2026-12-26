# Trop Vite, Ma Puce!

Przeglądarkowa gra o naprawianiu, tuningu i ściganiu się małym francuskim hatchbackiem z lat 90. Wygląda jak kadr komiksu, działa na telefonie i komputerze, nie wymaga instalacji.

## Co jest w grze

- **Garaż:** 17 zużytych części do naprawy, 35 silników i 69 części mechanicznych i wizualnych do wyboru.
- **Cztery sprinty:** miasto, wieś, offroad i plaża. Każdy ma trzy skróty z rampami i płotami do staranowania.
- **Wyścig:** trzech rywali, minimapka, prędkościomierz, nagrody, zużycie auta i tabela wyników.

## Sterowanie

| Klawisz | Działanie |
| --- | --- |
| Strzałki lub WASD | gaz, hamulec, skręt |
| Spacja | hamulec ręczny |
| R | powrót na trasę, sekunda kary |
| Esc | pauza |

Na telefonie przyciski są na ekranie.

## Uruchomienie

Otwórz `index.html` w przeglądarce. Nie ma kroku budowania ani zależności.

## Gdzie co zmienić

| Plik | Zawartość |
| --- | --- |
| `js/data.js` | silniki, części, ceny, usterki, rywale i odzywki mechanika |
| `js/world.js` | trasy, skróty, teren i dekoracje |
| `js/race.js` | fizyka jazdy, rywale, kamera, minimapka i zegar |
| `js/car-mesh.js` | kształt auta, części i garażu |
| `js/garage.js` | składanie auta z wybranych części |
| `js/audio.js` | muzyka i odgłosy |
| `js/ui.js` | menu, zakupy, zapis gry i sterowanie |
| `js/engine3d.js` | rysowanie 3D |
| `css/style.css` | wygląd menu |

Zapis gry i rekordy są trzymane w przeglądarce gracza.
