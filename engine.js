// Składy: prawdziwi zawodnicy (Wikipedia, jesień 2026). Format 'Imię Nazwisko|poz' (G/D/M/F). Oceny w grze są orientacyjne.
const RSQ={
'Legia Warszawa':'Ivan Brkić|G;Shinnosuke Fukuda|D;Mateusz Lauryn|D;Damian Szymański|M;Robert Deziel Jr.|D;Henrique Arreiol|M;Jan Kuchta|F;Rafał Augustyniak|M;Rafał Adamski|F;Kacper Chodyna|M;Arkadiusz Reca|D;Antonio Čolak|F;Mateusz Szczepaniak|M;Rúben Vinagre|D;Jakub Żewłakow|F;Vahan Bichakhchyan|M;Paweł Wszołek|M;Michal Ševčík|M;Zoran Arsenić|D;Bohdan Vyunnyk|F;Wojciech Urbański|M;Jan Bienduga|G;Bartosz Kapustka|M;Filip Przybyłko|M;Łukasz Zjawiński|F;Bartosz Korżyński|D;Otto Hindrich|G;Kamil Piątkowski|D;Erik Mikanovich|M;Samuel Kováčik|F',
'Lech Poznań':'Mateusz Lis|G;Karl-Johan Johnsson|G;Wiktor Obremski|G;Joel Pereira|D;Alex Douglas|D;João Moutinho|D;Michał Gurgul|D;Robert Gumny|D;Wojciech Mońka|D;Piotr Bartczak|D;Terry Yegbe|D;Mateusz Skrzypczak|D;Hubert Janyszka|D;Gustav Berggren|M;Leo Bengtsson|M;Pablo Rodríguez|M;Radosław Murawski|M;Filip Jagiełło|M;Antoni Kozubal|M;Eryk Śledziński|M;Karol Delikat|M;Yannick Agnero|F;Ali Gholizadeh|F;Mikael Ishak|F;Patrik Wålemark|F;Daniel Håkans|F;Allahyar Sayyadmanesh|F;Kamil Jakóbczyk|F;Wojciech Szymczak|F;Luis Palma|F',
'Raków Częstochowa':'Kacper Trelowski|G;Jerzy Napieraj|D;Arvid Brorsson|D;Stratos Svarnas|D;Marko Bulat|M;Oskar Repka|M;Fran Tudor|M;Patryk Makuch|F;Vladyslav Kocherhin|M;Mahir Emreli|F;Oliwier Kwiatkowski|M;Jakub Jendryka|M;Michael Ameyaw|M;Jean Carlos|M;Tomasz Pieńko|M;Abraham Ojo|M;Karol Struski|M;Nikodem Całko|D;Bogdan Racovițan|D;Erick Otieno|M;Wiktor Żołneczko|G;Marko Perović|M;Isak Brusberg|F;Bogdan Mirčetić|M;Karol Surzyn|G;Tarik Karić|G;Dieudonné Debohi|D;Lamine Diaby-Fadiga|M;Ádin Molnár|M;Adam Basse|F;Adriano Amorim|M',
'Jagiellonia Białystok':'Dušan Stojinović|D;Yuki Kobayashi|D;Taras Romanczuk|M;Alejandro Pozo|D;Dawid Drachal|M;Dimitris Rallis|F;Afimico Pululu|F;Jesús Imaz|F;Bernardo Vital|D;Samed Baždar|F;Norbert Wojtuszek|M;Youssuf Sylla|F;Matías Nahuel|M;Sergio Lozano|M;Miłosz Piekutowski|G;Guilherme Montóia|D;Bartłomiej Wdowik|D;Leon Flach|M;Bartłomiej Żynel|G;Apostolos Konstantopoulos|D;Sławomir Abramowicz|G;Bartłomiej Krasiewicz|D;Adrian Damasiewicz|G;Andy Pelmard|D;Kamil Jóźwiak|M;Kajetan Szmyt|M;Zachary Zalewski|M;Eryk Kozłowski|M;Bartosz Mazurek|M;Maciej Kuczyński|M',
'Pogoń Szczecin':'Kellyn Acosta|M;Alessandro Pio Riccio|D;Jan Biegański|M;Musa Juwara|F;Rajmund Molnár|F;Filip Čuić|F;Kamil Grosicki|M;Dimitrios Keramitsis|D;Hussein Ali|D;Patryk Dziczek|M;Jean-Pierre Nsame|F;Paul Mukairu|F;Mor Ndiaye|M;Darko Churlinov|M;Jordi Sánchez|F;Benjamin Mendy|D;Linus Wahlqvist|D;Lukas Willen|D;Jacek Czapliński|F;Nikolaos Botis|G;Maciej Wojciechowski|M;Attila Szalai|D;Patryk Paryzek|F;Natan Ława|M;Andrzej Ossowski|D;Valentin Cojocaru|G;José Ángel Pozo|M;Antoni Fojut|G',
'Górnik Zabrze':'Philipp Schulze|G;Patryk Warczak|D;Paweł Bochniewicz|D;Malthe Højholt|M;Yvan Ikia Dimi|F;Paulo Bernardo|M;Janis Antiste|F;Erik Prekop|F;Jarosław Kubicki|M;Marcel Kalemba|M;Lukáš Sadílek|M;Peter González|F;Josema|D;Ondřej Zmrzlý|D;Sondre Liseth|F;Ksawery Semik|M;Rafał Janicki|D;Zeidane Inoussa|M;Bastien Donio|M;Wiktor Kania|G;Maksym Khlan|M;Bruno Durdov|F;Michal Sáček|D;Erik Janža|D;Maximilian Dietz|M;Kacper Urbański|M;Piotr Pietryga|G;Tomasz Loska|G',
'Cracovia':'Gustav Henriksson|D;Beno Selan|M;Amir Al-Ammari|M;Mateusz Praszelik|M;Wiktor Bogacz|F;Filip Marchwiński|M;Lasse Nordås|F;Sebastian Madejski|G;Ajdin Hasić|M;Kamil Glik|D;Martin Minchev|F;Kahveh Zahiroleslam|F;Mateusz Tabisz|M;Karol Knap|M;Kacper Śmiglewski|F;Dominik Baumgartner|D;Henrich Ravas|G;Otar Kakabadze|M;Siem Eyob-Abraha|F;Vincent Burlet|M;Wiktor Dej|M;Konrad Cymerys|G;Alex Marciniak|M;Mauro Perković|D;Mateusz Klich|M;Sayfallah Ltaief|M;Brahim Traoré|D;Dijon Kameri|M;Jakub Chrapusta|G;Dominik Piła|D;Mohamed Berte|M;Mateusz Skoczylas|M;Jakub Wilczek|D',
'Wisła Kraków':'Marcel Łubik|G;Julian Lelieveld|D;Rafał Mikulec|D;Alan Uryga|D;Julius Ertlthaler|M;Marc Carbó|M;Ángel Rodado|F;Frederico Duarte|F;Jordi Sánchez|F;James Igbekeme|M;Maxence Maisonneuve|D;Marko Božić|F;Ervin Omić|M;Jérémy Guillemenot|F;Élie Youan|F;Patryk Letkiewicz|G;Darijo Grujcic|D;Maksym Tsymbalyuk|M;Oliwier Pławiński|M;Raoul Giger|D;Kacper Duda|M;Mariusz Kutwa|D;Maciej Kuziemka|F;Jakub Krzyżanowski|D;Jakub Stępak|G;Wiktor Biedrzycki|D;Víctor Meseguer|M;Karol Tokarczyk|F',
'Śląsk Wrocław':'Marko Dijakovic|D;Lamine Ba|D;Piotr Samiec-Talar|M;Marc Llinares|D;Damian Warchoł|M;Timotej Jambor|F;Luka Marjanac|M;Michał Mokrzycki|M;Jorge Yriarte|M;Krzysztof Kurowski|D;Wiktor Niewiarowski|M;Yehor Sharabura|M;Michał Szromnik|G;Oskar Wojtczak|M;Michał Rosiak|D;Bartosz Głogowski|G;Hubert Śliczniak|G;Yehor Matsenko|D;Dorian Markowski|M;Szymon Rygiel|D;Mariusz Malec|D;Antoni Klimek|M;Adam Ciućka|M;Patryk Sokołowski|M;Przemysław Banaszak|F;Eniss Shabani|M',
'Zagłębie Lubin':'Jasmin Burić|G;Roman Yakuba|D;Damian Michalski|D;Aleks Ławniczak|D;David Čolina|D;Jakub Sypek|M;Damian Dąbrowski|M;Michalis Kosidis|F;Arkadiusz Woźniak|F;Mateusz Grzybek|D;Josip Ćorluka|D;Levente Szabó|F;Filip Szymczak|F;Szymon Łyczko|M;Mateusz Dziewiatowski|M;Seweryn Marek|M;Michał Nalepa|D;Jakub Kolan|M;Patryk Dziekoński|M;Dominik Hładun|G;Igor Orlikowski|D;Zlatan Alomerović|G;Sebastian Kerk|M;Filip Kocaba|M;Marcel Reguła|M;Kamil Nowogoński|M;Paweł Kosmalski|F;Jakub Ligocki|M;Mihael Mlinarić|F;Maciej Urbański|D;Franciszek Nowak|G;Cyprian Popielec|M',
'Korona Kielce':'Xavier Dziekoński|G;Ariel Mosór|D;Marcel Pięczek|D;Dawid Błanik|M;Martin Remacle|M;Stjepan Davidović|F;Nono|M;Konrad Matuszewski|D;Michał Mikielewicz|G;Mariusz Stępiński|F;Kornel Toboła|M;Patrik Hellebrand|M;Michael Ameyaw|M;Kacper Minuczyc|M;Konrad Ciszek|D;Morgan Faßbender|M;Slobodan Rubežić|D;Bartłomiej Smolarczyk|D;Igor Chmielewski|D;Ondřej Lingr|M;Kamil Jakubczyk|M;Hubert Zwoźny|D;Konstantinos Sotiriou|D;Norbert Barczak|D;Wiktor Długosz|M;Simon Gustafson|M;Rafał Mamla|G;Franciszek Panek|G;Daniel Bąk|F;Wojciech Kamiński|M',
'GKS Katowice':'Maciej Kikolski|G;Aleksander Paluszek|D;Arkadiusz Jędrych|D;Jesse Bosch|M;Lukas Klemenz|D;Mateusz Wdowiak|M;Borja Galán|M;Marcel Wędrychowski|M;Adrian Błąd|M;Rafał Strączek|G;Marius Olsen|D;Eman Markovic|M;Ilya Shkurin|F;Kacper Łukasiak|M;Filip Rejczyk|M;Jakub Kokosiński|F;Sebastian Milewski|M;Marcin Wasielewski|D;Damian Rasak|M;Bartosz Nowak|M;Alan Czerwiński|D;Szymon Bartlewicz|M;Patryk Szczuka|G;Wojciech Pańkowski|G;Wojciech Monica|G;Pau Resta|D;Bartosz Wolski|M;Mateusz Kowalczyk|M;Gabriel Kobylak|G;Erik Jirka|M;Adam Zreľák|F',
'Motor Lublin':'Paskal Meyer|D;Tin Plavotić|D;Artem Akatov|D;Mateusz Łęgowski|M;Ivo Rodrigues|M;Christopher Simon|M;Karol Czubak|F;Fábio Ronaldo|M;Borys Mołdach|G;Krystian Brzozowski|D;Franciszek Lewandowski|M;Kamil Lukoszek|M;Bartosz Bereszyński|D;Kacper Szymanek|M;Kacper Plichta|F;Konrad Kraska|M;Marcel Złomańczuk|M;Florian Haxha|M;Filip Luberecki|D;Yacine Bourhane|M;Thomas Santos|D;Mbaye Ndiaye|F;Gašper Tratnik|G;Marek Bartoš|D;Makan Aïko|F;Mihai Popa|G;Dominik Gregorski|F;Patryk Kukulski|G',
'Piast Gliwice':'Elton Fikaj|D;Jakub Czerwiński|D;Juande|D;Jorge Félix|M;Andreas Katsantonis|F;Leandro Sanca|M;Marcel Mendes-Dudziński|G;Levis Pitan|D;Quentin Boisgard|M;Oliwier Maziarz|M;Samuel Ntamack|F;František Plach|G;Jakub Łabojko|M;Filip Borowski|D;Oskar Leśniak|D;Jakub Lewicki|D;Jakub Grelich|G;Domen Gril|G;Szczepan Mucha|M;Hugo Vallejo|M;Ivan Lima|M;Maciej Kucharski|F;Jason Lokilo|M;Ema Twumasi|D',
'Widzew Łódź':'Bartłomiej Drągowski|G;Carlos Isaac|D;Steve Kapuadi|D;Mateusz Żyro|D;Giannis Papanikolaou|M;Juljan Shehu|M;Mariusz Fornalczyk|M;Emil Kornvig|M;Fran Álvarez|M;Ricardo Visus|D;Christopher Cheng|D;Lindon Selahi|M;Darian Maleš|F;Antoni Klukowski|F;Lukas Lerager|M;Przemysław Wiśniewski|D;Karol Świderski|F;Veljko Ilić|G;Jan Krzywański|G;Mario García|D;Franciszek Golański|G;Szymon Czyż|M;Jusuf Gazibegović|D;Stipe Biuk|F;Dani Silva|M;Marcel Krajewski|D;Paulinho Bóia|F;Sebastian Bergier|F',
'Radomiak Radom':'Filip Majchrowicz|G;Kryspin Szcześniak|D;Ché Nunnely|M;Ibrahima Camará|M;Roberto Alves|M;Fernand Gouré|F;Cezary Wołowiec|G;Jan Grzesik|D;Steve Kingue|D;Abdoul Tapsoba|F;Mateusz Cichocki|D;Adam Żabicki|M;Manu|M;Nicolas Dohojda|D;Elves Baldé|F;Anastasios Donis|M;Kacper Karasek|M;Zié Ouattara|D;Adrián Diéguez|D;Rafał Wolski|M;Romário Baró|M;Oskar Markiewicz|D;Mikołaj Molendowski|M;Ruan Índio|F;Wiktor Koptas|G;Szymon Kilianek|D;Filip Koperski|D;Christos Donis|M;Guilherme Luiz|F;Luquinhas|M;Ronaldo Afonso|M;Conrado|D;Bartłomiej Gradecki|G',
'Wieczysta Kraków':'Antoni Mikułko|G;Karol Fila|D;Lisandro Semedo|F;Ben Lederman|M;Efthymis Koulouris|F;Tobias Christensen|M;Nikola Knežević|M;Lucas Piazon|M;Kacper Zagrodzki|D;Aleksandar Đermanović|D;Antonio Milić|D;Kamil Dankowski|D;Stefan Feiertag|F;José Antonio de la Rosa|F;Mikkel Maigaard|M;Bartosz Białek|F;Miki Villar|M;Mateusz Wieteska|D;Nikola Čavlina|G;Matúš Vojtko|D;Jacky Donkor|M;Kamil Pestka|D;Dawid Szymonowicz|D;Duje Dujmović|D;Patryk Stechnij|G;Petar Pušić|M;Mateusz Kochalski|G;Christopher Lungoyi|F;Tobiasz Mras|M',
'Wisła Płock':'Marcin Flis|D;Marcus Haglind-Sangré|D;Sidnei Tavares|M;Krystian Pomorski|M;Olaf Kobacki|F;Dani Pacheco|M;Deni Jurić|F;Said Hamulić|F;Jime|M;Rafał Leszczyński|G;Fabian Hiszpański|M;Adam Radwański|M;Jurica Pršir|M;Dion Gallapeni|D;Łukasz Sekulski|F;Žan Rogelj|D;Kacper Błaszkiewicz|M;Patryk Kun|M;Nikodem Rogowski|M;Jakub Burek|G;Bartosz Borowski|F;Afonso Silva|D;Marcin Kamiński|D;Marcin Więckowski|D;Przemysław Misiak|D;Samuel Akere|M;Michał Król|M;Marcin Kościelecki|F;Szymon Wadas|G;Kyriakos Savvidis|M;Gleb Kuchko|M',
'Arka Gdynia':'Serafin Szota|D;Marco Komenda|D;Kasjan Lipkowski|D;Alassane Sidibe|M;Vladislavs Gutkovskis|F;Hide Vitalucci|M;Dawid Kocyła|M;Dominik Kun|M;Kuba Solecki|M;Natan Dzięgielewski|M;Bartłomiej Pawłowski|M;Konrad Gruszkowski|D;Michał Rzuchowski|M;Szymon Lewkot|M;Maksymilian Sznaucner|M;Maciej Ambrosiewicz|M;Kacper Krzepisz|G;Jakub Staniszewski|M;Jędrzej Grobelny|G;Michał Milewski|M;Javi Domínguez|D;Jakub Kowalski|M;Elian Demirović|M;Filip Waluś|M;Wojciech Zacharewicz|D;Piotr Krefft|M;Dawid Gojny|D;Elmedin Rama|F;Dawid Arndt|G',
'Bruk-Bet Termalica Nieciecza':'Adrián Chovan|G;Bartosz Kopacz|D;Arkadiusz Kasperkiewicz|D;Lucas Masoero|D;Maciej Wolski|M;Morgan Faßbender|M;Rafał Kurzawa|M;Jesús Jiménez|F;Krzysztof Kubica|M;Dominik Biniek|F;Ivan Durdov|F;Damian Hilbrycht|M;Noah Mrosek|D;Sergio Guerrero|M;Maciej Janicki|G;Kamil Zapolnik|F;Wojciech Jakubik|M;Radu Boboc|D;Maciej Ambrosiewicz|M;Gabriel Isik|D;Miłosz Matysik|D;Andrzej Trubeha|F;Artem Putivtsev|D;Igor Strzałek|M;Miłosz Mleczko|G',
'Puszcza Niepołomice':'Filip Andrzejczak|G;Konrad Kasolik|D;Konrad Stępień|D;Omar Kočar|M;Filipe Nascimento|M;Amarildo Gjoni|F;Mateusz Cholewiak|M;Olaf Korczakowski|M;Filip Szabaciuk|D;Kōsei Iwao|F;Oskar Gerstenstein|F;Kacper Przybyłko|D;Igor Pieprzyca|M;Mark Strajnar|D;Adrian Piekarski|D;Kacper Smok|G;Kacper Wołowiec|D;Szymon Mendalski|M;Szymon Fielek|M;Jakub Grębla|G;Wiktor Kowal|G;Filip Cisak|M;Filip Jaworski|M;Wiktor Kamiński|F;Bartosz Kurzeja|F',
'Warta Poznań':'Jakub Kosiorek|G;Kacper Lepczyński|D;Szymon Michalski|D;Tomasz Wojcinowicz|D;Filip Waluś|M;Kamil Kumoch|M;Mateusz Stanek|F;Bartosz Wiktoruk|M;Filip Tonder|M;Jan Niedzielski|M;Paweł Kwiatkowski|D;Igor Kornobis|F;Marcel Stefaniak|D;Kacper Szymanek|M;Karol Dziedzic|M;Marcel Zylla|M;Patryk Kusztal|M;Dmytro Avdeev|D;Kacper Rychert|M;Filip Jakubowski|D;Leo Przybylak|G;Sebastian Steblecki|M;Szymon Zalewski|D;Iwo Wojciechowski|F;Michał Smoczyński|F',
'Podbeskidzie Bielsko-Biała':'Konrad Forenc|G;Kamil Sochań|D;Arkadiusz Kasperkiewicz|D;Marcin Biernat|D;Maksymilian Sitek|M;Dalibor Takáč|M;Yevgeny Shikavka|F;Daniel Pietraszkiewicz|M;Toki Hirosawa|M;Marcin Urynowicz|M;Kacper Smoliński|M;Jan Majsterek|D;Krzysztof Kolanko|M;Kacper Gach|D;Krzysztof Twardosz|F;Oskar Sewerzyński|M;Aleksander Iwańczyk|M;Oskar Tomczyk|F;Filip Majdak|G;Piotr Twardosz|D;Tomasz Lach|G;Filip Małkowski|M;Krzysztof Wiesner|M;Kamil Pazik|M;Bartosz Martosz|F;Lucjan Klisiewicz|F;Michał Matys|G;Wojciech Słomka|M;Szymon Brańczyk|G;Grzegorz Janusz|F',
'Miedź Legnica':'Ivan Lučić|G;Mateusz Grudziński|D;Mateusz Bochnak|D;Jakub Serafin|M;Kristian Fućak|F;Juliusz Letniowski|M;Gustaf Norlin|D;Dmytro Sydorenko|G;Igor Maliszewski|D;Asier Córdoba|M;Marcin Umnicki|D;Daniel Stanclik|F;Filip Żur|M;Hubert Siniecki|G;Babacar Diallo|D;Kacper Michałeczko|D;Miloš Jovičić|D;Franciszek Chojak|G;Igor Korczakowski|M;Oliwier Szymoniak|D;Oliwier Olewiński|D;Wojciech Hajda|M;Sebastian Herbut|F;Krzysztof Narożny|G;Myroslav Mazur|D;Zvonimir Petrović|M;Marcel Mansfeld|F;Kamil Antonik|M;Karol Noiszewski|D',
'ŁKS Łódź':'Jasper Löffelsend|D;Jack Patterson|M;Maksymilian Pingot|D;Łukasz Wiech|D;Sebastian Rudol|D;Koki Hinokio|M;Andreu Arasa|M;Sebastian Ernst|M;Gustaf Norlin|F;Łukasz Bomba|G;Antoni Młynarczyk|M;Maciej Wojciechowski|M;Serhiy Krykun|M;Mateusz Wysokiński|M;Mateusz Kupczak|M;Artur Crăciun|D;Aleksander Iwańczyk|M;Mateusz Wzięch|M;Mateusz Książek|D;Krzysztof Fałowski|D;Miłosz Szczepański|M;Adrian Jurkiewicz|M;Fabian Olejniczak|F;Sebastian Sopel|M;Lenard Szczygieł|M;Wiktor Czerwiński|D;Jakub Leśniewski|M;Łukasz Jakubowski|G;Kacper Terlecki|M;Mateusz Lewandowski|F;Fabian Piasecki|F',
'Ruch Chorzów':'Marcel Potoczny|G;Krystian Wachowiak|D;Abraham del Moral|D;Filip Kędziera|D;Mateusz Rosół|M;Michał Chrapek|M;Jakub Křišťan|M;Patryk Sikora|M;Max Pawłowski|F;Teddy Sutherland|M;Seweryn Cieślak|F;Filip Wójcik|D;Martin Konczkowski|D;Andrej Lukić|D;Shuma Nagamatsu|M;Jakub Domagała|D;Szymon Szymański|M;Patryk Szwedzik|M;Kamil Lipiński|M;Aleksander Komor|D;Denis Ventúra|M;Mateusz Bąk|D;Kacper Laskowski|M;Nikodem Leśniak-Paduch|D;Jakub Wrąbel|G;Jakub Bielecki|G;Krystian Rostek|M;Daniel Szczepan|F;Agustín Coscia|F',
'Polonia Warszawa':'Henrich Ravas|G;Märten Kuusk|D;Dave Gnaase|M;Dani Vega|F;Oliwier Wojciechowski|M;Kacper Kostorz|F;Marek Mróz|M;Mateusz Młyński|M;Mikołaj Gorzędowski|D;Aleksander Gołoś|D;Jakub Budnicki|D;Robert Dadok|M;Kacper Ziółkowski|M;Nikita Vasin|M;Davíð Kristján Ólafsson|D;Antoni Kapusta|M;Paweł Olszewski|D;Simon Skrabb|M;Ernest Terpiłowski|D;Krystian Tabara|M;Sebastian Kowalczyk|M;Karol Gorzędowski|D;Michał Marcjanik|D;Tomasz Makowski|M;Damian Poczwardowski|M;German Barkovsky|F;Mateusz Jeleń|G;Adrian Sandach|G;Dawid Jankowski|G;Jakub Paszkowski|M;Mateusz Kuchta|G;Patryk Janasik|D;İlkay Durmuş|M',
'Stal Mielec':'Bartłomiej Kukułowicz|D;Hubert Matynia|D;Kacper Sommerfeld|M;Marcin Cebula|M;Natan Niedźwiedź|M;Maciej Domański|M;Kamil Odolak|F;Kamil Kościelny|D;Nikodem Szady|M;Piotr Wlazło|D;Tymoteusz Gmur|M;Emil Ziobroń|F;Krystian Getinger|D;Michał Stala|D;Paweł Tupaj|D;Jakub Małek|M;Anton Chichkan|G;Fryderyk Gerbowski|M;Michael Wyparło|D;Piotr Chrapusta|G;Israel Puerto|D;Siméon Ouré|M;Sebastian Musiolik|F;Kacper Sadłocha|F;Kamil Cybulski|M;Patryk Prajsnar|M;Paweł Kruszelnicki|M;Bartosz Kwiecień|D;Maciej Gostomski|G',
'Unia Skierniewice':'Rafał Grocholski|G;Oleksandr Gavrylenko|D;Jonatan Straus|D;Jakub Murat|M;Damian Makuch|M;Jakub Czarnecki|D;Patryk Walicki|M;Kamil Sabiłło|F;Krzysztof Toporkiewicz|F;Bartosz Bida|F;Antoni Wodzicki|G;Eryk Woliński|D;Julian Kamiński|D;Jan Mierzwa|M;Kacper Kalisz|M;Maksymilian Kosior|M;Mateusz Szmyd|M;Stanisław Pruszkowski|G;Bartłomiej Eizenchart|D;Jakub Jaroch|M;Oskar Melich|M;Jakub Bieroński|M;Mateusz Stępień|D;Damian Gąska|M;Sammy Dudek|M;Antoni Burkiewicz|M;Igor Zyntek|D;Mateusz Mularczyk|F;Gustaw Wodzicki|G',
'Odra Opole':'Jiří Piroch|D;Adam Chrzanowski|D;Jakub Pochcioł|M;Mato Miloš|D;Lucas Ramos|M;Adrian Łyszczarz|M;Joshua Pérez|F;Cezary Glomb|G;Adrian Purzycki|M;Tomáš Přikryl|M;Adrian Liber|M;Jakub Bartosz|D;Szymon Mida|M;Kacper Przybyłko|F;Damian Tront|M;Mateusz Spychała|D;Adam Wójcik|G;Jakub Szrek|D;Krystian Palacz|D;Filip Kendzia|D;Artur Haluch|G;Mateusz Abramowicz|G;Michał Feliks|F;Filip Kupczyk|D;Marcel Białowąs|D;Cássio|D;Szymon Kobusiński|F;Szymon Szkliński|D;Konrad Nowak|M;Olivier Sukiennicki|F',
'Chrobry Głogów':'Krzysztof Wróblewski|G;Radosław Bąk|M;Beniamin Czajka|D;Kelechukwu Ibe-Torti|M;Jakub Grič|D;Mateusz Ozimek|M;Yegor Sharabura|M;Sebastian Strózik|F;Wiktor Łaszyński|D;Wiktor Staszak|M;Robert Mandrysz|M;Agon Sadiku|F;Tymofiy Simkov|M;Michał Kozajda|D;Krzysztof Bąkowski|G;Kamil Grzelak|M;Jakub Lis|D;Krystian Tworzydło|M;Adrian Bukowski|M;Alan Rybak|M;Kuba Szabłowski|F;Mateusz Bartolewski|D;Jakub Korolewicz|G;Kacper Tabiś|M;Amir Feratovič|D;Antoni Klimek|M;Franciszek Zabrowarny|D',
'Polonia Bytom':'Wojciech Banasik|G;Nikodem Skupin|M;Mikuláš Bakaľa|M;Matej Matić|D;Lucjan Zieliński|M;Mikołaj Łabojko|M;Kamil Wojtyra|F;Kacper Michalski|D;Konrad Andrzejczak|M;Oleksandr Azatskyi|D;Grzegorz Szymusik|D;Oliwier Kwiatkowski|M;Patryk Stefański|M;Krzysztof Wołkowicz|D;Tomasz Gajda|M;Jean Franco Sarmiento|F;Jan Łabędzki|M;Jakub Łukowski|M;Jordi Calavera|D;Jakub Arak|F;Jakub Apolinarski|M;Oskar Krzyżak|D;Jakub Rajczykowski|G;Jakub Szymański|D;Artur Flak|G',
'Pogoń Grodzisk Mazowiecki':'Paweł Kieszek|G;Kamil Głogowski|D;Igor Korczakowski|M;Matheus Dias|M;Bartosz Farbiszewski|D;Jakub Jędrasik|M;Grzegorz Gulczyński|D;Stanisław Gieroba|F;Damian Jaroń|M;Kamil Kargulewicz|M;Jakub Lis|M;Aleksander Gajgier|D;Jakub Niewiadomski|D;Olivier Wypart|D;Kacper Łoś|M;Hubert Adamczyk|M;Mikołaj Glacel|G;Jakub Konstantyn|M;Dawid Barnowski|M;Jakub Staniszewski|M;Oliwier Olewiński|D;Mateusz Szczepaniak|M;Jakub Adkonis|M;Karol Noiszewski|D'};
// Prawdziwe kluby z niższych lig (Wikipedia, starsze tabele IV ligi i III liga 2025/26) — wypełniają Klasę B/A/okręgówkę w danym regionie
const RPOOL={
wlkp:['Jarota Jarocin','Centra Ostrów Wielkopolski','Kłos Budzyń','Avia Kamionki','Astra Krotoszyn'],
kuj:['Włocławia Włocławek','Chemik Bydgoszcz','Sportis Łochowo','Kujawianka Izbica Kujawska','Lider Włocławek','Pogoń Mogilno','Unia Gniewkowo','Lech Rypin','BKS Bydgoszcz','Sparta Brodnica','Chełminianka Chełmno','Legia Chełmża','Orlęta Aleksandrów Kujawski','Start Pruszcz','Cuiavia Inowrocław','Kujawiak Kowal','KS Brzoza'],
lodz:['KS Kutno','Polonia Piotrków Trybunalski','Orkan Buczek','Pogoń Zduńska Wola','LKS Kwiatkowice','Warta Działoszyn','Omega Kleszczów','Włókniarz Zelów','Boruta Zgierz','Jutrzenka Warta','Zjednoczeni Stryków','Andrespolia Wiśniowa Góra','Ceramika Opoczno','Ner Poddębice','Orzeł Nieborów','Warta Sieradz','Lechia Tomaszów Mazowiecki'],
maz:['Drukarz Warszawa','Huragan Wołomin','Mazovia Mińsk Mazowiecki','Hutnik Warszawa','KS Łomianki','MKS Przasnysz','Ząbkovia Ząbki','Makowianka Maków Mazowiecki','Wkra Żuromin','Nadnarwianka Pułtusk','Korona Ostrołęka','Podlasie Sokołów Podlaski','Świt Staroźreby','Ożarowianka Ożarów Mazowiecki','Błonianka Błonie','MKS Piaseczno','Victoria Sulejówek','Pilica Białobrzegi','Oskar Przysucha','Wilga Garwolin','Mszczonowianka Mszczonów','KS Warka','KS Raszyn','Mazur Karczew','Proch Pionki','Żyrardowianka Żyrardów','Józefovia Józefów','Unia Warszawa','Broń Radom','Mławianka Mława','Świt Nowy Dwór Mazowiecki','Wigry Suwałki','ŁKS Łomża','KS Wasilków'],
mal:['Lubań Maniowy','Unia Tarnów','Wierchy Rabka-Zdrój','Poprad Muszyna','Limanovia Limanowa','Sokół Słopnice','Wolania Wola Rzędzińska','Glinik Gorlice','Tarnovia Tarnów','Metal Tarnów','Orkan Szczyrzyc','GKS Drwinia','Skalnik Kamionka Wielka','Bocheński KS','Okocimski KS Brzesko','Wiślanie Skawina','Orzeł Ryczów','Beskid Andrychów','Dalin Myślenice','Sokół Kocmyrzów','Unia Oświęcim','MKS Trzebinia','Pcimianka Pcim','KS Chełmek','Węgrzcanka Węgrzce Wielkie','Clepardia Kraków','Słomniczanka Słomniki','Proszowianka Proszowice','Victoria 1918 Jaworzno','JKS Jarosław','Izolator Boguchwała','Cosmos Nowotaniec','Czarni Połaniec','KSZO Ostrowiec Świętokrzyski','Naprzód Jędrzejów','Siarka Tarnobrzeg','Sokół Kolbuszowa Dolna','Stal Kraśnik','Wisłoka Dębica','Chełmianka Chełm','Podlasie Biała Podlaska','Świdniczanka Świdnik','Star Starachowice'],
sl:['ROW 1964 Rybnik','MRKS Czechowice-Dziedzice','KS Goczałkowice-Zdrój','LZS Starowice Dolne','Sparta Katowice','Pniówek Pawłowice Śląskie','Polonia Nysa','Skra Częstochowa','Słowianin Wolibórz','Stal Jasień','MKS Kluczbork','GKS Bełchatów'],
dsl:['Carina Gubin','Górnik Polkowice','Karkonosze Jelenia Góra','Ślęza Wrocław','Warta Gorzów Wielkopolski','MKS Kluczbork','Polonia Nysa','Słowianin Wolibórz','Stal Jasień','LZS Starowice Dolne'],
pom:['KTS-K Luzino','Grom Nowy Staw','Gryf Wejherowo','Pomezania Malbork','Anioły Garczegorze','Sparta Sycewice','Jaguar Gdańsk','Czarni Pruszcz Gdański','MKS Władysławowo','GKS Kowale','GKS Kolbudy','Pogoń Lębork','Powiśle Dzierzgoń','Gryf Słupsk','Borowiak Czersk','Bytovia Bytów','Wierzyca Pelplin','Jantar Ustka','Gedania Gdańsk','GKS Wikielec','Jeziorak Iława','Motor Lubawa','Mamry Giżycko','Mrągowia Mrągowo','Polonia Lidzbark Warmiński','Mazur Ełk','Pisa Barczewo','Granica Kętrzyn','Błękitni Orneta','Zatoka Braniewo','MKS Korsze','Tęcza Biskupiec','Warmia Olsztyn','Olimpia Elbląg','Znicz Biała Piska','KS CK Troszyn']};
RPOOL.wlkp.push('Orzeł Pęckowo','Fortuna Wieleń');
RPOOL.wlkp.push('Patria Buk','Pogoń Śmigiel','Grom Wolsztyn','Piast Poniec','Orzeł Mroczeń','Polonus Kazimierz Biskupi','SKP Słupca','Vitcovia Witkowo','Piast Kobylin','KS Opatówek','Zefka Kobyla Góra','Stal Pleszew','Concordia Murowana Goślina','Krobianka Krobia','Odolanovia Odolanów');
RPOOL.wm=['Znicz Biała Piska','Rominta Gołdap','Unia Susz','Gmina Kozłowo','Wel Lidzbark Welski','Ossa Biskupiec Pomorski','Avista Łążyn','Lider Złotowo','Orzeł Ulnowo','Osa Ząbrowo','Ewingi Zalewo','OHI Frednowy','Olimpia Kisielice','Mewa Smykowo','Zamek Szymbark','Wel Bratian','LZS Fijewo','Jeziorak Iława','Motor Lubawa','Pisa Barczewo','Granica Kętrzyn','Mazur Ełk'];
RPOOL.zp=['Jeziorak Szczecin','Polonia Płoty','Jantar Dziwnów','Orzeł Łożnica','Sarmata Dobra','Rolpol Chlebowo','Kasta Żaki Szczecin','Mewa Resko','Korona Stuchowo'];
RPOOL.opol=['Stal Brzeg','Po-Ra-Wie Większyce','Fortuna Głogówek','Orzeł Reńska Wieś','LZS Wichrów','Widawka Lubska','Start Namysłów'];
RPOOL.sl.push('LKS Orzeł Zabłocie','Beskid Skoczów','Błyskawica Kończyce Wielkie','Strażak Dębowiec','Olza Pogwizdów');
RPOOL.maz.push('EsKadra Warszawa','Orzeł Parysów');
RPOOL.lub=[];RPOOL.podl=[];
RPOOL.wlkp.push('Sparta Oborniki II','Nielba Wągrowiec II','Fortuna Wieleń','Kamile Dobrojewo','Kłos Budzyń II','Golnica Ryczywół','Orkan Objezierze','Nałęcz Ostroróg','Iskra Wyszyny','Gryf Zofiowo','KS Rogoźno','Radwan Lubasz','Orzeł Pęckowo','Orzeł Słopanowo');
const REGPOOL={kuj:['kuj','pom','wlkp'],zp:['zp','pom','dsl'],wm:['wm','pom','maz'],lub:['lub','mal','maz'],podl:['podl','maz','wm'],lbs:['dsl','wlkp','zp'],opol:['opol','sl','dsl'],swk:['mal','lodz','maz'],lodz:['lodz','maz','wlkp'],podk:['mal','lub'],wlkp_n:['wlkp','kuj','pom'],wlkp_c:['wlkp','lodz','kuj'],maz:['maz','lodz'],sl:['sl','mal','lodz'],mal:['mal','sl'],pom:['pom','kuj'],dsl:['dsl','sl','wlkp']};

