export interface MENALocation {
  country: string;
  countryAr: string;
  regions: Array<{
    region: string;
    regionAr: string;
    districts: Array<{
      district: string;
      districtAr: string;
    }>;
  }>;
}

export interface CountryData {
  name: string;
  nameAr: string;
  regions: Array<{
    name: string;
    nameAr: string;
    districts: string[];
  }>;
}

export const MENA_COUNTRIES: CountryData[] = [
  {
    name: 'Egypt',
    nameAr: 'مصر',
    regions: [
      { name: 'Cairo', nameAr: 'القاهرة', districts: ['Cairo', 'Heliopolis', 'Nasr City', 'Maadi', 'Helwan', 'New Cairo'] },
      { name: 'Giza', nameAr: 'الجيزة', districts: ['Giza', '6th of October', 'Sheikh Zayed', 'Dokki', 'Mohandessin'] },
      { name: 'Alexandria', nameAr: 'الإسكندرية', districts: ['Alexandria', 'Borg El Arab', 'Agami', 'Montaza'] },
      { name: 'Dakahlia', nameAr: 'الدقهلية', districts: ['Mansoura', 'Mit Ghamr', 'Talkha', 'Dekernes'] },
      { name: 'Red Sea', nameAr: 'البحر الأحمر', districts: ['Hurghada', 'Safaga', 'Marsa Alam', 'Qusier'] },
      { name: 'Beheira', nameAr: 'البحيرة', districts: ['Damanhur', 'Rashid', 'Kafr El Dawwar', 'Edko'] },
      { name: 'Fayoum', nameAr: 'الفيوم', districts: ['Fayoum', 'Tamiya', 'Ibshaway', 'Sinnuris'] },
      { name: 'Gharbia', nameAr: 'الغربية', districts: ['Tanta', 'Mahalla El Kubra', 'Zefta', 'Samanoud'] },
      { name: 'Ismailia', nameAr: 'الإسماعيلية', districts: ['Ismailia', 'Fayed', 'Qantara'] },
      { name: 'Menofia', nameAr: 'المنوفية', districts: ['Shibin El Kom', 'Menouf', 'Ashmoun', 'Quwaysna'] },
      { name: 'Minya', nameAr: 'المنيا', districts: ['Minya', 'Mallawi', 'Samalut', 'Matay'] },
      { name: 'Qalyubia', nameAr: 'القليوبية', districts: ['Banha', 'Qalyub', 'Shubra El Kheima', 'Khanka'] },
    ],
  },
  {
    name: 'Saudi Arabia',
    nameAr: 'السعودية',
    regions: [
      { name: 'Riyadh', nameAr: 'الرياض', districts: ['Riyadh', 'Al Kharj', 'Dawadmi', 'Aflaj', 'Zulfi'] },
      { name: 'Makkah', nameAr: 'مكة', districts: ['Jeddah', 'Mecca', 'Taif', 'Rabigh', 'Khulais'] },
      { name: 'Madinah', nameAr: 'المدينة', districts: ['Medina', 'Yanbu', 'Al Ula', 'Badr', 'Khaybar'] },
      { name: 'Eastern Province', nameAr: 'الشرقية', districts: ['Dammam', 'Khobar', 'Dhahran', 'Qatif', 'Jubail'] },
      { name: 'Asir', nameAr: 'عسير', districts: ['Abha', 'Khamis Mushait', 'Bisha', 'Mahayil', 'Sarat Abidah'] },
      { name: 'Tabuk', nameAr: 'تبوك', districts: ['Tabuk', 'Duba', 'Tayma', 'Haql', 'Al Wajh'] },
      { name: 'Qassim', nameAr: 'القصيم', districts: ['Buraidah', 'Unaizah', 'Al Rass', 'Al Midhnab', 'Al Bukairiyah'] },
      { name: 'Hail', nameAr: 'حائل', districts: ['Hail', 'Baqaa', 'Ghazala', 'Shamli', 'Mawqaq'] },
      { name: 'Jazan', nameAr: 'جازان', districts: ['Jazan', 'Sabya', 'Abu Arish', 'Samtah', 'Farasan'] },
      { name: 'Najran', nameAr: 'نجران', districts: ['Najran', 'Sharourah', 'Hubuna', 'Badr Al Janoub', 'Yadamah'] },
    ],
  },
  {
    name: 'United Arab Emirates',
    nameAr: 'الإمارات',
    regions: [
      { name: 'Abu Dhabi', nameAr: 'أبو ظبي', districts: ['Abu Dhabi City', 'Al Ain', 'Al Dhafra', 'Yas Island', 'Saadiyat Island'] },
      { name: 'Dubai', nameAr: 'دبي', districts: ['Dubai City', 'Deira', 'Bur Dubai', 'Jumeirah', 'Dubai Marina'] },
      { name: 'Sharjah', nameAr: 'الشارقة', districts: ['Sharjah City', 'Kalba', 'Khor Fakkan', 'Dibba Al Hisn', 'Mleiha'] },
      { name: 'Ajman', nameAr: 'عجمان', districts: ['Ajman City', 'Manama', 'Masfout'] },
      { name: 'Ras Al Khaimah', nameAr: 'رأس الخيمة', districts: ['RAK City', 'Al Jazirah Al Hamra', 'Digdaga', 'Khatt', 'Ghalilah'] },
      { name: 'Fujairah', nameAr: 'الفجيرة', districts: ['Fujairah City', 'Dibba', 'Bidiyah', 'Masafi', 'Qidfa'] },
      { name: 'Umm Al Quwain', nameAr: 'أم القيوين', districts: ['UAQ City', 'Falaj Al Mualla', 'Al Ramlah'] },
    ],
  },
  {
    name: 'Jordan',
    nameAr: 'الأردن',
    regions: [
      { name: 'Amman', nameAr: 'عمّان', districts: ['Amman City', 'Zarqa', 'Russeifa', 'Wadi Al Seer', 'Sahab'] },
      { name: 'Irbid', nameAr: 'إربد', districts: ['Irbid City', 'Ramtha', 'Mafraq', 'Ajloun', 'Jerash'] },
      { name: 'Balqa', nameAr: 'البلقاء', districts: ['Salt', 'Madaba', 'Fuheis', 'Ain Al Basha'] },
      { name: 'Karak', nameAr: 'الكرك', districts: ['Karak City', 'Mazar', 'Qasr', 'Ghour Al Safi'] },
      { name: 'Maan', nameAr: 'معان', districts: ['Maan City', 'Petra', 'Shobak', 'Husseiniyeh'] },
      { name: 'Tafilah', nameAr: 'الطفيلة', districts: ['Tafilah City', 'Bseira', 'Dana'] },
      { name: 'Aqaba', nameAr: 'العقبة', districts: ['Aqaba City', 'Wadi Araba', 'Quweira'] },
      { name: 'Mafraq', nameAr: 'المفرق', districts: ['Mafraq City', 'Badia', 'Safawi', 'Ruwaished'] },
    ],
  },
  {
    name: 'Palestine',
    nameAr: 'فلسطين',
    regions: [
      { name: 'Jerusalem', nameAr: 'القدس', districts: ['East Jerusalem', 'Abu Dis', 'Al Eizariya', 'Silwan'] },
      { name: 'Ramallah', nameAr: 'رام الله', districts: ['Ramallah', 'Al Bireh', 'Beitunia', 'Beit Ur'] },
      { name: 'Hebron', nameAr: 'الخليل', districts: ['Hebron', 'Halhul', 'Yatta', 'Dura', 'Beit Ummar'] },
      { name: 'Nablus', nameAr: 'نابلس', districts: ['Nablus', 'Tulkarm', 'Qalqilya', 'Jenin', 'Balata'] },
      { name: 'Bethlehem', nameAr: 'بيت لحم', districts: ['Bethlehem', 'Beit Jala', 'Beit Sahour', 'Battir'] },
      { name: 'Gaza', nameAr: 'غزة', districts: ['Gaza City', 'Khan Yunis', 'Rafah', 'Deir Al Balah', 'Jabalia'] },
      { name: 'Jericho', nameAr: 'أريحا', districts: ['Jericho', 'Al Auja', 'Ain Ad Duyuk', 'Marj Naaja'] },
    ],
  },
  {
    name: 'Lebanon',
    nameAr: 'لبنان',
    regions: [
      { name: 'Beirut', nameAr: 'بيروت', districts: ['Beirut Central', 'Achrafieh', 'Hamra', 'Verdun', 'Ras Beirut'] },
      { name: 'Mount Lebanon', nameAr: 'جبل لبنان', districts: ['Jounieh', 'Byblos', 'Baabda', 'Aley', 'Metn'] },
      { name: 'North Lebanon', nameAr: 'الشمال', districts: ['Tripoli', 'Batroun', 'Koura', 'Bcharreh', 'Zgharta'] },
      { name: 'South Lebanon', nameAr: 'الجنوب', districts: ['Sidon', 'Tyre', 'Nabatieh', 'Marjeyoun', 'Bent Jbeil'] },
      { name: 'Bekaa', nameAr: 'البقاع', districts: ['Zahlé', 'Baalbek', 'Hermel', 'Rashaya', 'Western Bekaa'] },
    ],
  },
  {
    name: 'Iraq',
    nameAr: 'العراق',
    regions: [
      { name: 'Baghdad', nameAr: 'بغداد', districts: ['Baghdad', 'Kadhimiya', 'Sadr City', 'Mansour', 'Karkh'] },
      { name: 'Basra', nameAr: 'البصرة', districts: ['Basra City', 'Abu Al Khaseeb', 'Zubair', 'Fao', 'Qurna'] },
      { name: 'Mosul', nameAr: 'الموصل', districts: ['Mosul', 'Tel Afar', 'Sinjar', 'Bashiqa', 'Hamdaniya'] },
      { name: 'Erbil', nameAr: 'أربيل', districts: ['Erbil City', 'Makhmur', 'Shaqlawa', 'Soran', 'Choman'] },
      { name: 'Sulaymaniyah', nameAr: 'السليمانية', districts: ['Sulaymaniyah', 'Halabja', 'Penjwin', 'Darbandikhan'] },
      { name: 'Kirkuk', nameAr: 'كركوك', districts: ['Kirkuk City', 'Hawija', 'Daquq', 'Dibis'] },
      { name: 'Najaf', nameAr: 'النجف', districts: ['Najaf', 'Kufa', 'Mishkhab', 'Haidariya'] },
      { name: 'Karbala', nameAr: 'كربلاء', districts: ['Karbala', 'Ain Tamr', 'Hindiya', 'Husayniya'] },
    ],
  },
  {
    name: 'Syria',
    nameAr: 'سوريا',
    regions: [
      { name: 'Damascus', nameAr: 'دمشق', districts: ['Damascus City', 'Mezzeh', 'Qaboun', 'Jobar', 'Yarmouk'] },
      { name: 'Aleppo', nameAr: 'حلب', districts: ['Aleppo City', 'Afrin', 'Azaz', 'Jarablus', 'Manbij'] },
      { name: 'Homs', nameAr: 'حمص', districts: ['Homs City', 'Tadmur', 'Talkalakh', 'Al Qusayr', 'Rastan'] },
      { name: 'Hama', nameAr: 'حماة', districts: ['Hama City', 'Masyaf', 'Salamiyah', 'Suqaylabiyah'] },
      { name: 'Latakia', nameAr: 'اللاذقية', districts: ['Latakia City', 'Jableh', 'Qardaha', 'Al Haffah'] },
      { name: 'Daraa', nameAr: 'درعا', districts: ['Daraa City', 'Izra', 'Jasim', 'Nawa', 'Tafas'] },
      { name: 'Deir ez-Zor', nameAr: 'دير الزور', districts: ['Deir ez-Zor', 'Mayadin', 'Abu Kamal', 'Al Bukamal'] },
    ],
  },
  {
    name: 'Yemen',
    nameAr: 'اليمن',
    regions: [
      { name: 'Sanaa', nameAr: 'صنعاء', districts: ['Sanaa City', 'Bani Hushaysh', 'Hamdan', 'Arhab'] },
      { name: 'Aden', nameAr: 'عدن', districts: ['Aden City', 'Crater', 'Khormaksar', 'Al Mansoura', 'Tawahi'] },
      { name: 'Taiz', nameAr: 'تعز', districts: ['Taiz City', 'Turbah', 'Mawza', 'Maqbanah'] },
      { name: 'Hodeidah', nameAr: 'الحديدة', districts: ['Hodeidah City', 'Zabid', 'Bayt Al Faqih', 'Al Luhayyah'] },
      { name: 'Ibb', nameAr: 'إب', districts: ['Ibb City', 'Yarim', 'Jiblah', 'Al Udayn'] },
      { name: 'Hadramaut', nameAr: 'حضرموت', districts: ['Mukalla', 'Shibam', 'Seiyun', 'Tarim'] },
    ],
  },
  {
    name: 'Morocco',
    nameAr: 'المغرب',
    regions: [
      { name: 'Casablanca-Settat', nameAr: 'الدار البيضاء-سطات', districts: ['Casablanca', 'Mohammedia', 'Settat', 'El Jadida', 'Berrechid'] },
      { name: 'Rabat-Salé-Kénitra', nameAr: 'الرباط-سلا-القنيطرة', districts: ['Rabat', 'Salé', 'Kénitra', 'Témara', 'Skhirat'] },
      { name: 'Marrakesh-Safi', nameAr: 'مراكش-آسفي', districts: ['Marrakech', 'Safi', 'Essaouira', 'El Kelaa', 'Youssoufia'] },
      { name: 'Fès-Meknès', nameAr: 'فاس-مكناس', districts: ['Fès', 'Meknès', 'Taza', 'Ifrane', 'Sefrou'] },
      { name: 'Tangier-Tétouan-Al Hoceïma', nameAr: 'طنجة-تطوان-الحسيمة', districts: ['Tangier', 'Tétouan', 'Al Hoceïma', 'Larache', 'Chefchaouen'] },
      { name: 'Oriental', nameAr: 'الشرق', districts: ['Oujda', 'Nador', 'Berkane', 'Taourirt', 'Jerada'] },
    ],
  },
  {
    name: 'Tunisia',
    nameAr: 'تونس',
    regions: [
      { name: 'Tunis', nameAr: 'تونس', districts: ['Tunis City', 'La Marsa', 'Carthage', 'Ariana', 'Ben Arous'] },
      { name: 'Sfax', nameAr: 'صفاقس', districts: ['Sfax City', 'Sakiet Ezzit', 'Sakiet Eddaier', 'Agareb'] },
      { name: 'Sousse', nameAr: 'سوسة', districts: ['Sousse City', 'Hammam Sousse', 'Msaken', 'Kalaa Kebira'] },
      { name: 'Kairouan', nameAr: 'القيروان', districts: ['Kairouan City', 'Sbikha', 'Haffouz', 'Nasrallah'] },
      { name: 'Bizerte', nameAr: 'بنزرت', districts: ['Bizerte City', 'Menzel Bourguiba', 'Mateur', 'Ras Jebel'] },
      { name: 'Gabès', nameAr: 'قابس', districts: ['Gabès City', 'Mareth', 'Matmata', 'El Hamma'] },
    ],
  },
  {
    name: 'Algeria',
    nameAr: 'الجزائر',
    regions: [
      { name: 'Algiers', nameAr: 'الجزائر', districts: ['Algiers City', 'Bab El Oued', 'Hussein Dey', 'Birtouta'] },
      { name: 'Oran', nameAr: 'وهران', districts: ['Oran City', 'Bir El Djir', 'Es Senia', 'Arzew'] },
      { name: 'Constantine', nameAr: 'قسنطينة', districts: ['Constantine City', 'El Khroub', 'Ain Smara', 'Hamma Bouziane'] },
      { name: 'Annaba', nameAr: 'عنابة', districts: ['Annaba City', 'El Bouni', 'Berrahal', 'Seraidi'] },
      { name: 'Blida', nameAr: 'البليدة', districts: ['Blida City', 'Boufarik', 'Bougara', 'Mouzaia'] },
      { name: 'Setif', nameAr: 'سطيف', districts: ['Setif City', 'El Eulma', 'Ain Oulmene', 'Bougaa'] },
    ],
  },
  {
    name: 'Libya',
    nameAr: 'ليبيا',
    regions: [
      { name: 'Tripoli', nameAr: 'طرابلس', districts: ['Tripoli City', 'Tajoura', 'Janzour', 'Ain Zara'] },
      { name: 'Benghazi', nameAr: 'بنغازي', districts: ['Benghazi City', 'Sidi Khalifa', 'Sabri', 'Bersis'] },
      { name: 'Misrata', nameAr: 'مصراتة', districts: ['Misrata City', 'Zliten', 'Tawergha', 'Bani Walid'] },
      { name: 'Zawiya', nameAr: 'الزاوية', districts: ['Zawiya City', 'Sabratha', 'Surman', 'Ajaylat'] },
      { name: 'Bayda', nameAr: 'البيضاء', districts: ['Bayda City', 'Shahat', 'Qaminis', 'Massa'] },
    ],
  },
  {
    name: 'Sudan',
    nameAr: 'السودان',
    regions: [
      { name: 'Khartoum', nameAr: 'الخرطوم', districts: ['Khartoum City', 'Omdurman', 'Khartoum North', 'Bahri'] },
      { name: 'Gezira', nameAr: 'الجزيرة', districts: ['Wad Madani', 'Al Manaqil', 'Al Hasaheisa'] },
      { name: 'Kassala', nameAr: 'كسلا', districts: ['Kassala City', 'Khashm el Girba', 'Halfa'] },
      { name: 'Red Sea', nameAr: 'البحر الأحمر', districts: ['Port Sudan', 'Suakin', 'Tokar'] },
      { name: 'Northern', nameAr: 'الشمالية', districts: ['Dongola', 'Karima', 'Merowe', 'Wadi Halfa'] },
    ],
  },
];
