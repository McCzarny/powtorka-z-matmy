# Powtórka z matmy

Interaktywna powtórka z matematyki w formie statycznej strony HTML (bez bibliotek, bez builda i bez połączeń z siecią). Każdy temat ma krótki wstęp, dużą interaktywną wizualizację oraz losowe ćwiczenia z automatycznym sprawdzaniem i **rozwiązaniem krok po kroku** — kolejne kroki można odsłaniać już przed sprawdzeniem odpowiedzi.

Strona publikowana przez GitHub Pages: <https://mcczarny.github.io/powtorka-z-matmy/>

Po każdej zmianie na gałęzi `main` GitHub Pages automatycznie publikuje zawartość repozytorium (`index.html`).

## Działy

Wszystkie 11 tematów są dostępne z jednej sekcji nawigacji **„Wszystkie tematy”**.

### Działy z wizualizacją (lekcja + laboratorium + ćwiczenia)

| Dział | Wizualizacja (interaktywna) | Ćwiczenia (3 poziomy) |
| --- | --- | --- |
| **Procenty** | 100 klocków (klikanie/przeciąganie), suwaki procentu i liczby; w podpisie równoważność procentu i ułamka (np. `20% = 1/5`); paski ceny przed i po obniżce/podwyżce | realistyczne liczby (nie tylko wielokrotności 100); procent z liczby (np. `Ile wynosi 25% liczby 48?`, `Ile wynosi 20% liczby 35?`) — metoda ułamka zwykłego (`25% = 1/4`, `20% = 1/5`), rozkładu (`15% = 10% + 5%`, `30% = 3 · 10%`, `35% = 25% + 10%`, `45% = 50% − 5%`) lub ułamka dziesiętnego, wyjaśniana dopiero w krokach (treść pytania nie zdradza metody ani ułamka); cena po zmianie przez ułamek/współczynnik; cena przed obniżką przez odwrotność; „jakim procentem…”; „p% pewnej liczby to y — jaka to liczba?” (także `20% liczby to 14`); dystraktory zbliżone do wyniku i oparte na typowych błędach |
| **Pierwiastki** | kwadrat: bok ↔ pole; pierwiastek na osi liczbowej; **kolorowe upraszczanie**: rozkład na czynniki pierwsze → parowanie → wyłączanie par przed pierwiastek → wynik, z trybem „Dalej / Wstecz” | pierwiastki kwadratowe i sześcienne, upraszczanie, dodawanie po uproszczeniu |
| **Potęgi** | wzrost aⁿ (słupki + animacja), ujemny wykładnik (kroki i słupki), wykładnik ułamkowy (kwadrat/sześcian) — dodatnie podstawy | potęgi (dodatnie podstawy), wykładnik 0, ujemny i ułamkowy, własności działań na potęgach |
| **Logarytmy** | bez wykresów: analogia `log_a x = y ⇔ a^y = x` na kolorowych tokenach (a — kolor 1, y — kolor 2, x — kolor 3), suwaki podstawy i wyniku, przykłady, ostrzeżenie dla a = 1 | obliczanie logarytmów, ułamki i ujemne wykładniki, własności, dziedzina |
| **Moduł liczby** | oś liczbowa: odległość od 0 (`|x|`), odległość między liczbami (`|a − b|`) oraz równania i nierówności z modułem (`|x| = a`, `<`, `≤`, `>`, `≥`) z zaznaczaniem przedziałów i punktów otwartych/domkniętych | obliczanie modułu, odległość `|a − b|`, równania `|x| = a` (także `a < 0` → brak rozwiązań), nierówności z modułem i przypadki `a = 0`, `a < 0` |
| **Równania i nierówności liniowe** | waga (równowaga dla wybranego x), oś liczbowa, **panel „Co zrobimy z obiema stronami?”**: sugerowany krok, własne dodawanie/odejmowanie/mnożenie/dzielenie obu stron, historia przekształceń, animacja odwrócenia znaku nierówności przy liczbie ujemnej, zakaz dzielenia i mnożenia przez 0 | równania `ax + b = c`, równania z x po obu stronach, nierówności ze zmianą znaku, nawiasy, tożsamość/sprzeczność; kroki nazywają regułę po obu stronach |

### Działy z pierwotnej wersji (quiz)

- Kolejność działań
- Dodawanie, odejmowanie, mnożenie i dzielenie ułamków

## Jak korzystać

1. Wybierz temat w sekcji **Wszystkie tematy** i poeksperymentuj z wizualizacją (suwaki, przyciski, klikanie na osi/wykresie).
2. Wybierz poziom trudności: **Łatwy / Średni / Trudny**.
3. W ćwiczeniach możesz od razu klikać **Pokaż kolejny krok** (potem **Następny krok**) — każde kliknięcie odsłania jeden numerowany krok rozwiązania z wyjaśnieniem, co robimy i dlaczego. **Pokaż wszystkie kroki** odsłania całość.
4. Wybierz odpowiedź i kliknij **Sprawdź** — strona ocenia odpowiedź i podświetla poprawną. Kroki można nadal odsłaniać po sprawdzeniu.
5. Adres zapisuje wybrany dział w hashu (np. `#logarytmy`, `#modul`, `#rownania`), więc można do niego linkować. Stary adres `#modulo` przekierowuje na `#modul`. Przycisk księżyca/słońca przełącza motyw jasny/ciemny (domyślnie zgodny z ustawieniem systemu).

