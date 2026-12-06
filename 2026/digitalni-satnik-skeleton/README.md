# Vrstvy — digitální šatník

Malá aplikace v Reactu a TypeScriptu pro správu oblečení a návrh outfitu podle počasí. Je vytvořená jako cvičný projekt: business logiku i volání API lze samostatně přepsat a ověřit testy.

## Spuštění

Potřebujete Node.js 20.19+ nebo 22+ a npm.

```bash
npm install
npm run dev
```

Otevřete adresu vypsanou v terminálu (obvykle `http://localhost:5173`). Produkční sestavení vytvoříte příkazem `npm run build`.

## Použití

- Přidejte, upravte nebo smažte oblečení. Ukázkové položky lze upravit či odstranit.
- Vyberte město pro načtení počasí z [Open-Meteo](https://open-meteo.com/) nebo zadejte teplotu a pravděpodobnost deště ručně. Zobrazená pravděpodobnost je **denní maximum**, nikoliv pravděpodobnost v aktuální hodinu.
- Šatník zůstává v `localStorage` daného prohlížeče; nesynchronizuje se mezi zařízeními. Předpověď odesílá souřadnice vybraného města službě Open-Meteo, nikoliv údaje o šatníku.
- Pokud zadaná data nebo počasí nejsou k dispozici, aplikace zobrazí chybu. Při chybě načtení uloženého šatníku data automaticky nepřepisuje.

## Cvičení

1. Přepište `src/business/validateClothing.ts`: zkontrolujte povinná pole a teplotní rozsah.
2. Přepište `src/business/suggestOutfit.ts`: vyberte položky podle teploty a deště. Hranice teplotního rozsahu platí včetně obou hodnot, déšť se očekává od 50 %.
3. Přepište `src/api/weatherApi.ts`: načtěte předpověď, ověřte odpověď a zpracujte chyby.

Testy spustíte příkazem:

```bash
npm test
```

Typy zkontrolujete příkazem `npm run typecheck`; kontrola typů je také součástí `npm run build`. Sdílené typy najdete v `src/types.ts`.

Testy API používají falešné odpovědi a nepotřebují síť. Pravidla jsou záměrně jednoduchá: neřeší vrstvení teplotních rozsahů ani ověření, zda je outfit vhodný pro konkrétního člověka.
