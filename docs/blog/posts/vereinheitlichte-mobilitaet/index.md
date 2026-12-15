---
title: "Vereinheitlichte Mobilität: Eine App für Bahn, ÖPNV und Sharing"
slug: vereinheitlichte-mobilitaet
description: Was eine europaweite App für Bahn, Nahverkehr und Sharing bräuchte. Die Auskunft lässt sich mit offenen Daten bauen; beim gemeinsamen Buchen setzt die EU bei der Bahn an und lässt die letzte Meile aus. Belohnungen für klimafreundliche Wege zeigen in Feldversuchen bisher wenig messbare Wirkung.
date:
  created: 2026-11-27
categories:
- Digitalisierung
- Verkehrspolitik
tags:
- Unified Mobility
- Mobility as a Service
- Shared Mobility
- E-Scooter
- Taxi
- On-Demand-Verkehr
- Autonomes Fahren
- Ticketing
- Fahrgastrechte
- Echtzeitdaten
- Sprachmodelle
- Gamification
---

# Vereinheitlichte Mobilität: Eine App für Bahn, ÖPNV und Sharing

Eine Reise von Bochum an den Stadtrand von Lyon besteht aus drei Abschnitten: der Bahnfahrt über die Grenze, der Straßenbahn in Lyon und dem letzten Stück bis zur Haustür, etwa mit einem Leihrad. Wer so eine Strecke heute plant und bucht, braucht meist mehrere Apps und Konten und trägt das Risiko, wenn unterwegs ein Anschluss platzt. „Unified Mobility“, auf Deutsch etwa vereinheitlichte Mobilität, meint die Idee, all das in einer einzigen App zu bündeln: die Verbindung quer durch Europa finden, Verspätungen und Baustellen live sehen, Zug und Leihrad in einem Schritt buchen und die Reise notfalls einfach im Chat beschreiben.

<!-- more -->

Viele Teile dieser Idee gibt es bereits, nur nicht an einem Ort. Fahrpläne und Echtzeitdaten liegen in Europa weitgehend offen vor, und mit ihnen lässt sich schon heute eine grenzüberschreitende Auskunft bauen. Beim gemeinsamen Buchen sind dagegen mehrere Anläufe gescheitert. Die EU-Kommission hat im Mai 2026 neue Regeln vorgeschlagen, die bei der Bahn ansetzen und die letzte Meile ausklammern. Auf dem Weg durch die einzelnen Bausteine geht es auch um zwei Ideen, die über die reine Auskunft hinausgehen: Apps, die klimafreundliche Wege erkennen und belohnen, und autonome Shuttles, die eines Tages zum Bahnhof fahren könnten.

## Fahrpläne und Echtzeitdaten sind offen verfügbar, Störungsmeldungen verstreut

Für die Reiseauskunft gibt es etablierte offene Formate: GTFS (General Transit Feed Specification) für Fahrpläne, GTFS Realtime für Verspätungen, Fahrzeugpositionen und Störungen[^1] sowie GBFS (General Bikeshare Feed Specification) für Leihräder, E-Scooter und Carsharing, also dafür, wo welches Fahrzeug gerade steht[^2]. Eine EU-Verordnung von 2017, überarbeitet 2024, verpflichtet die Mitgliedstaaten, solche Daten für alle Verkehrsmittel über ein zentrales nationales Portal bereitzustellen, in Deutschland über die Mobilithek[^3]. Diese Pflicht gilt jedoch nur für Informationen, nicht für das Buchen[^4].

Dass sich daraus eine grenzüberschreitende Auskunft bauen lässt, zeigt Transitous. Der anbieterneutrale Routingdienst wird von einer Community betrieben und unter anderem von GNOME Maps und KDE Itinerary genutzt[^5]. Er läuft auf dem Open-Source-Router MOTIS, der auch GBFS-Daten verarbeitet und damit Verbindungen berechnet, die mit dem Leihrad zum Bahnhof starten[^6].

Schwieriger sind Störungen und Baustellen, weil die Meldungen auf viele Stellen verteilt sind. Am 27. November 2026 listete zuginfo.nrw für die folgenden 24 Stunden 58 Meldungen zum Regionalverkehr in NRW, darunter 36 zu Baustellen. Die Verkehrslage-Seite der DB zeigte am selben Tag 63 Meldungen in NRW und 496 bundesweit[^7]. Beide Quellen speisen sich aus unterschiedlichen Systemen und überschneiden sich nur teilweise. Störungen bei Bus und Straßenbahn veröffentlichen die einzelnen Verkehrsunternehmen zusätzlich selbst. Diese Quellen zusammenzuführen, ist vor allem Fleißarbeit, aber kein grundsätzliches Hindernis.

## Gemeinsames Buchen ist bisher an Geschäftsmodell und Politik gescheitert

Der naheliegende Weg zum Buchen besteht darin, dass eine einzelne App Verträge mit allen Verkehrsunternehmen und Sharing-Anbietern schließt und deren Tickets weiterverkauft. In der Verkehrsforschung heißt dieses Konzept Mobility as a Service (MaaS). Ein bekanntes Beispiel ist die App Whim der finnischen Firma MaaS Global, die auch Monatsabos über mehrere Verkehrsmittel anbot. Whim kam in Helsinki auf rund 10.000 monatlich aktive Nutzende; 2022 setzte MaaS Global 3,8 Millionen Euro um und machte 9,3 Millionen Euro Verlust. Im März 2024 meldete das Unternehmen Insolvenz an. Die Fachpresse nennt das Abo-Modell als einen Grund für die Verluste[^8].