'use strict';
const RB=Math.random;let rand=RB,WS=null,KOK='';const wr=k=>{rand=WS?seeded(WS+'|'+k):RB;},wb=()=>{rand=RB;},rint=(a,b)=>Math.floor(rand()*(b-a+1))+a,pick=a=>a[Math.floor(rand()*a.length)];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),gauss=sd=>(rand()+rand()+rand()+rand()-2)*sd/0.577,gs=(k,sd)=>{wr(k);const v=gauss(sd);wb();return v;};
function pois(l){const L=Math.exp(-l);let k=0,p=1;do{k++;p*=rand();}while(p>L);return k-1;}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function seeded(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}let a=h>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const fmtE=n=>n>=1e6?(n/1e6).toFixed(1).replace('.',',')+' mln €':n>=1e3?Math.round(n/1e3)+' tys. €':Math.round(n)+' €';
const sup=n=>String(n);
// ===== DANE =====
const SK=[['spd','Szybkość'],['sho','Strzały'],['pas','Podania'],['dri','Drybling'],['def','Obrona'],['phy','Siła'],['sta','Kondycja']];
const POS={ATT:{n:'Napastnik',w:{spd:.18,sho:.30,pas:.08,dri:.20,def:.02,phy:.12,sta:.10},gs:.30,as:.12,key:['sho','dri','spd']},
MID:{n:'Pomocnik',w:{spd:.08,sho:.12,pas:.30,dri:.20,def:.10,phy:.10,sta:.10},gs:.11,as:.22,key:['pas','dri','sta']},
DEF:{n:'Obrońca',w:{spd:.12,sho:.02,pas:.10,dri:.06,def:.35,phy:.20,sta:.15},gs:.04,as:.06,key:['def','phy','sta']}};
const ovrOf=(sk,pos)=>{let s=0;for(const k in POS[pos].w)s+=POS[pos].w[k]*sk[k];return Math.round(s);};
const costOf=v=>v<74?1:v<87?2:v<94?3:4;
const LG=[
{id:'klb',n:'Klasa B',c:'PL',t:1,sz:14,lo:32,hi:44,m:.55},{id:'kla',n:'Klasa A',c:'PL',t:2,sz:14,lo:40,hi:50,m:.6},
{id:'okr',n:'Okręgówka',c:'PL',t:3,sz:16,lo:47,hi:56,m:.65},{id:'v',n:'V liga',c:'PL',t:3.5,sz:16,lo:50,hi:58,m:.67},{id:'iv',n:'IV liga',c:'PL',t:4,sz:16,lo:53,hi:61,m:.7},
{id:'iii',n:'III liga',c:'PL',t:5,sz:18,lo:58,hi:66,m:.75},{id:'ii',n:'II liga',c:'PL',t:6,sz:18,lo:63,hi:70,m:.8},
{id:'i',n:'I liga',c:'PL',t:7,sz:18,lo:67,hi:74,m:.9},{id:'ekl',n:'Ekstraklasa',c:'PL',t:8,sz:18,lo:69,hi:81,m:.95},
{id:'ere',n:'Eredivisie',c:'NL',t:9,sz:12,lo:70,hi:84,m:1.2},{id:'por',n:'Liga Portugal',c:'PT',t:9,sz:12,lo:70,hi:86,m:1.2},
{id:'lig1',n:'Ligue 1',c:'FR',t:10,sz:16,lo:72,hi:88,m:1.4},{id:'seria',n:'Serie A',c:'IT',t:10,sz:16,lo:74,hi:89,m:1.45},
{id:'bund',n:'Bundesliga',c:'DE',t:10,sz:16,lo:74,hi:90,m:1.5},{id:'liga',n:'La Liga',c:'ES',t:10,sz:16,lo:74,hi:91,m:1.5},
{id:'epl',n:'Premier League',c:'EN',t:10,sz:16,lo:76,hi:92,m:1.5}];
const LGBY={};LG.forEach(l=>LGBY[l.id]=l);
const PLS=['klb','kla','okr','v','iv','iii','ii','i','ekl'],BIG5=['epl','liga','bund','seria','lig1'];
const REAL={
kla:['Piast Skic','Włókniarz Okonek','Tarnovia Tarnówka','Błękitni Kuźnica Czarnkowska','Naprzód Stara Wiśniewka','Zryw Sypniewo','Sparta Złotów II','Stella Białośliwie','Łobzonka Wyrzysk','Leżenica Nowy Dwór','Błyskawica Nieżychowo','Iskra Bądecz','Zjednoczeni Kaczory','Iskra Czernice Królewska Wieś'],
okr:['Sokół Regiment Kościerzyn Wielki','Noteć Czarnków II','Orzeł Osiek nad Notecią','Unia Wapno','Leśnik Margonin','Pogoń Łobżenica','Noteć Miasteczko Krajeńskie','Sokół Szamocin','Płomień Połajewo','Noteć Rosko','Unia Ujście','Iskra Szydłowo','KP Piła II','Iskra Krajenka','GLKS Wysoka','Drawa Krzyż Wielkopolski'],
ekl:['Legia Warszawa','Lech Poznań','Raków Częstochowa','Jagiellonia Białystok','Pogoń Szczecin','Górnik Zabrze','Cracovia','Wisła Kraków','Śląsk Wrocław','Zagłębie Lubin','Korona Kielce','GKS Katowice','Motor Lublin','Piast Gliwice','Widzew Łódź','Radomiak Radom','Wieczysta Kraków','Wisła Płock'],
i:['Lechia Gdańsk','Arka Gdynia','Bruk-Bet Termalica Nieciecza','Puszcza Niepołomice','Warta Poznań','Podbeskidzie Bielsko-Biała','Miedź Legnica','ŁKS Łódź','Ruch Chorzów','Polonia Warszawa','Stal Mielec','Pogoń Siedlce','Unia Skierniewice','Odra Opole','Stal Rzeszów','Chrobry Głogów','Polonia Bytom','Pogoń Grodzisk Mazowiecki'],
ii:['Zawisza Bydgoszcz','Legia Warszawa II','Sokół Kleczew','GKS Tychy','Górnik Łęczna','Znicz Pruszków','Sandecja Nowy Sącz','Resovia Rzeszów','Lechia Zielona Góra','Avia Świdnik','Chojniczanka Chojnice','Hutnik Kraków','Olimpia Grudziądz','Stal Stalowa Wola','Świt Szczecin','Śląsk Wrocław II','Podhale Nowy Targ','Rekord Bielsko-Biała'],
v:['Warta Międzychód','Dyskobolia Grodzisk Wielkopolski','Wełna Skoki','KP Piła','Lubuszanin Trzcianka','Zamek Gołańcz','Sparta Oborniki','GKS Tarnovia Tarnowo Podgórne','Kłos Gałowo','Sparta Złotów','Obra Zbąszyń','Korona Stróżewo','Polonia Jastrowie','Sparta Szamotuły','GKS Golęczewo','Noteć Dziembowo'],
iii:['Lech Poznań II','Pogoń Szczecin II','Noteć Czarnków','Unia Swarzędz','Błękitni Stargard','Flota Świnoujście','Elana Toruń','Cartusia Kartuzy','Lipno Stęszew','Polonia Środa Wielkopolska','Victoria Września','Pogoń Nowe Skalmierzyce','Wikęd Luzino','Wda Świecie','Tłuchovia Tłuchowo','Kluczevia Stargard','Wybrzeże Rewalskie Rewal'],
iv:['Kotwica Kórnik','Polonia Chodzież','Mieszko Gniezno','Nielba Wągrowiec','Górnik Konin','Obra Kościan','Polonia Leszno','Kania Gostyń','Huragan Pobiedziska','Warta Śrem','Ostrovia Ostrów Wielkopolski','Wiara Lecha Poznań','LKS Gołuchów','Korona Piaski','Zefka Kobylnica'],
ere:['PSV Eindhoven','Feyenoord','Ajax','AZ Alkmaar','FC Twente','FC Utrecht','Sparta Rotterdam','Heerenveen','Go Ahead Eagles','NEC Nijmegen','Groningen','Fortuna Sittard'],
por:['Sporting CP','Benfica','FC Porto','Braga','Vitória Guimarães','Famalicão','Gil Vicente','Estoril','Moreirense','Casa Pia','Rio Ave','Arouca'],
epl:['Manchester City','Arsenal','Liverpool','Chelsea','Tottenham','Manchester United','Newcastle','Aston Villa','Brighton','Crystal Palace','West Ham','Fulham','Brentford','Everton','Bournemouth','Wolverhampton'],
liga:['Real Madrid','FC Barcelona','Atlético Madryt','Athletic Bilbao','Real Sociedad','Villarreal','Real Betis','Sevilla','Girona','Valencia','Celta Vigo','Osasuna','Mallorca','Getafe','Rayo Vallecano','Espanyol'],
bund:['Bayern Monachium','Bayer Leverkusen','Borussia Dortmund','RB Lipsk','VfB Stuttgart','Eintracht Frankfurt','SC Freiburg','Borussia Mönchengladbach','Werder Brema','VfL Wolfsburg','Hoffenheim','Union Berlin','Mainz 05','FC Augsburg','FC St. Pauli','Heidenheim'],
seria:['Inter Mediolan','AC Milan','Juventus','Napoli','Atalanta','AS Roma','Lazio','Fiorentina','Bologna','Torino','Como','Udinese','Genoa','Cagliari','Parma','Lecce'],
lig1:['Paris Saint-Germain','AS Monaco','Olympique Marsylia','Lille','Olympique Lyon','OGC Nice','RC Lens','Stade Rennais','Strasbourg','Toulouse','Brest','Nantes','Auxerre','Angers','Stade de Reims','Le Havre']};
const GP=['LKS','KS','GKS','MKS','LZS','Orzeł','Błękitni','Victoria','Sokół','Zryw','Start','Piast','Polonia','Unia','Czarni','Granat','Gwiazda','Huragan','Jedność','Kolejarz','Olimpia','Płomień','Promień','Zjednoczeni','Tęcza','Orlęta','Sparta','Wicher','Zawisza','Mazovia'];
const GL=['Zalesie','Borowa','Kaszewo','Sośnica','Lipinki','Wólka','Dębina','Rzeczyce','Ostoja','Brzeziny','Kamionka','Nowa Wieś','Gaj','Ciechocin','Zagórze','Wilkowice','Jastrzębie','Leśna','Grodzisko','Mokre','Pogorzel','Zarzecze','Radlin','Kuźnica','Strzelce','Jaworze','Bielawa','Cisowa','Łąkowo','Podlesie','Rudnik','Sobótka','Tuchola','Ujazd','Wierzbno','Zakrzew','Dolina','Piaski','Kalina','Głuszyca'];
const NM={PL:{f:['Jakub','Kacper','Mateusz','Michał','Szymon','Bartosz','Filip','Dawid','Patryk','Wojciech','Kamil','Oskar','Maciej','Adrian','Paweł'],l:['Kowalski','Nowak','Wójcik','Zieliński','Szymański','Woźniak','Dąbrowski','Kozłowski','Jankowski','Mazur','Krawczyk','Piotrowski','Grabowski','Pawłowski','Michalski','Król','Wieczorek','Jabłoński','Sikora','Baran']},
EN:{f:['Jack','Harry','Oliver','George','Charlie','Jamie','Callum','Tom','Ben','Liam'],l:['Smith','Taylor','Walker','Wright','Hughes','Cooper','Bennett','Foster','Hayes','Reid','Palmer','Barnes']},
ES:{f:['Álvaro','Sergio','Iván','Pablo','Hugo','Adrián','Dani','Marc','Jon','Raúl'],l:['García','Fernández','López','Martínez','Sánchez','Romero','Navarro','Ortega','Molina','Vidal']},
DE:{f:['Lukas','Jonas','Felix','Leon','Niklas','Tim','Moritz','Jan','Florian','Max'],l:['Müller','Schmidt','Becker','Hoffmann','Koch','Richter','Wolf','Neumann','Krüger','Lange']},
IT:{f:['Marco','Luca','Matteo','Andrea','Davide','Simone','Federico','Gianluca','Stefano','Alessio'],l:['Rossi','Russo','Ferrari','Esposito','Bianchi','Romano','Colombo','Ricci','Marino','Greco']},
FR:{f:['Lucas','Hugo','Théo','Maxime','Antoine','Nathan','Julien','Quentin','Mathis','Romain'],l:['Martin','Bernard','Dubois','Moreau','Laurent','Simon','Michel','Lefebvre','Leroy','Girard']},
NL:{f:['Daan','Sem','Lars','Thijs','Ruben','Jesse','Bram','Joost','Stijn','Tim'],l:['de Vries','Jansen','van Dijk','Bakker','Visser','Smit','Meijer','de Boer','Mulder','Bos']},
PT:{f:['João','Tiago','Rui','Pedro','Diogo','Nuno','André','Rafael','Gonçalo','Bruno'],l:['Silva','Santos','Ferreira','Pereira','Costa','Rodrigues','Martins','Sousa','Gomes','Lopes']}};
const CUPN={v:'Puchar Okręgu',klb:'Puchar Okręgu',kla:'Puchar Okręgu',okr:'Puchar Okręgu',iv:'Puchar Okręgu',iii:'Puchar Okręgu',ere:'KNVB Beker',por:'Taça de Portugal',epl:'FA Cup',liga:'Copa del Rey',bund:'DFB-Pokal',seria:'Coppa Italia',lig1:'Coupe de France'};
// gwiazdy: [imię, poz, rok ur., ocena, klub, kraj] — przybliżone dane (stan ok. połowy 2026), edytuj do woli
const STAR0=[['Kylian Mbappé','ATT',1998,91,'Real Madrid','FR'],['Erling Haaland','ATT',2000,92,'Manchester City','NO'],['Lamine Yamal','ATT',2007,90,'FC Barcelona','ES'],['Vinícius Júnior','ATT',2000,88,'Real Madrid','BR'],['Jude Bellingham','MID',2003,88,'Real Madrid','EN'],['Harry Kane','ATT',1993,89,'Bayern Monachium','EN'],['Mohamed Salah','ATT',1992,86,'Liverpool','EG'],['Ousmane Dembélé','ATT',1997,88,'Paris Saint-Germain','FR'],['Rodri','MID',1996,89,'Manchester City','ES'],['Pedri','MID',2002,87,'FC Barcelona','ES'],['Florian Wirtz','MID',2003,86,'Liverpool','DE'],['Jamal Musiala','MID',2003,87,'Bayern Monachium','DE'],['Robert Lewandowski','ATT',1988,82,'FC Barcelona','PL'],['Raphinha','ATT',1996,86,'FC Barcelona','BR'],['Bukayo Saka','ATT',2001,87,'Arsenal','EN'],['Declan Rice','MID',1999,86,'Arsenal','EN'],['William Saliba','DEF',2001,88,'Arsenal','FR'],['Virgil van Dijk','DEF',1991,84,'Liverpool','NL'],['Rúben Dias','DEF',1997,86,'Manchester City','PT'],['Achraf Hakimi','DEF',1998,86,'Paris Saint-Germain','MA'],['Federico Valverde','MID',1998,86,'Real Madrid','UY'],['Lautaro Martínez','ATT',1997,87,'Inter Mediolan','AR'],['Nicolò Barella','MID',1997,85,'Inter Mediolan','IT'],['Alessandro Bastoni','DEF',1999,86,'Inter Mediolan','IT'],['Khvicha Kvaratskhelia','ATT',2001,85,'Paris Saint-Germain','GE'],['Bruno Fernandes','MID',1994,85,'Manchester United','PT'],['Martin Ødegaard','MID',1998,86,'Arsenal','NO'],['Cole Palmer','MID',2002,86,'Chelsea','EN'],['Phil Foden','MID',2000,85,'Manchester City','EN'],['Alexander Isak','ATT',1999,86,'Liverpool','SE'],['Joshua Kimmich','MID',1995,86,'Bayern Monachium','DE'],['Michael Olise','ATT',2001,87,'Bayern Monachium','FR'],['Julián Álvarez','ATT',2000,86,'Atlético Madryt','AR'],['Kenan Yıldız','ATT',2005,83,'Juventus','TR'],['Rafael Leão','ATT',1999,84,'AC Milan','PT'],['Piotr Zieliński','MID',1994,81,'Inter Mediolan','PL'],['Antonio Rüdiger','DEF',1993,85,'Real Madrid','DE'],['Gabriel Magalhães','DEF',1997,86,'Arsenal','BR'],['Joško Gvardiol','DEF',2002,85,'Manchester City','HR'],['Dominik Szoboszlai','MID',2000,85,'Liverpool','HU'],['Nico Williams','ATT',2002,85,'Athletic Bilbao','ES'],['Matheus Cunha','ATT',1999,84,'Manchester United','BR'],['Victor Boniface','ATT',2000,80,'Bayer Leverkusen','NG'],['Serhou Guirassy','ATT',1996,83,'Borussia Dortmund','GN']];
const EU=[['FR','Francja',90],['ES','Hiszpania',91],['EN','Anglia',90],['PT','Portugalia',88],['DE','Niemcy',87],['NL','Holandia',86],['IT','Włochy',85],['BE','Belgia',82],['HR','Chorwacja',81],['DK','Dania',77],['CH','Szwajcaria',77],['TR','Turcja',76],['AT','Austria',76],['UA','Ukraina',74],['SC','Szkocja',73]];
const WCT=[['FR','Francja',90],['ES','Hiszpania',91],['EN','Anglia',90],['BR','Brazylia',89],['AR','Argentyna',89],['PT','Portugalia',88],['DE','Niemcy',87],['NL','Holandia',86],['IT','Włochy',85],['BE','Belgia',82],['HR','Chorwacja',81],['NO','Norwegia',80],['DK','Dania',77],['CH','Szwajcaria',77],['TR','Turcja',76]];
const ROLEP={gwiazda:.95,podstawowy:.86,rotacja:.5,rezerwa:.2};
const roleOf=(P,C)=>{const d=P.ovr-C.s0;return d>=4?'gwiazda':d>=-3?'podstawowy':d>=-9?'rotacja':'rezerwa';};
// ===== ŚWIAT =====
const REGIONS={
 kuj:{n:'Kujawsko-Pomorskie',towns:['Bydgoszcz','Toruń','Włocławek','Grudziądz','Inowrocław','Brodnica','Świecie','Chełmno','Nakło','Żnin','Mogilno','Radziejów','Lipno','Rypin','Golub-Dobrzyń','Chojnice','Tuchola','Koronowo','Solec Kujawski','Aleksandrów Kujawski','Ciechocinek','Kowal','Lubraniec','Kruszwica','Szubin','Sępólno','Wąbrzeźno','Chełmża','Łabiszyn','Pakość']},
 zp:{n:'Zachodniopomorskie',towns:['Szczecin','Stargard','Koszalin','Kołobrzeg','Szczecinek','Świnoujście','Police','Goleniów','Gryfice','Białogard','Wałcz','Choszczno','Myślibórz','Gryfino','Pyrzyce','Dziwnów','Resko','Płoty','Łobez','Drawsko','Darłowo','Sławno','Świdwin','Barlinek','Dobra','Nowogard','Kamień Pomorski','Wolin','Trzebiatów','Połczyn']},
 wm:{n:'Warmińsko-Mazurskie',towns:['Olsztyn','Elbląg','Ełk','Iława','Giżycko','Kętrzyn','Mrągowo','Szczytno','Ostróda','Działdowo','Bartoszyce','Lidzbark Warmiński','Braniewo','Gołdap','Biała Piska','Pisz','Olecko','Nidzica','Susz','Barczewo','Orneta','Morąg','Kozłowo','Biskupiec','Reszel','Mikołajki','Węgorzewo','Zalewo','Kisielice','Lubawa']},
 lub:{n:'Lubelskie',towns:['Lublin','Chełm','Zamość','Biała Podlaska','Puławy','Świdnik','Kraśnik','Łuków','Biłgoraj','Tomaszów Lubelski','Hrubieszów','Radzyń Podlaski','Parczew','Włodawa','Krasnystaw','Łęczna','Opole Lubelskie','Janów Lubelski','Lubartów','Ryki','Kock','Terespol','Międzyrzec','Annopol','Frampol','Szczebrzeszyn','Tyszowce','Dęblin','Ułęż','Rejowiec']},
 podl:{n:'Podlaskie',towns:['Białystok','Suwałki','Łomża','Augustów','Bielsk Podlaski','Hajnówka','Zambrów','Grajewo','Sokółka','Siemiatycze','Wysokie Mazowieckie','Mońki','Kolno','Sejny','Czarna Białostocka','Choroszcz','Supraśl','Knyszyn','Białowieża','Dąbrowa Białostocka','Wasilków','Narew','Łapy','Tykocin','Ciechanowiec','Rajgród','Szepietowo','Jedwabne','Brańsk','Drohiczyn']},
 lbs:{n:'Lubuskie',towns:['Zielona Góra','Gorzów','Nowa Sól','Żary','Żagań','Świebodzin','Sulechów','Gubin','Słubice','Kostrzyn','Międzyrzecz','Sulęcin','Krosno Odrzańskie','Wschowa','Drezdenko','Strzelce Krajeńskie','Kożuchów','Szprotawa','Lubsko','Skwierzyna','Witnica','Dobiegniew','Torzym','Babimost','Zbąszynek','Łagów','Czerwieńsk','Kargowa','Ośno','Rzepin']},
 opol:{n:'Opolskie',towns:['Opole','Kędzierzyn-Koźle','Nysa','Brzeg','Kluczbork','Prudnik','Strzelce Opolskie','Namysłów','Krapkowice','Głogówek','Olesno','Głuchołazy','Ozimek','Zdzieszowice','Paczków','Otmuchów','Lewin Brzeski','Byczyna','Gogolin','Baborów','Głubczyce','Niemodlin','Grodków','Dobrodzień','Praszka','Zawadzkie','Biała','Leśnica','Tarnów Opolski','Większyce']},
 swk:{n:'Świętokrzyskie',towns:['Kielce','Ostrowiec','Starachowice','Skarżysko','Sandomierz','Busko-Zdrój','Jędrzejów','Końskie','Staszów','Pińczów','Opatów','Włoszczowa','Kazimierza Wielka','Chęciny','Ożarów','Połaniec','Ćmielów','Daleszyce','Morawica','Nowiny','Małogoszcz','Sędziszów','Skalbmierz','Chmielnik','Koprzywnica','Ostrowiec Świętokrzyski','Szydłów','Stopnica','Nowa Słupia','Wąchock']},
 lodz:{n:'Łódzkie',towns:['Łódź','Piotrków','Pabianice','Tomaszów Mazowiecki','Bełchatów','Zgierz','Skierniewice','Radomsko','Kutno','Sieradz','Zduńska Wola','Łowicz','Wieluń','Opoczno','Łask','Brzeziny','Rawa Mazowiecka','Zelów','Aleksandrów Łódzki','Konstantynów','Ozorków','Głowno','Poddębice','Koluszki','Wieruszów','Kleszczów','Działoszyn','Uniejów','Pajęczno','Zgierz']},
 podk:{n:'Podkarpackie',towns:['Rzeszów','Przemyśl','Stalowa Wola','Mielec','Tarnobrzeg','Krosno','Dębica','Jasło','Sanok','Jarosław','Przeworsk','Łańcut','Leżajsk','Ropczyce','Nisko','Kolbuszowa','Lubaczów','Brzozów','Strzyżów','Ustrzyki Dolne','Rudnik nad Sanem','Sokołów Małopolski','Głogów Małopolski','Boguchwała','Radymno','Dynów','Pilzno','Jedlicze','Zagórz','Baranów Sandomierski']},
wlkp_n:{n:'Wielkopolska północna (Piła, Czarnków, Trzcianka)',towns:['Piła','Czarnków','Trzcianka','Chodzież','Wyrzysk','Ujście','Szamocin','Krajenka','Złotów','Wałcz','Człopa','Jastrowie','Wieleń','Kaczory','Łobżenica','Budzyń','Margonin','Lubasz','Białośliwie','Miasteczko Krajeńskie','Kuźnica Czarnkowska','Szydłowo','Wysoka','Mirosławiec','Tuczno','Okonek','Wągrowiec','Rogoźno','Gołańcz','Obrzycko']},
wlkp_c:{n:'Wielkopolska (Poznań i okolice)',towns:['Swarzędz','Luboń','Puszczykowo','Kórnik','Śrem','Środa','Września','Gniezno','Oborniki','Murowana Goślina','Pobiedziska','Stęszew','Buk','Szamotuły','Kościan','Grodzisk Wielkopolski','Nowy Tomyśl','Wolsztyn','Leszno','Gostyń','Jarocin','Ostrów','Kalisz','Konin','Koło','Turek','Słupca','Kleczew','Rawicz','Krotoszyn']},
maz:{n:'Mazowsze',towns:['Radom','Płock','Siedlce','Ostrołęka','Pruszków','Piaseczno','Legionowo','Otwock','Wołomin','Ząbki','Mińsk Mazowiecki','Żyrardów','Sochaczew','Grodzisk Mazowiecki','Nowy Dwór','Wyszków','Pułtusk','Ciechanów','Mława','Płońsk','Garwolin','Kozienice','Białobrzegi','Grójec','Warka','Łowicz','Tarczyn','Lesznowola','Marki','Radzymin']},
sl:{n:'Śląsk i Zagłębie',towns:['Zabrze','Bytom','Tychy','Rybnik','Gliwice','Chorzów','Sosnowiec','Jastrzębie','Racibórz','Wodzisław','Żory','Mikołów','Pszczyna','Bielsko','Cieszyn','Czechowice','Knurów','Tarnowskie Góry','Lubliniec','Zawiercie','Będzin','Dąbrowa Górnicza','Siemianowice','Piekary','Ruda Śląska','Świętochłowice','Czeladź','Katowice','Mysłowice','Orzesze']},
mal:{n:'Małopolska i Podkarpacie',towns:['Nowy Sącz','Tarnów','Oświęcim','Wadowice','Skawina','Myślenice','Bochnia','Wieliczka','Gorlice','Limanowa','Dębica','Mielec','Rzeszów','Stalowa Wola','Krosno','Sanok','Przemyśl','Jasło','Łańcut','Ropczyce','Tarnobrzeg','Nisko','Kolbuszowa','Lubaczów','Jarosław','Brzesko','Chrzanów','Olkusz','Zakopane','Nowy Targ']},
pom:{n:'Pomorze, Kujawy i Zachodniopomorskie',towns:['Gdynia','Sopot','Wejherowo','Kartuzy','Puck','Słupsk','Lębork','Starogard','Tczew','Chojnice','Kościerzyna','Malbork','Elbląg','Toruń','Bydgoszcz','Włocławek','Grudziądz','Inowrocław','Świecie','Brodnica','Koszalin','Kołobrzeg','Szczecinek','Stargard','Gryfice','Świnoujście','Police','Goleniów','Wolin','Kamień Pomorski']},
dsl:{n:'Dolny Śląsk i Lubuskie',towns:['Wrocław','Legnica','Lubin','Polkowice','Głogów','Jelenia Góra','Wałbrzych','Świdnica','Oleśnica','Oława','Brzeg','Nysa','Kluczbork','Zielona Góra','Gorzów','Gubin','Żary','Nowa Sól','Sulechów','Kostrzyn','Słubice','Świebodzin','Żagań','Bolesławiec','Zgorzelec','Lubań','Kłodzko','Ząbkowice','Strzelin','Środa Śląska']}};
const RIV=[['Legia Warszawa','Polonia Warszawa'],['Wisła Kraków','Cracovia'],['Lech Poznań','Legia Warszawa'],['Lech Poznań','Warta Poznań'],['Górnik Zabrze','Ruch Chorzów'],['Lechia Gdańsk','Arka Gdynia'],['Śląsk Wrocław','Zagłębie Lubin'],['Real Madrid','FC Barcelona'],['Real Madrid','Atlético Madryt'],['Manchester City','Manchester United'],['Arsenal','Tottenham'],['Liverpool','Everton'],['Inter Mediolan','AC Milan'],['AS Roma','Lazio'],['Borussia Dortmund','Bayern Monachium'],['Paris Saint-Germain','Olympique Marsylia'],['Benfica','Sporting CP'],['FC Porto','Benfica'],['Ajax','Feyenoord'],['Juventus','Inter Mediolan'],['Noteć Czarnków','Lubuszanin Trzcianka'],['Pogoń Szczecin','Lech Poznań'],['Polonia Chodzież','Noteć Czarnków']];
const realFor=(t,skip)=>{const l=(' '+t).toLowerCase(),all=[...Object.values(REAL).flat(),...Object.values(RPOOL).flat()];return all.find(n=>n.toLowerCase().endsWith(l)&&!/ II$/.test(n)&&!(skip||[]).includes(n))||null;};
function buildWorld(region,customs,code,town){const rg=seeded('okr-world-'+region+(code||'')),reg=REGIONS[region]||REGIONS.wlkp_n,tp=reg.towns.slice();
 if(town){const k=tp.findIndex(x=>x.toLowerCase()===town.toLowerCase());let near=[];if(k>=0){const n=tp.length;for(let d=1;d<n;d++){const a=tp[(k+d)%n];if(near.length<8)near.push(a);}}else near=tp.slice(0,8);const rest=tp.filter(x=>x.toLowerCase()!==town.toLowerCase()&&!near.includes(x));for(let i=rest.length-1;i>0;i--){const j=Math.floor(rg()*(i+1));[rest[i],rest[j]]=[rest[j],rest[i]];}tp.length=0;tp.push(town,...near,...rest);}else for(let i=tp.length-1;i>0;i--){const j=Math.floor(rg()*(i+1));[tp[i],tp[j]]=[tp[j],tp[i]];}
 let ti=0;const used=new Set();Object.values(REAL).forEach(l=>l.forEach(n=>used.add(n)));
 const rp=[];(REGPOOL[region]||REGPOOL.wlkp_n).forEach(k=>(RPOOL[k]||[]).forEach(n=>{if(!used.has(n)&&!rp.includes(n))rp.push(n);}));for(let i=rp.length-1;i>0;i--){const j=Math.floor(rg()*(i+1));[rp[i],rp[j]]=[rp[j],rp[i]];}
 let rpi=0;const gen=()=>{while(rpi<rp.length){const n=rp[rpi++];if(!used.has(n)){used.add(n);return n;}}for(let k=0;k<600;k++){const nm=GP[Math.floor(rg()*GP.length)]+' '+(ti<tp.length?tp[ti]:GL[Math.floor(rg()*GL.length)]);ti++;if(!used.has(nm)){used.add(nm);return nm;}}return 'KS Gaj '+ti;};
 const clubs=[];
 for(const lg of LG){const rl=REAL[lg.id]||[],names=rl.slice();while(names.length<lg.sz)names.push(null);
  names.forEach((nm,i)=>{const real=nm!==null;if(!real)nm=gen();const f=real?Math.pow(1-i/Math.max(1,rl.length-1),.8):rg();const base=lg.lo+(lg.hi-lg.lo)*f+(real?(rg()-.5)*1.6:0);
   clubs.push({id:clubs.length,name:nm,lg:lg.id,base,drift:0,s0:base,str:base,form:0,lastPos:i+1,real,rv:[]});});}
 for(const lg of LG){clubs.filter(c=>c.lg===lg.id).sort((a,b)=>b.base-a.base).forEach((c,i)=>c.lastPos=i+1);}
 (customs||[]).forEach(cu=>{const ex=clubs.find(c=>c.name===cu.name);if(ex){ex.custom=true;return;}let pool=clubs.filter(c=>c.lg===cu.lg&&!c.real&&!c.custom);if(!pool.length)pool=clubs.filter(c=>c.lg===cu.lg&&!c.custom).sort((a,b)=>a.base-b.base).slice(0,1);
  const c=pool[Math.floor(rg()*pool.length)];if(c){c.name=cu.name;c.custom=true;}});
 if(town){const nm=(x)=>{for(let k=0;k<40;k++){const n=GP[Math.floor(rg()*GP.length)]+' '+x;if(!used.has(n)&&!clubs.some(c=>c.name===n)){used.add(n);return n;}}return 'KS '+x;};
  const slots=clubs.filter(c=>(c.lg==='klb'||c.lg==='kla')&&!c.real&&!c.custom).sort((a,b)=>a.lg===b.lg?a.id-b.id:a.lg==='klb'?-1:1);
  const home=slots.find(c=>c.lg==='klb');
  if(home){const rn=realFor(town),ex=rn&&clubs.find(c=>c.name===rn);
   if(ex&&(ex.lg==='klb'||ex.lg==='kla'))ex.home=true;
   else{home.name=rn?(ex?rn+' II':rn):nm(town);home.home=true;if(rn&&!ex)home.realName=true;}
   const hm=clubs.find(c=>c.home);
   const ng=slots.filter(c=>c!==home&&c!==hm).slice(0,5);ng.forEach((c,i)=>{const t=tp[1+i],r=realFor(t),taken=r&&clubs.some(x=>x.name===r);c.name=r&&!taken?r:nm(t);c.near=true;});
   ng.slice(0,2).forEach(c=>{hm.rv.push(c.id);c.rv.push(hm.id);});}}
 RIV.forEach(([a,b])=>{const x=clubs.find(c=>c.name===a),y=clubs.find(c=>c.name===b);if(x&&y){x.rv.push(y.id);y.rv.push(x.id);}});
 for(const lg of LG){const arr=clubs.filter(c=>c.lg===lg.id);
  for(let k=0;k<2;k++){const x=arr[Math.floor(rg()*arr.length)],y=arr[Math.floor(rg()*arr.length)];if(x!==y&&!x.rv.includes(y.id)){x.rv.push(y.id);y.rv.push(x.id);}}
  arr.filter(c=>c.custom).forEach(c=>{const y=arr[Math.floor(rg()*arr.length)];if(y!==c&&!c.rv.includes(y.id)){c.rv.push(y.id);y.rv.push(c.id);}});}
 return clubs;}
