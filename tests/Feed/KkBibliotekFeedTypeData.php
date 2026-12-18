<?php

declare(strict_types=1);

namespace App\Tests\Feed;

/**
 * Trimmed capture of https://bibliotek.kk.dk/api/v1/events taken 2026-10-01.
 *
 * Ten real events, reduced to the fields the mapper reads. Two rows were
 * adjusted because the live API held no example on capture day: f06c4d9f has
 * `all_day` forced to true, and 304f8873 has its (empty) `external_data` key
 * removed. Fixed "now" is {@see self::NOW}, so the past-drop and window
 * behaviour is deterministic.
 *
 * Coverage by uuid prefix:
 *   3d291d97 free, screen_names, empty external_data
 *   36653d51 single price (60), external_data url
 *   35f8027b price range (35-75)
 *   7df0666e no ticket_categories
 *   f06c4d9f all_day true
 *   7268dc5f state Occurred, starts in the future
 *   304f8873 no external_data key
 *   c015722d single price (40), two screen_names, external_data url
 *   5099fd74 price range (30-75), external_data url, 19 days ahead
 *   579beb48 far-future single price (outside any 30 day window)
 */
class KkBibliotekFeedTypeData
{
    public const string HOST = 'https://bibliotek.kk.dk';
    public const string SOURCE = 'KK Bibliotek';
    public const string NOW = '2026-10-01T09:00:00+02:00';

    /**
     * @return list<array<string, mixed>>
     */
    public static function events(): array
    {
        return json_decode(self::EVENTS_JSON, true, 512, JSON_THROW_ON_ERROR);
    }