In Deutschland unternahm die Branche selbst einen Anlauf. Die 2019 gegründete Projektgesellschaft Mobility inside unter dem Dach des Verbands Deutscher Verkehrsunternehmen (VDV) sollte die Tickets aller Verkehrsverbünde in einer App bündeln und später auch Bike- und Carsharing einbinden. Im Ruhrgebiet boten BOGESTRA und DSW21 ab 2022 eigene Varianten der App an. Im Dezember 2023 beschlossen die Gesellschafter das Aus, nachdem Bund und Länder entschieden hatten, für das Deutschlandticket keine bundesweite Plattform zu unterstützen[^9].

Beide Vorhaben scheiterten unter anderem daran, dass sie Verträge mit jedem einzelnen Anbieter brauchten. Für den Bahnmarkt erklärt die EU-Kommission, warum solche Vereinbarungen schwer zustande kommen: Die wichtigsten Ticketplattformen gehören Bahnunternehmen, die wenig Anreiz haben, Konkurrenten sichtbar zu machen oder eigene Tickets über unabhängige Plattformen zu verkaufen[^10].

Hinzu kommen die Fahrgastrechte. Nach EU-Recht ist ein Fahrgast bei einem verpassten Anschluss nur dann geschützt, wenn er ein durchgehendes Ticket eines Bahnunternehmens oder mehrerer kooperierender Bahnen besitzt[^10]. Wer zwei Tickets getrennt kauft, trägt das Risiko selbst, auch wenn beide in derselben App gebucht wurden.

## Die EU will Bahntickets für alle Plattformen öffnen und nimmt den ÖPNV aus

Am 13. Mai 2026 hat die EU-Kommission unter dem Titel „Eine Fahrt, ein Ticket, volle Rechte“ drei Verordnungsvorschläge zu Bahntickets, zum multimodalen Buchen und zu Fahrgastrechten vorgelegt[^11]. Nach ihrer Auswertung gab es auf 76 von 100 untersuchten Strecken in der EU Verbindungen mit mehreren Verkehrsmitteln, doch nur sehr wenige Plattformen zeigten solche Kombinationen an[^12]. Für eine Reise wie die nach Lyon sind vier Punkte des Pakets entscheidend:

- Jede Bahn muss ihre Tickets auf Anfrage über Online-Plattformen verkaufen lassen, zu fairen Bedingungen und mit Echtzeitdaten. Plattformen dürfen Fahrten verschiedener Bahnen zu einem Ticket kombinieren[^4]. Einigen sich Bahn und Plattform nicht binnen acht Monaten nach der Anfrage, legt die nationale Regulierungsbehörde die Bedingungen fest[^10].
- Plattformen, die zu einer Bahn mit mindestens 50 % Marktanteil im Land gehören, müssen alle Bahnverbindungen dieses Landes anzeigen und auf Wunsch Tickets der Konkurrenz verkaufen[^10]. In Deutschland beträfe das voraussichtlich bahn.de und den DB Navigator.
- Wer eine Reise mit mehreren Bahnen als ein Ticket kauft, hat bei einem verpassten Anschluss Anspruch auf Weiterfahrt oder Erstattung, auf Betreuung und auf Entschädigung. Hat die Plattform eine zu knappe Umstiegszeit verkauft, haftet sie selbst[^10].
- Plattformen müssen Angebote neutral sortieren, etwa nach Preis, Dauer und Treibhausgasemissionen, und dürfen eigene Angebote nicht bevorzugen[^12].

Noch sind das Vorschläge, denen Parlament und Rat zustimmen müssen. Die Kommission ging bei der Vorlage davon aus, dass die Regeln für Bahntickets ab etwa der zweiten Hälfte 2028 greifen[^4].

Stadtverkehr, Sharing und Angebote ohne Fahrplan klammern die Vorschläge dagegen aus. Der Entwurf zum multimodalen Buchen gilt nicht für Verkehr, der hauptsächlich einer Stadt oder einem Ballungsraum samt Umland dient[^12]. Die Regeln für Bahntickets gelten nicht für eigenständige Netze, die nur dem Stadt- und Vorortverkehr dienen, und nicht für Verbundtickets mit mehreren Verkehrsmitteln, solange die Bahnfahrt auch einzeln erhältlich ist[^4]. Als Verkehrsdienst zählt der Vorschlag zum multimodalen Buchen nur die Beförderung mit Flugzeug, Bahn, Bus oder Schiff nach veröffentlichtem Fahrplan[^12]. Taxis und Rufbusse ohne festen Fahrplan fallen damit heraus, Leihräder, E-Scooter und Carsharing erwähnt er gar nicht. Für die Bahnfahrt von Bochum nach Lyon würde das Paket vieles verändern, für Straßenbahn und Leihrad am Ziel nichts.

## Taxi und Rufbus sind per App buchbar, aber getrennt von der übrigen Reise

Wo abends oder auf dem Land kein Taktverkehr fährt, bleiben für die letzte Meile Taxi und Rufbus. Taxis vermitteln Apps wie FreeNow, das seit 2025 zum US-Fahrdienst Lyft gehört[^13]. Mit dem Nahverkehr verknüpft ist das Taxi in NRW über die Mobilitätsgarantie der Verkehrsverbünde: Fährt ein Bus oder Zug mindestens 20 Minuten verspätet ab, darf man auf Taxi, Sharing oder einen Fernverkehrszug ausweichen. Taxi und Sharing werden tagsüber bis zu 30 Euro erstattet, zwischen 20 und 5 Uhr bis zu 60 Euro. Fahrdienste wie Uber und verpasste Anschlüsse deckt die Garantie nicht ab[^14]. Eine App, die die Verspätung aus den Echtzeitdaten kennt, könnte in diesem Fall direkt ein Taxi anbieten und den Erstattungsantrag vorbereiten. Heute müssen Fahrgäste beides selbst erledigen.

