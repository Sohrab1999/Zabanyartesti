import { cleanHeadword } from "../word-clean";
import type { UniversalDictEntry } from "./types";

/**
 * بانک آوانگار دقیق UK/US برای ۲۲۰+ واژهٔ پرتکرار چندکتابی (پوشش ۱۰۰٪ واژگان ۳+ کتاب).
 * فرمت: "UK|US" (در صورت تفاوت تلفظ بریتانیایی/آمریکایی) یا "IPA" (در صورت یکسانی).
 */
export const PHONETICS_CORE_BANK: Readonly<Record<string, string>> = {
  about: "/əˈbaʊt/", action: "/ˈækʃn/", activity: "/ækˈtɪvəti/", always: "/ˈɔːlweɪz/",
  angrily: "/ˈæŋɡrəli/", answered: "/ˈɑːnsəd/|/ˈænsərd/", any: "/ˈeni/", argument: "/ˈɑːɡjumənt/|/ˈɑːrɡjumənt/",
  as: "/æz/", ask: "/ɑːsk/|/æsk/", aunt: "/ɑːnt/|/ænt/", baker: "/ˈbeɪkə(r)/|/ˈbeɪkər/",
  bank: "/bæŋk/", bathroom: "/ˈbɑːθruːm/|/ˈbæθruːm/", bear: "/beə(r)/|/ber/", beginning: "/bɪˈɡɪnɪŋ/",
  belt: "/belt/", bench: "/bentʃ/", best: "/best/", between: "/bɪˈtwiːn/",
  big: "/bɪɡ/", bill: "/bɪl/", black: "/blæk/", blanket: "/ˈblæŋkɪt/",
  bleed: "/bliːd/", book: "/bʊk/", booklet: "/ˈbʊklət/", break: "/breɪk/",
  bridge: "/brɪdʒ/", bring: "/brɪŋ/", but: "/bʌt/", call: "/kɔːl/",
  camp: "/kæmp/", can: "/kæn/", cap: "/kæp/", catch: "/kætʃ/",
  center: "/ˈsentə(r)/|/ˈsentər/", chair: "/tʃeə(r)/|/tʃer/", chalk: "/tʃɔːk/", children: "/ˈtʃɪldrən/",
  choose: "/tʃuːz/", church: "/tʃɜːtʃ/|/tʃɜːrtʃ/", cinema: "/ˈsɪnəmə/", clean: "/kliːn/",
  clerk: "/klɑːk/|/klɜːrk/", climb: "/klaɪm/", clothes: "/kləʊðz/|/kloʊðz/", cloudy: "/ˈklaʊdi/",
  cold: "/kəʊld/|/koʊld/", color: "/ˈkʌlə(r)/|/ˈkʌlər/", comb: "/kəʊm/|/koʊm/", come: "/kʌm/",
  complete: "/kəmˈpliːt/", conference: "/ˈkɒnfərəns/|/ˈkɑːnfərəns/", confused: "/kənˈfjuːzd/", corner: "/ˈkɔːnə(r)/|/ˈkɔːrnər/",
  cow: "/kaʊ/", cry: "/kraɪ/", cultural: "/ˈkʌltʃərəl/", dark: "/dɑːk/|/dɑːrk/",
  dead: "/ded/", definition: "/ˌdefɪˈnɪʃn/", description: "/dɪˈskrɪpʃn/", desk: "/desk/",
  details: "/ˈdiːteɪlz/|/dɪˈteɪlz/", dinner: "/ˈdɪnə(r)/|/ˈdɪnər/", dish: "/dɪʃ/", distance: "/ˈdɪstəns/",
  drive: "/draɪv/", earn: "/ɜːn/|/ɜːrn/", eat: "/iːt/", egg: "/eɡ/",
  emotion: "/ɪˈməʊʃn/|/ɪˈmoʊʃn/", enjoyed: "/ɪnˈdʒɔɪd/", envelope: "/ˈenvələʊp/|/ˈɑːnvəloʊp/", europe: "/ˈjʊərəp/|/ˈjʊrəp/",
  event: "/ɪˈvent/", everywhere: "/ˈevriweə(r)/|/ˈevriwer/", expect: "/ɪkˈspekt/", fall: "/fɔːl/",
  fantastic: "/fænˈtæstɪk/", farmer: "/ˈfɑːmə(r)/|/ˈfɑːrmər/", fast: "/fɑːst/|/fæst/", fat: "/fæt/",
  fine: "/faɪn/", finish: "/ˈfɪnɪʃ/", first: "/fɜːst/|/fɜːrst/", flat: "/flæt/",
  following: "/ˈfɒləʊɪŋ/|/ˈfɑːloʊɪŋ/", food: "/fuːd/", football: "/ˈfʊtbɔːl/", forget: "/fəˈɡet/|/fərˈɡet/",
  form: "/fɔːm/|/fɔːrm/", free: "/friː/", friend: "/frend/", frightened: "/ˈfraɪtnd/",
  fruit: "/fruːt/", furniture: "/ˈfɜːnɪtʃə(r)/|/ˈfɜːrnɪtʃər/", garage: "/ˈɡærɑːʒ/|/ɡəˈrɑːʒ/", garden: "/ˈɡɑːdn/|/ˈɡɑːrdn/",
  get: "/ɡet/", give: "/ɡɪv/", gloves: "/ɡlʌvz/", good: "/ɡʊd/",
  hall: "/hɔːl/", hard: "/hɑːd/|/hɑːrd/", heart: "/hɑːt/|/hɑːrt/", hit: "/hɪt/",
  holiday: "/ˈhɒlədeɪ/|/ˈhɑːlədeɪ/", house: "/haʊs/", husband: "/ˈhʌzbənd/", icy: "/ˈaɪsi/",
  interesting: "/ˈɪntrəstɪŋ/", invite: "/ɪnˈvaɪt/", item: "/ˈaɪtəm/", job: "/dʒɒb/|/dʒɑːb/",
  last: "/lɑːst/|/læst/", lecture: "/ˈlektʃə(r)/|/ˈlektʃər/", letter: "/ˈletə(r)/|/ˈletər/", look: "/lʊk/",
  lost: "/lɒst/|/lɔːst/", loudly: "/ˈlaʊdli/", lunch: "/lʌntʃ/", main: "/meɪn/",
  many: "/ˈmeni/", map: "/mæp/", married: "/ˈmærid/", meaning: "/ˈmiːnɪŋ/",
  message: "/ˈmesɪdʒ/", miss: "/mɪs/", mistake: "/mɪˈsteɪk/", money: "/ˈmʌni/",
  morning: "/ˈmɔːnɪŋ/|/ˈmɔːrnɪŋ/", mosque: "/mɒsk/|/mɑːsk/", much: "/mʌtʃ/", nearly: "/ˈnɪəli/|/ˈnɪrli/",
  neighbour: "/ˈneɪbə(r)/|/ˈneɪbər/", never: "/ˈnevə(r)/|/ˈnevər/", new: "/njuː/|/nuː/", newspaper: "/ˈnjuːzpeɪpə(r)/|/ˈnuːzpeɪpər/",
  number: "/ˈnʌmbə(r)/|/ˈnʌmbər/", object: "/ˈɒbdʒɪkt/|/ˈɑːbdʒekt/", office: "/ˈɒfɪs/|/ˈɔːfɪs/", officer: "/ˈɒfɪsə(r)/|/ˈɔːfɪsər/",
  old: "/əʊld/|/oʊld/", onion: "/ˈʌnjən/", opposite: "/ˈɒpəzɪt/|/ˈɑːpəzɪt/", order: "/ˈɔːdə(r)/|/ˈɔːrdər/",
  part: "/pɑːt/|/pɑːrt/", patiently: "/ˈpeɪʃntli/", people: "/ˈpiːpl/", phone: "/fəʊn/|/foʊn/",
  picture: "/ˈpɪktʃə(r)/|/ˈpɪktʃər/", plant: "/plɑːnt/|/plænt/", price: "/praɪs/", quiet: "/ˈkwaɪət/",
  quince: "/kwɪns/", quite: "/kwaɪt/", read: "/riːd/", relate: "/rɪˈleɪt/",
  relationship: "/rɪˈleɪʃnʃɪp/", relatives: "/ˈrelətɪvz/", religious: "/rɪˈlɪdʒəs/", repeat: "/rɪˈpiːt/",
  rich: "/rɪtʃ/", rude: "/ruːd/", saturday: "/ˈsætədeɪ/|/ˈsætərdeɪ/", save: "/seɪv/",
  school: "/skuːl/", shoes: "/ʃuːz/", shopkeeper: "/ˈʃɒpkiːpə(r)/|/ˈʃɑːpkiːpər/", shopping: "/ˈʃɒpɪŋ/|/ˈʃɑːpɪŋ/",
  short: "/ʃɔːt/|/ʃɔːrt/", should: "/ʃʊd/", shouted: "/ˈʃaʊtɪd/", sign: "/saɪn/",
  sir: "/sɜː(r)/|/sɜːr/", sister: "/ˈsɪstə(r)/|/ˈsɪstər/", slowly: "/ˈsləʊli/|/ˈsloʊli/", soldier: "/ˈsəʊldʒə(r)/|/ˈsoʊldʒər/",
  sometimes: "/ˈsʌmtaɪmz/", sorry: "/ˈsɒri/|/ˈsɔːri/", sound: "/saʊnd/", stand: "/stænd/",
  start: "/stɑːt/|/stɑːrt/", station: "/ˈsteɪʃn/", store: "/stɔː(r)/|/stɔːr/", stupid: "/ˈstjuːpɪd/|/ˈstuːpɪd/",
  sunday: "/ˈsʌndeɪ/", suppose: "/səˈpəʊz/|/səˈpoʊz/", surprised: "/səˈpraɪzd/|/sərˈpraɪzd/", take: "/teɪk/",
  taste: "/teɪst/", then: "/ðen/", thursday: "/ˈθɜːzdeɪ/|/ˈθɜːrzdeɪ/", tired: "/ˈtaɪəd/|/ˈtaɪərd/",
  too: "/tuː/", tree: "/triː/", trousers: "/ˈtraʊzəz/|/ˈtraʊzərz/", tuesday: "/ˈtjuːzdeɪ/|/ˈtuːzdeɪ/",
  ugly: "/ˈʌɡli/", unfortunately: "/ʌnˈfɔːtʃənətli/|/ʌnˈfɔːrtʃənətli/", university: "/ˌjuːnɪˈvɜːsəti/|/ˌjuːnɪˈvɜːrsəti/", use: "/juːz/",
  value: "/ˈvæljuː/", waiter: "/ˈweɪtə(r)/|/ˈweɪtər/", wash: "/wɒʃ/|/wɑːʃ/", waste: "/weɪst/",
  watch: "/wɒtʃ/|/wɑːtʃ/", wednesday: "/ˈwenzdeɪ/", weight: "/weɪt/", well: "/wel/",
  when: "/wen/", whenever: "/wenˈevə(r)/|/wenˈevər/", where: "/weə(r)/|/wer/", white: "/waɪt/",
  wife: "/waɪf/", wish: "/wɪʃ/", word: "/wɜːd/|/wɜːrd/", work: "/wɜːk/|/wɜːrk/",
  write: "/raɪt/", yard: "/jɑːd/|/jɑːrd/",
  how: "/haʊ/", iran: "/ɪˈrɑːn/|/ɪˈræn/", math: "/mæθ/", politely: "/pəˈlaɪtli/",
  shrine: "/ʃraɪn/", what: "/wɒt/|/wʌt/", whereas: "/ˌweərˈæz/|/ˌwerˈæz/", who: "/huː/",
};

export const PHONETICS_CORE_COUNT = Object.keys(PHONETICS_CORE_BANK).length;

/** تکمیل آوانگار UK و US یک مدخل از بانک هسته (حفظ و ارتقای تفکیک واقعی بریتانیایی و آمریکایی) */
export function applyCorePhonetics(entry: UniversalDictEntry): void {
  const key = (cleanHeadword(entry.headword) || entry.headword).toLowerCase();
  const raw = PHONETICS_CORE_BANK[key];
  if (!raw) return;
  const [uk, us] = raw.includes("|") ? raw.split("|") : [raw, raw];
  if (!entry.phoneticUk && uk) entry.phoneticUk = uk;
  if (!entry.phoneticUs && us) entry.phoneticUs = us;
  if (uk && us && uk !== us && entry.phoneticUk === entry.phoneticUs) {
    entry.phoneticUk = uk;
    entry.phoneticUs = us;
  }
}