## Matematyka i przypadki brzegowe

- **Procenty** — zadania używają różnorodnych, realistycznych liczb (np. 35, 48, 64, 75, 120, 150, 240, 350, 420 — nie tylko wielokrotności 100), a wyniki są całkowite lub mają proste rozwinięcie dziesiętne. Treść zadania pyta tylko o wynik (np. „Ile wynosi 20% liczby 35?”) i nie podaje ułamka ani nie zdradza metody — zamiana procentu na ułamek i skracanie pojawiają się dopiero w krokach. Kroki pokazują różne strategie: zamianę procentu na ułamek zwykły (`20% = 1/5`, `25% = 1/4`, `75% = 3/4`), rozkład na łatwe części (`10% + 5%`, `3 · 10%`, `25% + 10%`, `50% − 5%`), mnożenie przez ułamek dziesiętny (`0,12 · x`), mnożnik ceny (`1 ± p/100` lub ułamek), dzielenie przez ułamek / mnożenie przez odwrotność przy szukaniu całości i ceny przed obniżką oraz skracanie ułamka przy „jakim procentem…”. Dystraktory są blisko poprawnej wartości (ok. 0,45–2,05× wyniku; przy cenie przed obniżką ok. 0,45–1,15×) i odpowiadają typowym błędom (zły kierunek zmiany, procent jako złotówki, zła podstawa, przesunięcie przecinka, pomylenie ceny przed/po, zły licznik/mianownik ułamka). W wizualizacji zaokrąglenie jest oznaczone znakiem `≈`.
- **Pierwiastki** — pierwiastek arytmetyczny (nieujemny); wizualizacja upraszczania używa rozkładu na czynniki pierwsze i par (zakres 2–200), z osobnymi kolorami par i czynnika pozostającego pod pierwiastkiem.
- **Potęgi** — laboratorium i ćwiczenia korzystają wyłącznie z dodatnich podstaw (a > 0). W zadaniach występują: potęgi o wykładniku naturalnym, wykładnik 0 (a⁰ = 1 dla a ≠ 0; w wyjaśnieniu wspomniano, że 0⁰ jest nieokreślone), wykładnik ujemny (a⁻ⁿ = 1/aⁿ) oraz własności działań na potęgach. Wykładnik ułamkowy jest ćwiczony na podstawach będących potęgami (np. 8^(2/3) = 4), a wzór a^(p/q) = q√(a^p) w labie ma zastrzeżenie a > 0. Ujemne podstawy, 0⁻ⁿ i pełna analiza dziedziny wykładnika ułamkowego nie są osobnymi zadaniami ani częścią labu.
- **Logarytmy** — dziedzina `a > 0, a ≠ 1, x > 0`; wizualizacja pokazuje wyraźne ostrzeżenie dla `a = 1`. Brak wykresów — nacisk na równoważność zapisu logarytmicznego i potęgowego.
- **Moduł liczby** — `|x|` jako odległość od 0; wizualizacja i ćwiczenia obejmują `a = 0` (np. `|x| > 0` → `x ≠ 0`, `|x| ≥ 0` → `x ∈ ℝ`) oraz `a < 0` (równanie i nierówności `<`, `≤` bez rozwiązań, a `>`, `≥` — wszystkie liczby rzeczywiste). Dystraktory nierówności są sprawdzane pod kątem równoważności zbiorów rozwiązań.
- **Równania i nierówności** — operacje wykonywane są na obu stronach; mnożenie/dzielenie przez liczbę ujemną w nierówności odwraca znak (z ostrzeżeniem i animacją), dzielenie i mnożenie przez 0 jest zablokowane z komunikatem, a `a = 0` prowadzi do tożsamości/sprzeczności. Punkt otwarty dla `<`/`>`, domknięty dla `≤`/`≥`.

## Struktura plików

```
index.html       – szkielet strony (nagłówek, jedna nawigacja, lekcja, laboratorium, quiz z krokami)
css/style.css    – styl „zeszytu w kratkę”, ciemny motyw, responsywność, style wizualizacji
js/core.js       – wspólne pomocniki matematyczne oraz pierwotny quiz (kolejność działań, ułamki)
js/labs.js       – interaktywne wizualizacje (LABS) i pomocniki laboratoryjne
js/topics.js     – generatory zadań, kroki rozwiązań, krótkie leady i lista TOPICS
js/app.js        – nawigacja, quiz, odsłanianie kroków, motyw, obsługa adresów z hashem
```

Strona nie używa zewnętrznych bibliotek, fontów ani zasobów sieciowych – działa również offline (wystarczy otworzyć `index.html` lub uruchomić lokalny serwer statyczny, np. `python3 -m http.server`).

## Jak dodać dział

1. Dopisz generator zadań (zwracający `{ q, opts, steps }`; każdy krok ma `{ m, note }`) w `js/topics.js` (lub `js/core.js` dla działów bez lekcji) i dodaj wpis do `TOPICS`.
2. Dla działu z lekcją dodaj `lesson: { lead, lab }`, a wizualizację zarejestruj jako `LABS[lab]` w `js/labs.js` (kontener `#lab`).
3. Uruchom stronę i sprawdź dział na szerokości telefonu (375 px) i desktopu (1440 px).