Rufbusse, auch On-Demand-Verkehr oder Ridepooling genannt, fahren ohne festen Fahrplan: Fahrgäste bestellen die Fahrt per App oder Telefon, und das Fahrzeug sammelt unterwegs weitere Personen ein. Seit Dezember 2025 bündelt die Landesplattform rufmobil.nrw solche Dienste in einer App, gefördert vom Verkehrsministerium mit rund 8,5 Millionen Euro. Am 29. November 2026 waren 14 Gebiete angeschlossen, im Ruhrgebiet Bussi in Essen, myBUS in Duisburg und der Revierflitzer in Oberhausen. Ob das Deutschlandticket gilt, regelt weiterhin jedes Angebot selbst[^15]. Anders als bei Mobility inside steht hier das Land hinter der gemeinsamen Plattform. Eine offene Schnittstelle, über die andere Apps Fahrten buchen könnten, beschreiben die veröffentlichten Unterlagen nicht.

## Geteilte Angebote ergänzen den ÖPNV am ehesten als Teil der Verbindung

Ob geteilte E-Scooter und Leihräder Autofahrten ersetzen, wird in der Forschung unterschiedlich bewertet. Eine Studie der ETH Zürich wertete GPS-Daten und Befragungen von 540 Personen aus: Geteilte E-Scooter und E-Bikes ersetzten in Zürich vor allem Fußwege, ÖPNV und Fahrrad und verursachten dadurch mehr CO₂ als die Wege, an deren Stelle sie traten[^16].

Das Institut für Landes- und Stadtentwicklungsforschung (ILS) in Dortmund kommt für NRW zu einem anderen Bild, weil es statt einzelner Wege den Alltag der Nutzenden betrachtet[^17]. In einer nicht repräsentativen Befragung von 1.606 Personen hatten 66 % der aktiven E-Scooter-Nutzenden eine ÖPNV-Zeitkarte und legten 22 % ihrer Wege mit dem Auto zurück. Bei Befragten mit Konto, aber ohne aktive Nutzung, lagen die Werte bei 44 % und 36 %. Gut ein Drittel der aktiven Nutzenden kombinierte den E-Scooter mit Bus und Bahn, meist auf dem Weg zur Haltestelle oder von dort weiter.

Beim Ridepooling privater Anbieter in der Großstadt sieht es ähnlich aus wie in Zürich. Das Wissenschaftszentrum Berlin für Sozialforschung (WZB) befragte 3.542 Fahrgäste des Dienstes CleverShuttle in vier deutschen Städten: Rund 55 % wären sonst mit Bus oder Bahn gefahren, knapp 20 % mit Taxi oder Uber und knapp 10 % mit dem eigenen Auto[^18].

Bei privaten Mitfahrgelegenheiten (Ridesharing) bieten Privatleute freie Plätze auf einer Fahrt an, die sie ohnehin unternehmen. Auf langen Strecken ersetzen sie vor allem den Zug. In einer Befragung für die französische Umweltagentur ADEME mit gut 1.300 Antworten, überwiegend von BlaBlaCar-Nutzenden, hätten 67 % der Mitfahrenden sonst den Zug genommen. Zwei Drittel der Fahrerinnen und Fahrer wären auch ohne Mitfahrende gefahren, und unterm Strich sanken die Emissionen pro Fahrgemeinschaft um etwa 12 %[^19].

Die ILS-Daten zeigen nur einen Zusammenhang, und die Zahlen von WZB und ADEME beruhen auf Selbstauskünften der Befragten. Zusammen ergeben die Studien dennoch ein stimmiges Bild: Als eigenständige Alternative konkurrieren geteilte Angebote vor allem mit Fußweg, Fahrrad, Bus und Bahn, als Teil einer ÖPNV-Reise können sie Autofahrten ersetzen. Ihren größten Nutzen haben Leihrad, E-Scooter und Rufbus demnach als Teilstrecke einer Verbindung, idealerweise im selben Tarif.

Im DB Navigator lassen sich in der Umgebungskarte Fahrräder und E-Scooter von Call a Bike, Dott und Voi direkt buchen[^20]. Eine Verknüpfung mit Verbindungen oder Zugtickets beschreibt die DB dort nicht. Das ILS empfiehlt genau diese Verknüpfung: Abstellflächen an Bahnhöfen sowie die Aufnahme von E-Scootern, Bike- und Carsharing in das stadtregionale ÖPNV-Ticketing in NRW. Das dürfte „den ÖV deutlich attraktiver machen“[^17].

## Belohnungen für klimafreundliche Wege finden Zuspruch, ändern das Verhalten aber kaum messbar

Eine App, die Verbindungen plant und Tickets verkauft, weiß ohnehin, wie jemand unterwegs ist. Daraus entsteht die Idee, klimafreundliche Wege zu belohnen: Die App erkennt anhand von Ortungsdaten und Bewegungssensoren des Smartphones, ob jemand zu Fuß geht, Rad fährt, Bus fährt oder im Auto sitzt, und vergibt dafür Punkte. Die Punkte lassen sich gegen Gutscheine eintauschen, oder die App zählt eine Serie („seit 12 Tagen ohne Auto“) hoch, wie es Sprachlern-Apps mit täglichen Lektionen tun. Die automatische Erkennung funktioniert weitgehend: Die in Schweizer Studien eingesetzte Tracking-Technik des Anbieters MotionTag ordnet nach Angaben der Forschenden rund 92 % der Wege dem richtigen Verkehrsmittel zu. Flugzeug, Auto, U-Bahn, Straßenbahn und Fußwege erkennt sie zuverlässig, bei Fahrrad, Bus und Zug liegt sie häufiger daneben[^goetz].

