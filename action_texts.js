// What the commentator says: [suspense before the end of the play, the shout right after].
const ACTION_LINES={
 solo:[
  ['Mija pierwszego. Drugi już blisko…','Dwóch miniętych i gol!'],
  ['Pierwszy zostaje z tyłu, drugi rusza…','I sam kończy tę akcję!'],
  ['Raz w lewo, teraz zmiana kierunku…','Po dwóch zwodach prosto do siatki!'],
  ['Dwóch obrońców próbuje go zamknąć…','Przedarł się! Jest bramka!']
 ],
 rocket:[
  ['Do bramki daleko. Będzie strzał…','Ale huknęło!'],
  ['Piłka przed polem karnym. Jest zamach…','Z takiej odległości!'],
  ['Ma metr miejsca, składa się do strzału…','Ledwo oko nadąża!'],
  ['Już z tego miejsca? Przymierza się…','Dystans? Jaki dystans!']
 ],
 header:[
  ['Piłka w górze. Kto do niej wyskoczy…','Główka i siatka!'],
  ['Dośrodkowanie leci na głowę…','Wyskok w punkt!'],
  ['Piłka opada, trzeba się dobrze złożyć…','Głową tuż przy słupku!'],
  ['Już się odrywa od murawy…','Doskonale uderzona główka!']
 ],
 curl:[
  ['Rzut wolny. Mur podskakuje…','Nad murem i do bramki!'],
  ['Przy wolnym bierze krótki rozbieg…','Co za łuk nad murem!'],
  ['Przymierza nad głowami rywali…','Podkręcona jak trzeba!'],
  ['Z wolnego próbuje przerzucić mur…','Mur przeskoczony! Gol!']
 ],
 volley:[
  ['Składa się do strzału, zanim spadnie…','Z woleja! I siedzi!'],
  ['Piłka jeszcze nie dotknęła murawy…','Czysto z powietrza!'],
  ['Dośrodkowanie leci na nogę…','Bez przyjęcia, od razu gol!'],
  ['Bierze zamach, piłka wciąż w locie…','Co za wyczucie chwili!']
 ],
 chip:[
  ['Bramkarz rusza. Będzie podcinka…','Nad bramkarzem! Z wyczuciem!'],
  ['Podważa piłkę przed bramkarzem…','Delikatnie i do siatki!'],
  ['Bramkarz skraca kąt. Piłka w górę…','Podcinka w sam raz!'],
  ['Piłka unosi się nad rękawicami…','Ale miękko ją przerzuca!']
 ],
 bike:[
  ['Plecy do bramki. Już się odchyla…','Przewrotka prosto do siatki!'],
  ['Piłka za plecami, nogi idą w górę…','Z przewrotki i tak celnie!'],
  ['Odrywa obie nogi od murawy…','Plecy do bramki, a tu gol!'],
  ['Odruchowo składa się do przewrotki…','To trzeba zobaczyć jeszcze raz!']
 ],
 half:[
  ['Bramkarz daleko od bramki. Próba…','Trafia z połowy boiska!'],
  ['Z samego środka? Bierze zamach…','Pięćdziesiąt metrów i celnie!'],
  ['Bramkarz się cofa, piłka leci wysoko…','Spada za nim do bramki!'],
  ['Widząc wysuniętego bramkarza, strzela…','Z połowy! Nad bramkarzem!']
 ],
 scorp:[
  ['Piłka za plecami, pięta idzie w górę…','Skorpion! I to w siatkę!'],
  ['Pochyla się nad murawą, unosi piętę…','Piętą w locie! Co za gol!'],
  ['Piłka leci za plecy. Noga w górę…','Skorpion! Kto by na to wpadł!'],
  ['Nie odwraca się, tylko unosi piętę…','Piętą znad pleców! Weszło!']
 ],
 rabona:[
  ['Noga idzie za nogę podporową…','Rabona do bramki!'],
  ['Krzyżuje nogi przed strzałem…','I jeszcze trafia z rabony!'],
  ['Układa stopę za drugą nogą…','Zza własnej nogi i celnie!'],
  ['Do piłki podchodzi z nogami na krzyż…','Rabona w meczu! Co za tupet!']
 ],
 trivela:[
  ['Układa stopę. Będzie zewniak…','Ale ją podkręca!'],
  ['Nabiega z boku, stopa lekko w bok…','Zewnętrzną częścią stopy!'],
  ['Mierzy, stopa ustawiona do triveli…','Zakręca przy słupku i wpada!'],
  ['Uderza zewnętrzną częścią stopy…','Trivela! I od razu w siatkę!']
 ],
 roulette:[
  ['Obrońca blisko. Zaczyna obrót…','Obrót, wolna droga i gol!'],
  ['Zabiera piłkę pod stopę i się obraca…','Obrońca zgubiony, piłka w siatce!'],
  ['Przy obrońcy obraca się z piłką…','Wykręca się i trafia!'],
  ['Już jest tyłem do obrońcy. Obraca się…','Jeden obrót i jest bramka!']
 ],
 heel:[
  ['Piłka za nogą. Co zrobi piętą…','Piętą do bramki!'],
  ['Zamiast się obracać, ustawia piętę…','Pięta wystarczyła!'],
  ['Piłka toczy się tuż za stopą…','Trąca piętą i jest gol!'],
  ['Odwrócony od bramki. Pięta w ruch…','Tyle wystarczyło! Gol piętą!']
 ],
 slalom:[
  ['Czwarty obrońca już do niego doskakuje…','Czterech, bramkarz i gol!'],
  ['Raz w lewo, raz w prawo. Jeszcze jeden…','Slalom aż do bramki!'],
  ['Czterech za plecami. Wychodzi bramkarz…','Bramkarza też mija! Gol!'],
  ['Piłka przy nodze, rywale ruszają po nią…','Pięciu po drodze i siatka!']
 ],
 corner:[
  ['Piłka przy chorągiewce. Bierze rozbieg…','Prosto z rzutu rożnego!'],
  ['Róg. Piłka zaczyna skręcać…','Wkręca ją do bramki z rogu!'],
  ['Z rogu mocno podkręca piłkę…','Bez niczyjej pomocy! Gol!'],
  ['Piłka z rogu leci nad rękawicami…','Nikt jej nie musnął! Gol!']
 ],
 dive:[
  ['Piłka leci za nisko na zwykłą główkę…','Szczupakiem do siatki!'],
  ['Rzuca się głową do piłki…','Główka w locie! Jest gol!'],
  ['Nisko nad murawą, skacze do przodu…','Zaryzykował i trafił głową!'],
  ['Już leci równolegle do murawy…','Ale się rzucił do tej główki!']
 ],
 bar:[
  ['Piłka pędzi wysoko, bramkarz sięga…','Od spodu poprzeczki i gol!'],
  ['Strzał pod samą poprzeczkę…','Odbija się i wpada!'],
  ['Uderza wysoko. Piłka wciąż się wznosi…','Zadźwięczało i wpadło!'],
  ['Leci na samą poprzeczkę…','Poprzeczka i za linię!']
 ],
 knuckle:[
  ['Rzut wolny. Piłka leci bez rotacji…','Zatańczyła i wpadła!'],
  ['Z wolnego leci wprost na bramkarza…','W ostatniej chwili skręca! Gol!'],
  ['Piłka z wolnego dziwnie zmienia tor…','Bramkarz zgaduje, piłka wpada!'],
  ['Krótki rozbieg. Piłka chwieje się w locie…','Piłka robi swoje! Jest gol!']
 ],
 scissors:[
  ['Piłka z boku. Składa się do nożyc…','Nożyce! Prosto w siatkę!'],
  ['Ustawia się bokiem, nogi w górę…','Z nożyc i bez przyjęcia!'],
  ['Przechyla się w bok pod piłką…','Bokiem w powietrzu! Gol!'],
  ['Piłka na wysokości biodra. Czas na skok…','Nożycami! I wpada!']
 ],
 pass:[
  ['Podnosi głowę, ktoś rusza do piłki…','Podanie w tempo! Jest gol!'],
  ['Robi się luka między obrońcami…','Jednym podaniem otwiera drogę!'],
  ['Czeka, aż kolega nabierze rozpędu…','Cała robota w tym podaniu!'],
  ['Mierzy w wolne miejsce przed kolegą…','Idealnie na dobieg! Jest gol!']
 ],
 noLook:[
  ['Patrzy w lewo, stopa ułożona w prawo…','Każdy patrzył w złą stronę!'],
  ['Wzrok na skrzydle, kolega rusza środkiem…','Bez patrzenia! Ale podanie!'],
  ['Odwraca głowę, ale piłka jeszcze stoi…','Patrzy gdzie indziej i asystuje!'],
  ['Patrzy w bok, a noga już bierze zamach…','Nabrał obronę samym wzrokiem!']
 ],
 lob:[
  ['Obrona stoi wysoko. Piłka w górę…','Za plecy obrony i jest gol!'],
  ['Kolega rusza za linię obrońców…','Podrzuca mu piłkę idealnie!'],
  ['Podważa piłkę tuż przed obrońcą…','Mija ich górą jednym podaniem!'],
  ['Piłka nad głową ostatniego obrońcy…','Asysta nad całą obroną!']
 ],
 backheel:[
  ['Kolega jest z tyłu. Pięta nisko…','Piętą prosto do strzelca!'],
  ['Piłka przy stopie, a on już tyłem…','Pięta! I po chwili gol!'],
  ['Nie ma czasu się obrócić. Trąca piętą…','Piętą otwiera drogę do gola!'],
  ['Kolega nadbiega, podanie piętą…','Jeden kontakt i po obronie!']
 ],
 long:[
  ['Bierze zamach jeszcze na własnej połowie…','Całe boisko jednym podaniem!'],
  ['Z głębi boiska wypatruje napastnika…','Z drugiego końca prosto pod nogę!'],
  ['Piłka leci nad środkiem boiska…','Jeden wykop i jest asysta!'],
  ['Z własnego pola karnego posyła piłkę…','Podanie przez całe boisko i gol!']
 ],
 cross:[
  ['Ma miejsce przy linii, dośrodkowuje…','Dośrodkowanie na gola!'],
  ['Z boku boiska podnosi głowę…','Znalazł strzelca w tłumie!'],
  ['Dośrodkowanie leci w pole karne…','Posyła ją tam, gdzie trzeba!'],
  ['Zbiega do linii i wrzuca w pole karne…','Wrzutka i świetne wykończenie!']
 ],
 save:[
  ['Strzał z bliska. Ręce już w górze…','Odruch i piłka odbita!'],
  ['Piłka leci tuż obok bramkarza…','Zdążył wyciągnąć ręce!'],
  ['Bramkarz widzi strzał w ostatniej chwili…','I jeszcze to broni!'],
  ['Mocny strzał z pola karnego…','Rękawice wytrzymały!']
 ],
 low:[
  ['Strzał sunie po ziemi do rogu…','Wyciąga ją przy samej ziemi!'],
  ['Bramkarz rzuca się nisko przy słupku…','Co za refleks przy słupku!'],
  ['Piłka śmiga tuż nad murawą…','Zgarnia ją sprzed słupka!'],
  ['Płaski strzał, bramkarz już w drodze…','Zatrzymuje płaski strzał!']
 ],
 duel:[
  ['Bramkarz wychodzi. Zostają we dwóch…','Wygrywa sam na sam!'],
  ['Napastnik się zbliża, bramkarz rusza…','Skraca kąt i broni!'],
  ['Bramkarz blisko, napastnik już strzela…','Rękawice górą w tym pojedynku!'],
  ['Sam na sam. Bramkarz nie czeka…','Co za wyczucie przy wyjściu!']
 ],
 foot:[
  ['Piłka nisko, bramkarz wysuwa nogę…','But zamiast rękawicy!'],
  ['Nie zdąży ręką. Wyciąga nogę…','Broni końcem buta!'],
  ['Strzał tuż przy bucie bramkarza…','Zdejmuje ją z drogi stopą!'],
  ['Bramkarz już siada, noga idzie w bok…','Stopa ratuje sytuację!']
 ],
 scorpSave:[
  ['Piłka nad bramkarzem. Pięty w górę…','Broni skorpionem!'],
  ['Pada do przodu, nogi idą w górę…','Piętami wyciąga strzał!'],
  ['Bramkarz składa się do skorpiona…','Pięty szybsze od rąk!'],
  ['Piłka nad plecami, sięga po nią piętą…','Pięta bramkarza! Co za parada!']
 ],
 double:[
  ['Strzał, odbita piłka i już dobitka…','Dwa strzały, dwie parady!'],
  ['Po pierwszej paradzie znów musi skakać…','Druga obrona od razu!'],
  ['Piłka wraca pod nogi rywala…','I dobitkę też zatrzymuje!'],
  ['Jeszcze nie wstał po pierwszym strzale…','Z ziemi broni po raz drugi!']
 ],
 fly:[
  ['Piłka leci pod samą poprzeczkę…','Zdejmuje ją obiema rękami!'],
  ['Strzał nad głową bramkarza, wyskok…','Przerzuca piłkę nad bramką!'],
  ['To wpada pod poprzeczkę… Bramkarz leci…','Dwie ręce i po strachu!'],
  ['Wysoko! Bramkarz odbija się od ziemi…','Wyżej od poprzeczki!']
 ],
 claw:[
  ['Strzał w okienko. Wyciąga jedną rękę…','Jedną ręką z okienka!'],
  ['Piłka leci wysoko w róg, sięga dłonią…','Wydrapuje ją spod poprzeczki!'],
  ['Daleko do piłki. Jeszcze wyciąga dłoń…','Końce palców wystarczą!'],
  ['Bramkarz już w locie, jedna ręka w górę…','Jedna rękawica i po strzale!']
 ],
 wall:[
  ['Rozkłada ręce i nogi przed strzałem…','Zasłania całą bramkę!'],
  ['Z bliska, bramkarz szeroko rozstawia nogi…','Strzał trafia w bramkarza!'],
  ['Bramkarz robi się wielki przed rywalem…','Zatrzymuje strzał z metra!'],
  ['Ręce w bok, nogi szeroko. Pada strzał…','Zamyka rywalowi drogę!']
 ],
 sweep:[
  ['Bramkarz daleko poza polem karnym…','Wybiega i kasuje akcję!'],
  ['Opuszcza pole karne, rywal też biegnie…','Bramkarz pierwszy przy piłce!'],
  ['Za polem karnym rusza po długą piłkę…','Czyści daleko przed bramką!'],
  ['Wybiega przed pole karne bez wahania…','Przecina podanie jak obrońca!']
 ],
 tackle:[
  ['Rywal się rozpędza. Będzie wślizg…','Wślizg czysto w piłkę!'],
  ['Z boku sunie w stronę piłki…','Wślizg w tempo!'],
  ['Robi wślizg, gdy rywal wyciąga nogę…','Wślizg w idealnym momencie!'],
  ['Obrońca kładzie się na murawie…','Zabiera piłkę spod nogi!']
 ],
 clear:[
  ['Piłka toczy się ku pustej bramce…','Z linii i daleko od bramki!'],
  ['Bramkarz minięty. Obrońca przy linii…','Ratuje pustą bramkę!'],
  ['Za piłką wraca już tylko obrońca…','Wybija sprzed samej linii!'],
  ['Piłka przy linii, obrońca stawia nogę…','Wybita z linii bramkowej!']
 ],
 last:[
  ['Piłka tuż przed linią. Jeszcze sięga…','Ratuje ją w ostatniej chwili!'],
  ['Piłka o krok od linii. Rzuca się…','Jeszcze zdążył wybić!'],
  ['Piłka już nad linią, noga w ruch…','Dosłownie na ostatni moment!'],
  ['O włos od gola, obrońca doskakuje…','Centymetry i bramka ocalona!']
 ],
 block:[
  ['Pada strzał, obrońca stoi na drodze…','Blok! Piłka odbita!'],
  ['Obrońca doskakuje do strzelającego…','Zastawia drogę do bramki!'],
  ['Obrońca rzuca się pod strzał…','Zatrzymuje strzał własnym ciałem!'],
  ['Obrońca obraca się przed strzałem…','Bierze ten strzał na siebie!']
 ],
 shoulder:[
  ['Biegną ramię w ramię za piłką…','Wygrywa bark w bark!'],
  ['Obrońca dochodzi do rywala z boku…','Barkiem wygrywa piłkę!'],
  ['Stykają się barkami, piłka o krok…','Utrzymuje się i zabiera piłkę!'],
  ['Obaj blisko piłki, bark przy barku…','Tak się wygrywa bez faulu!']
 ],
 step:[
  ['Podanie w bok. Obrońca robi krok…','Przecina podanie i rusza!'],
  ['Czyta zamiar rywala i rusza do piłki…','Przechwyt i od razu do przodu!'],
  ['Piłka leci w lukę. Obrońca doskakuje…','Zabiera ją i rozpędza akcję!'],
  ['Rywal otwiera stopę do podania…','Przechwyt bez zwalniania kroku!']
 ],
 air:[
  ['Obaj skaczą do wysokiej piłki…','Wygrywa główkę!'],
  ['Piłka spada między obrońcę a rywala…','Skacze najwyżej ze wszystkich!'],
  ['Obrońca nabiera rozpędu do wyskoku…','Ubiegł rywala w powietrzu!'],
  ['Rywale napierają, dośrodkowanie w górze…','Wybija rywalowi sprzed nosa!']
 ]
};