const buildStars=y=>STAR0.map(([name,pos,by,ovr,club,nat])=>({name,pos,age:y-by,ovr,club,nat}));
function newStar(G,club){const L=LGBY[G.clubs.find(c=>c.name===club).lg],p=NM[{PL:'PL',NL:'NL',PT:'PT',FR:'FR',IT:'IT',DE:'DE',ES:'ES',EN:'EN'}[L.c]];
 return{name:pick(p.f)+' '+pick(p.l),pos:pick(['ATT','ATT','MID','MID','DEF']),age:17,ovr:rint(60,68),club,nat:'XX'};}
function ageStar(G,s){s.age++;const a=s.age;s.ovr+=a<=21?rint(1,4):a<=24?rint(0,3):a<=28?rint(-1,2):a<=31?-rint(0,2):-rint(1,3);s.ovr=clamp(s.ovr,50,92);
 if(s.age>=37||s.ovr<68){Object.assign(s,newStar(G,s.club));}}
const PM={G:'GK',D:'DEF',M:'MID',F:'ATT'};
function squad(G,c){const a=squad0(G,c);(G.ghosts||[]).filter(x=>x.club===c.name).forEach(x=>a.push({name:x.name,pos:x.pos,ovr:x.ovr,age:x.age,ghost:true}));return a.sort((p,q)=>q.ovr-p.ovr);}
const devc=a=>a<=27?-Math.pow(27-a,1.35)*.55:-Math.pow(a-27,1.5)*.7;
function mkP(G,c,key,pos,a0,off,pool,nm){const y=G.year-2026;let age=a0+y,name=nm,o=off,base=a0;if(age>36){const r=seeded(c.name+'|'+key+'|'+G.year);base=17;age=17+Math.floor(r()*3);o=(r()-.65)*10;name=pool.f[Math.floor(r()*pool.f.length)]+' '+pool.l[Math.floor(r()*pool.l.length)];}
 return{name,pos,age,ovr:clamp(Math.round(c.s0+o+devc(age)-devc(base)),25,88),rl:!!(RSQ[c.name]&&name===nm)};}
