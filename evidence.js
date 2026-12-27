// How sure we are. Grades: Proven, Probable, Possible, Unresolved, Disproven. Every link starts unproven.
// GRADES[child][f|m] = [grade of the link to that parent, why, best next record]. Anyone not listed is ungraded, so treat as unproven.
const LEVELS=['Proven','Probable','Possible','Unresolved','Disproven'];
const NOTICE='Josef’s printed death notice of 1923, read from the image, lists this person “als Kinder”, as his child.';
const NOTICEM='The 1923 notice names “Gisela Dawid” as the widow and this person among the children. It does not say outright that she was the mother.';
const IDXB='Only an index entry for the birth and family memory. The original page has not been seen.';
const LET='Rests on the Yichus letter alone, a family copy made after 1937.';
const NEXTL='An independent rabbinic source: a printed approbation, a community register or a gravestone.';
const GRADES={
 mel:{f:['Proven','Family photographs, the wedding papers and the family’s own first-hand knowledge. No birth certificate is shown, because this is a living generation.',''],m:['Proven','As for his father.','']},
 sid:{f:['Proven','Family photographs, the wedding papers and the family’s own first-hand knowledge. No birth certificate is shown, because this is a living generation.',''],m:['Proven','As for his father.','']},
 sam:{f:['Proven','Two independent documents, both read from the image. The 1931 marriage certificate has “Grooms parents--Josef”, and Josef’s 1923 death notice lists Samuel Dawid among his children. His gravestone adds “son of Yosef”.',''],m:['Proven','The marriage certificate names her “Gisella Sokol”. The 1931 wedding invitation names “Mrs. Gittel David” as the groom’s mother. The 1923 notice has Gisela Dawid as Josef’s widow.','']},
 miriam:{f:['Proven','Three documents, read from the image: “Brides parents--Hersch” on the 1931 marriage certificate, Tzvi Wolf on the wedding invitation, and “daughter of R. Tzvi Hersh” on her gravestone. Hersch and Tzvi are the German and Hebrew forms of one name.',''],m:['Proven','The marriage certificate has “Rebecca Keller”. In 1923 her mother wrote to her from Sokoliki, signing with initials that fit Rivka, and sent greetings to “uncle Keller”.','']},
 josef:{f:['Possible','One source: Hilda, Josef’s granddaughter, as written in the family notebook. Josef also named a son Mendel Chaim. The cemetery entry that seemed to confirm it may be for another man. His death record of 1923 has been read, and does not name his parents.','Josef’s gravestone, or a birth or marriage record from Kuczurmik or Zastavna'],m:['Possible','One source: Hilda, in the family notebook. Josef’s death record of 1923 does not name his parents.','A birth or marriage record for Josef, from Kuczurmik or Zastavna']},
 mendelchaim:{f:['Unresolved','Only his surname is known. The notebook has a question mark for his first name.','A birth or death record for Mendel Chaim, from Zastavna or the villages around it'],m:['Possible','One line in the family notebook.','A birth or death record for Mendel Chaim, from Zastavna or the villages around it']},
 gisella:{f:['Proven','Her 1933 civil death record, read from the image, has “Naftalie Sokal”. Her son gave the information. The cemetery register, seen only as quoted in the 2023 report, has “Gitil bat Naftaly”. Caution: her son may be behind both.','Her own birth record, Kolomyia, October 1866'],m:['Probable','The same death record has “Reveca Sokal”, and the 1891 marriage record of Gabriel, her brother by the notebook, names his mother “Riwa”. The maiden name is unsettled: the genealogist reported Wieselberg, and Gabriel’s record looks like “Rieselberg”.','The Kolomyia records in the family’s Ancestry tree']},
 fsokal:{f:['Probable','Indirect but consistent. Hilda said Naftali had a sister Esther, and the letter names Esther’s father. Index entries show Gabriel’s sons as Naftali, Saul Ahron and Rubin, close to the letter’s line. Against: the letter says Shmuel, not Saul, Hilda was wrong on another point, and it depends on Gabriel being Gisella’s brother, which his 1891 marriage record supports.','Naftali’s own death record, which may name his father']},
 rivkaw:{f:['Possible','Reported by the genealogist in January 2023. The record has not been seen for this site.','The Kolomyia record in the family’s Ancestry tree']},
 shmuela:{f:['Possible','The Yichus letter, read from a photograph, plus one index entry for a great-grandson called Rubin.','A record of Shmuel or Shaul Aharon Sokal naming his father, from Kolomyia or Gwoździec'],m:['Possible',LET+' It does not give her name.',NEXTL]},
 tzvi:{f:['Unresolved','A question mark on the family chart of 2000.','Tzvi’s birth or marriage record, from the Turka or Lutowiska registers'],m:['Possible','The family chart of 2000. The 1923 letter mentions an uncle Salomon and an uncle Moses Krupka, which fits.','Tzvi’s birth or marriage record, from the Turka or Lutowiska registers']},
 charnak:{f:['Possible','The family chart of 2000, with no first name.','The Krupka letters, or Charna’s own marriage record']},
 rivka:{f:['Probable','Beatrice Rubenstein’s account and Sid’s notes agree, and Rivka’s initials in 1923 fit “daughter of Yeshaya”. The marriage certificate proves the surname Keller only.','Rivka’s birth or marriage record, from the Turka or Lutowiska registers'],m:['Possible','Family accounts written in 2000. Later American records of relatives use the surname Kupferberg.','Rivka’s birth record, or an American death certificate for one of her brothers']},
 dkatz:{f:['Unresolved',LET,NEXTL],m:['Unresolved',LET,NEXTL]},mmkatz:{f:['Unresolved',LET,NEXTL]},
 dmoshe:{f:['Unresolved',LET+' His surname could not be read.',NEXTL],m:['Unresolved',LET,NEXTL]},dyoshel:{f:['Unresolved',LET,NEXTL]},
 shmuelk:{f:['Unresolved',LET,NEXTL],m:['Unresolved',LET,NEXTL]},
 dmoshetaz:{f:['Unresolved',LET,NEXTL]},yosefm:{f:['Unresolved',LET,NEXTL],m:['Unresolved',LET+' That she was his mother is assumed.',NEXTL]},
 yehudak:{f:['Unresolved',LET+' The letter also makes him a son-in-law of R. Binyamin Slonik, who died about 1620. That is too early to be right as written.',NEXTL]},
 yoshel:{f:['Unresolved',LET,NEXTL],m:['Unresolved',LET,NEXTL]},dshach:{f:['Unresolved',LET,NEXTL]},
 yonah:{f:['Unresolved','From user-submitted trees online. The original sources have not been checked.',NEXTL]},shach:{f:['Unresolved','From user-submitted trees online. The original sources have not been checked.',NEXTL]},
 naftali:{f:['Proven',NOTICE,''],m:['Proven','His 1920 marriage record, read from the image, calls him the son of “Gittel Sokal”. He reported her death in 1933 and signed the record. The 1923 notice agrees.','']},
 saul:{f:['Proven',NOTICE,''],m:['Probable',NOTICEM,'His Kolomyia registration, in the Ancestry tree']},
 netti:{f:['Proven',NOTICE,''],m:['Probable','Her 1920 marriage record, read from the image, names her parents as Josel Dawid and Gitel, born Sokal. The 1923 notice agrees.','A saved copy of the page, to show the words here']},
 mendel:{f:['Proven',NOTICE,''],m:['Probable',NOTICEM,'His birth record']},
 hilda:{f:['Probable','The 1923 notice lists Hilda Sokal as a grandchild, and an index entry has her as a child of Dr. Sigmund Sokal.','Birth record, 1922, no. 86']},
 marta:{f:['Probable','The 1923 notice lists Martha Fuhrmann as a grandchild, and an index entry has her as a child of Dr. Israel Fuhrmann.','Birth record, 1921, no. 797']},
 uzi:{f:['Probable',IDXB,'Birth record, 1926, no. 623']},
 jochevet:{f:['Possible','The notebook, from Hilda, calls her Josef’s sister. Her sons’ marriage records say she was born David. They were born in Kuczurmik, where Josef had land, and one was named Mendel Chaim. No record names her own parents.','Her marriage or death record'],m:['Possible','One source: Hilda, in the family notebook.','Her marriage or death record']},
 leib:{f:['Probable','His 1922 marriage record, read from the image, names his father as Nechemias Zucker.','A saved copy of the page, to show the words here'],m:['Probable','The same record gives his mother’s maiden name as David.','A saved copy of the page, to show the words here']},
 mendelz:{f:['Probable','His 1924 marriage record, read from the image, names his father as Nechemias Zucker.','A saved copy of the page, to show the words here'],m:['Probable','The same record gives his mother’s maiden name as David.','A saved copy of the page, to show the words here']},
 chezkel:{f:['Probable','His 1928 marriage record, read from the image, names his father as Nechemias Zucker.','A saved copy of the page, to show the words here'],m:['Probable','The same record gives his mother’s maiden name as David.','A saved copy of the page, to show the words here']},
 gabriel:{f:['Probable','The notebook calls him Gisella’s brother and his wife Sheindel Feige. His 1891 marriage record, read from the image, names that wife and says he was born in Kolomea, “Sohn des Naftali Sokal”. Gisella’s father had the same name and she was born in the same town. No record yet says outright that the two were brother and sister.','His birth record, Kolomyia, or Naftali’s death record'],m:['Probable','The same marriage record names his mother “Riwa”. Gisella’s death record has “Reveca”, another form of Rivka.','His birth record, Kolomyia']},
 esther:{f:['Probable','The Yichus letter says so. Her granddaughter Fanny wrote it out.','Esther’s death or marriage record']},
 shalom:{m:['Probable','The Yichus letter, written out by his daughter.','His death record, March 1937']},
 fanny:{f:['Probable','She names him as her father in the letter. Her 1920 marriage record, read from the image, calls her the daughter of Schulim Schwarz and Czarna, born Menczel.','A saved copy of the page, to show the words here']}
};
// Links that passed. Each has a crop of the words relied on.
const PROOFS=[
 {t:'Sam was the son of Josef David and Gisella Sokal',a:'marcert',c:'The certificate names both sets of parents',w:['Marriage certificate, New York, 23 August 1931: “Grooms parents--Josef … Gisella Sokol”','Death notice, Cernăuți, 21 February 1923: “Samuel Dawid”, among the names marked “als Kinder”, with Gisela Dawid as widow','Wedding invitation, 1931: “Mrs. Gittel David” for the groom’s side','Gravestone: שמואל בר יוסף, Samuel son of Yosef'],x:'None on parentage. His age varies by up to four years between papers.'},
 {t:'Josef’s children were Sigmund, Saul, Samuel, Mendel and Jeanette',a:'deathnotice',c:'The five children, the widow, and the in-laws and grandchildren',w:['Death notice, 1923: “Dr. Sigmund Sokal, Saul Dawid, Samuel Dawid, Mendel Dawid, Jenette Fuhrmann, als Kinder”','Sam’s own key to the 1912 family portrait names the same five'],x:'Sigmund used his mother’s surname. The notice still counts him as a child.'},
 {t:'Gisella was the daughter of Naftali Sokal, and was born in Kolomyia',a:'gisella1933',c:'Entry 1651: parents “Naftalie Sokal, Reveca Sokal”',w:['Civil death record, Cernăuți, 1933, no. 1651: born “Kolomyja (Polonia) 10 Octombrie 1866”, parents “Naftalie Sokal, Reveca Sokal”, husband “Iosif David decedat”','Cemetery register, as quoted in the 2023 report: “Gitil bat Naftaly”'],x:'The notebook first says Gabriel, then crosses it out. The birthplace rests on this one record. Her mother stays Probable, because only this record names her directly. Gabriel’s 1891 marriage record names his mother “Riwa”, which agrees.'},
 {t:'Miriam was the daughter of Tzvi Hirsh Wolf and Rivka Keller',a:'marcert',c:'The last line gives the bride’s parents',w:['Marriage certificate, 1931: “Brides parents--Hersch … Rebecca Keller”','Wedding invitation, 1931: “Mr. and Mrs. Tzvi Wolf”','Gravestone: מרים בת ר׳ צבי הערש, Miriam daughter of R. Tzvi Hersh'],x:'She is “Marion” on the certificate. The address, 751 East 5th Street, matches the bride’s address on the invitation.'}
];
// Everyone the Yichus letter names. [name, what the letter says, id in the tree or null, note]
const LETTER=[
 ['Shmuel Aharon','Father of Esther, son of R. Reuven Sokal','shmuela','The civil records of his likely grandsons use Saul Aron.'],
 ['R. Reuven Sokal','“The famous”, son-in-law of R. Menachem Mendel Katz','reuven',''],
 ['R. Menachem Mendel Katz','Son of R. Shmuel Katz, son-in-law of R. Moshe','mmkatz',''],
 ['R. Shmuel Katz','Son of R. Yehuda Aryeh Katz','shmuelk',''],
 ['R. Yehuda Aryeh Katz','Son of R. Yonah Nachum','yehudak',''],
 ['R. Yonah Nachum','Brother of the Shach','yonah','A real person. His link to this family is not confirmed.'],
 ['The Shach','Brother of Yonah Nachum, father-in-law of R. Meinish','shach','A real person. His link to this family is not confirmed.'],
 ['R. Meinish','Son-in-law of the Shach','meinish',''],
 ['R. Yoshel of Lwów','Son of R. Meinish','yoshel',''],
 ['R. Moshe','Head of a rabbinical court, son-in-law of R. Yoshel','rmoshe','His surname and town could not be read.'],
 ['R. Yosef','Son of R. Moshe, who took over his seat','yosefm',''],
 ['R. Moshe, grandson of the Taz','Maternal grandfather of R. Shmuel Katz','rmoshetaz',''],
 ['The Taz','Grandfather of that R. Moshe',null,'A real person. Not placed in the tree, because the letter skips the generation between them.'],
 ['The Mas’at Binyamin','Father-in-law of R. Yehuda Aryeh Katz',null,'R. Binyamin Slonik, a real person who died about 1620. Not placed in the tree, because the dates do not fit.'],
 ['R. Yaakov Sokal','Grandson of Shmuel Aharon, head of a court',null,'Not placed in the tree, because the letter does not name his parent. The town could not be read with confidence.'],
 ['Yosef Friedman','Grandson of Shmuel Aharon, of Gwoździec near Kolomyia',null,'Not placed in the tree, because the letter does not name his parent. The surname is a guess.'],
 ['Esther','Mother of Shalom Schwartz','esther','Probable. Hilda’s interview also names her.'],
 ['Shalom Schwartz','Fanny’s father','shalom','His life is confirmed by other papers. His descent from the Sokals is probable.'],
 ['Fanny (Tzipora) Sokal','Wrote the letter out','fanny','Confirmed as Sigmund’s wife by the 1923 notice.']
];
// Not in the tree as fact. [claim, grade, why we think so, caution, what would settle it]
const LEADS=[
 ['The grandfather was Shaul Aharon, not Shmuel Aharon','Possible','Gisella and Gabriel each had a son Saul Aron in 1888. The Yichus letter may have been copied with the wrong name.','The letter clearly reads Shmuel. The two boys may have been named after someone else.','Naftali’s or Esther’s death record, naming their father'],
 ['The grave dated 1926 belongs to a Mendel David, not to Josef','Possible','The 1926 death index has a Mendel David, no. 219, and no Josef.','The month is estimated from the entry number. The cemetery register does say Josef.','A photograph of Area 117, parcel 32C, plot 183'],
 ['Josef died in 1926','Disproven','The cemetery register gives 21 May 1926 for a Josef Dawid, son of Menachem Mendel.','The printed notice of 21 February 1923 names his wife and children, and the 1933 record calls him already dead. The entry must be a mistake or another man.','Settled for our Josef. The grave is still open'],
 ['Israel Dawid of 6 Pruthgasse was a relative of Josef','Possible','He kept a restaurant one door from 7a, in the 1909 and 1914 address books.','Only the surname and the street. Dawid was a common name in the city.','His 1901 marriage to Beile Kosiner may name his parents, if it is the same Israel'],
 ['Josef is also the beer dealer at 18 Kuczurmarerstrasse','Possible','A Josef Dawid sold beer there in both 1909 and 1914, and our Josef kept a pub.','In 1914 he and the owner of 7a are listed separately. The family has Josef in Zuczka until after 1912.','Trade licences or the 1913 census sheets'],
 ['Josef’s father was the Mendel David in the Radautz registers','Unresolved','Radautz has several men called Litman Mendel David.','The ones opened are a boy who died at four, a baby and a man who registered his marriage in 1905. None can be Josef’s father. Josef’s death record puts his birth in Kuczurmik, not Radautz.','A record that names Josef’s father'],
 ['Dawid Sokal the banker was a relative','Possible','He ran the exchange house Sokal & Michel in 1909. The family remembered Gabriel as the banker, and the books call Gabriel a merchant.','Only a shared surname in the same city.','Dawid Sokal’s marriage or death record'],
 ['“Luci” Sokal was Sima Lea, who married Hirsch Edelstein in 1904','Possible','She is the only daughter of Gabriel found alive after infancy.','Nothing seen links the two names.','The 1904 marriage record'],
 ['Naftali Hersch Sokal, who finished school in 1905 and went on to law, was Josef’s son Sigmund','Probable','He was 19 in 1905. Sigmund was 47 in November 1933, a lawyer, and registered as Naftali Sokal.','Seen only in an index. Gabriel had a son Naftali too, but he was 18 in 1900.','The school’s 1905 register, for his father’s name'],
 ['Saul Sokol, doorman at 23 Zece Mai in 1936, was Saul David','Possible','Saul was registered at birth as Saul Aron Sokol.','The family says he kept a grocery on Pruthgasse, and he used the name David in 1923.','A police or residence register for 1936'],
 ['The Wieselbergs owned houses in Kolomyia in 1818','Unresolved','A web search result says that Froim, Malia and David Wieselberg are in the 1818 homeowners list.','The page itself could not be opened, so nothing has been read. No link to Gabriel Wieselberg is known.','Open the list by hand and read the entries'],
 ['Tzvi Hirsh Wolf died in 1917','Disproven','A Hersh Wolf of Łopuszanka died that year, in the Turka registers.','Our Tzvi sent greetings in February 1923.','Settled. He was a different man']
];
// What was searched, so that nobody repeats it or reads too much into a blank
const CHECKED=[
 ['Index to the Czernowitz registers (GeneaSearch)','December 2026. Exact surname searches, all years: David (266 entries), Dawid (129), Dawer (51), Sokal (102), Sokol (21), Wieselberg (15), Menzel (0).','No marriage of Josef and Gisella under any of these spellings, and no birth of their children. Other spellings were not tried. The original pages were not seen.'],
 ['Czernowitz address books','1898, 1909, 1914, 1927 and 1936, typed copies. Searched by surname, and by the family’s street addresses.','No Josef David in 1898. No scans of the printed books were checked.'],
 ['List of deportations from Czernowitz, 1942','Searched for David, Fuhrmann, Sokal and Sokol.','None of the family. Mendel and Saul were deported in 1941, which this list does not cover.'],
 ['Kolomyia pages at JewishGen KehilaLinks','The surname-origins and resources pages.','The archives hold Jewish births for 1865 and later. No individual records there.'],
 ['Czernowitz death register, original pages (FamilySearch)','December 2026. Vol. XX, pages 185 and 190 only, for entry no. 85 of 1923.','Josef’s entry found and read. It does not name his parents. No other pages were searched.'],
 ['Czernowitz marriage register, original pages (FamilySearch)','December 2026. Vol. VII, images 661 and 667 only, for entry no. 33 of 1891.','Gabriel Sokal’s entry found and read. It names his parents. No other pages were searched.'],
 ['Czernowitz marriage registers, original pages (FamilySearch)','December 2026. Entries 1920 no. 114 and no. 257, 1922 no. 370, 1924 no. 267 and 1928 no. 21.','The marriages of Jeanette, of Sigmund, and of three sons of Jochevet and Nechemiah Zucker, found and read. Sigmund’s names only his mother. The others name both parents.'],
 ['Not checked yet','The other original registers at FamilySearch. JewishGen’s databases. The Czernowitz censuses of 1869, 1880 and 1890. The registers of Kolomyia, Gwoździec, Zastavna, Turka and Lutowiska. Yad Vashem.','A blank on this site says nothing about these.']
];