// Chances without a goal. side: the player, the player's team, the rivals or anybody.
const CHANCE_LINES=[
 {k:'post',side:'me',text:'{who} obija słupek, a piłka wraca na boisko.'},
 {k:'bar',side:'me',text:'{who} trafia w poprzeczkę. Piłka wypada za bramkę.'},
 {k:'save',side:'me',text:'{who} próbuje po ziemi. Bramkarz łapie na raty.'},
 {k:'wide',side:'me',text:'{who} szuka dalszego rogu, ale strzela obok.'},
 {k:'half',side:'me',text:'{who} strzela z połowy. Piłka mija słupek o włos.'},
 {k:'block',side:'me',text:'{who} bierze zamach. Obrońca blokuje strzał udem.'},
 {k:'duel',side:'me',text:'{who} przegrywa sam na sam. Bramkarz zgarnia piłkę.'},
 {k:'corner',side:'me',text:'{who} wrzuca z rogu. Bramkarz piąstkuje za pole karne.'},
 {k:'freekick',side:'me',text:'{who} uderza z wolnego prosto w mur.'},
 {k:'counter',side:'me',text:'{who} rusza z kontrą, ale podanie przecina wracający obrońca.'},
 {k:'offside',side:'me',text:'{who} rusza do podania o krok za wcześnie. Flaga w górze.'},
 {k:'header',side:'me',text:'{who} dochodzi do główki, ale piłka leci nad bramką.'},
 {k:'miss',side:'me',text:'{who} ma pustą bramkę, ale trafia w boczną siatkę.'},
 {k:'save',side:'me',text:'{who} strzela z ostrego kąta. Bramkarz broni stopą.'},
 {k:'wide',side:'me',text:'{who} uderza z woleja. Piłka leci obok słupka.'},
 {k:'freekick',side:'me',text:'{who} podkręca z wolnego. Piłka ląduje na górnej siatce.'},
 {k:'block',side:'me',text:'{who} strzela z bliska, ale rywal podstawia nogę.'},
 {k:'half',side:'me',text:'{who} widzi wysuniętego bramkarza. Z połowy tuż obok!'},

 {k:'post',side:'us',text:'Nasz strzał w słupek! Obrońca dopada do odbitej piłki.'},
 {k:'bar',side:'us',text:'Uderzamy w poprzeczkę. Piłka odbija się przed linią.'},
 {k:'save',side:'us',text:'Strzelamy pod poprzeczkę. Bramkarz przenosi piłkę nad nią.'},
 {k:'wide',side:'us',text:'Strzelamy z dystansu. Piłka leci wprost w bandę obok bramki.'},
 {k:'half',side:'us',text:'Próbujemy z połowy, ledwie obok dalszego słupka.'},
 {k:'block',side:'us',text:'Strzał z bliska zatrzymuje obrońca przy krótkim słupku.'},
 {k:'duel',side:'us',text:'Mamy sam na sam, ale bramkarz wygrywa pojedynek.'},
 {k:'corner',side:'us',text:'Gramy krótko z rogu. Rywal przecina podanie i wybija na aut.'},
 {k:'freekick',side:'us',text:'Z wolnego ponad murem i o włos ponad poprzeczką.'},
 {k:'counter',side:'us',text:'Mamy przewagę w kontrze, ale ostatnie podanie jest za mocne.'},
 {k:'offside',side:'us',text:'Wychodzimy za linię obrony. Sędzia gwiżdże spalonego.'},
 {k:'header',side:'us',text:'Po wrzutce główkujemy w ziemię. Piłka przeskakuje poprzeczkę.'},
 {k:'miss',side:'us',text:'Pusta bramka, a nasz strzał sunie poza słupek.'},
 {k:'save',side:'us',text:'Dochodzi do dobitki. Bramkarz łapie przy bliższym słupku.'},
 {k:'block',side:'us',text:'Zamykamy akcję strzałem, ale obrońca odbija piłkę barkiem.'},
 {k:'corner',side:'us',text:'Wrzucamy na krótki słupek. Rywal wybija głową na aut.'},
 {k:'wide',side:'us',text:'{team} próbuje z pierwszej piłki. Strzał obok bramki.'},
 {k:'counter',side:'us',text:'Mknie nasza kontra, ale obrońca dogania napastnika.'},

 {k:'post',side:'them',text:'Strzał rywali odbija się od zewnętrznej strony słupka.'},
 {k:'bar',side:'them',text:'Rywal trafia w poprzeczkę. Nasz bramkarz łapie po odbiciu.'},
 {k:'save',side:'them',text:'Rywal uderza z obrotu. Nasz bramkarz pewnie łapie.'},
 {k:'wide',side:'them',text:'Przeciwnik podkręca z dystansu i myli się o pół metra.'},
 {k:'half',side:'them',text:'Rywal strzela z połowy, tuż obok słupka. Ale ulga!'},
 {k:'block',side:'them',text:'Rywal strzela w tłum, a nasz obrońca blokuje piłkę.'},
 {k:'duel',side:'them',text:'Rywal sam na sam. Nasz bramkarz czeka i zgarnia piłkę.'},
 {k:'corner',side:'them',text:'Wrzutka rywali z rogu. Wybijamy nogą poza pole karne.'},
 {k:'freekick',side:'them',text:'Wolny dla rywali. Rykoszet od muru i piłka mija słupek.'},
 {k:'counter',side:'them',text:'Po kontrze rywali zamykamy drogę do strzału.'},
 {k:'offside',side:'them',text:'Liniowy podnosi flagę, zanim rywal przyjmie piłkę.'},
 {k:'header',side:'them',text:'Rywal główkuje z bliska w środek. Nasz bramkarz łapie.'},
 {k:'miss',side:'them',text:'Rywal ma przed sobą pustą bramkę i pudłuje z paru kroków.'},
 {k:'save',side:'them',text:'Po strzale rywali nasz bramkarz wybija piłkę na róg.'},
 {k:'block',side:'them',text:'Strzał rywali odbija się od naszego obrońcy i leci na aut.'},
 {k:'corner',side:'them',text:'Rywal za mocno dokręca z rogu. Piłka wylatuje za boisko.'},
 {k:'wide',side:'them',text:'{team} strzela po ziemi. Rykoszet i piłka mija słupek.'},
 {k:'duel',side:'them',text:'Rywal próbuje podcinki. Nasz bramkarz się nie nabiera.'},

 {k:'funny',side:'any',text:'Gołąb spaceruje po środku boiska. Wszyscy czekają.'},
 {k:'funny',side:'any',text:'Chorągiewka w rogu pęka. Liniowy biegnie po zapasową.'},
 {k:'funny',side:'any',text:'Po wybiciu piłka zostaje na dachu ławki rezerwowych.'},
 {k:'funny',side:'any',text:'Piłka wpada do otwartej torby. Sędzia czeka, aż ją wyjmą.'},
 {k:'funny',side:'any',text:'Rezerwowy odruchowo przyjmuje piłkę wrzuconą z autu.'},
 {k:'funny',side:'any',text:'Pies porywa znacznik rezerwowego i biegnie wzdłuż linii.'},
 {k:'funny',side:'any',text:'Obrońca gubi but i wraca po niego, skacząc na jednej nodze.'},
 {k:'funny',side:'any',text:'Piłka zatrzymuje się pod ławką. Trener szuka jej na kolanach.'}
];