function squad0(G,c){const rg=seeded(c.name+G.year),L=LGBY[c.lg],pool=NM[L.c];
 if(RSQ[c.name]){const arr=RSQ[c.name].split(';').map(x=>{const[n,p]=x.split('|'),r=seeded(c.name+'|'+n);const o=(r()-.45)*16,a0=18+Math.floor(r()*18);return mkP(G,c,n,PM[p],a0,o,pool,n);});
  G.stars.filter(s=>s.club===c.name).forEach(s=>arr.push({name:s.name,pos:s.pos,ovr:s.ovr,age:s.age,star:true}));
  if(G.cid===c.id)arr.push({name:G.p.name,pos:G.p.pos,ovr:G.p.ovr,age:G.p.age,you:true});return arr.sort((a,b)=>b.ovr-a.ovr);}
 const pl=['ATT','ATT','ATT','MID','MID','MID','MID','MID','DEF','DEF','DEF','DEF','DEF','GK','GK','MID'];
 const arr=pl.map((pos,i)=>{const r=seeded(c.name+'|s'+i),nm=pool.f[Math.floor(r()*pool.f.length)]+' '+pool.l[Math.floor(r()*pool.l.length)],o=(r()-.5)*14-(i>12?3:0),a0=17+Math.floor(r()*19);return mkP(G,c,'s'+i,pos,a0,o,pool,nm);});
 G.stars.filter(s=>s.club===c.name).forEach(s=>{const same=arr.filter(x=>x.pos===s.pos&&!x.star).sort((a,b)=>b.ovr-a.ovr)[0];if(same)Object.assign(same,{name:s.name,ovr:s.ovr,age:s.age,star:true});else arr.push({name:s.name,pos:s.pos,ovr:s.ovr,age:s.age,star:true});});
 if(G.cid===c.id)arr.push({name:G.p.name,pos:G.p.pos,ovr:G.p.ovr,age:G.p.age,you:true});
 return arr.sort((a,b)=>b.ovr-a.ovr);}