Größere Praxisversuche gab es in Bologna und Wien. Bei „Bella Mossa“ in Bologna sammelten Teilnehmende mit der App BetterPoints Punkte für jeden Weg zu Fuß, mit dem Rad, mit Bus und Bahn oder per Carsharing und lösten sie bei örtlichen Geschäften ein, die im Gegenzug Sichtbarkeit erhielten. Statt der angepeilten 10.000 legten über 21.000 Menschen ein Konto an, rund 15.000 nutzten es aktiv. In einer Befragung gaben 73 % an, seltener Auto zu fahren, 77 %, mehr zu Fuß zu gehen. Belohnt wurden allerdings auch alle, die schon vorher zu Fuß oder mit dem Bus unterwegs waren[^bella]. Wien startete Anfang 2020 den „Kultur-Token“: Eine App ermittelte, wie viel CO₂ jemand durch Fußwege, Radfahrten und ÖPNV einspart. Je 20 kg ergaben einen Token, der gegen Eintritt etwa ins Wien Museum oder ins Konzerthaus eingetauscht werden konnte. Der Test mit 1.000 Teilnehmenden wurde wegen der Corona-Beschränkungen abgebrochen[^kulturtoken].

Kontrollierte Experimente fallen nüchterner aus. In einem Feldversuch mit 410 Personen aus der ganzen Schweiz bekam die Hälfte vier Wochen lang die „Swiss Climate Challenge“-App mit CO₂-Bilanz, Vergleich mit anderen und persönlichen Zielen, die andere Hälfte eine reine Tracking-App. Die Emissionen der App-Gruppe lagen um 9,8 % niedriger, der Unterschied war aber statistisch nicht gesichert. Nur 31 % der App-Gruppe nutzten die App an mindestens der Hälfte der Tage[^goetz]. Bei einem zweimonatigen Mobilitätswettbewerb der Hochschule Luzern mit 195 Studierenden und Mitarbeitenden gab es Punkte für Fuß-, Rad- und ÖPNV-Wege und Gutscheine im Wert von insgesamt 3.150 Franken zu gewinnen. Weder die Preise noch begleitende Appelle veränderten das Verhalten messbar[^luzern]. Übersichtsarbeiten zu Gamification im Verkehr kommen entsprechend zu keinem einheitlichen Urteil über deren Wirkung[^wang].

Aus den Versuchen lassen sich mehrere Probleme ablesen. Der Sensor erkennt das Verkehrsmittel, nicht aber, ob der Weg sonst mit dem Auto zurückgelegt worden wäre. Ein Belohnungssystem verteilt deshalb einen großen Teil seiner Gutscheine an Menschen, die ohnehin klimafreundlich unterwegs sind. Serien können zudem nach hinten losgehen: Laut sieben Experimenten aus der Konsumforschung motiviert eine laufende Serie, eine gerissene Serie senkt dagegen die Bereitschaft weiterzumachen. Der Effekt fällt schwächer aus, wenn sich eine Serie reparieren lässt[^streaks]. Im Alltag reißt eine Serie schnell, etwa durch eine notwendige Autofahrt oder eine Woche Regen. Ein Wochenziel, das Ausnahmen zulässt, liegt deshalb näher als ein Tageszähler. Beim Schummeln setzte der Luzerner Wettbewerb auf die automatische Erkennung statt auf Angaben der Teilnehmenden und verzichtete auf Minuspunkte für Autofahrten, weil sonst ein Anreiz entstanden wäre, das Tracking für diese Fahrten abzuschalten[^luzern].

Schließlich setzt jede dieser Apps voraus, dass sie den Standort ständig im Hintergrund aufzeichnet. Das Projekt ATMo² der TU Dortmund und der Universität Duisburg-Essen, gefördert vom NRW-Umwelt- und Verkehrsministerium, entwickelt für das Rhein-Ruhr-Gebiet eine App, die alltägliche Wege erfasst und klimafreundliche Alternativen vorschlägt. Das Verkehrsmittel soll sie direkt auf dem Smartphone erkennen, damit die Bewegungsdaten das Gerät nicht verlassen müssen. Darauf aufbauend erarbeitet das Projekt Anreize aus Gamification und Nudging; Experimente vor Ort zum Mobilitätsverhalten laufen von Dezember 2026 bis Februar 2027[^atmo]. Weitere Praxisbeispiele für materielle, immaterielle und spielerische Anreize hat das Umweltbundesamt 2025 in einer Broschüre mit zwölf Fallstudien zusammengestellt[^uba].

## Sprachmodelle verstehen die Anfrage, die Verbindung berechnet ein Router

Eine Anfrage wie „Samstagvormittag von Bochum nach Lyon, mit Kinderwagen, höchstens zweimal umsteigen“ lässt sich im Chat schneller formulieren als über eine Suchmaske mit vielen Filtern. Für eine verlässliche Antwort braucht ein Assistent jedoch Fahrpläne, Echtzeitdaten und Preise vom selben Tag, und solche Daten kennt kein Sprachmodell aus seinem Training.