    private const string EVENTS_JSON = <<<'JSON'
[
    {
        "uuid": "3d291d97-22b3-45ec-9fcd-bd85ee3437eb",
        "title": "Strik & Lyt",
        "description": "Læn dig tilbage, slå ørerne ud og lad hænderne arbejde. Vi læser højt, mens I strikker.",
        "url": "https://bibliotek.kk.dk/husum-bibliotek/arrangementer/faellesskaber/strik-lyt/2026-10-01",
        "image": {
            "url": "https://bibliotek.kk.dk/sites/default/files/styles/event_api_scaled/public/2026-07/Strik%20%26%20Lyt%20-Webcover_0.jpg?itok=4bbEBbl4"
        },
        "state": "Active",
        "all_day": false,
        "date_time": {
            "start": "2026-10-01T10:00:00+02:00",
            "end": "2026-10-01T11:00:00+02:00"
        },
        "branches": [
            "Husum Bibliotek"
        ],
        "address": {
            "locationType": "physical",
            "location": "Stuelokalet",
            "street": "Frederikssundsvej 290",
            "zip_code": 2700,
            "city": "Brønshøj",
            "country": "DK"
        },
        "categories": [
            "Fællesskaber"
        ],
        "audiences": [
            "Voksne"
        ],
        "ticket_categories": [
            {
                "uuid": "0c35e234-74f7-43bb-91f9-920076730597",
                "title": "Ingen tilmelding",
                "price": {
                    "currency": "DKK",
                    "value": 0.0
                }
            }
        ],
        "body": "<h2>Strik &amp; Lyt</h2><p>Tag dit strikketøj, hækletøj eller andet krea-projekt med på biblioteket. Vi anbefaler håndarbejdsbøger og læser højt af romaner og noveller, mens I strikker.</p><p>&nbsp;</p><h3>Praktisk information</h3><ul><li data-list-item-id=\"e788015dbbed2b3184eba8db065567dbf\">Vi mødes i stuelokalet.&nbsp;</li><li data-list-item-id=\"e03ca22ddbb7054a1ad679dd07ee0b91f\">Der vil være kaffe og te.&nbsp;</li><li data-list-item-id=\"e4147a937f24c428d214ef4f069c76bef\">Det er gratis at deltage og kræver ingen tilmelding.&nbsp;</li></ul>",
        "external_data": {},
        "screen_names": [
            "husumbib_screen01"
        ]
    },
    {
        "uuid": "36653d51-3f1e-4e99-9eb4-476ef5f6a2b1",
        "title": "Babyrytmik, 3-9 mdr",
        "description": "Babyrytmik er supergodt for dig og dit barn",
        "url": "https://bibliotek.kk.dk/bibliotekshuset/arrangementer/born-og-unge/babyrytmik-3-9-mdr/2026-10-01",
        "image": {
            "url": "https://bibliotek.kk.dk/sites/default/files/styles/event_api_scaled/public/2024-09/Babyrytmik.png?itok=nbaAG7RS"
        },
        "state": "Active",
        "all_day": false,
        "date_time": {
            "start": "2026-10-01T11:30:00+02:00",
            "end": "2026-10-01T12:15:00+02:00"
        },
        "branches": [
            "Bibliotekshuset"
        ],
        "address": {
            "locationType": "physical",
            "location": "Kælderen",
            "street": "Rodosvej 4",
            "zip_code": 2300,
            "city": "København S",
            "country": "DK"
        },
        "categories": [
            "Børn og unge"
        ],
        "audiences": [],
        "ticket_categories": [
            {
                "uuid": "74c3ecdc-0dea-4e46-a01e-b635c9cf64aa",
                "title": "billet (1 voksen + 1 barn)",
                "price": {
                    "currency": "DKK",
                    "value": 60.0
                }
            }
        ],
        "body": "<p>Giv dit barn en god start på livet og få selv lidt sved på panden.</p><p>Der er fokus på de 3 primær sanser som danner grundlag til al videreudvikling. Det er en fantastisk måde at styrke forbindelsen mellem dig og din baby, samtidig med at i begge kan have det sjovt.<br>Du skal tage et tæppe med, som dit barn kan lægge på.</p><p>Det anbefales at børnene er mellem 3-9 måneder den første gang I kommer.</p><p>Babyrytmikken ledes af motorikvejleder Pia Eksempel.&nbsp;</p><p><a href=\"https://example.org/\">Læs mere om Pia</a><br><br>&nbsp;</p><p>&nbsp;</p><p>&nbsp;</p><p><br>&nbsp;</p>",
        "external_data": {
            "url": "https://billetto.dk/e/babyrytmik-3-9-mdr-billetter-1962136?bref=eyJzIjoib3JnYW5pc2VyIiwibSI6InNoYXJlIiwiYyI6Im1hbmFnZV92aXNpdCIsImNvIjoiMSIsInQiOjE3ODMwNjE4MzR9"
        },
        "screen_names": []
    },
    {
        "uuid": "35f8027b-16b7-4fd9-a463-d2436fc46f22",
        "title": "Fællesspisning torsdag i FLOK ",
        "description": "Kom forbi caféen i BIBLIOTEKET, og få lækker vegetarisk mad til en hyggelig fællesspisning\r\nDer er sommerlukket og vi starter op igen torsdag den 13. august.",
        "url": "https://bibliotek.kk.dk/biblioteket-rentemestervej/arrangementer/faellesskaber/faellesspisning-torsdag-i-flok/2026-10-01",
        "image": {
            "url": "https://bibliotek.kk.dk/sites/default/files/styles/event_api_scaled/public/2024-09/F%C3%A6llesspisning.jpg?itok=J-x9PZwg"
        },
        "state": "Active",
        "all_day": false,
        "date_time": {
            "start": "2026-10-01T17:00:00+02:00",
            "end": "2026-10-01T19:00:00+02:00"
        },
        "branches": [
            "BIBLIOTEKET Rentemestervej"
        ],
        "address": {
            "locationType": "physical",
            "location": "FLOK i stueetagen",
            "street": "Rentemestervej 76",
            "zip_code": 2400,
            "city": "København NV",
            "country": "DK"
        },
        "categories": [
            "Fællesskaber"
        ],
        "audiences": [],
        "ticket_categories": [
            {
                "uuid": "d2f1ef67-e871-4b9f-862b-1b6ef2440202",
                "title": "Voksne",
                "price": {
                    "currency": "DKK",
                    "value": 75.0
                }
            },
            {
                "uuid": "9920a0f5-ec6b-4d60-a8cd-0aa4f1033f3f",
                "title": "Børn (3-12 år)",
                "price": {
                    "currency": "DKK",
                    "value": 35.0
                }
            }
        ],
        "body": "<p>Man skal ikke bestille bord eller tilmelde sig på forhånd – blot møde op.&nbsp;<br>Kom og spis, få en snak med de andre og slip for opvasken.</p><p>Fællesspisning koster for voksne 75,- kr. og for børn mellem 3 og 12 år 35,- kr.<br>Fællesspisning i FLOK er både tirsdag og torsdag kl. 17.00-19.00.&nbsp;</p><p>OBS! Vær opmærksom på, at maden serveres fra kl. 17.00 til 18.30, men der er stadig åbent for alm. salg og tid til at spise, helt indtil kl. 19.00.</p><p>BIBLIOTEKET har åbent samtidig, så du kan også låne en bog med hjem, når du har spist.</p><p>FLOK ligger i stueplan og har åbent:</p><p>Åbningstid&nbsp;</p><p>mandag-onsdag-fredag 09-17 (tirsdag + torsdag 09-19)<br>Åbnings lørdag-søndag 09-15:30</p><p>hvor de serverer hygge, kaffe og brød fra \"Flere Fugle\". Både morgenmad og frokost.</p>",
        "external_data": {},
        "screen_names": []
    },
    {
        "uuid": "7df0666e-b276-46da-a81b-a2e0a00f14a0",
        "title": "Sammen om nyhederne",
        "description": "Én gang om ugen mødes vi og snakker om mere eller mindre aktuelle emner",
        "url": "https://bibliotek.kk.dk/norrebro-bibliotek/arrangementer/faellesskaber/sammen-om-nyhederne/2026-10-01",
        "image": {
            "url": "https://bibliotek.kk.dk/sites/default/files/styles/event_api_scaled/public/2026-09/Sammen%20om%20nyhederne%20til%20web.png?itok=mkzTVFcv"
        },
        "state": "Active",
        "all_day": false,
        "date_time": {
            "start": "2026-10-01T11:00:00+02:00",
            "end": "2026-10-01T12:00:00+02:00"
        },
        "branches": [
            "Nørrebro Bibliotek"
        ],
        "address": {
            "locationType": "physical",
            "location": "Det store bord i nærheden af printeren",
            "street": "Nørrebrogade 208",
            "zip_code": 2200,
            "city": "København N",
            "country": "DK"
        },
        "categories": [
            "Fællesskaber"
        ],
        "audiences": [],
        "ticket_categories": [],
        "body": "<p>\"Sammen om nyhederne\" er et tilbud om at møde andre på biblioteket og have en respektfuld samtale om aktuelle emner. Det plejer at være både sjovt og berigende. Det er gratis og uforpligtende. Du behøver ikke at tilmelde dig, bare duk op.</p><p><a href=\"https://bibliotek.kk.dk/norrebro-bibliotek/aktiviteter/faellesskaber/debatterende-faellesskaber/sammen-om-nyhederne\">Se mere om aktiviteten på bibliotekets hjemmeside</a></p>",
        "external_data": {},
        "screen_names": []
    },
    {
        "uuid": "f06c4d9f-51a2-4a08-b2d9-a48d12ab8370",
        "title": "Dark Market",
        "description": "- et alternativt livsstilmarked med kunst og design",
        "url": "https://bibliotek.kk.dk/biblioteket-rentemestervej/arrangementer/kunst-og-udstillinger/dark-market",
        "image": {
            "url": "https://bibliotek.kk.dk/sites/default/files/styles/event_api_scaled/public/2026-09/Dark%20Market%202026.jpg?itok=EkBLh-4L"
        },
        "state": "Active",
        "all_day": true,
        "date_time": {
            "start": "2026-10-04T13:00:00+02:00",
            "end": "2026-10-04T18:00:00+02:00"
        },
        "branches": [
            "BIBLIOTEKET Rentemestervej"
        ],
        "address": {
            "locationType": "physical",
            "location": "Salen på 3. sal",
            "street": "Rentemestervej 76",
            "zip_code": 2400,
            "city": "København NV",
            "country": "DK"
        },
        "categories": [
            "Kunst og udstillinger"
        ],
        "audiences": [],
        "ticket_categories": [],
        "body": "<p>Dark Market 2026 København<br>Dark Market er et alternativt livsstilmarked med kunst og design, og der vil på markedet findes boder med varer, der henvender sig til fans af genrene Goth, Industrial, Metal, Punk, Steampunk, Dieselpunk, Metal, Horror, Fantasy o.lign. Markedet er børnevenligt og en oplevelse for hele familien.<br>Markedet er åbent fra kl. 13.00 til kl. 18.00. Sæt kryds i din kalender og mød op til en dag med gode handler, hyggelig uhygge og cool folk. Dark Market 2026 København er lavet i samarbejde med BIBLIOTEKET.<br>GRATIS ENTRÉ!<br>&nbsp;</p><p>Dark Market 2026 Copenhagen<br>Dark Market summons the alternative scene in a daylong marketplace where you can find all sorts of alternative, weird, cool and fantastic stuff. The market is child-friendly and a great experience for the whole family.<br>The market is open from 13:00 to 18:00 hours. Mark the date in your calendar and show up to a great day of good bargains, oddities and cool people.<br>Dark Market 2026 Copenhagen is created in collaboration with BIBLIOTEKET.<br>FREE ENTRANCE!&nbsp;</p>",
        "external_data": {},
        "screen_names": []
    },
    {
        "uuid": "7268dc5f-1c73-455f-bb2a-e7a03e3b43ba",
        "title": "Welcome to DK:       Unlocking Danish Culture incl. Networking – Part 1 #214",
        "description": "New to Copenhagen -\tor eager to deepen your understanding of Danish culture?\r\n",
        "url": "https://bibliotek.kk.dk/christianshavns-bibliotek/arrangementer/international/welcome-dk-unlocking-danish-culture-incl-2",
        "image": {
            "url": "https://bibliotek.kk.dk/sites/default/files/styles/event_api_scaled/public/2026-04/Meet%20up%20%28002%29%20%281%29.jpg?itok=KvyiLFk9"
        },
        "state": "Occurred",
        "all_day": false,
        "date_time": {
            "start": "2026-11-12T17:30:00+01:00",
            "end": "2026-11-12T19:30:00+01:00"
        },
        "branches": [
            "Christianshavns Bibliotek"
        ],
        "address": {
            "locationType": "physical",
            "street": "Dronningensgade 53, 1.",
            "zip_code": 1420,
            "city": "København K",
            "country": "DK"
        },
        "categories": [
            "International"
        ],
        "audiences": [],
        "ticket_categories": [],
        "body": "<p>&nbsp;Join us for&nbsp;Part 1 of our “Welcome to DK” series, where we’ll explore the heart of Danish traditions, customs, and social etiquette—from&nbsp;<em>hygge</em>&nbsp;to local habits that shape daily life.</p><p>This interactive workshop is designed for expats of all backgrounds, whether you’re a beginner or already familiar with Denmark. You’ll gain practical insights, share experiences, and connect with fellow expats in a relaxed setting.&nbsp;Networking is a key part of the evening, so bring your curiosity and leave with new friends and cultural confidence!</p><p>Looking forward to welcoming you,<br><br>&nbsp;</p><p>This event is hosted by&nbsp;Copenhagen Expat Meetup and the host.</p><p><a href=\"mailto:kontakt@example.org\">You can contact the host by mail: kontakt@example.org</a></p><p>&nbsp;<a href=\"https://www.meetup.com/copenhagen_expat_meetup/events/312472646/?eventOrigin=group_upcoming_events\">Please register on the Copenhagen Expat Meetup website</a></p><p>&nbsp;</p><h2>Details</h2><p>Important note: we will be changing venue every other week (from Main Library on Thursdays to Nørrebro Library on Fridays), so please check event details.</p>",
        "external_data": {},
        "screen_names": []
    },
    {
        "uuid": "304f8873-0730-40ed-8eb7-ad09518654cc",
        "title": "Dubaduba Music Show",
        "description": "En del af Børnefesten på BIBLIOTEKET. En sanselig koncert, hvor publikum selv bliver en del af musikken og får en anderledes koncertoplevelse.\r\n",
        "url": "https://bibliotek.kk.dk/biblioteket-rentemestervej/arrangementer/musik/dubaduba-music-show",
        "image": {
            "url": "https://bibliotek.kk.dk/sites/default/files/styles/event_api_scaled/public/2026-09/DUBADUBAb%C3%B8rnefesten26.jpg?itok=EiTqrN5h"
        },
        "state": "Active",
        "all_day": false,
        "date_time": {
            "start": "2026-10-03T11:30:00+02:00",
            "end": "2026-10-03T12:00:00+02:00"
        },
        "branches": [
            "BIBLIOTEKET Rentemestervej"
        ],
        "address": {
            "locationType": "physical",
            "location": "Foyeren i stueetagen",
            "street": "Rentemestervej 76",
            "zip_code": 2400,
            "city": "København NV",
            "country": "DK"
        },
        "categories": [
            "Musik"
        ],
        "audiences": [],
        "ticket_categories": [],
        "body": "<p>Bag koncerten står duoen Dubaduba, Lea Testa og Frank Prøve, som begge er professionelle musikere med mere end ti års erfaring inden for performance og musikundervisning.&nbsp;</p><p>Med deres interaktive tilgang inviterer de publikum ind i en verden af musikalsk leg, improvisation og fællesskab.<strong>&nbsp;</strong></p><p>Koncerten er bygget op omkring originale kompositioner i en blanding af para-jazz, pop og alternative genrer. Undervejs inddrages publikum gennem lege og kreative øvelser, hvor både børn og voksne kan være med til at skabe musikken.&nbsp;</p><p>Sangene fremføres på dansk, engelsk, italiensk og spansk og afspejler projektets internationale og inkluderende udgangspunkt.<strong>&nbsp;</strong>Målet er at skabe et åbent og levende rum, hvor familier kan mødes på tværs af alder og baggrund. Her er der plads til nysgerrighed, bevægelse og fælles oplevelser, som giver musikken en ny dimension og gør koncerten til noget, man er sammen om.</p>",
        "screen_names": []
    },
    {
        "uuid": "c015722d-7b58-4340-a558-c60d67380eaf",
        "title": "Vild med videnskab: Mysteriet om den sovende hjerne",
        "description": "Foredrag om søvn ved forfatter Tom Testesen",
        "url": "https://bibliotek.kk.dk/orestad-bibliotek/arrangementer/vild-med-videnskab/vild-med-videnskab-mysteriet-om-den-sovende",
        "image": {
            "url": "https://bibliotek.kk.dk/sites/default/files/styles/event_api_scaled/public/2026-07/Mysteriet%20om%20den%20sovende%20hjerne%20VMV%20%282%29.png?itok=4JL9o92s"
        },
        "state": "Active",
        "all_day": false,
        "date_time": {
            "start": "2026-10-01T19:00:00+02:00",
            "end": "2026-10-01T21:00:00+02:00"
        },
        "branches": [
            "Ørestad Bibliotek"
        ],
        "address": {
            "locationType": "physical",
            "street": "Arne Jacobsens Allé 19",
            "zip_code": 2300,
            "city": "København S",
            "country": "DK"
        },
        "categories": [
            "Vild med videnskab"
        ],
        "audiences": [
            "Voksne"
        ],
        "ticket_categories": [
            {
                "uuid": "0833c80d-9c8a-478d-83af-7a2a488da66e",
                "title": "Billetter",
                "price": {
                    "currency": "DKK",
                    "value": 40.0
                }
            }
        ],
        "body": "<p>Vi bruger omkring en tredjedel af livet på at sove,&nbsp;men hvad er søvn egentlig og hvordan kommer&nbsp;vi til at sove bedre?</p><p>Tag med forfatter Tom Testesen på en rejse gennem søvnforskningens farverige historie, hvor han giver et billede&nbsp;på, hvad der foregår i hjernen mens vi sover og&nbsp;drømmer, og forøger at afmystificere søvnen.&nbsp;Du får desuden gode råd til, hvordan du kan&nbsp;forbedre din nattesøvn samt en forståelse for,&nbsp;hvad der virker og hvorfor. Du sover formentlig&nbsp;mere, end du tror. Og du kan sagens fungere&nbsp;normalt og bevare et godt helbred, selvom du&nbsp;i perioder sover mindre.&nbsp;</p><p>Foredraget tager udgangspunkt i bogen ”Mysteriet om den sovende&nbsp;hjerne”, som Testesen nåede at skrive sammen med&nbsp;Per Eksempel.</p><h2>Vild med videnskab</h2><p>Arrangementet er en del af Københavns Bibliotekers festival ”Vild med videnskab\". Festivalen finder sted på biblioteker i Københavns kommune i perioden oktober-november. Her vil du kunne opleve faglitterære og videnskabelige foredrag og talks for voksne om alverdens emner.&nbsp;</p><p>Find alle Vild med videnskab-arrangementer her: <a href=\"https://bibliotek.kk.dk/search/web/tag/vild-med-videnskab\">Vild med videnskab | Københavns Biblioteker</a></p>",
        "external_data": {
            "url": "https://billetto.dk/e/vild-med-videnskab-mysteriet-om-den-sovende-hjerne-billetter-1974511"
        },
        "screen_names": [
            "oerestadbib_screen01",
            "oerestadbib_screen02"
        ]
    },
    {
        "uuid": "5099fd74-5d9c-48c3-a6ba-d1d299f2db07",
        "title": "Kvindedrab i Danmark",
        "description": "hvem, hvordan og hvorfor?",
        "url": "https://bibliotek.kk.dk/solvang-bibliotek/arrangementer/foredrag-og-debat/kvindedrab-i-danmark-0",
        "image": {
            "url": "https://bibliotek.kk.dk/sites/default/files/styles/event_api_scaled/public/2026-07/2026-10-20%20Kvindedrab.jpg?itok=zw0FAQnd"
        },
        "state": "Active",
        "all_day": false,
        "date_time": {
            "start": "2026-10-20T19:00:00+02:00",
            "end": "2026-10-20T21:00:00+02:00"
        },
        "branches": [
            "Solvang Bibliotek"
        ],
        "address": {
            "locationType": "physical",
            "street": "Remisevej 14",
            "zip_code": 2300,
            "city": "København S",
            "country": "DK"
        },
        "categories": [
            "Foredrag og debat"
        ],
        "audiences": [],
        "ticket_categories": [
            {
                "uuid": "c7c02682-e530-42c9-89ad-8fb1b7b22e8b",
                "title": "Ikke medlemmer",
                "price": {
                    "currency": "DKK",
                    "value": 75.0
                }
            },
            {
                "uuid": "09ec09ab-af26-4b1b-b186-d6c27f545d45",
                "title": "Medlemmer af Liv i Sundby",
                "price": {
                    "currency": "DKK",
                    "value": 30.0
                }
            }
        ],
        "body": "<p>Lise Fiktiv er journalist, redaktør og prisvindende forfatter med en omfattende &nbsp; &nbsp; &nbsp;viden om drab på kvinder – ikke mindst partnerdrab.</p><p>I dette foredrag dykker hun ned i konkrete sager, giver statistisk overblik og formidler de bagvedliggende mekanismer, så publikum forstår kompleksiteten og alvoren i &nbsp; emnet.</p><p>Foredraget trækker på viden fra bogen \"En forudsigelig forbrydelse\", som hun skrev sammen retsmediciner Anton Prøve i 2022 og hendes seneste bog \"Dem vi stolede på\", hvor hun stiller hun skarpt på konsekvenserne for de pårørende efter en drabssag.</p>",
        "external_data": {
            "url": "https://livisundby.dk/kvindedrab-i-danmark/"
        },
        "screen_names": [
            "solvangbib_screen01"
        ]
    },
    {
        "uuid": "579beb48-7a20-44db-b63b-920c47f7e86f",
        "title": "Historieklubben på Amager: Danmarks første kvindelige kriminalbetjent",
        "description": "Finn Eksempel fortæller historien om Else Fiktiv, der i 1920 blev landets første kvindelige kriminalbetjent.",
        "url": "https://bibliotek.kk.dk/islands-brygge-bibliotek/arrangementer/historie/historieklubben-pa-amager-danmarks-forste-0",
        "image": {
            "url": "https://bibliotek.kk.dk/sites/default/files/styles/event_api_scaled/public/2026-08/Unavngivet%20-%2025.%20juni%202026%20kl.%2015.04.22%20%283%29.png?itok=K6T-_Md2"
        },
        "state": "Active",
        "all_day": false,
        "date_time": {
            "start": "2027-03-02T19:00:00+01:00",
            "end": "2027-03-02T21:00:00+01:00"
        },
        "branches": [
            "Islands Brygge Bibliotek"
        ],
        "address": {
            "locationType": "physical",
            "location": "Bryggekælderen",
            "street": "Njalsgade 15",
            "zip_code": 2300,
            "city": "København S",
            "country": "DK"
        },
        "categories": [
            "Historie"
        ],
        "audiences": [
            "Voksne"
        ],
        "ticket_categories": [
            {
                "uuid": "dd6943f8-c032-4b5e-b860-21137f35d1ba",
                "title": "Billet",
                "price": {
                    "currency": "DKK",
                    "value": 50.0
                }
            }
        ],
        "body": "<p>Else Fiktiv blev især anerkendt for sin evne til at afhøre børn og unge piger i sædelighedssager, hvor hendes mandlige kolleger ofte kom til kort. &nbsp;&nbsp;<br>Hun spillede en central rolle i flere kendte kriminalsager &nbsp;- og var med til at stoppe en serieforbryder på Amager Fælled. I 1952 blev hun hædret med ridderkorset for sin enestående indsats. &nbsp;<br>Det er fortællingen om en pioner, der banede vej for kvinders ligestilling i politiet i en tid præget af store samfundsforandringer, brutalitet og fattigdom.&nbsp;<br>Finn Eksempel er tidligere kriminalinspektør. Han udgav i 2025 bogen Else Fiktiv – Danmarks første kvindelige kriminalbetjent. &nbsp;&nbsp;</p><h2>Praktisk</h2><p>Historieklubben På Amager drives i fællesskab af Kvarterhuset, Islands Brygge Bibliotek og Sundby Bibliotek.<br>Vi kalder os en klub, men alle er velkomne og arrangementerne er offentligt tilgængelige.</p>",
        "external_data": {
            "url": "https://billetto.dk/e/historieklubben-pa-amager-ellen-salto-danmarks-forste-kvindelige-kriminalbetjent-billetter-1961314"
        },
        "screen_names": []
    }
]
JSON;
}