function baseSkills(pos,extra){const sk={};SK.forEach(([k])=>sk[k]=30);POS[pos].key.forEach(k=>sk[k]+=8);for(const k in extra)sk[k]+=extra[k];return sk;}
function newCareer(name,pos,extra,o){o=o||{};const clubs=buildWorld(o.region||'wlkp_n',o.customs,o.code,o.town),sk=baseSkills(pos,extra),start=clubs.filter(c=>c.lg==='klb');
 const sc=o.startCustom&&clubs.find(c=>c.custom&&c.name===o.startCustom);
 const G={v:2,region:o.region||'wlkp_n',year:2026,p:{name,pos,age:16,sk,ovr:ovrOf(sk,pos),money:0,nat:'PL',caps:0,capsG:0,cs:{m:0,g:0,a:0,cs:0,min:0},peak:0,balls:0,titles:0,traits:[]},cid:sc?sc.id:((o.st&&clubs.find(c=>['klb','kla','okr'].includes(c.lg)&&c.name.toLowerCase().endsWith(' '+o.st.toLowerCase())))||clubs.find(c=>c.home)||pick(start)).id,clubs,tables:{},hist:[],cab:[],phase:'hub',S:null,sum:null,pend:null,ev:[],offers:[],agent:false,euro:{},ntw:null,rank:null,friends:[],lastB:0};
 G.stars=buildStars(2026);G.wcode=o.code||null;G.cy=2;G.items={};G.p.peak=G.p.ovr;return G;}