const EPIC_LINES={
 final:[
  'Finał. Nagle słychać każdy krok…',
  'W finale takiej ciszy nie pamiętam…',
  'Cała ławka wstaje. Coś się szykuje…',
  'Już nikt na trybunach nie śpiewa…',
  'Puchar czeka, piłka jest przy nodze…',
  'Na trybunach już wszyscy stoją…',
  'Gwizdy milkną. Teraz albo nigdy…',
  'Jeszcze chwila, piłka pod stopą…'
 ],
 rain:[
  'Deszcz zalewa oczy. Piłka już blisko…',
  'Piłka przyspiesza na mokrej trawie…',
  'Koszulka mokra, a gra toczy się dalej…',
  'Woda pryska spod butów…',
  'Pada tak, że ledwo widać linie…'
 ],
 snow:[
  'Śnieg sypie prosto w oczy…',
  'Na śniegu widać każdy krok…',
  'Piłka sunie po białej murawie…',
  'Spod korków sypie się śnieg…',
  'Z białej murawy znika ostatnia linia…'
 ],
 fog:[
  'Dalsza trybuna znika we mgle…',
  'Słychać kroki. Ktoś wybiega z mgły…',
  'Za piłką już tylko mleko…',
  'Z mgły wyłania się piłka…',
  'Mgła gęstnieje, gra toczy się dalej…'
 ],
 replay:[
  'Jeszcze raz, tym razem zza bramki…',
  'Z tej strony widać więcej…',
  'Spójrz, kiedy rusza do piłki…',
  'Teraz widać, ile tu jest miejsca…',
  'Zobacz, od czego to się zaczyna…',
  'W zwolnieniu widać każdy ruch…',
  'Popatrz, gdzie w tej chwili jest piłka…',
  'W meczu to trwa ułamek sekundy…'
 ],
 kid:[
  'Za bramką tylko płot i pole…',
  'Gram, póki widać piłkę…',
  'Za linią kibicuje mi tylko pies…',
  'Czy ktoś kiedyś przyjdzie na mecz…',
  'Przeciskam się przez dziurę w płocie…',
  'Kiedyś pokażę wam, jak gram…'
 ],
 star:[
  'A tu za bramką cały sektor!',
  'A tu aż jasno od reflektorów!',
  'Posłuchaj, jak mnie tu witają!',
  'Spójrz, nie ma wolnych miejsc!',
  'Dziś wychodzę prosto z tunelu!',
  'No to patrzcie, zaczynamy!'
 ],
 legend:[
  'Chodź, zagramy jeszcze chwilę.',
  'Podaj mi tak, jak umiesz.',
  'Tu wciąż chce mi się grać.',
  'Masz piłkę. Pokaż, jak lubisz grać.',
  'Spokojnie, mamy całe boisko.',
  'Pokaż mi, gdzie tu się gra.',
  'Jeszcze nie chowaj piłki.',
  'Jutro też tu przyjdę.'
 ]
};
