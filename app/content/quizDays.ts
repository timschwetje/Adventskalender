export type QuizPoints = 100 | 200 | 300 | 400 | 500;

export type QuizQuestion = {
  points: QuizPoints;
  prompt: string;
  answer: string;
  flagImage?: string;
};

export type QuizCategory = {
  id: string;
  title: string;
  questions: [
    QuizQuestion,
    QuizQuestion,
    QuizQuestion,
    QuizQuestion,
    QuizQuestion,
  ];
};

export type QuizDay = {
  day: number;
  title: string;
  categories: [QuizCategory, QuizCategory, QuizCategory];
};

type QuestionDraft = readonly [
  prompt: string,
  answer: string,
  flagImage?: string,
];

const points: QuizPoints[] = [100, 200, 300, 400, 500];

function category(
  id: string,
  title: string,
  drafts: [QuestionDraft, QuestionDraft, QuestionDraft, QuestionDraft, QuestionDraft],
): QuizCategory {
  const question = (index: number): QuizQuestion => {
    const draft = drafts[index];
    return {
      points: points[index],
      prompt: draft[0],
      answer: draft[1],
      ...(draft[2] ? { flagImage: draft[2] } : {}),
    };
  };

  return {
    id,
    title,
    questions: [question(0), question(1), question(2), question(3), question(4)],
  };
}

function day(
  dayNumber: number,
  title: string,
  categories: [QuizCategory, QuizCategory, QuizCategory],
): QuizDay {
  return { day: dayNumber, title, categories };
}