// ===== MECZE =====
function fixtures(ids){const arr=ids.slice(),m=arr.length,rounds=[];
 for(let r=0;r<m-1;r++){const rd=[];for(let i=0;i<m/2;i++){const a=arr[i],b=arr[m-1-i];rd.push(r%2?[b,a]:[a,b]);}rounds.push(rd);arr.splice(1,0,arr.pop());}
 return rounds.concat(rounds.map(rd=>rd.map(([a,b])=>[b,a])));}
function score(sh,sa,low){const d=(sh-sa)/24,tf=low?1.2:1;return[pois(clamp(1.38*tf*Math.exp(d+.08),.15,6)),pois(clamp(1.08*tf*Math.exp(-d-.04),.15,6))];}
function involve(S,P,s0,oppStr,gf,gA,slot,rp){const inj=S.inj&&slot>=S.inj.s&&slot<S.inj.s+S.inj.d;let min=0;
 if(!inj){if(rand()<rp)min=rint(70,90);else if(rand()<.4)min=rint(8,30);}
 const o={min,g:0,a:0,r:0,cs:false,inj:!!inj};if(!min)return o;
 const q=clamp(P.ovr/s0,.6,1.8),f=min/90,ps=POS[P.pos];
 const tr=P.traits||[],pg=clamp(ps.gs*Math.pow(q,1.5)*f*S.hot*(tr.includes('snajper')?1.08:1),0,.62),pa=clamp(ps.as*Math.pow(q,1.3)*f*(tr.includes('wizjoner')?1.1:1),0,.45);
 for(let i=0;i<gf;i++){if(rand()<pg)o.g++;else if(rand()<pa)o.a++;}
 o.cs=gA===0&&min>=60;
 const r=6.1+o.g*.95+o.a*.55+(gf>gA?.35:gf<gA?-.3:0)+clamp((P.ovr-oppStr)/35,-.8,.9)+gauss(.5)+(tr.includes('lider')?.1:0)+(o.cs&&P.pos==='DEF'?.45:0)-(min<35?.2:0);
 o.r=Math.round(clamp(r,4.5,10)*10)/10;return o;}
function pm(S,P,meS0,oppStr,oppName,meName,gf,gA,slot,comp,label,home,pen,rp){const o=involve(S,P,meS0,oppStr,gf,gA,slot,rp),st=S.st;
 if(o.min>0){st.m++;st.g+=o.g;st.a+=o.a;st.rs+=o.r;st.rn++;st.min+=o.min;if(o.cs)st.cs++;if(comp==='L'){st.lgG+=o.g;st.lgM++;}if(comp==='N'){st.ntG+=o.g;st.ntM++;}
  if(o.g>=3)S.hl.push(`🎩 Hat-trick! ${label}, przeciw ${oppName}`);else if(o.g===2&&comp!=='L')S.hl.push(`⚽⚽ Dublet: ${label}, przeciw ${oppName}`);}
 S.m.push({slot,comp,label,home,me:meName,opp:oppName,gf,ga:gA,pen:pen||null,...o});return o;}
function rn2(n){return n===2?'Finał':n===4?'Półfinał':n===8?'Ćwierćfinał':n+'-finał'.replace(/^/,'');}
const rname=n=>n===2?'Finał':n===4?'Półfinał':n===8?'Ćwierćfinał':n===16?'1/8 finału':n===32?'1/16 finału':'1/32 finału';
function runKO(teams,meId,rec,s0,s1){let size=2;while(size<teams.length)size*=2;const byes=size-teams.length,sorted=teams.slice().sort((a,b)=>b.str-a.str);
 let bye=sorted.slice(0,byes),cur=(wr(KOK+'s'),shuffle(sorted.slice(byes))),r=0,meOut=null,tr=Math.log2(size),left=size;
 while(true){const next=bye.slice();
  for(let i=0;i<cur.length;i+=2){const x=cur[i],y=cur[i+1];wr(KOK+'|'+r+'|'+x.id+'|'+y.id);let [gx,gy]=score(x.str,y.str,false),pen=null;
   if(gx===gy){pen=rand()<.5+(x.str-y.str)/90?'x':'y';}wb();
   const w=gx>gy?x:gx<gy?y:(pen==='x'?x:y);
   if(meId!=null&&(x.id===meId||y.id===meId)){const home=x.id===meId,slot=s0+(s1-s0)*(r/Math.max(1,tr-1));rec({home,opp:home?y:x,gf:home?gx:gy,ga:home?gy:gx,x,y,gx,gy,pen:pen?(w.id===meId?'k+':'k-'):null,rn:rname(left),slot});if(w.id!==meId&&meOut==null)meOut=rname(left);}
   next.push(w);}
  r++;left/=2;if(next.length===1){const fin=cur.length?[cur[0].id,cur[1].id]:[];return{winner:next[0].id,final:fin,meOut,meWon:next[0].id===meId};}
  wr(KOK+'s'+r);cur=shuffle(next);wb();bye=[];}
}
function ordered(G,id){return G.clubs.filter(c=>c.lg===id).sort((a,b)=>a.lastPos-b.lastPos);}
function euroPools(G){const cl=new Set(),el=new Set();BIG5.forEach(l=>ordered(G,l).slice(0,3).forEach(c=>cl.add(c.id)));cl.add(ordered(G,'ekl')[0].id);
 BIG5.forEach(l=>ordered(G,l).slice(3,5).forEach(c=>el.add(c.id)));ordered(G,'por').slice(0,2).forEach(c=>el.add(c.id));ordered(G,'ere').slice(0,2).forEach(c=>el.add(c.id));ordered(G,'ekl').slice(1,3).forEach(c=>el.add(c.id));
 return{cl:[...cl],el:[...el]};}
function dby(S,C,oid,on){if(!(C.rv||[]).includes(oid))return;const m=S.m[S.m.length-1];m.derby=true;S.st.dby=(S.st.dby||0)+1;if(m.g>0){S.st.dg=(S.st.dg||0)+m.g;S.hl.push(`🔥 Gol w derbach z ${on}!`);}}
function runSeason(G){const P=G.p,C=G.clubs[G.cid],L=LGBY[C.lg];WS=G.wcode||null;
 G.clubs.forEach(c=>{c.s0=c.base+c.drift;c.form=gs('f'+G.year+c.name,2.2);c.str=c.s0+c.form;});C.str+=Math.max(0,P.ovr-C.s0)*.08;(G.hseq=G.hseq||{})[G.year]={club:C.name,ovr:P.ovr};(G.ghosts||[]).forEach(x=>{const h=x.h&&x.h[G.year];if(!h)return;const gc=G.clubs.find(c=>c.name===h.club);if(gc)gc.str+=Math.max(0,h.ovr-gc.s0)*.08;});
 const S={year:G.year,lg:L.id,club:C.id,m:[],st:{m:0,g:0,a:0,rs:0,rn:0,cs:0,lgG:0,lgM:0,ntM:0,ntG:0,min:0},hl:[],inj:null,cup:null,eu:null,nt:null,called:false,caps:0};
 S.role=roleOf(P,C);S.rp=ROLEP[S.role];S.hot=clamp(1+gauss(.16),.72,1.32);if(G.tipOn){S.hot=Math.min(1.5,S.hot*1.25);S.tip=true;G.tipOn=false;}
 const rr=2*(L.sz-1);S.rr=rr;
 const rank=G.clubs.filter(c=>c.lg===L.id).sort((a,b)=>b.s0-a.s0).findIndex(c=>c.id===C.id)+1;S.goalPos=rank<=2?2:rank<=Math.ceil(L.sz/2)?Math.ceil(L.sz/2):L.sz-2;
 S.goalTxt=rank<=2?'walka o czołówkę':rank<=Math.ceil(L.sz/2)?'górna połowa tabeli':'utrzymanie';
 const pinj=Math.max(.05,.14-(P.sk.sta-50)*.001)*((P.traits||[]).includes('zelazny')?.7:1)*((G.items||{}).diet?.75:1);
 if(rand()<pinj){const sv=rand()<.15;S.inj={s:rint(0,rr-4),d:sv?rint(20,30):rint(3,14),sv};S.hl.push(sv?'🚑 Poważna kontuzja — długa przerwa':'🩹 Kontuzja — przerwa od gry');}
 // ligi
 const pools=euroPools(G);const eu=pools.cl.includes(C.id)?'CL':pools.el.includes(C.id)?'EL':null;
 for(const lg of LG){const ids=G.clubs.filter(c=>c.lg===lg.id).map(c=>c.id),T={};ids.forEach(i=>T[i]={id:i,w:0,d:0,l:0,gf:0,ga:0,pts:0});
  const isMe=lg.id===L.id;
  fixtures(ids).forEach((rd,ri)=>rd.forEach(([h,a])=>{const H=G.clubs[h],A=G.clubs[a];wr(G.year+'|'+lg.id+'|'+ri+'|'+h+'|'+a);const[gh,ga]=score(H.str,A.str,lg.t<=3.5);wb();
   if(isMe&&(h===C.id||a===C.id)){const home=h===C.id;pm(S,P,C.s0,home?A.str:H.str,home?A.name:H.name,C.name,home?gh:ga,home?ga:gh,ri,'L',`Kolejka ${ri+1}${(C.rv||[]).includes(home?a:h)?' 🔥 DERBY':''}`,home,null,S.rp);dby(S,C,home?a:h,home?A.name:H.name);S.m[S.m.length-1].gh=gh;S.m[S.m.length-1].ga2=ga;S.m[S.m.length-1].hn=H.name;S.m[S.m.length-1].an=A.name;}
   T[h].gf+=gh;T[h].ga+=ga;T[a].gf+=ga;T[a].ga+=gh;if(gh>ga){T[h].w++;T[a].l++;T[h].pts+=3;}else if(gh<ga){T[a].w++;T[h].l++;T[a].pts+=3;}else{T[h].d++;T[a].d++;T[h].pts++;T[a].pts++;}}));
  const tab=Object.values(T).sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||rand()-.5);G.tables[lg.id]=tab;tab.forEach((r,i)=>G.clubs[r.id].newPos=i+1);
  if(isMe){S.table=tab;S.pos=tab.findIndex(r=>r.id===C.id)+1;}}
 // puchar krajowy
 const polHigh=L.c==='PL'&&L.t>=6;const cupIds=polHigh?G.clubs.filter(c=>['ii','i','ekl'].includes(c.lg)).map(c=>c.id):G.clubs.filter(c=>c.lg===L.id).map(c=>c.id);
 const cupName=polHigh?'Puchar Polski':CUPN[L.id];
 const tm=ids=>ids.map(i=>({id:i,str:G.clubs[i].str,name:G.clubs[i].name}));
 let rec=(comp,nm)=>x=>{const gm=pm(S,P,C.s0,x.opp.str,x.opp.name,C.name,x.gf,x.ga,x.slot,comp,`${nm} — ${x.rn}`,x.home,x.pen,S.rp*(comp==='C'?.9:1));const m=S.m[S.m.length-1];m.hn=x.x.name;m.an=x.y.name;m.gh=x.gx;m.ga2=x.gy;};
 KOK=G.year+'cup';const cr=runKO(tm(cupIds),C.id,rec('C',cupName),rr*.15,rr*.85);S.cup={name:cupName,won:cr.meWon,out:cr.meOut};
 // europa
 KOK=G.year+'cl';const clr=runKO(tm(pools.cl),eu==='CL'?C.id:null,rec('E','Liga Mistrzów'),rr*.3,rr*.9);
 KOK=G.year+'el';const elr=runKO(tm(pools.el),eu==='EL'?C.id:null,rec('E','Liga Europy'),rr*.3,rr*.9);
 G.euro={cl:clr.winner,clF:clr.final,el:elr.winner};
 if(eu==='CL')S.eu={name:'Liga Mistrzów',won:clr.meWon,out:clr.meOut,code:'CL'};if(eu==='EL')S.eu={name:'Liga Europy',won:elr.meWon,out:elr.meOut,code:'EL'};
 // reprezentacja
 S.called=P.ovr>=64&&rand()<clamp((P.ovr-61)/18,0,.97);S.caps=S.called?rint(4,9):0;
 if(S.called){P.caps+=S.caps;P.capsG+=pois(S.caps*POS[P.pos].gs*.55*clamp(P.ovr/72,.6,1.4));}
 runNT(G,S,C);
 S.m.sort((a,b)=>a.slot-b.slot);return S;}