Der Benchmark TravelPlanner von 2024 zeigt, wie unzuverlässig Sprachmodelle allein planen. Bei 1.225 Aufgaben zur Reiseplanung mit Flügen, Unterkünften und Restaurants fand GPT-4 trotz Zugriff auf Suchwerkzeuge nur in 0,6 % der Fälle einen Plan, der alle Bedingungen erfüllte[^21]. Eine Gruppe am MIT ließ das Sprachmodell die Anfrage stattdessen in ein formales Problem übersetzen, das ein mathematischer Löser bearbeitet, und erreichte auf demselben Benchmark 93,9 %[^22]. Ähnlich arbeitet TransitGPT von der University of Illinois mit Fahrplänen: Das Sprachmodell schreibt Python-Code, der die Frage in den GTFS-Daten beantwortet[^23].

Daraus ergibt sich eine Arbeitsteilung: Das Sprachmodell übersetzt die Anfrage in Parameter für einen Router wie MOTIS, der Router rechnet mit den aktuellen Daten, und das Sprachmodell erklärt das Ergebnis. Jede Verbindung, jeder Preis und jede Störungsmeldung im Chat sollte aus dem Router oder dem Buchungssystem stammen und dorthin verlinken.

<figure markdown="span">
  ![Ablauf: Anfrage im Chat, Sprachmodell übersetzt in Parameter, Router berechnet mit Fahrplänen, Echtzeit- und Sharing-Daten die Verbindungen, Sprachmodell erklärt das Ergebnis](sprachmodell-und-router.svg)
  <figcaption>Arbeitsteilung: Das Sprachmodell übersetzt und erklärt, der Router rechnet</figcaption>
</figure>

## Autonome Shuttles fahren erst im Test und passen am besten als Zubringer zur Bahn

Fahrzeuge ohne Fahrer würden zwei weitere Möglichkeiten eröffnen: eine autonome Fahrt direkt von der Haustür bis zum Ziel oder einen geteilten Zubringer zum nächsten Fernverkehrshalt, für die Reise nach Lyon etwa zum ICE in Bochum Hbf. In Deutschland fahren solche Fahrzeuge bisher nur im Testbetrieb, mit Sicherheitspersonal an Bord und kostenlos für registrierte Fahrgäste. Im Projekt KIRA von DB und RMV sollten ab dem Frühjahr 2026 acht Shuttles im Kreis Offenbach und in Darmstadt fahren, mittwochs bis freitags tagsüber[^24]. In Hamburg fährt MOIA seit Juli 2026 mit bis zu zehn autonomen VW ID. Buzz[^25]. Dort hat die Stadt außerdem mit FreeNow einen Pilotbetrieb mit Robotaxis, also autonomen Pkw, vereinbart, die Fahrgäste zu wichtigen Knoten des Nahverkehrs bringen und örtliche Taxiunternehmen einbinden sollen[^13].

Ob die direkte Fahrt oder der Zubringer günstiger ist, hängt davon ab, wie gut sich Fahrten bündeln lassen. Nach einer Kostenanalyse der ETH Zürich lässt sich öffentlicher Verkehr in dichten Städten günstiger anbieten als autonome Taxis, auch geteilte, und als das eigene Auto. Wo sich Fahrten nicht zu größeren Einheiten bündeln lassen, bedienen geteilte Fahrzeuge die Nachfrage effizienter[^26]. Eine Simulation des MIT für Singapur hat diese Arbeitsteilung auf dem Weg zur Bahn durchgespielt: Stark genutzte Zubringerbusse blieben bestehen, elf schwach genutzte Linien übernahmen geteilte autonome Fahrzeuge. Mit 17 autonomen Fahrzeugen liefen und warteten die Fahrgäste morgens nicht länger als mit dem Bus, im Schnitt sieben Minuten. Ohne geteilte Fahrten brauchte es 22 Fahrzeuge[^27].

Die direkte autonome Fahrt dürfte damit die teurere Option bleiben. Der geteilte Zubringer wäre günstiger und würde weniger Verkehr verursachen, weil sich mehrere Fahrgäste ein Fahrzeug teilen und die lange Strecke auf der Schiene liegt. Preise gibt es noch nicht, solange alle Testfahrten kostenlos sind. Im Alltag braucht der Zubringer außerdem einen Anschlussschutz: Werden Shuttle und ICE getrennt gebucht, trägt der Fahrgast das Risiko eines verpassten Zuges selbst, wie heute bei zwei getrennten Bahntickets. Am einfachsten ließe sich das lösen, wenn die Bahn den Zubringer zusammen mit dem Zugticket verkauft. Bei KIRA betreibt DB Regio die Shuttles bereits selbst[^24].

## Die Reise nach Lyon lässt sich heute planen, aber nur in Teilen buchen

Für die Reise von Bochum an den Stadtrand von Lyon ergibt sich damit ein gemischtes Bild. Die Verbindung mit Live-Verspätungen, einschließlich des Leihrads am Ziel, lässt sich heute mit offenen Daten und Open-Source-Software berechnen. Baustellen und Störungen ließen sich ergänzen, sobald jemand die verstreuten Quellen zusammenführt. Ein Chat-Assistent, der die Anfrage versteht und den Router rechnen lässt, ist technisch machbar, aber im Alltag noch nicht erprobt.