export const quizDays: QuizDay[] = [
  day(1, "Das große Quiz", [
    category("geografie", "Geografie", [
      ["Auf welchem Kontinent liegt die Sahara?", "In Afrika."],
      ["Welcher Ozean liegt zwischen Europa und Amerika?", "Der Atlantische Ozean."],
      ["Wie heißt die Hauptstadt von Portugal?", "Lissabon."],
      ["Wie heißt die Hauptstadt von Australien?", "Canberra."],
      ["Welcher Fluss fließt durch vier europäische Hauptstädte: Wien, Bratislava, Budapest und Belgrad?", "Die Donau."],
    ]),
    category("flaggen", "Flaggen", [
      ["Zu welchem Land gehört diese Flagge?", "Die Türkei.", "/flags/turkey.svg"],
      ["Zu welchem Land gehört diese Flagge?", "Vietnam.", "/flags/vietnam.svg"],
      ["Zu welchem Land gehört diese Flagge?", "Albanien.", "/flags/albania.svg"],
      ["Zu welchem Land gehört diese Flagge?", "Bhutan.", "/flags/bhutan.svg"],
      ["Zu welchem Land gehört diese Flagge?", "Kirgisistan.", "/flags/kyrgyzstan.svg"],
    ]),
    category("wissenschaft", "Wissenschaft", [
      ["Wie viele Beine hat eine Spinne?", "Acht."],
      ["Welcher Planet hat die kürzeste Umlaufzeit um die Sonne?", "Merkur."],
      ["Welches Gas nehmen Pflanzen bei der Fotosynthese auf?", "Kohlenstoffdioxid."],
      ["Wie lautet das chemische Zeichen für Gold?", "Au."],
      ["Welches chemische Element hat das Symbol W?", "Wolfram."],
    ]),
  ]),
  day(2, "Wissen rund um die Welt", [
    category("hauptstaedte", "Hauptstädte", [
      ["Wie heißt die Hauptstadt von Portugal?", "Lissabon."],
      ["Wie heißt die Hauptstadt von Japan?", "Tokio."],
      ["Wie heißt die Hauptstadt von Kasachstan?", "Astana."],
      ["Wie heißt die Hauptstadt von Georgien?", "Tiflis (Tbilisi)."],
      ["Wie heißt die Hauptstadt von Bhutan?", "Thimphu."],
    ]),
    category("geschichte", "Geschichte", [
      ["Welche antike Stadt wurde der Legende nach von Romulus gegründet?", "Rom."],
      ["Wie hieß das berühmte Schiff, das 1912 auf seiner Jungfernfahrt sank?", "Titanic."],
      ["In welchem Jahr fiel die Berliner Mauer?", "1989."],
      ["Wer war die erste Frau, die einen Nobelpreis erhielt?", "Marie Curie."],
      ["Welcher Friedensschluss beendete 1648 den Dreißigjährigen Krieg?", "Der Westfälische Friede."],
    ]),
    category("tiere", "Tiere", [
      ["Wie nennt man ein junges Schaf?", "Lamm."],
      ["Welches Säugetier kann als einziges aktiv fliegen?", "Die Fledermaus."],
      ["Welches Tier ist das größte an Land lebende Säugetier?", "Der Afrikanische Elefant."],
      ["Wie viele Höcker hat ein Dromedar?", "Einen."],
      ["Wie lange dauert die Trächtigkeit eines Elefanten ungefähr?", "Etwa 22 Monate."],
    ]),
  ]),
  day(3, "Zurück in die Schule", [
    category("mathe", "Mathe", [
      ["Wie viel ist 9 mal 9?", "81."],
      ["Was ist das kleinste gemeinsame Vielfache von 12 und 18?", "36."],
      ["Wie viel ist 17 mal 19?", "323."],
      ["Wie groß ist die Summe der Innenwinkel eines Fünfecks?", "540 Grad."],
      ["Wie viele Kanten hat ein regelmäßiges Ikosaeder?", "30."],
    ]),
    category("sprache", "Sprache", [
      ["Was ist ein Synonym für „beginnen“?", "Anfangen."],
      ["Welche Wortart beschreibt Eigenschaften eines Nomens?", "Adjektiv (oder Eigenschaftswort)."],
      ["Wie nennt man ein Wort, das eine Tätigkeit bezeichnet?", "Verb (oder Tätigkeitswort)."],
      ["Welche Zeitform wird im Satz „Sie hatte das Buch gelesen“ verwendet?", "Plusquamperfekt."],
      ["Wie nennt man eine Stilfigur, die etwas durch die Verneinung des Gegenteils ausdrückt, etwa „nicht unklug“?", "Litotes."],
    ]),
    category("naturkunde", "Naturkunde", [
      ["Welcher Baum trägt Eicheln?", "Die Eiche."],
      ["Was brauchen Pflanzen neben Wasser und Licht für ihr Wachstum?", "Nährstoffe."],
      ["Wie nennt man den Übergang von einer Raupe zum Schmetterling?", "Verpuppung (oder Metamorphose)."],
      ["Welches Pflanzengewebe transportiert Wasser von den Wurzeln bis in die Blätter?", "Das Xylem."],
      ["Wie nennt man Tiere, deren Körpertemperatur von der Umgebung abhängt?", "Wechselwarme Tiere (ektotherme Tiere)."],
    ]),
  ]),
  day(4, "Auf Weltreise", [
    category("landformen", "Land und Meer", [
      ["Wie heißt die größte Insel der Welt?", "Grönland."],
      ["Welches Gebirge trennt Europa und Asien zum Teil?", "Das Uralgebirge."],
      ["Wie heißt der höchste Berg Afrikas?", "Kilimandscharo."],
      ["Welcher Fluss fließt durch Wien, Bratislava, Budapest und Belgrad?", "Die Donau."],
      ["Wie heißt der tiefste See der Erde?", "Der Baikalsee."],
    ]),
    category("flaggenwelt", "Flaggenwelt", [
      ["Zu welchem Land gehört diese Flagge?", "Frankreich.", "/flags/france.svg"],
      ["Zu welchem Land gehört diese Flagge?", "Japan.", "/flags/japan.svg"],
      ["Zu welchem Land gehört diese Flagge?", "Kanada.", "/flags/canada.svg"],
      ["Zu welchem Landesteil gehört diese Flagge?", "Wales.", "/flags/wales.svg"],
      ["Zu welchem Land gehört diese Flagge?", "Nepal.", "/flags/nepal.svg"],
    ]),
    category("staedte", "Städte", [
      ["Welche europäische Hauptstadt liegt an der Moldau?", "Prag."],
      ["Welche Stadt wurde 1960 zur Hauptstadt Brasiliens und löste Rio de Janeiro ab?", "Brasília."],
      ["Welche italienische Stadt gilt als Wiege der Renaissance und war die Heimat der Medici?", "Florenz."],
      ["Welche Stadt liegt beiderseits des Bosporus auf zwei Kontinenten?", "Istanbul."],
      ["Welche peruanische Stadt war die historische Hauptstadt des Inkareichs?", "Cusco."],
    ]),
  ]),
  day(5, "Tierisch gut", [
    category("tierwelt", "Tiere", [
      ["Wie nennt man die Kinder eines Fuchses?", "Welpen."],
      ["Welches Tier ist das schnellste an Land?", "Der Gepard."],
      ["Welches Tier baut Dämme aus Ästen und Baumstämmen?", "Der Biber."],
      ["Welcher Meeressäuger nutzt Echoortung und lebt oft in Gruppen namens Schulen?", "Der Delfin."],
      ["Welches eierlegende Säugetier trägt an den Hinterbeinen einen Giftsporn?", "Das Schnabeltier."],
    ]),
    category("tierrekorde", "Tierische Rekorde", [
      ["Wie viele Arme hat ein Oktopus?", "Acht."],
      ["Wie heißt der größte lebende Vogel?", "Der Strauß."],
      ["Welches Tier ist für seinen schwarz-weißen Pelz bekannt und frisst vor allem Bambus?", "Der Große Panda."],
      ["Wie heißt das größte Tier, das jemals gelebt hat?", "Der Blauwal."],
      ["Welches Säugetier besitzt ein besonderes Druckregulationssystem, das den Blutfluss zum Kopf trotz seines langen Halses ermöglicht?", "Die Giraffe."],
    ]),
    category("lebensraeume", "Lebensräume", [
      ["Wie heißt der Lebensraum, in dem Korallenriffe entstehen?", "Das Meer."],
      ["Welcher Lebensraum ist typisch für Kamele und Kakteen?", "Die Wüste."],
      ["In welchem Lebensraum leben Eisbären in freier Wildbahn?", "In der Arktis."],
      ["Wie nennt man eine große, baumlose Graslandschaft in Afrika?", "Savanne."],
      ["Wie heißt die baumlose Landschaft, deren dauerhaft gefrorener Untergrund Permafrost heißt?", "Tundra."],
    ]),
  ]),
  day(6, "Köpfe und Erfindungen", [
    category("erfindungen", "Erfindungen", [
      ["Wer erfand das Telefon, das 1876 patentiert wurde?", "Alexander Graham Bell."],
      ["Wer wird oft mit der Erfindung des Buchdrucks mit beweglichen Lettern in Europa verbunden?", "Johannes Gutenberg."],
      ["Welches Gerät erfand Thomas Edison, das Licht in Häuser brachte?", "Eine praktische elektrische Glühlampe."],
      ["Welches Fortbewegungsmittel erfand Karl Benz mit seinem Patent von 1886?", "Das Automobil."],
      ["Welcher Physiker entdeckte 1831 die elektromagnetische Induktion, ein Prinzip moderner Generatoren?", "Michael Faraday."],
    ]),
    category("entdeckungen", "Entdeckungen", [
      ["Wer war der erste Mensch auf dem Mond?", "Neil Armstrong."],
      ["Welcher Seefahrer erreichte 1492 die Karibik auf einer Reise im Auftrag Spaniens?", "Christoph Kolumbus."],
      ["Wer entdeckte das Penicillin?", "Alexander Fleming."],
      ["Welche Wissenschaftlerin forschte zur Radioaktivität und erhielt zwei Nobelpreise?", "Marie Curie."],
      ["Welcher Astronom vertrat im 16. Jahrhundert das heliozentrische Weltbild, nach dem die Erde die Sonne umkreist?", "Nikolaus Kopernikus."],
    ]),
    category("technik", "Technik", [
      ["Welches Gerät misst die Temperatur?", "Ein Thermometer."],
      ["Was wandelt ein Solarpanel in elektrische Energie um?", "Sonnenlicht."],
      ["Wie heißt das europäische Satellitennavigationssystem?", "Galileo."],
      ["Wie nennt man ein Fahrzeug, das ohne Fahrer selbstständig navigiert?", "Autonomes Fahrzeug."],
      ["Wie heißt das Bauteil einer Windkraftanlage, das die Drehbewegung in elektrische Energie umwandelt?", "Der Generator."],
    ]),
  ]),
  day(7, "Zeitreise", [
    category("antike", "Antike", [
      ["In welchem Land stehen die Pyramiden von Gizeh?", "Ägypten."],
      ["Wie hieß die Hauptstadt des Römischen Reiches?", "Rom."],
      ["Welche antike griechische Stadt gilt als Geburtsort der Demokratie?", "Athen."],
      ["Wie hieß der makedonische König, der ein großes Reich bis nach Indien eroberte?", "Alexander der Große."],
      ["Wie hieß die Hauptstadt des Aztekenreiches, auf deren Ruinen Mexiko-Stadt erbaut wurde?", "Tenochtitlan."],
    ]),
    category("mittelalter", "Mittelalter", [
      ["Wie nennt man einen gepanzerten Krieger des europäischen Mittelalters?", "Ritter."],
      ["Wie nennt man ein befestigtes Wohngebäude eines Adeligen?", "Burg (oder Schloss)."],
      ["Wie heißt die große Seuche, die im 14. Jahrhundert Europa heimsuchte?", "Die Pest."],
      ["Welche Stadt war im Mittelalter das Zentrum des Byzantinischen Reichs?", "Konstantinopel."],
      ["Welches englische Dokument von 1215 beschränkte erstmals die Macht des Königs?", "Die Magna Carta."],
    ]),
    category("moderne", "Neuere Geschichte", [
      ["Welche Mauer teilte Berlin von 1961 bis 1989?", "Die Berliner Mauer."],
      ["In welchem Jahr wurde die erste Mondlandung durchgeführt?", "1969."],
      ["In welchem Jahr begann die Französische Revolution?", "1789."],
      ["Wie hieß die erste Frau im Weltall?", "Walentina Tereschkowa."],
      ["In welchem Jahr trat der Vertrag von Maastricht in Kraft und gründete die Europäische Union?", "1993."],
    ]),
  ]),
  day(8, "Sternstunden", [
    category("weltraum", "Weltraum", [
      ["Wie heißt der natürliche Satellit der Erde?", "Der Mond."],
      ["Welcher Planet wird wegen seiner rötlichen Farbe „der rote Planet“ genannt?", "Mars."],
      ["Wie heißt unsere Galaxie?", "Milchstraße."],
      ["Welcher Planet hat die auffälligsten Ringe?", "Saturn."],
      ["Wie nennt man den kompakten Überrest eines massereichen Sterns, der nach einer Supernova fast nur aus Neutronen besteht?", "Einen Neutronenstern."],
    ]),
    category("sonnensystem", "Sonnensystem", [
      ["Was ist das Zentrum unseres Sonnensystems?", "Die Sonne."],
      ["Welcher Planet ist der größte in unserem Sonnensystem?", "Jupiter."],
      ["Wie viele Planeten unseres Sonnensystems besitzen ein Ringsystem?", "Vier: Jupiter, Saturn, Uranus und Neptun."],
      ["Wie heißt der größte Mond des Jupiter und des gesamten Sonnensystems?", "Ganymed."],
      ["Welcher Planet ist für seine extrem hohen Oberflächentemperaturen bekannt und der Sonne am nächsten?", "Venus."],
    ]),
    category("himmelsblicke", "Himmelsblicke", [
      ["Welches Instrument hilft dabei, weit entfernte Himmelskörper zu beobachten?", "Ein Teleskop."],
      ["Was verdeckt die Sonne bei einer Sonnenfinsternis?", "Der Mond."],
      ["Wie nennt man das Leuchten am Himmel nahe dem Nordpol?", "Polarlicht (oder Nordlicht)."],
      ["Wie lange braucht das Licht der Sonne ungefähr bis zur Erde?", "Etwa 8 Minuten und 20 Sekunden."],
      ["Wie nennt man einen Felsbrocken aus dem All, der die Erdatmosphäre durchquert und die Erdoberfläche erreicht?", "Meteorit."],
    ]),
  ]),
  day(9, "Körper und Sinne", [
    category("menschlicher-koerper", "Der menschliche Körper", [
      ["Welcher Muskel ist der wichtigste Atemmuskel?", "Das Zwerchfell."],
      ["Wie viele Knochen hat ein erwachsener Mensch ungefähr?", "206."],
      ["Wie viele Lungenlappen hat ein Mensch normalerweise?", "Fünf: drei in der rechten und zwei in der linken Lunge."],
      ["Welcher Schädelknochen bildet die Stirn?", "Das Stirnbein (Os frontale)."],
      ["Welche Herzkammer pumpt sauerstoffreiches Blut in die Aorta?", "Die linke Herzkammer."],
    ]),
    category("sinne", "Unsere Sinne", [
      ["Welcher Hirnnerv leitet Geruchsinformationen von der Nase zum Gehirn?", "Der Riechnerv (Nervus olfactorius)."],
      ["Wie heißt das Innenohrorgan, dessen Haarzellen Schwingungen in Nervensignale umwandeln?", "Die Hörschnecke (Cochlea)."],
      ["Welche Sehzellen in der Netzhaut sind besonders wichtig für das Sehen bei schwachem Licht?", "Die Stäbchen."],
      ["Wie heißt die Geschmacksqualität, die oft mit Glutamat verbunden wird?", "Umami."],
      ["Wie nennt man die Stelle auf der Netzhaut, an der der Sehnerv austritt und keine Fotorezeptoren sitzen?", "Der blinde Fleck (Sehnervpapille)."],
    ]),
    category("gesundheit", "Gesundheit", [
      ["Was sollte man regelmäßig trinken, damit der Körper genug Flüssigkeit hat?", "Wasser."],
      ["Welches Vitamin kann der Körper mithilfe von Sonnenlicht bilden?", "Vitamin D."],
      ["Welcher Nährstoff ist besonders wichtig für den Aufbau und Erhalt von Muskeln?", "Eiweiß (Protein)."],
      ["Wie viele Stunden Schlaf brauchen viele Erwachsene ungefähr pro Nacht?", "Etwa sieben bis neun Stunden."],
      ["Wie heißt die Form von Vitamin D, die in der Haut durch UV-B-Strahlung gebildet wird?", "Vitamin D₃ (Cholecalciferol)."],
    ]),
  ]),
  day(10, "Auf der Landkarte", [
    category("europa", "Europa", [
      ["Welches Land hat die Form eines Stiefels?", "Italien."],
      ["Welches Land ist für seine Windmühlen und Tulpen bekannt?", "Die Niederlande."],
      ["In welchem Land liegt die Stadt Krakau?", "Polen."],
      ["Wie heißt die Halbinsel, auf der sowohl Spanien als auch Portugal liegen?", "Die Iberische Halbinsel."],
      ["Welches kleine Land liegt zwischen Frankreich und Spanien in den Pyrenäen?", "Andorra."],
    ]),
    category("amerika", "Nord- und Südamerika", [
      ["In welchem Land liegt der Grand Canyon?", "In den Vereinigten Staaten."],
      ["Welcher Staat ist flächenmäßig der größte in Nord- und Südamerika?", "Kanada."],
      ["Wie heißt der Regierungssitz Boliviens, der auf etwa 3.600 Metern Höhe liegt?", "La Paz."],
      ["Welcher Fluss ist der wasserreichste der Erde?", "Der Amazonas."],
      ["Wie heißt der höchste ununterbrochene Wasserfall der Erde, der in Venezuela liegt?", "Salto Ángel (Angel Falls)."],
    ]),
    category("asien-afrika", "Asien und Afrika", [
      ["Auf welchem Kontinent liegt das Land Thailand?", "In Asien."],
      ["Welcher afrikanische Fluss ist besonders für seine Verbindung zum alten Ägypten bekannt?", "Der Nil."],
      ["Welches Land hat die größte Bevölkerung der Welt?", "Indien."],
      ["Wie heißt die größte Insel Indonesiens?", "Sumatra."],
      ["Wie heißt die riesige Wüste, die sich über Teile der Mongolei und Nordchinas erstreckt?", "Die Gobi."],
    ]),
  ]),
  day(11, "Tiere aller Art", [
    category("haustiere", "Haustiere", [
      ["Welches Haustier lebt oft in einem Aquarium und hat Kiemen?", "Ein Fisch."],
      ["Welches Haustier schnurrt häufig, wenn es entspannt ist?", "Die Katze."],
      ["Welcher Vogel kann menschliche Wörter nachahmen?", "Der Papagei."],
      ["Wie nennt man ein männliches erwachsenes Pferd?", "Hengst."],
      ["Wie heißt der Reflex, durch den Katzen sich beim Fallen meist mit den Pfoten nach unten drehen?", "Stellreflex (Aufrichtreflex)."],
    ]),
    category("waldtiere", "Waldtiere", [
      ["Welches Waldtier sammelt Nüsse und klettert geschickt auf Bäume?", "Das Eichhörnchen."],
      ["Welches Tier trägt ein Geweih und lebt in vielen europäischen Wäldern?", "Der Hirsch."],
      ["Welches kleine Säugetier rollt sich bei Gefahr zu einer stacheligen Kugel zusammen?", "Der Igel."],
      ["Wie nennt man das männliche Reh?", "Rehbock."],
      ["Wie nennt man das Zuhause eines Dachses?", "Dachsbau."],
    ]),
    category("meerestiere", "Tiere im Meer", [
      ["Welches Tier trägt sein Haus auf dem Rücken und lebt im Meer?", "Die Meeresschnecke."],
      ["Wie heißt ein Meerestier mit acht Armen und ohne inneres Skelett?", "Oktopus (oder Krake)."],
      ["Welcher Fisch ist bekannt für seine dreieckige Rückenflosse und scharfe Zähne?", "Der Hai."],
      ["Welches ist das größte Tier, das heute auf der Erde lebt?", "Der Blauwal."],
      ["Welches Meeressäugetier nutzt Echolokation, um Beute in trübem Wasser aufzuspüren?", "Der Delfin."],
    ]),
  ]),
  day(12, "Elementar!", [
    category("chemie", "Chemie", [
      ["Was ist der Hauptbestandteil von Kochsalz?", "Natriumchlorid."],
      ["Welches Metall ist bei Raumtemperatur flüssig?", "Quecksilber."],
      ["Welche Farbe hat Kupfer, wenn es frisch poliert ist?", "Rötlich-orange."],
      ["Welches Gas macht etwa 78 Prozent der Erdatmosphäre aus?", "Stickstoff."],
      ["Wie viele chemische Elemente sind derzeit im Periodensystem bestätigt?", "118."],
    ]),
    category("physik", "Physik", [
      ["Welcher Aggregatzustand hat Wasserdampf?", "Gasförmig."],
      ["Was misst man in Grad Celsius?", "Temperatur."],
      ["Welches Newtonsche Gesetz beschreibt, dass ein Körper ohne resultierende Kraft in Ruhe bleibt oder sich gleichförmig weiterbewegt?", "Das erste Newtonsche Gesetz (Trägheitsgesetz)."],
      ["Wie schnell ist Licht ungefähr?", "Rund 300.000 Kilometer pro Sekunde."],
      ["Wie heißt die SI-Einheit der elektrischen Ladung?", "Coulomb."],
    ]),
    category("wetter", "Wetter und Klima", [
      ["Mit welchem Gerät misst man den Luftdruck?", "Mit einem Barometer."],
      ["Mit welchem Instrument misst man die Luftfeuchtigkeit?", "Mit einem Hygrometer."],
      ["Wie nennt man eine gewaltige rotierende Luftsäule?", "Tornado."],
      ["Wie heißt die Grenze, an der Regen in Schnee übergeht?", "Schneefallgrenze."],
      ["Wie heißt der Windgürtel, der in den Tropen beständig aus östlicher Richtung weht?", "Die Passatwinde."],
    ]),
  ]),
  day(13, "Flaggen, Farben, Fakten", [
    category("flaggenformen", "Flaggen erkennen", [
      ["Zu welchem Land gehört diese Flagge?", "Die Türkei.", "/flags/turkey.svg"],
      ["Zu welchem Land gehört diese Flagge?", "Vietnam.", "/flags/vietnam.svg"],
      ["Zu welchem Land gehört diese Flagge?", "Dänemark.", "/flags/denmark.svg"],
      ["Zu welchem Land gehört diese Flagge?", "Albanien.", "/flags/albania.svg"],
      ["Zu welchem Land gehört diese Flagge?", "Bhutan.", "/flags/bhutan.svg"],
    ]),
    category("symbole", "Symbole", [
      ["Welches Symbol steht auf der Flagge des Roten Kreuzes?", "Ein rotes Kreuz."],
      ["Welches Tier ist auf dem Wappen Berlins zu sehen?", "Ein Bär."],
      ["Welcher Vogel ist ein bekanntes Symbol des Friedens?", "Die Taube."],
      ["Welches Tier ist das Wappentier der Vereinigten Staaten?", "Der Weißkopfseeadler."],
      ["Welches Tier ist auf dem mexikanischen Staatswappen zu sehen, wie es eine Schlange auf einem Kaktus hält?", "Ein Adler."],
    ]),
    category("farben", "Farben", [
      ["Welche Farbe entsteht, wenn man Blau und Gelb mischt?", "Grün."],
      ["Welche Farbe hat ein Rubin typischerweise?", "Rot."],
      ["Welche Farbe hat ein Saphir meist?", "Blau."],
      ["Wie nennt man die Farben Rot, Gelb und Blau im klassischen Farbkreis?", "Primärfarben."],
      ["Welche Farbe entsteht, wenn man rotes, grünes und blaues Licht gleicher Stärke addiert?", "Weiß."],
    ]),
  ]),
  day(14, "Bücher, Bühne, Leinwand", [
    category("literatur", "Literatur", [
      ["Wie heißt die kleine Heldin aus den Büchern von Astrid Lindgren, die sehr stark ist?", "Pippi Langstrumpf."],
      ["Wie heißt der Zauberlehrling in den Büchern von J. K. Rowling?", "Harry Potter."],
      ["Wer schrieb „Die unendliche Geschichte“?", "Michael Ende."],
      ["Wer schrieb „Romeo und Julia“?", "William Shakespeare."],
      ["Wie heißt das Pferd von Don Quijote?", "Rosinante."],
    ]),
    category("film", "Film und Fernsehen", [
      ["Welches Fantasiewesen ist Shrek?", "Ein Oger."],
      ["Wie heißt der Cowboy aus den „Toy Story“-Filmen?", "Woody."],
      ["Welcher Film zeigt einen Clownfisch namens Nemo?", "„Findet Nemo“."],
      ["Wie heißt die Schule für Hexerei und Zauberei in den Harry-Potter-Geschichten?", "Hogwarts."],
      ["Welcher japanische Regisseur führte Regie bei „Chihiros Reise ins Zauberland“?", "Hayao Miyazaki."],
    ]),
    category("kunst", "Kunst", [
      ["Wie nennt man eine Darstellung von Gegenständen wie Obst und Blumen?", "Stillleben."],
      ["Wer malte die „Mona Lisa“?", "Leonardo da Vinci."],
      ["Welcher niederländische Maler schuf „Die Sternennacht“?", "Vincent van Gogh."],
      ["Wie heißt die Maltechnik, bei der Wasserfarben auf feuchtem Papier weich ineinander verlaufen?", "Nass-in-Nass-Technik."],
      ["Welcher französische Maler gilt als Wegbereiter des Pointillismus und malte „Ein Sonntagnachmittag auf der Insel La Grande Jatte“?", "Georges Seurat."],
    ]),
  ]),
  day(15, "Weltgeschichte", [
    category("antike-welt", "Alte Kulturen", [
      ["Wie nennt man die Herrscher des alten Ägyptens?", "Pharaonen."],
      ["Welche antike Kultur entwickelte die Demokratie in Athen?", "Die alten Griechen."],
      ["Welche Schrift verwendeten die alten Ägypter für Inschriften und Texte?", "Hieroglyphen."],
      ["Wie heißt die berühmte antike Sammlung von Geschichten aus Mesopotamien mit der Sintfluterzählung?", "Das Gilgamesch-Epos."],
      ["Wie hieß die Hauptstadt des Aztekenreiches, die später zur Grundlage von Mexiko-Stadt wurde?", "Tenochtitlan."],
    ]),
    category("historische-personen", "Historische Persönlichkeiten", [
      ["Wer war die erste Präsidentin oder der erste Präsident Südafrikas nach dem Ende der Apartheid?", "Nelson Mandela."],
      ["Welche französische Heldin führte im Hundertjährigen Krieg Truppen an?", "Jeanne d’Arc."],
      ["Wer schrieb die Unabhängigkeitserklärung der Vereinigten Staaten maßgeblich?", "Thomas Jefferson."],
      ["Wer war die britische Königin während des größten Teils des 19. Jahrhunderts?", "Königin Victoria."],
      ["Welche ägyptische Herrscherin war die letzte Pharaonin der Ptolemäerdynastie?", "Kleopatra VII."],
    ]),
    category("geschichte-deutschland", "Deutsche Geschichte", [
      ["Welche Stadt war vor der Wiedervereinigung die Hauptstadt der Bundesrepublik?", "Bonn."],
      ["An welchem Datum ist der Tag der Deutschen Einheit?", "Am 3. Oktober."],
      ["In welchem Jahr wurde die Bundesrepublik Deutschland gegründet?", "1949."],
      ["Wie hieß der erste Bundeskanzler der Bundesrepublik Deutschland?", "Konrad Adenauer."],
      ["Welcher Vertrag beendete 1919 formell den Kriegszustand zwischen Deutschland und den Alliierten nach dem Ersten Weltkrieg?", "Der Versailler Vertrag."],
    ]),
  ]),
  day(16, "Natur pur", [
    category("pflanzen", "Pflanzen", [
      ["Welcher Teil einer Pflanze nimmt meist Wasser aus dem Boden auf?", "Die Wurzel."],
      ["Wie nennt man den grünen Farbstoff in Pflanzen?", "Chlorophyll."],
      ["Welche Pflanze liefert die Kakaobohnen für Schokolade?", "Der Kakaobaum."],
      ["Welcher Baum liefert den Rohstoff für Korken?", "Die Korkeiche."],
      ["Wie nennt man die Abgabe von Wasserdampf über die Blätter einer Pflanze?", "Transpiration."],
    ]),
    category("ozeane", "Ozeane", [
      ["Welches Meer liegt zwischen Europa und Afrika?", "Das Mittelmeer."],
      ["Welcher Ozean ist der größte der Erde?", "Der Pazifische Ozean."],
      ["Wie nennt man eine Welle, die durch ein Seebeben ausgelöst wird?", "Tsunami."],
      ["Welches Gas nehmen Meerespflanzen bei der Fotosynthese auf?", "Kohlenstoffdioxid."],
      ["Wie heißt die tiefste bekannte Stelle der Weltmeere?", "Das Challenger-Tief im Marianengraben."],
    ]),
    category("erde", "Unser Planet", [
      ["Wie viele natürliche Satelliten hat die Erde?", "Einen: den Mond."],
      ["Wie heißt die äußerste feste Schicht der Erde?", "Erdkruste."],
      ["Wie nennt man geschmolzenes Gestein unter der Erdoberfläche?", "Magma."],
      ["Welches Gerät zeichnet Erdbeben auf?", "Ein Seismograf."],
      ["Welche Schicht im Erdinneren erzeugt durch Bewegungen flüssigen Eisens einen Großteil des Erdmagnetfelds?", "Der äußere Erdkern."],
    ]),
  ]),
  day(17, "Sport frei!", [
    category("ballsport", "Ballsport", [
      ["Wie viele Punkte zählt ein Korbtreffer von außerhalb der Dreierlinie im Basketball?", "Drei Punkte."],
      ["Wie viele Spieler muss ein Fußballteam mindestens auf dem Feld haben, damit das Spiel fortgesetzt werden darf?", "Sieben."],
      ["In welcher Sportart gibt es einen Touchdown?", "American Football."],
      ["Wie nennt man den Aufschlag im Tennis, der vom Gegner nicht berührt wird?", "Ass."],
      ["Wie viele Spieler stehen pro Rugby-Union-Team gleichzeitig auf dem Feld?", "15."],
    ]),
    category("olympia", "Olympische Spiele", [
      ["Wie viele Ringe hat das olympische Symbol?", "Fünf."],
      ["Wie oft finden die Olympischen Sommerspiele normalerweise statt?", "Alle vier Jahre."],
      ["Welche Farbe hat der Gürtel eines Judoka zu Beginn typischerweise?", "Weiß."],
      ["In welcher Sportart wird um das Gelbe Trikot gefahren?", "Im Straßenradsport, etwa bei der Tour de France."],
      ["Welche Wintersportart kombiniert Langlauf und Schießen?", "Biathlon."],
    ]),
    category("bewegung", "Sport und Bewegung", [
      ["Mit welchem Sportgerät schlägt man beim Badminton den Federball?", "Mit einem Schläger."],
      ["Wie heißt die Turnübung, bei der man sich seitwärts über die Hände dreht?", "Rad (oder Radschlag)."],
      ["Bei welcher Sportart fährt man auf einem Brett eine Welle hinunter?", "Surfen."],
      ["Wie lang ist ein Marathon?", "42,195 Kilometer."],
      ["Wie nennt man im Schach eine Stellung, in der der König nicht im Schach steht, aber kein legaler Zug mehr möglich ist?", "Patt."],
    ]),
  ]),
  day(18, "Essen und Trinken", [
    category("lebensmittel", "Lebensmittel", [
      ["Welches Gemüse gibt der Karottensuppe ihre typische orange Farbe?", "Karotten."],
      ["Aus welcher Getreideart wird klassischerweise Polenta hergestellt?", "Mais."],
      ["Welche Hülsenfrucht ist die Hauptzutat von klassischem Hummus?", "Kichererbsen."],
      ["Woraus wird Tofu hergestellt?", "Sojabohnen."],
      ["Welche chemische Verbindung verleiht Chilischoten ihre Schärfe?", "Capsaicin."],
    ]),
    category("kuechenwelt", "Küchen der Welt", [
      ["Welches italienische Gericht besteht typischerweise aus Teig, Tomatensauce und Käse?", "Pizza."],
      ["Aus welchem Land stammt Sushi?", "Japan."],
      ["Welches Gericht aus Mexiko besteht oft aus einer gefüllten, gefalteten Tortilla?", "Taco."],
      ["Welches Getreide wird traditionell zur Herstellung von japanischem Sake verwendet?", "Reis."],
      ["Wie heißt die spanische Reispfanne, die oft mit Safran zubereitet wird?", "Paella."],
    ]),
    category("kuechenwissen", "Küchenwissen", [
      ["Mit welchem Küchengerät schlägt man Sahne auf?", "Mit einem Schneebesen oder Handrührgerät."],
      ["Welche Zutat lässt Brotteig durch Gärung aufgehen?", "Hefe."],
      ["Wie nennt man das sanfte Garen von Lebensmitteln in Flüssigkeit knapp unter dem Siedepunkt?", "Pochieren."],
      ["Was bedeutet der französische Küchenausdruck „mise en place“?", "Alle Zutaten und Arbeitsgeräte vor dem Kochen vorzubereiten und bereitzustellen."],
      ["Wie heißt die Methode, bei der Gemüse kurz gekocht und danach in Eiswasser abgeschreckt wird?", "Blanchieren."],
    ]),
  ]),
  day(19, "Sprache und Wissen", [
    category("woerter", "Wörter", [
      ["Wie nennt man ein Wort mit gleicher oder ähnlicher Bedeutung wie ein anderes?", "Synonym."],
      ["Was ist die Mehrzahl von „Atlas“?", "Atlanten."],
      ["Wie nennt man ein Wort, das vorwärts und rückwärts gleich gelesen wird?", "Palindrom."],
      ["Wie nennt man Wörter wie „Kuckuck“, die einen Laut nachahmen?", "Lautmalerei (Onomatopoesie)."],
      ["Welches Wort bezeichnet die kleinste bedeutungstragende Einheit einer Sprache?", "Morphem."],
    ]),
    category("sprachen", "Sprachen", [
      ["Welche Sprache wird im Iran überwiegend gesprochen?", "Persisch (Farsi)."],
      ["Welche Sprache ist die Amtssprache Ungarns?", "Ungarisch."],
      ["Welche keltische Sprache ist neben Englisch Amtssprache in Irland?", "Irisch (Gaeilge)."],
      ["Welche Sprache wird im spanisch-französischen Baskenland gesprochen und gilt als Sprachisolat?", "Baskisch."],
      ["Zu welcher Sprachfamilie gehören Finnisch, Estnisch und Ungarisch?", "Zur uralischen Sprachfamilie."],
    ]),
    category("zahlen-fakten", "Zahlen und Fakten", [
      ["Wie viele Seiten hat ein Würfel?", "Sechs."],
      ["Wie viele Tage hat ein Schaltjahr?", "366."],
      ["Welche Zahl ist die römische Ziffer X?", "Zehn."],
      ["Wie viele Nullen hat eine Milliarde in der deutschen Langskala?", "Neun."],
      ["Wie viele Diagonalen hat ein Sechseck?", "Neun."],
    ]),
  ]),
  day(20, "Unsere Erde", [
    category("klima", "Klima und Wetter", [
      ["Wie nennt man Wasser, das aus Wolken auf die Erde fällt?", "Niederschlag."],
      ["In welcher Einheit wird die Windgeschwindigkeit oft angegeben?", "Kilometer pro Stunde oder Meter pro Sekunde."],
      ["Wie nennt man die langfristigen typischen Wetterbedingungen einer Region?", "Klima."],
      ["Welches Gas trägt wesentlich zum menschengemachten Treibhauseffekt bei?", "Kohlenstoffdioxid."],
      ["Durch welche Vorgänge wird weißes Sonnenlicht in Regentropfen in die Farben des Regenbogens aufgeteilt?", "Durch Brechung, Reflexion und Dispersion des Lichts."],
    ]),
    category("energie", "Energie", [
      ["Was liefert einer Solarzelle ihre Energie?", "Sonnenlicht."],
      ["Welche erneuerbare Energiequelle nutzt fließendes Wasser?", "Wasserkraft."],
      ["Wie nennt man Energie, die in einem Akku gespeichert ist?", "Elektrische beziehungsweise chemische Energie."],
      ["Welcher Brennstoff entsteht über Millionen Jahre aus uralten Pflanzenresten?", "Kohle."],
      ["Welches Halbmetall ist der wichtigste Rohstoff für die meisten modernen Solarzellen?", "Silizium."],
    ]),
    category("umwelt", "Umwelt", [
      ["In welche Tonne gehören leere Glasflaschen in Deutschland normalerweise?", "In den Altglascontainer."],
      ["Welcher Rohstoff wird durch Recycling von Papier geschont?", "Holz."],
      ["Wie nennt man das gezielte Pflanzen neuer Wälder?", "Aufforstung."],
      ["Wie nennt man die Vielfalt von Lebewesen in einem Gebiet?", "Biodiversität."],
      ["Welches Treibhausgas entsteht häufig, wenn organische Abfälle ohne Sauerstoff zersetzt werden?", "Methan."],
    ]),
  ]),
  day(21, "Kunst, Kultur, Musik", [
    category("musik", "Musik", [
      ["Welches Instrument hat meist 88 Tasten?", "Das Klavier."],
      ["Welche Dur-Tonart hat in der üblichen Notenschrift weder Kreuze noch Bs als Vorzeichen?", "C-Dur."],
      ["Wie nennt man eine Gruppe aus vier Musikerinnen oder Musikern?", "Quartett."],
      ["Welcher Komponist schrieb die „Ode an die Freude“ in seiner 9. Sinfonie?", "Ludwig van Beethoven."],
      ["Welches Instrument bildet im klassischen Streichquartett meist die tiefste Stimme?", "Das Violoncello (Cello)."],
    ]),
    category("theater", "Theater und Tanz", [
      ["Wie nennt man eine Szene, in der eine Figur allein auf der Bühne ihre Gedanken ausspricht?", "Monolog."],
      ["Wie nennt man Anweisungen zu Bewegung, Gestik oder Bühnenbild, die nicht mitgesprochen werden?", "Regieanweisungen."],
      ["Wie heißt die Übersicht der Figuren, die meist am Anfang eines Dramas steht?", "Das Personenverzeichnis."],
      ["Wie heißt eine meist komische Einlage zwischen den Akten oder Teilen eines Theaterstücks?", "Intermezzo."],
      ["Wie heißt Bertolt Brechts Technik, die durch bewusste Verfremdung kritische Distanz beim Publikum schaffen soll?", "Der Verfremdungseffekt."],
    ]),
    category("museen", "Kunst und Kultur", [
      ["Wie nennt man eine öffentliche Ausstellung von Kunstwerken?", "Kunstausstellung."],
      ["In welcher Stadt befindet sich der Louvre?", "Paris."],
      ["Wie heißt ein traditionelles japanisches Kleidungsstück mit weiten Ärmeln?", "Kimono."],
      ["Aus welchem Land stammt die Origami-Faltkunst?", "Japan."],
      ["Wie heißt die traditionelle koreanische Tracht mit einem kurzen Oberteil und weitem Rock?", "Hanbok."],
    ]),
  ]),
  day(22, "Erfindungen, die die Welt veränderten", [
    category("verkehr", "Verkehr", [
      ["Welches Verkehrsmittel fährt auf Schienen und hält oft an Bahnhöfen?", "Der Zug."],
      ["Welches Fahrzeug startet von einem Flughafen und fliegt durch die Luft?", "Ein Flugzeug."],
      ["Wie nennt man ein Fahrrad mit zwei nebeneinander angeordneten Sitzen?", "Tandem."],
      ["Wie heißt ein Boot, das vollständig unter Wasser fahren kann?", "U-Boot."],
      ["Wie breit ist die Normalspur, die bei den meisten europäischen Eisenbahnstrecken verwendet wird?", "1.435 Millimeter."],
    ]),
    category("kommunikation", "Kommunikation", [
      ["Welche Erfindung überträgt Sprache über große Entfernungen?", "Das Telefon."],
      ["Wie heißt das weltweite Netz aus miteinander verbundenen Computern?", "Internet."],
      ["Was bedeutet die Abkürzung „SMS“?", "Short Message Service."],
      ["Welches Gerät nimmt Geräusche auf und wandelt sie in ein elektrisches Signal um?", "Ein Mikrofon."],
      ["Wer entwickelte das World Wide Web und veröffentlichte 1991 die erste Website?", "Tim Berners-Lee."],
    ]),
    category("alltagshelfer", "Alltagshelfer", [
      ["Welches Gerät hält Lebensmittel im Alltag kühl?", "Der Kühlschrank."],
      ["Welches Gerät saugt Staub vom Boden auf?", "Der Staubsauger."],
      ["Was zeigt ein Kompass an?", "Die Himmelsrichtungen."],
      ["Welche Erfindung ermöglichte es, Tonaufnahmen später wieder abzuspielen?", "Das Grammophon."],
      ["Wie heißt das Gerät am Fahrrad, das Bewegungsenergie in elektrische Energie umwandelt?", "Dynamo."],
    ]),
  ]),
  day(23, "Tiere und Naturwunder", [
    category("insekten", "Kleine Krabbler", [
      ["Welches Insekt produziert Honig?", "Die Honigbiene."],
      ["Wie heißt das Entwicklungsstadium zwischen Raupe und Schmetterling?", "Puppe."],
      ["Wie heißen die drei Hauptabschnitte des Insektenkörpers?", "Kopf, Brust (Thorax) und Hinterleib (Abdomen)."],
      ["Welches Insekt leuchtet in warmen Sommernächten?", "Das Glühwürmchen."],
      ["Wie heißt das einzige fortpflanzungsfähige Weibchen eines Honigbienenvolks?", "Die Königin."],
    ]),
    category("tierverhalten", "Tierverhalten", [
      ["Welches Tier wechselt seine Haut, während es wächst?", "Die Schlange."],
      ["Wie nennt man den saisonalen Zug vieler Vögel in wärmere Gebiete?", "Vogelzug."],
      ["Wie nennt man den Winterschlaf ähnlichen Ruhezustand vieler wechselwarmer Tiere?", "Winterstarre."],
      ["Woran orientieren sich viele Zugvögel bei nächtlichen Flügen am Himmel?", "An den Sternen."],
      ["Wie verständigen Honigbienen andere Bienen über eine Futterquelle?", "Mit einem Schwänzeltanz."],
    ]),
    category("naturwunder", "Naturwunder", [
      ["Wie heißt ein langer, schmaler Meeresarm zwischen steilen Hängen?", "Fjord."],
      ["Wie nennt man eine heiße Quelle, die regelmäßig Wasser und Dampf ausstößt?", "Geysir."],
      ["Wie nennt man eine große, langsam fließende Masse aus Eis?", "Gletscher."],
      ["Welcher Wasserfall liegt an der Grenze zwischen Sambia und Simbabwe?", "Die Viktoriafälle."],
      ["Wie heißt der höchste aktive Vulkan der Erde an der Grenze zwischen Chile und Argentinien?", "Ojos del Salado."],
    ]),
  ]),
  day(24, "Das große Finale", [
    category("weihnachtswissen", "Festliches Wissen", [
      ["Was bedeutet das lateinische Wort „Adventus“, von dem „Advent“ abgeleitet ist?", "Ankunft."],
      ["Welcher Komponist schrieb das Ballett „Der Nussknacker“?", "Pjotr Iljitsch Tschaikowski."],
      ["Welcher deutsche Komponist schrieb das Weihnachtsoratorium BWV 248?", "Johann Sebastian Bach."],
      ["In welchem österreichischen Ort wurde „Stille Nacht“ am Heiligabend 1818 erstmals aufgeführt?", "Oberndorf bei Salzburg."],
      ["Welcher Prinz machte den Weihnachtsbaum am britischen Hof im 19. Jahrhundert populär?", "Prinz Albert."],
    ]),
    category("gemischtes-wissen", "Gemischtes Wissen", [
      ["Wie heißt der längste Fluss Europas?", "Die Wolga."],
      ["Wie heißt der größte Mond des Saturn?", "Titan."],
      ["Welches Element hat die Ordnungszahl 74?", "Wolfram."],
      ["Welche zwei Elemente sind bei üblicher Zimmertemperatur flüssig?", "Quecksilber und Brom."],
      ["Welcher Vertrag von 1957 gründete die Europäische Wirtschaftsgemeinschaft?", "Die Römischen Verträge."],
    ]),
    category("knobelecke", "Knobelecke", [
      ["Ein Bauer hat 17 Schafe. Alle bis auf 9 laufen weg. Wie viele bleiben?", "Neun."],
      ["Zwei Väter und zwei Söhne teilen drei Äpfel, sodass jede Person einen erhält. Wie ist das möglich?", "Es sind drei Personen: Großvater, Vater und Sohn."],
      ["Eine Uhr schlägt sechsmal in fünf Sekunden. Wie lange braucht sie für zwölf Schläge?", "Elf Sekunden; zwischen zwölf Schlägen liegen elf Zeitabstände."],
      ["Ein Fährmann muss einen Wolf, eine Ziege und einen Kohlkopf einzeln über den Fluss bringen. Was transportiert er zuerst?", "Die Ziege."],
      ["Drei Schalter steuern eine Glühbirne in einem geschlossenen Raum. Man darf den Raum nur einmal betreten. Wie findet man den richtigen Schalter?", "Einen Schalter einige Minuten einschalten und wieder ausschalten, den zweiten einschalten und den Raum betreten: Licht bedeutet Schalter zwei, Wärme Schalter eins, kalt und dunkel Schalter drei."],
    ]),
  ]),
];