function runNT(G,S,C){const P=G.p,ey=G.year+1;G.ntw=null;if(ey<2028||ey%2)return;const wc=(ey-2030)%4===0,name=(wc?'Mistrzostwa Świata ':'Euro ')+ey;
 const pol=rand()<.72;if(!pol&&!S.called){}
 const list=(wc?WCT:EU).map(([code,n,s])=>({id:code,name:n,str:s+gauss(2)}));
 const polStr=70+(S.called?(P.ovr-68)*.12:0)+gauss(2);
 if(!pol){list.push({id:'SE',name:'Szwecja',str:73+gauss(2)});G.ntw=null;}
 else list.push({id:'PL',name:'Polska',str:polStr});
 const sl=S.rr+1;let me=null;
 if(pol&&S.called){const grp=[];let pts=0;const opps=shuffle(list.filter(t=>t.id!=='PL')).slice(0,3);
  opps.forEach((o,i)=>{const[g1,g2]=score(polStr,o.str,false);pts+=g1>g2?3:g1===g2?1:0;
   pm(S,P,70,o.str,o.name,'Polska',g1,g2,sl+i*.1,'N',`${name} — grupa`,true,null,.85);const m=S.m[S.m.length-1];m.hn='Polska';m.an=o.name;m.gh=g1;m.ga2=g2;});
  if(pts<4){S.nt={name,stage:'odpadasz w grupie',won:false};const k=list.findIndex(t=>t.id==='PL');list[k]={id:'SE',name:'Szwecja',str:73};}
  else me='PL';}
 const rec=x=>{pm(S,P,70,x.opp.str,x.opp.name,'Polska',x.gf,x.ga,sl+1+x.slot*.01,'N',`${name} — ${x.rn}`,true,x.pen,.85);const m=S.m[S.m.length-1];m.hn=x.x.name;m.an=x.y.name;m.gh=x.gx;m.ga2=x.gy;};
 const r=runKO(list,me,rec,0,3);G.ntw={w:r.winner,f:r.final,name};
 if(me){S.nt={name,stage:r.meWon?'MISTRZ!':r.meOut||'wyszli z grupy',won:r.meWon};}}
// ===== PODSUMOWANIE =====
const AWARDS={};
function naturalDev(P){const ch={},a=P.age;SK.forEach(([k])=>{let d;if(a<=18)d=1.8+gauss(.8);else if(a<=21)d=1.2+gauss(.8);else if(a<=25)d=.4+gauss(.6);else if(a<=29)d=gauss(.4);else if(a<=32)d=(k==='spd'?-2:k==='sta'?-1.5:-.8)+gauss(.5);else d=(k==='spd'?-3:k==='sta'?-2.5:k==='phy'?-2:-1.2)+gauss(.6);
 d=Math.round(d);P.sk[k]=clamp(P.sk[k]+d,20,99);ch[k]=d;});P.ovr=ovrOf(P.sk,P.pos);return ch;}
const salaryOf=(c,P,agent)=>Math.round(3000*Math.exp((c.s0-35)/6.6)*clamp(1+(P.ovr-c.s0)/50,.6,1.6)*(agent?1.1:1)/100)*100;
function finishSeason(G,S){WS=G.wcode||null;const P=G.p,C=G.clubs[S.club],L=LGBY[S.lg],st=S.st,avg=st.rn?Math.round(st.rs/st.rn*100)/100:0;
 const row=S.table.find(r=>r.id===S.club);
 const sum={y:S.year,club:C.name,lg:L.n,lgId:L.id,pos:S.pos,sz:L.sz,row,avg,st,tro:[],aw:[],hl:S.hl.slice(0,7),inj:S.inj,nt:S.nt,called:S.called,caps:S.caps,cup:S.cup,eu:S.eu,role:S.role,goalTxt:S.goalTxt,goalOk:S.pos<=S.goalPos,ovr0:P.ovr};
 let tp=0;const add=(t,i,big,pt)=>{sum.tro.push({t,i,big:!!big});G.cab.push({y:S.year,t,i});tp+=pt;P.titles++;};
 if(S.pos===1)add(`Mistrzostwo — ${L.n}`,'🏆',L.t>=7,4);
 if(L.c==='PL'&&L.t<8&&S.pos<=2)sum.promo=true;if(L.c==='PL'&&L.t>1&&S.pos>=L.sz-1)sum.rel=true;
 if(S.cup&&S.cup.won)add(S.cup.name,'🥇',L.t>=7,2);
 if(S.eu&&S.eu.won)add(S.eu.name,S.eu.code==='CL'?'⭐':'🥈',true,S.eu.code==='CL'?8:5);
 if(S.nt&&S.nt.won)add(S.nt.name+' — mistrzostwo','🌍',true,5);
 const ban=ri=>0;let ap=0;
 const base=rint(17,27)+(L.t>=9?rint(0,8):0);if(st.lgG>=base&&st.lgG>=8){sum.aw.push({t:`Król strzelców — ${L.n}`,i:'🥾',big:L.t>=8});G.cab.push({y:S.year,t:`Król strzelców — ${L.n}`,i:'🥾'});ap+=3;}
 const sc=avg*10+(4-Math.min(S.pos,4))+st.lgG*.3+st.a*.15+gauss(2);
 if(st.lgM>=12&&sc>rint(80,90)){sum.aw.push({t:`Piłkarz sezonu — ${L.n}`,i:'⭐',big:L.t>=8});G.cab.push({y:S.year,t:`Piłkarz sezonu — ${L.n}`,i:'⭐'});ap+=3;}
 // Złota Piłka
 const posB={ATT:1.5,MID:1,DEF:-2};const cands=G.stars.map(s=>{const c=G.clubs.find(x=>x.name===s.club);let b=5+gs('b'+G.year+s.name,4)+posB[s.pos];if(c.id===G.euro.cl)b+=5;else if(G.euro.clF.includes(c.id))b+=2;if(c.newPos===1)b+=1.5;
  if(G.ntw){if(s.nat===G.ntw.w)b+=4;else if(G.ntw.f.includes(s.nat))b+=2;}return{name:s.name,club:s.club,score:s.ovr+b};});
 let ps=P.ovr+posB[P.pos]+Math.min(3,(st.g+st.a*.5)/10)+(avg-7.5)*1+1.5-(Math.max(0,9-L.t))*3.5+gauss(2);
 if(S.eu&&S.eu.won&&S.eu.code==='CL')ps+=5;else if(S.eu&&S.eu.code==='CL'&&S.eu.out==='Finał')ps+=2;if(S.pos===1)ps+=1.5;if(S.nt&&S.nt.won)ps+=5;
 cands.push({name:P.name,club:C.name,score:ps,you:true});(G.friends||[]).forEach(f=>cands.push({name:'👤 '+f.name,club:f.club,score:f.bscore}));sum.bscore=Math.round(ps*10)/10;G.lastB=sum.bscore;cands.sort((a,b)=>b.score-a.score);const rk=cands.findIndex(c=>c.you)+1;
 sum.ballon={rank:rk,top:cands.slice(0,10).map(c=>({name:c.name,club:c.club,you:!!c.you})),won:rk===1&&P.ovr>=86};
 G.rank=sum.ballon.top;
 if(sum.ballon.won){sum.aw.push({t:'ZŁOTA PIŁKA',i:'🏆',big:true,gold:true});G.cab.push({y:S.year,t:'ZŁOTA PIŁKA',i:'🏆'});ap+=6;P.balls++;}else if(rk<=3&&P.ovr>=75){sum.aw.push({t:`Złota Piłka — miejsce ${rk}.`,i:'🥈',big:false});}
 // cechy
 P.traits=P.traits||[];const nt=[];const unlock=(id,ok)=>{if(ok&&!P.traits.includes(id)){P.traits.push(id);nt.push(id);}};
 unlock('snajper',st.g>=20);unlock('wizjoner',st.a>=12);unlock('zelazny',!S.inj&&st.lgM>=2*(L.sz-1)-3);unlock('derby',(st.dg||0)>=3);unlock('lider',P.age>=27&&avg>=7.5&&st.m>=20);unlock('wunder',P.age<=18&&P.ovr>=60);sum.newTraits=nt;
 sum.news=makeNews(G,sum);
 // punkty
 const m=L.m,lines=[],age=P.age;let tot=0;const ln=(t,v)=>{if(v!==0){lines.push([t,v]);tot+=v;}};
 ln('Bazowe punkty za sezon',5+Math.max(0,L.t-6));ln('Młody wiek — szybki rozwój',age<=18?8:age<=21?5:age<=24?3:age<=27?1:0);
 ln(`Gole (${st.g}) × poziom ligi`,Math.round(st.g*m*.54));ln(`Asysty (${st.a})`,Math.round(st.a*(P.pos==='MID'?.6:.4)*m*.6));
 if(P.pos==='DEF')ln(`Czyste konta (${st.cs})`,Math.round(st.cs*.6*m));
 ln(`Średnia ocena ${avg.toFixed(2)}`,st.rn?clamp(Math.round((avg-6.5)*5),-3,8):0);
 if((st.dg||0)>0)ln(`Gole w derbach (${st.dg})`,(st.dg||0)*(P.traits.includes('derby')?2:1));if(P.traits.includes('wunder')&&age<=21)ln('Cecha: Wunderkind',2);ln('Trofea',tp);ln('Nagrody indywidualne',ap);if(sum.goalOk)ln(`Cel zarządu (${S.goalTxt}) wykonany`,3);
 if(S.called)ln(`Kadra narodowa (${S.caps} meczów)`,2);
 if(G.items&&G.items.tr){tot+=2;lines.push(['Trener personalny',2]);}if(G.items&&G.items.psy){tot+=1;lines.push(['Psycholog sportowy',1]);}
 if(age>=31){const f=age>=34?.45:.65;const old=tot;tot=Math.round(tot*f);lines.push(['Wiek — wolniejszy rozwój',tot-old]);}tot=Math.min(tot,50);sum.pts={tot:Math.max(tot,4),lines};
 sum.dev=naturalDev(P);
 // finanse i statystyki
 const sal0=salaryOf(C,P,G.agent),prem=Math.round((st.g*1+st.a*.5)*Math.max(0,C.s0-28)*35),img=Math.round(valOf(P)*.02*imgMult(G)),sal=sal0+prem+img;P.money+=sal;sum.sal=sal;sum.sal0=sal0;sum.prem=prem;sum.img=img;
 const cs=P.cs;cs.m+=st.m;cs.g+=st.g;cs.a+=st.a;cs.cs+=st.cs;cs.min+=st.min;
 G.hist.push({y:S.year,club:C.name,lg:L.n,pos:S.pos,m:st.m,g:st.g,a:st.a,rt:avg,ovr:P.ovr});P.peak=Math.max(P.peak,P.ovr);
 sum.ovr1=P.ovr;
 // awans/spadek, dryf klubów, starzenie gwiazd
 const mv={};for(let k=0;k<PLS.length-1;k++){const lo=G.tables[PLS[k]],up=G.tables[PLS[k+1]];lo.slice(0,2).forEach(r=>mv[r.id]=PLS[k+1]);up.slice(-2).forEach(r=>mv[r.id]=PLS[k]);}
 G.clubs.forEach(c=>{c.lastPos=c.newPos;if(mv[c.id]){const up=PLS.indexOf(mv[c.id])>PLS.indexOf(c.lg);c.lg=mv[c.id];c.base+=up?3:-3;}
  const l=LGBY[c.lg];c.base+=((l.lo+l.hi)/2-c.base)*.1;c.drift=clamp(c.drift*.65+gs('d'+G.year+c.name,1.3),-5,5);});
 sum.newLg=LGBY[C.lg].n;
 wr('st'+G.year);G.stars.forEach(s=>ageStar(G,s));wb();
 G.pend={pts:sum.pts.tot,start:sum.pts.tot};
 G.sum=sum;return sum;}