Buchen lässt sich die Reise dagegen nur so weit, wie Anbieter freiwillig mitmachen. Ein durchgehendes Bahnticket mit Anschlussschutz gibt es nur bei kooperierenden Bahnen. Das EU-Paket würde das ändern, nach Einschätzung der Kommission ab etwa der zweiten Hälfte 2028. Straßenbahnticket und Leihrad in Lyon blieben auch dann separate Käufe, weil die Vorschläge Stadtverkehr und Sharing ausnehmen. Taxi und Rufbus lassen sich per App bestellen, aber nicht mit der Verbindung verknüpfen, und autonome Shuttles fahren bisher nur kostenlos im Test.

<figure markdown="span">
  ![Übersicht für die drei Abschnitte Bahn, Straßenbahn und Leihrad: Verbindung finden geht überall mit offenen Daten; gemeinsam buchen geht heute nur bei kooperierenden Bahnen; nach dem EU-Vorschlag gäbe es für die Bahn ein Ticket mit Anschlussschutz, Straßenbahn und Leihrad bleiben ausgenommen; vorgeschlagen ist ein Ticket für die ganze Reise über offene Buchungsschnittstellen](reise-lyon-planen-buchen.svg)
  <figcaption>Die Reise von Bochum nach Lyon: planen, buchen heute, nach dem EU-Vorschlag und mit offenen Schnittstellen</figcaption>
</figure>

Für die letzte Meile hängt eine gemeinsame Buchung damit an Ländern, Verbünden und Städten. Sie könnten offene Buchungsschnittstellen zur Bedingung machen, wenn sie Sharing-Anbieter zulassen oder Verkehrsleistungen vergeben. Bei Rufbussen zeigt rufmobil.nrw, dass ein Land eine gemeinsame Plattform selbst organisieren kann. Bei autonomen Shuttles, deren Tests heute öffentlich gefördert werden, ließe sich eine offene Schnittstelle von Anfang an vorschreiben. Belohnungen für klimafreundliche Wege könnten eine solche Plattform ergänzen; ob sie mehr bewirken als Zuspruch bei denen, die schon heute Bus und Rad fahren, sollen Projekte wie ATMo² bis 2027 zeigen.

## Ein Klick-Prototyp zeigt die Bausteine in einer App

Wie die beschriebenen Bausteine in einer App zusammenpassen könnten, zeigt der folgende Prototyp mit dem Arbeitstitel „Anschluss“. Er läuft vollständig im Browser, verbindet sich mit keinem Dienst und speichert nichts. Alle Anbieter, Linienverläufe, Preise, Verspätungen und Nutzerdaten sind erfunden; Namen wie „Transeuropa Bahn“, „Flitz“ oder „Teilwagen“ stehen für keine realen Unternehmen. Die Verbindungen berechnet ein stark vereinfachter Router aus festen Geschwindigkeiten und Takten. Ausprobieren lässt sich Folgendes:

- **Planen:** Start, Ziel, Verkehrsmittel und Fokus wählen, wahlweise nur mit Bus und Bahn oder multimodal. Die Ergebnisse sind nach Dauer, Preis oder CO₂ sortiert, aktive Abos werden auf den Preis angerechnet. Für die Reise nach Lyon zeigt die App ein Durchgangsticket für beide Züge und den Hinweis, dass das Straßenbahnticket in Lyon vor Ort gekauft werden muss.
- **Störungen:** Eine erfundene Weichenstörung beim RE 1 ist für „heute“ eingerechnet. Weil der Zug mehr als 20 Minuten später fährt, bietet die App ein Taxi an und legt den Antrag für die Mobilitätsgarantie an.
- **Karte:** Eine schematische Umgebung mit Abfahrten, E-Scootern, Leihrädern, Carsharing, einem Rufbus-Punkt und einem Halt des autonomen Shuttles. Fahrzeuge lassen sich reservieren und im Zeitraffer fahren.
- **Assistent:** Eine Anfrage wie „Samstagvormittag nach Lyon, mit Kinderwagen, höchstens zweimal umsteigen“ wird in Parameter für den Router übersetzt; die Antwort zeigt die Parameter und die Verbindungen aus dem Router. Statt eines Sprachmodells übernehmen im Prototyp einfache Regeln das Übersetzen.
- **Tickets & Abos:** Deutschlandticket sowie erfundene Abos für E-Scooter, Leihrad, Carsharing und Fernverkehr lassen sich ein- und ausschalten; die Preise im Planer ändern sich sofort.
- **Profil:** Ein Wochenziel mit eingeplanten Autotagen und einem Serienschutz statt eines Tageszählers, Punkte ohne Abzug für Autofahrten und eine Wegeerkennung, die auf dem Gerät bleibt.

<div class="prototype-embed">
  <iframe src="prototype/index.html" title="Klick-Prototyp der Mobilitäts-App „Anschluss“ mit erfundenen Daten" loading="lazy" sandbox="allow-scripts"></iframe>
</div>

[Prototyp in eigenem Fenster öffnen](prototype/index.html){ target="_blank" rel="noopener" }

!!! info "KI-Nutzung"

    Recherche und Formulierung dieses Artikels wurden größtenteils mit Hilfe von generativer KI (LLMs) unterstützt.
    Für diesen Artikel wurde experimentell der folgende Ansatz verfolgt: Ideen für die Struktur des Artikels und den Inhalt wurden per Hand skizziert und dann zusammen mit Artikeln/Papern an Claude Code übergeben, welcher dann den finalen Artikel formuliert hat.
    Der Prototyp am Ende des Artikels wurde nach einer Beschreibung der gewünschten Funktionen mit Claude Code programmiert.


