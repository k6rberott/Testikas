"use strict";

const moodulid = [{
  id: "maa",
  nimi: "Maa ja kaardid",
  tunnid: [
    ["Maa kuju", "Maa on peaaegu kerakujuline. Pooluste juures on ta pisut lapikum. Maapind paistab meile tasane, sest näeme korraga vaid väikest tükki väga suurest Maast.", "Kera on ümmargune igast küljest.", "gloobus"],
    ["Gloobus", "Gloobus on Maa vähendatud mudel. Sellel näed mandreid ja ookeane ning saad mudelit pöörates uurida ka teist külge.", "Sinine tähistab vett. Roheline tähistab maismaad.", "gloobus"],
    ["Poolkerad", "Ekvaator on kujuteldav joon, mis jagab Maa põhja- ja lõunapoolkeraks. Nullmeridiaan ja selle vastas olev 180° meridiaan jagavad Maa ida- ja läänepoolkeraks.", "Kollane joon on ekvaator. Roosa joon on nullmeridiaan või selle vastasmeridiaan.", "jooned"],
    ["Atlas", "Atlas on kaartide kogu. Sisukord aitab leida sobiva kaardi. Nimerregister aitab otsida kohta nime järgi. Näiteks Eesti asukoha leidmiseks vali Euroopa kaart.", "Maailm → Euroopa → Eesti", "atlas"],
    ["Leppemärgid", "Leppemärk on kaardil kasutatav sümbol, joon või värv. Legend selgitab märkide tähendust. Vaata alati selle kaardi legendi, mida parajasti kasutad.", "Selle õppemooduli kaardi legend", "legend"],
    ["Kaardi lugemine", "Alusta kaardi pealkirjast ja vaata siis legendi ning ilmakaari. Kui põhjasuund on üles, jääb ida paremale, lõuna alla ja lääs vasakule.", "Põhi ↑ · Ida → · Lõuna ↓ · Lääs ←", "ilmakaared"],
    ["Mõõtkava", "Mõõtkava näitab, kui palju on tegelikke vahemaid kaardil vähendatud. Mõõtkavas 1 : 100 000 vastab 1 cm kaardil 100 000 cm-le ehk 1 km-le looduses. Kui kaardil on vahe 3 cm, on tegelik sirgjooneline vahe 3 km.", "0 km ━ 1 km ━ 2 km", "moot"]
  ],
  missioonid: [
    { nimi: "Sinise planeedi avastaja", kirjeldus: "Uuri Maa kuju, gloobust ja poolkerasid.", teemad: [0, 1, 2] },
    { nimi: "Kaardijälgede otsija", kirjeldus: "Leia õige kaart ja tunne ära leppemärgid.", teemad: [3, 4, 5] },
    { nimi: "Vahemaade meister", kirjeldus: "Arvuta kaardilt tegelikke vahemaid.", teemad: [6] }
  ],
  kusimused: [
    ["kuju1",0,"Millise kujuga on Maa?",["Peaaegu kerakujuline","Lame nagu paber","Kuubikukujuline"],"Maa on peaaegu kera, pooluste juures pisut lapik."],
    ["kuju2",0,"Miks tundub maapind meie ümber tasane?",["Näeme korraga väga väikest osa Maast","Maa koosneb lamedatest plaatidest","Öösel muutub Maa lamedaks"],"Maa on nii suur, et väikese ala kumerust on raske märgata."],
    ["glo1",1,"Mis on gloobus?",["Maa vähendatud mudel","Eesti teede kaart","Raamat kaartidega"],"Gloobus kujutab tervet Maad kerakujulise mudelina."],
    ["glo2",1,"Kuidas uurid gloobuse varjatud külge?",["Pööran gloobust","Vaatan legendi","Mõõdan joonlauaga"],"Mudelit pöörates ilmub nähtavale teine külg."],
    ["pool1",2,"Millisteks poolkeradeks jagab ekvaator Maa?",["Põhja- ja lõunapoolkeraks","Ida- ja läänepoolkeraks","Mere- ja maismaapoolkeraks"],"Ekvaatorist põhja jääb põhjapoolkera, lõunasse lõunapoolkera."],
    ["pool2",2,"Millisel poolkeral asub Eesti ekvaatori suhtes?",["Põhjapoolkeral","Lõunapoolkeral","Täpselt ekvaatoril"],"Eesti asub ekvaatorist põhja pool."],
    ["pool3",2,"Mis jagab Maa ida- ja läänepoolkeraks?",["Nullmeridiaan koos 180° meridiaaniga","Ekvaator","Põhjapolaarjoon"],"Nullmeridiaan ja selle vastasmeridiaan moodustavad koos ringi ümber Maa."],
    ["atlas1",3,"Mis on atlas?",["Kaartide kogu","Ilmakaarte loend","Ühe jõe pilt"],"Atlases on mitu kaarti."],
    ["atlas2",3,"Milline kaart sobib Eesti asukoha leidmiseks Euroopas?",["Euroopa kaart","Austraalia teede kaart","Tallinna linnakaart"],"Euroopa kaart näitab Eestit koos teiste Euroopa riikidega."],
    ["margid1",4,"Kust leiad kaardi leppemärkide tähendused?",["Legendist","Mõõtkavast","Põhjasuuna noolest"],"Legend seletab kaardi märke ja värve."],
    ["margid2",4,"Mis aitab kaardil linna väikese märgiga kujutada?",["Leppemärk","Poolkera","Ekvaator"],"Leppemärgid aitavad päris kohti kaardil lihtsalt näidata."],
    ["suund1",5,"Kui põhjasuund on kaardil üles, kus asub ida?",["Paremal","Vasakul","All"],"Põhja üles pööratud kaardil jääb ida paremale."],
    ["suund2",5,"Milline ilmakaar on põhja vastas?",["Lõuna","Ida","Lääs"],"Põhi ja lõuna on vastassuunad."],
    ["moot1",6,"Kaardil vastab 1 cm looduses 1 km-le. Kui pikk on 4 cm looduses?",["4 km","40 km","400 m"],"Korruta 4 korda 1 km. Saad 4 km."],
    ["moot2",6,"Kaardil vastab 1 cm looduses 2 km-le. Kui pikk on 3 cm looduses?",["6 km","5 km","3 km"],"Kolm korda 2 km on 6 km."],
    ["moot3",6,"Mitu kilomeetrit looduses on 1 cm kaardil mõõtkavas 1 : 100 000?",["1 km","10 km","100 km"],"100 000 cm on 1 000 m ehk 1 km."],
    ["moot4",6,"Kaardil vastab 1 cm looduses 500 m-le. Kui pikk on 2 cm looduses?",["1 km","2 km","500 m"],"Kaks korda 500 m on 1 000 m ehk 1 km."]
  ]
}];