const TRAITS={snajper:['🎯 Snajper','+8% szansy na gola'],wizjoner:['🪄 Wizjoner','+10% szansy na asystę'],zelazny:['🛡 Żelazny','−30% ryzyka kontuzji'],derby:['🔥 Pan derbów','gole w derbach liczą się podwójnie'],lider:['👑 Lider','wyższe oceny meczowe'],wunder:['🌟 Wunderkind','+2 pkt przy rozwoju do 21 lat']};
function makeNews(G,sum){const P=G.p,n=[],st=sum.st,nm=P.name.split(' ').slice(-1)[0];
 if(st.g>=25)n.push(pick([`„${nm} nie do zatrzymania!” — ${st.g} goli w sezonie`,`Snajper ${sum.club} rozbija bank: ${st.g} trafień`]));else if(st.g>=15)n.push(`${nm} z ${st.g} golami to największa nadzieja ${sum.club}`);
 if(sum.pos===1)n.push(pick([`Fetuje całe miasto! ${sum.club} mistrzem — ${sum.lg}`,`${sum.club} na szczycie. Kibice szaleją`]));
 if(sum.promo)n.push(`Awans! ${sum.club} zagra wyżej`);if(sum.rel)n.push(`Czarny dzień: ${sum.club} spada`);
 if(sum.inj)n.push(`Zła wiadomość: ${nm} pauzuje ${sum.inj.d} kolejek`);if((st.dg||0)>=2)n.push(`Pan derbów? ${nm} rozstrzyga lokalne starcia`);
 const id=pick(['epl','liga','bund','seria','lig1','ekl']),tab=G.tables[id],L=LGBY[id];if(tab){const c=G.clubs[tab[0].id];n.push(`${L.n}: mistrzem ${c.name}${c.s0<L.lo+(L.hi-L.lo)*.55?' — SENSACJA!':''}`);}
 const b=sum.ballon.top[0];if(b&&!b.you)n.push(`Złota Piłka trafia do ${b.name} (${b.club})`);
 return n.slice(0,5);}
// ===== EVENTY =====
const EV={
sponsor:{w:3,cond:G=>G.p.ovr>=48,t:'💰 Oferta sponsorska',x:'Lokalna marka chce Cię w swojej kampanii.',o:[['Podpisz umowę',G=>{const v=Math.round(salaryOf(G.clubs[G.cid],G.p,G.agent)*.3);G.p.money+=v;return `Dostajesz ${fmtE(v)} extra.`;}],['Odrzuć i skup się na treningu',G=>{G.pend.pts+=3;return '+3 punkty umiejętności.';}]]},
mentor:{w:3,cond:G=>G.p.age<=24,t:'🧠 Mentor z klubu',x:'Doświadczony kolega z szatni bierze Cię pod skrzydła.',o:[['Super!',G=>{G.pend.pts+=4;return '+4 punkty umiejętności.';}]]},
camp:{w:3,cond:G=>true,t:'🏕 Obóz przygotowawczy',x:'Trener proponuje specjalny obóz. Co trenujesz?',o:[['Szybkość i kondycja',G=>{G.p.sk.spd=Math.min(99,G.p.sk.spd+2);G.p.sk.sta=Math.min(99,G.p.sk.sta+2);return 'Szybkość +2, Kondycja +2.';}],['Technika i strzały',G=>{G.p.sk.sho=Math.min(99,G.p.sk.sho+2);G.p.sk.dri=Math.min(99,G.p.sk.dri+2);return 'Strzały +2, Drybling +2.';}],['Siła i obrona',G=>{G.p.sk.phy=Math.min(99,G.p.sk.phy+2);G.p.sk.def=Math.min(99,G.p.sk.def+2);return 'Siła +2, Obrona +2.';}]]},
agent:{w:2,cond:G=>!G.agent&&G.p.ovr>=55,t:'🤝 Nowy agent',x:'Znany agent obiecuje lepsze oferty i wyższe kontrakty.',o:[['Podpisz z agentem',G=>{G.agent=true;return 'Więcej ofert i +10% pensji.';}],['Zostań przy swoich',G=>'Zostajesz bez zmian.']]},
viral:{w:2,cond:(G,S)=>S.st.g>=8,t:'📱 Twój gol viralem!',x:'Bramka sezonu obiegła internet. Fani szaleją.',o:[['Cieszę się!',G=>{const v=Math.round(salaryOf(G.clubs[G.cid],G.p,G.agent)*.1);G.p.money+=v;G.pend.pts+=2;return `+2 punkty i ${fmtE(v)} z reklam.`;}]]},
party:{w:2,cond:G=>G.p.age>=17,t:'📸 Zdjęcia z imprezy',x:'Tabloidy opublikowały zdjęcia z nocnej imprezy.',o:[['Przeproś publicznie',G=>{G.pend.pts-=1;return 'Wizerunek uratowany. −1 punkt.';}],['Zignoruj',G=>{G.pend.pts-=4;G.p.sk.sta=Math.max(20,G.p.sk.sta-1);return 'Trener niezadowolony: −4 punkty, Kondycja −1.';}]]},
physio:{w:2,cond:G=>true,t:'💆 Nowy fizjoterapeuta',x:'Klub zatrudnił świetnego fizjo. Regeneracja jak nigdy.',o:[['Świetnie!',G=>{G.p.sk.sta=Math.min(99,G.p.sk.sta+2);return 'Kondycja +2.';}]]},
conflict:{w:2,cond:(G,S)=>S.role!=='gwiazda',t:'😠 Spór z trenerem',x:'Chcesz grać więcej. Trener ma inne zdanie.',o:[['Pracuj ciężej w ciszy',G=>{G.pend.pts+=2;return '+2 punkty za charakter.';}],['Zażądaj transferu',G=>{G.wantOut=true;return 'Klub wystawi Cię na listę transferową — więcej ofert.';}]]},
nominutes:{w:6,cond:(G,S)=>S.role==='rezerwa'||(S.role==='rotacja'&&S.st.min<900),t:'🪑 Nie masz minut',x:'Siedzisz na ławce albo na trybunach. Trener Cię nie widzi w składzie.',o:[['Poproś o transfer',G=>{G.wantOut=true;return 'Klub wystawi Cię na listę transferową — więcej ofert.';}],['Zostań i walcz o skład',G=>{G.pend.pts+=2;G.p.sk.phy=Math.min(99,G.p.sk.phy+1);return '+2 punkty i Siła +1 za dodatkową pracę.';}]]},
fight:{w:2,cond:G=>G.p.age>=17,t:'🗯 Kłótnia z trenerem',x:'Po meczu doszło do ostrej wymiany zdań w szatni.',o:[['Przeproś trenera',G=>{G.pend.pts-=1;return 'Atmosfera uratowana. −1 punkt.';}],['Postaw na swoim',G=>{G.pend.pts-=3;G.wantOut=true;return 'Trener Cię skreślił: −3 punkty, ale pojawią się oferty innych klubów.';}]]},
slump:{w:3,cond:(G,S)=>S.st.rn>=10&&S.st.rs/S.st.rn<6.4,t:'📉 Kryzys formy',x:'Nic Ci nie wychodzi. Kibice zaczynają gwizdać.',o:[['Psycholog sportowy',G=>{const v=Math.round(salaryOf(G.clubs[G.cid],G.p,G.agent)*.1);G.p.money=Math.max(0,G.p.money-v);G.pend.pts+=3;return `Wydajesz ${fmtE(v)}, ale odzyskujesz pewność: +3 punkty.`;}],['Przeczekaj',G=>{G.pend.pts-=1;return '−1 punkt, forma wróci sama… może.';}]]},
youth:{w:2,cond:(G)=>G.p.age<=21&&G.p.ovr>=50,t:'🇵🇱 Powołanie do kadry młodzieżowej',x:'Selekcjoner powołuje Cię na zgrupowanie reprezentacji U-21.',o:[['Jadę!',G=>{G.pend.pts+=3;return '+3 punkty — świetne doświadczenie.';}]]}};
function pickEvents(G,S){const n=rand()<.55?1:rand()<.3?2:0,ids=Object.keys(EV).filter(k=>EV[k].cond(G,S)),out=[];
 for(let i=0;i<n&&ids.length;i++){const tot=ids.reduce((s,k)=>s+EV[k].w,0);let r=rand()*tot,j=0;for(;j<ids.length;j++){r-=EV[ids[j]].w;if(r<=0)break;}out.push(ids.splice(Math.min(j,ids.length-1),1)[0]);}
 return out;}
// ===== PUNKTY, OFERTY =====
function autoAlloc(P,pts){const w=POS[P.pos].w;while(pts>0){let best=null,bv=-1;SK.forEach(([k])=>{const c=costOf(P.sk[k]);if(P.sk[k]>=99||c>pts)return;const v=(w[k]+.03)/c*(100-P.sk[k]);if(v>bv){bv=v;best=k;}});if(!best)break;pts-=costOf(P.sk[best]);P.sk[best]++;}P.ovr=ovrOf(P.sk,P.pos);return pts;}
function genOffers(G){const P=G.p,C0=G.clubs[G.cid];const cl=G.cy||0;
 if(cl>1&&!G.wantOut){const st=G.S.st,rt=st.rn?st.rs/st.rn:6.5,perf=clamp(st.g/4+(rt-6.5)*3,0,8);const res=[{cid:C0.id,role:roleOf(P,C0),sal:salaryOf(C0,P,G.agent),yrs:cl-1,stay:true,ct:true}];
  if(perf>=5&&P.age>=18){const ct=LGBY[C0.lg].t,c=G.clubs.filter(x=>x.id!==C0.id&&x.s0>C0.s0+2&&x.s0<=P.ovr+3&&Math.abs(LGBY[x.lg].t-ct)<=2&&LGBY[x.lg].c==='PL').sort((a,b)=>b.s0-a.s0)[0];if(c)res.push({cid:c.id,role:roleOf(P,c),sal:salaryOf(c,P,G.agent),yrs:rint(2,4),buy:true});}
  return res;}
 return genOffers0(G);}
function genOffers0(G){const P=G.p,C=G.clubs[G.cid],S=G.S,st=S.st,rt=st.rn?st.rs/st.rn:6.5;
 const perf=clamp(st.g/4+(rt-6.5)*3,0,8)+(G.agent?2:0)+(G.wantOut?2:0);
 const ct=LGBY[C.lg].t;let cands=G.clubs.filter(c=>{const L2=LGBY[c.lg],fr=L2.c!=='PL';if(c.id===C.id||c.s0>P.ovr+3+perf*.8||c.s0<P.ovr-12)return false;if(fr)return P.ovr>=66&&perf>=2.5&&ct>=8&&P.age>=18;if(Math.abs(L2.t-ct)>2)return false;return P.age<33||c.s0<=P.ovr+2;});
 cands.sort((a,b)=>b.s0-a.s0);const nO=perf>=5?2:perf>=2?1:0,top=cands.slice(0,nO),rest=shuffle(cands.slice(nO)).slice(0,(perf>=3?2:1)+(G.agent?1:0));
 const lower=G.clubs.filter(c=>c.id!==C.id&&c.s0<P.ovr-3&&c.s0>P.ovr-14&&!top.includes(c)&&!rest.includes(c));
 const pickl=lower.length?[pick(lower)]:[];const all=[...top,...rest,...pickl];const seen=new Set(),res=[];
 all.forEach(c=>{if(seen.has(c.id))return;seen.add(c.id);res.push({cid:c.id,role:roleOf(P,c),sal:salaryOf(c,P,G.agent),yrs:rint(1,4)});});
 res.sort((a,b)=>G.clubs[b.cid].s0-G.clubs[a.cid].s0);
 res.unshift({cid:C.id,role:roleOf(P,C),sal:salaryOf(C,P,G.agent),yrs:rint(1,3),stay:true});G.wantOut=false;return res;}
function autoPick(G){const bonus={gwiazda:5,podstawowy:2,rotacja:-4,rezerwa:-12};let bi=0,bv=-999;
 G.offers.forEach((o,i)=>{const c=G.clubs[o.cid];const v=c.s0+bonus[o.role]+(o.stay?1.5:0)+(LGBY[c.lg].t>=9&&G.p.age>=17?0:0);if(v>bv){bv=v;bi=i;}});return bi;}
function asstTip(G){if(G.asstUsed||!G.offers||G.offers.length<2)return null;const w={gwiazda:3,podstawowy:2,rotacja:1,rezerwa:0};let best=-1,bv=-1e9;G.offers.forEach((o,i)=>{if(o.stay)return;const c=G.clubs[o.cid],v=w[o.role]*3-Math.abs(c.s0-G.p.ovr)*.3+rand()*2;if(v>bv){bv=v;best=i;}});if(best<0)return null;G.asstUsed=true;G.offers[best].tip=true;return best;}
function applyOffer(G,i){const o=G.offers[i];G.cy=o.yrs;if(o.tip)G.tipOn=true;G.cid=o.cid;G.offers=[];G.year++;G.p.age++;G.S=null;G.sum=null;G.pend=null;G.phase='hub';}
const valOf=P=>{const a=P.age,af=a<=18?1.5:a<=21?1.35:a<=24?1.15:a<=28?1:a<=31?.7:a<=34?.4:a<=37?.15:.05;return Math.round(20000*Math.exp((P.ovr-40)/6.5)*af/1000)*1000;};
const fmtV=v=>v>=1e6?(v/1e6).toFixed(1).replace('.',',')+' mln €':v>=1e3?Math.round(v/1e3)+' tys. €':v+' €';
const careerScore=x=>Math.round((x.balls||0)*100+(x.titles||0)*12+(x.g||0)*.3+(x.a||0)*.15+(x.caps||0)*.8+Math.max(0,(x.peak||0)-60)*3+(x.pv||0)/1e6*.5);
const SHOP=[['car1','🚗','Używane auto',20000,.03,'+3% do przychodów z reklam'],['watch','⌚','Luksusowy zegarek',90000,.04,'+4% do reklam'],['car2','🏎','Sportowe auto',250000,.08,'+8% do reklam'],['flat','🏙','Apartament',400000,.08,'+8% do reklam'],['house','🏡','Dom z basenem',1500000,.12,'+12% do reklam'],['tr','🏋','Trener personalny',60000,0,'+2 punkty umiejętności co sezon'],['diet','🥗','Dietetyk sportowy',40000,0,'−25% szans na kontuzję'],['psy','🧠','Psycholog sportowy',50000,0,'+1 punkt co sezon i mniejsze ryzyko kryzysu']];
const imgMult=G=>1+SHOP.reduce((s,x)=>s+((G.items||{})[x[0]]?x[4]:0),0);
function retire(G){const P=G.p;G.phase='retired';G.career={name:P.name,pos:P.pos,age:P.age,seasons:G.hist.length,m:P.cs.m,g:P.cs.g,a:P.cs.a,peak:P.peak,balls:P.balls,titles:P.titles,caps:P.caps,money:P.money,clubs:[...new Set(G.hist.map(h=>h.club))]};}
function finishFlow(G){ // sezon -> podsumowanie -> eventy -> punkty
 const sum=finishSeason(G,G.S);G.ev=pickEvents(G,G.S);return sum;}