[^1]: [GTFS Realtime Reference, MobilityData (gtfs.org)](https://gtfs.org/documentation/realtime/reference/)
[^2]: [General Bikeshare Feed Specification (GBFS), MobilityData (github.com)](https://github.com/MobilityData/gbfs)
[^3]: [Delegierte Verordnung (EU) 2024/490 zur Änderung der Verordnung (EU) 2017/1926 über multimodale Reiseinformationsdienste (eur-lex.europa.eu)](https://eur-lex.europa.eu/eli/reg_del/2024/490/oj); [Mobilithek (mobilithek.info)](https://mobilithek.info/)
[^4]: [Vorschlag für eine Verordnung über den Verkauf von Bahntickets, COM(2026) 232, EU-Kommission, 2026, Begründung S. 5, Art. 2, 4, 6 und 15, Finanzbogen Abschnitt 1.5.1 (transport.ec.europa.eu)](https://transport.ec.europa.eu/document/download/a3284ec0-f1ad-4ee4-a558-5d4c17948046_en?filename=COM_2026_232_Proposal_on_rail_ticketing.pdf)
[^5]: [Transitous (transitous.org)](https://transitous.org/); [Transitous-Repository (github.com)](https://github.com/public-transport/transitous)
[^6]: [MOTIS – Modular Open Transportation Information System (github.com)](https://github.com/motis-project/motis)
[^7]: Abgerufen am 27.11.2026 um 11:53 Uhr: [zuginfo.nrw](https://www.zuginfo.nrw/) (Meldungen der nächsten 24 Stunden) und [DB Verkehrslage (verkehrslage.db.info)](https://verkehrslage.db.info/) (Meldungen des Tages).
[^8]: [MaaS Global has filed for bankruptcy, Sustainable Bus, 2024 (sustainable-bus.com)](https://www.sustainable-bus.com/news/maas-global-bankruptcy-whim/)
[^9]: [Mobile Ticketing, Abschnitt „Mobility inside“, Wikipedia, mit Verweis auf die Pressemitteilung des RMV vom 04.12.2023 (de.wikipedia.org)](https://de.wikipedia.org/w/index.php?title=Mobile_Ticketing&oldid=272190758)
[^10]: [Questions and answers – Passenger Package, EU-Kommission, 13.05.2026 (transport.ec.europa.eu)](https://transport.ec.europa.eu/document/download/32fba5d7-3ac7-4dd0-bba7-873a5fa94ffe_en?filename=Questions_and_answers_Passenger_Package.pdf)
[^11]: [Eine Fahrt, ein Ticket, volle Rechte, Vertretung der EU-Kommission in Deutschland, 13.05.2026 (germany.representation.ec.europa.eu)](https://germany.representation.ec.europa.eu/nachrichten-und-veranstaltungen/pressemitteilungen/eine-fahrt-ein-ticket-volle-rechte-eu-kommission-will-europaweite-reisebuchungen-und-bahnreisen-2026-05-13_de); [One journey, one ticket, full rights, EU-Kommission, 13.05.2026 (transport.ec.europa.eu)](https://transport.ec.europa.eu/news-events/news/one-journey-one-ticket-full-rights-commission-simplifies-europe-wide-travel-booking-and-train-travel-2026-05-13_en)
[^12]: [Vorschlag für eine Verordnung über multimodales Buchen, COM(2026) 231, EU-Kommission, 2026, Begründung S. 1–3, Art. 2 und Art. 3 Nr. 5 (transport.ec.europa.eu)](https://transport.ec.europa.eu/document/download/17596ca2-fad5-467e-b71a-c490baf0bcd1_en?filename=COM_2026_231_Proposal_on_multimodal_booking.pdf)
[^13]: [Hamburg und Freenow by Lyft starten Robotaxi-Test, automotiveIT, 30.01.2026 (automotiveit.eu)](https://www.automotiveit.eu/autonomes-fahren/hamburg-und-freenow-by-lyft-starten-robotaxitest/2597665)
[^14]: [Mobilitätsgarantie NRW, DB Regio NRW (bahn.de)](https://microsites.bahn.de/regional-de/regionen/nrw/services/mobilitaetsgarantie); [Mobilitätsgarantie NRW, Verbraucherzentrale NRW, Stand 06.07.2023 (verbraucherzentrale.nrw)](https://www.verbraucherzentrale.nrw/wissen/reise-mobilitaet/unterwegs-sein/mobilitaetsgarantie-nrw-ansprueche-verfallen-nach-14-tagen-85745)
[^15]: [Startschuss für rufmobil.nrw, Kompetenzcenter Digitalisierung NRW, 10.12.2025 (kcd-nrw.de)](https://www.kcd-nrw.de/service/aktuelles/details/eine-app-fuer-alle.html); [rufmobil.nrw, mobil.nrw, Gebietsliste und FAQ, abgerufen am 29.11.2026 (mobil.nrw)](https://www.mobil.nrw/verbinden/rufmobilnrw.html)
[^16]: [Mode choice, substitution patterns and environmental impacts of shared and personal micro-mobility, D. J. Reck, H. Martin, K. W. Axhausen, Transportation Research Part D 102, 2022 (doi.org)](https://doi.org/10.1016/j.trd.2021.103134)
[^17]: [E-Scooterdienste als neuer Mobilitätsbaustein auf dem Weg zur multimodalen Stadt?, S. Groth et al., ILS-TRENDS 04/26, 2026, S. 3–11 (ils-forschung.de)](https://www.ils-forschung.de/files_publikationen/pdfs/ILS%20TRENDS%2004.26_E-Scooterdienste_ONLINE.pdf), DOI: [10.58122/rhpj-kp04](https://doi.org/10.58122/rhpj-kp04)
[^18]: [Ride-Pooling-Dienste und ihre Bedeutung für den Verkehr, A. Knie, L. Ruhrort, WZB Discussion Paper SP III 2020–601, 2020, S. 11 (bibliothek.wzb.eu)](https://bibliothek.wzb.eu/pdf/2020/iii20-601.pdf)
[^19]: [Enquête auprès des utilisateurs du covoiturage longue distance, 6t-bureau de recherche für ADEME, 2015, S. 5 und 73–74 (connaissancedesenergies.org)](https://images.connaissancedesenergies.org/articles/pdf-actualites/covoiturage-longue-distance-rapport-final.pdf)
[^20]: [Sharing-Dienste im DB Navigator, Deutsche Bahn (bahn.de)](https://www.bahn.de/angebot/weiterreise/sharing-dienste)
[^21]: [TravelPlanner: A Benchmark for Real-World Planning with Language Agents, J. Xie et al., ICML 2024 (arxiv.org)](https://arxiv.org/abs/2402.01622)
[^22]: [Large Language Models Can Solve Real-World Planning Rigorously with Formal Verification Tools, Y. Hao, Y. Chen, Y. Zhang, C. Fan, NAACL 2025 (arxiv.org)](https://arxiv.org/abs/2404.11891)
[^23]: [TransitGPT: A Generative AI-based framework for interacting with GTFS data using Large Language Models, S. Devunuri, L. Lehe, 2024 (arxiv.org)](https://arxiv.org/abs/2412.06831)
[^24]: [Autonome KIRA-Shuttles fahren länger und bedienen neue Orte, DLR, 08.04.2026 (dlr.de)](https://www.dlr.de/de/ts/aktuelles/nachrichten/2026/autonome-kira-shuttles-fahren-laenger-und-bedienen-neue-orte)
[^25]: [Moia nimmt kostenlosen Testbetrieb mit autonomen Shuttles in Hamburg auf, heise online, 15.07.2026 (heise.de)](https://www.heise.de/news/Moia-nimmt-kostenlosen-Testbetrieb-mit-autonomen-Shuttles-in-Hamburg-auf-11365444.html)
[^26]: [Cost-based analysis of autonomous mobility services, P. M. Bösch, F. Becker, H. Becker, K. W. Axhausen, Transport Policy 64, 2018 (doi.org)](https://doi.org/10.1016/j.tranpol.2017.09.005)
[^27]: [Integrating shared autonomous vehicle in public transportation system: A supply-side simulation of the first-mile service in Singapore, Y. Shen, H. Zhang, J. Zhao, Transportation Research Part A 113, 2018 (doi.org)](https://doi.org/10.1016/j.tra.2018.04.004)
[^goetz]: [Do mobile applications foster sustainable mobility? Evidence from a field experiment, L. Goetz et al., Swiss Journal of Economics and Statistics 160, 2024 (doi.org)](https://doi.org/10.1186/s41937-024-00129-y)
[^bella]: [Bella Mossa: a gamification process to promote sustainable mobility, Interreg Europe, 2018 (interregeurope.eu)](https://www.interregeurope.eu/good-practices/bella-mossa-a-gamification-process-to-promote-sustainable-mobility)
[^kulturtoken]: [Kultur-Token, Stadt Wien – Digitales Wien (digitales.wien.gv.at)](https://digitales.wien.gv.at/en/projekt/culture-token/); [„Kultur-Token“: Stadt Wien belohnt umweltfreundliche Fortbewegung, vienna.at (vienna.at)](https://www.vienna.at/kultur-token-stadt-wien-belohnt-umweltfreundliche-fortbewegung/6500389)
[^luzern]: [How (Not) to Incentivize Sustainable Mobility? Lessons from a Swiss Mobility Competition, S. Sticher, H. Wallimann, N. Balthasar, Preprint, 2024 (arxiv.org)](https://arxiv.org/abs/2409.11142)
[^wang]: [Initiatives and challenges in using gamification in transportation: a systematic mapping, European Transport Research Review 14, 2022 (doi.org)](https://doi.org/10.1186/s12544-022-00567-w)
[^streaks]: [On or Off Track: How (Broken) Streaks Affect Consumer Decisions, J. Silverman, A. Barasch, Journal of Consumer Research 49 (6), 2023 (doi.org)](https://doi.org/10.1093/jcr/ucac029)
[^atmo]: [ATMo² – Anreizbasierte Transformation und Modellierung des Mobilitätsverhaltens, TU Dortmund und Universität Duisburg-Essen (atmo2.de)](https://atmo2.de/); [Veröffentlichung zur geräteinternen Klassifizierung von Transportmitteln, ATMo², 2025 (atmo2.de)](https://atmo2.de/veroeffentlichung-zur-geraeteinternen-klassifizierung-von-transportmitteln/)
[^uba]: [Anreize für nachhaltiges Mobilitätsverhalten. Erfahrungen aus der Praxis zum Einsatz materieller, immaterieller und spielerischer Anreize, Umweltbundesamt, 2025 (umweltbundesamt.de)](https://www.umweltbundesamt.de/publikationen/anreize-fuer-nachhaltiges-mobilitaetsverhalten); [Meldung von Zukunftsnetz Mobilität NRW, 03.04.2025 (zukunftsnetz-mobilitaet.nrw.de)](https://zukunftsnetz-mobilitaet.nrw.de/aktuelles/news/anreize-fuer-nachhaltiges-mobilitaetsverhalten)
