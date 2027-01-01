// Składy: prawdziwi zawodnicy (Wikipedia, jesień 2026). Format 'Imię Nazwisko|poz' (G/D/M/F). Oceny w grze są orientacyjne.
const RSQ={
// Skład RKS podany przez gracza.
'RKS Autyści':'Bartosz Czaplinski|D;Maciej Weclawowicz|D;Patryk Tutko|D;Filip Illmer|D;Piotr Makaryk|D;Maciej Kościelnik|M;Jan Felsmann|M;Jakub Stanczyk|F;Szymon Ładny|F;Krzysztof Gostołek|F;Stanisław Kuszczak|F',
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
MID:{n:'Pomocnik',w:{spd:.08,sho:.12,pas:.30,dri:.20,def:.10,phy:.10,sta:.10},gs:.11,as:.364,key:['pas','dri','sta']},
DEF:{n:'Obrońca',w:{spd:.12,sho:.02,pas:.10,dri:.06,def:.35,phy:.20,sta:.15},gs:.04,as:.06,key:['def','phy','sta']},
GK:{n:'Bramkarz',w:{spd:.07,sho:.30,pas:.10,dri:.19,def:.20,phy:.08,sta:.06},gs:0,as:.012,key:['sho','def','dri']}};
const GK_SK=SK.map(([k,n])=>[k,({sho:'Refleks',dri:'Chwyt',def:'Ustawienie'})[k]||n]);
const skillsFor=pos=>pos==='GK'?GK_SK:SK;
// Skill points alone end around 90 OVR. The shift keeps the ceiling equal for every position.
const OVR_SHIFT={ATT:.2,DEF:.2,GK:1.1,MID:1.6};
const ovrOf=(sk,pos)=>{
 let s=0;for(const k in POS[pos].w)s+=POS[pos].w[k]*sk[k];
 const d=OVR_SHIFT[pos],curve=[[80,80],[87-d,87.5],[91-d,90.1],[95-d,91.4],[99.1,93]],i=curve.findIndex(([x])=>x>=s);
 if(i<1)return Math.round(s);
 const [[x0,y0],[x1,y1]]=[curve[i-1],curve[i]];
 return Math.round(y0+(s-x0)*(y1-y0)/(x1-x0));
};
const costOf=v=>v<74?1:v<87?2:v<90?3:v<93?5:v<96?7:10;
const BALLON_MIN_OVR=86;
function seasonImpact(pos,st){
 if(pos==='GK')return st.cs*1.6+(st.saves||0)*.09+st.a;
 if(pos==='DEF')return st.cs*1.95+st.a+st.g;
 if(pos==='MID')return st.a*.85+st.g;
 return st.g+st.a*.5;
}
// The season of any position expressed in goals of a striker, for everything that compares players.
const GOAL_WORTH={MID:.7,DEF:.64,GK:.52};
const goalWorth=(pos,st)=>pos==='ATT'?st.g:seasonImpact(pos,st)*GOAL_WORTH[pos];
const SEASON_AWARD={MID:.45,DEF:.47,GK:.53};
// Fans per assist and per clean sheet.
const FAN_WORK={ATT:[4,2],MID:[4,2],DEF:[5,9],GK:[4,9]};
// ===== ZŁOTA PIŁKA: kto na nią zasłużył =====
// What a normal season of a world-class player looks like: [points for numbers, spread, average mark, spread].
const BALLON_TYPE={ATT:[25.5,8,7.21,.32],MID:[25,7,7.09,.22],DEF:[24,7,6.92,.17],GK:[27,6.1,6.98,.15]};
// The player's own bonus. It keeps the chance close in all positions: three balls in about 45% of ordinary careers,
// 65% of those with a drawn start and 90% of great talents. A special start is strong already, so it gets a little less.
const BALLON_EDGE={ATT:1.1,MID:1.5,DEF:.5,GK:.3},ORIGIN_EDGE=.2;
// Voters like goals: among the rivals attackers win most often.
const RIVAL_EDGE={ATT:-.4,MID:-2,DEF:-4.8,GK:-5.1};
const BALLON_MINUTES=1800,BALLON_NOMINEES=10;
// Numbers needed to win. A season far above the usual one is always nominated, also in a weaker league or below 86.
const ballonNumbers=pos=>Math.round(BALLON_TYPE[pos][0]*.9),greatNumbers=pos=>BALLON_TYPE[pos][0]+1.5*BALLON_TYPE[pos][1];
const leagueVotes=tier=>tier>=10?0:tier>=9?1.5:tier>=8?4:4+(8-tier)*3.5;
const voteTier=L=>L.id==='sa'?7.7:L.t;
// The same rules for you, for your friends and for every rival: numbers first, then trophies and marks.
function ballonVote(pos,ovr,impact,avg,o){
 return voteRows(pos,ovr,impact,avg,o).reduce((n,[,v])=>n+v,0);
}
function voteRows(pos,ovr,impact,avg,o){
 const [mean,sd,mark,spread]=BALLON_TYPE[pos];
 return [['Na start',92],['Liczby z sezonu',2.6*clamp((impact-mean)/sd,-2.5,4.5)],['Średnia ocen',.8*clamp((avg-mark)/spread,-2,2.5)],['OVR',(ovr-90)*.3],
  [o.cl?'Liga Mistrzów':'Finał Ligi Mistrzów',o.cl?3.5:o.clF?1.2:0],['Mistrzostwo kraju',o.league?2:0],['Złoto z kadrą',o.nt?3:0],['Miejsce klubu w lidze',-(o.place>8?2:o.place>4?1:0)],['Słabsza liga',-leagueVotes(o.tier)]];
}
// Voters remember who keeps waiting for the first or the next one, and who has a whole shelf of them.
function voteMemory(G){
 const last=Math.max(0,...G.cab.filter(c=>c.t==='ZŁOTA PIŁKA').map(c=>c.y)),waiting=(G.goldTry||[]).filter(y=>y>last&&y<G.year).length;
 return [['Długo czekasz na Złotą Piłkę',Math.min(2.1,.35*waiting)],['Masz już dużo Złotych Piłek',-Math.min(2.5,.6*Math.max(0,G.p.balls-2))]];
}
// Everything that made the player's own score, so the game can show it.
function myVotes(G,S,impact,plain,won,rivals){
 const P=G.p,able=won.tier>=9&&S.st.min>=BALLON_MINUTES&&impact>=ballonNumbers(P.pos),// A rating below 90 costs the player only half as much as it costs the rivals.
  rows=[...voteRows(P.pos,P.ovr,impact,plain,won).map(([t,v])=>[t,t==='OVR'&&v<0?v/2:v]),...voteMemory(G),['Głosy dziennikarzy',BALLON_EDGE[P.pos]-(G.origin?ORIGIN_EDGE:0)+gauss(.25)]];
 const sorted=rivals.map(c=>c.score).sort((a,b)=>b-a),sum=()=>rows.reduce((n,[,v])=>n+v,0),lacks=[];
 if(P.ovr<BALLON_MIN_OVR)lacks.push(BALLON_MIN_OVR+' OVR');if(won.tier<9)lacks.push('mocniejszej ligi');if(S.st.min<BALLON_MINUTES)lacks.push(BALLON_MINUTES+' minut');if(impact<ballonNumbers(P.pos))lacks.push('lepszych liczb');
 const capped=ballonScore(sum(),P.ovr,sorted[0],able);if(capped<sum()-.02)rows.push(['Bez szans na wygraną',capped-sum()]);
 const floor=(sorted[BALLON_NOMINEES-3]??0)+.05;
 if(won.tier>=7.7&&S.st.min>=1500&&impact>=greatNumbers(P.pos)&&sum()<floor)rows.push(['Wielki sezon: pewna nominacja',floor-sum()]);
 if(able&&P.ovr>=BALLON_MIN_OVR)G.goldTry=[...new Set([...(G.goldTry||[]),S.year])].slice(-30);
 return {score:Math.round(100*sum())/100,rows:rows.filter(([,v])=>Math.abs(v)>=.05).map(([t,v])=>[t,Math.round(v*10)/10]),lacks};
}
function ballonScore(score,ovr,best,eligible){
 return Math.round(100*((ovr<BALLON_MIN_OVR||!eligible)?Math.min(best-.1,score):score))/100;
}
// The world's best and the leaders of the strongest clubs, each with a season of their own.
function ballonRivals(G,S,race){
 const people=new Map(),cup=G.euro||{},nt=G.ntw||{};
 G.stars.forEach(s=>people.set(s.name,s));
 G.clubs.filter(c=>BIG5.includes(c.lg)).sort((a,b)=>b.s0-a.s0||a.id-b.id).slice(0,14).forEach(c=>squad0(G,c).forEach(x=>{if(!x.you&&x.ovr>=80&&!people.has(x.name))people.set(x.name,{...x,club:c.name});}));
 people.delete(G.p.name);
 // Somebody is always the best in the world, also when a golden generation retires.
 const list=[...people.values()],lift=Math.max(0,91-Math.max(...list.map(x=>x.ovr)));
 return list.map(s=>{
  const c=G.clubs.find(x=>x.name===s.club),[mean,sd,mark,spread]=BALLON_TYPE[s.pos],ovr=s.ovr+lift,place=c?.newPos||9,tier=c?voteTier(LGBY[c.lg]):7;
  const o={cl:c?.id===cup.cl,clF:(cup.clF||[]).includes(c?.id),league:place===1,nt:!!s.nat&&s.nat===nt.w,place,tier};
  wr('b'+G.year+s.name);
  const form=clamp(gauss(.8)+(ovr-89)*.14+(place===1?.35:place>6?-.35:0),-2,3.2),points=Math.max(6,mean+form*sd),st={g:0,a:0,cs:0,saves:0};
  if(s.pos==='ATT'){st.a=rint(1,8);st.g=points-st.a*.5;}
  else if(s.pos==='MID'){st.g=rint(3,12);st.a=(points-st.g)/.85;}
  else if(s.pos==='DEF'){st.g=rint(0,5);st.a=rint(0,7);st.cs=(points-st.g-st.a)/1.95;}
  else{st.saves=rint(85,130);st.cs=(points-st.saves*.09)/1.6;}
  for(const k in st)st[k]=Math.max(0,Math.round(st[k]));
  const avg=Math.round((mark+form*spread*.8+gauss(.04))*100)/100,luck=gauss(.25);wb();
  // The numbers must agree with the league's own award, which was settled a moment earlier.
  const shown={...st},key={ATT:'g',MID:'a',GK:'cs'}[s.pos];
  if(race&&key&&s.pos===G.p.pos&&c?.lg===S.lg){
   const row=race.rows.find(x=>x.name===s.name);
   shown[key]=row?Math.max(st[key],row.v):Math.min(st[key],Math.round(race.rows.at(-1).v*1.4)+3);
  }
  return {name:s.name,club:s.club,pos:s.pos,...shown,n:voteNumbers(shown,avg,o),score:ballonVote(s.pos,ovr,seasonImpact(s.pos,WS?st:shown),avg,o)+luck+RIVAL_EDGE[s.pos]};
 });
}
const voteRow=c=>({name:c.name,club:c.club,you:!!c.you,fr:!!c.fr,pos:c.pos,...(c.n?{n:c.n}:{})});
// The season behind the votes, kept short: goals, assists, clean sheets, saves, average mark and the trophies as bits.
const VOTE_WINS=[['cl','Liga Mistrzów'],['league','mistrzostwo'],['nt','złoto z kadrą'],['clF','finał Ligi Mistrzów']];
const voteNumbers=(st,avg,o)=>[st.g||0,st.a||0,st.cs||0,st.saves||0,Math.round((avg||0)*100)/100,VOTE_WINS.reduce((n,[k],i)=>n+(o[k]?1<<i:0),0)];
// Numbers sent by another player are only numbers.
const cleanVote=n=>Array.isArray(n)&&n.length===6&&n.every(v=>Number.isFinite(v)&&v>=0)?n.map((v,i)=>i===4?Math.min(10,Math.round(v*100)/100):Math.min(i===5?15:999,Math.round(v))):null;
const LG=[
{id:'klb',n:'Klasa B',c:'PL',t:1,sz:14,lo:32,hi:44,m:.55},{id:'kla',n:'Klasa A',c:'PL',t:2,sz:14,lo:40,hi:50,m:.6},
{id:'okr',n:'Okręgówka',c:'PL',t:3,sz:16,lo:47,hi:56,m:.65},{id:'v',n:'V liga',c:'PL',t:3.5,sz:16,lo:50,hi:58,m:.67},{id:'iv',n:'IV liga',c:'PL',t:4,sz:16,lo:53,hi:61,m:.7},
{id:'iii',n:'III liga',c:'PL',t:5,sz:18,lo:58,hi:66,m:.75},{id:'ii',n:'II liga',c:'PL',t:6,sz:18,lo:63,hi:70,m:.8},
{id:'i',n:'I liga',c:'PL',t:7,sz:18,lo:67,hi:74,m:.9},{id:'ekl',n:'Ekstraklasa',c:'PL',t:8,sz:18,lo:69,hi:81,m:.95},
{id:'ere',n:'Eredivisie',c:'NL',t:9,sz:12,lo:70,hi:84,m:1.2},{id:'por',n:'Liga Portugal',c:'PT',t:9,sz:12,lo:70,hi:86,m:1.2},
{id:'lig1',n:'Ligue 1',c:'FR',t:10,sz:18,lo:72,hi:88,m:1.4},{id:'seria',n:'Serie A',c:'IT',t:10,sz:20,lo:74,hi:89,m:1.45},
{id:'bund',n:'Bundesliga',c:'DE',t:10,sz:18,lo:74,hi:90,m:1.5},{id:'liga',n:'La Liga',c:'ES',t:10,sz:20,lo:74,hi:91,m:1.5},
{id:'epl',n:'Premier League',c:'EN',t:10,sz:20,lo:76,hi:92,m:1.5},
{id:'u17',n:'CLJ U17',c:'PL',t:2.5,sz:16,lo:38,hi:52,m:.62},
{id:'champ',n:'EFL Championship',c:'EN',t:8,sz:24,lo:67,hi:80,m:1.05},
{id:'segunda',n:'Segunda División',c:'ES',t:8,sz:22,lo:65,hi:78,m:1},
{id:'bund2',n:'2. Bundesliga',c:'DE',t:8,sz:18,lo:66,hi:79,m:1},
{id:'serieb',n:'Serie B',c:'IT',t:8,sz:20,lo:65,hi:78,m:1},
{id:'lig2',n:'Ligue 2',c:'FR',t:8,sz:18,lo:63,hi:76,m:.95},
{id:'sa',n:'Liga saudyjska',c:'SA',t:9,sz:12,lo:64,hi:86,m:.9}];
/*WLKPX*/RPOOL.wlkp.push(...["Fundacja Antares Zalasewo", "Concordia Murowana Goślina", "Lider Swarzędz", "Polonia Poznań", "Suchary Suchy Las", "Clescevia Kleszczewo", "Warta Wartosław", "Sokół Mieścisko", "LKS Lipa", "Błękitni Owińska", "Złoci Złotkowo", "Tarnovia Tarnowo Podgórne II", "Koziołek Poznań", "Rzemieślnik Kwilcz", "Przemysław Poznań", "Otorowo", "Luboński KS Luboń", "Orkan Chorzemin", "Patria Buk", "Wielkopolska Komorniki", "Manieczki", "Helios Czempiń", "Canarinhos Skórzewo", "Orkan Konarzewo", "Dąb Kębłowo", "KS 1920 Mosina", "Lampart Poznań", "Promień Opalenica", "Orzeł Granowo", "Spójnia Strykowo", "Niepruszewo", "Sokół Rakoniewice", "Biały Orzeł Koźmin Wielkopolski", "Ruch Bojanowo", "Rydzyniak Rydzyna", "PKS Racot", "Stare Bojanowo", "Juna-Trans Stare Oborzyska", "Pogoń Śmigiel", "MTS Pawłowice", "Piast Nowy Belęcin", "Cielcza", "Błękitni Kąkolewo", "Wisła Borek Wielkopolski", "Helios Bucz", "Brenewia Wijewo", "GKS Jaraczewo", "Zawisza Dolsk", "Płomień Opatów", "Victoria Ostrzeszów", "Stal Pleszew", "Odolanovia Odolanów", "Ogniwo Łąkociny", "Las Kuczków", "KP Słupia", "Czarni Dobrzyca", "Doruchów", "OKS 1926 Ostrów Wielkopolski", "Rogaszyce", "Ostrovia 1909 Ostrów Wielkopolski II", "Piast Czekanów", "Pelikan Grabów", "Masovia Kraszewice", "Huragan Szczury", "CKS Zbiersk", "Tur 1921 Turek", "KS Opatówek", "Górnik Konin II", "Czarni Ostrowite", "Teleszyna Przykona", "Orzeł Grzegorzew", "Błękitni Psary Polskie", "GKS Sompolno", "Zjednoczeni Rychwał", "Orły Zagórów", "Zieloni Koźminek", "Błękitni Mąkolno", "Strażak Licheń Stary", "Korona-Pogoń Stawiszyn", "UKS Śrem", "Wiara Lecha Poznań", "Polonia Środa Wielkopolska II", "Stella Luboń", "Orkan Jarosławiec", "Wilki Wilczyn", "Unia Swarzędz II", "Warta Poznań II", "Kłos Zaniemyśl", "Olimpia Koło", "SKP Słupca", "1922 Lechia Kostrzyn", "Tulisia Tuliszków", "Poznańska 13 Poznań", "Polanin Strzałkowo", "Polonus Kazimierz Biskupi", "Jarota Jarocin", "Orzeł Kawęczyn", "Centra 1946 Ostrów Wielkopolski", "Korona Piaski", "Jankowy 1968", "Krobianka Krobia", "Rawia Rawicz", "Polonia 1912 Leszno II", "KKS 1925 Kalisz II", "Zawisza Łęka Opatowska", "Sokół Bralin", "Polonia 1908 Marcinki Kępno", "Tęcza-Osa Osieczna", "Orla Jutrosin", "Dąbroczanka Pępowo", "Korona Wilkowice"]);/*WLKPX*/
const REALR={"opol": {"iv": ["Odra II Opole", "LZS Starowice Dolne", "LZS Starościn", "Ruch Zdzieszowice", "Start Namysłów", "Adamietz Kadłub", "LZS Domaszkowice", "Małapanew Ozimek", "Stal Zawadzkie", "Po-Ra-Wie Większyce", "MKS Gogolin", "Victoria Żyrowa", "Fortuna Głogówek", "Śląsk Łubniany"], "kla": ["Unia Kolonowskie", "Start II Namysłów", "Sokoły Bierdzany", "OKS II Olesno", "Budowlani Strojec", "Naprzód Jemielnica", "Krasiejów II", "Starościn-Miejsce II", "Polanowice", "Chocianowice", "Piast Gorzów Śląski", "Uszyce", "Start Dobrodzień", "Polonia Ligota Wołczyńska"], "xtra": ["Żytniów", "Iprime Bogacica", "Orzeł Olszanka", "Atom Grądy-Malerzowice Małe", "Kastor Jasienica Górna", "Bodzanów-Nowy Świętów", "Skarbimierz", "Sudety Burgrabice", "Ogrodnik Chróścina Nyska", "Metalowiec Łambinowice", "Rusocin", "Karnków", "Sokół Małujowice", "MKS Tułowice", "Ścinawa Nyska-Korfantów", "Biała Nyska", "Polski Świętów", "Buków", "Protec Victoria Chróścice", "Orzeł II Źlinice", "Sparta Dębie", "Piast Opole", "Silesius Kotórz Mały", "Rudatom Kępa", "Olimpia Lewin Brzeski", "Unia Raszowa-Daniec", "Chronstau-Chrząstowice", "Piomar Tarnów Opolski-Przywory", "Skorogoszcz", "Dąbrowa", "Victoria Kościerzyce", "Gazownik Wawelno", "Rybna", "Brynica", "Odrzanka Dziergowice", "MKS II Gogolin", "Orzeł II Branice-Wysoka", "Walce", "Żywocice", "Cukrownik Baborów", "Naprzód Ujazd-Niezdrowice", "Włókniarz Kietrz", "Victoria 1900 Łany", "Lisięcice", "Górnik Januszkowice", "Rzepce", "Plon Błotnica Strzelecka", "Victoria Cisek", "Śląsk Reńska Wieś", "Błękitni Jaryszów", "Triobud Grodków", "Orzeł Branice", "Pogoń Prudnik", "Polonia Głubczyce", "Czarni Otmuchów", "Orzeł Reńska Wieś", "Union Ujazd", "Twardawa", "Chemik Kędzierzyn-Koźle", "Racławiczki", "Starowice Dolne II", "Unia Krapkowice", "Polonia Prószków-Przysiecz", "Głuchołazy", "Raszowa", "Cisowa Kędzierzyn-Koźle", "AP Biała", "Polonia Biała", "Lubrza", "Pogoń II Prudnik", "Gryżów", "Sudety Moszczanka", "Ligota Bialska Radostynia", "Dytmarów", "Łąka Prudnicka", "Włodary-Węża", "Rudziczka", "Kolnowice", "Victoria II Żyrowa", "Gierałtowice", "Inter Mechnica", "Polonia Gościęcin", "Straduna", "Lechia Sławięcice", "Zawisza Stara Kuźnia", "Stary Ujazd", "Sokół Leśnica", "Odra Kędzierzyn-Koźle", "Łężce", "Ruch Steblów", "Sokół Boguchwałów", "Polonia Ściborzyce Wielkie", "Partyzant Kazimierz", "Orzeł Dzierżysław", "Pogoń Wojnowice", "Start Bogdanowice", "Rolnik Lewice", "Stal Grobniki", "Pogranicze Mokre", "Żądło Sucha Psina", "Fortuna Chomiąża", "Racławia Racławice Śląskie", "Lasowice Wielkie", "Stare Budkowice", "Gronowice", "Hetman Byczyna", "Kujakowice", "Sahara Wojciechów", "Kuniów II", "Borkowice", "Stobrawa Wachowice", "Polonia Smardy", "Jakub Prośliсe", "Ligota Górna", "Góral Sidzina", "Plon Skoroszyce", "GAS Grodków", "Ogrodnik II Chróścina Nyska", "Meteor Jasienica Dolna", "Niwnica-Konradowa", "Metalowiec II Łambinowice", "Rolnik Lasocice", "Przechód", "Krasna Góra", "Orzeł II Reńska Wieś", "Jakub Proślice"], "okr": ["Krasiejów", "Źródło Krośnica", "Orzeł Źlinice", "Tor Dobrzeń Wielki", "Stal II Brzeg", "Oras Olesno", "Skalnik Gracze", "Ligota Turawska", "Mechnice", "Żubry Smarchowice Śląskie", "Chrząszcz Chrząszczyce", "Start Jełowa", "Kuniów", "Motor Praszka", "Swornica Czarnowąsy", "Piast Strzelce Opolskie"], "klb": ["MKS Wołczyn", "Łączany", "Lew Szymonków", "Polonia Domaszowice", "Widawa Wilków", "Smarchowice Wielkie", "Widawka Lubska", "Piast Namysłów", "Burza Gręboszów", "Komorzno", "Rolnik Wierzbica Górna", "Grom Zawiść"]}, "podk": {"iv": ["Igloopol Dębica", "Błękitni Ropczyce", "Ekoball Stal Sanok", "Wiązownica", "Górnik Strachocina", "Stal II Rzeszów", "Izolator Boguchwała", "Sokół Nisko", "Sokół Sieniawa", "Legion Pilzno", "Czarni 1910 Jasło", "Pogoń-Sokół II Lubaczów", "Stal Łańcut", "Polonia Przemyśl", "Wisłok Wiśniowa", "Strug Tyczyn", "Pogoń Leżajsk", "Radomyślanka Radomyśl Wielki"], "kla": ["Grabowianka Grabówka", "San-Bud Długie", "Górnik Grabownica Starzeńska", "Cosmos Nowotaniec", "Płowce", "Lotniarz Bezmiechowa", "Pisarowce", "Victoria Pakoszówka", "Sanovia Lesko", "Szarotka Nowosielce", "Izdebki", "Gimbal Tarnawa", "Szarotka Uherce", "Orion Pielnia"], "xtra": ["Remix Niebieszczany", "Karpaty Krosno II", "Karpaty Klimkówka", "Górki", "Wzdów", "Burza Rogi", "Haczów", "Tęcza Zręcin", "Kotwica Korczyna", "Płomień Zmiennica", "Lubatówka", "Lubatowa", "Iskra Przysietnica", "Głowienka", "Sokół Domaradz", "Beskid Posada Górna", "Crasnovia Krasne", "Dynovia Dynów", "Iskra Jawornik Polski", "Astra Medynia Głogowska", "Sawa Sonina", "Stal II Łańcut", "Dąbrówki", "Stobierna Krzywe", "Jawor Krzemienica", "Markovia Markowa", "Grodziszczanka Grodzisko Dolne", "Plantator Nienadówka", "Polonia Hyżne", "Grom Handzlówka", "Pawłokoma", "Team Przecław", "DAP Dębica", "Paszczyniak Paszczyna", "Nagoszyn", "Victoria Ocieka", "Progres Kawęczyn Sędziszowski", "Kaskada Ostrów-Kamionka", "Legion II Pilzno", "Żyraków", "Łopuchowa Łączki Kucharskie", "Pogórze Wielopole Skrzyńskie", "Borowiec Straszęcin", "Czarnovia Czarna", "Korona Góra Ropczycka", "Szówsko", "Skołoszów", "Piast Tuczempy II", "MKS Radymno", "Dąb Dobkowice", "Manasterz", "Hetman Laszki", "Santos Piwoda", "Pogórze Rokietnica", "Fredro Surochów", "Wiszna Nienowice", "Korona Tuchla", "Łęg Łowce", "Łęk Ostrów", "Wisełka Siennów", "Cresovia Krzeczowice", "Błyskawica Rozbórz", "San Gorzyce", "Błyskawica Rożniatów", "Huragan Gniewczyna", "Orzeł Przeworsk II", "Nafta Gaz Jodłówka", "Błękitni Grzęska", "Majdan Sieniawski", "Start Mirocin", "Zarzecze", "Strumyk Hawłowice", "Alabaster Łopuszka Wielka", "Sparta Osobnica", "Skołyszyn", "Orzeł Lubla", "Łęki Dukielskie", "Zarzecze-Dębowiec", "Świerzowa", "Sobniów Jasło", "Czarni 1910 II Jasło", "Czardasz Osiek Jasielski", "Guzikówka Krosno", "Polonia Kopytowa", "Wisłoka Nowy Żmigród", "Orzeł Bieździedza", "Czeluśnica", "Zimowit Rzeszów", "Novi Nosówka", "Aramix Niebylec", "Victoria Budy Głogowskie", "Czarni Czudec", "Grunwald Budziwój", "Trzebownisko", "Junak Rzeszów", "Płomyk Lutoryż", "Orzeł Wysoka Głogowska", "Korona Rzeszów", "Resovia II Rzeszów", "Trzcianka Trzciana", "Diament Pstrągowa", "Czarni Trześń", "Dromader Chrząstów", "Błękitni Siedlanka", "Kolorado Wola Chorzelowska", "Strażak Grochowe", "Aserto Trześń", "Radomyślanka II Radomyśl Wielki", "Babicha", "Artbud Werynianka Werynia", "Start Wola Mielecka", "Potok Dobrynin", "Złotniczanka Złotniki", "Tempo Cmolas", "Dębiaki", "OKS Wielowieś", "Żabno", "Jeziorak Chwałowice", "Płomień Trześń", "KP Zarzecze", "San Stalowa Wola", "Żupawa", "Bukowa Jastkowice", "San Kłyżów", "Junior Zakrzów", "Koniczynka Ocice", "Tarnowska Wola", "Wisan Skopanie", "Jadachy", "Pogoń Leżajsk II", "Jodła Przychojec", "Retman Ulanów", "Czarni Sójkowa", "Brzyska Wola", "Sokół Hucisko", "Azalia Wola Zarczycka", "Milenium Bieliny", "Rotunda Krzeszów", "Victoria Giedlarowa", "Groble", "Podwolina", "Grabniak Hucisko", "Górnovia Górno", "Tęcza Kosienice", "Viking Orły", "Biało-Czerwoni Kaszyce", "Fenix Leszno", "Korona Olszany", "Granica Stubno", "Nakło-Starzawa", "Ujkowice", "Czarni Bolestraszyce", "Grom Wyszatyce", "Bizon Medyka", "Pogórze Dubiecko", "Żurawianka Żurawica", "Gwiazda Wielkie Oczy", "Miękisz Nowy", "Huragan Basznia Dolna", "Ursus Dachnów", "Zryw Młodów", "Graniczni Krowica", "Czarni Oleszyce", "Zalew Stary Lubliniec", "Piast Antoniki", "Roztocze Narol", "Rolnik Wólka Krowicka", "Juwenia Cieszanów", "Victoria Stary Dzików", "Czuwaj-Wiaro Przemyśl", "Orzeł Przeworsk", "Arłamów", "Gorliczanka Gorliczyna", "MKS Kańczuga", "Zdrój Horyniec-Zdrój", "Start Lisie Jamy", "Płomień Morawsko", "Wólczanka Wólka Pełkińska", "Wiraż Chłopice", "Piast Tuczempy", "Promyk Urzejowice", "Czarni Pawłosiów", "Sanoczanka Święte", "Start Pruchnik", "Orzeł Torki", "Wiki Sanok", "Nienaszów Tempo", "Zarszyn", "Przełęcz Dukla", "Partyzan Targowiska", "Stal II Sanok", "Nafta-Splast Jedlicze", "Odrzykoń Zamczysko", "Przełom Besko", "Bieszczady Ustrzyki Dolne", "Ostoja Kołaczyce", "Mrukowa Zamczysko", "Rymanów", "Strzelec Frysztak", "Iwonka Iwonicz", "Brzozovia Brzozów", "Trzebownisko-Stobierna", "Włókniarz Rakszawa", "Orzeł Wólka Niedźwiedzka", "Rzemieślnik Strażów", "Iskra Zgłobień", "Zaczernie", "Jasionka", "Błękit Żołynia", "Głogovia Głogów Małopolski", "Jedność Niechobrz", "Herkules Trzebuska", "Przybyszówka", "Błażowianka Błażowa", "Styrobud Trzeboś", "Sokół Sokołów Małopolski", "Strumyk Malawa", "Sokół Kamień", "Stal Nowa Dęba", "ŁKS Łowisko", "Stal Stalowa Wola II", "Olimpia Pysznica", "Unia Nowa Sarzyna", "Słowianin Grębów", "Zdziary", "Podlesianka Kamień", "Siarka Tarnobrzeg II", "Sparta Jeżowe", "Tanew Wólka Tanewska", "Stal Gorzyce", "GAS Łęg Stany", "Czarni Lipa", "Truck Kotowa Wola", "Arłamów II", "Wiar Huwniki", "Olszynka", "San Hureczko", "Niziny", "Unia Fredropol", "Wiar Sierakośce", "Czuwaj-Wiaro Przemyśl II", "Korona Trójczyce", "Walawianka Walawa", "Batycze", "Artmax Pikulice", "Cresovia Kalników", "Rada Orzechowce", "Zorza Jagiełła", "Wisłoczanka Tryńcza", "Piast Nowosielce", "Błękitni Wierzbna", "Wisłok Świętoniowa", "Żuraw Żurawiczki", "Kisielów", "Iskra Cieszacin Wielki", "Gacovia Gać", "Pełnatycze", "Huragan Rozbórz Długi", "Błękitni Maćkówka", "Unum Babice", "Wojak Kramarzówka", "Strachocina II", "Bażanówka Orzeł", "Bukowsko", "Hłudno", "Niebocko Victoria", "Golcowa", "Wesoła", "Markowce", "Zarszyn II", "Odrzechowa", "Jaćmierz", "Tytan Konieczkowa", "Dydnia Zryw", "Orły Jabłonka", "Zagórz Osława", "Poraż Juventus", "Jankowce", "Srogów Pogórze", "Myczkowce Zalew", "Baligród", "Transprzęt Czerteż", "Czaszyn", "Łukowe Gabry", "San Mrzygłód", "Polańczyk Nelson", "Lutowiska", "Lechia II Sędziszów Małopolski", "Plon Klęczany", "Bystrzyca", "Brzeźnica", "Strażak Lubzina", "Piast Wolica Piaskowa", "Borkovia Borek Wielki", "Sokół Krzywa", "Mała", "Olimpia Nockowa", "Zasów-Mokre", "TS Jodłowa", "Baszta Zawada", "Stasiówka", "Pustków II", "Dąb Żdżary", "Kamieniarz II Golemki", "Wiewiórka", "Łęki Górne", "Dragon Korzeniów", "Błękitni Futory", "Unia Łukawiec", "Korzenica", "Tanew Wola Wielka", "Roztocze Ruda Różaniecka", "Walter Opaka", "Mołodycz", "Leśnik Płazów", "Błękitni Zalesie"], "okr": ["Stal II Mielec", "Lechia Sędziszów Małopolski", "Kolbuszowianka Kolbuszowa", "Głowaczowa", "Victoria Czermin", "Chemik Pustków Osiedle", "Atut Podborze", "Stara Jastrząbka-Róża", "Igloopol II Dębica", "Piast Wadowice Górne", "Brzostowianka Brzostek", "Kamieniarz Golemki", "Inter Gnojnica", "Pustków", "Smoczanka Mielec", "Florian Ostrowy Tuszowskie"], "klb": ["Victoria Kidałowice-Widna Góra", "Węgierka", "Babiś-Syrenka Roźwienica", "Strażak Sośnica", "Wesoła Zadąbrowie", "Pro-100 Wietlin", "Jankowice", "Szkło Młyny", "Duńkowice", "Munina", "Przedmieście Jarosław", "Łazowianka Łazy", "Olimpia Boratyn", "Sanovia Michałówka"]}, "podl": {"iv": ["Wasilków", "Warmia Grajewo", "ŁKS II Łomża", "Czarni Czarna Białostocka", "Tur Bielsk Podlaski", "Ruch Wysokie Mazowieckie", "Michałowo", "Promień Mońki", "Wissa Szczuczyn", "Hetman Skłodowscy Tykocin", "Pionier Brańsk", "Krynki", "Supraślanka Supraśl", "Pomorzanka Sejny", "Krypnianka Krypno", "Śniadowo"], "kla": ["Grabówka", "Konar-Kora Korycin", "Korona Dobrzyniewo Duże", "Dąb Dąbrowa Białostocka", "Magnat Juchnowiec Kościelny", "Hetman Białystok", "Piast Białystok", "Pasja Kleosin", "Hattrick Białystok", "Jastrząb Knyszyn", "Turośnianka Turośń Kościelna", "Jasion Jasionówka", "Leśna Białystok", "Włókniarz Białystok"], "xtra": ["Rutki", "Stawiski", "Miastkowo", "Warmia II Grajewo", "Biebrza Goniądz", "Wissa II Szczuczyn", "Polonia Raczki", "Znicz Radziłów", "Wataha Kolno", "Klonowa Suwałki", "Lider Łomża", "Skra Wizna", "Grab Janówka", "Bocian Boćki", "MKS Mielnik", "Unia Ciechanowiec", "Olimpia II Zambrów", "Cresovia II Siemiatycze", "Iskra Narew", "Tur II Bielsk Podlaski", "Żubr Drohiczyn", "Kolejarz Czeremcha", "Iskra Wyszki", "Narewka", "Husar Nurzec-Stacja"], "okr": ["Wasilków II", "Jagiellonia III Białystok", "MOSP Białystok", "Orzeł Kolno", "Unia Ciechanowiec", "Orlęta Czyżew", "Wigry II Suwałki", "Pogoń Łapy", "Rudnia Zabłudów", "Cresovia Siemiatycze", "Sparta Augustów", "Sokół Sokółka", "Narew Choroszcz", "Puszcza Hajnówka", "Sparta Szepietowo", "GKS Gródek"]}, "pom": {"iv": ["Czarni Pruszcz Gdański", "Cartusia Kartuzy", "Arka II Gdynia", "Gryf Wejherowo", "Pogoń Lębork", "Gryf Słupsk", "Stoczniowiec Gdańsk", "KP Starogard Gdański", "Jaguar Gdańsk", "Sokół Bożepole Wielkie", "Stolem Gniewino", "Wierzyca Pelplin", "Radunia Stężyca", "Chojniczanka II Chojnice", "Anioły Garczegorze", "Powiśle Dzierzgoń", "Sparta Sycewice", "Dolina Speranda Niepoględzie"], "kla": ["Dragon Bojano", "Sopocka AP", "Pomorzanin Gdynia", "Sztorm Kosakowo", "Stolem II Gniewino", "AP KP Gdynia", "Orlęta II Reda", "Orkan Rumia", "Gryf II Wejherowo", "Bałtyk II Gdynia", "AP Cassubian", "Start Mrzezino", "Ogniwo Sopot", "Barca Bolszewo"], "xtra": ["Orlik Przodkowo", "Czarni II Pruszcz Gdański", "Korona Cedry Małe", "Cartusia II Kartuzy", "GLKS Różyny", "Stoczniowiec II Gdańsk", "Jaguar III Gdańsk", "Sporting Leźno", "GKS Sierakowice", "Portowiec Gdańsk", "Czarni Przemysław", "GTS Rotmanka", "Gryf Goręczyno", "Mściszewice", "Słupia Sulęczyno", "Tęcza Brusy", "Borowiak Czersk", "Wicher Lichnowy", "Wietcisa II Skarszewy", "Gwiazda Karsin", "Sokół Lubichowo", "Jantar Pawłowo", "Radunia II Stężyca", "FilSport Przywidz", "Wda Lipusz", "MKP Szlachta", "Sokół Zblewo", "Czarni Piece", "Olimpia Sztum", "Orzeł Subkowy", "GKS Bobowo", "Ruch Gościszewo", "Powiśle Pawlice-Rakowiec", "Wisła Korzeniewo", "Świt Radostowo", "Rodło Trzciano", "Amatorka Mikołajki Pomorskie", "Jurand Lasowice Wielkie", "Błyskawica Postolin", "Spójnia Sadlinki", "Pogoń Gardeja", "Delta Miłoradz", "Jantaria Pobłocie", "Błękitni Główczyce", "Barton Barcino", "KS Damnica", "Czarna Dąbrówka", "Wembley Mosty", "Wybrzeże Objazda", "Echo Biesowice", "Łebunia", "KS Zaleskie", "Unison Machowino", "Diament Trzebielino", "Polonez Bobrowniki", "MKS Debrzno", "Urania Udorpie", "Czarni Czarne", "Chojniczanka III Chojnice", "Bytovia II Bytów", "Kolejarz II Chojnice", "Brda Przechlewo", "Lipniczanka Lipnica", "KS Bytów", "Orkan Gostkowo", "Sparta Konarzyny", "Kaszubia II Studzienice", "Grom Nakla", "Pomezania Malbork", "Kaszubia Kościerzyna", "Żuławy Nowy Dwór Gdański", "Gryf Tczew", "Pogoń Prabuty", "Styna Godziszewo", "Wietcisa Skarszewy", "Mady Ostaszewo", "Rodło Kwidzyn", "Supra Kwidzyn", "Centrum Pelplin", "Skorzewo", "Relax Ryjewo", "Victoria Kaliska", "Kolejarz Chojnice", "Błękitni Stare Pole", "Bytovia Bytów", "Sokół Wyczechy", "Piast Człuchów", "Stal Jezierzyce", "Gryf II Słupsk", "Lew Vestra Lębork", "Skotawia Dębnica Kaszubska", "Jantar Ustka", "Start Miastko", "Włynkówko", "Słupia Kobylnica", "Myśliwiec Tuchomie", "Kaszubia Studzienice", "Granit Kończewo", "Pomorze Potęgowo", "Start Łeba", "Feniks Mechowo", "MKS II Władysławowo", "Zatoka 95 Puck", "Norda Karwia", "Latarnik II Choczewo", "Stolem III Gniewino", "Arka Prusewo", "Ajax Leśniewo", "Kaszubia Starzyno", "Puma Darzlubie", "Solar Władysławowo", "Domatowo", "Huragan Smolno", "Chełmianka Gdańsk", "AP II Kowale", "Olimpia Osowa", "Gedania III Gdańsk", "Sulmin", "Morena Gdańsk", "Zatoka Gdańsk", "TLG II", "GKS Żukowo", "Orlik II Przodkowo", "Jaguar IV Gdańsk", "Klukowo 82 Gdańsk", "FPT Banino", "Bytonia", "Unia Presto Stal Klawkowo", "Wda Czarna Woda", "Zieloni Łąg", "Brda Rytel", "Nowi Nowa Cerkiew", "Orkan Huta", "Orzeł Osowo", "Brda Wielkie Chełmy", "Tęcza II Brusy", "Perła Czyczkowy", "Grom Leśno", "Borowiak II Czersk", "Merchel Kolbudy", "GTS Mokry Dwór", "Potok Pszczółki", "Styna II Godziszewo", "Osiczanka II Osice", "Wisła Długie Pole", "Grabiny Zameczek", "GTS Juszkowo", "Sokół Ełganowo", "GTS Pruszcz Gdański", "Przejazdowo", "Motława Suchy Dąb", "AP Koleczkowo", "Zenit Łęczyce", "Wikęd III Luzino", "Iskra Szemud", "Kębłowo", "Dragon II Bojano", "Jordania Sopot", "Wieniec Gowino", "Sokół II Bożepole Wielkie", "Orły Osowa"], "okr": ["TLG", "Bałtyk Gdynia", "Salos Rumia", "GKS Kolbudy", "Wikęd II Luzino", "Chwaszczyno", "Latarnik Choczewo", "AP Kowale", "MKS Władysławowo", "Orzeł Trąbki Wielkie", "Orlęta Reda", "Jaguar II Gdańsk", "Gedania II Gdańsk", "Orzeł Straszyn", "Amator Kiełpino", "Osiczanka Osice"], "klb": ["LKP Nowa Karczma", "Huragan Nowe Polaszki", "Grom Kleszczewo", "Kaliszanka Dziemiany", "Orzeł Gołubie", "FC Gowidlino", "Wierzyca Stara Kiszewa", "Amator II Kiełpino", "Santana Wielki Klincz", "Ceramik Łubiana", "Remus Mirachowo", "Słupia II Sulęczyno", "GKS II Żukowo", "Więckowy"]}, "wm": {"iv": ["Stomil Olsztyn", "Concordia Elbląg", "Granica Kętrzyn", "Tęcza Biskupiec", "Wikielec", "Sokół Ostróda", "Pisa Barczewo", "Dobre Miasto", "Rominta Gołdap", "Start Nidzica", "Mazur Ełk", "Znicz Biała Piska", "Naki Olsztyn", "Mamry Giżycko", "Zatoka Braniewo", "Polonia Pasłęk"], "kla": ["Łyna Sępopol", "Pomarańcze Korsze", "MKS Korsze", "Reduta Bisztynek", "Żagiel Piecki", "Tempo Ramsowo Wipsowo", "Cresovia Górowo Iławeckie", "Pojezierze Prostki", "Pogoń Ryn", "Granica II Kętrzyn", "Rona 03 Ełk", "Wilczek Wilkowo", "Wojciechy", "Salęt Boże"], "xtra": ["OHI Frednowy", "Zamek Kurzętnik", "Rozwój Iława", "Polonia Iłowo", "Olimpia Kisielice", "Wel Lidzbark Welski", "Torpeda Rożental", "Mroczno", "Jordan Kazanice", "Iskra Narzym", "Czarni Rudzienice", "Drewneks Sampława", "Orzeł Ulnowo", "Zamek Szymbark", "Sokół II Ostróda", "Polonia II Pasłęk", "Pomowiec Gronowo Elbląskie", "Syrena Spomlek Młynary", "Ewingi Zalewo", "Agat Jegłownik", "Polonia Markusy", "Grunwald", "Szeląg Kormoran Zwierzewo", "GKS Małdyty", "Iskra Smykówko", "Tęcza Miłomłyn", "Góra Idzbark", "Łęgajny", "Fortuna Gągławki", "Perkun Orżyny", "Warmia Wrzesina", "Omulew Wielbark", "GKS Szczytno", "Pisa II Barczewo", "Start II Nidzica", "Brama Olsztyn", "FC Dajtki Olsztyn", "Vel Dąbrówno", "Różnowo", "Błękitni Stary Olsztyn", "Constract Lubawa", "Błękitni Orneta", "Ossa Biskupiec", "MKS Działdowo", "Olimpia II Elbląg", "Huragan Morąg", "Dąb Kadyny", "Jeziorak Iława", "Płomień Turznica", "Motor Lubawa", "Wałsza Pieniężno", "Delfin Rybno", "Tyrowo", "Radomniak Radomno", "MKS Miłakowo", "Drwęca Nowe Miasto Lubawskie", "Gietrzwałd-Unieszewo", "Agricola Mierki", "Burza Słupy", "Jonkowo", "GKS II Szczytno", "Wałpusza 07 Jesionowiec", "Leśnik Nowe Ramuki", "Błękitni II Pasym", "Orzyc Janowo", "Perkun II Orżyny", "Różnowo II", "Olimpia II Olsztynek", "Mazur II Ełk", "Kowalak Kowale Oleckie", "Znicz II Biała Piska", "Ruciane-Nida", "Olimpia Miłki", "Jurand Barciany", "Start Kruklanki", "Mrągowia II Mrągowo", "Vęgoria II Węgorzewo", "Pogoń II Ryn", "Start Kozłowo", "Unia Susz", "Osa Ząbrowo", "Młode Lwy Mszanowo", "Wicher Gwiździny", "Avista Łążyn", "Drwęca II Nowe Miasto Lubawskie", "Żak Jamielnik", "Colet II Kozłowo", "Wel Bratian", "Mewa Smykowo", "Grunwald II", "Polonia II Lidzbark Warmiński", "Granica Bezledy", "Tęcza II Biskupiec", "Orlęta II Reszel", "Błękitni II Orneta", "Victoria II Bartoszyce", "Szansa Reszel", "Jeziorany", "Szerszeń Parleza Wielka", "Łyna II Sępopol", "Warmianka Bęsia"], "okr": ["Mrągowia Mrągowo", "Gwardia Szczytno", "Orlęta Reszel", "Mazur Pisz", "Olimpia Olsztynek", "Orzeł Janowiec Kościelny", "GKS Stawiguda", "Czarni Olecko", "Stomil II Olsztyn", "Orzeł Czerwonka", "Victoria Bartoszyce", "Błękitni Pasym", "Vęgoria Węgorzewo", "Mazur Wydminy", "Śniardwy Orzysz", "Colet Kozłowo"], "klb": ["Jastrząb Ględy", "Zalew Frombork", "Junior Świątki", "Zagłada Lisów", "Pogrom Aniołowo", "Granica Zagaje", "Warmiak Łukta", "Piast Wilczęta", "Żabianka Żabi Róg", "Sparta Kwietniewo", "Polonia II Markusy", "Kormoranek Bynowo"]}, "zp": {"iv": ["Pogoń II Szczecin", "Kotwica Kołobrzeg", "Sparta Gryfice", "Biali Sądów", "Wybrzeże Rewalskie Rewal", "Dąb Dębno", "Gwardia Koszalin", "Arkonia Szczecin", "Świt II Szczecin", "Astra Ustronie Morskie", "Chemik Police", "Iskierka Szczecin", "Ina Elektrobim Ińsko", "Pogoń Barlinek", "Orzeł Wałcz", "GKS Manowo"], "kla": ["Myśla Dargomyśl", "Czcibor Cedynia", "Zieloni Zielin", "Pomorzanin Cychry", "Orzeł Trzcińsko-Zdrój", "Dąb II Dębno", "Klon Krzymów", "Luks Krzywin", "Kłos Kamienny Jaz", "Mieszko Mieszkowice", "Sekwoja Brwice", "GKS Golenice", "Witniczanka Witnica", "Sokół Różańsko"], "xtra": ["Polonia Giżyn", "Orzeł Bierzwnik", "Korona Raduń", "Stal Lipiany", "Sęp Brzesko", "Iskra Pomień", "Pogoń II Barlinek", "Gavia Choszczno", "Koral Mostkowo", "Ina Nadarzyn", "Ina Stradzewo", "Drawa Drawno", "Unia II Dolice", "Iskra Lutówko", "Saturn Mielno", "Radew Białogórzyno", "Passat Bukowo Morskie", "Victoria II Skibno", "KS Sieciemin", "Hubertus Biały Bór", "Wrzos Wrześnica", "Wybrzeże Biesiekierz", "Arkadia Malechowo", "Strong Zielenica", "Fala Gąski", "Iskra Kłanino", "Drzewiarz Krosino", "Hajka Zegrze Pomorskie", "Vineta Wolin", "Pomorzanin Przybiernów", "Chrobry Drzonowo", "Orzeł Mrzeżyno", "Orzeł Łożnica", "Ina II Goleniów", "Błękitni Trzygłów", "Bałtyk Gostyń", "Wicher Brojce", "Sparta II Gryfice", "Hanza Goleniów", "Sowianka Sowno", "Pionier Żarnowo", "Czarni Szczecin", "Grot Gardno", "Salos Szczecin", "Vielgovia Szczecin", "Odrzanka Radziszewo", "Łabędź Widuchowa", "KS Dobra", "Chemik II Police", "Energetyk II Gryfino", "Czarni Lubanowo", "Ogniwo Babinek", "Kick Off Szczecin", "Rurzyca Nawodna", "Orzeł Pęzino", "Dąb Dębice", "Orzeł Małkocin", "Gryf Maszewo", "Znicz Niedźwiedź", "Orkan Suchań", "Orzeł Grzędzice", "Leśnik Kliniska Wielkie", "Dęby Rogowo", "Piast Kolin", "Gryf Stargard", "Czarni Marianowo", "Radowia Radowo Małe", "Jantar Siemyśl", "Drawa Drawsko Pomorskie", "Sparta Węgorzyno", "Sarmata Dobra", "AP Kotwica II Kołobrzeg", "Spójnia Świdwin", "Redłovia Redło", "Błękitni Ostrowice", "Wicher Rąbino", "Płomień Myślino", "Wrzos Wrzosowo", "Orzeł II Wałcz", "Lech Czaplinek", "Orzeł Łubowo", "Jedność Tuczno", "Drzewiarz Świerczyna", "Sad Chwiram", "Wspólni Różewo", "Mechanik Turowo", "Santos Kłębowiec", "Wiarus Żółtnica", "Grom Szwecja", "Wrzos Borne Sulinowo", "Rybak Trzebież", "Stal Szczecin", "Energetyk Gryfino", "Osadnik Myślibórz", "GKS Kołbacz", "Wołczkowo-Bezrzecze", "Jeziorak Szczecin", "Odra Chojna", "Mierzynianka Mierzyn", "Morzycko Moryń", "Hutnik Szczecin", "Iskra Banie", "AP Żaki Szczecin", "FASE Szczecin", "Okręt Szczecin", "GKS Kołbaskowo-Przecław", "Gryf Polanów", "Darłovia Darłowo", "Sokół Karlino", "Wieża Postomino", "Victoria Sianów", "Zefir Wyszewo", "Iskra Białogard", "Gwardia II Koszalin", "Pogoń Połczyn-Zdrój", "Zawisza Grzmiąca", "Głaz Tychowo", "Mechanik Bobolice", "Sława Sławno", "Vimobilia Będzino", "Pogoń Wierzchowo", "Kowalewice", "Unia Dolice", "Zorza Dobrzany", "Kluczevia II Stargard", "Błękitni II Stargard", "Sokół Pyrzyce", "Calisia Kalisz Pomorski", "Klon Krzęcin", "Kłos Pełczyce", "Rolpol Chlebowo", "Mechanik Warnice", "Błękitni Pomierzyn", "Olimp Złocieniec", "Ina Recz", "Dąbrovia Stara Dąbrowa", "Piast Karsko", "Piast Chociwel", "Kłos II Pełczyce", "Grom Płonno", "Błyskawica Kluki", "Gwiazda Żalęcino", "Sokół Granowo", "Orzeł Żeńsko", "Świt Barnimie", "Wicher Przelewice", "Pomorzanka Jarosławsko", "Skrzydlaci Będargowo", "Strzała Płotno", "Pomorzanin Zamęcin", "Iskierka II Szczecin", "Kasta Szczecin", "GKS Kołbacz II", "Błękit Pniewo", "Sokół II Pyrzyce", "Unia Swochowo", "Wicher Steklno", "Czarni Czarnówko", "Jeziorak II Szczecin", "Czarni II Lubanowo", "Ogniwo II Babinek", "Świt III Szczecin", "Wołczkowo-Bezrzecze II", "Chemik III Police", "Okręt II Szczecin", "Getbol Podjuchy", "Orzeł Dobra", "Odra Szczecin", "Sztorm Szczecin", "GKS Kołbaskowo-Przecław II", "Czarni II Szczecin", "Pionier Szczecin", "Wicher Reptowo", "Orkan Dalewo", "Zorza Żarowo", "Jedność Przewłoki", "Ina II Ińsko", "Zorza II Dobrzany", "Ogniwo Dzwonowo", "Bryza Reńsko", "WODR Barzkowice", "Derby Ulikowo", "Sokół Sokoliniec", "Kotwica II Kołobrzeg", "Bałtyk II Koszalin", "Ikar Krosino", "Błękitni Stary Jarosław", "Grot Gorawino", "Mustang Sus Travel", "Sokół Lulewice", "Mewa Resko", "Parsęta Rościęcino", "Gryf Dobrowo", "Wielim Szczecinek", "AP Szczecinek", "Gwda Wielka", "Pionier 95 Borne Sulinowo", "Sokół Spore", "Grab Grabowo", "Błonie Barwice", "Wrzos II Borne Sulinowo", "Zalew Stepnica", "Fala Międzyzdroje", "Promień Mosty", "Jastrząb Łosośnica", "Znicz Wysoka Kamieńska", "Leśnik II Kliniska Wielkie", "Mirstal Mirosławiec", "Czapla Czaplinek", "Korona Człopa", "Sokół Suliszewo", "Bytyń Nakielno", "Legion Strączno"], "okr": ["Pomorzanin 1964 Nowogard", "Polonia Płoty", "Ina Goleniów", "Rega Trzebiatów", "Masovia Maszewo", "AP Kotwica Kołobrzeg", "Prawobrzeże Świnoujście", "Gryf Kamień Pomorski", "Flota II Świnoujście", "Iskra Golczewo", "Bizon Cerkwica", "Korona Stuchowo", "Olimp Gościno", "Pomorzanin Sławoborze", "Światowid 63 Łobez", "Jantar Dziwnów"], "klb": ["Zieloni II Zielin", "Osadnik II Myślibórz", "Odra II Chojna", "Chrobry Lisie Pole", "Zryw Góralice", "Czcibor Bielin", "Chrobry Boleszkowice", "Morzycko II Moryń", "Stal II Lipiany", "Piast Piaseczno", "Zjednoczeni Kurzycko", "Orzeł II Trzcińsko-Zdrój"]}, "dsl": {"iv": ["Lechia Dzierżoniów", "Piast Żmigród", "Chrobry II Głogów", "Górnik Złotoryja", "Cement Raciborowice", "Orzeł Ząbkowice Śląskie", "GKS Mirków-Długołęka", "Błyskawica Gać", "Bazalt Strzegom", "Polonia Środa Śląska", "WKS Wierzbice", "Moto-Jelcz Oława", "Polonia Bielany Wrocławskie", "Piast Nowa Ruda", "Odra Ścinawa", "Iskra Księginice", "Prochowiczanka Prochowice", "Polonia Świdnica"], "okr": ["Twardy Świętoszów", "Apis Jędrzychowice", "Victoria Jelenia Góra", "KS Łomnica", "BKS Bolesławiec", "Olimpia Kamienna Góra", "Orzeł Wojcieszów", "Włókniarz Mirsk", "Łużyce Lubań", "Włókniarz Leśna", "Chrobry Nowogrodziec", "Nysa Zgorzelec", "LZS Kościelnik", "Olimpia Kowary", "Górnik Węgliniec", "Stella Lubomierz"], "xtra": ["Jaworzanka Jawor", "Sparta Grębocice", "Iskra Kochlice", "Górnik II Polkowice", "Sparta Rudna", "Sokół Jerzmanowa", "Unia Szklary Górne", "Chojnowianka Chojnów", "Gwardia Białołęka", "Wilkowianka Wilków", "Zryw Kłębanowice", "KS Męcinka", "Pogoń Góra", "LZS Komorniki", "Stal Chocianów", "Konfeks Legnica", "Bielawianka Bielawa", "Górnik Wałbrzych", "Górnik NM Wałbrzych", "Zamek Kamieniec Ząbkowicki", "Zdrój Jedlina-Zdrój", "Zjednoczeni Żarów", "Bystrzyca Górna", "Skałki Stolec", "Sparta Ziębice", "MKS Szczawno-Zdrój", "Lechia II Dzierżoniów", "Nysa Kłodzko", "Zieloni Mokrzeszów", "Szczyt Boguszów-Gorce", "Włókniarz Głuszyca", "Delta Słupice", "Barycz II Sułów", "Orzeł Pawłowice", "Rokita Brzeg Dolny", "Żórawina", "Piast II Żmigród", "Polar Wrocław", "Parasol Wrocław", "Zenit Międzybórz", "Strzelinianka Strzelin", "Błysk Kuźniczysko", "Orzeł Marszowice", "Piast Żerniki Wrocław", "Polonia Trzebnica", "MKP Wołów", "KS Łozina", "Zorza Wilkszyn", "KS Łagoszovia Łagoszów", "Viktoria Borek", "Błękitni Koskowice", "Orkan Szczedrzykowice", "Górnik Lubin", "Rycerz Legnickie Pole", "Iskra II Kochlice", "Goldengranit Czarni Rokitki", "KS Kłopotów - Osiek", "Chojnowianka II Chojnów", "Platan Siedlce", "DĄB Stowarzyszenie Siedliska", "Odra Malczyce", "Arka Trzebnice", "Czarni Dziewin", "Unia Miłoradzice", "Fortuna Obora", "Ikar Miłogostowice", "Mewa Kunice", "Zakaczawie Legnica", "Rodło Granowice", "Orzeł Zagrodno", "Legsad Kościelec", "Bazalt Piotrowice", "Cicha Woda Tyniec Legnicki", "Jaworzanka 1946 II Jawor", "Górnik II Złotoryja", "Park Targoszyn", "Rataj Paszowice", "LZS Lipa", "Wilki Różana", "Kaczawa Bieniowice", "Huragan Proboszczów", "Zryw Stary ŁOM", "Grom Witków", "Unia Jaroszów", "KP GÓRNIK II Wałbrzych", "KS Walim", "Skalnik Czarny BÓR", "KS Stanowice", "Gwarek Wałbrzych", "Błękitni Słotwina", "Czarni Wamag Wałbrzych", "Victoria Świebodzice", "KS Silesia Żarów", "Nysa Kłaczyna", "AKS Bazalt II Strzegom", "Iskra Witków Śląski", "Sudety Dziećmorowice", "Podgórze Wałbrzych", "Kryształ Stronie Śląskie", "Burza Dzikowiec", "POLONIA Bystrzyca Kłodzka", "Zjednoczeni Ścinawka Średnia", "Śnieżnik Domaszków", "Glks Orlęta Krosnowice", "Unia Bardo", "Włókniarz Kudowa Zdrój", "Perła Płonica", "Trojan Lądek Zdrój", "Polonia Ząbkowice Śląskie", "ATS Wojbórz", "Zamek Trzebieszowice", "Sparta Stary Waliszów", "KS Polanica Zdrój", "Saltic Pogoń Duszniki", "Błyskawica Lenartowice", "Polonia II Środa Śląska", "POLONIA Bielany II Wrocławskie", "Odra Lubiąż", "Zorza Pęgów", "Tomtex Widawa Wrocław", "UKS Gminy Miękinia", "KP Kąty Wrocławskie", "Mechanik Brzezina", "Piast Lutynia", "STS Sokół Smolec", "Polonia Wrocław", "AKS Krzydlina Mała", "Zieloni Rakoszyce", "LKS Ciechów", "Muchobór Wrocław", "LKS Krzyżanowice", "1 KS Ślęza II Wrocław", "MKP Wratislavia", "BÓR Oborniki Śląskie", "Barycz Milicz", "Dolpasz Skokowa", "GKS Polonia II Trzebnica", "Vamos Wrocław", "Sparta Wszemirów", "Wiwa Goszcz", "Orzeł Prusice", "Piast III Żmigród", "Pogoń CIESZKÓW", "Plon Gądkowice", "Lotnik Twardogóra", "Sparta Wrocław", "Pogoń Oleśnica", "Czarni Jelcz Laskowice", "Perła Węgrów", "Czarni Chrząstawa", "DĄB Dobroszyce", "Sokół Marcinkowice", "AP Oleśnica", "KS Boguszyce Osiedle", "Zbytowa", "Akademia Skra Wojnowice", "Polonia Miłoszyce", "Widawa Kiełczów", "KS Gręboszyce", "Długołęka 2000", "LZS Solniki Małe", "WKS Wilczyce", "Solna", "GKS Kobierzyce", "Energetyk Siechnice", "Esthetic Ludów Śląski", "KP Foto-Higiena Kobierzyce", "Ślęża Sobótka", "Stary Śleszów", "Zorza Zabardowice", "MGKS Moto - Jelcz II Oława", "KS Semafor Brochów", "Miejski Klub Sportowy SIECHNICE", "Polonia Jaszowice", "Czarni Sobocisko", "Rapid Domaniów", "KS Magnice", "GAP Ślęza", "Piławianka Piława Górna", "Zieloni Łagiewniki", "Płomień Makowice", "Kłos Lutomia", "LKS Ślęża Ciepłowody", "Zamek II Kamieniec Ząbkowicki", "Pogoń Pieszyce", "LKS Dobrocin", "Cukrownik Pszenno", "S.t.e.p Tąpadła/wiry", "Zjednoczeni II Żarów", "Break Farm Roztocznik", "Sudety Kątki", "Piast Jaźwina", "LKS Orzeł Piława Dolna", "Granica Bogatynia", "Olsza Olszyna", "Gryf Gryfów Śląski", "Fatma Pobiedna", "Czarni Lwówek Śląski", "Łużyce Lubań II", "Cosmos Radzimów", "Błękitni Studniska Dolne", "Piast Zawidów", "Korona Radostów", "Nysa Zgorzelec II", "Iskra Łagów", "Glks Jeżów Sudecki-Czernica", "Zryw Ubocze", "Halniak Miłków", "Pogoń Świerzawa", "KS Łomnica II", "Lotnik Jeżów Sudecki", "Orzeł Lubawka", "Lechia Piechowice", "KS Maciejowa", "Orzeł Mysłakowice", "Włókniarz Chełmsko Śląskie", "Bóbr Marciszów", "Pagaz Krzeszów", "Czarni Przedwojów", "KS Wojcieszyce-Szklarska Poręba", "GKS Warta Bolesławiecka", "Sparta Zebrzydowa", "Hutnik Pieńsk", "GKS Iwiny", "Kolonia Bolesławiec", "KS Stare Jaroszowice-Żeliszów", "Victoria Ruszów", "WKS Żarki Średnie", "GKS Tomaszów Bolesławiecki", "LKS Ocice", "Piast Wykroty", "Łazek Pisarzowice", "LKS Mierzwin", "Orzeł II Prusice", "Orzeł Biedaszków Wielki", "Bóbr Dąbrowa Bolesławiecka", "Leśnik Osiecznica", "Jawa Otok", "Znicz Kruszyn", "Rybak Parowa", "Brzeźnik", "GKS 2 Gromadka", "LZS Nowa", "Majdan Bolesławice", "Kraśnik Dolny", "Milików", "Podgrodzie Raciborowice", "Czerna", "Łaziska", "Karolina Jaworzyna Śląska", "Wierzbianka Wierzbna", "Polonia II Świdnica", "Błyskawica Kalno", "Venus Nowice", "Piotrowice Świdnickie", "PUO Wiśniowa", "Gryf Burkatów", "Gola Świdnicka", "Tęcza Bolesławice", "Grom Pańków", "Orzeł Witoszów Dolny", "Zagłębie II Wałbrzych", "Sparta Przełom Pastuchów", "Odrodzenie Szalejów Dolny", "Łomniczanka Stara Łomnica", "Hutnik Szczytna", "Czermna Kudowa-Zdrój", "Kryształ II Stronie Śląskie", "Zamek Gorzanów", "Lechia Ołdrzychowice", "Iskra Jaszkowa Dolna", "Sudety Międzylesie", "Granica Tłumaczów", "Wambierzyce", "Sparta II Stary Waliszów", "Polonia II Bystrzyca Kłodzka", "Niwa Nowa Wieś Kłodzka", "Mirków II Długołęka", "Borowianka Borowa", "Dziadowa Kłoda", "Piast Nadolice", "Invest-House Minkowice Oławskie", "Zalesie Wójcice", "Widawa Bierutów", "Ligota Wielka", "Kątna", "Dobroszów", "Burza Dębina", "Wilk Długołęka", "Błękitni Krzeczyn", "Piast Miłocice", "WKS II Wierzbice", "Orzeł Sadowice", "Pustków Wilczkowski", "Sadków", "Polonia Jaksonów", "Tarant Krzyżowice", "Foto-Higiena II Kobierzyce", "Czarni Kondratowice", "Wicher Domasław", "Mietków", "Sparta Pustków Żurawski", "Kąty II Wrocławskie", "Piotrowice", "Zachód Sobótka", "Piast II Żerniki Wrocław", "Parasol II Wrocław", "Spartan Marszowice", "Vamos II Wrocław", "Maślice Wrocław", "Błękitni Jerzmanowo", "Orzeł Bukówek", "Zjednoczeni Łowęcice", "Sporting Wrocław", "Rules Piersno", "UKS II Gminy Miękinia", "Prestige Football Academy", "Athletic Wrocław", "Wulkan Ogrodnica", "Sołtysowice", "Grom Kryniczno-Ligota Piękna", "Różanka Wrocław", "Błyskawica Szewce", "Wratislavia II", "Silesia Szymanów", "Płomień Wisznia Mała", "KP Śliwice", "PKS Augustyn", "Tomtex Widawa II Wrocław", "Karłowice Wrocław", "Sparta II Wrocław", "Tartak Wrocław", "Unia Wrocław", "Karkonosze Jelenia Góra II", "FC Karpacz", "Maciejowa II", "GKS Podgórzyn", "TS Wojanów", "Pub-Gol Jelenia Góra", "Orzeł Wojcieszów II", "Juvenia Rybnica", "Lechia Piechowice II", "Lotnik Jeżów Sudecki II", "Pogoń Wleń", "Huragan Proboszczów II", "WKS Pilchowice", "Pogoń Markocice", "Granica Miłoszów", "Piast Czerwona Woda", "Orzeł Platerówka", "Lech Ręczyn", "Legend Squad Radogoszcz", "Jaśnica Opolno-Zdrój", "Zjednoczeni Porajów-Kopaczów", "Bazalt Sulików", "Zryw Bratków", "Zaręba", "Szyszkowa", "Przyszłość Dłużyna", "Iskra II Księginice", "Komorniki II", "Zadzior Buczyna", "Kryształ Chocianowiec", "Sparta II Rudna", "Skarpa Orsk", "Stal II Chocianów", "Relaks Szklary Dolne", "Victoria Parchów", "Victoria Niemstów", "Nowa Wieś Lubińska", "Kupryt Sucha Górna", "Kalina Sobin", "Miedź III Legnica", "Kolejarz Miłkowice", "Victoria Orzeszków", "Mała Unia Rosochata", "Konfeks II Legnica", "Dąb II Siedliska", "Mierzowice", "Korona Kawice", "Huzar Raszówka", "Albatros Jaśkowice", "Rycerz II Legnickie Pole", "Legsad II Kościelec", "Kaczawa II Bieniowice", "Fenix Pielgrzymka", "Sokół Krzywa", "Goldengranit Czarni II Rokitki", "Olimpia Olszanica", "Wilkowianka II Wilków", "Orzeł II Zagrodno", "Polonia Ernestynów", "Płomień Michów", "Radziechowianka Radziechów", "Orzeł Wojcieszyn", "Mewa Goliszów", "Iskra Niedźwiedzice", "Orlik Okmiany", "CIS Brzeźnica", "Bierkowice", "Piast II Nowa Ruda", "Ludwikowice", "Błękitni Niedźwiedź", "Nysa II Kłodzko", "Inter Ożary", "Znicz Lubnów", "Czarni Braszowice", "Orlęta II Krosnowice", "Spartakus Byczeń", "Sokół Starczów", "Piasek Potworów", "Bresna Brzeźno", "Brzeg Dolny", "Kometa Krzelów", "Piotrkowice", "Pogoń Wińsko", "Sokół Wielka Lipa", "Kusy Pogalewo", "Sparta Miłcz", "Zryw Głębowice", "Olimpia Godzięcin", "Dąb Kuraszków", "Odra Uraz", "Start Bychowo", "Dąb Pruszowice", "Olimpia Bukowinka", "Iskra Pasikurowice", "Pogoń Sycòw", "Grom Szczodrów", "Widawa Stradomia", "Świerzna", "Piast Dobrzeń", "Burza Godzieszowa", "Sokół Sokołowice", "Polonia Grabowno Wielkie", "Orzeł II Pawłowice", "AP II Oleśnica", "Rudawy Janowice Wielkie", "Olimpia Kowary II", "Kwarc Pisarzowice", "Bóbr Opawa", "Lesk Sędzisław", "Orły Lipienica", "Piast Bolków", "Victoria Czadrów", "Amfibolit Leszczyniec", "Potok Karpniki", "Sezal 2 Janiszów", "Uran Okrzeszyn", "Sparta II Grębocice", "Odra Grodziec Mały", "Perła Potoczek", "Orzeł Szlichtyngowa", "Pogoń II Góra", "Koźlice", "Piast II Rzeczyca", "Victoria Siciny", "Kłobuczyn", "Zryw II Kotla", "Mieszko Ruszowice", "Iskra Nielubia", "Platan Sichów", "Lechia Rokitnica", "JTS Piast Jawor", "Budziszów Wielki", "Wulkan Nowy Kościół", "Lipa II", "Rodło II Granowice", "Orzeł Pichorowice", "Rataj II Paszowice", "Zryw Chełm", "Ros-Bruk Damianowo", "Tatra Krzeniów", "Unia Bogaczowice", "Bystrzyca Górna II", "Orzeł Goczałków", "Granit Rogoźnica", "Granit Roztoka", "KP Mieroszów", "Huragan Olszany", "Zagłębie Wałbrzych", "Szczyt II Boguszów-Gorce", "Sokół Kostrza", "Nysa II Kłaczyna", "Błękitni Komorów", "Sparta Oleszna", "Bielawianka II Bielawa", "Błękitni Owiesno", "Victoria Tuszyn", "Boxmet Piskorzów", "Płomień Sokolniki", "Czarni Sieniawka", "Piławianka II Piława Górna", "Tarnovia Tarnów", "Wieża Rudnica", "Gilów", "Przedborowianka", "Strzelinianka II Strzelin", "Brożec", "Kwarcyt Jegłowa", "Ognisko Przeworno", "Starter Orzeł Biały Kościół", "Zryw Chociwel", "Kurów", "Świteź Wiązów", "Gromnik Kuropatnik", "Borek Strzeliński", "Feniks Pławna", "Iskra Janówek", "Niwnice", "Kwisa Świeradów-Zdrój", "KS Kotliska", "Chmielanka Chmieleń", "Skalnik Rębiszów", "Orzeł Gościszów", "Włókniarz Mirsk II", "Olsza Olszyna II", "Zbylut Zbylutów", "AKS Start Młyńsko", "Czarni Lwówek Śląski II", "Burza Bystrzyca", "Orzeł Święta Katarzyna", "Lotos Gaj Oławski", "Jankowianka Wierzbno", "Zorza Niemil", "Sokół II Marcinkowice", "Szaluna Zębice", "Błękitni Siedlce", "Pol-Mont Polonia Godzikowice", "Odra Kotowice", "Burza-Dombud Chwalibożyce", "Pogoń Syców"], "kla": ["GKS Piast Rzeczyca", "Zamet Przemków", "Zryw Kotla", "Sparta Przedmoście", "Glks Gaworzyce", "Odra Chobienia", "Kłos Moskorzyn", "Dragon Jaczów", "LZS Ostaszów", "Płomień Radwanice", "Orzeł Czerna", "Zawisza Serby", "Sokół II Jerzmanowa", "Orla Wąsosz"], "klb": ["Barycz III Sułów", "Łazy", "Sparta Górka", "Orla Korzeńsko", "Postolin", "Płomień Brzyków", "Sokół Ujeździec Wielki", "Krościna Wielka", "Masłowia Masłów", "Sokół Kaszowo", "Pirania Radziądz", "Sokół Ujeździec Mały", "Błękitni Pawłów Trzebnicki", "Feniks Krośnice"]}, "kuj": {"iv": ["Unia Solec Kujawski", "Tłuchowia Tłuchowo", "Pogoń Mogilno", "Wisła Dobrzyń nad Wisłą", "Unia Wąbrzeźno", "Pomorzanin Toruń", "Sparta Brodnica", "Start Pruszcz", "Mustang Ostaszewo", "Kujawiak Kowal", "Lech Rypin", "Rawys Raciąż", "Skrwa Skrwilno", "Łokietek Brześć Kujawski", "Cuiavia Inowrocław", "Noteć Gębice", "Victoria Czernikowo", "Orlęta Aleksandrów Kujawski"], "okr": ["Legia Chełmża", "Pol-Osteg Pomorzanin Serock", "Grom Osie", "Polonia Bydgoszcz", "Wisła Gruczno", "Gryf Sicienko", "Olimpia II Grudziądz", "JKG Dąbrowa Chełmińska", "Elana II Toruń", "CWZS Bydgoszcz", "Drwęca Golub-Dobrzyń", "Wda II Świecie", "Tucholanka Tuchola", "Chełminianka Chełmno", "Promień Kowalewo Pomorskie", "Victoria Lisewo"], "xtra": ["Start Stawki", "Włocłavia Włocławek", "Unia Gniewkowo", "Spójnia Białe Błota", "Noteć Łabiszyn", "Czarni Nakło", "GKS Fabianki", "Kujawiak Kruszyn", "Pałuczanka Żnin", "Gopło Kruszwica", "Piast Kołodziejewo", "Notecianka Pakość", "Orzeł Służewo", "Lider Włocławek", "LTP Lubanie", "Kujawianka Izbica Kujawska", "Goplania Inowrocław", "Szubinianka Szubin", "Sparta Janowiec Wielkopolski", "Dąb Bąkowo", "Piast Złotniki Kujawskie", "Dąb Barcin", "Czarni Wierzchosławice", "Kujawskie Pogranicze Jeziora Wielkie", "AF Brzoza", "Cukrownik Tuczno", "Orzeł Kcynia", "KS Brzoza", "Dąb Potulice", "Orłowianka Orłowo", "Piast Łasin", "Naprzód Jabłonowo Pomorskie", "Feniks Łasin", "Orzeł Głogowo", "JSS Toruń", "GKS Górsk", "Gol Brodnica", "Sokół Radomin", "Radzynianka Radzyń Chełmiński", "Zamek Bierzgłowski", "Błękitni Podwiesk", "Unifreeze Górzno", "Cyklon Kończewice", "Stal Grudziądz", "Start Radziejów", "Kikolanka Kikół", "Zjednoczeni Piotrków Kujawski", "Zdrój Ciechocinek", "Mień Lipno", "Wicher Wielgie", "Grot Kowalki", "Wisła II Dobrzyń nad Wisłą", "Piast Bądkowo", "GKS Baruchowo", "MGKS Lubraniec", "Łokietek II Brześć Kujawski", "Wiślanin Bobrowniki", "Tęcza Topólka", "LZS Kościelec", "Noteć Inowrocław", "Fregata Polanowice", "Znicz Rojewo", "Kolorowi Krusza Zamkowa", "Mikrus Szadłowice", "Unia Leszcze", "Kujawy Kozy", "Unia II Gniewkowo", "Cuiavia II Inowrocław", "Kujawy Markowice", "Gopło II Kruszwica", "Kujawiak Sukowy", "Sportis Łochowo", "Iskra Zamość-Rynarzewo", "Burza Nowa Wieś Wielka", "Victoria Kołaczkowo", "Skra Paterek", "Hutnik Tur", "GLZS Sadki", "Orzeł II Kcynia", "Zieloni Zalesie", "Wisełka Solec Kujawski", "Orzeł Przyłęki", "Football Academy Mezar Nakło", "Sparta II Brodnica", "Iskra Ciechocin", "GKS Skępsk", "Unia II Wąbrzeźno", "Promień II Kowalewo Pomorskie", "Bobrowo", "Węgrowianka Węgrowo", "Jeziorak Zbiczno", "Naprzód II Jabłonowo Pomorskie", "AP Olimpia Grudziądz", "Wojownik Wabcz", "Zryw Książki", "Myśliwiec Gostycyn", "Gwiazda Sypniewo", "Olimpia Wtelno", "Tytan Mrocza", "Kamionka Kamień Krajeński", "Cis Cekcyn", "Tarpan Mrocza", "Tucholski KP Tuchola", "Virtus Witosław", "Żalno", "FUKS Wielowicz", "Unia Janikowo", "Kujawianka Strzelno", "Zootechnik Kołuda Wielka", "Tarant Wójcin", "Snajper Rogowo", "Notecianka II Pakość", "Promień Szczepanowo", "Olimpia Dąbrowa", "Zagłębie Piechcin", "Grochowiska Księże", "Power Chodecz", "Młoda Włocławianka Włocławek", "Victoria Smólnik", "Mień II Lipno", "LTP II Lubanie", "Lech Dobre", "Wzgórze Raciążek", "Skompensis Skępe", "GKS Waganiec", "Viking Aleksandrów Kujawski", "Gwiazda Bukowiec", "Wisła Strzelce Górne", "Tęcza Haber Wiąg", "Zryw Wielki Lubień", "Strażak Przechowo", "Czarni Lniano", "Polonia II Bydgoszcz", "Grom II Osie", "Tor Laskowice", "Wisła Nowe", "Łokietek Wierzchucin Królewski"], "kla": ["Akademia Piłkarska Chemik II Bydgoszcz", "Piaski Bydgoszcz", "Unia II Solec Kujawski", "Krajna Sępólno Krajeńskie", "Wisła Fordon", "Fala Świekatowo", "Victoria Koronowo", "Wisła Nowe", "Start Warlubie", "GLKS Dobrcz", "Sparta Przysiersk", "LZS Wałdowo", "Gwiazda Bydgoszcz", "Grom Więcbork"], "klb": ["Unislavia Unisław", "Włókniarz Toruń", "Pomowiec Kijewo Królewskie", "Flisak Złotoria", "Sokół Grzywna", "Gwiazda Starogród", "Kasztelan Papowo Biskupie", "Brzózki Brzozowo", "Mustang II Ostaszewo", "Sparta Łubianka", "Wisła Pędzewo", "Start Mentzen Toruń", "Ogniwo Zegartowice", "Opatrunki Toruń"]}, "lodz": {"iv": ["RKS Radomsko", "GKS Buczek", "Polonia Piotrków Trybunalski", "Zjednoczeni Stryków", "AKS SMS Łódź", "Włókniarz Pabianice", "GKS Bełchatów", "Sokół Aleksandrów Łódzki", "Ceramika Opoczno", "KS Kutno", "Orzeł Parzęczew", "Zryw Wygoda", "Boruta Zgierz", "Stal Głowno", "ŁKS III Łódź", "Ekolog Wojsławice", "Concordia Piotrków Trybunalski", "LZS Justynów"], "okr": ["PTC Pabianice", "TME Zawisza Rzgów", "GKS Ksawerów", "Termy Poddębice", "LKS Różyca", "Łódzka Akademia Futbolu", "Teofilek Łódź", "Iskra Dobroń", "KAS Konstantynów Łódzki", "Boruta II Zgierz", "AKS SMS II Łódź", "Włókniarz Zgierz", "Rosa Rosanów", "Bzura Ozorków", "PSV Łódź"], "xtra": ["Omega Kleszczów", "Włókniarz Zelów", "Stal Niewiadów", "MGKS Drzewica", "Polonia Gorzędów", "Skalnik Sulejów", "Włókniarz Moszczenica", "Świt Kamieńsk", "GKS II Bełchatów", "Szczerbiec Wolbórz", "Ceramika II Opoczno", "Lechia II Tomaszów Mazowiecki", "Gorzkowice", "Wolanka Wola Krzysztoporska", "Piast Lgota Wielka", "ESPN Bełchatów", "1957 Wieluń", "Jutrzenka Warta", "Warta II Sieradz", "Galewice", "TS Janiszewice", "Warta Działoszyn", "Warta Osjaków", "Piast Błaszki", "Pogoń Zduńska Wola", "Prosna Wieruszów", "Zawisza Pajęczno", "Korab Łask", "Złoczewia", "Astoria Szczerców", "Bałucz", "Olimpia Szczerców", "Unia II Skierniewice", "Start Brzeziny", "Mazovia Rawa Mazowiecka", "Pogoń Bełchów", "Witonianka Witonia", "Orlęta Cielądz", "SMS Łódź", "Gałkówek", "Andrespolia", "Olimpia Chąśno", "Koluszki", "Widok Skierniewice", "Jutrzenka Drzewce", "Juvenia Wysokienice", "Laktoza Łyszkowice", "Korona Łaguszew", "GKS Sędziejowice", "Termy Uniejów", "AS Róża Kutno", "SAP Parzęczew", "Kobra Leźnica", "LKS Sarnów", "Czarni Smardzew", "KS II Kutno", "Termy II Poddębice", "Kotan Ozorków", "Magnat Sierpów", "Ostrovia Ostrowy", "Kanarki Małachowice", "KP Byszewy", "MKS Mianów", "Jagiellonia Tuszyn", "Orzeł Kazimierz", "Zawisza II Rzgów", "LKS Kwiatkowice", "Jutrzenka Bychlew", "Metalowiec Łódź", "GLKS Dłutów", "Kolejarz Łódź", "Włókniarz Konstantynów", "Victoria Rąbień", "Włókniarz II Pabianice", "AKS SMS III Łódź", "Victoria Łódź", "Victoria Szadek", "Zapał Krzętów", "Hetman Rusiec", "Pilica Przedbórz", "Czarni Rozprza", "GKS III Bełchatów", "Victoria Żytno", "Omega II Kleszczów", "Grabka Grabica", "Start Niechcice", "LUKS Gomunice", "RKS II Radomsko", "Lechia Bełchatów", "Sparta Bełchatów", "Orzeł Wola Wiązowa", "KS Radoszewice", "LKS Wierzchlas", "LZS Staw", "Słowian Dworszowice", "GKS Czastary", "LKS Kiełczygłów", "Orion Olewin", "Victoria Skomlin", "GLKS Strzelce Wielkie", "Płomień Makowiska", "Start Łubnice", "LZS Łaszew", "GLKS Biała", "Czarni Rząśnia", "Pelikan II Łowicz", "Naprzód Jamno", "Zjednoczeni II Stryków", "GKS Bedlno", "DAR Placencja", "AMII Łódź", "Zryw II Wygoda", "LKS II Gałkówek", "Andrespolia II Wiśniowa Góra", "MKS Żychlin", "Czarni Bednary", "Victoria Bielawy", "Sokół Popów", "Błękitni Dmosin", "GLKS Wołucza", "LZS II Justynów", "Manchatan Nowy Kawęczyn", "Macovia Maków", "Biłka Biała Rawska", "Olympic Słupia", "Olimpia Jeżów", "Mazovia II Rawa Mazowiecka", "Start Pukinin", "Sierakowianka Sierakowice", "GKS Głuchów", "Sokół Regnów", "Pogoń Godzianów", "Jutrzenka Mokra Prawa", "Football Campus Tomaszów Mazowiecki", "Kasztelan Żarnów", "GLKS Inter Sławno", "RKS Rzeczyca", "LKS Białaczów", "Olimpia Wola Załężna", "IKS Inowłódz", "LKS Radzice", "Relax Czerniewice", "Skalnik II Sulejów", "LKS Lubochnia", "KS Paradyż", "Concordia II 1909 Piotrków Trybunalski", "Stal II Niewiadów", "Polonia Rokiciny", "Luciąża Przygłów", "Pionier Baby", "Zjednoczeni Budziszewice", "Inter II Sławno", "Tęcza Janków", "Czarnocin", "Błysk Aleksandrów", "Mniszków", "Atom Januszewice", "Inter Gomulin", "Dobryszyce", "Mierzyn", "VIS Gidle", "Włókniarz II Zelów", "Motor Bujniczki", "Victoria Woźniki", "Czartoria Ręczno", "Gomunice II", "Polonia II Gorzędów", "Świt II Kamieńsk", "Ruch 1951 Chrzanowice", "Grocholice Bełchatów", "Sokół Kaszewice", "Stal II Głowno", "Boruta III Zgierz", "SAP II Parzęczew", "KAS II Konstantynów Łódzki", "Bzura II Ozorków", "Włókniarz II Konstantynów", "Łódzki KS", "Metalowiec II Łódź", "Olimpijczyk Pęczniew", "NER Łódzki", "Start II Brzeziny", "Sercovia", "Korona Stary Dwór", "67 Stars", "Pogoń Rogów", "Wola Chojnata", "Jordanów", "Białka II Biała Rawska", "Sobpol Konopnica", "Victoria Chrząszczew", "Kobierzycko", "Wróblew", "GKS Chojne", "Kalinowa", "Inter Sieradz-Woźniki", "Brąszewice", "Pyszków", "Hetman Sieradz", "Zryw Brzeźnio", "Kamienna", "Rębieskie", "Rychłocice", "Rokita Rokitnica", "Pisia Zygry", "Amatorzy Zapolice", "Talent Burzenin", "GKS Buczek II", "Wiewiórczyn", "Victoria II Szadek", "Chrząstawa", "Astra Zduny", "Olimpia II Chąśno", "Sokół II Popów", "Start Złaków Borowy", "Olimpia Oporów", "Fair Play Kutno", "Fenix Boczki Chełmońskie", "Kopernik Kiernozia", "MKS II Żychlin", "KKS II Koluszki", "NER II Łódzki", "Sokół Lutomiersk", "Błękitni Ciosny", "Polonia Andrzejów", "Powstaniec Dobra", "Miazga Brójce", "Unia Wzniesień Łódzkich", "AMII II Łódź", "Warta II Osjaków", "Zawisza II Pajęczno", "GKS Siemkowice", "Zryw Ożegów", "Kraszkowice", "Piast Ruda", "Pątnów", "Warta II Działoszyn", "Orion II Olewin", "Mogre Mokrsko", "Jaga Lututów", "Kurów", "Młynisko", "KS Ożarów", "Zryw Wójcin", "Masłowice", "Start Świątkowice", "Sokolniki", "Orzeł Nieborów", "Kalina Domaniewice", "Pogoń II Bełchów", "Laktoza II Łyszkowice", "Widok II Skierniewice", "Victoria Zabostów", "Rawka Bolimów", "Naprzód II Jamno"], "kla": ["Zapole", "UKS Ustków", "Ekolog II Wojsławice", "Olimpia II Kalisz", "Iskra Stolec", "Prosna Wyszanów", "Centra Walichnowy", "KS Osiek", "Widawia Widawa", "Charłupia Mała", "Galewice II", "Ostrowia Ostrówek", "Sokół Goszczanów", "GKS Gruszczyce"], "klb": ["Krośniewianka", "Malina Piątek", "Zryw Śliwniki", "Górnik Łęczyca", "Start Szczawin", "Iskra Góra Świętej Małgorzaty", "Świnice Warckie", "Victoria Grabów", "Dąbrówka", "Grom Powodów", "Modlna", "GKS Byszew", "Sokół Skromnica"]}, "lub": {"iv": ["Łada 1945 Biłgoraj", "Lublinianka", "Lewart Lubartów", "Orlęta Radzyń Podlaski", "Powiślak Końskowola", "Avia II Świdnik", "Janowianka Janów Lubelski", "Victoria Łukowa", "Świdniczanka Świdnik", "Górnik Łęczna U21", "Tur Milejów", "Granit Bychawa", "Tomasovia Tomaszów Lubelski", "Ruch Ryki", "Bug Hanna", "Orlęta Łuków"], "okr": ["Cisowianka Drzewce", "Hetman Gołąb", "Polesie Kock", "POM-Iskra Piotrowice", "Wiara Łęczna", "Opolanin Opole Lubelskie", "Tarasola Cisy Nałęczów", "Stal Poniatowa", "Orion Niedrzwica Duża", "Sygnał Lublin", "Trawena Trawniki", "Amator Leopoldów-Rososz", "Kamionka", "Piaskovia Piaski"], "xtra": ["Podlasie II Biała Podlaska", "Victoria Parczew", "Grom Kąkolewnica", "Agrotex Milanów", "Huragan Międzyrzec Podlaski", "Az-Bud Komarówka", "Orzeł Czemierniki", "Lutnia Piszczac", "Granica Terespol", "Łazowski Łazy", "Red Sielczyk", "Drelów", "Orlęta II Łuków", "Absolwent Domaszewnica", "Unia Krzywda", "Sokół Adamów", "Eko-Różanka", "Granica Dorohusk", "Ogniwo Wierzbica", "Frassati Fajsławice", "Ruch Izbica", "Chełmianka II Chełm", "Vitrum Wola Uhruska", "Włodawianka Włodawa", "Brat-Cukrownik Siennica Nadolna", "Hetman Żółkiewka", "Kłos Chełm", "Orzeł Srebrzyszcze", "Unia Rejowiec", "GKS Łopiennik", "Kujawiak Stanin", "Tęcza Kraśnik", "Orzeł Urzędów", "Sygnał Chodel", "Perła Borzechów", "GLKS Polichna", "Ruch Popkowice-Zadworze", "Wisła Annopol", "Unia Wilkołaz", "Wodniak Piotrawin-Łaziska", "LKS Stróża", "Granit II Bychawa", "Perła Rudnik", "GKS Gościeradów", "ULKS Dzierzkowice", "KS Góra Puławska", "Wisła Puławy", "Garbarnia Kurów", "Żyrzyniak Żyrzyn", "Czarni 1947 Dęblin", "KS Uniszowice", "BKS Bogucin", "GSKS Leokadiów", "Serokomla Janowiec", "Wilki Wilków", "Orły Kazimierz", "Poniatowa Wieś", "GLKS Michów", "Mazowsze Stężyca", "Tajfun Ostrów Lubelski", "GLKS Głusk", "Avenir Jabłonna", "Widok SP 51 Lublin", "Sokół Konopnica", "Victoria Rybczewice", "Wodnik Uścimów", "LKS Wierzchowiska", "Piotrcovia Piotrków", "Tur II Milejów", "KS Ciecierzyn", "Perła Mełgiew", "Ludwiniak Ludwin", "Błękit Cyców", "Unia Hrubieszów", "Relax Księżpol", "Orkan Bełżec", "Olimpia Miączyn", "Grom Różaniec", "Tomasovia II Tomaszów Lubelski", "Metalowiec Goraj", "Olender Sól", "Włókniarz Frampol", "Potok Sitno", "Piast Babice", "Roztocze Szczebrzeszyn", "Łada II Biłgoraj", "Sparta Wożuczyn", "Sparta Rejowiec Fabryczny", "Victoria Żmudź", "Tatran Kraśniczyn", "Start 1944 Krasnystaw", "Sawena Sawin", "Astra Leśniowice", "Unia Białopole", "Znicz Siennica Różana", "Spółdzielca Siedliszcze", "Pławanice Kamień", "GKS Start-Regent", "Ruch II Izbica", "MKS Siedliska", "Stal II Poniatowa", "Dąbrowiak Dąbrowa Wronowska", "Wisła Józefów", "Unia Bełżyce", "Bobry Karczmiska", "Poraj Kraczewice", "Legion Tomaszowice", "Elżbieta", "Wawel Wąwolnica", "Stacja Nałęczów", "Pogoń Trzebiesza", "Lublinianka II", "Avia III Świdnik", "TJMMNW Lublin", "Temared Albatros Świdnik", "Huragan Siostrzytów", "LKP Turka", "Vir Dorohucza", "Krzczonovia Krzczonów", "Oleśnia Oleśniki", "Sparta Spiczyn", "Wierzchowiska II", "Bezek", "Agros Suchawa", "Vojsławia Wojsławice", "Hutnik Dubeczno", "Hutnik Ruda-Huta", "Orzeł II Srebrzyszcze", "Sawena II Sawin", "Frassati II Fajsławice", "Bug II Hanna", "Vitrum II Wola Uhruska", "Janowianka II Janów Lubelski", "GAP Niedrzwica Duża", "Iskra Krzemień", "Płomień Trzydnik Duży", "Roztocze Batorz", "Sprint Wierzchowiska", "Roztoczanie Chrzanów", "Orzeł II Urzędów", "Potok Wielki", "Zakrzówek", "Lewart II Lubartów", "Zawisza Garbów", "Kadet Lisów", "Nasutów", "Laskowia Baranów", "Powiślak II Końskowola", "Orlęta Nowodwór", "Perełki Puławy", "GKS Niedźwiada", "Hetman II Gołąb", "Aleksandria Aleksandrów", "Wola Różaniecka-Luchów", "Cosmos Józefów", "Perła Deszkowice", "Orion Dereźnia", "Szumy Susiec", "Delta Nielisz", "Tarpan Korchów", "Alwa Brody Małe", "Wrzos Szyszków", "Orion Stihl Jacnia", "Ostoja Skierbieszów", "Granica Lubycza Królewska", "GKS Tarnawatka", "Ruch Machnów Nowy", "Potok II Sitno", "Płomień-Spartan Nieledew", "Unia II Hrubieszów", "Szyszła Tarnoszyn", "Perła Telatyn", "Az-Bud II Komarówka", "Perła Sławatycze", "Wodnik II Siemień", "Lutnia II Piszczac", "Rokitno", "Dąb II Dębowa Kłoda"], "kla": ["Tytan Wisznice", "Dwernicki Stoczek Łukowski", "Janowia Janów Podlaski", "Twierdza Kobylany", "Olimpia Okrzeja", "Olimpia Jabłoń", "Dąb Dębowa Kłoda", "Lesovia Trzebieszów", "Orlęta-Spomlek II Radzyń Podlaski", "Armaty Stoczek Łukowski", "Niwa Łomazy", "LZS Dobryń Duży", "Bizon Jeleniec", "Polesie Serokomla"], "klb": ["Ar-Tig Huta Dąbrowa", "Turze Rogi", "Bór Dąbie", "Orlęta Gołaszyn", "Unia Żabików", "Bad Boys Zastawie", "Gręzovia Gręzówka", "Wenus Oszczepalin", "Start Gózd", "Bystrzyca Borki", "Orkan Wojcieszków", "Wóldom Wólka Domaszewska"]}, "lbs": {"iv": ["Victoria Szczaniec", "Polonia Słubice", "Korona Kożuchów", "Lechia II Zielona Góra", "Piast Karnin", "Odra Nietków", "Pogoń Świebodzin", "Czarni Żagań", "Celuloza Kostrzyn nad Odrą", "Ilanka Rzepin", "Róża Różanki", "Promień Żary", "Piast Iłowa", "Sprotavia Szprotawa", "Łucznik Strzelce Krajeńskie", "Dozamet Nowa Sól", "Stal Sulęcin"], "okr": ["Lubuszanin Drezdenko", "Orzeł Międzyrzecz", "Warta Słońsk", "Stilon II Gorzów", "LZS Bobrówko", "Sokół Gościm", "Uran Trzebicz", "Spartak Deszczno", "Warta II Gorzów Wielkopolski", "Spójnia Ośno Lubuskie", "Czarni Witnica", "Radowiak Drezdenko", "Zorza Kowalów", "Pionier Zwierzyn", "Toroma Torzym", "GKP Kłodawa"], "xtra": ["Tęcza Krosno Odrzańskie", "Zorza Ochla", "ŁKS Łęknica", "Czarni Drągowina", "Przylep Zielona Góra", "KP Świdnica", "Pogoń Wężyska", "Relax Grabice", "Cargovia Kargowa", "Zjednoczeni Brody", "Czarni Pałck", "Unia Kunice Żary", "Budowlani Lubsko", "Błękitni Ołobok", "Bóbr Bobrowice", "TS Celuloza II Kostrzyn NAD Odrą", "Ilanka II Rzepin", "Zieloni Lubiechnia W.", "KS Nowiny Wielkie", "Polonia II Słubice", "Odra Górzyca", "SKP Słubice", "Stal II Sulęcin", "Leśnik Lemierzyce", "Juwenia Boczów", "Mościenko Sienno", "KS Lubniewiczanka", "Pogoń Krzeszyce", "Znicz Trzemeszno", "Zorza Port 2000 Mostki", "Odra Transtone Logistics Glińsk", "Pogoń II Świebodzin", "ZAP Syrena Zbąszynek", "Lubusze Rusinów", "Spartak Budachów", "Zorza Grzmiąca", "Medyk Cibórz", "Liwno Zabór", "Meteor Jordanowo", "Zryw Rzeczyca", "Delta Smardzewo", "Płomień Chlebowo", "Błękitni Toporów", "Sparta Łężyca", "Start Płoty", "MKS Nowe Miasteczko", "Lech Sulechów", "Czarni Rudno", "Odra II Nietków", "Kora Niedoradz", "Odra II Bytom Odrzański", "Chynowianka Zielona Góra", "Piast Czerwieńsk", "TS Przylep II Zielona Góra", "Pogoń Wschowa", "GKS Siedlisko", "Pogoń Przyborów", "Delta Sieniawa Żarska", "Kado Górzyn", "Alfa Jaromirowice", "Carina II Gubin", "Iskra Małomice", "Fadom Nowogród Bobrz.", "Czarni Jelenin", "Sparta Mierków", "Beskid Bożnów", "Orzeł Konin Żagański", "Czarni II Żagań 1957", "Budowlani Gozdnica", "KS Tomaszowo", "Irma Studzieniec", "Błękitni Wierzbnica", "Łużyczanka Lipinki Łużyckie", "Tęcza Kaczenice", "Błękitni Zabłocie", "Sparta Grabik", "Iskra Jabłoniec", "Piast Lubanice", "Błękitni Olbrachtów", "Fax Bieniów", "Zieloni Drożków", "Granica Żarki Wielkie", "Kado II Górzyn", "Delta II Sieniawa Żarska", "Tupliczanka Tuplice", "Nysa Trzebiel", "Róża II Różanki", "Wysoka", "Białcz", "Kania Cup Baczyna", "Zjednoczeni Jeniniec", "Orzeł Trzcinna", "GKP II Kłodawa", "Iskra Gorzów Wielkopolski", "Spartan Sosny", "Wicher Staw", "GKP II Bogdaniec", "Fenix Ściechów", "Ikar Zawada", "Odra Klenica", "Klon Babimost", "Mewa Cigacice", "Polonia Nowe Kramsko", "Cargovia II Kargowa", "Leśnik Słone", "Sokół Kalsk", "Znicz Leśniów Wielki", "Rakovia Raków", "Piast Parkovia Trzebiechów", "Wzgórze Podlegórz", "Kasztelania Santok", "Sokół II Gościm", "Łucznik Polned II Strzelce Krajeńskie", "Polonia Lipki Wielkie", "Dąb Górki Noteckie", "Błękitni Dobiegniew", "Huragan Osiek", "Błyskawica Lipie Góry", "Radowiak II Drezdenko", "Rąpin", "Polana Gardzko", "Brunatni Sieniawa", "Zew Dąbroszyn", "Orzeł II Międzyrzecz", "FC Kursko", "Walka Czarnów", "Chrobry Drzeńsko", "SKP II Słubice", "GKP II Pszczew", "Warta Kołczyn", "Obra Policko", "AS Pieski", "Tęcza II Krosno Odrzańskie", "Perła Cybinka", "Sparta Nietkowice", "Nafta Rybaki", "Kruszywo Raduszec Stary", "Polesie Białków", "Energetyk Dychów", "Zieloni Łagów", "Czarni Czarnowo", "Tramp Klimax Osiecznica", "Odra Radnica", "Chrobry Brójce", "Sokół Rozłogi", "Błękitni II Ołobok", "Radoszyn", "Zjednoczeni Lubrza", "Sokół Dąbrówka Wielkopolska", "Schnug Chociule", "Victoria II Szczaniec", "Zenit Myszęcin", "Radość Staropole", "Bizon Wilkowo", "Iskra Wymiarki", "Szprotavia II Szprotawa", "Mirostowiczanka Mirostowice", "Czarni Przybymierz", "Płomień Czerna", "Zorza Brzeźnica", "Husaria Niegosławice", "Kwisa Trzebów", "UKS Witków", "Raptus Dzikowice", "Traper Chichy"], "kla": ["Mar-Trans Iskra Janczewo", "Meprozet Stare Kurowo", "Progres SHR Wojcieszyce", "Kosmos 78 Rudnica", "Budowlani Murzynowo", "Muszelka Ogardy", "GKP Pszczew", "Zjednoczeni Przytoczna", "GKS Bledzew", "Puks Maksymilian", "GKP Bogdaniec", "Noteć Stare Bielice", "Błękitni Lubno", "Delta Tir-Gum Stare Polichno"], "klb": ["Korona Wschowa", "Korona II Kożuchów", "Kormoran Sława", "Błękitni Lubięcin", "Mieszko Konotop", "Dąb Sława-Przybyszów", "Polonia Kiełcz", "Ikar Krzepielów", "Topola Łupice", "Orzeł Otyń", "Czarni II Rudno", "Modrzew Modrzyca", "MKS II Nowe Miasteczko", "Zorza Nowe Żabno"]}, "mal": {"iv": ["Cracovia II", "Termalica Bruk-Bet II Nieciecza", "Orzeł Ryczów", "Victoria Jaworzno", "Glinik Gorlice", "Dalin Myślenice", "Beskid Andrychów", "Hutnik II Kraków", "Lubań Maniowy", "Wolania Wola Rzędzińska", "Kalwarianka Kalwaria Zebrzydowska", "Pcimianka Pcim", "Unia Tarnów", "Hal-Mont Bochnia", "Limanovia Limanowa", "Poprad Muszyna", "Błękitni Modlnica", "Watra Białka Tatrzańska"], "v": ["Wróblowianka Kraków", "Orzeł Myślenice", "Niwa Nowa Wieś", "Garbarnia Kraków", "Michałowianka Michałowice", "Radziszowianka Radziszów", "Tempo Białka", "Puszcza II Niepołomice", "Chełmek", "Świt Krzeszowice", "Sokół Kocmyrzów", "Kmita Zabierzów", "LKS Bobrek", "Trzebinia", "Kabel Kraków", "Przebój Wolbrom"], "kla": ["Promień Przeginia", "Wielmożanka Wielmoża", "Legion Bydlin", "Laskowianka Laski", "Prądnik Sułoszowa", "Strumyk Zarzecze", "Centuria Chechło", "Ospel Wierbka", "Spartak Wielkanoc", "Błysk Zederman", "Dłubnia Trzyciąż Jangrot", "Orzeł Kwaśniów", "Bolesław Bukowno", "Pogoń II Miechów"], "xtra": ["Trzy Korony Żarnowiec", "GOSIR Nowa Rzezawianka", "Trzciana 2000", "Macierz Lipnica Murowana", "GKS Drwinia", "Naprzód Sobolów", "Górnik Siedlec", "Polanka Nieszkowice Wielkie", "Jodłówka", "Ceramika Muchówka", "Raba Książnice", "Nieszkowianka", "Błękitni Krzeczów", "Zryw Królówka", "Husaria", "Grom Sufczyn", "Arkadia Olszyny", "LKS Uszew", "Strażak Mokrzyska", "Jedność Paleśnica", "Olimpia Bucze", "Iva Iwkowa", "Poręba Spytkowska", "Pogoń Biadoliny Radłowskie", "Victoria Porąbka Uszewska", "Korona Niedzieliska", "Rylovia II Rylowa", "Orzeł II Dębno", "Olimpia Kąty", "Nadwiślanka Okleśna", "Nadwiślanin Gromiec", "Orzeł Balin", "Arka Babice", "Zagórzanka Zagórze", "Fablok Chrzanów", "Ciężkowianka Jaworzno", "Alwernia", "Trzebinia II", "Polonia Luszowice", "Korona Mętków", "LKS Żarki", "Wisła Jankowice", "Błyskawica Myślachowice", "Galicja Raciborowice", "TS Węgrzce", "Sportowiec Modlniczka", "Szreniawa Koszyce", "Błękitni II Modlnica", "Partyzant Dojazdów", "Bibiczanka Bibice", "Kosynierzy Łuczyce", "Jastrzębiec Książ Wielki", "Czarni 03 Grzegorzowice", "Nowa Wawrzynianka Wawrzeńczyce", "Juvenia Prandocin", "Zawisza Sulechów", "Podgórze Kraków", "Strażak-Pajda II Rączna", "Gwiazda Ściejowice", "Lotnik Kryspinów", "Orlęta Rudawa", "Kmita II Zabierzów", "Fairant Kraków", "Iskra Radwanowice", "Wisła Rząska", "Start Kamień", "Zieleńczanka II Zielonki", "Tęcza Piekary", "Potok Więckowice", "Sokół Rybna", "Pogoń II Kraków", "Trzebol Wielkie Drogi", "Kolejarz-Prokocim Kraków", "Tramwaj II Kraków", "Skawinka Skawina", "Dąbski Kraków", "Radziszowianka II Radziszów", "Nadwiślan Kraków", "Bieżanowianka Kraków", "Iskra Krzęcin", "Bratniak Kraków", "Dragoons Kraków", "Zwierzyniecki Kraków", "Pychowianka Kraków", "Cedronka Wola Radziszowska", "Topór Tenczyn", "Orzeł Nowa Wieś", "Tempo Rzeszotary", "Jordan Zakliczyn", "LKS Rudnik", "Pasternik Ochojno", "Górki Myślenice", "Dziecanovia Dziekanowice", "Wicher Stróża", "Clavia Świątniki Górne", "Beskid Tokarnia", "LKS Trzebunia", "Szczebel Lubień", "Skalnik Trzemeśnia", "Tadex-Pol Binczarowa", "Amator Paszyn", "Nawoj Nawojowa", "Polany-Berest", "Mszalnica Kamionka Wielka", "Victoria Witowice Dolne", "Zawada", "Chruślice Nowy Sącz", "Korona Beskidu Tylicz", "Grybovia Grybów", "KS Olimpik", "Orzeł Wojnarowa", "Jedność Nowy Sącz", "Hart Tęgoborze", "Orzeł Witkowice", "Hejnał Kęty", "Przeciszovia Przeciszów", "LKS Jawiszowice", "Pogórze Gierałtowice", "Strumień Polanka Wielka", "Soła Łęki", "Solavia Grojec", "Puls Broszkowice", "Unia Oświęcim II", "Soła Oświęcim", "Górnik Brzeszcze", "Zgoda Malec", "Zatorzanka Zator", "Wiatr Ludźmierz", "Wisła Czarny Dunajec II", "Lawina Spytkowice", "Bór Dębno", "Luboń Skomielna Biała", "Zawrat Bukowina Tatrzańska", "Unia Naprawa", "Gorc Ochotnica", "Jarmuta Szczawnica", "Granit Czarna Góra", "Skawianin Skawa", "Gronik Gronków", "Sokolica Krościenko", "Skalni Zaskale", "Szynwałd", "KS Rzuchowa", "Tarnovia II Tarnów", "Pogoria Pogórska Wola", "Orzeł Lisia Góra", "Koszyce Wielkie", "Wolania II Wola Rzędzińska", "Ciężkowianka Ciężkowice", "Zgłobice", "KS Radlna", "Olszynka Ołpiny", "Tuchovia II Tuchów", "Wierzchosławice II", "Pogórze Pleśna", "Astra Spytkowice", "Dąb Tomice", "Dąb Paszkówka", "Nadwiślanka Brzeźnica", "Sokół Przytkowice", "Burza Roczyny", "Orzeł Wieprz", "Skawa II Wadowice", "Wisła Łączany", "Borowik Bachowice", "Sosnowianka Stanisław", "Wikliniarz Woźniki", "Znicz Sułkowice Bolęcina", "Amator Babica", "Nadwiślanka Nowe Brzesko", "Zryw Szarów", "Strażak Kokotów", "Czarni Staniątki", "Piast Łapanów", "Sygneczów", "Górnik II Wieliczka", "Ledniczanka", "Czarnochowice", "Dąb Zabierzów Bocheński", "Wilga Golkowice", "Start Brzezie", "Błyskawica Wyciąże", "Tęcza Słomiróg", "Radgoszcz", "Pawęzów", "Dąbrovia II", "Dunajec Konary", "Ava Grądy", "Luszowice", "Polan Żabno II", "Brzoza Brzezówka", "Strażak Karsy", "Wolania Wola Żelichowska", "Unia Niedomice", "KS Niwka", "Wola Radłowska", "Łukovia Łukowa", "Słomka Siekierczyna", "Orkan Szczyrzyc", "Starówka Stara Wieś", "Zenit Kasinka Mała", "Płomień Limanowa", "Uran Łukowica", "KS Szyk", "Dobrzanka Dobra", "Laskovia Laskowa", "AKS Ujanowice", "Zalesianka Zalesie", "Krokus Przyszowa", "Gorce Kamienica", "Jałowiec Stryszawa", "BCS Zawoja", "Strzelec Budzów", "Żarek Barwałd Górny", "Lachy Lachowice", "Garbarz Zembrzyce", "Jastrzębianka Jastrzębia", "Tempo II Białka", "Korona Skawinki", "Cedron Brody", "Halniak II Maków Podhalański", "Leńczanka Leńcze", "Chełm Stryszów", "Moszczanka Moszczenica", "Sokół Staszkówka", "KS Ropa", "KS Bobowa", "Olimpijczyk Racławice", "Biała Brunary", "LKS Łużna", "LKS Szymbark", "LKS Bystra", "LKS Wójtowa", "Ogień Sękowa", "Nafta Kryg", "Błyskawica Proszówki", "Spółdzielca Grabno", "Orzeł Dębno", "Orzeł Cikowice", "Rylovia Rylowa", "Jadowniczanka Jadowniki", "Szreniawa Nowy Wiśnicz", "Tymon Tymowa", "Beskid Żegocina", "Sokół Borzęcin", "Czarni Kobyle", "Wiślanie Wola Przemykowska", "Sokół Maszkienice", "Płomień Kościelec", "Piliczanka Pilica", "Jutrzenka Giebułtów", "Ekler Żel-Bet Baranówka", "Pogoń Miechów", "Zelków", "MKS Proszowianka", "Prądniczanka Kraków", "Przemsza Klucze", "Orzeł Bębło", "Niedźwiedź", "Spójnia Osiek-Zimnodół-Zawada", "Przebój II Wolbrom", "Spartak Charsznica", "Clepardia Kraków", "Strażak-Pajda Rączna", "Orzeł Piaski Wielkie Kraków", "Tramwaj Kraków", "Bronowianka Kraków", "Liszczanka Liszki", "Grębałowianka Kraków", "Płomień Kostrze", "Piast Wołowice", "Zieleńczanka Zielonki", "Borek Kraków", "Kaszowianka Kaszów", "Wanda Kraków", "Pogoń Kraków", "Górnik Wieliczka", "Raba Dobczyce", "Gdovia Gdów", "Węgrzcanka Węgrzce Wielkie", "Wolni Kłaj", "Gwiazda Brzegi", "Iskra Zakrzów", "Złomex Branice", "Wilga Koźmice Wielkie", "Wiarusy Igołomia", "Śledziejowice", "Gościbia Sułkowice", "Błękitni Bodzanów", "Piłkarz Podłęże", "Zyndram Łącko", "Korzenna", "Zagórzany", "Skalnik Kamionka Wielka", "Sokół Stary Sącz", "Podhalanin Biecz", "Biegoniczanka", "Zawisza Rożnów", "Helena Nowy Sącz", "Kobylanka", "Budowlani Jazowsko", "Uście Gorlickie", "Barciczanka Barcice", "Dąbrovia Wielogłowy", "Harnaś Tymbark", "Babia Góra Lipnica Wielka", "KS Zakopane", "Jordan Jordanów", "Huragan Waksmund", "Wierchy Rabka-Zdrój", "Jodłownik", "Orkan Raba Wyżna", "Wierchy Pasierbiec", "Orkan Niedźwiedź", "Szaflary", "Czarni Czarny Dunajec", "Lubań Tylmanowa", "Dunajec Zakliczyn", "GKS Wierzchosławice", "Dunajec Zbylitowska Góra", "GKS Gromnik", "Tuchovia Tuchów", "Ikar Odporyszów", "Zorza Zaczarnie", "Ładna", "Radłovia Radłów", "Iskra Dąbrówki", "Łęgovia", "Wisła Szczucin", "Skrzyszów", "Okocimski Brzesko", "Cyrhla Krzczonów", "Jawor Jawornik", "Iskra Brzączowice", "Wisła Borusowa", "Mędrzechów", "Wójcina", "Ikar Odporyszów II", "Olesno", "Brzoza Brzezówka II", "Orzeł Miechowice Małe", "Czarni Smęgorzów", "Dunajec Ujście Jezuickie", "Łęgovia II", "Wisła Szczucin II", "Olimpia Biskupice", "Polonia Kłyż", "Wietrzychowice", "Kłos Słupiec", "Zalipie", "Powiśle Bolesław", "Milenium Radziemice", "Michałowianka II Michałowice", "Orzeł Iwanowice", "Polanowice", "Czapla Czaple Małe", "Słomniczanka Słomniki", "Niedźwiedź II", "Novi Narama", "Strażak Goszcza", "Sparta Skrzeszowice", "Lesisko Kraków", "Trątnowianka Trątnowice", "Cobra Wężerów", "Olimpia Czaple Wielkie", "Agricola Klimontów", "Wierzbowianka Wierzbno", "Piast Czchów", "Kłos Łysa Góra", "Start 77 Biadoliny Szlacheckie", "Zryw Wielka Wieś", "Victoria Bielcza", "Jadowniczanka II Jadowniki", "Iskra Łęki", "Jastrząb Łoniowa", "Spółdzielca II Grabno", "Orzeł Stróże", "Pagen II Gnojnik", "Jasień", "Błękitni Przyborów", "Temida Złota", "Orlik Szczurowa", "Victoria Jaworzno II", "MKS Libiąż", "Victoria Zalas", "Sankowia Sanka", "Tempo Płaza", "Wolanka Wola Filipowska", "Korona Lgota", "Zgoda Byczyna Jaworzno", "Jutrzenka Ostrężnica", "Sprin Regulice", "Promyk Bolęcin", "Nadwiślanka Okleśna II", "Zryw Brodła", "Alwernia II", "Świniarsko", "Piątkowa Łęg", "Orzeł Ptaszkowa", "Zabełcze Nowy Sącz", "Zamczysko Marcinkowice", "Ogniwo Piwniczna-Zdrój", "Przydonica", "Wicher Mogilno", "Królovia Królowa Górna", "Zawada II", "KPT Nawojowa", "Galicja Nowy Sącz", "Łęka", "Górka Szczereż", "Żubr Gawłówek", "Sanka Łąkta Górna", "Borek", "Tarnavia", "Promień Mikluszowice", "Gryf Chronów", "GKS II Drwinia", "Raba Niedary", "Trzciana II 2000", "Korona Brzesko", "Polonia Wyżyce", "Raba II Książnice", "Bratucice", "Wawel Kraków", "Płomień II Kostrze Kraków", "Opatkowianka Kraków", "Bieżanowianka II Kraków", "Rzozovia Rzozów", "Kolejarz-Prokocim II Kraków", "Nadwiślan II Kraków", "Złote Piaski Kraków", "Albertus Kraków", "Prądniczanka II Kraków", "Borkowianka Borek Szlachecki", "Krakus Swoszowice Kraków", "AM Cracovia", "Orzeł Radocza", "Relaks Wysoka", "Burza II Roczyny", "Victoria Nidek", "Leskowiec Rzyki", "Gronie Zagórnik", "Przełęcz Kossowa", "Gród Grodzisko", "Sokół Frydrychowice", "Płomień Sosnowice", "Iskra Klecza", "Zaskawianka Wadowice", "Skawa Jaroszowice", "Targowianka Targowisko", "Sokół Chorągwica", "Naprzód Ochmanów", "Czarnochowice II", "Rożnowa", "Wiarusy II Igołomia", "Gwiazda II Brzegi", "Batory Wola Batorska", "Gdovia II Gdów", "Contra Sułków", "Wieliczanka Wieliczka", "Śledziejowice II", "Zieloni Niegowić", "Bronowicki Kraków", "Wisła Jeziorany", "Dragon Szczyglice", "Maszycanka Maszyce", "Górzanka Nawojowa Góra", "Piast II Wołowice", "Iskra Czułów", "Tonianka Kraków", "Niegoszowianka Niegoszowice", "Topór Aleksandrowice", "Błękitni Czułówek", "Płomień Cholerzyn", "Lokomotiv Chabówka", "Jordan Jordanów II", "Lepietnica Klikuszowa", "Janosik Sieniawa", "Orawa Jabłonka II", "For Fun Lipnica Wielka", "Skałka Rogoźnik", "Podgórki Krauszów", "Babia Góra Lipnica Wielka II", "Szarotka Rokiciny Podhalańskie", "Topór Toporzysko", "Delta Pieniążkowice", "Wierchy Lasek", "Spisz Krempachy", "Orzeł Niedzica", "Szczyt Murzasichle", "Szaflary II", "Przełęcz Łopuszna", "Łęgi Nowa Biała", "Spływ Sromowce Wyżne", "Biali Biały Dunajec", "Dunajec Ostrowsko", "Zor Frydman", "GKS Łapsze Niżne", "Błyskawica Marcówka", "Grom Grzechynia", "Huragan Skawica", "Zryw Lanckorona", "Dąb Sidzina", "Żarek Stronie", "Jubilat Izdebnik", "Bienia Bieńkówka", "Czarni Koziniec", "Olimpia Zebrzydowice", "Spartak Skawce", "Świt Osielec", "Śnieżnica Kasina Wielka", "Turbacz II Mszana Dolna", "Olimpia Pisarzowa", "Harnaś II Tymbark", "Stradomka Skrzydlna", "Mordarka", "Rupniów", "Rybie", "Witów Mszana Górna", "Płomień II Limanowa", "Krokus II Przyszowa", "Sygnał Włosienica", "Bulowice", "Hejnał Kęty II", "Zaborzanka Zaborze", "Chełmek II", "Korona Harmęże", "Palczowice", "Piotrowice", "Iskra Brzezinka", "Przeciszovia Przeciszów II", "Dunajec Mikołajowice", "Śmigno", "Olimpia Wojnicz", "Victoria Koszyce Małe", "Iskra Tarnów", "English Football Zakliczyn", "Błękitni 1947 Tarnów", "Koszyce Wielkie II", "Westovia Tarnów", "Dunajec II Zbylitowska Góra", "Siemiechów", "Ryglice", "Skrzyszów II", "Liwocz Szerzyny", "Alfa Siedliska", "Olszyny", "Rzepiennik Strzyżewski", "Tarnowiec", "Łękawica", "Szynwałd II"], "okr": ["Brzezina Osiek", "LKS Gorzów", "Unia Oświęcim", "Babia Góra Sucha Beskidzka", "Halniak Maków Podhalański", "Olimpia Chocznia", "Kalwarianka II Kalwaria Zebrzydowska", "Żuraw Krzeszów", "Rajsko", "Skawa Wadowice", "Naroże Juszczyn", "Halniak Targanice", "Tęcza Tenczynek", "Poręba Wielka", "Huragan Inwałd", "Bystra Podhalańska"], "klb": ["Lubomir Wiśniowa", "Karpaty Siepraw", "Zielonka Wrząsowice", "Hejnał Krzyszkowice", "Staw Polanka", "Mogilany", "Sęp Droginia", "Elektron Dobczyce", "Iskra Głogoczów", "Radwan Skomielna Czarna", "Sokół Borzęta", "Jordan II Zakliczyn", "Rokita Kornatka", "Grodzisko Raciechowice"]}, "swk": {"iv": ["Arka Pawłów", "Orlęta Kielce", "Sparta Kazimierza Wielka", "GKS Nowiny", "Victoria 2015 Skalbmierz", "Neptun Końskie", "Spartakus Daleszyce", "OKS Opatów", "GKS Rudki", "Korona Kielce II", "Klimontowianka Klimontów", "Alit Ożarów", "Korona Kielce III", "Wicher Miedziana Góra", "Wierna Małogoszcz", "Granat Skarżysko-Kamienna", "Hetman Włoszczowa", "Orlicz Suchedniów"], "okr": ["Nida Pińczów", "Partyzant Radoszyce", "Łysica Bodzentyn", "Góral Górno", "Klonówka Masłów", "Unia Sędziszów", "Olimpia-Pogoń Staszów", "Wisła Sandomierz", "Astra Piekoszów", "Star II Starachowice", "Kamienna Brody", "Lechia Strawczyn", "LZS Samborzec", "Zenit Chmielnik", "Partyzant Wodzisław", "Victoria Mniów"], "kla": ["Baszta Rytwiany", "KSZO 1929 II Ostrowiec Świętokrzyski", "Baćkowice", "Stal Kunów", "Czarni II Połaniec", "GKS Wojciechowice", "Piast Osiek", "Zryw Zbigniewice", "Sparta Dwikozy", "Tarłów", "Instal Michałów", "Hubal Linów", "Zorza Tempo Pacanów"], "xtra": ["Gród Ćmińsk", "Fałków", "Nidzianka Bieliny", "Zryw 2021 Łopuszno", "Dziki Skarżysko-Kamienna", "Moravia Kopalnia II Morawica", "Skała Tumlin", "Polonia Białogon Kielce", "Sokół-Nordkalk Górnik Rykoszyn", "Smyków", "Płomień Wólka Kłucka", "Granat Borki", "Płomień Oleszno", "Polanie Pierzchnica", "Wisła Nowy Korczyn", "Gród Wiślica", "Zryw Skroniów", "Nida Sobków", "Bucovia Bukowa", "Piaskowianka Piaski", "Piast Stopnica", "Bolmin", "Nidzica Dobiesławice", "Nida Oksa", "Orlicz II Suchedniów", "Spartakus II Daleszyce", "Neptun II Końskie", "Lechia II Strawczyn", "Tęcza Gowarczów", "AZS Politechnika Świętokrzyska Kielce", "Wodnik Styków", "Topspin Promnik", "Wicher II Miedziana Góra", "Radiators Stąporków", "Samson Samsonów", "Łączna", "Imielno", "Dąb Nagłowice", "GKS Solec-Zdrój", "Strzelec Chroberz", "AKS 1947 II Busko-Zdrój", "Czarnocin", "Start Słupia Jędrzejowska", "Zieleń Żelisławice", "Wierna II Małogoszcz"], "klb": ["Dolomit Bogoria", "Marol Jacentów", "ŁKS Łagów", "Agricola Łoniów", "Klimontowianka II Klimontów", "GTS Raków", "Sparta Koniemłoty", "KSZO 1929 III Ostrowiec Świętokrzyski", "Koprzywianka Koprzywnica", "GKS Świniary", "Cukrownik Włostów", "GKS Iwaniska", "Polesie Wiązownica", "Obrazów"]}, "sl": {"iv": ["Unia Turza Śląska", "Ruch Chorzów II", "Podbeskidzie Bielsko-Biała II", "Ruch Radzionków", "GKS GieKSa Katowice II", "Przemsza Siewierz", "MRKS Czechowice-Dziedzice", "Polonia Łaziska Górne", "Decor Bełk", "GKS Szombierki Bytom", "Spójnia Landek-Jasienica", "Drama Zbrosławice", "Podlesianka Katowice", "Kuźnia Ustroń", "Piast Gliwice II", "Gwarek Tarnowskie Góry", "Rozwój Katowice", "Victoria Kosmos Częstochowa"], "kla": ["KS Pietraszyn", "Buk Rudy", "Naprzód 32 Syrynia", "Gamów", "Brax Ton Raszczyce", "Grzegorzowice", "Studzienna Racibórz", "Lyski", "Owsiszcze", "Tworków II", "Start Pietrowice Wielkie", "Czarni Nowa Wieś", "Zameczek Czernica", "Rozwój Bełsznica"], "xtra": ["Naprzód 37 Krzyżkowice", "Wypoczynek Buków", "Naprzód Żernica", "Wilki Wilcza", "Tęcza Wielowieś", "94 Rachowice", "Gwarek Zabrze", "Sokół Łany Wielkie", "Gwarek II Ornontowice", "Jedność 32 Przyszowice II", "AP Team Gliwice", "Ruch Kozłów", "MKS Zaborze", "Młodość Rudno", "Ślązak Bycina", "Sośnica II Gliwice", "Burza II Borowa Wieś", "Orzeł Stanica", "Rekord III Bielsko-Biała", "Żar Międzybrodzie", "Soła Kobiernice", "Sokół Zabrzeg", "KS Bystra", "Zapora Wapienica", "Nacomi Wilkowice", "Zapora Porąbka", "Ligota Centrum", "Pionier Pisarzowice", "Czaniec II", "Drzewiarz Jasienica", "Orzeł Kozy", "Zamek Grodziec", "Andaluzja Brzozowice-Kamień", "STS Czarni Sucha Góra", "Przyszłość Chechło Nowe", "Rozbark Bytom", "Piast Ożarowice", "Czarni Kozłowa Góra", "Nitron Krupski Młyn", "Sokół Zbrosławice", "Gwarek II Tarnowskie Góry", "Sokół Orzech", "Orzeł II Miedary", "Orzeł Nakło Śląskie", "Tempo Stolarzowice", "Górnik II Bobrowniki Śląskie", "Pogoń Kamyk", "Liswarta Popów", "Płomień Czarny Las", "Grom Cykarzew", "Metal Rzeki Wielkie", "Ajaks Częstochowa", "Alkas Aleksandria", "Olimpia Truskolasy", "Naprzód Ostrowy", "Kmicic Kruszyna", "Zjednoczeni Kalej Szarlejka", "Okszа Łobodno", "Błękitni Libidza", "Sokół Wręczyca", "Jura Niegowa", "Czarni Starcza", "Sparta Szczekociny", "Warta Mstów", "Piast Przyrów", "Biała Gwiazda Krasice", "Zieloni II Żarki", "Start Soborzyce", "Olimpia Bocar Huta Stara", "Grom Poczesna", "Dąbrowianka", "Sokół Olsztyn", "Pilica II Koniecpol", "Skalniak Kroczyce", "Orzeł Psary-Babienica", "Mechanik Kochcice", "Liswarta Lisów", "Śląsk Koszęcin", "Błękitni Herby", "Płomień Przystajń", "Victoria Strzebiń", "Sparta Toszek", "Tajfun Harbułtowice", "Orzeł Pawonków", "Sieraków Śląski", "MLKS Woźniki", "Unia Lisowice", "Rybak Ciasna", "Kończyce Małe", "99 Pruchna", "Błękitni Pierściec", "Beskid Brenna", "Piast Cieszyn", "Spójnia Zebrzydowice", "Błyskawica Kończyce Wielkie", "Iskra Iskrzyczyn", "Olimpia 1948 Goleszów", "Nierodzim", "Olza Pogwizdów", "Strażak Pielgrzymowice", "Zryw Bąków", "Pogórze II", "Akademia 2012 Jaworzno", "AKS 1917 Niwka Sosnowiec", "Łazowianka Łazy", "Iskra Psary", "Grodziec Będzin", "Łagisza", "CKS II Czeladź", "Zagłębie Dąbrowa Górnicza", "KP Sarnów", "Jedność Strzyżowice", "Źródło Kromołów", "Sławków", "Górnik II Wojkowice", "Zew Sosnowiec", "Unia Bieruń Stary", "Akademia SMS Tychy", "Polonia Międzyrzecze", "Stal Chełm Śląski", "Siódemka Tychy", "Znicz Jankowice", "Krupiński Suszec", "Gardawice", "Sokół Wola", "Frydek", "Rudołtowice-Ćwiklice", "Czułowianka Tychy", "Niepokorni Orzesze", "Studzienice", "Koszarawa Żywiec", "Góral 1956 Żywiec", "Magura Bystra", "Stal-Śrubiarnia Żywiec II", "Świt Cięcina", "Sopotnia", "Metal Żabnica", "Skrzyczne Lipowa", "Beskid Gilowice-Rychwałd", "Soła Rajcza", "Radziechowy-Wieprz II", "Magórka Czernichów", "Grapa Trzebinia", "MK Górnik Katowice", "Grunwald Ruda Śląska", "Sparta II Katowice", "Naprzód Lipiny", "Slavia Ruda Śląska", "Józefka Chorzów", "Jastrząb II Bielszowice", "Górnik Wesoła", "Hetman 22 Katowice", "Kamionka Mikołów", "Strażak Mikołów", "Szopienice", "MKS Czerwionka", "Naprzód-23 Rydułtowy", "Górnik Boguszowice", "Płomień Czuchów", "Szczerbice", "KP Kamień", "Jedność Jejkowice", "Rymer Rybnik", "Jedność Grabownia", "Płomień Ochojec", "Dąb Gaszowice II", "MKS 32 Radziejów-Popielów", "Polonia Marklowice", "KS 27 Gołkowice", "Polonia Łaziska", "Olza Godów", "Baranowice-Żory", "Płomień Połomia", "Orzeł Jankowice", "Gwiazda Skrzyszów", "SKF Rowień", "Granica Ruptawa", "Borowik Szczejkowice", "Wicher Wilchwy", "Walka Zabrze", "Warta Kamienskie Młyny", "Skra Częstochowa Amator Golce", "Zalchem Znicz Kłobuck", "Myszków", "Stradom Częstochowa", "Warta Poraj", "Jedność Boronów", "Lotnik Kościelec", "Sparta Lubliniec", "Płomień Lgota Mała", "Unia Kalety", "Panki", "Kamienica Polska", "Promień Glinica", "Lot Konopiska", "Liswarta II Krzepice", "Sparta Żory", "Unia Racibórz", "Unia Turza Śląska II", "Czarni Gorzyce", "Przyszłość Rogów", "Górnik Radlin", "Ruch Stanowice", "Sokół Chwałęcice", "Silesia Lubomia", "1908 Nędza", "Naprzód Czyżowice", "Krzyżanowice", "Kolejarz Chałupki", "1905 Krzanowice", "Naprzód Boruciń", "Dąb Gaszowice", "Górnik Wojkowice", "Ostoja Żelisławice", "Niwy Brudzowice", "Siemianowiczanka", "Warta Zawiercie", "GieKSa III Katowice", "Przemsza Dąbrowa Górnicza", "Unia Kosztowy", "Stadion Śląski Chorzów", "Unia Ząbkowice", "Pogoń Imielin", "Wawel Wirek", "Górnik Sosnowiec", "Cyklon Rogoźnik", "Jastrząb Bielszowice", "Urania Ruda Śląska", "Iskra Pszczyna", "Fortuna Wyry", "Iskra Rybarzowice", "Wisła Wielka", "Bestwinka", "Ogrodnik Tychy", "Rotuz Bronów", "ZET Tychy", "GTS Bojszowy", "Podbeskidzie III Bielsko-Biała", "Juwe Tychy-Jaroszowice", "Wilamowiczanka", "Czarni Jaworze", "Bestwina", "Piast Gol Bieruń", "Łąka", "Sokół Słotwina", "Podhalanka Milówka", "Bory Pietrzykowice", "Radziechowy-Wieprz", "Victoria Hażlach", "Maksymilian Cisiec", "Pogórze", "Wiślańskie Stowarzyszenie Sportowe", "Wisła Strumień", "Orzeł Łękawica", "Leśna", "Smrek Ślemień", "Cukrownik Chybie", "Strażak Dębowiec", "Rekord II Bielsko-Biała", "Czaniec", "Panattoni Goczałkowice-Zdrój II", "Start Mszana", "Tworków", "Forteca Świerklany", "Stal-Śrubiarnia Żywiec", "Tempo Puńców", "Beskid Skoczów", "Błyskawica Drogomyśl", "Stal Bielsko-Biała", "MKS Lędziny", "Pasjonat Dankowice", "Góral Istebna", "Pniówek 74 Pawłowice", "Oksza Łobodno", "Płomień Kobyla", "Cyprzanów", "Żyglin", "Orzeł Bobrowniki", "Tęcza Zendek", "Rodło Górniki", "Rozbark II Bytom", "Unia Świerklaniec", "Orzeł Biały II Piekary Śląskie", "Nadzieja Bytom", "Naprzód Wieszowa", "Czarni II Kozłowa Góra", "Unia II Strzybnica", "Iskra Połomia", "Silesia II Miechowice", "Zgoda Repty", "Orzeł Koty", "Sparta II Lubliniec", "Płomień Łagiewniki Wielkie", "Unia II Kalety", "Zieloni Zborowskie", "Rozwój Olszyna", "Ruch Kochanowice", "Promień II Glinica", "Unia Lubecko", "Żwirex Hadra", "Sparta II Tworóg", "Wierzbie", "Pokój Sadów", "Dragon Rusinowice", "Ruch III Chorzów", "Siemianowiczanka II", "Ruch Chorzów UKS", "Naprzód II Lipiny", "Lechia 06 Mysłowice", "Pogoń II Imielin", "1. FC Katowice", "APN Siemianowice Śląskie", "Śląsk II Demarko Świętochłowice", "Demon Świętochłowice", "Górnik 09 Mysłowice", "Podlesianka II Katowice", "Groń Bujaków", "Bestwinka II", "Słowian Łodygowice", "Wilamowiczanka II", "Bystra II", "Beskid Godziszka", "Przełom Kaniów", "Sokół Buczkowice", "Czarni Jaworze II", "Sokół Zabrzeg II", "Ligota Centrum II", "Unia II Rędziny", "Maraton Waleńczów", "Huragan Jezioro", "Płomień Częstochowa", "Raków III Częstochowa", "Lotnik II Kościelec", "Piast Lubojna", "Stradom II Częstochowa", "Sparta Nowa Wieś", "Grom Miedźno", "Warta Pławno", "Polonia-Unia Widzów", "Iskra Mokrzesz", "Kotowice", "GKS Koziegłowy", "Orkan Rzerzęczyce", "Orły Kusięta", "Sparta II Szczekociny", "Orkan 1936 Rzerzęczyce", "Złoty Potok"], "okr": ["Polonia Bytom II", "Concordia Knurów", "Sparta Zabrze", "Victoria Pilchowice", "Orzeł Biały Piekary Śląskie", "Tarnowiczanka", "Burza Borowa Wieś", "Ruch Radzionków II", "Olimpia Boruszowice", "Górnik Bobrowniki Śląskie", "Unia Strzybnica", "ŁTS Łabędy", "Silesia Miechowice", "Sośnica Gliwice", "Carbo Gliwice", "Tempo Paniówki"], "v": ["Gwarek Ornontowice", "Zagłębie Sosnowiec II", "Pilica Koniecpol", "CKS Czeladź", "Górnik Piaski", "Orzeł Miedary", "Sarmacja Będzin", "Unia Rędziny", "Odra Miasteczko Śląskie", "Liswarta Krzepice", "Śląsk Demarko Świętochłowice", "Unia Dąbrowa Górnicza", "AKS Mikołów", "Jedność 32 Przyszowice", "Start Sierakowice", "Zieloni Żarki"], "klb": ["07 Markowice", "Pawłów", "Zwonowice", "Zgoda Zawada Książęca", "Górnik Pszów", "Ruda Kozielska", "Ocice Racibórz", "Unia II Racibórz", "Przyszłość II Rogów", "Wojnowice", "Stal Kuźnia Raciborska", "Naprzód 46 Zawada", "Kornowac", "Zabełków"]}, "maz": {"iv": ["MKS Piaseczno", "Polonia Warszawa II", "MKS Podlasie Sokołów Podlaski", "Legionovia Legionowo", "RKS Ursus Warszawa", "Makowianka Maków Mazowiecki", "Hutnik Warszawa", "Mszczonowianka Mszczonów", "Talent Warszawa", "Broń Radom", "Oskar Przysucha", "Błonianka Błonie", "Mazur Karczew", "Enea Energia Kozienice", "Victoria Sulejówek", "Nadnarwianka Pułtusk", "KS Łomianki", "MKS Przasnysz"], "kla": ["Sona Nowe Miasto", "Makowianka II Maków Mazowiecki", "Wkra Bieżuń", "Orz Goworowo", "Wkra Cieksyn", "Wkra Sochocin", "MKS II Przasnysz", "Aldo Bartnik Myszyniec", "GUKS Krasnosielc", "Żbik II Nasielsk", "Wkra Radzanów", "Wymakracz Długosiodło", "Iskra Krasne", "Płońska Akademia Futbolu II"], "xtra": ["Zawisza Sienno", "Iskra Gózd", "Skaryszewianka", "Akcja Jastrzębia", "Magnuszew", "Legion Głowaczów", "Postęp Łaziska", "Gracja Tczów II", "Zwolenianka Zwoleń", "Chomentów", "Proch Pionki II", "Jastrząb", "Maków", "Stanisławice", "Pilica Nowe Miasto", "Orzeł Gielniów", "Powała Taczów", "MKS Wyśmierzyce", "Promna II", "Jaguar Wolanów", "Blask Odrzywół", "Potworów", "Stara Błotnica", "RuszCovia Borkowice", "GKS Belsk Duży", "Sadownik Błędów", "Zorza Kowala", "Wysokin", "Zorza Sterdyń", "GKS Andrzejewo", "GKS Dobre", "Tygrys II Huta Mińska", "Jabłonianka Jabłonna Lacka", "Kosovia Kosów Lacki", "Hutnik Huta Czechy", "Amazonka Wiśniew", "Tajfun Jartypory", "Olimpia Latowicz", "Jutrzenka Cegłów", "Iskra Zaręby Kościelne", "Błękitni Stoczek", "Grodzisk Krzymosze", "Tornado Dobczyn", "Sokół II Serock", "ŁKS Łochów", "Mazur II Radzymin", "Płudy Warszawa", "Bóbr Tłuszcz", "Inter Warszawa", "AP FFK", "Lider Zakroczym", "Łomianki II", "Dąb Wieliszew", "Orły II Zielonka", "Nadbużanka Słopsk", "Ryś Laski", "Józefovia II Józefów", "Start Otwock", "Wisła Dziecinów", "Mazur II Karczew", "Drukarz II Warszawa", "Vulcan Wólka Mlądzka", "Promnik Gończyce", "EsKadra II Warszawa", "Amur Wilga", "Wilga II Garwolin", "Radość Warszawa", "Orzeł Parysów", "Targówek", "Glinianka", "MKS Piaseczno II", "Ursus III Warszawa", "Przyszłość Włochy", "Hubertus Zalesie Górne", "Perła II Szczaki-Złotokłos", "Olimpia Warszawa", "Sparta Jazgarzew", "Sarmata Warszawa", "Progres Warszawa", "Victoria Głosków", "KS Raszyn", "Farmacja Tarchomin", "Orzeł II Baniocha", "Świt Warszawa", "Żyrardowianka II", "AMT Nowa Wieś", "Wrzos Międzyborów", "Orzeł Nadarzyn", "Naprzód Brwinów", "Naprzód II Zielonki", "Chlebnia II", "FC Komorów", "GTS Grodzisk Mazowiecki", "Zaborowianka", "Błękitni Korytów", "Milan Milanówek", "Osuchów", "Ołtarzew", "Orkan Sochaczew", "Świt Staroźreby", "Skra Drobin", "Błękitni Raciąż", "Wisła Główina", "Stoczniowiec Płock II", "Zorza Szczawin", "Błyskawica Lucień", "GKS Góra", "Huragan Bodzanów", "Pogoń Słupia", "Unia Czermno", "Szydłowianka", "Promna", "Mazowsze Grójec", "Enea Energia Kozienice II", "Warka", "Polonia Iłża", "Sokół Przytyk", "Stromiec", "Centrum Radom", "Iłżanka Kazanów", "Gracja Tczów", "Orzeł Wierzbica", "Młodzik-18", "Oronka Orońsko", "Zodiak Sucha", "Królewscy Jedlnia", "Mazovia II Mińsk Mazowiecki", "Watra Mrozy", "Naprzód Skórzec", "Zryw Sobolew", "Fenix Siennica", "Orzeł Unin", "Gołąbek", "MKS Małkinia", "Victoria Kałuszyn", "Wilga Miastków Kościelny", "Sęp Żelechów", "Podlasie II Sokołów Podlaski", "Jastrząb Żeliszew", "ŁDK Łosice", "Płomień Dębe Wielkie", "Czarni Węgrów", "Mazur Radzymin", "Advit Wiązowna", "EsKadra Warszawa", "Orły Zielonka", "Delta Warszawa", "Talent II Warszawa", "Legionovia II Legionowo", "Victoria II Sulejówek", "Ząbkovia II Ząbki", "Świt II Nowy Dwór Mazowiecki", "Ślimak Halinów", "KS Wesoła", "Grom Warszawa", "Madziar Nieporęt", "Agape Białołęka", "Hutnik II Warszawa", "Polonia III Warszawa", "Okęcie", "Piast Piastów", "Laura Chylice", "Teresin", "Partyzant Leszno", "Promyk Nowa Sucha", "Orzeł Kampinos", "Jedność Żabieniec", "GKS Podolszyn", "SEMP Ursynów", "Pogoń II Grodzisk Mazowiecki", "Korona Góra Kalwaria", "Orzeł Baniocha", "Unia Warszawa", "City Wilanów", "Amator Maszewo", "Delta Słupno", "Mazur Gostynin", "Polonia Radzanowo", "Sparta Mochowo", "Stoczniowiec Płock", "Lwówianka Lwówek", "Unia Iłów", "Szopen Sanniki", "Skrwa Łukomie", "Zryw Bielsk", "Wicher Cieszewo", "Stegny Wyszogród", "Start Proboszczewice", "Józefovia Józefów", "Wilga Garwolin", "Pilica Białobrzegi", "Żyrardowianka", "Ursus II Warszawa", "Drogowiec Jedlińsk", "Radomiak II Radom", "Jodła Jedlnia-Letnisko", "Powiślanka Lipsko", "Tygrys Huta Mińska", "STF Champion", "Proch Pionki", "Chlebnia", "Perła Złotokłos", "Pogoń II Siedlce", "Wektra Zbuczyn", "Hubal Chlewiska", "MKKS Błędów", "Akcja Jastrzębia II", "Mogielanka Mogielnica", "Strażak Wielogóra", "Iskra Zbrosza Duża", "Legion Głowaczów II", "Chojniak Wieniawa", "Pilica Białobrzegi II", "Zorza Klwów", "Młode Wilki Radzanów", "Lesznowola", "Jedlanka", "Kraska Jasieniec", "Głuchów", "Zły Praga Warszawa", "Pahonia Warszawa", "SEMP III Ursynów", "Bianconeri Warszawa", "Amigos Warszawa", "Żoliborz Warszawa", "Radość II Warszawa", "Marymont Warszawa", "Unia II Warszawa", "Real Varsovia", "Warszawiak", "Sparta Marki", "Jedność Warszawa", "Mewa II Krubin", "Impuls Warszawa", "Błyskawica Warszawa", "Polonez Warszawa", "Kamionek", "Witolin Warszawa", "AP Deyna", "ASzWoj Rembertów", "Wesoła II", "Torpedo Mokotów", "Piorun Warszawa", "Grochovia Warszawa", "Victoria Zerzeń", "Legia Soccer Schools Warszawa", "Targówek II", "Orlęta Baboszewo", "Boruta 95 Kuczbork", "Olimp Ciechanów", "Wieczfnianka Wieczfnia", "Gryf Kownaty Żędowe", "Korona Karolinowo", "GKS Świerczе", "Mazur Ojrzeń", "Tamka Dzierzgowo", "GKS Gumino", "Żak Szreńsk", "Jutrzenka Unieck", "Orkan Sochaczew II", "Wisła Nowy Duninów", "Gotard Rybno", "Orzeł Goleszyn", "Zjednoczeni Bulkowo", "Mazur Gostynin II", "Sparta Miszewo", "Sparta Mochowo II", "Szopen Sanniki II", "Spójnia Mała Wieś", "Delta Słupno II", "Ciółkowo", "Czosnów United", "Mewa Krubin", "Agape II Białołęka", "Victoria Warszawa", "Impet Łajski", "Lotnisko Modlin", "Wisła Jabłonna", "KP Rządza", "Wkra Pomiechówek", "Dąb II Wieliszew", "Rotavia Stanisławów", "Pensylwania", "Orły Klembów", "Huragan II Wołomin", "Wicher II Kobyłka", "Marcovia II Marki", "Korona Jadów", "SEMP II Ursynów", "Mazur III Radzymin", "Rząśnik", "Tornado II Dobczyn", "Inter II Warszawa", "Advit II Wiązowna", "Promnik Łaskarzew", "Korona II Góra Kalwaria", "Sokół Kołbiel", "Bór Regut", "Nadstal Krzaki Czaplinkowskie", "Wisła Maciejowice", "Sobienie-Jeziory", "Burza Pilawa", "Orzeł II Unin", "Start II Otwock", "Puznówka 1996", "STF Champion II", "Tarczyn", "Mirków", "Jedność II Żabieniec", "Urzecze Gassy", "MKS Piaseczno III", "Walka Kosów", "GKS Chynów", "Sparta II Jazgarzew", "Jeziorka Prażmów", "Grom Prace Małe", "Victoria II Głosków", "Ożarowianka II Ożarów Mazowiecki", "Ursus IV Warszawa", "Błonianka II", "Przyszłość II Włochy", "Polonia IV Warszawa", "Okęcie II Warszawa", "Piast II Piastów", "FC Płochocin", "Borzęcin", "Passovia Pass", "AMT Anprel II Nowa Wieś", "Skra 1921 Warszawa", "Bzura Chodaków", "Guzovia Guzów", "Partyzant II Leszno", "Pogoń III Grodzisk Mazowiecki", "Mszczonowianka II", "Tur Jaktorów", "Promyk II Nowa Sucha", "Milan II Milanówek", "Orion Cegłów", "Relax Radziwiłłów", "Piast Feliksów", "Orzeł II Kampinos", "FC 2012 Różan", "Świt Baranowo", "GKS Łyse", "Wąsewo", "Football Dreams Passion Ostrów Mazowiecka", "Nadnarwianka II Pułtusk", "Pełta Karniewo", "Kurpik II Kadzidło", "Orzyc Chorzele", "GKS Pokrzywnica", "Krzyniak Krzynowłoga Mała", "Wektra II Zbuczyn", "ŁDK II Łosice", "Niwa Tęczki", "Kolektyw Oleśnica", "Armia Żelków", "Tęcza Korczew", "Gołąbek II", "SEMP Siedlce", "Jastrząb II Żeliszew", "Korona Kornica", "Rywal Ruchna", "Tęcza Stanisławów", "Santoryn Nowinki", "Wicher Sadowne", "MKS II Małkinia", "Ostrówek", "Płomień II Dębe Wielkie", "Rzakta", "GKS Świercze"], "okr": ["Wkra Żuromin", "Kurpik Kadzidło", "Opia Opinogóra", "Kryształ Glinojeck", "Mławianka II Mława", "Ostrovia Ostrów Mazowiecka", "Rzekunianka Rzekuń", "MKS Ciechanów", "Korona Szydłowo", "Narew II Ostrołęka", "GKS Strzegowo", "Mazowsze Jednorożec", "Ołdaki", "Żbik Nasielsk", "Orzeł Sypniewo", "Konopianka"], "v": ["Ożarowianka Ożarów Mazowiecki", "Narew Ostrołęka", "Drukarz Warszawa", "Naprzód Zielonki", "Płońska Akademia Futbolu", "Huragan Wołomin", "Białe Orły", "Bug Wyszków", "Znicz II Pruszków", "Marcovia Marki", "Escola Varsovia", "Gladiator Słoszewo", "Błękitni Gąbin", "Sokół Serock", "Wicher Kobyłka", "Kasztelan Sierpc"], "klb": ["Zajezierze", "Jodła Jedlnia-Letnisko II", "Gryfia Mirów", "Wisła Solec", "Gryf Policzna", "Lider Video Ciepielów", "Krępianka Rzeczniów", "Polonia Iłża II", "Plon Garbatka", "Orzeł Wierzbica II", "Legion Suskowola", "Wisła Chotcza", "Megawat Świerże Górne", "Talent Przyłęk"]}};
const LOCALLG=['iv','v','okr','kla','klb'],isWlkp=r=>/^wlkp/.test(r||'');
const LGBY={};LG.forEach(l=>LGBY[l.id]=l);
const PLS=['klb','kla','okr','v','iv','iii','ii','i','ekl'],BIG5=['epl','liga','bund','seria','lig1'];
// Season 2026/27. The two Spanish reserve teams cannot join the top flight.
const SECOND={epl:'champ',liga:'segunda',bund:'bund2',seria:'serieb',lig1:'lig2'};
const TOP_OF=Object.fromEntries(BIG5.map(id=>[SECOND[id],id]));
const directDrop=id=>['epl','liga','seria'].includes(id)?3:BIG5.includes(id)||PLS.indexOf(id)>0?2:0;
const promotionRows=(id,rows,clubs)=>id==='segunda'?rows.filter(r=>!['Celta Fortuna','Real Sociedad B'].includes(clubs[r.id].name)):rows;
function playoffEnd(id,rows){
 if(id==='serieb'&&rows[2]?.pts-rows[3]?.pts>14)return 0;
 return {champ:8,segunda:6,bund2:3,serieb:8,lig2:5}[id]||0;
}
// Use the same zones for the final player table and the manager's live table.
function leagueZones(id,rows,clubs){
 const zone={},k=PLS.indexOf(id),down=directDrop(id);
 if(BIG5.includes(id)&&(rows.length!==LGBY[id].sz||!clubs.some(c=>c.lg===SECOND[id])))return zone;
 if(down)rows.slice(-down).forEach(r=>zone[r.id]='Down');
 if((id==='bund'||id==='lig1')&&rows.length>=3)zone[rows.at(-3).id]='Play';
 if(TOP_OF[id]||k>=0&&k<PLS.length-1){
  const pool=promotionRows(id,rows,clubs),end=playoffEnd(id,pool);
  pool.slice(0,id==='serieb'&&!end?3:2).forEach(r=>zone[r.id]='Up');
  pool.slice(2,end).forEach(r=>zone[r.id]='Play');
 }
 return zone;
}
function leagueMoves(tables,clubs,seed){
 const move={};
 for(let k=1;k<PLS.length;k++){
  const lo=tables[PLS[k-1]],hi=tables[PLS[k]];
  if(!lo?.length||!hi?.length)continue;
  lo.slice(0,2).forEach(r=>move[r.id]=PLS[k]);
  hi.slice(-2).forEach(r=>move[r.id]=PLS[k-1]);
 }
 for(const top of BIG5){
  const low=SECOND[top],hi=tables[top],lo=tables[low];
  if(!lo?.length||!hi?.length)continue; // An old season may still have only one division.
  const pool=promotionRows(low,lo,clubs),end=playoffEnd(low,pool);
  // One automatic tie per pairing. Keep the draw independent of each client's random state.
  function tie(a,b){
   const draw=seeded([seed,low,a.id,b.id,'playoff'].join('|'));
   const diff=clubs[a.id].s0-clubs[b.id].s0;
   return draw()<clamp(.54+diff*.018,.15,.85)?a:b;
  }
  let third=pool[2];
  if(end===5)third=tie(third,tie(pool[3],pool[4]));
  if(end>=6){
   const a=end===8?tie(pool[4],pool[7]):pool[4],b=end===8?tie(pool[5],pool[6]):pool[5];
   third=tie(tie(pool[2],b),tie(pool[3],a));
  }
  const up=pool.slice(0,2);
  if(directDrop(top)===3||tie(hi.at(-3),third)===third)up.push(third);
  up.forEach(r=>move[r.id]=top);
  hi.slice(-up.length).forEach(r=>move[r.id]=low);
 }
 return move;
}
// Older worlds keep all existing IDs and league memberships. Add missing clubs only once.
function expandLeagues(clubs,manager=false){
 if(clubs.some(c=>c.lg==='champ'))return;
 const known=new Set(clubs.map(c=>c.name));
 for(const top of BIG5){
  const low=SECOND[top],names=[...REAL[top],...REAL[low]].filter(n=>!known.has(n));
  for(const id of [top,low]){
   const l=LGBY[id],start=clubs.filter(c=>c.lg===id).length;
   for(let i=start;i<l.sz&&names.length;i++){
    const name=names.shift(),s0=Math.round(l.hi-(l.hi-l.lo)*i/(l.sz-1));
    const club={id:clubs.length,name,lg:id,s0};
    if(!manager)Object.assign(club,{base:s0,drift:0,str:s0,form:0,lastPos:i+1,real:true,rv:[]});
    clubs.push(club);
   }
  }
 }
}
const ACAD=['Lech Poznań','Legia Warszawa','Raków Częstochowa','Pogoń Szczecin','Jagiellonia Białystok','Górnik Zabrze','Zagłębie Lubin','Śląsk Wrocław','Wisła Kraków','Cracovia','Lechia Gdańsk','Korona Kielce','Widzew Łódź','Piast Gliwice','Wisła Płock','Stal Mielec'];
const REAL={u17:ACAD.map(n=>n+' U17'),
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
epl:['Manchester City','Arsenal','Liverpool','Chelsea','Tottenham','Manchester United','Newcastle','Aston Villa','Brighton','Crystal Palace','Fulham','Brentford','Everton','Bournemouth','Nottingham Forest','Sunderland','Leeds United','Ipswich Town','Coventry City','Hull City'],
liga:['Real Madrid','FC Barcelona','Atlético Madryt','Athletic Bilbao','Real Sociedad','Villarreal','Real Betis','Sevilla','Valencia','Celta Vigo','Osasuna','Getafe','Rayo Vallecano','Espanyol','Deportivo Alavés','Elche CF','Levante UD','Racing Santander','Deportivo La Coruña','Málaga CF'],
bund:['Bayern Monachium','Bayer Leverkusen','Borussia Dortmund','RB Lipsk','VfB Stuttgart','Eintracht Frankfurt','SC Freiburg','Borussia Mönchengladbach','Werder Brema','Hoffenheim','Union Berlin','Mainz 05','FC Augsburg','Hamburger SV','1. FC Köln','Schalke 04','SC Paderborn 07','SV Elversberg'],
seria:['Inter Mediolan','AC Milan','Juventus','Napoli','Atalanta','AS Roma','Lazio','Fiorentina','Bologna','Torino','Como','Udinese','Genoa','Cagliari','Parma','Lecce','Sassuolo','Monza','Venezia','Frosinone'],
lig1:['Paris Saint-Germain','AS Monaco','Olympique Marsylia','Lille','Olympique Lyon','OGC Nice','RC Lens','Stade Rennais','Strasbourg','Toulouse','Brest','Paris FC','FC Lorient','Auxerre','Angers','Le Havre','ESTAC Troyes','Le Mans FC'],
champ:['West Ham','Wolverhampton','Burnley','Southampton','Middlesbrough','Sheffield United','Millwall','Birmingham City','West Bromwich Albion','Wrexham','Norwich City','Watford','Bristol City','Stoke City','Derby County','Swansea City','Blackburn Rovers','Preston North End','Queens Park Rangers','Portsmouth','Charlton Athletic','Cardiff City','Bolton Wanderers','Lincoln City'],
segunda:['Girona','Mallorca','UD Almería','Real Oviedo','UD Las Palmas','Real Valladolid','Sporting Gijón','Granada CF','SD Eibar','CD Leganés','CD Castellón','Cádiz CF','Burgos CF','Córdoba CF','Albacete Balompié','FC Andorra','AD Ceuta FC','CD Tenerife','Real Sociedad B','CD Eldense','CE Sabadell','Celta Fortuna'],
bund2:['VfL Wolfsburg','Hertha BSC','Heidenheim','FC St. Pauli','Hannover 96','VfL Bochum','1. FC Kaiserslautern','1. FC Nürnberg','SV Darmstadt 98','1. FC Magdeburg','Holstein Kiel','Karlsruher SC','Greuther Fürth','Arminia Bielefeld','Dynamo Dresden','Eintracht Braunschweig','VfL Osnabrück','Energie Cottbus'],
serieb:['Palermo','Hellas Verona','Cremonese','Pisa','Empoli','Modena','Sampdoria','Catanzaro','Cesena','Avellino','Juve Stabia','Mantova','Südtirol','Carrarese','Padova','Virtus Entella','Benevento','Ascoli','Vicenza','Arezzo'],
lig2:['AS Saint-Étienne','Nantes','Stade de Reims','FC Metz','Montpellier HSC','EA Guingamp','Red Star FC','USL Dunkerque','Clermont Foot','Rodez AF','FC Annecy','Pau FC','Grenoble Foot 38','AS Nancy-Lorraine','Stade Lavallois','FC Sochaux','Dijon FCO','US Boulogne']};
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
NM.SA={f:['Omar','Khalid','Fahad','Salem','Ali','Yasir','Saud','Abdullah'],l:['Al-Harbi','Al-Ghamdi','Al-Qahtani','Al-Shammari','Al-Dosari','Al-Zahrani','Al-Mutairi']};
const CUPN={sa:'Puchar Króla',u17:'Puchar Polski U17',v:'Puchar Okręgu',klb:'Puchar Okręgu',kla:'Puchar Okręgu',okr:'Puchar Okręgu',iv:'Puchar Okręgu',iii:'Puchar Okręgu',ere:'KNVB Beker',por:'Taça de Portugal',epl:'FA Cup',liga:'Copa del Rey',bund:'DFB-Pokal',seria:'Coppa Italia',lig1:'Coupe de France'};
// gwiazdy: [imię, poz, rok ur., ocena, klub, kraj] — przybliżone dane (stan ok. połowy 2026), edytuj do woli
const STAR0=[['Kylian Mbappé','ATT',1998,91,'Real Madrid','FR'],['Erling Haaland','ATT',2000,92,'Manchester City','NO'],['Lamine Yamal','ATT',2007,90,'FC Barcelona','ES'],['Vinícius Júnior','ATT',2000,88,'Real Madrid','BR'],['Jude Bellingham','MID',2003,88,'Real Madrid','EN'],['Harry Kane','ATT',1993,89,'Bayern Monachium','EN'],['Mohamed Salah','ATT',1992,86,'Liverpool','EG'],['Ousmane Dembélé','ATT',1997,88,'Paris Saint-Germain','FR'],['Rodri','MID',1996,89,'Manchester City','ES'],['Pedri','MID',2002,87,'FC Barcelona','ES'],['Florian Wirtz','MID',2003,86,'Liverpool','DE'],['Jamal Musiala','MID',2003,87,'Bayern Monachium','DE'],['Robert Lewandowski','ATT',1988,82,'FC Barcelona','PL'],['Raphinha','ATT',1996,86,'FC Barcelona','BR'],['Bukayo Saka','ATT',2001,87,'Arsenal','EN'],['Declan Rice','MID',1999,86,'Arsenal','EN'],['William Saliba','DEF',2001,88,'Arsenal','FR'],['Virgil van Dijk','DEF',1991,84,'Liverpool','NL'],['Rúben Dias','DEF',1997,86,'Manchester City','PT'],['Achraf Hakimi','DEF',1998,86,'Paris Saint-Germain','MA'],['Federico Valverde','MID',1998,86,'Real Madrid','UY'],['Lautaro Martínez','ATT',1997,87,'Inter Mediolan','AR'],['Nicolò Barella','MID',1997,85,'Inter Mediolan','IT'],['Alessandro Bastoni','DEF',1999,86,'Inter Mediolan','IT'],['Khvicha Kvaratskhelia','ATT',2001,85,'Paris Saint-Germain','GE'],['Bruno Fernandes','MID',1994,85,'Manchester United','PT'],['Martin Ødegaard','MID',1998,86,'Arsenal','NO'],['Cole Palmer','MID',2002,86,'Chelsea','EN'],['Phil Foden','MID',2000,85,'Manchester City','EN'],['Alexander Isak','ATT',1999,86,'Liverpool','SE'],['Joshua Kimmich','MID',1995,86,'Bayern Monachium','DE'],['Michael Olise','ATT',2001,87,'Bayern Monachium','FR'],['Julián Álvarez','ATT',2000,86,'Atlético Madryt','AR'],['Kenan Yıldız','ATT',2005,83,'Juventus','TR'],['Rafael Leão','ATT',1999,84,'AC Milan','PT'],['Piotr Zieliński','MID',1994,81,'Inter Mediolan','PL'],['Antonio Rüdiger','DEF',1993,85,'Real Madrid','DE'],['Gabriel Magalhães','DEF',1997,86,'Arsenal','BR'],['Joško Gvardiol','DEF',2002,85,'Manchester City','HR'],['Dominik Szoboszlai','MID',2000,85,'Liverpool','HU'],['Nico Williams','ATT',2002,85,'Athletic Bilbao','ES'],['Matheus Cunha','ATT',1999,84,'Manchester United','BR'],['Victor Boniface','ATT',2000,80,'Bayer Leverkusen','NG'],['Serhou Guirassy','ATT',1996,83,'Borussia Dortmund','GN']];
const WCX=[['MA','Maroko',80],['UY','Urugwaj',81],['CO','Kolumbia',80],['JP','Japonia',79],['US','USA',78],['MX','Meksyk',77],['SN','Senegal',77],['KR','Korea Płd.',76],['RS','Serbia',76],['EC','Ekwador',75],['NG','Nigeria',75],['CA','Kanada',74],['AU','Australia',73],['CM','Kamerun',73],['IR','Iran',72],['SA','Arabia Saudyjska',70]];
const EU=[['FR','Francja',90],['ES','Hiszpania',91],['EN','Anglia',90],['PT','Portugalia',88],['DE','Niemcy',87],['NL','Holandia',86],['IT','Włochy',85],['BE','Belgia',82],['HR','Chorwacja',81],['DK','Dania',77],['CH','Szwajcaria',77],['TR','Turcja',76],['AT','Austria',76],['UA','Ukraina',74],['SC','Szkocja',73]];
const WCT=[['FR','Francja',90],['ES','Hiszpania',91],['EN','Anglia',90],['BR','Brazylia',89],['AR','Argentyna',89],['PT','Portugalia',88],['DE','Niemcy',87],['NL','Holandia',86],['IT','Włochy',85],['BE','Belgia',82],['HR','Chorwacja',81],['NO','Norwegia',80],['DK','Dania',77],['CH','Szwajcaria',77],['TR','Turcja',76]];
const ROLEP={gwiazda:.95,podstawowy:.86,rotacja:.5,rezerwa:.2};
// A great talent has a place in the first team written into the first contract.
// Nobody leaves the owner of the club on the bench.
const promisedRole=(G,cid,age,role)=>{const q=G.origin?.promise;if(cid===G.cid&&role==='rotacja'&&stayYears(G)>=5)return 'podstawowy';if(G.own?.cid===cid&&/rotacja|rezerwa/.test(role))return 'podstawowy';return q&&q.cid===cid&&age<=q.to&&/rotacja|rezerwa/.test(role)?'podstawowy':role;};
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
const isTrzcianka=town=>town?.trim().toLowerCase()==='trzcianka';
const atRks=G=>G.clubs[G.cid].rks===true;
// Append clubs at fixed IDs so pre-existing career and room references stay valid.
const SAUDI=['Al-Hilal','Al-Nassr','Al-Ittihad','Al-Ahli','Al-Qadsiah','Al-Shabab','Al-Ettifaq','Al-Taawoun','Al-Fateh','Al-Khaleej','Al-Fayha','Damac'];
for(const top of BIG5)CUPN[SECOND[top]]=CUPN[top];
function addSaudi(clubs){
 if(clubs.some(c=>c.lg==='sa'))return;
 const start=clubs.length;
 SAUDI.forEach((name,i)=>{
  const base=86-i*2;
  clubs.push({id:start+i,name,lg:'sa',base,drift:0,s0:base,str:base,form:0,lastPos:i+1,real:true,rv:[start+(i^1)]});
 });
}
function buildWorld(region,customs,code,town){const rg=seeded('okr-world-'+region+(code||'')),reg=REGIONS[region]||REGIONS.wlkp_n,tp=reg.towns.slice();
 if(town){const k=tp.findIndex(x=>x.toLowerCase()===town.toLowerCase());let near=[];if(k>=0){const n=tp.length;for(let d=1;d<n;d++){const a=tp[(k+d)%n];if(near.length<8)near.push(a);}}else near=tp.slice(0,8);const rest=tp.filter(x=>x.toLowerCase()!==town.toLowerCase()&&!near.includes(x));for(let i=rest.length-1;i>0;i--){const j=Math.floor(rg()*(i+1));[rest[i],rest[j]]=[rest[j],rest[i]];}tp.length=0;tp.push(town,...near,...rest);}else for(let i=tp.length-1;i>0;i--){const j=Math.floor(rg()*(i+1));[tp[i],tp[j]]=[tp[j],tp[i]];}
 let ti=0;const used=new Set();Object.values(REAL).forEach(l=>l.forEach(n=>used.add(n)));
 const rp=[];((!isWlkp(region)&&REALR[region]&&REALR[region].xtra)||[]).forEach(n=>{if(!used.has(n)&&!rp.includes(n))rp.push(n);});(REGPOOL[region]||REGPOOL.wlkp_n).forEach(k=>(RPOOL[k]||[]).forEach(n=>{if(!used.has(n)&&!rp.includes(n))rp.push(n);}));for(let i=rp.length-1;i>0;i--){const j=Math.floor(rg()*(i+1));[rp[i],rp[j]]=[rp[j],rp[i]];}
 let rpi=0;const gen=()=>{while(rpi<rp.length){const n=rp[rpi++];if(!used.has(n)){used.add(n);return n;}}for(let k=0;k<600;k++){const nm=GP[Math.floor(rg()*GP.length)]+' '+(ti<tp.length?tp[ti]:GL[Math.floor(rg()*GL.length)]);ti++;if(!used.has(nm)){used.add(nm);return nm;}}return 'KS Gaj '+ti;};
 const clubs=[];
 for(const lg of LG){if(lg.id==='sa')continue;const rl=((LOCALLG.includes(lg.id)&&!isWlkp(region))?((REALR[region]||{})[lg.id]||[]):(REAL[lg.id]||[])),names=rl.slice();while(names.length<lg.sz)names.push(null);
  names.forEach((nm,i)=>{const real=nm!==null;if(!real)nm=gen();const f=real?Math.pow(1-i/Math.max(1,rl.length-1),.8):rg();const base=lg.lo+(lg.hi-lg.lo)*f+(real?(rg()-.5)*1.6:0);
   clubs.push({id:clubs.length,name:nm,lg:lg.id,base,drift:0,s0:base,str:base,form:0,lastPos:i+1,real,rv:[]});});}
 for(const lg of LG){clubs.filter(c=>c.lg===lg.id).sort((a,b)=>b.base-a.base).forEach((c,i)=>c.lastPos=i+1);}
 (customs||[]).forEach(cu=>{const ex=clubs.find(c=>c.name===cu.name);if(ex){ex.custom=true;return;}let pool=clubs.filter(c=>c.lg===cu.lg&&!c.real&&!c.custom);if(!pool.length)pool=clubs.filter(c=>c.lg===cu.lg&&!c.custom).sort((a,b)=>a.base-b.base).slice(0,1);
  const c=pool[Math.floor(rg()*pool.length)];if(c){c.name=cu.name;c.custom=true;}});
 if(town){const tl=town.toLowerCase();
  const rk=clubs.filter(c=>(c.lg==='kla'||c.lg==='klb')&&c.real&&!c.custom);
  const rn=realFor(town),ex=rn&&clubs.find(c=>c.name===rn&&(c.lg==='klb'||c.lg==='kla'));
  const mt=(n)=>n.toLowerCase().split(' ').some(w=>w.length>3&&!/^wielkopol/.test(w)&&(tl.startsWith(w.slice(0,Math.max(4,w.length-2)))||w.startsWith(tl.slice(0,Math.max(4,tl.length-2)))));
  let hm=ex||rk.find(c=>mt(c.name));
  if(!hm){const k2=(isWlkp(region)?(RPOOL.wlkp||[]):((REALR[region]&&REALR[region].xtra)||[])).find(n=>mt(n)&&!clubs.some(c=>c.name===n));if(k2&&rk.length){const tgt=rk[Math.floor(rg()*rk.length)];tgt.name=k2;hm=tgt;}}
  hm=hm||rk.find(c=>c.name.toLowerCase().split(' ').some(w=>w.length>3&&(tl.startsWith(w.slice(0,Math.max(4,w.length-2)))||w.startsWith(tl.slice(0,Math.max(4,tl.length-2))))))||(rk.length?rk[Math.floor(rg()*rk.length)]:null);
  if(!hm){const slots=clubs.filter(c=>(c.lg==='klb'||c.lg==='kla')&&!c.custom).sort((a,b)=>a.lg===b.lg?a.id-b.id:a.lg==='klb'?-1:1);hm=slots[0];}
  if(isTrzcianka(town)){
   hm=clubs.find(c=>c.lg==='klb'&&c.name.toLowerCase()==='ks trzcianka')||
      (hm?.lg==='klb'?hm:clubs.find(c=>c.lg==='klb'&&!c.custom));
   if(hm){hm.name='RKS Autyści';hm.rks=true;}
  }
  if(hm){hm.home=true;const nb=rk.filter(c=>c!==hm&&c.lg===hm.lg).slice(0,2);nb.forEach(c=>{hm.rv.push(c.id);c.rv.push(hm.id);c.near=true;});}}
 RIV.forEach(([a,b])=>{const x=clubs.find(c=>c.name===a),y=clubs.find(c=>c.name===b);if(x&&y){x.rv.push(y.id);y.rv.push(x.id);}});
 for(const lg of LG){if(lg.id==='sa')continue;const arr=clubs.filter(c=>c.lg===lg.id);
  for(let k=0;k<2;k++){const x=arr[Math.floor(rg()*arr.length)],y=arr[Math.floor(rg()*arr.length)];if(x!==y&&!x.rv.includes(y.id)){x.rv.push(y.id);y.rv.push(x.id);}}
  arr.filter(c=>c.custom).forEach(c=>{const y=arr[Math.floor(rg()*arr.length)];if(y!==c&&!c.rv.includes(y.id)){c.rv.push(y.id);y.rv.push(c.id);}});}
 addSaudi(clubs);return clubs;}
const buildStars=y=>STAR0.map(([name,pos,by,ovr,club,nat])=>({name,pos,age:y-by,ovr,club,nat}));
function newStar(G,club){const L=LGBY[G.clubs.find(c=>c.name===club).lg],p=NM[{PL:'PL',NL:'NL',PT:'PT',FR:'FR',IT:'IT',DE:'DE',ES:'ES',EN:'EN'}[L.c]];
 return{name:pick(p.f)+' '+pick(p.l),pos:pick(['ATT','ATT','MID','MID','DEF']),age:17,ovr:rint(60,68),club,nat:'XX'};}
function ageStar(G,s){s.age++;const a=s.age;s.ovr+=a<=21?rint(1,4):a<=24?rint(0,3):a<=28?rint(-1,2):a<=31?-rint(0,2):-rint(1,3);s.ovr=clamp(s.ovr,50,92);
 if(s.age>=37||s.ovr<68){Object.assign(s,newStar(G,s.club));}}
const PM={G:'GK',D:'DEF',M:'MID',F:'ATT'};
function squad(G,c){
 const guests=(G.ghosts||[]).filter(x=>x.club===c.name);
 let a=squad0(G,c);
 if(c.rks){
  const humans=new Set([...guests,...a.filter(p=>p.you)].map(p=>p.name.trim().toLowerCase()));
  a=a.filter(p=>!p.rl||!humans.has(p.name.toLowerCase()));
 }
 guests.forEach(x=>a.push({name:x.name,pos:x.pos,ovr:x.ovr,age:x.age,ghost:true}));return a.sort((p,q)=>q.ovr-p.ovr);}
const devc=a=>a<=27?-Math.pow(27-a,1.35)*.55:-Math.pow(a-27,1.5)*.7;
function mkP(G,c,key,pos,a0,off,pool,nm){const y=G.year-2026;let age=a0+y,name=nm,o=off,base=a0;if(age>36){const r=seeded(c.name+'|'+key+'|'+G.year);base=17;age=17+Math.floor(r()*3);o=(r()-.65)*10;name=pool.f[Math.floor(r()*pool.f.length)]+' '+pool.l[Math.floor(r()*pool.l.length)];}
 return{name,pos,age,ovr:clamp(Math.round(c.s0+o+devc(age)-devc(base)),25,88),rl:!!(RSQ[c.name]&&name===nm)};}
// Players sold by a bankrupt club play for their new team.
function squad0(G,c){
 const a=soldSquad(G,c),mine=(G.owned||[]).find(o=>o.club===c.name);if(!mine)return a;
 for(const [name,pos,age,gap] of mine.men)if(!a.some(p=>p.name===name))a.push({name,pos,age:age+G.year-mine.y,ovr:clamp(Math.round(c.s0+gap),25,92)});
 return a.sort((x,y)=>y.ovr-x.ovr);
}
function soldSquad(G,c){
 const a=bornSquad(G,c);if(!G.moves?.length)return a;
 const last=new Map(G.moves.map(m=>[m.name+'|'+m.from,m])),left=a.filter(p=>p.you||p.star||!last.has(p.name+'|'+c.name));
 for(const m of last.values())if(m.to===c.name){
  const age=m.age+G.year-m.y;
  if(age<=35)left.push({name:m.name,pos:m.pos,age,ovr:clamp(Math.round(c.s0+m.gap+devc(age)-devc(m.age)),25,88),rl:!!m.rl});
 }
 return left.sort((x,y)=>y.ovr-x.ovr);
}
function bornSquad(G,c){const rg=seeded(c.name+G.year),L=LGBY[c.lg],pool=NM[L.c];
 if(RSQ[c.name]){const arr=RSQ[c.name].split(';').map(x=>{const[n,p]=x.split('|'),r=seeded(c.name+'|'+n);const o=(r()-.45)*16,a0=18+Math.floor(r()*18);return mkP(G,c,n,PM[p],a0,o,pool,n);});
  G.stars.filter(s=>s.club===c.name).forEach(s=>arr.push({name:s.name,pos:s.pos,ovr:s.ovr,age:s.age,star:true}));
  if(G.cid===c.id)arr.push({name:G.p.name,pos:G.p.pos,ovr:G.p.ovr,age:G.p.age,you:true});return arr.sort((a,b)=>b.ovr-a.ovr);}
 const pl=['ATT','ATT','ATT','MID','MID','MID','MID','MID','DEF','DEF','DEF','DEF','DEF','GK','GK','MID'];
 const arr=pl.map((pos,i)=>{const r=seeded(c.name+'|s'+i),nm=pool.f[Math.floor(r()*pool.f.length)]+' '+pool.l[Math.floor(r()*pool.l.length)],o=(r()-.5)*14-(i>12?3:0),a0=17+Math.floor(r()*19);return mkP(G,c,'s'+i,pos,a0,o,pool,nm);});
 G.stars.filter(s=>s.club===c.name).forEach(s=>{const same=arr.filter(x=>x.pos===s.pos&&!x.star).sort((a,b)=>b.ovr-a.ovr)[0];if(same)Object.assign(same,{name:s.name,ovr:s.ovr,age:s.age,star:true});else arr.push({name:s.name,pos:s.pos,ovr:s.ovr,age:s.age,star:true});});
 if(G.cid===c.id)arr.push({name:G.p.name,pos:G.p.pos,ovr:G.p.ovr,age:G.p.age,you:true});
 return arr.sort((a,b)=>b.ovr-a.ovr);}
function baseSkills(pos,extra){const sk={};SK.forEach(([k])=>sk[k]=30);POS[pos].key.forEach(k=>sk[k]+=8);for(const k in extra)sk[k]+=extra[k];return sk;}
function sharedClub(clubs,town){
 const key=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ł/g,'l');
 const local=clubs.filter(c=>['klb','kla','okr'].includes(c.lg));
 const match=local.find(c=>key(c.name).endsWith(' '+key(town)));
 if(match)return match;
 const slot=local.find(c=>c.home)||local[0];
 const real=realFor(town);
 slot.name=real&&!clubs.some(c=>c.name===real)?real:'KS '+town;
 return slot;
}
function initTalent(G){
 const p=G.p;
 if(!p.talent){
  const key=POS[p.pos].key[Math.floor(RB()*3)];
  p.talent={key,steps:0};
 }
 p.fans??=0;
}
function talentName(p){return skillsFor(p.pos).find(([k])=>k===p.talent.key)[1];}
function fame(p){
 const n=p.fans||0;
 return n>=1000000?'Światowa ikona':n>=100000?'Gwiazda':n>=10000?'Ulubieniec trybun':n>=1000?'Lokalny idol':'Nowa twarz';
}
function fanChange(p,amount){
 const old=p.fans||0;p.fans=Math.max(0,old+Math.round(amount));return p.fans-old;
}
function seasonFollowing(G,S,sum,L){
 const p=G.p,st=S.st;
 initTalent(G);
 const talent=p.talent,steps=Math.min(3,Math.floor(p.cs.m/15));
 if(steps>talent.steps){
  const delta=Math.min(steps-talent.steps,99-p.sk[talent.key]);
  sum.discovery={name:talentName(p),delta,first:!talent.steps};
  talent.steps=steps;p.sk[talent.key]+=delta;sum.dev[talent.key]+=delta;
  p.ovr=ovrNow(p);
 }
 const audience=Math.pow(2,L.t-1);
 const gain=st.m?audience*(st.m*2+st.g*5+st.a*FAN_WORK[p.pos][0]+st.cs*FAN_WORK[p.pos][1]+sum.tro.length*40+Math.max(0,sum.avg-(st.lift||0)-6.5)*35):0;
 const loss=st.m>=5&&sum.avg-(st.lift||0)<6.2?p.fans*.04:0;
 sum.fans=fanChange(p,gain-loss);
}
function rivalMove(G,cid){
 const c=G.clubs[G.cid],next=G.clubs[cid];
 return !!next&&c.id!==cid&&(c.rv.includes(cid)||next.rv.includes(c.id));
}
function finalPenalty(m){return !!m.pen&&/— Finał$/.test(m.label)&&['C','E','N'].includes(m.comp);}
// Replay the same decisions on both sides, including after a reconnect.
const finishOptions={
 DEF:[['Wślizg','50% na koniec akcji'],['Zastaw piłkę','50% na odbiór i kontrę']],
 MID:[['Graj na czas','Zachowaj remis i przejdź do karnych'],['Podaj do napastnika','Wyprowadź kontrę'],['Strzel sam','Wybierz kierunek strzału']],
 ATT:[['↖ Lewy róg'],['↑ Środek'],['↗ Prawy róg']],
 GK:[['Rzuć się w lewo'],['Zostań na środku'],['Rzuć się w prawo']]
};
const VAR_CHECK=.12,VAR_UPHELD=.6;
function finalSequence(lineup,team,opponent,key,choices){
 const log=[];
 const pickRole=(club,pos)=>{
  const candidates=lineup.filter(x=>x.team===club&&x.pos===pos);
  return candidates[Math.floor(seeded(key+'|'+club+'|'+pos)()*candidates.length)];
 };
 const outlet=club=>pickRole(club,'MID')?'MID':pickRole(club,'ATT')?'ATT':null;
 let attack=team,role=pickRole(team,'DEF')?'DEF':outlet(team),passer=null,shot=null,direction,flight;
 if(!role){attack=opponent;role=outlet(attack)||'GK';}
 const finish=(goal,save=null)=>{
  const reviewed=!!goal&&seeded(key+'|monitor')()<VAR_CHECK,denied=reviewed&&seeded(key+'|VAR')()>=VAR_UPHELD;
  if(denied){goal=0;log.push('VAR · gol anulowany');}
  return {goal,reviewed,denied,...(flight?{flight}:{}),team:attack,scorer:goal?shot:null,assist:goal?passer:null,save,log,action:log.join(' → '),pos:shot?.pos};
 };
 for(let i=0;i<5;i++){
  const club=role==='GK'?(attack===team?opponent:team):attack;
  const actor=role==='ATT'&&shot?shot:pickRole(club,role);
  if(!actor)return finish(0);
  const options=finishOptions[role].map(([title,hint],id)=>({title,hint,id}))
   .filter(o=>role!=='MID'||o.id!==1||pickRole(club,'ATT'));
  if(role==='DEF'&&!outlet(club))options[1].hint='50% na utrzymanie piłki do końca';
  const choice=choices[i];
  if(choice==null){
   const auto=role==='MID'?(options.length===3?1:0):Math.floor(seeded(key+'|auto|'+i)()*options.length);
   return {role,actor,log,options,auto};
  }
  const label=options.find(o=>o.id===choice)?.title;
  if(!label)return finish(0);
  log.push(actor.name+' · '+(role==='ATT'?'Strzał':label));
  if(role==='DEF'){
   if(seeded(key+'|tackle')()<.5){
    if(choice===0)return finish(0);
    role=outlet(team);
    if(!role)return finish(0);
    if(role==='ATT')passer=actor;
   }else{
    log.push('Rywal przejmuje piłkę');
    attack=opponent;role=outlet(attack)||'GK';
   }
  }else if(role==='MID'){
   if(choice===0)return finish(0);
   if(choice===1)passer=actor;else shot=actor;
   role='ATT';
  }else if(role==='ATT'){
   shot=actor;direction=choice;role='GK';
   if(!pickRole(club===team?opponent:team,'GK')){
    log.push(label);
    flight={side:direction,keeper:(direction+1+Math.floor(seeded(key+'|dive')()*2))%3};
    const chance=clamp(.43+(shot.ovr-78)*.006,.23,.63);
    if(seeded(key+'|finish|'+direction)()<chance)return finish(1);
    flight.miss=true;log.push('Niecelny strzał');
    return finish(0);
   }
  }else{
   if(!shot){
    // A lone keeper faces the initial threat without a simulated shooter.
    const saved=seeded(key+'|keeper|'+choice)()<clamp(.7+(actor.ovr-78)*.006,.5,.9);
    flight={side:saved?choice:(choice+1+Math.floor(seeded(key+'|aim')()*2))%3,keeper:choice};
    log.push(saved?'Obrona!':'Piłka w siatce');
    return saved?finish(0,actor):finish(1);
   }
   flight={side:direction,keeper:choice};
   log.push('Strzał · '+finishOptions.ATT[direction][0]);
   const chance=clamp(.65+(shot.ovr-actor.ovr)*.009,.35,.9);
   if(choice===direction||seeded(key+'|save')()>=chance){
    log.push('Obrona!');
    return finish(0,actor);
   }
   return finish(1);
  }
 }
}
function applyFinalAction(G,m,result){
 const {moment,winner}=result,st=G.S.st;
 const team=moment.team||result.team,shooter=moment.scorer?.name||result.shooter;
 const isMe=x=>x&&!x.bot&&x.team===m.me&&x.name===(G.S.myClubName||G.p.name);
 const mine=team===m.me&&shooter===(G.S.myClubName||G.p.name);
 if(moment.goal){
  m.pen=null;
  const home=winner===m.hn;
  if(home)m.gh++;else m.ga2++;
  (home?m.homeMinutes:m.awayMinutes).push(90);
  if(winner===m.me)m.gf++;
  else{m.ga++;if(m.cs){m.cs=false;st.cs--;}}
  if(moment.goal===1&&(moment.scorer?!moment.scorer.bot:moment.pos==='ATT')){
   if(mine){m.g++;st.g++;m.goalMinutes.push(90);}
   else{
    const players=team===m.me?(m.mg??={}):(m.og??={});
    (players[shooter]??={g:0,a:0}).g++;
   }
  }
  if(moment.assist&&!moment.assist.bot&&!isMe(moment.assist)){
   const others=team===m.me?(m.mg??={}):(m.og??={});
   (others[moment.assist.name]??={g:0,a:0}).a++;
  }
  if(isMe(moment.assist)||(!moment.log&&mine&&moment.goal===1&&moment.pos==='MID')){m.a++;st.a++;}
 }
 if(isMe(moment.save)||(!moment.log&&mine&&moment.goal>=0&&moment.pos==='GK')){m.saves++;st.saves++;}
 if(m.min){
  const before=m.r;
  if(m.baseRating!=null){
   if(m.style){st.styleGames--;delete m.style;}
   m.r=m.baseRating;
   applyRatingBonuses(G.S,G.p,m,m.gf,m.ga,m.comp,st);
  }
  const bonus=isMe(moment.save)||isMe(moment.assist) ? .4 : mine ? moment.goal*.6 : 0;
  if(bonus)m.r=clamp(Math.round((m.r+bonus)*10)/10,1,10);
  st.rs+=m.r-before;
 }
}
function resolvePenalty(G,m,result){
 if(m.shootout||!finalPenalty(m))return;
 const S=G.S,won=result.winner===m.me;
 m.shootout=result;m.pen=won?'k+':'k-';
 // The goalkeeper who stopped the deciding kick.
 if(result.guard&&won&&result.team===m.me&&result.shooter===(m.comp==='N'&&S.myPL||S.myClubName||G.p.name)&&m.min>0){
  const before=m.r;m.r=Math.min(10,Math.round((m.r+.6)*10)/10);S.st.rs+=m.r-before;m.saves=(m.saves||0)+1;S.st.saves=(S.st.saves||0)+1;eraCount(G,'pen');
 }
 if(result.moment)applyFinalAction(G,m,result);
 if(m.comp==='N'){
  S.nt.won=won;S.nt.stage=won?'MISTRZ!':'Finał';
  S.ntt.winner=result.winner;
  G.ntw.w=won?'PL':G.ntw.f.find(n=>n!=='PL');
 }else{
  const cup=m.comp==='C'?S.cup:S.eu;
  cup.won=won;cup.out=won?null:'Finał';
  if(m.comp==='E')G.euro[cup.code.toLowerCase()]=G.clubs.find(c=>c.name===result.winner).id;
 }
}
function careerGrade(c){
 const score=careerScore(c);
 const grades=[[650,'🐐 GOAT'],[480,'👑 Legenda futbolu'],[350,'🌍 Światowa klasa'],[200,'⭐ Gwiazda'],[80,'⚽ Solidny ligowiec'],[25,'🍺 Legenda okręgówki'],[0,'🪵 Drewno']];
 return grades.find(([minimum])=>score>=minimum)[1];
}
function newCareer(name,pos,extra,o){o=o||{};const clubs=buildWorld(o.region||'wlkp_n',o.customs,o.code,o.town),sk=baseSkills(pos,extra),start=clubs.filter(c=>c.lg==='klb');
 const sc=(!o.acad&&!o.startCustom&&clubs.find(c=>c.rks))||(o.sharedStart&&o.town&&sharedClub(clubs,o.town))||(o.startCustom&&clubs.find(c=>c.custom&&c.name===o.startCustom))||(o.acad&&clubs.find(c=>c.lg==='u17'&&c.name===o.acad+' U17'));
 const G={v:2,region:o.region||'wlkp_n',year:2026,p:{name,pos,age:16,sk,ovr:ovrOf(sk,pos),money:0,nat:'PL',caps:0,capsG:0,cs:{m:0,g:0,a:0,cs:0,min:0},peak:0,balls:0,titles:0,traits:[]},cid:sc?sc.id:((o.st&&clubs.find(c=>['klb','kla','okr'].includes(c.lg)&&c.name.toLowerCase().endsWith(' '+o.st.toLowerCase())))||clubs.find(c=>c.home)||pick(start)).id,clubs,tables:{},hist:[],cab:[],phase:'hub',S:null,sum:null,pend:null,ev:[],offers:[],agent:false,euro:{},ntw:null,rank:null,friends:[],lastB:0};
 G.firstClub=G.cid;G.stars=buildStars(2026);G.wcode=o.code||null;G.cy=2;G.items={};G.p.peak=G.p.ovr;initTalent(G);return G;}
// ===== MECZE =====
function fixtures(ids){const arr=ids.slice(),m=arr.length,rounds=[];
 for(let r=0;r<m-1;r++){const rd=[];for(let i=0;i<m/2;i++){const a=arr[i],b=arr[m-1-i];rd.push(r%2?[b,a]:[a,b]);}rounds.push(rd);arr.splice(1,0,arr.pop());}
 return rounds.concat(rounds.map(rd=>rd.map(([a,b])=>[b,a])));}
function score(sh,sa,low){const d=(sh-sa)/24,tf=low?1.2:1;return[pois(clamp(1.38*tf*Math.exp(d+.08),.15,6)),pois(clamp(1.08*tf*Math.exp(-d-.04),.15,6))];}
// Share of team goals for a full match, before form and playing time.
// Top midfielders create far more chances: over 20 assists in a full season at 90 OVR.
const playmakerBonus=(ovr=0)=>.0143*clamp(ovr-78,0,16);
function strikerBonus(ovr=0){
 return .022*clamp(ovr-80,0,15)+.01*clamp(ovr-95,0,4);
}
const PLAY_STYLES={
 sho:['Egzekutor','gola',o=>o.g>0],
 pas:['Wizjoner','asystę',o=>o.a>0],
 dri:['Magik','udział przy golu i ocenę min. 7',o=>o.g+o.a>0&&o.r>=7],
 def:['Ściana','czyste konto przy min. 60 minutach',o=>o.cs],
 spd:['Błyskawica','wygraną i min. 60 minut gry',(o,gf,ga)=>gf>ga&&o.min>=60],
 phy:['Gladiator','min. 70 minut bez porażki',(o,gf,ga)=>o.min>=70&&gf>=ga],
 sta:['Maratończyk','min. 85 minut gry',o=>o.min>=85]
};
const GK_STYLES={...PLAY_STYLES,
 sho:['Kot','min. 4 obronione strzały',o=>o.saves>=4],
 dri:['Pewne ręce','min. 3 obrony i najwyżej 1 straconego gola',(o,gf,ga)=>o.saves>=3&&ga<=1],
 pas:['Rozgrywający','wygraną zespołu przy min. 2 zdobytych golach',(o,gf,ga)=>gf>=2&&gf>ga],
 sta:['Maratończyk','90 minut i min. 4 obrony',o=>o.min===90&&o.saves>=4]
};
const STYLE_AGE=28;
const stylesFor=pos=>pos==='GK'?GK_STYLES:PLAY_STYLES;
function leadingSkill(p){
 const keys=[...POS[p.pos].key,...Object.keys(PLAY_STYLES)];
 return keys.reduce((best,k)=>p.sk[k]>p.sk[best]?k:best);
}
// The style is chosen once and stays for the rest of the career.
function lockStyle(p){
 if(p.age<STYLE_AGE)return;
 p.styleSkill??=leadingSkill(p);
 if(p.ovr>=93&&!p.secondSkill){
  p.secondSkill=Object.keys(stylesFor(p.pos)).filter(k=>k!==p.styleSkill).sort((a,b)=>p.sk[b]-p.sk[a])[0];
 }
}
function playStyle(p){
 return stylesFor(p.pos)[p.styleSkill];
}
// Quiet, solid work counts too, so ratings do not depend on goals alone. Strikers stay a touch ahead.
const ROLE_RATING={ATT:0,MID:.09,DEF:.32,GK:.22};
// Ratings are higher in the best years. Awards, offers and form use the average without this lift.
// Defenders get a better mark and midfielders one for their extra assists. It is also left out there, so positions stay level.
const POSITION_LIFT={MID:.09,DEF:.22};
const ratingLift=(age,pos)=>(age>=28&&age<=33?.45:age>=24&&age<=36?.2:0)+(POSITION_LIFT[pos]||0);
const plainAvg=st=>st?.rn?st.rs/st.rn-(st.lift||0):6.5;
// Seasons saved before the lift existed were also rated lower outside the attack.
const plainMark=(rt,lift,pos)=>rt-(lift??(pos==='ATT'?0:-.3));
function keeperMatch(o,p,oppStr,gf,ga,rnd){
 const level=clamp((p.ovr-oppStr)/35,-.8,.9);
 const shots=Math.round(2+5*rnd());
 o.saves=o.interventions||0;
 for(let i=0;i<shots;i++)if(rnd()<.69+level*.12)o.saves++;
 o.cs=ga===0&&o.min>=60;
 const rating=6.1+ROLE_RATING.GK+ratingLift(p.age)+level+o.saves*.11-ga*.15+(o.cs?.45:0)+(gf>ga?.35:gf<ga?-.3:0)+o.a*.55+(rnd()-.5)*1.2;
 o.r=Math.round(clamp(rating,4.5,10)*10)/10;
}
// Keep striker season totals comparable with the original 30-match top divisions.
function strikerShare(S,comp){
 return comp==='L'&&(BIG5.includes(S.lg)||TOP_OF[S.lg])?Math.min(1,30/S.rr):1;
}
function involve(S,P,s0,oppStr,gf,gA,slot,rp,share=1){const inj=S.inj&&slot>=S.inj.s&&slot<S.inj.s+S.inj.d;let min=0;
 if(P.pos==='GK'){if(!inj&&rand()<Math.min(.98,rp+.06))min=90;}else if(!inj){if(rand()<rp)min=rint(70,90);else if(rand()<.4)min=rint(8,30);}
 const o={min,g:0,a:0,r:0,cs:false,inj:!!inj};if(!min)return o;
 const q=clamp(P.ovr/s0,.6,1.8),f=min/90,ps=POS[P.pos];
 const bonus=P.pos==='ATT'?strikerBonus(P.ovr):0;
 const tr=P.traits||[],pg=clamp((ps.gs*Math.pow(q,1.5)+bonus)*f*S.hot*(tr.includes('snajper')?1.08:1),0,.62+bonus*.65),pa=clamp((ps.as*Math.pow(q,1.3)+(P.pos==='MID'?playmakerBonus(P.ovr):0))*f*(tr.includes('wizjoner')?1.1:1),0,P.pos==='MID'?.72:.6);
 for(let i=0;i<gf;i++){if(rand()<pg*(P.pos==='ATT'?share:1))o.g++;else if(rand()<pa)o.a++;}
 o.cs=gA===0&&min>=60;
 const r=6.1+o.g*.95+o.a*.55+(gf>gA?.35:gf<gA?-.3:0)+clamp((P.ovr-oppStr)/35,-.8,.9)+gauss(.5)+(tr.includes('lider')?.1:0)+(o.cs&&P.pos==='DEF'?.45:0)+(min<35?-.2:ROLE_RATING[P.pos])+ratingLift(P.age,P.pos);
 o.r=Math.round(clamp(r,4.5,10)*10)/10;return o;}
// Wspólne gole: gdy w Twoim klubie gra kumpel z pokoju, minuty, gole i asysty wszystkich graczy-ludzi
// losuje jedno wspólne ziarno (kod świata + sezon + mecz), więc każdy widzi ten sam podział goli.
const SH_G={ATT:.30,MID:.14,DEF:.05,GK:0},SH_A={ATT:.12,MID:.325,DEF:.07,GK:.012};
const assistShare=h=>(SH_A[h.pos]+(h.pos==='MID'?playmakerBonus(h.ovr):0))*h.min/90;
function sharedMinutes(key,club,hs,slot){
 // Reserve one place for the goalkeeper. Each substitute replaces one starter.
 const available=[],keepers=[];
 for(const h of hs){
  h.min=h.g=h.a=0;
  if(h.inj&&slot>=h.inj.s&&slot<h.inj.s+h.inj.d)continue;
  const draw=seeded([key,club,'lineup',h.name].join('|'));
  (h.pos==='GK'?keepers:available).push({h,rank:draw(),minutes:draw()});

 }
 keepers.sort((a,b)=>a.rank-b.rank);
 if(keepers.length&&keepers[0].rank<.95)keepers[0].h.min=90;
 available.sort((a,b)=>a.rank-b.rank);
 if(available.length>10){
  const subs=Math.min(5,available.length-10);
  available.slice(0,10+subs).forEach(({h},i)=>{h.min=i<subs?70:i<10?90:20;});
 }else{
  let subs=0;
  for(const {h,rank,minutes} of available){
   if(rank<.85)h.min=70+Math.floor(minutes*21);
   else if(rank<.91&&subs++<5)h.min=8+Math.floor(minutes*23);
  }
 }
 // Whoever quarrelled with the coach starts half of the matches among the substitutes.
 for(const h of hs)if(h.bench&&h.pos!=='GK'&&h.min>30&&seeded([key,club,'ławka',h.name].join('|'))()<.5)h.min=20;
}
function shAlloc(key,club,hs,goals,slot,year,plays,share=1){
 sharedMinutes(key,club,hs,slot);
 // Shared form must be identical for both teams, even when viewed by an opponent.
 let total=0,assists=0;
 for(const h of hs){
  const bonus=h.pos==='ATT'?strikerBonus(h.ovr):0;
  const form=bonus?1+(seeded([WS,year,club,h.name,'form'].join('|'))()-.5)*.5:1;
  h.weight=(SH_G[h.pos]+bonus)*form*h.min/90*(h.pos==='ATT'?share:1);
  total+=h.weight;assists+=assistShare(h);
 }
 // If the players' combined share exceeds 100%, scale all shares equally.
 wr(key+'|goals|'+club);
 function choose(scorer,exclude){
  const sum=scorer?total:assists-(exclude?assistShare(exclude):0);
  let r=rand()*Math.max(1,sum);
  for(const h of hs){
   if(h===exclude)continue;
   const w=scorer?h.weight:assistShare(h);
   if(r<w)return h;
   r-=w;
  }
 }
 const attack=plays?.find(x=>x.attack&&x.club===club);
 const creator=attack&&hs.find(h=>h.name===attack.name&&h.min);
 for(let i=0;i<goals;i++){
  const extra=i===goals-1?creator:null;
  const sc=extra?.pos==='ATT'?extra:choose(true,extra);
  const as=extra?.pos==='MID'?extra:choose(false,sc);
  if(sc)sc.g++;
  if(as)as.a++;
 }
 wb();return hs;
}
function involveShared(S,P,s0,oppStr,gf,gA,slot,myClub,oppClub,nationalKey,matchKey,penaltyFinal,oppSlot=slot,plays,share=1){
 const national=!!nationalKey;
 const inj=!national&&S.inj&&slot>=S.inj.s&&slot<S.inj.s+S.inj.d;
 const key=WS+'|'+S.year+'|'+(nationalKey||matchKey||slot),srt=a=>a.sort((x,y)=>x.name<y.name?-1:x.name>y.name?1:0);
 const players=national?S.squadPL.map(x=>({...x})):[{name:S.myClubName||P.name,pos:P.pos,ovr:S.matchOvr??P.ovr,bench:S.bench,inj:inj?{s:slot,d:1}:null},...(S.hum[myClub]||[]).map(x=>({...x}))];
 const hs=shAlloc(key,myClub,srt(players),gf,slot,S.year,plays,share);
 const os=national?[]:shAlloc(key,oppClub,srt((S.hum[oppClub]||[]).map(x=>({...x}))),gA,oppSlot,S.year,plays,share);
 const me=hs.find(h=>h.name===(national?S.myPL:S.myClubName||P.name));
 const o={min:me.min,g:me.g,a:me.a,r:0,cs:false,inj:!!inj,mg:{},og:{}};hs.forEach(h=>{if(h!==me&&(h.g||h.a))o.mg[h.name]={g:h.g,a:h.a,min:h.min};});os.forEach(h=>{if(h.g||h.a)o.og[h.name]={g:h.g,a:h.a,min:h.min};});
 if(penaltyFinal){
  const pool=[];
  for(const [team,players] of [[myClub,hs],[oppClub,os]]){
   for(const h of players)if(h.min>0)pool.push({team,name:h.name});
  }
  pool.sort((a,b)=>a.team===b.team?(a.name<b.name?-1:a.name>b.name?1:0):a.team<b.team?-1:1);
  if(pool.length&&!national)o.finalLineup=pool.map(x=>{const h=(x.team===myClub?hs:os).find(h=>h.name===x.name);return {...x,pos:h.pos,ovr:h.ovr};});
  if(pool.length)o.kicker=pool[Math.floor(seeded(key+'|kicker')()*pool.length)];
 }
 if(!o.min)return o;const tr=P.traits||[];o.cs=gA===0&&o.min>=60;
 const r=6.1+o.g*.95+o.a*.55+(gf>gA?.35:gf<gA?-.3:0)+clamp((P.ovr-oppStr)/35,-.8,.9)+gauss(.5)+(tr.includes('lider')?.1:0)+(o.cs&&P.pos==='DEF'?.45:0)+(o.min<35?-.2:ROLE_RATING[P.pos])+ratingLift(P.age,P.pos);
 o.r=Math.round(clamp(r,4.5,10)*10)/10;return o;}
// Assign goals in the same scorer order on both clients and in the live feed.
function setGoalTimes(m,pname,code,year){
 const home=m.hn!=null?m.hn===m.me:m.home!==false;
 const rnd=seeded([code,year,m.comp,m.label,home?m.me:m.opp,home?m.opp:m.me].join('|'));
 const used=new Set(),mine={...m.mg,[pname]:{g:m.min?m.g:0,min:m.min}};
 m.goalMinutes=[];
 function side(ours,count){
  const times=[],roster=ours?mine:(m.og||{});
  function add(minutes=90){
   const lo=minutes<45?91-minutes:1,hi=minutes<45?90:minutes;
   let t=lo+Math.floor(rnd()*(hi-lo+1));
   for(let j=lo;j<=hi&&used.has(t);j++)t=t===hi?lo:t+1;
   used.add(t);times.push(t);return t;
  }
  for(const name of Object.keys(roster).sort()){
   const h=roster[name];
   for(let i=0;i<h.g&&times.length<count;i++){
    const t=add(h.min||90);if(ours&&name===pname)m.goalMinutes.push(t);
   }
  }
  while(times.length<count)add();
  return times;
 }
 m.homeMinutes=side(home,home?m.gf:m.ga);
 m.awayMinutes=side(!home,home?m.ga:m.gf);
 m.goalMinutes.sort((a,b)=>a-b);
 for(const roster of [m.mg,m.og])if(roster)for(const h of Object.values(roster))delete h.min;
}
function applyRatingBonuses(S,P,o,gf,gA,comp,st){
 const second=stylesFor(P.pos)[P.secondSkill];
 if(o.min){
  const assist=comp!=='N'&&S.tip&&assistantTrigger(P.pos,o);
  const extra=(assist ? .3:0)+(comp!=='N'&&S.captain ? .1:0)+(second?.[2](o,gf,gA) ? .1:0);
  if(extra)o.r=Math.min(10,Math.round((o.r+extra)*10)/10);
 }
 const style=playStyle(P);
 if(o.min&&style&&style[2](o,gf,gA)){
  const boosted=Math.min(10,Math.round((o.r+.2)*10)/10);
  if(boosted>o.r){o.r=boosted;o.style=true;st.styleName=style[0];st.styleGames=(st.styleGames||0)+1;}
 }
}
function pm(S,P,meS0,oppStr,oppName,meName,gf,gA,slot,comp,label,home,pen,rp,plays,oppSlot=slot){
 const ntKey=comp==='N'?'PL|'+label+'|'+oppName:null;
 const shared=WS&&(ntKey?S.squadPL?.length:S.hum[meName]?.length||S.hum[oppName]?.length);
 const o=shared?involveShared(S,P,meS0,oppStr,gf,gA,slot,meName,oppName,ntKey,comp==='E'||comp==='C'?label:null,pen&&/— Finał$/.test(label),oppSlot,plays,strikerShare(S,comp)):involve(S,P,meS0,oppStr,gf,gA,slot,rp,strikerShare(S,comp)),st=S.st;
 if(plays){
  o.plays=plays;
  o.interventions=plays.filter(x=>!x.attack&&x.club===meName&&x.name===S.myClubName).length;
  if(o.interventions&&P.pos==='DEF')o.r=Math.min(10,Math.round((o.r+.3*o.interventions)*10)/10);
 }
 if(P.pos==='GK'&&o.min){
  keeperMatch(o,P,oppStr,gf,gA,seeded([WS,S.year,comp,label,meName,oppName,P.name,'saves'].join('|')));
  st.saves=(st.saves||0)+o.saves;
 }
 if(o.min&&pen&&/— Finał$/.test(label))o.baseRating=o.r;
 applyRatingBonuses(S,P,o,gf,gA,comp,st);
 if(o.min>0){st.lift=ratingLift(P.age,P.pos);st.m++;st.g+=o.g;st.a+=o.a;st.rs+=o.r;st.rn++;st.min+=o.min;if(o.cs)st.cs++;if(comp==='L'){st.lgG+=o.g;st.lgM++;}if(comp==='N'){st.ntG+=o.g;st.ntM++;}
  if(o.g>=3)S.hl.push(`🎩 Hat-trick! ${label}, przeciw ${oppName}`);else if(o.g===2&&comp!=='L')S.hl.push(`⚽⚽ Dublet: ${label}, przeciw ${oppName}`);}
 S.m.push({slot,comp,label,home,me:meName,opp:oppName,gf,ga:gA,pen:pen||null,...o});return o;}
function rn2(n){return n===2?'Finał':n===4?'Półfinał':n===8?'Ćwierćfinał':n+'-finał'.replace(/^/,'');}
const rname=n=>n===2?'Finał':n===4?'Półfinał':n===8?'Ćwierćfinał':n===16?'1/8 finału':n===32?'1/16 finału':'1/32 finału';
// One extra scoring chance per side. The opposing defence can stop it like any other chance.
function roomFixture(teams,year,home,away,goals,slot,awaySlot=slot,matchKey=slot){
 if(!teams?.[home]?.length||!teams[away]?.length)return;
 const key=[WS,year,matchKey].join('|'),plays=[];
 const lineups=[home,away].map((club,i)=>{
  const rows=teams[club].map(p=>({...p})).sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0);
  sharedMinutes(key,club,rows,i?awaySlot:slot);
  return rows.filter(p=>p.min);
 });
 if(!lineups[0].length||!lineups[1].length)return;
 for(const [side,players] of lineups.entries()){
  const attackers=players.filter(p=>p.pos==='ATT'||p.pos==='MID');
  let threat=0;
  for(const p of attackers){
   const level=clamp((p.ovr-30)/69,0,1);
   p.weight=(p.pos==='ATT'?.05+.28*level:.04+.21*level)*p.min/90;
   threat+=p.weight;
  }
  const roll=seeded([key,home,away,'attack',side].join('|'));
  if(roll()<Math.min(.55,threat)){
   let pick=roll()*threat;
   const player=attackers.find(p=>(pick-=p.weight)<0);
   goals[side]++;
   plays.push({attack:true,name:player.name,club:side?away:home,pos:player.pos});
  }
 }
 for(const [side,players] of lineups.entries()){
  const defence=players.filter(p=>p.pos==='GK'||p.pos==='DEF');
  let total=0;
  for(const p of defence){
   const level=clamp((p.ovr-30)/69,0,1);
   p.weight=(p.pos==='GK'?.04+.19*level:.025+.125*level)*p.min/90;
   total+=p.weight;
  }
  if(!total)continue;
  const draw=seeded([key,home,away,'defence',side].join('|'));
  const shots=goals[1-side];
  for(let i=0;i<shots;i++){
   if(draw()>=Math.min(.35,total))continue;
   let pick=draw()*total;
   const player=defence.find(p=>(pick-=p.weight)<0);
   goals[1-side]--;
   if(i===shots-1){
    const index=plays.findIndex(x=>x.attack&&x.club===(side?home:away));
    if(index>=0)plays.splice(index,1);
   }
   plays.push({name:player.name,club:side?away:home,pos:player.pos});
  }
 }
 return plays.length?plays:undefined;
}
function europeSlot(rr,progress){return rr*.3+(rr*.9-rr*.3)*progress;}
function runKO(teams,meId,rec,s0,s1,record,adjust){let size=2;while(size<teams.length)size*=2;const byes=size-teams.length,sorted=teams.slice().sort((a,b)=>b.str-a.str);
 let bye=sorted.slice(0,byes),cur=(wr(KOK+'s'),shuffle(sorted.slice(byes))),r=0,meOut=null,tr=Math.log2(size),left=size;
 while(true){const next=bye.slice();
  const rn=cur.length===2&&next.length?'Runda wstępna':rname(left);
  for(let i=0;i<cur.length;i+=2){const x=cur[i],y=cur[i+1];wr(KOK+'|'+r+'|'+x.id+'|'+y.id);const goals=score(x.str,y.str,false),progress=r/Math.max(1,tr-1);
   const plays=adjust?.(x,y,goals,progress,rn);
   const [gx,gy]=goals;let pen=null;
   if(gx===gy){pen=rand()<.5+(x.str-y.str)/90?'x':'y';}wb();
   const w=gx>gy?x:gx<gy?y:(pen==='x'?x:y);
   if(record)record({x,y,gx,gy,pen,rn,progress,...(plays?{plays}:{})});
   if(meId!=null&&(x.id===meId||y.id===meId)){const home=x.id===meId,slot=s0+(s1-s0)*(r/Math.max(1,tr-1));rec({plays,home,opp:home?y:x,gf:home?gx:gy,ga:home?gy:gx,x,y,gx,gy,pen:pen?(w.id===meId?'k+':'k-'):null,rn,slot});if(w.id!==meId&&meOut==null)meOut=rn;}
   next.push(w);}
  r++;left/=2;if(next.length===1){const fin=cur.length?[cur[0].id,cur[1].id]:[];return{winner:next[0].id,final:fin,meOut,meWon:next[0].id===meId};}
  wr(KOK+'s'+r);cur=shuffle(next);wb();bye=[];}
}
function ordered(G,id){return G.clubs.filter(c=>c.lg===id).sort((a,b)=>a.lastPos-b.lastPos);}
function euroEntry(pools,id){
 return pools.cl.includes(id)?'CL':pools.el.includes(id)?'EL':pools.ecl.includes(id)?'ECL':null;
}
// Places for each league: Champions League, Europa League, Conference League.
const EURO_SEATS=Object.fromEntries([...BIG5.map(l=>[l,[3,2,2]]),['por',[0,2,2]],['ere',[0,2,2]],['ekl',[1,2,2]]]);
// `ranked` gives the clubs of a league from the last table. The winner of the Champions League always defends the cup:
// outside the places of its league it enters as an extra team, so nobody loses a place because of it.
function euroSeats(ranked,champion){
 const keys=['cl','el','ecl'],out={cl:[],el:[],ecl:[]};
 for(const [lg,seats] of Object.entries(EURO_SEATS)){
  let ids=ranked(lg),from=0;if(ids.indexOf(champion)>=seats[0])ids=ids.filter(id=>id!==champion);
  keys.forEach((key,i)=>{out[key].push(...ids.slice(from,from+seats[i]));from+=seats[i];});
 }
 if(champion!=null&&!out.cl.includes(champion))out.cl.push(champion);
 return out;
}
// A club banned after a scandal gives its place to the next one in the table.
function euroPools(G){
 const out=bannedClub(G),holder=G.clubs[G.euro?.cl];
 return euroSeats(lg=>ordered(G,lg).filter(c=>c.name!==out).map(c=>c.id),holder&&holder.name!==out?holder.id:null);
}
function dby(S,C,oid,on){if(!(C.rv||[]).includes(oid))return;const m=S.m[S.m.length-1];m.derby=true;S.st.dby=(S.st.dby||0)+1;if(m.g>0){S.st.dg=(S.st.dg||0)+m.g;S.hl.push(`🔥 Gol w derbach z ${on}!`);}}
function ghClub(x,y){return (x&&x.h&&x.h[y]&&x.h[y].club)||(x&&x.club);}
function teamStrengths(G){
 const best=new Map([[G.clubs[G.cid].name,G.p.ovr]]);
 if(G.wcode)for(const x of G.ghosts||[]){
   const club=ghClub(x,G.year),ovr=x.h?.[G.year]?.ovr??x.ovr??0;
   best.set(club,Math.max(best.get(club)||0,ovr));
 }
 const owners=clubOwners(G),staying=clubStays(G);
 return G.clubs.map(c=>{
   let s0=c.base+c.drift-fallHit(G,c.name);const plus=owners.get(c.name)?.plus||0;if(plus)s0=Math.max(s0,Math.min(OWN_CEILING,s0+plus));
   const form=gs('f'+G.year+c.name,2.2);
   return {s0,form,str:s0+form+Math.max(0,(best.get(c.name)||0)-s0)*.08+Math.min(staying.get(c.name)||0,Math.max(0,OWN_CEILING-s0))};
 });
}
const EURO_CUPS={cl:'Liga Mistrzów',el:'Liga Europy',ecl:'Liga Konferencji'};
function buildEurope(G,room,lineups){
 settleFalls(G,room);
 const prev=WS,prevKey=KOK;
 WS=G.wcode;
 try{
   const teamsByClub=lineups||{};
   if(!lineups)for(const p of room||[])(teamsByClub[p.club]??=[]).push(p);
   const rounds=id=>2*(LGBY[G.clubs[id].lg].sz-1);
   const strength=teamStrengths(room?{...G,p:room.find(p=>p.self)||G.p,ghosts:room,ownNow:ownNow(G,room),stayNow:room.find(p=>p.self)?room.find(p=>p.self).profile?.stay||0:stayPlus(G)}:G),pools=euroPools(G),cups={};
   for(const key of Object.keys(EURO_CUPS)){
     const teams=pools[key].map(id=>({id,name:G.clubs[id].name,str:strength[id].str}));
     const games=[];
     KOK=G.year+key;
     const result=runKO(teams,null,null,0,1,m=>games.push(m),(x,y,goals,progress,rn)=>
       roomFixture(teamsByClub,G.year,x.name,y.name,goals,europeSlot(rounds(x.id),progress),europeSlot(rounds(y.id),progress),EURO_CUPS[key]+' — '+rn));
     cups[key]={games,winner:result.winner,final:result.final};
   }
   return cups;
 }finally{WS=prev;KOK=prevKey;wb();}
}
function playEurope(cups,C,rr,rec,S){
 for(const [key,name] of Object.entries(EURO_CUPS)){
   const cup=cups[key];
   for(const m of cup.games){
     const {x,y,gx,gy,pen,rn,progress}=m;
     if(x.id!==C.id&&y.id!==C.id)continue;
     const home=x.id===C.id;
     const won=pen?pen===(home?'x':'y'):(home?gx>gy:gy>gx);
     rec('E',name)({plays:m.plays,progress,x,y,gx,gy,home,opp:home?y:x,gf:home?gx:gy,ga:home?gy:gx,
       pen:pen?(won?'k+':'k-'):null,rn,slot:europeSlot(rr,progress)});
     S.eu={name,code:key.toUpperCase(),won:cup.winner===C.id,out:won?null:rn};
   }
 }
}
// Publish the same injury window before anybody starts simulating the season.
const SHORT_INJURIES=['Stłuczenie uda','Naciągnięcie łydki','Skręcenie kostki'];
function randomInjury(draw,rounds){
 const severity=draw(),s=Math.floor(draw()*Math.max(1,rounds-3));
 if(severity<.15)return {s,d:20+Math.floor(draw()*11),sv:true};
 if(severity<.65){
  const k=Math.floor(draw()*3);
  return {s,d:k+1,name:SHORT_INJURIES[k],sv:false};
 }
 return {s,d:4+Math.floor(draw()*11),sv:false};
}
function injuryPlan(code,year,name,rounds,G){
 const draw=seeded([code,year,'injury',name].join('|'));
 const p=G?.p;
 const chance=p?Math.max(.05,.14-(p.sk.sta-50)*.001)*((p.traits||[]).includes('zelazny')?.7:1)*(primePath(p)==='iron'?.75:1)*(activeService(G,'diet')?.85:1)*originInjury(G):.14;
 let injury=null;
 if(G?.nextInj)injury={s:0,d:G.nextInj.d,sv:G.nextInj.sv??true};
 else if(draw()<chance)injury=randomInjury(draw,rounds);
 if(injury&&G&&activeService(G,'physio'))injury.d=Math.max(1,injury.d-(injury.d>=12?2:1));
 return injury;
}
const inPeak=p=>p?.age>=28&&p.age<=33;
const assistantRules={ATT:'za gola',MID:'za asystę',DEF:'za czyste konto',GK:'za minimum 4 obrony'};
function assistantTrigger(pos,o){
 return {ATT:o.g>0,MID:o.a>0,DEF:o.cs,GK:o.saves>=4}[pos];
}
function recordRivals(G,room){
 if(!room)return;
 const pair=bestTwo(room);
 if(pair.length!==2)return;
 const history=G.rivalHistory??=[];
 if(history.at(-1)?.year===G.year)return;
 history.push({year:G.year,pair:pair.map(x=>({uid:x.uid,name:x.name,points:x.profile.points}))});
}
function markDuels(G,S,room){
 recordRivals(G,room);
 startDuel(G,room);
 if(!room)return;
 const leaders=room.filter(x=>x.profile).sort((a,b)=>b.profile.points-a.profile.points||String(a.uid).localeCompare(String(b.uid))).slice(0,3)
  .filter(x=>inPeak(x.profile)&&x.ovr>=86&&G.clubs.some(c=>c.name===x.club&&c.s0>=80));
 for(const m of S.m){
  if(m.comp==='N')continue;
  const pair=[m.me,m.opp].map(team=>leaders.find(x=>x.club===team));
  if(pair.every(Boolean)&&pair.some(x=>x.self)){
   m.duel=pair.map(({name,club,uid,ovr,profile,self})=>({name,club,uid,ovr,profile,self}));
  }
 }
}
function recordDecade(G,sum){
 const ai=G.decadePool??={};
 const seen=new Set();
 const teams=G.clubs.filter(c=>BIG5.includes(c.lg)).sort((a,b)=>b.s0-a.s0).slice(0,8);
 for(const p of [...G.stars,...teams.flatMap(c=>squad0(G,c).filter(x=>!x.you&&x.ovr>=70))]){
  const key=p.pos+'|'+p.name;
  if(seen.has(key))continue;
  seen.add(key);
  const x=ai[key]??={name:p.name,pos:p.pos,score:0};
  x.score+=Math.max(0,p.ovr-62);
 }
 G.decadeYears=(G.decadeYears||0)+1;
 if(G.hist.length%10)return;
 const seasons=G.decadeYears||10;
 const pool=Object.values(ai).map(x=>({...x,score:x.score*10/seasons}));
 G.decadeYears=0;
 const from=G.hist.at(-10).y,to=sum.y;
 (G.decades??=[]).push({from,to,pool});
 G.decadePool={};
 electDecade(G,sum,(G.ghosts||[]).filter(p=>p.marks).map(p=>({...p,name:p.name.replace(/ 👤$/,'')})).concat(typeof formerPlayers==='function'?formerPlayers():[]));
}
// The XI has more rivals in some positions than in others. The Super Ballon compares everybody.
const XI_POSITION={ATT:1,MID:1.05,DEF:.91,GK:.81};
const SUPER_POSITION={ATT:1,MID:1.09,DEF:1.105,GK:1.085};
const decadeScore=(p,d)=>(p.marks||[]).reduce((s,[y,m,rt,lift])=>s+(y>=d.from&&y<=d.to?Math.min(m,45)*Math.max(0,plainMark(rt,lift,p.pos)-5.8)*.55:0),0);
function electDecade(G,sum,peers){
 const d=G.decades?.at(-1);
 if(!d?.pool||d.to!==sum.y)return;
 const humans=[{name:G.p.name,pos:G.p.pos,marks:G.hist.map(h=>[h.y,h.m,h.rt,h.lift]),self:true},...peers].map(p=>
  ({name:p.name,pos:p.pos,score:decadeScore(p,d),self:p.self,human:true,...(p.uid?{id:p.id||p.uid}:{}),...(p.ret?{ret:true}:{})}));
 const superValue=x=>x.score*(x.human?SUPER_POSITION[x.pos]:1);
 const all=[...d.pool,...humans].filter(x=>x.score>0).sort((a,b)=>superValue(b)-superValue(a)||a.name.localeCompare(b.name));
 d.xi=Object.entries({ATT:3,MID:3,DEF:4,GK:1}).flatMap(([pos,n])=>{
  const value=x=>x.score*(x.human?XI_POSITION[pos]:1);
  return all.filter(x=>x.pos===pos).sort((a,b)=>value(b)-value(a)||a.name.localeCompare(b.name)).slice(0,n);
 });
 sum.decade={from:d.from,to:d.to,xi:d.xi};
 if(!sum.ballon?.deferred)awardDecade(G,sum,all[0]);
 return all.slice(0,5);
}
function awardDecade(G,sum,best){
 const d=G.decades?.at(-1);
 if(!d?.pool||d.to!==sum.y)return;
 if(best){
  d.superBall=sum.decade.superBall={name:best.name,self:!!best.self,...(best.id?{id:best.id}:{})};
  if(best.self&&!G.cab.some(x=>x.y===d.to&&x.t==='SUPER ZŁOTA PIŁKA')){
   G.p.superBalls=(G.p.superBalls||0)+1;
   G.cab.push({y:d.to,t:'SUPER ZŁOTA PIŁKA',i:'👑'});
   sum.aw?.push({t:'SUPER ZŁOTA PIŁKA',i:'👑',big:true});
  }
 }
 delete d.pool;
 if(creditDecadeXI(G,d))sum.aw?.push({t:DECADE_XI,i:'🏟️',big:true});
}
const DECADE_XI='JEDENASTKA DEKADY',DECADE_XI_POINTS=50;
// One award per decade, also for line-ups announced before the award existed.
function creditDecadeXI(G,d){
 if(d.pool||!d.xi?.some(x=>x.self)||G.cab.some(x=>x.y===d.to&&x.t===DECADE_XI))return false;
 G.p.decadeXI=(G.p.decadeXI||0)+1;
 G.cab.push({y:d.to,t:DECADE_XI,i:'🏟️'});
 if(G.wager)G.wager.base+=d.to<G.wager.year?DECADE_XI_POINTS:0;
 return true;
}
function honourShirt(G){
 const club=clubLegacies(G).find(x=>x.seasons>=8&&x.m>=250&&x.titles>=3);
 return club?{...club,number:G.p.clubNums?.[club.club]||ownNumber(G.p)}:null;
}
// One captain in a club, also when friends play there together. Whoever took the armband first keeps it.
const captainSince=G=>G.captainClub===G.cid?G.captainAt||0:null;
function mateCaptain(G,mates=G.ghosts||[]){
 const club=G.clubs[G.cid].name,since=x=>{const p=x.profile||x.h?.[x.y]?.profile;return x.capAt!==undefined?x.capAt:p?.captain?p.capAt||0:null;};
 return mates.filter(x=>x.club===club&&since(x)!=null).map(x=>({uid:String(x.uid),name:x.name.replace(/ 👤$/,''),at:since(x)})).sort((a,b)=>a.at-b.at||(a.uid<b.uid?-1:1))[0]||null;
}
function settleCaptain(G,mates,uid){
 const at=captainSince(G),mate=at!=null&&mateCaptain(G,mates);
 if(!mate||at<mate.at||at===mate.at&&String(uid)<mate.uid)return '';
 delete G.captainClub;delete G.captainAt;return mate.name;
}
function clubEntry(G){
 const c=G.clubs[G.cid],paid=(G.falls||[]).find(f=>f.paid&&G.year-f.y<=FALL_HIT.length);
 const p=G.p,value=valOf(p),profile={age:p.age,points:careerScore({...p,...p.cs,clean:p.cs.cs,pv:Math.max(p.pv||0,value)}),value,form:G.hist.at(-1)?.rt||0,captain:G.captainClub===G.cid,capAt:captainSince(G),duel:G.dduel?.uid||null,own:ownShare(G),stay:stayPlus(G),...(onBench(G)?{bench:1}:{}),saved:paid?{club:paid.club,y:paid.y,stayed:!!paid.stayed}:null};
 return {club:c.name,ovr:p.ovr,profile,inj:injuryPlan(G.wcode,G.year,G.p.name,2*(LGBY[c.lg].sz-1),G)};
}
// Scouting uses an independent draw so the choice never changes match results.
const SCOUT_GOALS={
 regular:{text:'Mecze z minimum 60 minutami',target:15,count:m=>Number(m.min>=60)},
 form:{text:'Mecze z oceną co najmniej 7,5',target:6,count:m=>Number(m.r>=7.5)},
 ATT:{text:'Strzelone gole',target:15,count:m=>m.g},
 MID:{text:'Asysty',target:14,count:m=>m.a},
 GK:{text:'Obronione strzały',target:85,count:m=>m.saves||0},
 DEF:{text:'Czyste konta przy min. 60 minutach',target:7,count:m=>Number(m.min>=60&&m.ga===0)}
};
function scoutTrigger(G){
 const {age,ovr}=G.p,calls=G.scoutCalls||{};
 if(age>=45||Object.values(calls).includes(G.year))return null;
 const prime=age>=28&&age<=33&&!calls.prime;
 if(prime&&age===33)return 'prime';
 if(ovr>=84&&!calls.rating)return 'rating';
 return prime?'prime':null;
}
function scoutOptions(G){
 const P=G.p;
 if(!scoutTrigger(G)&&G.scoutChoice==null)return [];
 const rnd=seeded([G.wcode,G.year,P.name,G.cid,'scout'].join('|'));
 const pool=G.clubs.filter(c=>c.id!==G.cid&&c.lg!=='u17'&&c.lg!=='sa'&&c.s0<=P.ovr+6&&(LGBY[c.lg].c==='PL'||P.ovr>=66));
 const options=[];
 for(const [goal,offset,percent] of [['regular',-5,5],['form',0,10],[P.pos,4,15]]){
  if(!pool.length)break;
  const near=c=>Math.abs(c.s0-P.ovr-offset);
  pool.sort((a,b)=>near(a)-near(b)||a.id-b.id);
  const [c]=pool.splice(Math.floor(rnd()*Math.min(4,pool.length)),1);
  options.push({cid:c.id,goal,percent});
 }
 return options;
}
function selectedScout(G,options=scoutOptions(G)){
 return options.find(o=>o.cid===G.scoutChoice);
}
function chooseScout(G,cid){
 const trigger=scoutTrigger(G);
 if(G.phase!=='hub'||!trigger||G.scoutChoice!=null||!scoutOptions(G).some(o=>o.cid===cid))return false;
 (G.scoutCalls??={})[trigger]=G.year;
 G.scoutChoice=cid;
 return true;
}
function scoutProgress(scout,matches){
 const goal=SCOUT_GOALS[scout.goal];
 return matches.reduce((n,m)=>n+(m.min>0?goal.count(m):0),0);
}
function runSeason(G,roster,europe,room){expandLeagues(G.clubs);lockStyle(G.p);const P=G.p,C=G.clubs[G.cid],L=LGBY[C.lg];WS=G.wcode||null;
 const scout=selectedScout(G);
 const self=room?.find(x=>x.self);
 const others=room?room.filter(x=>!x.self):G.ghosts||[];
 settleFalls(G,room);
 const world=room?{...G,p:{ovr:self?.ovr??P.ovr},ghosts:others,ownNow:ownNow(G,room),stayNow:self?self.profile?.stay||0:stayPlus(G)}:G,strengths=teamStrengths(world);
 G.owned=[...clubOwners(world)].map(([club,o])=>({club,men:o.men,y:G.year}));
 G.clubs.forEach(c=>Object.assign(c,strengths[c.id]));
 const lostBand=self&&settleCaptain(G,others,self.uid);
 (G.hseq=G.hseq||{})[G.year]=G.wcode?clubEntry(G):{club:C.name,ovr:P.ovr};
 const S={year:G.year,lg:L.id,club:C.id,m:[],st:{m:0,g:0,a:0,saves:0,rs:0,rn:0,cs:0,lgG:0,lgM:0,ntM:0,ntG:0,min:0},hl:[],inj:null,cup:null,eu:null,nt:null,called:false,caps:0};
 if(G.own)S.ownLg=G.clubs[G.own.cid].lg;
 S.scout=scout;S.crash=crashClubs(G,room);S.risk=scandalClubs(G,room);
 S.hum={};
 if(WS){
  S.myClubName=self?.name||P.name;S.matchOvr=self?.ovr??P.ovr;
  for(const x of others){
   const xc=ghClub(x,G.year),name=x.name.replace(/ 👤$/,'');
   const lg=G.clubs.find(c=>c.name===xc)?.lg||L.id;
   const inj=room?x.inj:x.injY===G.year?x.inj:injuryPlan(WS,G.year,name,2*(LGBY[lg].sz-1));
   (S.hum[xc]??=[]).push({name,pos:x.pos,ovr:x.h?.[G.year]?.ovr??x.ovr,inj,...((x.profile||x.h?.[G.year]?.profile)?.bench?{bench:1}:{})});
  }
 }
 S.mates=S.hum[C.name]||[];
 S.role=benchRole(G,C.id,P.age,promisedRole(G,C.id,P.age,roleOf(P,C)));S.bench=Number(!!(self?self.profile?.bench:onBench(G)));S.rp=ROLEP[S.role];S.hot=clamp(1+gauss(.16),.72,1.32);if(G.tipOn){G.assistantClub=G.cid;delete G.tipOn;}
 S.tip=G.assistantClub===G.cid;
 S.captain=G.captainClub===G.cid||room?.some(x=>x.club===C.name&&x.profile?.captain);
 if(lostBand)S.hl.push('©️ Opaskę kapitana nosi '+lostBand+' — wcześniej ją dostał');
 if(G.nextHot){S.hot=clamp(S.hot*G.nextHot,.6,1.5);S.hl.push(G.nextHot>1?'🔥 Wchodzisz w sezon z pewnością siebie':'🥶 Słabszy start sezonu');G.nextHot=null;}
 const rr=2*(L.sz-1);S.rr=rr;
 const rank=G.clubs.filter(c=>c.lg===L.id).sort((a,b)=>b.s0-a.s0).findIndex(c=>c.id===C.id)+1;S.goalPos=rank<=2?2:rank<=Math.ceil(L.sz/2)?Math.ceil(L.sz/2):L.sz-(directDrop(L.id)||2);
 S.goalTxt=rank<=2?'walka o czołówkę':rank<=Math.ceil(L.sz/2)?'górna połowa tabeli':TOP_OF[L.id]?'miejsce w top '+S.goalPos:'utrzymanie';
 if(WS){
  S.inj=self?self.inj:injuryPlan(WS,G.year,P.name,rr,G.nextInj?G:null);
  if(S.inj)S.hl.push(G.nextInj?.reason||(S.inj.name?'🩹 '+S.inj.name:S.inj.sv?'🚑 Poważna kontuzja — długa przerwa':'🩹 Kontuzja — przerwa od gry'));
  G.nextInj=null;
  G.hseq[G.year].inj=S.inj;
 }else{
 const pinj=Math.max(.05,.14-(P.sk.sta-50)*.001)*((P.traits||[]).includes('zelazny')?.7:1)*(primePath(P)==='iron'?.75:1)*(activeService(G,'diet')?.85:1)*originInjury(G);
 if(G.nextInj){const ni=G.nextInj;G.nextInj=null;S.inj={s:0,d:ni.d,sv:ni.sv??true};S.hl.push(ni.reason||'🚑 Zerwane więzadła — wracasz po długiej przerwie');}else if(rand()<pinj){S.inj=randomInjury(rand,rr);S.hl.push(S.inj.name?'🩹 '+S.inj.name:S.inj.sv?'🚑 Poważna kontuzja — długa przerwa':'🩹 Kontuzja — przerwa od gry');}
 if(S.inj&&activeService(G,'physio'))S.inj.d=Math.max(1,S.inj.d-(S.inj.d>=12?2:1));
 }
 const teams=WS?{...S.hum,[C.name]:[...S.mates,{name:S.myClubName,pos:P.pos,ovr:S.matchOvr,bench:S.bench,inj:S.inj}]}:null;
 // ligi
 const pools=euroPools(G);const eu=euroEntry(pools,C.id);
 for(const lg of LG){const ids=G.clubs.filter(c=>c.lg===lg.id).map(c=>c.id),T={};ids.forEach(i=>T[i]={id:i,w:0,d:0,l:0,gf:0,ga:0,pts:0});
  const isMe=lg.id===L.id;
  fixtures(ids).forEach((rd,ri)=>rd.forEach(([h,a])=>{const H=G.clubs[h],A=G.clubs[a];wr(G.year+'|'+lg.id+'|'+ri+'|'+h+'|'+a);const goals=score(H.str,A.str,lg.t<=3.5);wb();
   const plays=roomFixture(teams,G.year,H.name,A.name,goals,ri);
   const [gh,ga]=goals;
   if(isMe&&(h===C.id||a===C.id)){const home=h===C.id;pm(S,P,C.s0,home?A.str:H.str,home?A.name:H.name,C.name,home?gh:ga,home?ga:gh,ri,'L',`Kolejka ${ri+1}${(C.rv||[]).includes(home?a:h)?' 🔥 DERBY':''}`,home,null,S.rp,plays);dby(S,C,home?a:h,home?A.name:H.name);S.m[S.m.length-1].gh=gh;S.m[S.m.length-1].ga2=ga;S.m[S.m.length-1].hn=H.name;S.m[S.m.length-1].an=A.name;}
   T[h].gf+=gh;T[h].ga+=ga;T[a].gf+=ga;T[a].ga+=gh;if(gh>ga){T[h].w++;T[a].l++;T[h].pts+=3;}else if(gh<ga){T[a].w++;T[h].l++;T[a].pts+=3;}else{T[h].d++;T[a].d++;T[h].pts++;T[a].pts++;}}));
  const guilty=G.scandal;if(guilty&&!guilty.done&&guilty.points&&G.year===guilty.y+1){const row=Object.values(T).find(r=>G.clubs[r.id].name===guilty.club);if(row){row.pts-=guilty.points;row.minus=guilty.points;}}
  const tab=Object.values(T).sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||(WS?a.id-b.id:rand()-.5));G.tables[lg.id]=tab;tab.forEach((r,i)=>G.clubs[r.id].newPos=i+1);
  if(isMe){S.table=tab;S.pos=tab.findIndex(r=>r.id===C.id)+1;}}
 // puchar krajowy
 const polHigh=L.c==='PL'&&L.t>=6;
 const cupLeagues=polHigh?['ii','i','ekl']:[L.id,TOP_OF[L.id]||SECOND[L.id]];
 const cupIds=G.clubs.filter(c=>cupLeagues.includes(c.lg)).map(c=>c.id);
 const cupSlot=(id,progress)=>2*(LGBY[G.clubs[id].lg].sz-1)*(.15+.7*progress);
 const cupName=polHigh?'Puchar Polski':CUPN[L.id];
 const tm=ids=>ids.map(i=>({id:i,str:G.clubs[i].str,name:G.clubs[i].name}));
 let rec=(comp,nm)=>x=>{const gm=pm(S,P,C.s0,x.opp.str,x.opp.name,C.name,x.gf,x.ga,x.slot,comp,`${nm} — ${x.rn}`,x.home,x.pen,S.rp*(comp==='C'?.9:1),x.plays,comp==='E'?europeSlot(2*(LGBY[G.clubs[x.opp.id].lg].sz-1),x.progress):cupSlot(x.opp.id,x.progress));const m=S.m[S.m.length-1];m.hn=x.x.name;m.an=x.y.name;m.gh=x.gx;m.ga2=x.gy;};
 KOK=G.year+'cup';const cr=runKO(tm(cupIds),C.id,rec('C',cupName),rr*.15,rr*.85,null,(x,y,goals,progress,rn)=>roomFixture(teams,G.year,x.name,y.name,goals,cupSlot(x.id,progress),cupSlot(y.id,progress),cupName+' — '+rn));S.cup={name:cupName,won:cr.meWon,out:cr.meOut};
 // europa
 if(WS){
   const cups=europe||buildEurope(G,room,teams);
   playEurope(cups,C,rr,rec,S);
   G.euro={cl:cups.cl.winner,clF:cups.cl.final,el:cups.el.winner,ecl:cups.ecl.winner};
 }else{
 KOK=G.year+'cl';const clr=runKO(tm(pools.cl),eu==='CL'?C.id:null,rec('E','Liga Mistrzów'),rr*.3,rr*.9);
 KOK=G.year+'el';const elr=runKO(tm(pools.el),eu==='EL'?C.id:null,rec('E','Liga Europy'),rr*.3,rr*.9);
 KOK=G.year+'ecl';const eclr=runKO(tm(pools.ecl),eu==='ECL'?C.id:null,rec('E','Liga Konferencji'),rr*.3,rr*.9);
 G.euro={cl:clr.winner,clF:clr.final,el:elr.winner,ecl:eclr.winner};
 if(eu==='CL')S.eu={name:'Liga Mistrzów',won:clr.meWon,out:clr.meOut,code:'CL'};if(eu==='EL')S.eu={name:'Liga Europy',won:elr.meWon,out:elr.meOut,code:'EL'};if(eu==='ECL')S.eu={name:'Liga Konferencji',won:eclr.meWon,out:eclr.meOut,code:'ECL'};
 }
 // reprezentacja
 S.called=ntCalled(P.name,P.ovr,G.year);
 if(WS){
   const members=roster||[{name:P.name,pos:P.pos,ovr:P.ovr,self:true},...(G.ghosts||[]).map(x=>({
     name:x.name.replace(/ 👤$/,''),pos:x.pos,ovr:x.h?.[G.year]?.ovr??x.ovr
   }))];
   S.squadPL=members.filter(x=>ntCalled(x.name,x.ovr,G.year)).map(x=>({...x,name:x.display||x.name}));
   S.myPL=S.squadPL.find(x=>x.self)?.name;
   S.called=!!S.myPL;
   wr('caps|'+G.year+'|'+S.myPL);
 }
 S.caps=S.called?rint(4,9):0;
 if(S.called){P.caps+=S.caps;P.capsG+=pois(S.caps*POS[P.pos].gs*.55*clamp(P.ovr/72,.6,1.4));}
 wb();
 runNT(G,S,C);
 if(WS){P.caps+=S.st.ntM;P.capsG+=S.st.ntG;S.caps+=S.st.ntM;}
 S.m.sort((a,b)=>a.slot-b.slot);
 for(const m of S.m)if(m.comp!=='N'&&G.betrayed?.includes(m.opp))m.whistles=true;
 markReturn(G,S);
 S.m.forEach(m=>setGoalTimes(m,m.comp==='N'&&S.myPL?S.myPL:S.myClubName||P.name,G.wcode,S.year));
 markDuels(G,S,room);markSig(G,S);
 S.stars=starMatch(G,room);
 for(const m of S.m)if(finalPenalty(m)&&m.comp!=='N'){
  const eligible=m.finalLineup?.filter(h=>inPeak(room?.find(x=>x.name===h.name&&x.club===h.team)?.profile));
  if(eligible?.length){
   const i=Math.floor(seeded([G.wcode,S.year,m.label,m.hn,m.an,'90'].join('|'))()*eligible.length);
   m.startTeam=eligible[i].team;
  }
  // A goalkeeper alone in the final has the penalties to stop. One more save in the 90th minute would be the same thing twice.
  if(m.startTeam||(!m.kicker&&m.min&&inPeak(P)&&P.pos!=='GK')){
   m.lastMinute=true;
   m.finalLineup??=[{name:S.myClubName||P.name,team:m.me,pos:P.pos,ovr:P.ovr}];
  }
 }
 markEra(G,S);
 return S;}
function ntCalled(name,ovr,y){if(ovr<64)return false;const r=WS?seeded(WS+'|call|'+y+'|'+name)():rand();return r<clamp((ovr-61)/18,0,.97);}
function runNT(G,S,C){const P=G.p,ey=G.year+1;G.ntw=null;if(ey<2028||ey%2)return;const wc=(ey-2030)%4===0,name=(wc?'Mistrzostwa Świata ':'Euro ')+ey;
 KOK=G.year+'nt';wr(KOK+'q');const pol=rand()<.72;wb();
 const list=(wc?WCT.concat(WCX):EU).map(([code,n,s])=>({id:code,name:n,str:s+gs(KOK+code,2)}));
 const best=WS?Math.max(0,...S.squadPL.map(h=>h.ovr)):(ntCalled(P.name,P.ovr,G.year)?P.ovr:0);
 const polStr=76+(best?clamp((best-66)*.4,-2,11):0)+gs(KOK+'PL',2);
 list.push(pol?{id:'PL',name:'Polska',str:polStr}:{id:'SE',name:'Szwecja',str:73+gs(KOK+'SE',2)});
 const me0=pol&&S.called?'PL':null,sl=S.rr+1,ng=list.length/4,L='ABCDEFGH';
 // losowanie grup z koszyków
 const srt=list.slice().sort((a,b)=>b.str-a.str),groups=[];for(let g=0;g<ng;g++)groups.push({n:L[g],t:[]});
 for(let pot=0;pot<4;pot++){wr(KOK+'pot'+pot);const p=shuffle(srt.slice(pot*ng,pot*ng+ng));wb();p.forEach((x,i)=>groups[i].t.push(x));}
 const adv=[];let meOutG=false;
 groups.forEach(gr=>{const T={};gr.t.forEach(x=>T[x.id]={id:x.id,name:x.name,w:0,d:0,l:0,gf:0,ga:0,pts:0});
  const pr=[[0,1],[2,3],[0,2],[1,3],[0,3],[1,2]];
  pr.forEach(([a,b],k)=>{const x=gr.t[a],y=gr.t[b];wr(KOK+'g'+gr.n+k);const[gx,gy]=score(x.str,y.str,false);wb();
   const A=T[x.id],B=T[y.id];A.gf+=gx;A.ga+=gy;B.gf+=gy;B.ga+=gx;if(gx>gy){A.w++;B.l++;A.pts+=3;}else if(gx<gy){B.w++;A.l++;B.pts+=3;}else{A.d++;B.d++;A.pts++;B.pts++;}
   if(me0&&(x.id===me0||y.id===me0)){const home=x.id===me0,o=home?y:x;pm(S,P,70,o.str,o.name,'Polska',home?gx:gy,home?gy:gx,sl+k*.05,'N',`${name} — grupa ${gr.n}`,true,null,.85);const m=S.m[S.m.length-1];m.hn=x.name;m.an=y.name;m.gh=gx;m.ga2=gy;}});
  gr.rows=Object.values(T).sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf);
  gr.rows.slice(0,2).forEach(r=>adv.push(gr.t.find(x=>x.id===r.id)));
  if(me0&&gr.t.some(x=>x.id===me0)&&!gr.rows.slice(0,2).some(r=>r.id===me0))meOutG=true;});
 const me=me0&&!meOutG?me0:null;
 const rec=x=>{pm(S,P,70,x.opp.str,x.opp.name,'Polska',x.gf,x.ga,sl+1+x.slot*.01,'N',`${name} — ${x.rn}`,true,x.pen,.85);const m=S.m[S.m.length-1];m.hn=x.x.name;m.an=x.y.name;m.gh=x.gx;m.ga2=x.gy;};
 const r=runKO(adv,me,rec,0,3);const nm=id=>(list.find(x=>x.id===id)||{}).name||id;
 G.ntw={w:r.winner,f:r.final,name};
 S.ntt={name,wc,groups:groups.map(g=>({n:g.n,rows:g.rows})),winner:nm(r.winner),final:r.final.map(nm),pl:pol,meIn:!!me0};
 if(me0)S.nt={name,stage:meOutG?'odpadasz w grupie':r.meWon?'MISTRZ!':r.meOut||'?',won:!meOutG&&r.meWon};}
// ===== PODSUMOWANIE =====
const AWARDS={};
const SERVICE_LIMIT=2;
const SERVICES=[
 {id:'psy',group:'Rozwój',icon:'🧠',name:'Psycholog',price:1500000,desc:'+1 pkt przy średniej ocenie poniżej 6,5'},
 {id:'coach',group:'Rozwój',icon:'🏋️',name:'Trener personalny',price:3000000,desc:'+1 pkt do rozdania'},
 {id:'tech',group:'Rozwój',icon:'⚽',name:'Trener techniki',price:4000000,skill:'dri',desc:'+1 do dryblingu, maks. 85'},
 {id:'speed',group:'Rozwój',icon:'🏃',name:'Trener szybkości',price:4500000,skill:'spd',desc:'+1 do szybkości, maks. 85'},
 {id:'pitch',group:'Rozwój',icon:'🏟️',name:'Prywatne boisko',price:10000000,desc:'+1 pkt lub +2 pkt za co najmniej 20 występów'},
 {id:'diet',group:'Zdrowie',icon:'🥗',name:'Dietetyk',price:1000000,desc:'O 15% mniejsze ryzyko losowej kontuzji'},
 {id:'physio',group:'Zdrowie',icon:'💆',name:'Fizjoterapeuta',price:2500000,desc:'Kontuzja krótsza o 1 mecz, od 12 meczów o 2'},
 {id:'clinic',group:'Zdrowie',icon:'🏥',name:'Prywatna klinika',price:15000000,desc:'Od 33 lat chroni 50% punktów umiejętności traconych z wiekiem. Zaokrąglamy na Twoją korzyść.'}
];
const activeService=(G,id)=>G.services?.[id]===G.year;
const activeServices=G=>SERVICES.filter(x=>activeService(G,x.id));
function serviceBlock(G,x){
 if(G.p.age>=45)return 'Koniec kariery';
 const active=activeServices(G);
 if(active.length>=SERVICE_LIMIT)return 'Limit 2/2';
 if(active.some(item=>item.group===x.group))return 'Limit grupy';
 if(x.id==='clinic'&&G.p.age<33)return 'Od 33 lat';
 if(x.skill&&G.p.sk[x.skill]>=85)return 'Limit 85';
 return '';
}
function trainingPoints(item,st,avg){
 if(item.id==='psy')return st.rn&&avg<6.5?1:0;
 if(item.id==='coach')return 1;
 if(item.id==='pitch')return st.m>=20?2:1;
 return 0;
}
function subscribe(G,id){
 const x=SERVICES.find(s=>s.id===id);
 if(!x||G.phase!=='hub'||activeService(G,id)||serviceBlock(G,x)||!(G.p.money>=x.price))return false;
 G.p.money-=x.price;
 (G.services??={})[id]=G.year;
 return true;
}
// Services the player wants every season: one from each group. They are bought when a new season opens and there is money for them.
function toggleRenewal(G,id){
 const x=SERVICES.find(s=>s.id===id);if(!x)return false;
 const list=G.autoServices||[],on=!list.includes(id);
 G.autoServices=list.filter(k=>k!==id&&!(on&&SERVICES.find(s=>s.id===k)?.group===x.group));
 if(on)G.autoServices.push(id);
 return true;
}
function renewServices(G){
 delete G.renewed;if(!G.autoServices?.length)return;
 const paid=[],short=[];
 for(const x of SERVICES)if(G.autoServices.includes(x.id)&&!activeService(G,x.id)&&!serviceBlock(G,x))(subscribe(G,x.id)?paid:short).push(x.id);
 if(paid.length||short.length)G.renewed={y:G.year,paid,short};
}
function naturalDev(P,services=[],elite=false,summary=null){const ch={},a=P.age-(P.late&&P.age>29?LATE_YEARS:0)-(P.age>29?P.slow||0:0);SK.forEach(([k])=>{let d;if(a<=18)d=1.8+gauss(.8);else if(a<=21)d=1.2+gauss(.8);else if(a<=25)d=.4+gauss(.6);else if(a<=29)d=gauss(.4);else if(a<=32)d=(k==='spd'?-2:k==='sta'?-1.5:-.8)+gauss(.5);else d=(k==='spd'?-3:k==='sta'?-2.5:k==='phy'?-2:-1.2)+gauss(.6);
 if(a>=22&&a<=29&&P.ovr<89&&P.sk[k]<90)d+=.55;
 if(elite&&a<=32)d+=1.5;
 if(a>=35)d-=Math.min(2,(a-34)*.4);
 ch[k]=Math.round(d);});
 for(const x of services)if(x.skill&&P.sk[x.skill]+ch[x.skill]<85)ch[x.skill]++;
 for(const [k] of SK)ch[k]=clamp(P.sk[k]+ch[k],20,99)-P.sk[k];
 // At home the years take nothing away.
 if(summary?.homeLvl)for(const [k] of SK)ch[k]=Math.max(0,ch[k]);
 if(a>=33&&services.some(x=>x.id==='clinic')){
   // Zaokrąglaj dla całego sezonu, aby kilka spadków po 1 pkt nie znikało w całości.
   const losses=Object.keys(ch).filter(k=>ch[k]<0).sort((x,y)=>ch[x]-ch[y]);
   let total=0;
   for(const k of losses){
     const loss=-ch[k];
     ch[k]=-Math.floor((loss+total%2)/2);
     total+=loss;
   }
   if(summary)summary.clinicSaved=Math.ceil(total/2);
 }
 for(const [k] of SK)P.sk[k]+=ch[k];
 P.ovr=ovrNow(P);return ch;
}
const salaryOf=(c,P,agent)=>c.lg==='sa'?Math.round((5000000+Math.max(0,P.ovr-70)*800000)*(c.s0/85)):Math.round(3000*Math.exp((c.s0-35)/6.6)*clamp(1+(P.ovr-c.s0)/50,.6,1.6)*(agent?1.1:1)/100)*100;
// No plan before 22. The first option is the default for old saves and Turbo.
const SEASON_GOALS={
 team:{text:'Wygrane mecze ligowe z Twoim udziałem',target:8,prize:'20% pensji',counts:m=>m.comp==='L'&&m.gf>m.ga},
 personal:{text:'Mecze z oceną co najmniej 8,0',target:5,prize:'3 pkt rozwoju (limit 50)',counts:m=>m.r>=8}
};
const VETERAN_SKILLS=[['spd','Szybkość'],['sta','Kondycja'],['phy','Siła']];
function seasonPlan(G){
 const p=G.p;
 if(p.age<=21)return null;
 if(p.age<=32)return {stage:'🎯 Cel sezonu',options:[['team','Drużynowy'],['personal','Indywidualny']]};
 if(p.veteranSkill||p.age>=45)return null;
 return {stage:'🛡 Weteran',options:VETERAN_SKILLS,
  description:'Wybierasz raz na całą karierę. Wybrana umiejętność będzie spadać o maksymalnie 2 pkt mniej w każdym sezonie.'};
}
function chosenPlan(G,plan){
 return plan.options.find(([id])=>id===G.planChoice)||plan.options[0];
}
function planProgress(id,matches){
 const goal=SEASON_GOALS[id];
 return matches.filter(m=>m.min>0&&goal.counts(m)).length;
}
function resolvePlan(G,S,sum){
 const p=G.p;
 if(p.age>=33){
  const skill=VETERAN_SKILLS.find(([id])=>id===(p.veteranSkill||G.planChoice));
  if(!skill)return;
  const [id,label]=skill;
  p.veteranSkill=id;
  p.veteranYear??=G.year;
  const gain=Math.min(2,Math.max(0,-sum.dev[id]));
  p.sk[id]+=gain;sum.dev[id]+=gain;p.ovr=ovrNow(p);
  if(p.veteranYear===G.year)sum.plan={stage:'🛡 Weteran',label,message:'Ochrona przed spadkiem: '+gain+' pkt.'};
  return;
 }
 const plan=seasonPlan(G);
 if(!plan)return;
 const [id,label]=chosenPlan(G,plan),goal=SEASON_GOALS[id],value=planProgress(id,S.m),won=value>=goal.target;
 let message=goal.text+' · '+value+' / '+goal.target+'. ';
 if(id==='team'){
  sum.planBonus=won?Math.round(sum.sal0*.2):0;
  sum.sal+=sum.planBonus;p.money+=sum.planBonus;
  if(won)message+='Premia +'+sum.planBonus.toLocaleString('pl-PL')+' €';
 }else if(won){
  const bonus=Math.min(3,50-sum.pts.tot);
  if(bonus){sum.pts.tot+=bonus;sum.pts.lines.push(['Indywidualny cel sezonu',bonus]);}
  message+=bonus?'+'+bonus+' pkt rozwoju.':'Osiągnięto limit 50 pkt.';
 }
 sum.plan={stage:plan.stage,label,message:message+(won?'':'Cel nieosiągnięty.'),value,won};
}
const DEAL_AVG=7.3;
// Every position has a season award of its own; the bar to beat is the same for the whole room.
const SEASON_RACE={ATT:['Król strzelców','👟','gole'],MID:['Król asyst','🎯','asysty'],DEF:['Obrońca sezonu','🛡️','średnia ocen'],GK:['Złota Rękawica','🧤','czyste konta']};
const RACE_BAR={MID:[26,9],DEF:[7.6,.25],GK:[14,6]};
// League assists of everybody and the number to beat, the same for the whole league.
const leagueAssists=S=>S.m.reduce((n,m)=>n+(m.comp==='L'&&m.min>0?+m.a||0:0),0);
const assistBar=(G,S,L)=>Math.max(4,Math.round((RACE_BAR.MID[0]+seeded(['nagroda',G.wcode||G.p.name+'|'+(G.firstClub??''),S.year,L.id,'MID'].join('|'))()*RACE_BAR.MID[1])*(L.sz-1)/19));
function seasonRace(G,S,L,goalBar,all=false){
 const pos=G.p.pos,rnd=seeded(['nagroda',G.wcode||G.p.name+'|'+(G.firstClub??''),S.year,L.id,pos].join('|')),[title,i,unit]=SEASON_RACE[pos];
 const own=S.m.filter(m=>m.comp==='L'&&m.min>0),decimals=pos==='DEF',step=decimals?.01:1,total=k=>own.reduce((n,m)=>n+(+m[k]||0),0);
 const value={ATT:()=>S.st.lgG,MID:()=>total('a'),GK:()=>own.filter(m=>m.cs).length,DEF:()=>own.length>=L.sz-1?Math.round(total('r')/own.length*100)/100:0}[pos]();
 const bar=pos==='ATT'?goalBar:decimals?Math.round((RACE_BAR.DEF[0]+rnd()*RACE_BAR.DEF[1])*100)/100:Math.max(4,Math.round((RACE_BAR[pos][0]+rnd()*RACE_BAR[pos][1])*(L.sz-1)/19));
 const won=value>=bar;let v=won?bar-step:bar;
 const names=G.clubs.filter(c=>c.lg===L.id).flatMap(c=>squad(G,c).filter(x=>x.pos===pos&&!x.you&&!x.ghost&&x.name!==G.p.name).map(x=>({name:x.name,club:c.name,k:x.ovr+rnd()*9}))).sort((a,b)=>b.k-a.k).slice(0,3);
 const rows=names.map(({name,club})=>{const row={name,club,v:Math.round(v*100)/100};v-=step*(1+Math.floor(rnd()*3));return row;});
 rows.push({name:G.p.name,club:G.clubs[S.club].name,v:value,you:true});rows.sort((a,b)=>b.v-a.v);
 if(all)return {t:title+' — '+L.n,i,unit,decimals,won,bar,step,value,rows};
 const race={t:title+' — '+L.n,i,unit,decimals,won,rows:rows.slice(0,3)};
 return race.rows.length===3&&race.rows.some(x=>x.you)?race:null;
}
// ===== JEDNA KORONA W POKOJU =====
// Everybody plays the season alone, so two friends in one league could both beat the bar. The numbers of all friends decide who takes the award.
const SOLO_AWARD=/^(Król strzelców|Król asyst|Obrońca sezonu|Złota Rękawica|Piłkarz sezonu) — /;
// [league, position, league goals, value in the race of the position, league matches, score of the player of the season]
const cleanRace=r=>Array.isArray(r)&&r.length===6&&Object.hasOwn(LGBY,r[0])&&Object.hasOwn(SEASON_RACE,r[1])&&r.slice(2).every(Number.isFinite)?r:null;
const raceTitle=(kind,lg)=>kind+' — '+LGBY[lg].n;
// Players of every position count in the race for assists, as they do for goals.
const assistsOf=(r,n)=>Number.isFinite(n)&&n>=0?n:r[1]==='MID'?r[3]:-1;
function raceRivals(G,y,list,uid=''){
 const me=cleanRace(G.races?.[y]);if(!me)return [];
 const [lg,pos,goals,value,m,star]=me,same=list.map(x=>({...x,r:cleanRace(x.races?.[y])})).filter(x=>x.r&&x.r[0]===lg&&x.uid!==uid),helped=assistsOf(me,G.assists?.[y]);
 // Equal numbers: fewer matches win, then always the same person for everybody.
 const best=(kind,mine,value,fits=()=>true)=>{
  const top=same.filter(fits).map(x=>({uid:x.uid,name:x.name,club:x.club,v:value(x),m:x.r[4]})).filter(x=>x.v>mine||x.v===mine&&(x.m<m||x.m===m&&String(x.uid)<String(uid))).sort((p,q)=>q.v-p.v||p.m-q.m||(String(p.uid)<String(q.uid)?-1:1))[0];
  return top?[{t:raceTitle(kind,lg),...top}]:[];};
 return [...best('Król strzelców',goals,x=>x.r[2]),...best('Król asyst',helped,x=>assistsOf(x.r,x.assists?.[y])),...pos==='DEF'||pos==='GK'?best(SEASON_RACE[pos][0],value,x=>x.r[3],x=>x.r[1]===pos):[],...star?best('Piłkarz sezonu',star,x=>x.r[5]):[]];
}
// Takes away the awards somebody else in the room has earned. Works also for older seasons, when a friend finishes later.
function dropAwards(G,y,list,uid){
 return raceRivals(G,y,list,uid).filter(x=>{const i=G.cab.findIndex(c=>c.y===y&&c.t===x.t);if(i<0)return false;G.cab.splice(i,1);return true;});
}
function settleRaces(G,sum,list,uid){
 const lost=dropAwards(G,sum.y,list,uid);
 for(const x of lost){
  sum.aw=sum.aw.filter(a=>a.t!==x.t);const line=sum.pts?.lines.find(l=>l[0]==='Nagrody indywidualne');
  if(line&&line[1]>=3){line[1]-=3;const cut=Math.min(3,sum.pts.tot);sum.pts.tot-=cut;if(G.pend){G.pend.pts=Math.max(0,G.pend.pts-cut);G.pend.start=Math.max(0,G.pend.start-cut);}if(!line[1])sum.pts.lines=sum.pts.lines.filter(l=>l!==line);}
 }
 const all=sum.raceAll,me=cleanRace(G.races?.[sum.y]);if(!all||!me)return lost;
 const goals=me[1]==='ATT',assists=me[1]==='MID',friends=list.map(x=>({...x,r:cleanRace(x.races?.[sum.y])})).filter(x=>x.r&&x.uid!==uid&&x.r[0]===me[0]&&(goals||assists||x.r[1]===me[1])).map(x=>({name:x.name,club:x.club,v:goals?x.r[2]:assists?assistsOf(x.r,x.assists?.[sum.y]):x.r[3],fr:true,m:x.r[4],uid:x.uid}));
 const taken=raceRivals(G,sum.y,list,uid).find(x=>x.t===all.t),low=!all.won&&friends.some(x=>x.v>=all.bar)?all.step:0;
 const rows=[...all.rows.map(x=>x.you||!low?x:{...x,v:Math.round((x.v-low)*100)/100}),...friends].sort((a,b)=>b.v-a.v||(taken?Number(b.uid===taken.uid)-Number(a.uid===taken.uid):0)||Number(!!b.you)-Number(!!a.you)).slice(0,3).map(({name,club,v,you,fr})=>({name,club,v,...(you?{you}:{}),...(fr?{fr}:{})}));
 if(rows.length===3&&rows.some(x=>x.you||x.fr))sum.race={t:all.t,i:all.i,unit:all.unit,decimals:all.decimals,won:all.won&&!taken,rows};
 return lost;
}
// Finals that hurt most. They are remembered, because a lost final leaves nothing in the cabinet.
const lostFinals=S=>[...(S.nt&&!S.nt.won&&S.nt.stage==='Finał'?[/^Mistrzostwa Świata/.test(S.nt.name)?'world':'euro']:[]),...(S.eu?.code==='CL'&&!S.eu.won&&S.eu.out==='Finał'?['cl']:[])];
function finishSeason(G,S,deferBallon=false){eraOwed(G);WS=G.wcode||null;const P=G.p,C=G.clubs[S.club],L=LGBY[S.lg],st=S.st,avg=st.rn?Math.round(st.rs/st.rn*100)/100:0,plain=avg&&avg-(st.lift||0);
 const row=S.table.find(r=>r.id===S.club);
 const sum={y:S.year,club:C.name,lg:L.n,lgId:L.id,pos:S.pos,sz:S.table.length,row,avg,st,tro:[],aw:[],hl:S.hl.slice(0,7),inj:S.inj,nt:S.nt,ntt:S.ntt||null,called:S.called,caps:S.caps,cup:S.cup,eu:S.eu,role:S.role,goalTxt:S.goalTxt,goalOk:S.pos<=S.goalPos,ovr0:P.ovr};
 let tp=0;const add=(t,i,big,pt)=>{sum.tro.push({t,i,big:!!big});G.cab.push({y:S.year,t,i});tp+=pt;P.titles++;};
 if(S.pos===1)add(`Mistrzostwo — ${L.n}`,'🏆',L.t>=7,4);
 const mv=leagueMoves(G.tables,G.clubs,[G.wcode,S.year].join('|'));
 if(mv[C.id])sum[LGBY[mv[C.id]].t>L.t?'promo':'rel']=true;
 if(leagueZones(L.id,S.table,G.clubs)[C.id]==='Play')sum.playoff=true;
 if(S.goalTxt==='utrzymanie'&&directDrop(L.id))sum.goalOk=!sum.rel;
 if(S.cup&&S.cup.won)add(S.cup.name,'🏅',L.t>=7,2);
 if(S.eu&&S.eu.won)add(S.eu.name,S.eu.code==='CL'?'⭐':S.eu.code==='ECL'?'🔷':'🔶',true,S.eu.code==='CL'?8:S.eu.code==='ECL'?3:5);
 if(S.nt&&S.nt.won)add(S.nt.name+' — mistrzostwo',/Mistrzostwa Świata/.test(S.nt.name)?'🌍':'🛡️',true,5);
 const ban=ri=>0;let ap=0;
 let base=rint(17,27)+(L.t>=9?rint(0,8):0);
 // In a room everybody has the same number of goals to beat.
 if(WS){const r=seeded([WS,S.year,L.id,'strzelcy'].join('|'));base=17+Math.floor(r()*11)+(L.t>=9?Math.floor(r()*9):0);}
 if(st.lgG>=base&&st.lgG>=8){sum.aw.push({t:`Król strzelców — ${L.n}`,i:'👟',big:L.t>=8});G.cab.push({y:S.year,t:`Król strzelców — ${L.n}`,i:'👟'});ap+=3;}
 sum.race=seasonRace(G,S,L,base);sum.raceAll=seasonRace(G,S,L,base,true);
 if(sum.race?.won&&P.pos!=='ATT'){const {t,i}=sum.race;sum.aw.push({t,i,big:L.t>=8});G.cab.push({y:S.year,t,i});ap+=3;}
 const helped=leagueAssists(S);(G.assists??={})[S.year]=helped;for(const y of Object.keys(G.assists).slice(0,-10))delete G.assists[y];
 if(P.pos!=='MID'&&helped>=assistBar(G,S,L)){const t='Król asyst — '+L.n;sum.aw.push({t,i:'🎯',big:L.t>=8});G.cab.push({y:S.year,t,i:'🎯'});ap+=3;}
 const sc=plain*10+(4-Math.min(S.pos,4))+(P.pos==='ATT'?st.lgG*.3+st.a*.15:goalWorth(P.pos,st)*SEASON_AWARD[P.pos])+gauss(2);
 const star=st.lgM>=12&&sc>rint(80,90);
 (G.races??={})[S.year]=[L.id,P.pos,st.lgG,sum.raceAll.value,st.lgM,star?Math.round(sc*10)/10:0];for(const y of Object.keys(G.races).slice(0,-10))delete G.races[y];
 if(star){sum.aw.push({t:`Piłkarz sezonu — ${L.n}`,i:'💫',big:L.t>=8});G.cab.push({y:S.year,t:`Piłkarz sezonu — ${L.n}`,i:'💫'});ap+=3;}
 // Złota Piłka
 const cands=ballonRivals(G,S,sum.race);
 const impact=seasonImpact(P.pos,st);
 const contender=L.t>=9&&st.min>=1800&&impact>=22;
 const exceptional=contender&&impact>=36;
 sum.elite=Boolean(exceptional&&P.ovr>=BALLON_MIN_OVR&&(impact>=43||S.pos===1||S.eu?.won||S.nt?.won));

 const won={cl:S.eu?.code==='CL'&&S.eu.won,clF:S.eu?.code==='CL'&&S.eu.out==='Finał',league:S.pos===1&&L.t>=9,nt:!!S.nt?.won,place:S.pos,tier:voteTier(L)};
 const votes=myVotes(G,S,impact,plain,won,cands),ps=votes.score;
 G.lastN=voteNumbers(st,avg,won);cands.push({name:P.name,club:C.name,pos:P.pos,n:G.lastN,score:ps,you:true});
 (G.friends||[]).forEach(f=>cands.push({name:'👤 '+f.name,club:f.club,pos:f.pos,n:cleanVote(f.n),score:f.bscore,fr:true}));sum.bscore=ps;G.lastB=ps;G.lastBy=S.year;cands.sort((a,b)=>b.score-a.score);
 const rk=cands.findIndex(c=>c.you)+1,voters=cands.filter(c=>!c.fr),mine=voters.findIndex(c=>c.you);
 // Only the leaders and you are saved; `skip` remembers how many places lie between them.
 sum.ballon={mine:votes,need:[0,4,9].map(i=>cands[i]?.score??0),rank:rk,top:cands.slice(0,10).map(voteRow),won:rk===1,base:voters.filter((c,i)=>i<15||c.you).map(c=>({...voteRow(c),score:Math.round(c.score*100)/100,...(c.you&&mine>15?{skip:mine-15}:{})}))};
 if(sum.ballon.won)ap+=6;
 if(!deferBallon){
 G.rank=sum.ballon.top;
 if(sum.ballon.won){sum.aw.push({t:'ZŁOTA PIŁKA',i:'🌟',big:true,gold:true});G.cab.push({y:S.year,t:'ZŁOTA PIŁKA',i:'🌟'});P.balls++;}else if(rk<=BALLON_NOMINEES){sum.aw.push({t:`Złota Piłka — miejsce ${rk}.`,i:'🎖️',big:false});}
 }else sum.ballon.deferred=true;
 // cechy
 P.traits=P.traits||[];const nt=[];const unlock=(id,ok)=>{if(ok&&!P.traits.includes(id)){P.traits.push(id);nt.push(id);}};
 unlock('snajper',st.g>=20);unlock('wizjoner',st.a>=(P.pos==='MID'?20:16));unlock('zelazny',!S.inj&&st.lgM>=2*(L.sz-1)-3);unlock('derby',(st.dg||0)>=3);unlock('lider',P.age>=27&&avg>=7.8&&st.m>=20);unlock('wunder',P.age<=18&&P.ovr>=60);sum.newTraits=nt;
 sum.news=makeNews(G,sum);
 // punkty
 const m=L.m,lines=[],age=P.age;let tot=0;const ln=(t,v)=>{if(v!==0){lines.push([t,v]);tot+=v;}};
 ln('Bazowe punkty za sezon',5+Math.max(0,L.t-6));ln('Młody wiek — szybki rozwój',age<=18?8:age<=21?5:age<=24?3:age<=27?1:0);
 ln(`Gole (${st.g}) × poziom ligi`,Math.round(st.g*m*.54));
 ln(`Asysty (${st.a})`,Math.round(P.pos==='MID'?st.a*m*.36:st.a*.4*m*.6));
 if(P.pos==='GK'){
  ln(`Obrony (${st.saves||0})`,Math.round((st.saves||0)*m/22));
  ln(`Czyste konta (${st.cs})`,Math.round(st.cs*.5*m));
 }
 if(P.pos==='DEF')ln(`Czyste konta (${st.cs})`,Math.round(st.cs*.72*m));
 if(P.pos==='MID')ln('Regularna gra w pomocy',Math.min(3,Math.floor(st.min/720)));
 if(P.pos==='DEF')ln('Regularna gra w obronie',Math.min(2,Math.floor(st.min/1350)));
 ln(`Średnia ocena ${avg.toFixed(2)}`,st.rn?clamp(Math.round((plain-ROLE_RATING[P.pos]/2-6.5)*5),-3,8):0);
 if((st.dg||0)>0)ln(`Gole w derbach (${st.dg})`,(st.dg||0)*(P.traits.includes('derby')?2:1));if(P.traits.includes('wunder')&&age<=21)ln('Cecha: Wunderkind',2);{const perk=originOf(G)?.perk;if(perk)ln(perk[0],perk[2](G,S,sum));}if(S.pressPts)ln('Szatnia po konferencji',S.pressPts);{const n=stayYears(G)+1,p=stayPerks(n).pts;if(p)ln(n+'. sezon z rzędu w klubie',p);}ln('Trofea',tp);ln('Nagrody indywidualne',ap);if(sum.goalOk)ln(`Cel zarządu (${S.goalTxt}) wykonany`,3);
 if(S.called)ln(`Kadra narodowa (${S.caps} meczów)`,2);
 const late=age-(originOf(G)?.fresh||0)-(P.slow||0);if(late>=31){const f=late>=38?.15:late>=34?.35:.65;const old=tot;tot=Math.round(tot*f);lines.push(['Wiek — wolniejszy rozwój',tot-old]);}
 if(earlyBloom(G)){const old=tot,o=originOf(G);tot=Math.round(tot*o.bloom);lines.push([o.name+': po 23. urodzinach wolniejszy rozwój',tot-old]);}tot=clamp(tot,4,50);
 const services=activeServices(G);
 for(const x of services)ln(x.name,Math.min(50-tot,trainingPoints(x,st,plain)));
 sum.pts={tot,lines};
 sum.homeLvl=homeLevel(G);
 sum.dev=naturalDev(P,services,false,sum);
 sum.serviceCost=services.reduce((n,x)=>n+x.price,0);
 // finanse i statystyki
 const sal0=Math.round(salaryOf(C,P,G.agent)*(G.rescue?.y===S.year&&G.rescue.cid===C.id?.1:payRate(G))),prem=Math.round((st.g*1+st.a*.5)*Math.max(0,C.s0-28)*35),img=Math.round(valOf(P)*.02*imgMult(G)),sal=sal0+prem+img;P.money+=sal;P.vmod=(P.vmod&&P.vmod<1)?Math.min(1,P.vmod+.12):1;sum.sal=sal;sum.sal0=sal0;sum.prem=prem;sum.img=img;
 if(G.deal?.cid===C.id){
  sum.deal=st.m>=25&&avg>=DEAL_AVG?G.deal.bonus:0;
  sum.sal+=sum.deal;P.money+=sum.deal;
 }
 delete G.deal;
 if(S.scout){
  const value=scoutProgress(S.scout,S.m);
  sum.scout={...S.scout,value,won:value>=SCOUT_GOALS[S.scout.goal].target};
 }
 resolvePlan(G,S,sum);
 settleRecord(G,S,sum);
 settleForm(G,S,sum,L);
 settlePrime(G,S,sum);
 const cs=P.cs;cs.m+=st.m;cs.g+=st.g;cs.a+=st.a;cs.cs+=st.cs;cs.saves=(cs.saves||0)+(st.saves||0);cs.min+=st.min;
 seasonFollowing(G,S,sum,L);
 // Keep a small, real sample of teammates for the testimonial match.
 const mates=squad(G,C).filter(x=>!x.you).sort((a,b)=>Number(!!b.ghost)-Number(!!a.ghost)).slice(0,6).map(x=>x.name.replace(/ 👤$/,''));
 G.formerMates=[...new Set([...(G.formerMates||[]),...mates])].slice(-60);
 for(const m of S.m)if(m.duel&&m.duel.some(x=>x.self)){
  const id=m.duel.find(x=>!x.self).uid;
  const record=((G.duels??={})[id]??=[0,0,0]);
  record[m.gf===m.ga&&!m.pen?1:m.gf>m.ga||m.pen==='k+'?0:2]++;
 }
 G.hist.push({y:S.year,club:C.name,titles:Number(S.pos===1)+Number(!!S.cup?.won)+Number(!!S.eu?.won),lg:L.n,pos:S.pos,m:st.m,g:st.g,a:st.a,saves:st.saves||0,clean:st.cs,rt:avg,lift:st.lift||0,ovr:P.ovr,v:3,...(seasonMark(G,S,st)),...(lostFinals(S).length?{fin:lostFinals(S)}:{}),...(stayYears(G)===9?{ten:1}:{}),...(santaDay()?{hat:1}:nyeDay()?{hat:2+G.hist.length%3}:{})});P.peak=Math.max(P.peak,P.ovr);
 sum.ovr1=P.ovr;
 // awans/spadek, dryf klubów, starzenie gwiazd
 // A promoted club stands behind everybody who stayed up, so it never takes their place in Europe.
 G.clubs.forEach(c=>{if(c.newPos==null)return; // Clubs added while loading a previous season have not played yet.
  c.lastPos=c.newPos;if(mv[c.id]){const up=LGBY[mv[c.id]].t>LGBY[c.lg].t;c.lg=mv[c.id];c.base+=up?3:-3;if(up)c.lastPos+=100;}
  const l=LGBY[c.lg];c.base+=((l.lo+l.hi)/2-c.base)*.1;c.drift=clamp(c.drift*.65+gs('d'+G.year+c.name,1.3),-5,5);});
 sum.newLg=LGBY[C.lg].n;
 recordDecade(G,sum);
 wr('st'+G.year);G.stars.forEach(s=>ageStar(G,s));wb();
 G.pend={pts:sum.pts.tot,start:sum.pts.tot};
 G.sum=sum;return sum;}
const TRAITS={snajper:['🎯 Snajper','+8% szansy na gola'],wizjoner:['🪄 Asystent','+10% szansy na asystę'],zelazny:['🛡 Żelazny','−30% ryzyka kontuzji'],derby:['🔥 Pan derbów','gole w derbach liczą się podwójnie'],lider:['👑 Lider','wyższe oceny meczowe'],wunder:['🌟 Wunderkind','+2 pkt przy rozwoju do 21 lat']};
function makeNews(G,sum){const P=G.p,n=[],st=sum.st,nm=P.name.split(' ').slice(-1)[0];
 if(st.g>=25)n.push(pick([`„${nm} nie do zatrzymania!” — ${st.g} goli w sezonie`,`Snajper ${sum.club} rozbija bank: ${st.g} trafień`]));else if(st.g>=15)n.push(`${nm} z ${st.g} golami to największa nadzieja ${sum.club}`);
 if(sum.pos===1)n.push(pick([`Fetuje całe miasto! ${sum.club} mistrzem — ${sum.lg}`,`${sum.club} na szczycie. Kibice szaleją`]));
 if(sum.promo)n.push(`Awans! ${sum.club} zagra wyżej`);if(sum.rel)n.push(`Czarny dzień: ${sum.club} spada`);
 if(P.pos==='GK'&&st.saves>=80)n.push(`${nm} w bramce: ${st.saves} obron i ${st.cs} czystych kont`);
 if(sum.inj)n.push(`Zła wiadomość: ${nm} pauzuje. Długość przerwy w kolejkach: ${sum.inj.d}`);if((st.dg||0)>=2)n.push(`Pan derbów? ${nm} rozstrzyga lokalne starcia`);
 const id=pick(['epl','liga','bund','seria','lig1','ekl']),tab=G.tables[id],L=LGBY[id];if(tab){const c=G.clubs[tab[0].id];n.push(`${L.n}: mistrzem ${c.name}${c.s0<L.lo+(L.hi-L.lo)*.55?' — SENSACJA!':''}`);}
 const b=sum.ballon.top[0];if(!sum.ballon.deferred&&b&&!b.you)n.push(`Złota Piłka trafia do ${b.name} (${b.club})`);
 return n.slice(0,5);}
// ===== EVENTY =====
const EV={
rksCoach:{cond:atRks,t:'Kłótnia z trenerem RKS',x:'Trener rysuje taktykę na masce auta. Mówisz, że ustawił dwunastu zawodników. „Ten z boku to ja!” – odpowiada i oddaje Ci kredę.',
 o:[['Rozrysuj swój wariant',G=>{G.pend.pts+=2;return 'Trener przez chwilę milczy. „Dobra, spróbujemy”. +2 punkty rozwoju.';}],
 ['Zaproś trenera do gry',G=>{G.nextHot=1.05;return 'Po dwóch sprintach trener prosi o zmianę. Wracasz do gry w lepszej formie.';}]]},
rksPay:{cond:G=>atRks(G)&&!G.rksPaid,t:'Pierwsza wypłata +2 centy',x:'Prezes wysypuje na stół zawartość kieszeni. „Zgodnie z kontraktem. Przelicz, jak chcesz”.',
 o:[['Odbierz wypłatę',G=>{
  if(!G.rksPaid){G.p.money=Math.round((G.p.money+.02)*100)/100;G.rksPaid=true;}
  return 'Do portfela trafiło 0,02 €. Obie monety się zgadzają.';
 }]]},
rksCross:{cond:atRks,t:'Trening wrzutek',x:'Trener ustawia kosz na pranie na jedenastym metrze. Kto nie trafi, zbiera piłki za płotem.',
 o:[['Wrzucaj z biegu',G=>{G.p.sk.pas=Math.min(99,G.p.sk.pas+1);return 'Piłka w koszu! Podania +1.';}],
 ['Poćwicz grę głową',G=>{G.pend.pts++;return 'Wygrywasz pojedynek z koszem. +1 punkt rozwoju.';}]]},
rksPitch:{cond:atRks,t:'Rezerwacja boiska',x:'Młodzi na boisku. Macie rezerwację od 18:00, ale oni grają do złotego gola. Co robisz?',
 o:[['Powiedz im, że mamy rezerwację',G=>{G.pend.pts++;return 'Młodzi schodzą z boiska. Trening zaczyna się punktualnie. +1 punkt rozwoju.';}],
 ['Graj z nimi',G=>{const sk=G.p.sk;if(G.p.pos==='GK'){sk.dri=Math.min(99,sk.dri+1);return 'Bronisz strzały juniorów. Chwyt: '+sk.dri;}if(sk.dri>=99)return 'Gracie aż do zmroku. Drybling masz już na maksymalnym poziomie.';sk.dri++;return 'Po trzeciej siatce młodzi chcą rewanżu. Drybling +1.';}],
 ['Wróć do domu',G=>{G.nextHot=1.03;return 'Dziś odpoczywasz. Następny sezon zaczniesz w lepszej formie.';}]]},
rksCaptain:{cond:atRks,t:'Spóźnienie kapitana z powodu spadających żołędzi',x:'Kapitan pisze z przystanku pod dębem. „Nie wychodzę, dopóki nie przestanie padać”. Ma klucze do szatni.',
 o:[['Zanieś mu parasol',G=>{G.pend.pts++;return 'Kapitan i klucze na miejscu. +1 punkt rozwoju.';}],
 ['Poprowadź rozgrzewkę',G=>{G.p.sk.sta=Math.min(99,G.p.sk.sta+1);return 'Po piątym kółku kapitan już jest. Kondycja +1.';}]]},
rksThousand:{cond:atRks,t:'Trening w 1000',x:'Przy 999 punktach puszczasz piłkę między nogami. Przegrywasz w tysiąca i czas na dupaki. Kapitan bierze rozbieg aż od połowy boiska…',
 o:[['Zgłoś się do fizjo',G=>{
  const d=rint(2,4);
  G.nextInj={d,sv:false,reason:'🩹 Kontuzja po dupakach na treningu w 1000 — stłuczenie pośladka'};
  return 'Fizjo zaleca zimny okład i miękką poduszkę. Przez dupaki pauzujesz na początku następnego sezonu. Liczba kolejek bez rehabilitacji: '+d+'.';
 }]]},
rksRow:{cond:atRks,t:'Kłótnia na boisku',x:'Dwóch kolegów kłóci się, kto strzela karnego. Bramkarz zdążył już poprawić obie rękawice i zawiązać buty.',
 o:[['Zarządź kamień, papier, nożyce',G=>{G.pend.pts++;return 'Spór rozstrzygnięty w trzeciej rundzie. +1 punkt rozwoju.';}],
 ['Weź piłkę',G=>{G.p.sk.sho=Math.min(99,G.p.sk.sho+1);return G.p.pos==='GK'?'Bronisz jedenastkę. Refleks +1.':'Tym razem strzelasz Ty. Strzały +1.';}]]},
acl:{w:2,cond:G=>G.p.age>=18&&G.p.ovr>=50,t:'🚑 Zerwane więzadło krzyżowe',x:'Na treningu coś chrupnęło. Diagnoza: poważna kontuzja kolana, czeka Cię operacja.',o:[['Prywatna klinika (−60 tys. €)',G=>{const c=Math.min(60000,G.p.money);G.p.money-=c;G.nextInj={d:rint(14,22)};G.p.vmod=.85;return 'Wrócisz szybciej, ale tracisz część sezonu. Wartość rynkowa −15%.';}],['Rehabilitacja w klubie',G=>{G.nextInj={d:rint(26,34)};G.p.vmod=.7;return 'Długa przerwa, prawie cały sezon bez gry. Wartość rynkowa −30%.';}]]},
slumpval:{w:3,cond:G=>G.p.age>=19&&G.p.ovr>=52,t:'📉 Wartość rynkowa leci w dół',x:'Seria słabych występów i plotki o konflikcie. Portale obniżają Twoją wycenę.',o:[['Trenuj więcej',G=>{G.p.vmod=.8;G.pend.pts+=2;return 'Wartość −20% (wróci z czasem), +2 punkty.';}],['Zmień agenta PR (−20 tys. €)',G=>{const c=Math.min(20000,G.p.money);G.p.money-=c;G.p.vmod=.9;return 'Wartość tylko −10%.';}]]},
family:{w:2,cond:G=>G.p.age>=22,t:'💍 Życie prywatne',x:'Dziewczyna chce wspólnego domu i planuje ślub. Wydatki i emocje.',o:[['Wesele roku (−80 tys. €)',G=>{const c=Math.min(80000,G.p.money);G.p.money-=c;G.pend.pts+=3;return 'Szczęśliwy i skupiony: +3 punkty.';}],['Skromnie, bez szumu',G=>{G.pend.pts+=1;return '+1 punkt, oszczędzasz.';}]]},
sponsor:{w:3,cond:G=>G.p.ovr>=48,t:'💰 Oferta sponsorska',x:'Lokalna marka chce Cię w swojej kampanii.',o:[['Podpisz umowę',G=>{const v=Math.round(salaryOf(G.clubs[G.cid],G.p,G.agent)*.3);G.p.money+=v;return `Dostajesz ${fmtE(v)} extra.`;}],['Odrzuć i skup się na treningu',G=>{G.pend.pts+=3;return '+3 punkty umiejętności.';}]]},
mentor:{w:3,cond:G=>G.p.age<=24,t:'🧠 Mentor z klubu',x:'Doświadczony kolega z szatni bierze Cię pod skrzydła.',o:[['Super!',G=>{G.pend.pts+=4;return '+4 punkty umiejętności.';}]]},
camp:{w:3,cond:G=>true,t:'🏕 Obóz przygotowawczy',x:'Trener proponuje specjalny obóz. Co trenujesz?',o:[['Szybkość i kondycja',G=>{G.p.sk.spd=Math.min(99,G.p.sk.spd+2);G.p.sk.sta=Math.min(99,G.p.sk.sta+2);return 'Szybkość +2, Kondycja +2.';}],['Technika i strzały',G=>{G.p.sk.sho=Math.min(99,G.p.sk.sho+2);G.p.sk.dri=Math.min(99,G.p.sk.dri+2);return G.p.pos==='GK'?'Refleks +2, Chwyt +2.':'Strzały +2, Drybling +2.';}],['Siła i obrona',G=>{G.p.sk.phy=Math.min(99,G.p.sk.phy+2);G.p.sk.def=Math.min(99,G.p.sk.def+2);return G.p.pos==='GK'?'Siła +2, Ustawienie +2.':'Siła +2, Obrona +2.';}]]},
agent:{w:2,cond:G=>!G.agent&&G.p.ovr>=55,t:'🤝 Nowy agent',x:'Znany agent obiecuje lepsze oferty i wyższe kontrakty.',o:[['Podpisz z agentem',G=>{G.agent=true;return 'Więcej ofert i +10% pensji.';}],['Zostań przy swoich',G=>'Zostajesz bez zmian.']]},
viral:{w:2,cond:(G,S)=>S.st.g>=8,t:'📱 Twój gol viralem!',x:'Bramka sezonu obiegła internet. Fani szaleją.',o:[['Cieszę się!',G=>{const v=Math.round(salaryOf(G.clubs[G.cid],G.p,G.agent)*.1);G.p.money+=v;G.pend.pts+=2;return `+2 punkty i ${fmtE(v)} z reklam.`;}]]},
party:{w:2,cond:G=>G.p.age>=17,t:'📸 Zdjęcia z imprezy',x:'Tabloidy opublikowały zdjęcia z nocnej imprezy.',o:[['Przeproś publicznie',G=>{G.pend.pts-=1;return 'Wizerunek uratowany. −1 punkt.';}],['Zignoruj',G=>{G.pend.pts-=4;G.p.sk.sta=Math.max(20,G.p.sk.sta-1);return 'Trener niezadowolony: −4 punkty, Kondycja −1.';}]]},
physio:{w:2,cond:G=>true,t:'💆 Nowy fizjoterapeuta',x:'Klub zatrudnił świetnego fizjo. Regeneracja jak nigdy.',o:[['Świetnie!',G=>{G.p.sk.sta=Math.min(99,G.p.sk.sta+2);return 'Kondycja +2.';}]]},
conflict:{w:2,cond:(G,S)=>S.role!=='gwiazda',t:'😠 Spór z trenerem',x:'Chcesz grać więcej. Trener ma inne zdanie.',o:[['Pracuj ciężej w ciszy',G=>{G.pend.pts+=2;return '+2 punkty za charakter.';}],['Zażądaj transferu',G=>{G.wantOut=true;return 'Klub wystawi Cię na listę transferową — więcej ofert.';}]]},
nominutes:{w:6,cond:(G,S)=>S.role==='rezerwa'||(S.role==='rotacja'&&S.st.min<900),t:'🪑 Nie masz minut',x:'Siedzisz na ławce albo na trybunach. Trener Cię nie widzi w składzie.',o:[['Poproś o transfer',G=>{G.wantOut=true;return 'Klub wystawi Cię na listę transferową — więcej ofert.';}],['Zostań i walcz o skład',G=>{G.pend.pts+=2;G.p.sk.phy=Math.min(99,G.p.sk.phy+1);return '+2 punkty i Siła +1 za dodatkową pracę.';}]]},
fight:{w:2,cond:G=>G.p.age>=17,t:'🗯 Kłótnia z trenerem',x:'Po meczu doszło do ostrej wymiany zdań w szatni.',o:[['Przeproś trenera',G=>{G.pend.pts-=1;return 'Atmosfera uratowana. −1 punkt.';}],['Postaw na swoim',G=>{G.pend.pts-=3;G.wantOut=true;return 'Trener Cię skreślił: −3 punkty, ale pojawią się oferty innych klubów.';}]]},
slump:{w:3,cond:(G,S)=>S.st.rn>=10&&plainAvg(S.st)<6.4,t:'📉 Kryzys formy',x:'Nic Ci nie wychodzi. Kibice zaczynają gwizdać.',o:[['Wyjedź na obóz treningowy',G=>{const v=Math.round(salaryOf(G.clubs[G.cid],G.p,G.agent)*.1);G.p.money=Math.max(0,G.p.money-v);G.pend.pts+=3;return `Wydajesz ${fmtE(v)}, ale odzyskujesz pewność: +3 punkty.`;}],['Przeczekaj',G=>{G.pend.pts-=1;return '−1 punkt, forma wróci sama… może.';}]]},
sickness:{w:2,cond:G=>true,t:'🤒 Grypa przed sezonem',x:'Rozłożyła Cię choroba w środku okresu przygotowawczego.',o:[['Wylecz się do końca',G=>{G.nextHot=.95;return 'Wracasz zdrowy, ale z małymi zaległościami.';}],['Trenuj na lekach',G=>{if(rand()<.4){G.nextInj={d:rint(4,9)};return 'Organizm się zbuntował: krótka kontuzja na start.';}G.pend.pts+=2;return 'Przetrwałeś: +2 punkty.';}]]},
penalty:{w:2,cond:(G,S)=>S.st.g>=5,t:'🎯 Kto strzela karne?',x:'Trener szuka nowego wykonawcy rzutów karnych.',o:[['Biorę to na siebie',G=>{if(rand()<.7){G.nextHot=1.1;G.p.sk.sho=Math.min(99,G.p.sk.sho+1);return 'Jesteś egzekutorem: Strzały +1 i lepsza forma.';}G.nextHot=.94;return 'Pudło w sparingu, presja Cię dopadła. Słabszy start.';}],['Niech strzela kapitan',G=>'Nic się nie zmienia.']]},
documentary:{w:1,cond:G=>G.p.ovr>=70,t:'🎬 Film dokumentalny',x:'Platforma streamingowa chce nakręcić dokument o Twojej karierze.',o:[['Zgadzam się',G=>{const v=Math.round(salaryOf(G.clubs[G.cid],G.p,G.agent)*.4);G.p.money+=v;G.p.vmod=Math.max(G.p.vmod||1,1.08);return `${fmtE(v)} i rozgłos: wartość +8%.`;}],['Nie, prywatność ważniejsza',G=>{G.pend.pts+=2;return '+2 punkty, spokojna głowa.';}]]},
homesick:{w:2,cond:G=>G.p.age<=23&&LGBY[G.clubs[G.cid].lg].c!=='PL',t:'🏠 Tęsknota za domem',x:'Nowy kraj, obcy język, rodzina daleko. Ciężko się zaaklimatyzować.',o:[['Ucz się języka i integruj',G=>{G.pend.pts+=3;return '+3 punkty, szatnia Cię akceptuje.';}],['Chcę wrócić do Polski',G=>{G.wantOut=true;G.nextHot=.95;return 'Więcej ofert, ale gorsza głowa na starcie.';}]]},
youthfan:{w:2,cond:G=>G.p.ovr>=55,t:'🧒 Mały kibic',x:'Chory chłopiec marzy, żeby Cię poznać. Klub pyta, czy znajdziesz czas.',o:[['Odwiedzam go w szpitalu',G=>{G.pend.pts+=2;G.nextHot=1.06;visitKid(G);return 'Wzruszające spotkanie dodało Ci sił: +2 punkty.';}],['Wyślij koszulkę z podpisem',G=>{G.pend.pts+=1;return '+1 punkt.';}]]},
rivalclub:{w:2,cond:G=>G.p.age>=20,t:'😡 Oferta od znienawidzonego rywala',x:'Największy rywal Twojego klubu chce Cię kupić. Kibice są wściekli na samą plotkę.',o:[['Dementuj i zostań',G=>{G.pend.pts+=2;return 'Kibice to doceniają: +2 punkty.';}],['Rozważę to',G=>{G.wantOut=true;G.nextHot=.93;return 'Więcej ofert, ale gwizdy z trybun psują formę.';}]]},
gym:{w:3,cond:G=>true,t:'🏋️ Siłownia czy boisko?',x:'Masz wolny tydzień. Na co postawisz?',o:[['Siłownia',G=>{G.p.sk.phy=Math.min(99,G.p.sk.phy+2);return 'Siła +2.';}],['Indywidualny trening techniki',G=>{G.p.sk.dri=Math.min(99,G.p.sk.dri+1);G.p.sk.sho=Math.min(99,G.p.sk.sho+1);return G.p.pos==='GK'?'Chwyt +1, Refleks +1.':'Drybling +1, Strzały +1.';}],['Odpoczynek z rodziną',G=>{G.nextHot=1.05;return 'Wypoczęty: lepsza forma na start.';}]]},
var1:{w:2,cond:(G,S)=>S.st.g>=3,t:'📺 Gol anulowany przez VAR',x:'Strzeliłeś zwycięskiego gola w ważnym meczu, ale VAR dopatrzył się spalonego o centymetr.',o:[['Zachowaj spokój',G=>{G.pend.pts+=2;return 'Charakter mistrza: +2 punkty.';}],['Wściekły wywiad po meczu',G=>{G.p.money=Math.max(0,G.p.money-15000);G.pend.pts-=1;return 'Kara 15 tys. € od związku i −1 punkt.';}]]},
twin:{w:1,cond:G=>G.p.age>=24,t:'👶 Zostajesz ojcem!',x:'Na świecie pojawia się Twoje dziecko. Najpiękniejszy dzień w życiu.',o:[['Cieszynka po golu dla malucha!',G=>{G.pend.pts+=3;G.nextHot=1.08;return 'Nowa motywacja: +3 punkty i lepsza forma.';}]]},
podcast:{w:2,cond:G=>G.p.age>=19,t:'🎙️ Zaproszenie do podcastu',x:'Znany youtuber chce zrobić z Tobą wywiad.',o:[['Idę, opowiem o sobie',G=>{const v=12000;G.p.money+=v;return `+${fmtE(v)} i nowi fani.`;}],['Szczery wywiad o trenerze',G=>{if(rand()<.5){G.wantOut=true;return 'Trener obrażony, klub Cię wystawia: więcej ofert.';}G.pend.pts+=1;return 'Wyszło sympatycznie: +1 punkt.';}]]},
oldboss:{w:2,cond:G=>(G.hist||[]).length>=3,t:'📲 Telefon od dawnego trenera',x:'Trener, który Cię odkrył w niższej lidze, dzwoni z gratulacjami i radami.',o:[['Słucham uważnie',G=>{G.pend.pts+=3;return '+3 punkty umiejętności.';}]]},
captain:{w:2,cond:(G,S)=>inPeak(G.p)&&G.captainClub!==G.cid&&S.role==='gwiazda'&&!mateCaptain(G),t:'©️ Opaska kapitana',x:'Trener chce, żebyś został kapitanem drużyny. Do odejścia z klubu wszyscy grający w nim gracze dostaną +0,1 do ocen meczowych.',o:[['Biorę opaskę',G=>{const mate=mateCaptain(G);G.pend.pts+=3;G.nextHot=1.12;G.p.vmod=Math.max(G.p.vmod||1,1.05);if(mate)return 'Szatnia wybrała szybciej: kapitanem jest '+mate.name+'. Zostajesz jego zastępcą. +3 punkty i lepsza forma w następnym sezonie. Wartość +5%.';G.captainClub=G.cid;G.captainAt=Date.now();return '+3 punkty i lepsza forma w następnym sezonie. Wartość +5%.';}],['Wolę skupić się na grze',G=>{G.pend.pts+=1;return '+1 punkt, bez presji.';}]]},
hattrickball:{w:2,cond:(G,S)=>S.st.g>=15,t:'⚽ Piłka z hat-tricka',x:'Kibice nazywają Cię maszyną do goli. Gazety piszą o Tobie na okładkach.',o:[['Licytacja na cele charytatywne',G=>{G.pend.pts+=2;G.nextHot=1.08;return 'Kibice Cię kochają: +2 punkty i lepsza forma.';}],['Zostaw na pamiątkę',G=>{G.pend.pts+=1;return '+1 punkt.';}]]},
bigclub:{w:2,cond:(G,S)=>G.p.ovr>=68&&G.p.age<=29,t:'📞 Telefon z wielkiego klubu',x:'Dyrektor sportowy topowego klubu pyta Twojego agenta, czy jesteś na sprzedaż.',o:[['Daj znać, że jestem zainteresowany',G=>{G.wantOut=true;G.pend.pts-=1;G.p.vmod=Math.max(G.p.vmod||1,1.1);return 'Więcej ofert w oknie transferowym, wartość +10%. Klub jest niezadowolony: −1 punkt.';}],['Jestem lojalny wobec klubu',G=>{G.pend.pts+=3;return 'Kibice to doceniają: +3 punkty.';}]]},
heat:{w:2,cond:G=>G.p.age>=20,t:'🌡️ Upał i zmęczenie',x:'Sezon był morderczy, organizm odmawia posłuszeństwa. Lekarz radzi odpoczynek.',o:[['Odpocznij 2 tygodnie',G=>{G.p.money=Math.max(0,G.p.money-Math.round(salaryOf(G.clubs[G.cid],G.p,G.agent)*.05));G.pend.pts+=1;return 'Wracasz świeży: +1 punkt, mniejsza premia.';}],['Graj dalej na zmęczeniu',G=>{if(rand()<.5){G.nextInj={d:rint(6,12)};return 'Organizm nie wytrzymał: kontuzja na start sezonu.';}G.pend.pts+=2;return 'Udało się przetrwać: +2 punkty.';}]]},
bet:{w:1,cond:G=>G.p.age>=18,t:'🎲 Propozycja ustawienia meczu',x:'Podejrzany typ oferuje dużą kasę za „słabszy” występ.',o:[['Zgłoś to do związku',G=>{G.pend.pts+=4;G.p.vmod=Math.max(G.p.vmod||1,1.05);return 'Jesteś bohaterem mediów: +4 punkty, wartość +5%.';}],['Odmów i zapomnij',G=>{G.pend.pts+=1;return '+1 punkt za uczciwość.';}]]},
coach:{w:3,cond:G=>G.p.age>=17,t:'🔄 Nowy trener',x:'Klub zwolnił trenera. Nowy szkoleniowiec ma swoje pomysły na skład.',o:[['Przekonaj go na treningach',G=>{if(rand()<.6){G.pend.pts+=3;G.nextHot=1.1;return 'Trener Cię polubił: +3 punkty i lepsza forma.';}G.nextHot=.92;return 'Nie przekonałeś go. Słabszy start sezonu.';}],['Poproś o odejście',G=>{G.wantOut=true;return 'Więcej ofert w oknie transferowym.';}]]},
fans:{w:2,cond:(G,S)=>S.st.rn>=10&&plainAvg(S.st)>=7.3,t:'🎵 Kibice mają o Tobie piosenkę',x:'Cały stadion śpiewa Twoje nazwisko. Ciarki na plecach.',o:[['Dziękuję, kibice!',G=>{G.pend.pts+=2;G.nextHot=1.08;return '+2 punkty, pewność siebie rośnie.';}]]},
haters:{w:2,cond:(G,S)=>G.p.ovr>=55,t:'💬 Hejt w internecie',x:'Po słabszym meczu zalewa Cię fala hejtu w social mediach.',o:[['Wyłącz telefon i trenuj',G=>{G.pend.pts+=2;return '+2 punkty za spokój.';}],['Odpowiedz hejterom',G=>{if(rand()<.5){G.pend.pts+=1;return 'Odpowiedź z klasą, internet Cię pokochał: +1 punkt.';}G.nextHot=.9;G.pend.pts-=2;return 'Afera w mediach: −2 punkty i słabsza forma.';}]]},
legendvisit:{w:2,cond:G=>G.p.pos!=='GK'&&G.p.age<=26,t:'👴 Legenda klubu na treningu',x:'Słynny były napastnik klubu przychodzi na trening i daje Ci rady.',o:[['Ucz się strzałów',G=>{G.p.sk.sho=Math.min(99,G.p.sk.sho+3);return 'Strzały +3.';}],['Ucz się dryblingu',G=>{G.p.sk.dri=Math.min(99,G.p.sk.dri+3);return 'Drybling +3.';}]]},
contractbonus:{w:2,cond:(G,S)=>S.role==='gwiazda'||S.st.g>=12,t:'✍️ Klub chce przedłużyć kontrakt',x:'Zarząd proponuje podwyżkę i premię za podpis.',o:[['Podpisuję, biorę premię',G=>{const v=Math.round(salaryOf(G.clubs[G.cid],G.p,G.agent)*.5);G.p.money+=v;G.wantOut=false;return `Premia ${fmtE(v)}. Mniej ofert z innych klubów.`;}],['Czekam na lepsze oferty',G=>{G.wantOut=true;return 'Inne kluby się zainteresują: więcej ofert.';}]]},
superstition:{w:2,cond:G=>true,t:'🧦 Szczęśliwe skarpetki',x:'Wygrałeś w nich trzy mecze z rzędu. Kumple się śmieją, ale Ty wiesz swoje.',o:[['Gram tylko w nich!',G=>{G.nextHot=1.06;return 'Wiara czyni cuda: lepsza forma w następnym sezonie.';}],['To głupota',G=>'Nic się nie zmienia.']]},
loan:{w:2,cond:(G,S)=>G.p.age<=22&&(S.role==='rezerwa'||S.role==='rotacja'),t:'🔁 Propozycja wypożyczenia',x:'Klub sugeruje, żebyś poszedł ograć się gdzie indziej.',o:[['Chcę odejść i grać',G=>{G.wantOut=true;G.pend.pts+=1;return 'Więcej ofert w oknie transferowym, +1 punkt.';}],['Zostaję i walczę',G=>{G.pend.pts+=2;return '+2 punkty za upór.';}]]},
youth:{w:2,cond:(G)=>G.p.age<=21&&G.p.ovr>=50,t:'🎽 Powołanie do kadry młodzieżowej',x:'Selekcjoner powołuje Cię na zgrupowanie reprezentacji U-21.',o:[['Jadę!',G=>{G.pend.pts+=3;return '+3 punkty — świetne doświadczenie.';}]]}};
// Short stories use the existing two-button event screen.
const STORIES=[
 ['gloveGrip','🧤 Rękawice bez logo','Na treningu testujesz rękawice, które kleją się nawet w deszczu. Producent pyta o opinię.','Zostań testerem','cash','Poćwicz chwyt mokrej piłki','train',G=>G.p.pos==='GK'],
 ['gloveCam','📹 Kamera w siatce','Nagranie Twojej parady z wnętrza bramki rozchodzi się po sieci. Kibice chcą więcej.','Pokaż jak bronisz','fans','Sprzedaj licencję stacji','cash',G=>G.p.pos==='GK'],
 ['gloveWall','🧱 Ostatni w murze','Na treningu wolnych jeden z obrońców zasłania Ci piłkę. Prosi o zamianę ról.','Przećwiczcie nowy układ','train','Zróbcie pokaz dla trybun','fans',G=>G.p.pos==='GK'],
 ['gloveKid','🧢 Za duża czapka','Przed meczem młody bramkarz pożyczył Ci czapkę przeciw słońcu. Czeka po ostatnim gwizdku.','Oddaj mu też rękawice','fans','Poćwicz z nim wyjścia','train',G=>G.p.pos==='GK'],
 ['gloveScout','📋 Notes z karnymi','Analityk zaznaczył kierunki strzałów wszystkich ligowych rywali. Został ostatni wolny wieczór.','Obejrzyj powtórki','train','Poprowadź płatny kurs','cash',G=>G.p.pos==='GK'],
 ['gloveZero','🔐 Zamknięte na klucz','Po kolejnym czystym koncie ślusarz spod stadionu przynosi Ci ogromny klucz.','Podaruj klucz trybunom','fans','Wystąp w reklamie zakładu','cash',(G,S)=>G.p.pos==='GK'&&S.st.cs>=3],
 ['bus','🚌 Autobus uciekł','Autokar odjechał bez Ciebie. Pod stadionem czeka jeszcze grupa kibiców.','Pojedź z kibicami','fans','Wracaj z trenerem','train',G=>G.p.age<=21],
 ['boots','👟 Pierwsze korki','Trener z dzieciństwa znalazł Twoje pierwsze buty. Prosi o pomoc przy turnieju dzieci.','Poprowadź rozgrzewkę','fans','Zostań na trening techniki','train',G=>G.p.age<=23],
 ['school','🎓 Dwa egzaminy','W dniu szkolnego finału masz testy sprawnościowe. Obie drużyny liczą na Ciebie.','Zagraj dla szkoły','fans','Jedź na testy','train',G=>G.p.age<=19],
 ['benchCam','📹 Kamera na ławce','Operator złapał Twoją reakcję na zmianę. Dziennikarze proszą o komentarz.','Rozładuj atmosferę żartem','fans','Zobacz powtórkę z trenerem','train',(_,s)=>s.m.some(m=>m.min>=70&&m.min<90)],
 ['rain','🌧️ Zalane boisko','Po ulewie stadion przypomina basen. Kibice przyszli ratować murawę.','Chwyć za łopatę','fans','Przenieś trening na halę','train'],
 ['fanArt','🎨 Mural na osiedlu','Kibice malują Twój portret. Marka odzieżowa chce wykorzystać go w reklamie.','Zostaw ścianę kibicom','fans','Podpisz umowę z artystą','cash',G=>G.p.fans>=10000],
 ['bootsDeal','⭐ Własna linia butów','Producent chce wypuścić serię z Twoim podpisem. Możesz też wybrać wersję dla szkółek.','Wybierz tantiemy','cash','Wyposaż szkółki','fans',G=>G.p.fans>=100000],
 ['captainTalk','🎤 Cisza w szatni','Po dwóch porażkach trener zostawia drużynę samą. Wszyscy patrzą na Ciebie.','Przeprowadź analizę gry','train','Wyjdź do kibiców','fans',(G,s)=>G.p.age>=24&&s.m.some((m,i)=>i&&m.gf<m.ga&&s.m[i-1].gf<s.m[i-1].ga)],
 ['charity','❤️ Mecz dla lokalnego szpitala','Masz jeden wolny weekend. Organizatorzy szukają patrona turnieju.','Zagraj charytatywnie','fans','Poprowadź płatne warsztaty','cash'],
 ['filmRoom','🎞️ Noc z analitykiem','Analityk przygotował nagranie Twoich najlepszych i najgorszych zagrań.','Rozpracuj błędy','train','Nagraj poradnik dla kibiców','fans'],
 ['strikerLab','🥅 Bramkarz rzuca wyzwanie','Klubowy bramkarz proponuje konkurs strzałów po treningu.','Ćwicz słabszą nogę','train','Zrób transmisję konkursu','fans',G=>G.p.pos==='ATT'],
 ['playbook','📓 Notes rozgrywającego','Pomocnik z akademii prosi o Twój notes ze stałymi fragmentami gry.','Przekaż notes juniorom','fans','Opracuj nowy wariant','train',G=>G.p.pos==='MID'],
 ['lastLine','🛡️ Szkoła obrony','Telewizja chce pokazać, jak ustawiasz linię spalonego.','Wystąp w studiu','cash','Przećwicz pułapkę z drużyną','train',G=>G.p.pos==='DEF'],
 ['hostile','😡 Powrót pod ostrzałem','Na stadionie dawnego klubu pojawił się transparent z Twoim nazwiskiem.','Podziękuj dawnym kibicom','fans','Przekuj złość w trening','train',(_,s)=>s.m.some(m=>m.whistles)],
 ['desert','🌙 Trening po zmroku','W Arabii trening przesunięto na późny wieczór. Zostało wolne popołudnie.','Spotkaj się z kibicami','fans','Nagraj reklamę','cash',G=>G.clubs[G.cid].lg==='sa'],
 ['memoirs','📚 Pierwszy rozdział','Wydawca chce kupić prawa do Twojej autobiografii.','Przyjmij zaliczkę','cash','Opublikuj wspomnienia za darmo','fans',G=>G.p.age>=33],
 ['mentorDay','🎽 Numer dla następcy','Debiutant chce grać z Twoim numerem. Pyta, czy oddasz mu go na sparing.','Oddaj numer i przedstaw go fanom','fans','Zagraj z nim dodatkowy sparing','train',G=>G.p.age>=31],
 ['parade','🚍 Otwarty autobus','Po zdobyciu mistrzostwa całe miasto świętuje. Sponsor i kibice mają dla Ciebie różne plany.','Jedź na paradę','fans','Pojedź na sesję zdjęciową','cash',(_,s)=>s.pos===1],
 ['parrot','🦜 Papuga prezesa','Papuga w gabinecie prezesa powtarza Twoje nazwisko i słowo „podwyżka”. Prezes pyta, kto ją tego nauczył.','Przyznaj się i negocjuj','cash','Naucz ją klubowej przyśpiewki','fans'],
 ['mascot','🦁 Głowa maskotki','Człowiek od klubowej maskotki złapał grypę. Kostium jest w Twoim rozmiarze.','Wskakuj w kostium','fans','Zrób w nim sprinty po schodach','train'],
 ['pharmacy','🚑 Zła piłka','Dostawca przywiózł na trening piłki do gimnastyki. Innych dzisiaj nie będzie.','Trenuj przyjęcie dużą piłką','train','Zagrajcie nimi z kibicami','fans'],
 ['chess','♟️ Szachista z trybuny','Starszy pan z sektora B proponuje partię szachów. Twierdzi, że gra tak samo jak Ty, tylko wolniej.','Zagraj i poproś o wnioski','train','Zagraj na oczach całego sektora','fans'],
 ['wedding','💍 Wesele w loży','Para kibiców bierze ślub na stadionie i brakuje jej świadka. Mecz dopiero za cztery godziny.','Zostań świadkiem','fans','Zagraj z gośćmi mecz na murawie','train'],
 ['barista','☕ Kawa Twojego imienia','Kawiarnia pod stadionem sprzedaje kawę nazwaną po Tobie. Jest mocna, gorąca i trochę za droga.','Podpisz umowę na procent','cash','Postaw kolejkę całej ulicy','fans'],
 ['lostdog','🐶 Pies na murawie','Trening przerywa pies, który zabrał jedyną dobrą piłkę. Nikt nie potrafi go okiwać.','Goń go do skutku','train','Znajdź jego właściciela','fans'],
 ['translator','🗣️ Tłumacz na jeden dzień','Nowy kolega z drużyny nie zna języka. Trener prosi, żebyś tłumaczył odprawę, choć też nie znasz jego języka.','Pokaż wszystko na migi','fans','Rozrysuj mu taktykę na tablicy','train'],
 ['backCement','🧱 Majster od muru','Na trening wpada murarz z sąsiedniej budowy. Twierdzi, że źle ustawiacie mur, i ma na to poziomicę.','Ustawcie się według poziomicy','train','Daj mu gwizdek na cały trening','fans',G=>G.p.pos==='DEF'],
 ['backThanks','💐 Kwiaty od bramkarza','Wasz bramkarz przynosi Ci bukiet. Przez cały miesiąc nie pobrudził sobie rękawic.','Wrzuć zdjęcie z bukietem','fans','Zamień kwiaty na wspólny trening','train',(G,S)=>G.p.pos==='DEF'&&S.st.cs>=8],
 ['backShin','🩹 Ochraniacze z muzeum','Dawny stoper klubu oddaje Ci swoje ochraniacze. Mają więcej wgnieceń niż blacha na parkingu.','Zagraj w nich derby','fans','Poproś go o lekcję wślizgu','train',G=>G.p.pos==='DEF'],
 ['backDoor','🚪 Zawód: bramkarz','Ochroniarz z klubu nocnego słyszał, że nikogo nie przepuszczasz. Proponuje jeden wieczór na bramce.','Stań z nim na godzinę','fans','Weź rolę w reklamie drzwi','cash',G=>backLine(G.p)],
 ['backTape','📼 Kaseta ze wślizgami','Internet zmontował dziesięć minut Twoich wślizgów do muzyki poważnej. Filharmonia pyta o koncert.','Wejdź na scenę w korkach','fans','Zobacz, gdzie wślizg był zbędny','train',G=>G.p.pos==='DEF'&&G.p.age>=20],
 ['gloveGlue','🍯 Miód w rękawicach','Kucharz pomylił słoiki i Twoje rękawice kleją się do wszystkiego. Do meczu zostały trzy godziny.','Przećwicz w nich chwyty','train','Podaj nimi rękę całej trybunie','fans',G=>G.p.pos==='GK'],
 ['gloveDog','🐕 Konkurent między słupkami','Pies magazyniera łapie każdą piłkę lecącą w bramkę. Trener już wpisuje go do protokołu.','Urządź z nim konkurs parad','fans','Podpatrz, kiedy rusza do piłki','train',G=>G.p.pos==='GK'],
 ['gloveSleep','😴 Sen o rzucie karnym','Trzecią noc z rzędu śni Ci się ten sam karny i ten sam róg. Jutro gracie z najlepszym strzelcem ligi.','Opowiedz sen dziennikarzom','fans','Zapisz wszystkie jego karne','train',G=>G.p.pos==='GK']
];

const AGE_STORIES=[
 [16,18,'chalk','🖍️ Linia z kredy','Przed turniejem zniknęły linie boczne. Gospodarz potrzebuje pomocy o szóstej rano.','Pomóż wyznaczyć boisko','fans','Weź płatny dyżur','cash'],
 [16,18,'sibling','🎒 Plecak pełen piłek','Młodszy rocznik prosi, żeby pokazać im trening pierwszej drużyny. Masz tylko kwadrans.','Zagraj z nimi w dziadka','train','Rozdaj pamiątki','fans'],
 [19,21,'station','🚉 Peron trzeci','Na dworcu spotykasz trenera juniorów. W teczce ma Twój pierwszy raport skauta.','Przeanalizuj dawne błędy','train','Opublikuj raport z komentarzem','fans'],
 [19,21,'studio','🎧 Podkład pod rozgrzewkę','Kolega nagrał utwór z odgłosów szatni. Na końcu słychać Twój śmiech.','Udostępnij nagranie fanom','fans','Sprzedaj próbkę do reklamy','cash'],
 [22,27,'snow','❄️ Pomarańczowa piłka','W nocy spadł śnieg. Drużyna czeka w hotelu, a boisko obok jest wolne.','Ćwicz równowagę','train','Zorganizuj bitwę na śnieżki','fans'],
 [22,27,'tram','🚋 Tramwaj na stadion','Miasto szuka głosu do zapowiadania przystanku przy stadionie.','Nagraj płatny komunikat','cash','Pojedź z fanami na mecz','fans'],
 [28,33,'board','🧲 Magnesy na tablicy','Przed odprawą ktoś zamienił magnesy na kapsle z podobiznami zawodników. Twój zniknął.','Narysuj swój ruch bez piłki','train','Ogłoś poszukiwania wśród fanów','fans'],
 [28,33,'auction','🪑 Twoje miejsce w autokarze','Klub wymienia autokar. Na Twoim siedzeniu zostały podpisy całej drużyny.','Sprzedaj fotel kolekcjonerowi','cash','Oddaj na aukcję charytatywną','fans'],
 [34,38,'archive','🗄️ Archiwum rywala','Dawny przeciwnik przysyła pendrive z Waszymi pojedynkami. Opisał każdy błąd.','Porównaj nagrania z dzisiejszą grą','train','Nagrajcie płatny komentarz','cash'],
 [34,38,'patch','🪡 Naszywka z debiutu','Krawcowa znalazła herb z Twojej pierwszej koszulki. Może wszyć go w nową bluzę.','Pokaż ją kibicom','fans','Zaprojektuj płatną kolekcję retro','cash'],
 [39,45,'radioOld','📻 Głos sprzed lat','Komentator Twojego debiutu prowadzi ostatnią audycję. Fragment meczu ma jeszcze na taśmie.','Zrób mu niespodziankę w studiu','fans','Nagraj płatny epilog','cash'],
 [39,45,'dawn','🌅 Puste trybuny','O świcie otwierasz stadion razem z gospodarzem. Zaprasza Cię na ostatni obchód przed emeryturą.','Zróbcie wspólne zdjęcie dla fanów','fans','Przejdź trasę w rytmie rozgrzewki','train'],
 [16,18,"age16_0","🎤 Chrzest w szatni","Starszyzna każe Ci zaśpiewać przed całą drużyną. Kapitan pozwala wykupić się żonglerką.","Zaśpiewaj hymn klubu","fans","Pobij rekord kapitana","train"],
 [16,18,"age16_1","🧤 Za duże rękawice","Na szkolnym turnieju brakuje bramkarza. Z trybun wołają Twoje nazwisko.","Stań między słupkami","fans","Rozgrzej nowego bramkarza","train"],
 [16,18,"age16_2","🚲 Rower na trening","Codziennie dojeżdżasz przez las. Sklep rowerowy chce nakręcić reklamę na Twojej trasie.","Nagraj reklamę","cash","Zorganizuj wspólny przejazd","fans"],
 [16,18,"age16_3","📐 Boisko za szkołą","Woźny oddał Ci klucze do orlika na całe wakacje.","Zaproś dzieciaki z osiedla","fans","Ćwicz słabszą nogę","train"],
 [16,18,"age16_4","🍕 Zakład z kapitanem","Kapitan kładzie banknot na poprzeczce. Kto go strąci, ten go bierze.","Przyjmij płatne wyzwanie","cash","Poproś o lekcję podkręcania","train"],
 [16,18,"age16_5","📓 Zeszyt z taktyką","Na ostatniej stronie zeszytu rozrysowujesz akcję z rożnego. Trener chce ją zobaczyć.","Przećwicz schemat z zespołem","train","Pokaż rysunek w gazetce szkolnej","fans"],
 [16,18,"age16_6","🧣 Szalik od babci","Babcia zrobiła szalik w barwach klubu. Lokalna pracownia chce kupić wzór.","Sprzedaj licencję","cash","Rozdaj wzór kibicom","fans"],
 [16,18,"age16_7","🏕️ Obóz pod namiotem","Na obozie juniorów trener daje Ci wybór zajęć o świcie.","Bieg po wydmach","train","Płatna pomoc przy śniadaniu","cash"],
 [19,21,"age19_0","🔑 Pierwsze mieszkanie","Masz pusty pokój i dwie propozycje od kolegów z drużyny.","Wynajmij pokój koledze","cash","Urządź salę do ćwiczeń","train"],
 [19,21,"age19_1","📸 Zdjęcie do albumu","Na pierwszej naklejce z Twoją podobizną wydrukowano Cię do góry nogami.","Podpisuj wadliwe egzemplarze","fans","Weź honorarium za nową sesję","cash"],
 [19,21,"age19_2","🚗 Pierwsza furka","Salon chce dać Ci auto na weekend w zamian za udział w pokazie.","Wystąp w spocie","cash","Zabierz juniorów na mecz","fans"],
 [19,21,"age19_3","🎮 Derby na konsoli","Kolega z akademii wyzywa Cię na publiczny rewanż za dawną porażkę.","Zagraj na żywo","fans","Rozpracuj jego ustawienie","train"],
 [19,21,"age19_4","🧳 Walizka w recepcji","W hotelu pomylono torby. Zamiast korków masz kamerę klubowej telewizji.","Nakręć kulisy wyjazdu","fans","Zrób płatny reportaż","cash"],
 [19,21,"age19_5","🪑 Miejsce przy kapitanie","W autokarze zwolniło się miejsce obok kapitana. Z tyłu trwa konkurs wiedzy z nagrodą.","Wypytaj kapitana o pressing","train","Zagraj o pulę","cash"],
 [19,21,"age19_6","📻 Debiut w radiu","Lokalna stacja oddaje Ci mikrofon na ostatni kwadrans audycji.","Odbierz telefony od fanów","fans","Nagraj dżingiel sponsora","cash"],
 [19,21,"age19_7","⏱️ O włos od rekordu","Na sprincie zabrakło Ci jednej setnej do rekordu juniorów. Masz jeszcze godzinę na stadionie.","Popraw start z miejsca","train","Ścigaj się z kibicami","fans"],
 [22,27,"age22_0","🛰️ Mapa ruchu","Analityk odkrył na Twojej mapie cieplnej idealne serce. Sponsor już dzwoni.","Sprzedaj nadruk na koszulkę","cash","Sprawdź, gdzie tracisz kroki","train"],
 [22,27,"age22_1","🥅 Piłka w oknie","Po Twoim strzale piłka wpada przez okno pobliskiej piekarni. Piekarz zaprasza na dogrywkę.","Obsłuż poranną kolejkę","fans","Nagraj reklamę bułek","cash"],
 [22,27,"age22_2","🌙 Nocna liga","Znajomi z dawnej drużyny grają finał pod światłami parkingu. Potrzebują pomocy.","Poprowadź doping","fans","Rozpisz im stałe fragmenty","train"],
 [22,27,"age22_3","🏖️ Piłka na piasku","W czasie urlopu trafiasz na turniej piłki plażowej. Organizator rozpoznaje Cię w kolejce po lody.","Przećwicz przewrotki","train","Poprowadź płatny pokaz","cash"],
 [22,27,"age22_4","📱 Wyciek z treningu","Film z Twoją nieudaną sztuczką ma milion odsłon. Reżyser proponuje drugą część.","Nagraj zabawną odpowiedź","fans","Dopracuj sztuczkę w ciszy","train"],
 [22,27,"age22_5","🕺 Cieszynka sezonu","Młodzi kibice wymyślili taniec na Twoją cześć. Producent słuchawek chce go wykorzystać.","Zatańcz z autorami","fans","Wystąp w kampanii","cash"],
 [22,27,"age22_6","🧩 Pokój zagadek","Na integracji rozwiązujesz szyfr przed resztą drużyny. Właściciel proponuje współpracę.","Przygotuj płatną zagadkę","cash","Zorganizuj grę dla fanów","fans"],
 [22,27,"age22_7","🎯 Wolny po godzinach","Bramkarz chce sprawdzić nowy sposób ustawiania muru. Klubowa telewizja czeka za bramą.","Nagraj pojedynek dla fanów","fans","Testuj strzały po ziemi","train"],
 [28,33,"age28_0","🎥 Kamera na piersi","Realizator chce pokazać mecz z Twojej perspektywy. Możesz zachować nagranie dla siebie.","Sprzedaj materiał telewizji","cash","Przeanalizuj ustawienie","train"],
 [28,33,"age28_1","🦁 Przemowa w tunelu","Młodzi milczą przed wyjściem na murawę. Kapitan prosi Cię o kilka słów.","Zacznij przyśpiewkę trybun","fans","Przypomnij plan pressingu","train"],
 [28,33,"age28_2","🍿 Premiera dokumentu","Na pokazie filmu o Twojej drodze na stadion pęka projektor. Sala czeka.","Opowiedz historię na żywo","fans","Przenieś pokaz na płatną platformę","cash"],
 [28,33,"age28_3","📊 Trener na jeden dzień","Szkoleniowiec daje Ci gwizdek i pół godziny z pierwszym zespołem.","Zbuduj nowy wariant kontry","train","Otwórz trening dla kibiców","fans"],
 [28,33,"age28_4","👕 Koszulka z derbów","Kolekcjoner oferuje sporą sumę za Twoją koszulkę. Klub chciałby ją wystawić w gablocie.","Sprzedaj kolekcjonerowi","cash","Oddaj ją klubowi","fans"],
 [28,33,"age28_5","🎙️ Mikrofon sędziego","Federacja zaprasza Cię na warsztat o spalonym. Telewizja chce komentarz do kontrowersji.","Weź udział w warsztacie","train","Przyjmij płatne zaproszenie","cash"],
 [28,33,"age28_6","🧱 Mur na rynku","Miasto stawia na rynku bramkę i ruchomy mur. Masz otworzyć imprezę.","Rzuć wyzwanie mieszkańcom","fans","Przetestuj nowy rozbieg","train"],
 [28,33,"age28_7","🖋️ Podpis w ciemno","Na spotkaniu z fanami kończą się zdjęcia. W torbie została paczka limitowanych kart.","Rozdaj karty dzieciakom","fans","Wystaw podpisaną serię na sprzedaż","cash"],
 [34,38,"age34_0","🧊 Lodowa beczka","Młodzi zakładają się, kto pierwszy ucieknie z zimnej kąpieli. Fizjoterapeuta proponuje spokojną sesję.","Dołącz do transmisji juniorów","fans","Wybierz ćwiczenia oddechowe","train"],
 [34,38,"age34_1","📼 Stara kaseta","Ojciec znalazł nagranie Twojego pierwszego meczu. Archiwum sportowe chce je odkupić.","Sprzedaj prawa do nagrania","cash","Zorganizuj seans w rodzinnym klubie","fans"],
 [34,38,"age34_2","🥾 Ostatnia para","Producent wycofuje Twój ulubiony model korków. Prosi o pomoc przy następcy.","Zostań płatnym ambasadorem","cash","Testuj przyczepność na boisku","train"],
 [34,38,"age34_3","🧭 Młody sąsiad","Debiutant dostał szafkę obok Twojej. Przed wyjazdem prosi o radę.","Przećwiczcie grę pod presją","train","Przedstaw go kibicom","fans"],
 [34,38,"age34_4","🪄 Sztuczka sprzed lat","Junior twierdzi, że Twój ulubiony zwód już na nikogo nie działa.","Dodaj drugie tempo","train","Nagrajcie wspólny pojedynek","fans"],
 [34,38,"age34_5","📚 Notes pełen nazwisk","W notesie masz opis każdego trudnego rywala z ostatniej dekady. Wydawca chce go kupić.","Przyjmij zaliczkę","cash","Ułóż plan na kolejny mecz","train"],
 [34,38,"age34_6","📻 Głos doświadczenia","W przerwie ligowej radio proponuje Ci własny program o życiu w szatni.","Nagraj płatny cykl","cash","Oddaj antenę kibicom","fans"],
 [34,38,"age34_7","🛤️ Powrót koleją","Pociąg drużyny ma dwie godziny postoju w mieście, w którym grał Twój dawny trener.","Spotkaj się z jego szkółką","fans","Omów z nim ostatnie mecze","train"],
 [39,45,"age39_0","🕰️ Dwie epoki","Przyjeżdża junior z fotografią, na której trzymasz go na rękach. Dziś macie grać razem.","Odtwórzcie zdjęcie dla fanów","fans","Zgrajcie się przed meczem","train"],
 [39,45,"age39_1","🏛️ Gablotka w muzeum","Klub szykuje wystawę o piłce sprzed dwóch dekad. Potrzebują przewodnika.","Oprowadź pierwszą grupę","fans","Nagraj płatny audioprzewodnik","cash"],
 [39,45,"age39_2","📝 Pierwszy rozdział","Wydawca przysłał próbną okładkę autobiografii. Na zdjęciu masz jeszcze szesnaście lat.","Podpisz umowę wydawniczą","cash","Udostępnij rozdział kibicom","fans"],
 [39,45,"age39_3","🐢 Wyścig pokoleń","Najmłodszy w szatni wyzywa Cię na sprint. Możesz samodzielnie wybrać dystans.","Przećwicz pierwsze pięć metrów","train","Zrób z tego pokaz dla trybun","fans"],
 [39,45,"age39_4","🎓 Profesorski występ","Na kursie trenerów poproszono Cię o pokaz oszczędzania sił na boisku.","Poprowadź płatny wykład","cash","Sprawdź własne tempo z GPS","train"],
 [39,45,"age39_5","🖼️ Portret w tunelu","Artystka chce namalować Cię na ścianie stadionu. Potrzebuje zdjęcia z dawnych lat.","Pozwól wybrać kibicom","fans","Pozuj do komercyjnej serii","cash"],
 [39,45,"age39_6","🧵 Igła i nitka","Magazynier odnalazł Twój stary dres. Po jednej poprawce znowu pasuje.","Wyjdź w nim do fanów","fans","Sprzedaj na giełdzie pamiątek","cash"],
 [39,45,"age39_7","🔔 Dzwonek o szóstej","Dawny partner z boiska wraca do miasta. Jak za starych czasów czeka na Ciebie o świcie.","Powtórzcie dawny trening","train","Zaproście miasto na wspólny bieg","fans"],
];
for(const [lo,hi,id,...story] of AGE_STORIES){
 STORIES.push([id,...story,G=>G.p.age>=lo&&G.p.age<=hi]);
}
function storyReward(G,kind){
 if(kind==='train'){G.pend.pts++;return '+1 punkt rozwoju.';}
 if(kind==='cash'){
  const amount=Math.max(100,Math.round((G.sum?.sal0||0)*.04));
  G.p.money+=amount;return 'Na konto wpada '+fmtE(amount)+'.';
 }
 const fans=fanChange(G.p,Math.round(100+Math.min(15000,(G.p.fans||0)*.05)));
 return 'Zyskujesz '+fans.toLocaleString('pl-PL')+' fanów!';
}
for(const [id,t,x,a,one,b,two,cond] of STORIES){
 EV[id]={t,x,w:3,cond:cond||(()=>true),o:[[a,G=>storyReward(G,one)],[b,G=>storyReward(G,two)]]};
}
// One shared definition drives the offer, the next season's target and the keepsake.
function nationalChallenge(title,story,goal,target,count,prize,pos){
 return {title,story,goal,target,prize,national:true,
  when:(p,s)=>p.ovr>=70&&s.year>=2026&&s.year%2===0&&(!pos||p.pos===pos),
  count:m=>m.comp==='N'&&count(m)};
}
const PRIME={
 primeGloves:{title:'🧤 Latający bramkarz',story:'Fotograf obiecuje Ci oprawione zdjęcie najlepszej parady. Daj mu z czego wybierać.',
  when:p=>p.pos==='GK',goal:'Obroń co najmniej 5 strzałów w 6 meczach',target:6,count:m=>m.saves>=5,prize:'Zdjęcie parady sezonu'},
 primeNine:{title:'🎯 Dziewiątka na plecach',story:'Po ostatnim treningu kapitan podaje Ci koszulkę z dziewiątką. „Za ten numer płaci się golami”.',
  when:(p,s)=>p.pos==='ATT'&&s.st.g>=5,goal:'Strzel co najmniej 2 gole w 3 meczach',target:3,count:m=>m.g>=2,prize:'Koszulka z numerem 9'},
 primePass:{title:'🧭 Wszystko przez Ciebie',story:'Trener ściera z tablicy wszystkie strzałki. Zostawia tylko jedną. Prowadzi od Ciebie do napastnika.',
  when:p=>p.pos==='MID',goal:'Zalicz asystę w 7 różnych meczach',target:7,count:m=>m.a>0,prize:'Tablica taktyczna trenera'},
 primeWall:{title:'🧱 Mur nie do przejścia',story:'Bramkarz obiecuje Ci swoje rękawice, jeśli razem zatrzymacie rywali. Liczą się występy od 60 minut.',
  when:p=>p.pos==='DEF',goal:'Zagraj minimum 60 minut w 6 meczach bez straty gola',target:6,count:m=>m.min>=60&&m.ga===0,prize:'Rękawice bramkarza'},
 primeRoad:{title:'🚌 Ostatni autobus',story:'Na wyjeździe po porażce słyszysz śpiew swoich kibiców. Przejechali pół kraju. Obiecasz im lepsze powroty?',
  goal:'Zagraj w 4 wygranych meczach ligowych na wyjeździe',target:4,count:m=>m.comp==='L'&&!m.home&&m.gf>m.ga,prize:'Szalik z sektora gości'},
 primeCup:{title:'🏆 Droga na stadion narodowy',story:'Klubowy magazynier od lat wozi na finał garnitur. Jeszcze nigdy nie wyjął go z pokrowca.',
  goal:'Zagraj w 3 meczach krajowego pucharu',target:3,count:m=>m.comp==='C',prize:'Bilet z pucharowej wyprawy'},
 primeIron:{title:'⌚ Ostatni gasi światło',story:'Po treningu zostajesz sam na boisku. Trener zerka na zegarek. „Ciekawe, czy tyle samo sił zostanie Ci na ligę”.',
  goal:'Rozegraj co najmniej 75 minut w 12 meczach ligowych',target:12,count:m=>m.comp==='L'&&m.min>=75,prize:'Stoper trenera'},
 primeDerby:{title:'🔥 Miasto czeka na derby',story:'W kawiarni obok stadionu właściciel zostawił puste miejsce na ścianie. Zawiśnie tam zdjęcie po wygranych derbach.',
  when:(p,s)=>s.m.some(m=>m.derby),goal:'Zagraj w zwycięskich derbach',target:1,count:m=>m.derby&&m.gf>m.ga,prize:'Fotografia z derbów'},
 primeEagle:nationalChallenge('🦅 Telefon od selekcjonera','Selekcjoner dzwoni tuż przed urlopem. Pyta, czy w roku turniejowym może na Ciebie liczyć.',
  'Zagraj w 3 meczach turniejowych Polski',3,()=>true,'Proporczyk reprezentacji'),
 primePolandGroup:nationalChallenge('🇵🇱 Sześć punktów na start','Kapitan zakreśla dwa terminy w kalendarzu. Chce zapewnić sobie awans bez liczenia na wyniki rywali.',
  'Zagraj w 2 zwycięskich meczach grupowych Polski',2,m=>m.label.includes(' — grupa ')&&m.gf>m.ga,'Tablica wyników grupy'),
 primePolandRun:nationalChallenge('🛡️ Niepokonani','Przed wyjazdem kibice wręczają drużynie flagę. Po każdym meczu bez porażki dopiszą na niej nazwę miasta.',
  'Zagraj w 3 meczach Polski bez porażki na turnieju',3,m=>m.gf>m.ga||(m.gf===m.ga&&m.pen!=='k-'),'Flaga z trasy reprezentacji'),
 primePolandKO:nationalChallenge('🔥 Mecz o wszystko','Po odprawie selekcjoner pokazuje zdjęcie pustego autokaru. Nikt nie chce wracać nim do domu po pierwszym meczu o wszystko.',
  'Zagraj w wygranym meczu Polski w fazie pucharowej turnieju',1,m=>!m.label.includes(' — grupa ')&&(m.gf>m.ga||m.pen==='k+'),'Piłka z fazy pucharowej'),
 primePolandStar:nationalChallenge('🌟 Na oczach całego kraju','Reporter prosi o wywiad po turnieju. Obiecuje, że pokaże w nim dwa Twoje najlepsze występy.',
  'Zdobądź ocenę minimum 7,0 w 2 meczach turniejowych Polski',2,m=>m.r>=7,'Okładka wydania turniejowego'),
 primePolandGoals:nationalChallenge('🎯 Polski snajper','Po treningu selekcjoner prosi Cię o regularność. Jeden wielki wieczór to dla niego za mało.',
  'Strzel gola w 2 różnych meczach turniejowych Polski',2,m=>m.g>0,'Biało-czerwone korki','ATT'),
 primePolandAssist:nationalChallenge('🧭 Ostatnie podanie','Napastnik kadry pokazuje Ci, gdzie będzie uciekał obrońcom. Wystarczy jedna idealna piłka.',
  'Zalicz asystę na turnieju z Polską',1,m=>m.a>0,'Koszulka z podpisem strzelca','MID'),
 primePolandWall:nationalChallenge('🧱 Polska twierdza','Bramkarz kadry rzuca Ci wyzwanie. Dwa razy zamknijcie rywalom drogę do bramki.',
  'Zagraj dla Polski co najmniej 60 minut w 2 meczach turniejowych bez straty gola',2,m=>m.min>=60&&m.ga===0,'Tarcza obrony reprezentacji','DEF'),
 primePolandSaves:nationalChallenge('🧤 Ręce, które ratują Polskę','Trener bramkarzy przygotowuje film dla młodzieży. Chce zebrać sześć Twoich parad z jednego turnieju.',
  'Obroń łącznie 6 strzałów na turnieju z Polską',6,m=>m.saves||0,'Rękawice z orłem','GK'),
 primeClubLate:{title:'⏱️ Do ostatniego gwizdka',story:'Spiker stadionowy obiecuje, że następnym razem zedrze gardło. Daj mu powód w końcówce meczu.',
  when:p=>p.pos==='ATT'||p.pos==='MID',goal:'Strzel gola od 80. minuty w 2 różnych meczach klubowych',target:2,count:m=>m.comp!=='N'&&m.goalMinutes?.some(t=>t>=80),prize:'Mikrofon spikera'},
 primeClubAway:{title:'🔒 Cisza na trybunach',story:'W drodze na wyjazd trener obrony proponuje mały zakład. Ile razy uciszycie miejscowych kibiców?',
  when:p=>p.pos==='DEF'||p.pos==='GK',goal:'Zagraj co najmniej 60 minut w 3 ligowych meczach wyjazdowych bez straty gola',target:3,count:m=>m.comp==='L'&&m.home===false&&m.min>=60&&m.ga===0,prize:'Klucz do szatni gości'},
 primeClubKnockout:{title:'🏆 Jeszcze jedna runda',story:'Kierownik drużyny trzyma wolne miejsca w kalendarzu. Liczy na długą pucharową wiosnę.',
  goal:'Zagraj w 2 wygranych meczach krajowego pucharu, także po karnych',target:2,count:m=>m.comp==='C'&&(m.gf>m.ga||m.pen==='k+'),prize:'Pamiątkowa drabinka pucharu'},
 primeClubFortress:{title:'🏟️ Nasz stadion',story:'Kibice przygotowują nową oprawę. Chcą ją pokazać po szóstym domowym zwycięstwie z Tobą na boisku.',
  goal:'Zagraj w 6 ligowych zwycięstwach u siebie',target:6,count:m=>m.comp==='L'&&m.home&&m.gf>m.ga,prize:'Fragment oprawy trybun'},
 primeClubLeader:{title:'⭐ Pewny punkt',story:'Trener chce wiedzieć, czy może na Tobie polegać również w zwykłą ligową sobotę.',
  goal:'Zdobądź ocenę co najmniej 7,0 w 8 meczach ligowych',target:8,count:m=>m.comp==='L'&&m.r>=7,prize:'Notes trenera'},
 primeEurope:{title:'🌍 Wieczory pod reflektorami',story:'Po ostatnim europejskim meczu wymieniasz koszulkę z rywalem. „Za rok widzimy się znowu?”',
  when:(p,s)=>s.m.some(m=>m.comp==='E'&&m.min),goal:'Wygraj z drużyną 2 mecze w europejskich pucharach',target:2,count:m=>m.comp==='E'&&(m.gf>m.ga||m.pen==='k+'),prize:'Koszulka europejskiego rywala'},
 primeCover:{title:'📸 Na okładce',story:'Redaktor sportowy ma dla Ciebie propozycję. Jeśli kilka razy zachwycisz trybuny, odda Ci pierwszą stronę.',
  goal:'Zdobądź ocenę co najmniej 8,0 w 3 meczach',target:3,count:m=>m.r>=8,prize:'Oprawiona okładka gazety'},
 vetBench:{vet:true,title:'🪑 As z ławki',story:'Trener siada obok. „Nogi już nie na dziewięćdziesiąt minut, ale głowa dalej najszybsza w lidze. Wejdziesz i rozstrzygniesz?”',
  when:p=>p.pos==='ATT'||p.pos==='MID',goal:'Zalicz gola lub asystę w 5 różnych meczach',target:5,count:m=>m.g+m.a>0,prize:'Tabliczka z ławki rezerwowych'},
 vetProfessor:{vet:true,title:'🎓 Profesor',story:'Młodzi nagrywają Twoje treningi telefonem. Jeden pyta wprost, jak to robisz, że zawsze stoisz tam, gdzie trzeba.',
  goal:'Zdobądź ocenę co najmniej 7,2 w 5 meczach',target:5,count:m=>m.r>=7.2,prize:'Kreda z podpisami juniorów'},
 vetClock:{vet:true,title:'⏳ Zatrzymany zegar',story:'Lekarz klubowy ogląda wyniki badań i sprawdza datę urodzenia. Dwa razy.',
  goal:'Rozegraj co najmniej 85 minut w 10 meczach',target:10,count:m=>m.min>=85,prize:'Kopia wyników badań w ramce'},
 vetNight:{vet:true,title:'🌙 Jeszcze jeden wielki wieczór',story:'Syn pyta, czy zagrasz jeszcze kiedyś taki mecz jak na starych nagraniach. Odpowiadasz, żeby przyszedł na stadion.',
  goal:'Zdobądź ocenę co najmniej 8,0 w jednym meczu',target:1,count:m=>m.r>=8,prize:'Bilet z podpisem syna'},
 vetDerby:{vet:true,title:'🔥 Ostatnie derby',story:'Kibice rozwieszają transparent z Twoim nazwiskiem. „Zostaw nam jeszcze jedno zwycięstwo”.',
  when:(p,s)=>s.m.some(m=>m.derby),goal:'Zagraj w zwycięskich derbach',target:1,count:m=>m.derby&&m.gf>m.ga,prize:'Kawałek transparentu'},
 vetWall:{vet:true,title:'🧱 Stara szkoła',story:'Nowy obrońca ma laptop pełen statystyk. Ty masz jedną radę: patrz na piłkę, nie na nogi.',
  when:p=>p.pos==='DEF'||p.pos==='GK',goal:'Zagraj minimum 60 minut w 5 meczach bez straty gola',target:5,count:m=>m.min>=60&&m.ga===0,prize:'Znoszone ochraniacze'}
};
for(const [id,e] of Object.entries(PRIME)){
 EV[id]={prime:true,t:e.title,x:e.story,o:[
  ['Wybieram trening · +1 pkt rozwoju',G=>{G.pend.pts++;return 'Wracasz na trening. Dostajesz 1 punkt rozwoju.';}],
  ['Podejmuję wyzwanie',G=>{G.primeGoal=id;return 'Wyzwanie przyjęte! Cel na następny sezon zobaczysz przed pierwszym meczem.';}]
 ]};
}
function offerPrime(G,S,events){
 const vet=G.p.age>=33;
 // Veterans get a farewell challenge in about half of their seasons.
 if(G.p.age<22||vet&&rand()<.45)return events;
 const recent=G.primeRecent||[];
 const eligible=Object.keys(PRIME).filter(id=>!!PRIME[id].vet===vet&&!G.primeWins?.[id]&&(!PRIME[id].when||PRIME[id].when(G.p,S)));
 const fresh=eligible.filter(id=>!recent.includes(id));
 if(!fresh.length)return events;
 const national=fresh.filter(id=>PRIME[id].national);
 const club=fresh.filter(id=>!PRIME[id].national);
 const special=club.filter(id=>PRIME[id].when);
 const id=pick(national.length&&(!club.length||rand()<.45)?national:special.length&&rand()<.6?special:club);
 G.primeRecent=[...recent,id].slice(-2);
 // Keep the first RKS payout and replace at most one ordinary event.
 if(events.length>=2)events.pop();
 events.push(id);
 return events;
}
// The best match of each career stage stays in the album.
const PHASES=[['young',0,27],['prime',28,33],['vet',34,99]];
function momentValue(m){
 return (m.g||0)*3+(m.a||0)*2+(m.saves||0)*.45+(m.cs?1.5:0)+(m.r-6)*1.5+(m.gf>m.ga||m.pen==='k+'?1:0)+
  ({N:2.5,E:2,C:.5}[m.comp]||0)+(/— Finał$/.test(m.label||'')?4:0)+(m.derby?1:0);
}
function recordMoment(G,S,sum){
 const [phase]=PHASES.find(([,from,to])=>G.p.age>=from&&G.p.age<=to);
 const best=S.m.filter(m=>m.min>0&&Number.isFinite(m.r)).sort((a,b)=>momentValue(b)-momentValue(a))[0];
 if(!best)return;
 const value=momentValue(best),old=(G.moments??={})[phase];
 if(old&&old.value>=value)return;
 const {g=0,a=0,saves=0,cs=false,r,gf,ga,opp,label}=best;
 G.moments[phase]={phase,value,y:S.year,age:G.p.age,club:best.comp==='N'?'Polska':sum.club,g,a,saves,cs:!!cs,r,gf,ga,opp,label};
 sum.moment=G.moments[phase];
}
function primeProgress(e,matches){
 return matches.reduce((total,m)=>total+(m.min>0?Number(e.count(m)||0):0),0);
}
function settlePrime(G,S,sum){
 const id=G.primeGoal,e=PRIME[id];
 if(!e)return;
 delete G.primeGoal;
 if(e.national&&!S.m.some(m=>m.comp==='N')){
  const reason=S.ntt?.pl?'Brak powołania':'Polska nie awansowała na turniej';
  sum.pts.tot++;
  sum.pts.lines.push(['Trening zamiast wyzwania kadry',1]);
  sum.prime={id,value:0,won:false,bonus:0,cancelled:reason+' · +1 pkt za trening'};
  return;
 }
 const value=primeProgress(e,S.m);
 const won=value>=e.target;
 const bonus=won?Math.round(sum.sal0*.15):0;
 if(won){(G.primeWins??={})[id]=S.year;G.p.money+=bonus;sum.sal+=bonus;}
 sum.prime={id,value,won,bonus};
}
// Usually two events a season, never more than four.
function eventCount(r=rand()){
 return r<.90?2:r<.99?3:4;
}
function pickEvents(G,S,n=eventCount()){
 const recent=G.recentEvents||[];
 const agePool=AGE_STORIES.map(row=>row[2]).filter(id=>!recent.includes(id)&&EV[id].cond(G,S));
 const ageEvent=agePool.length&&rand()<.72?pick(agePool):null;
 if(atRks(G)){
  const pool=['rksCoach','rksCross','rksPitch','rksCaptain','rksRow','rksThousand'];
  const out=G.rksPaid?[]:['rksPay'];
  // Dokończ cykl przed kolejnym losowaniem, bez powtórek w sezonie.
  const extra=STORIES.filter(([id])=>id!==ageEvent&&EV[id].cond(G,S)&&!G.recentEvents?.includes(id));
  const free=n-out.length,stories=shuffle(extra.map(([id])=>id));
  if(ageEvent)stories.unshift(ageEvent);
  // At least half of the free slots belong to the club.
  out.push(...stories.slice(0,Math.floor(free/2)));
  G.rksQueue??=[];
  if(G.rksQueue.length<n-out.length)G.rksQueue.push(...shuffle(pool.filter(id=>!G.rksQueue.includes(id))));
  return out.concat(G.rksQueue.splice(0,n-out.length));
 }
 const ids=Object.keys(EV).filter(k=>k!==ageEvent&&!EV[k].prime&&!EV[k].own&&!recent.includes(k)&&EV[k].cond(G,S)),out=ageEvent?[ageEvent]:[];
 for(let i=out.length;i<n&&ids.length;i++){const tot=ids.reduce((s,k)=>s+EV[k].w,0);let r=rand()*tot,j=0;for(;j<ids.length;j++){r-=EV[ids[j]].w;if(r<=0)break;}out.push(ids.splice(Math.min(j,ids.length-1),1)[0]);}
 return out;}
// ===== PUNKTY, OFERTY =====
function autoAlloc(P,pts){const w=POS[P.pos].w;while(pts>0){let best=null,bv=-1;SK.forEach(([k])=>{const c=costOf(P.sk[k]);if(P.sk[k]>=99||c>pts)return;const v=(w[k]+(w[k]<.05?0:.03))/c*(100-P.sk[k]);if(v>bv){bv=v;best=k;}});if(!best)break;pts-=costOf(P.sk[best]);P.sk[best]++;}P.ovr=ovrNow(P);return pts;}
function rootsClub(G){
 const first=G.clubs[G.firstClub]||G.clubs.find(c=>c.name===G.hist[0]?.club);
 if(first?.lg!=='u17')return first;
 return G.clubs.find(c=>c.name===first.name.replace(/ U17$/,''));
}
function genOffers(G){
 const list=standardOffers(G),P=G.p;
 function special(c,type,yrs){
  if(!c||c.id===G.cid)return;
  let o=list.find(x=>x.cid===c.id);
  if(!o){
   o={cid:c.id,role:roleOf(P,c),sal:salaryOf(c,P,G.agent),yrs,buy:!!list[0]?.ct};
   list.push(o);
  }
  o[type]=true;
  if(type==='mega'||type==='lastCL')o.yrs=yrs;
 }
 if(inPeak(P)){
  const top=euroPools(G).cl.map(id=>G.clubs[id]).filter(c=>c.id!==G.cid&&c.s0>=80).sort((a,b)=>b.s0-a.s0);
  if(P.ovr>=90&&!G.megaSigned)special(top.shift(),'mega',3);
  if(P.age>=32&&P.ovr>=84&&!G.lastCLSigned&&!G.cab.some(x=>x.t==='Liga Mistrzów'))special(top[0],'lastCL',1);
 }
 if(P.age>=30&&P.ovr>=70&&G.clubs[G.cid].lg!=='sa'){
  const clubs=G.clubs.filter(c=>c.lg==='sa'&&c.s0<=P.ovr+5).sort((a,b)=>b.s0-a.s0).slice(0,4);
  if(clubs.length)special(clubs[G.year%clubs.length],'fortune',2);
 }
 if(P.age>=33)special(rootsClub(G),'roots',1);
 if(G.own&&P.age+1>=OWN_AGE)special(G.clubs[G.own.cid],'own',2);
 for(const o of list)o.role=benchRole(G,o.cid,P.age+1,promisedRole(G,o.cid,P.age+1,o.role));
 // A bankrupt club buys nobody.
 const open=list.filter(o=>o.stay||o.roots||o.signBonus||!openFall(G,G.clubs[o.cid].name));
 return keepPay(G,contractTerms(G,open.length?open:list));
}
function standardOffers(G){
 const offers=ensureOffers(G,genOffersBase(G)),scout=G.sum?.scout;
 if(!scout?.won||scout.cid===G.cid)return offers;
 const club=G.clubs[scout.cid];
 const existing=offers.findIndex(o=>o.cid===club.id);
 const offer=existing>=0?offers.splice(existing,1)[0]:{
  cid:club.id,role:roleOf(G.p,club),sal:salaryOf(club,G.p,G.agent),yrs:2,buy:!!offers[0]?.ct
 };
 offer.signBonus=Math.round(offer.sal*scout.percent/100);
 offers.splice(offers[0]?.stay?1:0,0,offer);
 return offers;
}
function ensureOffers(G,res){const P=G.p,C=G.clubs[G.cid];const have=new Set(res.map(o=>o.cid));let n=res.filter(o=>!o.stay).length;
 if(n<3){const pool=G.clubs.filter(c=>c.lg!=='sa'&&!have.has(c.id)&&c.id!==C.id&&(c.lg!=='u17'||P.age<18)&&(LGBY[c.lg].c==='PL'||P.ovr>=66)).sort((a,b)=>Math.abs(a.s0-P.ovr)-Math.abs(b.s0-P.ovr));
  for(const c of pool){if(n>=3)break;res.push({cid:c.id,role:roleOf(P,c),sal:salaryOf(c,P,G.agent),yrs:rint(1,4),buy:!!(res[0]&&res[0].ct)});have.add(c.id);n++;}}
 return res;}
function genOffersBase(G){const P=G.p,C0=G.clubs[G.cid];const cl=G.cy||0;if(C0.lg==='u17')return acadOffers(G);
 if(cl>1&&!G.wantOut){const st=G.S.st,rt=plainAvg(st),perf=clamp(goalWorth(P.pos,st)/4+(rt-6.5)*3,0,8);const res=[{cid:C0.id,role:roleOf(P,C0),sal:salaryOf(C0,P,G.agent),yrs:cl-1,stay:true,ct:true}];
  genOffers0(G).filter(o=>!o.stay).forEach(o=>{o.buy=true;res.push(o);});
  return res;}
 return genOffers0(G);}
function acadOffers(G){const P=G.p,C=G.clubs[G.cid],par=G.clubs.find(c=>c.lg!=='u17'&&c.name===C.name.replace(/ U17$/,''));
 const base=genOffers0(G).filter(o=>!o.stay&&G.clubs[o.cid].lg!=='u17'),res=[];
 if(P.age<18)res.push({cid:C.id,role:roleOf(P,C),sal:salaryOf(C,P,G.agent),yrs:1,stay:true});
 if(par&&P.age>=17)res.push({cid:par.id,role:roleOf(P,par),sal:salaryOf(par,P,G.agent),yrs:rint(2,4),acad:true});
 base.forEach(o=>{if(!res.some(r=>r.cid===o.cid))res.push(o);});
 if(!res.length){const lw=G.clubs.filter(c=>c.lg!=='u17'&&LGBY[c.lg].c==='PL'&&c.s0<=P.ovr+2).sort((a,b)=>b.s0-a.s0)[0];if(lw)res.push({cid:lw.id,role:roleOf(P,lw),sal:salaryOf(lw,P,G.agent),yrs:2});}
 return res;}
function genOffers0(G){const P=G.p,C=G.clubs[G.cid],S=G.S,st=S.st,rt=plainAvg(st);
 const perf=clamp(goalWorth(P.pos,st)/4+(rt-6.5)*3,0,8)+(G.agent?2:0)+(G.wantOut?2:0);
 const ct=LGBY[C.lg].t;let cands=G.clubs.filter(c=>{const L2=LGBY[c.lg],fr=L2.c!=='PL';if(c.lg==='sa'||c.id===C.id||c.s0>P.ovr+3+perf*.8||c.s0<P.ovr-12)return false;if(fr)return P.ovr>=66&&perf>=2.5&&ct>=8&&P.age>=18;if(Math.abs(L2.t-ct)>2)return false;return P.age<33||c.s0<=P.ovr+2;});
 cands.sort((a,b)=>b.s0-a.s0);const nO=perf>=5?2:perf>=2?1:0,top=cands.slice(0,nO),rest=shuffle(cands.slice(nO)).slice(0,(perf>=3?2:1)+(G.agent?1:0));
 const lower=G.clubs.filter(c=>c.lg!=='sa'&&c.id!==C.id&&c.s0<P.ovr-3&&c.s0>P.ovr-14&&!top.includes(c)&&!rest.includes(c));
 const pickl=lower.length?[pick(lower)]:[];const all=[...top,...rest,...pickl];const seen=new Set(),res=[];
 all.forEach(c=>{if(seen.has(c.id))return;seen.add(c.id);res.push({cid:c.id,role:roleOf(P,c),sal:salaryOf(c,P,G.agent),yrs:rint(1,4)});});
 res.sort((a,b)=>G.clubs[b.cid].s0-G.clubs[a.cid].s0);
 res.unshift({cid:C.id,role:roleOf(P,C),sal:salaryOf(C,P,G.agent),yrs:rint(1,3),stay:true});G.wantOut=false;return res;}
function autoPick(G){const bonus={gwiazda:5,podstawowy:2,rotacja:-4,rezerwa:-12};let bi=0,bv=-999;
 G.offers.forEach((o,i)=>{const c=G.clubs[o.cid];const v=c.s0+bonus[o.role]+(o.stay?1.5:0)+(LGBY[c.lg].t>=9&&G.p.age>=17?0:0);if(v>bv){bv=v;bi=i;}});return bi;}
function asstTip(G){if(G.asstUsed||!G.offers||G.offers.length<2)return null;const w={gwiazda:3,podstawowy:2,rotacja:1,rezerwa:0};let best=-1,bv=-1e9;G.offers.forEach((o,i)=>{if(o.stay)return;const c=G.clubs[o.cid],v=w[o.role]*3-Math.abs(c.s0-G.p.ovr)*.3+rand()*2;if(v>bv){bv=v;best=i;}});if(best<0)return null;G.asstUsed=true;G.offers[best].tip=true;return best;}
function applyOffer(G,i){const o=G.offers[i];
 const paid=signFee(G,o),home=comesHome(G,o.cid);
 if(o.saga)(G.sagas??=[]).push({y:G.year+1,from:G.clubs[G.cid].name,to:G.clubs[o.cid].name,fee:paid?.fee||0});
 delete G.saga;
 if(o.signBonus){
  G.p.money+=o.signBonus;
  (G.scoutDeals??=[]).push({club:G.clubs[o.cid].name,y:G.year+1,bonus:o.signBonus});
 }
 if(o.freeBonus)G.p.money+=o.freeBonus;
 G.p.money+=stayBonus(G,o);
 if(o.rescue||!o.ct)delete G.pay;
 if(!o.rescue&&(!o.ct||o.match)&&(o.k||1)!==1)G.pay={cid:o.cid,k:o.k};
 delete G.war;delete G.offerNote;delete G.auction;
 delete G.lastBetrayal;
 if(rivalMove(G,o.cid)){
  const old=G.clubs[G.cid].name;
  G.betrayed=[...new Set([...(G.betrayed||[]),old])];
  G.lastBetrayal={club:old,loss:-fanChange(G.p,-(G.p.fans||0)*.1),year:G.year+1};
 }
 delete G.scoutChoice;
 delete G.crisis;delete G.probe;if(o.loyal)G.loyal={y:G.year+1,cid:o.cid};if(o.rescue)G.rescue={y:G.year+1,cid:o.cid};
 G.cy=o.yrs;if(o.tip)G.assistantClub=o.cid;
 if(G.cid!==o.cid){delete G.captainClub;delete G.captainAt;}
 if(o.mega){G.megaSigned=true;G.deal={cid:o.cid,bonus:Math.round(o.sal*.5)};}
 if(o.lastCL)G.lastCLSigned=true;
 G.cid=o.cid;G.p.clubNum=G.p.clubNums?.[G.clubs[o.cid].name];G.offers=[];G.year++;G.p.age++;lockStyle(G.p);delete G.planChoice;G.S=null;G.sum=null;G.pend=null;G.phase='hub';
 if(home)G.homecoming={y:G.year,cid:G.cid,club:G.clubs[G.cid].name};
 renewServices(G);
 return paid;}
const valOf=P=>{const a=P.age,af=a<=18?1.5:a<=21?1.35:a<=24?1.15:a<=28?1:a<=31?.7:a<=34?.4:a<=37?.15:.05;return Math.round(20000*Math.exp((P.ovr-40)/6.5)*af*(P.vmod||1)/1000)*1000;};
const fmtV=v=>v>=1e6?(v/1e6).toFixed(1).replace('.',',')+' mln €':v>=1e3?Math.round(v/1e3)+' tys. €':v+' €';
// Weights keep average careers level; strikers stay about 15 points ahead.
const CAREER_POINTS={
 ATT:{g:.27,a:.2},
 MID:{g:.3,a:.5},
 DEF:{g:.3,a:.3,clean:.41},
 GK:{g:.3,a:.3,clean:.4,saves:.0108}
};
const BALLON_POINTS=100;
// Defender careers archived before clean sheets were saved get the usual share of matches.
const cleanSheets=x=>x.clean||(x.pos==='DEF'&&x.m>=50?x.m*.28:0);
// Midfielders used to get fewer assists. Counting less above 180 keeps old and new careers comparable.
const assistPoints=(x,w)=>x.pos==='MID'?Math.min(x.a||0,180)*w.a+Math.max(0,(x.a||0)-180)*.1:(x.a||0)*w.a;
const careerScore=x=>{
 const w=CAREER_POINTS[x.pos]||CAREER_POINTS.ATT;
 return Math.round((x.g||0)*w.g+assistPoints(x,w)+cleanSheets(x)*(w.clean||0)+(x.saves||0)*(w.saves||0)
  +(x.adj||0)+(x.superBalls||0)*200+(x.decadeXI||0)*DECADE_XI_POINTS+(x.balls||0)*BALLON_POINTS+(x.titles||0)*12+(x.caps||0)*.8+Math.max(0,(x.peak||0)-60)*3+(x.pv||0)/1e6*.5);
};
const SHOP=[
 ['car1','🚗','Używane auto',20000,.03],
 ['watch','⌚','Zegarek',90000,.04],
 ['car2','🏎️','Sportowe auto',250000,.08],
 ['flat','🏙️','Apartament',400000,.08],
 ['house','🏡','Dom z basenem',1500000,.12],
 ['yacht','🛥️','Jacht',3000000,.10],
 ['jet','✈️','Prywatny odrzutowiec',12000000,.15]
];
// Return the original price once when continuing a career from the old shop.
function upgradeShop(G){
 // Careers from before the upgrades keep the rating they already had.
 G.p.boost??=clamp(G.p.ovr-ovrOf(G.p.sk,G.p.pos),0,6);
 G.p.ovr=ovrNow(G.p);
 initTalent(G);
 lockStyle(G.p);
 const removed={tr:60000,diet:40000,psy:50000,inv:500000,biz1:150000,biz2:400000,biz3:800000,biz4:2000000,biz5:6000000};
 G.items=G.items||{};
 for(const [id,price] of Object.entries(removed)){
   if(!G.items[id])continue;
   G.p.money+=price;
   delete G.items[id];
 }
 delete G.bizMod;
 if(G.ev)G.ev=G.ev.filter(id=>EV[id]);
 if(G.phase==='events'&&!G.ev?.length)G.phase='alloc';
}
const imgMult=G=>1+Math.min(.5,(G.p.fans||0)/2000000)+SHOP.reduce((s,x)=>s+((G.items||{})[x[0]]?x[4]:0),0);
// The hero of the day always scores at least once.
function farewellMatch(G){
 const rnd=seeded([G.wcode,G.p.name,G.year,G.p.cs.m,'farewell'].join('|'));
 const mates=[...new Set([...(G.formerMates||[]),...squad(G,G.clubs[G.cid]).filter(x=>!x.you).map(x=>x.name.replace(/ 👤$/,''))])].filter(n=>n!==G.p.name);
 const team=mates.slice(0,10);
 const rivals=[...new Set([G.rival?.name,...mates.slice(10),...G.stars.map(s=>s.name)])]
  .filter(n=>n&&n!==G.p.name&&!team.includes(n)).slice(0,11);
 const m={comp:'F',label:'Mecz pożegnalny',me:'Przyjaciele',opp:'Gwiazdy ligi',home:true,min:90,gf:1+Math.floor(rnd()*5),ga:1+Math.floor(rnd()*5),g:0,mg:{},og:{},team,rivals};
 for(let i=0;i<m.gf;i++){
  if(!team.length||rnd()<.4||!m.g&&i===m.gf-1){m.g++;continue;}
  const n=team[Math.floor(rnd()*team.length)];
  (m.mg[n]??={g:0}).g++;
 }
 for(let i=0;i<m.ga&&rivals.length;i++){
  const n=rivals[Math.floor(rnd()*rivals.length)];
  (m.og[n]??={g:0}).g++;
 }
 setGoalTimes(m,G.p.name,G.wcode,G.year);
 return m;
}
function retire(G){const P=G.p;G.farewell??=farewellMatch(G);G.retiredShirt=honourShirt(G);
 const shirt=G.retiredShirt;
 if(shirt){
  const award=(t,i)=>{if(!G.cab.some(c=>c.t===t))G.cab.push({y:G.hist.at(-1).y,t,i});};
  award('Zastrzeżony numer '+shirt.number+' · '+shirt.club,'👕');
  if(shirt.seasons>=10&&shirt.m>=350&&shirt.titles>=5){
   G.statue=shirt;
   award('Pomnik przed stadionem · '+shirt.club,'🗽');
  }
 }
 handOver(G);
 G.phase='retired';G.career={superBalls:P.superBalls||0,decadeXI:P.decadeXI||0,clean:P.cs.cs,saves:P.cs.saves||0,pv:P.pv||0,fans:P.fans||0,name:P.name,pos:P.pos,adj:P.adj||0,num:G.p.clubNum||G.p.num||0,from:G.hist[0]?.y,age:P.age,seasons:G.hist.length,m:P.cs.m,g:P.cs.g,a:P.cs.a,peak:P.peak,balls:P.balls,titles:P.titles,caps:P.caps,money:P.money,clubs:[...new Set(G.hist.map(h=>h.club))]};}
// ===== POMNIK W BUDOWIE =====
const STATUE_GOAL={seasons:10,m:350,titles:5};
function clubLegacies(G){
 const clubs=new Map();
 for(const h of G.hist){
  if(!h.m)continue;
  const x=clubs.get(h.club)||{club:h.club,m:0,seasons:0,titles:0};
  x.m+=h.m;x.seasons++;x.titles+=h.titles??Math.max(Number(h.pos===1),G.cab.filter(t=>t.y===h.y&&(/^(Mistrzostwo — |Liga Mistrzów$|Liga Europy$|Liga Konferencji$)/.test(t.t)||t.i==='🏅')).length);
  clubs.set(h.club,x);
 }
 return [...clubs.values()].sort((a,b)=>b.m-a.m);
}
function statueProgress(G){
 const list=clubLegacies(G).map(x=>{
  const parts=Object.entries(STATUE_GOAL).map(([k,goal])=>Math.min(1,x[k]/goal)),progress=parts.reduce((a,b)=>a+b)/3,done=parts.every(p=>p===1);
  // Five steps of building; the last one waits until every condition is met.
  return {...x,progress,done,stage:done?5:Math.min(4,Math.floor(progress*5)),golden:done&&x.titles>=10};
 });
 return list.sort((a,b)=>b.progress-a.progress||b.m-a.m)[0]||null;
}
function settleStatue(G,sum){
 const s=statueProgress(G),t=s&&'Pomnik przed stadionem · '+s.club;
 if(!s?.done||G.cab.some(c=>c.t===t))return;
 G.cab.push({y:sum.y,t,i:'🗽'});sum.statue=s.club;
}
// ===== STADION TWOJEGO IMIENIA =====
// Far beyond the statue. A club has one stadium, so the first legend keeps the name; the next one gets a stand.
const ARENA_GOAL={seasons:11,m:380,titles:6};
const arenaReady=x=>Object.entries(ARENA_GOAL).every(([k,goal])=>x[k]>=goal);
const arenaScore=a=>a.m+a.titles*20;
// Everyone who earned a stadium at this club, in the order the room agrees on.
function arenaList(G,club){
 const all=[{name:G.p.name,self:true,arenas:G.arenas},...(G.market||[])];
 return all.flatMap(x=>(x.arenas||[]).filter(a=>a.club===club&&a.y<=G.year).map(a=>({...a,name:x.name,self:!!x.self})))
  .sort((a,b)=>a.y-b.y||arenaScore(b)-arenaScore(a)||(a.name<b.name?-1:1));
}
const arenaOf=(G,club)=>arenaList(G,club)[0]||null;
const arenaTitle=name=>String(name).trim().split(/\s+/).at(-1)+' Arena';
function settleArena(G,sum){
 const x=clubLegacies(G).find(x=>arenaReady(x)&&!(G.arenas||[]).some(a=>a.club===x.club));if(!x)return;
 (G.arenas??=[]).push({club:x.club,y:sum.y,m:x.m,titles:x.titles});
 const first=arenaOf(G,x.club),stand=!first.self;
 G.cab.push({y:sum.y,t:(stand?'Trybuna Twojego imienia · ':'Stadion Twojego imienia · ')+x.club,i:'🏟️'});
 sum.arena={club:x.club,m:x.m,seasons:x.seasons,titles:x.titles,stand,owner:first.name};
}
// ===== REKORD TRANSFEROWY =====
const WORLD_RECORD={y:2017,name:'Neymar',to:'Paris Saint-Germain',fee:222e6};
// Only a player with a running contract costs money. The market pays far above the value for the very best.
function transferFee(G,o){
 // The first club could never pay. The old one lets the player go home.
 if(!o?.buy||o.stay||o.ct||o.roots||o.own)return 0;
 const p=G.p,to=G.clubs[o.cid].name,rnd=seeded(['kwota',G.wcode,p.name,G.year,to].join('|'));
 const left=clamp((G.cy||2)-1,1,3),elite=clamp(p.ovr-84,0,14);
 const k=(.75+.13*left)*(.92+rnd()*.26)*(1+elite*.38)*(o.mega?1.35:o.war?1.12+.04*(G.war?.round||0):1)*Math.pow(1.015,G.year-2026);
 const fee=valOf(p)*k,step=fee>=1e7?1e6:fee>=1e6?1e5:1e3;return Math.max(1e3,Math.round(fee/step)*step);
}
// The record table of this world up to a season. The whole room reads the same fees and the same draw.
function transferRecords(G,upTo=G.year){
 const world=G.wcode||G.p.name+'|'+G.firstClub,list=[WORLD_RECORD];
 const people=[{name:G.p.name,self:true,fees:G.fees},...(G.market||[])].flatMap(x=>(x.fees||[]).map(f=>({...f,name:x.name,self:!!x.self})));
 for(let y=2026;y<=upTo;y++){
  const rnd=seeded(['rynek',world,y].join('|')),top=list.at(-1);
  // A fresh record is safe for a year, then somebody can always beat it.
  if(rnd()<.14&&y>top.y+1){
   const one=l=>l[Math.floor(rnd()*l.length)],n=NM[one(['EN','ES','DE','IT','FR','NL','PT'])];
   list.push({y,name:one(n.f)+' '+one(n.l),to:one(TOP_CLUBS),fee:Math.round(top.fee*(1.02+rnd()*.06)/1e6)*1e6,ai:true});
  }
  people.filter(f=>f.y===y).sort((a,b)=>a.fee-b.fee||(a.name<b.name?-1:1)).forEach(f=>{if(f.fee>list.at(-1).fee)list.push(f);});
 }
 return list;
}
const beatsRecord=(G,o)=>{const fee=transferFee(G,o);return fee>=1e8&&fee>transferRecords(G,G.year+1).at(-1).fee;};
function signFee(G,o){
 const fee=transferFee(G,o);if(!fee)return null;
 const old=transferRecords(G,G.year+1).at(-1),paid={y:G.year+1,fee,from:G.clubs[G.cid].name,to:G.clubs[o.cid].name},record=fee>=1e8&&fee>old.fee;
 G.fees=[...(G.fees||[]),paid].sort((a,b)=>b.fee-a.fee).slice(0,12);
 if(record){G.recordHeld={y:paid.y,fee};G.cab.push({y:paid.y,t:'Najdroższy piłkarz świata',i:'💶'});}
 return {...paid,record,old};
}
// Tells once that somebody took the record away.
function watchRecord(G,sum){
 const held=G.recordHeld;if(!held)return null;
 const now=transferRecords(G).at(-1);if(now.self)return null;
 delete G.recordHeld;const lost={...now,mine:held.fee,years:Math.max(1,now.y-held.y)};
 if(sum)sum.recordLost=lost;return lost;
}
// ===== MECZ GWIAZD POKOJU =====
// Once in ten years the whole room plays in one team. Everybody works out the same match from the shared roster.
const STAR_FIRST=2032;
const starYear=y=>y>=STAR_FIRST&&(y-STAR_FIRST)%10===0;
function starMatch(G,room){
 if(!room||room.length<2||!starYear(G.year))return null;
 const rnd=seeded([G.wcode,G.year,'gwiazdy'].join('|')),better=(a,b)=>b.ovr-a.ovr||(a.name<b.name?-1:1);
 const people=[...room].sort((a,b)=>a.uid<b.uid?-1:1).sort(better).slice(0,16).map(x=>({name:x.name,uid:x.uid,pos:x.pos,ovr:x.ovr,...(x.self?{self:true}:{}),g:0,a:0}));
 const names=new Set(people.map(x=>x.name)),world=G.stars.filter(s=>!names.has(s.name)).sort(better).map(({name,pos,ovr})=>({name,pos,ovr}));
 // The list of world stars has no goalkeepers, so this one is drawn.
 const from=seeded([G.wcode,G.year,'bramkarz świata'].join('|')),one=l=>l[Math.floor(from()*l.length)],nm=NM[one(['ES','DE','IT','FR','NL','PT'])];
 const rivals=[{name:one(nm.f)+' '+one(nm.l),pos:'GK',ovr:88},...world.slice(0,10)];
 const guests=world.filter(s=>!rivals.includes(s)).slice(0,Math.max(0,11-people.length)).map(s=>({...s,guest:true,g:0,a:0})),team=[...people,...guests];
 const level=l=>l.reduce((n,x)=>n+x.ovr,0)/Math.max(1,l.length),diff=level(team)-level(rivals);
 const draw=l=>{const stop=Math.exp(-l);let k=0,v=rnd();while(v>stop&&k<7){k++;v*=rnd();}return k;};
 let gf=draw(clamp(3.3+diff*.09,1.5,4.8)),ga=draw(clamp(2.7-diff*.09,1.3,4.6)),last=null;
 // There is no draw in this match: the last minute decides.
 if(gf===ga){last=rnd()<clamp(.55+diff*.02,.25,.75);last?gf++:ga++;}
 const choose=(list,w)=>{let v=rnd()*list.reduce((n,x)=>n+w(x),0);for(const x of list)if((v-=w(x))<=0)return x;return list.at(-1);};
 const shoot=x=>({ATT:5,MID:2.8,DEF:1.2,GK:.08}[x.pos]||1)*(x.guest?.3:1),pass=x=>({ATT:2.2,MID:4,DEF:1.4,GK:.2}[x.pos]||1)*(x.guest?.4:1);
 const used=new Set(last===null?[]:[90]),minute=()=>{let m;do m=2+Math.floor(rnd()*87);while(used.has(m));used.add(m);return m;};
 const goals=[];
 for(let i=0;i<gf+ga;i++){
  const us=i<gf,min=last!==null&&i===(last?gf-1:gf+ga-1)?90:minute();
  if(!us){goals.push({min,us,who:choose(rivals,shoot).name});continue;}
  const who=choose(team,shoot),as=rnd()<.7?choose(team.filter(x=>x!==who),pass):null;who.g++;if(as)as.a++;
  goals.push({min,us,who:who.name,...(as?{as:as.name}:{})});
 }
 goals.sort((a,b)=>a.min-b.min);
 for(const x of people)x.r=+clamp(6.1+rnd()*1.1+x.g*.9+x.a*.55+(gf>ga?.4:0)+(x.pos==='GK'||x.pos==='DEF'?Math.max(0,3-ga)*.4:0),5.5,10).toFixed(1);
 const best=[...people].sort((a,b)=>b.r-a.r||better(a,b))[0].name;
 return {y:G.year,gf,ga,won:gf>ga,people,guests:guests.map(x=>x.name),rivals:rivals.map(({name,pos})=>({name,pos})),goals,best};
}
// A celebration, not a league match: it brings fans and a photo, but no goals in the career table.
function settleStars(G,S,sum){
 const s=S.stars;if(!s)return;
 sum.stars={...s,fans:fanChange(G.p,Math.max(s.won?5000:2500,(G.p.fans||0)*(s.won?.05:.025)))};
 if(s.won)G.cab.push({y:s.y,t:'Mecz gwiazd pokoju',i:'🌟'});
}
// ===== KAPSUŁA CZASU =====
// One dream buried in the first season and dug up after the last one.
const DREAMS={
 gold:{icon:'🌟',name:'Złota Piłka',wish:'Chcę zostać najlepszym piłkarzem świata.',find:G=>G.cab.find(x=>x.t==='ZŁOTA PIŁKA')},
 cl:{icon:'🏆',name:'Liga Mistrzów',wish:'Chcę podnieść ten najważniejszy puchar.',find:G=>G.cab.find(x=>x.t==='Liga Mistrzów')},
 world:{icon:'🌍',name:'Mistrz świata z Polską',wish:'Chcę, żeby cała Polska nie spała tej nocy.',find:G=>G.cab.find(x=>/^Mistrzostwa Świata.*mistrzostwo/.test(x.t))},
 record:{icon:'💶',name:'Najdroższy piłkarz świata',wish:'Chcę kosztować więcej niż ktokolwiek przede mną.',find:G=>G.cab.find(x=>x.t==='Najdroższy piłkarz świata')},
 legend:{icon:'🗽',name:'Pomnik przed stadionem',wish:'Chcę zostać legendą jednego klubu.',find:G=>G.cab.find(x=>/^Pomnik przed stadionem/.test(x.t))},
 home:{icon:'❤️',name:'Powrót do domu',wish:'Chcę wyjechać w świat i skończyć tam, gdzie zaczynam.',find:G=>{const home=rootsClub(G)?.name,last=G.hist.at(-1);return last&&last.club===home&&G.hist.some(h=>h.club!==home&&!/ U17$/.test(h.club))?last:null;}},
 friend:{icon:'🤝',name:'Puchar z kumplem',wish:'Chcę wygrać puchar w jednej drużynie z kimś z pokoju.',when:G=>!!G.wcode,find:G=>(G.teamPhotos||[]).find(x=>!x.stars)}
};
const dreamList=G=>Object.entries(DREAMS).filter(([,d])=>!d.when||d.when(G));
const capsuleOpen=G=>G.phase==='hub'&&!G.hist.length&&!G.capsule;
function buryCapsule(G,id){
 if(!capsuleOpen(G)||(id&&!dreamList(G).some(([k])=>k===id)))return false;
 G.capsule={id:id||null,y:G.year,club:G.clubs[G.cid].name,age:G.p.age};return true;
}
function capsuleResult(G){
 const c=G.capsule,d=c?.id&&DREAMS[c.id];if(!d)return null;
 const hit=d.find(G);return {...c,icon:d.icon,name:d.name,wish:d.wish,won:!!hit,when:hit?.y??null};
}
// ===== OSTATNI TANIEC =====
// The career normally ends at 45. This is one extra season with a single goal.
const DANCE_AGE=45;
const DANCE_NUMBERS={ATT:[15,'g','Strzel 15 goli'],MID:[14,'a','Zalicz 14 asyst'],DEF:[9,'cs','Zachowaj 9 czystych kont'],GK:[11,'cs','Zachowaj 11 czystych kont']};
const DANCES={
 title:{icon:'🏆',name:'Mistrz na pożegnanie',text:()=>'Zdobądź mistrzostwo ligi',done:S=>S.pos===1},
 cup:{icon:'🥇',name:'Ostatni puchar',text:()=>'Wygraj krajowy lub europejski puchar',done:S=>!!(S.cup?.won||S.eu?.won)},
 numbers:{icon:'🔢',name:'Jak za dawnych lat',text:p=>DANCE_NUMBERS[p.pos][2]+' we wszystkich meczach',done:(S,sum,p)=>S.st[DANCE_NUMBERS[p.pos][1]]>=DANCE_NUMBERS[p.pos][0],now:(ms,p)=>[ms.reduce((n,m)=>n+(m.min?Number(m[DANCE_NUMBERS[p.pos][1]]||0):0),0),DANCE_NUMBERS[p.pos][0]]},
 class:{icon:'🎩',name:'Klasa do końca',text:()=>'Zagraj 20 meczów ze średnią co najmniej 7,0',done:(S,sum)=>S.st.m>=20&&sum.avg>=7},
 home:{icon:'❤️',name:'Tam, gdzie wszystko się zaczęło',text:()=>'Zagraj 18 meczów dla swojego pierwszego klubu',when:G=>rootsClub(G)?.id===G.cid,done:S=>S.st.m>=18,now:ms=>[ms.filter(m=>m.min&&m.comp!=='N').length,18]}
};
const danceOptions=G=>Object.entries(DANCES).filter(([,d])=>!d.when||d.when(G));
function startDance(G,id){
 if(G.phase!=='hub'||G.p.age<DANCE_AGE||G.dance||!danceOptions(G).some(([k])=>k===id))return false;
 G.dance={y:G.year,id};return true;
}
function settleDance(G,S,sum){
 if(G.dance?.y!==S.year)return;
 const d=DANCES[G.dance.id],won=d.done(S,sum,G.p);
 G.dance.won=won;sum.dance={name:d.name,text:d.text(G.p),won};
 if(!won)return;
 G.cab.push({y:S.year,t:'Ostatni taniec — '+d.name,i:'🕺'});G.p.titles++;fanChange(G.p,25000);
}
// ===== POJEDYNEK DEKADY =====
// Only for the two best careers in a room, while both players are in their prime.
// The shared season roster decides, so both sides always get the same pair.
const bestTwo=room=>room.filter(x=>x.profile).sort((a,b)=>b.profile.points-a.profile.points||String(a.uid).localeCompare(String(b.uid))).slice(0,2);
function startDuel(G,room){
 if(!room||G.dduel)return;
 const pair=bestTwo(room),foe=pair.find(x=>!x.self);
 if(pair.length!==2||!pair.some(x=>x.self)||pair.some(x=>!inPeak(x.profile)||x.profile.duel))return;
 G.dduel={from:G.year,to:G.year+33-Math.max(...pair.map(x=>x.profile.age)),name:foe.name,pos:foe.pos,uid:foe.uid,h2h:{},rows:[]};
}
const duelLive=G=>!!G.dduel&&G.dduel.result==null&&G.year<=G.dduel.to;
// Matches in which both players' clubs meet.
const duelMatch=(G,m)=>m.comp!=='N'&&m.comp!=='F'&&!!G.S.hum?.[m.opp]?.some(x=>x.name===G.dduel?.name);
function settleDuel(G,S){
 if(!duelLive(G))return;
 const met=S.m.filter(m=>duelMatch(G,m)),won=m=>m.gf>m.ga||m.pen==='k+',lost=m=>m.gf<m.ga||m.pen==='k-';
 G.dduel.h2h[S.year]=[met.filter(won).length,met.filter(lost).length];
}
// Runs when the other player's season is known. Three rounds, the better side takes the season.
function readDuel(G,marks){
 const d=G.dduel;if(!d||d.result!=null)return;
 for(let y=d.from+d.rows.length;y<=d.to;y++){
  const mine=G.hist.find(h=>h.y===y),his=marks?.find(m=>m[0]===y);
  if(!mine||!his)return;
  const rounds=[['Średnia ocen',Math.round(mine.rt*100)/100,Math.round(his[2]*100)/100],['Mecze',mine.m,his[1]],['Bezpośrednie',...(d.h2h[y]||[0,0])]];
  d.rows.push({y,rounds,r:Math.sign(rounds.reduce((n,[,a,b])=>n+Math.sign(a-b),0))});
 }
 d.result=Math.sign(d.rows.reduce((n,x)=>n+x.r,0));
 if(d.result>0){G.cab.push({y:d.to,t:'Pojedynek dekady · '+d.name,i:'⚔️'});G.p.titles++;fanChange(G.p,40000);}
}
const duelScore=d=>[d.rows.filter(x=>x.r>0).length,d.rows.filter(x=>x.r<0).length];
// ===== NUMER, PRZYDOMEK, OKRĄGŁE LICZBY I KLUB W TARAPATACH =====
const NUMBER_BY_POS={ATT:9,MID:10,DEF:4,GK:1};
const cleanNumber=v=>{const n=Math.round(Number(v));return n>=1&&n<=99?n:null;};
// Careers from before the choice keep the number they were always drawn with.
// A club that retired the number gives a different one, valid only there.
const ownNumber=p=>cleanNumber(p.num)||NUMBER_BY_POS[p.pos]||10;
const shirtNumber=p=>cleanNumber(p.clubNum)||ownNumber(p);
const NICKNAMES={
 sho:['Torpeda','Kat','Armata','Snajper'],pas:['Profesor','Kompas','Architekt','Maestro'],dri:['Magik','Wąż','Duch','Czarodziej'],
 def:['Szeryf','Zamek','Skała','Bastion'],spd:['Błyskawica','Ekspres','Rakieta','Wicher'],phy:['Czołg','Taran','Gladiator','Niedźwiedź'],sta:['Turbina','Silnik','Maszyna','Metronom']};
const GK_NICKNAMES={sho:['Kot','Pajęczyna','Refleks','Pantera'],dri:['Magnes','Klej','Sejf','Imadło'],def:['Szeryf','Latarnia','Strażnik','Forteca']};
// The papers settle on a name after about a hundred matches and never change it.
function nameThePlayer(G,sum){
 const p=G.p;if(p.nick||p.cs.m<100||p.age<20)return;
 const key=leadingSkill(p),list=(p.pos==='GK'&&GK_NICKNAMES[key])||NICKNAMES[key];
 p.nick=list[Math.floor(seeded('przydomek|'+p.name+'|'+key)()*list.length)];sum.nick=p.nick;
}
// ===== PIOSENKA TRYBUN =====
// One couplet for every nickname, one for the position, then the refrain. Lines keep 7 or 8 syllables, so any tune fits.
const NICK_SONGS={
 Torpeda:['Kiedy płynie nam Torpeda,','nikt zatrzymać jej się nie da!'],Kat:['Idzie nasz Kat, drży cały świat,','piękne gole strzela od lat!'],
 Armata:['Gdy wypali ta Armata,','piłka siatkę wnet rozplata!'],Snajper:['Snajper mierzy, Snajper strzela,','u nas co dzień jest niedziela!'],
 Profesor:['Nasz Profesor lekcję daje,','kto się spóźni, ten zostaje!'],Kompas:['Kompas zawsze drogę wskaże,','piłka leci tam, gdzie każe!'],
 Architekt:['Architekt rysuje plany,','mur rywala rozebrany!'],Maestro:['Gra Maestro, gra muzyka,','rywal z piłką się potyka!'],
 Magik:['Magik piłkę w nogach chowa,','aż obrońcę boli głowa!'],'Wąż':['Wije się nasz Wąż po trawie,','jest już w bramce, albo prawie!'],
 Duch:['Duch przenika przez obronę,','światła w bramce już zgaszone!'],Czarodziej:['Nasz Czarodziej znów czaruje,','w samo okno adresuje!'],
 Szeryf:['Szeryf pilnuje porządku','od samego już początku!'],Zamek:['Zamek zamknął pole karne,','wasze szanse bardzo marne!'],
 'Skała':['Stoi Skała, ani drgnie,','kto uderzy, ten to wie!'],Bastion:['Stoi Bastion, stoi twardo,','patrzy na rywali hardo!'],
 'Błyskawica':['Kto tak pędzi? Błyskawica!','Cały stadion się zachwyca!'],Ekspres:['Jedzie Ekspres, nie hamuje,','kto na torach, ten żałuje!'],
 Rakieta:['Trzy, dwa, jeden, start Rakiety!','Dla rywali żal, niestety!'],Wicher:['Wicher wieje po murawie,','leży rywal już na trawie!'],
 'Czołg':['Jedzie Czołg i nic nie słyszy,','obce trybuny uciszy!'],Taran:['Idzie Taran, bramy trzeszczą,','obce ławki z lękiem wrzeszczą!'],
 Gladiator:['Nasz Gladiator na arenie,','zaraz będzie przedstawienie!'],'Niedźwiedź':['Niedźwiedź z gawry już wychodzi,','kto go budzi, sobie szkodzi!'],
 Turbina:['Nie przestaje grać Turbina,','dla niej mecz się wciąż zaczyna!'],Silnik:['Silnik pali, Silnik chodzi,','dogrywka mu nie zaszkodzi!'],
 Maszyna:['Nie zacina się Maszyna,','w setnej minucie zaczyna!'],Metronom:['Tik-tak, tik-tak, gra Metronom,','piłka chodzi naszą stroną!'],
 Kot:['Nasz Kot sięga w każdy róg,','nikt pokonać go nie mógł!'],'Pajęczyna':['W naszej bramce Pajęczyna,','każdą piłkę w locie trzyma!'],
 Refleks:['Refleks stoi, Refleks broni,','każda piłka w jego dłoni!'],Pantera:['Do okienka mknie Pantera,','wszystkie gole wam odbiera!'],
 Magnes:['Magnes piłki wciąż przyciąga,','żadna bramki nie osiąga!'],Klej:['Łapie Klej i nie oddaje,','piłka w rękach mu zostaje!'],
 Sejf:['Nasz Sejf zamknął się na cztery,','nie pomogą tu bajery!'],'Imadło':['Kiedy złapie to Imadło,','już po strzale, już przepadło!'],
 Latarnia:['Świeci w bramce nam Latarnia,','każdą piłkę wnet ogarnia!'],'Strażnik':['Strażnik nie śpi, Strażnik czuwa,','każdy strzał na bok odsuwa!'],
 Forteca:['Nie do wzięcia ta Forteca,','gola nikt tu nie obieca!']};
const POSITION_SONGS={
 ATT:[['Jeszcze jeden, jeszcze dwa,','cały stadion gola ma!'],['Podaj piłkę, zrobi resztę,','a my chcemy jeszcze, jeszcze!'],['Jeśli nie lewą, to prawą,','każdy mecz jest tu zabawą!']],
 MID:[['Jedno podanie i już,','za obroną tylko kurz!'],['Daj mu metr i daj mu czas,','zaraz gol ucieszy nas!'],['Piłka klei się do nogi,','nie zna strachu, nie zna trwogi!']],
 DEF:[['Tędy nie ma żadnej drogi,','zabieramy wam spod nogi!'],['Możesz biegać cały mecz,','piłka zaraz będzie precz!'],['Wślizg czyściutki, piłka nasza,','kto się pcha, tego wyprasza!']],
 GK:[['Strzelaj z bliska, strzelaj z dali,','i tak wszystko nam ocali!'],['Zero z tyłu, radość w nas,','śpiewa cały sektor wraz!'],['Możesz kopać i do rana,','bramka już zamurowana!']]};
// Once in a career, after a season the fans will remember.
function settleSong(G,S,sum){
 const p=G.p;if(G.song||!NICK_SONGS[p.nick]||S.st.m<20)return;
 if(!(sum.triple||sum.night||sum.form?.kind==='super'||sum.form?.kind==='historic'||S.st.rn&&plainAvg(S.st)>=GREAT_AVG[p.pos]-(p.pos==='ATT'?.24:.12)))return;
 const r=seeded('przyśpiewka|'+p.name+'|'+p.nick);
 G.song=sum.song={y:S.year,club:sum.club,nick:p.nick,pos:p.pos,v:Math.floor(r()*3),tune:Math.floor(r()*3)};
}
const songLines=s=>[...NICK_SONGS[s.nick],...POSITION_SONGS[s.pos][s.v],'Ole, ole, ole, ole!',s.nick+'! '+s.nick+'! Hej, hej, hej!'];
// Where each syllable starts: "i" before another vowel only softens the consonant.
function syllables(line){
 const at=[];line.replace(/[aeiouyąęó]/gi,(v,i)=>{if(!(/i/i.test(v)&&/[aeouyąęó]/i.test(line[i+1]||'')))at.push([i,v.toLowerCase()]);return v;});return at;
}
const withNick=(name,nick)=>{if(!nick)return name;const w=name.trim().split(/\s+/);return w.length<2?name+' „'+nick+'”':[w[0],'„'+nick+'”',...w.slice(1)].join(' ');};
const MILESTONES={m:[[500,600,700,800,900,1000],'mecz'],g:[[300,400,500,600,700,800,900,1000],'gol'],a:[[300,400,500,600],'asysta'],cs:[[200,300,400,500],'czyste konto']};
// Prime only, truly rare numbers, and at most one a season.
function findMilestone(G,before,sum){
 const p=G.p;if(!inPeak(p))return;
 const keys=p.pos==='GK'?['cs','m']:p.pos==='DEF'?['cs','g','m']:p.pos==='MID'?['a','g','m']:['g','a','m'];
 for(const k of keys){
  const [steps,label]=MILESTONES[k],n=steps.filter(x=>(before[k]||0)<x&&p.cs[k]>=x).at(-1);
  if(n){sum.milestone={n,label};return;}
 }
}
// ===== BANKRUCTWO KLUBU =====
// Only the biggest names fill a stadium for a new player, and only their fall shakes the whole game.
// Club strength drifts over a career, fame does not.
const TOP_CLUBS=['Real Madrid','FC Barcelona','Atlético Madryt','Manchester City','Manchester United','Liverpool','Arsenal','Chelsea','Bayern Monachium','Borussia Dortmund','Juventus','Inter Mediolan','AC Milan','Napoli','Paris Saint-Germain'];
const FALL_HIT=[8,6,3],CRISIS_COST=2000000;
const openFall=(G,name)=>(G.falls||[]).find(f=>f.club===name&&!f.saved&&G.year-f.y<=FALL_HIT.length);
const fallHit=(G,name)=>{const f=openFall(G,name);return f&&G.year>f.y?FALL_HIT[G.year-f.y-1]:0;};
// One giant falls per room (or per solo career), and only while somebody aged 28 to 35 plays there and can save it.
const crashAge=age=>age>=28&&age<=35;
function crashClubs(G,room){
 const people=room?room.map(x=>({club:x.club,age:x.profile?.age})):G.wcode?[]:[{club:G.clubs[G.cid].name,age:G.p.age}];
 return [...new Set(people.filter(x=>crashAge(x.age)&&TOP_CLUBS.includes(x.club)).map(x=>x.club))].sort();
}
// The three best players leave for clubs of a similar size.
function fallSales(G,club){
 const r=seeded(['wyprzedaż',G.wcode||'',G.year,club.name].join('|')),used=[];
 return squad0(G,club).filter(x=>!x.you&&x.age<34).slice(0,3).map(x=>{
  const pool=G.clubs.filter(c=>c.id!==club.id&&c.lg!=='u17'&&c.lg!=='sa'&&!used.includes(c.name)&&Math.abs(c.s0-club.s0)<=6&&!openFall(G,c.name)),to=pool[Math.floor(r()*pool.length)];
  if(!to)return null;
  used.push(to.name);return {name:x.name,to:to.name,pos:x.pos,age:x.age,rl:x.rl,gap:+(x.ovr-club.s0).toFixed(2)};
 }).filter(Boolean);
}
// In a room every client draws the same club from the same season roster.
function settleCrisis(G,S,sum){
 const own=G.clubs[S.club];let club=null;
 if(G.savedNews){sum.news=[...G.savedNews,...(sum.news||[])].slice(0,6);delete G.savedNews;}
 if(G.rescue?.y===S.year&&G.rescue.cid===S.club){
  sum.rescue={club:own.name,won:sum.goalOk??S.pos<=S.goalPos};
  // A loyal player who reaches the goal saves the club for the whole room.
  const fall=openFall(G,own.name);
  if(sum.rescue.won&&fall){fall.paid=true;fall.stayed=true;if(!G.wcode)fall.saved=true;}
  if(sum.rescue.won){G.cab.push({y:S.year,t:'Ratunek dla klubu — '+own.name,i:'🛟'});fanChange(G.p,Math.max(2000,(G.p.fans||0)*.2));}
 }
 if(!G.fallen&&S.crash?.length){
  const r=G.wcode?seeded([G.wcode,S.year,'bankructwo'].join('|')):Math.random;
  if(r()<.25)club=G.clubs.find(c=>c.name===S.crash[Math.floor(r()*S.crash.length)]);
 }
 if(!club)return;
 G.fallen=true;
 const fall={y:S.year,club:club.name,sold:fallSales(G,club)};
 G.falls=[...(G.falls||[]).filter(f=>S.year-f.y<=FALL_HIT.length),fall];
 club.s0-=FALL_HIT[0];
 sum.news=[`${club.name} ogłasza bankructwo`,...(sum.news||[])].slice(0,6);
 sum.fall={club:club.name,sold:fall.sold,own:club.id===own.id,people:(S.hum?.[club.name]||[]).map(x=>x.name)};
 if(club.id===own.id)G.crisis={y:S.year,cid:club.id};
}
// Runs before every season. A friend's payment arrives with the shared roster, so the club recovers for everyone at once.
function settleFalls(G,room){
 for(const f of G.falls||[]){
  if(f.saved||G.year<=f.y)continue;
  const hero=room?.find(x=>x.profile?.saved?.club===f.club&&x.profile.saved.y===f.y);
  if(hero){f.saved=true;if(!hero.self)G.savedNews=[`${hero.name.replace(/[<>&]/g,'')} ${hero.profile.saved.stayed?'nie opuścił klubu w biedzie i ratuje':'spłaca długi i ratuje'} ${f.club}`];continue;}
  if(f.done)continue;
  f.done=true;G.moves=(G.moves||[]).slice(-40);
  for(const x of f.sold){
   const star=G.stars.find(s=>s.name===x.name&&s.club===f.club);
   const again=G.moves?.find(m=>m.name===x.name&&m.to===f.club);
   if(star)star.club=x.to;else if(again)again.to=x.to;else (G.moves??=[]).push({...x,from:f.club,y:f.y});
  }
 }
}
const crisisOpen=G=>G.phase==='offers'&&G.crisis?.y===G.year&&G.crisis.cid===G.cid;
// Returns the offer to sign when the player stays for almost nothing.
function answerCrisis(G,id){
 if(!crisisOpen(G))return null;
 const p=G.p,C=G.clubs[G.cid],fans=p.fans||0;
 if(id==='pay'){
  if(p.money<CRISIS_COST)return null;
  const fall=openFall(G,C.name);
  if(fall){fall.paid=true;if(!G.wcode)fall.saved=true;C.s0+=FALL_HIT[0];}
  p.money=Math.round(p.money/2);G.cab.push({y:G.year,t:'Ratunek dla klubu — '+C.name,i:'🛟'});fanChange(p,Math.max(4000,fans*.25));delete G.crisis;return null;
 }
 if(id==='leave'){const others=G.offers.filter(o=>o.cid!==G.cid);if(others.length)G.offers=others;fanChange(p,-fans*.05);delete G.crisis;return null;}
 if(id!=='stay')return null;
 let i=G.offers.findIndex(o=>o.cid===G.cid);
 if(i<0)i=G.offers.push({cid:G.cid,role:roleOf(p,C),yrs:1,stay:true})-1;
 G.offers[i].sal=Math.round(salaryOf(C,p,G.agent)*.1);G.offers[i].rescue=true;fanChange(p,Math.max(1000,fans*.1));
 return i;
}
// ===== SKANDAL: raz na pokój =====
// Any strong club with a player from the room can be caught, and everybody draws the same one.
const SCANDALS=['kreatywną księgowość','fikcyjne umowy sponsorskie','ukryte premie dla piłkarzy','lewe faktury za transfery'];
const bannedClub=G=>G.scandal&&!G.scandal.done&&G.scandal.ban?G.scandal.club:null;
function scandalClubs(G,room){
 const people=room?room.map(x=>({club:x.club,age:x.profile?.age})):G.wcode?[]:[{club:G.clubs[G.cid].name,age:G.p.age}];
 return [...new Set(people.filter(x=>x.age>=22&&x.age<=35&&LGBY[G.clubs.find(c=>c.name===x.club)?.lg]?.t>=9).map(x=>x.club))].sort();
}
function settleScandal(G,S,sum){
 const own=G.clubs[S.club],old=G.scandal;
 if(old&&!old.done&&S.year>old.y){
  old.done=true;
  if(G.loyal?.y===S.year&&G.loyal.cid===S.club){
   sum.redeemed={club:own.name,won:sum.goalOk??S.pos<=S.goalPos};
   if(sum.redeemed.won){G.cab.push({y:S.year,t:'Wierny w trudnym roku — '+own.name,i:'🤝'});fanChange(G.p,Math.max(2000,(G.p.fans||0)*.12));}
  }
 }
 if(old||!S.risk?.length)return;
 const r=G.wcode?seeded([G.wcode,S.year,'skandal'].join('|')):Math.random;
 if(r()>=.06)return;
 const club=G.clubs.find(c=>c.name===S.risk[Math.floor(r()*S.risk.length)]),ban=r()<.5,points=[9,12,15][Math.floor(r()*3)],about=SCANDALS[Math.floor(r()*SCANDALS.length)];
 // One disaster at a time.
 if(!club||LGBY[club.lg].t<9||openFall(G,club.name))return;
 const cup=euroEntry(euroPools(G),club.id),fact={y:S.year,club:club.name,about,...(ban&&cup?{ban:cup}:{points})};
 G.scandal=fact;
 sum.news=[`${club.name} ukarany za ${about}`,...(sum.news||[])].slice(0,6);
 sum.scandal={...fact,own:club.id===own.id,people:(S.hum?.[club.name]||[]).map(x=>x.name)};
 if(club.id===own.id)G.probe={y:S.year,cid:club.id};
}
const probeOpen=G=>G.phase==='offers'&&G.probe?.y===G.year&&G.probe.cid===G.cid;
// Returns the offer to sign when the player stays.
function answerProbe(G,id){
 if(!probeOpen(G))return null;
 const p=G.p,fans=p.fans||0;
 if(id==='leave'){const others=G.offers.filter(o=>o.cid!==G.cid);if(others.length)G.offers=others;fanChange(p,-fans*.03);delete G.probe;return null;}
 if(id!=='stay')return null;
 let i=G.offers.findIndex(o=>o.cid===G.cid);
 if(i<0){const C=G.clubs[G.cid];i=G.offers.push({cid:C.id,role:roleOf(p,C),sal:salaryOf(C,p,G.agent),yrs:1,stay:true})-1;}
 G.offers[i].loyal=true;fanChange(p,Math.max(1000,fans*.08));
 return i;
}
// ===== MECZ ŻYCIA: najwyżej dwa razy, tylko w prime =====
const NIGHT_VALUE={ATT:15,MID:12.5,DEF:11.5,GK:12.5};
// The stage matters: the same game means more in a final than in the league.
const nightStage=m=>/— Finał$/.test(m.label||'')?(m.comp==='C'?3:6):/— (Półfinał|Ćwierćfinał)$/.test(m.label||'')&&m.comp!=='C'?4:m.comp==='E'||m.comp==='N'?1.5:m.derby||TOP_CLUBS.includes(m.opp)?1:0;
const nightValue=(pos,m)=>(m.g||0)*3+(m.a||0)*2+(pos==='GK'?(m.saves||0)*.8+(m.cs?3:0):pos==='DEF'&&m.cs?3.5:0)+(m.r-6.5)*1.5+nightStage(m);
function settleNight(G,S,sum){
 const past=G.nights||[];
 if(!inPeak(G.p)||past.length>=2||past.some(n=>S.year-n.y<2))return;
 const pos=G.p.pos,best=S.m.filter(m=>m.min>=60&&nightStage(m)&&(m.gf>m.ga||m.pen==='k+')).sort((a,b)=>nightValue(pos,b)-nightValue(pos,a))[0];
 // The second one has to be even better.
 if(!best||nightValue(pos,best)<NIGHT_VALUE[pos]+past.length*2)return;
 const {g=0,a=0,saves=0,cs=false,r,gf,ga,opp,label,pen}=best;
 sum.night={y:S.year,age:G.p.age,club:best.comp==='N'?'Polska':sum.club,g,a,saves,cs:!!cs,r,gf,ga,opp,label,pen:pen||null};
 G.nights=[...past,sum.night];fanChange(G.p,Math.max(3000,(G.p.fans||0)*.05));
}
// ===== POTRÓJNA KORONA =====
function settleTriple(G,S,sum){
 if(S.pos!==1||!S.cup?.won||!S.eu?.won||S.eu.code!=='CL')return;
 const mates=squad(G,G.clubs[S.club]).filter(x=>!x.you).slice(0,4).map(x=>({name:x.name.replace(/ 👤$/,''),pos:x.pos}));
 sum.triple={y:S.year,club:sum.club,mates,trophies:['Mistrzostwo — '+sum.lg,S.cup.name,S.eu.name]};
 (G.triples??=[]).push(sum.triple);G.cab.push({y:S.year,t:'Potrójna korona — '+sum.club,i:'👑'});fanChange(G.p,Math.max(5000,(G.p.fans||0)*.08));
}
// ===== POWRÓT NA STARY STADION =====
const LEGEND_AT={seasons:3,m:90};
// The first away game against a former club: a guard of honour for a legend, hostile stands for a traitor.
function markReturn(G,S){
 if(G.p.age<18)return;
 const own=G.clubs[S.club].name,done=G.returned||[],past=clubLegacies(G);
 for(const m of S.m){
  if(m.home||!m.min||!/^[LCE]$/.test(m.comp)||m.opp===own||done.includes(m.opp))continue;
  const x=past.find(c=>c.club===m.opp);if(!x)continue;
  const kind=G.betrayed?.includes(m.opp)?'hostile':x.seasons>=LEGEND_AT.seasons&&x.m>=LEGEND_AT.m?'ovation':null;
  if(!kind)continue;
  m.back=kind;S.back={kind,club:m.opp,seasons:x.seasons,m:x.m,titles:x.titles,slot:m.slot,label:m.label};return;
 }
}
function settleReturn(G,S,sum){
 if(!S.back)return;
 const m=S.m.find(x=>x.back);if(!m)return;
 G.returned=[...(G.returned||[]),S.back.club];
 sum.back={...S.back,g:m.g||0,gf:m.gf,ga:m.ga,cs:!!m.cs,fans:fanChange(G.p,S.back.kind==='ovation'?Math.max(500,(G.p.fans||0)*.03):0)};
}
// ===== MAŁY KIBIC I LIST PO LATACH =====
const KIDS=[['Staś',0],['Hania',1],['Kuba',0],['Zosia',1],['Franek',0],['Maja',1],['Antek',0],['Lena',1],['Leon',0],['Pola',1]];
function kidFor(G,y,club){
 const r=seeded('mały kibic|'+(G.wcode||'')+G.p.name+club),[name,girl]=KIDS[Math.floor(r()*KIDS.length)];
 return {name,girl:!!girl,age:6+Math.floor(r()*4),y,club};
}
function meetKid(G,S,sum){
 if(G.kid||G.p.age<17||G.p.age>24||S.st.m<5||S.lg==='u17')return;
 sum.kid=G.kid=kidFor(G,S.year,sum.club);
}
function visitKid(G){
 G.kid??=kidFor(G,G.year,G.clubs[G.cid].name);G.kid.visit=true;
}
// ===== KONTRAKTY: negocjacje, licytacja i ostatni rok =====
const payRate=G=>G.pay?.cid===G.cid?G.pay.k:1;
const offerSalary=(G,o)=>Math.round(salaryOf(G.clubs[o.cid],G.p,G.agent)*(o.k||1)/100)*100;
// Distance from a great season. Ratings differ by position, so about one season in ten reaches zero anywhere.
const GREAT_AVG={ATT:7.25,MID:7.06,DEF:7.03,GK:7.07};
const seasonClass=G=>plainAvg(G.S?.st)-GREAT_AVG[G.p.pos];
// While clubs fight over a player, everybody else steps aside. His own club can always keep him.
const onlyBidders=(list,clubs)=>list.filter(o=>o.stay||o.own||clubs.includes(o.cid));
// Offers that come once must not vanish because of a fight.
const rareOffer=list=>list.some(o=>o.signBonus||o.mega||o.lastCL);
// A club that said no to one sum says no to every smaller one.
function dropCheaper(G,fee){
 const out=G.offers.filter(o=>o.buy&&!o.stay&&!o.roots&&!o.own&&transferFee(G,o)<fee);
 G.offers=G.offers.filter(o=>!out.includes(o));
 return out.map(o=>G.clubs[o.cid].name);
}
const cheaperNote=names=>names.length?(names.length>1?' Odpadają też niższe oferty: ':' Odpada też niższa oferta: ')+names.join(', ')+'.':'';
// ----- Klub, który chce zatrzymać piłkarza -----
// The club pays almost as much as the best rival, but only when it can afford it. Every club has a ceiling:
// the wage of the greatest star on its own pay scale. A small club cannot follow a giant, and nobody follows Arab money.
const KEEP_SHARE=.9,KEEP_NEW=.95;
const topWage=(G,c)=>salaryOf(c,{ovr:c.s0+30},G.agent);
function keepPay(G,list=G.offers){
 const own=G.clubs[G.cid],stays=list.filter(o=>o.stay&&!o.rescue);
 if(!stays.length||own.lg==='u17'||G.own?.cid===own.id||openFall(G,own.name))return list;
 const best=list.filter(o=>!o.stay&&!o.own&&!o.auction&&G.clubs[o.cid].lg!=='sa').sort((a,b)=>b.sal-a.sal)[0];if(!best)return list;
 const limit=topWage(G,own);
 for(const o of stays){
  const target=best.sal*(o.extend?KEEP_NEW:KEEP_SHARE);if(o.sal>=target)continue;
  const was=o.match?.was??o.sal,pay=Math.min(target,limit);
  if(pay>o.sal){o.k=pay/salaryOf(own,G.p,G.agent);o.sal=offerSalary(G,o);}
  o.match={club:G.clubs[best.cid].name,sal:best.sal,was,poor:limit<target};
 }
 return list;
}
function contractTerms(G,list){
 const P=G.p,own=G.clubs[G.cid];
 if(own.lg==='u17')return list;
 const running=list.find(o=>o.ct),shape=seasonClass(G),k=payRate(G);
 if(running){
  running.k=k;running.sal=offerSalary(G,running);
  // One year left: the club pays more now or loses the player for nothing.
  if(running.yrs===1&&(running.role==='gwiazda'||running.role==='podstawowy'||shape>=-.1)&&!openFall(G,own.name)){
   const o={cid:own.id,role:running.role,yrs:P.age>=32?2:3,stay:true,extend:true,k:Math.max(k,Math.min(1.5,k*(1.1+clamp((shape+.4)*.2,0,.15))))};
   o.sal=offerSalary(G,o);list.splice(list.indexOf(running)+1,0,o);
  }
 }else for(const o of list)if(!o.stay&&!o.signBonus&&!o.own)o.freeBonus=Math.round(o.sal*.3/100)*100;
 // Two clubs start bidding. Prime only, after a great season.
 if(rareOffer(list))return list;
 const plain=list.filter(o=>!o.stay&&!o.mega&&!o.lastCL&&!o.fortune&&!o.roots&&!o.own&&!o.signBonus).sort((a,b)=>G.clubs[b.cid].s0-G.clubs[a.cid].s0).slice(0,2);
 if(plain.length===2&&shape>=0&&G.S.st.m>=20&&inPeak(P)&&P.ovr>=68&&G.year-(G.warYear??-9)>=4&&rand()<.6){
  G.warYear=G.year;G.war={clubs:plain.map(o=>o.cid),round:0};
  plain.forEach(o=>{o.war=true;o.k=1.1;o.sal=offerSalary(G,o);list.splice(list.indexOf(o),1);});
  list.splice(list.findIndex(o=>!o.stay)<0?list.length:list.findIndex(o=>!o.stay),0,...plain);
  return onlyBidders(list,G.war.clubs);
 }
 return list;
}
// Every round one club pays more, or one of them gives up.
function raiseWar(G){
 const w=G.war;if(!w||w.over||G.phase!=='offers')return;
 const bids=G.offers.filter(o=>o.war);if(bids.length<2)return;
 w.round++;
 if(rand()<.16*w.round){
  const out=pick(bids);G.offers=G.offers.filter(o=>o!==out);w.over=true;
  w.note=`${G.clubs[out.cid].name} wycofuje się z licytacji.`;return;
 }
 const low=bids[0].k<=bids[1].k?bids[0]:bids[1];low.k=+(low.k+.1+rand()*.12).toFixed(2);low.sal=offerSalary(G,low);
 if(low.freeBonus)low.freeBonus=Math.round(low.sal*.3/100)*100;
 w.over=w.round>=5;keepPay(G);
 w.note=`${G.clubs[low.cid].name} podnosi stawkę.${w.over?' To ostatnie słowo obu klubów.':''}`;
}
const canHaggle=o=>!o.auction&&!o.match?.poor&&!o.ct&&!o.own&&!o.saga&&!o.war&&!o.tried&&!o.rescue;
const HAGGLE={some:{k:.15,yes:.72,mid:.07,midChance:.6},all:{k:.4,yes:.22,mid:.15,midChance:.45}};
// The more a club wants the player, the more it accepts. One try per offer.
function haggle(G,i,how){
 const o=G.offers[i],h=HAGGLE[how];if(!o||!h||G.phase!=='offers'||!canHaggle(o))return null;
 const name=G.clubs[o.cid].name,wish={gwiazda:.16,podstawowy:.06,rotacja:-.06,rezerwa:-.16}[o.role]+clamp((seasonClass(G)+.4)*.2,-.1,.15)+(G.p.age>=33?-.1:G.p.age<=24?.04:0)+(G.agent?.04:0);
 const raise=x=>{const old=o.k||1;o.k=+(old*(1+x)).toFixed(3);if(o.stay)o.k=Math.min(o.k,Math.max(old,topWage(G,G.clubs[o.cid])/salaryOf(G.clubs[o.cid],G.p,G.agent)));o.sal=offerSalary(G,o);if(o.freeBonus)o.freeBonus=Math.round(o.sal*.3/100)*100;keepPay(G);};
 o.tried=true;
 if(rand()<h.yes+wish){raise(h.k);o.note='Zgoda! Klub przyjął Twoje warunki.';return 'yes';}
 if(rand()<h.midChance+wish){raise(h.mid);o.note='Spotkaliście się pośrodku.';return 'mid';}
 if(G.offers.length<2){o.note='Klub się nie zgodził, ale stara oferta nadal leży na stole.';return 'no';}
 G.offers.splice(i,1);G.offerNote=`${name} zrywa rozmowy i wycofuje ofertę.`;return 'gone';
}
// A running contract lets the club say no, at most once per window.
function clubRefuses(G,i){
 const o=G.offers[i];
 if(!o?.buy||o.saga||o.auction||o.mega||o.war||o.roots||o.own||G.p.age>=33||G.refusedYear===G.year||openFall(G,G.clubs[G.cid].name))return false;
 const chance={gwiazda:.35,podstawowy:.2}[roleOf(G.p,G.clubs[G.cid])]||0;
 if(rand()>=chance)return false;
 const fee=transferFee(G,o);
 G.refusedYear=G.year;G.offers.splice(i,1);G.offerNote=`${G.clubs[G.cid].name} odrzuca ofertę klubu ${G.clubs[o.cid].name}. Masz ważny kontrakt, więc tam teraz nie przejdziesz.`+cheaperNote(dropCheaper(G,fee));
 return true;
}
// ===== SAGA TRANSFEROWA =====
// Now and then a club above the usual offers asks for a player under contract. Four days, three decisions, one deadline.
const SAGA_GAP=3;
function sagaTarget(G){
 const P=G.p,own=G.clubs[G.cid],have=new Set(G.offers.map(o=>o.cid)),tier=LGBY[own.lg].t;
 const best=Math.max(own.s0,...G.offers.filter(o=>!o.stay).map(o=>G.clubs[o.cid].s0));
 const pool=G.clubs.filter(c=>c.id!==own.id&&!have.has(c.id)&&c.lg!=='sa'&&c.lg!=='u17'&&c.s0>=best-1&&c.s0<=P.ovr+6&&!openFall(G,c.name)&&
  (LGBY[c.lg].c==='PL'?LGBY[c.lg].t<=tier+3:P.ovr>=66&&tier>=8)).sort((a,b)=>b.s0-a.s0).slice(0,5);
 return pool.length?pick(pool):null;
}
function startSaga(G){
 const P=G.p,own=G.clubs[G.cid],role=roleOf(P,own);
 if(!G.offers?.[0]?.ct||G.war||openFall(G,own.name)||G.crisis||G.probe||P.age<18||P.age>33||(G.S?.st.m||0)<15||role==='rezerwa')return false;
 if(G.year-(G.sagaYear??-9)<SAGA_GAP||rareOffer(G.offers)||rand()>=.6)return false;
 const c=sagaTarget(G);if(!c)return false;
 // Another club watches the talks and may join in.
 const others=G.offers.filter(o=>!o.stay).map(o=>o.cid);
 G.sagaYear=G.year;G.saga={y:G.year,cid:c.id,rival:others.length?pick(others):null,step:0,chance:.36+clamp((seasonClass(G)+.4)*.15,-.06,.08),k:1,grace:false,listen:false,log:[]};
 G.saga.fee=transferFee(G,{cid:c.id,buy:true,role:roleOf(P,c)});
 G.offers=onlyBidders(G.offers,[G.saga.rival]);return true;
}
const sagaOpen=G=>G.phase==='offers'&&G.saga?.y===G.year&&!G.saga.done;
const SAGA_STEPS=[
 [['fuel','Wrzucam zdjęcie z walizką','Szansa mocno w górę, ale tracisz 3% kibiców.'],['agent','Agent, działaj','Szansa w górę. Prowizja: 5% rocznej pensji.'],['quiet','Nic nie słyszałem','Szansa bez zmian. Jak nie wyjdzie, klub to doceni i podniesie pensję.']],
 [['request','Proszę o transfer','Szansa mocno w górę, ale tracisz 6% kibiców.'],['cut','Schodzę z pensji','Szansa w górę, za to w nowym klubie zarobisz 12% mniej.'],['wait','Niech się dogadają','Raz pomaga, raz szkodzi.']],
 [['loyal','Trzymam się pierwszego klubu','Szansa lekko w górę.'],['auction','Niech się licytują','Pensja o 18% wyższa, ale szansa spada.']]
];
const sagaAgentFee=G=>Math.min(Math.max(0,G.p.money),Math.round(salaryOf(G.clubs[G.cid],G.p,G.agent)*payRate(G)*.05/100)*100);
function answerSaga(G,id){
 const s=G.saga,P=G.p;if(!sagaOpen(G)||!SAGA_STEPS[s.step]?.some(([k])=>k===id))return false;
 const lose=k=>fanChange(P,-(P.fans||0)*k),own=G.clubs[G.cid].name;let text='';
 if(id==='fuel'){s.chance+=.16;s.fans=(s.fans||0)+lose(.03);text='Walizka na zdjęciu ma więcej polubień niż Twój ostatni gol.';}
 if(id==='agent'){s.chance+=.1;P.money-=sagaAgentFee(G);text='Agent nie śpi, nie je i nie odkłada telefonu.';}
 if(id==='quiet'){s.grace=true;text='„Skupiam się na treningu”. Prezes odetchnął.';}
 if(id==='request'){s.chance+=.18;s.grace=false;s.fans=(s.fans||0)+lose(.06);text='Pismo leży na biurku prezesa. W szatni nagle cicho.';}
 if(id==='cut'){s.chance+=.14;s.k-=.12;text='Kluby są o krok od porozumienia.';}
 if(id==='wait'){const ok=rand()<.55;s.chance+=ok?.1:-.07;text=ok?'Prezesi zjedli razem kolację. To dobry znak.':own+' podnosi cenę w ostatniej chwili.';}
 if(id==='loyal'){s.chance+=.06;text='Kibice nowego klubu już piszą o Tobie piosenkę.';}
 if(id==='auction'){s.k+=.18;s.chance-=.1;s.listen=true;text='Telefon dzwoni bez przerwy. Stawka rośnie.';}
 s.log.push({id,text});s.step++;return true;
}
// The deadline day. A success only puts the contract on the table: the player still has to sign it.
const SAGA_FAILS=['late','price','medical'];
function closeSaga(G){
 const s=G.saga;if(!sagaOpen(G)||s.step<SAGA_STEPS.length)return null;
 const c=G.clubs[s.cid],own=G.clubs[G.cid];s.done=true;s.won=rand()<clamp(s.chance,.1,.9);
 if(s.won){
  const o={cid:s.cid,role:roleOf(G.p,c),yrs:3,buy:true,saga:true,k:+s.k.toFixed(2)};o.sal=offerSalary(G,o);
  G.offers=[o,...G.offers.filter(x=>x.cid!==s.cid)];G.offerNote=`Kluby się dogadały! ${c.name} czeka na Twój podpis.`;keepPay(G);return s;
 }
 s.why=pick(SAGA_FAILS);
 G.offerNote={late:`Dokumenty dotarły minutę po północy. ${c.name} został bez Ciebie.`,price:`${own.name} do końca żądał więcej. ${c.name} odchodzi od stołu.`,medical:`Lekarze kręcili nosem nad Twoim kolanem. ${c.name} rezygnuje z transferu.`}[s.why];
 if(s.why==='price')G.offerNote+=cheaperNote(dropCheaper(G,s.fee));
 const stay=G.offers.find(o=>o.ct);
 if(s.grace&&stay){const k=+(payRate(G)*1.1).toFixed(3);G.pay={cid:own.id,k};stay.k=k;stay.sal=offerSalary(G,stay);s.raise=true;G.offerNote+=` ${own.name} docenia, że grałeś fair, i podnosi Ci pensję o 10%.`;}
 if(s.listen&&s.rival!=null){const o=G.offers.find(x=>x.cid===s.rival);if(o){o.k=+((o.k||1)*1.18).toFixed(3);o.sal=offerSalary(G,o);o.note='Podbili stawkę w czasie licytacji: +18% pensji.';}}
 keepPay(G);return s;
}
// ===== POWRÓT DO KORZENI =====
const HOME_STAR={peak:78,fans:250000},HOME_AWAY=3;
const isRoot=(G,name)=>{const c=rootsClub(G);return !!c&&(name===c.name||name===c.name+' U17');};
// Only a star who has seen the world gets the whole town on its feet, once in a career.
function comesHome(G,cid){
 const root=rootsClub(G),P=G.p;
 return !!root&&root.id===cid&&G.cid!==cid&&!G.homecoming&&G.hist.filter(h=>h.m>0&&!isRoot(G,h.club)).length>=HOME_AWAY&&
  (P.peak>=HOME_STAR.peak||P.balls>0||(P.fans||0)>=HOME_STAR.fans);
}
const HOME_PITCH=2e6;
const pitchCost=G=>Math.min(HOME_PITCH,Math.round(Math.max(0,G.p.money)*.2/1000)*1000);
function homeGoal(G){
 const L=LGBY[G.clubs[G.cid].lg];
 return L.c==='PL'&&L.t<8?{kind:'promo',max:2,text:'awans'}:{kind:'top',max:3,text:'miejsce w pierwszej trójce'};
}
function homeGifts(G){
 const goal=homeGoal(G),cost=pitchCost(G);
 return [['wage','Gram za złotówkę','Oddajesz pensję klubowi. Kibice: +15%.'],
  ...(cost>=20000?[['pitch','Boisko dla dzieciaków','Płacisz '+cost.toLocaleString('pl-PL')+' €. Boisko dostaje Twoje imię. Kibice: +10%.']]:[]),
  ['promise','Obiecuję '+goal.text,'Dotrzymasz słowa: kibice +25% i pamiątka w gablocie. Nie uda się: −5%.']];
}
const homeOpen=G=>G.phase==='hub'&&G.homecoming?.y===G.year&&!G.homecoming.gift&&G.homecoming.cid===G.cid;
function giveHome(G,id){
 if(!homeOpen(G)||!homeGifts(G).some(([k])=>k===id))return false;
 const h=G.homecoming,P=G.p;h.gift=id;
 if(id==='wage'){G.pay={cid:G.cid,k:.001};h.fans=fanChange(P,Math.max(2000,(P.fans||0)*.15));}
 if(id==='pitch'){h.cost=pitchCost(G);P.money-=h.cost;h.fans=fanChange(P,Math.max(1500,(P.fans||0)*.1));G.cab.push({y:G.year,t:'Boisko Twojego imienia · '+h.club,i:'🥅'});}
 if(id==='promise')h.goal=homeGoal(G);
 return true;
}
function settleHome(G,S,sum){
 const h=G.homecoming;if(!h||h.y!==S.year||sum.club!==h.club)return;
 if(h.gift==='promise'){
  h.won=S.pos<=h.goal.max;h.fans=fanChange(G.p,h.won?Math.max(3000,(G.p.fans||0)*.25):-(G.p.fans||0)*.05);
  if(h.won)G.cab.push({y:S.year,t:'Dotrzymane słowo · '+h.club,i:'🤝'});
 }
 // The free season ends with it.
 if(h.gift==='wage'&&G.pay?.cid===G.cid)delete G.pay;
 sum.home={...h};
}
// ===== DOM DAJE SIŁĘ =====
// The first club, after at least three seasons in the world and from the age of 33. Every season there counts more, up to the third.
const HOME_AGE=33,HOME_PLUS=[0,2,3,4];
function homeLevel(G,cid=G.cid,age=G.p.age){
 if(age<HOME_AGE)return 0;
 const root=rootsClub(G),hist=G.hist||[];if(!root||root.id!==cid)return 0;
 let i=hist.length;while(i&&isRoot(G,hist[i-1].club))i--;
 return hist.slice(0,i).filter(h=>h.m>0&&!isRoot(G,h.club)).length>=HOME_AWAY?Math.min(3,hist.length-i+1):0;
}
const homePerks=n=>['wiek nie zabiera umiejętności','o połowę mniej kontuzji','drużyna silniejsza o '+HOME_PLUS[n]];
// A new stage of the town, told once.
function townGrows(G){
 const lvl=homeLevel(G),old=G.town?.lvl||0;if(lvl<=old)return 0;
 G.town={lvl,y:G.year,club:G.clubs[G.cid].name};
 if(lvl===3)G.cab.push({y:G.year,t:'Pomnik na rynku · '+G.town.club,i:'🗿'});
 return lvl;
}
// A boy from the town has the player's poster over his bed. He grows up next to him and gets the number in the end.
const HEIR_NAMES=['Staś','Kuba','Franek','Antek','Leon','Bartek','Igor','Tymek','Oskar','Mikołaj'];
const heirOpen=G=>G.phase==='hub'&&!G.heir&&!homeOpen(G)&&homeLevel(G)>0;
function heirFor(G){
 const k=G.kid,age=k?k.age+G.year-k.y:0;
 if(k&&!k.girl&&isRoot(G,k.club)&&age>=14&&age<=19)return {name:k.name,age,known:true};
 const r=seeded(['następca',G.wcode,G.p.name,G.clubs[G.cid].name].join('|'));return {name:HEIR_NAMES[Math.floor(r()*HEIR_NAMES.length)],age:15+Math.floor(r()*2)};
}
function takeHeir(G,yes){
 if(!heirOpen(G))return false;
 G.heir={...heirFor(G),y:G.year,club:G.clubs[G.cid].name,pos:G.p.pos,n:0,...(yes?{}:{no:true})};
 G.heir.fans=fanChange(G.p,Math.max(yes?1500:500,(G.p.fans||0)*(yes?.06:.02)));return true;
}
function settleHeir(G,S,sum){
 const h=G.heir;if(!h||h.no||sum.club!==h.club||h.y>S.year)return;
 h.n++;sum.heir={name:h.name,age:h.age+S.year-h.y,n:h.n,pos:h.pos};
}
function handOver(G){
 const h=G.heir;if(!h||h.no||!h.n||G.hist.at(-1)?.club!==h.club)return;
 h.num=G.p.clubNum||G.p.num||10;h.end=G.hist.at(-1).y;
 G.cab.push({y:h.end,t:'Następca z numerem '+h.num+' · '+h.name,i:'🎽'});
}
// ===== WŁASNY KLUB =====
// Bought once, in the shop. New players make the club stronger for some seasons, the ground earns money.
const OWN_PRICE={klb:20e6,kla:26e6,okr:33e6,v:40e6,iv:50e6,iii:65e6,ii:85e6},OWN_AGE=40,OWN_CEILING=91,OWN_MAX=16,OWN_SIGN=2;
const OWN_FEE={klb:1.5,kla:2,okr:2.8,v:3.5,iv:4.5,iii:6,ii:8,i:11,ekl:16},OWN_INCOME={klb:.3,kla:.45,okr:.7,v:.9,iv:1.2,iii:1.7,ii:2.6,i:4,ekl:6.5};
// What a season costs in each league. A small club needs help from the owner, with a good ground it pays for itself.
const OWN_COST={klb:.8,kla:1,okr:1.4,v:1.7,iv:2.1,iii:2.7,ii:3.7,i:5,ekl:7.5},OWN_CROWD=.45,OWN_CARE=.1,OWN_WAGE=.025;
const GROUNDS=[['Łąka z bramkami',0],['Trybuna na 500 miejsc',4e6],['Stadion na 3 tysiące',8e6],['Stadion z oświetleniem',14e6],['Arena na 20 tysięcy',22e6],['Wielka arena',32e6]];
// kind: name, price, points in the following seasons, distance of the rating from the team
const SIGNINGS={
 talent:['Młody talent',1,[1,2,3,3,3,3,3,3],y=>-3+Math.min(y,4)*2,[17,19]],
 solid:['Solidny ligowiec',1.4,[2,2,2,2,2,2,2,2],()=>3,[23,27]],
 star:['Stara gwiazda',1.2,[3,3,3],()=>6,[33,35]]
};
const manPlus=(m,year)=>SIGNINGS[m.kind]?.[2][year-m.y]||0;
const ownPlus=G=>G.own?Math.min(OWN_MAX,G.own.men.reduce((n,m)=>n+manPlus(m,G.year),0)):0;
const ownClub=G=>G.own?G.clubs[G.own.cid]:null;
// The rest of the room gets this together with the line-up, so everybody plays the same leagues.
const ownShare=G=>G.own?{club:ownClub(G).name,plus:ownPlus(G),men:G.own.men.filter(m=>manPlus(m,G.year)).slice(-12).map(m=>[m.n,m.p,m.a+G.year-m.y,SIGNINGS[m.kind][3](G.year-m.y)])}:null;
function ownNow(G,room){const self=room.find(x=>x.self);return self?self.profile?.own||null:ownShare(G);}
const OWN_NAME=/^[\p{L}\p{N} .\-]{3,24}$/u;
function clubOwners(G){
 const all=new Map(),add=o=>{
  if(!o||typeof o.club!=='string'||!Number.isFinite(o.plus))return;
  const plus=clamp(Math.round(o.plus),0,OWN_MAX),old=all.get(o.club);if(old&&old.plus>=plus)return;
  all.set(o.club,{plus,men:(Array.isArray(o.men)?o.men:[]).slice(0,12).filter(m=>Array.isArray(m)&&/^[\p{L} .'\-]{2,40}$/u.test(m[0])&&Object.hasOwn(POS,m[1])&&Number.isFinite(m[2])&&Number.isFinite(m[3])).map(m=>[m[0],m[1],m[2],clamp(m[3],-10,10)])});
 };
 if(G.wcode)for(const x of G.ghosts||[])if(!x.self)add((x.profile||x.h?.[G.year]?.profile)?.own);
 add(G.ownNow!==undefined?G.ownNow:ownShare(G));
 return all;
}
// Trzcianka has two clubs: a career started there can also end with buying Lubuszanin.
const townPride=G=>G.clubs.some(c=>c.rks)?G.clubs.find(c=>c.name==='Lubuszanin Trzcianka')||null:null;
// The first club, when it plays low enough, and one club from each of the lowest leagues.
function ownMarket(G){
 if(G.own)return [];
 const taken=new Set((G.wcode?G.ghosts||[]:[]).map(x=>x.h?.[G.year]?.profile?.own?.club).filter(Boolean)),free=c=>OWN_PRICE[c.lg]&&!taken.has(c.name);
 const rnd=seeded(['prezes',G.wcode,G.p.name,G.year].join('|')),root=rootsClub(G),list=root&&free(root)?[root]:[],pride=townPride(G);
 if(pride&&free(pride)&&!list.includes(pride))list.push(pride);
 for(const lg of ['klb','kla','okr']){const pool=G.clubs.filter(c=>c.lg===lg&&free(c)&&!list.includes(c)&&!c.rks);if(pool.length)list.push(pool[Math.floor(rnd()*pool.length)]);}
 return list.map(c=>({cid:c.id,price:OWN_PRICE[c.lg]}));
}
// In a room everybody has to see the same name. A club from the player's own history keeps it too.
const ownRename=(G,cid)=>{const c=G.clubs[cid];return !G.wcode&&!c.rks&&G.cid!==cid&&!G.hist.some(h=>h.club===c.name);};
function ownNameError(G,cid,name){
 if(name===G.clubs[cid].name)return '';
 if(!ownRename(G,cid))return 'Ten klub zachowuje swoją nazwę.';
 if(!OWN_NAME.test(name))return 'Nazwa: od 3 do 24 znaków, tylko litery, cyfry, spacje, kropki i myślniki.';
 return G.clubs.some(c=>c.name.toLowerCase()===name.toLowerCase())?'Taki klub już istnieje.':'';
}
function buyClub(G,cid,name,colors){
 const deal=G.phase==='hub'&&ownMarket(G).find(x=>x.cid===cid);if(!deal||!(G.p.money>=deal.price))return false;
 const c=G.clubs[cid];name=String(name||c.name).trim().replace(/\s+/g,' ');if(ownNameError(G,cid,name))return false;
 G.p.money-=deal.price;
 if(name!==c.name){
  for(const m of G.moves||[]){if(m.to===c.name)m.to=name;if(m.from===c.name)m.from=name;}
  if(G.rival?.club===c.name)G.rival.club=name;
  for(const s of G.stars)if(s.club===c.name)s.club=name;
  c.name=name;
 }
 G.own={cid,since:G.year,lg:c.lg,colors:Array.isArray(colors)&&colors.length===2&&colors.every(x=>/^#[0-9a-f]{6}$/i.test(x))?colors:null,ground:0,men:[],hist:[],earned:0};
 return true;
}
function ownPlayers(G){
 if(!G.own)return [];
 const rnd=seeded(['transfery',G.wcode,G.p.name,G.own.cid,G.year].join('|')),one=l=>l[Math.floor(rnd()*l.length)],fee=(OWN_FEE[ownClub(G).lg]||10)*1e6;
 return Object.entries(SIGNINGS).map(([kind,[label,k,,,[from,to]]])=>{
  const pool=NM[kind==='star'?one(['ES','PT','IT','FR','DE']):'PL']||NM.PL;
  return {kind,label,n:one(pool.f)+' '+one(pool.l),p:one(['ATT','ATT','MID','MID','DEF','GK']),a:from+Math.floor(rnd()*(to-from+1)),price:Math.round(fee*k/1e5)*1e5,done:G.own.men.some(m=>m.kind===kind&&m.y===G.year)};
 });
}
const ownSigned=G=>G.own?G.own.men.filter(m=>m.y===G.year).length:0;
function signOwn(G,kind){
 const x=G.phase==='hub'&&ownPlayers(G).find(p=>p.kind===kind);
 if(!x||x.done||ownSigned(G)>=OWN_SIGN||ownPlus(G)>=OWN_MAX||!(G.p.money>=x.price))return false;
 G.p.money-=x.price;G.own.men.push({n:x.n,p:x.p,a:x.a,kind,y:G.year});G.own.men=G.own.men.slice(-30);return true;
}
function buildGround(G){
 const next=G.phase==='hub'&&G.own&&GROUNDS[G.own.ground+1];if(!next||!(G.p.money>=next[1])||G.own.built===G.year)return false;
 G.p.money-=next[1];G.own.ground++;G.own.built=G.year;return true;
}
const ownIncome=(G,lg=ownClub(G).lg)=>Math.round((OWN_INCOME[lg]||0)*1e6*(1+G.own.ground*OWN_CROWD));
// Tickets and sponsors on one side; the club, the ground and the wages of the signings on the other.
function ownBudget(G,lg=ownClub(G).lg){
 const run=Math.round((OWN_COST[lg]||9)*1e6),ground=Math.round(G.own.ground*run*OWN_CARE),wages=Math.round(G.own.men.filter(m=>manPlus(m,G.year)).length*(OWN_FEE[lg]||16)*1e6*OWN_WAGE),income=ownIncome(G,lg);
 return {income,run,ground,wages,cost:run+ground+wages,net:income-run-ground-wages};
}
// The owner pays the difference. Without the money the best signing leaves, then a part of the ground is sold.
function payOwn(G,net){
 const o=G.own;G.p.money+=net;if(G.p.money>=0)return null;
 G.p.money=0;
 const best=o.men.filter(m=>manPlus(m,G.year)).sort((a,b)=>manPlus(b,G.year)-manPlus(a,G.year))[0];
 if(best){o.men.splice(o.men.indexOf(best),1);return {man:best.n};}
 if(o.ground){o.ground--;return {ground:GROUNDS[o.ground][0]};}
 return {fans:true};
}
function settleOwn(G,S,sum){
 const o=G.own,c=ownClub(G),lg=S.ownLg,tab=lg&&G.tables[lg];if(!o||!tab)return;
 const pos=tab.findIndex(r=>r.id===c.id)+1;if(!pos)return;
 const up=LGBY[c.lg].t-LGBY[lg].t,champion=lg==='ekl'&&pos===1,budget=ownBudget(G,lg),prize=champion?5e6:0,net=budget.net+prize,win=t=>G.cab.push({y:S.year,t:t+' · '+c.name,i:'🏛️'});
 const broke=payOwn(G,net);o.earned+=net;
 if(champion)win('Prezes mistrza Polski');
 if(G.euro?.cl===c.id)win('Prezes zdobywcy Ligi Mistrzów');
 const first=S.club===c.id&&!o.played;if(first){o.played=S.year;win('Prezes na boisku');}
 const row={y:S.year,lg,pos,up:Math.sign(up)};o.hist.push(row);
 sum.own={...row,club:c.name,sz:tab.length,now:c.lg,income:budget.income+prize,cost:budget.cost,net,broke,champion,cl:G.euro?.cl===c.id,first,here:S.club===c.id};
}
// ===== FORMA SEZONU I UPGRADE =====
// Skill points lead to about 90 OVR. Only a super season takes a player higher.
// Strikers have better numbers, so the numbers of other positions weigh more.
// Goals and assists already lift the rating, so for these positions it starts to count later.
const FORM_FLOOR={ATT:6.66,MID:6.76,DEF:6.46,GK:6.4};
const FORM_RATING=45,FORM_IMPACT=1.1,FORM_POSITION={ATT:1,MID:1.28,DEF:1.29,GK:1.19};
// The way to 92 is open for a good player, so most good careers end at 92 or 93. Every level above is rare.
const superSeason=ovr=>ovr<91?72:ovr<92?96:130;
const SUPER_SEASON=100,HISTORIC_SEASON=138,WEAK_SEASON=45,ELITE_OVR=95,UPGRADE_FROM=80;
const PRIME_PATHS={
 hunter:{icon:'🎯',name:'Łowca rekordów',short:'Statystyki liczą się mocniej',text:'Twoje liczby na boisku mocniej przybliżają Cię do super sezonu.'},
 captain:{icon:'👑',name:'Kapitan',short:'Trofea liczą się mocniej',text:'Trofea mocniej przybliżają Cię do super sezonu.'},
 iron:{icon:'🛡️',name:'Żelazna forma',short:'Słaby sezon Cię nie cofa',text:'Słaby sezon nie zabiera Ci OVR, a kontuzje są o 25% rzadsze.'}
};
const primePath=p=>inPeak(p)&&PRIME_PATHS[p.path]?p.path:null;
const ovrNow=(P,sk=P.sk)=>Math.min(99,ovrOf(sk,P.pos)+(P.boost||0));
const leagueWeight=L=>L.id==='sa'?.6:L.t>=10?1:L.t>=9?.9:L.t>=8?.75:.6;
function formRows(P,L,st,avg,S,sum){
 const path=primePath(P),rows=[];
 const add=(label,v)=>{v=Math.round(v);if(v>0)rows.push([label,v]);};
 add('Średnia ocena '+(avg||0).toFixed(2).replace('.',','),clamp((avg-(st.lift||0)-FORM_FLOOR[P.pos])*FORM_RATING,0,55)*Math.min(1,st.m/20));
 add('Gra: '+(P.pos==='GK'?'obrony i czyste konta':P.pos==='DEF'?'czyste konta, gole i asysty':'gole i asysty'),seasonImpact(P.pos,st)*FORM_IMPACT*FORM_POSITION[P.pos]*(path==='hunter'?1.2:1));
 if(sum){
  const cup=path==='captain'?1.5:1;
  if(S.pos===1)add('Mistrzostwo ligi',12*cup);
  if(S.cup?.won)add('Krajowy puchar',6*cup);
  if(S.eu?.won)add(S.eu.name,(S.eu.code==='CL'?18:10)*cup);else if(S.eu?.out==='Finał')add('Finał: '+S.eu.name,6);
  if(S.nt?.won)add(S.nt.name,18*cup);
  if(sum.aw.some(a=>/^(Król|Piłkarz)/.test(a.t)))add('Nagroda indywidualna',8);
  if(sum.record?.beaten)add('Rekord klubu',15);
 }
 const total=rows.reduce((n,[,v])=>n+v,0),weight=P.ovr>=UPGRADE_FROM?leagueWeight(L):1;
 if(weight<1&&total)rows.push(['Słabsza liga',Math.round(total*weight)-total]);
 return {rows,total:Math.round(total*weight)};
}
function settleForm(G,S,sum,L){
 const P=G.p,form=formRows(P,L,S.st,sum.avg,S,sum),v=form.total,before=P.ovr;
 form.kind=v>=HISTORIC_SEASON?'historic':v>=Math.min(SUPER_SEASON,superSeason(before))?'super':v<WEAK_SEASON?'weak':'normal';
 const great=v>=(earlyBloom(G)?HISTORIC_SEASON:superSeason(before));
 let change=0;
 if(before>=UPGRADE_FROM){
  if(great)change=before>=ELITE_OVR?Number(v>=HISTORIC_SEASON):v>=HISTORIC_SEASON&&before<91?2:1;
  // A lost level: a weak season, or the years passing after 33. A serious injury is forgiven.
  else if(P.boost>0&&!S.inj?.sv&&!sum.homeLvl&&(P.age-(P.slow||0)>33||form.kind==='weak'&&primePath(P)!=='iron'))change=-1;
 }else if(great){
  form.points=Math.min(4,50-sum.pts.tot);
  if(form.points>0){sum.pts.tot+=form.points;sum.pts.lines.push(['Super sezon',form.points]);}
 }
 P.boost=Math.max(0,(P.boost||0)+change);
 P.ovr=ovrNow(P);
 Object.assign(form,{change,ovr:P.ovr});
 sum.form=form;G.formLast=v;
}
// Every club has a record to chase during the prime years.
const RECORD_KIND={ATT:['g','gol','gole','goli'],MID:['a','asysta','asysty','asyst'],DEF:['cs','czyste konto','czyste konta','czystych kont'],GK:['cs','czyste konto','czyste konta','czystych kont']};
function recordText(n,pos){
 const [,one,few,many]=RECORD_KIND[pos],t=n%10;
 return n+' '+(n===1?one:t>1&&t<5&&(n%100<10||n%100>20)?few:many);
}
function clubRecord(G,C=G.clubs[G.cid],pos=G.p.pos){
 const [key]=RECORD_KIND[pos],saved=G.records?.[C.name+'|'+key];
 if(saved)return {...saved,key};
 const r=seeded('rekord|'+C.name+'|'+key),pool=NM[LGBY[C.lg].c]||NM.PL,one=l=>l[Math.floor(r()*l.length)];
 const [low,span]=RECORD_RANGE[pos];
 return {v:Math.round(low+r()*span),name:one(pool.f)+' '+one(pool.l),y:1958+Math.floor(r()*55),key};
}
const RECORD_RANGE={ATT:[27,10],MID:[26,8],DEF:[13,5],GK:[14,5]};
function settleRecord(G,S,sum){
 if(!inPeak(G.p))return;
 const C=G.clubs[S.club],old=clubRecord(G,C),value=S.st[old.key]||0;
 sum.record={club:C.name,text:recordText(old.v,G.p.pos),done:recordText(value,G.p.pos),v:old.v,name:old.name,value,beaten:value>old.v};
 if(!sum.record.beaten)return;
 (G.records??={})[C.name+'|'+old.key]={v:value,name:G.p.name,y:S.year,me:true};
 G.cab.push({y:S.year,t:'Rekord klubu — '+C.name,i:'📜'});
}
function finishFlow(G,deferBallon=false){ // sezon -> podsumowanie -> eventy -> punkty
 const before={...G.p.cs},sum=finishSeason(G,G.S,deferBallon);
 nameThePlayer(G,sum);findMilestone(G,before,sum);settleTriple(G,G.S,sum);sum.fete=!sum.triple&&G.S.pos===1&&inPeak(G.p);settleCrisis(G,G.S,sum);settleScandal(G,G.S,sum);settleNight(G,G.S,sum);settleSong(G,G.S,sum);settleReturn(G,G.S,sum);meetKid(G,G.S,sum);recordMoment(G,G.S,sum);settleDance(G,G.S,sum);settleBuzz(G,G.S,sum);settleStay(G,G.S,sum);settleSig(G,G.S,sum);settleCurse(G,G.S,sum);settleSecret(G,G.S,sum);settleMove(G,G.S,sum);settleWall(G,G.S,sum);recordReel(G,G.S);settleStatue(G,sum);settleArena(G,sum);settleHome(G,G.S,sum);settleHeir(G,G.S,sum);settleOwn(G,G.S,sum);settleOrigin(G,G.S,sum);settleStars(G,G.S,sum);watchRecord(G,sum);
  try{rivalInit(G);rivalSeason(G,sum);}catch(x){}settleDuel(G,G.S);G.ev=offerPrime(G,G.S,pickEvents(G,G.S));
 if(inPeak(G.p)&&G.S.role==='gwiazda'&&G.captainClub!==G.cid&&!mateCaptain(G)&&!G.ev.includes('captain')&&!G.recentEvents?.includes('captain')){
  const i=G.ev.findIndex(id=>id!=='rksPay'&&!PRIME[id]);
  if(i>=0)G.ev[i]='captain';
 }
 const own=originEvent(G);if(own)G.ev.unshift(own);
 // New Year's Eve stories, only during the event.
 const party=nyeStory(G);if(party){if(G.ev.length>2)G.ev.pop();G.ev.push(party);}
 // The coach takes the place of an ordinary event, so a season never has more than four.
 if(coachIdeaDue(G,G.S)){if(G.ev.length>2)G.ev.pop();G.ev.push('coachIdea');}
 G.recentEvents=[...G.ev,...(G.recentEvents||[])].slice(0,18);
 return sum;}
// ===== LOSOWA HISTORIA =====
// Solo only. A drawn background changes the first skills, brings two events and one goal for the whole career.
const HOUSE_PRICE=4000000;
// Seasons played on these days (Polish time) get a card with a Santa hat.
const SANTA_DAYS=['2026-12-26','2026-12-27'];
let santaAt=0,santaOn=false;
function santaDay(){
 const now=Date.now();if(Math.abs(now-santaAt)>30000){santaAt=now;santaOn=SANTA_DAYS.includes(new Date(now).toLocaleDateString('sv-SE',{timeZone:'Europe/Warsaw'}));}
 return santaOn;
}
// ===== SYLWESTER 2026/27 =====
// Four days of the event and a week of the limited New Year cards, always in Polish time.
const NYE_DAYS=['2026-12-31','2027-01-01','2027-01-02','2027-01-03'],NEW_YEAR_TILL='2027-01-07';
let polishAt=0,polishNow='';
function polishDay(){
 const now=Date.now();if(Math.abs(now-polishAt)>30000){polishAt=now;polishNow=new Date(now).toLocaleDateString('sv-SE',{timeZone:'Europe/Warsaw'});}
 return polishNow;
}
function nyeDay(){return NYE_DAYS.includes(polishDay());}
function newYearWeek(){const d=polishDay();return d>=NYE_DAYS[0]&&d<=NEW_YEAR_TILL;}
const ORIGINS={
 bieda:{name:'Z niczego',text:'W domu liczyliście każdą złotówkę. Grasz w butach po starszym kuzynie, o dwa numery za dużych.',skills:{sta:5,phy:3,dri:-4},level:{ATT:48,MID:48,DEF:47,GK:48},
  perk:['Głód sukcesu','+4 punkty rozwoju za każdy sezon do 22. roku życia',(G,S)=>G.p.age<=22?4:0],goal:()=>'Kup rodzicom dom za 4 mln €',
  step:G=>[Math.max(0,G.p.money),HOUSE_PRICE],unit:'money',buy:true,prize:'Dom dla rodziców',won:'Mama płacze w kuchni, tata sprawdza kaloryfery. Udało się.',events:['orgShoes','orgLetter']},
 legenda:{name:'Dziecko legendy',text:'Tata uczył Cię strzelać, zanim nauczył wiązać buty. Nazwisko daje Ci kibiców i pieniądze, ale każdy trener zaczyna od słów: „Znałem Twojego tatę”.',skills:{},fans:40000,money:800000,level:{ATT:56,MID:56,DEF:55,GK:56},bloom:.6,
  goal:G=>'Pobij wynik taty: '+G.origin.max+' '+({ATT:'goli',MID:'asyst'}[G.p.pos]||'czystych kont'),max:{ATT:300,MID:270,DEF:190,GK:200},step:G=>[{ATT:G.p.cs.g,MID:G.p.cs.a}[G.p.pos]??G.p.cs.cs,G.origin.max+1],prize:'Lepiej niż tata',won:'Tata dzwoni pierwszy. „Wreszcie będą mnie pytać o Ciebie”.',events:['orgCompare','orgTape']},
 odrzut:{name:'Odrzucony talent',text:G=>'Klub '+G.origin.club+' nie zostawił Cię w akademii. Trener powiedział: „Za mały, za wolny, za cichy”.',skills:{spd:4,dri:3,phy:-4},level:{ATT:53,MID:53,DEF:52,GK:53},bloom:.93,
  perk:['Ja wam pokażę','+4 punkty rozwoju za każdy sezon, dopóki nie zagrasz w lepszym klubie niż ten, który Cię skreślił',(G,S)=>G.origin.won?0:4],goal:G=>'Zagraj sezon w lepszym klubie niż '+G.origin.club,
  step:(G,S)=>{const c=G.clubs.find(x=>x.name===G.origin.club);return [Number(!!S&&!!c&&S.st.m>=15&&G.clubs[S.club].s0>c.s0),1];},prize:'Kto tu jest za mały',won:'Dawny trener ogląda Cię w telewizji. Syn pyta go, czy zna tego piłkarza.',events:['orgShirt','orgCoach']},
 pozny:{name:'Późny debiut',text:'Do dwudziestki pracowałeś w magazynie i kopałeś piłkę po zmianie. Dopiero teraz ktoś Cię zauważył.',skills:{sho:4,pas:4,dri:3,def:4,spd:3,phy:8,sta:7},age:20,level:{ATT:58,MID:57,DEF:57,GK:58},fresh:3,
  perk:['Świeże nogi','+6 punktów rozwoju za sezon do 26. roku życia. Wiek spowalnia Twój rozwój 3 lata później niż u innych',(G,S)=>G.p.age<=26?6:0],goal:()=>'Zagraj w reprezentacji Polski',
  step:G=>[Math.min(1,G.p.caps),1],prize:'Z magazynu do kadry',won:'Cała zmiana ogląda hymn na telefonie opartym o paletę.',events:['orgShift','orgOld']},
 kontuzja:{name:'Drugie życie',text:'Po zderzeniu na treningu lekarz dawał Ci jedną szansę na dziesięć. Rok później znów wiążesz buty.',skills:{sta:4,def:3,phy:3,spd:-6},level:{ATT:49,MID:49,DEF:48,GK:49},injury:.4,
  perk:['Nie do zdarcia','Kontuzje zdarzają się o 60% rzadziej. +4 punkty rozwoju za sezon bez kontuzji',(G,S)=>S.inj?0:4],goal:()=>'Rozegraj 400 meczów',
  step:G=>[G.p.cs.m,400],prize:'Czterysta razy na przekór',won:'Lekarz wiesza w gabinecie Twoją koszulkę. Obok stare zdjęcie rentgenowskie.',events:['orgRehab','orgScar']},
 brat:{name:'Brat rywalem',text:G=>'Od dziecka gracie przeciwko sobie. '+G.rival.name+' też podpisał dziś pierwszy kontrakt, tylko w innym klubie.',skills:{pas:3,def:2,sho:-2},level:{ATT:49,MID:49,DEF:48,GK:49},
  perk:['Braterska wojna','Po każdym sezonie lepszym od brata: +5 punktów rozwoju w następnym',(G,S)=>G.rival?.last?.y===S.year-1&&G.rival.last.beat?5:0],goal:()=>'Miej lepszy sezon od brata 10 razy',
  step:G=>[G.rival?.w||0,10],prize:'Król rodzinnego stołu',won:'Na święta brat oddaje Ci miejsce u szczytu stołu. I ostatniego pieroga.',events:['orgDinner','orgSwap']},
 podworko:{name:'Król podwórka',text:'Żadnych szkółek. Uczyłeś się między trzepakiem a garażami, gdzie piłka wraca z każdej strony.',skills:{dri:12,sho:4,sta:-5,def:-3},level:{ATT:50,MID:50,DEF:49,GK:50},
  perk:['Magia z podwórka','+1 punkt rozwoju za każdy mecz na ocenę 8,5 lub wyższą, do 6 w sezonie',(G,S)=>Math.min(6,S.m.filter(m=>m.min&&m.r>=8.5).length)],goal:()=>'Zagraj 25 meczów na ocenę 8,5 lub wyższą',
  step:G=>[G.origin.n||0,25],prize:'Z trzepaka na salony',won:'Pod blokiem dzieciaki kłócą się, kto dziś będzie Tobą.',events:['orgWall','orgCourt']},
 milioner:{name:'Dziecko milionera',text:'Tata ma trzy fabryki i jeden warunek: „Pokaż mi, że to nie jest zabawa”. Na treningi w Klasie B wozi Cię kierowca.',skills:{},money:3000000,level:{ATT:50,MID:50,DEF:49,GK:50},bloom:.8,
  goal:()=>'Miej na koncie 80 mln €',step:G=>[Math.max(0,G.p.money),80000000],unit:'money',prize:'Bogatszy niż tata',won:'Tata pyta, czy nie szukasz wspólnika. Pierwszy raz nie żartuje.',events:['orgDriver','orgOffice']},
 internet:{name:'Gwiazda internetu',text:'Twoje triki obejrzało czterdzieści milionów ludzi. Żaden z nich nie widział Cię jeszcze w prawdziwym meczu.',skills:{dri:9,key:3,sta:-4,phy:-3},fans:500000,money:1000000,level:{ATT:49,MID:49,DEF:48,GK:49},
  perk:['Siła zasięgów','+1 punkt rozwoju w sezonie za każde 250 tys. kibiców, do 5',(G,S)=>Math.min(5,Math.floor((G.p.fans||0)/250000))],
  goal:()=>'Zbierz 2 miliony kibiców',step:G=>[G.p.fans||0,2000000],prize:'Dwa miliony na trybunach',won:'Pod najnowszym filmem ktoś pisze: „On naprawdę umie grać”. To najlepszy komentarz od lat.',events:['orgTrick','orgOffline']},
 zagranica:{name:'Dziecko emigrantów',text:'Rodzice wyjechali do pracy, gdy miałeś trzy lata. Mówisz w dwóch językach, a dziś dzwonią trzy zagraniczne kluby naraz.',skills:{},fans:8000,money:100000,level:{ATT:62,MID:61,DEF:60,GK:61},bloom:.45,abroad:true,
  goal:()=>'Rozegraj 100 meczów dla Polski',step:G=>[G.p.caps,100],prize:'Stąd jestem',won:'Babcia z Polski ma już wszystkie sto koszulek. W szafie nie mieści się nic innego.',events:['orgAnthem','orgPierogi']},
 sprinter:{name:'Sprinter w korkach',text:'Miałeś biegać na olimpiadzie. Zamieniłeś kolce na korki i na razie nikt nie potrafi Cię dogonić. Piłka czasem też nie.',skills:{spd:18,sta:7,dri:-3,pas:-3},fans:12000,level:{ATT:50,MID:50,DEF:49,GK:50},
  perk:['Końskie zdrowie','+4 punkty rozwoju za sezon, w którym zagrasz co najmniej 30 meczów',(G,S)=>S.st.m>=30?4:0],
  goal:()=>'Wygraj europejski puchar',step:G=>[Number(G.cab.some(c=>/^Liga (Mistrzów|Europy|Konferencji)$/.test(c.t))),1],prize:'Złoto bez bieżni',won:'Dawny trener biegów przyznaje, że to też jest medal. Nawet cięższy.',events:['orgSpikes','orgRace']},
 pad:{name:'Mistrz pada',text:'W piłkę na konsoli wygrałeś już wszystko. Teraz sprawdzisz, czy na prawdziwej trawie też działa przycisk sprintu.',skills:{pas:7,key:5,sta:-4,phy:-3},fans:80000,money:500000,level:{ATT:49,MID:49,DEF:48,GK:49},
  perk:['Łowca osiągnięć','+2 punkty rozwoju za każde trofeum i każdą nagrodę w sezonie, do 6',(G,S,sum)=>Math.min(6,2*(sum.tro.length+sum.aw.length))],
  goal:()=>'Osiągnij 92 OVR, jak Twoja postać w grze',step:G=>[Math.max(G.p.peak,G.p.ovr),92],prize:'Postać z gry',won:'W nowej części gry nie musisz już tworzyć siebie. Jesteś w niej od początku.',events:['orgPad','orgRating']},
 miasto:{name:'Nadzieja miasta',text:G=>'Piekarnia nazwała bułkę Twoim nazwiskiem, a burmistrz zwolnił Cię z lekcji. Całe miasto wierzy, że to Ty wyciągniesz '+G.clubs[G.firstClub].name+' z dna.',skills:{},fans:25000,money:50000,level:{ATT:54,MID:54,DEF:53,GK:54},bloom:.65,
  goal:G=>'Rozegraj 100 meczów dla klubu '+G.clubs[G.firstClub].name,step:G=>[G.hist.filter(h=>h.club===G.clubs[G.firstClub].name).reduce((n,h)=>n+h.m,0),100],prize:'Swój chłopak',won:'Na rynku stoi ławka z Twoim numerem. Starsi panowie kłócą się, kto dziś na niej siedzi.',events:['orgBun','orgMural']},
 lod:{name:'Z lodowiska na murawę',text:'Na lodzie grałeś w pierwszej piątce. Gdy zepsuł się agregat, trener przeniósł zajęcia na boisko obok. Lodowisko otwarto w maju. Ty zostałeś.',skills:{phy:7,sta:6,pas:-3},level:{ATT:51,MID:50,DEF:53,GK:52},
  perk:['Do ostatniej syreny','+1 punkt za każde 6 pełnych spotkań, do 5 na sezon',(G,S)=>Math.min(5,Math.floor(S.m.filter(m=>m.min>=90).length/6))],
  goal:()=>'Rozegraj 250 pełnych meczów',step:G=>[G.origin.n||0,250],count:m=>m.min>=90,prize:'Dwie pary butów',won:'Kierownik szatni zawiesił nad Twoim miejscem stare łyżwy. Na jednej płozie wygrawerował liczbę 250.',events:['orgIce','orgIceLast']},
 zmiana:{name:'Numer 12',text:'Na pierwszym turnieju dostałeś koszulkę z dwunastką. Trener obiecał, że wejdziesz za pierwszego, kto poprosi o zmianę. Nikt nie poprosił.',skills:{spd:6,key:5,sta:-3},level:{ATT:51,MID:51,DEF:50,GK:51},
  perk:['Pewne miejsce','+4 punkty za sezon z co najmniej 25 występami',(G,S)=>S.st.m>=25?4:0],
  goal:()=>'Zagraj co najmniej 25 razy w każdym z 8 sezonów',step:G=>[G.hist.filter(h=>h.m>=25).length,8],prize:'Pierwszy na liście',won:'Wracasz na turniej jako gość. Nowy regulamin gwarantuje każdemu dziecku przynajmniej pół meczu.',events:['orgSub','orgSubLast']},
 latarnia:{name:'Światło latarni',text:'Pierwsze boisko miałeś na plaży. Linie znikały z przypływem, wiatr zabierał piłkę, a latarnik gasił światło po ostatniej akcji.',skills:{sta:7,dri:6,spd:-4},level:{ATT:50,MID:50,DEF:50,GK:50},
  perk:['Pod wiatr','+1 punkt za każdy wygrany jedną bramką mecz z Twoim udziałem, do 5 na sezon',(G,S)=>Math.min(5,S.m.filter(m=>m.min&&m.gf-m.ga===1).length)],
  goal:()=>'Wygraj 80 spotkań różnicą jednej bramki',step:G=>[G.origin.n||0,80],count:m=>m.min&&m.gf-m.ga===1,prize:'Ostatnie światło',won:'Latarnik mruga do Ciebie z daleka. Z plaży odpowiada mu osiemdziesiąt latarek.',events:['orgSand','orgSandLast']},
 hala:{name:'Z hali na trawę',text:'Na hali miałeś dwie sekundy, żeby pozbyć się piłki. Na pierwszym treningu na trawie zagrywasz do bandy. Piłka leci na parking.',skills:{dri:8,pas:6,phy:-4},level:{ATT:51,MID:52,DEF:50,GK:51},
  perk:['Gra na małej przestrzeni','+1 punkt za każde 3 mecze z oceną co najmniej 8,0, do 5 na sezon',(G,S)=>Math.min(5,Math.floor(S.m.filter(m=>m.min&&m.r>=8).length/3))],
  goal:()=>'Zagraj 60 meczów z oceną co najmniej 8,0',step:G=>[G.origin.n||0,60],count:m=>m.min&&m.r>=8,prize:'Piątka na jedenastu',won:'Twoja dawna piątka z hali czeka przy wyjściu. Przywieźli bandę z autografami.',events:['orgHallKey','orgHallFinal']},
 bus:{name:'Ostatni autobus',text:'Na trening jedziesz dwoma autobusami. Z powrotem jest tylko jeden, więc ostatnie ćwiczenie zawsze robisz już z plecakiem.',skills:{sta:9,spd:5,phy:-3},level:{ATT:48,MID:49,DEF:49,GK:48},
  perk:['W drodze','+1 punkt za każde 4 wygrane ligowe na wyjeździe z Twoim udziałem, do 5 na sezon',(G,S)=>Math.min(5,Math.floor(S.m.filter(m=>m.min&&m.comp==='L'&&!m.home&&m.gf>m.ga).length/4))],
  goal:()=>'Zagraj w 100 wygranych ligowych na wyjeździe',step:G=>[G.origin.n||0,100],count:m=>m.min&&m.comp==='L'&&!m.home&&m.gf>m.ga,prize:'Bilet miesięczny',won:'Kierowca ostatniej linii nadał przez radio wynik. Cały autobus bił brawo.',events:['orgBusStop','orgBusRide']},
 notes:{name:'Notes po dziadku',text:'Dziadek przez trzydzieści lat zapisywał w zeszycie każdą akcję miejscowego klubu. Na ostatniej stronie widnieje Twoje nazwisko i pusta rubryka na ocenę.',skills:{pas:6,def:5,spd:-3},level:{ATT:49,MID:51,DEF:51,GK:50},
  perk:['Czytanie gry','+4 punkty za sezon ze średnią co najmniej 7,0 w minimum 15 meczach',(G,S,sum)=>S.st.m>=15&&sum.avg>=7?4:0],
  goal:()=>'Zakończ 6 sezonów ze średnią co najmniej 7,0 w minimum 15 meczach',step:G=>[G.hist.filter(h=>h.m>=15&&h.rt>=7).length,6],prize:'Szóstka w notesie',won:'Babcia wypełnia ostatnią rubrykę. „Dziadek nigdy nie dawał dziesiątek. Ja mogę”.',events:['orgNotebook','orgNotebookLast']},
 trybuna:{name:'Spod zegara',text:'Przez lata podawałeś piłki pod sektorem gości. Dziś kierownik wręcza Ci znacznik. Tym razem masz się rozgrzewać.',skills:{spd:4,key:5,sta:-3},fans:1200,level:{ATT:50,MID:50,DEF:49,GK:51},
  perk:['Dwunasty zawodnik','+3 punkty za sezon z co najmniej 8 zwycięstwami ligowymi u siebie z Twoim udziałem',(G,S)=>S.m.filter(m=>m.min&&m.comp==='L'&&m.home&&m.gf>m.ga).length>=8?3:0],
  goal:()=>'Zdobywaj mistrzostwo ligi w 5 różnych sezonach',step:G=>[G.hist.filter(h=>h.pos===1&&h.m>0).length,5],prize:'Sektor pod zegarem',won:'Zamiast unieść puchar samemu, podajesz go najpierw dzieciakom za bramką.',events:['orgBallBoy','orgSector']},
 walizka:{name:'Wiecznie na walizkach',text:'Cztery szkoły w pięć lat. W każdym mieście najpierw szukałeś boiska, a dopiero później drogi do domu.',skills:{pas:5,sta:6,sho:-3},level:{ATT:49,MID:50,DEF:50,GK:49},
  perk:['Nowa szatnia','+5 punktów w pierwszym sezonie w nowym klubie, jeśli rozegrasz co najmniej 12 meczów',(G,S,sum)=>S.st.m>=12&&!G.hist.some(x=>x.club===sum.club)?5:0],
  goal:()=>'Rozegraj po 20 meczów w 5 różnych klubach',step:G=>{const totals=new Map();for(const h of G.hist)totals.set(h.club,(totals.get(h.club)||0)+h.m);return [[...totals.values()].filter(n=>n>=20).length,5];},prize:'Pięć adresów',won:'Dostajesz pięć pocztówek. Każda zaczyna się tak samo. „Kiedy wracasz do domu?”',events:['orgTicket','orgReunion']},
 radio:{name:'Głos z radia',text:'Mama komentuje mecze w lokalnym radiu. Twój debiut miał być niespodzianką. Zdradził ją wybuch radości przy czytaniu składu.',skills:{key:4,pas:3,phy:-2},fans:6500,level:{ATT:50,MID:50,DEF:50,GK:50},
  perk:['Na antenie','+1 punkt za każdy występ w reprezentacji Polski, do 5 na sezon',(G,S)=>Math.min(5,S.m.filter(m=>m.min&&m.comp==='N').length)],
  goal:()=>'Zagraj 30 razy w reprezentacji Polski',step:G=>[G.p.caps,30],prize:'Słyszy nas cała Polska',won:'Przed hymnem mama oddaje mikrofon koledze. Po raz pierwszy w karierze zabrakło jej słów.',events:['orgMic','orgAir']},
 talent:{name:'Wielki talent',text:'Masz szesnaście lat i grasz jak dorosły. Pod blokiem stoją skauci trzech najlepszych klubów świata i żaden nie chce odjechać pierwszy.',skills:{},fans:20000,level:{ATT:68,MID:67,DEF:66,GK:67},bloom:.3,
  goal:()=>'Wygraj Złotą Piłkę przed 23. urodzinami',step:G=>[Number(G.cab.some(c=>c.t==='ZŁOTA PIŁKA'&&G.p.age-(G.year-c.y)<=22)),1],late:G=>G.p.age>22,
  prize:'Złoty nastolatek',won:'Dziennikarze szukają, kto dokonał tego w młodszym wieku. Lista jest bardzo krótka.',events:['orgHype','orgSchool']}
};
// Whoever starts far ahead of others of the same age grows slower later: `bloom` is the share of points left from 23. The great talent has 30%.
// `perk` is a power for the whole career: name, description, points for the season.
// Careers begun before a story had a head start (`from`) are not slowed down.
const earlyBloom=G=>!!originOf(G)?.bloom&&!!G.origin.from&&G.p.age>=23;
const originInjury=G=>(originOf(G)?.injury||1)*(G.origin?.gift==='iron'?.7:1)*(homeLevel(G)?.5:1);
const TALENT_PAY=.15;
// The three strongest clubs in the world want the talent before the first match.
// Three foreign clubs of a good level want the child of emigrants.
const talentBids=G=>(G.origin?.bids||[]).map(cid=>{const o={cid,k:originOf(G).abroad?1:TALENT_PAY,yrs:3};o.sal=offerSalary(G,o);return o;});
function signTalent(G,i){
 const o=talentBids(G)[i];if(!o||G.hist.length||G.phase!=='hub')return false;
 G.cid=o.cid;G.cy=o.yrs;G.pay={cid:o.cid,k:o.k};G.origin.promise={cid:o.cid,to:18};delete G.origin.bids;return true;
}
const originOf=G=>ORIGINS[G.origin?.id]||null;
const originText=(G,k='text')=>{const v=originOf(G)?.[k];return typeof v==='function'?v(G):v;};
// The words follow the position: a goalkeeper has reflexes, not shooting.
function originSkills(G){
 const o=originOf(G),out={};for(const [k,v] of Object.entries(o.skills)){const id=k==='key'?POS[G.p.pos].key[0]:k;out[id]=(out[id]||0)+v;}
 return skillsFor(G.p.pos).filter(([k])=>out[k]).map(([k,n])=>[k,n,out[k]]);
}
// A single ticket in the room draw pairs two people. The world stores both sides
// before any client enters the first season, including when a friend reconnects.
const CLASSIC_PAIR=['clasicoBarca','clasicoReal'];
for(const [i,id] of CLASSIC_PAIR.entries()){
 const club=i?'Real Madrid':'FC Barcelona',other=i?'FC Barcelona':'Real Madrid';
 ORIGINS[id]={
  name:'Messi kontra Ronaldo',pairClub:club,
  text:G=>'Podpisujesz kontrakt z '+club+'. Po drugiej stronie stoi '+(G.origin.peer||'Twój znajomy')+' ('+other+'). Dwa debiuty w jednym sezonie. Kto pierwszy wygra trzy El Clásico?',
  skills:{key:6,sta:3},level:{ATT:69,MID:69,DEF:68,GK:69},bloom:.35,fans:35000,
  goal:()=>'Wygraj 3 mecze El Clásico z Twoim udziałem',
  count:m=>m.min>0&&derbyName(m)==='El Clásico'&&(m.gf>m.ga||m.pen==='k+'),
  step:G=>[G.origin.n||0,3],prize:'Król El Clásico',won:'Kolekcja jest pełna. Trzy piłki z trzech zwycięskich klasyków, każda podpisana przez całą szatnię.',
  events:['orgTunnel','orgClassic']
 };
}
const SOLO_STORIES=Object.keys(ORIGINS).filter(id=>!ORIGINS[id].pairClub);
const ROOM_STORIES=SOLO_STORIES.filter(id=>id!=='brat');
function dealStories(uids,rng=Math.random){
 const players=[...new Set(uids)],deck=[...ROOM_STORIES];
 if(players.length>1)deck.push('clasico');
 for(let i=deck.length-1;i>0;i--){
  const j=Math.floor(rng()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];
 }
 const trigger=deck.indexOf('clasico');
 if(trigger>=0)deck.splice(trigger,1);
 const result=Object.fromEntries(players.map((uid,i)=>[uid,deck[i%deck.length]]));
 if(trigger>=0&&trigger<players.length){
  const rival=(trigger+1+Math.floor(rng()*(players.length-1)))%players.length;
  const side=rng()<.5?0:1;
  result[players[trigger]]=CLASSIC_PAIR[side];
  result[players[rival]]=CLASSIC_PAIR[1-side];
 }
 return result;
}
// Somebody who joins later draws from what is left, always the same story, however often they come back.
function roomStory(stories,code,uid){
 if(!stories||typeof stories!=='object')return null;
 if(Object.hasOwn(stories,uid)&&(ROOM_STORIES.includes(stories[uid])||CLASSIC_PAIR.includes(stories[uid])&&CLASSIC_PAIR.every(id=>Object.values(stories).includes(id))))return stories[uid];
 const left=ROOM_STORIES.filter(id=>!Object.values(stories).includes(id)),list=left.length?left:ROOM_STORIES;
 return list[Math.floor(seeded(['historia',code,uid].join('|'))()*list.length)];
}
function startOrigin(G,id=pick(SOLO_STORIES)){
 if(G.hist.length||G.origin||!Object.hasOwn(ORIGINS,id))return false;
 const o=ORIGINS[id],p=G.p;G.origin={id,seen:[]};
 for(const [k,,v] of originSkills(G))p.sk[k]=clamp(p.sk[k]+v,20,99);
 p.ovr=ovrOf(p.sk,p.pos);p.peak=p.ovr;p.fans=(p.fans||0)+(o.fans||0);p.money+=o.money||0;if(o.age)p.age=o.age;if(o.max)G.origin.max=o.max[p.pos];
 if(o.level){
  G.origin.from=p.ovr;while(p.ovr<o.level[p.pos])autoAlloc(p,2);p.peak=p.ovr;
  if(id==='talent')G.origin.bids=G.clubs.filter(c=>c.lg!=='u17'&&c.lg!=='sa').sort((a,b)=>b.s0-a.s0).slice(0,3).map(c=>c.id);
  if(o.abroad)G.origin.bids=['ere','por'].flatMap(lg=>G.clubs.filter(c=>c.lg===lg).sort((a,b)=>a.s0-b.s0).slice(0,5)).map(c=>[Math.random(),c]).sort((a,b)=>a[0]-b[0]).slice(0,3).sort((a,b)=>b[1].s0-a[1].s0).map(([,c])=>c.id);
 }
 if(o.pairClub){
  const c=G.clubs.find(c=>c.name===o.pairClub);
  G.firstClub=G.cid=c.id;G.cy=3;G.pay={cid:c.id,k:TALENT_PAY};
  G.origin.promise={cid:c.id,to:18};
  const peer=(G.drawPlayers||[]).find(p=>p.pairClub&&p.pairClub!==o.pairClub);
  if(peer){G.origin.peer=peer.name;G.origin.peerId=peer.uid;}
 }
 if(id==='odrzut')G.origin.club=pick(ACAD.filter(n=>{const c=G.clubs.find(x=>x.name===n);return c&&c.id!==G.cid;}));
 if(id==='brat'){const r=rivalInit(G),words=p.name.trim().split(/\s+/);r.name=pick(NM.PL.f.filter(n=>n!==words[0]))+(words.length>1?' '+words.at(-1):'');r.brother=true;}
 return true;
}
const originStep=(G,S)=>{const [n,max]=originOf(G).step(G,S);return [Math.max(0,Math.min(n,max)),max];};
// Two events in a career: one in the first seasons, one when the player has made a name.
function originEvent(G){
 const o=originOf(G),seen=G.origin?.seen;if(!o)return null;
 if(o.buy&&!G.origin.won&&G.p.money>=HOUSE_PRICE*1.15)return 'orgHouse';
 return !seen.length&&G.hist.length>=2?o.events[0]:seen.length===1&&G.hist.length>=8?o.events[1]:null;
}
function winOrigin(G,y){
 const o=originOf(G);if(!o||G.origin.won)return null;
 G.origin.won=y;const fans=fanChange(G.p,Math.max(5000,(G.p.fans||0)*.12));if(G.pend)G.pend.pts+=5;
 G.cab.push({y,t:'Moja historia · '+o.prize,i:'📖'});return {id:G.origin.id,prize:o.prize,text:o.won,fans};
}
// The reward for a finished story: one power for the rest of the career.
const giftOpen=G=>G.phase==='hub'&&!!G.origin?.won&&!G.origin.gift&&!!originOf(G);
const giftSkills=G=>skillsFor(G.p.pos).filter(([k])=>G.p.sk[k]<99).sort((a,b)=>POS[G.p.pos].w[b[0]]-POS[G.p.pos].w[a[0]]).slice(0,2);
function originGifts(G){
 const two=giftSkills(G);
 return [...(two.length?[['skills','💪','Wielki krok',two.map(([,n])=>n+' +3').join(', ')+'. Od razu i na stałe.']]:[]),['young','⏳','Wieczna młodość','Starzejesz się 2 lata wolniej niż inni.'],['iron','🛡️','Zdrowie ze stali','O 30% mniej kontuzji do końca kariery.']];
}
function takeGift(G,id){
 if(!giftOpen(G)||!originGifts(G).some(x=>x[0]===id))return false;
 const p=G.p;
 if(id==='skills'){for(const [k] of giftSkills(G))p.sk[k]=Math.min(99,p.sk[k]+3);p.ovr=ovrNow(p);p.peak=Math.max(p.peak,p.ovr);}
 if(id==='young')p.slow=2;
 G.origin.gift=id;return true;
}
function settleOrigin(G,S,sum){
 const o=originOf(G);if(!o)return;
 if(o.count)G.origin.n=(G.origin.n||0)+S.m.filter(o.count).length;
 if(G.origin.id==='podworko')G.origin.n=(G.origin.n||0)+S.m.filter(m=>m.min&&m.r>=8.5).length;
 if(G.origin.won||o.buy)return;
 const [n,max]=originStep(G,S);if(n>=max)sum.origin=winOrigin(G,S.year);
}
const org=(G,text)=>{G.origin?.seen.push(1);return text;};
const orgFans=(G,k,min)=>fanChange(G.p,Math.sign(k)*Math.max(min,(G.p.fans||0)*Math.abs(k))).toLocaleString('pl-PL');
for(const [id,t,x,...o] of [
 ['orgHouse','🏠 Dom nad jeziorem','Rodzice trzeci raz chodzą obejrzeć ten sam dom. Mówią, że „tylko tak, z ciekawości”. Cena: 4 mln €.',['Kupuję i daję im klucze',G=>{G.p.money-=HOUSE_PRICE;G.eventWon=winOrigin(G,G.S?.year??G.year);return 'Klucze leżą na stole. Mama najpierw myśli, że to żart. Osiągasz cel swojej historii: +5 punktów i nowi fani.';}],['Jeszcze poczekam',G=>'Dom stoi dalej. Rodzice też nie tracą nadziei.']],
 ['orgShoes','👟 Za duże buty','Sponsor widzi, że grasz w butach wypchanych gazetą. Daje Ci dwie nowe pary.',['Jedną oddaję kuzynowi',G=>{const n=orgFans(G,.05,300);return org(G,'Kuzyn śpi w nowych butach. Historia rusza kibiców: +'+n+'.');}],['Biorę obie i trenuję',G=>{G.pend.pts+=3;return org(G,'Pierwszy raz nic nie obciera: +3 punkty.');}]],
 ['orgLetter','✉️ List ze starej szkoły','Woźny, który wpuszczał Cię na salę po godzinach, pyta, czy pomożesz kupić piłki.',['Kupuję piłki całej szkole (−20 tys. €)',G=>{G.p.money=Math.max(0,G.p.money-20000);const n=orgFans(G,.08,2000);return org(G,'Sala nosi dziś ślady po stu piłkach. Fani: +'+n+'.');}],['Prowadzę im trening',G=>{G.pend.pts+=4;return org(G,'Wracasz do pustej sali i do podstaw: +4 punkty.');}]],
 ['orgCompare','📰 „Tata by to strzelił”','Gazeta zestawia Twój sezon z najlepszym sezonem taty. Zgadnij, kto wypadł lepiej.',['Wieszam artykuł nad łóżkiem',G=>{G.pend.pts+=4;return org(G,'Czytasz go przed każdym treningiem: +4 punkty.');}],['Odpowiadam żartem',G=>{const n=orgFans(G,.06,400);return org(G,'„Tata strzelał, bo wtedy nie było bramkarzy”. Internet się śmieje: +'+n+' fanów.');}]],
 ['orgTape','📼 Kaseta z piwnicy','Tata przynosi kasetę ze swoim najlepszym meczem. Chce obejrzeć ją z Tobą, z notesem w ręku.',['Oglądamy i notujemy',G=>{G.nextHot=1.07;return org(G,'Jego stary trik działa do dziś. Lepsza forma na start sezonu.');}],['Wrzucam fragment do sieci',G=>{const n=orgFans(G,.07,2500);return org(G,'Dwa pokolenia, ten sam ruch. Fani: +'+n+'.');}]],
 ['orgShirt','👕 Koszulka z akademii','W szafie leży koszulka klubu, który Cię odrzucił. Ktoś z rodziny chce ją wyrzucić.',['Wisi nad biurkiem',G=>{G.pend.pts+=4;return org(G,'Codziennie patrzysz na nią przed treningiem: +4 punkty.');}],['Licytuję ją dla dzieci',G=>{const n=orgFans(G,.05,400);return org(G,'Kupił ją kibic, który też kiedyś nie przeszedł testów. Fani: +'+n+'.');}]],
 ['orgCoach','📞 „Pomyliłem się”','Dzwoni trener, który skreślił Cię w akademii. Prosi, żebyś porozmawiał z jego juniorami.',['Jadę. Opowiem im o tym telefonie',G=>{const n=orgFans(G,.08,2500);return org(G,'W szatni cisza jak na finale. Fani: +'+n+'.');}],['Odpowiem na boisku',G=>{G.nextHot=1.08;return org(G,'Wchodzisz w sezon z dodatkowym ogniem: lepsza forma na start.');}]],
 ['orgShift','📦 Ostatnia zmiana','Kierownik magazynu trzyma dla Ciebie etat. „Jakby z tą piłką nie wyszło”.',['Oddaję kask i identyfikator',G=>{G.pend.pts+=4;return org(G,'Nie ma już planu B: +4 punkty.');}],['Zapraszam całą zmianę na mecz',G=>{const n=orgFans(G,.06,500);return org(G,'Trzydzieści osób w odblaskowych kamizelkach. Fani: +'+n+'.');}]],
 ['orgOld','⏳ Młody z metryką','Eksperci mówią, że zacząłeś za późno, więc wkrótce się skończysz.',['Pokazuję im wyniki badań',G=>{G.pend.pts+=4;return org(G,'Zero przebytych urazów i organizm nastolatka: +4 punkty.');}],['Wchodzę do studia jako gość',G=>{const n=orgFans(G,.07,2500);return org(G,'„W magazynie też mówili, że nie zdążę”. Fani: +'+n+'.');}]],
 ['orgRehab','🦿 Sala rehabilitacji','Fizjoterapeutka prosi o pomoc. Ma pacjenta, który stracił wiarę, że wróci na boisko.',['Ćwiczymy razem',G=>{G.pend.pts+=3;visitKid(G);return org(G,'On robi pierwszy przysiad, Ty przypominasz sobie swój: +3 punkty.');}],['Nagrywam mu wiadomość',G=>{const n=orgFans(G,.05,400);return org(G,'Nagranie obiegło wszystkie oddziały. Fani: +'+n+'.');}]],
 ['orgScar','🩹 Blizna na okładce','Magazyn chce zrobić okładkę z Twoją blizną i jednym słowem: „Wrócił”.',['Zgadzam się',G=>{const n=orgFans(G,.08,2500);return org(G,'Okładka wisi w szpitalach w całym kraju. Fani: +'+n+'.');}],['Wolę trening niż sesję',G=>{G.nextHot=1.07;return org(G,'Kolano trzyma, głowa też. Lepsza forma na start.');}]],
 ['orgDinner','🥟 Niedzielny obiad','Brat przychodzi na obiad w koszulce swojego klubu. Mama mówi, że nie chce słyszeć o piłce.',['Wychodzimy na podwórko',G=>{G.pend.pts+=4;return org(G,'Jeden na jednego do zmroku, zupa zdążyła wystygnąć: +4 punkty.');}],['Wrzucam zdjęcie z podpisem „goście”',G=>{const n=orgFans(G,.06,400);return org(G,'Komentarze kibiców obu klubów są lepsze niż mecz. Fani: +'+n+'.');}]],
 ['orgSwap','👬 Zamiana koszulek','Fundacja proponuje mecz, w którym Ty i brat gracie po dwóch stronach. Zapowiada się pełny stadion.',['Gramy na poważnie',G=>{G.nextHot=1.07;return org(G,'Nikt nie odpuścił nawet w rozgrzewce. Lepsza forma na start.');}],['Zakładam jego koszulkę',G=>{const n=orgFans(G,.08,2500);return org(G,'Zdjęcie roku. Fani: +'+n+'.');}]],
 ['orgHype','📺 „Następca wszystkich”','Telewizja porównuje Cię już z trzema legendami naraz. Masz osiemnaście lat i nieodrobioną matematykę.',['Wyłączam telewizor i trenuję',G=>{G.pend.pts+=4;return org(G,'W ciszy lepiej słychać piłkę: +4 punkty.');}],['Idę do studia i żartuję',G=>{const n=orgFans(G,.07,2500);return org(G,'„Legendy miały gorsze oceny z matmy”. Fani: +'+n+'.');}]],
 ['orgSchool','🏫 Szkoła Twojego imienia','Dawna podstawówka chce nazwać salę gimnastyczną Twoim nazwiskiem. Dzieci pytają, czy przyjedziesz.',['Przyjeżdżam na otwarcie',G=>{const n=orgFans(G,.08,2500);return org(G,'Grasz mecz z całą czwartą klasą i przegrywasz. Fani: +'+n+'.');}],['Funduję nowe boisko (−50 tys. €)',G=>{G.p.money=Math.max(0,G.p.money-50000);G.pend.pts+=5;return org(G,'Po otwarciu zostajesz jeszcze godzinę i kopiesz jak dawniej: +5 punktów.');}]],
 ['orgDriver','🚘 Kierowca czeka','Koledzy z drużyny wracają autobusem, a pod bramą stoi limuzyna taty. W szatni robi się cicho.',['Wracam autobusem z drużyną',G=>{G.pend.pts+=4;return org(G,'Po trzech przystankach już śpiewacie razem: +4 punkty.');}],['Zabieram całą drużynę limuzyną',G=>{const n=orgFans(G,.08,1500);return org(G,'Jedenaście osób w pięcioosobowym aucie. Zdjęcie obiega miasto. Fani: +'+n+'.');}]],
 ['orgOffice','🏭 Gabinet po tacie','Tata chce przejść na emeryturę. Na drzwiach gabinetu wisi już tabliczka z Twoim imieniem.',['Oddaję tabliczkę siostrze',G=>{G.nextHot=1.07;return org(G,'Ona od dawna wiedziała, że to jej fabryka. Ty masz wolną głowę: lepsza forma na start.');}],['Robię z fabryki sponsora ligi dziecięcej',G=>{const n=orgFans(G,.08,2500);return org(G,'Sto drużyn gra w koszulkach z Waszym nazwiskiem. Fani: +'+n+'.');}]],
 ['orgTrick','🎥 „Pokaż to w meczu”','Pod filmem z Twoim trikiem najwięcej serduszek ma komentarz: „Fajne, ale na treningu każdy umie”.',['Ćwiczę go z obrońcami',G=>{G.pend.pts+=4;return org(G,'Za trzydziestym razem działa nawet z łokciem w żebrach: +4 punkty.');}],['Robię z komentarza koszulkę',G=>{const n=orgFans(G,.06,5000);return org(G,'Autor komentarza kupuje pierwszą. Fani: +'+n+'.');}]],
 ['orgOffline','📵 Tydzień bez telefonu','Trener proponuje zakład: siedem dni bez internetu. Milion osób pyta, czy żyjesz.',['Wytrzymuję cały tydzień',G=>{G.nextHot=1.08;return org(G,'Śpisz po dziewięć godzin i biegasz jak nowy. Lepsza forma na start.');}],['Nadaję z zakładu relację',G=>{const n=orgFans(G,.08,4000);return org(G,'Przegrywasz zakład po czterech minutach. Fani: +'+n+'.');}]],
 ['orgAnthem','🎤 Dwa hymny','Druga federacja kusi: u nich zagrasz od razu. Tata odkłada słuchawkę i czeka, co powiesz.',['„Gram dla Polski”',G=>{const n=orgFans(G,.1,3000);return org(G,'Tata wychodzi na balkon, żeby nikt nie widział. Fani: +'+n+'.');}],['Najpierw trening, potem rozmowy',G=>{G.pend.pts+=4;return org(G,'Telefon dzwoni, a Ty liczysz podania: +4 punkty.');}]],
 ['orgPierogi','🧳 Walizka od babci','Babcia przyjeżdża na mecz z walizką pierogów dla całej drużyny. Dietetyk blednie.',['Częstuję całą szatnię',G=>{G.nextHot=1.07;return org(G,'Kapitan prosi o przepis, bramkarz o adoptowanie. Lepsza forma na start.');}],['Sadzam babcię na ławce trenerskiej',G=>{const n=orgFans(G,.08,2500);return org(G,'Kamera pokazuje ją częściej niż trenera. Fani: +'+n+'.');}]],
 ['orgSpikes','👟 Kolce w szafie','Związek lekkiej atletyki pyta, czy wrócisz na jedne zawody. Rekord okręgu wciąż należy do Ciebie.',['Trenuję z piłką przy nodze',G=>{G.pend.pts+=4;return org(G,'Setka z piłką jest tylko o sekundę wolniejsza: +4 punkty.');}],['Biegnę pokazowo w stroju klubu',G=>{const n=orgFans(G,.07,1500);return org(G,'Wygrywasz w getrach i ochraniaczach. Fani: +'+n+'.');}]],
 ['orgRace','🏇 Wyścig z koniem','Telewizja chce sprawdzić, czy na trzydziestu metrach wygrasz z koniem.',['Przyjmuję wyzwanie',G=>{const n=orgFans(G,.08,2500);return org(G,'Koń wygrywa o nos. Swój. Fani: +'+n+'.');}],['Wolę sprint z rezerwowymi',G=>{G.nextHot=1.07;return org(G,'Po piątej serii zostajesz na torze sam. Lepsza forma na start.');}]],
 ['orgPad','🎮 Turniej w szatni','Drużyna wyciąga konsolę przed meczem wyjazdowym. Wszyscy chcą zagrać z mistrzem.',['Pokazuję im ustawienia taktyczne',G=>{G.pend.pts+=4;return org(G,'Wieczorem gracie w to samo na boisku: +4 punkty.');}],['Gram jedną ręką i transmituję',G=>{const n=orgFans(G,.06,3000);return org(G,'Wygrywasz siedem razy, przegrywasz z kucharzem. Fani: +'+n+'.');}]],
 ['orgRating','📊 Twoja karta w grze','Twórcy gry wysłali Twoją ocenę do sprawdzenia. Szybkość wygląda na literówkę.',['Wieszam wydruk w szatni',G=>{G.pend.pts+=4;return org(G,'Chcesz, żeby w przyszłym roku musieli go poprawić: +4 punkty.');}],['Nagrywam sprint jako dowód',G=>{const n=orgFans(G,.08,2500);return org(G,'Dodają punkt i przepraszają. Fani: +'+n+'.');}]],
 ['orgBun','🥐 Bułka z nazwiskiem','Piekarnia pyta, czy Twoja bułka ma być z makiem. Kolejka stoi do rynku.',['Rozdaję bułki w szkole',G=>{const n=orgFans(G,.07,1500);return org(G,'Na przerwie wszyscy mają mak w zębach. Fani: +'+n+'.');}],['Dziękuję i biegnę na trening',G=>{G.pend.pts+=4;return org(G,'Zapach świeżego chleba czuć aż na boisku: +4 punkty.');}]],
 ['orgMural','🖌️ Farba na ratuszu','Miasto chce Cię namalować na ścianie ratusza. Konserwator zabytków ma inne zdanie.',['Proponuję ścianę przy boisku',G=>{const n=orgFans(G,.08,2500);return org(G,'Dzieciaki malują tło same. Fani: +'+n+'.');}],['Przyjeżdżam potrenować ze starą drużyną',G=>{G.nextHot=1.07;return org(G,'Nadal stoisz w bramce, gdy przegrasz w marynarza. Lepsza forma na start.');}]],
 ['orgWall','🧱 Ściana za garażami','Spółdzielnia chce zamalować ścianę, na której uczyłeś się strzelać.',['Ostatni trening przy ścianie',G=>{G.pend.pts+=4;return org(G,'Pamiętasz każdą cegłę: +4 punkty.');}],['Zamawiam mural',G=>{const n=orgFans(G,.06,400);return org(G,'Teraz ściana ma bramkę i Twoją ksywkę. Fani: +'+n+'.');}]],
 ['orgCourt','⛹️ Turniej między blokami','Dzieciaki spod Twojego bloku robią turniej. Główna nagroda: podanie od Ciebie.',['Gram z każdym',G=>{const n=orgFans(G,.08,2500);return org(G,'Wracasz z obtartym łokciem i setką zdjęć. Fani: +'+n+'.');}],['Podpatruję ich triki',G=>{G.pend.pts+=4;return org(G,'Jedenastolatek zakłada Ci siatkę. Uczysz się tego ruchu: +4 punkty.');}]]
])EV[id]={w:0,own:true,cond:()=>false,t,x,o};
// Stories of the event. Each comes at most once in a career.
const nyeFans=(G,k,min)=>'+'+fanChange(G.p,Math.max(min,(G.p.fans||0)*k)).toLocaleString('pl-PL')+' fanów.',nyePts=(G,n)=>{G.pend.pts+=n;return '+'+n+(n<5?' punkty rozwoju.':' punktów rozwoju.');};
const nyeForm=G=>{G.nextHot=Math.max(G.nextHot||1,1.06);return 'Lepsza forma na start sezonu.';},nyeLuck=()=>rand()<.5;
// ===== ERA OBROŃCÓW I BRAMKARZY =====
const backLine=p=>p.pos==='DEF'||p.pos==='GK';
// One brick for every match without a conceded goal. The wall stands until somebody scores, also over the summer.
const WALL_STEPS=[[3,1],[4,2],[5,3],[6,4],[7,6],[8,8],[10,12]];
const wallPoints=n=>WALL_STEPS.reduce((best,[need,pts])=>n>=need?pts:best,0);
const brickMatch=m=>m.min>=60&&m.comp!=='F';
function wallRun(start,ms){
 let run=start||0,best=0;for(const m of ms){if(!brickMatch(m))continue;run=m.ga===0?run+1:0;best=Math.max(best,run);}
 return {run,best};
}
function settleWall(G,S,sum){
 if(!backLine(G.p))return;
 const old=G.wall||{run:0,top:0},{run,best}=wallRun(old.run,S.m),pts=wallPoints(best),top=Math.max(old.top||0,best);
 if(pts){
  sum.wall={n:best,pts,fans:fanChange(G.p,Math.max(best*40,(G.p.fans||0)*best*.006)),top:best>(old.top||0)};
  sum.pts.tot+=pts;sum.pts.lines.push(['Mur: '+best+' '+matchWord(best)+' bez straty gola',pts]);G.pend.pts+=pts;
 }
 G.wall={run,top};
}
const matchWord=n=>n===1?'mecz':n%10>1&&n%10<5&&(n%100<10||n%100>20)?'mecze':'meczów';
// Once or twice a season a close match comes down to one moment of the player.
const ERA_KINDS={DEF:['line','duel'],GK:['solo']};
// Only a match that can take one more goal without breaking the rest of the season.
// League points are counted after the season, so there the goal may cost them. A cup tie has to stay won,
// and a final won by one goal goes to penalties. The table of a room is common: there only the score changes.
function eraFits(G,m){
 const d=m.gf-m.ga;if(m.pen||m.lastMinute||m.shootout||!/^[LCEN]$/.test(m.comp))return false;
 if(G.wcode)return m.comp==='L'&&(d===2||d===-1)&&!G.S?.hum?.[m.opp]?.length;
 if(m.comp==='L')return Math.abs(d)<=1;
 return !m.label.includes(' — grupa ')&&(d===2||d===1&&/— Finał$/.test(m.label));
}
// The rivals score in the 89th minute because of the player's mistake.
function concede(G,m,min=89){
 const S=G.S,st=S.st,home=m.hn!=null?m.hn===m.me:m.home!==false,was=Math.sign(m.gf-m.ga),before=m.r;
 m.ga++;if(m.gh!=null){if(home)m.ga2++;else m.gh++;}
 (home?m.awayMinutes:m.homeMinutes)?.push(min);
 let loss=.4;if(m.cs){m.cs=false;st.cs--;loss+=.45;}
 const now=Math.sign(m.gf-m.ga);if(now<was)loss+=.3;
 m.r=Math.max(1,Math.round((m.r-loss)*10)/10);st.rs+=m.r-before;
 if(m.comp==='L'&&!G.wcode)leagueGoal(G,S,m);
 if(m.comp!=='L'&&now===0){m.pen=seeded([G.p.name,S.year,m.label,'karne po golu'].join('|'))()<.5?'k+':'k-';m.baseRating=m.r;}
 return {was,now,loss:Math.round((before-m.r)*10)/10};
}
// The table after that goal: points, goals and places.
function leagueGoal(G,S,m){
 const tab=G.tables[S.lg],rival=G.clubs.find(c=>c.lg===S.lg&&c.name===m.opp),mine=tab?.find(r=>r.id===S.club),other=tab?.find(r=>r.id===rival?.id);if(!mine||!other)return;
 const d=m.gf-m.ga;mine.ga++;other.gf++;
 if(d===0){mine.w--;mine.d++;mine.pts-=2;other.l--;other.d++;other.pts++;}
 else if(d===-1){mine.d--;mine.l++;mine.pts--;other.d--;other.w++;other.pts+=2;}
 tab.sort((a,b)=>b.pts-a.pts||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf);
 tab.forEach((r,i)=>G.clubs[r.id].newPos=i+1);S.table=tab;S.pos=tab.indexOf(mine)+1;
}
// Closing the page in the middle of the moment does not save the player from the goal.
function eraOwed(G){for(const m of G.S?.m||[])if(m.era?.open)settleEra(G,m,false);}
function markEra(G,S){
 if(!backLine(G.p))return;
 const r=seeded(['wielka chwila',G.wcode||'',G.p.name,S.year].join('|')),late=m=>[...(m.homeMinutes||[]),...(m.awayMinutes||[])].some(t=>t>=87);
 const list=S.m.filter(m=>m.min>=88&&eraFits({...G,S},m)&&!late(m)).map(m=>[(/— Finał$/.test(m.label)?6:m.derby?3:m.comp==='E'||m.comp==='N'?1.5:1)*(.3+r()),m]).sort((a,b)=>b[0]-a[0]);
 const count=r()<.55?2:1,taken=[];
 for(const [,m] of list){
  if(taken.length>=count)break;
  if(taken.some(x=>Math.abs(x.slot-m.slot)<4))continue;
  const kinds=ERA_KINDS[G.p.pos];m.era={k:kinds[Math.floor(r()*kinds.length)]};taken.push(m);
 }
}
// A success counts for the player, a mistake ends in the net.
function settleEra(G,m,ok,perfect=false){
 const e=m.era;if(!e||e.done&&!e.open)return;
 delete e.open;e.done=ok?perfect?2:1:-1;if(!ok){if(eraFits(G,m))e.goal=concede(G,m);return;}
 const st=G.S.st,before=m.r;m.r=Math.min(10,Math.round((m.r+(perfect?.9:.6))*10)/10);st.rs+=m.r-before;
 if(e.k==='solo'){m.saves=(m.saves||0)+1;st.saves=(st.saves||0)+1;}
 eraCount(G,e.k);e.fans=fanChange(G.p,Math.max(60,(G.p.fans||0)*(perfect?.02:.012)));
 G.S.hl?.push({line:'🧱 Piłka wybita z linii bramkowej',duel:'🛑 Zatrzymany napastnik w ostatniej minucie',solo:'🧤 Wygrany pojedynek sam na sam'}[e.k]+': '+m.label+', przeciw '+m.opp);
}
function eraCount(G,k){const e=G.era??={};e[k]=(e[k]||0)+1;(G.S.era??={})[k]=(G.S.era[k]||0)+1;}
// A goalkeeper decides the final from the other side: one save out of three kicks is enough.
const GUARD_KICKS=3;
const guardSide=(key,n)=>Math.floor(seeded(key+'|strzał|'+n)()*3);
function eraCard(G,S,st){
 if(!backLine(G.p))return null;
 const gk=G.p.pos==='GK',last=G.hist.at(-1)?.mk,list=[];
 if(gk&&(S.era?.pen||S.m.some(m=>m.min>0&&m.ga===0&&m.saves>=7)))list.push('spider');
 if(!gk&&S.m.some(m=>m.era?.k==='line'&&m.era.done===2))list.push('goalline');
 if(wallRun(G.wall?.run,S.m).best>=5)list.push('bricks');
 if(!gk&&G.captainClub===S.club&&S.pos<=3&&st.m>=20)list.push('rearguard');
 return list.find(k=>k!==last)||null;
}
// What the season is remembered for, when no trophy says it. Printed on an ordinary card.
function seasonMark(G,S,st){
 // Defenders and goalkeepers have four cards of their own. They come before the ordinary ones.
 const own=eraCard(G,S,st);if(own)return {mk:own};
 const back=['DEF','GK'].includes(G.p.pos),ms=S.m.filter(m=>m.min>0),derby=ms.filter(m=>m.derby),won=m=>m.gf>m.ga,list=[];
 if(ms.filter(m=>m.g>=3).length>=3)list.push('trick');
 if(derby.filter(won).length>=2&&derby.some(m=>back?m.ga===0:m.g+m.a>0))list.push('derbyking');
 if(back?ms.filter(m=>m.gf===1&&m.ga===0).length>=6:ms.reduce((n,m)=>n+(m.goalMinutes||[]).filter(t=>t>=85).length,0)>=2)list.push('late');
 if(G.captainClub===S.club&&S.pos<=3&&st.m>=20)list.push('skipper');
 // Not the same picture two seasons in a row.
 const last=G.hist.at(-1)?.mk,free=list.filter(k=>k!==last);
 return free.length?{mk:free[S.year%free.length]}:{};
}
const NYE_STORIES=[
 ['nyeRocket','🚀 Największa petarda w mieście','Prezes kupił fajerwerk większy od siebie i ustawił go tuż za Twoimi plecami. „Tylko się nie ruszaj”, mówi do zdjęcia.',['Odsuwam wszystkich i wołam fachowca',G=>'Odpala go pirotechnik, z daleka i w kasku. Prezes robi zdjęcia zza drzewa. '+nyeFans(G,.06,400)],['Uciekam sprintem',G=>'Nowy rekord klubu na trzydzieści metrów. Trener chce powtórki na treningu. '+nyePts(G,4)]],
 ['nyeKaraoke','🎤 Karaoke z trenerem','Trener śpiewa już trzecią balladę z rzędu i szuka kogoś do duetu. Cała drużyna nagle ogląda buty.',['Biorę drugi mikrofon',G=>'Nie trafiacie w ani jedną nutę. Nagranie ma pół miliona wyświetleń. '+nyeFans(G,.07,500)],['Nagrywam z ukrycia',G=>nyeLuck()?'Trener sam prosi o kopię dla żony. '+nyeForm(G):'Trener zauważa telefon. Drugiego stycznia biegasz trzy kółka więcej. '+nyePts(G,3)]],
 ['nyeClock','🕛 Północ o 23:52','DJ pomylił zegarki i odliczył za wcześnie. Wszyscy już się ściskają, a do północy zostało osiem minut.',['Udaję, że nic się nie stało',G=>'Świętujecie dwa razy. Nikt nie narzeka. '+nyeForm(G)],['Ogłaszam doliczony czas',G=>'Rezerwowy bramkarz podnosi tablicę z ósemką. Sala wyje ze śmiechu. '+nyeFans(G,.05,300)]],
 ['nyePlan','📝 Jedno postanowienie','Kapitan rozdaje kartki. Każdy pisze jedno postanowienie, a w maju wszyscy sprawdzą, kto dotrzymał słowa.',['Zostaję po każdym treningu',G=>'Pierwsza kartka, która nie trafia do kosza przed lutym. '+nyePts(G,5)],['Mniej telefonu, więcej snu',G=>'Budzisz się przed budzikiem. Budzik jest w szoku. '+nyeForm(G)]],
 ['nyeSalad','🥗 Pięć kilo sałatki','Babcia spakowała na wyjazd pięć kilo sałatki jarzynowej. Autokar odjeżdża za dziesięć minut.',['Karmię całą drużynę',G=>'Dietetyk płacze, a szatnia prosi o przepis. '+nyeForm(G)],['Zjadam sam, bo babcia patrzy',G=>'Następnego dnia nikt nie przepchnie Cię w walce bark w bark. '+nyePts(G,3)]],
 ['nyeDog','🐕 Pies pod wanną','Pies sąsiadki boi się huku i nie chce wyjść z łazienki. Sąsiadka dzwoni do Ciebie, bo Ciebie jedynego słucha.',['Siedzę z nim do rana',G=>'O północy śpi Ci na kolanach. Sąsiadka wrzuca zdjęcie. '+nyeFans(G,.06,400)],['Zabieram go na pusty stadion',G=>'Tam jest cicho. Do drugiej w nocy gania piłkę, a Ty jego. '+nyePts(G,4)]],
 ['nyeRun','❄️ Bieg noworoczny','Pierwszy stycznia, ósma rano. Na starcie stoi czterdzieści osób i jeden bałwan, który okazuje się prezesem.',['Biegnę w przebraniu renifera',G=>'Przegrywasz z bałwanem o jeden róg. '+nyeFans(G,.06,400)],['Biegnę na wynik',G=>'Kończysz, zanim reszta znajdzie drugą rękawiczkę. '+nyePts(G,4)]],
 ['nyeBet','🎯 Zakład przed północą','Kapitan twierdzi, że nie trafisz z połowy boiska do kosza na śmieci. Zostało pięć minut starego roku.',['Strzelam',G=>nyeLuck()?'Prosto do kosza, o 23:59. Kapitan pierze Ci stroje do końca zimy. '+nyePts(G,6):'Trafiasz w tort. Też był na połowie. '+nyePts(G,1).replace('punkty','punkt')],['Odkładam to na przyszły rok',G=>'Pięć minut później strzelasz w nowym roku. Nikt nie protestuje. '+nyePts(G,2)]],
 ['nyeDance','🕺 Otwarcie parkietu','Organizatorzy proszą, żebyś jako pierwszy wyszedł na parkiet. Leci walc, a Ty znasz tylko jedną cieszynkę.',['Tańczę cieszynkę do walca',G=>'Po minucie robi to cała sala, razem z kelnerami. '+nyeFans(G,.08,600)],['Proszę o krótką lekcję',G=>'Trzy kroki w lewo i obrót. W styczniu mijasz tak dwóch obrońców. '+nyePts(G,4)]],
 ['nyeKids','🎈 Bal na oddziale','Dzieci w szpitalu nie mogą wyjść na fajerwerki. Lekarka pyta, czy ktoś z klubu by zajrzał.',['Przychodzimy całą drużyną',G=>'O dwudziestej ogłaszacie wcześniejszą północ. Nikt nie chce iść spać. '+nyeFans(G,.1,800)],['Dokładam konsole na oddział (−30 tys. €)',G=>{G.p.money=Math.max(0,G.p.money-30000);return 'Przegrywasz turniej z ośmiolatką w kapciach. '+nyeFans(G,.13,1500);}]],
 ['nyeTv','📺 Trzy, dwa, wizja','Telewizja zaprasza Cię na scenę. Prowadzący podaje mikrofon i mówi, że playback się zepsuł.',['Śpiewam na żywo',G=>nyeLuck()?'Fałszujesz tak szczerze, że śpiewa z Tobą cały rynek. '+nyeFans(G,.12,1200):'Realizator po dwóch wersach puszcza reklamy. '+nyeFans(G,.04,300)],['Podbijam piłkę zamiast śpiewać',G=>'Sto podbić w garniturze, ostatnie równo o północy. '+nyePts(G,4)]],
 ['nyeSms','📱 Wiadomość o 00:01','Pierwszy trener pisze: „Wszystkiego dobrego. Dalej opuszczasz lewy bark”. Ma rację.',['Dzwonię od razu',G=>'Rozmawiacie godzinę, z czego pięćdziesiąt minut o barku. '+nyePts(G,5)],['Zapraszam go na pierwszy mecz roku',G=>'Siedzi w pierwszym rzędzie i pokazuje palcem na lewy bark. '+nyeForm(G)]],
 ['nyeLift','🛗 Winda między piętrami','O 23:40 winda staje między trzecim a czwartym piętrem. W środku jesteś Ty, trener i taca pączków.',['Rozmawiamy o taktyce',G=>'Na serwetce powstaje nowy rzut rożny. W styczniu wchodzi za pierwszym razem. '+nyePts(G,5)],['Zaczynamy od pączków',G=>'Strażacy otwierają drzwi o 00:10. Taca jest pusta, a trener pierwszy raz mówi do Ciebie po imieniu. '+nyeForm(G)]],
 ['nyeSuit','🤵 Dwa takie same garnitury','Na balu spotykasz największego rywala. Macie identyczne garnitury, a fotografowie już biegną.',['Pozujemy razem',G=>'Gazeta daje podpis „Bliźniacy”. Rywal wycina zdjęcie i wiesza je w szatni. '+nyeFans(G,.07,500)],['Zamieniam się na ubrania z kelnerem',G=>'Do północy roznosisz zupę i zbierasz same piątki. Kelner tańczy w Twoim garniturze. '+nyeFans(G,.08,600)]],
 ['nyeTaxi','🚌 Ostatni nocny','Pada śnieg, taksówek nie ma, a do domu osiem kilometrów. Nocny autobus właśnie rusza z przystanku.',['Biegnę za autobusem',G=>'Doganiasz go na drugim przystanku. Kierowca mówi, że przez dwadzieścia lat nikomu się to nie udało. '+nyePts(G,4)],['Wracam pieszo z kibicami',G=>'Na czwartym kilometrze śpiewa z Wami już dwadzieścia osób i jeden policjant. '+nyeFans(G,.07,500)]],
 ['nyeWax','🔮 Lanie wosku','Babcia kapitana leje wosk przez klucz i podnosi go do lampy. Cień wygląda jak puchar. Albo jak czajnik.',['To na pewno puchar',G=>'Cała szatnia robi sobie zdjęcie z woskiem. Nikt nie chce zapeszać, więc wszyscy trenują. '+nyeForm(G)],['To czajnik',G=>'Parzysz herbatę dla dwudziestu osób. Babcia mówi, że tacy zachodzą najdalej. '+nyePts(G,4)]],
 ['nyeBroom','🧹 Konfetti do maja','Pierwszego stycznia cała szatnia jest w konfetti. Pani sprzątająca patrzy na Ciebie i podaje Ci miotłę.',['Biorę miotłę',G=>'Sprzątacie do południa. Ktoś nagrywa, jak tańczysz z miotłą. '+nyeFans(G,.06,400)],['Robię z tego trening',G=>'Kto zgubi piłkę, ten zamiata. Podłoga lśni, a nikt już nie gubi piłki. '+nyePts(G,5)]],
 ['nyeCake','🎂 Tort z twarzą prezesa','Kuchnia wnosi tort z portretem prezesa. Prezes pyta, kto pokroi, i nikt nie rusza się z miejsca.',['Zaczynam od wąsów',G=>'Prezes śmieje się pierwszy. Wąsy były z czekolady. '+nyeForm(G)],['Oddaję nóż prezesowi',G=>'Kroi się sam, dokładnie na pół, i pozuje z obiema połowami. '+nyeFans(G,.06,400)]],
 ['nyeSnow','⛄ Bałwan w bramce','Ktoś ulepił w bramce bałwana. Rozłożył mu ręce tak, że zasłania oba okienka.',['Strzelam, aż go pokonam',G=>nyeLuck()?'Za siódmym razem piłka wpada pod marchewką. '+nyePts(G,6):'Bałwan kończy z czystym kontem. Trener bramkarzy pyta o jego numer. '+nyePts(G,3)],['Zostawiam go dzieciakom z akademii',G=>'Następnego dnia bałwan ma już szalik, rękawice i kontrakt do wiosny. '+nyeFans(G,.07,500)]],
 ['nyeCall','☎️ Pomyłka o północy','Równo o północy dzwoni obcy numer. Starsza pani składa życzenia wnukowi i nie słyszy, że to nie on.',['Słucham do końca',G=>'Życzy Ci zdrowia, dobrej żony i ciepłej czapki. Zasypiasz z uśmiechem. '+nyeForm(G)],['Zapraszam ją z wnukiem na mecz',G=>'Siedzą w loży. Wnuk nie może uwierzyć, do kogo dzwoniła babcia. '+nyeFans(G,.08,600)]]
];
for(const [id,t,x,...o] of NYE_STORIES)EV[id]={w:0,own:true,cond:()=>false,t,x,o};
function nyeStory(G){
 if(!nyeDay()||rand()>.65)return null;
 const left=NYE_STORIES.map(s=>s[0]).filter(id=>!G.nyeSeen?.includes(id));if(!left.length)return null;
 const id=pick(left);(G.nyeSeen??=[]).push(id);return id;
}
// The first choice leaves a trace that changes the second scene years later.
for(const [id,title,question,first,second,final,continuation,options] of [
 ['clasicoBarca','Cisza w tunelu','Na pierwszej wspólnej okładce ktoś przeciął zdjęcie na pół. Reporter pyta, czy podacie sobie ręce.',
  'Umawiamy się na trening po meczu','Robimy wspólne zdjęcie','Dwie połowy okładki',
  ['Po latach wracacie na boisko, na którym trenowaliście po pierwszej okładce. Zza bramy patrzą juniorzy.','Fotograf odnalazł Wasze stare zdjęcie. Teraz na planie czeka też grupa dzieciaków z obu akademii.'],
  ['Prowadzimy wspólny trening','Pozujemy w wymienionych koszulkach']],
 ['lod','Stare łyżwy','Dawny trener zaprasza na pierwszą tercję po remoncie lodowiska. W szatni czeka Twój komplet ochraniaczy.',
  'Trenuję zwroty na lodzie','Zapraszam obie drużyny na pokaz','Zimowy klasyk',
  ['Trener pokazuje juniorom nagranie Twoich zwrotów. Twierdzi, że w korkach już tego nie powtórzysz.','Pokaz sprzed lat stał się coroczną tradycją. Tym razem trybuny są pełne.'],
  ['Podejmuję wyzwanie na lodzie','Prowadzę pokaz dla obu ekip']],
 ['zmiana','Wolne miejsce','Przy linii samotnie rozgrzewa się najmłodszy rezerwowy. Widzisz na jego plecach znajomą dwunastkę.',
  'Rozgrzewamy się razem','Oddaję mu swoją koszulkę','Dwanaście minut',
  ['Dawny rezerwowy zaprasza Cię na turniej. Dzieciaki zaczynają od rozgrzewki, którą mu pokazałeś.','Dawny rezerwowy prowadzi szkółkę. Twoja koszulka wisi w szatni, a wychowankowie dostają po dwanaście minut w każdym meczu.'],
  ['Gram z rezerwowymi','Wręczam medale wszystkim dzieciom']],
 ['latarnia','Piasek w korkach','Po sztormie zniknęły obie bramki. Zostały tylko dwie boje i fragment sieci.',
  'Ćwiczę slalom między bojami','Skrzykuję ekipę do odbudowy','Nocny turniej',
  ['Bojami, między którymi ćwiczyłeś, wyznaczono trasę finału plażowego konkursu techniki.','Bramki, które odbudowaliście, nadal stoją. Dziś po zmroku odbędzie się przy nich finał.'],
  ['Próbuję sił na piasku','Zwołuję stary skład na trybuny']],
 ['hala','Klucz do hali','Woźny może otwierać halę godzinę wcześniej. Zgadza się pod jednym warunkiem. Sam wymyślasz, co zrobisz z tą godziną.',
  'Trenuję przyjęcie piłki','Prowadzę zajęcia dla dzieci','Piąty do gry',
  ['Woźny wystawił Twoje stare pachołki. Dziś na hali grają o awans i brakuje im piątego.','Dzieciaki z porannych zajęć są już w seniorach. Chcą, żebyś zagrał z nimi o awans.'],
  ['Wchodzę do gry','Prowadzę ich z ławki']],
 ['bus','Siedem minut','Autobus spóźnia się codziennie dokładnie o siedem minut. Na przystanku leży stara piłka.',
  'Ćwiczę słabszą nogę','Organizuję mecz z pasażerami','Linia na stadion',
  ['Kierowca pamięta, ile razy trafiłeś w rozkład jazdy. Prosi o pomoc, bo gmina chce zamknąć linię.','Dawni rywale z przystanku zbierają podpisy. Gmina chce zamknąć ostatnie połączenie ze stadionem.'],
  ['Urządzam trening otwarty przy pętli','Jadę z nimi na posiedzenie rady']],
 ['notes','Zagięty róg','Między kartkami znajdujesz szkic rzutu rożnego. Dziadek podpisał go „Na ostatnią minutę”.',
  'Próbuję go na treningu','Pokazuję szkic kibicom','Strona 94',
  ['Asystent podaje Ci kartkę z wariantem na doliczony czas. Rozpoznajesz ruch na krótki słupek z notesu dziadka.','Kibice rozwinęli na trybunie ogromną kopię szkicu dziadka. Trener prosi o wyjaśnienie strzałek.'],
  ['Dopracowuję z drużyną drugi wariant','Opowiadam po meczu o dziadku']],
 ['trybuna','Piłka numer sześć','Po treningu dzieciak spod zegara oddaje Ci zagubioną piłkę. Zostaje do zamknięcia bram.',
  'Ćwiczymy szybkie wznowienia','Zabieram go na zdjęcie z drużyną','Zmiana pod zegarem',
  ['Chłopak, z którym trenowałeś wznowienia, ma dziś pierwszy trening z seniorami. Nerwowo obraca piłkę w dłoniach.','Debiutant pokazuje Ci stare zdjęcie z drużyną. To ten mały spod zegara, teraz jest wyższy od Ciebie.'],
  ['Zostaję z nim po treningu','Przedstawiam go kibicom']],
 ['walizka','Za ciężki bagaż','W pociągu pęka zamek w torbie. Ze środka wypadają koszulki wszystkich Twoich szkolnych drużyn.',
  'W jednej idę na pierwszy trening','Wysyłam każdej drużynie zdjęcie','Mecz absolwentów',
  ['Koszulka z pierwszego treningu już na Ciebie nie pasuje. Dawny kapitan uszył nową na zjazd absolwentów.','Na zjazd przyjechały wszystkie ekipy z dawnych zdjęć. W szatni przygotowano dla Ciebie pięć miejsc.'],
  ['Gram po kwadransie dla każdej ekipy','Robię wspólne zdjęcie na środku boiska']],
 ['radio','Otwarty mikrofon','Mama zostawiła włączony mikrofon po meczu. Pół miasta słyszało, jak prosisz ją o ocenę swojego występu.',
  'Proszę o analizę każdej akcji','Oddaję ocenę słuchaczom','Ostatnia audycja',
  ['Mama kończy dziś pracę w radiu. Znalazła taśmę, na której przez godzinę analizowaliście jeden mecz.','W ostatniej audycji mamy dzwoni pierwszy kibic, który kiedyś dał Ci w radiu dziesiątkę.'],
  ['Wracam z nią do tamtych akcji','Odbieram telefony kibiców']]
]){
 const [a,b]=ORIGINS[id].events;
 const answer=(i,last)=>G=>{
   if(!last)G.origin.choice=i;
   const bonus=last&&G.origin.choice===i;
   if(i===0){
     const n=last?(bonus?5:4):3;
     G.pend.pts+=n;
     return org(G,(bonus?'Lata praktyki dają efekt. ':'')+'+'+n+' pkt rozwoju.');
   }
   const gained=orgFans(G,last?(bonus ? .10 : .08):.05,last?2000:500);
   return org(G,(bonus?'Kibice pamiętają, jak to się zaczęło. ':'')+'+'+gained+' fanów.');
 };
 EV[a]={w:0,own:true,cond:()=>false,t:title,x:question,o:[[first,answer(0,false)],[second,answer(1,false)]]};
 EV[b]={w:0,own:true,cond:()=>false,t:final,x:G=>continuation[G.origin.choice===1?1:0],o:options.map((label,i)=>[label,answer(i,true)])};
}
// ===== WIELKIE DERBY I KONFERENCJA =====
// Only the matches the whole country stops for. Ordinary local derbies stay ordinary.
const GRAND_DERBIES=Object.fromEntries([['El Clásico','Real Madrid','FC Barcelona'],['Derby Madrytu','Real Madrid','Atlético Madryt'],['Derby Manchesteru','Manchester City','Manchester United'],['Derby północnego Londynu','Arsenal','Tottenham'],['Derby Liverpoolu','Liverpool','Everton'],
 ['Derby Mediolanu','Inter Mediolan','AC Milan'],['Derby Rzymu','AS Roma','Lazio'],['Derby Włoch','Juventus','Inter Mediolan'],['Der Klassiker','Borussia Dortmund','Bayern Monachium'],['Le Classique','Paris Saint-Germain','Olympique Marsylia'],['Derby Lizbony','Benfica','Sporting CP'],['O Clássico','FC Porto','Benfica'],['De Klassieker','Ajax','Feyenoord'],
 ['Klasyk Ekstraklasy','Lech Poznań','Legia Warszawa'],['Derby Krakowa','Wisła Kraków','Cracovia'],['Wielkie Derby Śląska','Górnik Zabrze','Ruch Chorzów'],['Derby Trójmiasta','Lechia Gdańsk','Arka Gdynia']].map(([name,a,b])=>[[a,b].sort().join('|'),name]));
const derbyName=m=>GRAND_DERBIES[[m.me,m.opp].sort().join('|')]||'';
// The first one of a season that the player really plays in.
const grandDerby=(S,m)=>m.comp!=='F'&&derbyName(m)&&S?.m.find(x=>x.min>0&&x.comp!=='F'&&derbyName(x))===m?derbyName(m):'';
const bigFinal=m=>m.comp!=='F'&&/— Finał$/.test(m.label||'');
// At most one conference a season, before its greatest match: the World Cup, the Euro, the Champions League, another European final.
// A great derby is enough only when the season has no such final and the season before had no conference.
const PRESS_FINALS=[/^Liga Konferencji/,/^Liga Europy/,/^Liga Mistrzów/,/^Euro /,/^Mistrzostwa Świata/];
const pressRank=(G,S,m)=>!m?.min?0:bigFinal(m)?1+PRESS_FINALS.findIndex(r=>r.test(m.label)):grandDerby(S,m)&&!(S.year-G.pressYear<2)?.5:0;
const pressMatch=(G,S)=>Object.keys(S.press||{}).length?-1:S.m.reduce((best,m,i)=>pressRank(G,S,m)>(best<0?0:pressRank(G,S,S.m[best]))?i:best,-1);
const PRESS_FANS={win:{calm:.02,bold:.05,funny:.035},draw:{calm:.01,bold:-.01,funny:.005},loss:{calm:.005,bold:-.04,funny:-.02}},PRESS_TOP=3;
// Words are judged by the result, which was settled before anybody opened the mouth.
function settlePress(G,S,m,press,result){
 if(!press||press.done||press.tones.length!==2)return null;
 const share=press.tones.reduce((n,t)=>n+PRESS_FANS[result][t],0)*(bigFinal(m)?1.5:1),bold=press.tones.filter(t=>t==='bold').length,calm=press.tones.filter(t=>t==='calm').length;
 const pts=Math.min(PRESS_TOP-(S.pressPts||0),calm+(result==='win'?bold*2:0));
 press.done=result;press.fans=fanChange(G.p,Math.sign(share)*Math.max(200,(G.p.fans||0)*Math.abs(share)));press.pts=Math.max(0,pts);S.pressPts=(S.pressPts||0)+press.pts;return press;
}
// ===== NAGONKA PRZED OSTATNIM TURNIEJEM =====
// The papers start it before a World Cup or a Euro which the player has never won and may never play again.
// From the age of 34 once for each of the two, and once more when there really cannot be another one.
const BUZZ_AGE=34,tournamentWins=wc=>wc?/^Mistrzostwa Świata/:/^(Euro\b|Mistrzostwa Europy)/;
function buzzMatch(G,S){
 if(!S?.nt||S.buzz||S.year!==G.year)return -1;
 const wc=/^Mistrzostwa Świata/.test(S.nt.name),age=G.p.age,last=age+4>DANCE_AGE||G.dance?.y===S.year;
 if(age<BUZZ_AGE||(G.cab||[]).some(c=>tournamentWins(wc).test(c.t))||!last&&(G.buzz||[]).some(b=>b.wc===wc))return -1;
 return S.m.findIndex(m=>m.comp==='N'&&String(m.label).startsWith(S.nt.name));
}
// What an answer is worth: [title, silver, early exit], as a share of all fans.
const BUZZ_FANS={bold:[.16,.01,-.07],calm:[.08,.03,-.015],silent:[.11,.015,-.03]};
function startBuzz(G,S){
 const wc=/^Mistrzostwa Świata/.test(S.nt.name);
 return S.buzz={wc,name:S.nt.name,age:G.p.age,last:G.p.age+4>DANCE_AGE||G.dance?.y===S.year,again:(G.buzz||[]).some(b=>b.wc===wc),tone:null};
}
// Without an answer the papers write that the player keeps silent.
function settleBuzz(G,S,sum){
 const b=S.buzz;if(!b||b.done)return;
 b.done=S.nt.won?'won':S.nt.stage==='Finał'?'final':'out';b.stage=S.nt.stage;b.tone??='silent';
 const share=BUZZ_FANS[b.tone][['won','final','out'].indexOf(b.done)];b.fans=fanChange(G.p,Math.sign(share)*Math.max(300,(G.p.fans||0)*Math.abs(share)));
 (G.buzz??=[]).push({y:S.year,wc:b.wc,name:b.name,tone:b.tone,done:b.done});sum.buzz={...b};
}
// ===== STAŻ W KLUBIE =====
// Every next season in a row in one club is worth a little more. Leaving starts the count again.
const clubRoot=name=>String(name).replace(/ U17$/,'');
function stayYears(G,cid=G.cid){
 const name=clubRoot(G.clubs[cid]?.name);let n=0;
 for(let i=(G.hist||[]).length-1;i>=0&&clubRoot(G.hist[i].club)===name;i--)n++;
 return n;
}
// Development points, a part of the wage paid on the day of staying, and strength for the whole club.
const stayPerks=n=>({pts:n>=8?3:n>=4?2:n>=2?1:0,pay:Math.min(.5,Math.max(0,n-1)*.1),plus:n>=9?2:n>=5?1:0});
const stayPlus=G=>Math.max(stayPerks(stayYears(G)+1).plus,HOME_PLUS[homeLevel(G)]);
const stayBonus=(G,o)=>o.cid===G.cid?Math.round((o.sal||0)*stayPerks(stayYears(G)+1).pay/100)*100:0;
// Two friends in one club do not add up; the longer stay counts.
function clubStays(G){
 const all=new Map(),add=(club,n)=>{if(club&&n>0)all.set(club,Math.max(all.get(club)||0,Math.min(4,Math.round(n))));};
 if(G.wcode)for(const x of G.ghosts||[])if(!x.self)add(ghClub(x,G.year),Number((x.profile||x.h?.[G.year]?.profile)?.stay)||0);
 add(G.clubs[G.cid].name,G.stayNow!==undefined?G.stayNow:stayPlus(G));
 return all;
}
const STAY_GIFTS={2:'Klubowy kucharz zna już Twoje śniadanie.',3:'Masz własne miejsce parkingowe pod stadionem.',4:'Kiosk przy stadionie sprzedaje zapiekankę z Twoim nazwiskiem.',5:'Twoje zdjęcie wisi przy wejściu na stadion.',6:'Taksówkarze w mieście nie biorą od Ciebie pieniędzy.',7:'Klubowa maskotka nosi Twój numer.',8:'Kibice malują Cię na ścianie największego bloku.',9:'Dostajesz klucze do stadionu. Naprawdę.',10:'Szatnia nosi Twoje imię.'};
const stayGift=n=>STAY_GIFTS[n]||(n>10?'Dzieci w mieście myślą, że grasz tu od zawsze.':'');
function settleStay(G,S,sum){
 const n=stayYears(G),club=G.clubs[S.club].name;if(!S.st.m||n!==5&&n!==10)return;
 G.cab.push({y:S.year,t:(n===5?'Pięć':'Dziesięć')+' lat wierności · '+club,i:'❤️'});fanChange(G.p,Math.max(1500,(G.p.fans||0)*(n===5?.05:.1)));sum.stay={n,club};
}
// ===== POPISOWE ZAGRANIE =====
// Chosen once. It works more and more often, and in the end it takes the player's name. It never changes a result.
// [id, name, what it needs in a match, description]
const SIG_MOVES={
 ATT:[['curl','Rzut wolny','g','Nad murem i prosto w okienko.'],['chip','Podcinka','g','Bramkarz leży, a piłka powoli leci nad nim.'],['bike','Przewrotka','g','Tyłem do bramki, nogami do góry.'],
  ['half','Strzał z połowy','g','Bramkarz wyszedł za daleko? Pięćdziesiąt metrów to nie problem.'],['scorp','Skorpion','g','Piętą zza głowy. Nikt nie wie, jak Ty to robisz.'],['rabona','Rabona','g','Noga za nogą i piłka w siatce.'],['solo','Rajd','g','Mijasz wszystkich po kolei i strzelasz.'],['trivela','Zewniak','g','Zewnętrzną częścią buta. Piłka skręca w złą stronę.']],
 MID:[['pass','Podanie bez patrzenia','a','Patrzysz w lewo, piłka leci w prawo.'],['curl','Rzut wolny','g','Nad murem i prosto w okienko.'],['rocket','Bomba z dystansu','g','Trzydzieści metrów to dla Ciebie blisko.'],
  ['half','Strzał z połowy','g','Bramkarz wyszedł za daleko? Pięćdziesiąt metrów to nie problem.'],['trivela','Zewniak','g','Zewnętrzną częścią buta. Piłka skręca w złą stronę.'],['roulette','Ruletka','g','Obrót z piłką, obrońca zostaje z niczym.'],['lob','Podanie za plecy obrony','a','Piłka spada prosto na nogę kolegi.'],['backheel','Podanie piętą','a','Nikt się tego nie spodziewa. Kolega też nie.']],
 DEF:[['slide','Wślizg','d','Najpierw piłka, potem długo nic.'],['air','Wygrana główka','d','W powietrzu rządzisz Ty.'],['long','Podanie przez całe boisko','a','Jedno kopnięcie i napastnik jest sam.'],
  ['block','Blok ciałem','d','Rzucasz się pod każdy strzał.'],['last','Wybicie z linii','d','Bramkarz już pokonany, a Ty jeszcze nie.'],['step','Przechwyt','d','Czytasz podanie, zanim rywal je zagra.'],['shoulder','Bark w bark','d','Rywal odbija się od Ciebie jak od ściany.'],['cross','Dośrodkowanie na nos','a','Napastnik musi tylko dostawić głowę.']],
 GK:[['line','Parada na linii','s','Wszyscy już widzieli gola.'],['fly','Lot pod poprzeczkę','s','Zdejmujesz piłkę z samego okienka.'],['sweep','Wyjście przed pole karne','s','Bramkarz, który gra jak obrońca.'],
  ['foot','Obrona nogą','s','Rzucasz się w lewo, a i tak bronisz prawą nogą.'],['scorpSave','Skorpion','s','Wybijasz piłkę piętami, lecąc na brzuch.'],['double','Podwójna parada','s','Pierwszy strzał obroniony. Dobitka też.'],['claw','Jedna ręka','s','Wyciągasz piłkę z okienka samymi palcami.'],['wall','Ściana','s','Sam na sam? Napastnik nie widzi bramki.']]
};
const SIG_NEED=[4,12,24,40,60],SIG_LEVELS=['Pierwsze próby','Wychodzi na treningu','Wychodzi w meczu','Rywale już o tym wiedzą','Rywale się tego boją','Nosi Twoje nazwisko'];
const SIG_SHARE={ATTg:.1,MIDg:.3,MIDa:.17,DEFd:.13,DEFa:.45,GKs:.05};
const sigMove=G=>G.sig?(SIG_MOVES[G.sig.pos||G.p.pos]||[]).find(m=>m[0]===G.sig.k)||null:null;
const sigOpen=G=>G.phase==='hub'&&!G.sig&&G.hist.length>=2;
// Three of the eight moves are on offer; whoever waits a year gets another draw.
const sigDeal=G=>{const r=seeded(['losowanie',G.wcode,G.p.name,G.p.pos,G.year].join('|'));return SIG_MOVES[G.p.pos].map(m=>[r(),m]).sort((a,b)=>a[0]-b[0]).slice(0,3).map(x=>x[1]);};
function pickSig(G,k){
 if(!sigOpen(G)||!SIG_MOVES[G.p.pos].some(m=>m[0]===k))return false;
 G.sig={k,y:G.year,n:0,lvl:0,pos:G.p.pos};return true;
}
const sigChances=(m,type)=>!(m.min>0)?0:type==='g'?m.g||0:type==='a'?m.a||0:type==='s'?Math.min(4,Math.floor((m.saves||0)/2)):m.min>=60?Number(!!m.cs)+Number(m.r>=7.3):0;
function markSig(G,S){
 const move=sigMove(G);if(!move)return;
 const share=(SIG_SHARE[G.p.pos+move[2]]||.15)*(1+G.sig.lvl*.22);
 for(const m of S.m){
  const rnd=seeded([G.wcode,G.p.name,S.year,m.comp,m.label,m.opp,'zagranie'].join('|'));let n=0;
  for(let i=sigChances(m,move[2]);i>0;i--)if(rnd()<share)n++;
  if(n)m.sig=n;
 }
}
// At most one level a season, so the name takes years.
function settleSig(G,S,sum){
 const s=G.sig,move=sigMove(G);if(!move)return;
 const add=S.m.reduce((n,m)=>n+(m.sig||0),0);s.n+=add;sum.sig={add,n:s.n,lvl:s.lvl};
 if(s.lvl>=5||s.n<SIG_NEED[s.lvl])return;
 s.lvl++;Object.assign(sum.sig,{lvl:s.lvl,up:true,pts:2});G.pend.pts+=2;sum.pts.tot+=2;sum.pts.lines.push(['Popisowe zagranie: poziom '+s.lvl,2]);fanChange(G.p,Math.max(300,(G.p.fans||0)*(s.lvl===5?.1:.02)));
 if(s.lvl===5){s.named=S.year;G.cab.push({y:S.year,t:'Zagranie Twojego nazwiska · '+move[1],i:'✨'});}
}
// ===== KLĄTWA FINAŁÓW =====
// Three finals lost in a row and the country has only one explanation. Any final won ends it.
const CURSE_AT=3,CURSE_FANS={laugh:[.16,-.05],boots:[.12,-.025],granny:[.09,-.01]};
const playedFinals=S=>S.m.filter(m=>/^[CEN]$/.test(m.comp)&&m.min>0&&/— Finał$/.test(m.label||'')).map(m=>({cup:m.label.replace(/ — Finał$/,''),opp:m.opp,won:m.gf>m.ga||m.pen==='k+'}));
const bootsPrice=G=>Math.min(100000,Math.round(Math.max(0,G.p.money)*.03/100)*100);
function settleCurse(G,S,sum){
 const c=G.curse??={n:0,lost:[]},share=i=>(CURSE_FANS[c.way]||CURSE_FANS.granny)[i],before=c.n;
 for(const f of playedFinals(S)){
  if(!f.won){c.n++;c.lost=[...c.lost,{y:S.year,cup:f.cup,opp:f.opp}].slice(-8);continue;}
  if(c.on){
   const fans=fanChange(G.p,Math.max(2000,(G.p.fans||0)*share(0)));
   (c.done??=[]).push({y:S.year,cup:f.cup,n:c.n,way:c.way||null});sum.curse={kind:'end',cup:f.cup,n:c.n,way:c.way||null,fans};
   G.cab.push({y:S.year,t:'Zdjęta klątwa',i:'🧿'});G.pend.pts+=5;sum.pts.tot+=5;sum.pts.lines.push(['Koniec klątwy',5]);
  }
  c.on=false;c.way=null;c.n=0;c.lost=[];
 }
 if(sum.curse)return;
 if(!c.on&&c.n>=CURSE_AT){c.on=true;c.from=S.year;c.way=null;sum.curse={kind:'start',n:c.n,lost:c.lost.slice(-3)};}
 else if(c.on&&c.n>before)sum.curse={kind:'more',n:c.n,lost:c.lost.slice(-1),way:c.way,fans:fanChange(G.p,(G.p.fans||0)*share(1))};
}
function answerCurse(G,way){
 const c=G.curse;if(!c?.on||c.way||!Object.hasOwn(CURSE_FANS,way))return false;
 if(way==='boots')G.p.money-=bootsPrice(G);
 c.way=way;return true;
}
// ===== TAJNE ZADANIA =====
// Only in a room. Everybody picks one of three at the start; the others learn about it when the career ends.
const SECRET_POINTS=[0,15,25,40];
const secretWin=m=>m.gf>m.ga||m.pen==='k+',roomRival=(S,m)=>m.min>0&&m.comp!=='N'&&!!S.hum?.[m.opp]?.length;
const lgCountry=name=>LG.find(l=>l.n===name)?.c,playedYears=G=>G.hist.filter(h=>h.m>0);
const longestStay=G=>{let best=0,run=0,last='';for(const h of G.hist){run=clubRoot(h.club)===last?run+1:1;last=clubRoot(h.club);best=Math.max(best,run);}return best;};
// [level, text, target, value from the career] or, with the fifth item, what one season adds.
const SECRETS={
 clubs:[1,'Zagraj w 6 różnych klubach',6,G=>new Set(playedYears(G).map(h=>clubRoot(h.club))).size],
 lands:[1,'Zagraj w ligach 3 różnych krajów',3,G=>new Set(playedYears(G).map(h=>lgCountry(h.lg))).size],
 mates:[1,'Zagraj 2 sezony w jednym klubie z kimś z pokoju',2,null,(G,S)=>Number(!!S.mates?.length)],
 beat:[1,'Wygraj 5 meczów z graczami z pokoju',5,null,(G,S)=>S.m.filter(m=>roomRival(S,m)&&secretWin(m)).length],
 judas:[2,'Przejdź do odwiecznego rywala swojego klubu',1,G=>(G.betrayed||[]).length],
 loyal:[2,'Zostań 8 sezonów z rzędu w jednym klubie',8,longestStay],
 steal:[2,'Zdobądź mistrzostwo w lidze, w której gra ktoś z pokoju',1,null,(G,S)=>Number(S.pos===1&&(G.tables[S.lg]||[]).some(r=>r.id!==S.club&&S.hum?.[G.clubs[r.id].name]?.length))],
 home:[2,'Wyjedź, a potem wróć do pierwszego klubu',1,G=>{const list=playedYears(G).map(h=>clubRoot(h.club)),first=list[0],away=list.findIndex(c=>c!==first);return Number(away>0&&list.lastIndexOf(first)>away);}],
 final:[2,'Zagraj w 5 finałach',5,null,(G,S)=>playedFinals(S).length],
 poland:[3,'Wygraj z Polską mundial albo Euro',1,G=>G.cab.filter(c=>/ \d{4} — mistrzostwo$/.test(c.t)).length],
 ball:[3,'Zdobądź Złotą Piłkę',1,G=>G.p.balls||0],
 three:[3,'Zdobądź 3 trofea w jednym sezonie',3,G=>Math.max(0,...G.hist.map(h=>h.titles||0))],
 old:[3,'Zdobądź trofeum po 38. urodzinach',1,null,(G,S,sum)=>Number(G.p.age>=38&&sum.tro.length>0)],
 twice:[3,'Wygraj Ligę Mistrzów z dwoma klubami',2,G=>new Set(G.hist.filter(h=>G.cab.some(c=>c.y===h.y&&c.t==='Liga Mistrzów')).map(h=>h.club)).size]
};
const secretOpen=G=>!!G.wcode&&G.phase==='hub'&&!G.hist.length&&!G.secret;
function secretDeal(G,uid=''){
 const r=seeded(['tajne',G.wcode,uid,G.p.name].join('|'));
 return [1,2,3].map(level=>{const pool=Object.keys(SECRETS).filter(id=>SECRETS[id][0]===level);return pool[Math.floor(r()*pool.length)];});
}
function takeSecret(G,id,uid=''){
 if(!secretOpen(G)||!secretDeal(G,uid).includes(id))return false;
 G.secret={id,n:0};return true;
}
const secretValue=G=>{const d=SECRETS[G.secret?.id];return d?Math.min(d[2],d[3]?d[3](G):G.secret.n||0):0;};
// Golden Balls are given out after the season, so the end of the career looks once more.
function checkSecret(G,y=G.year){
 const s=G.secret,d=SECRETS[s?.id];if(!d||s.done||secretValue(G)<d[2])return false;
 s.done=y;return true;
}
function settleSecret(G,S,sum){
 const s=G.secret,d=SECRETS[s?.id];if(!d)return;
 if(d[4])s.n=(s.n||0)+d[4](G,S,sum);
 if(checkSecret(G,S.year))sum.secret=s.id;
}
const secretShare=G=>G.secret&&SECRETS[G.secret.id]?{id:G.secret.id,won:!!G.secret.done}:null;
const secretPoints=x=>x?.won&&Object.hasOwn(SECRETS,x.id)?SECRET_POINTS[SECRETS[x.id][0]]:0;
// ===== TRENER MA NA CIEBIE POMYSŁ =====
// Once in a career a coach wants the player somewhere else. A yes gives two more years of good legs,
// a no may end on the bench. Points earned in the old position stay exactly as they were.
const LATE_YEARS=2;
const POS_PLACE={ATT:'w ataku',MID:'w pomocy',DEF:'w obronie',GK:'w bramce'};
const moveTarget=p=>({ATT:'MID',DEF:'MID',MID:p.sk.sho>=p.sk.def?'ATT':'DEF'})[p.pos];
const onBench=G=>!!G.bench&&G.bench.age===G.p.age&&G.bench.cid===G.cid;
const benchRole=(G,cid,age,role)=>G.bench&&G.bench.age===age&&G.bench.cid===cid?{gwiazda:'rotacja',podstawowy:'rotacja',rotacja:'rezerwa'}[role]||role:role;
function coachIdeaDue(G,S){
 const p=G.p;
 return !G.move&&p.pos!=='GK'&&p.age>=27&&p.age<=32&&G.hist.length>=5&&S.st.m>=12&&G.clubs[S.club].lg!=='u17'&&G.own?.cid!==S.club&&rand()<.3;
}
function changePosition(G){
 const p=G.p,from=p.pos,to=moveTarget(p),before=p.ovr,score=pos=>careerScore({...p,...p.cs,clean:p.cs.cs,pos,adj:0});
 p.adj=(p.adj||0)+score(from)-score(to);
 if(G.sig)G.sig.pos??=from;
 p.pos=to;p.late=true;
 // A summer of extra training: the rating starts from the same place.
 const keys=Object.keys(POS[to].w).sort((a,b)=>POS[to].w[b]-POS[to].w[a]);
 for(let i=0;i<400&&ovrNow(p)<before;i++){const k=keys.slice(0,4).filter(x=>p.sk[x]<96).sort((a,b)=>p.sk[a]-p.sk[b])[0];if(!k)break;p.sk[k]++;}
 p.ovr=ovrNow(p);p.peak=Math.max(p.peak,p.ovr);
 G.move={y:G.year+1,from,to,ok:true};
 return 'Całe lato uczysz się wszystkiego od nowa. Od nowego sezonu grasz '+POS_PLACE[to]+', a nogi podziękują Ci za to dwoma dodatkowymi latami w formie.';
}
function refusePosition(G){
 const p=G.p,bench=rand()<.5;
 G.move={y:G.year+1,from:p.pos,to:moveTarget(p),ok:false};
 if(!bench){G.pend.pts+=3;return 'Trener kiwa głową. „Kto wie, czego chce, ten gra”. Zostajesz '+POS_PLACE[p.pos]+' i dostajesz 3 punkty za charakter.';}
 G.bench={age:p.age+1,cid:G.cid};
 return 'Trener zamyka notes. „To poszukam kogoś, kto chce”. Jeśli zostaniesz w tym klubie, zaczynasz nowy sezon na ławce.';
}
EV.coachIdea={w:0,own:true,cond:()=>false,t:'📋 Trener ma na Ciebie pomysł',
 x:G=>`„Widzę Cię ${POS_PLACE[G.move?.to||moveTarget(G.p)]}” – mówi trener i przesuwa Twój magnes na tablicy. W szatni robi się cicho. Zgoda to dwa lata dłużej w formie, ale wszystkiego uczysz się od nowa. Odmowa może skończyć się na ławce.`,
 o:[[G=>'Dobra, gram '+POS_PLACE[moveTarget(G.p)],changePosition],[G=>'Zostaję '+POS_PLACE[G.p.pos],refusePosition]]};
// The first season in the new place shows who was right.
function settleMove(G,S,sum){
 const m=G.move;if(!m?.ok||m.done||S.year<m.y||S.st.m<8)return;
 m.done=S.year;const won=sum.avg>=6.9;sum.move={from:m.from,to:m.to,won,avg:sum.avg};if(!won)return;
 G.pend.pts+=4;sum.pts.tot+=4;sum.pts.lines.push(['Udana zmiana pozycji',4]);fanChange(G.p,Math.max(1500,(G.p.fans||0)*.06));
 G.cab.push({y:S.year,t:'Druga młodość · '+POS[m.to].n,i:'🔁'});
}
// ===== NAJLEPSZE AKCJE KARIERY =====
// Ten matches worth showing again, collected season by season. The film at the end is made of them.
const REEL_MAX=10;
function reelPlay(G,m){
 const pos=G.p.pos;
 if(m.g>0)return ['goal',22];
 if(pos==='GK')return m.saves>=3&&(m.cs||m.pen==='k+'||m.gf>m.ga)?['save',8+m.saves*1.5]:null;
 if(pos==='MID'&&m.a>0)return ['pass',10+m.a*3];
 if(pos==='DEF')return m.a>0?['pass',10]:m.min>=60&&m.ga===0&&m.r>=7.2?['tackle',8]:null;
 return null;
}
function recordReel(G,S){
 const list=(G.reel||[]).slice(),lg=LGBY[S.lg];
 for(const m of S.m){
  if(!(m.min>0)||m.comp==='F')continue;
  const play=reelPlay(G,m);if(!play)continue;
  const label=m.label||'',final=/— Finał$/.test(label),won=m.gf>m.ga||m.pen==='k+',at=play[0]==='goal'?m.goalMinutes?.at(-1)||null:null;
  const v=play[1]+(final?won?60:24:/Półfinał/i.test(label)?26:/Ćwierćfinał/i.test(label)?16:0)+({N:/Eliminacje/.test(label)?6:28,E:22,C:6}[m.comp]||lg.t)
   +(/DERBY/.test(label)?14:0)+(m.duel?14:0)+(S.hum?.[m.opp]?.length&&m.comp!=='N'?12:0)+(at>=85&&m.gf-m.ga===1?24:at>=80&&m.gf>=m.ga?8:0)+(m.g>=3?18:m.g===2?6:0)+(m.sig?10:0)+(won?8:0);
  if(list.length>=REEL_MAX&&v<=list.at(-1).v)continue;
  list.push({y:S.year,age:G.p.age,club:m.comp==='N'?'Polska':G.clubs[S.club].name,opp:m.opp,label,comp:m.comp,k:play[0],min:at,gf:m.gf,ga:m.ga,...(m.pen?{pen:m.pen}:{}),g:m.g||0,...(m.sig?{sig:G.sig.k}:{}),v:Math.round(v)});
  list.sort((a,b)=>b.v-a.v||a.y-b.y);list.length=Math.min(list.length,REEL_MAX);
 }
 if(list.length)G.reel=list;
}
// Careers that began before the film existed still have the best matches from the album.
function reelList(G){
 const list=(G.reel||[]).slice(),pos=G.career?.pos||G.p.pos;
 for(const m of Object.values(G.moments||{})){
  if(list.length>=REEL_MAX||list.some(x=>x.y===m.y&&x.opp===m.opp))continue;
  const k=m.g>0?'goal':pos==='GK'?'save':m.a>0?'pass':pos==='DEF'?'tackle':null;if(!k)continue;
  list.push({y:m.y,age:m.age,club:m.club,opp:m.opp,label:m.label||'',comp:m.club==='Polska'?'N':'L',k,min:null,gf:m.gf,ga:m.ga,g:m.g||0,v:m.value});
 }
 return list.sort((a,b)=>b.v-a.v).slice(0,REEL_MAX);
}
// ===== JEDNO MIEJSCE, DWÓCH CHĘTNYCH =====
// In some seasons one club wants two people from the room and has one place. Each writes down in secret
// how much of the wage they give up. Whoever gives up more, signs.
const AUCTION_STEPS=[0,10,20,30,40,50,60],AUCTION_TIME=150000,AUCTION_FROM=2028;
const auctionDraw=(code,year)=>seeded(['przetarg',code,year].join('|'));
const auctionYear=G=>!!G.wcode&&G.year>=AUCTION_FROM&&auctionDraw(G.wcode,G.year)()<.5;
function auctionClubs(G,a,b){
 const low=Math.min(a.ovr,b.ovr),high=Math.max(a.ovr,b.ovr);
 return G.clubs.filter(c=>!/^(sa|u17)$/.test(c.lg)&&c.name!==a.club&&c.name!==b.club&&c.s0<=low+4&&c.s0>=high-8&&(LGBY[c.lg].c==='PL'||low>=66)&&!openFall(G,c.name)).sort((p,q)=>q.s0-p.s0||p.name.localeCompare(q.name)).slice(0,6);
}
// Everyone in the room may write the draft; the database keeps the first one.
function auctionDraft(G,players){
 const r=auctionDraw(G.wcode,G.year);r();
 const men=players.filter(x=>x.ovr>0&&x.age<=33&&G.clubs.some(c=>c.name===x.club&&c.lg!=='u17')).sort((a,b)=>a.uid<b.uid?-1:1),pairs=[];
 men.forEach((a,i)=>men.slice(i+1).forEach(b=>{if(Math.abs(a.ovr-b.ovr)<=9&&auctionClubs(G,a,b).length)pairs.push([a,b]);}));
 if(!pairs.length)return {none:true};
 const pair=pairs[Math.floor(r()*pairs.length)],clubs=auctionClubs(G,...pair);
 return {club:clubs[Math.floor(r()*clubs.length)].name,men:pair.map(({uid,name,ovr})=>({uid,name,ovr})),until:Date.now()+AUCTION_TIME};
}
const cleanBid=v=>AUCTION_STEPS.includes(v)?v:-1;
// Returns the winner and whether a coin decided. Nobody wins when both step aside.
function auctionWinner(G,a,bids){
 const [p,q]=a.men.map(x=>cleanBid(bids?.[x.uid]));
 if(p<0&&q<0)return {uid:null};
 if(p!==q)return {uid:a.men[p>q?0:1].uid};
 return {uid:a.men[auctionDraw(G.wcode+'|moneta',G.year)()<.5?0:1].uid,coin:true};
}
function auctionOffer(G,name,bid){
 const c=G.clubs.find(x=>x.name===name),o={cid:c.id,role:roleOf(G.p,c),yrs:3,buy:!!G.offers.some(x=>x.ct),auction:true,k:1-Math.max(0,bid)/100};
 if(o.role==='rezerwa')o.role='rotacja';
 o.sal=offerSalary(G,o);return o;
}
function settleAuction(G,won,bid){
 const name=G.auction.club;if(won||G.war?.clubs.some(id=>G.clubs[id].name===name))delete G.war;
 if(won){delete G.saga;G.offers=[auctionOffer(G,name,bid)];return;}
 const left=G.offers.filter(o=>G.clubs[o.cid].name!==name);if(left.length)G.offers=left;
}
// ===== WIECZNY RYWAL =====
function rivalPickClub(G,ovr,avoid){const P=G.p,pool=G.clubs.filter(c=>c.lg!=='u17'&&c.name!==avoid&&c.id!==G.cid&&(LGBY[c.lg].c==='PL'||ovr>=70));
 const near=pool.filter(c=>Math.abs(c.s0-ovr)<=5);const src=near.length?near:pool.slice().sort((a,b)=>Math.abs(a.s0-ovr)-Math.abs(b.s0-ovr)).slice(0,6);return pick(src);}
function rivalInit(G){if(G.rival)return G.rival;const P=G.p,C=G.clubs[G.cid];const pos=pick(['ATT','ATT','MID','DEF']);
 const ovr=P.ovr+rint(-2,3);let c=G.clubs.filter(x=>x.lg===C.lg&&x.id!==C.id);c=c.length?pick(c):rivalPickClub(G,C.s0,C.name);
 G.rival={name:pick(NM.PL.f)+' '+pick(NM.PL.l),pos,age:P.age,ovr,tal:rint(-1,2),club:c.name,g:0,a:0,titles:0,w:0,l:0,peak:ovr,last:null};return G.rival;}
function rivalSeason(G,sum){const R=G.rival,P=G.p;if(!R)return;const a=R.age;
 const d=(a<=18?rint(3,6):a<=21?rint(2,5):a<=25?rint(0,4):a<=29?rint(-1,2):a<=32?-rint(0,2):-rint(1,3))+(a<=24?R.tal:0);
 const o0=R.ovr;R.ovr=clamp(R.ovr+d,30,93);R.peak=Math.max(R.peak,R.ovr);
 let C=G.clubs.find(c=>c.name===R.club);if(!C){C=rivalPickClub(G,R.ovr,'');R.club=C.name;}const L=LGBY[C.lg],mt=Math.round(2*(L.sz-1)*(.65+rand()*.3));
 const q=clamp(R.ovr/Math.max(30,C.s0),.6,1.7),gr={ATT:.36,MID:.15,DEF:.04}[R.pos],ar={ATT:.18,MID:.39,DEF:.08}[R.pos];
 const g=Math.max(0,Math.round(mt*gr*q*(.7+rand()*.6))),as=Math.max(0,Math.round(mt*ar*q*(.7+rand()*.6)));R.g+=g;R.a+=as;
 const won=C.newPos===1;if(won)R.titles++;
 const my=(P.pos==='ATT'?sum.st.g*2+sum.st.a:goalWorth(P.pos,sum.st)*2.4)+P.ovr*.8+(sum.pos===1?6:0),his=g*2+as*(R.pos==='MID'?.77:1)+R.ovr*.8+(won?6:0),beat=my>=his;if(beat)R.w++;else R.l++;
 const club0=R.club;let moved=null;
 if(R.ovr>C.s0+4||R.club===G.clubs[G.cid].name){const nc=rivalPickClub(G,R.ovr+1,R.club);if(nc&&(nc.s0>C.s0-1||R.club===G.clubs[G.cid].name)){R.club=nc.name;moved='up';}}
 else if(R.ovr<C.s0-7){const nc=rivalPickClub(G,R.ovr,R.club);if(nc){R.club=nc.name;moved='down';}}
 R.last={y:sum.y,club:club0,lg:L.n,g,a:as,ovr:R.ovr,d:R.ovr-o0,won,beat,moved,nclub:R.club};R.age++;
 const sn=R.name.split(' ').slice(-1)[0];
 const line=moved==='up'?`⚔️ Twój rywal ${R.name} odchodzi z ${club0} do ${R.club}!`:beat?pick([`⚔️ ${P.name.split(' ').slice(-1)[0]} lepszy od ${sn} w tym sezonie (${g} goli rywala)`,`⚔️ Rywal ${R.name} w cieniu — tylko ${g} goli`]):pick([`⚔️ ${sn} odjeżdża! ${g} goli i ocena ${R.ovr} — czas odpowiedzieć`,`⚔️ Rywal ${R.name} z kapitalnym sezonem w ${club0}`]);
 sum.news=[line,...(sum.news||[])].slice(0,6);sum.rival=Object.assign({name:R.name},R.last,{w:R.w,l:R.l});}

